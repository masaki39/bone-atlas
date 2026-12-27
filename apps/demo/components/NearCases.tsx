"use client";

import { useEffect, useState } from "react";
import type { Scenario } from "bone-atlas";
import { casePath } from "@/lib/caseUrl";
import { useLocale } from "@/lib/i18n";

/** 開こうとした URL の症例 ID に近い症例。症例のデータは大きいので、要るときだけ読む */
export function NearCases() {
  const { locale, t } = useLocale();
  const [near, setNear] = useState<Scenario[]>([]);
  useEffect(() => {
    let live = true;
    const id = /^\/(?:cases|data\/cases|media)\/([^/]+)/.exec(window.location.pathname)?.[1].replace(/\.json$/, "");
    if (id) import("@/lib/nearCases").then(({ nearCases }) => live && setNear(nearCases(id))).catch(() => {});
    return () => void (live = false);
  }, []);
  if (!near.length) return null;
  return (
    <>
      <h2>{t("Did you mean one of these?", "近い症例")}</h2>
      <ul>
        {near.map((s) => (
          <li key={s.id}><a href={casePath(s.id)}>{s.text[locale].name}</a></li>
        ))}
      </ul>
    </>
  );
}
