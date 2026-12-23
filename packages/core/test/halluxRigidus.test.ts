import { describe, expect, it } from "vitest";
import { bendPoint, fractureAxes, fracturedPoint, fragmentAt, halluxRigidus, MTP1_FUSED } from "../src/fracture";
import { fromLocal, toLocal } from "../src/anatomy";
import { distance, dot, normalize, sub } from "../src/vec";
import type { Vec3 } from "../src/types";
import { atlas } from "./helpers";

const at = (id: string) => atlas.landmark(id).position;
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.min(1, dot(normalize(a), normalize(b)))) * 180) / Math.PI;

describe("hallux rigidus", () => {
  for (const s of ["L", "R"] as const) {
    const toe = `toe1_${s}`;
    const f = fractureAxes(atlas, halluxRigidus(s)[0])!;
    const move = (m: Parameters<typeof halluxRigidus>[1], p: Vec3) => fracturedPoint(halluxRigidus(s, m), atlas, toe, p);
    const phalanx = (m: Parameters<typeof halluxRigidus>[1]) => sub(move(m, at(`hallux_neck_${s}`)), move(m, at(`hallux_base_${s}`)));

    it(`${s}: 正常では母趾が背側へよく反り、強剛母趾ではほとんど反らない`, () => {
      const up = (d: number) => dot(sub(move({ dorsiflexion: d }, at(`hallux_neck_${s}`)), at(`hallux_neck_${s}`)), f.up);
      expect(up(50)).toBeGreaterThan(15);
      expect(up(8)).toBeGreaterThan(1);
      expect(up(8)).toBeLessThan(6);
    });

    it(`${s}: 骨棘は骨頭の背側だけに出て、切除で骨頭の背側の約 1/4 が無くなる`, () => {
      const [mt] = halluxRigidus(s, { spur: 1, trimmed: true });
      const [dorsal, plantar] = [fromLocal(f, [0.5, 9, 0]), fromLocal(f, [0.5, -9, 0])];
      expect(toLocal(f, bendPoint(mt, f, dorsal))[1]).toBeGreaterThan(12);
      expect(distance(bendPoint(mt, f, plantar), plantar)).toBeLessThan(0.01);
      const removed = (u: number) => !!mt.fragments[fragmentAt(mt, f, fromLocal(f, [0.5, u, 0]))].removed;
      expect(removed(7)).toBe(true);
      expect(removed(4)).toBe(false); // 骨頭の高さは −9〜9 mm。30% を超えて切らない
    });

    it(`${s}: 固定する位置は、第 1 中足骨に対して 20〜25° 反る`, () => {
      const p = phalanx(MTP1_FUSED);
      const sagittal: Vec3 = [0, dot(p, f.up), dot(p, f.ant)];
      expect(deg(sagittal, [0, 0, 1])).toBeGreaterThan(20);
      expect(deg(sagittal, [0, 0, 1])).toBeLessThan(26);
      expect(sagittal[1]).toBeGreaterThan(0);
    });

    it(`${s}: プレートの遠位の穴は、固定した位置の基節骨に乗る`, () => {
      const [base, neck] = ["hallux_base", "hallux_neck"].map((x) => move(MTP1_FUSED, at(`${x}_${s}`)));
      const d = normalize(sub(neck, base));
      // 骨棘の膨らみで、プレートの点が動かない
      const [mt] = halluxRigidus(s, MTP1_FUSED);
      for (const i of [3, 4, 5]) expect(distance(bendPoint(mt, f, at(`mtp1_plate${i}_${s}`)), at(`mtp1_plate${i}_${s}`))).toBeLessThan(0.01);
      for (const i of [5, 6, 7]) {
        const w = sub(at(`mtp1_plate${i}_${s}`), base);
        const off = Math.sqrt(Math.max(0, dot(w, w) - dot(w, d) ** 2));
        expect(off, `${i}`).toBeGreaterThan(3);
        expect(off, `${i}`).toBeLessThan(12);
      }
      expect(atlas.landmark(`mtp1_lag_tip_${s}`).meta!.clearance).toBeGreaterThan(1.35);
    });
  }
});
