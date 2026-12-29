import { scenarioRecord, type Scenario } from "bone-atlas";
import { Icon } from "@/components/Icon";
import { useLocale } from "@/lib/i18n";
import { slidesFile } from "@/lib/media";

/** 一覧の行の「保存」で開く、その症例のファイル (作ってあるものをそのまま取る。見ている向きで保存するのは症例ページの「保存」) */
export function CaseFiles({ s, id }: { s: Scenario; id: string }) {
  const { locale, t } = useLocale();
  const { stages } = scenarioRecord(s);
  const base = `/media/${s.id}`;
  const ja = locale === "ja" ? ".ja" : "";
  const save = (file: string) => ({ href: `${base}/${file}`, download: `${s.id}-${file}` });
  return (
    <div className="case-files" id={id}>
      <a className="save-link" href={`${base}/${slidesFile(locale)}`} download><Icon name="slides" /> {t("Slides (PowerPoint)", "スライド (PowerPoint)")}</a>
      <a className="save-link" {...save(`all${ja}.png`)}><Icon name="sheet" /> {t("All stages in one picture", "全段階を 1 枚にした画像")}</a>
      <a className="save-link" {...save(`animation${ja}.mp4`)}><Icon name="video" /> {t("Video", "動画")}</a>
      <details>
        <summary>{t(`Pictures of each stage (${stages.length})`, `段階ごとの画像 (${stages.length})`)}</summary>
        <ol>
          {stages.map((x) => (
            <li key={x.phase}>
              {(x.step ?? x.label)[locale]}
              <span>
                <a {...save(`${x.phase}${ja}.png`)}>{t("dark background", "黒い背景")}</a>{" · "}
                <a {...save(`${x.phase}-clear${ja}.png`)}>{t("transparent", "背景なし")}</a>
              </span>
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}
