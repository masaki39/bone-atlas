export const REPO_URL = "https://github.com/masaki39/bone-atlas";

/** 公開版の URL (サーバー側で使う)。Vercel が本番のドメインを入れるので、独自ドメインを付けて再デプロイすると切り替わる。 */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = host ? `https://${host}` : "https://bone-atlas.masaki39.net";
