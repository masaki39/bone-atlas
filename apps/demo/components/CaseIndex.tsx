import { CATEGORY_NAME, groupByRegion, REGION_NAME, TOPIC_NAME } from "bone-atlas";
import { casePath, dataPath } from "@/lib/caseUrl";
import { T } from "@/lib/i18n";

/** すべての症例へのリンク (検索エンジンと、JavaScript を動かさない読み手のためにも、閉じた中身を HTML に入れておく)。to="data" なら、それぞれの JSON へつなぐ。 */
export function CaseIndex({ to = "page" }: { to?: "page" | "data" }) {
  return (
    <div className="case-index">
      {groupByRegion().map(({ region, groups, count }) => (
        <details key={region}>
          <summary>
            <T en={REGION_NAME.en[region]} ja={REGION_NAME.ja[region]} /> <small className="muted">{count}</small>
          </summary>
          <div className="columns">
            {groups.map(({ category, topic, scenarios }) => (
              <section key={`${category}-${topic}`}>
                <h3>
                  <T en={CATEGORY_NAME.en[category]} ja={CATEGORY_NAME.ja[category]} />
                  {topic && category !== "trauma" && <> · <T en={TOPIC_NAME.en[topic]} ja={TOPIC_NAME.ja[topic]} /></>}
                </h3>
                <ul>
                  {scenarios.map((s) => (
                    <li key={s.id}>
                      <a href={to === "data" ? dataPath(s.id) : casePath(s.id)}><T en={s.text.en.name} ja={s.text.ja.name} /></a>
                      {s.classification && <b className="mark"><T en="Types" ja="分類" /></b>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
