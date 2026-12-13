import { describe, expect, it, vi } from "vitest";

import { DAY, HOUR, startOfDay } from "../src/data";
import type { Change } from "../src/data";
import { configFromForm, formData, seenStates, tidyState } from "../src/editor";
import type { HomeAssistant } from "../src/hass";
import { leastHeight } from "../src/size";
import { averageOf, durationParts, orderOf, stubConfig, titleOf } from "../src/state-time-card";
import type { StateTimeCard } from "../src/state-time-card";
import { fillOf, statesOf } from "../src/types";
import type { StateTimeCardConfig } from "../src/types";

describe("clicking a bar", () => {
    it("shows the bar's day at the top, and today again on a second click", async () => {
        const zone = "UTC";
        const midnight = startOfDay(Date.now(), zone);
        const card = document.createElement("state-time-card") as StateTimeCard;
        card.setConfig({ type: "custom:state-time-card", entity: "switch.tv", states: ["on"] });
        card.hass = {
            states: { "switch.tv": { entity_id: "switch.tv", state: "off", last_changed: "", attributes: {} } },
            config: { time_zone: zone },
            language: "en",
        };
        // Three days ago the TV was on for two hours, and off since.
        (card as unknown as { changes: Change[] }).changes = [
            { time: midnight - 3 * DAY, state: "off" },
            { time: midnight - 3 * DAY + 8 * HOUR, state: "on" },
            { time: midnight - 3 * DAY + 10 * HOUR, state: "off" },
        ];
        document.body.appendChild(card);
        await card.updateComplete;
        const root = card.shadowRoot as ShadowRoot;
        const text = (selector: string) => (root.querySelector(selector)?.textContent ?? "").replace(/\s+/g, " ").trim();
        const bar = () => [...root.querySelectorAll<HTMLButtonElement>(".day")].at(-4) as HTMLButtonElement;
        const today = text(".date");
        expect(text(".tile-time")).toBe("0min");

        bar().click();
        await card.updateComplete;
        expect(text(".date")).not.toBe(today);
        expect(text(".tile-time")).toBe("2h00min");
        expect(bar().classList.contains("shown")).toBe(true);
        expect(root.querySelectorAll(".segment:not(.other)")).toHaveLength(1);

        bar().click();
        await card.updateComplete;
        expect(text(".date")).toBe(today);
        expect(text(".tile-time")).toBe("0min");
        card.remove();
    });
});

describe("the range's pills", () => {
    it("mark the chosen range with the class the shared style colours", async () => {
        const card = document.createElement("state-time-card") as StateTimeCard;
        card.setConfig({ type: "custom:state-time-card", entity: "switch.tv", states: ["on"] });
        card.hass = {
            states: { "switch.tv": { entity_id: "switch.tv", state: "off", last_changed: "", attributes: {} } },
            config: { time_zone: "UTC" },
            language: "en",
        };
        document.body.appendChild(card);
        await card.updateComplete;
        const pills = [...(card.shadowRoot as ShadowRoot).querySelectorAll<HTMLButtonElement>(".look-pill")];
        const marked = () => pills.map((pill) => pill.matches(".look-pill.on"));
        expect(marked().filter(Boolean)).toHaveLength(1);
        for (const [index, pill] of pills.entries()) {
            pill.click();
            await card.updateComplete;
            expect(marked()).toEqual(pills.map((_, other) => other === index));
        }
        card.remove();
    });
});

describe("asking the recorder", () => {
    /** A recorder whose answers wait until the test gives them, and the calls it was given. */
    function recorder() {
        const calls: Array<{ start_time: string; answer: (rows: Array<Record<string, unknown>>) => void; fail: () => void }> = [];
        const callWS = (message: Record<string, unknown>) =>
            new Promise((resolve, reject) => {
                const id = (message.entity_ids as string[])[0]!;
                calls.push({
                    start_time: String(message.start_time),
                    answer: (rows) => resolve({ [id]: rows }),
                    fail: () => reject(new Error("down")),
                });
            });
        return { calls, callWS };
    }
    const settle = async () => {
        for (let round = 0; round < 5; round++) await new Promise((resolve) => setTimeout(resolve, 0));
    };
    const hassOf = (callWS: unknown, state: string, lastChanged: number) =>
        ({
            states: { "switch.tv": { entity_id: "switch.tv", state, last_changed: new Date(lastChanged).toISOString(), attributes: {} } },
            config: { time_zone: "UTC" },
            language: "en",
            callWS,
        }) as unknown as HomeAssistant;
    const mount = (callWS: unknown, lastChanged: number) => {
        const card = document.createElement("state-time-card") as StateTimeCard;
        card.setConfig({ type: "custom:state-time-card", entity: "switch.tv", states: ["on"] });
        card.hass = hassOf(callWS, "off", lastChanged);
        document.body.appendChild(card);
        return card;
    };

    it("asks again for a range chosen while it was asking for another", async () => {
        const { calls, callWS } = recorder();
        const card = mount(callWS, Date.now() - HOUR);
        await settle();
        expect(calls).toHaveLength(1);
        (card as unknown as { range: number }).range = 90;
        await settle();
        calls[0]!.answer([{ s: "off", lu: (Date.now() - HOUR) / 1000 }]);
        await settle();
        expect(calls).toHaveLength(2);
        expect(Date.parse(calls[1]!.start_time)).toBeLessThan(Date.parse(calls[0]!.start_time));
        card.remove();
    });

    it("keeps a change the entity made while the first answer was on its way", async () => {
        const { calls, callWS } = recorder();
        const card = mount(callWS, Date.now() - HOUR);
        await settle();
        const changed = Date.now();
        card.hass = hassOf(callWS, "on", changed);
        await settle();
        calls[0]!.answer([{ s: "off", lu: (Date.now() - HOUR) / 1000 }]);
        await settle();
        expect((card as unknown as { changes: Change[] }).changes.at(-1)).toEqual({ time: changed, state: "on" });
        card.remove();
    });

    it("doesn't ask over and over a recorder that doesn't answer", async () => {
        const { calls, callWS } = recorder();
        const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
        const card = mount(callWS, Date.now() - HOUR);
        await settle();
        calls[0]!.fail();
        await settle();
        expect(calls).toHaveLength(1);
        quiet.mockRestore();
        card.remove();
    });
});

describe("durationParts", () => {
    it("rounds to the minute and carries a full hour", () => {
        expect(durationParts(7.15)).toEqual({ hours: 7, minutes: 9 });
        expect(durationParts(1.9999)).toEqual({ hours: 2, minutes: 0 });
        expect(durationParts(0.25)).toEqual({ hours: 0, minutes: 15 });
    });
});

describe("averageOf", () => {
    it("averages the days with a value, leaving today out", () => {
        expect(averageOf([null, 2, 4, 100])).toBe(3);
        expect(averageOf([null, 5])).toBeNull();
    });
});

describe("stubConfig", () => {
    it("picks an entity that is on or off", () => {
        const hass = { states: { "sensor.a": {}, "switch.tv": {} } } as unknown as HomeAssistant;
        expect(stubConfig(hass)).toEqual({ entity: "switch.tv", states: ["on"] });
    });
});

describe("statesOf", () => {
    it("gives each state the theme's colour in order unless it has its own", () => {
        const states = statesOf({ states: ["on", { state: "idle", color: "red" }] });
        expect(states).toEqual([
            { state: "on", color: "var(--primary-color)", striped: false },
            { state: "idle", color: "red", striped: false },
        ]);
    });

    it("reads an unquoted on or off and a number, which Home Assistant's YAML loader doesn't keep as text", () => {
        const states = statesOf({ states: [true, { state: false }, "idle", 1, { state: 2 }] as unknown as string[] });
        expect(states.map((entry) => entry.state)).toEqual(["on", "off", "idle", "1", "2"]);
    });

    it("starts the colours over from the seventh state, striped", () => {
        const states = statesOf({ states: ["a", "b", "c", "d", "e", "f", "g", { state: "h", color: "red" }] });
        expect(states[6]).toEqual({ state: "g", color: "var(--primary-color)", striped: true });
        expect(states[7]?.striped).toBe(false);
        expect(fillOf(states[6]!)).toContain("repeating-linear-gradient(45deg");
        expect(fillOf(states[0]!)).toBe("var(--primary-color)");
    });
});

describe("orderOf", () => {
    it("puts the largest time first and a state without one last", () => {
        expect(orderOf([1, null, 3, 2])).toEqual([2, 3, 0, 1]);
    });
});

describe("titleOf", () => {
    it("takes the entity's name when unset, and a space as no title", () => {
        expect(titleOf({}, "Desk")).toBe("Desk");
        expect(titleOf({ title: " " }, "Desk")).toBe("");
        expect(titleOf({ title: "Work" }, "Desk")).toBe("Work");
    });
});

describe("the card's height", () => {
    const make = (extra: Partial<StateTimeCardConfig>, layout?: string) => {
        const card = document.createElement("state-time-card") as StateTimeCard;
        card.setConfig({ type: "custom:state-time-card", entity: "sensor.desk", states: ["standing", "sitting"], ...extra });
        card.layout = layout;
        return card;
    };
    const gridRows = (card: StateTimeCard) => card.getGridOptions().rows;

    it("takes the rows its parts need, or the rows given, never under the least", () => {
        expect(make({}).getGridOptions()).toMatchObject({ rows: 6, min_rows: 6, min_columns: 12 });
        expect(gridRows(make({ rows: 9 }))).toBe(9);
        expect(gridRows(make({ rows: 2 }))).toBe(6);
    });

    it("gives a sections view whose layout tab sets no rows the rows set in YAML", () => {
        expect(gridRows(make({ rows: 9 }, "grid"))).toBe(9);
    });

    it("gives the layout tab's rows the say over rows and a height in a sections view", () => {
        const held = make({ rows: 9, height: 700, grid_options: { rows: 7 } }, "grid");
        expect(gridRows(held)).toBe(7);
        expect(held.getCardSize()).toBe((7 * 64 - 8 - 1) / 50);
    });

    it("takes a height in pixels as the whole rows it rounds up to, never under what the content needs", () => {
        expect(gridRows(make({ height: 500 }))).toBe(8);
        const desk = { type: "custom:state-time-card", entity: "sensor.desk", states: ["standing", "sitting"] };
        expect(make({ height: 100 }).getCardSize()).toBe((leastHeight("full", desk) - 1) / 50);
    });

    it("locks the line to one row", () => {
        expect(make({ layout: "line", rows: 4 }).getGridOptions()).toMatchObject({ rows: 1, min_rows: 1, max_rows: 1 });
    });
});

describe("the card's checks", () => {
    const card = () => document.createElement("state-time-card") as StateTimeCard;
    const base = { type: "custom:state-time-card", entity: "switch.tv", states: ["on"] };

    it("names an option it no longer reads", () => {
        expect(() => card().setConfig({ ...base, row_step: "half" })).toThrow(/row_step/);
    });

    it("refuses no states, a range it doesn't offer, and rows or a height that aren't a positive number", () => {
        expect(() => card().setConfig({ ...base, states: [] })).toThrow();
        expect(() => card().setConfig({ ...base, days: 7 })).toThrow();
        expect(() => card().setConfig({ ...base, rows: 0 })).toThrow();
        expect(() => card().setConfig({ ...base, height: "376" } as unknown as StateTimeCardConfig)).toThrow();
    });

    it("refuses an unknown layout or part", () => {
        expect(() => card().setConfig({ ...base, layout: "compact" } as unknown as StateTimeCardConfig)).toThrow();
        expect(() => card().setConfig({ ...base, hide: ["legend"] } as unknown as StateTimeCardConfig)).toThrow();
    });
});

describe("the editor", () => {
    const config: StateTimeCardConfig = {
        type: "custom:state-time-card",
        entity: "sensor.desk",
        states: ["standing", { state: "sitting", name: "Sitting", color: "#6b7d99", counter: "sensor.sitting_time" }],
        days: 30,
        hide: ["timeline"],
        figures: "list",
        day_arrows: true,
    };

    it("round-trips a configuration", () => {
        expect(configFromForm(formData(config), config.states)).toEqual(config);
    });

    it("brings the default title back when it is cleared, and keeps a space as no title", () => {
        expect(configFromForm({ ...formData(config), title: "" }, config.states)).not.toHaveProperty("title");
        expect(configFromForm({ ...formData(config), title: " " }, config.states)).toHaveProperty("title", " ");
    });

    it("leaves out the defaults and an icon cleared", () => {
        const value = {
            ...formData(config),
            days: "14",
            shown: ["figures", "timeline", "chart"],
            figures: "tiles",
            day_arrows: false,
            icon: "",
        };
        expect(configFromForm(value, ["on"])).toEqual({ type: "custom:state-time-card", entity: "sensor.desk", states: ["on"] });
    });

    it("writes a state with nothing else as a string", () => {
        expect(tidyState({ state: "on", name: "", color: "" })).toBe("on");
        expect(tidyState({ state: "on", name: "TV" })).toEqual({ state: "on", name: "TV" });
    });

    it("offers the states the entity has had, the newest first, without those counted", () => {
        const history = [{ state: "off" }, { state: "on" }, { state: "idle" }, { state: "on" }];
        expect(seenStates([...history, { state: "unavailable" }], "playing", ["idle"])).toEqual(["playing", "on", "off"]);
        expect(seenStates([{ state: "on" }, { state: "off" }, { state: "on" }, { state: "idle" }], undefined, [])).toEqual([
            "idle",
            "on",
            "off",
        ]);
    });
});
