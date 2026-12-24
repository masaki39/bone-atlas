import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { limbAxes } from "../src/fracture";
import { PES_ANSERINUS } from "../src/flexors";
import type { Side } from "../src/types";
import { atlas, geometry, insideMesh } from "./helpers";

describe.each(["L", "R"] as Side[])("鵞足 (%s)", (side) => {
  const f = limbAxes(atlas, `tibia_${side}`)!;

  it.each(Object.keys(PES_ANSERINUS) as (keyof typeof PES_ANSERINUS)[])("%s は骨を貫かず、脛骨の内側の面に着く", (key) => {
    const { points } = PES_ANSERINUS[key];
    const inside = (bone: string, p: Local) => insideMesh(geometry(`${bone}_${side}`), fromLocal(f, p));
    for (let i = 0; i + 1 < points.length; i++) for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const p = points[i].at.map((x, k) => x + (points[i + 1].at[k] - x) * t) as Local;
      for (const bone of ["femur", "tibia"]) expect(inside(bone, p), `${bone} ${i} ${t}`).toBe(false);
    }
    const [l, u, a] = points.at(-1)!.at;
    expect(inside("tibia", [l + 5, u, a])).toBe(true);
  });
});

it("上から縫工筋・薄筋・半腱様筋の順に着く", () => {
  const end = (key: keyof typeof PES_ANSERINUS) => PES_ANSERINUS[key].points.at(-1)!.at[1];
  expect(end("sartorius")).toBeGreaterThan(end("gracilis"));
  expect(end("gracilis")).toBeGreaterThan(end("semitendinosus"));
});
