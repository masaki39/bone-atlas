// リポジトリの assets/ (モデルと manifest) をパッケージに同梱する
import { cpSync, existsSync, rmSync } from "node:fs";

const src = new URL("../../../assets/", import.meta.url);
const dst = new URL("../assets/", import.meta.url);
rmSync(dst, { recursive: true, force: true });
cpSync(new URL("models/", src), new URL("models/", dst), { recursive: true });
cpSync(new URL("manifest.json", src), new URL("manifest.json", dst));
if (existsSync(new URL("landmarks.manual.json", src))) cpSync(new URL("landmarks.manual.json", src), new URL("landmarks.manual.json", dst));
console.log("copied assets");
