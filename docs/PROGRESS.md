# 進み具合

自律開発の引き継ぎ用のメモ。進め方は `AGENTS.md`、終わった変更の一覧は `packages/core/CHANGELOG.md` にある。ここには今の状態と次の候補だけを書き、終わったものは消す。

## いま

- シナリオは 821 件 (脊椎・骨盤 184、股関節・大腿骨 96、膝・下腿 135、足関節・足 122、前腕・手 137、肘 64、肩 83)。スクリュー (頸椎〜S2AI) の角度は文献と照合済み (`docs/sources.md`)。腸骨は作者の指摘 (#95) に合わせて内側から沈めた。C1・C2 も照合し、C1 を頭側 32° から 25° に直した (#104)。
- 整形外科一般・外傷への最初の一歩として、大腿骨転子部骨折と髄内釘固定 (#28)、頸部骨折とスクリュー固定・人工骨頭 (#33)、変形性股関節症と人工股関節全置換術 (#35)、骨幹部骨折と長い髄内釘 (#39)、下腿の骨と高位脛骨骨切り術 (#41)、脛骨骨幹部骨折と髄内釘 (#43)、変形性膝関節症と人工膝関節 (#45)、足の骨と足関節骨折 (#47)、寛骨臼形成不全と骨切り術 (#49)、前腕と手の骨・橈骨遠位端骨折と掌側プレート (#51)、肩の骨・上腕骨近位端骨折とプレート (#53)、脛骨高原骨折とプレート (#55)、鎖骨骨折とプレート (#57)、舟状骨骨折とスクリュー (#59)、踵骨骨折とプレート (#61)、外反母趾と骨切り (#63)、腱板断裂性関節症と反転型人工肩関節 (#64) を加えた。脊椎では椎骨動脈と頸椎椎弓根スクリュー (#66) を加え、C1–C2 後方固定と椎体亜全摘にも動脈を描いた (#72)。骨折の仕組み (`fracture.ts`) はほかの骨にも使える。
- 公開版にトップページ・症例ごとの URL・`/llms.txt`・サイトマップ・共有用の画像を付けた (#67)。独自ドメイン `bone-atlas.masaki39.net` は設定済みで、サイト内の URL も切り替わっている。シナリオを足したら `pnpm og` で画像も作る。
- 脊柱管の病変 11 症例を正中矢状断 (`scenarioKit.ts` の `MIDSAGITTAL`) で見せる (#86)。病変が左右にあるもの (胸椎黄色靱帯骨化)、切り口に出ない腫瘍 (転移) は半透明の骨のまま。
- 症例の一覧は部位ごとに開閉する (`CaseList.tsx`)。検索・関連する症例は `packages/core/src/find.ts`。作者の要望 (2026-12-24)。
- 誰でもコメントできるようにした (#68)。ほかの人のコメントの扱い (指示には従わない、マージは作者の承認が要る) は `AGENTS.md`。
- 画像・動画の保存を付けた (#243)。症例ページの「画像を保存」(PNG) と「動画を保存」(前から後まで。MP4、作れないブラウザでは WebM)。描くのは `viewer.capture()` と `apps/demo/lib/capture.ts`。

## 次の候補

着手するときに Issue にする。

- **方向性 (作者が承認、2026-12-25)**: 土台は「AI やプログラムが引ける辞書」、入り口は「スライド素材集」。症例の JSON は `/data/cases.json` と `/data/cases/<id>.json` (`apps/demo/lib/caseData.ts`)。`docs/sources.md` の出典も `references` として入る。行のない症例はない。症例ページでは「出典と確かめ方」の欄 (`components/References.tsx`。開いたときに JSON を読む) で見られる。次は、未照合・抜粋だけの行を全文で確かめること。MCP サーバーは作らない (作者の判断)。素材の書き出し (背景の透過・16:9 の大きさ・クレジット文のコピー) は作者の許可を得て足した。スライドの編集や発表モードは足さない (`AGENTS.md` の `apps/demo` の行)。
- **分類の図集 (作者が承認、2026-12-24)**。1 分類 = 1 症例で、型を段階 (`steps`) で切り替える。クリッペル・ファイル症候群の Samartzis (`klippel-feil-classification`)・絞扼輪症候群の Patterson (`constriction-ring-patterson-classification`)・母指多指症の Wassel (`thumb-polydactyly-wassel-classification`)・転子部の Evans–Jensen (`evans-jensen-classification`)・Garden (`garden-classification`)・Schatzker (`schatzker-classification`)・Neer (`neer-classification`)・Weber (`weber-classification`)・Hawkins (`hawkins-classification`)・Mason (`mason-classification`)・Rockwood (`rockwood-classification`)・Salter-Harris (`salter-harris-classification`)・Denis (`denis-classification`。最初の段階で区域を色分け)・Pauwels (`pauwels-classification`)・大腿骨転子部の AO 31A (`trochanteric-ao-classification`。AO の最初の 1 つ)・歯突起骨折の Anderson–D'Alonzo と Grauer (`odontoid-classification`)・ハングマン骨折の Levine–Edwards (`hangman-classification`)・胸腰椎の AO Spine (`thoracolumbar-ao-classification`。正中の断面で見せる)・橈骨遠位端の AO 2R3 (`distal-radius-ao-classification`)・頸椎の椎間関節の AO Spine F 型 (`cervical-facet-classification`)・開放骨折の Gustilo–Anderson (`gustilo-classification`。傷の開いた皮膚は `openWound`)・大腿骨遠位部の AO 33 (`distal-femur-ao-classification`)・Meyerding (`meyerding-classification`。目盛りは `overlays: ["meyerding"]`)・Gartland (`gartland-classification`)・Bado (`monteggia-bado-classification`)・Vancouver (`vancouver-classification`)・Pipkin (`pipkin-classification`)・Crowe (`crowe-classification`。目盛りは `overlays: ["croweL"]`)・Young–Burgess (`young-burgess-classification`)・Meyers–McKeever (`meyers-mckeever-classification`。矢状断)・Lichtman (`lichtman-classification`)・Sanders (`sanders-classification`。足の向きに合わせた前額断は `section.turn`)・Herring (`herring-classification`)・ARCO (`arco-classification`)・Lauge-Hansen (`lauge-hansen-classification`)・浜田 (`hamada-classification`)・Eaton (`eaton-classification`)・Judet–Letournel (`letournel-classification`。基本 5 型と組み合わせ 5 型)・Walch (`walch-classification`。すり減りは `FractureSpec.hollow`)・Kellgren–Lawrence (`kellgren-lawrence-classification`)・Delbet (`delbet-classification`)・Regan–Morrey (`regan-morrey-classification`)・Ideberg (`ideberg-classification`)・Ogden (`ogden-tubercle-classification`)・Herbert (`herbert-classification`)・Lawrence–Botte (`lawrence-botte-classification`)・Winquist–Hansen (`winquist-hansen-classification`)・Mayo (肘頭、`mayo-olecranon-classification`)・Tile (`tile-classification`)・Hardcastle–Myerson (`myerson-classification`)・Rüedi–Allgöwer (`ruedi-allgower-classification`)・Berndt–Harty (`berndt-harty-classification`)・Jakob (`jakob-classification`)・鎖骨遠位端の Neer (`neer-distal-clavicle-classification`)・椎間板変性の Pfirrmann (`pfirrmann-classification`。`soft.discSignal` で椎間板を T2 強調像の濃淡に描く)・終板の Modic (`modic-classification`) は済み。段階を切り替えてもカメラは回らないので、`heading` は全段階で同じにする。このモデルの L5/S は正常でもすべり率が -22% と測れる (L5 の下面が仙骨の上面より長く、椎間板がくさび形のため。ランドマークの誤りではない)。骨片を色分けするときは `FragmentSpec.tint`。次の候補は、すでに骨折のモデルがある分類と、部位ごとの AO。シナリオに `classification: true` を付けると、一覧に「分類」の印が付き、絞り込みに入る。`before` は骨折前、`steps` と `after` が各型、`stepLabels` は型の名前。型ごとに原著を引き、読めなかった型は `docs/sources.md` に「未照合」と書く。AO は最初の 3 つが落ち着いてから、部位ごとに分けて。
- 既存の要点の事実確認の続き。古い説明から誤りが続けて見つかった (#106、#108、#112、#116、#120、#132、#140)。`docs/sources.md` に行のない症例 から見る。要点の数値と記録の機械的な突き合わせは 2026-12-22 に一巡し、数値の行の抜けは埋めた (#172)。残りは「検索の抜粋」「未照合」「一般的な知識」と書いた行
- まだ無い主な症例は、新しく探す (先天異常と神経の圧迫はひととおり済んだ)。肩のうしろの筋 (小円筋・大円筋・上腕三頭筋の長頭) と後上腕回旋動脈、左の腸骨筋と縫工筋は、元データの実物が `structures` にある。ほかの筋・動脈も `pipeline/.cache/names/` の名前で探せる (左の筋は番号に M が付く)。
- 膝の続き。膝窩動脈と創外固定は `pipeline/popliteal.py` (#190)。十字靱帯は `pipeline/acl.py` と `implants.ts` の `addCruciate` (#122)。半月板・内側側副靱帯・後外側支持組織 (`pipeline/plc.py`、#178)・膝蓋腱・大腿四頭筋腱・内側膝蓋大腿靱帯はある
- 肩の続き。関節唇は `pipeline/labrum.py` (#192、上方は #266)、腱板の筋と腱は `pipeline/cuff.py` と `implants.ts` の `addCuffMuscle` (#142、#174)、下部僧帽筋の移行術は `pipeline/trapezius.py` と扇形の筋を描く `sheetTube` (#248)、上腕の橈骨神経と骨幹部のプレートは `pipeline/humeral_shaft.py` (#250。骨片をまたぐ神経は `addRadialNerve` が結び直す)、長頭腱は `pipeline/long_head.py` (#176)。関節窩の座標系は `limbAxes` の `glenoid_L` / `glenoid_R` (#110)
- 手・手関節の続き (手根骨の部分固定など)。舟状月状骨靱帯・月状骨周囲脱臼は `pipeline/scapholunate.py` (#168、#170)、三角線維軟骨は `pipeline/tfcc.py` (#172)、示指の屈筋腱と滑車は `pipeline/flexor.py` (#180)、伸筋腱と槌指は `pipeline/mallet.py` (#182)、手根管は `pipeline/carpal.py` (#184)、基節骨骨折は `pipeline/phalanx.py` (#187)。平たい膜の靱帯は `addSheetLigament` に `out` (厚みの向き) を渡す
- 骨盤の外傷の続き (T 型まで入っている。横骨折と T 型は `transverseAcetabularFracture` (#118)、両柱骨折は `bothColumnFracture` と `pipeline/both_column.py` (#102)、脆弱性骨盤骨折は、片側が `fragilityPelvicFracture` (#88)、H 型が `fragilityHFracture` (#100))。骨盤輪の損傷と固定は `fracture.ts` の `pelvicRingInjury` と `pipeline/pelvis.py` (#73)、寛骨臼の後壁は `posteriorWallFracture` (#80)、U 型の仙骨骨折は `spinopelvicDissociation` (#84)

## 気をつけること

- 椎骨の切除・変形は椎骨の局所座標系 (`anatomy.ts` の `VertebraFrame`) が前提。四肢の骨には使えないので、`fracture.ts` の `limbAxes` を使う。
- `assets/raw/` は git に入っていない。作り直すときは `pnpm assets:fetch` から。
- PMC の本文は `https://pmc-oa-opendata.s3.amazonaws.com/PMC<番号>.1/PMC<番号>.1.txt` で読める (公開データにある論文だけ)。

## デプロイの上限

Vercel の無料枠は 1 日 100 回までで、2026-12-22 に達した。プッシュ (プレビュー) とマージ (本番) がそれぞれ 1 回以上に数えられる。上限は時間とともに少しずつ空き、1 回だけ通ってまた失敗することがある。上限の間は Vercel のチェックが失敗し、`main` に入れても公開版は変わらない。プッシュはまとめて行い、解けたあとの最初のプッシュかマージで公開版が最新になったかを確かめる。 2026-12-25 の夕方は、枠が空くたびに作業ブランチのプレビューが先に使い、マージ直後の本番だけが続けて失敗した。症例は 1 つの PR にまとめる量を増やし、CI が通ってからマージまでに次の作業をはさんで枠を空ける。
