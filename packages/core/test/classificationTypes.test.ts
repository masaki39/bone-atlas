import { waldenstromFemur, WALDENSTROM, NEW_BONE_TINT } from "../src/fracture";
import { ennekingStageSection } from "../src/ennekingStage";
import { breaksOut, ennekingSection, marginToTumor } from "../src/ennekingMargin";
import { type LodwickType, lodwickSection } from "../src/lodwick";
import { type MeniscalTear, meniscalTearPieces } from "../src/meniscalTears";
import { campanacciSection, outsideBone } from "../src/campanacci";
import { GRAF, type GrafType, grafSection } from "../src/graf";
import { WEHBE, wehbeFracture } from "../src/fracture";
import { LAMONT, LAMONT_TINTS, lamontTibia } from "../src/fracture";
import { BAYNE, bayneForearm, HAND_ANGLE } from "../src/radialClubHand";
import { ddhHip, ihdiGrade, tonnisDdhGrade, type DdhGrade } from "../src/ddhGrades";
import { SALTER_THOMPSON, SUBCHONDRAL_TINT, salterThompsonFemur, TORG } from "../src/fracture";
import { CRAWFORD, crawfordTibia, DUBBERLEY_TINTS, dubberleyFracture } from "../src/fracture";
import { KUWADA_GAP, LAFOSSE_ENDS } from "../src/three/implants";
import { SLIP_ANGLES, slipSeverity } from "../src/fracture";
import { RHEUMATOID_THUMB, rheumatoidThumb, STULBERG, stulbergHip } from "../src/fracture";
import { DOYLE, doyleFracture } from "../src/fracture";
import { NALEBUFF, nalebuffFinger, fingerBetween, fingerPosture } from "../src/swanNeck";
import { ROBINSON, robinsonFracture } from "../src/fracture";
import { MEASURES } from "../src/measures";
import { type BilskyGrade, bilskySection, canalSection, CUFF_THICKNESS, discSection, ELLMAN_DEPTH, ellmanSection, foramenSection, GOUTALLIER_FAT, inside, polygonArea, supraspinatusSection, toRear } from "../src/crossSection";
import { convexPedicle, NASH_MOE_PEDICLE } from "../src/nashMoe";
import { ao12Fracture, ao22Fracture, ao34Fracture, COUGHLIN, fernandezFracture, fraserFracture, haraguchiFracture } from "../src/fracture";
import { DORR, DORR_SHAFT } from "../src/dorr";
import { CATTERALL_EXTENT } from "../src/fracture";
import { ciernyMaderTibia, INFECTED_TINT } from "../src/ciernyMader";
import { SCENARIOS } from "../src/scenarios";
import { RISSER_EXTENT } from "../src/risser";
import { SAMILSON_SPUR, samilsonShoulder } from "../src/fracture";
import { ICRS_DEPTH, icrsLesion } from "../src/icrs";
import { ao32Fracture } from "../src/fracture";
import { ao41Fracture, ao43Fracture } from "../src/fracture";
import { AHLBACK_ATTRITION, ahlbackVarus, ao42Fracture } from "../src/fracture";
import { gehweilerFracture, GEHWEILER_SPREAD, ROY_CAMILLE } from "../src/fracture";
import { TONNIS } from "../src/tonnis";
import { JUDET, ODRISCOLL } from "../src/fracture";
import { wiltseFractures } from "../src/wiltse";
import { ALLMAN } from "../src/fracture";
import { ballPlanes, PAPROSKY, type PaproskyType } from "../src/paprosky";
import { LETENNEUR } from "../src/fracture";
import { milchFracture, MILCH_SHIFT, sangeorzanFracture } from "../src/fracture";
import { geometry } from "./helpers";
import { CHARCOT_PIECES, eichenholtzFoot } from "../src/eichenholtz";
import { aroundHole, insidePatch, PALMER } from "../src/palmer";
import { describe, expect, it } from "vitest";
import { atlas } from "./helpers";
import { takakuraAnkle, suFracture, ao13Fracture, brodskyFoot, felixFracture, thompsonEpsteinInjury, dejourTrochlea, johnsonStromFoot, lewisRorabeckFracture, slacWrist, biglianiAcromion, mayfieldInstability, BRYAN_MORREY_EDGE, bryanMorreyFracture, castellviVertebra, frykmanFracture, seinsheimerFracture, MODIC_TINT, modicChange, badoFracture, berndtHartyLesion, DISTAL_CLAVICLE_LEVEL, JAKOB, jakobFracture, myersonInjury, MYERSON_RAYS, ruediAllgowerFracture, SHOULDER_STRAPS, mayoFracture, tileInjury, WINQUIST_APEX, herbertFracture, lawrenceBotteFracture, ogdenFracture, delbetFracture, idebergFracture, REGAN, femoralHeadNecrosis, gartlandFracture, hamadaShoulder, herringFemur, KELLGREN, laugeHansenFracture, letournelFracture, bendPoint, limbAxes, walchGlenoid, SANDERS_LINES, sandersFracture, lichtmanWrist, meyersFracture, moveFragment, vancouverFracture, youngBurgessInjury } from "../src/fracture";
import type { FractureSpec } from "../src/scene";
import { LENKE_CURVES, lenkePose, roussoulyPose } from "../src/pose";
import { acromiohumeralDistance, coronalCobb, meyerdingGrade, slipPercent } from "../src/measures";
import { measureById, SCENARIO_BY_ID, scenarioStages } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";

/** 局所座標のまま計算する */
const AXES = { origin: [0, 0, 0], left: [1, 0, 0], up: [0, 1, 0], ant: [0, 0, 1] } as const as unknown as Parameters<typeof moveFragment>[1];

describe("型を並べる分類", () => {
  it("Meyerding 分類の各段階は、測ったすべり率がその度の範囲に入る", () => {
    const grades = scenarioStages(SCENARIO_BY_ID["meyerding-classification"]).slice(1).map((s) => meyerdingGrade(slipPercent(posedLookup(atlas, s.pose!), "L5"), "en"));
    expect(grades).toEqual(["Grade I", "Grade II", "Grade III", "Grade IV", "Grade V (spondyloptosis)"]);
  });
  const radialHead: [number, number, number] = [15, 215, 0];
  const move = (f: FractureSpec[], bone: string) => moveFragment(f.find((x) => x.bone === bone)!.fragments[0], AXES, radialHead);
  it("Bado 分類の橈骨頭は、I・IV 型で前、II 型で後ろ、III 型で外側へ動く", () => {
    const d = ([1, 2, 3, 4] as const).map((t) => move(badoFracture("L", t), "radius_L").map((x, i) => x - radialHead[i]));
    expect(d[0][2]).toBeGreaterThan(10);
    expect(d[1][2]).toBeLessThan(-10);
    expect(d[2][0]).toBeGreaterThan(10);
    expect(Math.abs(d[2][2])).toBeLessThan(5);
    expect(d[3][2]).toBeGreaterThan(10);
  });
  it("Gartland II 型は、うしろの皮質のふちがほとんど動かない", () => {
    const at = (t: 1 | 2 | 3 | 4) => { const p: [number, number, number] = [0, 34, -10]; const q = moveFragment(gartlandFracture("L", t)[0].fragments[1], AXES, p); return Math.hypot(...q.map((x, i) => x - p[i])); };
    expect(at(2)).toBeLessThan(1);
    expect(at(3)).toBeLessThan(5);
    expect(at(4)).toBeGreaterThan(10);
  });
  it("Crowe 分類の各段階は、骨頭の上へのずれがその型の範囲に入る", () => {
    const up = scenarioStages(SCENARIO_BY_ID["crowe-classification"]).map((s) => {
      const f = s.fractures!.find((x) => x.bone === "femur_L")!.fragments[0];
      return (100 * f.shift![1]) / (2 * Number(atlas.landmark("femoral_head_center_L").meta!.radius));
    });
    [[0, 0], [1, 49], [51, 74], [76, 99], [101, 200]].forEach(([lo, hi], i) => {
      expect(up[i]).toBeGreaterThanOrEqual(lo);
      expect(up[i]).toBeLessThanOrEqual(hi);
    });
  });
  it("Vancouver 分類では、ゆるんでいないステムの付く近位の骨片が動かない", () => {
    for (const t of ["AG", "AL", "B1", "C"] as const) expect(vancouverFracture("L", t).fragments.at(-1)).toEqual({ planes: [] });
  });
  it("Young–Burgess 分類: APC は恥骨を外へ、LC は内へ、VS は上へ動かす", () => {
    // 恥骨結合のそばではなく、寛骨臼の前の点 (LC の骨折線より外側) で比べる
    const p: [number, number, number] = [-30, 0, 20];
    const at = (t: Parameters<typeof youngBurgessInjury>[0]) => {
      const f = youngBurgessInjury(t).find((x) => x.bone === "hip_L")!.fragments.at(-1)!;
      return moveFragment(f, AXES, p).map((x, i) => x - p[i]);
    };
    const [a1, a2, a3] = (["APC1", "APC2", "APC3"] as const).map((t) => at(t)[0]);
    expect(a1).toBeGreaterThan(2);
    expect(a2).toBeGreaterThan(a1 + 5);
    expect(a3).toBeGreaterThan(a2 + 5);
    for (const t of ["LC1", "LC2", "LC3"] as const) expect(at(t)[0], t).toBeLessThan(-5);
    expect(at("VS")[1]).toBeGreaterThan(15);
    expect(youngBurgessInjury("LC3").map((f) => f.bone)).toContain("hip_R");
  });
  it("Meyers–McKeever 分類: II 型はうしろの縁が残り、III 型はうしろも離れる", () => {
    const rise = (t: 1 | 2 | 3, z: number) => moveFragment(meyersFracture("L", t).fragments[0], AXES, [-1, 4, z])[1] - 4;
    expect(rise(1, 8)).toBeLessThan(3);
    expect(rise(2, 8)).toBeGreaterThan(5);
    expect(Math.abs(rise(2, -22))).toBeLessThan(0.5);
    expect(rise(3, -22)).toBeGreaterThan(3);
    expect(meyersFracture("L", 4).fragments.length).toBe(4);
  });
  it("Lichtman 分類: 有頭骨が近位へ寄るのは IIIB 期から", () => {
    const up = ([1, 2, 3, 4, 5] as const).map((t) => lichtmanWrist("L", t).find((f) => f.bone === "capitate_L")!.fragments[0].shift?.[1] ?? 0);
    expect(up.slice(0, 3)).toEqual([0, 0, 0]);
    expect(up[3]).toBeGreaterThan(2);
    expect(up[4]).toBe(up[3]);
  });
  it("Sanders 分類: 沈む骨片の数は、II 型 1、III 型 2、IV 型 3。I 型は動かない", () => {
    const sunk = (t: Parameters<typeof sandersFracture>[1]) => sandersFracture("L", t).fragments.filter((f) => !f.removed && (f.shift?.[1] ?? 0) < 0).length;
    expect((["I", "IIA", "IIB", "IIC", "IIIAB", "IV"] as const).map(sunk)).toEqual([0, 1, 1, 1, 2, 3]);
    expect(SANDERS_LINES.A).toBeGreaterThan(SANDERS_LINES.B);
    expect(SANDERS_LINES.B).toBeGreaterThan(SANDERS_LINES.C);
  });
  it("ARCO 分類: IIIA 期の落ち込みは 2 mm 以下、IIIB 期は 2 mm を超える", () => {
    const down = scenarioStages(SCENARIO_BY_ID["arco-classification"]).slice(1).map((s) => -(s.fractures![0].fragments[0].shift?.[1] ?? 0));
    expect(down[1]).toBeCloseTo(0);
    expect(down[2]).toBeGreaterThan(0);
    expect(down[2]).toBeLessThanOrEqual(2);
    expect(down[3]).toBeGreaterThan(2);
    // IV 期では大腿骨ごと上へ寄る。壊死部と残りの骨との差が落ち込み
    const f = femoralHeadNecrosis("L", { collapse: 5, up: 4.5 }).fragments;
    expect(f.at(-1)!.shift![1] - f[0].shift![1]).toBeCloseTo(5);
  });
  it("Herring 分類: 外側の柱の上の面は A → C で低くなる", () => {
    const top = (["B", "BC", "C"] as const).map((g) => herringFemur("L", g).fragments[1].planes[1].k);
    expect(top[0]).toBeGreaterThan(top[1]);
    expect(top[1]).toBeGreaterThan(top[2]);
    expect(herringFemur("L", "A").fragments.length).toBe(herringFemur("L", "B").fragments.length - 1);
  });
  it("Lauge-Hansen 分類: 足は SAD で内へ、PAB で外へ傾き、後果が折れるのは SER と PER", () => {
    const tilt = (t: Parameters<typeof laugeHansenFracture>[1]) => laugeHansenFracture("L", t).find((f) => f.bone === "talus_L")!.fragments[0].rotate!;
    expect(tilt("SAD")[2]).toBeLessThan(0);
    expect(tilt("PAB")[2]).toBeGreaterThan(5);
    expect(tilt("SER")[1]).toBeGreaterThan(5);
    expect(tilt("PER")[1]).toBeGreaterThan(5);
    const tibia = (["SAD", "SER", "PAB", "PER"] as const).map((t) => laugeHansenFracture("L", t).find((f) => f.bone === "tibia_L")!.fragments.length);
    expect(tibia).toEqual([2, 3, 2, 3]);
  });
  it("浜田分類: 肩峰と骨頭の距離は、グレード 1 で 6 mm 以上、2 から 5 mm 以下", () => {
    const rise = scenarioStages(SCENARIO_BY_ID["hamada-classification"]).map((s) => s.fractures!.find((f) => f.bone === "humerus_L")!.fragments[0].shift![1]);
    const normal = acromiohumeralDistance((id) => atlas.landmark(id).position, "L");
    expect(normal).toBeGreaterThanOrEqual(6);
    expect(normal - rise[1]).toBeLessThanOrEqual(5);
    // 4A は肩峰のへこみがなく、4B はある
    const hollow = (g: "4A" | "4B") => hamadaShoulder("L", g)[1].bump!.amount;
    expect([hollow("4A"), hollow("4B")]).toEqual([0, 1]);
  });
  it("Judet–Letournel 分類: 組み合わせ型は、体幹側に残る骨のほかに 2 つの骨片が動く (横骨折 + 後壁を含む)", () => {
    const moved = (t: Parameters<typeof letournelFracture>[1]) => letournelFracture("L", t)[0].fragments.filter((f) => f.shift).length;
    expect((["PW", "PC", "AW", "AC", "T"] as const).map(moved)).toEqual([1, 1, 1, 1, 1]);
    expect((["PCPW", "TPW", "TT", "ACPHT", "BC"] as const).map(moved)).toEqual([2, 2, 2, 2, 2]);
  });
  it("Walch 分類: 関節窩のすり減りは A2 で中央、B2・B3 で後ろ、D で前が深い", () => {
    const f = limbAxes(atlas, "humerus_L")!;
    // 関節窩の面の、前・中央・後ろの点 (上腕骨の座標系) が内側へ退く量
    const at = ([l, u, a]: number[]) => [0, 1, 2].map((i) => f.origin[i] + f.left[i] * l + f.up[i] * u + f.ant[i] * a) as [number, number, number];
    const depth = (t: Parameters<typeof walchGlenoid>[1]) => [[-22.6, -4, 11], [-23.7, -4, 0], [-22, -4, -13]].map((p) => {
      const [x, y] = [at(p), bendPoint(walchGlenoid("L", t)[1], f, at(p))];
      return Math.hypot(...x.map((v, i) => v - y[i]));
    });
    const [a1, a2, b2, b3, c, d] = (["A1", "A2", "B2", "B3", "C", "D"] as const).map(depth);
    expect(a1[1]).toBeLessThan(3);
    expect(a2[1]).toBeGreaterThan(5);
    expect(b2[0]).toBeLessThan(0.5); // 前にもとの面が残る
    expect(b2[2]).toBeGreaterThan(2);
    expect(b3[2]).toBeGreaterThan(b2[2] + 3);
    expect(b3[1]).toBeGreaterThan(b2[1]);
    // C 型は後ろへ 20° より大きく傾く
    expect((Math.atan2(c[2] - c[0], 24) * 180) / Math.PI).toBeGreaterThan(20);
    expect(d[0]).toBeGreaterThan(d[2]);
  });
  it("Kellgren–Lawrence 分類: 骨棘とすき間の狭まりはグレードとともに増える", () => {
    const g = ([1, 2, 3, 4] as const).map((k) => KELLGREN[k]);
    for (let i = 1; i < 4; i++) {
      expect(g[i].spur).toBeGreaterThan(g[i - 1].spur);
      expect(g[i].narrowing).toBeGreaterThan(g[i - 1].narrowing);
    }
  });
  it("Delbet 分類: 骨折線は I 型から IV 型へ、骨頭の中心から遠ざかる", () => {
    const f = limbAxes(atlas, "femur_L")!;
    const head = atlas.landmark("femoral_head_center_L").position.map((v, i) => v - f.origin[i]);
    const at = [f.left, f.up, f.ant].map((e) => e.reduce((n, x, i) => n + x * head[i], 0));
    const far = ([2, 3, 4] as const).map((t) => {
      const { n, k } = delbetFracture("L", t).fragments[0].planes[0];
      return n.reduce((sum, x, i) => sum + x * at[i], 0) - k;
    });
    expect(far[0]).toBeGreaterThan(15);
    expect(far[1]).toBeGreaterThan(far[0]);
    expect(far[2]).toBeGreaterThan(far[1]);
  });
  it("Regan–Morrey 分類: 骨片の高さが、25% 未満・25〜50%・50% 超に入る", () => {
    expect(REGAN[1]).toBeLessThan(0.25);
    expect(REGAN[2]).toBeGreaterThan(0.25);
    expect(REGAN[2]).toBeLessThanOrEqual(0.5);
    expect(REGAN[3]).toBeGreaterThan(0.5);
  });
  it("Ideberg 分類: V 型は 2 つ、VI 型は 4 つの骨片が動く", () => {
    const moved = (["Ia", "Ib", "II", "III", "IV", "V", "VI"] as const).map((t) => idebergFracture("L", t).fragments.filter((f) => f.shift).length);
    expect(moved).toEqual([1, 1, 1, 1, 1, 2, 4]);
  });
  it("Ogden 分類: 骨片は I 型から III 型へ近位に広がり、IV・V 型だけ骨幹が傾く", () => {
    const top = (["IA", "II", "III"] as const).map((t) => {
      const plane = ogdenFracture("L", t)[0].fragments[0].planes[1];
      return plane.n[1] === -1 ? -plane.k : 0;
    });
    expect(top[0]).toBeLessThan(top[1]);
    expect(top[1]).toBeLessThan(top[2]);
    const tilted = (["IA", "IB", "II", "III", "IV", "V"] as const).filter((t) => ogdenFracture("L", t).some((f) => f.bone === "fibula_L"));
    expect(tilted).toEqual(["IV", "V"]);
  });
  it("Herbert 分類: 月状骨周囲脱臼を伴うのは B4 型だけ。C 型より D1 型のすき間が広い", () => {
    const types = ["A1", "A2", "B1", "B2", "B3", "B4", "C", "D1"] as const;
    expect(types.filter((t) => herbertFracture("L", t).length > 1)).toEqual(["B4"]);
    const width = (t: "C" | "D1") => {
      const [a, b] = herbertFracture("L", t)[0].fragments[0].planes;
      return -b.k - a.k;
    };
    expect(width("C")).toBeCloseTo(1.2);
    expect(width("D1")).toBeCloseTo(2.6);
  });
  it("Lawrence–Botte 分類: Zone 3 の骨折は Zone 2 より遠位", () => {
    const at = (z: 2 | 3) => -lawrenceBotteFracture("L", z)[0].fragments[0].planes[0].k;
    expect(at(3)).toBeGreaterThan(at(2));
  });
  it("Winquist–Hansen 分類: 主な骨片の接触が、II 型は 50% 超、III 型は 50% 未満", () => {
    const contact = (t: 1 | 2 | 3) => (13 - WINQUIST_APEX[t]) / 26;
    expect(contact(1)).toBeGreaterThan(contact(2));
    expect(contact(2)).toBeGreaterThan(0.5);
    expect(contact(3)).toBeLessThan(0.5);
  });
  it("Mayo 分類: 前腕が外れるのは III 型だけ、B は骨片が 2 つ多い", () => {
    const types = ["IA", "IB", "IIA", "IIB", "IIIA", "IIIB"] as const;
    expect(types.filter((t) => mayoFracture("L", t).some((f) => f.bone === "radius_L"))).toEqual(["IIIA", "IIIB"]);
    expect(types.map((t) => mayoFracture("L", t)[0].fragments.length)).toEqual([2, 4, 2, 4, 2, 4]);
  });
  it("Tile 分類: 上へずれるのは C 型だけで、C3 は両側", () => {
    const up = (t: "A" | "B1" | "B2" | "B3" | "C1" | "C2" | "C3") => tileInjury(t).filter((f) => f.bone.startsWith("hip") && f.fragments.some((x) => (x.shift?.[1] ?? 0) > 10)).length;
    expect((["A", "B1", "B2", "B3", "C1", "C2", "C3"] as const).map(up)).toEqual([0, 0, 0, 0, 1, 1, 2]);
  });
  it("Hardcastle–Myerson 分類: C 型だけ内側と外側へ分かれ、A 型と C2 型は 5 列すべてが動く", () => {
    const types = ["A", "B1", "B2", "C1", "C2"] as const;
    const both = types.filter((t) => MYERSON_RAYS[t].medial.length && MYERSON_RAYS[t].lateral.length);
    expect(both).toEqual(["C1", "C2"]);
    expect(types.map((t) => myersonInjury("L", t).filter((f) => f.bone.startsWith("metatarsal")).length)).toEqual([5, 1, 4, 3, 5]);
  });
  it("Rüedi–Allgöwer 分類: 骨片が増えて足が上がるのは III 型だけ", () => {
    const f = ([1, 2, 3] as const).map((t) => ruediAllgowerFracture("L", t));
    expect(f.map((x) => x.length > 1)).toEqual([false, false, true]);
    expect(f.map((x) => x[0].fragments.length)).toEqual([4, 4, 6]);
  });
  it("Berndt–Harty 分類: 床との間にすき間を作るのは III・IV 期だけ", () => {
    expect(([1, 2, 3, 4] as const).map((t) => berndtHartyLesion("R", t)[0].fragments.some((x) => x.removed))).toEqual([false, false, true, true]);
  });
  it("Jakob 分類: II 期のずれは 2〜4 mm、III 期は 4 mm 超で回転する", () => {
    expect(JAKOB[2].out).toBeGreaterThanOrEqual(2);
    expect(JAKOB[2].out).toBeLessThanOrEqual(4);
    expect(JAKOB[3].out).toBeGreaterThan(4);
    expect(jakobFracture("L", 2).fragments[0].rotate?.[2] ?? 0).toBeCloseTo(0);
    expect(Math.abs(jakobFracture("L", 3).fragments[0].rotate?.[2] ?? 0)).toBeGreaterThan(30);
  });
  it("鎖骨遠位端の Neer 分類: 折れる位置が、鎖骨側の靱帯の付着と合う", () => {
    const [trapezoid, conoid] = SHOULDER_STRAPS.ccLigaments.map((s) => [s.front, s.back].map((l) => l[l.length - 1][0]));
    expect(DISTAL_CLAVICLE_LEVEL.IIA).toBeLessThan(Math.min(...conoid));
    expect(DISTAL_CLAVICLE_LEVEL.IIB).toBeGreaterThan(Math.max(...conoid));
    expect(DISTAL_CLAVICLE_LEVEL.IIB).toBeLessThan(Math.min(...trapezoid));
    for (const t of ["I", "IIC", "V"] as const) expect(DISTAL_CLAVICLE_LEVEL[t]).toBeGreaterThan(Math.max(...trapezoid));
  });
  it("Modic 分類: 椎間板をはさむ 2 つの椎体の、向かい合う終板の側だけに色が付き、骨は動かない", () => {
    for (const type of [1, 2, 3] as const) {
      const [upper, lower] = modicChange("L4", "L5", type);
      expect([upper.bone, lower.bone]).toEqual(["L4", "L5"]);
      expect(Math.sign(upper.fragments[0].planes![0].n[1])).toBe(-1);
      expect(Math.sign(lower.fragments[0].planes![0].n[1])).toBe(1);
      for (const f of [upper, lower]) {
        expect(f.fragments[0].tint).toBe(MODIC_TINT[type]);
        expect(f.fragments.every((x) => !x.shift && !x.rotate)).toBe(true);
      }
    }
  });
  it("Pfirrmann 分類: 度数が上がるほど L4/5 が低くなり、ほかの椎間は正常のまま", () => {
    const stages = scenarioStages(SCENARIO_BY_ID["pfirrmann-classification"]);
    expect(stages.map((s) => s.soft?.discSignal?.L4)).toEqual([1, 2, 3, 4, 5]);
    expect(stages.every((s) => s.soft?.discSignal?.L3 === 1)).toBe(true);
    const height = stages.map((s) => s.pose?.joints?.L4?.discHeight ?? 0);
    expect(height).toEqual([...height].sort((a, b) => b - a));
  });
  it("Castellvi 分類: 仙骨と癒合するのは III・IV 型、両側が大きいのは IV 型だけ", () => {
    const f = (["I", "II", "III", "IV"] as const).map(castellviVertebra);
    expect(f.map((x) => x.some((y) => y.bone === "sacrum"))).toEqual([false, false, true, true]);
    expect(f.map((x) => (x[0].bump!.twin?.amount ?? 0) > 0)).toEqual([false, false, false, true]);
    const size = f.slice(0, 3).map((x) => x[0].bump!.amount);
    expect(size).toEqual([...size].sort((a, b) => a - b));
  });
  it("Frykman 分類: 偶数の型だけ尺骨茎状突起が折れ、関節に及ぶ骨片の数が型と合う", () => {
    const f = ([1, 2, 3, 4, 5, 6, 7, 8] as const).map((t) => frykmanFracture("L", t));
    expect(f.map((x) => x.some((y) => y.bone === "ulna_L"))).toEqual([false, true, false, true, false, true, false, true]);
    expect(f.map((x) => x[0].fragments.length - 2)).toEqual([0, 0, 1, 1, 1, 1, 2, 2]);
  });
  it("Seinsheimer 分類: 骨片の数と、小転子が付く骨片が型と合う", () => {
    const lesser: [number, number, number] = [-19, -32, -30];
    const owner = (t: Parameters<typeof seinsheimerFracture>[1]) => seinsheimerFracture("L", t).fragments.findIndex((x) => (x.planes ?? []).every(({ n, k }) => n[0] * lesser[0] + n[1] * lesser[1] + n[2] * lesser[2] > k));
    expect((["I", "IIA", "IIB", "IIC", "IIIA", "IIIB"] as const).map((t) => seinsheimerFracture("L", t).fragments.length)).toEqual([2, 2, 2, 2, 3, 3]);
    expect(seinsheimerFracture("L", "IV").fragments.length).toBeGreaterThanOrEqual(4);
    // 近位の骨片 (IIB) か、遠位の骨片 (IIC) か、離れた骨片 (IIIA) か
    expect([owner("IIB"), owner("IIC")]).toEqual([0, 1]);
    expect(seinsheimerFracture("L", "IIIA").fragments[owner("IIIA")].tint).toBeDefined();
  });
  it("Bryan–Morrey 分類: 3 型だけが粉砕し、4 型は滑車まで広がる", () => {
    expect(([1, 2, 3, 4] as const).map((t) => bryanMorreyFracture("L", t).fragments.length - 1)).toEqual([1, 1, 3, 1]);
    expect(BRYAN_MORREY_EDGE[4]).toBeLessThan(BRYAN_MORREY_EDGE[1]);
  });
  it("Roussouly 分類: 仙骨の傾きが型の範囲に入り、前弯の頂点が型の高さにあり、C7 は骨盤の上に戻る", () => {
    const looks = ([1, 2, 3, 4] as const).map((t) => posedLookup(atlas, roussoulyPose(t)));
    const [ss, lordosis, kyphosis, sva] = ["SS", "LL", "TK", "SVA"].map((id) => looks.map((look) => measureById(id).compute(look)));
    expect(ss[0]).toBeLessThan(35);
    expect(ss[1]).toBeLessThan(35);
    expect(Math.abs(ss[2] - 40)).toBeLessThan(5);
    expect(ss[3]).toBeGreaterThan(45);
    // 骨盤の形と傾きは、健康な人の型ごとの平均 (PMC9344504)。どの型でも骨盤が前に倒れすぎない
    const [pi, pt] = ["PI", "PT"].map((id) => looks.map((look) => measureById(id).compute(look)));
    [37.3, 42.6, 53.4, 58].forEach((v, i) => expect(pi[i]).toBeCloseTo(v, 0));
    [11.6, 11.6, 14, 11.8].forEach((v, i) => expect(pt[i]).toBeCloseTo(v, 0));
    // 前弯の平均は 1 型から順に大きくなる (同じ論文で 40・47・56・63°)
    expect([...lordosis].sort((a, b) => a - b)).toEqual(lordosis);
    expect(Math.min(...kyphosis)).toBe(kyphosis[1]);
    expect(Math.max(...kyphosis)).toBe(kyphosis[3]);
    for (const v of sva) expect(Math.abs(v)).toBeLessThan(40);
    // 最も前に出る腰椎
    const apex = looks.map((look) => ["L1", "L2", "L3", "L4", "L5"].map((v) => [v, (look(`${v}_sup_ant`)![2] + look(`${v}_inf_ant`)![2]) / 2] as const).reduce((a, b) => (b[1] > a[1] ? b : a))[0]);
    expect(apex).toEqual(["L5", "L4", "L4", "L3"]);
  });
  it("Lenke 分類: 構築性とした所だけカーブが 25° 以上で、6 型は腰椎が最も大きい", () => {
    for (const t of [1, 2, 3, 4, 5, 6] as const) {
      const look = posedLookup(atlas, lenkePose(t));
      const cobb = [["T1", "T5"], ["T5", "T11"], ["T11", "L4"]].map(([a, b]) => coronalCobb(look, a, b));
      LENKE_CURVES[t].forEach((target, i) => target && expect(cobb[i], `${t} ${i}`).toBeGreaterThan(25));
      const largest = cobb.indexOf(Math.max(...cobb));
      expect(largest, `${t}`).toBe(t >= 5 ? 2 : 1);
    }
  });
  it("Mayfield 分類: 三角骨は II 期まで月状骨のそばに残り、IV 期だけ月状骨が大きく倒れる", () => {
    const f = ([1, 2, 3, 4] as const).map((t) => mayfieldInstability("L", t));
    expect(f.map((x) => x.some((y) => y.bone === "capitate_L"))).toEqual([false, true, true, true]);
    expect(f.map((x) => x.some((y) => y.bone === "triquetrum_L"))).toEqual([false, false, true, true]);
    const tip = f.map((x) => Math.abs(x.find((y) => y.bone === "lunate_L")!.fragments[0].rotate![0]));
    expect(Math.max(...tip.slice(0, 3))).toBeLessThan(20);
    expect(tip[3]).toBeGreaterThan(60);
  });
  it("Bigliani 分類: I 型はモデルのまま、III 型ほど前の端が下がる", () => {
    const drop = ([1, 2, 3] as const).map((t) => biglianiAcromion("L", t).bump!.amount);
    expect(drop[0]).toBe(0);
    expect(drop[2]).toBeGreaterThan(drop[1]);
  });
  it("Watson 分類 (SLAC): 期が進むほど舟状骨が倒れ、有頭骨は 3 期だけ沈む", () => {
    const f = ([1, 2, 3] as const).map((t) => slacWrist("L", t));
    const flex = f.map((x) => -x.find((y) => y.bone === "scaphoid_L")!.fragments[0].rotate![0]);
    expect(flex).toEqual([...flex].sort((a, b) => a - b));
    expect(f.map((x) => x.find((y) => y.bone === "capitate_L")!.fragments[0].shift![1] > 0)).toEqual([false, false, true]);
    expect(scenarioStages(SCENARIO_BY_ID["watson-slac-classification"]).map((s) => s.implants?.length ?? 0)).toEqual([0, 1, 2, 3]);
  });
  it("Dejour 分類: 突起は B・D 型で高く、内側の面が低いのは C・D 型だけ", () => {
    const b = (["A", "B", "C", "D"] as const).map((t) => dejourTrochlea("L", t)[0].bump!);
    expect(b.map((x) => x.amount >= 1)).toEqual([false, true, false, true]);
    expect(b.map((x) => x.twin!.amount < 0)).toEqual([false, false, true, true]);
  });
  it("Lewis–Rorabeck 分類: 部品が骨の骨片と別に動くのは III 型だけ", () => {
    const apart = ([1, 2, 3] as const).map((t) => {
      const parts = lewisRorabeckFracture("L", t).find((x) => x.bone === "femur_L")!.fragments;
      const metal = parts.find((x) => x.material === "metal")!;
      return JSON.stringify([metal.rotate, metal.shift]) !== JSON.stringify([parts.at(-1)!.rotate, parts.at(-1)!.shift]);
    });
    expect(apart).toEqual([false, false, true]);
  });
  it("Johnson–Strom 分類: 1 期は骨が動かず、かかとの外反は期とともに増え、距骨が外へ傾くのは 4 期だけ", () => {
    const at = (t: 1 | 2 | 3 | 4, bone: string) => {
      const m = johnsonStromFoot("R", t).find((x) => x.bone === `${bone}_R`)!.fragments[0];
      const [top, low] = [[0, 0, 0], [0, -30, 0]].map((p) => moveFragment(m, AXES, p as [number, number, number]));
      return (Math.atan2(low[0] - top[0], top[1] - low[1]) * 180) / Math.PI;
    };
    const heel = ([1, 2, 3, 4] as const).map((t) => at(t, "calcaneus"));
    expect(heel[0]).toBeCloseTo(0);
    expect(heel).toEqual([...heel].sort((a, b) => a - b));
    expect(at(4, "talus") - at(3, "talus")).toBeGreaterThan(8);
    expect(Math.abs(at(3, "talus") - at(1, "talus"))).toBeLessThan(5);
  });
  it("AO 13: 前腕が付いて動くのは A2・A3・C だけで、関節面は C1・C2 で 2 つ、C3 で 3 つに割れる", () => {
    const f = (["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"] as const).map((t) => ao13Fracture("L", t));
    expect(f.map((x) => x.some((y) => y.bone === "ulna_L"))).toEqual([false, true, true, false, false, false, true, true, true]);
    const crush = "#d9534f";
    expect(f.map((x) => x[0].fragments.filter((y) => y.tint && y.tint !== crush).length)).toEqual([1, 1, 1, 1, 1, 1, 2, 2, 3]);
    expect(f.map((x) => x[0].fragments.some((y) => y.tint === crush))).toEqual([false, false, true, false, false, false, false, true, true]);
  });
  it("Thompson–Epstein 分類: 骨頭の位置はどの型も同じで、縁の骨片は 0・1・3・3・0、底は IV 型だけ", () => {
    const f = ([1, 2, 3, 4, 5] as const).map((t) => thompsonEpsteinInjury("L", t));
    const femur = f.map((x) => x.find((y) => y.bone === "femur_L")!.fragments.at(-1)!);
    for (const m of femur) expect([m.rotate, m.shift]).toEqual([femur[0].rotate, femur[0].shift]);
    const count = (tint: string) => f.map((x) => x.find((y) => y.bone === "hip_L")?.fragments.filter((y) => y.tint === tint).length ?? 0);
    expect(count("#e9b949")).toEqual([0, 1, 3, 3, 0]);
    expect(count("#d9534f")).toEqual([0, 0, 0, 1, 0]);
  });
  it("Brodsky 分類: 色を付けた骨が型の場所と合う", () => {
    const tinted = (["1", "2", "3A", "3B"] as const).map((t) => brodskyFoot("R", t).filter((x) => x.fragments.some((y) => y.tint)).map((x) => x.bone));
    expect(tinted[0]).toContain("cuneiform1_R");
    expect(tinted[0]).not.toContain("talus_R");
    expect([...tinted[1]].sort()).toEqual(["calcaneus_R", "cuboid_R", "navicular_R", "talus_R"]);
    expect([...tinted[2]].sort()).toEqual(["talus_R", "tibia_R"]);
    expect(tinted[3]).toEqual(["calcaneus_R"]);
  });
  it("Felix 分類: 足まで動くのは II・III 型だけ", () => {
    expect(([1, 2, 3, 4] as const).map((t) => felixFracture("L", t).some((x) => x.bone === "talus_L"))).toEqual([false, true, true, false]);
  });
  it("Patte 分類: 期が 1 から 3 へ進む", () => {
    expect(scenarioStages(SCENARIO_BY_ID["patte-classification"]).map((s) => s.jointLigaments![0].patte)).toEqual([undefined, 1, 2, 3]);
  });
  it("Genant 分類: L1 の前の高さの減り方が、グレードの範囲に入る", () => {
    const loss = scenarioStages(SCENARIO_BY_ID["genant-classification"]).slice(1).map((s) => s.morphs![0].amount);
    expect(loss[0]).toBeGreaterThanOrEqual(0.2);
    expect(loss[0]).toBeLessThan(0.25);
    expect(loss[1]).toBeGreaterThan(0.25);
    expect(loss[1]).toBeLessThan(0.4);
    expect(loss[2]).toBeGreaterThan(0.4);
  });
  it("Su 分類: 膝の側の骨片は I 型から III 型へ小さくなる", () => {
    // 大腿骨の前後の中ほどの線が骨折面と交わる高さ
    const level = ([1, 2, 3] as const).map((t) => {
      const { n, k } = suFracture("L", t).find((x) => x.bone === "femur_L")!.fragments.at(-2)!.planes![0];
      return (k - n[2] * -5) / n[1];
    });
    expect(level).toEqual([...level].sort((a, b) => b - a));
    expect(level[2]).toBeLessThan(-363); // 部品の前の縁
  });
  it("Takakura 分類: 骨棘は期とともに大きくなり、塗る面は内側から全体へ増える", () => {
    const spur = (["1", "2", "3A", "3B", "4"] as const).map((t) => takakuraAnkle("L", t)[0].bump!.amount);
    expect(spur).toEqual([...spur].sort((a, b) => a - b));
    expect(takakuraAnkle("L")[0].bump!.amount).toBe(0);
    expect(scenarioStages(SCENARIO_BY_ID["takakura-classification"]).map((s) => s.implants?.length ?? 0)).toEqual([0, 0, 0, 2, 4, 6]);
  });
  it("Palmer 分類: 裂け目と穴は円板の中に収まり、2 型の傷みは進むほど広がる", () => {
    for (const { hole, wear, torn } of Object.values(PALMER)) {
      for (const p of [hole, wear]) {
        if (!p) continue;
        expect(Math.min(p.t - p.rt, 1 - p.t - p.rt, p.v - p.rv, 1 - p.v - p.rv)).toBeGreaterThan(0);
        // 格子は穴の縁から円板の縁まで広がる
        for (let k = 0; k <= 4; k += 0.25) {
          const [[t0, v0], [t1, v1]] = [aroundHole(p, k, 0), aroundHole(p, k, 1)];
          expect(((t0 - p.t) / p.rt) ** 2 + ((v0 - p.v) / p.rv) ** 2).toBeCloseTo(1);
          expect(Math.min(t1, 1 - t1, v1, 1 - v1)).toBeCloseTo(0);
          const [x, y] = insidePatch(p, Math.cos(k), Math.sin(k));
          expect(((x - p.t) / p.rt) ** 2 + ((y - p.v) / p.rv) ** 2).toBeLessThanOrEqual(1);
        }
      }
      if (torn) expect(torn[0]).toBeLessThan(torn[1]);
    }
    const lunate = (["2A", "2B", "2C", "2D", "2E"] as const).map((t) => PALMER[t].cartilage?.lunate ?? 0);
    expect(lunate).toEqual([...lunate].sort((a, b) => a - b));
  });
  it("Eichenholtz 分類: 0 期は形が変わらず、期とともに土踏まずがつぶれ、かけらは減って大きくなる", () => {
    const drop = ([0, 1, 2, 3] as const).map((s) => -(eichenholtzFoot("R", s).find((x) => x.bone === "navicular_R")!.fragments[0].shift![1]) + 0);
    expect(drop[0]).toBe(0);
    expect(drop).toEqual([...drop].sort((a, b) => a - b));
    expect(CHARCOT_PIECES[1].length).toBeGreaterThan(CHARCOT_PIECES[2].length);
    expect(Math.max(...CHARCOT_PIECES[1].map((x) => x.size))).toBeLessThan(Math.min(...CHARCOT_PIECES[3].map((x) => x.size)));
    const bones = new Set(atlas.bones.keys());
    for (const x of Object.values(CHARCOT_PIECES).flat()) expect(bones.has(`${x.bone}_R`), x.bone).toBe(true);
  });
  it("Essex-Lopresti 分類: 一次骨折線、舌状型、陥没型の順に Böhler 角が下がる", () => {
    const [a, b, c, d] = scenarioStages(SCENARIO_BY_ID["essex-lopresti-classification"]).map((x) => measureById("BA-L").compute(posedLookup(atlas, {}, [], x.fractures)));
    expect(Math.abs(a - b)).toBeLessThan(5);
    expect(c).toBeLessThan(b - 10);
    expect(d).toBeLessThan(c - 5);
  });
  it("Milch 分類: 滑車の溝は II 型だけで骨片に入り、前腕もずれる", () => {
    const inside = (t: 1 | 2, l: number) => milchFracture("L", t)[0].fragments[0].planes.every(({ n, k }) => n[0] * l + n[1] * -3 > k);
    // 滑車の溝の外側の縁 (l = 10) と小頭 (l = 22)
    expect([inside(1, 10), inside(2, 10), inside(1, 22), inside(2, 22)]).toEqual([false, true, true, true]);
    const ulna = (t: 1 | 2) => milchFracture("L", t).find((x) => x.bone === "ulna_L")!.fragments[0].shift![0];
    expect([ulna(1), ulna(2)]).toEqual([0, MILCH_SHIFT]);
  });
  it("Sangeorzan 分類: 1 型の背側の骨片は体部の半分より小さい", () => {
    const axes = limbAxes(atlas, "heel_L")!;
    const { positions: p } = geometry("navicular_L");
    const u = Array.from({ length: p.length / 3 }, (_, i) => axes.up.reduce((s, v, j) => s + v * (p[i * 3 + j] - axes.origin[j]), 0));
    const [low, high] = [Math.min(...u), Math.max(...u)];
    const { n, k } = sangeorzanFracture("L", 1).fragments[0].planes[0];
    const cut = (k - n[2] * 47) / n[1];
    expect(cut).toBeGreaterThan((low + high) / 2);
    expect(cut).toBeLessThan(high);
  });
  it("Paprosky 分類: 2 型は 2 cm 未満、3 型は 3 cm を超えてずれ、腸骨坐骨線を越えるのは 2C と 3B だけ", () => {
    // 骨頭の中心から見た腸骨坐骨線の位置と、カップの半径 (三次元の図と同じ)
    const [line, cup] = [-42, 26.5];
    for (const [type, { shift, loss }] of Object.entries(PAPROSKY) as [PaproskyType, (typeof PAPROSKY)[PaproskyType]][]) {
      const d = Math.hypot(...shift);
      if (type[0] === "2") expect(d, type).toBeLessThan(20);
      if (type[0] === "3") expect(d, type).toBeGreaterThan(30);
      expect(shift[0] - cup < line, type).toBe(type === "2C" || type === "3B");
      for (const x of loss) {
        // 平面で囲んだ範囲は、中心を含み、半径の 1.3 倍より外には出ない
        const inside = (p: number[]) => ballPlanes(x).every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k);
        expect(inside(x.at)).toBe(true);
        for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) expect(inside(x.at.map((v, j) => v + (i === j ? s * x.radius * 1.3 : 0)))).toBe(false);
      }
    }
  });
  it("Letenneur 分類: 外側側副靱帯の付着部は、III 型だけで骨片に入る", () => {
    const axes = limbAxes(atlas, "tibia_L")!;
    const at = (id: string) => {
      const p = atlas.landmark(id).position;
      return [axes.left, axes.up, axes.ant].map((v) => v.reduce((s, c, i) => s + c * (p[i] - axes.origin[i]), 0));
    };
    const taken = (id: string) => Object.entries(LETENNEUR).filter(([, { n, k }]) => at(id).reduce((s, c, i) => s + c * n[i], 0) > k).map(([t]) => t);
    expect(taken("lateral_epicondyle_L")).toEqual(["III"]);
    expect(taken("popliteus1_L")).toEqual(["III"]);
  });
  it("Wiltse 分類: 棘突起が椎体と一緒に前へ動くのは I・III・V 型で、IIA・IIB・IV 型では後ろに残る", () => {
    for (const type of ["I", "IIA", "IIB", "III", "IV", "V"] as const) {
      // 棘突起の先 (L5 の局所座標。面の内側は n·x > k)
      const f = wiltseFractures(type).find((x) => x.bone === "L5")!;
      const tip = [1, -8, -55];
      const piece = f.fragments.find((x) => x.planes.every(({ n, k }) => n[0] * tip[0] + n[1] * tip[1] + n[2] * tip[2] > k))!;
      expect((piece.shift?.[2] ?? 0) < -8, type).toBe(["IIA", "IIB", "IV"].includes(type));
    }
  });
  it("Allman 分類: 折れる位置は、鎖骨の中央・外側・内側の 1/3 に入る", () => {
    const axes = limbAxes(atlas, "clavicle_L")!;
    const l = (id: string) => atlas.landmark(id).position.reduce((s, v, i) => s + (v - axes.origin[i]) * axes.left[i], 0);
    const [a, b] = [l("clavicle_medial_end_L"), l("clavicle_lateral_end_L")];
    expect(([3, 1, 2] as const).map((g) => Math.floor((3 * (ALLMAN[g].level - a)) / (b - a)))).toEqual([0, 1, 2]);
  });
  it("Tönnis 分類: すき間の狭まり・骨硬化・骨頭のつぶれ・嚢胞は、グレードが進むほど増える", () => {
    const of = (g: 0 | 1 | 2 | 3) => [TONNIS[g].hip.wear ?? 0, TONNIS[g].sclerosis];
    for (const g of [1, 2, 3] as const) of(g).forEach((v, i) => expect(v, `${g}`).toBeGreaterThan(of((g - 1) as 0 | 1 | 2)[i]));
    const largest = ([0, 1, 2, 3] as const).map((g) => Math.max(0, ...TONNIS[g].cysts.map((c) => c.radius)));
    expect(largest[1]).toBe(0);
    expect(largest[3]).toBeGreaterThan(largest[2]);
    expect(TONNIS[3].flat).toBeGreaterThan(TONNIS[2].flat);
  });
  it("O'Driscoll 分類: 内側側副靱帯の前の束が付く所は 2-3 型だけで骨片に入り、先は 1・2-2・3 型で入る", () => {
    const taken = (p: number[]) => Object.entries(ODRISCOLL).filter(([, parts]) => parts.some((planes) => planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k))).map(([t]) => t);
    expect(taken([-9, -17, 7])).toEqual(["2-3"]);
    expect(taken([4, -8, 20])).toEqual(expect.arrayContaining(["1", "2-2", "3"]));
    expect(taken([4, -8, 20])).not.toContain("2-1");
  });
  it("Judet 分類: 傾きの例は、それぞれの範囲に入る", () => {
    const range = { I: [0, 0], II: [1, 29], III: [30, 60], IVa: [61, 80], IVb: [81, 90] } as const;
    for (const [t, [a, b]] of Object.entries(range)) {
      const v = JUDET[t as keyof typeof JUDET];
      expect(v >= a && v <= b, t).toBe(true);
    }
  });
  it("Gehweiler 分類: 外側塊のはみ出しは、3b 型だけで合計 7 mm を超えて広がる", () => {
    const wider = (type: "1" | "3a" | "3b") => measureById("LMO").compute(posedLookup(atlas, {}, [], [gehweilerFracture(type)]))! - measureById("LMO").compute(posedLookup(atlas, {}, [], []))!;
    expect(wider("1")).toBeCloseTo(0, 5);
    expect(wider("3a")).toBeCloseTo(2 * GEHWEILER_SPREAD["3a"], 1);
    expect(wider("3b")).toBeGreaterThan(7);
  });
  it("Roy-Camille 分類: 仙骨傾斜は 1・2 型で増えて 3 型で変わらず、2 型は後ろ、3 型は前へずれる", () => {
    const stages = scenarioStages(SCENARIO_BY_ID["roy-camille-classification"]);
    const ss = stages.map((x) => measureById("SS").compute(posedLookup(atlas, x.pose ?? {}, [], x.fractures ?? []))!);
    expect(ss[1] - ss[0]).toBeGreaterThan(10);
    expect(ss[2]).toBeGreaterThan(ss[1]);
    expect(ss[3]).toBeCloseTo(ss[0], 1);
    expect(ROY_CAMILLE[2].back).toBeGreaterThan(0);
    expect(ROY_CAMILLE[3].back).toBeLessThan(0);
  });
  it("Ahlbäck 分類: 骨の減りは 1980 年の境 (5 mm・15 mm) に入り、内反はグレードとともに増える", () => {
    const a = AHLBACK_ATTRITION;
    expect([a[1], a[2]]).toEqual([0, 0]);
    expect(a[3]).toBeGreaterThan(0);
    expect(a[3]).toBeLessThan(5);
    expect(a[4]).toBeGreaterThan(5);
    expect(a[4]).toBeLessThan(15);
    expect(a[5]).toBeGreaterThan(15);
    const varus = ([0, 1, 2, 3, 4, 5] as const).map(ahlbackVarus);
    expect(varus[0]).toBe(0);
    for (let i = 1; i < 6; i++) expect(varus[i]).toBeGreaterThan(varus[i - 1]);
  });
  it("AO/OTA 42: 色の付いた骨片は単純骨折になく、楔・分節では 1 つ、割れた型では 3 つ", () => {
    const pieces = (type: Parameters<typeof ao42Fracture>[1]) => ao42Fracture("L", type)[0].fragments.filter((f) => f.tint).length;
    expect((["A1", "A2", "A3", "B2", "B3", "C2", "C3"] as const).map(pieces)).toEqual([0, 0, 0, 1, 3, 1, 3]);
    // 斜骨折は 30° 以上、横骨折は 30° 未満
    const tilt = (type: "A2" | "A3") => (Math.acos(ao42Fracture("L", type)[0].fragments[0].planes[0].n[1]) * 180) / Math.PI;
    expect(tilt("A2")).toBeGreaterThanOrEqual(30);
    expect(tilt("A3")).toBeLessThan(30);
  });
  it("AO/OTA 41・43: 関節面に近い点は、A と C では骨幹から離れ、B では一部だけが離れる", () => {
    // その点を含む骨片が、動かない最後の骨片 (骨幹) かどうか
    const attached = (f: ReturnType<typeof ao41Fracture>, p: number[]) =>
      f.fragments.findIndex((x) => x.planes.every(({ n, k }) => n[0] * p[0] + n[1] * p[1] + n[2] * p[2] > k)) === f.fragments.length - 1;
    const sites = { 41: [[-28, 2, 5], [-10, 2, 5], [28, 2, 5]], 43: [[-14, -350, 0], [1, -352, 0], [13, -352, 0]] };
    for (const [make, at] of [[ao41Fracture, sites[41]], [ao43Fracture, sites[43]]] as const) {
      const kept = (type: Parameters<typeof ao41Fracture>[1]) => at.filter((p) => attached(make("L", type), p)).length;
      for (const type of ["A2", "A3", "C1", "C2", "C3"] as const) expect(kept(type), type).toBe(0);
      for (const type of ["B1", "B3"] as const) {
        expect(kept(type), type).toBeGreaterThan(0);
        expect(kept(type), type).toBeLessThan(3);
      }
    }
  });
  it("ICRS 分類: 傷の深さは、2 で厚さの半分未満、3 で半分を超えて骨の手前、4 で骨に届く", () => {
    expect(ICRS_DEPTH[1]).toBeLessThan(ICRS_DEPTH[2]);
    expect(ICRS_DEPTH[2]).toBeLessThan(0.5);
    expect(ICRS_DEPTH[3]).toBeGreaterThan(0.5);
    expect(ICRS_DEPTH[3]).toBeLessThan(1);
    expect(ICRS_DEPTH[4]).toBeGreaterThanOrEqual(1);
    // 0 は傷なし、2 以上は 1 つのくぼみ
    expect(([0, 2, 3, 4] as const).map((g) => icrsLesion("L", g).fragments.filter((f) => f.removed).length)).toEqual([0, 1, 1, 1]);
  });
  it("AO/OTA 32: 色の付いた骨片の数は 42 と同じ", () => {
    for (const type of ["A1", "A2", "A3", "B2", "B3", "C2", "C3"] as const) {
      const pieces = (f: { fragments: { tint?: string }[] }) => f.fragments.filter((x) => x.tint).length;
      expect(pieces(ao32Fracture("L", type)), type).toBe(pieces(ao42Fracture("L", type)[0]));
    }
  });
  it("Risser サイン: 骨化した割合が 4 等分の範囲に入る", () => {
    ([1, 2, 3] as const).forEach((g) => {
      expect(RISSER_EXTENT[g]).toBeGreaterThan((g - 1) * 0.25);
      expect(RISSER_EXTENT[g]).toBeLessThanOrEqual(g * 0.25);
    });
    expect([RISSER_EXTENT[0], RISSER_EXTENT[4]]).toEqual([0, 1]);
  });
  it("Samilson–Prieto 分類: 骨棘は 3 mm 未満、3〜7 mm、7 mm より長い", () => {
    expect(SAMILSON_SPUR[1]).toBeLessThan(3);
    expect(SAMILSON_SPUR[2]).toBeGreaterThan(3);
    expect(SAMILSON_SPUR[2]).toBeLessThan(7);
    expect(SAMILSON_SPUR[3]).toBeGreaterThan(7);
    const { bump } = samilsonShoulder("L", 3);
    expect(bump!.rise * bump!.amount).toBeCloseTo(SAMILSON_SPUR[3]);
  });
  it("Cierny–Mader 分類: 感染した所は、正常で 0、髄内と表在で 1 つ、限局とびまんで 2 つの部分になる", () => {
    const sick = ([0, 1, 2, 3, 4] as const).map((t) => ciernyMaderTibia("L", t).fragments.filter((f) => f.tint === INFECTED_TINT).length);
    expect(sick).toEqual([0, 1, 1, 2, 2]);
  });
  it("Leddy–Packer 分類: 骨片が動くのは III 型と IV 型だけ", () => {
    const s = SCENARIOS.find((x) => x.id === "leddy-packer-classification")!;
    expect([...s.steps!, s.after].map((x) => x.fractures?.length ?? 0)).toEqual([0, 0, 1, 1]);
    expect([s.before, ...s.steps!, s.after].map((x) => x.jointLigaments![0].avulsion)).toEqual([0, 1, 2, 3, 4]);
  });
  it("Dorr 分類: CC 比が型の範囲に入り、髄腔は骨幹より細い", () => {
    const ratio = (t: "A" | "B" | "C") => DORR[t].isthmus / DORR[t].calcar;
    expect(ratio("A")).toBeLessThan(0.5);
    expect(ratio("B")).toBeGreaterThan(0.5);
    expect(ratio("B")).toBeLessThan(0.75);
    expect(ratio("C")).toBeGreaterThan(0.75);
    for (const t of ["A", "B", "C"] as const) expect(DORR[t].isthmus).toBeLessThan(DORR_SHAFT);
  });
  it("Catterall 分類: 壊死の割合が 25%・50%・75% までで、IV 群は全体", () => {
    expect([1, 2, 3].map((g) => CATTERALL_EXTENT[g as 1 | 2 | 3] <= g * 0.25)).toEqual([true, true, true]);
    expect(CATTERALL_EXTENT[4]).toBe(1);
  });
  it("Nash–Moe 法: 凸側の椎弓根が、グレード 2 で 2 番目の区画、3 で中央の区画、4 で中央を越える", () => {
    const x = ([0, 1, 2, 3, 4] as const).map(convexPedicle);
    expect([...x].sort((a, b) => b - a)).toEqual(x);
    const third = NASH_MOE_PEDICLE.half / 3;
    expect(x[2]).toBeLessThan(2 * third);
    expect(x[2]).toBeGreaterThan(third);
    expect(x[3]).toBeLessThan(third);
    expect(x[3]).toBeGreaterThan(0);
    expect(x[4]).toBeLessThan(0);
  });
  it("Haraguchi 分類: II 型だけ骨片が 2 つ", () => {
    expect(([1, 2, 3] as const).map((t) => haraguchiFracture("L", t).fragments.filter((f) => f.tint).length)).toEqual([1, 2, 1]);
  });
  it("Schizas 分類: 硬膜管は A から D へ小さくなり、根は A と B だけで見分けられ、D だけ後ろの脂肪が消える", () => {
    const all = (["A", "B", "C", "D"] as const).map(canalSection);
    const area = all.map((x) => polygonArea(x.sac));
    expect([...area].sort((a, b) => b - a)).toEqual(area);
    expect(all.map((x) => x.rootlets.length > 0)).toEqual([true, true, false, false]);
    for (const x of all) for (const p of x.rootlets) expect(inside(p, x.sac)).toBe(true);
    // 硬膜管のすぐ後ろが、脂肪 (靱帯の外) か靱帯か
    expect(all.map((x) => inside([-0.4, Math.min(...x.sac.map((p) => p[1])) - 0.8], x.flavum))).toEqual([false, false, false, true]);
  });
  it("Goutallier 分類: 筋の束の面積が、決めた脂肪の割合に合う", () => {
    for (const t of [0, 1, 2, 3, 4] as const) {
      const { fat, muscle } = supraspinatusSection(t);
      expect(1 - muscle.reduce((a, c) => a + polygonArea(c), 0) / polygonArea(fat)).toBeCloseTo(GOUTALLIER_FAT[t], 5);
    }
  });
  it("Ellman 分類: 裂け目の深さがグレードの範囲に入り、腱を貫かない", () => {
    expect(ELLMAN_DEPTH.A1).toBeLessThan(3);
    for (const t of ["A2", "B2", "C2"] as const) { expect(ELLMAN_DEPTH[t]).toBeGreaterThanOrEqual(3); expect(ELLMAN_DEPTH[t]).toBeLessThanOrEqual(6); }
    expect(ELLMAN_DEPTH.A3).toBeGreaterThan(6);
    expect(ELLMAN_DEPTH.A3).toBeLessThan(CUFF_THICKNESS);
    const top = (t: "A1" | "A2" | "A3") => ellmanSection(t).tear.filter((p) => p[1] > 524);
    for (const t of ["A1", "A2", "A3"] as const) for (const p of top(t)) expect(inside(p, ellmanSection(t).tendon)).toBe(true);
    const b = ellmanSection("B2").tear;
    expect(Math.max(...b.map((p) => p[1])) - Math.min(...b.map((p) => p[1]))).toBeGreaterThan(4);
  });
  it("Lee 分類: 根に接する脂肪が、0 は全周、1 は上下だけ、2 と 3 はなし。3 は根がつぶれる", () => {
    const at = (g: 0 | 1 | 2 | 3) => {
      const { fat, root } = foramenSection(g);
      const [z, y] = [-11, 146];
      const half = (k: 0 | 1) => (Math.max(...root.map((p) => p[k])) - Math.min(...root.map((p) => p[k]))) / 2;
      const [a, b] = [half(0) + 0.5, half(1) + 0.5];
      return [[z + a, y], [z - a, y], [z, y + b], [z, y - b]].map(([p, q]) => inside([p, q], fat));
    };
    expect(at(0)).toEqual([true, true, true, true]);
    expect(at(1)).toEqual([false, false, true, true]);
    expect(at(2)).toEqual([false, false, false, false]);
    expect(at(3)).toEqual([false, false, false, false]);
    expect(polygonArea(foramenSection(3).root)).toBeLessThan(0.6 * polygonArea(foramenSection(2).root));
  });
  it("Fernandez 分類: IV 型は手が背側へ外れ、尺骨の茎状突起の骨折は IV と V だけ", () => {
    const of = ([1, 2, 3, 4, 5] as const).map((t) => fernandezFracture("L", t));
    expect(of.map((x) => x.some((f) => f.bone === "ulna_L"))).toEqual([false, false, false, true, true]);
    const back = of.map((x) => x.find((f) => f.bone === "lunate_L")?.fragments[0].shift?.[2] ?? 0);
    expect(Math.min(...back)).toBe(back[3]);
    expect(back[1]).toBeGreaterThan(0);
  });
  it("Schenck 分類: 切れる靱帯の数が 1・2・3・3・4・2 で、骨折は V だけ", () => {
    const stages = scenarioStages(SCENARIOS.find((x) => x.id === "schenck-classification")!);
    expect(stages.map((x) => (x.jointLigaments ?? []).filter((l) => (l as { torn?: boolean }).torn).length)).toEqual([0, 1, 2, 3, 3, 4, 2]);
    expect(stages.map((x) => !!x.fractures?.length)).toEqual([false, false, false, false, false, false, true]);
  });
  it("Fielding–Hawkins 分類: 前へのずれが I・II・III の順に増え、IV は後ろへずれて歯突起がない", () => {
    const stages = scenarioStages(SCENARIOS.find((x) => x.id === "fielding-hawkins-classification")!);
    expect(stages.map((x) => x.pose?.joints?.C1?.anteriorShift ?? 0)).toEqual([0, 0, 3, 6.5, -6]);
    expect(stages.map((x) => !!x.fractures?.length)).toEqual([false, false, false, false, true]);
  });
  it("Traynelis 分類: 後頭骨が前・上・後ろへずれる", () => {
    const by = scenarioStages(SCENARIOS.find((x) => x.id === "traynelis-classification")!).map((x) => x.soft!.occiputShift!);
    expect(by[0]).toEqual([0, 0, 0]);
    expect(by[1][2]).toBeGreaterThan(5);
    expect(by[2][1]).toBeGreaterThan(5);
    expect(by[3][2]).toBeLessThan(-5);
  });
  it("AO/OTA 22: 橈骨と尺骨が同じ数の骨片に分かれ、間の骨片の数が型ごとに違う", () => {
    const loose = (["A1", "A2", "A3", "B2", "B3", "C2", "C3"] as const).map((t) => {
      const [radius, ulna] = ao22Fracture("L", t);
      const n = [radius, ulna].map((f) => f.fragments.filter((x) => x.tint).length);
      expect(n[0]).toBe(n[1]);
      return n[0];
    });
    expect(loose).toEqual([0, 0, 0, 1, 3, 1, 3]);
  });
  it("Fraser 分類: 関節面の骨片は、IIa が脛骨、IIb が大腿骨、IIc が両方", () => {
    const joint = (["I", "IIa", "IIb", "IIc"] as const).map((t) => fraserFracture("L", t).filter((f) => f.fragments.some((x) => x.tint === "#d9534f")).map((f) => f.bone));
    expect(joint).toEqual([[], ["tibia_L"], ["femur_L"], ["femur_L", "tibia_L"]]);
  });
  it("Coughlin–Shurnas 分類: 反る角度が、それぞれのグレードの範囲に入る", () => {
    const range = [[40, 60], [30, 40], [10, 30], [0, 10], [0, 10]];
    ([0, 1, 2, 3, 4] as const).forEach((g) => {
      expect(COUGHLIN[g].dorsiflexion).toBeGreaterThanOrEqual(range[g][0]);
      expect(COUGHLIN[g].dorsiflexion).toBeLessThanOrEqual(range[g][1]);
    });
    expect(COUGHLIN[4]).toEqual(COUGHLIN[3]);
  });
  it("AO/OTA 34: 骨片の数は 2・2・2・2・3・5 で、上下に離れるのは A と C", () => {
    const of = (["A1", "B1", "B2", "C1", "C2", "C3"] as const).map((t) => ao34Fracture("L", t).fragments);
    expect(of.map((f) => f.length)).toEqual([2, 2, 2, 2, 3, 5]);
    const apart = of.map((f) => { const u = f.map((x) => x.shift?.[1] ?? 0); return Math.max(...u) - Math.min(...u); });
    expect(apart.map((x) => x > 5)).toEqual([true, false, false, true, true, true]);
  });
  it("AO/OTA 12: 間の骨片の数が、前腕の分類と同じ", () => {
    const n = (["A1", "A2", "A3", "B2", "B3", "C2", "C3"] as const).map((t) => ao12Fracture("L", t)[0].fragments.filter((x) => x.tint).length);
    expect(n).toEqual([0, 0, 0, 1, 3, 1, 3]);
  });
  it("外反母趾の重症度: 計測した角度が、それぞれの区分に入る", () => {
    const stages = scenarioStages(SCENARIOS.find((x) => x.id === "hallux-valgus-classification")!);
    const range = [[0, 15, 0, 9], [15, 20, 9, 11], [20, 40, 11, 16], [40, 60, 16, 25]];
    stages.forEach((spec, i) => {
      const g = posedLookup(atlas, {}, [], spec.fractures);
      const [hva, ima] = ["HVA-L", "IMA-L"].map((id) => MEASURES.find((m) => m.id === id)!.compute(g)!);
      const [a, b, c, d] = range[i];
      expect(hva > a && hva < b && ima > c && ima < d).toBe(true);
    });
  });
  it("Robinson 分類: 内側と外側の骨折は端の 1/5、中央は残りの 3/5 にあり、分節は 2B2 だけ", () => {
    for (const [type, { level }] of Object.entries(ROBINSON)) {
      const at = (level + 72) / 152;
      expect(type[0]).toBe(at < 0.2 ? "1" : at > 0.8 ? "3" : "2");
      expect(robinsonFracture("L", type as keyof typeof ROBINSON)[0].fragments).toHaveLength(type === "2B2" ? 3 : 2);
    }
  });
  it("Nalebuff 分類: II 型は MP 関節を曲げたときだけ PIP 関節が曲がり、途中の角度は 2 つの間になる", () => {
    expect(NALEBUFF["II-bent"].pip - NALEBUFF["II-straight"].pip).toBeGreaterThan(45);
    expect(NALEBUFF.III.pip).toBeLessThan(0);
    const [a, b] = [nalebuffFinger("L", "rest"), nalebuffFinger("L", "I")];
    expect(fingerBetween(a, b, 1)).toEqual(b.fractures);
    expect(fingerBetween(a, b, 0.5)).toEqual(fingerPosture({ ...a.finger!, posture: { wrist: 0, mp: -15, pip: 14, dip: 35 } }));
    expect(fingerBetween(a, {}, 0.5)).toEqual([]);
  });
  it("Doyle 分類: 骨片が付くのは IV 型だけで、IV-C の骨片は関節面の半分を超え、IV-B は 2〜5 割", () => {
    for (const type of ["I", "II", "III"] as const) expect(doyleFracture("L", type)[0].fragments.some((f) => f.tint)).toBe(false);
    for (const type of ["IVA", "IVB", "IVC"] as const) expect(doyleFracture("L", type)[0].fragments.filter((f) => f.tint)).toHaveLength(1);
    // 関節面の深い所 (DIP 関節の座標系で u = -1、a は背側 -3.0 〜 掌側 3.2)
    const share = (line: number) => ((0.42 * -1 - line) / 0.906 + 3) / 6.2;
    expect(share(DOYLE.IVB.line!)).toBeGreaterThan(0.2);
    expect(share(DOYLE.IVB.line!)).toBeLessThan(0.5);
    expect(share(DOYLE.IVC.line!)).toBeGreaterThan(0.5);
  });
  it("Stulberg 分類: 骨頭が平らになるのは III 以上で、IV は臼蓋が合わせて下がり、V は下がらない", () => {
    expect([1, 2, 3, 4, 5].map((k) => STULBERG[k as 1].loss > 0)).toEqual([false, false, true, true, true]);
    expect(STULBERG[4].loss).toBe(STULBERG[5].loss);
    expect(stulbergHip("L", 4)[1].bump!.amount).toBe(1);
    expect(stulbergHip("L", 5)[1].bump!.amount).toBe(0);
  });
  it("母指の Nalebuff 分類: MP 関節と IP 関節は逆へ曲がり、CM 関節のずれは II・III・VI 型だけ", () => {
    for (const type of ["I", "II", "III", "V", "VI"] as const) expect(RHEUMATOID_THUMB[type].mp * RHEUMATOID_THUMB[type].ip).toBeLessThan(0);
    expect(Object.entries(RHEUMATOID_THUMB).filter(([, v]) => v.cmc > 0).map(([k]) => k)).toEqual(["II", "III", "VI"]);
    // 骨が溶けるのは VI 型だけ
    for (const type of ["I", "II", "III", "IV", "V", "VI"] as const) expect(rheumatoidThumb("L", type).flatMap((f) => f.fragments).filter((f) => f.removed)).toHaveLength(type === "VI" ? 2 : 0);
  });
  it("すべり角の分類: 角度は 30° と 50° の境目の間にあり、大腿骨は動かない", () => {
    expect(SLIP_ANGLES.mild).toBeLessThan(30);
    expect(SLIP_ANGLES.moderate).toBeGreaterThan(30);
    expect(SLIP_ANGLES.moderate).toBeLessThan(50);
    expect(SLIP_ANGLES.severe).toBeGreaterThan(60);
    const at = (id: string, angle: number) => posedLookup(atlas, {}, [], [slipSeverity("L", angle)])(id)!;
    expect(at("greater_trochanter_L", 65)).toEqual(at("greater_trochanter_L", 0));
    // 骨端は後ろへ、下へ
    expect(at("femoral_head_apex_L", 65)[2]).toBeLessThan(at("femoral_head_apex_L", 0)[2] - 10);
    expect(at("femoral_head_apex_L", 65)[1]).toBeLessThan(at("femoral_head_apex_L", 0)[1]);
  });
  it("Kuwada 分類の間隔は型の範囲に入り、Lafosse 分類は上の帯から順に切れる", () => {
    expect(KUWADA_GAP.II).toBeLessThanOrEqual(30);
    expect(KUWADA_GAP.III).toBeGreaterThan(30);
    expect(KUWADA_GAP.III).toBeLessThanOrEqual(60);
    expect(KUWADA_GAP.IV).toBeGreaterThan(60);
    expect(([0, 1, 2, 3, 4, 5] as const).map((k) => LAFOSSE_ENDS[k].filter((x) => x < 10).length)).toEqual([0, 0, 1, 2, 3, 3]);
    for (const ends of Object.values(LAFOSSE_ENDS)) expect([...ends].sort((a, b) => a - b)).toEqual(ends);
  });
  it("Crawford 分類は II 型で髄腔が細く、嚢胞は III 型だけ、すき間は IV 型だけ", () => {
    expect(CRAWFORD[2].canal).toBeLessThan(CRAWFORD[1].canal);
    expect(([1, 2, 3, 4] as const).map((k) => [!!CRAWFORD[k].cyst, !!CRAWFORD[k].gap])).toEqual([[false, false], [false, false], [true, false], [false, true]]);
    expect(crawfordTibia("L")[0].fragments.some((f) => f.tint)).toBe(true);
  });
  it("Dubberley 分類は 3 型だけ滑車が別の骨片になり、B だけうしろに骨片がある", () => {
    const tints = (["1A", "1B", "2A", "2B", "3A", "3B"] as const).map((k) => dubberleyFracture("L", k).fragments.map((f) => f.tint));
    expect(tints.map((x) => x.includes(DUBBERLEY_TINTS.trochlea))).toEqual([false, false, false, false, true, true]);
    expect(tints.map((x) => x.includes(DUBBERLEY_TINTS.posterior))).toEqual([false, true, false, true, false, true]);
  });
  it("Torg 分類は II 型で骨折線が広がり、III 型だけ髄腔が完全にふさがる", () => {
    expect(TORG[2].gap).toBeGreaterThan(TORG[1].gap);
    expect(TORG[1].dense).toBe(0);
    expect(([1, 2, 3] as const).map((k) => TORG[k].open === 0)).toEqual([false, false, true]);
  });
  it("Salter–Thompson 分類の骨折線は A 群が半分より狭く、B 群が広い", () => {
    expect(SALTER_THOMPSON.A).toBeLessThan(0.5);
    expect(SALTER_THOMPSON.B).toBeGreaterThan(0.5);
    const lines = (g?: "A" | "B") => salterThompsonFemur("L", g).fragments.filter((f) => f.tint === SUBCHONDRAL_TINT).length;
    expect([lines(), lines("A"), lines("B")]).toEqual([0, 3, 6]);
  });
  it("発育性股関節形成不全の IHDI 分類と Tönnis 分類の図は、作図の線で読むとその度数になる", () => {
    for (const g of [1, 2, 3, 4] as DdhGrade[]) {
      expect(ihdiGrade(posedLookup(atlas, {}, [], ddhHip("L", "ihdi", g)), "L")).toBe(g);
      expect(tonnisDdhGrade(posedLookup(atlas, {}, [], ddhHip("L", "tonnis", g)), "L")).toBe(g);
    }
    expect(ihdiGrade(posedLookup(atlas, {}), "R")).toBe(1);
  });
  it("Bayne–Klug 分類は型が進むほど手が傾き、III 型は橈骨の一部、IV 型は全部がない", () => {
    expect([BAYNE[1].angle, BAYNE[2].angle, BAYNE[3].angle, HAND_ANGLE]).toEqual([BAYNE[1].angle, BAYNE[2].angle, BAYNE[3].angle, HAND_ANGLE].sort((a, b) => a - b));
    const radius = ([1, 2, 3, 4] as const).map((k) => bayneForearm("L", k).find((f) => f.bone === "radius_L")!.fragments.map((f) => !!f.removed));
    expect(radius).toEqual([[false], [false], [false, true], [true]]);
  });
  it("LaMont 分類は B 型だけ、欠けの内側の縁が上を向く", () => {
    const up = (k: "A" | "B" | "C") => { const e = LAMONT[k].edge; return e[e.length - 1][1] > e[e.length - 2][1]; };
    expect([up("A"), up("B"), up("C")]).toEqual([false, true, false]);
    expect(lamontTibia("L")[0].fragments.some((f) => f.tint === LAMONT_TINTS.lucent)).toBe(false);
  });
  it("Wehbé–Schneider 分類: 骨片は A が 1/3 未満、B が 1/3〜2/3、C が 2/3 超で、II 型だけが掌側へずれる", () => {
    const share = (line: number) => ((0.42 * -1 - line) / 0.906 + 3) / 6.2;
    const [a, b, c] = [WEHBE.IA, WEHBE.IB, WEHBE.IC].map((w) => share(w.line!));
    expect(a).toBeLessThan(1 / 3);
    expect(b).toBeGreaterThan(1 / 3);
    expect(b).toBeLessThan(2 / 3);
    expect(c).toBeGreaterThan(2 / 3);
    expect(WEHBE.II.line).toBe(WEHBE.IB.line);
    expect((["IA", "IB", "IC", "II", "III"] as const).map((k) => (WEHBE[k].sublux ?? 0) > 0)).toEqual([false, false, false, true, false]);
    for (const k of ["IA", "IB", "IC", "II", "III"] as const) expect(wehbeFracture("L", k)[0].fragments.filter((f) => f.tint)).toHaveLength(1);
  });
  it("Habermeyer 分類: 棘上筋腱は 2・4 群、肩甲下筋腱は 3・4 群で切れる", () => {
    const stages = scenarioStages(SCENARIO_BY_ID["habermeyer-classification"]);
    const torn = (kind: string) => stages.map((x) => !!x.jointLigaments!.find((l) => l.kind === kind)!.torn);
    expect(torn("supraspinatus")).toEqual([false, false, true, false, true]);
    expect(torn("subscapularis")).toEqual([false, false, false, true, true]);
    expect(stages.map((x) => x.jointLigaments!.find((l) => l.kind === "bicepsPulley")!.pulley)).toEqual([0, 1, 2, 3, 4]);
  });
  it("Graf 分類: 図の線から測った α 角と β 角が、型の範囲に入る", () => {
    // 基準線は縦。骨の屋根・軟骨の屋根の線が、縦の線となす角度
    const angle = (a: [number, number], b: [number, number]) => (Math.atan2(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 180) / Math.PI;
    const range: Record<GrafType, [number, number, number, number]> = { I: [60, 90, 0, 55], IIab: [50, 60, 55, 77], IIc: [43, 50, 55, 77], D: [43, 50, 77, 90], III: [0, 43, 0, 90], IV: [0, 43, 0, 90] };
    for (const [type, [a0, a1, b0, b1]] of Object.entries(range) as [GrafType, [number, number, number, number]][]) {
      const s = grafSection(type);
      const [alpha, beta] = [angle(s.floor, s.rim), angle(s.rim, s.labrumTip)];
      expect(alpha).toBeCloseTo(GRAF[type].alpha, 5);
      expect(alpha).toBeGreaterThanOrEqual(a0);
      expect(alpha).toBeLessThan(a1);
      expect(s.betaLine === null).toBe(type === "III" || type === "IV");
      if (!s.betaLine) continue;
      expect(beta).toBeCloseTo(GRAF[type].beta!, 5);
      expect(beta).toBeGreaterThan(b0);
      expect(beta).toBeLessThan(b1);
    }
    // 関節唇は III 型で骨の縁より上、IV 型で下
    expect(grafSection("III").labrumTip[1]).toBeGreaterThan(grafSection("III").rim[1]);
    expect(grafSection("IV").labrumTip[1]).toBeLessThan(grafSection("IV").rim[1]);
  });
  it("Bilsky 分類: 硬膜管は 1b から、脊髄は 2 から形が変わり、脳脊髄液は 3 だけ見えない", () => {
    const of = (g: BilskyGrade) => bilskySection(g);
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const all = (["0", "1a", "1b", "1c", "2", "3"] as const).map(of);
    expect(all.map((x) => x.tumor.length > 0)).toEqual([false, true, true, true, true, true]);
    expect(all.map((x) => same(x.dura, all[0].dura))).toEqual([true, true, false, false, false, false]);
    expect(all.map((x) => same(x.cord, all[0].cord))).toEqual([true, true, true, false, false, false]);
    // 1c は触れるだけで、面積はほとんど変わらない
    expect(polygonArea(all[3].cord) / polygonArea(all[0].cord)).toBeGreaterThan(0.95);
    expect(polygonArea(all[4].cord) / polygonArea(all[0].cord)).toBeLessThan(0.9);
    expect(all.map((x) => x.csf.length > 0)).toEqual([true, true, true, true, true, false]);
    // 腫瘍の後ろの縁と脊髄の前の縁の間
    const gap = (g: BilskyGrade) => Math.min(...of(g).tumor.map((p) => p[1])) - Math.max(...of(g).cord.map((p) => p[1]));
    expect(gap("1b")).toBeGreaterThan(1);
    expect(gap("1c")).toBeLessThan(0.5);
  });
  it("椎間板ヘルニアの形: 突出は根もとが広く、脱出は先が広く、遊離は椎間板から離れる。硬膜管には重ならない", () => {
    const [bulge, protrusion, extrusion, free] = (["bulge", "protrusion", "extrusion", "sequestration"] as const).map(discSection);
    /** 後ろの縁から d mm 出た所の、上下の幅 */
    const width = (p: [number, number][], d: number) => {
      const s = Array.from({ length: 401 }, (_, i) => -20 + i * 0.1).filter((x) => inside([x, d], p.map(toRear)));
      return s.length ? s[s.length - 1] - s[0] : 0;
    };
    expect(width(protrusion.annulus, 0.5)).toBeGreaterThan(width(protrusion.annulus, 4));
    expect(width(extrusion.escaped, 0.5)).toBeLessThan(0.5 * width(extrusion.escaped, 4.5));
    const out = (x: { annulus: [number, number][] }) => Math.max(...x.annulus.map((q) => toRear(q)[1]));
    expect(out(bulge)).toBeLessThan(out(protrusion));
    // 脱出は椎間板とつながり、遊離はつながらない
    expect(extrusion.escaped.some((q) => inside(q, extrusion.annulus))).toBe(true);
    expect(free.escaped.some((q) => inside(q, free.annulus))).toBe(false);
    for (const x of [bulge, protrusion, extrusion, free]) for (const q of [...x.annulus, ...x.escaped]) expect(inside(q, x.sac)).toBe(false);
  });
  it("Campanacci 分類: I だけ硬い縁があり、II は皮質がつながったまま膨らみ、III は皮質が切れて骨の外へ出る", () => {
    const [n, a, b, c] = (["normal", "I", "II", "III"] as const).map(campanacciSection);
    expect([n, a, b, c].map((x) => x.rim.length > 0)).toEqual([false, true, false, false]);
    expect([n, a, b, c].map((x) => x.cortex.length)).toEqual([1, 1, 1, 2]);
    expect(a.cortex).toEqual(n.cortex);
    expect(outsideBone(a.tumor)).toBe(0);
    const right = (p: [number, number][]) => Math.max(...p.map((q) => q[0]));
    // II の腫瘍は膨らんだ皮質の内側に収まる
    expect(right(b.tumor)).toBeLessThan(right(b.cortex[0]));
    expect(right(b.cortex[0])).toBeGreaterThan(right(n.cortex[0]) + 4);
    expect(right(c.tumor)).toBeGreaterThan(right(n.cortex[0]) + 8);
    const area = [a, b, c].map((x) => polygonArea(x.tumor));
    expect([...area].sort((p, q) => p - q)).toEqual(area);
  });
  it("半月板断裂の形: 縦は外縁と内縁を残し、放射状は内縁だけが切れ、水平は上下に分かれ、弁はずれる", () => {
    const at = (tear: MeniscalTear) => meniscalTearPieces(tear);
    /** 裂けた範囲の中央 (t = 6.9) で、幅 f の所が残っているか */
    const covered = (tear: MeniscalTear, f: number, t = 6.9) => at(tear).some((p) => p.rows.some((row, k) => k > 0 && row.some((q, j) => {
      const [a, b] = [p.rows[k - 1][j], q];
      const [next, back] = [row[j + 1], p.rows[k - 1][j + 1]];
      if (!next) return false;
      const ts = [a.t, b.t, next.t, back.t], fs = [a.f, b.f, next.f, back.f];
      return Math.min(...ts) <= t && t <= Math.max(...ts) && Math.min(...fs) <= f && f <= Math.max(...fs);
    })));
    expect([0.05, 0.48, 0.95].map((f) => covered("none", f))).toEqual([true, true, true]);
    expect([0.05, 0.48, 0.95].map((f) => covered("longitudinal", f))).toEqual([true, false, true]);
    expect([0.05, 0.95].map((f) => covered("radial", f))).toEqual([true, false]);
    const layered = (tear: MeniscalTear) => at(tear).some((p) => p.low >= 0.5);
    expect((["longitudinal", "horizontal", "radial", "verticalFlap", "horizontalFlap", "complex"] as const).map(layered)).toEqual([false, true, false, false, true, true]);
    const moved = (tear: MeniscalTear) => Math.max(...at(tear).flatMap((p) => p.rows.flat().map((q) => q.inward)));
    expect(moved("horizontal")).toBe(0);
    expect(moved("verticalFlap")).toBeGreaterThan(3);
    expect(moved("horizontalFlap")).toBeGreaterThan(3);
    // 部分切除: 外縁は残り、内縁はなくなる。整えたあとは赤い面が残らない
    for (const tear of ["flapRemoved", "contoured"] as const) expect([0.05, 0.95].map((f) => covered(tear, f, 7))).toEqual([true, false]);
    expect(at("flapRemoved").some((p) => p.red)).toBe(true);
    expect(at("contoured").some((p) => p.red)).toBe(false);
    // 弁は付け根ではずれない
    for (const p of at("verticalFlap")) for (const q of p.rows[p.rows.length - 1]) expect(q.inward).toBeCloseTo(0, 6);
  });
  it("Lodwick 分類: IA だけ硬い縁があり、II は大きめの穴が、III は細かい穴がたくさん、骨の中に散る", () => {
    const at = (type: LodwickType) => lodwickSection(type);
    const types = ["normal", "IA", "IB", "IC", "II", "III"] as const;
    expect(types.map((x) => at(x).rim.length > 0)).toEqual([false, true, false, false, false, false]);
    const count = types.map((x) => at(x).holes.length);
    expect(count.slice(0, 3)).toEqual([0, 1, 1]);
    expect(count[4]).toBeGreaterThan(20);
    expect(count[5]).toBeGreaterThan(count[4] * 4);
    expect(at("IA").holes).toEqual(at("IB").holes);
    const largest = (x: LodwickType) => Math.max(...at(x).holes.map(polygonArea));
    expect(largest("II")).toBeLessThan(largest("IB") / 10);
    expect(largest("III")).toBeLessThan(largest("II") / 4);
    for (const x of types) for (const h of at(x).holes) expect(outsideBone(h)).toBe(0);
    // 描くたびに同じ形になる
    expect(at("III")).toEqual(at("III"));
  });
  it("Enneking の切除縁: 病巣内は腫瘍の中、辺縁は反応層の中、広範と根治的はその外を通り、順に遠くなる", () => {
    const [inside, marginal, wide, radical] = (["intralesional", "marginal", "wide", "radical"] as const).map(marginToTumor);
    expect(inside).toBeLessThan(0);
    expect(marginal).toBeGreaterThan(0);
    expect(marginal).toBeLessThan(5); // 反応層の厚さ
    expect(wide).toBeGreaterThan(5);
    expect(radical).toBeGreaterThan(wide + 5);
    expect(breaksOut()).toBe(true);
    expect(ennekingSection("none").cut).toHaveLength(0);
    // 腫瘍・筋はどの型でも同じで、変わるのは切る線だけ
    expect(ennekingSection("wide").tumor).toEqual(ennekingSection("none").tumor);
  });
  it("Enneking の病期: A は骨の中、B は骨の外まで。II から高悪性度の色になり、III だけ転移の矢印がある", () => {
    const all = (["normal", "IA", "IB", "IIA", "IIB", "III"] as const).map(ennekingStageSection);
    expect(all.map((s) => outsideBone(s.tumor) > 0)).toEqual([false, false, true, false, true, true]);
    expect(all.map((s) => s.high)).toEqual([false, false, false, true, true, true]);
    expect(all.map((s) => s.spread.length > 0)).toEqual([false, false, false, false, false, true]);
  });
  it("改訂 Waldenström 分類: Ib から低くなり、IIa から割れ、IIIa で 1/3 未満、IIIb で 1/3 を超える新しい骨が出て、IV で壊死した骨がなくなる", () => {
    const stages = ["Ia", "Ib", "IIa", "IIb", "IIIa", "IIIb", "IV"] as const;
    const parts = stages.map((s) => waldenstromFemur("L", s).fragments);
    expect(parts.map((f) => f.some((x) => x.material === "necrotic"))).toEqual([true, true, true, true, true, true, false]);
    expect(stages.map((s) => WALDENSTROM[s].cuts.length)).toEqual([0, 0, 1, 4, 4, 2, 0]);
    expect(WALDENSTROM.Ia.loss).toBe(0);
    for (let i = 1; i < stages.length; i++) expect(WALDENSTROM[stages[i]].loss).toBeGreaterThan(WALDENSTROM[stages[i - 1]].loss);
    expect(WALDENSTROM.IIIa.fresh).toBeLessThan(1 / 3);
    expect(WALDENSTROM.IIIb.fresh).toBeGreaterThan(1 / 3);
    const tints = parts.map((f) => [...new Set(f.flatMap((x) => (x.tint ? [x.tint] : [])))]);
    expect(tints).toEqual([[], [], [], [], [NEW_BONE_TINT.IIIa], [NEW_BONE_TINT.IIIb], []]);
    expect(waldenstromFemur("L").fragments.some((x) => x.material)).toBe(false);
  });
});
