import { GENERAL_PAGE, type NewComment, type ReviewComment } from "@/lib/comments";
import { casePath } from "@/lib/caseUrl";
import { parseCommunityBody } from "@/lib/communityComment";
import { SITE } from "@/lib/site";
import { github, GitHubError } from "./github";

/** 作者が合言葉で書いたコメント。クラウドの Claude は `gh issue list --label review-comment` で読む。 */
const LABEL = "review-comment";
/** 誰でも GitHub のフォームから書けるコメント。ラベルはフォームが付ける。 */
const COMMUNITY = "community-comment";
const META = /^<!-- bone-atlas (\{.*?\}) -->\n+/;
/** 本文の終わりに付ける、同じ画面を開くリンク */
const LINK = /\n+---\n\[[^\n]*\]\([^\n]*\)\s*$/;

interface Issue {
  number: number;
  state: "open" | "closed";
  state_reason?: string | null;
  user: { login: string } | null;
  author_association: string;
  body: string | null;
  created_at: string;
  labels: { name: string }[];
  pull_request?: unknown;
}

const has = (i: Issue, label: string) => i.labels.some((l) => l.name === label);

function toComment(i: Issue): ReviewComment {
  const text = (i.body ?? "").replace(/\r\n/g, "\n");
  const common = {
    id: i.number,
    createdAt: i.created_at,
    done: i.state === "closed",
    author: i.user?.login,
    // 本文に何と書いてあっても、GitHub が確かめた投稿者だけで決める
    owner: i.author_association === "OWNER",
  };
  if (!has(i, LABEL)) return { ...parseCommunityBody(text), ...common };
  let meta: Partial<NewComment> = {};
  try {
    meta = JSON.parse(META.exec(text)?.[1] ?? "{}");
  } catch {
    // 手で書き換えられた Issue
  }
  return {
    ...common,
    page: meta.page ?? "",
    target: meta.target ?? "",
    phase: meta.phase,
    view: meta.view,
    label: meta.label,
    body: text.replace(META, "").replace(LINK, ""),
  };
}

/** 荒らしなどを「対応しない (not planned)」で閉じると、サイトから消える。 */
const hidden = (i: Issue) => i.author_association !== "OWNER" && i.state === "closed" && i.state_reason === "not_planned";

export async function listIssues(): Promise<ReviewComment[]> {
  const lists = await Promise.all([LABEL, COMMUNITY].map(listLabel));
  return [...new Map(lists.flat().map((c) => [c.id, c])).values()].sort((a, b) => a.id - b.id);
}

async function listLabel(label: string): Promise<ReviewComment[]> {
  const out: ReviewComment[] = [];
  for (let page = 1; ; page++) {
    const batch = await github<Issue[]>(`/issues?labels=${label}&state=all&sort=created&direction=asc&per_page=100&page=${page}`);
    out.push(...batch.filter((i) => !i.pull_request && !hidden(i)).map(toComment));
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
  if (issue.pull_request || !(has(issue, LABEL) || has(issue, COMMUNITY))) throw new GitHubError(404, "not a review comment");
  return toComment(await github<Issue>(`/issues/${id}`, "PATCH", { state: done ? "closed" : "open" }));
}
