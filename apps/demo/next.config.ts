import type { NextConfig } from "next";
import path from "node:path";

const root = path.join(import.meta.dirname, "../..");

const config: NextConfig = {
  transpilePackages: ["bone-atlas"],
  turbopack: { root },
  // 実行時に読む assets/ を Vercel の関数に含める
  outputFileTracingRoot: root,
  outputFileTracingIncludes: {
    "/atlas/[...path]": ["../../assets/*.json", "../../assets/models/*.glb"],
    "/media/[id]/[file]": ["../../docs/sources.md", "../../docs/sources.en.json"],
    "/api/landmarks": ["../../assets/landmarks.manual.json"],
  },
};

export default config;
