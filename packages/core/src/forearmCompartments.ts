import { closedCurve, outset, type P2, strip } from "./compartments";

/**
 * 左の前腕の中央 (手首の茎状突起から約 12 cm 上) の輪切りに描く筋区画 (純関数)。座標は atlas の [x (外側), z (前)] (mm)。
 * 骨の縁はモデルの断面から取った。筋膜の外の輪郭・区画の境・神経と血管の位置は推定。
 */
export type ForearmCompartment = "superficialVolar" | "deepVolar" | "lateral" | "dorsal";
export const FOREARM_COMPARTMENTS: ForearmCompartment[] = ["superficialVolar", "deepVolar", "lateral", "dorsal"];
export type ForearmStage = "normal" | "swollen" | "released";
/** 輪切りの高さ (atlas の y) */
export const FOREARM_Y = 120;

/** 反時計回り。0: 皮下にある尺骨の縁、3: 背側と外側の境、6: 外側と掌側の境、11: 掌側の浅部と深部の境 */
const OUTLINE: P2[] = [[221.5, -6], [238, -15], [256, -13], [270, -2], [278, 14], [274, 28], [262, 37], [247, 41], [229, 41], [212, 33], [204, 18], [210, 4]];
const at = (i: number) => i * 10;
/** 橈骨・尺骨の、区画に面した縁 */
const RADIUS_BACK: P2[] = [[254.5, 6], [251.5, 1.8], [245, 2.6], [240, 7], [238.6, 9.3]];
const ULNA_BACK: P2[] = [[232.1, 9.1], [231, 3.5], [228, 0.4], [223.6, -3.5]];
const ULNA_FRONT: P2[] = [[219.8, -1], [218.8, 4], [220.5, 7.7], [225.3, 9.1], [232.1, 10.2]];
const RADIUS_FRONT: P2[] = [[239.5, 10], [246, 11.2], [250, 12.3], [252, 11]];
/** 掌側の浅い筋と深い筋の間。尺骨神経と正中神経はここを通る */
const BETWEEN: P2[] = [[213, 12], [219, 20.5], [230, 24], [242, 23], [250, 18]];

const NERVES: P2[] = [[237, 24], [218, 20.5], [263, 25], [235.5, 11.6], [246, -4]];
const ARTERIES: P2[] = [[222.5, 22.6], [254.5, 27.5]];
const RADII = { nerve: [2, 1.8, 1.2, 1, 1.2], artery: [1.4, 1.4] };
const disc = ([x, y]: P2, r: number): P2[] => Array.from({ length: 16 }, (_, i): P2 => [x + r * Math.cos((i / 8) * Math.PI), y + r * Math.sin((i / 8) * Math.PI)]);
const bump = (x: number, half: number): number => (Math.abs(x) < half ? Math.cos((x / half) * (Math.PI / 2)) ** 2 : 0);

export interface ForearmSection {
  skin: P2[][];
  fascia: P2[][];
  muscles: Record<ForearmCompartment, P2[]>;
  nerves: P2[][];
  arteries: P2[][];
}

export function forearmSection(stage: ForearmStage): ForearmSection {
  const released = stage === "released";
  const swell = { normal: 0, swollen: 4, released: 2 }[stage];
  const outline = closedCurve(OUTLINE);
  const n = outline.length;
  // 尺骨のすぐ上の皮下では、ふくらまない
  const wall = outset(outline, (i) => swell * Math.min(1, Math.min(i, n - i) / 10));
  const arc = (from: number, to: number): P2[] => Array.from({ length: to - from + 1 }, (_, i) => wall[(from + i) % n]);
  const shapes: Record<ForearmCompartment, P2[]> = {
    dorsal: [...arc(0, at(3)), ...RADIUS_BACK, ...ULNA_BACK],
    lateral: [...arc(at(3), at(6)), [253, 10.5], [254.6, 8]],
    superficialVolar: [...arc(at(6), at(11)), ...BETWEEN, [253, 11.5]],
    deepVolar: [...arc(at(11), at(12)), ...ULNA_FRONT, ...RADIUS_FRONT, ...[...BETWEEN].reverse()],
  };
  // 筋膜を切り開く所 (区画の輪郭の添字) と、開く幅の半分。深部は浅い筋の間から開く
  const cuts: Record<ForearmCompartment, [number, number]> = { dorsal: [16, 6], lateral: [24, 5], superficialVolar: [11, 7], deepVolar: [22, 1] };
  const muscles = {} as ForearmSection["muscles"];
  const fascia = FOREARM_COMPARTMENTS.map((name): P2[] => {
    const p = shapes[name];
    const [c, half] = cuts[name];
    muscles[name] = released ? outset(p, (i) => -0.3 + (name === "deepVolar" ? 0 : 4) * bump(i - c, half)) : outset(p, -0.3);
    return released ? strip(outset(p, -0.2), outset(p, 0.8), c + half, p.length + c - half) : outset(p, 0.6);
  });
  const [inner, outer] = [outset(wall, 1.1), outset(wall, 5)];
  // 皮膚は、掌側と背側の 2 か所を開く
  const skin = released ? [strip(inner, outer, 24, at(5) + 4), strip(inner, outer, at(7) + 10, n + 8)] : [outer];
  return { skin, fascia, muscles, nerves: NERVES.map((p, i) => disc(p, RADII.nerve[i])), arteries: ARTERIES.map((p, i) => disc(p, RADII.artery[i])) };
}
