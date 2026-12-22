/** 検索エンジン向けの構造化データ (schema.org)。`<` は script を閉じられないように置き換える。 */
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />
);
