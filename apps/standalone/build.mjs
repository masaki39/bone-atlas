// 単一ページ版 (ネットワーク不要) を apps/standalone/dist に作る:
//   index.html + bone-atlas.standalone.js + data.js (manifest とモデルを base64 で埋め込み)
// Claude のアーティファクトや静的ホスティングにそのまま置ける。
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dataScript } from "../../tools/cdn.mjs";

const root = new URL("../../", import.meta.url);
const out = new URL("dist/", import.meta.url);
mkdirSync(out, { recursive: true });
writeFileSync(new URL("data.js", out), await dataScript());
cpSync(new URL("packages/core/dist/bone-atlas.standalone.js", root), new URL("bone-atlas.standalone.js", out));
cpSync(new URL("index.html", import.meta.url), new URL("index.html", out));
console.log("wrote apps/standalone/dist");
