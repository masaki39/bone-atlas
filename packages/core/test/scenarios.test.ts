import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { Atlas } from "../src/atlas";
import { classifyPointAll } from "../src/deform";
import { measureById, scenarioFromJSON, scenarioToJSON, SCENARIOS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
import type { Manifest } from "../src/types";

const manifest = JSON.parse(readFileSync(fileURLToPath(new URL("../../../assets/manifest.json", import.meta.url)), "utf8")) as Manifest;
const atlas = new Atlas(manifest, "/atlas");

describe("scenarios", () => {
  it("isthmic spondylolisthesis does not narrow the dural sac (the canal widens)", () => {
    const s = SCENARIOS.find((x) => x.id === "isthmic-spondylolisthesis")!;
    expect(s.after.soft?.cordCompression ?? {}).toEqual({});
  });

  it("L4/5 laminotomy leaves the untreated L3/4 stenosis in place", () => {
    const s = SCENARIOS.find((x) => x.id === "laminotomy")!;
    expect(s.after.soft?.flavum?.map((f) => f.joint)).toEqual(["L3"]);
    expect(s.after.soft?.cordCompression?.L3).toBe(s.before.soft?.cordCompression?.L3);
    expect(s.after.soft?.cordCompression?.L4).toBeUndefined();
  });

  it("measures do not use landmarks on resected bone", () => {
    const frame = (b: string) => vertebraFrame(atlas, b);
    for (const s of SCENARIOS) {
      for (const spec of [s.before, s.after]) {
        for (const m of s.measures) {
          for (const id of m.requires) {
            const l = atlas.landmark(id);
            expect(classifyPointAll(spec.cuts ?? [], frame, l.bone, l.position), `${s.id} ${m.id} ${id}`).not.toBe("removed");
          }
        }
      }
    }
  });

  it("thoracic OYL narrows the cord, not the bony canal", () => {
    const s = SCENARIOS.find((x) => x.id === "thoracic-oyl")!;
    // 骨は動かさない (骨性の管径は術前後で同じ) で、軟部組織側で圧迫を示す
    expect(s.after.pose ?? {}).toEqual({});
    expect(s.after.morphs ?? []).toEqual([]);
    expect(s.after.cuts ?? []).toEqual([]);
    expect(s.after.soft?.cordCompression?.T10).toBeLessThan(1);
    for (const m of s.measures.filter((x) => x.id.startsWith("canal-"))) {
      expect(m.compute(posedLookup(atlas, s.after.pose ?? {}))).toBeCloseTo(m.compute(posedLookup(atlas, s.before.pose ?? {})), 6);
    }
    // 管径が変わらない理由を英日とも説明している
    expect(s.text.ja.points).toHaveLength(4);
    expect(s.text.en.points).toHaveLength(4);
  });

  it("ALIF: the L5/S1 angle matches the lordosis of the cage", () => {
    const s = SCENARIOS.find((x) => x.id === "alif")!;
    const cage = s.after.implants?.find((i) => i.kind === "cage" && i.type === "ALIF");
    expect(cage?.kind === "cage" ? cage.lordosis : undefined).toBe(15);
    const sl = measureById("SL-L5").compute(posedLookup(atlas, s.after.pose ?? {}));
    expect(Math.abs(sl - 15)).toBeLessThan(1);
  });

  it("a coronal Cobb angle is shown only where there is scoliosis (>= 10 deg)", () => {
    for (const s of SCENARIOS) {
      for (const m of s.measures.filter((x) => x.id === "Cobb" || x.id.startsWith("cobb-"))) {
        const worst = Math.max(...[s.before, s.after].map((spec) => Math.abs(m.compute(posedLookup(atlas, spec.pose ?? {})))));
        expect(worst, `${s.id} ${m.id}`).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("scoliosis scenarios keep C7 within 30 mm of the CSVL", () => {
    // 腰椎カーブの代償を胸椎・頸椎全体に広げていたときは、Lenke 5 で 70 mm、変性側弯で 60 mm 横へずれていた
    for (const s of SCENARIOS) {
      const m = s.measures.find((x) => x.id === "C7-CSVL");
      if (!m) continue;
      for (const spec of [s.before, s.after]) expect(Math.abs(m.compute(posedLookup(atlas, spec.pose ?? {}))), s.id).toBeLessThan(30);
    }
  });

  it("Lenke 5: the trunk shifts toward the convex (left) side", () => {
    const s = SCENARIOS.find((x) => x.id === "ais-lenke5")!;
    const get = posedLookup(atlas, s.after.pose ?? {});
    // 修正前は −20.8 mm (凹側の右)
    expect(measureById("C7-CSVL").compute(get)).toBeGreaterThan(5);
    // 主カーブ (T11–L3) が最大のまま、Cobb 角はほぼ 50° (修正前 49.8°)
    const cobb = measureById("Cobb").compute(get);
    expect(cobb).toBeGreaterThan(45);
    expect(cobb).toBeLessThan(55);
    expect(s.text.ja.points).toHaveLength(s.text.en.points.length);
  });

  it("ids are unique", () => {
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
  });

  for (const s of SCENARIOS) {
    it(`${s.id}: measures are computable before and after`, () => {
      for (const m of s.measures) {
        expect(m, s.id).toBeDefined();
        for (const id of m.requires) expect(atlas.landmarks.has(id), `${s.id} ${m.id} needs ${id}`).toBe(true);
        for (const spec of [s.before, s.after]) {
          const v = m.compute(posedLookup(atlas, spec.pose ?? {}));
          expect(Number.isFinite(v), `${s.id} ${m.id}`).toBe(true);
        }
      }
    });
  }
});

describe("scenario JSON", () => {
  it("round-trips every scenario", () => {
    for (const s of SCENARIOS) {
      const json = JSON.parse(JSON.stringify(scenarioToJSON(s)));
      const back = scenarioFromJSON(json);
      expect(back.measures.map((m) => m.id)).toEqual(s.measures.map((m) => m.id));
      expect(back.after).toEqual(JSON.parse(JSON.stringify(s.after)));
    }
  });

  it("rejects unknown measures", () => {
    expect(() => measureById("nope")).toThrow();
    expect(measureById("LK-T12-L2").id).toBe("LK-T12-L2");
  });
});

describe("scenario text", () => {
  it("has English and Japanese text for every scenario", () => {
    for (const s of SCENARIOS) {
      for (const loc of ["en", "ja"] as const) {
        const t = s.text[loc];
        expect(t.name, `${s.id} ${loc}`).toBeTruthy();
        expect(t.summary, `${s.id} ${loc}`).toBeTruthy();
        expect(t.points.length, `${s.id} ${loc}`).toBeGreaterThan(0);
      }
      expect(/[ぁ-んァ-ン一-龥]/.test(s.text.en.name + s.text.en.summary), `${s.id} en has Japanese`).toBe(false);
    }
  });
});
