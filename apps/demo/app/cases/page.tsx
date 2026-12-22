import type { Metadata } from "next";
import { Suspense } from "react";
import { CaseIndex } from "@/components/CaseIndex";
import { Cases } from "@/components/Cases";

export const metadata: Metadata = {
  title: "All cases | 症例の一覧",
  alternates: { canonical: "/cases" },
};

export default function CasesPage() {
  return (
    <Suspense fallback={<div className="doc"><CaseIndex /></div>}>
      <Cases />
    </Suspense>
  );
}
