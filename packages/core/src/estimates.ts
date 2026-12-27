import type { Locale } from "./i18n";
import type { SceneSpec } from "./scene";

/*
 * シナリオの図に使っている量のうち、出典がなく図示のために決めたものを、状態の定義 (SceneSpec) から拾って文にする。
 * 手で書く assumptions と違って書き漏れがなく、値を変えれば文も変わる。
 */

type Kind = "slip" | "disc" | "shift" | "collapse" | "fragment" | "canal" | "hernia" | "flavum" | "opll" | "epidural" | "cut" | "displacement";

const NAME: Record<Kind, { en: string; ja: string; unit: string; signed?: boolean }> = {
  slip: { en: "slip", ja: "すべり", unit: "%", signed: true },
  disc: { en: "disc height against normal", ja: "椎間板高 (正常との差)", unit: "%", signed: true },
  shift: { en: "translation", ja: "椎間のずれ", unit: " mm", signed: true },
  collapse: { en: "loss of body height", ja: "椎体のつぶれ", unit: "%" },
  fragment: { en: "retropulsed fragment", ja: "骨片の突出", unit: " mm" },
  canal: { en: "remaining dural sac", ja: "硬膜管の残り", unit: "%" },
  hernia: { en: "herniation size", ja: "ヘルニアの大きさ", unit: " mm" },
  flavum: { en: "ligamentum flavum thickness", ja: "黄色靱帯の厚さ", unit: " mm" },
  opll: { en: "OPLL thickness", ja: "後縦靱帯骨化の厚さ", unit: " mm" },
  epidural: { en: "thickness of the epidural collection", ja: "硬膜外の血腫・膿瘍の厚さ", unit: " mm" },
  cut: { en: "osteotomy, fracture or opening angle", ja: "骨切り・骨折・開大の角度", unit: "°" },
  displacement: { en: "fracture displacement", ja: "骨折の転位", unit: " mm" },
};

type Values = Map<Kind, Map<string, number>>;

function values(s: SceneSpec): Values {
  const out: Values = new Map();
  const put = (kind: Kind, at: string, v: number | undefined) => {
    if (!v) return;
    const m = out.get(kind) ?? new Map<string, number>();
    out.set(kind, m.set(at, Math.round(v * 10) / 10));
  };
  for (const [id, j] of Object.entries(s.pose?.joints ?? {})) {
    put("slip", id, j?.slip && j.slip * 100);
    put("disc", id, j?.discHeight && j.discHeight * 100);
    put("shift", id, j?.lateralShift || j?.anteriorShift);
  }
  for (const m of s.morphs ?? []) {
    if (m.kind !== "hemivertebra" && m.kind !== "narrowCanal") put("collapse", m.bone, m.amount * 100);
    put("fragment", m.bone, m.retropulsion);
  }
  for (const c of s.cuts ?? []) {
    // 棘突起をよける量は骨折の転位ではない (シナリオの assumptions に書く)
    if (c.kind === "spinousSplit") continue;
    put("cut", c.bone, c.angle);
    put("displacement", c.bone, c.displacement);
  }
  const soft = s.soft;
  for (const [id, k] of Object.entries(soft?.cordCompression ?? {})) if (k < 1) put("canal", id, k * 100);
  for (const h of soft?.hernias ?? []) put("hernia", h.joint, h.size);
  for (const f of soft?.flavum ?? []) put("flavum", f.joint, f.thickness);
  if (soft?.epidural) put("epidural", `${soft.epidural.from}–${soft.epidural.to}`, soft.epidural.thickness);
  if (soft?.opll) put("opll", `${soft.opll.from}–${soft.opll.to}`, soft.opll.thickness);
  return out;
}

const bends = (s: SceneSpec) =>
  Object.values(s.pose?.joints ?? {}).some((j) => j?.flexion || j?.lateralBend || j?.axialRotation);

/** 前と後の状態で、図示のために決めた量の説明 (なければ undefined)。同じ値の高位はまとめ、前後で違う値は「前 → 後」と書く。 */
export function drawnEstimate(before: SceneSpec, after: SceneSpec, locale: Locale, surgery = true): string | undefined {
  const ja = locale === "ja";
  const [a, b] = [values(before), values(after)];
  const parts: string[] = [];
  if (bends(before) || bends(after)) parts.push(ja ? "椎間の角度" : "joint angles");
  if (before.pose?.pelvicTilt || after.pose?.pelvicTilt) parts.push(ja ? "骨盤の傾き" : "pelvic tilt");
  if (before.pose?.pelvicIncidence || after.pose?.pelvicIncidence) parts.push(ja ? "骨盤の形 (PI)" : "pelvic shape (PI)");
  const limbs = [before, after].flatMap((s) => s.fractures ?? []);
  const moved = limbs.filter((x) => !x.bump && !(x.flatten && !x.osteotomy) && x.fragments.some((f) => [...(f.rotate ?? []), ...(f.shift ?? [])].some((v) => v)));
  if (limbs.some((x) => x.bump?.amount)) parts.push(ja ? "骨の膨らみの場所と高さ" : "place and height of the bump on the bone");
  if (limbs.some((x) => x.flatten?.amount)) parts.push(ja ? "骨頭のつぶれ方と、外側へ寄る量" : "how much the femoral head flattens and moves laterally");
  if (limbs.some((x) => x.hollow?.amount)) parts.push(ja ? "関節面のすり減りの深さと範囲" : "the depth and extent of the joint surface wear");
  if (limbs.some((x) => x.protrude?.amount)) parts.push(ja ? "寛骨臼の底が沈みこむ深さと範囲" : "depth and extent of the protrusion of the acetabular floor");
  if (limbs.some((x) => x.bend?.angle || x.bow?.angle || x.turn?.angle || x.tether?.amount || x.twist?.angle || x.waist?.amount || x.neck?.angle)) parts.push(ja ? "骨の曲がりの角度と範囲" : "angle and extent of the bend in the bone");
  if (limbs.some((x) => x.shrink)) parts.push(ja ? "骨の大きさの割合" : "how much smaller the bones are");
  if (limbs.some((x) => x.stretch?.amount)) parts.push(ja ? "骨の長さの差と、長さを変えた範囲" : "difference in bone length and where the length is changed");
  const sawn = (x: (typeof limbs)[number]) => surgery && (x.osteotomy === true || x.osteotomy === "cut") && x.fragments.filter((f) => !f.removed && !f.whole).length > 1;
  if (moved.some(sawn)) parts.push(ja ? "骨切り線の位置と開く角度" : "position of the osteotomy and its opening angle");
  // どの骨も割れていなければ、骨折ではなく関節の動き
  const broken = limbs.some((x) => x.fragments.some((f) => f.planes.length));
  if (!moved.some(sawn) && moved.some((x) => x.osteotomy)) parts.push(ja ? "骨がずれる・傾く・回る量" : "how far the bones are shifted, tilted or turned");
  if (moved.some((x) => !x.osteotomy)) parts.push(broken ? (ja ? "骨折線の位置と骨片のずれ" : "position of the fracture lines and displacement of the fragments") : ja ? "関節の動きやずれの量" : "amount of joint motion or displacement");
  for (const kind of Object.keys(NAME) as Kind[]) {
    const { unit, signed } = NAME[kind];
    const fmt = (v: number) => `${signed && v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}${unit}`;
    const [x, y] = [a.get(kind), b.get(kind)];
    const byText = new Map<string, string[]>();
    for (const at of new Set([...(x?.keys() ?? []), ...(y?.keys() ?? [])])) {
      const [p, q] = [x?.get(at), y?.get(at)];
      const text = p !== undefined && q !== undefined && p !== q ? `${fmt(p)} → ${fmt(q)}` : fmt((q ?? p)!);
      byText.set(text, [...(byText.get(text) ?? []), at]);
    }
    if (byText.size) parts.push(`${NAME[kind][locale]} (${[...byText].map(([v, at]) => `${at.join(ja ? "・" : ", ")}: ${v}`).join(ja ? "、" : "; ")})`);
  }
  const all = [before, after];
  if (all.some((s) => s.soft?.masses?.length || s.soft?.dish)) parts.push(ja ? "病変の大きさと形" : "size and shape of the lesion");
  if (all.some((s) => s.cuts?.length)) parts.push(ja ? "骨の切除・骨折の範囲" : "extent of bone resection or fracture");
  if (all.some((s) => s.implants?.some((i) => !i.kind.endsWith("Section")))) parts.push(ja ? "インプラントの寸法と位置" : "size and position of implants");
  if (!parts.length) return undefined;
  return ja ? `図示のために決めた値: ${parts.join("、")}` : `Chosen for the drawing: ${parts.join("; ")}`;
}

/** すべりのない状態で、この骨格のすべり率が 0 から離れて出る高位 (%)。計測点の誤りではなく、元の骨格の並びによる。値は計測と合うことをテストで確かめる。 */
export const RESTING_SLIP: Record<string, number> = { C2: -8, L4: 9, L5: -22 };

/** すべり率を測る症例に付ける断り。値だけを読んで、すべりのない状態を「すべり −22%」と受け取らないように。 */
export function restingSlipNote(measures: { id: string }[], locale: Locale): string | undefined {
  const at = Object.keys(RESTING_SLIP).filter((v) => measures.some((m) => m.id === `slip-${v}`));
  if (!at.length) return undefined;
  const list = at.map((v) => `${v}/${v === "L5" ? "S1" : v[0] + (Number(v.slice(1)) + 1)}: ${RESTING_SLIP[v] < 0 ? "−" : "+"}${Math.abs(RESTING_SLIP[v])}%`).join(locale === "ja" ? "、" : "; ");
  return locale === "ja" ? `この骨格は、すべりのない状態でもすべり率が 0% にならない (${list})。値そのものより、変化した量で見る` : `This skeleton does not read 0% slip even without a slip (${list}). Go by the change, not by the value itself`;
}
