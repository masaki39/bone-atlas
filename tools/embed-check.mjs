// cdn/bone-atlas.js の <bone-atlas> を、1 ページに 20 個置いて確かめる (pnpm cdn:build のあとに)。
//   node tools/embed-check.mjs
// 縦に並べたページと、1 枚ずつ見せるスライドの両方で、画面に出したものが描かれ、WebGL が尽きず、読み込みに失敗しないこと。
// WebGL のない環境で、落ちずに理由か画像を出すこと。
import { execFileSync } from "node:child_process";
import { createReadStream, existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "./shot-page.mjs";

const root = new URL("..", import.meta.url).pathname;
const N = 20;
const CASES = ["plif", "hip-osteoarthritis", "acl-tear", "jones-fracture"];
const html = (deck) =>
  `<!doctype html><body style="margin:0"><script type="module" src="/cdn/bone-atlas.js"></script>` +
  Array.from({ length: N }, (_, i) => `<section${deck && i ? " hidden" : ""}><bone-atlas case="${CASES[i % CASES.length]}"></bone-atlas></section>`).join("");
const TYPES = { ".js": "text/javascript", ".json": "application/json" };
const server = createServer((q, r) => {
  const p = normalize(decodeURIComponent(q.url.split("?")[0]));
  if (p === "/deck.html" || p === "/scroll.html") return r.setHeader("content-type", "text/html"), r.end(html(p === "/deck.html"));
  const file = join(root, p);
  if (!/^\/(cdn|assets)\//.test(p) || !existsSync(file)) return (r.statusCode = 404), r.end();
  r.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream");
  createReadStream(file).pipe(r);
}).listen(0);
await new Promise((r) => server.once("listening", r));
const base = `http://localhost:${server.address().port}`;
const bad = [];
const check = (ok, what) => (console.log(`${ok ? "ok  " : "FAIL"} ${what}`), ok || bad.push(what));

/** i 番目が、題名と段階の名前を出し、WebGL を失っていない */
const drawn = (page, i) =>
  page
    .waitForFunction((i) => {
      const el = document.querySelectorAll("bone-atlas")[i];
      const gl = el.shadowRoot?.querySelector("canvas")?.getContext("webgl2");
      return el.viewer?.loadedBones.length > 0 && gl && !gl.isContextLost() && /: /.test(el.shadowRoot.getElementById("label").textContent);
    }, i, { timeout: 60_000 })
    .then(() => true, () => false);
const alive = (page) => page.evaluate(() => [...document.querySelectorAll("bone-atlas")].filter((x) => x.viewer).length);

const browser = await chromium.launch();
for (const mode of ["deck", "scroll"]) {
  const page = await browser.newPage({ viewport: { width: 900, height: 560 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => (m.type() === "error" || /WebGL contexts/.test(m.text())) && errors.push(m.text()));
  // 印刷用の画像はサイトから読む。ここでは小さな絵で代わりにし、いつ読んだかを数える
  const stills = [];
  await page.route("https://bone-atlas.masaki39.net/**", (r) => (stills.push(r.request().url()), r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"/>' })));
  await page.goto(`${base}/${mode}.html`);
  check(await drawn(page, 0), `${mode}: the first one is drawn`);
  check((await alive(page)) <= 3, `${mode}: the ones far from the screen wait`);
  let shown = 0;
  for (const i of [3, 7, 9, 11, 13, 15, 17, N - 1, 0]) {
    await page.evaluate(([i, deck]) => {
      const all = document.querySelectorAll("section");
      if (deck) all.forEach((s, k) => (s.hidden = k !== i));
      else all[i].scrollIntoView();
    }, [i, mode === "deck"]);
    if (await drawn(page, i)) shown++;
  }
  check(shown === 9, `${mode}: ${shown} of 9 are drawn when they come on screen, the first one again at the end`);
  check((await alive(page)) <= 6, `${mode}: ${await alive(page)} viewers are kept`);
  if (mode === "scroll") {
    const at = () => page.evaluate(() => [scrollY, document.querySelector("bone-atlas").viewer.camera.position.z]);
    const [y, z] = await at();
    await page.mouse.move(450, 200);
    await page.mouse.wheel(0, 200);
    await page.waitForTimeout(500);
    const [y1, z1] = await at();
    check(y1 > y && Math.abs(z1 - z) < 0.01, "scroll: the wheel over the picture scrolls the page");
  }
  if (mode === "scroll") {
    check(!stills.length, "scroll: the pictures for printing are not loaded on screen");
    await page.pdf();
    check(new Set(stills).size === CASES.length, `scroll: a PDF gets the pictures (${new Set(stills).size} of ${CASES.length})`);
  }
  check(!errors.length, `${mode}: no errors ${errors.slice(0, 2).join(" / ")}`);
  await page.close();
}
// ネットワークのない所で、書き出したファイルをそのまま開く (file://)
const pack = mkdtempSync(join(tmpdir(), "bone-atlas-"));
execFileSync(process.execPath, [join(root, "tools/cdn.mjs"), "--pack", pack, "plif"]);
writeFileSync(join(pack, "index.html"), '<!doctype html><script src="data.js"></script><script src="bone-atlas.js"></script><bone-atlas case="plif" phase="after"></bone-atlas>');
{
  const page = await browser.newPage();
  await page.route("http*://**", (r) => r.abort());
  await page.goto(pathToFileURL(join(pack, "index.html")).href);
  check((await drawn(page, 0)) && (await page.evaluate(() => window.BoneAtlas.SCENARIOS.length > 0)), "offline: the packed files work when the page is opened as a file");
}
await browser.close();

const plain = await chromium.launch({ args: ["--disable-3d-apis"] });
const page = await plain.newPage();
await page.route("https://**", (r) => r.abort());
await page.goto(`${base}/deck.html`);
check(await page.waitForFunction(() => /WebGL/.test(document.querySelector("bone-atlas").shadowRoot?.getElementById("label").textContent ?? ""), null, { timeout: 20_000 }).then(() => true, () => false), "without WebGL it says why");
await plain.close();
server.close();
if (bad.length) process.exitCode = 1;
