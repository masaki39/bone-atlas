// npm 配布用のビルド: ESM (three は外部) + 型定義 + 単一ファイル版 (three 同梱、グローバル BoneAtlas)
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const define = { __BONE_ATLAS_VERSION__: JSON.stringify(pkg.version) };
rmSync("dist", { recursive: true, force: true });

await build({
  entryPoints: { index: "src/index.ts", "three/index": "src/three/index.ts" },
  outdir: "dist",
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "neutral",
  target: "es2022",
  external: ["three", "three/*"],
  define,
  sourcemap: true,
  chunkNames: "chunks/[name]-[hash]",
});

await build({
  entryPoints: ["src/standalone.ts"],
  outfile: "dist/bone-atlas.standalone.js",
  bundle: true,
  format: "iife",
  globalName: "BoneAtlas",
  platform: "browser",
  target: "es2022",
  minify: true,
  define,
  legalComments: "eof",
});

execFileSync("tsc", ["-p", "tsconfig.build.json"], { stdio: "inherit" });

// 型定義の相対 import に拡張子を付ける (moduleResolution: node16 / nodenext の利用者向け)
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk("dist").filter((f) => f.endsWith(".d.ts"))) {
  const s = readFileSync(f, "utf8").replace(/(from\s+|import\()(["'])(\.{1,2}\/[^"']+?)\2/g, (m, a, q, spec) => (spec.endsWith(".js") ? m : `${a}${q}${spec}.js${q}`));
  writeFileSync(f, s);
}
console.log(`built bone-atlas ${pkg.version}`);
