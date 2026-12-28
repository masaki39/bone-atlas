import type { Metadata } from "next";
import { SCENARIOS } from "bone-atlas";
import { CaseIndex } from "@/components/CaseIndex";
import { CodeBlock } from "@/components/CodeBlock";
import { DATA_INDEX, DATA_PAGE, DATA_SEARCH, dataPath } from "@/lib/caseUrl";
import { CASE_FIELDS, ENTRY_FIELDS } from "@/lib/dataFields";
import { Rich, T } from "@/lib/i18n";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Case data (JSON) | 症例のデータ (JSON)",
  description: "Every case as JSON: names, teaching points, stages, pictures, measurements and references, in English and Japanese. すべての症例の名前・要点・段階・画像・計測値・文献を、英語と日本語の JSON で。",
  alternates: { canonical: DATA_PAGE },
};

const SAMPLE = "pso";

export default function DataPage() {
  return (
    <div className="doc">
      <h1><T en="Case data (JSON)" ja="症例のデータ (JSON)" /></h1>
      <p>
        <T
          en="Every case can be read by a program or an AI as JSON: no key, from any site, in English and Japanese. The text and pictures are CC BY 4.0."
          ja="どの症例も、プログラムや AI が JSON で読めます。鍵は要らず、どのサイトからも使えます。英語と日本語の両方が入っています。文章と画像は CC BY 4.0 です。"
        />
      </p>
      <ul>
        <li><a href={dataPath(SAMPLE)}><code>{dataPath("<id>")}</code></a> <T en="one case, with everything below (the link opens the PSO)" ja="1 つの症例。下の項目がすべて入る (リンクは PSO の例)" /></li>
        <li><a href={`${DATA_SEARCH}?q=PLIF`}><code>{DATA_SEARCH}?q=PLIF</code></a> <T en="search, in English or Japanese" ja="検索 (英語でも日本語でもよい)" /></li>
        <li><a href={DATA_INDEX}><code>{DATA_INDEX}</code></a> <T en={`all ${SCENARIOS.length} cases (large), each with`} ja={`全 ${SCENARIOS.length} 件の一覧 (大きい)。1 件ごとの項目:`} /> {Object.keys(ENTRY_FIELDS).map((k, i) => <span key={k}>{i > 0 && ", "}<code>{k}</code></span>)}</li>
      </ul>
      <CodeBlock code={`const pso = await (await fetch("${SITE}${dataPath(SAMPLE)}")).json();\npso.name.en;            // name (pso.name.ja in Japanese)\npso.points.en;          // teaching points\npso.stages[0].image.en; // picture of the first stage`} />

      <h2><T en="Fields of a case" ja="症例の項目" /></h2>
      <p>
        <T
          en="What differs by language comes as { en, ja }. The names and meanings of the fields do not change; new ones may be added."
          ja="言語で変わるものは { en, ja } の形です。項目の名前と意味は変えません (増えることはあります)。"
        />
      </p>
      <dl className="fields">
        {Object.entries(CASE_FIELDS).map(([name, { en, ja }]) => (
          <div key={name}>
            <dt><code>{name}</code></dt>
            <dd><Rich en={en} ja={ja} /></dd>
          </div>
        ))}
      </dl>

      <h2><T en="JSON of every case" ja="症例ごとの JSON" /></h2>
      <CaseIndex to="data" />
    </div>
  );
}
