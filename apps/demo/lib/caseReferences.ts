import { readFileSync } from "node:fs";
import path from "node:path";
import citations from "@/lib/citations.json";
import { parseReferences, type Reference } from "@/lib/references";

const doc = (name: string) => readFileSync(path.join(process.cwd(), "../../docs", name), "utf8");
let references: Map<string, Reference[]> | undefined;

/** 文献と照らした記録 (docs/sources.md と英訳)。公開後に動く処理から使うときは、next.config.ts で docs の 2 つのファイルを含める */
export const referencesOf = (id: string): Reference[] =>
  (references ??= parseReferences(doc("sources.md"), citations, JSON.parse(doc("sources.en.json")))).get(id) ?? [];
