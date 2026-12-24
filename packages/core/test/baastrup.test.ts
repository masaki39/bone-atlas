import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { fractureAxes, fragmentAt, spinousProcessTrim } from "../src/fracture";
import { SCENARIOS } from "../src/scenarios";
import { Rig } from "../src/three/rig";
import type { Vec3 } from "../src/types";
import { atlas, geometry } from "./helpers";

/** 棘突起の点 (正中・椎弓よりうしろ) を、姿勢後の位置で返す。trim で削る所は除く */
function spinous(rig: Rig, bone: string, trim?: "inf" | "sup") {
  const spec = spinousProcessTrim(bone, trim ?? "inf");
  const f = fractureAxes(atlas, spec)!;
  const tip = atlas.landmark(`${bone}_spinous`).position;
  const { positions: p } = geometry(bone);
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < p.length; i += 3) {
    const q: Vec3 = [p[i], p[i + 1], p[i + 2]];
    if (Math.abs(q[0] - tip[0]) > 8 || q[2] > tip[2] + 18) continue;
    if (trim && fragmentAt(spec, f, q) === 0) continue;
    out.push(new THREE.Vector3(...q).applyMatrix4(rig.frameOf(bone).matrixWorld));
  }
  return out;
}

describe("棘突起どうしの接触 (Baastrup 病)", () => {
  const s = SCENARIOS.find((x) => x.id === "baastrup-disease")!;
  const gap = (pose: object, trim = false) => {
    const root = new THREE.Group();
    const rig = new Rig(atlas, root);
    rig.applyPose(pose);
    root.updateMatrixWorld(true);
    const [a, b] = [spinous(rig, "L4", trim ? "inf" : undefined), spinous(rig, "L5", trim ? "sup" : undefined)];
    return Math.min(...a.map((p) => Math.min(...b.map((q) => p.distanceTo(q)))));
  };
  it("正常では離れ、病気では触れ、削ると離れる", () => {
    expect(gap({})).toBeGreaterThan(5);
    expect(gap(s.after.pose!)).toBeLessThan(3);
    expect(gap(s.after.pose!, true)).toBeGreaterThan(6);
  });
  it("削るのは棘突起の縁だけで、脊柱管と椎間関節には入らない", () => {
    for (const [bone, edge] of [["L4", "inf"], ["L5", "sup"]] as const) {
      const spec = spinousProcessTrim(bone, edge);
      const f = fractureAxes(atlas, spec)!;
      const { positions: p } = geometry(bone);
      const tip = atlas.landmark(`${bone}_spinous`).position;
      let cut = 0;
      for (let i = 0; i < p.length; i += 3) {
        if (fragmentAt(spec, f, [p[i], p[i + 1], p[i + 2]]) !== 0) continue;
        cut++;
        expect(Math.abs(p[i] - tip[0])).toBeLessThan(9);
      }
      expect(cut).toBeGreaterThan(3);
    }
  });
});
