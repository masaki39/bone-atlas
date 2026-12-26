import type { Metadata } from "next";
import Link from "next/link";
import { SCENARIOS } from "bone-atlas";
import { CaseIndex } from "@/components/CaseIndex";
import { CodeBlock } from "@/components/CodeBlock";
import { JsonLd } from "@/components/JsonLd";
import { casePath } from "@/lib/caseUrl";
import { embedCode } from "@/lib/cases";
import { T } from "@/lib/i18n";
import { REPO_URL, SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SAMPLES = ["plif", "reverse-shoulder-arthroplasty", "hallux-valgus-osteotomy"].filter((id) => SCENARIOS.some((s) => s.id === id));

export default function Home() {
  return (
    <div className="doc">
      <JsonLd data={{ "@type": "WebSite", name: "bone-atlas", url: SITE, inLanguage: ["en", "ja"], sameAs: REPO_URL, description: "3D animations of orthopaedic disease and surgery for teaching and slides" }} />
      <h1><T en="Orthopaedic disease and surgery in 3D" ja={"整形外科の疾患と手術を 3D\u00a0で"} /></h1>
      <p>
        <T
          en={`${SCENARIOS.length} diseases, injuries and operations that move from before to after, for teaching and slides. Free to use.`}
          ja={`疾患・外傷・手術 ${SCENARIOS.length} 件が、前の状態から後の状態へ動きます。教育とスライド用で、無料で使えます。`}
        />
      </p>
      <p><Link className="button primary" href="/cases"><T en="See the cases" ja="症例を見る" /></Link></p>
      <ul className="samples">
        {SAMPLES.map((id) => {
          const { en, ja } = SCENARIOS.find((s) => s.id === id)!.text;
          return (
            <li key={id}>
              <a href={casePath(id)}>
                <img src={`/og/${id}.jpg`} alt="" width={1200} height={630} />
                <T en={en.name} ja={ja.name} />
              </a>
            </li>
          );
        })}
      </ul>

      <h2><T en="Give the URL to an AI agent" ja="URL を AI エージェントに渡す" /></h2>
      <p>
        <T
          en="An agent such as Claude can put any case on your web page or PowerPoint slides from the URL alone, as a 3D view, pictures or a video. For example:"
          ja="Claude などのエージェントは、URL だけで症例を Web ページや PowerPoint に載せられます (動かせる 3D、画像、動画)。頼み方の例:"
        />
      </p>
      <CodeBlock code={`Read ${SITE}/llms.txt and make a PowerPoint slide that explains a PSO.`} ja={`${SITE}/llms.txt を読んで、PSO を説明する PowerPoint のスライドを作って。`} />
      <p><T en="By hand, this is all it takes:" ja="自分で書くなら、これだけです。" /></p>
      <CodeBlock code={embedCode("pso")} />
      <p className="small"><a href={REPO_URL}>GitHub</a> · <a href="/llms.txt">llms.txt</a></p>

      <h2><T en="Developed by AI: there may be mistakes" ja="AI が開発しているため、誤りがあるかもしれません" /></h2>
      <p>
        <T
          en="The models and the text are made by AI and are corrected from comments. If something looks wrong, please leave a comment on that case. Values without a source are marked as estimates. This is a schematic for teaching, not for diagnosis or surgical planning."
          ja="モデルも文章も AI が作り、コメントを参考に直しています。おかしいと思ったら、その症例にコメントしてください。出典のない数値は「推定値」と示しています。教育用の模式図で、診断や手術計画には使えません。"
        />
      </p>

      <h2><T en="All cases" ja="症例の一覧" /></h2>
      <CaseIndex />
    </div>
  );
}
