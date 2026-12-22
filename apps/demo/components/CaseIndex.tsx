import { CATEGORY_NAME, groupScenarios, TOPIC_NAME } from "bone-atlas";
import { casePath } from "@/lib/caseUrl";
import { T } from "@/lib/i18n";

/** すべての症例へのリンク (検索エンジンと、JavaScript を動かさない読み手のため)。 */
export function CaseIndex() {
  return (
    <div className="case-index">
      {groupScenarios().map(({ category, topic, scenarios }) => (
        <section key={`${category}-${topic}`}>
          <h3>
            <T en={CATEGORY_NAME.en[category]} ja={CATEGORY_NAME.ja[category]} />
            {topic && <> · <T en={TOPIC_NAME.en[topic]} ja={TOPIC_NAME.ja[topic]} /></>}
          </h3>
          <ul>
            {scenarios.map((s) => (
              <li key={s.id}>
                <a href={casePath(s.id)}><T en={s.text.en.name} ja={s.text.ja.name} /></a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
