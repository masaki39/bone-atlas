import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "bone-atlas demo",
  description: "骨の3Dモデルと解剖学的ランドマークのデモ",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">bone-atlas</Link>
          <nav>
            <Link href="/viewer">ビューア</Link>
            <Link href="/pelvic-tilt">骨盤傾斜</Link>
            <Link href="/spine">脊柱アライメント</Link>
            <Link href="/cases">疾患・術式</Link>
            <Link href="/editor">ランドマーク編集</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="credit">
          3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
        </footer>
      </body>
    </html>
  );
}
