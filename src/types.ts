import type { ActionConfig, LovelaceCardConfig } from "./hass";

/** A state the card counts. Written as a plain string when it has nothing but the state. */
export interface StateConfig {
    state: string;
    /** Shown instead of the state as Home Assistant translates it. */
    name?: string;
    /** Any CSS colour. Each state has a default from the theme. */
    color?: string;
    /** A History Stats sensor of type time for this state, starting at midnight, whose statistics give days the history no longer has. */
    counter?: string;
}

/** Tap, hold and double tap on a part that stands for an entity. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

export type Layout = "full" | "line";
export const LAYOUTS: Layout[] = ["full", "line"];

/** The full layout's parts that can be left out, in the order the card shows them. */
export type Part = "figures" | "timeline" | "chart";
export const PARTS: Part[] = ["figures", "timeline", "chart"];

export type FiguresStyle = "tiles" | "list";
export const FIGURES_STYLES: FiguresStyle[] = ["tiles", "list"];

export interface StateTimeCardConfig extends LovelaceCardConfig, ActionsConfig {
    entity: string;
    states: Array<string | StateConfig>;
    layout?: Layout;
    title?: string;
    /** The icon before the title and at the line's start, `DEFAULT_ICON` when left out. An empty one is no icon. */
    icon?: string;
    /** The range the bars open at. */
    days?: number;
    /** The full layout's parts left out. */
    hide?: Part[];
    /** How the day's figures are shown. */
    figures?: FiguresStyle;
    show_share?: boolean;
    show_average?: boolean;
    /** Arrows beside the date that step through the days. */
    day_arrows?: boolean;
    /** The card's rows where there is no layout tab. */
    rows?: number;
    /** The card's height in pixels, for a dashboard fitted by the pixel. */
    height?: number;
}

export const DEFAULT_ICON = "mdi:timer-outline";

/** The icon the card draws, or an empty string for none. */
export function iconOf({ icon }: Pick<StateTimeCardConfig, "icon">): string {
    return (icon ?? DEFAULT_ICON).trim();
}

/** The ranges offered for the bars, in days. */
export const RANGES = [14, 30, 60, 90];
export const DEFAULT_RANGE = 14;

/** Each state's colour when it sets none, in order: the theme's own where it has one. */
const COLORS = [
    "var(--primary-color)",
    "var(--state-time-card-second-color, #6b7d99)",
    "var(--info-color, #039be5)",
    "var(--warning-color, #ffa600)",
    "var(--success-color, #43a047)",
    "var(--error-color, #db4437)",
];

/** A counted state with what it is drawn with. From the seventh state on, the default colours come again, striped. */
export interface CountedState extends StateConfig {
    color: string;
    striped: boolean;
}

/**
 * A state as text. Home Assistant's YAML loader reads an unquoted `on` or `off` as a boolean, which can only have meant
 * that state, and a state such as `1` as a number.
 */
function stateText(state: unknown): string {
    if (typeof state === "boolean") return state ? "on" : "off";
    if (typeof state === "number" && Number.isFinite(state)) return String(state);
    return typeof state === "string" ? state : "";
}

/** The states as objects, each with its colour, an entry left without its state dropped. */
export function statesOf(config: Pick<StateTimeCardConfig, "states">): CountedState[] {
    return (config.states ?? [])
        .map((entry) =>
            typeof entry === "object" && entry !== null ? { ...entry, state: stateText(entry.state) } : { state: stateText(entry) },
        )
        .filter((entry) => entry.state)
        .map((state, index) => ({
            ...state,
            color: state.color || COLORS[index % COLORS.length]!,
            striped: !state.color && index >= COLORS.length,
        }));
}

/** What a state is filled with: its colour, striped at 45° from the seventh state on, at `tint` % of itself when given. */
export function fillOf(state: Pick<CountedState, "color" | "striped">, tint?: number): string {
    const line = tint === undefined ? state.color : `color-mix(in srgb, ${state.color} ${tint}%, transparent)`;
    if (!state.striped) return line;
    const ground = `color-mix(in srgb, ${state.color} ${Math.round((tint ?? 100) * 0.35)}%, transparent)`;
    return `repeating-linear-gradient(45deg, ${line} 0 3px, ${ground} 3px 6px)`;
}

/** The parts the full layout shows. */
export function partsOf(config: Pick<StateTimeCardConfig, "hide">): Part[] {
    return PARTS.filter((part) => !config.hide?.includes(part));
}
