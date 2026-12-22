import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { Atlas } from "../src/atlas";
import { canalDiameter } from "../src/measures";
import { atlas, distanceToSurface, geometry, manifest } from "./helpers";

describe("landmark corrections", () => {
  it("C2 anterior canal wall lies on the posterior surface of the C2 body", () => {
    // 自動推定では C2 の椎体中心が下終板の中点になり、前壁が椎体の中 (中心より 1.6 mm 前) に置かれていた (前後径 26 mm)
    const auto = manifest.landmarks.find((l) => l.id === "C2_canal_ant")!.position;
    const ant = atlas.point("C2_canal_ant");
    const center = atlas.point("C2_body_center");
    expect(ant).not.toEqual(auto);
    // 椎体中心より後ろ (+Z = 前)
    expect(ant[2]).toBeLessThan(center[2] - 4);
    // 骨の表面上
    expect(distanceToSurface(geometry("C2"), ant)).toBeLessThan(1);
    // 前後径は C3・C4 (約 18.5 mm) と同程度で、頸椎でもっとも広い C2 として妥当な 16–22 mm
    const ap = canalDiameter(atlas.point, "C2");
    expect(ap).toBeGreaterThan(16);
    expect(ap).toBeLessThan(22);
    expect(ap).toBeGreaterThanOrEqual(canalDiameter(atlas.point, "C3"));
  });

  it("C2 has a real body centre, a valid frame and left/right on the correct sides", () => {
    // 自動推定では C2 の椎体中心が下終板の中点になり、局所座標系が壊れていた
    // (椎体高 0.01 mm、上方向が 45° 傾き、左が患者の右 −X)。左右を座標系で決める landmark も入れ替わっていた
    const raw = new Atlas(manifest, "/atlas");
    const broken = vertebraFrame(raw, "C2")!;
    expect(broken.left[0]).toBeLessThan(0);
    expect(broken.height).toBeLessThan(1);

    const f = vertebraFrame(atlas, "C2")!;
    expect(f.left[0]).toBeGreaterThan(0.9);
    expect(f.up[1]).toBeGreaterThan(0.9);
    expect(f.height).toBeGreaterThan(8);
    expect(f.height).toBeLessThan(20);
    // 椎体中心は骨の中
    const c = atlas.point("C2_body_center");
    expect(distanceToSurface(geometry("C2"), c)).toBeGreaterThan(2);
    // 患者の左 = +X
    for (const k of ["inf", "pedicle", "screw_entry"]) {
      expect(atlas.point(`C2_${k}_L`)[0], k).toBeGreaterThan(c[0]);
      expect(atlas.point(`C2_${k}_R`)[0], k).toBeLessThan(c[0]);
    }
    // スクリューは同じ側の椎弓根を通る
    for (const s of ["L", "R"]) {
      const [e, t, p] = ["screw_entry", "screw_tip", "pedicle"].map((k) => atlas.point(`C2_${k}_${s}`));
      const k = (p[2] - e[2]) / (t[2] - e[2]);
      expect(Math.abs(e[0] + (t[0] - e[0]) * k - p[0]), s).toBeLessThan(1);
    }
    // C2/3 椎間板の中心が正中に来る (以前は下終板の左右端の片方が正中付近にあり、7 mm 左へずれていた)
    expect(Math.abs((atlas.point("C2_inf_L")[0] + atlas.point("C2_inf_R")[0]) / 2 - c[0])).toBeLessThan(1.5);
    for (const s of ["L", "R"]) expect(distanceToSurface(geometry("C2"), atlas.point(`C2_inf_${s}`))).toBeLessThan(1);
  });

  it("C2 pedicle screws aim medially and cranially, without crossing the midline", () => {
    // 自動推定は壊れた C2 座標系で作られ、反対側へ 64° 内側に向いて正中を越えていた
    const f = vertebraFrame(atlas, "C2")!;
    const c = atlas.point("C2_body_center");
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    for (const [s, sgn] of [["L", 1], ["R", -1]] as const) {
      const e = atlas.point(`C2_screw_entry_${s}`);
      const t = atlas.point(`C2_screw_tip_${s}`);
      const d = [t[0] - e[0], t[1] - e[1], t[2] - e[2]];
      const len = Math.hypot(d[0], d[1], d[2]);
      const medial = (Math.atan2(-dot(d, f.left) * sgn, dot(d, f.ant)) * 180) / Math.PI;
      const cranial = (Math.asin(dot(d, f.up) / len) * 180) / Math.PI;
      // 一般的な C2 椎弓根スクリュー: 内側 15–30°、頭側 20–30°、長さ 22–28 mm
      expect(medial, s).toBeGreaterThan(15);
      expect(medial, s).toBeLessThan(35);
      expect(cranial, s).toBeGreaterThan(15);
      expect(cranial, s).toBeLessThan(35);
      expect(len, s).toBeGreaterThan(20);
      expect(len, s).toBeLessThan(30);
      // 先端は同じ側にとどまる
      expect((t[0] - c[0]) * sgn, s).toBeGreaterThan(3);
      // 先端は骨の中 (表面から 1 mm 以上)
      expect(distanceToSurface(geometry("C2"), t), s).toBeGreaterThan(1);
    }
  });

  it("C7 pedicle screws run through the pedicle into the body (not 4 mm stubs in the transverse process)", () => {
    // 自動推定の C7 椎弓根中心は横突孔の上 (正中から 20 mm) にあり、スクリューは横突孔に当たって長さ 4 mm で止まっていた。
    // 実メッシュの椎弓根 (脊柱管外側壁 x≈12 から横突孔 x≈18、z −12) の中心を通し、内側 30° で終板と平行に引き直した
    const f = vertebraFrame(atlas, "C7")!;
    const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const mid = atlas.point("C7_canal_ant")[0];
    const g = geometry("C7");
    for (const [s, sgn] of [["L", 1], ["R", -1]] as const) {
      const e = atlas.point(`C7_screw_entry_${s}`);
      const t = atlas.point(`C7_screw_tip_${s}`);
      const d = [t[0] - e[0], t[1] - e[1], t[2] - e[2]];
      const len = Math.hypot(d[0], d[1], d[2]);
      const medial = (Math.atan2(-dot(d, f.left) * sgn, dot(d, f.ant)) * 180) / Math.PI;
      // 一般的な C7 椎弓根スクリュー: 内側 25–45°、長さ 22–30 mm
      expect(len, s).toBeGreaterThan(22);
      expect(len, s).toBeLessThan(32);
      expect(medial, s).toBeGreaterThan(25);
      expect(medial, s).toBeLessThan(45);
      expect(Math.abs(dot(d, f.up) / len), s).toBeLessThan(0.15);
      // 刺入点は骨の表面、先端は骨の中で同じ側
      expect(distanceToSurface(g, e), s).toBeLessThan(1);
      expect(distanceToSurface(g, t), s).toBeGreaterThan(2);
      expect((t[0] - mid) * sgn, s).toBeGreaterThan(3);
    }
  });
});
