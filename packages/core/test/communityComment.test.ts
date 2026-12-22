import { describe, expect, it } from "vitest";
import { commentForm, parseCommunityBody } from "../../../apps/demo/lib/communityComment";

const SITE = "https://example.org";
/** GitHub がフォームから作る Issue の本文 */
const issue = (url: string) => {
  const q = new URL(url).searchParams;
  return `### Page\n\n${q.get("page")}\n\n### Comment\n\n${q.get("comment")}`;
};

describe("公開コメント", () => {
  it("フォームに入れた症例・場面・本文を読み戻せる", () => {
    const c = { page: "/cases", target: "pso", body: "角度が違う?\n\n### Page\n\nx", phase: "33.3", view: "left" };
    const { url, paste } = commentForm(SITE, c);
    expect(paste).toBe(false);
    expect(parseCommunityBody(issue(url))).toEqual({ ...c, label: "33.3% · left" });
  });

  it("全体へのコメントとランドマークのコメントを読み戻せる", () => {
    for (const c of [{ page: "/", target: "", body: "a" }, { page: "/editor", target: "ASIS_R", body: "b" }]) {
      expect(parseCommunityBody(issue(commentForm(SITE, c).url))).toEqual(c);
    }
  });

  it("長い本文は URL に入れず、貼り付けてもらう", () => {
    const { url, paste } = commentForm(SITE, { page: "/cases", target: "pso", body: "あ".repeat(2000) });
    expect(paste).toBe(true);
    expect(url.length).toBeLessThan(7500);
  });

  it("形の合わない値は捨てる", () => {
    const at = (page: string) => parseCommunityBody(`### Page\n\n${page}\n\n### Comment\n\nx`);
    for (const p of ["javascript:alert(1)", "_No response_", `${SITE}/cases/../api/comments`, `${SITE}/cases/<b>`]) {
      expect(at(p)).toEqual({ page: "/", target: "", body: "x" });
    }
    expect(at(`${SITE}/cases/pso?phase=<b>&view=a%22b`)).toEqual({ page: "/cases", target: "pso", body: "x" });
    expect(parseCommunityBody("free text")).toEqual({ page: "/", target: "", body: "free text" });
  });
});
