/** 要点の数値を文献と照らした記録 1 件 (docs/sources.md の 1 行) */
export interface Reference {
  /** what was checked (Japanese) */
  item: string;
  /** the value or statement as used in the case (Japanese) */
  value: string;
  status: ReferenceStatus;
  /** result of the check in full (Japanese) */
  note: string;
  sources: Source[];
  /** the same three texts in English */
  en?: ReferenceText;
}

export type ReferenceText = Pick<Reference, "item" | "value" | "note">;

/** 英訳 (docs/sources.en.json) を引く鍵。日本語を直すと鍵が変わり、古い英訳は使われない */
export const referenceKey = (r: ReferenceText) => [r.item, r.value, r.note].join(" | ");

export interface Source {
  title: string;
  url: string;
  /** authors, title, journal and DOI, ready to paste under a figure. Absent for web pages and a few papers */
  citation?: string;
  doi?: string;
}

/** 1 本の書誌情報 (citations.json。`tools/citations.mjs` が作る)。分からない所は "" */
export interface Citation {
  authors: string;
  title: string;
  journal: string;
  doi?: string;
  retracted?: boolean;
}

/** 「著者. 題名. 雑誌. doi:…」。分からない所は省く */
export function citationOf(url: string, list: Record<string, Citation>): Pick<Source, "citation" | "doi"> {
  const id = /\/(PMC\d+)/.exec(url)?.[1];
  const c = id && Object.hasOwn(list, id) ? list[id] : undefined;
  if (!c) return {};
  const parts = [c.authors, c.title, c.journal].filter(Boolean).map((x) => (/[.?!]$/.test(x) ? x : `${x}.`));
  return { citation: [...parts, ...(c.doi ? [`doi:${c.doi}`] : [])].join(" "), ...(c.doi && { doi: c.doi }) };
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

const LINK = /\[([^\]]+)\]\((https?:[^)\s]+)\)/g;
/** 画面に出す文: 太字とリンクの記号を取る */
const plain = (s: string) => s.replace(/\*\*/g, "").replace(LINK, "$1").trim();

/** docs/sources.md を読み、症例の ID ごとに分ける */
export function parseReferences(markdown: string, citations: Record<string, Citation> = {}, english: Record<string, ReferenceText> = {}): Map<string, Reference[]> {
  const out = new Map<string, Reference[]>();
  let head = "";
  let last: Source[] = [];
  for (const line of markdown.split("\n")) {
    if (!line.startsWith("| ") || line.startsWith("| 項目 |")) continue;
    const cells = line.replace(/^\|\s*|\s*\|\s*$/g, "").split(/\s*\|\s*/);
    if (cells.length !== 5) throw new Error(`docs/sources.md: 5 列でない行: ${line.slice(0, 80)}`);
    const [name, value, note, source, cases] = cells;
    // 「同 …」は、直前の項目の続き
    const sub = /^同(?:\s+|、)(.+)$/.exec(name);
    if (!sub) head = plain(name);
    const linksIn = (s: string): Source[] => [...s.matchAll(LINK)].map(([, title, url]) => ({ title, url, ...citationOf(url, citations) }));
    const links = linksIn(source);
    const sources = source.startsWith("同上") ? last : links;
    last = sources;
    // 判定の文の中で挙げた文献も、出典に並べる
    const more = linksIn(note).filter((x) => !sources.some((y) => y.url === x.url));
    const row: Reference = { item: sub ? `${head}: ${plain(sub[1])}` : head, value: value === "—" ? "" : plain(value), status: referenceStatus(plain(note)), note: plain(note), sources: [...sources, ...more] };
    const key = referenceKey(row);
    if (Object.hasOwn(english, key)) row.en = english[key];
    for (const [, id] of cases.matchAll(/`([\w-]+)`/g)) out.set(id, [...(out.get(id) ?? []), row]);
  }
  return out;
}
