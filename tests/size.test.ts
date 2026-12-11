import { describe, expect, it } from "vitest";

import { contentHeight, heightOf, leastHeight, rowRange, rowsFor, rowsOf, spareOf, tileHeight, tileLines } from "../src/size";
import type { StateTimeCardConfig } from "../src/types";

const config = (states: number, rest: Partial<StateTimeCardConfig> = {}): StateTimeCardConfig => ({
    type: "custom:state-time-card",
    entity: "sensor.desk",
    states: Array.from({ length: states }, (_, index) => `s${index}`),
    ...rest,
});

describe("tileLines", () => {
    it("fills lines of three with twos for the rest, never a line of one", () => {
        expect(tileLines(1)).toEqual([1]);
        expect(tileLines(2)).toEqual([2]);
        expect(tileLines(3)).toEqual([3]);
        expect(tileLines(4)).toEqual([2, 2]);
        expect(tileLines(5)).toEqual([3, 2]);
        expect(tileLines(6)).toEqual([3, 3]);
        expect(tileLines(7)).toEqual([3, 2, 2]);
        expect(tileLines(8)).toEqual([3, 3, 2]);
    });
});

describe("rows", () => {
    it("are whole rows of 56 px with 8 px between them", () => {
        expect(heightOf(6)).toBe(376);
        expect(rowsFor(376)).toBe(6);
        expect(rowsFor(377)).toBe(7);
    });

    it("hold the default two states with every part in six rows, as on the desk", () => {
        expect(rowRange("full", config(2))).toEqual({ least: 6, preferred: 6 });
        expect(contentHeight(config(2), 80)).toBeLessThanOrEqual(heightOf(6));
    });

    it("grow with the tile lines", () => {
        expect(rowRange("full", config(7)).preferred).toBeGreaterThan(rowRange("full", config(3)).preferred);
    });

    it("leave the chart nothing to grow when it is hidden", () => {
        const { least, preferred } = rowRange("full", config(2, { hide: ["chart"] }));
        expect(least).toBe(preferred);
    });

    it("are held to the least, and the line is one", () => {
        expect(rowsOf("full", config(2), 2)).toBe(rowRange("full", config(2)).least);
        expect(rowsOf("line", config(2), 4)).toBe(1);
    });

    it("leave out the share of a single state, and of more only when switched off", () => {
        expect(contentHeight(config(1), 80)).toBe(contentHeight(config(1, { show_share: false }), 80));
        expect(contentHeight(config(2), 80) - contentHeight(config(2, { show_share: false }), 80)).toBe(
            tileHeight(true, true) - tileHeight(false, true),
        );
    });

    it("count the list's rows and leave the tiles' share alone there", () => {
        const list = (states: number) => contentHeight(config(states, { figures: "list" }), 80);
        expect(list(5) - list(4)).toBe(22);
        expect(list(3)).toBe(contentHeight(config(3, { figures: "list", show_share: false }), 80));
    });

    it("hold the least height at a 40 px chart, and the line at one row", () => {
        expect(leastHeight("full", config(2))).toBe(contentHeight(config(2), 40));
        expect(leastHeight("line", config(2))).toBe(56);
    });
});

describe("spareOf", () => {
    it("grows each gap by at most 12 px and puts the rest above and below", () => {
        expect(spareOf(20, 2)).toEqual({ gap: 10, edge: 0 });
        expect(spareOf(40, 2)).toEqual({ gap: 12, edge: 8 });
        expect(spareOf(10, 0)).toEqual({ gap: 0, edge: 5 });
        expect(spareOf(-4, 2)).toEqual({ gap: 0, edge: 0 });
    });
});
