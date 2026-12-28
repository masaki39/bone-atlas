import type { Metadata } from "next";
import Link from "next/link";
import { SCENARIO_BY_ID, SCENARIOS } from "bone-atlas";
import { CaseIndex } from "@/components/CaseIndex";
import { CodeBlock } from "@/components/CodeBlock";
import { JsonLd } from "@/components/JsonLd";
import { casePath, DATA_PAGE, dataPath, SLIDES_PAGE } from "@/lib/caseUrl";
import { embedCode } from "@/lib/cases";
import { T } from "@/lib/i18n";
import { CC_BY, creditText, REPO_URL, SITE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SAMPLES = ["plif", "reverse-shoulder-arthroplasty", "hallux-valgus-osteotomy"].filter((id) => SCENARIOS.some((s) => s.id === id));

export default function Home() {
  return (
    <div className="doc">
      <JsonLd data={{ "@type": "WebSite", name: SITE_NAME, url: SITE, inLanguage: ["en", "ja"], sameAs: REPO_URL, description: "3D animations of orthopaedic disease and surgery for teaching and slides" }} />
      <h1><T en="Orthopaedic disease and surgery in 3D" ja={"整形外科の疾患と手術を 3D\u00a0で"} /></h1>
      <p>
        <T
          en={`${SCENARIOS.length} diseases, injuries and operations that move from before to after, for teaching and slides.`}
          ja={`疾患・外傷・手術 ${SCENARIOS.length} 件が、前の状態から後の状態へ動きます。教育とスライド用です。`}
        />
      </p>
      <p>
        <T en="Text, pictures and videos are CC BY 4.0, the code is MIT: use them in slides, handouts and papers with a credit line." ja="文章・画像・動画は CC BY 4.0、コードは MIT です。クレジットを添えれば、スライド・配布資料・論文に使えます。" />{" "}
        <a href="#license"><T en="How to credit" ja="クレジットの書き方" /></a>
      </p>
      <p><Link className="button primary" href="/cases"><T en="See the cases" ja="症例を見る" /></Link>{" "}<Link className="button" href={SLIDES_PAGE}><T en="Download for slides" ja="スライド素材をダウンロード" /></Link></p>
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

      <h2><T en="Read a case as data (JSON)" ja="症例をデータ (JSON) で読む" /></h2>
      <p>
        <T
          en="Names, teaching points, stages, pictures, measurements and references of each case are also there as JSON, in English and Japanese. For example:"
          ja="どの症例も、名前・要点・段階・画像・計測値・文献を JSON で読めます (英語と日本語)。例:"
        />{" "}
        {SAMPLES.map((id, i) => <span key={id}>{i > 0 && ", "}<a href={dataPath(id)}>{id}.json</a></span>)}
      </p>
      <p><Link href={DATA_PAGE}><T en={`What each field means, and the JSON of all ${SCENARIOS.length} cases`} ja={`項目の説明と、全 ${SCENARIOS.length} 件の JSON`} /></Link></p>
      <p className="small"><a href={REPO_URL}>GitHub</a> · <a href="/llms.txt">llms.txt</a></p>

      <h2 id="license"><T en="License and credit" ja="ライセンスとクレジット" /></h2>
      <ul>
        <li><T en="Text of the cases, pictures and videos: " ja="症例の文章・画像・動画: " /><a href={CC_BY}>CC BY 4.0</a> <T en="(also for commercial use; say so if you changed them)" ja="(商用も可。手を加えたら、そのことも書く)" /></li>
        <li><T en="Code: " ja="コード: " /><a href={`${REPO_URL}/blob/main/LICENSE`}>MIT</a></li>
        <li><T en="Bone models: BodyParts3D, " ja="骨のモデル: BodyParts3D、" /><a href={CC_BY}>CC BY 4.0</a></li>
      </ul>
      <p><T en="Example of a credit line, for a slide or under a figure. Each case page can copy its own (Save > Copy the credit line), and downloaded pictures and videos already carry one:" ja="スライドや図の下に添えるクレジットの例です。症例ごとの文は、症例ページの「保存」→「クレジット文をコピー」で取れます。ダウンロードした画像と動画には、はじめから入っています。" /></p>
      <CodeBlock code={creditText(SCENARIO_BY_ID.pso.text.en.name, SITE + casePath("pso"))} ja={creditText(SCENARIO_BY_ID.pso.text.ja.name, SITE + casePath("pso"))} />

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
