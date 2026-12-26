// test・typecheck・next build・単一ページ版のビルドを並列に走らせる (pnpm check)。
// 先に cdn/bone-atlas.js をソースに合わせておく (変わったら一緒にコミットする)。
// 失敗したものだけ出力を全部見せ、ひとつでも失敗すれば終了コード 1。
import { spawn } from "node:child_process";

const JOBS = [
  ["test", ["test"]],
  ["typecheck (core)", ["--filter", "./packages/core", "typecheck"]],
  // デモの型検査は .next/types を読むので、それを書き換える next build のあとに走らせる
  ["next build", ["--filter", "demo", "build"], "typecheck (demo)", ["--filter", "demo", "typecheck"]],
  ["site:build", ["site:build"]],
  ["cdn:build", ["cdn:build"]],
];

const run = async ([name, args, ...rest]) => (await one(name, args)) && (!rest.length || run(rest));

const one = (name, args) =>
  new Promise((resolve) => {
    const t0 = Date.now();
    let out = "";
    const p = spawn("pnpm", args, { stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" });
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("error", (e) => (out += String(e)));
    p.on("close", (code) => {
      console.log(`${code === 0 ? "ok  " : "FAIL"} ${name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
      if (code !== 0) console.log(out);
      else if (name === "cdn:build" && out.includes("updated")) console.log("     cdn/bone-atlas.js or apps/demo/content.sha256 changed: commit it");
      else if (name === "test") console.log(out.match(/^\s*Tests .*$/m)?.[0] ?? "");
      resolve(code === 0);
    });
  });

process.exitCode = (await Promise.all(JOBS.map(run))).every(Boolean) ? 0 : 1;
