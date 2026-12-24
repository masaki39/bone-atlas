import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { condyleAvulsion } from "../src/three/structures";
import { ALAR, mirrorAtDens } from "../src/upperCervical";
import type { Side, Vec3 } from "../src/types";
import { geometry, insideMesh } from "./helpers";

const volume = (g: THREE.BufferGeometry): number => {
  const p = g.getAttribute("position");
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const at = (i: number) => (g.index ? g.index.getX(i) : i);
  let v = 0;
  for (let i = 0; i < (g.index?.count ?? p.count); i += 3) v += a.fromBufferAttribute(p, at(i)).dot(b.fromBufferAttribute(p, at(i + 1)).cross(c.fromBufferAttribute(p, at(i + 2)))) / 6;
  return v;
};

describe("後頭顆の裂離骨折", () => {
  const raw = geometry("occiput");
  const whole = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Float32Array.from(raw.positions), 3)).setIndex([...Array.from(raw.index)]);
  whole.computeVertexNormals();

  it.each(["L", "R"] as Side[])("内側の小さな骨片だけが分かれ、歯突起の側へずれる (%s)", (side) => {
    const parts = condyleAvulsion(whole, side);
    const [keep, chip] = [parts.get("keep")!, parts.get("removed")!];
    expect(volume(keep) + volume(chip)).toBeCloseTo(volume(whole), -1);
    expect(volume(chip)).toBeGreaterThan(80);
    expect(volume(chip)).toBeLessThan(900);
    chip.computeBoundingBox();
    const { min, max } = chip.boundingBox!;
    // 正中を越えず、骨折した側にある
    if (side === "L") expect(min.x).toBeGreaterThan(2);
    else expect(max.x).toBeLessThan(-3.5);
  });

  it("翼状靱帯は、歯突起の中から後頭顆の内側まで届く", () => {
    const c2 = geometry("C2");
    for (const f of [(p: Vec3) => p, mirrorAtDens]) {
      expect(insideMesh(c2, f(ALAR.from))).toBe(true);
      expect(insideMesh(raw, f(ALAR.to))).toBe(true);
    }
  });
});
