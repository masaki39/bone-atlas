import type { Metadata } from "next";
import { Suspense } from "react";
import { SCENARIO_BY_ID, SCENARIOS } from "bone-atlas";
import { Cases } from "@/components/Cases";
import { JsonLd } from "@/components/JsonLd";
import { casePath } from "@/lib/caseUrl";
import { caseTitle, embedCode, ogImage } from "@/lib/cases";
import { dataPath } from "@/lib/caseData";
import { SITE } from "@/lib/site";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => SCENARIOS.map((s) => ({ id: s.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = SCENARIO_BY_ID[id];
  const title = caseTitle(s);
  const description = `${s.text.en.summary} ${s.text.ja.summary}`;
  return {
    title,
    description,
    alternates: { canonical: casePath(id), types: { "application/json": dataPath(id) } },
    openGraph: { title, description, url: casePath(id), siteName: "bone-atlas", type: "article", images: [{ ...ogImage(id), alt: s.text.en.name }] },
  };
}

/** 画面は端末側で作る。HTML には検索エンジンや AI エージェントが読めるように、説明を英日で入れておく。 */
export default async function CasePage({ params }: Props) {
  const { id } = await params;
  const { en, ja } = SCENARIO_BY_ID[id].text;
  const url = SITE + casePath(id);
  const crumbs = [["bone-atlas", SITE], ["Cases", `${SITE}/cases`], [en.name, url]];
  return (
    <>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }} />
      <JsonLd
        data={{
          "@type": "LearningResource",
          name: en.name,
          alternateName: ja.name,
          description: en.summary,
          url,
          image: SITE + ogImage(id).url,
          inLanguage: ["en", "ja"],
          learningResourceType: "3D animation",
          isAccessibleForFree: true,
          license: "https://creativecommons.org/licenses/by/4.0/",
          isPartOf: { "@type": "WebSite", name: "bone-atlas", url: SITE },
        }}
      />
      <Suspense
        fallback={
          <article className="doc">
            <h1>{en.name}</h1>
            {[en, ja].map((x) => (
              <section key={x.name} lang={x === en ? "en" : "ja"}>
                <h2>{x.name}</h2>
                <p>{x.summary}</p>
                <ul>
                  {x.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
                {x.assumptions && (
                  <>
                    <h3>{x === en ? "Estimated values (no source)" : "推定値 (出典なし)"}</h3>
                    <ul>
                      {x.assumptions.map((p) => <li key={p}>{p}</li>)}
                    </ul>
                </>
              )}
            </section>
          ))}
          <pre className="code">{embedCode(id)}</pre>
          <a href={dataPath(id)}>JSON</a> <a href="/llms.txt">llms.txt</a>
        </article>
      }
    >
      <Cases />
    </Suspense>
    </>
  );
}
