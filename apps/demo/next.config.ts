import type { NextConfig } from "next";
import path from "node:path";

const root = path.join(import.meta.dirname, "../..");

const config: NextConfig = {
  transpilePackages: ["bone-atlas"],
  turbopack: { root },
  // 前にあったスライド素材集のページ (2026-12-28 の 1 日だけ)。?q= はそのまま渡る
  redirects: async () => [{ source: "/slides", destination: "/cases?list=1", permanent: true }],
  // 実行時に読む assets/ を Vercel の関数に含める
  outputFileTracingRoot: root,
  outputFileTracingIncludes: {
    "/atlas/[...path]": ["../../assets/*.json", "../../assets/models/*.glb"],
    "/media/[id]/[file]": ["../../docs/sources.md", "../../docs/sources.en.json"],
    "/api/landmarks": ["../../assets/landmarks.manual.json"],
  },
};

export default config;
