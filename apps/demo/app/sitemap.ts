import type { MetadataRoute } from "next";
import { SCENARIOS } from "bone-atlas";
import { casePath } from "@/lib/caseUrl";
import { ogImage } from "@/lib/cases";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, priority: 1 },
    { url: `${SITE}/cases`, priority: 0.8 },
    ...SCENARIOS.map(({ id }) => ({ url: SITE + casePath(id), images: [SITE + ogImage(id).url] })),
  ];
}
