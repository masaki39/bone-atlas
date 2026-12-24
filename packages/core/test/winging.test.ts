import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { fracturedPoint, scapularWinging } from "../src/fracture";
import { SCENARIO_BY_ID } from "../src/scenarios";
import type { Vec3 } from "../src/types";
import { LONG_THORACIC, PECTORALIS_TRANSFER } from "../src/winging";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const M = { lift: 18, tilt: 12, medial: 16 };
/** 肩甲骨の下角と、内側の縁の点 */
const INFERIOR: Vec3 = [94, 373, -73.7];
const MEDIAL: Vec3 = [57, 485.6, -68];
const move = (bone: string, p: Vec3) => fracturedPoint(scapularWinging("L", M), atlas, bone, p);

describe("翼状肩甲", () => {
  it("下角が後ろ・内側・上へ、内側の縁が後ろへ動く", () => {
    const q = move("scapula_L", INFERIOR);
    expect(q[2]).toBeLessThan(INFERIOR[2] - 20);
    expect(q[0]).toBeLessThan(INFERIOR[0] - 10);
    expect(q[1]).toBeGreaterThan(INFERIOR[1]);
    expect(move("scapula_L", MEDIAL)[2]).toBeLessThan(MEDIAL[2] - 15);
  });

  it("肩鎖関節は離れず、上腕骨頭は関節窩に付いて動く", () => {
    const at = (id: string) => atlas.landmark(id).position;
    const gap = (a: Vec3, b: Vec3) => Math.hypot(...a.map((x, i) => x - b[i]));
    expect(gap(move("scapula_L", at("ac_joint_L")), at("ac_joint_L"))).toBeLessThan(0.5);
    const [h, g] = [at("humeral_head_center_L"), at("glenoid_center_L")];
    expect(gap(move("humerus_L", h), move("scapula_L", g))).toBeCloseTo(gap(h, g), 0);
  });

  it("右も同じ向きに浮く", () => {
    const q = fracturedPoint(scapularWinging("R", M), atlas, "scapula_R", [-94, 373, -73.7]);
    expect(q[2]).toBeLessThan(-93);
    expect(q[0]).toBeGreaterThan(-84);
  });

  it("長胸神経は、前鋸筋の表面に沿って骨の外を下る", () => {
    const muscle = geometry("serratus_L");
    const bones = ["ribs", "first_ribs", "scapula_L", "clavicle_L"].map((b) => [b, geometry(b)] as const);
    const line = new THREE.CatmullRomCurve3(LONG_THORACIC.map((p) => new THREE.Vector3(...p)), false, "centripetal").getPoints(60).map((p) => p.toArray());
    for (const p of line) for (const [b, g] of bones) expect(signedDepth(g, p), `${b} ${p.map(Math.round)}`).toBeLessThan(0);
    // 筋の束と束の間では、肋骨の面に沿う
    for (const p of line.filter((x) => x[1] < 500)) expect(Math.min(distanceToSurface(muscle, p), distanceToSurface(geometry("ribs"), p)), `${p.map(Math.round)}`).toBeLessThan(6);
  });

  it("移した筋と腱は肋骨の外を通り、下角に届く", () => {
    const ribs = geometry("ribs");
    for (const x of [...PECTORALIS_TRANSFER.belly.slice(1), ...PECTORALIS_TRANSFER.tendon]) expect(signedDepth(ribs, x.p), `${x.p}`).toBeLessThan(-1);
    expect(distanceToSurface(geometry("scapula_L"), PECTORALIS_TRANSFER.tendon.at(-1)!.p)).toBeLessThan(4);
  });

  it("手術は疾患の状態から始まる", () => {
    expect(SCENARIO_BY_ID["pectoralis-transfer-winging"].before).toEqual(SCENARIO_BY_ID["scapular-winging"].after);
  });
});
