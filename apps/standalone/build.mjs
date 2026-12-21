// 単一ページ版 (ネットワーク不要) を apps/standalone/dist に作る:
//   index.html + bone-atlas.standalone.js + data.js (manifest とモデルを base64 で埋め込み)
// Claude のアーティファクトや静的ホスティングにそのまま置ける。
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../../", import.meta.url);
const out = new URL("dist/", import.meta.url);
mkdirSync(out, { recursive: true });
const manifest = JSON.parse(readFileSync(new URL("assets/manifest.json", root), "utf8"));
const models = Object.fromEntries(manifest.bones.map((b) => [b.id, readFileSync(new URL(`assets/${b.file}`, root)).toString("base64")]));
const manualUrl = new URL("assets/landmarks.manual.json", root);
const overrides = existsSync(manualUrl) ? JSON.parse(readFileSync(manualUrl, "utf8")) : {};
writeFileSync(new URL("data.js", out), `window.BONE_ATLAS_DATA=${JSON.stringify({ manifest, models, overrides })};\n`);
cpSync(new URL("packages/core/dist/bone-atlas.standalone.js", root), new URL("bone-atlas.standalone.js", out));
cpSync(new URL("index.html", import.meta.url), new URL("index.html", out));
console.log("wrote apps/standalone/dist");
