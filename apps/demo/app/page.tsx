import { redirect } from "next/navigation";

/** このサイトはライブラリの表示を確かめてコメントするためのもの。最初から確認画面を開く。 */
export default function Home() {
  redirect("/cases");
}
