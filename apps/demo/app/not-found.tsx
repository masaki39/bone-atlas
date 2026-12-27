import type { Metadata } from "next";
import { NearCases } from "@/components/NearCases";
import { DATA_INDEX } from "@/lib/caseUrl";
import { T } from "@/lib/i18n";

export const metadata: Metadata = { title: "Page not found | ページが見つかりません" };

export default function NotFound() {
  return (
    <div className="doc">
      <h1><T en="This page does not exist" ja="このページはありません" /></h1>
      <p>
        <T
          en="The address may be mistyped, or a case may have another ID."
          ja="URL が違うか、症例の ID が違うようです。"
        />
      </p>
      <NearCases />
      <p><a className="button primary" href="/cases"><T en="See all cases" ja="症例の一覧を見る" /></a></p>
      <p className="muted small">
        <T en="For AI agents and programs, every case ID is listed in " ja="AI エージェントやプログラム向けに、すべての症例の ID は次のファイルにあります: " />
        <a href={DATA_INDEX}>{DATA_INDEX}</a> · <a href="/llms.txt">/llms.txt</a>
      </p>
    </div>
  );
}
