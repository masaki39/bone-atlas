import { describe, expect, it } from "vitest";
import { fragmentAt, limbAxes, moveFragment, RSA, RSA_OPENING, shoulderArthropathy } from "../src/fracture";
import { fromLocal } from "../src/anatomy";
import { acromiohumeralDistance } from "../src/measures";
import { posedLookup } from "../src/three/rig";
import type { FractureSpec } from "../src/scene";
import { distance } from "../src/vec";
import { atlas } from "./helpers";

const SIDES = ["L", "R"] as const;
const look = (fractures: FractureSpec[] = []) => posedLookup(atlas, {}, [], fractures);
const at = (id: string) => atlas.landmark(id).position;

describe("cuff tear arthropathy and reverse shoulder arthroplasty", () => {
  it("the acromiohumeral distance is normal at rest and shrinks as the head rises", () => {
    for (const s of SIDES) {
      const rest = acromiohumeralDistance(look(), s);
      expect(rest).toBeGreaterThanOrEqual(6);
      expect(rest).toBeLessThan(12);
      const risen = acromiohumeralDistance(look([shoulderArthropathy(s, { rise: 4.5 })]), s);
      expect(risen).toBeGreaterThan(0);
      expect(risen).toBeLessThan(3);
    }
  });

  it("the socket is centered on the glenosphere after reduction, on both sides", () => {
    for (const s of SIDES) {
      const spec = shoulderArthropathy(s, { cut: true, reduced: true });
      const f = limbAxes(atlas, spec.bone)!;
      const reach = RSA.radius + RSA.thickness;
      const [l, u, a] = RSA.tray.map((v, i) => v + RSA_OPENING[i] * reach);
      const socket = moveFragment(spec.fragments[1], f, fromLocal(f, [l, u, a]));
      expect(distance(socket, at(`glenosphere_center_${s}`))).toBeLessThan(1);
    }
  });

  it("the center of rotation moves medially and the humerus is lowered", () => {
    for (const s of SIDES) {
      const k = s === "L" ? 1 : -1;
      const [from, to] = [at(`shoulder_center_${s}`), at(`glenosphere_center_${s}`)];
      expect((from[0] - to[0]) * k).toBeGreaterThan(15);
      const shaft = `humeral_shaft_dist_${s}`;
      expect(at(shaft)[1] - look([shoulderArthropathy(s, { cut: true, reduced: true })])(shaft)[1]).toBeGreaterThan(10);
    }
  });

  it("the head is resected while the greater tuberosity and the shaft stay", () => {
    for (const s of SIDES) {
      const spec = shoulderArthropathy(s, { cut: true });
      const f = limbAxes(atlas, spec.bone)!;
      expect(["humeral_head_apex", "greater_tuberosity", "humeral_shaft_dist"].map((id) => fragmentAt(spec, f, at(`${id}_${s}`)))).toEqual([0, 1, 1]);
    }
  });
});
