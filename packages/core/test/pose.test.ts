import { describe, expect, it } from "vitest";
import { discInfo, vertebraFrame, VERTEBRAE } from "../src/anatomy";
import {
  cervicalLordosis,
  coronalCobb,
  lumbarLordosis,
  maxCoronalCobb,
  meyerdingGrade,
  pelvicIncidence,
  pelvicTilt,
  sacralSlope,
  segmentalLordosis,
  slipPercent,
  sva,
  thoracicKyphosis,
} from "../src/measures";
import { changeKyphosis, changeLordosis, distribute, jointsBetween, lerpPose, mergePoses, scoliosis, spondylolisthesis, tiltPelvis } from "../src/pose";
import { posedLookup } from "../src/three/rig";
// アプリと同じく landmarks.manual.json の手動修正を重ねた atlas
import { atlas } from "./helpers";

const rest = posedLookup(atlas, {});

describe("anatomy", () => {
  it("every vertebra has an orthonormal frame with positive dimensions", () => {
    for (const v of [...VERTEBRAE, "sacrum"]) {
      const f = vertebraFrame(atlas, v);
      expect(f, v).not.toBeNull();
      const dot = f!.left[0] * f!.up[0] + f!.left[1] * f!.up[1] + f!.left[2] * f!.up[2];
      expect(Math.abs(dot)).toBeLessThan(1e-6);
      expect(f!.depth).toBeGreaterThan(5);
      expect(f!.halfWidth).toBeGreaterThan(5);
    }
  });

  it("disc heights are plausible", () => {
    for (const j of VERTEBRAE.filter((v) => v !== "C1")) {
      const d = discInfo(atlas, j);
      expect(d, j).not.toBeNull();
      expect(d!.height, j).toBeGreaterThan(0.5);
      expect(d!.height, j).toBeLessThan(20);
    }
  });
});

describe("pose builders", () => {
  it("distribute keeps the total", () => {
    for (const shape of ["uniform", "sine", "caudal", "cranial"] as const) {
      const d = distribute(30, jointsBetween("L1", "sacrum"), shape);
      expect(Object.values(d).reduce((a, b) => a + b, 0)).toBeCloseTo(30, 6);
    }
  });

  it("jointsBetween lists the moving joints", () => {
    expect(jointsBetween("L1", "sacrum")).toEqual(["L1", "L2", "L3", "L4", "L5"]);
    expect(jointsBetween("T4", "T12")).toHaveLength(8);
  });

  it("lerp and merge", () => {
    const a = changeLordosis(10);
    const b = changeLordosis(30);
    const m = lerpPose(a, b, 0.5);
    expect(m.joints!.L5!.flexion).toBeCloseTo((a.joints!.L5!.flexion! + b.joints!.L5!.flexion!) / 2);
    const merged = mergePoses({ pelvicTilt: 5 }, changeLordosis(10), changeLordosis(10));
    expect(merged.pelvicTilt).toBe(5);
    expect(merged.joints!.L5!.flexion).toBeCloseTo(2 * a.joints!.L5!.flexion!);
  });
});

describe("posed measures", () => {
  it("rest pose equals the atlas", () => {
    expect(rest("L3_sup_ant")).toEqual(atlas.point("L3_sup_ant").map((x) => expect.closeTo(x, 6)));
  });

  it("lordosis change is reflected in LL", () => {
    const get = posedLookup(atlas, changeLordosis(-20));
    expect(lumbarLordosis(get) - lumbarLordosis(rest)).toBeCloseTo(-20, 0);
  });

  it("kyphosis change is reflected in TK", () => {
    const get = posedLookup(atlas, changeKyphosis(15));
    expect(thoracicKyphosis(get) - thoracicKyphosis(rest)).toBeCloseTo(15, 0);
  });

  it("pelvic tilt keeps PI and moves PT", () => {
    const get = posedLookup(atlas, { pelvicTilt: -15 });
    expect(pelvicIncidence(get)).toBeCloseTo(pelvicIncidence(rest), 1);
    expect(pelvicTilt(get) - pelvicTilt(rest)).toBeCloseTo(15, 1);
  });

  it("loss of lordosis moves SVA forward", () => {
    const get = posedLookup(atlas, changeLordosis(-30));
    expect(sva(get)).toBeGreaterThan(sva(rest) + 50);
  });

  it("spondylolisthesis percent and Meyerding grade", () => {
    const get = posedLookup(atlas, spondylolisthesis("L4", 25));
    // BodyParts3D の静止姿勢にもわずかなずれがあるので差で見る
    expect(slipPercent(get, "L4") - slipPercent(rest, "L4")).toBeCloseTo(25, -1);
    expect(meyerdingGrade(20)).toBe("I 度");
    expect(meyerdingGrade(60)).toBe("III 度");
    expect(Math.abs(slipPercent(rest, "L4"))).toBeLessThan(12);
  });

  it("scoliosis produces about the requested Cobb angle and convexity", () => {
    const get = posedLookup(atlas, scoliosis([{ upper: "T5", lower: "T12", cobb: 45, convex: "R" }]));
    const m = maxCoronalCobb(get);
    expect(m.angle).toBeGreaterThan(38);
    expect(m.angle).toBeLessThan(55);
    // 右凸 = 頂椎が右 (−X) へ
    expect(get("T8_body_center")[0]).toBeLessThan(get("T12_body_center")[0]);
    expect(Math.abs(coronalCobb(rest, "T5", "T12"))).toBeLessThan(8);
  });

  it("segmental lordosis and CL are finite", () => {
    for (const j of ["L1", "L2", "L3", "L4", "L5"]) expect(Number.isFinite(segmentalLordosis(rest, j))).toBe(true);
    expect(Number.isFinite(cervicalLordosis(rest))).toBe(true);
  });
});

describe("tiltPelvis", () => {
  it("lumbar lordosis follows the pelvis and the spine above L1 keeps its inclination", () => {
    const back = posedLookup(atlas, tiltPelvis(-20));
    expect(sacralSlope(back)).toBeCloseTo(sacralSlope(rest) - 20, 1);
    expect(lumbarLordosis(back)).toBeCloseTo(lumbarLordosis(rest) - 20, 1);
    expect(pelvicIncidence(back)).toBeCloseTo(pelvicIncidence(rest), 1);
  });
});
