import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { type Carrier, carried, DROPPED, EXTENSOR_SLIPS, handBetween, handPosture, RAISED, TRANSFER_ORDER, TRANSFERS } from "../src/radialPalsy";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "elbow_L")!;
const at = (p: Local) => fromLocal(f, p);
/** 線の上の点 (もとの姿勢) */
const line = (q: { at: Local }[]) => new THREE.CatmullRomCurve3(q.map((x) => new THREE.Vector3(...at(x.at))), false, "centripetal").getPoints(60).map((p) => p.toArray());

describe("橈骨神経麻痺", () => {
  it("腱の点は、付いている骨とまったく同じに動く", () => {
    const cases: [Carrier, string, string][] = [["hand", "metacarpal3_L", "metacarpal3_head_L"], ["finger2", "finger2_L", "finger2_pip_L"], ["finger4", "finger4_L", "finger4_pip_L"], ["hand", "finger1_L", "epl15_L"]];
    for (const m of [DROPPED, RAISED]) for (const [to, bone, id] of cases) {
      const p = atlas.landmark(id).position;
      const a = fracturedPoint(handPosture("L", m), atlas, bone, p);
      const b = at(carried(m, to, toLocal(f, p)));
      for (let i = 0; i < 3; i++) expect(a[i], `${id} ${i}`).toBeCloseTo(b[i], 4);
    }
  });

  it("下垂手では手が手のひらの側へ、起こすと手の甲の側へ動く。左右で同じ", () => {
    const z = (m: typeof DROPPED, s: "L" | "R") => fracturedPoint(handPosture(s, m), atlas, `metacarpal3_${s}`, atlas.landmark(`metacarpal3_head_${s}`).position)[2];
    for (const s of ["L", "R"] as const) {
      expect(z(DROPPED, s) - z({ wrist: 0, mp: 0 }, s)).toBeGreaterThan(40);
      expect(z(RAISED, s) - z({ wrist: 0, mp: 0 }, s)).toBeLessThan(-15);
    }
  });

  it("総指伸筋の 4 本の腱は、骨の背側に沿い、めり込まない", () => {
    for (const [i, slip] of EXTENSOR_SLIPS.entries()) {
      const bones = [`metacarpal${i + 2}_L`, `finger${i + 2}_L`].map((b) => geometry(b));
      for (const p of line(slip)) for (const b of bones) expect(signedDepth(b, p), `${i + 2} ${p.map(Math.round)}`).toBeLessThan(0.5);
      expect(distanceToSurface(bones[1], at(slip.at(-1)!.at)), `${i + 2}`).toBeLessThan(5);
      expect(Math.min(...bones.map((b) => distanceToSurface(b, at(slip[4].at)))), `${i + 2} knuckle`).toBeLessThan(6);
    }
  });

  it("移した腱は橈骨と尺骨の外を通り、相手の腱に届く", () => {
    const bones = ["radius_L", "ulna_L"].map((b) => geometry(b));
    for (const key of TRANSFER_ORDER) for (const p of line(TRANSFERS[key].moved)) for (const b of bones) expect(signedDepth(b, p), `${key} ${p.map(Math.round)}`).toBeLessThan(0);
    const near = (key: keyof typeof TRANSFERS, ids: string[]) => {
      const end = new THREE.Vector3(...at(TRANSFERS[key].moved.at(-1)!.at));
      const target = new THREE.CatmullRomCurve3(ids.map((id) => new THREE.Vector3(...atlas.landmark(id).position)), false, "centripetal");
      return Math.min(...target.getPoints(200).map((p) => p.distanceTo(end)));
    };
    expect(near("pronatorTeres", ["ecrb5_L", "ecrb6_L", "ecrb7_L", "ecrb8_L"])).toBeLessThan(3);
    expect(near("flexorCarpiRadialis", ["edc7_L", "edc8_L", "edc9_L"])).toBeLessThan(4);
    expect(near("palmarisLongus", ["epl9_L", "epl10_L", "epl11_L"])).toBeLessThan(3);
  });

  it("手術は疾患の状態から始まる", () => {
    expect(SCENARIO_BY_ID["radial-nerve-palsy-tendon-transfer"].before).toEqual(SCENARIO_BY_ID["radial-nerve-palsy-wrist-drop"].after);
  });
});

it("動きの途中でも、指の付け根は手から離れない", () => {
  const [a, b] = [SCENARIO_BY_ID["radial-nerve-palsy-wrist-drop"].before, SCENARIO_BY_ID["radial-nerve-palsy-wrist-drop"].after];
  for (const t of [0, 0.3, 0.5, 0.8, 1]) {
    const spec = handBetween(a, b, t);
    const p = atlas.landmark("finger3_mp_L").position;
    const [x, y] = [fracturedPoint(spec, atlas, "finger3_L", p), fracturedPoint(spec, atlas, "metacarpal3_L", p)];
    expect(Math.hypot(...x.map((v, i) => v - y[i]))).toBeLessThan(1);
  }
  expect(handBetween(a, b, 1)).toEqual(b.fractures);
});
