"use client";

import { useRef, useState } from "react";
import { Comments } from "@/components/Comments";
import { GENERAL_PAGE } from "@/lib/comments";
import { useLocale } from "@/lib/i18n";
import { useComments } from "@/lib/useComments";

/** 特定の症例や骨に結び付かないコメント (仕組みへの意見、新しい症例の要望など)。どのページの上部からも開ける。 */
export function GeneralComments() {
  const { t } = useLocale();
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button
        className="general-comment"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        {t("General comment", "全体へのコメント")}
      </button>
      <dialog ref={dialog} className="help" aria-labelledby="general-title" onClose={() => setOpened(false)} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <h2 id="general-title">{t("General comment", "全体へのコメント")}</h2>
          <p className="muted small">
            {t("Anything not tied to one case or landmark: the library as a whole, how it works, or cases you would like added.", "特定の症例やランドマークに限らないこと。ライブラリ全体や仕組みへの意見、追加してほしい症例など。")}
          </p>
          {opened && <Body />}
          <button onClick={() => dialog.current?.close()}>{t("Close", "閉じる")}</button>
        </div>
      </dialog>
    </>
  );
}

/** 開いたときに読み込む (閉じている間は通信しない) */
function Body() {
  const { t } = useLocale();
  return <Comments page={GENERAL_PAGE} comments={useComments()} placeholder={t("What would you like changed or added?", "変えてほしいこと・足してほしいことを書く")} />;
}
