import { describe, expect, it } from "vitest";
import { atlas } from "./helpers";
import { CLASSIFIES_BY_HAND, classificationLinks, groupByRegion, RELATED_BY_HAND, relatedScenarios, SEARCH_ALIASES, searchScenarios } from "../src/find";
import { REGION_NAME, SCENARIO_BY_ID, SCENARIOS } from "../src/scenarios";

const ids = (q: string) => searchScenarios(q).named.map((s) => s.id);

/** 手術の症例につながらない疾患・外傷。手術をしないのがふつうか、その手術の症例がまだないもの。症例を足したらここから消す */
const NO_OPERATION = "calcaneal-stress-fracture crowned-dens dorsal-triquetrum-fracture ewing-sarcoma inferior-shoulder-dislocation intersection-syndrome knee-pseudogout kohler-disease lateral-subtalar-dislocation lesser-trochanter-avulsion limbus-vertebra little-league-shoulder little-toe-fracture metatarsal-stress-fracture pes-anserine-bursitis sever-disease sinding-larsen-johansson tennis-leg toddler-fracture torus-fracture transient-hip-osteoporosis vertebra-plana";

describe("groupByRegion", () => {
  it("shows every scenario once, under its own region", () => {
    const groups = groupByRegion();
    expect(groups.map((g) => g.region)).toEqual(Object.keys(REGION_NAME.en));
    const all = groups.flatMap((g) => g.groups.flatMap((x) => x.scenarios.map((s) => ({ id: s.id, ok: s.region === g.region }))));
    expect(all.every((x) => x.ok)).toBe(true);
    expect(all.map((x) => x.id).sort()).toEqual(SCENARIOS.map((s) => s.id).sort());
    for (const g of groups) expect(g.groups.reduce((n, x) => n + x.scenarios.length, 0)).toBe(g.count);
  });
});

describe("searchScenarios", () => {
  it("returns everything for an empty query", () => {
    expect(searchScenarios("  ").named).toHaveLength(SCENARIOS.length);
  });

  it("understands abbreviations and lay terms, in either script", () => {
    expect(ids("TKA")).toContain("total-knee-arthroplasty");
    expect(ids("ＴＫＡ")).toEqual(ids("tka"));
    expect(ids("五十肩")).toContain("frozen-shoulder");
    expect(ids("野球肘")).toContain("capitellar-ocd");
    expect(ids("坐骨神経痛")).toContain("lumbar-disc-herniation");
    expect(ids("slipped disc")).toEqual(ids("sciatica"));
    expect(ids("ばね指")).toEqual(ids("バネ指"));
  });

  it("every alias finds a case by name", () => {
    for (const [names, means] of SEARCH_ALIASES) for (const n of [...names, ...means]) expect(ids(n).length, n).toBeGreaterThan(0);
  });

  it("finds the case behind everyday words", () => {
    for (const [q, id] of [
      ["ankle sprain", "lateral-ankle-ligament-injury"], ["捻挫", "lateral-ankle-ligament-injury"], ["herniated disc", "lumbar-disc-herniation"], ["foot drop", "common-peroneal-neuropathy"], ["LCPD", "perthes-disease"],
      ["shin splints", "anterior-tibial-stress-fracture"], ["若木骨折", "pediatric-forearm-fracture"], ["臼蓋形成不全", "acetabular-dysplasia"], ["前十字靭帯", "acl-tear"], ["頚椎症", "cervical-myelopathy"], ["足底筋膜炎", "plantar-fasciitis"],
      ["肩関節周囲炎", "frozen-shoulder"], ["Panner", "capitellar-ocd"], ["マレットフィンガー", "mallet-finger"], ["腰椎すべり症", "degenerative-spondylolisthesis"], ["脊椎圧迫骨折", "ovf-wedge"], ["足関節骨折", "ankle-fracture"], ["ankle fracture ORIF", "ankle-fixation"], ["bunion", "hallux-valgus"],
      ["人工膝関節置換術", "total-knee-arthroplasty"], ["calcaneus fracture", "calcaneal-fracture"], ["spinal metastasis", "vertebral-metastasis"],
    ])
      expect(ids(q), q).toContain(id);
    // 略語は名前でも語の全体で合わせる (FAI は failure に当たらない)
    expect(ids("FAI")).not.toContain("acl-graft-failure");
  });

  it("「病名 + 手術」で、その病気の手術が出る", () => {
    for (const [q, id] of [["側弯の手術", "ais-psf"], ["脊柱管狭窄 手術", "lumbar-laminectomy"], ["bunion surgery", "hallux-valgus-osteotomy"], ["ばね指 手術", "trigger-finger-release"]]) {
      const { named } = searchScenarios(q);
      expect(named.every((s) => s.category === "surgery"), q).toBe(true);
      expect(named.length, q).toBeGreaterThan(0);
      expect(named.map((s) => s.id), q).toContain(id);
    }
    // 部位だけのときは、その部位の手術を出す
    expect(searchScenarios("膝の手術").close.length).toBeGreaterThan(30);
    expect(ids("半月板切除")).toEqual(["partial-meniscectomy"]);
    expect(ids("頸部骨折 若年")).toContain("femoral-neck-reduction-fixation");
  });

  it("needs every word, and keeps name matches apart from mentions", () => {
    expect(ids("膝 脱臼")).toContain("knee-dislocation");
    expect(ids("膝 脱臼")).not.toContain("elbow-dislocation");
    const { named, mentioned } = searchScenarios("schatzker");
    expect([...named, ...mentioned].map((s) => s.id)).toContain("tibial-plateau-fracture");
    // 短い英字の語は、説明文の中の別の語 (that など) に当たらない
    for (const [uk, us] of [["tumour", "tumor"], ["haematoma", "hematoma"], ["paediatric", "pediatric"], ["immobilisation", "immobilization"], ["manoeuvre", "maneuver"], ["paralysed", "paralyzed"], ["hypophosphataemia", "hypophosphatemia"]])
      expect(searchScenarios(uk), uk).toEqual(searchScenarios(us));
    expect(ids("tumour").length).toBeGreaterThan(0);
    const all = searchScenarios("THA");
    expect(all.named.length + all.mentioned.length).toBeLessThan(40);
    for (const [other, usual] of [["有鉤骨", "有鈎骨"], ["側彎", "側弯"], ["撓骨", "橈骨"], ["内軟骨腫 搔爬", "内軟骨腫 掻爬"], ["剝離", "剥離"]] as const) {
      expect(searchScenarios(usual).named.length + searchScenarios(usual).mentioned.length, usual).toBeGreaterThan(0);
      expect(searchScenarios(other), other).toEqual(searchScenarios(usual));
    }
    expect(searchScenarios("(((").named).toEqual([]);
  });
});

describe("名前がすべては合わないとき", () => {
  const close = (q: string) => searchScenarios(q).close.map((s) => s.id);
  it("続けて書いた正式名や文でも、近い症例を近い順に出す", () => {
    for (const [q, id] of [
      ["腰椎ヘルニア", "lumbar-disc-herniation"], ["頸椎ヘルニア", "cervical-disc-herniation"], ["前十字靱帯損傷", "acl-tear"], ["ACL再建", "acl-reconstruction"], ["腰椎変性すべり症", "degenerative-spondylolisthesis"],
      ["後方椎体間固定術", "plif"], ["前方椎体間固定術", "alif"], ["鏡視下腱板修復術", "rotator-cuff-repair"], ["オスグッド・シュラッター病", "osgood-schlatter"], ["リスフラン関節脱臼骨折", "lisfranc-injury"], ["surgery for hallux valgus", "hallux-valgus-osteotomy"], ["cervical laminoplasty", "laminoplasty-open-door"],
    ]) expect(close(q)[0], q).toBe(id);
    for (const [q, id, not] of [["膝の手術", "total-knee-arthroplasty", "knee-osteoarthritis"], ["足首の骨折", "ankle-fracture", "distal-radius-fracture"], ["かかとの骨折", "calcaneal-fracture", "calcaneal-plating"], ["hip surgery", "total-hip-arthroplasty", "hip-osteoarthritis"], ["指の骨折", "proximal-phalanx-fracture", "ankle-fracture"]]) {
      expect(close(q), q).toContain(id);
      expect(close(q), q).not.toContain(not);
    }
    for (const [q, id] of [["broken heel", "calcaneal-fracture"], ["broken neck", "odontoid-fracture"], ["dislocated shoulder", "anterior-shoulder-dislocation"], ["TEA", "total-elbow-arthroplasty"], ["arthritis knee", "knee-osteoarthritis"]]) expect(ids(q)[0], q).toBe(id);
    expect(close("how to fix a tibial shaft fracture").slice(0, 4)).toContain("tibial-shaft-nailing");
  });

  it("名前に合う症例があるときと、関係のない語では出さない", () => {
    for (const q of ["", "  ", "PLIF", "半月板損傷", "zzzz", "天気", "weather today", "((("]) expect(close(q), q).toEqual([]);
  });
});

describe("relatedScenarios", () => {
  it("links diseases and operations both ways", () => {
    const of = (id: string) => relatedScenarios(id).map((s) => s.id);
    expect(of("lunotriquetral-dissociation")).toEqual(["lunotriquetral-arthrodesis"]);
    expect(of("lunotriquetral-arthrodesis")).toEqual(["lunotriquetral-dissociation"]);
    expect(of("femoral-neck-fracture")).toContain("femoral-neck-screws");
    expect(of("scapholunate-repair")[0]).toBe("scapholunate-dissociation");
    expect(of("no-such-case")).toEqual([]);
  });

  it("the links added by hand go from an existing operation to an existing disease", () => {
    for (const [op, list] of Object.entries(RELATED_BY_HAND)) {
      expect(SCENARIO_BY_ID[op]?.category, op).toBe("surgery");
      for (const d of list) expect(["disease", "trauma"], `${op} ${d}`).toContain(SCENARIO_BY_ID[d]?.category);
    }
  });

  it("stays within the region, so no link comes from a coincidence", () => {
    // 部位をまたいでよいもの (股関節の後方脱臼を伴う寛骨臼の骨折など)
    const spine = ["cervical", "thoracic", "lumbar", "global", "pelvis"];
    const near = (a: string, b: string) => a === b || (spine.includes(a) && spine.includes(b)) || [a, b].sort().join() === "hip,pelvis";
    // 膝で神経が押さえられて起きる下垂足と、足でする腱の移行
    const across = ["common-peroneal-neuropathy", "common-peroneal-nerve-decompression", "tibialis-posterior-transfer"];
    for (const s of SCENARIOS) for (const r of relatedScenarios(s.id)) expect(near(s.region, r.region) || (across.includes(s.id) && across.includes(r.id)), `${s.id} ${r.id}`).toBe(true);
    expect(SCENARIOS.filter((s) => relatedScenarios(s.id).length).length).toBeGreaterThan(560);
    expect(Math.max(...SCENARIOS.map((s) => relatedScenarios(s.id).length))).toBeLessThan(16);
  });
});

describe("classificationLinks", () => {
  it("疾患から分類へ、分類から疾患と同じ対象の分類へたどれる", () => {
    const of = (id: string) => { const x = classificationLinks(id); return [x.classifications.map((s) => s.id), x.classifies.map((s) => s.id)]; };
    expect(of("perthes-disease")).toEqual([["catterall-classification", "salter-thompson-classification", "waldenstrom-classification", "herring-classification", "stulberg-classification"], []]);
    expect(of("garden-classification")).toEqual([["pauwels-classification", "delbet-classification"], ["femoral-neck-fracture"]]);
    expect(of("pso")).toEqual([[], []]);
  });
  it("書いた ID はすべてあり、分類から分類でない症例へつながる", () => {
    for (const [c, list] of Object.entries(CLASSIFIES_BY_HAND)) {
      expect(SCENARIO_BY_ID[c]?.classification, c).toBe(true);
      expect(list.length, c).toBeGreaterThan(0);
      for (const id of list) expect(SCENARIO_BY_ID[id] && !SCENARIO_BY_ID[id].classification, `${c} → ${id}`).toBe(true);
    }
  });
  it("対象の書いていない分類は、理由のあるものだけ", () => {
    const none = SCENARIOS.filter((s) => s.classification && !CLASSIFIES_BY_HAND[s.id]).map((s) => s.id).sort();
    expect(none).toEqual([
      // 分類の症例が、その疾患のただ 1 つのページ
      "brooker-classification", "constriction-ring-patterson-classification", "felix-classification", "fibular-hemimelia-classification", "hemophilic-arthropathy-classification",
      "paprosky-classification", "syndactyly", "thumb-hypoplasia-blauth-classification", "traynelis-classification",
    ]);
  });

  it("手術につながらない疾患・外傷は、一覧にあるものだけ", () => {
    const none = SCENARIOS.filter((s) => (s.category === "disease" || s.category === "trauma") && !s.classification && !relatedScenarios(s.id).some((r) => r.category === "surgery"));
    expect(none.map((s) => s.id).sort().join(" ")).toBe(NO_OPERATION);
  });

  it("writes the English text with US spelling", () => {
    const uk = /\b\w*(tumour|colour|centre|fibre|haemat|oedema|anaesth|paediatr|(immob|mob|stab|fert)ilis(e|ing|ation)|haemo|aemia|neighbour|favour|manoeuv|paralys(e|ing)|(random|cauter|morsel)is|modell|bevell|ageing)\w*/i;
    const found = SCENARIOS.flatMap((s) => JSON.stringify(s.text.en).match(uk)?.[0] ?? []);
    expect(found).toEqual([]);
    expect([...atlas.landmarks.values()].filter((l) => uk.test(l.name_en)).map((l) => l.id)).toEqual([]);
  });
});
