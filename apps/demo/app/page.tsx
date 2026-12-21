import Link from "next/link";

const PAGES = [
  { href: "/viewer", title: "ビューア", body: "骨とランドマークを表示し、角度の計測値を確認する。" },
  { href: "/pelvic-tilt", title: "骨盤傾斜と PI / PT / SS", body: "骨盤を股関節軸まわりに傾けて、PI が一定で PT と SS が入れ替わることを示すスライド。" },
  { href: "/spine", title: "脊柱アライメント", body: "頸椎前弯・胸椎後弯・腰椎前弯を側面像で示す。" },
  { href: "/editor", title: "ランドマーク編集", body: "自動推定したランドマークをクリックで修正し、assets/landmarks.manual.json に保存する。" },
];

export default function Home() {
  return (
    <div className="home">
      <h1>bone-atlas</h1>
      <p>骨の3Dモデルと解剖学的ランドマークのライブラリ。教材・スライド用。</p>
      <ul className="cards">
        {PAGES.map((p) => (
          <li key={p.href}>
            <Link href={p.href}>
              <h2>{p.title}</h2>
              <p>{p.body}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
