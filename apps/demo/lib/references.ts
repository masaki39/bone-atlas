/** 要点の数値を文献と照らした記録 1 件 (docs/sources.md の 1 行) */
export interface Reference {
  /** what was checked (Japanese) */
  item: string;
  /** the value or statement as used in the case (Japanese) */
  value: string;
  status: ReferenceStatus;
  /** result of the check in full (Japanese) */
  note: string;
  sources: { title: string; url: string }[];
}

/**
 * full-text: 本文を開いて確かめた / partly: 一部だけ本文で確かめた / excerpt: 抄録か検索の抜粋と合わせただけ /
 * unverified: 照らしていない / estimate: 出典のない推定
 */
export type ReferenceStatus = "full-text" | "partly" | "excerpt" | "unverified" | "estimate";

/** 判定の文から状態を決める。迷う書き方は、弱いほうに倒す */
export function referenceStatus(note: string): ReferenceStatus {
  if (/^推定/.test(note)) return "estimate";
  const full = note.includes("全文");
  if (note.includes("未照合")) return full || note.includes("一致") ? "partly" : "unverified";
  if (!full) return "excerpt";
  return /抜粋|抄録|要旨だけ|要約/.test(note) ? "partly" : "full-text";
}

const plain = (s: string) => s.replace(/\*\*/g, "").trim();

/** docs/sources.md を読み、症例の ID ごとに分ける */
export function parseReferences(markdown: string): Map<string, Reference[]> {
  const out = new Map<string, Reference[]>();
  let head = "";
  let last: Reference["sources"] = [];
  for (const line of markdown.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| 項目 |")) continue;
    const cells = line.replace(/^\|\s*|\s*\|\s*$/g, "").split(/\s*\|\s*/);
    if (cells.length !== 5) throw new Error(`docs/sources.md: 5 列でない行: ${line.slice(0, 80)}`);
    const [name, value, note, source, cases] = cells;
    // 「同 …」は、直前の項目の続き
    const sub = /^同\s+(.+)$/.exec(name);
    if (!sub) head = plain(name);
    const links = [...source.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g)].map(([, title, url]) => ({ title, url }));
    const sources = source.startsWith("同上") ? last : links;
    last = sources;
    const row: Reference = { item: sub ? `${head}: ${plain(sub[1])}` : head, value: value === "—" ? "" : plain(value), status: referenceStatus(plain(note)), note: plain(note), sources };
    for (const [, id] of cases.matchAll(/`([\w-]+)`/g)) out.set(id, [...(out.get(id) ?? []), row]);
  }
  return out;
}
