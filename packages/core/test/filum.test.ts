import { describe, expect, it } from "vitest";
import { SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { blendSoft } from "../src/softBlend";

describe("脊髄係留症候群と終糸", () => {
  const disease = SCENARIO_BY_ID["tethered-cord"];
  const surgery = SCENARIO_BY_ID["filum-section"];

  it("正常は L1〜L2 で終わり、係留では L3 より下で終わる。終糸は 2 mm を境に太い", () => {
    const [normal, tethered] = [disease.before.soft!.filum!, disease.after.soft!.filum!];
    expect(normal.conus).toBeGreaterThan(0);
    expect(normal.conus).toBeLessThan(1.4);
    expect(tethered.conus).toBeGreaterThanOrEqual(2);
    expect(normal.thickness).toBeLessThan(2);
    expect(tethered.thickness).toBeGreaterThanOrEqual(2);
  });

  it("手術は疾患の状態から始まり、最後に終糸が分かれる。脊髄の高さはほとんど変わらない", () => {
    expect(surgery.before).toEqual(disease.after);
    const stages = scenarioStages(surgery).map((s) => s.soft!.filum!);
    expect(stages.map((f) => (f.gap ?? 0) > 0)).toEqual([false, false, true]);
    expect(Math.abs(stages[2].conus - stages[0].conus)).toBeLessThan(0.2);
  });

  it("動きの間は前後の終糸の値の間をつなぐ", () => {
    const b = blendSoft(surgery.before.soft!, surgery.after.soft!);
    expect(b.filum).toEqual([surgery.before.soft!.filum, surgery.after.soft!.filum]);
    expect(blendSoft({}, {}).filum).toBeUndefined();
  });
});
