import { describe, expect, it } from "vitest";
import { vertebraFrame } from "../src/anatomy";
import { classifyPointAll, morphPoint } from "../src/deform";
import { CATEGORY_NAME, displayScenario, groupScenarios, measureById, scenarioFromJSON, scenarioStages, scenarioToJSON, SCENARIO_BY_ID, SCENARIOS, stageAt, TOPIC_NAME, TOPICS } from "../src/scenarios";
import { posedLookup } from "../src/three/rig";
// アプリと同じく landmarks.manual.json の手動修正を重ねた atlas
import { atlas } from "./helpers";

describe("scenarios", () => {
  it("every scenario has a topic of its category and appears once in the groups, from the neck down", () => {
    for (const s of SCENARIOS) expect(TOPICS[s.category], s.id).toContain(s.topic);
    const groups = groupScenarios();
    expect(groups.flatMap((g) => g.scenarios.map((s) => s.id)).sort()).toEqual(SCENARIOS.map((s) => s.id).sort());
    expect(groups.map((g) => g.topic)).toEqual(Object.values(TOPICS).flat());
    const fusion = groups.find((g) => g.topic === "fusion")!.scenarios.map((s) => s.region);
    expect([fusion[0], fusion.at(-1)]).toEqual(["cervical", "wrist"]);
    for (const names of [CATEGORY_NAME, TOPIC_NAME]) expect(Object.keys(names.ja)).toEqual(Object.keys(names.en));
    // 自作の (小分類のない) シナリオも落とさない
    expect(groupScenarios([{ ...SCENARIOS[0], topic: undefined }])).toHaveLength(1);
  });

  it("osteotomies: the screws come first, the shape changes only after the resection, and the rods hold it last", () => {
    for (const id of ["pso", "vcr", "ponte-scheuermann"]) {
      const s = SCENARIO_BY_ID[id];
      const [screwed, resected, corrected] = s.steps!;
      expect(screwed.cuts, id).toBeUndefined();
      expect(screwed.implants!.some((i) => i.kind === "screw"), id).toBe(true);
      expect(resected.pose, id).toEqual(s.before.pose);
      expect(resected.cuts!.map((c) => c.bone), id).toEqual(s.after.cuts!.map((c) => c.bone));
      expect(corrected.pose, id).toEqual(s.after.pose);
      expect(s.steps!.at(-1)!.implants!.length, id).toBeLessThan(s.after.implants!.length);
    }
  });

  it("indirect decompression: the root is freed by opening the disc space, not by removing the disc", () => {
    const pressed = (spec: { soft?: { roots?: { compressed?: string }[] } }) => !!spec.soft?.roots?.some((r) => r.compressed);
    for (const id of ["llif", "olif"]) {
      const [excised, opened] = SCENARIO_BY_ID[id].steps!;
      expect([pressed(excised), pressed(opened)], id).toEqual([true, false]);
    }
  });

  it("steps: the shape never changes while implants go in", () => {
    const shape = (s: { pose?: unknown; morphs?: unknown; cuts?: unknown }) => JSON.stringify([s.pose ?? {}, s.morphs ?? [], s.cuts ?? []]);
    for (const id of ["ais-psf", "burst-fixation", "percutaneous-fixation", "c1-c2-fusion", "corpectomy-expandable-cage", "asd-long-fusion", "high-grade-reduction-fusion", "separation-surgery", "cervical-posterior-fusion"]) {
      const st = scenarioStages(SCENARIO_BY_ID[id]);
      for (let i = 1; i < st.length; i++) {
        const added = (st[i].implants?.length ?? 0) > (st[i - 1].implants?.length ?? 0);
        // 形が変わる動きと一緒だと、部品は外から入ってこずに急に現れる
        if (added) expect(shape(st[i]), `${id} ${i}`).toBe(shape(st[i - 1]));
      }
    }
    const [cut, opened] = SCENARIO_BY_ID["corpectomy-expandable-cage"].steps!;
    expect(cut.morphs).toEqual(SCENARIO_BY_ID["corpectomy-expandable-cage"].before.morphs);
    expect(opened.morphs).toBeUndefined();
  });

  const EXCHANGED: Record<string, string[]> = { "dual-mobility-revision": ["acetabularCup", "hipHead"], "pjk-extension-fusion": ["rod", "rod"] };
  it("steps: every move has a label in both languages, and an implant never leaves again", () => {
    const stepped = SCENARIOS.filter((s) => s.steps);
    expect(stepped.map((s) => s.id)).toContain("acdf");
    for (const s of SCENARIOS) {
      for (const text of [s.text.en, s.text.ja]) expect(text.steps?.length ?? 0, s.id).toBe(s.steps ? s.steps.length + 1 : 0);
      // wornJoint (傷んだ関節面の目印) と elbowSpur・acSpur・ankleSpur・sttSpurs・cmcSpurs・kneeSpurs (骨棘と遊離体)・femoralTumor・boneLesion (骨腫瘍と、掻き出したあとの空洞)・accessoryNavicular (外脛骨) は、入れる物ではなく病変
      // canalSection・forearmSection・cuffSection・foramenSection・tendonSection・grafSection・bilskySection・discSection・campanacciSection・lodwickSection・healingSection・morelSection・calfSection・ennekingSection・ennekingStageSection (断面に描く硬膜管・筋・根・腱・乳児の股関節・腫瘍と脊髄・椎間板・骨の腫瘍) も体の一部
      // 分類の図の成長軟骨 (growthPlate) は体の一部で、型ごとに割れ方が変わる
      // 分類の図では、同じステムの固定のされ方 (loose・proximal) や、スクリューの逸脱の量 (medialShift)、カップのずれ (shift) だけが型ごとに変わる
      const placed = (s.steps ? scenarioStages(s) : []).map((x) => (x.implants ?? []).filter((i) => !["wornJoint", "elbowSpur", "acSpur", "ankleSpur", "sttSpurs", "cmcSpurs", "kneeSpurs", "femoralTumor", "boneLesion", "accessoryNavicular", "physealBar", "canalSection", "forearmSection", "cuffSection", "foramenSection", "tendonSection", "grafSection", "bilskySection", "discSection", "campanacciSection", "lodwickSection", "healingSection", "morelSection", "calfSection", "ennekingSection", "ennekingStageSection"].includes(i.kind) && !(s.classification && i.kind === "growthPlate")).map((i) => JSON.stringify({ ...i, short: undefined, ...(s.classification && { loose: undefined, proximal: undefined, medialShift: undefined, shift: undefined }) })));
      // 途中まで入れた釘 (short) は、奥まで進めたものと同じ釘とみなす
      // 再置換で抜く、ゆるんだ部品 (loose) だけは途中で消える。手術のあとには残らない
      const loose = (k: string) => k.includes('"loose":true');
      // ゆるんでいない部品を入れ替える再置換では、最初の段階で決まった部品だけが抜ける
      const swapped = (i: number, k: string) => i === 1 && (EXCHANGED[s.id] ?? []).includes(JSON.parse(k).kind);
      // 人工関節を抜いて終える手術 (ガードルストーン法) では、部品を 1 つずつ抜き、最後に何も残らない
      if (s.id === "girdlestone-resection") {
        expect(placed.map((x) => x.length)).toEqual([3, 2, 1, 0, 0]);
        for (let i = 1; i < placed.length; i++) expect(placed[i - 1]).toEqual(expect.arrayContaining(placed[i]));
        continue;
      }
      for (let i = 1; i < placed.length; i++) for (const k of placed[i - 1].filter((k) => !loose(k) && !swapped(i, k))) expect(placed[i], s.id).toContain(k);
      if (EXCHANGED[s.id]) expect(placed[0].filter((k) => !placed[1].includes(k)).map((k) => JSON.parse(k).kind), s.id).toEqual(EXCHANGED[s.id]);
      if (s.category === "surgery") expect((placed.at(-1) ?? []).filter(loose), s.id).toEqual([]);
    }
  });

  it("ACDF: disc out, distraction, cage, then plate", () => {
    const [before, excised, opened, cage, after] = scenarioStages(SCENARIOS.find((s) => s.id === "acdf")!);
    expect(excised.pose).toEqual(before.pose);
    expect(excised.soft?.removed).toEqual(["C5"]);
    expect(excised.soft?.hernias).toBeUndefined();
    expect(opened.pose).toEqual(after.pose);
    expect(opened.implants).toEqual([]);
    expect(cage.implants?.map((i) => i.kind)).toEqual(["cage"]);
    expect(after.implants?.map((i) => i.kind)).toEqual(["cage", "plate"]);
  });

  it("stageAt maps a position to a move, and rounded percentages to the stage itself", () => {
    expect(stageAt(2, 0.4)).toEqual({ index: 0, t: 0.4 });
    expect(stageAt(2, 1)).toEqual({ index: 0, t: 1 });
    expect(stageAt(5, 0)).toEqual({ index: 0, t: 0 });
    expect(stageAt(5, 0.5)).toEqual({ index: 1, t: 1 });
    expect(stageAt(4, 0.333)).toEqual({ index: 0, t: 1 });
    expect(stageAt(5, 0.625)).toEqual({ index: 2, t: 0.5 });
  });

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
      for (const spec of scenarioStages(s)) {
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
        const worst = Math.max(...[s.before, s.after].map((spec) => Math.abs(m.compute(posedLookup(atlas, spec.pose ?? {}, [], [], spec.morphs)))));
        expect(worst, `${s.id} ${m.id}`).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("scoliosis scenarios keep C7 within 30 mm of the CSVL", () => {
    // 腰椎カーブの代償を胸椎・頸椎全体に広げていたときは、Lenke 5 で 70 mm、変性側弯で 60 mm 横へずれていた
    for (const s of SCENARIOS) {
      const m = s.measures.find((x) => x.id === "C7-CSVL");
      if (!m) continue;
      for (const spec of [s.before, s.after]) expect(Math.abs(m.compute(posedLookup(atlas, spec.pose ?? {}, [], [], spec.morphs))), s.id).toBeLessThan(30);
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

  it("Lenke 1: thoracic kyphosis decreases, and surgery restores it", () => {
    // 修正前は TK 30.2° → 29.2° で、「胸椎は後弯が減る」という説明が計測値に出ていなかった
    const by = (id: string) => SCENARIOS.find((x) => x.id === id)!;
    const value = (id: string, spec: { pose?: Parameters<typeof posedLookup>[1] }) => measureById(id).compute(posedLookup(atlas, spec.pose ?? {}));
    const [s, op] = [by("ais-lenke1"), by("ais-psf")];
    expect(value("TK", s.after)).toBeLessThan(value("TK", s.before) - 10);
    // Lenke 分類の矢状面 modifier N (10–40°) に収まる
    expect(value("TK", s.after)).toBeGreaterThan(10);
    expect(Math.abs(value("Cobb", s.after) - 50)).toBeLessThan(2);
    expect(value("TK", op.after)).toBeGreaterThan(value("TK", op.before) + 10);
  });

  it("burst fracture: the body height shows the collapse that the ant/post ratio misses", () => {
    const s = SCENARIOS.find((x) => x.id === "burst-fracture")!;
    // 椎骨内の距離なので、変形 (morph) をランドマークに当てるだけで画面と同じ値になる
    const morphed = (spec: typeof s.after) => (id: string) => {
      const l = atlas.landmark(id);
      const m = spec.morphs?.find((x) => x.bone === l.bone);
      return m ? morphPoint(m, vertebraFrame(atlas, l.bone)!, l.position) : l.position;
    };
    const bh = measureById("BH-L1");
    const ah = measureById("AH-L1");
    expect(s.measures.map((m) => m.id)).toContain("BH-L1");
    const [b, a] = [s.before, s.after].map(morphed);
    expect(bh.compute(a)).toBeLessThan(bh.compute(b) * 0.7);
    expect(Math.abs(ah.compute(a) - ah.compute(b))).toBeLessThan(3);
  });

  it("posterior cervical surgery leaves the anterior disc bulges", () => {
    for (const id of ["laminoplasty-open-door", "laminoplasty-french-door", "cervical-posterior-fusion"]) {
      const s = SCENARIOS.find((x) => x.id === id)!;
      expect(s.before.soft?.hernias?.length, id).toBeGreaterThan(0);
      expect(s.after.soft?.hernias, id).toEqual(s.before.soft?.hernias);
      // 椎弓を開く・切除するので黄色靱帯のたわみと脊髄の圧迫はなくなる
      expect(s.after.soft?.flavum, id).toBeUndefined();
      expect(s.after.soft?.cordCompression, id).toBeUndefined();
      expect(s.text.ja.points.length, id).toBe(s.text.en.points.length);
    }
  });

  it("LLIF / OLIF keep the ligamentum flavum and stretch it (indirect decompression)", () => {
    const lamina = (pose: Parameters<typeof posedLookup>[1]) => {
      const g = posedLookup(atlas, pose);
      const [a, b] = [g("L4_canal_post"), g("L5_canal_post")];
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    };
    for (const id of ["llif", "olif"]) {
      const s = SCENARIOS.find((x) => x.id === id)!;
      expect(s.before.soft?.flavum?.length, id).toBeGreaterThan(0);
      expect(s.after.soft?.flavum, id).toEqual(s.before.soft?.flavum);
      // 椎弓間の距離が戻る = 黄色靱帯が張られる (描画ではたわみが減る)
      expect(lamina(s.after.pose ?? {}), id).toBeGreaterThan(lamina(s.before.pose ?? {}));
    }
  });

  it("fracture types: every listed measure shows its fracture", () => {
    const s = SCENARIOS.find((x) => x.id === "ovf-types")!;
    const morphed = (spec: typeof s.after) => (id: string) => {
      const l = atlas.landmark(id);
      const m = spec.morphs?.find((x) => x.bone === l.bone);
      return m ? morphPoint(m, vertebraFrame(atlas, l.bone)!, l.position) : l.position;
    };
    const [b, a] = [s.before, s.after].map(morphed);
    const change = (id: string) => 1 - measureById(id).compute(a) / measureById(id).compute(b);
    // 楔状椎 T12 は前壁高比、扁平椎 L2 は椎体高が 20% 以上下がる (Genant の軽度以上)
    expect(change("AH-T12")).toBeGreaterThan(0.2);
    expect(change("BH-L2")).toBeGreaterThan(0.2);
    // 扁平椎は前壁高比では変わらない (以前はこれを表示していた)
    expect(Math.abs(change("AH-L2"))).toBeLessThan(0.02);
    expect(s.measures.map((m) => m.id)).toContain("BH-L2");
  });

  it("TLIF keeps the ligamentum flavum on the side opposite the approach", () => {
    const s = SCENARIOS.find((x) => x.id === "tlif")!;
    const cage = s.after.implants?.find((i) => i.kind === "cage");
    const approach = cage?.kind === "cage" ? cage.side : undefined;
    expect(approach).toBe("L");
    expect(s.after.soft?.flavum?.map((f) => f.side)).toEqual(["R"]);
    expect(s.after.soft?.flavum?.[0].thickness).toBe(s.before.soft?.flavum?.[0].thickness);
    expect(s.text.ja.points.length).toBe(s.text.en.points.length);
  });

  it("lateral views start from the patient's left", () => {
    expect(SCENARIOS.filter((s) => s.view === "right").map((s) => s.id)).toEqual([]);
    expect(SCENARIOS.find((s) => s.id === "degenerative-spondylolisthesis")!.view).toBe("left");
  });

  it("French-door laminoplasty hides the discs, which only peek out around the section", () => {
    const s = SCENARIOS.find((x) => x.id === "laminoplasty-french-door")!;
    for (const spec of [s.before, s.after]) expect(spec.soft?.discs).toBe(false);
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
      // どのシナリオも推定値の但し書きを持つ。片方の言語だけに書かない
      expect(s.text.ja.assumptions?.length ?? 0, `${s.id} assumptions`).toBeGreaterThan(0);
      for (const t of [s.text.ja, s.text.en]) expect(new Set(t.assumptions).size, `${s.id} の推定値に同じ文が 2 回ある`).toBe(t.assumptions?.length ?? 0);
      expect(s.text.en.assumptions?.length ?? 0, `${s.id} assumptions`).toBe(s.text.ja.assumptions?.length ?? 0);
      expect(/[ぁ-んァ-ン一-龥]/.test(s.text.en.name + s.text.en.summary), `${s.id} en has Japanese`).toBe(false);
    }
  });
});

describe("documents", () => {
  it("list every scenario ID", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync(new URL("../../../docs/scenarios.md", import.meta.url), "utf8");
    const listed = [...text.matchAll(/^\| `([\w-]+)` \|/gm)].map((m) => m[1]);
    expect(listed.sort(), "run `pnpm docs:scenarios`").toEqual(SCENARIOS.map((s) => s.id).sort());
  });

  it("state the real number of scenarios", async () => {
    const { readFileSync } = await import("node:fs");
    for (const f of ["README.md", "README.ja.md", "packages/core/README.md"]) {
      const text = readFileSync(new URL(`../../../${f}`, import.meta.url), "utf8");
      const counts = [...text.matchAll(/(\d+) (?:scenarios|シナリオ)|疾患・術式 (\d+) 件/g)].map((m) => Number(m[1] ?? m[2]));
      expect(counts.length, f).toBeGreaterThan(0);
      for (const n of counts) expect(n, f).toBe(SCENARIOS.length);
    }
  });
});

describe("displayScenario", () => {
  it("makes the iliac wings translucent only in side views that show the lumbar spine", () => {
    const ghost = (id: string) => scenarioStages(displayScenario(SCENARIO_BY_ID[id])).map((x) => ["hip_L", "hip_R"].every((b) => x.ghost?.includes(b)));
    expect(ghost("degenerative-spondylolisthesis")).toEqual([true, true]);
    expect(ghost("t-type-acetabular-fracture")).toEqual([false, false]);
    expect(ghost("sacral-fracture")).toEqual([false, false]);
  });
});
