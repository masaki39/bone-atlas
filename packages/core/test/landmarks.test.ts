import { describe, expect, it } from "vitest";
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
});
