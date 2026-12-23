import { describe, expect, it } from "vitest";
import { SCENARIOS } from "../src/scenarios";
import { distance, dot, normalize, sub } from "../src/vec";
import { atlas } from "./helpers";

describe("medial meniscus root", () => {
  const find = (id: string) => SCENARIOS.find((s) => s.id === id)!;

  it.each(["L", "R"])("骨孔は後角の端に開き、前内側から約 50° で上がり、骨の中を通る (%s)", (s) => {
    const p = (id: string) => atlas.landmark(`${id}_${s}`).position;
    const [root, entry] = [p("meniscus_root"), p("meniscus_root_entry")];
    expect(distance(root, p("meniscus_medial11"))).toBeLessThan(6);
    const d = normalize(sub(root, entry));
    const angle = (Math.asin(dot(d, [0, 1, 0])) * 180) / Math.PI;
    expect(angle).toBeGreaterThan(48);
    expect(angle).toBeLessThan(56);
    expect(entry[2]).toBeGreaterThan(root[2] + 20);
    // 脛骨粗面より内側に開く
    expect(Math.abs(entry[0])).toBeLessThan(Math.abs(p("tibial_tuberosity")[0]) - 10);
    expect(atlas.landmark(`meniscus_root_entry_${s}`).meta!.clearance).toBeGreaterThan(4);
  });

  it("縫合は断裂した状態から始まり、骨孔のあとに糸を通す", () => {
    const repair = find("meniscus-root-repair");
    expect(repair.before.jointLigaments).toEqual(find("meniscus-root-tear").after.jointLigaments);
    expect(repair.steps![0].implants!.map((i) => i.kind)).toEqual(["rootTunnel"]);
    expect(repair.after.implants!.map((i) => i.kind)).toEqual(["rootTunnel", "rootSuture"]);
    expect(repair.after.jointLigaments![0]).toMatchObject({ kind: "menisci", moved: true });
  });
});
