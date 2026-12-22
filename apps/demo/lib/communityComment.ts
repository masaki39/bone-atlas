import type { NewComment } from "./comments";

/**
 * 誰でも書けるコメント: GitHub の Issue のフォーム (.github/ISSUE_TEMPLATE/comment.yml) を、開いている画面の URL を入れて開く。
 * 投稿者は GitHub が確かめる。本文は誰でも書けるので、読むときは形の合うものだけを取り出す。
 */
const FORM = "https://github.com/masaki39/bone-atlas/issues/new";
/** GitHub が受け付ける URL の長さ (約 8 KB) より少し短く */
const MAX_URL = 7500;

export interface CommentForm {
  url: string;
  /** 長すぎて URL に入らず、本文を貼り付けてもらう必要があるか */
  paste: boolean;
}

export function commentForm(origin: string, { page, target, body, phase, view }: NewComment): CommentForm {
  const at = new URL(page === "/cases" && target ? `/cases/${target}` : page, origin);
  if (page !== "/cases" && target) at.searchParams.set("target", target);
  if (phase) at.searchParams.set("phase", phase);
  if (view) at.searchParams.set("view", view);
  const fields = { template: "comment.yml", title: `[${target || "general"}] `, page: at.href };
  const url = `${FORM}?${new URLSearchParams({ ...fields, comment: body })}`;
  return url.length <= MAX_URL ? { url, paste: false } : { url: `${FORM}?${new URLSearchParams(fields)}`, paste: true };
}

/** フォームから作られた Issue の本文を読む。 */
export function parseCommunityBody(text: string): NewComment {
  const m = /^\s*### Page\s*\n+([^\n]*)\n+### Comment\s*\n+([\s\S]*)$/.exec(text);
  if (!m) return { page: "/", target: "", body: text.trim() };
  return { ...parsePage(m[1].trim()), body: m[2].trim() };
}

function parsePage(href: string): Omit<NewComment, "body"> {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return { page: "/", target: "" };
  }
  const param = (name: string, ok: RegExp) => {
    const v = url.searchParams.get(name);
    return v && ok.test(v) ? v : undefined;
  };
  const id = /^\/cases\/([\w-]+)$/.exec(url.pathname)?.[1];
  if (id) {
    const phase = param("phase", /^(before|after|\d{1,2}(\.\d)?)$/);
    const view = param("view", /^[a-z]{1,12}$/);
    const label = [phase && /^\d/.test(phase) ? `${phase}%` : phase, view].filter(Boolean).join(" · ");
    return { page: "/cases", target: id, ...(phase && { phase }), ...(view && { view }), ...(label && { label }) };
  }
  if (url.pathname === "/editor") return { page: "/editor", target: param("target", /^[\w-]+$/) ?? "" };
  return { page: "/", target: "" };
}
