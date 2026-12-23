import { describe, expect, it } from "vitest";
import { charcotFoot, fracturedPoint } from "../src/fracture";
import { distance, normalize, sub } from "../src/vec";
import { atlas, geometry, insideMesh } from "./helpers";

const at = (specs: ReturnType<typeof charcotFoot>, id: string) => {
  const l = atlas.landmark(id);
  return fracturedPoint(specs, atlas, l.bone, l.position);
};

describe("シャルコー足", () => {
  it.each(["R", "L"] as const)("足根骨が落ち、足の裏が舟の底のように出る (%s)", (side) => {
    const broken = charcotFoot(side, { collapse: 1 });
    // 骨のいちばん低い点 (足の裏の側)
    const lowest = (bone: string, move: boolean) => {
      const P = geometry(`${bone}_${side}`).positions;
      let low = [0, Infinity, 0];
      for (let i = 0; i < P.length; i += 3) {
        const p = [P[i], P[i + 1], P[i + 2]] as [number, number, number];
        const q = move ? fracturedPoint(broken, atlas, `${bone}_${side}`, p) : p;
        if (q[1] < low[1]) low = q;
      }
      return low;
    };
    // かかとと第1中足骨頭の下を結ぶ線から、立方骨の下がどれだけ高いか
    const arch = (move: boolean) => {
      const [heel, mid, head] = ["calcaneus", "cuboid", "metatarsal1"].map((b) => lowest(b, move));
      const t = (mid[2] - heel[2]) / (head[2] - heel[2]);
      return mid[1] - (heel[1] + (head[1] - heel[1]) * t);
    };
    expect(arch(false)).toBeGreaterThan(5);
    expect(arch(true)).toBeLessThan(-5);
  });

  it("collapse 0 では動かない", () => {
    for (const id of ["metatarsal1_head_R", "tibialis_posterior7_R", "calcaneal_tuberosity_R"]) expect(distance(at(charcotFoot("R"), id), atlas.landmark(id).position)).toBeCloseTo(0, 6);
  });
});

describe("髄内ボルト", () => {
  const bones = {
    medial: ["talus", "navicular", "cuneiform1", "metatarsal1"],
    lateral: ["calcaneus", "cuboid", "metatarsal4"],
  } as const;
  it.each((["R", "L"] as const).flatMap((side) => (["medial", "lateral"] as const).map((column) => [side, column] as const)))("柱の骨をすべて貫く (%s %s)", (side, column) => {
    const aligned = charcotFoot(side, { aligned: true });
    const [head, tip] = ["", "_tip"].map((x) => atlas.landmark(`charcot_${column}${x}_${side}`));
    expect(head.meta?.clearance).toBeGreaterThan(3.25); // 太いほうの半径
    const dir = normalize(sub(head.position, tip.position));
    const len = distance(head.position, tip.position);
    for (const b of bones[column]) {
      const bone = `${b}_${side}`;
      // 骨を動かす前の形で中に入っているかを見るために、点のほうを逆に動かす (整復では、動くのは中足骨だけ)
      const g = geometry(bone);
      let inside = 0;
      for (let x = 0; x <= len; x += 1) {
        const p = tip.position.map((v, i) => v + dir[i] * x) as [number, number, number];
        // 逆変換: 不動点の反復 (小さい回転なので収束する)
        let q = p;
        for (let i = 0; i < 30; i++) {
          const r = fracturedPoint(aligned, atlas, bone, q);
          q = [q[0] + p[0] - r[0], q[1] + p[1] - r[1], q[2] + p[2] - r[2]];
        }
        if (insideMesh(g, q)) inside++;
      }
      expect(inside, bone).toBeGreaterThan(8);
    }
  });
});
