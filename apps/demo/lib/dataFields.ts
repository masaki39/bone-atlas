import type { caseData } from "@/lib/caseData";
import type { caseIndex } from "@/lib/caseIndex";

type Text = { en: string; ja: string };
const f = (en: string, ja: string): Text => ({ en, ja });

/** 症例の JSON (/data/cases/<id>.json) の項目の説明 (/data に出す)。項目を足して説明を書き忘れると、型検査で落ちる */
export const CASE_FIELDS: Record<keyof ReturnType<typeof caseData>, Text> = {
  id: f("ID of the case. The last part of the page's URL, and the value of `case` in `<bone-atlas case=\"…\">`", "症例の ID。ページの URL の最後の部分で、`<bone-atlas case=\"…\">` の `case` に書く値"),
  name: f("Name of the case", "症例の名前"),
  summary: f("A short description", "どんな症例かの短い説明"),
  points: f("Teaching points (list)", "要点 (一覧)"),
  category: f("`disease`, `trauma`, `surgery` or `normal`, with its name", "種類 (`disease`・`trauma`・`surgery`・`normal`) と、その名前"),
  topic: f("Subgroup, such as `fusion`; `null` when there is none", "小分類 (`fusion` など)。ないときは `null`"),
  region: f("Part of the body, such as `lumbar`", "部位 (`lumbar` など)"),
  classification: f("`true` when the stages are the types of a classification, not a course over time", "`true` なら、段階が時間の順ではなく分類の型を表す"),
  stages: f(
    "The states of the case, in order. `phase` is the value for the URL and the element, `label` the name, `step` what is done to get there, `url` the page opened at that stage, `image` and `transparentImage` the pictures (PNG)",
    "症例の段階 (順番どおり)。`phase` は URL と要素に書く値、`label` は名前、`step` はそこまでにすること、`url` はその段階で開くページ、`image` と `transparentImage` は画像 (PNG)",
  ),
  allStagesImage: f("Every stage side by side in one picture (PNG)", "すべての段階を 1 枚に並べた画像 (PNG)"),
  slidesFile: f("PowerPoint file with editable text: summary, one slide per stage, teaching points, and references in the notes", "文字を直せる PowerPoint のファイル。説明・段階ごとの図・要点のスライドと、ノートに文献"),
  video: f("Video from the first stage to the last (MP4). `stops` has the time of each stage in seconds", "最初の段階から最後までの動画 (MP4)。`stops` は、それぞれの段階が見える時刻 (秒)"),
  image: f("Small picture for link previews (JPEG, 1200 × 630)", "リンクの紹介に使う小さい画像 (JPEG、1200 × 630)"),
  measures: f(
    "Measurements of the drawn bones: `name`, `abbreviation`, `unit`, and `values` with one number per stage. They describe this model, not patients",
    "描いた骨の計測値。`name`、`abbreviation` (略語)、`unit` (単位) と、段階ごとに 1 つずつの `values`。このモデルの値で、患者の値ではない",
  ),
  estimates: f("Numbers and shapes that have no source and were chosen for the drawing", "出典がなく、図のために決めた数値や形"),
  references: f(
    "How each fact was checked: `item`, `value`, `status` (`full-text`, `partly`, `excerpt`, `unverified`, `estimate`), `note`, and `sources` with a citation ready to paste. The fields are in Japanese, with English in `en`",
    "数値を文献と照らした記録。`item` (項目)、`value` (値)、`status` (`full-text`・`partly`・`excerpt`・`unverified`・`estimate`)、`note` (確かめた結果)、`sources` (そのまま貼れる引用文つき)。英訳は `en`",
  ),
  legend: f("What each color in the pictures stands for. `line: true` marks measuring lines", "図の色の意味。`line: true` は作図の線"),
  view: f("The direction the case opens in, such as `left`", "はじめの視点 (`left` など)"),
  related: f("For a disease or injury its operations, for an operation what it treats. Each has `id`, `url` and `data`", "疾患・外傷ならその手術、手術ならその対象。それぞれに `id`・`url`・`data` がある"),
  classifications: f("Classifications used for this case", "この症例に使う分類"),
  classifies: f("For a classification, the cases it is used for", "分類の図なら、その分類を使う症例"),
  url: f("The page of the case", "症例のページ"),
  embed: f("HTML that puts the case on a page", "症例をページに載せる HTML"),
  license: f("License of the text, pictures and videos, and the two credit lines (`credit`)", "文章・画像・動画のライセンスと、2 つのクレジット文 (`credit`)"),
  notice: f("What to keep in mind when using the data", "使うときの注意"),
  repository: f("Source code", "ソースコード"),
  schemaVersion: f("Version of this format. It goes up only when a field changes its name or meaning", "この形式の版。項目の名前か意味が変わるときだけ上がる"),
};

/** 一覧 (/data/cases.json) の 1 件にある項目。`data` 以外の意味は症例の JSON と同じ */
type EntryField = keyof ReturnType<typeof caseIndex>["cases"][number];
export const ENTRY_FIELDS: Record<EntryField, true> = { id: true, name: true, summary: true, category: true, topic: true, region: true, classification: true, url: true, data: true };
