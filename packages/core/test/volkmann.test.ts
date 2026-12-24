import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fromLocal, type Local, toLocal } from "../src/anatomy";
import { fracturedPoint, limbAxes } from "../src/fracture";
import { carried, handBetween, handPosture, PIP, type Posture } from "../src/radialPalsy";
import { SCENARIO_BY_ID } from "../src/scenarios";
import { CLAWED, FLEXOR_SLIDE, POLLICIS, PROFUNDUS, PROFUNDUS_SLIPS, type Pulled, slidMuscle, STRAIGHT, WRIST_BENT } from "../src/volkmann";
import { atlas, geometry, signedDepth } from "./helpers";

const f = limbAxes(atlas, "elbow_L")!;
const curve = (m: Posture, q: Pulled[]) => new THREE.CatmullRomCurve3(q.map((x) => new THREE.Vector3(...carried(m, x.on, x.at))), false, "centripetal");
const flex = (m: Posture) => m.pip! + m.dip!;

describe("フォルクマン拘縮", () => {
  it("指骨 3 つは関節で分かれ、腱の点と同じに動く", () => {
    for (const m of [STRAIGHT, WRIST_BENT, CLAWED]) for (const [i, slip] of PROFUNDUS_SLIPS.entries()) for (const x of slip.filter((y) => /^(finger|middle|tip)/.test(y.on))) {
      const a = toLocal(f, fracturedPoint(handPosture("L", m), atlas, `finger${i + 2}_L`, fromLocal(f, x.at)));
      const b = carried(m, x.on, x.at);
      expect(Math.hypot(...a.map((v, j) => v - b[j])), `${i + 2} ${x.on}`).toBeLessThan(0.01);
    }
  });

  it("腱と筋腹は骨にめり込まない", () => {
    for (const [i, slip] of PROFUNDUS_SLIPS.entries()) {
      const bones = [`metacarpal${i + 2}_L`, `finger${i + 2}_L`].map((b) => geometry(b));
      const line = new THREE.CatmullRomCurve3(slip.map((x) => new THREE.Vector3(...x.at)), false, "centripetal").getPoints(120);
      for (const p of line) for (const g of bones) expect(signedDepth(g, fromLocal(f, p.toArray() as Local)), `${i + 2} ${p.toArray().map(Math.round)}`).toBeLessThan(0.6);
    }
    for (const belly of [PROFUNDUS, POLLICIS, slidMuscle(PROFUNDUS, FLEXOR_SLIDE, 2), slidMuscle(POLLICIS, FLEXOR_SLIDE, 2)])
      for (const x of belly) for (const b of ["radius_L", "ulna_L"]) expect(signedDepth(geometry(b), fromLocal(f, x.at)), `${b} ${x.at.map(Math.round)}`).toBeLessThan(0);
  });

  it("手首を曲げると、指が伸びても腱の道のりはまっすぐな手より短い。まっすぐ伸ばすのに足りない長さを、筋をずらして補う", () => {
    expect(flex(CLAWED)).toBeGreaterThan(flex(WRIST_BENT) + 60);
    for (const slip of PROFUNDUS_SLIPS) {
      const [straight, bent, claw] = [STRAIGHT, WRIST_BENT, CLAWED].map((m) => curve(m, slip).getLength());
      expect(bent).toBeLessThan(straight - 5);
      expect(Math.abs(straight - claw - FLEXOR_SLIDE)).toBeLessThan(3);
    }
    expect(PROFUNDUS[2].at[1] - slidMuscle(PROFUNDUS, FLEXOR_SLIDE)[2].at[1]).toBeGreaterThan(FLEXOR_SLIDE * 0.85);
  });

  it("動きの途中でも PIP 関節が離れず、手術は疾患の状態から始まる", () => {
    const { before, after } = SCENARIO_BY_ID["volkmann-contracture"];
    expect(handBetween(before, after, 1)).toEqual(after.fractures);
    for (const t of [0.3, 0.7]) {
      const spec = handBetween(before, after, t);
      const [a, b] = [1, -1].map((d) => fracturedPoint(spec, atlas, "finger3_L", fromLocal(f, [PIP[3][0], PIP[3][1] + 4 * d, PIP[3][2] - 2 * d])));
      expect(Math.hypot(...a.map((v, i) => v - b[i]))).toBeLessThan(10);
    }
    expect(SCENARIO_BY_ID["volkmann-flexor-origin-slide"].before).toEqual(after);
  });
});
