import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { atlas } from "./helpers";

const at = (id: string) => new THREE.Vector3(...atlas.landmark(id).position);

describe("腓骨筋腱と上腓骨筋支帯", () => {
  for (const s of ["L", "R"] as const) {
    const lat = s === "L" ? 1 : -1;
    it(`${s}: 正常では長腓骨筋腱が短腓骨筋腱のうしろを通り、脱臼すると外果の前寄りの外側へ出る`, () => {
      for (const i of [3, 4, 5]) {
        expect(at(`peroneal_longus${i}_${s}`).z).toBeLessThan(at(`peroneal_brevis${i}_${s}`).z - 3);
        const move = at(`peroneal_longus_out${i}_${s}`).sub(at(`peroneal_longus${i}_${s}`));
        expect(move.z).toBeGreaterThan(12);
        expect(move.x * lat).toBeGreaterThan(5);
      }
    });
    it(`${s}: 支帯は踵骨の側を動かさず、前の縁だけが前へはがれる`, () => {
      for (const r of [1, 2, 3]) {
        expect(at(`spr_out${r}_5_${s}`).distanceTo(at(`spr${r}_5_${s}`))).toBeLessThan(0.1);
        expect(at(`spr_open${r}_5_${s}`).distanceTo(at(`spr${r}_5_${s}`))).toBeLessThan(0.1);
        expect(at(`spr_out${r}_1_${s}`).z - at(`spr${r}_1_${s}`).z).toBeGreaterThan(10);
        // アンカーは支帯の付く縁から入る
        expect(at(`spr_anchor${r}_${s}`).distanceTo(at(`spr${r}_1_${s}`))).toBeLessThan(1);
      }
    });
  }
});
