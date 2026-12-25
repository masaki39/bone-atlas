import { describe, expect, it } from "vitest";
import { fromLocal } from "../src/anatomy";
import { bendPoint, fractureAxes, fracturedPoint, limbAxes, lerpFractures } from "../src/fracture";
import { hypoplasticThumb, POLLEX_WIRE, POLLICIZED, pollicizedIndex, THUMB_BASIS } from "../src/pollicization";
import { atlas } from "./helpers";
import { distance, dot } from "../src/vec";

const rest = (id: string) => atlas.landmark(id).position;
const seated = (id: string) => fracturedPoint(pollicizedIndex("L", "seated"), atlas, "finger2_L", rest(id));

describe("母指形成不全と母指化術", () => {
  it("重い型ほど母指の骨が短い", () => {
    const length = (type: "1" | "2" | "3A" | "3B" | "4") => {
      const spec = hypoplasticThumb("L", type).find((x) => x.bone === "finger1_L")!;
      const f = fractureAxes(atlas, spec)!;
      return distance(bendPoint(spec, f, fromLocal(f, [0, 0, 0])), bendPoint(spec, f, fromLocal(f, [0, -50, 0])));
    };
    const all = (["1", "2", "3A", "3B", "4"] as const).map(length);
    expect(all[0]).toBeCloseTo(45, 1);
    for (let i = 1; i < all.length; i++) expect(all[i]).toBeLessThan(all[i - 1]);
  });

  it("途中の大きさは間の値になる", () => {
    const [mid] = lerpFractures(hypoplasticThumb("L", "1"), hypoplasticThumb("L", "3A"), 0.5);
    expect(mid.shrink!.length).toBeCloseTo(0.8, 5);
  });

  it("移した指は掌側と橈側へ開き、指の腹がほかの指を向く", () => {
    const [along, palm] = THUMB_BASIS;
    expect(along[0]).toBeGreaterThan(0);
    expect(along[2]).toBeGreaterThan(0.4);
    expect(palm[0]).toBeLessThan(-0.8);
    expect(dot(along, palm)).toBeCloseTo(0, 6);
    expect(POLLICIZED.pronation).toBe(100);
  });

  it("示指は短くなり、指どうしの長さは変わらない", () => {
    const pip = "finger2_pip_L", dip = "finger2_dip_L";
    expect(distance(seated(pip), seated(dip))).toBeCloseTo(distance(rest(pip), rest(dip)), 3);
    expect(seated(pip)[1]).toBeGreaterThan(rest(pip)[1] + 30);
  });

  it("鋼線は骨頭の中心から PIP 関節の手前へ向かう", () => {
    const f = limbAxes(atlas, "metacarpal2_L")!;
    const pip = seated("finger2_pip_L");
    expect(distance(fromLocal(f, POLLEX_WIRE.to), pip)).toBeLessThan(12);
    expect(pollicizedIndex("L", "seated")).toHaveLength(2);
  });
});
