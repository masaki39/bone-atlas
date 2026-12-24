import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { blendSoft } from "../src/softBlend";
import { SCENARIOS } from "../src/scenarios";
import { CRANIECTOMY, craniectomy } from "../src/three/structures";
import { atlas, geometry } from "./helpers";

/** 閉じた面の体積 (mm³) */
const volume = (g: THREE.BufferGeometry): number => {
  const p = g.getAttribute("position");
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const at = (i: number) => (g.index ? g.index.getX(i) : i);
  let v = 0;
  for (let i = 0; i < (g.index?.count ?? p.count); i += 3) v += a.fromBufferAttribute(p, at(i)).dot(b.fromBufferAttribute(p, at(i + 1)).cross(c.fromBufferAttribute(p, at(i + 2)))) / 6;
  return v;
};

describe("キアリ奇形と大後頭孔の減圧", () => {
  const raw = geometry("occiput");
  const whole = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Float32Array.from(raw.positions), 3)).setIndex([...Array.from(raw.index)]);
  whole.computeVertexNormals();
  const parts = craniectomy(atlas, whole);

  it("後頭骨を、後縁から 3 cm × 3 cm だけ、隙間なく切り分ける", () => {
    const [keep, gone] = [parts.get("keep")!, parts.get("removed")!];
    expect(volume(keep) + volume(gone)).toBeCloseTo(volume(whole), -1);
    expect(volume(gone)).toBeGreaterThan(1000);
    gone.computeBoundingBox();
    const { min, max } = gone.boundingBox!;
    const o = atlas.landmark("opisthion").position;
    expect(max.x - min.x).toBeLessThanOrEqual(2 * CRANIECTOMY.half + 0.01);
    // 大後頭孔の前半分 (後頭顆) には届かない
    expect(max.z).toBeLessThan(o[2] + 16);
  });

  it("前後の状態の間で、扁桃は位置を、空洞は太さを補間する", () => {
    const s = SCENARIOS.find((x) => x.id === "chiari-syringomyelia")!;
    const b = blendSoft(s.before.soft!, s.after.soft!);
    expect(b.descent).toEqual([-3, 13]);
    expect(b.grow.get("syrinx")).toEqual([0, 1]);
    expect(b.grow.has("tonsils")).toBe(false);
    const op = SCENARIOS.find((x) => x.id === "foramen-magnum-decompression")!;
    const shrink = blendSoft(op.before.soft!, op.after.soft!);
    expect(shrink.grow.get("syrinx")![1]).toBeCloseTo(0.35 / 0.85, 5);
    expect(shrink.grow.get("duraplasty")).toEqual([0, 1]);
  });
});
