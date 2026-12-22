import type { Metadata } from "next";
import Link from "next/link";
import { GeneralComments } from "@/components/GeneralComments";
import { LocaleProvider, LocaleSwitch, T } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "bone-atlas review",
  description: "Check the models and scenarios of the bone-atlas library, and turn comments into GitHub issues",
};

const NAV = [
  { href: "/cases", en: "Review cases", ja: "症例の確認" },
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
            3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
