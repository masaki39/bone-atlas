import { describe, expect, it } from "vitest";
import { fromLocal, type Local } from "../src/anatomy";
import { limbAxes, stiffKneeFlexion } from "../src/fracture";
import { gutterAdhesions, kneeBetween, MUSCLE_TOP, onPatella, patellarTendonPath, patellaShift, quadricepsPath, shaftAdhesions } from "../src/kneeContracture";
import { atlas, distanceToSurface, geometry, signedDepth } from "./helpers";

const far = (a: Local, b: Local) => Math.hypot(...a.map((x, i) => x - b[i]));

describe("膝の拘縮", () => {
  it("大腿四頭筋の下の端は、どの角度でも膝蓋骨に付いている", () => {
    const pole = quadricepsPath(0)[0].p;
    for (const angle of [25, 50, 105]) expect(far(quadricepsPath(angle)[0].p, onPatella(angle, pole))).toBeLessThan(1e-6);
    expect(far(patellarTendonPath(105)[0].p, onPatella(105, patellarTendonPath(0)[0].p))).toBeLessThan(1e-6);
  });

  it("曲げると筋の太い所が下へ滑り、同じ高さでは太くなる", () => {
    const at = (angle: number) => quadricepsPath(angle).find((x) => x.p[1] > 120)!.h;
    expect(at(105)).toBeGreaterThan(at(0));
    expect(quadricepsPath(105).at(-1)!.p[1]).toBeCloseTo(quadricepsPath(0).at(-1)!.p[1]);
    expect(quadricepsPath(0).at(-1)!.p[1]).toBeLessThanOrEqual(MUSCLE_TOP + 1);
  });

  it("筋の芯は大腿骨の外を通る (形は左に合わせてあり、右は 2 mm まで許す)", () => {
    for (const side of ["L", "R"] as const) {
      const f = limbAxes(atlas, `tibia_${side}`)!;
      for (const angle of [0, 50, 105]) for (const { p } of quadricepsPath(angle)) expect(signedDepth(geometry(`femur_${side}`), fromLocal(f, p)), `${side} ${angle} ${p}`).toBeLessThan(side === "L" ? 0 : 2);
    }
  });

  it("癒着のすじは大腿骨の面から始まる", () => {
    const f = limbAxes(atlas, "tibia_L")!;
    for (const [bone] of [...shaftAdhesions(), ...gutterAdhesions(25)]) expect(distanceToSurface(geometry("femur_L"), fromLocal(f, bone))).toBeLessThan(6);
  });

  it("骨の動きの膝蓋骨のずれは、腱の計算と同じ", () => {
    expect(stiffKneeFlexion("L", 50).find((x) => x.bone === "patella_L")!.fragments[0].shift).toEqual(patellaShift(50));
  });

  it("動いている途中では、膝の角度が間の値になる", () => {
    const scene = (angle: number) => ({ jointLigaments: [{ kind: "kneeContracture" as const, side: "L" as const, contracture: { angle, stage: "lifted" as const } }] });
    expect(kneeBetween(scene(50), scene(100), 0.5)!.jointLigaments![0].contracture).toEqual({ angle: 75, stage: "lifted" });
    expect(kneeBetween(scene(50), scene(50), 0.5)).toBeNull();
    expect(kneeBetween({}, scene(50), 0.5)).toBeNull();
  });
});
