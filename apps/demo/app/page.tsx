"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";

const PAGES = [
  { href: "/cases", en: ["Diseases & operations", "51 scenarios — spondylolisthesis, herniation, OPLL, fractures, scoliosis; PLIF, LLIF, PSO, ACDF, laminoplasty… animated from before to after with live measurements."], ja: ["疾患・術式", "すべり症・ヘルニア・OPLL・骨折・側弯、PLIF・LLIF・PSO・ACDF・椎弓形成など 51 シナリオ。前 → 後へ動き、計測値もその場で変わる。"] },
  { href: "/viewer", en: ["Viewer", "Show bones and landmarks, and check the measurements."], ja: ["ビューア", "骨とランドマークを表示し、角度の計測値を確認する。"] },
  { href: "/pelvic-tilt", en: ["Pelvic tilt and PI / PT / SS", "Tilt the pelvis about the hip axis: PI stays constant while PT and SS trade places."], ja: ["骨盤傾斜と PI / PT / SS", "骨盤を股関節軸まわりに傾けて、PI が一定で PT と SS が入れ替わることを示すスライド。"] },
  { href: "/spine", en: ["Sagittal alignment lab", "Move the lumbar, thoracic and cervical curves and the pelvis; watch SVA, SRS-Schwab modifiers and the GAP score change, with and without compensation."], ja: ["矢状面アライメントの実験", "腰椎・胸椎・頸椎の弯曲と骨盤を動かし、SVA・SRS-Schwab・GAP スコアの変化を見る。骨盤の代償の有無も比べられる。"] },
  { href: "/editor", en: ["Landmark editor", "Click to correct automatically placed landmarks and save them to assets/landmarks.manual.json."], ja: ["ランドマーク編集", "自動推定したランドマークをクリックで修正し、assets/landmarks.manual.json に保存する。"] },
];

export default function Home() {
  const { locale, t } = useLocale();
  return (
    <div className="home">
      <h1>bone-atlas</h1>
      <p>{t("3D bone models with anatomical landmarks, for teaching spine and pelvis.", "骨の3Dモデルと解剖学的ランドマークのライブラリ。教材・スライド用。")}</p>
      <ul className="cards">
        {PAGES.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>
              <h2>{p[locale][0]}</h2>
              <p>{p[locale][1]}</p>
            </Link>
          </li>
        ))}
      </ul>
      <p className="muted">{t("For education only — not for diagnosis or surgical planning.", "教育用。診断や手術計画には使えない。")}</p>
    </div>
  );
}
