"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n";

/** コピーボタンの付いたコード。ja を書くと、日本語表示のときの文面になる。 */
export function CodeBlock({ code, ja = code, small }: { code: string; ja?: string; small?: boolean }) {
  const { t } = useLocale();
  const text = t(code, ja);
  const pre = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<"copied" | "selected" | null>(null);
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(null), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      // クリップボードを使えないときは、手でコピーできるように選択しておく
      if (pre.current) window.getSelection()?.selectAllChildren(pre.current);
      setState("selected");
    }
  };

  return (
    <div className="codeblock">
      <pre ref={pre} className={small ? "code small" : "code"}>{text}</pre>
      <button onClick={copy} aria-live="polite">
        {state === "copied" ? t("Copied", "コピーしました") : state === "selected" ? t("Selected", "選択しました") : t("Copy", "コピー")}
      </button>
    </div>
  );
}
