import { GENERAL_PAGE, type NewComment, type ReviewComment } from "@/lib/comments";
import { casePath } from "@/lib/caseUrl";
import { SITE } from "@/lib/site";
import { github, GitHubError } from "./github";

/** レビューコメントの Issue に付けるラベル。クラウドの Claude は `gh issue list --label review-comment` で読む。 */
const LABEL = "review-comment";
const META = /^<!-- bone-atlas (\{.*?\}) -->\n+/;
/** 本文の終わりに付ける、同じ画面を開くリンク */
const LINK = /\n+---\n\[[^\n]*\]\([^\n]*\)\s*$/;

interface Issue {
  number: number;
  state: "open" | "closed";
  body: string | null;
  created_at: string;
  labels: { name: string }[];
  pull_request?: unknown;
}

function toComment(i: Issue): ReviewComment {
  const text = (i.body ?? "").replace(/\r\n/g, "\n");
  let meta: Partial<NewComment> = {};
  try {
    meta = JSON.parse(META.exec(text)?.[1] ?? "{}");
  } catch {
    // 手で書き換えられた Issue
  }
  return {
    id: i.number,
    page: meta.page ?? "",
    target: meta.target ?? "",
    phase: meta.phase,
    view: meta.view,
    label: meta.label,
    body: text.replace(META, "").replace(LINK, ""),
    createdAt: i.created_at,
    done: i.state === "closed",
  };
}

export async function listIssues(): Promise<ReviewComment[]> {
  const out: ReviewComment[] = [];
  for (let page = 1; ; page++) {
    const batch = await github<Issue[]>(`/issues?labels=${LABEL}&state=all&sort=created&direction=asc&per_page=100&page=${page}`);
    out.push(...batch.filter((i) => !i.pull_request).map(toComment));
    if (batch.length < 100) return out;
  }
}

export async function addIssue({ body, ...meta }: NewComment): Promise<ReviewComment> {
  const first = body.split("\n")[0];
  const link = meta.label ? `\n\n---\n[${meta.label}](${SITE}${casePath(meta.target)}?${new URLSearchParams({ phase: meta.phase ?? "", view: meta.view ?? "" })})` : "";
  return toComment(
    await github<Issue>("/issues", "POST", {
      title: `[${meta.target || (meta.page === GENERAL_PAGE ? "general" : meta.page)}] ${first.length > 60 ? `${first.slice(0, 60)}…` : first}`,
      body: `<!-- bone-atlas ${JSON.stringify(meta)} -->\n\n${body}${link}`,
      labels: [LABEL],
    }),
  );
}

export async function setIssueDone(id: number, done: boolean): Promise<ReviewComment> {
  const issue = await github<Issue>(`/issues/${id}`);
  // ほかの Issue や PR は触らない
  if (issue.pull_request || !issue.labels.some((l) => l.name === LABEL)) throw new GitHubError(404, "not a review comment");
  return toComment(await github<Issue>(`/issues/${id}`, "PATCH", { state: done ? "closed" : "open" }));
}
