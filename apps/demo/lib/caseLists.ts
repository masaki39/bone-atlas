import { CATEGORY_NAME, groupByRegion, REGION_NAME, type RegionGroup, TOPIC_NAME } from "bone-atlas";

// AI エージェント向けの症例の一覧 (/llms.txt と /llms/<部位>.txt)。取りに来る側が長い文章を途中で切ることがあるので、1 行を短くする

export const REGION_LISTS = groupByRegion();
export const regionListPath = (region: string) => `/llms/${region}.txt`;
export const regionTitle = (g: RegionGroup) => REGION_NAME.en[g.region];

/** 1 行に 1 症例。ja を付けると日本語の名前も書く */
export const caseLines = (g: RegionGroup, level: string, ja = false): string =>
  g.groups
    .map(({ category, topic, scenarios }) =>
      [
        `${level} ${regionTitle(g)}: ${CATEGORY_NAME.en[category]}${topic ? `, ${TOPIC_NAME.en[topic]}` : ""}`,
        "",
        ...scenarios.map((s) => `- \`${s.id}\`: ${s.text.en.name}${ja ? ` / ${s.text.ja.name}` : ""}`),
        "",
      ].join("\n"),
    )
    .join("\n");
