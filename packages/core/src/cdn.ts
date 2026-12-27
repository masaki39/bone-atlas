// リポジトリに置く配布物 cdn/bone-atlas.js (jsDelivr の /gh/ から <script type="module"> で読む)。
// three.js を同梱し、モデルは同じリポジトリの assets/ から読む。
import { loadAtlas as load } from "./atlas";
import { defineBoneAtlas } from "./element";

export * from "./standalone";
export { defineBoneAtlas };

export const DEFAULT_ASSET_URL: string = new URL("../assets", import.meta.url).href;
export const loadAtlas: typeof load = (baseUrl = DEFAULT_ASSET_URL, opts) => load(baseUrl, opts);

// 3D を描けない環境と印刷では、サイトにある画像を見せる
defineBoneAtlas(() => loadAtlas(), (id, locale, phase) => `https://bone-atlas.masaki39.net/media/${id}/${phase}${locale === "ja" ? ".ja" : ""}.png`);
