/**
 * The card's height in a sections view's rows, from its configuration alone: the parts the full layout shows and the
 * number of states, never its width or its data. The chart, the one part whose height could be anything, takes what
 * the rows leave. The line is one row.
 */
import { partsOf, statesOf } from "./types";
import type { Layout, StateTimeCardConfig } from "./types";

/** A sections view's row and the gap between two, in pixels. */
const ROW = 56;
const ROW_GAP = 8;

/** The gap between the card's parts, and its padding and border top and bottom together. Rows are counted with the 16 px padding. */
export const PART_GAP = 12;
const EDGES = 2 * 16 + 2 * 1;

/** The header row. */
const HEADER = 32;

/** A tile's lines and edges: its top and bottom padding, its name, its time, its average, the share and the room above it, its border. */
export const TILE = { top: 6, name: 16, time: 28, average: 14, shareGap: 4, share: 16, bottom: 2, bottomBare: 6, border: 2 };
const TILE_GAP = 8;
/** The list's headings and each of its rows. */
const LIST_HEAD = 16;
const LIST_ROW = 22;
/** The timeline's track and the hours under it. */
const TIMELINE = 14 + 18;
/** The range pills, and the dates under the chart's plot. */
const PILLS = 26;
const DATES = 18;

/** A chart's least height, and the height it has at the card's default rows. */
const CHART_LEAST = 40;
const CHART_DEFAULT = 80;

/** What a part's spare room may add to each gap before the rest goes above and below the parts. */
const GAP_GROWTH = 12;

/** Tiles in lines of three, with twos for the rest, so no line holds one: 4 is 2+2, 7 is 3+2+2. One state is one tile. */
export function tileLines(count: number): number[] {
    if (count <= 1) return count ? [1] : [];
    const twos = count % 3 === 1 ? 2 : count % 3 === 2 ? 1 : 0;
    return [...Array<number>((count - 2 * twos) / 3).fill(3), ...Array<number>(twos).fill(2)];
}

/** One tile's height, by what it shows. */
export function tileHeight(share: boolean, average: boolean): number {
    const t = TILE;
    return t.top + t.name + t.time + (average ? t.average : 0) + (share ? t.shareGap + t.share + t.bottom : t.bottomBare) + t.border;
}

/** The day's figures' height. A single state has no share. */
function figuresHeight(config: StateTimeCardConfig): number {
    const count = statesOf(config).length;
    const average = config.show_average !== false;
    if (config.figures === "list") return LIST_HEAD + count * LIST_ROW;
    const lines = tileLines(count).length;
    return lines * tileHeight(config.show_share !== false && count > 1, average) + Math.max(0, lines - 1) * TILE_GAP;
}

/** The heights of the full layout's parts under the header, in order, the chart's plot `chart` px high. */
export function partHeights(config: StateTimeCardConfig, chart: number): number[] {
    const heights: number[] = [];
    for (const part of partsOf(config)) {
        if (part === "figures") heights.push(figuresHeight(config));
        if (part === "timeline") heights.push(TIMELINE);
        if (part === "chart") heights.push(PILLS, chart + DATES);
    }
    return heights;
}

/** The full layout's content in pixels with its chart's plot `chart` px high, padding and border included. */
export function contentHeight(config: StateTimeCardConfig, chart: number): number {
    return EDGES + HEADER + partHeights(config, chart).reduce((sum, height) => sum + PART_GAP + height, 0);
}

/** The whole rows that hold that many pixels. */
export function rowsFor(pixels: number): number {
    return Math.ceil((pixels + ROW_GAP) / (ROW + ROW_GAP) - 1e-9);
}

/** The height of that many rows in pixels, the gaps between them included. */
export function heightOf(rows: number): number {
    return rows * (ROW + ROW_GAP) - ROW_GAP;
}

/** The least height of the card's content, the chart at its least. */
export function leastHeight(layout: Layout, config: StateTimeCardConfig): number {
    return layout === "line" ? ROW : contentHeight(config, CHART_LEAST);
}

/** A layout's least and default rows. Without a chart nothing grows, and the two are the same. */
export function rowRange(layout: Layout, config: StateTimeCardConfig): { least: number; preferred: number } {
    if (layout === "line") return { least: 1, preferred: 1 };
    const least = rowsFor(contentHeight(config, CHART_LEAST));
    return { least, preferred: Math.max(least, rowsFor(contentHeight(config, CHART_DEFAULT))) };
}

/** The rows the card is drawn at: the rows given, held to the least, or the default. */
export function rowsOf(layout: Layout, config: StateTimeCardConfig, given: number | undefined): number {
    if (layout === "line") return 1;
    const { least, preferred } = rowRange(layout, config);
    return given === undefined ? preferred : Math.max(least, Math.round(given));
}

/**
 * Where a card without a chart puts the room its height leaves: each gap between its parts grows by up to 12 px, and
 * the rest goes evenly above and below them. Each share is rounded down to 1/64 px.
 */
export function spareOf(spare: number, gaps: number): { gap: number; edge: number } {
    const floor = (value: number) => Math.floor(value * 64) / 64;
    if (spare <= 0) return { gap: 0, edge: 0 };
    const gap = gaps ? floor(Math.min(GAP_GROWTH, spare / gaps)) : 0;
    return { gap, edge: floor((spare - gap * gaps) / 2) };
}
