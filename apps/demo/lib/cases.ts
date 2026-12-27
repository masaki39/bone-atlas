import type { Scenario } from "bone-atlas";

/** 症例を指定しないで開いたときに見せるもの */
export const DEFAULT_ID = "degenerative-spondylolisthesis";

export const CDN = "https://cdn.jsdelivr.net/gh/masaki39/bone-atlas@main/cdn/bone-atlas.js";

/** 症例をページに載せる HTML (全文) */
export const embedCode = (id: string) => `<script type="module" src="${CDN}"></script>\n<bone-atlas case="${id}"></bone-atlas>`;

/** 図だけのページ。URL か iframe しか貼れない所 (Notion・Google サイト・Moodle など) に使う */
export const embedPath = (id: string) => `/embed/${id}`;

/** 共有用の画像 (public/og。pnpm og で作る) */
export const ogImage = (id = DEFAULT_ID) => ({ url: `/og/${id}.jpg`, width: 1200, height: 630 });

/** 検索結果に出る題名 (英日) */
export const caseTitle = (s: Scenario) => `${s.text.en.name} | ${s.text.ja.name}`;
