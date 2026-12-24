import { CATEGORY_NAME, groupByRegion, SCENARIOS, type RegionGroup, type Scenario } from "bone-atlas";

export type Region = Scenario["region"];
export type Category = Scenario["category"];

/** シナリオにある種類だけを、決まった順に。 */
export const CATEGORIES = (Object.keys(CATEGORY_NAME.en) as Category[]).filter((c) => SCENARIOS.some((s) => s.category === c));

/** 一覧に並ぶ順の ID。 */
export const orderOf = (groups: RegionGroup[]): string[] => groups.flatMap((r) => r.groups.flatMap((g) => g.scenarios.map((s) => s.id)));
export const ALL_CASE_IDS = orderOf(groupByRegion());
