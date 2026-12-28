import type { Metadata } from "next";
import { SCENARIOS } from "bone-atlas";
import { Materials } from "@/components/Materials";
import { SLIDES_PAGE } from "@/lib/caseUrl";
import { T } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Slides, pictures and videos | スライド素材集",
  description: "PowerPoint files, pictures and videos of orthopaedic diseases, injuries and operations to download (CC BY 4.0). 整形外科の疾患・外傷・手術の PowerPoint・画像・動画をダウンロードできます (CC BY 4.0)。",
  alternates: { canonical: SLIDES_PAGE },
};

export default function SlidesPage() {
  return (
    <div className="doc">
      <h1><T en="Slides, pictures and videos" ja="スライド素材集" /></h1>
      <p>
        <T
          en={`Download any of the ${SCENARIOS.length} cases for your slides. The PowerPoint file has a summary, one slide per stage and the key points; you can edit the text. References are in the notes.`}
          ja={`${SCENARIOS.length} 件の症例を、スライド用にダウンロードできます。PowerPoint には、説明・段階ごとの図・要点が入っていて、文字は後から直せます。文献はノートにあります。`}
        />
      </p>
      <p>
        <T en="CC BY 4.0: also for commercial use, with credit. Every file already carries the credit." ja="CC BY 4.0 で、クレジットを付ければ商用にも使えます。クレジットは、どのファイルにもはじめから入っています。" />{" "}
        <a href="/#license"><T en="How to credit" ja="クレジットの書き方" /></a>
      </p>
      <Materials />
    </div>
  );
}
