import type { ReviewComment } from "@/lib/comments";
import { github, GitHubError } from "./github";

/** レビューコメントの Issue に付けるラベル。クラウドの Claude は `gh issue list --label review-comment` で読む。 */
const LABEL = "review-comment";
const META = /^<!-- bone-atlas (\{.*?\}) -->\n+/;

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
  let meta: { page?: string; target?: string } = {};
  try {
    meta = JSON.parse(META.exec(text)?.[1] ?? "{}");
  } catch {
    // 手で書き換えられた Issue
  }
  return {
    id: i.number,
    page: meta.page ?? "",
    target: meta.target ?? "",
    body: text.replace(META, ""),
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

export async function addIssue(c: { page: string; target: string; body: string }): Promise<ReviewComment> {
  const first = c.body.split("\n")[0];
  return toComment(
    await github<Issue>("/issues", "POST", {
      title: `[${c.target || c.page}] ${first.length > 60 ? `${first.slice(0, 60)}…` : first}`,
      body: `<!-- bone-atlas ${JSON.stringify({ page: c.page, target: c.target })} -->\n\n${c.body}`,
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
