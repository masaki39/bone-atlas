// test・typecheck・next build・単一ページ版のビルドを並列に走らせる (pnpm check)。
// 失敗したものだけ出力を全部見せ、ひとつでも失敗すれば終了コード 1。
import { spawn } from "node:child_process";

const JOBS = [
  ["test", ["test"]],
  ["typecheck", ["typecheck"]],
  ["next build", ["--filter", "demo", "build"]],
  ["site:build", ["site:build"]],
];

const run = ([name, args]) =>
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
      else if (name === "test") console.log(out.match(/^\s*Tests .*$/m)?.[0] ?? "");
      resolve(code === 0);
    });
  });

process.exitCode = (await Promise.all(JOBS.map(run))).every(Boolean) ? 0 : 1;
