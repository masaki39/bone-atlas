import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { GeneralComments } from "@/components/GeneralComments";
import { LocaleProvider, LocaleSwitch, T } from "@/lib/i18n";
import { ogImage } from "@/lib/cases";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "bone-atlas: 3D models of orthopaedic disease and surgery | 整形外科の疾患・術式の 3D モデル", template: "%s | bone-atlas" },
  description:
    "Free 3D animations of spine, hip, knee, shoulder and trauma surgery for teaching and slides. 整形外科の疾患・外傷・手術を 3D で見られる、教育・スライド用の無料ライブラリ。",
  applicationName: "bone-atlas",
  openGraph: { siteName: "bone-atlas", type: "website", url: "/", locale: "en_US", alternateLocale: "ja_JP", images: [ogImage()] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0f1216" };

const NAV = [
  { href: "/cases", en: "Cases", ja: "症例" },
  { href: "/editor", en: "Fix landmarks", ja: "ランドマークの修正" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LocaleProvider>
          <header className="topbar">
            <Link href="/" className="brand">bone-atlas</Link>
            <nav>
              {NAV.map((n) => (
                <Link key={n.href} href={n.href}><T en={n.en} ja={n.ja} /></Link>
              ))}
            </nav>
            <GeneralComments />
            <LocaleSwitch />
          </header>
          <main>{children}</main>
          <footer className="credit">
            <T
              en="Text, pictures and videos: bone-atlas, CC BY 4.0 (free to use in slides and papers with credit)."
              ja="文章・画像・動画: bone-atlas, CC BY 4.0 (クレジットを付ければスライドや論文に自由に使えます)。"
            />{" "}
            3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
