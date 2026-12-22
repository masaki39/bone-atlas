import { describe, expect, it } from "vitest";
import {
  ageAdjustedTargets, cervicalLordosis, changeLordosis, compensatoryRetroversion, coronalCurves, gapCategory, gapScore, globalTilt, idealAlignment, l1PelvicAngle,
  ldiGrade, lordosisDistributionIndex, lowerLumbarLordosis, lumbarLordosis, maxCoronalCobb, MEASURE_BY_ID, mergePoses, meyerdingGrade, pelvicIncidence, pelvicTilt,
  sacralSlope, schwabCurveType, scoliosis, spinosacralAngle, sva, t1PelvicAngle, t1Slope, t1SlopeMinusCl, t4PelvicAngle, type PointLookup, type Vec3,
} from "../src";
import { posedLookup } from "../src/three/rig";
import { atlas } from "./helpers";

const rad = Math.PI / 180;
/** PT・SS・終板の傾き・C7 の位置を数値で指定した、計算を手で追える骨格 */
function synthetic(o: { pt: number; ss: number; l1: number; l4: number; c7Lean: number; t1Lean?: number }): PointLookup {
  const s1: Vec3 = [0, 100 * Math.cos(o.pt * rad), -100 * Math.sin(o.pt * rad)];
  // 前端が下がる角度 down の終板 (長さ 30)
  const plate = (id: string, c: Vec3, down: number) => ({
    [`${id}_ant`]: [0, c[1] - 15 * Math.sin(down * rad), c[2] + 15 * Math.cos(down * rad)] as Vec3,
    [`${id}_post`]: [0, c[1] + 15 * Math.sin(down * rad), c[2] - 15 * Math.cos(down * rad)] as Vec3,
  });
  const pts: Record<string, Vec3> = {
    femoral_head_center_R: [-80, 0, 0],
    femoral_head_center_L: [80, 0, 0],
    ...plate("S1_sup", s1, o.ss),
    ...plate("L1_sup", [0, 300, 0], o.l1),
    ...plate("L4_sup", [0, 180, 0], o.l4),
    C7_body_center: [0, s1[1] + 450 * Math.cos(o.c7Lean * rad), s1[2] + 450 * Math.sin(o.c7Lean * rad)],
    T1_body_center: [0, 500 * Math.cos((o.t1Lean ?? 0) * rad), 500 * Math.sin((o.t1Lean ?? 0) * rad)],
  };
  return (id) => pts[id];
}

describe("spinopelvic definitions on a synthetic skeleton", () => {
  const g = synthetic({ pt: 15, ss: 35, l1: -15, l4: 0, c7Lean: 4, t1Lean: -3 });
  it("PI, PT, SS, LL, GT, SSA", () => {
    expect(pelvicTilt(g)).toBeCloseTo(15);
    expect(sacralSlope(g)).toBeCloseTo(35);
    expect(pelvicIncidence(g)).toBeCloseTo(50);
    expect(lumbarLordosis(g)).toBeCloseTo(50);
    expect(lowerLumbarLordosis(g)).toBeCloseTo(35);
    expect(lordosisDistributionIndex(g)).toBeCloseTo(70);
    expect(globalTilt(g)).toBeCloseTo(19);
    expect(spinosacralAngle(g)).toBeCloseTo(121);
  });
  it("TPA is signed: negative when T1 lies behind the line to S1", () => {
    expect(t1PelvicAngle(g)).toBeCloseTo(12);
    expect(t1PelvicAngle(synthetic({ pt: 5, ss: 40, l1: -20, l4: 0, c7Lean: 0, t1Lean: -8 }))).toBeCloseTo(-3);
  });
  it("LDI and GAP are undefined without lordosis", () => {
    const k = synthetic({ pt: 15, ss: 10, l1: 15, l4: 0, c7Lean: 4 });
    expect(lordosisDistributionIndex(k)).toBeNaN();
    expect(gapScore(k, 50)).toBeNull();
  });
});

describe("GAP score", () => {
  it("proportioned example: every component aligned, one point for age", () => {
    // PI 50: 理想 SS 38.5, LL 60, GT 9
    const g = synthetic({ pt: 12, ss: 38, l1: -22, l4: 2, c7Lean: -2 });
    expect(idealAlignment(50)).toMatchObject({ ss: 38.5, ll: 60, gt: 9, l1pa: 4 });
    const s = gapScore(g, 59)!;
    expect([s.rpv.points, s.rll.points, s.ldi.points, s.rsa.points, s.agePoints]).toEqual([0, 0, 0, 0, 0]);
    expect(gapScore(g, 60)!.total).toBe(1);
  });
  it("severe example reaches the maximum except LDI", () => {
    // SS 20 (−18.5), LL 20 (−40), LDI 15/20 = 75%, GT 40 (+31)
    const s = gapScore(synthetic({ pt: 30, ss: 20, l1: 0, l4: 5, c7Lean: 10 }), 70)!;
    expect([s.rpv.points, s.rll.points, s.ldi.points, s.rsa.points]).toEqual([3, 3, 0, 3]);
    expect(s.total).toBe(10);
    expect(s.category).toBe("severely-disproportioned");
  });
  it("cut-offs", () => {
    expect([39, 40, 49, 50, 80, 81].map((v) => ldiGrade(v).points)).toEqual([2, 1, 1, 0, 0, 3]);
    expect([2, 3, 6, 7].map(gapCategory)).toEqual(["proportioned", "moderately-disproportioned", "moderately-disproportioned", "severely-disproportioned"]);
    // RPV の境目 (PI 50 → 理想 38.5): −15 は中等度、−15.1 は高度
    const rpv = (ss: number) => gapScore(synthetic({ pt: 50 - ss, ss, l1: ss - 60, l4: ss - 40, c7Lean: 0 }), 50)!.rpv.points;
    expect([23.4, 23.5, 31.4, 31.5, 43.5, 43.6].map(rpv)).toEqual([3, 2, 2, 0, 0, 1]);
  });
});

describe("alignment of the model", () => {
  const rest = posedLookup(atlas, {});
  it("angles that turn with the pelvis do not change with retroversion", () => {
    const tilted = posedLookup(atlas, { pelvicTilt: -15 });
    for (const f of [t1PelvicAngle, t4PelvicAngle, l1PelvicAngle, globalTilt]) expect(f(tilted)).toBeCloseTo(f(rest), 0);
  });
  it("T1S−CL", () => expect(t1SlopeMinusCl(rest)).toBeCloseTo(t1Slope(rest) - cervicalLordosis(rest)));
  it("compensation brings SVA back, up to its limit", () => {
    const flat = changeLordosis(-20);
    const g = posedLookup(atlas, flat);
    const back = compensatoryRetroversion(g, 40);
    expect(back).toBeGreaterThan(3);
    expect(sva(posedLookup(atlas, mergePoses(flat, { pelvicTilt: -back })))).toBeCloseTo(40, 0);
    expect(compensatoryRetroversion(g, 40, 2)).toBe(2);
    expect(compensatoryRetroversion(rest, 40)).toBe(0);
  });
  it("posedLookup applies a PSO inside the vertebra", () => {
    const g = posedLookup(atlas, {}, [{ bone: "L3", kind: "pso", angle: 30 }]);
    expect(lumbarLordosis(g) - lumbarLordosis(rest)).toBeCloseTo(30, 0);
    expect(g("L3_inf_ant")).toEqual(rest("L3_inf_ant"));
  });
  it("measures list what they read", () => {
    for (const m of Object.values(MEASURE_BY_ID)) {
      const used = new Set<string>();
      m.compute((id) => (used.add(id), rest(id)));
      expect([...used].filter((id) => !m.requires.includes(id)), m.id).toEqual([]);
    }
  });
  it("age-adjusted targets", () => expect(ageAdjustedTargets(65)).toEqual({ piLl: 8, sva: 45, tpa: 21 }));
});

describe("coronal curves", () => {
  const one = (upper: string, lower: string, cobb: number, lowerShare = 0) => posedLookup(atlas, scoliosis([{ upper, lower, cobb, convex: "R", lowerShare }]));
  it("a single large thoracic curve is type T", () => {
    const g = one("T4", "T11", 75);
    expect(schwabCurveType(g)).toBe("T");
    const main = coronalCurves(g).reduce((a, b) => (a.angle > b.angle ? a : b));
    expect(main.angle).toBeCloseTo(maxCoronalCobb(g).angle, -1);
  });
  it("a single thoracolumbar curve with its apex at T11 is type L, although it reaches into the thoracic spine", () => {
    expect(schwabCurveType(one("T7", "L3", 80))).toBe("L");
  });
  it("types L, D and N", () => {
    expect(schwabCurveType(posedLookup(atlas, scoliosis([{ upper: "T11", lower: "L4", cobb: 45, convex: "L" }])))).toBe("L");
    expect(schwabCurveType(posedLookup(atlas, scoliosis([{ upper: "T4", lower: "T11", cobb: 45, convex: "R" }, { upper: "T11", lower: "L4", cobb: 45, convex: "L" }])))).toBe("D");
    expect(schwabCurveType(posedLookup(atlas, {}))).toBe("N");
  });
});

it("Meyerding grades in both languages", () => {
  expect([-20, 3, 20, 40, 60, 100, 110].map((p) => meyerdingGrade(p, "en"))).toEqual(["Retrolisthesis", "None", "Grade I", "Grade II", "Grade III", "Grade IV", "Grade V (spondyloptosis)"]);
});
