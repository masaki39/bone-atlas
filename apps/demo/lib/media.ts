// 症例ごとの素材 (画像と動画) の URL。ファイルは tools/media.mjs が描き、.github/workflows/media.yml が
// GitHub の refs/media/cases (ブランチではない置き場) に置く。サイトは /media/<症例>/<ファイル> で配る (app/media)。
// 一度公開した URL は変えない。

const STORE = "https://raw.githubusercontent.com/masaki39/bone-atlas/refs/media/cases";

/** 動画の時間割 (秒)。tools/media.mjs の HOLD と MOVE と同じにする (test/media.test.ts が確かめる) */
export const VIDEO = { hold: 1.2, move: 2 };

/** PowerPoint のファイル。画像と違い、取りに来たときに画像から組み立てる (lib/slides.ts) */
export const slidesFile = (locale: "en" | "ja") => (locale === "ja" ? "slides.ja.pptx" : "slides.pptx");
export const caseSlidesUrl = (site: string, id: string) => both(`${site}/media/${id}`, "slides", "pptx");

const NAME = /^(?:(?:before|after|\d{1,2}(?:\.\d)?)(?:-clear)?(?:\.ja)?\.png|all(?:\.ja)?\.png|animation(?:\.ja)?\.mp4)$/;

/** 配ってよいファイルなら、置き場の URL を先に試す順に返す。日本語のものは文字が入る症例にしかないので、なければ英語のものを使う */
export function mediaSources(id: string, file: string): string[] | null {
  if (!/^[a-z0-9-]+$/.test(id) || !NAME.test(file)) return null;
  const at = (f: string) => `${STORE}/${id}/${f}`;
  return file.includes(".ja.") ? [at(file), at(file.replace(".ja.", "."))] : [at(file)];
}

export const mediaType = (file: string) => (file.endsWith(".mp4") ? "video/mp4" : "image/png");

const both = (base: string, name: string, ext: string) => ({ en: `${base}/${name}.${ext}`, ja: `${base}/${name}.ja.${ext}` });

/** 1 つの段階の静止画 */
export const stageImages = (site: string, id: string, phase: string) => {
  const base = `${site}/media/${id}`;
  return { image: both(base, phase, "png"), transparentImage: both(base, `${phase}-clear`, "png") };
};

/** すべての段階を、名前つきで 16:9 の 1 枚に並べた画像 */
export const caseSheet = (site: string, id: string) => both(`${site}/media/${id}`, "all", "png");

/** 前から後までの動画。stops は、それぞれの段階で止まって見える時刻 */
export const caseVideo = (site: string, id: string, phases: readonly string[]) => {
  const round = (x: number) => Math.round(x * 10) / 10;
  const step = VIDEO.hold + VIDEO.move;
  return {
    mp4: both(`${site}/media/${id}`, "animation", "mp4"),
    width: 1280,
    height: 720,
    seconds: round(VIDEO.hold + step * (phases.length - 1)),
    stops: phases.map((phase, i) => ({ phase, at: round(VIDEO.hold / 2 + step * i) })),
  };
};
