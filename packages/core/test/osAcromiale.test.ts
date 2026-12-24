import { describe, expect, it } from "vitest";
import { fromLocal, toLocal } from "../src/anatomy";
import type { Local } from "../src/anatomy";
import { fractureAxes, fracturedPoint, fragmentAt, OS_ACROMIALE_SCREWS, osAcromiale } from "../src/fracture";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("肩峰骨 (%s)", (side) => {
  const bone = `scapula_${side}`;
  const spec = osAcromiale(side, { gap: 3, tilt: 8 });
  const f = fractureAxes(atlas, spec)!;
  const at = (p: Local) => fragmentAt(spec, f, fromLocal(f, p));
  it("肩峰の前だけが分かれ、烏口突起・関節窩・肩峰のうしろは残る", () => {
    expect(at([16, 32, -2])).toBe(0);
    expect(spec.fragments[at([12, 31, -12.6])].removed).toBe(true);
    for (const p of [[-8, 22, 20], [4, 20, 26], [-5, 0, 0], [10, 27, -24]] as Local[]) expect(at(p)).toBe(2);
  });
  it("前の骨は下へ傾く", () => {
    const p: Local = [18, 32, 3];
    expect(toLocal(f, fracturedPoint([spec], atlas, bone, fromLocal(f, p)))[1]).toBeLessThan(p[1] - 1);
  });
  it("スクリューは骨の中を通って境目をまたぐ", () => {
    for (const [a, b] of OS_ACROMIALE_SCREWS) {
      for (const t of [0.15, 0.3, 0.5, 0.7, 0.85]) expect(insideMesh(geometry(bone), fromLocal(f, a.map((v, i) => v + (b[i] - v) * t) as Local)), String(t)).toBe(true);
      expect(at(a)).toBe(2);
      expect(at(b)).toBe(0);
    }
  });
});
