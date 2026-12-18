/**
 * The card's visual editor: its layout, title, icon and entity, then the states it counts, each opening its name, colour
 * and counter, with the states the entity has had offered to add, then the full layout's parts and their settings, the
 * range, and the interactions. A setting the chosen layout or a hidden part has no use for is hidden and stays in the
 * configuration. The card's rows where there is no layout tab, and its height in pixels, are set in YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { fetchChanges } from "./data";
import {
    dropdown,
    editorHelperStyle,
    editorList,
    editorListStyle,
    editorTools,
    helperOf,
    hiddenOf,
    interactionsSection,
    layoutField,
    shownField,
    shownOf,
    Typing,
    typedOnly,
} from "./editor-parts";
import type { ItemRow, Text } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { DEFAULT_ICON, DEFAULT_RANGE, FIGURES_STYLES, LAYOUTS, PARTS, RANGES } from "./types";
import type { Layout, Part, StateConfig, StateTimeCardConfig } from "./types";

interface SchemaEntry {
    name: string;
}

/** How far back the entity's history is read for the states it has had. */
const SEEN_DAYS = 30;

/** The layout, the title, the icon and the entity. */
function topSchema(text: Text): unknown[] {
    return [
        layoutField(LAYOUTS, text),
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        { name: "entity", required: true, selector: { entity: {} } },
    ];
}

/** The full layout's parts, each part's own settings while it is shown, the range, and the interactions. */
function restSchema(layout: Layout, shown: Part[], text: Text): unknown[] {
    const full = layout === "full";
    const figures = full && shown.includes("figures");
    return [
        ...(full ? [shownField(PARTS, (part) => text(`editor.part_${part}`))] : []),
        ...(figures
            ? [
                  dropdown("figures", FIGURES_STYLES, text),
                  { name: "show_share", selector: { boolean: {} } },
                  { name: "show_average", selector: { boolean: {} } },
                  { name: "day_arrows", selector: { boolean: {} } },
              ]
            : []),
        ...(full
            ? [
                  {
                      name: "days",
                      required: true,
                      selector: {
                          select: {
                              mode: "dropdown",
                              options: RANGES.map((days) => ({
                                  value: String(days),
                                  label: text("card.days").replace("{count}", String(days)),
                              })),
                          },
                      },
                  },
              ]
            : []),
        interactionsSection(),
    ];
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    icon: DEFAULT_ICON,
    figures: "tiles",
    show_share: true,
    show_average: true,
    day_arrows: false,
};

/** The configuration as the forms' data, with the defaults in force shown and the parts as ticks. */
export function formData(config: StateTimeCardConfig): Record<string, unknown> {
    return { ...DEFAULTS, ...config, days: String(config.days ?? DEFAULT_RANGE), shown: shownOf(PARTS, config.hide) };
}

/** The forms' data as the configuration, with the defaults and empty fields left out, so it stays as short as one written by hand. */
export function configFromForm(data: Record<string, unknown>, states: StateTimeCardConfig["states"]): StateTimeCardConfig {
    const { shown, ...rest } = data;
    const config: Record<string, unknown> = { ...rest, states };
    // A cleared icon is none, as an icon left out is the default.
    config.icon ??= "";
    if (Array.isArray(shown)) {
        const hide = hiddenOf(PARTS, PARTS, shown as string[], config.hide as string[] | undefined);
        if (hide.length) config.hide = hide;
        else delete config.hide;
    }
    for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value) delete config[key];
    const days = Number(config.days);
    if (!days || days === DEFAULT_RANGE) delete config.days;
    else config.days = days;
    // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
    if (!config.title) delete config.title;
    return config as unknown as StateTimeCardConfig;
}

/** A state with nothing but its state as a plain string, its empty settings left out. */
export function tidyState(entry: StateConfig): string | StateConfig {
    const tidy: StateConfig = { state: entry.state };
    for (const key of ["name", "color", "counter"] as const) if (entry[key]) tidy[key] = entry[key];
    return Object.keys(tidy).length === 1 ? tidy.state : tidy;
}

/** States that say the entity was out of reach rather than in a state of its own, never offered to count. */
const NOT_STATES = ["unavailable", "unknown"];

/** The states the entity has had, in the order it last had them, the newest first, without those already counted. */
export function seenStates(history: Array<{ state: string }>, current: string | undefined, counted: string[]): string[] {
    const seen = [...(current ? [current] : []), ...history.map((change) => change.state).reverse()];
    return [...new Set(seen)].filter((value) => value && !counted.includes(value) && !NOT_STATES.includes(value));
}

@customElement("state-time-card-editor")
export class StateTimeCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: StateTimeCardConfig = { type: "custom:state-time-card", entity: "", states: [] };
    /** The state whose settings are open, one at a time. */
    @state() private open?: number;
    /** Whether the states to add are shown. */
    @state() private adding = false;
    /** The states the entity has had lately, and the entity they were read for. */
    @state() private seen: { entity: string; states: string[] } = { entity: "", states: [] };
    @state() private typed = "";
    private typing = new Typing(this, () => this.send());

    public setConfig(config: StateTimeCardConfig): void {
        this.config = { ...config, states: [...(config.states ?? [])] };
    }

    private get layoutName(): Layout {
        return this.config.layout ?? "full";
    }

    private get entries(): StateConfig[] {
        return (this.config.states ?? []).map((entry) => (typeof entry === "string" ? { state: entry } : { ...entry }));
    }

    protected updated(): void {
        this.readSeen();
    }

    /** Reads the states the entity has had from its history, once for each entity picked. */
    private async readSeen(): Promise<void> {
        const entity = this.config.entity;
        if (!this.hass?.callWS || !entity || this.seen.entity === entity) return;
        this.seen = { entity, states: [] };
        const now = Date.now();
        try {
            // Every change, oldest first, so seenStates can order them by when each was last seen.
            const changes = await fetchChanges(this.hass, entity, now - SEEN_DAYS * 86_400_000, now);
            // A repeat of the same state adds nothing, and a chatty entity has many.
            const states = changes.map((change) => change.state).filter((state, index, all) => state !== all[index - 1]);
            if (this.config.entity === entity) this.seen = { entity, states };
        } catch (error) {
            console.error("state-time-card: the recorder didn't answer", error);
        }
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const text = (key: string) => this.text(key);
        const data = formData(this.config);
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(topSchema(text))} ${this.stateList()}
            <p class="editor-helper">${this.text("editor.states_helper")}</p>
            ${form(restSchema(this.layoutName, shownOf(PARTS, this.config.hide) as Part[], text))}`;
    }

    /** The states counted, each opening its settings, and the states the entity has had to add. */
    private stateList(): TemplateResult {
        const entries = this.entries;
        const entity = this.hass?.states[this.config.entity];
        const shownName = (value: string) => (entity && this.hass?.formatEntityState?.(entity, value)) || value;
        const row = (entry: StateConfig, index: number): ItemRow => {
            const open = this.open === index;
            return {
                icon: entry.counter ? "mdi:counter" : "mdi:circle-medium",
                title: entry.name || shownName(entry.state),
                sub: entry.state,
                open,
                toggle: () => (this.open = open ? undefined : index),
                tools: editorTools(
                    index,
                    entries.length,
                    { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
                    (by) => this.moveState(index, by),
                    () => this.removeState(index),
                ),
                form: () =>
                    html`<ha-form
                        .hass=${this.hass}
                        .data=${entry}
                        .schema=${this.stateSchema()}
                        .computeLabel=${(field: SchemaEntry) => this.text(`editor.${field.name}`)}
                        .computeHelper=${(field: SchemaEntry) => helperOf((key) => this.text(key), field.name)}
                        @value-changed=${(event: CustomEvent<{ value: StateConfig }>) => this.setState(index, event.detail.value)}
                    ></ha-form>`,
            };
        };
        const offered = seenStates(
            (this.seen.entity === this.config.entity ? this.seen.states : []).map((value) => ({ state: value })),
            entity?.state,
            entries.map((entry) => entry.state),
        );
        const adding = this.adding
            ? html`<div class="adding">
                  ${
                      offered.length
                          ? html`<div class="offered">
                                ${offered.map(
                                    (value) =>
                                        html`<button class="offer" @click=${() => this.addState(value)}>
                                            ${shownName(value)}${shownName(value) === value ? nothing : html` <small>${value}</small>`}
                                        </button>`,
                                )}
                            </div>`
                          : html`<p class="none">${this.text("editor.states_none_seen")}</p>`
                  }
                  <ha-form
                      .hass=${this.hass}
                      .data=${{ state_typed: this.typed }}
                      .schema=${[{ name: "state_typed", selector: { text: {} } }]}
                      .computeLabel=${() => this.text("editor.state_typed")}
                      .computeHelper=${() => this.text("editor.state_typed_helper")}
                      @value-changed=${(event: CustomEvent<{ value: { state_typed?: string } }>) => {
                          event.stopPropagation();
                          this.typed = event.detail.value.state_typed ?? "";
                      }}
                      @keydown=${(event: KeyboardEvent) => event.key === "Enter" && this.addTyped()}
                      @focusout=${() => this.addTyped()}
                  ></ha-form>
              </div>`
            : nothing;
        return editorList(
            entries.map(row),
            { heading: this.text("editor.states"), none: this.text("editor.states_none"), add: this.text("editor.state_add") },
            () => (this.adding = !this.adding),
            { adding: this.adding, after: adding },
        );
    }

    private stateSchema(): unknown[] {
        return [
            { name: "name", selector: { text: {} } },
            { name: "color", selector: { text: {} } },
            { name: "counter", selector: { entity: { filter: { domain: "sensor", integration: "history_stats" } } } },
        ];
    }

    private setState(index: number, value: StateConfig): void {
        const entries = this.entries;
        const before = entries[index];
        entries[index] = { ...value, state: before?.state ?? value.state };
        this.commitStates(entries, typedOnly(entries[index], before, ["name", "color"]));
    }

    private moveState(index: number, by: number): void {
        const entries = this.entries;
        const target = index + by;
        if (target < 0 || target >= entries.length) return;
        [entries[index], entries[target]] = [entries[target]!, entries[index]!];
        if (this.open === index) this.open = target;
        else if (this.open === target) this.open = index;
        this.commitStates(entries);
    }

    private removeState(index: number): void {
        const entries = this.entries.filter((_, at) => at !== index);
        if (this.open === index) this.open = undefined;
        else if (this.open !== undefined && this.open > index) this.open -= 1;
        this.commitStates(entries);
    }

    private addState(value: string): void {
        const entries = this.entries;
        if (!value || entries.some((entry) => entry.state === value)) return;
        this.commitStates([...entries, { state: value }]);
    }

    private addTyped(): void {
        const value = this.typed.trim();
        if (!value) return;
        this.addState(value);
        this.typed = "";
    }

    private commitStates(entries: StateConfig[], typed = false): void {
        this.commit({ ...this.config, states: entries.map(tidyState) }, typed);
    }

    private valueChanged(event: CustomEvent<{ value: Record<string, unknown> }>): void {
        // The forms show the defaults. The states are edited in their own list.
        const config = configFromForm(event.detail.value, this.config.states ?? []);
        if (config.entity !== this.config.entity) this.adding = false;
        this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, ["title"]));
    }

    private commit(config: StateTimeCardConfig, typed = false): void {
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        editorListStyle,
        editorHelperStyle,
        css`
            .adding {
                display: flex;
                flex-direction: column;
                gap: 12px;
                margin-top: 12px;
            }
            .offered {
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
            }
            .offer {
                font: inherit;
                font-size: 12px;
                line-height: 18px;
                padding: 3px 10px;
                border-radius: 999px;
                border: 1px solid var(--divider-color);
                background: none;
                color: var(--primary-text-color);
                cursor: pointer;
            }
            .offer small {
                color: var(--secondary-text-color);
            }
            .offer:focus-visible {
                outline: 2px solid var(--primary-color);
                outline-offset: 1px;
            }
            @media (hover: hover) {
                .offer:hover {
                    border-color: var(--secondary-text-color);
                }
            }
            .none {
                margin: 0;
                font-size: 12px;
                color: var(--secondary-text-color);
            }
        `,
    ];
}

declare global {
    interface HTMLElementTagNameMap {
        "state-time-card-editor": StateTimeCardEditor;
    }
}
