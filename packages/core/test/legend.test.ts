import { describe, expect, it } from "vitest";
import { caseLegend, LEGEND_CASES, LEGEND_PARTS, legendName } from "../src/legend";
import { LEGEND_COLORS } from "../src/legendColors";
import { LINE_LEGEND } from "../src/lineLegend";
import { SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";
import type { OverlayKind } from "../src/scene";
import { AtlasViewer } from "../src/three/viewer";
import { atlas } from "./helpers";

const rows = Object.entries(LEGEND_COLORS).map(([id, keys]) => ({ id, pairs: keys.split(" ").map((k) => k.split(":")) }));

describe("図の色の説明", () => {
  it("描いている色のすべてに名前がある", () => {
    for (const { id, pairs } of rows) {
      expect(SCENARIO_BY_ID[id], id).toBeDefined();
      for (const [part, color] of pairs) expect(legendName(id, part, color, !!SCENARIO_BY_ID[id].classification), `${id} ${part}:${color}`).toBeDefined();
    }
  });

  it("使われない名前や、症例の ID・色の書き違いがない", () => {
    const parts = new Set(rows.flatMap((r) => r.pairs.flatMap(([p]) => [p, p.split("-")[0]])));
    expect(Object.keys(LEGEND_PARTS).filter((p) => !parts.has(p))).toEqual([]);
    const used = new Set(rows.flatMap((r) => r.pairs.filter(([p]) => p === "bone").map(([, c]) => `${r.id} ${c}`)));
    expect(Object.entries(LEGEND_CASES).flatMap(([id, x]) => Object.keys(x).map((c) => `${id} ${c}`)).filter((k) => !used.has(k))).toEqual([]);
  });

  it("1 つの症例の中で、同じ色や同じ名前を 2 度出さない", () => {
    for (const s of SCENARIOS) {
      const items = caseLegend(s);
      for (const line of [undefined, true]) {
        const colors = items.filter((x) => x.line === line).flatMap((x) => x.colors);
        expect(new Set(colors).size, s.id).toBe(colors.length);
      }
      for (const l of ["en", "ja"] as const) expect(new Set(items.map((x) => x.name[l])).size, `${s.id} ${items.map((x) => x.name[l])}`).toBe(items.length);
    }
  });

  it("作図の線の色が、描いている色と過不足なく合う", () => {
    for (const kind of Object.keys(LINE_LEGEND) as OverlayKind[]) {
      const drawn = new Set<string>();
      const viewer = { atlas, locale: "en", lookup: () => [0, 0, 0], addLabel: () => {}, addOverlay: (_: string, __: unknown, o: { color: number }) => drawn.add(o.color.toString(16).padStart(6, "0")) };
      (AtlasViewer.prototype as unknown as { addSceneOverlay: (this: unknown, k: OverlayKind) => void }).addSceneOverlay.call(viewer, kind);
      expect(LINE_LEGEND[kind].map(([c]) => c).sort(), kind).toEqual([...drawn].sort());
    }
  });
});
