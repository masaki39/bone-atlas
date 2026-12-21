import type { Metadata } from "next";
import Link from "next/link";
import { LocaleProvider, LocaleSwitch, T } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "bone-atlas demo",
  description: "3D bone models, anatomical landmarks, spinopelvic measurements and spine disease / surgery scenarios",
};

const NAV = [
  { href: "/viewer", en: "Viewer", ja: "ビューア" },
  { href: "/pelvic-tilt", en: "Pelvic tilt", ja: "骨盤傾斜" },
  { href: "/spine", en: "Spinal alignment", ja: "脊柱アライメント" },
  { href: "/cases", en: "Diseases & operations", ja: "疾患・術式" },
  { href: "/editor", en: "Landmark editor", ja: "ランドマーク編集" },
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
            <LocaleSwitch />
          </header>
          <main>{children}</main>
          <footer className="credit">
            3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
