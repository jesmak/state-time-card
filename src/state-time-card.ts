/**
 * A dashboard card that shows how much of each day an entity spent in each of the states it is told to count: the day's
 * time per state as tiles or a list, its timeline from midnight, today or a day chosen from the bars or the arrows, and a
 * stacked bar per day over 14 to 90 days. The line layout is the first state's time today and today's timeline.
 *
 * Its height follows from its configuration alone, the parts shown and the number of states, so it is the same at every
 * width and whatever the data. The chart takes what the rows leave.
 */
import { LitElement, css, html, nothing } from "lit";
import type { PropertyValues, TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { GestureDetector, isTappable } from "./actions";
import type { Gesture } from "./actions";
import { CARD_VERSION } from "./const";
import {
    MINUTE,
    counterNow,
    covers,
    dayFormatter,
    endOfDay,
    fetchChanges,
    fetchCounters,
    filled,
    formatterOf,
    historyStart,
    hoursFromCounter,
    hoursFromHistory,
    lastDays,
    mergeChanges,
    needsFetch,
    nextSelection,
    onlyAdded,
    segmentsOf,
    startOfDay,
} from "./data";
import type { Asked, Change, Day, StatisticRow } from "./data";
import "./editor";
import type { HassEntity, HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { idsInfo, lookHeader, lookLine, lookMessage, lookPills, lookPlot, lookTip, nothingToShow, problem } from "./look";
import { PART_GAP, TILE, contentHeight, heightOf, leastHeight, partHeights, rowRange, rowsFor, rowsOf, spareOf, tileLines } from "./size";
import { DEFAULT_RANGE, FIGURES_STYLES, LAYOUTS, PARTS, RANGES, fillOf, iconOf, partsOf, statesOf } from "./types";
import type { CountedState, Layout, StateConfig, StateTimeCardConfig } from "./types";

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

/** How often the recorder is asked again. A counter's hourly statistics change once an hour. */
const REFRESH_INTERVAL = 15 * MINUTE;
/** How often today's figures and timeline move on between the entity's own changes. */
const TICK_INTERVAL = MINUTE;
/**
 * How long after midnight the new day's fetch waits. The recorder writes an ended hour's statistics in its five-minute
 * task, 10 seconds past the hour, and storing them takes a moment more, so a counter's yesterday is whole only then.
 */
const STATISTICS_DELAY = 90_000;
/** Every how many days a date is written under the bars, counting back from today. */
const LABEL_EVERY: Record<number, number> = { 14: 2, 30: 5, 60: 10, 90: 15 };
/** The bars' grid lines are this many hours apart. */
const GRID_HOURS = 4;
/** Under this card width the padding is 12 px, and the line's timeline narrower. */
const NARROW_PX = 400;
/** The line's timeline, narrow and wide. */
const LINE_TIMELINE_PX = { narrow: 80, wide: 130 };
/** The most of the chart's height kept clear for its legend, the gap around the legend, and the room its left keeps for the scale's numbers. */
const LEGEND_SHARE = 0.4;
const PLATE_GAP = 3;
const SCALE_ROOM = 44;
/** A plot lower than this has its message beside the icon, not under it. */
const MESSAGE_PX = 60;
/** A tile's time at its largest and smallest, its average likewise, and its side padding together. */
const TIME_FONT = { most: 24, least: 12 };
const AVERAGE_FONT = { most: 12, least: 9 };
const TILE_SIDES = 20;
/** The longest time a day can have, which every tile's time must fit. */
const WIDEST_HOURS = 23 + 59 / 60;

/** Options the card no longer reads, which an error names until they are removed. */
const REMOVED_OPTIONS = ["row_step"];

/** The domains whose entities are on or off, for the card picker's first entity. */
const ON_OFF_DOMAINS = ["switch", "input_boolean", "binary_sensor", "light", "fan"];

/** A tile's units beside its numbers, and their margins. */
const UNIT_MARGIN = { before: 1, after: 3 };
const UNIT_MARGINS = 2 * UNIT_MARGIN.before + UNIT_MARGIN.after;

/** A tile's units are a little over half its numbers' size, never under 11 px. */
function unitSize(size: number): number {
    return Math.max(11, Math.round(size * 0.54));
}

/** A state's days, with what it is drawn with. */
interface Series extends CountedState {
    name: string;
    hours: Array<number | null>;
}

/** What a popup shows: a heading and a line a state, or one line for a stretch of the timeline. */
interface Tip {
    heading?: string;
    lines: Array<{ fill?: string; name: string; value: string }>;
}

/** Hours as whole hours and minutes, rounded to the minute. */
export function durationParts(hours: number): { hours: number; minutes: number } {
    const minutes = Math.round(hours * 60);
    return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}

/** The average of the days that have a value, today left out as it isn't over. */
export function averageOf(hours: Array<number | null>): number | null {
    const past = hours.slice(0, -1).filter((value): value is number => value !== null);
    return past.length ? past.reduce((sum, value) => sum + value, 0) / past.length : null;
}

/** The order the day's figures are listed in: the largest time first, a state without one last. */
export function orderOf(day: Array<number | null>): number[] {
    return day.map((_, index) => index).sort((a, b) => (day[b] ?? -1) - (day[a] ?? -1));
}

/** The first entity the card picker can show something for: one that is on or off, counted while on. */
export function stubConfig(hass?: HomeAssistant): Record<string, unknown> {
    const ids = Object.keys(hass?.states ?? {}).sort();
    const entity = ids.find((id) => ON_OFF_DOMAINS.includes(id.split(".")[0]!)) ?? ids[0] ?? "";
    return { entity, states: ["on"] };
}

/** A title of only spaces is no title. Left out, the entity's name is. */
export function titleOf(config: Pick<StateTimeCardConfig, "title">, fallback: string): string {
    if (config.title === undefined || config.title === null) return fallback;
    return String(config.title).trim();
}

export class StateTimeCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: StateTimeCardConfig;
    @state() private range = DEFAULT_RANGE;
    /** The entity's changes since the first day the history is read for, with the state at its start first. */
    @state() private changes?: Change[];
    /** Each counter's hourly maximums, in hours. */
    @state() private counterRows: Record<string, StatisticRow[]> = {};
    @state() private now = Date.now();
    /** The day chosen from a bar or the arrows, shown instead of today, and the day it was chosen on, as it lasts only that day. */
    @state() private selected?: { day: Day; on: string };
    /** The history of a chosen day the stored changes don't reach, as a state with a counter has its history read only for today. */
    @state() private dayChanges?: { day: string; changes: Change[] };
    /** Whether the recorder's last answer was an error. */
    @state() private failed = false;
    @state() private narrow = false;
    @state() private lowPlot = false;
    /** The share of the plot's height its legend takes, and whether the legend fits on one line at all. */
    @state() private headroom = 0;
    @state() private legendFits = true;
    /** The tiles' time and average, in pixels: as large as lets the longest time fit the narrowest tile. */
    @state() private timeFont = TIME_FONT.most;
    @state() private averageFont = AVERAGE_FONT.most;
    @state() private tip?: Tip;
    /** Where the pointer is in the card, which the popup follows without the card being drawn again. */
    private tipAt = { x: 0, y: 0 };

    /** The range's days with each state's hours, kept until what they come from changes, as a pointer moving to another bar draws the card again. */
    private counted?: { days: Day[]; series: Series[] };
    /**
     * The past days' hours from the history and the counters, kept until a fetch, a new day or another configuration:
     * the clock and the entity's new changes move only today's.
     */
    private past?: {
        key: string;
        changes?: Change[];
        counterRows: Record<string, StatisticRow[]>;
        history: Array<Array<number | null>>;
        counters: Array<Array<number | null> | null>;
    };
    /** What the last answers were asked for, to know when to ask again. */
    private asked?: Asked;
    private fetching = false;
    /** The day whose own history is being asked for, so the entity's changes meanwhile don't ask again. */
    private fetchingDay?: string;
    private timers: number[] = [];
    private readonly resizer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());
    private frame = 0;
    private readonly gestures = new Map<string, GestureDetector>();
    private measurer?: CanvasRenderingContext2D | null;

    public static getConfigElement(): HTMLElement {
        return document.createElement("state-time-card-editor");
    }

    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        return stubConfig(hass);
    }

    public setConfig(config: StateTimeCardConfig): void {
        const text = (key: string) => translate(this.language(), key);
        const removed = REMOVED_OPTIONS.filter((option) => config && option in config);
        if (removed.length) throw new Error(text("common.removed_options").replace("{options}", removed.join(", ")));
        if (config?.days != null && !RANGES.includes(config.days)) throw new Error(text("common.invalid_days"));
        const number = (value: unknown) => value === undefined || (typeof value === "number" && value > 0);
        if (
            !config ||
            (config.entity != null && typeof config.entity !== "string") ||
            (config.states != null && !Array.isArray(config.states)) ||
            (config.icon != null && typeof config.icon !== "string") ||
            (config.layout !== undefined && !LAYOUTS.includes(config.layout)) ||
            (config.figures !== undefined && !FIGURES_STYLES.includes(config.figures)) ||
            (config.hide !== undefined && (!Array.isArray(config.hide) || config.hide.some((part) => !PARTS.includes(part)))) ||
            !number(config.rows) ||
            !number(config.height)
        ) {
            throw new Error(text("common.invalid_configuration"));
        }
        const changed = this.config?.entity !== config.entity || JSON.stringify(this.config?.states) !== JSON.stringify(config.states);
        this.config = config;
        this.range = config.days ?? DEFAULT_RANGE;
        if (changed) {
            this.changes = undefined;
            this.counterRows = {};
            this.asked = undefined;
            this.dayChanges = undefined;
            this.failed = false;
        }
    }

    private get layoutName(): Layout {
        return this.config?.layout ?? "full";
    }

    /** The rows the layout tab sets in a sections view, or `rows` in YAML elsewhere. */
    private get givenRows(): number | undefined {
        const rows = (this.config?.grid_options as { rows?: unknown } | undefined)?.rows;
        if (this.layout === "grid" && typeof rows === "number") return rows;
        return this.config?.rows;
    }

    /** A `height` in pixels, raised to what the content needs, while the layout tab's rows don't hold the card. The line has none. */
    private get pixels(): number | undefined {
        const height = this.config?.height;
        if (!this.config || height === undefined || this.layoutName === "line") return undefined;
        if (this.layout === "grid" && typeof (this.config.grid_options as { rows?: unknown } | undefined)?.rows === "number")
            return undefined;
        return Math.max(height, leastHeight(this.layoutName, this.config));
    }

    /** The card's height in pixels: a `height`, or its rows. */
    private get heightPx(): number {
        return this.pixels ?? heightOf(this.config ? rowsOf(this.layoutName, this.config, this.givenRows) : 1);
    }

    /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
    public getCardSize(): number {
        return (this.heightPx - 1) / 50;
    }

    public getGridOptions(): Record<string, unknown> {
        // One section's full width, no more and no less: under 320 px three tiles can't hold the longest time, and the line's text has no room beside its timeline.
        if (this.layoutName === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        if (!this.config) return { columns: 12, min_columns: 12, max_columns: 12 };
        const { least } = rowRange(this.layoutName, this.config);
        // The rows the card is drawn at, so a `rows` in YAML holds in a sections view whose layout tab sets none.
        const rows = this.pixels === undefined ? rowsOf(this.layoutName, this.config, this.givenRows) : rowsFor(this.pixels);
        return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: least };
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.timers = [
            window.setInterval(() => {
                this.now = Date.now();
                this.load();
            }, TICK_INTERVAL),
            window.setInterval(() => this.load(true), REFRESH_INTERVAL),
        ];
        this.load();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        this.timers.forEach((timer) => window.clearInterval(timer));
        this.timers = [];
        this.resizer?.disconnect();
        cancelAnimationFrame(this.frame);
        for (const gestures of this.gestures.values()) gestures.dispose();
        this.gestures.clear();
    }

    /**
     * Home Assistant hands the card a new `hass` at every state change in the house. Only the entity's, its counters' and
     * the language's or time zone's draw the card again.
     */
    protected shouldUpdate(changed: PropertyValues): boolean {
        const old = changed.get("hass") as HomeAssistant | undefined;
        const hass = this.hass;
        if (changed.size !== 1 || !old || !hass || !this.config) return true;
        const counters = statesOf(this.config).flatMap((entry) => (entry.counter ? [entry.counter] : []));
        const watched = [this.config.entity, ...counters];
        return (
            old.language !== hass.language ||
            old.locale?.language !== hass.locale?.language ||
            old.config?.time_zone !== hass.config?.time_zone ||
            watched.some((id) => old.states[id] !== hass.states[id])
        );
    }

    protected willUpdate(changed: PropertyValues): void {
        // A chosen day gives way to today when the range or the configuration changes, and at midnight.
        const today = dayFormatter(this.hass?.config?.time_zone)(this.now);
        if (this.selected && (changed.has("range") || changed.has("config") || this.selected.on !== today)) {
            this.selected = undefined;
        }
        if (changed.has("hass") && this.hass && this.config) {
            const entity = this.hass.states[this.config.entity];
            const old = (changed.get("hass") as HomeAssistant | undefined)?.states[this.config.entity];
            // A change since the history was read is added to it, so today moves on without asking the recorder again.
            if (entity && old && entity.last_changed !== old.last_changed && this.changes) {
                this.changes = [...this.changes, { time: Date.parse(entity.last_changed), state: entity.state }];
                this.now = Date.now();
            }
        }
        if (["hass", "config", "range", "changes", "counterRows", "now"].some((key) => changed.has(key))) this.counted = undefined;
    }

    protected updated(changed: PropertyValues): void {
        if (changed.has("hass") || changed.has("config") || changed.has("range")) this.load();
        if (changed.has("selected") || changed.has("changes")) this.loadDay();
        // A popup changes nothing that is measured.
        if (changed.size === 1 && changed.has("tip")) return;
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizer?.observe(card);
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.measure());
    }

    /**
     * What follows the card's width: its padding, the tiles' fonts, and whether the chart's legend fits on one line. None
     * of them changes the card's height. The fonts are worked out for the longest time a day can have, so they don't
     * change with the data.
     */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.offsetWidth) return;
        const narrow = card.offsetWidth < NARROW_PX;
        if (narrow !== this.narrow) this.narrow = narrow;
        const tiles = [...card.querySelectorAll<HTMLElement>(".tile")];
        if (tiles.length) {
            const room = Math.min(...tiles.map((tile) => tile.clientWidth)) - TILE_SIDES;
            const family = getComputedStyle(tiles[0]!).fontFamily;
            const time = this.fit(TIME_FONT, 1, (size) => this.timeWidth(size, family) <= room);
            if (time !== this.timeFont) this.timeFont = time;
            const average = this.fit(AVERAGE_FONT, 0.5, (size) => this.averageWidth(size, family) <= room);
            if (average !== this.averageFont) this.averageFont = average;
        }
        const legend = card.querySelector<HTMLElement>(".look-legend");
        const plot = card.querySelector<HTMLElement>(".look-plot");
        const lowPlot = !!plot && plot.clientHeight < MESSAGE_PX;
        if (lowPlot !== this.lowPlot) this.lowPlot = lowPlot;
        if (legend && plot && plot.clientHeight) {
            const fits = legend.scrollWidth <= plot.clientWidth - SCALE_ROOM;
            if (fits !== this.legendFits) this.legendFits = fits;
            const headroom = fits ? Math.round((100 * (legend.offsetHeight + 2 * PLATE_GAP)) / plot.clientHeight) / 100 : 0;
            if (headroom !== this.headroom) this.headroom = headroom;
        } else if (!legend && this.headroom) {
            this.headroom = 0;
        }
    }

    /** The largest size in steps of `step` from the most down to the least for which `fits` holds, the least when none does. */
    private fit(range: { most: number; least: number }, step: number, fits: (size: number) => boolean): number {
        for (let size = range.most; size > range.least; size -= step) if (fits(size)) return size;
        return range.least;
    }

    private textWidth(text: string, weight: number, size: number, family: string): number {
        this.measurer ??= document.createElement("canvas").getContext("2d");
        if (!this.measurer) return 0;
        this.measurer.font = `${weight} ${size}px ${family}`;
        return this.measurer.measureText(text).width;
    }

    /** The longest time drawn as a tile draws it: its numbers at `size`, its units smaller with their margins. */
    private timeWidth(size: number, family: string): number {
        const unit = unitSize(size);
        const { hours, minutes } = durationParts(WIDEST_HOURS);
        return (
            this.textWidth(String(hours), 600, size, family) +
            this.textWidth(this.text("card.hours"), 400, unit, family) +
            this.textWidth(String(minutes).padStart(2, "0"), 600, size, family) +
            this.textWidth(this.text("card.minutes"), 400, unit, family) +
            UNIT_MARGINS
        );
    }

    private averageWidth(size: number, family: string): number {
        return (
            this.textWidth(`${this.text("card.average_short")} `, 400, size, family) +
            this.textWidth(this.duration(WIDEST_HOURS), 500, size, family)
        );
    }

    /** Asks the recorder for the chosen day's history when the stored changes don't reach it, for its timeline. */
    private async loadDay(): Promise<void> {
        const hass = this.hass;
        const config = this.config;
        const selected = this.selected;
        const timeZone = hass?.config?.time_zone;
        const day = selected?.day.day;
        if (!hass?.callWS || !config || !selected || this.dayChanges?.day === day || this.fetchingDay === day) return;
        const start = startOfDay(selected.day.time, timeZone);
        if (covers(this.changes, start)) return;
        this.fetchingDay = day;
        try {
            const changes = await fetchChanges(hass, config.entity, start, endOfDay(start, timeZone));
            // A day chosen meanwhile, or another entity, has its own answer coming.
            if (this.selected === selected && this.config === config) this.dayChanges = { day: selected.day.day, changes };
        } catch (error) {
            console.error("state-time-card: the recorder didn't answer", error);
        } finally {
            if (this.fetchingDay === day) this.fetchingDay = undefined;
        }
    }

    /** Asks the recorder for what the range needs, unless the last answers already cover it. Forced, it asks again. */
    private async load(force = false): Promise<void> {
        const hass = this.hass;
        const config = this.config;
        if (!hass?.callWS || !config || !hass.states[config.entity] || this.fetching) return;
        const timeZone = hass.config?.time_zone;
        const range = this.range;
        const states = statesOf(config);
        if (!states.length) return;
        const counters = states.map((entry) => entry.counter).filter((id): id is string => Boolean(id));
        const now = Date.now();
        const days = lastDays(range, now, timeZone);
        const wanted = {
            key: `${config.entity}|${counters.join(",")}`,
            from: startOfDay(days[0]!.time, timeZone),
            day: dayFormatter(timeZone)(now - STATISTICS_DELAY),
        };
        if (!force && !needsFetch(this.asked, wanted)) return;
        this.fetching = true;
        try {
            const counterRows = await fetchCounters(hass, counters, wanted.from, now);
            // The history is read as far back as some day has no counter to give it, and otherwise for today's timeline only.
            const counterDays = states.map((entry) =>
                entry.counter ? hoursFromCounter(counterRows[entry.counter] ?? [], days, null, timeZone) : null,
            );
            const changes = await fetchChanges(hass, config.entity, historyStart(counterDays, days, timeZone), now);
            // An answer for a configuration changed meanwhile, such as another entity picked in the editor, is dropped.
            if (this.config === config) {
                const merged = mergeChanges(changes, this.changes ?? []);
                // A change during the first fetch came before there were changes to add it to, and after the fetch's end.
                const entity = this.hass?.states[config.entity];
                const last = merged.at(-1);
                if (entity && last && Date.parse(entity.last_changed) > last.time && entity.state !== last.state) {
                    merged.push({ time: Date.parse(entity.last_changed), state: entity.state });
                }
                this.changes = merged;
                this.counterRows = counterRows;
                this.now = Date.now();
                this.asked = wanted;
                this.failed = false;
            }
        } catch (error) {
            if (this.config === config) this.failed = true;
            console.error("state-time-card: the recorder didn't answer", error);
        } finally {
            this.fetching = false;
        }
        // A configuration or a range changed meanwhile was turned away while this fetched, so it is asked for now.
        if (this.config !== config || this.range !== range) this.load();
    }

    protected render(): TemplateResult | typeof nothing {
        const hass = this.hass;
        const config = this.config;
        if (!hass || !config) return nothing;
        const entity = hass.states[config.entity];
        const narrow = this.narrow ? "narrow" : "";
        const trouble = this.trouble(entity);
        if (trouble) {
            if (this.layoutName === "line")
                return html`<ha-card class="line" style="height: ${heightOf(1)}px"
                    ><div class="look-line look-line-inset">${trouble}</div></ha-card
                >`;
            return html`<ha-card class="full ${narrow}" style="height: ${this.heightPx}px"
                >${this.troubleHeader(entity)} ${trouble}</ha-card
            >`;
        }
        const { days, series } = (this.counted ??= this.count(entity!));
        if (this.layoutName === "line") return this.renderLine(entity!, series, days);
        // The day shown: the one chosen from a bar or the arrows, otherwise today.
        const chosen = this.selected ? days.findIndex((day) => day.day === this.selected?.day.day) : -1;
        const shown = chosen === -1 ? days.length - 1 : chosen;
        const parts = partsOf(config);
        // A card without a chart has nothing that grows, so the room its rows leave goes into its gaps, then above and below.
        let spread = "";
        if (!parts.includes("chart")) {
            const heights = partHeights(config, 0);
            const content = contentHeight(config, 0);
            const { gap, edge } = spareOf(this.heightPx - content - (this.narrow ? -8 : 0), heights.length);
            spread = `--spare-gap: ${gap}px; --spare-edge: ${edge}px;`;
        }
        return html`
            <ha-card class="full ${narrow}" style="height: ${this.heightPx}px; ${spread}">
                ${this.renderHeader(entity!, days, shown)}
                ${parts.includes("figures") ? this.renderFigures(series, shown, days.length) : nothing}
                ${parts.includes("timeline") ? this.renderTimeline(series, days[shown]!, shown === days.length - 1) : nothing}
                ${parts.includes("chart") ? html`${this.renderPills()} ${this.renderChart(series, days, shown)}` : nothing}
                ${this.renderTip()}
            </ha-card>
        `;
    }

    /** What keeps the card from showing anything, or nothing when all is well. */
    private trouble(entity: HassEntity | undefined): TemplateResult | undefined {
        const config = this.config!;
        const beside = this.layoutName === "line";
        if (!config.entity) return problem("setup", this.text("common.no_entity"), { beside });
        if (!entity) return problem("missing", this.text("common.unknown_entity"), { ids: [config.entity], beside });
        if (!statesOf(config).length) return problem("setup", this.text("common.no_states"), { beside });
        return undefined;
    }

    /** The icon and the title over a problem, each only if there is one. A missing entity has no name to show. */
    private troubleHeader(entity: HassEntity | undefined): TemplateResult | typeof nothing {
        const title = titleOf(this.config!, entity ? this.entityName(entity) : "");
        if (!title && !iconOf(this.config!)) return nothing;
        return html`<div class="look-header">${this.disc()} <span class="look-title">${title}</span></div>`;
    }

    /** The icon in its disc, in the line in the first state's colour, or nothing. */
    private disc(color?: string): TemplateResult | typeof nothing {
        const icon = iconOf(this.config!);
        if (!icon) return nothing;
        return html`<div class="look-disc" style=${color ? `--look-state: ${color}` : nothing}><ha-icon icon=${icon}></ha-icon></div>`;
    }

    private count(entity: HassEntity): { days: Day[]; series: Series[] } {
        const days = lastDays(this.range, this.now, this.hass?.config?.time_zone);
        return { days, series: this.series(entity, days) };
    }

    /** The counters that don't exist. Their states' days come from the history alone, as far as it reaches. */
    private missing(entries: CountedState[]): string[] {
        return entries.flatMap(({ counter }) => (counter && !this.hass?.states[counter] ? [counter] : []));
    }

    private missingInfo(entries: CountedState[]): TemplateResult | typeof nothing {
        const missing = this.missing(entries);
        return missing.length ? idsInfo(missing) : nothing;
    }

    /** Each counted state's hours per day: from its counter where it has one, and from the history for the days it has not. */
    private series(entity: HassEntity, days: Day[]): Series[] {
        const hass = this.hass as HomeAssistant;
        const timeZone = hass.config?.time_zone;
        const entries = statesOf(this.config as StateTimeCardConfig);
        const changes = this.changes;
        const hoursOf = (state: string, of: Day[]) =>
            changes ? hoursFromHistory(changes, state, of, this.now, timeZone) : of.map(() => null);
        const key = JSON.stringify([timeZone, days.map((day) => day.day), entries]);
        let past = this.past;
        if (!past || past.key !== key || past.counterRows !== this.counterRows || !onlyAdded(past.changes, changes)) {
            past = {
                key,
                changes,
                counterRows: this.counterRows,
                history: entries.map((entry) => hoursOf(entry.state, days.slice(0, -1))),
                counters: entries.map((entry) =>
                    entry.counter ? hoursFromCounter(this.counterRows[entry.counter] ?? [], days, null, timeZone) : null,
                ),
            };
            this.past = past;
        }
        const { history, counters } = past;
        return entries.map((entry, index) => {
            const hours = [...history[index]!, ...hoursOf(entry.state, days.slice(-1))];
            const counter = counters[index];
            // Today's total is the counter's own state, as its statistics reach only to the last full hour.
            const live = entry.counter ? counterNow(hass, entry.counter) : null;
            return {
                ...entry,
                name: this.stateName(entity, entry),
                hours: counter ? filled(live === null ? counter : [...counter.slice(0, -1), live], hours) : hours,
            };
        });
    }

    /** The header: the title, which opens the entity, and the day shown, between arrows that step through the days when asked for. */
    private renderHeader(entity: HassEntity, days: Day[], shown: number): TemplateResult {
        const config = this.config as StateTimeCardConfig;
        const title = titleOf(config, this.entityName(entity));
        const isToday = shown === days.length - 1;
        const date = this.dateText(days[shown]!.time, { weekday: "short", day: "numeric", month: "numeric" });
        const arrows = config.day_arrows && partsOf(config).includes("figures");
        const step = (by: number) => {
            const next = shown + by;
            if (next < 0 || next >= days.length) return;
            this.selected = next === days.length - 1 ? undefined : { day: days[next]!, on: days.at(-1)!.day };
        };
        return html`<div class="look-header">
            ${this.disc()}
            ${title ? this.tappable(config.entity, html`<span class="look-title">${title}</span>`, "title") : html`<span class="look-title"></span>`}
            ${
                arrows
                    ? html`<div class="stepper">
                          <button
                              class="arrow"
                              ?disabled=${shown === 0}
                              aria-label=${this.text("card.earlier")}
                              title=${this.text("card.earlier")}
                              @click=${() => step(-1)}
                          >
                              <ha-icon icon="mdi:chevron-left"></ha-icon>
                          </button>
                          <span class="date ${isToday ? "" : "chosen"}">${isToday ? this.text("card.today") : date}</span>
                          <button
                              class="arrow"
                              ?disabled=${isToday}
                              aria-label=${this.text("card.later")}
                              title=${this.text("card.later")}
                              @click=${() => step(1)}
                          >
                              <ha-icon icon="mdi:chevron-right"></ha-icon>
                          </button>
                      </div>`
                    : html`<span class="date ${isToday ? "" : "chosen"}">${date}</span>`
            }
        </div>`;
    }

    /** The day's figures, tiles or a list, the largest time first. */
    private renderFigures(series: Series[], index: number, range: number): TemplateResult {
        const config = this.config as StateTimeCardConfig;
        const day = series.map((entry) => entry.hours[index] ?? null);
        const counted = day.reduce<number>((sum, value) => sum + (value ?? 0), 0);
        const order = orderOf(day);
        const withShare = config.show_share !== false && series.length > 1;
        const withAverage = config.show_average !== false;
        const share = (value: number | null) => (counted > 0 && value !== null ? `${Math.round((100 * value) / counted)} %` : "–");
        // The average is over the range's days, which the chosen day is one of.
        const average = (entry: Series) => averageOf(entry.hours);
        if (config.figures === "list") {
            const columns = ["minmax(0, 1fr)", "auto", ...(withShare ? ["auto"] : []), ...(withAverage ? ["auto"] : [])].join(" ");
            return html`<div class="list" style="grid-template-columns: ${columns}">
                <span class="head"></span><span class="head">${this.text(index === range - 1 ? "card.today" : "card.day")}</span>
                ${withShare ? html`<span class="head">${this.text("card.share")}</span>` : nothing}
                ${withAverage ? html`<span class="head">${this.text("card.average")}</span>` : nothing}
                ${order.map((at) => {
                    const entry = series[at]!;
                    const mean = average(entry);
                    return this.tappable(
                        this.missing([entry]).length ? undefined : (entry.counter ?? config.entity),
                        html`<span class="name"
                                ><i class="swatch" style="background: ${fillOf(entry)}"></i
                                ><span title=${entry.name}>${entry.name}</span>${this.missingInfo([entry])}</span
                            >
                            <span class="time">${day[at] === null ? "–" : this.duration(day[at] ?? 0)}</span>
                            ${withShare ? html`<span class="share">${share(day[at] ?? null)}</span>` : nothing}
                            ${withAverage ? html`<span class="average">${mean === null ? "–" : this.duration(mean)}</span>` : nothing}`,
                        "row",
                    );
                })}
            </div>`;
        }
        let next = 0;
        const fill = (value: number | null) =>
            value === null ? 0 : series.length > 1 ? (counted > 0 ? (100 * value) / counted : 0) : (100 * value) / 24;
        return html`<div
            class="tiles ${withShare ? "with-share" : ""}"
            style="--time-font: ${this.timeFont}px; --unit-font: ${unitSize(this.timeFont)}px; --average-font: ${this.averageFont}px"
        >
            ${tileLines(series.length).map(
                (count) =>
                    html`<div class="tile-line ${count === 1 ? "half" : ""}" style="--per: ${count}">
                        ${order.slice(next, (next += count)).map((at) => {
                            const entry = series[at]!;
                            const mean = average(entry);
                            return this.tappable(
                                this.missing([entry]).length ? undefined : (entry.counter ?? config.entity),
                                html`<span
                                        class="fill"
                                        style="height: ${fill(day[at] ?? null).toFixed(2)}%; background: ${fillOf(entry, 22)}"
                                    ></span>
                                    <span class="tile-name"
                                        ><i class="swatch" style="background: ${fillOf(entry)}"></i
                                        ><span title=${entry.name}>${entry.name}</span>${this.missingInfo([entry])}</span
                                    >
                                    <span class="tile-time">${day[at] === null ? "–" : this.largeDuration(day[at] ?? 0)}</span>
                                    ${
                                        withAverage
                                            ? html`<span class="tile-average"
                                                  >${this.text("card.average_short")}
                                                  <b>${mean === null ? "–" : this.duration(mean)}</b></span
                                              >`
                                            : nothing
                                    }
                                    ${withShare ? html`<span class="tile-share">${share(day[at] ?? null)}</span>` : nothing}`,
                                "tile",
                                `--state: ${entry.color}`,
                            );
                        })}
                    </div>`,
            )}
        </div>`;
    }

    /**
     * The day's timeline from midnight, up to now for today. A past day's comes from the stored changes when they reach
     * it, otherwise from its own history, asked for when the day was chosen.
     */
    private renderTimeline(series: Series[], day: Day, isToday: boolean, slim = false): TemplateResult {
        const timeZone = this.hass?.config?.time_zone;
        const start = startOfDay(day.time, timeZone);
        const end = endOfDay(start, timeZone);
        const until = isToday ? this.now : end;
        const stored = isToday || covers(this.changes, start);
        const own = this.dayChanges?.day === day.day ? this.dayChanges.changes : undefined;
        const changes = stored ? (this.changes ?? []) : (own ?? []);
        // The day's own history came back empty, so the recorder has dropped all of it. A day it kept part of draws that part.
        const gone = !stored && own?.length === 0;
        const byState = new Map(series.map((entry) => [entry.state, entry]));
        const segments = segmentsOf(
            changes,
            start,
            until,
            series.map((entry) => entry.state),
        );
        /** A length of time as a share of the day's width. */
        const share = (milliseconds: number) => `${((100 * milliseconds) / (end - start)).toFixed(3)}%`;
        // Before the first change on record nothing is known, so the ground names it without times.
        const other = { name: this.text("card.other"), value: "" };
        return html`
            <div class="timeline ${slim ? "slim" : ""}">
                <div class="track">
                    <div
                        class="past"
                        style="width: ${share(until - start)}"
                        @pointermove=${(event: PointerEvent) => this.showTip(event, { lines: [other] })}
                        @pointerleave=${this.hideTip}
                    ></div>
                    ${gone ? html`<span class="gone">${this.text("card.no_history")}</span>` : nothing}
                    ${segments.map((segment) => {
                        const value = `${this.clock(segment.start)}–${this.clock(segment.end)}`;
                        const place = `left: ${share(segment.start - start)}; width: ${share(segment.end - segment.start)}`;
                        // A stretch in a state not counted shows the ground's lines, and its own times when pointed at.
                        if (segment.state === null) {
                            return html`<div
                                class="segment other"
                                style=${place}
                                @pointermove=${(event: PointerEvent) => this.showTip(event, { lines: [{ ...other, value }] })}
                                @pointerleave=${this.hideTip}
                            ></div>`;
                        }
                        const entry = byState.get(segment.state) as Series;
                        const line = { fill: fillOf(entry), name: entry.name, value };
                        return html`<div
                            class="segment"
                            style="${place}; background: ${fillOf(entry)}; --state: ${entry.color}"
                            @pointermove=${(event: PointerEvent) => this.showTip(event, { lines: [line] })}
                            @pointerleave=${this.hideTip}
                        ></div>`;
                    })}
                </div>
                ${slim ? nothing : html`<div class="ticks">${[0, 6, 12, 18, 24].map((hour) => html`<span style="left: ${(100 * hour) / 24}%">${hour}</span>`)}</div>`}
            </div>
        `;
    }

    private renderPills(): TemplateResult {
        return html`<div class="look-pills" role="group" aria-label=${this.text("card.range")}>
            ${RANGES.map(
                (range) =>
                    html`<button
                        class="look-pill ${range === this.range ? "on" : ""}"
                        aria-pressed=${range === this.range}
                        @click=${() => (this.range = range)}
                    >
                        ${this.text("card.days").replace("{count}", String(range))}
                    </button>`,
            )}
        </div>`;
    }

    /** The bars, each a button that shows its day, or today again when it is already shown. */
    private renderChart(series: Series[], days: Day[], shown: number): TemplateResult {
        const today = days.at(-1)!.day;
        const totals = days.map((_, index) => series.reduce((sum, entry) => sum + (entry.hours[index] ?? 0), 0));
        const clear = Math.min(this.headroom, LEGEND_SHARE);
        // High enough for the bars to end under the legend.
        const top = Math.max(GRID_HOURS, Math.ceil(Math.max(...totals) / (1 - clear) / GRID_HOURS) * GRID_HOURS);
        const gap = days.length > 30 ? 1 : days.length > 14 ? 2 : 3;
        const every = LABEL_EVERY[days.length] ?? 5;
        // At most three numbers, counted down from the top, each on its line.
        const step = Math.ceil(top / GRID_HOURS / 4) * GRID_HOURS;
        const grid = [];
        const numbers = [];
        for (let hours = GRID_HOURS; hours < top; hours += GRID_HOURS) {
            const at = (100 * hours) / top;
            grid.push(html`<i class="grid" style="bottom: ${at}%"></i>`);
            if ((top - hours) % step === 0)
                numbers.push(html`<span class="look-plate scale" style="bottom: ${at}%">${hours} ${this.text("card.hours")}</span>`);
        }
        const dayText = (day: Day) => this.dateText(day.time, { weekday: "short", day: "numeric", month: "numeric" });
        const drawn = series.some((entry) => entry.hours.some((value) => value !== null));
        return html`
            <div class="chart">
                ${
                    drawn
                        ? html`<div class="look-plot">
                              <div class="bars" style="gap: ${gap}px">
                                  ${grid}
                                  ${days.map((day, index) => {
                                      const known = series.some((entry) => entry.hours[index] !== null);
                                      const lines = known
                                          ? series.map((entry) => ({
                                                fill: fillOf(entry),
                                                name: entry.name,
                                                value: entry.hours[index] === null ? "–" : this.duration(entry.hours[index] ?? 0),
                                            }))
                                          : [{ name: this.text("card.no_data"), value: "" }];
                                      const label = [dayText(day), ...lines.map((line) => `${line.name} ${line.value}`)].join(", ");
                                      return html`<button
                                          class="day ${index === shown ? "shown" : ""}"
                                          aria-label=${label}
                                          aria-pressed=${index === shown}
                                          @click=${() => this.choose(day, today)}
                                          @pointermove=${(event: PointerEvent) => this.showTip(event, { heading: dayText(day), lines })}
                                          @pointerleave=${this.hideTip}
                                      >
                                          <span class="stack" style="height: ${(100 * totals[index]!) / top}%">
                                              ${series.map((entry) =>
                                                  entry.hours[index]
                                                      ? html`<span
                                                            style="height: ${(100 * entry.hours[index]!) / (totals[index] || 1)}%; background: ${fillOf(entry)}; --state: ${entry.color}"
                                                        ></span>`
                                                      : nothing,
                                              )}
                                          </span>
                                      </button>`;
                                  })}
                              </div>
                              ${numbers}
                              ${
                                  series.length > 1
                                      ? html`<span class="look-plate look-legend ${this.legendFits ? "" : "hidden"}">
                                            ${series.map((entry) => html`<span class="key"><i class="swatch" style="background: ${fillOf(entry)}"></i>${entry.name}</span>`)}
                                        </span>`
                                      : nothing
                              }
                          </div>`
                        : html`<div class="look-plot">${this.emptyPlot()}</div>`
                }
                <div class="dates" style="gap: ${gap}px">
                    ${days.map(
                        (day, index) =>
                            html`<span class=${index === days.length - 1 ? "last" : index === 0 ? "first" : ""}
                                >${(days.length - 1 - index) % every === 0 ? this.dateText(day.time, { day: "numeric", month: "numeric" }) : ""}</span
                            >`,
                    )}
                </div>
            </div>
        `;
    }

    /** What a chart without a single day says: that the recorder didn't answer, or that it has nothing. Before its answer, nothing. */
    private emptyPlot(): TemplateResult | typeof nothing {
        const beside = this.lowPlot;
        if (this.failed) return problem("unavailable", this.text("common.fetch_failed"), { beside });
        if (!this.changes) return nothing;
        return nothingToShow("mdi:chart-bar", this.text("common.no_data"), { middle: true, beside });
    }

    private choose(day: Day, today: string): void {
        const next = nextSelection(this.selected?.day.day, day.day, today);
        this.selected = next ? { day, on: today } : undefined;
    }

    /** The line: the first state's time today with the title and its share under it, and today's timeline at the right. */
    private renderLine(entity: HassEntity, series: Series[], days: Day[]): TemplateResult {
        const config = this.config as StateTimeCardConfig;
        const first = series[0]!;
        const today = series.map((entry) => entry.hours.at(-1) ?? null);
        const counted = today.reduce<number>((sum, value) => sum + (value ?? 0), 0);
        const share = series.length > 1 && counted > 0 ? ` · ${Math.round((100 * (today[0] ?? 0)) / counted)} %` : "";
        const title = titleOf(config, this.entityName(entity));
        const width = this.narrow ? LINE_TIMELINE_PX.narrow : LINE_TIMELINE_PX.wide;
        const content = html`${this.disc(first.color)}
            <div class="line-text">
                <span class="look-line-main">${today[0] === null ? "–" : this.duration(today[0] ?? 0)} <small>${first.name}</small></span>
                <span class="line-sub">${title}${share}</span>
            </div>
            ${this.missingInfo(series)}
            <div class="line-timeline" style="width: ${width}px">${this.renderTimeline(series, days.at(-1)!, true, true)}</div>`;
        return html`<ha-card class="line ${this.narrow ? "narrow" : ""}" style="height: ${heightOf(1)}px">
            ${this.tappable(config.entity, content, "look-line look-line-inset")} ${this.renderTip()}
        </ha-card>`;
    }

    /** A part that stands for an entity, which takes tap, hold and double tap, or the part alone with no tap. */
    private tappable(entity: string | undefined, content: TemplateResult, part: string, style = ""): TemplateResult {
        if (!entity || !isTappable(this.config!)) return html`<div class=${part} style=${style}>${content}</div>`;
        const gestures = this.gesturesFor(entity);
        return html`<div
            class="${part} tap"
            style=${style}
            role="button"
            tabindex="0"
            @pointerdown=${(event: PointerEvent) => {
                // A press on the info button, or one selecting an ID in its popup, is no hold of the part.
                if (!(event.target as Element).closest(".look-ids-button, .look-ids")) gestures.pointerDown(event);
            }}
            @pointerup=${() => gestures.pointerUp()}
            @pointercancel=${() => gestures.pointerUp()}
            @pointerleave=${() => gestures.pointerUp()}
            @click=${() => gestures.click()}
            @keydown=${(event: KeyboardEvent) => {
                // A key pressed on a button inside the part is the button's.
                if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                gestures.click();
            }}
        >
            ${content}
        </div>`;
    }

    private gesturesFor(entity: string): GestureDetector {
        let detector = this.gestures.get(entity);
        if (!detector) {
            detector = new GestureDetector(
                () => this.config,
                (gesture) => this.act(entity, gesture),
            );
            this.gestures.set(entity, detector);
        }
        return detector;
    }

    private act(entity: string, gesture: Gesture): void {
        const { tap_action, hold_action, double_tap_action } = this.config ?? {};
        this.dispatchEvent(
            new CustomEvent("hass-action", {
                detail: { config: { entity, tap_action, hold_action, double_tap_action }, action: gesture },
                bubbles: true,
                composed: true,
            }),
        );
    }

    /** A popup by a mouse's pointer, kept inside the card. A touch has none, as a bar's tap shows its day. */
    private showTip(event: PointerEvent, tip: Tip): void {
        if (event.pointerType !== "mouse") return;
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card) return;
        const box = card.getBoundingClientRect();
        this.tipAt = { x: event.clientX - box.left, y: event.clientY - box.top };
        const shown = this.renderRoot.querySelector<HTMLElement>(".look-tip");
        if (shown && JSON.stringify(tip) === JSON.stringify(this.tip)) shown.setAttribute("style", this.tipStyle(card));
        else this.tip = tip;
    }

    private tipStyle(card: HTMLElement | null): string {
        const { x, y } = this.tipAt;
        const width = card?.clientWidth ?? 0;
        // Above the pointer, to its right, or to its left past the card's middle.
        const side = x > width / 2 ? `right: ${width - x + 12}px` : `left: ${x + 12}px`;
        return `${side}; bottom: ${(card?.clientHeight ?? 0) - y + 10}px`;
    }

    private readonly hideTip = (): void => {
        this.tip = undefined;
    };

    private renderTip(): TemplateResult | typeof nothing {
        const tip = this.tip;
        if (!tip) return nothing;
        return html`<div class="look-tip" style=${this.tipStyle(this.renderRoot.querySelector<HTMLElement>("ha-card"))}>
            ${tip.heading ? html`<div class="tip-heading">${tip.heading}</div>` : nothing}
            ${tip.lines.map(
                (line) =>
                    html`<div class="tip-line">
                        ${line.fill ? html`<i class="swatch" style="background: ${line.fill}"></i>` : html`<i class="swatch other"></i>`}
                        <span class="tip-name">${line.name}</span><b>${line.value}</b>
                    </div>`,
            )}
        </div>`;
    }

    /** Hours as hours and minutes. */
    private duration(hours: number): string {
        const { hours: whole, minutes } = durationParts(hours);
        const h = this.text("card.hours");
        const min = this.text("card.minutes");
        return whole ? `${whole} ${h} ${String(minutes).padStart(2, "0")} ${min}` : `${minutes} ${min}`;
    }

    /** A tile's time: its numbers large and its units small. */
    private largeDuration(hours: number): TemplateResult {
        const { hours: whole, minutes } = durationParts(hours);
        const h = this.text("card.hours");
        const min = this.text("card.minutes");
        return whole
            ? html`${whole}<small>${h}</small>${String(minutes).padStart(2, "0")}<small>${min}</small>`
            : html`${minutes}<small>${min}</small>`;
    }

    private dateText(time: number, options: Intl.DateTimeFormatOptions): string {
        return formatterOf(this.language(), this.hass?.config?.time_zone, options).format(new Date(time));
    }

    private clock(time: number): string {
        return this.dateText(time, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    }

    private entityName(entity: HassEntity): string {
        const name = this.hass?.formatEntityName?.(entity, [{ type: "device" }, { type: "entity" }]);
        return name || String(entity.attributes.friendly_name ?? entity.entity_id);
    }

    private stateName(entity: HassEntity, entry: StateConfig): string {
        return entry.name || this.hass?.formatEntityState?.(entity, entry.state) || entry.state;
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        lookHeader,
        lookPills,
        lookPlot,
        lookTip,
        lookMessage,
        lookLine,
        css`
            :host {
                --plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            ha-card {
                display: flex;
                flex-direction: column;
                box-sizing: border-box;
                position: relative;
                padding: calc(16px + var(--spare-edge, 0px)) 16px;
                gap: calc(${PART_GAP}px + var(--spare-gap, 0px));
                overflow: hidden;
                transition: none;
            }
            ha-card.narrow {
                padding-left: 12px;
                padding-right: 12px;
                padding-top: calc(12px + var(--spare-edge, 0px));
                padding-bottom: calc(12px + var(--spare-edge, 0px));
            }
            /* A popup over the line rises above the card, as a row has no room for it inside. */
            ha-card.line {
                padding: 0;
                gap: 0;
                overflow: visible;
            }
            .swatch {
                flex: none;
                display: inline-block;
                width: 8px;
                height: 8px;
                border-radius: 2px;
            }
            .swatch.other {
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 60%, transparent) 0 1.5px,
                    transparent 1.5px 4px
                );
                box-shadow: inset 0 0 0 1px var(--divider-color);
            }
            .tap {
                cursor: pointer;
            }
            .tap:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }

            /* The header: a title that opens the entity, and the day at its right. */
            .title {
                flex: 1 1 auto;
                min-width: 0;
                display: flex;
                margin: 0 -6px;
                padding: 0 6px;
                border-radius: 8px;
            }
            .date {
                flex: none;
                font-size: 13px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .date.chosen {
                color: var(--primary-color);
            }
            .stepper {
                flex: none;
                display: flex;
                align-items: center;
                margin-inline-end: -6px;
            }
            /* Centred on its capitals rather than its line box, so it is level with the chevrons. */
            .stepper .date {
                min-width: 56px;
                text-align: center;
                text-box: trim-both cap alphabetic;
            }
            .arrow {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 32px;
                height: 32px;
                padding: 0;
                border: none;
                border-radius: 50%;
                background: none;
                color: var(--secondary-text-color);
                cursor: pointer;
                --mdc-icon-size: 20px;
            }
            .arrow:disabled {
                opacity: 0.3;
                cursor: default;
            }
            .arrow:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }

            /* Tiles: lines of three or two, each tile filled from the bottom by its share. */
            .tiles {
                flex: none;
                display: flex;
                flex-direction: column;
                gap: 8px;
            }
            .tile-line {
                display: grid;
                grid-template-columns: repeat(var(--per), minmax(0, 1fr));
                gap: 8px;
            }
            .tile-line.half {
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
            }
            .tile {
                position: relative;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                min-width: 0;
                box-sizing: border-box;
                padding: ${TILE.top}px 10px ${TILE.bottomBare}px;
                border: 1px solid color-mix(in srgb, var(--state) 45%, transparent);
                border-radius: 12px;
                background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            }
            .with-share .tile {
                padding-bottom: ${TILE.bottom}px;
            }
            .fill {
                position: absolute;
                inset: auto 0 0;
                pointer-events: none;
            }
            .tile > :not(.fill) {
                position: relative;
            }
            .tile-name {
                display: flex;
                align-items: center;
                gap: 5px;
                font-size: 12px;
                line-height: ${TILE.name}px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .tile-name span,
            .list .name span {
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            /* The info button keeps the name's line as high as without it. */
            .tile-name .look-ids-button {
                margin: -4px 0;
            }
            .tile-time {
                height: ${TILE.time}px;
                text-align: center;
                font-size: var(--time-font);
                line-height: ${TILE.time}px;
                font-weight: 600;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            /* Its own line height, or the small units stretch the time's line. */
            .tile-time small {
                margin: 0 ${UNIT_MARGIN.after}px 0 ${UNIT_MARGIN.before}px;
                font-size: var(--unit-font);
                line-height: 1;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .tile-time small:last-child {
                margin-inline-end: 0;
            }
            .tile-average {
                text-align: center;
                font-size: var(--average-font);
                line-height: ${TILE.average}px;
                color: var(--secondary-text-color);
                white-space: nowrap;
            }
            .tile-average b,
            .tip-line b {
                font-weight: 500;
                color: var(--primary-text-color);
            }
            .tile-share {
                margin-top: ${TILE.shareGap}px;
                text-align: center;
                font-size: 12px;
                line-height: ${TILE.share}px;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
            }

            /* The list: a row a state under its headings. */
            .list {
                flex: none;
                display: grid;
                column-gap: 14px;
                font-size: 14px;
                line-height: 22px;
            }
            .list .head {
                font-size: 11px;
                line-height: 16px;
                color: var(--secondary-text-color);
                text-align: right;
            }
            .list .row {
                display: contents;
            }
            .list .name {
                display: flex;
                align-items: center;
                gap: 6px;
                min-width: 0;
                white-space: nowrap;
            }
            .list .time,
            .list .share,
            .list .average {
                text-align: right;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .list .time {
                font-weight: 500;
            }
            .list .share,
            .list .average {
                color: var(--secondary-text-color);
            }
            .list .average {
                font-size: 12px;
            }

            /* The timeline. Time before now that no counted state covers is thin grey lines at 135°, against the stripes at 45° of a colour's second round. */
            .timeline {
                flex: none;
            }
            .track {
                position: relative;
                height: 14px;
                box-sizing: border-box;
                overflow: hidden;
                border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
                border-radius: 4px;
                background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
            }
            .slim .track {
                height: 12px;
                border-radius: 3px;
            }
            .past {
                position: absolute;
                inset: 0 auto 0 0;
                background: repeating-linear-gradient(
                    135deg,
                    color-mix(in srgb, var(--secondary-text-color) 32%, transparent) 0 1.5px,
                    transparent 1.5px 5px
                );
            }
            .segment {
                position: absolute;
                top: 0;
                bottom: 0;
                box-shadow: inset 0 0 0 1px var(--state);
                pointer-events: auto;
            }
            .segment.other {
                box-shadow: none;
            }
            .gone {
                position: absolute;
                inset: 0;
                padding: 0 6px;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                font-size: 10px;
                line-height: 12px;
                color: var(--secondary-text-color);
                pointer-events: none;
            }
            .ticks {
                position: relative;
                height: 18px;
                font-size: 10.5px;
                line-height: 18px;
                color: var(--secondary-text-color);
            }
            .ticks span {
                position: absolute;
                transform: translateX(-50%);
            }
            .ticks span:first-child {
                transform: none;
            }
            .ticks span:last-child {
                transform: translateX(-100%);
            }

            /* The chart takes what the rows leave. */
            .chart {
                flex: 1 1 auto;
                min-height: 0;
                display: flex;
                flex-direction: column;
            }
            .look-plot {
                flex: 1 1 auto;
                min-height: 0;
            }
            .bars {
                position: absolute;
                inset: 0;
                display: flex;
                padding: 0 4px;
            }
            .day {
                position: relative;
                flex: 1;
                min-width: 0;
                display: flex;
                flex-direction: column-reverse;
                padding: 0;
                border: none;
                border-radius: 2px;
                background: none;
                font: inherit;
                cursor: pointer;
            }
            .stack {
                display: flex;
                flex-direction: column-reverse;
                overflow: hidden;
                border-radius: 2px 2px 0 0;
            }
            /* Each part framed in its own colour, so a striped one keeps its edge against its neighbours. */
            .stack > span {
                flex: none;
                box-shadow: inset 0 0 0 1px var(--state);
            }
            /* The day the figures and the timeline show: the hover's tint, fainter. */
            .day.shown {
                background: color-mix(in srgb, var(--secondary-text-color) 7%, transparent);
            }
            .day:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: -2px;
            }
            .grid {
                position: absolute;
                left: 0;
                right: 0;
                border-top: 1px solid var(--plot-grid);
                pointer-events: none;
            }
            .scale {
                left: ${PLATE_GAP}px;
                transform: translateY(50%);
                font-variant-numeric: tabular-nums;
            }
            .look-legend {
                top: ${PLATE_GAP}px;
                right: ${PLATE_GAP}px;
                white-space: nowrap;
            }
            /* Measured while hidden, so it comes back once it fits. */
            .look-legend.hidden {
                visibility: hidden;
            }
            .key {
                display: inline-flex;
                align-items: center;
                gap: 5px;
            }
            .dates {
                position: relative;
                display: flex;
                height: 18px;
                padding: 0 5px;
                font-size: 10.5px;
                line-height: 18px;
                color: var(--secondary-text-color);
            }
            .dates span {
                flex: 1;
                min-width: 0;
                display: flex;
                justify-content: center;
                white-space: nowrap;
            }
            .dates .first {
                justify-content: flex-start;
            }
            .dates .last {
                justify-content: flex-end;
            }

            /* The popup: a line a state with its colour. */
            .look-tip {
                white-space: nowrap;
            }
            .tip-heading {
                font-weight: 600;
            }
            .tip-line {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            .tip-name {
                flex: 1;
                margin-inline-end: 10px;
            }
            .tip-line b {
                font-variant-numeric: tabular-nums;
            }

            /* The line. Its focus ring stays inside the card's corners, as the card no longer clips it. */
            .look-line.tap:focus-visible {
                outline-offset: -2px;
                border-radius: calc(var(--ha-card-border-radius, 12px) - 1px);
            }
            .line-text {
                flex: 0 1 auto;
                min-width: 0;
                display: flex;
                flex-direction: column;
            }
            .line .look-line-main {
                line-height: 16px;
                font-weight: 500;
            }
            .look-line-main small {
                font-size: 13px;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .line-sub {
                font-size: 12px;
                line-height: 14px;
                color: var(--secondary-text-color);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .line-timeline {
                flex: none;
                margin-inline-start: auto;
            }

            @media (hover: hover) {
                .title.tap:hover,
                .arrow:not(:disabled):hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                .arrow:not(:disabled):hover {
                    color: var(--primary-text-color);
                }
                /* A tile is filled already, so it answers with its border. */
                .tile.tap:hover {
                    border-color: var(--secondary-text-color);
                }
                .list .row.tap:hover > * {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
                .day:hover {
                    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                }
            }
        `,
    ];
}

if (!customElements.get("state-time-card")) {
    customElements.define("state-time-card", StateTimeCard);
    const registry = window as unknown as { customCards?: CardRegistration[] };
    registry.customCards = registry.customCards ?? [];
    registry.customCards.push({
        type: "state-time-card",
        name: translate(browserLanguage(), "common.name"),
        description: translate(browserLanguage(), "common.description"),
        documentationURL: "https://github.com/jesmak/state-time-card",
        preview: true,
    });
    console.info(
        `%c  STATE-TIME-CARD \n%c  ${CARD_VERSION}    `,
        "color: orange; font-weight: bold; background: black",
        "color: white; font-weight: bold; background: dimgray",
    );
}

declare global {
    interface HTMLElementTagNameMap {
        "state-time-card": StateTimeCard;
    }
}
