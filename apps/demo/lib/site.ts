/** 画面とクレジットに出すサイトの名前。npm のパッケージ・リポジトリ・<bone-atlas> 要素の名前は bone-atlas のまま */
export const SITE_NAME = "Bone Atlas";
export const REPO_URL = "https://github.com/masaki39/bone-atlas";

/** 公開版の URL (サーバー側で使う)。Vercel が本番のドメインを入れるので、独自ドメインを付けて再デプロイすると切り替わる。 */
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE = host ? `https://${host}` : "https://bone-atlas.masaki39.net";

/** 症例の画像・動画・文章に添えるクレジット文 (CC BY 4.0 の条件)。url はその症例のページ */
export const creditText = (name: string, url: string) => `“${name}”, ${SITE_NAME} (${url}), CC BY 4.0. 3D models: BodyParts3D, © The Database Center for Life Science, CC BY 4.0`;
export const CC_BY = "https://creativecommons.org/licenses/by/4.0/";
