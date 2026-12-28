import JSZip from "jszip";
import type PptxGenJS from "pptxgenjs";
import type { Locale, ScenarioRecord } from "bone-atlas";

// 症例の PowerPoint ファイル (/media/<id>/slides.pptx)。表紙・段階ごと・並べた 1 枚・要点を、文字を直せるスライドにする。
// 背景は白、書体と配色はテーマのままにして、自分のスライドに貼ったときに貼り先のテーマに合うようにする。

/** 16:9 (13.33 × 7.5 インチ) */
const W = 13.333;
const M = 0.5;

export interface SlidePictures {
  /** 段階の順の、背景が透明な画像 */
  stages: Uint8Array[];
  /** すべての段階を並べた 1 枚 */
  sheet: Uint8Array;
}

export interface SlideText {
  record: Pick<ScenarioRecord, "name" | "summary" | "points" | "estimates" | "stages">;
  locale: Locale;
  /** 症例のページ */
  url: string;
  credit: string;
  citations: string[];
}

/** 全角を 1、半角を 0.52 として数えた幅 (文字の大きさを決めるため) */
const width = (s: string) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e7f ? 1 : 0.52), 0);

/** box インチの幅に rows 行までで入る文字の大きさ (pt) */
export function fitSize(text: string, box: number, rows: number, [max, min]: [number, number]): number {
  for (let size = max; size > min; size--) if ((width(text) * size) / 72 <= box * rows * (rows > 1 ? 0.92 : 0.98)) return size;
  return min;
}

/** 要点の文字の大きさ。それぞれの項目の行数を足して、高さに収める */
export function pointsSize(points: string[], box: number, height: number): number {
  for (let size = 20; size > 12; size--) {
    const lines = points.reduce((n, p) => n + Math.ceil((width(p) * size) / 72 / (box * 0.94)), 0);
    if ((lines * size * 1.25 + points.length * size * 0.5) / 72 <= height) return size;
  }
  return 12;
}

/** pptxgenjs が入れるフォルダだけの項目を除く (クラウドの保存先で開けないことがあるため) */
async function withoutFolders(file: Uint8Array): Promise<Uint8Array> {
  const out = new JSZip();
  for (const x of Object.values((await JSZip.loadAsync(file)).files)) {
    if (!x.dir) out.file(x.name, await x.async("uint8array"), { createFolders: false, compression: /\.(png|jpe?g)$/.test(x.name) ? "STORE" : "DEFLATE" });
  }
  return out.generateAsync({ type: "uint8array" });
}

const png = (data: Uint8Array) => `image/png;base64,${Buffer.from(data).toString("base64")}`;

export async function caseSlides({ record, locale: l, url, credit, citations }: SlideText, pictures: SlidePictures): Promise<Uint8Array> {
  const { default: Pptx } = await import("pptxgenjs");
  // CommonJS と ESM のどちらで読まれても同じクラスを取り出す
  const pres: PptxGenJS = new ((Pptx as unknown as { default?: typeof Pptx }).default ?? Pptx)();
  const t = (en: string, ja: string) => (l === "ja" ? ja : en);
  pres.layout = "LAYOUT_WIDE";
  pres.title = record.name[l];
  pres.author = "Bone Atlas";
  const font = t("Calibri", "Yu Gothic");
  pres.theme = { headFontFace: font, bodyFontFace: font };
  const C = pres.SchemeColor;
  const title = (h: number): PptxGenJS.PlaceholderProps => ({ name: "title", type: "title", x: M, y: 0.35, w: W - 2 * M, h, margin: 0, align: "left", valign: "middle", bold: true, fontSize: 28, color: C.text1 });
  const body = (o: { x: number; y: number; w: number; h: number }): PptxGenJS.PlaceholderProps => ({ name: "body", type: "body", ...o, margin: 0, align: "left", valign: "top", fontSize: 18, color: C.text1 });
  const cover = { x: M, y: 1.7, w: 4.3, h: 4.9 };
  const list = { x: M, y: 1.45, w: W - 2 * M, h: 5.2 };
  const layout = (name: string, objects: PptxGenJS.PlaceholderProps[]) =>
    pres.defineSlideMaster({ title: name, background: { color: C.background1 }, objects: objects.map((options) => ({ placeholder: { options, text: "" } })) });
  layout("Case", [title(1.1), body(cover)]);
  layout("Picture", [title(0.9)]);
  layout("Points", [title(0.9), body(list)]);
  layout("Full picture", []);

  const heading = (slide: PptxGenJS.Slide, text: string, max = 28) => slide.addText(text, { placeholder: "title", fontSize: fitSize(text, W - 2 * M, 2, [max, 18]) });
  /** 画像にはクレジットが焼き込んであるので、切り抜かずに置く */
  const picture = (slide: PptxGenJS.Slide, data: Uint8Array, altText: string, box: { x: number; y: number; w: number }) => slide.addImage({ data: png(data), altText, ...box, h: (box.w * 9) / 16 });
  const name = record.name[l];
  const captions = record.stages.map((s) => (s.step ?? s.label)[l]);
  const small = { isTextBox: true, margin: 0, fontSize: 10, color: C.text2, valign: "top" as const };

  const first = pres.addSlide({ masterName: "Case" });
  heading(first, name, 36);
  first.addText(record.summary[l], { placeholder: "body", fontSize: fitSize(record.summary[l], cover.w, 13, [20, 14]) });
  picture(first, pictures.stages.at(-1)!, `${name}: ${captions.at(-1)}`, { x: 5.1, y: 1.7, w: W - M - 5.1 });
  first.addText([{ text: credit, options: { hyperlink: { url } } }], { ...small, x: M, y: 6.75, w: W - 2 * M, h: 0.4 });

  captions.forEach((caption, i) => {
    const slide = pres.addSlide({ masterName: "Picture" });
    heading(slide, caption);
    const w = 10.4;
    picture(slide, pictures.stages[i], `${name}: ${caption}`, { x: (W - w) / 2, y: 1.4, w });
    slide.addNotes(`${name} (${i + 1}/${captions.length})\n${credit}`);
  });

  picture(pres.addSlide({ masterName: "Full picture" }), pictures.sheet, `${name}: ${captions.join(" / ")}`, { x: 0, y: 0, w: W });

  const last = pres.addSlide({ masterName: "Points" });
  heading(last, t("Key points", "要点"));
  const size = pointsSize(record.points[l], list.w, list.h);
  last.addText(
    record.points[l].map((text, i, all) => ({ text, options: { bullet: true, paraSpaceAfter: size * 0.5, breakLine: i < all.length - 1 } })),
    { placeholder: "body", fontSize: size },
  );
  last.addText(t("Schematic for teaching, made by AI: it may contain mistakes. Not for diagnosis or surgical planning.", "AI が作った教育用の模式図で、誤りがあるかもしれません。診断・手術計画には使えません。"), { ...small, x: M, y: 6.75, w: W - 2 * M, h: 0.4 });
  const section = (head: string, items: string[]) => (items.length ? [head, ...items.map((x) => `- ${x}`), ""] : []);
  last.addNotes([...section(t("Estimated values (no source):", "推定値 (出典なし):"), record.estimates[l]), ...section(t("References:", "文献:"), citations), credit].join("\n"));

  return withoutFolders((await pres.write({ outputType: "uint8array" })) as Uint8Array);
}
