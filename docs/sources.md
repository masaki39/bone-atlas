# 臨床の数値の照合

シナリオの要点 (`points`・`summary`) に書いた数値を、文献と照らした記録。2026-12-22 に確認。

**確認の範囲:** Web 検索で出た抄録・本文の抜粋と突き合わせたもので、論文の全文は読んでいない。ただし「全文」と書いた行は、本文を開いて数値を確かめた (PMC の公開データ `pmc-oa-opendata.s3.amazonaws.com` から読める)。ここにない数値は未照合。図のために決めた量は各シナリオの「推定値」にある。

| 項目 | 記述 | 照合の結果 | 出典 |
|---|---|---|---|
| 椎体骨折の程度 (Genant) | 20–25 / 25–40 / 40% 以上 | 一致 | [PMC3591834](https://pmc.ncbi.nlm.nih.gov/articles/PMC3591834), [Genant 1993](https://pubmed.ncbi.nlm.nih.gov/8237484/) |
| PSO の矯正 | 1 椎で約 30° | 一致 (全文。平均 31.7° の報告、1 椎で 30–40° とする総説) | [PMC5420824](https://pmc.ncbi.nlm.nih.gov/articles/PMC5420824), [AJNR 2018](https://www.ajnr.org/content/ajnr/39/4/606.full.pdf) |
| Ponte 骨切りの矯正 | 1 椎間でおよそ 10° まで | **修正** (5–10° → 報告は 8–11°。Ponte だけの値は見つからず、後方要素の骨切り全体の値で、全文では 1 椎間 9.3–10.7°) | 同上 |
| Scheuermann 病の手術 | 70–75° を超えると考える | **修正** (75° 前後 → 70° とする報告が多く、幅は 50–80°) | [PMC10914238](https://pmc.ncbi.nlm.nih.gov/articles/PMC10914238), [ESJ 2005](https://pubmed.ncbi.nlm.nih.gov/15830215/) |
| Sorensen の基準 | 連続 3 椎体が 5° 以上楔状化 | 一致 | [PMC10914238](https://pmc.ncbi.nlm.nih.gov/articles/PMC10914238) |
| 特発性側弯症の装具と手術 | 装具 25–45°、手術 45–50° 以上 | おおむね一致 (全文の総説は装具 25–40°、40° 以上で手術を考える) | [AAFP 2024](https://www.aafp.org/fpe/2024/544-musculoskeletal-issues-children-adolescents/adolescent-idiopathic-scoliosis), [PMC11297403](https://pmc.ncbi.nlm.nih.gov/articles/PMC11297403) |
| 特発性側弯症の矯正率 | 60–70% | 一致 (椎弓根スクリューで 57–73%。全文では 65–75%) | [PMC3364343](https://pmc.ncbi.nlm.nih.gov/articles/PMC3364343), [PMC4998902](https://pmc.ncbi.nlm.nih.gov/articles/PMC4998902) |
| 胸椎椎間板ヘルニアの高位 | 下位胸椎に多い。最多は T7/8 か T11/12 | **修正** (「T8 以下」→ 最多を T7/8 とする大きな報告がある) | [ESJ 2026](https://link.springer.com/article/10.1007/s00586-026-09797-1), [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK470388/) |
| 胸椎 OLF の高位 | T10–T12 に多い | 一致 (全文。T10/11 が 43%、T11/12 が 33%) | [PMC6698571](https://pmc.ncbi.nlm.nih.gov/articles/PMC6698571), [PMC12898095](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12898095/) |
| DISH | 連続する 4 椎体以上、右前方 | 一致 (全文。Resnick) | [PMC9914876](https://pmc.ncbi.nlm.nih.gov/articles/PMC9914876), [Radiopaedia](https://radiopaedia.org/articles/diffuse-idiopathic-skeletal-hyperostosis) |
| 頸椎椎体亜全摘の幅 | 16 mm 前後、椎骨動脈は鉤状突起の 2–3 mm 外側 | **修正** (「15–18 mm まで」の出典は見つからず。報告は 14–20 mm・平均 16.4 mm、距離は 1.7–2.8 mm) | [J-STAGE](https://www.jstage.jst.go.jp/article/spinalsurg/11/1/11_KJ00003710501/_article/-char/en), [PubMed 23133716](https://pubmed.ncbi.nlm.nih.gov/23133716/) |
| 外側塊スクリュー (Magerl) | 外側へ約 25°、頭側へは椎間関節と平行 | **修正** (頭側 40° の出典は見つからず。約 30° とする報告があり (全文。外側も約 30°)。図の 40° は推定値として表示) | [PMC3376780](https://pmc.ncbi.nlm.nih.gov/articles/PMC3376780), [PMC2899841](https://pmc.ncbi.nlm.nih.gov/articles/PMC2899841) |
| 頸椎椎弓根スクリュー | 内側への傾き C3–C6 約 45°・C7 33°、椎弓根の外径の幅 5.4–6.6 mm (C3 4.5 mm)、引き抜き強度 1214 N と 332 N・677 N と 355 N (外側塊) | 一致 (全文) | [PMC7246229](https://pmc.ncbi.nlm.nih.gov/articles/PMC7246229), [PMC4636043](https://pmc.ncbi.nlm.nih.gov/articles/PMC4636043) |
| 頸椎椎弓根スクリューの逸脱 | 6.7–30%、多くは外側。椎骨動脈は横突孔の 35%。従来法 6.7%・ナビゲーション 1.2% | 一致 (全文) | [PMC4636043](https://pmc.ncbi.nlm.nih.gov/articles/PMC4636043), [PMC7246229](https://pmc.ncbi.nlm.nih.gov/articles/PMC7246229) |
| 発育性の頸部脊柱管狭窄 | 13 mm 未満 | 一致 (高位別の基準を出した報告もある) | [PMC3508210](https://pmc.ncbi.nlm.nih.gov/articles/PMC3508210), [BJJ 2024](https://boneandjoint.org.uk/Article/10.1302/0301-620X.106B11.BJJ-2024-0166.R2) |
| ADI・PADI | 3 mm 超が異常、14 mm 以下で危険 | 一致 | [BMC Surg 2020](https://bmcsurg.biomedcentral.com/articles/10.1186/s12893-020-00900-x), [Orthobullets](https://orthobullets.com/topicview?id=2049) |
| Jefferson 骨折のはみ出し | 合計約 7 mm 以上 (Spence) | 値は一致。**追記** (精度を疑う研究がある) | [PMC6919349](https://pmc.ncbi.nlm.nih.gov/articles/PMC6919349), [Weill Cornell](https://vivo.weill.cornell.edu/display/pubid23658043) |
| 歯突起骨折 II 型の偽関節 | 5 mm を超える転位、後方転位、高齢 | **修正** (5–6 mm → 5 mm。高齢は関連なしとする報告もある) | [PubMed 15568528](https://pubmed.ncbi.nlm.nih.gov/15568528/), [StatPearls](https://www.statpearls.com/point-of-care/26136) |
| 頸椎椎間関節脱臼のすべり | 片側約 25%、両側 50% 以上 | 一致 | [Utah](https://collections.lib.utah.edu/dl_files/e6/d9/e6d99236496989463ff9c3c9fdc3a92b5c363d75.pdf), [Insights Imaging 2014](https://insightsimaging.springeropen.com/articles/10.1007/s13244-014-0311-y/figures/14) |
| 棘突起間スペーサーの再手術 | 除圧術より多い | 一致 (全文。8.3% と 3.9%。別のメタ解析でもオッズ比 3.2) | [PMC7435320](https://pmc.ncbi.nlm.nih.gov/articles/PMC7435320), [PMC10659713](https://pmc.ncbi.nlm.nih.gov/articles/PMC10659713/) |
| 腰椎椎弓切除の幅 | 椎間関節の内側まで、関節突起間部の外側を 5 mm 以上残す | 一致 (6–7 mm 以上を残すとする報告、切除は椎間関節の内側部までとする教科書) | [StatPearls NBK542274](https://www.ncbi.nlm.nih.gov/books/NBK542274/) |
| 棘突起縦割式の除圧 | 正中で割り、付け根で離し、筋を付けたまま左右へよけ、最後に縫合する | 一致 (Watanabe 2005。割った棘突起を筋を付けたまま左右へよけることは全文) | [Thieme](https://www.thieme-connect.de/products/ejournals/html/10.1055/s-0037-1608871), [PMC4278982](https://pmc.ncbi.nlm.nih.gov/articles/PMC4278982) |
| 矢状面の目標 (SRS-Schwab) | PI−LL < 10°、SVA < 40 mm、PT < 20° | 一致 (全文) | [PMC6698560](https://pmc.ncbi.nlm.nih.gov/articles/PMC6698560) |
| 胸椎後弯の正常 | 20–45° ほど | **修正** (「45° 超で異常」→ 境は 40°・45°・50° と出典で違う) | [SRS](https://www.srs.org/Patients/Conditions/Kyphosis), [OrthoInfo](https://www.orthoinfo.org/diseases--conditions/kyphosis-roundback-of-the-spine), [StatPearls](https://www.ncbi.nlm.nih.gov/books/NBK558945/) |
| Scheuermann 病の矯正目標 | TK 40° 前後など、報告によって違う | **修正** (「40° 程度まで」→ 目標は時代とともに変わり、骨盤形態に合わせる考えもある。戻しすぎが PJK に関わる可能性。全文) | [PMC10914238](https://pmc.ncbi.nlm.nih.gov/articles/PMC10914238) |
| OPLL で前方法を考える目安 | 占拠率 60% 以上、K-line (−) | 一致 (全文) | [PMC7957409](https://pmc.ncbi.nlm.nih.gov/articles/PMC7957409), [PMC9210231](https://pmc.ncbi.nlm.nih.gov/articles/PMC9210231) |
| PJK の定義 (Glattes) | PJA 10° 以上、かつ術前より 10° 以上 | 一致 (全文。15°・20° とする著者もいる) | [PMC9260397](https://pmc.ncbi.nlm.nih.gov/articles/PMC9260397), [PMC8837553](https://pmc.ncbi.nlm.nih.gov/articles/PMC8837553) |
| 頸椎椎間孔拡大術の椎間関節切除 | 半分まで | 一致 (AO。25% 未満が安全とする総説もある) | [AO Surgery Reference](https://surgeryreference.aofoundation.org/spine/degenerative/cervical/disc-herniation/posterior-microscopic-tubular-cervical-foraminotomy), [Spinal Cord](https://www.nature.com/articles/3101477) |
| 腰椎椎間板ヘルニアの自然退縮 | 保存療法で 6 割ほど | **修正** (「多くは」→ メタ解析で 63%、全文。型別の膨隆 13%・遊離 93% は抄録) | [PMC7419225](https://pmc.ncbi.nlm.nih.gov/articles/PMC7419225), [PubMed 37486886](https://pubmed.ncbi.nlm.nih.gov/37486886/) |
| ALIF ケージの前弯角 | 8–12°、大きいもので 20–30° | **修正** (12–20° →。15° を超えると角度どおりの前弯が得られず、沈下が多いとする報告がある) | [PubMed 34798612](https://pubmed.ncbi.nlm.nih.gov/34798612/) (角度の比較。沈下の報告は検索の抜粋で見ただけで、論文は特定できていない) |
| MED の円筒レトラクター | 16–18 mm | 一致 (全文) | [PMC3931158](https://pmc.ncbi.nlm.nih.gov/articles/PMC3931158), [PMC6136013](https://pmc.ncbi.nlm.nih.gov/articles/PMC6136013) |
| FESS の器具 | 8 mm | 一致 (作業用の筒の外径。機種により 9 mm 前後) | [PMC6126677](https://pmc.ncbi.nlm.nih.gov/articles/PMC6126677), [JoVE 66124](https://www.jove.com/t/66124) |
| 変性側弯の側方すべり | L3/4 に多い | 一致 (一般の X 線で側方すべりの 48% が L3/4) | [PMC3048241](https://pmc.ncbi.nlm.nih.gov/articles/PMC3048241) |
| 腰椎分離症の高位 | L5 に多い | 一致 (全文。71–95%) | [PMC6963352](https://pmc.ncbi.nlm.nih.gov/articles/PMC6963352) |
| 馬尾症候群の除圧の時期 | 膀胱の症状から 48 時間以内で回復がよいとする報告 | 一致 (全文。31 例の後ろ向き研究で 81% と 40%) | [PMC5086463](https://pmc.ncbi.nlm.nih.gov/articles/PMC5086463) |
| 特発性硬膜外血腫の位置と手術の時期 | 後方 53%・後側方 23%、頸胸椎移行部に多い。24 時間以内の手術で回復がよいとする報告 | 一致 (全文。107 例のまとめ。神経症状が出るまでは数分〜数週と幅がある) | [PMC4461739](https://pmc.ncbi.nlm.nih.gov/articles/PMC4461739) |
| 硬膜外膿瘍の三徴・起因菌・位置 | 三徴がそろうのは 9%、黄色ブドウ球菌が約 3 分の 2、後方に多く前方は椎体炎に伴う | 一致 (全文。黄色ブドウ球菌は 60–90% とする総説もある。腰椎穿刺を避けることと造影 MRI も同じ総説) | [PMC3520071](https://pmc.ncbi.nlm.nih.gov/articles/PMC3520071), [PMC5156786](https://pmc.ncbi.nlm.nih.gov/articles/PMC5156786) |
| 分離部修復術 (Buck 法) の刺入点と向き | 椎弓の尾側縁で棘突起基部の 10 mm 外側、外側 30° で椎弓根へ | 一致 (全文。9 例の報告。4.5 mm の皮質骨スクリュー) | [PMC3051120](https://pmc.ncbi.nlm.nih.gov/articles/PMC3051120) |
| CBT スクリューの刺入点と向き | 左 5 時・右 7 時、外側 8–9°、頭側 25–26°。分離症の椎骨には向かない | 一致 (全文の総説。骨粗鬆症の屍体で引き抜き強度が 30% 高い。癒合率は通常の軌道と有意差なし) | [PMC6698564](https://pmc.ncbi.nlm.nih.gov/articles/PMC6698564) |
| 破裂骨折の脊柱管の狭さと神経障害 | 腰椎では必ずしも一致しない | 一致 (全文。腰椎では関連がなく、頸椎・胸椎では関連があった) | [PMC9610608](https://pmc.ncbi.nlm.nih.gov/articles/PMC9610608) |
| ACDF の合併症 | 偽関節 1 椎間 9.7%・2 椎間 13.3%・4 椎間 40%、嚥下障害 4.8%・10.5%、反回神経麻痺 2.0% | 一致 (全文。研究間のばらつきは大きい) | [PMC11938155](https://pmc.ncbi.nlm.nih.gov/articles/PMC11938155) |
| 頸椎人工椎間板 | 異所性骨化は 10 年で 70%。隣接椎間の再手術は比較試験で少ない (10 年で 3.1% と 20.5%)。傾向をそろえた 3,138 組では 10 年の隣接椎間障害に差がない (29.6% と 28.5%) | 一致 (全文。10 年の比較試験の数値は検索抜粋) | [PMC10249612](https://pmc.ncbi.nlm.nih.gov/articles/PMC10249612), [PMC13458776](https://pmc.ncbi.nlm.nih.gov/articles/PMC13458776), [PMC10165661](https://pmc.ncbi.nlm.nih.gov/articles/PMC10165661) |
| BKP | セメントの漏れ 6–9%、多くは無症状。隣の椎体の骨折 7.8–9.4% (13.8% の集計もある) | 一致 (全文。9.0% と 13.8% は検索抜粋) | [PMC2746801](https://pmc.ncbi.nlm.nih.gov/articles/PMC2746801), [PMC2248169](https://pmc.ncbi.nlm.nih.gov/articles/PMC2248169), [PMC2200787](https://pmc.ncbi.nlm.nih.gov/articles/PMC2200787) |
| VCR | 矯正 50–70%、神経の障害は一時的 0–13.8%・残るもの 0–6.3% | 一致 (全文) | [PMC5476358](https://pmc.ncbi.nlm.nih.gov/articles/PMC5476358) |
| 破裂骨折の中間スクリュー | インプラントの破損 1.5% と 11.7%、矯正の損失も少ない | 一致 (全文。著者は大規模な検証が必要としている) | [PMC5370812](https://pmc.ncbi.nlm.nih.gov/articles/PMC5370812) |
| 強直した脊椎の骨折 | 低エネルギーで起こる。強直性脊椎炎では頸椎が 81% で C5–C7 に多い。診断の遅れは 31% で、その 3 分の 1 に遅れて麻痺 | 一致 (全文) | [PMC3263739](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263739), [PMC9063196](https://pmc.ncbi.nlm.nih.gov/articles/PMC9063196), [PMC5544161](https://pmc.ncbi.nlm.nih.gov/articles/PMC5544161) |
| 頸椎症性脊髄症の自然経過 | 症状のある人の 20–62% が 3–6 年で悪化 (JOA で 1 点以上) | 一致 (全文。悪化の定義で幅がある) | [PMC8859703](https://pmc.ncbi.nlm.nih.gov/articles/PMC8859703), [PMC5684834](https://pmc.ncbi.nlm.nih.gov/articles/PMC5684834) |
| 椎弓形成術後の後弯 | 約 1 割 (9.6–9.7%) | 一致 (全文。術前に後弯のない人) | [PMC10189327](https://pmc.ncbi.nlm.nih.gov/articles/PMC10189327), [PMC11559829](https://pmc.ncbi.nlm.nih.gov/articles/PMC11559829) |
| FESS (経椎間孔) の再発 | 顕微鏡の手術と成績は同等、再発はオッズ比 約 2 | 一致 (全文。差がないとする報告もある) | [PMC12890386](https://pmc.ncbi.nlm.nih.gov/articles/PMC12890386) |
| Scheuermann 病の男女差 | 報告によって違う | **修正** (「男子に多い」→ ほぼ同じ、または女性に多いとする総説がある。全文) | [PMC12194637](https://pmc.ncbi.nlm.nih.gov/articles/PMC12194637), [PMC9780615](https://pmc.ncbi.nlm.nih.gov/articles/PMC9780615) |
| 頸椎神経根症の経過 | 多くは手術なしで軽くなる | 一致 (検索抜粋。質の高い研究は少ない) | [PMC4958381](https://pmc.ncbi.nlm.nih.gov/articles/PMC4958381) |
| OPLL の術後の進行 | 連続型・混合型で進みやすく、分節型は遅い。若い人ほど進む。日本での頻度 1.9–6.3% | **修正** (「分節型・混合型は術後も進行しうる」→ 逆。4 本の全文で一致) | [PMC7002061](https://pmc.ncbi.nlm.nih.gov/articles/PMC7002061), [PMC6790726](https://pmc.ncbi.nlm.nih.gov/articles/PMC6790726), [PMC6721920](https://pmc.ncbi.nlm.nih.gov/articles/PMC6721920), [PMC13046697](https://pmc.ncbi.nlm.nih.gov/articles/PMC13046697) |
| 骨粗鬆症性椎体骨折の経過 | 約 3 分の 2 は無症状、15–35% が偽関節 | 一致 (全文。6 か月で 13.5–19.6% とする報告もある) | [PMC13362820](https://pmc.ncbi.nlm.nih.gov/articles/PMC13362820), [PMC13298847](https://pmc.ncbi.nlm.nih.gov/articles/PMC13298847) |
| Chance 骨折の腹部臓器損傷 | 成人 23%、小児 63% | 一致 (全文。50–65% とする総説もある) | [PMC11602983](https://pmc.ncbi.nlm.nih.gov/articles/PMC11602983), [PMC5357874](https://pmc.ncbi.nlm.nih.gov/articles/PMC5357874) |
| PLIF の硬膜損傷 | 約 5% | おおむね一致 (検索抜粋。5.7% と 4.0%。TLIF は 4.4% と 2.9%) | [PMC11572157](https://pmc.ncbi.nlm.nih.gov/articles/PMC11572157), [PMC13026321](https://pmc.ncbi.nlm.nih.gov/articles/PMC13026321) |
| OLIF と LLIF の合併症 | 全体 26.7% と 27.8%。OLIF は血管損傷 1.7%・終板損傷 5.2%・沈み込み 5.1% が多く、LLIF は神経障害と大腰筋の筋力低下が多い | 一致 (全文) | [PMC6894220](https://pmc.ncbi.nlm.nih.gov/articles/PMC6894220) |
| 変性すべり症の男女差と進行 | 女性に多い (1.3〜6 倍と幅がある)、進むのは約 30% | 一致 (全文) | [PMC5866399](https://pmc.ncbi.nlm.nih.gov/articles/PMC5866399), [PMC8823594](https://pmc.ncbi.nlm.nih.gov/articles/PMC8823594), [PMC6335606](https://pmc.ncbi.nlm.nih.gov/articles/PMC6335606) |
| 胸椎黄色靱帯骨化の硬膜損傷 | 椎弓切除で 18.4% | 一致 (全文。3.8–12.4% とする報告もある) | [PMC7598816](https://pmc.ncbi.nlm.nih.gov/articles/PMC7598816) |
| 観音開き式と片開き式の椎弓形成術 | 出血量 164 mL と 136 mL、C5 麻痺 14/67 と 2/34 で、どちらも有意差なし。首の痛みは観音開き式で少ないとする試験 1 件と、差なしとする研究がある | **修正** (「正中の硬膜外静脈叢からの出血が少ない」→ 差なし。全文) | [PMC7746444](https://pmc.ncbi.nlm.nih.gov/articles/PMC7746444), [PMC10232316](https://pmc.ncbi.nlm.nih.gov/articles/PMC10232316), [PMC3836957](https://pmc.ncbi.nlm.nih.gov/articles/PMC3836957) |
| 片開き式椎弓形成術の開く側 | 症状の強い側が慣例。反対側から開いた群と JOA・出血量・C5 麻痺・軸性疼痛に差なし (OPLL の 3 研究の統合) | **修正** (断定をやめた。全文) | [PMC12870041](https://pmc.ncbi.nlm.nih.gov/articles/PMC12870041) |
| 胸椎黄色靱帯骨化の高位と OPLL の合併 | T9–T12 に多い。頸椎 OPLL のある人の 30.8%・44%・64.6% に合併 | **修正** (T10–T12 → T9–T12。全文) | [PMC9004326](https://pmc.ncbi.nlm.nih.gov/articles/PMC9004326), [PMC11560781](https://pmc.ncbi.nlm.nih.gov/articles/PMC11560781), [PMC9265228](https://pmc.ncbi.nlm.nih.gov/articles/PMC9265228) |
| ALIF の合併症 | 腹膜外の到達で血管損傷 3.03%・逆行性射精 2%、経腹膜で逆行性射精 12.2% | 一致 (全文。血管損傷は 1 施設で 6.6% とする報告もある) | [PMC12226189](https://pmc.ncbi.nlm.nih.gov/articles/PMC12226189), [PMC8520518](https://pmc.ncbi.nlm.nih.gov/articles/PMC8520518), [PMC4771511](https://pmc.ncbi.nlm.nih.gov/articles/PMC4771511) |
| ACCF の C5 麻痺と支柱のずれ | C5 麻痺 3.0% (前方手術のまとめ)。長い切除で支柱がずれやすい | C5 麻痺は一致 (全文)。ずれは検索抜粋 (0%・4.2%・8.1% と、切除が長いほど多い) | [PMC11205077](https://pmc.ncbi.nlm.nih.gov/articles/PMC11205077), [PMC3508223](https://pmc.ncbi.nlm.nih.gov/articles/PMC3508223) |
| 化膿性脊椎炎 | 腰椎 63%。黄色ブドウ球菌 64%・41.7%、血液培養の陽性 47%・55.5% | 一致 (全文) | [PMC12753542](https://pmc.ncbi.nlm.nih.gov/articles/PMC12753542), [PMC12471838](https://pmc.ncbi.nlm.nih.gov/articles/PMC12471838) |
| 隣接椎間障害の頻度 | 画像の変性 5.2〜100%、症状のあるもの 5.2〜18.5%。危険因子は 3 椎間以上の固定、矢状面のずれ、頭側の椎間の変性、高齢 | 一致 (全文)。頭側に多いという点は一般的な知識で、未照合 | [PMC4671141](https://pmc.ncbi.nlm.nih.gov/articles/PMC4671141), [PMC4404539](https://pmc.ncbi.nlm.nih.gov/articles/PMC4404539) |
| 胸椎椎間板ヘルニアの摘出 | 75% が T7/8 より下。椎弓切除での摘出は術後の麻痺が多く廃れた。巨大は脊柱管の 40〜50% 以上 | 一致 (全文) | [PMC11913515](https://pmc.ncbi.nlm.nih.gov/articles/PMC11913515/), [PMC13269113](https://pmc.ncbi.nlm.nih.gov/articles/PMC13269113/) |
| 椎体転移 | 胸椎・椎体に多い。硬膜外の圧迫は半数。SINS 7〜12 点が不安定になりうる、13 点以上が不安定 | 一致 (全文) | [PMC8829066](https://pmc.ncbi.nlm.nih.gov/articles/PMC8829066/), [PMC11325593](https://pmc.ncbi.nlm.nih.gov/articles/PMC11325593/) |
| Lenke 5 型 | 構築性は胸腰椎・腰椎カーブだけ (非構築性は側屈で 25° 未満)。固定は前方 4.8・後方 6.1 高位 | 一致 (全文)。前方と後方の比較は後ろ向き研究 | [PMC12870182](https://pmc.ncbi.nlm.nih.gov/articles/PMC12870182/), [PMC8273784](https://pmc.ncbi.nlm.nih.gov/articles/PMC8273784/), [PMC5027010](https://pmc.ncbi.nlm.nih.gov/articles/PMC5027010/) |
| 人工骨頭置換術 | セメント固定でステム周囲の骨折が少ない (術中のリスク比 0.19、術後 0.34)。脱臼は人工骨頭 0.64%・全置換術 5.3% (75 歳超) | 一致 (全文のメタ解析) | [PMC11404976](https://pmc.ncbi.nlm.nih.gov/articles/PMC11404976/), [PMC7291510](https://pmc.ncbi.nlm.nih.gov/articles/PMC7291510/), [PMC13004233](https://pmc.ncbi.nlm.nih.gov/articles/PMC13004233/) |
| 転子部骨折の不安定性 | 後内側の支えの喪失、逆斜骨折、薄い外側壁 (境の値は 18.55 mm や 20.5 mm など報告で違うので、数値は書いていない) | 一致 (全文) | [PMC6610445](https://pmc.ncbi.nlm.nih.gov/articles/PMC6610445/), [PMC11989566](https://pmc.ncbi.nlm.nih.gov/articles/PMC11989566/) |
| すべりを伴う狭窄症の除圧と固定 | 軽いすべり (変性すべり症) では除圧だけでも劣らない。固定は不安定性が予想される人に | **修正** (「すべりがあれば固定を併用」→ 不安定なときに考える。全文。AO Spine の推奨、条件付き。固定で再手術が減るとする試験もある)。関節突起間部を 5 mm 以上残すことは文献で確かめていない | [PMC12158961](https://pmc.ncbi.nlm.nih.gov/articles/PMC12158961), [PMC11386329](https://pmc.ncbi.nlm.nih.gov/articles/PMC11386329) |
| 歯突起スクリューの成績 | 偽関節 10%、嚥下障害 10%。高齢で多い。受傷から 1 か月以内、横靱帯が保たれていること | 一致 (全文。63 報のまとめ) | [PMC4109995](https://pmc.ncbi.nlm.nih.gov/articles/PMC4109995), [PMC4987446](https://pmc.ncbi.nlm.nih.gov/articles/PMC4987446), [PMC8168802](https://pmc.ncbi.nlm.nih.gov/articles/PMC8168802) |
| Hangman 骨折の治療 | IIa 型は手術、保存治療はハローベストより硬いカラー (どちらも専門家の全員一致) | 一致 (全文。WFNS) | [PMC7788417](https://pmc.ncbi.nlm.nih.gov/articles/PMC7788417) |
| 腰椎人工椎間板と固定術 | 5 年の再手術はリスク比 0.52、腰痛の改善に差なし | 一致 (全文のメタ解析)。適応外とする条件は一般的な知識 | [PMC6022955](https://pmc.ncbi.nlm.nih.gov/articles/PMC6022955) |
| 分離手術のあとの局所再発 | 定位放射線治療を加えて 1 年 7.7% (497 人・532 か所) | 一致 (全文。後ろ向き研究) | [PMC13618439](https://pmc.ncbi.nlm.nih.gov/articles/PMC13618439), [PMC9208034](https://pmc.ncbi.nlm.nih.gov/articles/PMC9208034) |
| 破裂骨折の手術の判断 | TLICS (骨折の形・神経症状・後方靱帯) 3 以下は保存、4 は術者の判断、5 以上は手術。神経症状のない人では機能は同等で、保存のほうが合併症が少ない | **修正** (「中央柱の損傷 = 不安定」→ TLICS。全文) | [PMC9588281](https://pmc.ncbi.nlm.nih.gov/articles/PMC9588281), [PMC4303483](https://pmc.ncbi.nlm.nih.gov/articles/PMC4303483), [PMC12226512](https://pmc.ncbi.nlm.nih.gov/articles/PMC12226512) |
| 腰椎椎間板ヘルニアの高位 | L4/5 50.6%・L5/S1 40.8% (19 歳の男性) | 一致 (全文。13〜20 歳でも 2 つで 9 割を超える) | [PMC9381076](https://pmc.ncbi.nlm.nih.gov/articles/PMC9381076) |
| ヘルニアの低侵襲摘出術の再手術 | 再発による再手術 8.50% と 5.35% (有意差なし) | 一致 (全文。MED 以外の低侵襲法も含む) | [PMC3618291](https://pmc.ncbi.nlm.nih.gov/articles/PMC3618291) |
| LLIF の神経症状 | 太もものしびれ 14.4%、一時的な筋力低下 13.2%。多くは一過性 (545 例) | 一致 (全文。報告による幅が大きい) | [PMC13610711](https://pmc.ncbi.nlm.nih.gov/articles/PMC13610711), [PMC12549122](https://pmc.ncbi.nlm.nih.gov/articles/PMC12549122) |
| 腰椎分離症の癒合 | 骨折線の出る前の段階で 95% (片側 100%、両側 86%)。成人の平均 9.1 年の追跡で 22.0% | 一致 (全文) | [PMC10151626](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151626), [PMC11411009](https://pmc.ncbi.nlm.nih.gov/articles/PMC11411009) |
| 腰部脊柱管狭窄症の水平断の見方 | 硬膜管の形と髄液の残り、外側陥凹は別に見る。黄色靱帯の肥厚は外側陥凹狭窄の原因の一つ | 一致 (全文) | [PMC8784199](https://pmc.ncbi.nlm.nih.gov/articles/PMC8784199), [PMC9750091](https://pmc.ncbi.nlm.nih.gov/articles/PMC9750091) |
| 椎弓根の水平面での角度 | L3 12–19°、L4 16–20°、L5 23–32° | 一致 (全文。先行研究の範囲。この論文の対照群は 13°・15°・21°)。**図の軌道も修正** (L4 で 40° 近く寝ていたのを、この範囲を超えないようにした) | [PMC9121163](https://pmc.ncbi.nlm.nih.gov/articles/PMC9121163) |
| スクリュー逸脱の分類 (Gertzbein-Robbins) | A なし、B < 2 mm、C < 4 mm、D < 6 mm、E ≥ 6 mm。A・B は許容範囲 | 一致 (全文) | [PMC7398380](https://pmc.ncbi.nlm.nih.gov/articles/PMC7398380) |
| C1 外側塊スクリュー | 内側 20°・頭側 25°・骨内 19 mm (図の軌道) | **図を修正** (頭側 32°・18 mm から)。報告は頭側 24.8 ± 3.4°、推奨 16–19°、長さ 23–30 mm (長さはこの図のほうが短い)。20° まで寝かせるとヘッドか軸が後弓に触れる | [PMC13213741](https://pmc.ncbi.nlm.nih.gov/articles/PMC13213741), [PMC11735791](https://pmc.ncbi.nlm.nih.gov/articles/PMC11735791), [PMC5401831](https://pmc.ncbi.nlm.nih.gov/articles/PMC5401831) |
| C2 椎弓根スクリュー | 内側 25–27°・頭側 38–39°・23 mm (図の軌道) | ほぼ一致。CT 180 例の安全域は内側 26–40°・頭側 32–46°・22–28 mm。別の 3D モデルの研究では 28.3°・25.5°・26.8 mm | [PMC5401831](https://pmc.ncbi.nlm.nih.gov/articles/PMC5401831), [PMC13213741](https://pmc.ncbi.nlm.nih.gov/articles/PMC13213741) |
| S1 椎弓根スクリュー | 内側 23–35°、長さ 37–51 mm (図の軌道) | **図を修正** (40° を超えていたのを 34°・41 mm に。全文) | [PMC6286901](https://pmc.ncbi.nlm.nih.gov/articles/PMC6286901), [PMC10476810](https://pmc.ncbi.nlm.nih.gov/articles/PMC10476810) |
| 腸骨スクリュー (内側から) | 上後腸骨棘の内側・尾側から入れ、ヘッドを腸骨の後縁より沈める | おおむね一致 (全文。報告は 1.5 cm 尾側・1.0 cm 内側で、ヘッドの突出は 0.6%。図は 12 mm 尾側・4 mm 内側で、深さは作者の指摘 #95 に合わせて仙骨に当たるまで。高さは推定) | [PMC13046568](https://pmc.ncbi.nlm.nih.gov/articles/PMC13046568) |
| S2AI スクリュー | S1・S2 の後仙骨孔の間から外側 40° ほど、坐骨切痕のすぐ上を通る。腸骨スクリューより出っ張りにくい | 一致 (全文。日本人の計測では外側 47°、長さ 103–108 mm。図の軌道は外側 43°・85 mm) | [PMC10477215](https://pmc.ncbi.nlm.nih.gov/articles/PMC10477215), [PMC9747211](https://pmc.ncbi.nlm.nih.gov/articles/PMC9747211) |
| 胸椎・頸椎の椎弓根の水平面での角度 | T1 34°、T3 20°、T5 16°、T8 14°、T10 12°、T12 9°。C3–C6 約 45°、C7 33° (図の軌道) | おおむね一致 (全文。図は T1 38°、T5 20°、T10 18°、C3–C6 39–48°、C7 30°) | [PMC8119906](https://pmc.ncbi.nlm.nih.gov/articles/PMC8119906), [PMC7246229](https://pmc.ncbi.nlm.nih.gov/articles/PMC7246229) |
| 大腿骨の頸体角 | 約 127° (計測の目安) | 一致 (全文。CT で 127.3 ± 5.4°。このモデルは 130°) | [PMC9464406](https://pmc.ncbi.nlm.nih.gov/articles/PMC9464406) |
| 転子部骨折の髄内釘 | 刺入点は大転子の頂部かすこし内側、TAD は 25 mm 未満を目安 | 一致 (全文。30.7 mm を境とする報告もある (PMC5579311)。図の TAD は 20 mm)。後内側の皮質が保たれるかで安定性を分けること、逆斜骨折が不安定なことも一致 ([PMC6610445](https://pmc.ncbi.nlm.nih.gov/articles/PMC6610445) の全文) | [PMC12348001](https://pmc.ncbi.nlm.nih.gov/articles/PMC12348001), [PMC5579311](https://pmc.ncbi.nlm.nih.gov/articles/PMC5579311) |
| 頸部骨折のスクリュー固定 | 転位の少ない骨折に 3 本を逆三角形に、間隔を広くとる。上後方の 1 本は頸部の後ろの皮質を破りやすい | 一致 (全文)。骨頭の血流は主に内側大腿回旋動脈から支帯の枝で届く ([PMC6610445](https://pmc.ncbi.nlm.nih.gov/articles/PMC6610445) の全文)。骨頭壊死は Garden I〜IV で 13.6・12.2・17.0・32.8% ([PMC9408780](https://pmc.ncbi.nlm.nih.gov/articles/PMC9408780) の全文。型ごとの差は有意でない)。人工骨頭の手順は一般的な知識で、未照合 | [PMC10069476](https://pmc.ncbi.nlm.nih.gov/articles/PMC10069476) |
| 変形性股関節症 | 関節裂隙の最小の幅が 2 mm 以下だと股関節の痛みと関連する | 一致 (全文)。日本で寛骨臼形成不全に続くものは 12 病院・1,381 股の 73.8% ([PMC11593972](https://pmc.ncbi.nlm.nih.gov/articles/PMC11593972) の全文)。X 線像の所見は一般的な知識で、未照合 | [PMC3268372](https://pmc.ncbi.nlm.nih.gov/articles/PMC3268372) |
| 人工股関節のカップ | 外転角 40 ± 10°・前捻角 15 ± 10° (Lewinnek)。この範囲でも脱臼は起こる | 一致 (範囲とその根拠の弱さ、X 線像での角度の定義は全文。脱臼した 206 例の 58% が範囲内だったことは検索の抜粋) | [PMC9257731](https://pmc.ncbi.nlm.nih.gov/articles/PMC9257731), [PMC4709312](https://pmc.ncbi.nlm.nih.gov/articles/PMC4709312) |
| 大腿骨頭壊死症 | 原因はステロイド 42.7%・アルコール 27.9% (29 研究 2,095 関節)、反対側にも最大 70%、MRI の線と T2 の二重の線、crescent sign、落ち込み 2 mm で ARCO 3A と 3B | 一致 (全文)。早い時期は X 線で分からないことと治療の選び方は総説の記述。壊死の広さと落ち込む量は推定 | [PMC6737645](https://pmc.ncbi.nlm.nih.gov/articles/PMC6737645), [PMC9076447](https://pmc.ncbi.nlm.nih.gov/articles/PMC9076447), [PMC7152793](https://pmc.ncbi.nlm.nih.gov/articles/PMC7152793) |
| 大腿骨頭の圧迫除去術 | 細い孔は 3〜4 mm、つぶれる前に行う、成功は全体で 65% (32 研究 1,865 人 2,441 関節)、骨や骨髄を加えると成績が上がる | 一致 (全文)。加える効果の根拠が弱いことは検索の抜粋 (PMC13027876)。小転子より下の孔が骨折につながることと術後の荷重制限は一般的な知識で、未照合。孔の位置は推定 | [PMC7152793](https://pmc.ncbi.nlm.nih.gov/articles/PMC7152793), [PMC6737645](https://pmc.ncbi.nlm.nih.gov/articles/PMC6737645), [PMC13027876](https://pmc.ncbi.nlm.nih.gov/articles/PMC13027876) |
| 大腿骨転子下骨折 | 小転子から 5 cm 下まで、股関節周囲の骨折の約 25%、若年の高エネルギー外傷と高齢者の低エネルギー外傷の 2 峰、近位は屈曲・外旋 (腸腰筋)・外転 (中殿筋・小殿筋)、骨幹は内転と短縮、内側の圧迫と外側の引っ張り、血流が乏しい | 一致 (全文)。非定型骨折の条件 (外側の皮質から横、弱い力、両側に起こる) は総説の検索の抜粋。骨折線・ずれ・筋の形は推定 | [PMC9282089](https://pmc.ncbi.nlm.nih.gov/articles/PMC9282089/)、[PMC12811046](https://pmc.ncbi.nlm.nih.gov/articles/PMC12811046/)、[PMC7001599](https://pmc.ncbi.nlm.nih.gov/articles/PMC7001599/)、[PMC12680372](https://pmc.ncbi.nlm.nih.gov/articles/PMC12680372/)、[PMC12681184](https://pmc.ncbi.nlm.nih.gov/articles/PMC12681184/) |
| 大腿骨転子下骨折の髄内釘 | 髄内釘が標準で、大転子からの刺入が多い。偽関節は髄外固定より少ない (相対リスク 0.36)。5° を超える内反は偽関節の危険因子、内側の皮質の整復は保護因子。締結ワイヤーは癒合までが短く手術時間が長い。偽関節の差は有意でない | 一致 (全文)。ただし相対リスク 0.36 は検索の抜粋のみ。ワイヤーと釘の位置は推定 | [PMC12680372](https://pmc.ncbi.nlm.nih.gov/articles/PMC12680372/)、[PMC7815216](https://pmc.ncbi.nlm.nih.gov/articles/PMC7815216/)、[PMC9282089](https://pmc.ncbi.nlm.nih.gov/articles/PMC9282089/)、[PMC12359860](https://pmc.ncbi.nlm.nih.gov/articles/PMC12359860/) |
| 大腿骨骨幹部骨折 | 近位骨片は屈曲・外転・外旋し、遠位は引き上げられて短縮する。同側の頸部骨折を 2〜6% に合併し、見逃されやすい | 一致 (全文)。ただし骨片の向きの記載は転子下骨折の総説で、骨幹の中ほどでは近位骨片のずれは小さくなりうる。出血についての要点は一般的な知識で、未照合 | [PMC8022017](https://pmc.ncbi.nlm.nih.gov/articles/PMC8022017), [PMC3666926](https://pmc.ncbi.nlm.nih.gov/articles/PMC3666926) |
| 大腿骨の順行性髄内釘 | 成人の標準的な治療。健側と 15° を超える回旋の差は回旋変形とされることが多い。釘の弯曲が骨と合わないことがある | 一致 (全文)。先端が遠位の前方の皮質を破りうることも本文で確認 | [PMC7944689](https://pmc.ncbi.nlm.nih.gov/articles/PMC7944689), [PMC5037632](https://pmc.ncbi.nlm.nih.gov/articles/PMC5037632) |
| 下肢のアライメント | HKA は健常成人で 180° に近い (立位。男性 178.5 ± 2.9°、女性 180.1 ± 2.3°)。このモデルは臥位で約 182° | 一致 (全文)。脛骨の近位が 1° 内反するごとに、24 か月で内側の裂隙が狭くなるオッズが 21% 上がる ([PMC7511471](https://pmc.ncbi.nlm.nih.gov/articles/PMC7511471) の全文) | [PMC4017250](https://pmc.ncbi.nlm.nih.gov/articles/PMC4017250) |
| 高位脛骨骨切り術 (内側開大式) | 荷重線の目標は内側縁から約 62%。骨切りは腓骨頭の先端の近くへ向け、外側の皮質を 5〜10 mm 残す。外側の支点の骨折は矯正の誤差や成績不良と関係する | 一致 (全文)。開始点は文献では関節面の 35〜40 mm 下で、図は 35 mm。適応 (活動性が高く内側だけの病変) は一般的な知識で、未照合 | [PMC9377135](https://pmc.ncbi.nlm.nih.gov/articles/PMC9377135), [PMC7923465](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923465), [PMC9703515](https://pmc.ncbi.nlm.nih.gov/articles/PMC9703515) |
| 寛骨臼形成不全 | LCE 角は 25〜40° が正常の目安。20° 未満は症状と変形性股関節症の危険が高い。20〜25° は境界域 | 一致 (全文)。18〜25° を境界域とする論文もある | [PMC7382803](https://pmc.ncbi.nlm.nih.gov/articles/PMC7382803), [PMC6090197](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090197), [PMC8113971](https://pmc.ncbi.nlm.nih.gov/articles/PMC8113971) |
| FAI の cam 型 | α 角 55° 超が目安、無症状の若年成人の 14%、α 角 60° 超で末期の変形性股関節症のオッズ比 3.67、成長期の運動との関連、男性に多い | 一致 (全文)。境の値が 50〜60° と幅があることは検索の抜粋と全文 (使われた値の範囲 45〜60°)。膨らみの形は推定 | [PMC5794674](https://pmc.ncbi.nlm.nih.gov/articles/PMC5794674), [PMC4280287](https://pmc.ncbi.nlm.nih.gov/articles/PMC4280287), [PMC5604278](https://pmc.ncbi.nlm.nih.gov/articles/PMC5604278) |
| FAI の衝突 | 屈曲・内旋で頸部が寛骨臼の縁に当たり、関節唇の損傷と軟骨の剥離を起こす、FADIR テスト | 一致 (全文)。痛む動作の例と、前上方に多いことは一般的な知識。当たる角度は推定 | [PMC6365841](https://pmc.ncbi.nlm.nih.gov/articles/PMC6365841), [PMC4280287](https://pmc.ncbi.nlm.nih.gov/articles/PMC4280287), [PMC5604278](https://pmc.ncbi.nlm.nih.gov/articles/PMC5604278) |
| FAI の pincer 型 | 女性に多い、cross-over sign、手術 1076 人の内訳 (cam 47.6%・両方 44.5%・pincer 7.9%) | 一致 (全文)。LCE 角 40° 超は検索の抜粋。縁の削りすぎは一般的な知識 | [PMC5794674](https://pmc.ncbi.nlm.nih.gov/articles/PMC5794674), [PMC4280287](https://pmc.ncbi.nlm.nih.gov/articles/PMC4280287) |
| FAI の手術 | 関節唇は縫えるなら縫う、術中に屈曲・内旋で確かめる、8 か月後の HOS ADL が理学療法より 10.0 点高い (6.4〜13.6)、削り残しが再手術の最多の理由、削りすぎで密閉が失われる | 一致 (全文)。再手術 50 股の 90% と、削る量の目安 30% (頭頸部移行部の前外側) は検索の抜粋。アンカーの位置は推定 | [PMC6365841](https://pmc.ncbi.nlm.nih.gov/articles/PMC6365841), [PMC8287031](https://pmc.ncbi.nlm.nih.gov/articles/PMC8287031), [PMC4353554](https://pmc.ncbi.nlm.nih.gov/articles/PMC4353554) |
| 寛骨臼周囲骨切り術 | 坐骨・恥骨・腸骨・後柱を切り、後柱の後ろを残す。Y 軟骨が閉じてから行う。40 歳未満で変性が軽い股関節の温存率は 10 年 91%、20 年 68% | 一致 (全文。温存率は総説が引いたメタ解析の値)。骨切りの線は平面で近似したもの | [PMC6090197](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090197), [PMC9604972](https://pmc.ncbi.nlm.nih.gov/articles/PMC9604972) |
| 上腕骨近位端骨折 | 骨折全体の 5〜6%、高齢者で 3 番目に多い。ProFHER 試験では多くの患者で手術の成績が上回らなかった | 一致 (全文。ProFHER は総説の記述)。腱板・大胸筋に引かれる向きは一般的な説明で、個別には未照合 | [PMC10312335](https://pmc.ncbi.nlm.nih.gov/articles/PMC10312335), [PMC9950668](https://pmc.ncbi.nlm.nih.gov/articles/PMC9950668) |
| 上腕骨近位端骨折のプレート固定 | 結節間溝の 5〜10 mm 外側、大結節の先端の 15〜20 mm 下。calcar スクリューは内反の再発を減らす。関節内への突出 5〜20%、骨頭壊死 4〜33% | 一致 (全文) | [PMC5858203](https://pmc.ncbi.nlm.nih.gov/articles/PMC5858203), [PMC5613450](https://pmc.ncbi.nlm.nih.gov/articles/PMC5613450), [PMC9617439](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617439) |
| 前腕骨幹部骨折 | 円回内筋より近位の骨折では近位の骨片が回外・屈曲し、遠位では中間位にとどまる。橈骨の弯曲を減らすと回内 20%・回外 19% 減る。ずれの小さい両骨骨折でも転位・変形癒合しやすい | 一致 (全文)。弯曲の値は屍体実験。骨片のずれは推定 | [PMC4152429](https://pmc.ncbi.nlm.nih.gov/articles/PMC4152429/), [PMC12490583](https://pmc.ncbi.nlm.nih.gov/articles/PMC12490583/), [PMC10424891](https://pmc.ncbi.nlm.nih.gov/articles/PMC10424891/) |
| 前腕骨幹部骨折のプレート固定 | 470 人中 31% に有害事象 (プレート・スクリューの問題 6%、偽関節 5%、神経障害 4%、再骨折 4%)。橈尺骨癒合 1.2〜9.4%。再骨折は抜去 732 人中 52 人、温存 1670 人中 21 人 | 一致 (全文)。橈尺骨癒合の割合は症例報告の中の引用。固定具の位置は推定 | [PMC10424891](https://pmc.ncbi.nlm.nih.gov/articles/PMC10424891/), [PMC13486367](https://pmc.ncbi.nlm.nih.gov/articles/PMC13486367/), [PMC11735362](https://pmc.ncbi.nlm.nih.gov/articles/PMC11735362/), [PMC4152429](https://pmc.ncbi.nlm.nih.gov/articles/PMC4152429/) |
| 橈骨遠位端骨折 | 高齢者の骨折の最大 18%、小児の約 25%。尺側傾斜 22 ± 3°、掌側傾斜 11 ± 5°、尺骨の長さの差 0.7 ± 1.5 mm が正常 | 一致 (全文)。短縮で尺側に負担がかかることは一般的な説明で、個別には未照合 | [PMC3345129](https://pmc.ncbi.nlm.nih.gov/articles/PMC3345129), [PMC9038308](https://pmc.ncbi.nlm.nih.gov/articles/PMC9038308), [PMC3581353](https://pmc.ncbi.nlm.nih.gov/articles/PMC3581353) |
| 橈骨遠位骨端線損傷 | 上肢の成長軟骨損傷で最多、小児の橈骨遠位端骨折の 15〜20%、II 型の成長停止 0〜4.3%、長さの成長の 75%、年少では 20〜30° まで許容、ずれの平均 22.8°・41.4% (51 例) | 一致 (全文)。成長停止は、鋼線固定を含む小さな集団で 21% とする報告もある (PMC7513665)。成長軟骨の高さ・厚さと骨片の形は推定 | [PMC13515140](https://pmc.ncbi.nlm.nih.gov/articles/PMC13515140), [PMC13436675](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436675), [PMC10364841](https://pmc.ncbi.nlm.nih.gov/articles/PMC10364841), [PMC12116895](https://pmc.ncbi.nlm.nih.gov/articles/PMC12116895), [PMC12362666](https://pmc.ncbi.nlm.nih.gov/articles/PMC12362666) |
| 橈骨遠位骨端線損傷の鋼線固定 | 7 日を過ぎたら再整復しない、なめらかな鋼線 1.6〜2.0 mm で成長軟骨の 3% 未満 (目安は 7%)、4〜6 週で抜去 | 一致 (全文)。橈骨神経浅枝と小切開は一般的な知識。鋼線の向きと刺入点は推定 | [PMC13262362](https://pmc.ncbi.nlm.nih.gov/articles/PMC13262362), [PMC13436675](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436675), [PMC7513665](https://pmc.ncbi.nlm.nih.gov/articles/PMC7513665) |
| 掌側プレート固定 | watershed line より近位に置く。遠位に出ると屈筋腱の断裂。背側の皮質を貫かない。65〜70 歳を超えると X 線の値と成績は必ずしも相関しない | 一致 (全文・抄録) | [PMC3828490](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828490), [PMC4444936](https://pmc.ncbi.nlm.nih.gov/articles/PMC4444936), [PMC5137656](https://pmc.ncbi.nlm.nih.gov/articles/PMC5137656) |
| 腱板断裂性関節症 | 広範囲の腱板断裂・上腕骨の上方移動・関節の変形。偽性麻痺 (全文)。AHD の下限 6〜7 mm、浜田分類のグレード 1 は 6 mm 以上、2 は 5 mm 以下 (検索抜粋) | 一致。図は 6 mm → 2 mm | [PMC2981774](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981774), [PMC7846679](https://pmc.ncbi.nlm.nih.gov/articles/PMC7846679), [Clin Orthop Relat Res 2017](https://link.springer.com/article/10.1007/s11999-017-5340-7) |
| 反転型人工肩関節 | 回転中心の内側化で三角筋のてこの腕が伸び、上腕骨の下降で張りが戻る。ノッチングは頸体角 155° で 16.8%、135° で 2.8% (文献により 4.6〜96%)。初回 363 例の合併症 12.6% (不安定性 3.3%、上腕骨側 2.8%、関節窩側 2.5%、感染 2.2%) | 一致 (全文) | [PMC11546102](https://pmc.ncbi.nlm.nih.gov/articles/PMC11546102), [PMC8949196](https://pmc.ncbi.nlm.nih.gov/articles/PMC8949196), [PMC2981774](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981774) |
| 外反母趾の頻度と基準 | 18〜65 歳の 23%、65 歳超の 35.7%。正常は HVA 15° 未満・IMA 9° 未満、中等度は HVA 20〜40°・IMA 11〜16° (図は 33°・12°)。女性、狭い靴、家族歴が関係する | 一致 (全文) | [PMC8696753](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696753) |
| 外反母趾の手術 | 軽度は遠位、中等度以上は近位の骨切り ± 軟部組織の手技。スカーフ骨切り術の 10 年の追跡で HVA が 20° を超える再発が 30% | 一致 (全文)。MTP 関節の外側の軟部組織を緩めるという具体的な内容は未照合 | [PMC8696753](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696753) |
| 母指 CM 関節症 | 閉経後の女性に多い、女性 16〜22%・男性 2〜5%、beak ligament のゆるみと長母指外転筋の牽引で背橈側へ亜脱臼、母指内転筋による内転、MP 関節の代償性の過伸展、grind test、装具と手の訓練で 33 人を 7 年追い 70% が手術を避けた | 一致 (全文の総説 2 つ)。Eaton 分類の 4 が舟状骨との関節の変化を含むことは検索の抜粋。有病率は報告で違う (50〜60 代で男性 11%・女性 33% とするものもある)。ずれと角度は推定 | [PMC3193643](https://pmc.ncbi.nlm.nih.gov/articles/PMC3193643/)、[PMC2684204](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684204/)、[PMC5085928](https://pmc.ncbi.nlm.nih.gov/articles/PMC5085928/) |
| 大菱形骨切除・靱帯再建術 | 橈側手根屈筋腱の半分を付着部につないだまま骨孔に通す、骨孔は関節面から 1 cm 遠位へ、単純な切除より優れるとはいえず合併症が多いとする報告、鋼線や装具で 4〜6 週 | 術式は全文で一致。単純な切除との比較は検索の抜粋 (Cochrane の総説ほか。確実性は低い)。腱の太さ・丸めた腱・沈む量は推定 | [PMC2684204](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684204/)、[PMC8420833](https://pmc.ncbi.nlm.nih.gov/articles/PMC8420833/)、[PMC13717259](https://pmc.ncbi.nlm.nih.gov/articles/PMC13717259/)、[PMC6867923](https://pmc.ncbi.nlm.nih.gov/articles/PMC6867923/)、[PMC6464627](https://pmc.ncbi.nlm.nih.gov/articles/PMC6464627/) |
| リスフラン損傷 | 骨折の 0.2%。初診で 20〜40% が見逃される。靱帯は内側楔状骨と第2中足骨の基部を結び最も強い。fleck sign、荷重時の X 線 | 一致 (全文の総説 2 つ)。ずれの量は推定 | [PMC12616291](https://pmc.ncbi.nlm.nih.gov/articles/PMC12616291/), [PMC12782322](https://pmc.ncbi.nlm.nih.gov/articles/PMC12782322/) |
| リスフラン損傷の固定 | 整復の正確さが成績を最もよく予測し、2 mm を超えるずれは不良。内側楔状骨→第2中足骨のスクリュー、第4・5列は鋼線。再手術は関節固定 13%・内固定 30.48% | 一致 (全文)。固定具の位置は推定 | [PMC12782322](https://pmc.ncbi.nlm.nih.gov/articles/PMC12782322/), [PMC12314232](https://pmc.ncbi.nlm.nih.gov/articles/PMC12314232/), [PMC13488174](https://pmc.ncbi.nlm.nih.gov/articles/PMC13488174/) |
| 第5中足骨基部骨折 (Jones 骨折) | Lawrence・Botte の 3 分類、かかとを上げて前足部が内側へ強制される、骨幹端と骨幹の境は血流の境目、体重をかけない短いギプスで 6〜8 週、ギプスの 44% が治療失敗 (37 人の比較試験)、Zone 1 は早期荷重でよい | 一致 (全文の総説 2 つ)。保存療法で 95% 以上が癒合したとする報告もある (遅れて手術になった例が 44 人中 8 人)。骨折線の高さ・開きは推定 | [PMC5251206](https://pmc.ncbi.nlm.nih.gov/articles/PMC5251206/)、[PMC5155254](https://pmc.ncbi.nlm.nih.gov/articles/PMC5155254/) |
| 第5中足骨基部骨折の髄内スクリュー | ねじ山はすべて骨折線を越える、4.5 mm 以上、太すぎると骨幹が折れる、腓腹神経と短腓骨筋腱の損傷、競技復帰は平均 7.5 週と 8.5 週 | 一致 (全文の総説 2 つ)。スクリューの太さと癒合に関係がないとする報告もある。向きと長さは推定 | [PMC5251206](https://pmc.ncbi.nlm.nih.gov/articles/PMC5251206/)、[PMC5155254](https://pmc.ncbi.nlm.nih.gov/articles/PMC5155254/) |
| 踵骨骨折 | 足根骨で最も多い骨折、全骨折の 1〜2%、約 75% が後距踵関節面に及ぶ。多くは転落による。Böhler 角の正常 25〜40° (20〜40° とする文献もある) | 一致 (全文) | [PMC8564939](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564939), [PMC7923822](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923822) |
| 踵骨骨折後の Böhler 角 | 手術前の平均は Sanders II 型 11.6°、III 型 1.9°、IV 型 −5° (図は約 1°) | 図は平均より小さめ (全文) | [PMC7923822](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923822) |
| 踵骨骨折の手術 | L 字形の外側切開で創合併症 最大 37%・感染 最大 20% (全文)。UK HeFT は手術の利点を示さず、合併症と再手術が多い (検索抜粋)。手術が有利とするメタ解析もある | 一致。載距突起の骨片は **修正** (「ずれにくい」→ 靱帯で距骨につながるが 29.55% ([PMC13877107](https://pmc.ncbi.nlm.nih.gov/articles/PMC13877107))・43.75% ([PMC11897162](https://pmc.ncbi.nlm.nih.gov/articles/PMC11897162)) でずれている。どちらも全文) | [PMC8564939](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564939), [PMC4109620](https://pmc.ncbi.nlm.nih.gov/articles/PMC4109620), [PMC9152199](https://pmc.ncbi.nlm.nih.gov/articles/PMC9152199) |
| 舟状骨骨折 | 手根骨骨折の約 60%。70〜80% が腰部。見逃して治療されないと最大 12% が癒合しない。humpback 変形は掌側皮質の短縮による | 一致 (全文) | [PMC4405116](https://pmc.ncbi.nlm.nih.gov/articles/PMC4405116) |
| 舟状骨の血流 | 主に遠位から逆行性に入り、近位の骨片の壊死が多い | 一致 (検索抜粋と、近位の壊死の割合は全文) | [PMC4405116](https://pmc.ncbi.nlm.nih.gov/articles/PMC4405116), [PMC2780658](https://pmc.ncbi.nlm.nih.gov/articles/PMC2780658) |
| 舟状骨のスクリュー固定 | 屍体で、中央に通すと端に寄せたときより 43% 硬い (12.7 対 8.9 N/mm)。ずれ 2 mm 以下ならまずギプス (SWIFFT、439 例、1 年の PRWE に差なし) | 一致 (検索抜粋)。ねじの間隔の差で圧迫される仕組みは未照合 | [Orthobullets の抄録 12533575](https://orthobullets.com/evidence/12533575), [PubMed 32771106](https://pubmed.ncbi.nlm.nih.gov/32771106/) |
| 鎖骨骨幹部骨折 | 成人の骨折の 5〜10%、その 70〜80% が中央 1/3。手術の絶対適応は開放骨折・floating shoulder・神経血管損傷。9 か月の非癒合は保存 11%、手術 0.8% (Clavicle Trial) | 一致 (頻度と適応は全文、非癒合は検索抜粋) | [PMC9709498](https://pmc.ncbi.nlm.nih.gov/articles/PMC9709498), [PubMed 28816894](https://pubmed.ncbi.nlm.nih.gov/28816894/) |
| 鎖骨骨幹部骨折のずれ | 内側の骨片は胸鎖乳突筋で上へ、外側の骨片は肩の重みで下へ・前へ回る | 一致 (総説の検索抜粋) | [Orthop Res Rev (S340538)](https://www.tandfonline.com/doi/abs/10.2147/ORR.S340538) |
| 鎖骨のプレート固定 | 上面と前下面のどちらも安全で有効。上から下へのスクリューでは鎖骨下静脈などに注意 | 一致 (上面と前下面の比較は抄録、血管は検索抜粋)。抜去の頻度は上面と前下面で差なし (オッズ比 1.16、95% CI 0.82〜1.65。[PMC12982885](https://pmc.ncbi.nlm.nih.gov/articles/PMC12982885) の全文) | [PMC5536688](https://pmc.ncbi.nlm.nih.gov/articles/PMC5536688), [Sci Rep 2021](https://www.nature.com/articles/s41598-021-01625-4) |
| 脛骨高原骨折 | 188 件の CT で Schatzker II 型が 74 件 (39%)、陥没は平均 7.85 mm。103 例の MRI で外側半月板の大きな断裂 81% | 一致 (全文) | [PMC5002333](https://pmc.ncbi.nlm.nih.gov/articles/PMC5002333), [PMC5367528](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367528) |
| 脛骨高原骨折のプレート固定 | 関節面を持ち上げて骨を詰め、関節面の下に並べたスクリューと外側のロッキングプレートで支える。部分荷重 6 週、全荷重 10 週 | 一致 (全文。荷重の時期は 24 例の報告の値) | [PMC5474413](https://pmc.ncbi.nlm.nih.gov/articles/PMC5474413), [PMC5367528](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367528) |
| 脛骨骨幹部骨折 | 15% 以上が開放骨折。コンパートメント症候群は 3〜11.5% で、若い人に多い。足趾の他動的な伸展での痛みが早い徴候 | 一致 (全文)。骨片のずれの向きは図示のために決めたもので、出典はない | [PMC9969004](https://pmc.ncbi.nlm.nih.gov/articles/PMC9969004), [PMC6958679](https://pmc.ncbi.nlm.nih.gov/articles/PMC6958679), [PMC4676866](https://pmc.ncbi.nlm.nih.gov/articles/PMC4676866), [PMC10425000](https://pmc.ncbi.nlm.nih.gov/articles/PMC10425000) |
| 脛骨の髄内釘 | 転位のある骨幹部骨折の標準的な治療。刺入点は関節面の前縁で、外側顆間結節のすぐ内側。術後に膝の前の痛みが多い | 一致 (全文) | [PMC4676866](https://pmc.ncbi.nlm.nih.gov/articles/PMC4676866) |
| 下腿の急性コンパートメント症候群 | 骨折が約 75%、35 歳以下に多い。男性 7.3・女性 0.7 (10 万人年)。ほとんどで前方の区画が侵される。拡張期血圧との差 30 mmHg 以下。8〜24 時間の虚血で戻らないことがある | 一致 (全文)。脈が保たれることは「区画の圧が動脈圧を超えることは少ない」という記載から。区画の形・神経と血管の位置・ふくらむ量は推定 | [PMC4970751](https://pmc.ncbi.nlm.nih.gov/articles/PMC4970751), [PMC11268266](https://pmc.ncbi.nlm.nih.gov/articles/PMC11268266), [PMC2851121](https://pmc.ncbi.nlm.nih.gov/articles/PMC2851121) |
| 下腿の筋膜切開術 | 前外側と後内側の 2 か所がもっとも多い。外側 1 か所の方法もある。長さ 15〜16 cm 以上。24〜72 時間ごとに確かめ、7〜10 日で閉じるか植皮。浅腓骨神経、伏在静脈・伏在神経の損傷 | 一致 (全文)。切開の位置と開く幅は推定 | [PMC4970751](https://pmc.ncbi.nlm.nih.gov/articles/PMC4970751), [PMC11268266](https://pmc.ncbi.nlm.nih.gov/articles/PMC11268266), [PMC2851121](https://pmc.ncbi.nlm.nih.gov/articles/PMC2851121) |
| 変形性膝関節症 | 内反は内側の変形性膝関節症の進行の危険因子。狭小化は荷重位の X 線で見る。運動療法と減量が治療の基本 | 内反と進行は一致 (全文)。X 線と治療は検索の抜粋だけで確認 (本文は未照合) | [PMC9945354](https://pmc.ncbi.nlm.nih.gov/articles/PMC9945354), [AAFP 2018](https://www.aafp.org/pubs/afp/issues/2018/0415/p523.html), [AAFP 2021](https://www.aafp.org/pubs/afp/issues/2021/0115/p120.html) |
| 人工膝関節全置換術 | 機械的アライメント法は部品を機能軸に直角に置く。キネマティックアライメント法との満足度の差は示されていない。10〜20% が不満足 | 一致 (全文)。骨切りの厚さは図示のために決めた値 | [PMC11267171](https://pmc.ncbi.nlm.nih.gov/articles/PMC11267171), [PMC12487995](https://pmc.ncbi.nlm.nih.gov/articles/PMC12487995), [PMC12590092](https://pmc.ncbi.nlm.nih.gov/articles/PMC12590092) |
| 人工膝関節単顆置換術 | 内側の骨どうしが当たる関節症・外側の軟骨と前十字靱帯が保たれる・戻せる内反、合併症が少なく入院が短い、再置換は全置換術の 1.96 倍 (登録)〜2.29 倍 (臨床研究)、原因はゆるみと残した関節の進行 | 一致 (全文)。1〜5° の内反を残す目標も一致。向きと進行に関連がなかった研究は検索の抜粋で確認 | [PMC9869032](https://pmc.ncbi.nlm.nih.gov/articles/PMC9869032/)、[PMC4971035](https://pmc.ncbi.nlm.nih.gov/articles/PMC4971035/)、[PMC11582169](https://pmc.ncbi.nlm.nih.gov/articles/PMC11582169/)、[PMC8458185](https://pmc.ncbi.nlm.nih.gov/articles/PMC8458185/)、[PMC11959499](https://pmc.ncbi.nlm.nih.gov/articles/PMC11959499/)、[PMC4632649](https://pmc.ncbi.nlm.nih.gov/articles/PMC4632649/)、[PMC6383371](https://pmc.ncbi.nlm.nih.gov/articles/PMC6383371/) |
| ペルテス病 | 3〜12 歳 (多いのは 5〜7 歳)・男児が 3〜5 倍・両側 10〜24%、膝の痛みと外転・内旋の制限、4 つの病期と期間、Herring 分類、長期の見通し 60〜80% で良好、Stulberg V で 50 歳までの重い関節症 | 一致 (全文) | [PMC8922924](https://pmc.ncbi.nlm.nih.gov/articles/PMC8922924/)、[PMC11903597](https://pmc.ncbi.nlm.nih.gov/articles/PMC11903597/) |
| ペルテス病の大腿骨内反骨切り | 8 歳を超える Herring B・B/C で手術のほうが良い、短縮の平均 8.2 mm (8 歳未満 4.1 mm、8 歳以上 12.3 mm)、15〜20° に曲げたプレート、15° を超える内反を避ける勧め | 一致 (全文)。子どもの頸体角の平均「130〜150° 台」は、小児期の平均 151° (PMC12482488) と手術前の平均 135.7° (PMC11792309) から書いた幅 | [PMC11903597](https://pmc.ncbi.nlm.nih.gov/articles/PMC11903597/)、[PMC12482488](https://pmc.ncbi.nlm.nih.gov/articles/PMC12482488/)、[PMC5071238](https://pmc.ncbi.nlm.nih.gov/articles/PMC5071238/)、[PMC11792309](https://pmc.ncbi.nlm.nih.gov/articles/PMC11792309/) |
| 上方の関節唇損傷 (SLAP) | Snyder の 4 型と II 型が 41〜55%、転倒・牽引・投球 (peel-back)、確定できる診察法がない、sublabral recess との区別、手術をしない治療で約 3 分の 2 が軽くなる | 一致 (全文)。3 分の 2 は総説の著者の見込み | [PMC6110065](https://pmc.ncbi.nlm.nih.gov/articles/PMC6110065/)、[PMC3143955](https://pmc.ncbi.nlm.nih.gov/articles/PMC3143955/)、[PMC10879901](https://pmc.ncbi.nlm.nih.gov/articles/PMC10879901/) |
| SLAP 修復術 | 腱の付け根よりうしろのアンカー、35〜40 歳を境に腱固定術、118 人の比較試験で修復・腱固定・見せかけの手術に差なし (6・24 か月)、35 歳未満の競技復帰に差なし (85% と 79%)、失敗の原因はこわばりが最多 | 一致 (全文) | [PMC5754846](https://pmc.ncbi.nlm.nih.gov/articles/PMC5754846/)、[PMC6110065](https://pmc.ncbi.nlm.nih.gov/articles/PMC6110065/)、[PMC9218463](https://pmc.ncbi.nlm.nih.gov/articles/PMC9218463/) |
| 距骨の骨軟骨損傷 | けがの覚えがない人が 24%、外側はほぼ必ずけがに続き浅い薄片・内側は 62〜64% で深く嚢胞を作りやすい、Berndt–Harty の 4 段階、まず保存治療 | 一致 (全文)。けがに続く割合は外側 94〜100% | [PMC8323653](https://pmc.ncbi.nlm.nih.gov/articles/PMC8323653/)、[PMC5620407](https://pmc.ncbi.nlm.nih.gov/articles/PMC5620407/)、[PMC10408332](https://pmc.ncbi.nlm.nih.gov/articles/PMC10408332/) |
| 距骨への自家骨軟骨柱移植 | 15 mm・150 mm² の境、15 mm 未満 73 関節はすべて良好・大きい 32 関節で良好は 1、内果の骨切り、膝の採取部の問題 6.7〜10.8% (26 研究) | 一致 (全文)。26 研究という数は検索の抜粋 (PMC7000024) で確認 | [PMC8323653](https://pmc.ncbi.nlm.nih.gov/articles/PMC8323653/)、[PMC10408332](https://pmc.ncbi.nlm.nih.gov/articles/PMC10408332/)、[PMC4297142](https://pmc.ncbi.nlm.nih.gov/articles/PMC4297142/)、[PMC10958247](https://pmc.ncbi.nlm.nih.gov/articles/PMC10958247/)、[PMC7000024](https://pmc.ncbi.nlm.nih.gov/articles/PMC7000024/) |
| 足関節両果骨折 | 回外・外旋型 (Weber B) が最多で最大 80%。内側の関節裂隙が 4 mm を超えると三角靱帯の断裂を疑う。距骨の外側へのずれで接触面積が減り、圧が上がる | 一致 (全文)。4 mm の精度には異論もある。ずれの量は図示のために決めた値 | [PMC3535131](https://pmc.ncbi.nlm.nih.gov/articles/PMC3535131), [PMC5994620](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994620), [PMC8152440](https://pmc.ncbi.nlm.nih.gov/articles/PMC8152440) |
| 足関節骨折の骨接合 | 外果はラグスクリューと中和プレート、内果は平行な 2 本のスクリュー。固定後にフックテスト | 一致 (全文) | [PMC5994620](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994620) |
| 仙骨骨折の部位と神経損傷 | Denis I 6%・II 28%・III 56%。後の CT の研究では 1.9%・5.8%・8.6% | 一致 (前者は全文の総説、後者は検索抜粋)。骨折線は仙骨孔を通る形にした。ずれの量は推定 | [PMC7265089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7265089), [Washington Univ.](https://profiles.wustl.edu/en/publications/relationship-of-sacral-fractures-to-nerve-injury-is-the-denis-cla/) |
| 腸骨仙骨スクリュー | 位置の不良は最大 17%。仙骨翼の前の L5 神経根を傷つけうる。上位仙骨の変異は 41% (104 例) で、安全な通り道が狭くなる | 一致 (全文)。S1 スクリューの位置は骨の余裕から計算 (軸から骨の表面まで 6 mm) | [PMC6879436](https://pmc.ncbi.nlm.nih.gov/articles/PMC6879436), [PMC6221427](https://pmc.ncbi.nlm.nih.gov/articles/PMC6221427) |
| 寛骨臼後壁骨折 | 寛骨臼骨折で最多、ほぼ 3 分の 1。坐骨神経麻痺は約 16%、後方脱臼があると約 40% | 一致 (全文)。麻痺の割合は報告で幅がある (5〜33%、メタ解析では外傷によるもの 9%)。骨片の大きさ・ずれ・脱臼の位置は推定 | [PMC3954867](https://pmc.ncbi.nlm.nih.gov/articles/PMC3954867), [PMC3095781](https://pmc.ncbi.nlm.nih.gov/articles/PMC3095781), [PMC10902080](https://pmc.ncbi.nlm.nih.gov/articles/PMC10902080) |
| 後壁のプレート固定 | 骨頭を型にめり込みを戻す。プレートは曲げ足りない形。2 mm を超えるずれは関節症と関連。関節症 20〜50%、手術による坐骨神経麻痺 2〜6% | 一致 (全文)。プレートとスクリューの位置は骨の面から計算 (軸は骨頭中心から 27.5 mm 以上離す。推定) | [PMC3954867](https://pmc.ncbi.nlm.nih.gov/articles/PMC3954867), [PMC3095781](https://pmc.ncbi.nlm.nih.gov/articles/PMC3095781), [PMC6420740](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420740) |
| 脊椎骨盤解離 (U 型の仙骨骨折) | 縦の骨折だけが 90%、U・H・ラムダ・T 型が 3〜6%。横の骨折は前へ倒れる型 (Roy-Camille I・II) が 93%。高齢者の脆弱性骨折は H 型が最多で、縦の骨折線は仙骨翼を通り仙骨孔を避ける | 一致 (全文)。骨折線の位置と 22°・5 mm の動きは推定。PI が大きくなるのは計測の結果で、固定で PI を戻すという記載と合う | [PMC7265089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7265089), [PMC9204239](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204239), [PMC6820893](https://pmc.ncbi.nlm.nih.gov/articles/PMC6820893) |
| 腰椎骨盤固定 | 術後すぐに全荷重できる。開創での感染は最大 50%。骨が付いたあと抜去することが多い。腸骨仙骨スクリューを足すと triangular osteosynthesis | 一致 (全文) | [PMC7265089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7265089), [PMC6820893](https://pmc.ncbi.nlm.nih.gov/articles/PMC6820893), [PMC9204239](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204239) |
| 脆弱性骨盤骨折 (FFP) | I: 前だけ、II: 後ろにずれなし、III: 片側のずれ、IV: 両側のずれ。II が 50〜54%。恥骨枝の骨折には CT を勧める。仙骨翼の骨折は両側に多い。早く動けるなら保存治療 | 一致 (全文) | [PMC6394185](https://pmc.ncbi.nlm.nih.gov/articles/PMC6394185/)・[PMC9204239](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204239/)・[PMC9360063](https://pmc.ncbi.nlm.nih.gov/articles/PMC9360063/) |
| 寛骨臼の両柱骨折 | spur sign が特徴で、閉鎖孔斜位でもっともよく見える。高齢者で多い型 (3,157 例の集計で 19%)。secondary congruence があれば保存治療もできる | 一致 (全文。19% だけは検索抜粋)。骨折線の位置と骨片の動き (骨頭 13 mm 内側・6 mm 上) は推定 | [PMC11576829](https://pmc.ncbi.nlm.nih.gov/articles/PMC11576829), [PMC7656468](https://pmc.ncbi.nlm.nih.gov/articles/PMC7656468), [PMC9751531](https://pmc.ncbi.nlm.nih.gov/articles/PMC9751531) |
| 寛骨臼の横骨折 | transtectal・juxtatectal・infratectal に分ける。roof arc 角 45° 以上なら荷重部は保たれる。横骨折を含む 48 例の半分強 (26 例) が後壁骨折を合併。合併した 55 例で脱臼 63.6%・坐骨神経損傷 14.5% | 一致 (全文)。骨折線の位置と約 10 mm のずれは推定 | [PMC12690822](https://pmc.ncbi.nlm.nih.gov/articles/PMC12690822), [PMC6420740](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420740), [PMC13453618](https://pmc.ncbi.nlm.nih.gov/articles/PMC13453618) |
| 横骨折の後方固定 | roof arc 角 45° 未満で 2 mm を超えるずれがあれば前柱にラグスクリューを足す (55 例)。前柱を固定してもしなくても成績に差がない (後壁骨折を合併した 35 例) | 一致 (全文)。前柱の整復を指や透視で確かめることと、前柱スクリューが血管に近いことは一般的な知識で、文献では確かめていない。スクリューの位置は計算 (骨の余裕 4.7 mm) | [PMC13453618](https://pmc.ncbi.nlm.nih.gov/articles/PMC13453618), [PMC2719284](https://pmc.ncbi.nlm.nih.gov/articles/PMC2719284) |
| 両柱骨折の前方固定 | 片方の柱のプレート + 反対の柱のラグスクリューは、両方の柱のプレートに力学で劣らない。Stoppa 法では閉鎖神経・血管と腸腰血管に注意 | 一致 (全文)。前柱から先に合わせる順番は一般的な手順で、この全文では確かめていない。プレートとスクリューの位置は計算で決めた推定 | [PMC12552335](https://pmc.ncbi.nlm.nih.gov/articles/PMC12552335), [PMC3620582](https://pmc.ncbi.nlm.nih.gov/articles/PMC3620582) |
| H 型の脆弱性骨盤骨折 (FFP IVb) | 縦の骨折を結ぶ横の骨折は S1 と S2 の間が多い。片側の骨折から両側へ進むことがある | 一致 (全文)。骨片の動き (9°・5 mm・3 mm) は推定 | [PMC12948919](https://pmc.ncbi.nlm.nih.gov/articles/PMC12948919), [PMC11663159](https://pmc.ncbi.nlm.nih.gov/articles/PMC11663159) |
| 2 本の仙骨貫通スクリュー | 有限要素法で、H 型には 2 本で腰椎骨盤固定・両側の三角固定に近い安定。S1・S2 に平行に 2 本入れる方法が報告されている。通り道が足りない人がいる | 一致 (全文)。位置は計算で、余裕は S1 9.0 mm・S2 5.3 mm | [PMC12948919](https://pmc.ncbi.nlm.nih.gov/articles/PMC12948919), [PMC12470809](https://pmc.ncbi.nlm.nih.gov/articles/PMC12470809), [PMC11663159](https://pmc.ncbi.nlm.nih.gov/articles/PMC11663159) |
| 仙骨を貫くスクリュー | III・IV と、保存治療がうまくいかない II が手術の対象。ずれが小さければ経皮的に固定。通り道は人による差が大きく術前 CT で測る。S2 のほうが取れることが多い。前の骨折の固定も考える | 一致 (全文)。文献の多くは棒 (transsacral bar) とスクリューの両方を扱う | [PMC6394185](https://pmc.ncbi.nlm.nih.gov/articles/PMC6394185/)・[PMC9204239](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204239/) |
| 上腕骨遠位部骨折 (関節内) | 若い人の高エネルギー外傷と高齢女性の低エネルギー外傷。保存治療では機能障害と変形が残りやすい | 一致 (全文)。骨片の動きは推定 | [PMC3087222](https://pmc.ncbi.nlm.nih.gov/articles/PMC3087222) |
| 上腕骨遠位部の 2 枚のプレート | 直角か平行に置く。肘頭骨切りの癒合の遅れ・偽関節は V 字のほうが少ない (遅れは V 字 3.7%、横 10.2%)。術後の尺骨神経障害は 35% の報告と 12.5% の報告がある | 一致 (全文)。力学は平行が強いとする報告が多いが、図は直角の置き方 | [PMC9166263](https://pmc.ncbi.nlm.nih.gov/articles/PMC9166263), [PMC10543770](https://pmc.ncbi.nlm.nih.gov/articles/PMC10543770), [PMC12042785](https://pmc.ncbi.nlm.nih.gov/articles/PMC12042785) |
| 大腿骨遠位部骨折 | 大腿骨骨折の 3〜6%、全骨折の 0.4%。若い男性の高エネルギー外傷と高齢女性の低エネルギー外傷。腓腹筋が遠位の骨片を後ろへ傾ける。転位した骨折で膝窩動脈損傷の危険 | 一致 (全文)。傾き 20°・短縮 12 mm・後方 6 mm は推定 | [PMC5721335](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721335), [PMC10824706](https://pmc.ncbi.nlm.nih.gov/articles/PMC10824706), [PMC11563234](https://pmc.ncbi.nlm.nih.gov/articles/PMC11563234) |
| 大腿骨遠位部のロッキングプレート | 内反への倒れ込みを防ぐ。偽関節 6〜20% (30% までの報告もある) で、開放骨折・肥満・粉砕で多い。近位の穴をすべて埋めない | 一致 (全文) | [PMC12834285](https://pmc.ncbi.nlm.nih.gov/articles/PMC12834285), [PMC12122169](https://pmc.ncbi.nlm.nih.gov/articles/PMC12122169) |
| 小児の大腿骨遠位骨端線損傷 | II 型が最多 (43・64・83%)、II 型の成長障害 58%、大腿骨の長さの約 70% がここで伸びる、膝窩動脈 0〜2.6%・腓骨神経 1〜7%、側副靱帯は成長軟骨より遠位に付く、歩く前の子どもでは虐待を考える | 一致 (全文)。虐待の記載は骨幹端の骨折についてのもの | [PMC8233277](https://pmc.ncbi.nlm.nih.gov/articles/PMC8233277), [PMC9069856](https://pmc.ncbi.nlm.nih.gov/articles/PMC9069856) |
| 小児の大腿骨遠位骨端線損傷の固定術 | ずれたものは整復できても固定、骨幹端のスクリューか成長軟骨を横切るなめらかな鋼線、成長障害は手術 27%・保存 37% (564 例のまとめ) | 一致 (全文)。ねじ山のある物で成長軟骨をまたがないことは検索の抜粋 | [PMC8233277](https://pmc.ncbi.nlm.nih.gov/articles/PMC8233277), [PMC9069856](https://pmc.ncbi.nlm.nih.gov/articles/PMC9069856) |
| 分裂膝蓋骨 | 頻度 0.2〜6%、約半数が両側、Saupe I・II・III 型 5・20・75%、線維軟骨でつながる、運動中と運動後の痛み、まず 6 か月ほどの保存治療 | 一致 (全文)。骨折との見分け方は一般的な知識 | [PMC8366165](https://pmc.ncbi.nlm.nih.gov/articles/PMC8366165), [PMC10226642](https://pmc.ncbi.nlm.nih.gov/articles/PMC10226642), [PMC5621425](https://pmc.ncbi.nlm.nih.gov/articles/PMC5621425), [PMC9359909](https://pmc.ncbi.nlm.nih.gov/articles/PMC9359909) |
| 分裂膝蓋骨の骨片摘出術 | 8 膝で骨片は面積の 6〜11%、6 人が平均 4.7 週で復帰、摘出後の改善と復帰 91% (2015 年のまとめの引用)、外側の解離のしすぎで内側へ不安定、スクリュー固定の例 | 一致 (全文。91% は孫引き) | [PMC9359909](https://pmc.ncbi.nlm.nih.gov/articles/PMC9359909), [PMC11901418](https://pmc.ncbi.nlm.nih.gov/articles/PMC11901418) |
| 膝蓋骨骨折 | 全骨折の 1%。関節面の段差 >2 mm、骨片の離れ >3 mm、伸展機構の断裂が手術の対象。すき間を触れ、脚を伸ばして上げられない。引き寄せ締結法は金属の刺激が多く、直接の圧迫はできないとする実験がある | 一致 (全文) | [PMC8794555](https://pmc.ncbi.nlm.nih.gov/articles/PMC8794555/)・[PMC10934211](https://pmc.ncbi.nlm.nih.gov/articles/PMC10934211/) |
| 前十字靱帯の付着部 | 大腿骨は深い側から 28.5%・顆間窩の屋根から 35.2% (系統的レビューの値の引用)。脛骨は内側縁から 49%、前縁から約 40% | 一致 (全文の引用。脛骨の前後の 40% は検索の抜粋で、36〜43% の幅がある)。図では内側縁から 48% とした | [PMC5990235](https://pmc.ncbi.nlm.nih.gov/articles/PMC5990235), [PMC12715120](https://pmc.ncbi.nlm.nih.gov/articles/PMC12715120), [PMC5444578](https://pmc.ncbi.nlm.nih.gov/articles/PMC5444578), [PMC11554994](https://pmc.ncbi.nlm.nih.gov/articles/PMC11554994) |
| 前十字靱帯断裂 | 骨挫傷 94.8% (外側の脛骨高原に多い)、半月板断裂 70%。88% は接触なしに起こる。待つほど内側半月板の断裂が増える | 一致 (全文)。割合はアメリカンフットボールのプロ選手のもの。脛骨の前方移動 7 mm は推定 | [PMC10273788](https://pmc.ncbi.nlm.nih.gov/articles/PMC10273788), [PMC12232572](https://pmc.ncbi.nlm.nih.gov/articles/PMC12232572), [PMC12956203](https://pmc.ncbi.nlm.nih.gov/articles/PMC12956203) |
| 前十字靱帯再建術 | 失敗の 60〜70% は骨孔の位置などの手技による。年間の断裂率は膝蓋腱 1.16%・ハムストリング 1.70%・四頭筋腱 0.72% (差なし)。膝蓋腱は膝立ちの痛みが多い | 一致 (全文。ハムストリング腱のほうが断裂が多いとする登録研究もある (検索の抜粋))。骨孔の向きは骨の余裕から計算 | [PMC12938237](https://pmc.ncbi.nlm.nih.gov/articles/PMC12938237), [PMC9522752](https://pmc.ncbi.nlm.nih.gov/articles/PMC9522752), [PMC5476329](https://pmc.ncbi.nlm.nih.gov/articles/PMC5476329) |
| 肘頭骨折 | 成人の上肢の骨折の 10%。ずれのないものは保存。ずれのある単純な骨折 (Mayo 2A) は引き寄せ締結法、粉砕・斜骨折はプレート。成績は同程度だが、抜去は引き寄せ締結法が約 2 倍 | 一致 (全文) | [PMC8995360](https://pmc.ncbi.nlm.nih.gov/articles/PMC8995360/) |
| 恥骨結合のプレート固定 | 127 例中 95 例 (75%) で緩み・折損、再手術は 1 例 | 一致 (全文の論文の引用)。循環の破綻への対応を先にすることは一般的な知識で、未照合 | [PMC10030392](https://pmc.ncbi.nlm.nih.gov/articles/PMC10030392) |
| 硬膜外血腫の除去 | 12 時間以内の手術・術前の ASIA・ワルファリンが成績と関係 (181 研究、295 例のレビュー)。2024 年の後ろ向き研究では時間との関連なし、術式は片側椎弓切除 73%・椎弓切除 19%・開窓 8% | 一致 (どちらも検索抜粋)。術後の後弯は一般的な知識で、未照合 | [Neurosurg Rev 2022](https://link.springer.com/10.1007/s10143-022-01914-0), [Acta Neurochir 2024](https://link.springer.com/10.1007/s00701-024-06169-w) |
| 肩関節の前方脱臼 | Hill–Sachs 損傷は初回 71%・反復 85%、Bankart 損傷は 59%・66%。若い運動選手の再不安定は手術なし 75%・早期手術 11.1% (Bottoni の試験の引用) | 一致 (全文)。受傷の形 (外転・外旋)、腋窩神経がもっとも傷つきやすいこと (9.3〜63%)、神経と血流の確認も一致 ([PMC7726393](https://pmc.ncbi.nlm.nih.gov/articles/PMC7726393) の全文)。外見は一般的な知識で、未照合。骨頭の位置とへこみの深さ約 8 mm は推定 | [PMC9165262](https://pmc.ncbi.nlm.nih.gov/articles/PMC9165262), [PMC12415467](https://pmc.ncbi.nlm.nih.gov/articles/PMC12415467) |
| 烏口突起移行術 (Latarjet 法) | 関節窩の欠損の目安は 13.5%〜20〜25%。骨・スリング効果で支える。骨片は関節窩の面と同じ高さに置き、1 cm より内側では再発が多い。再発 8%、合併症 15〜30% (骨片 11.7%、内固定 6.5%、神経 0.7〜4%)。スクリューは 4 mm | 一致 (全文)。外へ出ると関節症の原因になるという点は検索抜粋。切る長さ 24 mm、骨片の位置、スクリューの向き 10° は推定 | [PMC12415467](https://pmc.ncbi.nlm.nih.gov/articles/PMC12415467), [PMC12541792](https://pmc.ncbi.nlm.nih.gov/articles/PMC12541792), [PMC10664849](https://pmc.ncbi.nlm.nih.gov/articles/PMC10664849), [PMC13009775](https://pmc.ncbi.nlm.nih.gov/articles/PMC13009775), [PMC8217356](https://pmc.ncbi.nlm.nih.gov/articles/PMC8217356) |
| バンカート損傷・修復 | アンカーは関節面の縁から 3 mm、いちばん下は 5 時半、3 本以上、10 年以上で再発 20.9% (20 歳未満 36.4%、40 歳以上 8.8%)、骨欠損 16% 以上で失敗しやすい | 一致 (全文)。4 本未満で再発が多いとする研究も 1 件ある。約 6 割の合併は `anterior-shoulder-dislocation` と同じ文献。関節唇の寸法と剥がれる範囲は推定、画像検査と症状は一般的な知識 | [PMC3127762](https://pmc.ncbi.nlm.nih.gov/articles/PMC3127762), [PMC12311240](https://pmc.ncbi.nlm.nih.gov/articles/PMC12311240), [PMC8220618](https://pmc.ncbi.nlm.nih.gov/articles/PMC8220618), [PMC13706244](https://pmc.ncbi.nlm.nih.gov/articles/PMC13706244), [PMC11504916](https://pmc.ncbi.nlm.nih.gov/articles/PMC11504916) |
| 肩鎖関節脱臼 | 肩の外傷の約 9%。20〜40 歳に多く、男性は 8.5 倍。烏口鎖骨間は III 型で 25〜100%、V 型で 100〜300% 広い。III 型は手術の有無で機能に差なし (10 研究、397 例) | 一致 (全文)。III 型と V 型の境は文献により違う。IV・V 型は手術が一般的 (V 型でも保存治療の試みがある)。モデルの距離 (8 → 23 mm、+186%) は推定 | [PMC13049768](https://pmc.ncbi.nlm.nih.gov/articles/PMC13049768), [PMC7062404](https://pmc.ncbi.nlm.nih.gov/articles/PMC7062404), [PMC5745428](https://pmc.ncbi.nlm.nih.gov/articles/PMC5745428), [PMC11896683](https://pmc.ncbi.nlm.nih.gov/articles/PMC11896683) |
| 肩鎖関節脱臼のスーチャーボタン固定 | 整復位の喪失 26.8%、鎖骨・烏口突起の骨折 5.3% (総説の引用)。フックプレートで見られる肩峰下の骨びらんがなく、抜去も要らない。菱形靱帯の位置は肩鎖関節から 2.5 cm | 一致 (全文)。神経・血管が烏口突起の内側を通ることは一般的な知識で、未照合。孔の向き・ボタンの大きさは推定 | [PMC11599409](https://pmc.ncbi.nlm.nih.gov/articles/PMC11599409), [PMC13088785](https://pmc.ncbi.nlm.nih.gov/articles/PMC13088785), [PMC5745428](https://pmc.ncbi.nlm.nih.gov/articles/PMC5745428) |
| 大腿骨頭すべり症 | 平均 12.0 歳 (男児)・11.2 歳 (女児)。半数を超える子どもが肥満。両側は 18〜50%。安定型は歩ける (松葉杖の有無を問わない)、不安定型は歩けない。骨頭壊死は不安定型で 23% (688 股のメタ解析)、安定型はほぼ 0。Klein 線、屈曲時の外旋、膝の痛みと診断の遅れ | 一致 (全文)。すべりの角度 (後方 45°・下方 14°・外旋 20°)、成長軟板の位置と丸みは推定。モデルは成人の骨 | [PMC4063129](https://pmc.ncbi.nlm.nih.gov/articles/PMC4063129), [PMC6460813](https://pmc.ncbi.nlm.nih.gov/articles/PMC6460813), [PMC10217581](https://pmc.ncbi.nlm.nih.gov/articles/PMC10217581), [PMC12310030](https://pmc.ncbi.nlm.nih.gov/articles/PMC12310030) |
| 大腿骨頭すべり症の in situ 固定 | スクリューは成長軟板に直角。後方へずれるほど刺入点は前寄りになる。先端は骨頭の面から 8 mm (総説の引用。透視では遠くに見える)。英国の 513 股で 1 本が 85%、反対側は 2 年で 11.5% がすべり、12.5 歳未満が危険因子。複数本の優位は示されていない | 一致 (全文)。スクリューの太さ・長さは推定 | [PMC6460813](https://pmc.ncbi.nlm.nih.gov/articles/PMC6460813), [PMC13654034](https://pmc.ncbi.nlm.nih.gov/articles/PMC13654034), [PMC9020520](https://pmc.ncbi.nlm.nih.gov/articles/PMC9020520) |
| 棘突起間スペーサーの適応 | II 度以上のすべりと重い骨粗鬆症は適応外。I 度のすべりは適応に含める機種が多いが、意見が分かれる | **修正** (「すべり・骨粗鬆症は適応外になりやすい」→ I 度は多くの機種の適応。適応外とすべきという報告もある。全文) | [PMC9739111](https://pmc.ncbi.nlm.nih.gov/articles/PMC9739111), [PMC13214234](https://pmc.ncbi.nlm.nih.gov/articles/PMC13214234), [PMC4005216](https://pmc.ncbi.nlm.nih.gov/articles/PMC4005216), [PMC4395982](https://pmc.ncbi.nlm.nih.gov/articles/PMC4395982) |
| 経皮的後方固定 | 切開手術より出血・手術時間・感染 (0.3% と 3.4%) が少なく、矯正と痛みは同等。抜去は一律には勧められない | **修正** (「癒合が得られれば抜去できる」に、後弯が進むおそれを追加。全文)。転移・感染への使用は一般的な知識で、未照合 | [PMC4771513](https://pmc.ncbi.nlm.nih.gov/articles/PMC4771513), [PMC6275852](https://pmc.ncbi.nlm.nih.gov/articles/PMC6275852), [PMC10057639](https://pmc.ncbi.nlm.nih.gov/articles/PMC10057639) |
| 椎体置換ケージ | 沈み込みは骨粗鬆症の骨折で 44〜53%。終板の損傷が危険因子 (オッズ比 18.8)。前方の支柱を加えると手術時間・出血が増える | **修正** (「スクリューが折れにくい」→ 負担を減らす。後方だけの群で破損を報告したのは 1 研究。全文) | [PMC8819965](https://pmc.ncbi.nlm.nih.gov/articles/PMC8819965), [PMC13747646](https://pmc.ncbi.nlm.nih.gov/articles/PMC13747646), [PMC5634102](https://pmc.ncbi.nlm.nih.gov/articles/PMC5634102) |
| 腰椎椎間孔狭窄症 | L4/5 と L5/S1 に多い。手術になる腰椎変性疾患の 8〜11%。伸展で狭くなる | 一致 (全文)。Kemp 徴候と治療の選び方は一般的な知識で、未照合 | [PMC11293905](https://pmc.ncbi.nlm.nih.gov/articles/PMC11293905), [PMC7454148](https://pmc.ncbi.nlm.nih.gov/articles/PMC7454148) |
| 分離すべり症 | L5 が 71〜95%。PI は対照より大きく、すべり率と相関 | 一致 (PI は抄録、L5 は全文)。脊柱管が広がることは一般的な知識で、未照合 | [PMC6963352](https://pmc.ncbi.nlm.nih.gov/articles/PMC6963352), [PMC4341142](https://pmc.ncbi.nlm.nih.gov/articles/PMC4341142) |
| 頸椎後方除圧固定の適応と C5 麻痺 | 後弯・不安定性では椎弓形成術より固定。硬く強い後弯は前方。C5 麻痺は 4〜30%、回復は 71〜96% | 一致 (全文) | [PMC13879736](https://pmc.ncbi.nlm.nih.gov/articles/PMC13879736), [PMC12177111](https://pmc.ncbi.nlm.nih.gov/articles/PMC12177111) |
| C1/2 の回旋 | 頸椎の回旋の約半分 | 一致 (全文。50% を超えるとする総説) | [PMC4111952](https://pmc.ncbi.nlm.nih.gov/articles/PMC4111952) |
| 距骨頸部骨折 | 距骨骨折の 45〜50%。Hawkins 分類。骨壊死はもとの報告で I 型 0%・II 型 42%・III 型 91% (総説の幅は 0〜13%・20〜50%・20〜100%)。表面の 60% が軟骨。Hawkins 徴候は 6〜12 週 | 一致 (全文)。ずれの量は推定 | [PMC8697161](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697161), [PMC11509827](https://pmc.ncbi.nlm.nih.gov/articles/PMC11509827) |
| 距骨頸部骨折の固定 | 2 つの切開で整復、スクリュー 2 本、内側の粉砕では外側のプレート。関節症 68% (距骨下 42%)。閉鎖骨折の手術の時期と骨壊死に関連なし | 一致 (全文。時期は 28 例の報告と総説)。スクリューの位置・太さ・長さは推定 | [PMC8697161](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697161), [PMC6686493](https://pmc.ncbi.nlm.nih.gov/articles/PMC6686493) |
| 後十字靱帯の損傷 | ダッシュボード損傷、足首を伸ばした転倒。ストレス X 線の左右差 8 mm 未満・8〜12 mm・12 mm 超の 3 段階。部分断裂は保存治療、伸びて治ることがある | 一致 (全文)。脛骨の後方へのずれ 10 mm は推定 (切ると最大 10.7 mm という屍体の実験がある) | [PMC12875799](https://pmc.ncbi.nlm.nih.gov/articles/PMC12875799), [PMC10658065](https://pmc.ncbi.nlm.nih.gov/articles/PMC10658065), [PMC12459323](https://pmc.ncbi.nlm.nih.gov/articles/PMC12459323) |
| 後十字靱帯の付着部 (図) | 大腿骨は屋根の線の前の端から 45.3%・屋根から 22.5%、脛骨は前縁から 84.1%・内側縁から 50.6% | 全文の平均の割合を、このモデルの骨に当てた。中心どうしの距離は約 23 mm になる | [PMC9627086](https://pmc.ncbi.nlm.nih.gov/articles/PMC9627086) |
| 後十字靱帯再建術 | killer turn、90° 屈曲位で脛骨を前へ引いて固定、透視下の骨孔、二束は後方の安定性で勝るが患者の評価は同じ、競技復帰 44% | 一致 (全文)。骨孔の向き・太さは推定 | [PMC6946428](https://pmc.ncbi.nlm.nih.gov/articles/PMC6946428), [PMC13399788](https://pmc.ncbi.nlm.nih.gov/articles/PMC13399788), [PMC12875799](https://pmc.ncbi.nlm.nih.gov/articles/PMC12875799), [PMC6204629](https://pmc.ncbi.nlm.nih.gov/articles/PMC6204629) |
| 第5中手骨頸部骨折 | 受傷の仕方、掌側の粉砕と骨間筋による背側凸の変形、テープ固定と副子の成績が同等、70° まで許容とする報告が多い (30° で力と動きが落ちる実験もある)、手術の適応 | 一致 (全文)。図の 45° は推定 (手術例の平均 41.2°) | [PMC11995988](https://pmc.ncbi.nlm.nih.gov/articles/PMC11995988), [PMC7451089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7451089), [PMC13090266](https://pmc.ncbi.nlm.nih.gov/articles/PMC13090266) |
| 第5中手骨の髄内スクリュー | 直径 2.4・3.0 mm、長さ 32〜50 mm。37 例で 41.2° → 0.2°、癒合 5.6 週、抜去 2 例。早期の運動、抜去が不要 | 一致 (全文・抄録)。軌道・長さ 40 mm・太さ 3 mm は推定 | [PMC5636507](https://pmc.ncbi.nlm.nih.gov/articles/PMC5636507), [PMC13090266](https://pmc.ncbi.nlm.nih.gov/articles/PMC13090266), [PMC11846569](https://pmc.ncbi.nlm.nih.gov/articles/PMC11846569) |
| 高度すべり症の整復 | 骨盤の釣り合いで整復を選ぶ、腰仙部後弯を直すことを重視 (全文)。偽関節 5.5% と 17.8%、L5 神経根の障害 11〜30% (多くは一時的) | 一致。数値は検索の抜粋で確認 | [PMC10823803](https://pmc.ncbi.nlm.nih.gov/articles/PMC10823803), [PMC4610322](https://pmc.ncbi.nlm.nih.gov/articles/PMC4610322), [PMC7343250](https://pmc.ncbi.nlm.nih.gov/articles/PMC7343250) |
| 仙腸関節固定術 | 誘発テストと関節注射で診断、先端は仙骨孔の外側 (全文)。6 か月の成功 81.4% と 23.9%、偽手術との二重盲検試験では差を示せず (全文) | 要点に効果の議論を足した | [PMC4360612](https://pmc.ncbi.nlm.nih.gov/articles/PMC4360612), [PMC10847054](https://pmc.ncbi.nlm.nih.gov/articles/PMC10847054) |
| PI・SVA・TPA | PI は成長期に増え成人ではほぼ一定。SVA は骨盤の後傾と膝の屈曲で小さくなりうる。TPA は体幹の傾きと骨盤の後傾を合わせた値 | 一致 (全文) | [PMC7302896](https://pmc.ncbi.nlm.nih.gov/articles/PMC7302896), [PMC5853192](https://pmc.ncbi.nlm.nih.gov/articles/PMC5853192) |
| 広範囲腱板断裂 | 2 腱以上か 5 cm 超、腱板断裂の 40%、修復が難しい所見 (AHD < 6 mm・Goutallier 3〜4・偽性麻痺)、再断裂が多い (最大 94%) | 一致 (全文)。棘下筋の走行と働きは一般的な知識。筋の形と縮む量は推定 | [PMC12412289](https://pmc.ncbi.nlm.nih.gov/articles/PMC12412289), [PMC8497660](https://pmc.ncbi.nlm.nih.gov/articles/PMC8497660), [PMC7879184](https://pmc.ncbi.nlm.nih.gov/articles/PMC7879184) |
| 上方関節包再建術 | 適応 (変形が少ない・肩甲下筋と三角筋が働く)、大腿筋膜 6〜8 mm か真皮、関節窩 2 本と大結節 2 列のアンカー、AHD 3.4〜7.1 → 6.0〜9.7 mm、膜の不成功 13.9%・再手術 6.9% | 一致 (全文)。膜の幅・厚さ (5.6 mm) とアンカーの位置は推定 | [PMC12412289](https://pmc.ncbi.nlm.nih.gov/articles/PMC12412289), [PMC7879184](https://pmc.ncbi.nlm.nih.gov/articles/PMC7879184), [PMC8497660](https://pmc.ncbi.nlm.nih.gov/articles/PMC8497660) |
| 下部僧帽筋の移行術 | 適応 (棘上筋・棘下筋の修復不能、外旋の筋力低下、関節症が軽い、肩甲下筋が残るか修復可能、三角筋・僧帽筋の麻痺がない)。T4〜T12 から起こり肩甲棘に付く。腱が短く移植腱が要る。棘下筋と三角筋の間を通し、内外 2 列で留める。副神経は肩甲骨の内側 3〜4 cm。17 肩で挙上 +30°・外旋 +35°、大結節側の剥離 6 肩 (35.2%)。下垂位の外旋のモーメントアームは下部僧帽筋の移行が最大 | 一致 (全文)。筋の輪郭、移植腱の太さと通り道、骨頭が下がる量は推定 | [PMC12828202](https://pmc.ncbi.nlm.nih.gov/articles/PMC12828202), [PMC6267384](https://pmc.ncbi.nlm.nih.gov/articles/PMC6267384), [PMC13383889](https://pmc.ncbi.nlm.nih.gov/articles/PMC13383889) |
| 上腕骨骨幹部骨折 | 橈骨神経が上腕骨の長さの 40.07%・40.5% でうしろの内側の縁、57.57%・57.0% で外側の縁を通る。神経麻痺 11.8%、回復 88.1%、自然回復 90% 超。10〜12 週で回復がなければ筋電図。装具の許容は前方凸 20°・内外反 30°・短縮 3 cm。骨癒合 10〜12 週。偽関節は装具 16〜17%・手術 1〜5%。Holstein-Lewis 骨折は下 1/3 で遠位の骨片が上・橈側へずれる | 一致 (全文)。骨折線の角度、ずれの量、神経の太さは推定 | [PMC7845564](https://pmc.ncbi.nlm.nih.gov/articles/PMC7845564), [PMC12994134](https://pmc.ncbi.nlm.nih.gov/articles/PMC12994134), [PMC10065362](https://pmc.ncbi.nlm.nih.gov/articles/PMC10065362), [PMC13219995](https://pmc.ncbi.nlm.nih.gov/articles/PMC13219995), [PMC10229417](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229417) |
| 上腕骨骨幹部骨折のプレート固定 | 中央・下 1/3 は後方、上・中央は前外側から。4.5 mm 相当で上下 6 皮質以上 (できれば 8 皮質)。神経麻痺だけでは手術の適応にならない。医原性の麻痺 3〜8%、90% 超が回復 | 一致 (全文)。プレートの長さと位置は推定 | [PMC7845564](https://pmc.ncbi.nlm.nih.gov/articles/PMC7845564), [PMC12994134](https://pmc.ncbi.nlm.nih.gov/articles/PMC12994134) |
| 腱板断裂 | 痛みのない断裂のほうが多い (約 2 倍)、全層の断裂は自然に治らない、5 年で 5 mm 以上広がった全層断裂 50%、Cofield 分類の大きさ | 一致 (全文)。図の断裂の大きさと腱の太さは推定 | [PMC5730646](https://pmc.ncbi.nlm.nih.gov/articles/PMC5730646), [PMC6389433](https://pmc.ncbi.nlm.nih.gov/articles/PMC6389433), [PMC8408924](https://pmc.ncbi.nlm.nih.gov/articles/PMC8408924) |
| 腱板修復術 | 二列は付着部を広く覆い固定が強い。再断裂は 3 cm 未満で 19% と 7%、3 cm 超で 45% と 26%。機能の差は一定しない | 一致 (全文)。別のメタ解析では一列と二列の再断裂に有意差がない ([PMC8408924](https://pmc.ncbi.nlm.nih.gov/articles/PMC8408924)) | [PMC6294008](https://pmc.ncbi.nlm.nih.gov/articles/PMC6294008) |
| 肩甲下筋腱断裂 | 腱板で最大・最強、小結節に付く。腱板断裂の 19〜40% に及び、単独は約 4%。外旋の強制で起こる。bear hug は上 1/3 の断裂を見つけやすい。長頭腱の内側への逸脱。Lafosse I〜V 型 | 一致 (全文)。筋の太さと引き込まれる量は推定 | [PMC10426670](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426670), [PMC6334875](https://pmc.ncbi.nlm.nih.gov/articles/PMC6334875) |
| 肩甲下筋腱修復術 | 急な断裂は早期の修復。単独の断裂で関節鏡と切開は同等。固定 4〜6 週、外旋の制限 6 週。再断裂は小さい断裂 6%・大きい断裂 64% (別の報告では治癒 90% 超)。長頭腱の切離・固定 | 一致 (全文)。アンカーの数と位置、糸の掛け方は推定 | [PMC11546781](https://pmc.ncbi.nlm.nih.gov/articles/PMC11546781), [PMC9210481](https://pmc.ncbi.nlm.nih.gov/articles/PMC9210481), [PMC6334875](https://pmc.ncbi.nlm.nih.gov/articles/PMC6334875) |
| 上腕二頭筋長頭腱断裂 | 起始は関節窩の上と関節唇、溝の深さ平均 4 mm。原発の炎症は 5%。急な断裂はまず保存治療で、手術と痛みに差なし、変形は保存治療に多い | 一致 (全文)。短頭が残るので肘が曲がることは一般的な知識。筋腹の形と下がる量は推定 | [PMC5497000](https://pmc.ncbi.nlm.nih.gov/articles/PMC5497000) |
| 上腕二頭筋長頭腱の腱固定術 | 適応 (保存治療の失敗、25% を超える部分断裂、不安定)。ポパイ変形は切離術に多い (10 試験、オッズ比 3.34)。痛み・肘屈曲の力に差なし。若い人は固定術、高齢者は切離術。固定の高さによる差は小さい | 一致 (全文)。Constant スコアは固定術がわずかによいとする解析がある。アンカーの位置と糸は推定 | [PMC5497000](https://pmc.ncbi.nlm.nih.gov/articles/PMC5497000), [PMC10003204](https://pmc.ncbi.nlm.nih.gov/articles/PMC10003204), [PMC9557260](https://pmc.ncbi.nlm.nih.gov/articles/PMC9557260), [PMC13723245](https://pmc.ncbi.nlm.nih.gov/articles/PMC13723245) |
| 半月板断裂 | 荷重の半分以上を伝える、血管は大人で外縁の 10〜25%、全摘で接触面が約 50% 減り力が 2〜3 倍、バケツ柄状は半月板損傷の約 10%、ロッキング | 一致 (全文)。「内側は C 字形、外側はより丸い」は検索の抜粋のみ ([PMC9463428](https://pmc.ncbi.nlm.nih.gov/articles/PMC9463428))。輪郭・幅・裂ける位置は推定 | [PMC3161498](https://pmc.ncbi.nlm.nih.gov/articles/PMC3161498), [PMC11250138](https://pmc.ncbi.nlm.nih.gov/articles/PMC11250138), [PMC13086614](https://pmc.ncbi.nlm.nih.gov/articles/PMC13086614) |
| 半月板縫合術 | 失敗 14.8〜29.3% でバケツ柄状はほかの形より失敗しやすい、切除より縫合が成績がよく関節症が遅い、固定は平均 11 か所、前十字靱帯の同時再建の効果は一定しない | 一致 (全文)。糸の本数と位置は模式 | [PMC11250138](https://pmc.ncbi.nlm.nih.gov/articles/PMC11250138) |
| 寛骨臼の T 型骨折 | 横骨折に閉鎖孔を通る縦の骨折が加わる。後壁骨折を伴うと整復が難しく成績が悪い | 一致 (全文)。骨折線の位置とずれは推定。閉鎖孔の輪の切れ目で横骨折と見分けることは一般的な知識で、未照合 | [PMC8867678](https://pmc.ncbi.nlm.nih.gov/articles/PMC8867678), [PMC6420740](https://pmc.ncbi.nlm.nih.gov/articles/PMC6420740) |
| 寛骨臼の T 型骨折の固定 | 73 例で、進入法は整復にも成績にも影響せず、解剖学的整復が成績を左右した。良以上は T 型だけで 94%、後壁を伴うと 75% | 一致 (全文)。前柱のスクリューが後柱の骨片に入ると整復できなくなることは一般的な知識で、未照合 | [PMC11129954](https://pmc.ncbi.nlm.nih.gov/articles/PMC11129954) |
| 膝蓋骨脱臼 | MPFL の長さは平均 56.9 mm (46〜75)、厚さ 0.44 mm、別の報告で 1.1〜1.7 mm。伸展から 30° までは膝蓋骨が溝の外にある。再脱臼は初回のあと 17%、繰り返す人で 49% | 一致 (全文)。初回後の再脱臼は「40% 近い」とする記載も同じ総説にある。モデルの靱帯は 63〜70 mm でやや長い。切れる場所と外れる量は推定 | [PMC4570947](https://pmc.ncbi.nlm.nih.gov/articles/PMC4570947), [PMC7944812](https://pmc.ncbi.nlm.nih.gov/articles/PMC7944812) |
| 内側膝蓋大腿靱帯の再建 | 付着部は内側上顆の近位 9.5 mm・後方 5.0 mm、30° 屈曲で膝蓋骨と大腿骨の外側の縁をそろえて固定、装具と比べた再脱臼のオッズ比 0.17 (6 研究 325 例) | 一致 (全文)。モデルの内側上顆の点は解剖より高いので、付着部は内転筋結節に当たる角を基準に置いた。孔が近位にずれると曲げたときに張り、遠位にずれるとゆるむことも一致 ([PMC11159569](https://pmc.ncbi.nlm.nih.gov/articles/PMC11159569)、[PMC8735765](https://pmc.ncbi.nlm.nih.gov/articles/PMC8735765) の全文) | [PMC4570947](https://pmc.ncbi.nlm.nih.gov/articles/PMC4570947), [PMC11656640](https://pmc.ncbi.nlm.nih.gov/articles/PMC11656640) |
| 足関節の外側靱帯損傷 | 足関節の外傷の最大 85%、急性の約 20% が慢性の不安定になる。長さは前距腓靱帯 12.0〜24.8 mm、踵腓靱帯 18.5〜35.8 mm | 割合と長さの範囲は一致 (全文。長さは [PMC10860354](https://pmc.ncbi.nlm.nih.gov/articles/PMC10860354))。前距腓靱帯がいちばん弱く先に切れること、両方の断裂が 20% であることも一致 ([PMC5367574](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367574) の全文)。見落としやすい骨折は一般的な知識で、未照合。傾き 15° は慢性例の術前平均 15.4° に合わせ、前へのずれ 6 mm は推定 | [PMC8792544](https://pmc.ncbi.nlm.nih.gov/articles/PMC8792544), [PMC12663060](https://pmc.ncbi.nlm.nih.gov/articles/PMC12663060), [PMC11899996](https://pmc.ncbi.nlm.nih.gov/articles/PMC11899996) |
| 足関節の外側靱帯修復術 | 直接の修復 (Broström 法・Broström-Gould 法) が第一選択、関節鏡と直視下で同等、組織が悪い・全身の弛緩・再手術では移植腱の再建。テープ補強の 94 例で傾き 15.4° → 2.7°、再発 2.1% | 一致 (全文。[PMC8792544](https://pmc.ncbi.nlm.nih.gov/articles/PMC8792544) は抄録)。アンカーと糸の掛け方は模式 | [PMC13462199](https://pmc.ncbi.nlm.nih.gov/articles/PMC13462199), [PMC11899996](https://pmc.ncbi.nlm.nih.gov/articles/PMC11899996) |
| Tillaux 骨折 | 成長軟骨は 12〜17 歳に中央・前内側・後内側・外側の順に閉じる、外旋で前下脛腓靱帯が剥がす、Salter-Harris III 型、大人では靱帯が切れやすい、2 mm 以上で手術、CT のほうが感度が高い | 一致 (全文)。閉じる順は、後内側でなく後外側とする総説もある (PMC4912125)。骨片の大きさと開く角度は推定 | [PMC7885736](https://pmc.ncbi.nlm.nih.gov/articles/PMC7885736), [PMC4912125](https://pmc.ncbi.nlm.nih.gov/articles/PMC4912125) |
| Tillaux 骨折の固定 | 底屈・内旋で整復、段差 1〜2 mm 未満、114 人の系統的レビューで成績は良好、変形が残ったのは非手術例だけ | 一致 (全文)。骨端の中を成長軟骨に平行に通すことは一般的な知識。スクリューの太さと向きは推定 | [PMC7885736](https://pmc.ncbi.nlm.nih.gov/articles/PMC7885736), [PMC4912125](https://pmc.ncbi.nlm.nih.gov/articles/PMC4912125) |
| 三平面骨折 | 正面で III 型・側面で II 型に見える、Tillaux より年少、外側型が最多、2 mm 以下に見えた判定の 39% が CT で 2 mm 超、早期閉鎖 最大 21% | 一致 (全文)。39% は 25 例を 5 人が 2 回ずつ読んだ判定の割合。早期閉鎖は懸念が少ないとする総説もある (PMC4912125)。骨折線と動きは推定 | [PMC13253023](https://pmc.ncbi.nlm.nih.gov/articles/PMC13253023), [PMC4912125](https://pmc.ncbi.nlm.nih.gov/articles/PMC4912125), [PMC13805279](https://pmc.ncbi.nlm.nih.gov/articles/PMC13805279) |
| ピロン骨折 | 縦の力で距骨が突き上げる、下肢の骨折の約 1%、Chaput (前外側)・Volkmann (後外側)・内側の骨片、早期の切開で創の合併症 34%・深い感染 37%、外傷後の関節症 26% | 一致 (全文)。頻度は「約 1% とされるが正確には不明」。骨折線とずれは推定 | [PMC10392439](https://pmc.ncbi.nlm.nih.gov/articles/PMC10392439), [PMC4666229](https://pmc.ncbi.nlm.nih.gov/articles/PMC4666229), [PMC11960713](https://pmc.ncbi.nlm.nih.gov/articles/PMC11960713) |
| ピロン骨折の創外固定 | 2 段階が標準、デルタ型 (脛骨 2 本と踵骨 1 本)、棒が後ろへ引く、中足部のピン、腓骨の固定は意見が分かれる | 一致 (全文)。ピンの高さ・向き・太さは推定 | [PMC10392439](https://pmc.ncbi.nlm.nih.gov/articles/PMC10392439), [PMC11960713](https://pmc.ncbi.nlm.nih.gov/articles/PMC11960713) |
| ピロン骨折のプレート固定 | しわと水ぶくれの治癒を待つ、7〜14 日、前の骨折線の出口で進入を選ぶ、深い感染は最大 9% | 一致 (全文)。腓骨→関節面→骨移植→プレートの順は一般的な知識。プレートの形と位置は推定 | [PMC10392439](https://pmc.ncbi.nlm.nih.gov/articles/PMC10392439), [PMC3796922](https://pmc.ncbi.nlm.nih.gov/articles/PMC3796922) |
| アキレス腱断裂 | 付着部から 2〜6 cm 上、血流が乏しい所。年間 10 万人あたり 7〜40 件で増加、若年から中年の男性。Thompson テスト。いちばん細い所の幅 1.6 cm、厚さ 3.9〜5.9 mm | 一致 (全文)。幅と厚さは検索の抜粋のみ ([PMC9808123](https://pmc.ncbi.nlm.nih.gov/articles/PMC9808123), [PMC3609991](https://pmc.ncbi.nlm.nih.gov/articles/PMC3609991))。最大 25% が見逃されること ([PMC7804867](https://pmc.ncbi.nlm.nih.gov/articles/PMC7804867))、足先を下げた位置での固定から始めること ([PMC6215245](https://pmc.ncbi.nlm.nih.gov/articles/PMC6215245)) も全文で一致。歩けることがあるのは一般的な知識で未照合。断端の間隔 30 mm は推定 | [PMC12778369](https://pmc.ncbi.nlm.nih.gov/articles/PMC12778369), [PMC12624965](https://pmc.ncbi.nlm.nih.gov/articles/PMC12624965) |
| アキレス腱縫合術 | 再断裂は手術 2.7%・手術なし 9.5% (14 の比較試験)。腓腹神経の損傷は小切開 5%・直視下 3%。Krackow 法は Kessler・Bunnell より強いとする報告 | 一致 (全文)。機能の差が小さいことは検索の抜粋、糸が締まるしくみは一般的な知識。糸の掛け方は模式 | [PMC12624965](https://pmc.ncbi.nlm.nih.gov/articles/PMC12624965), [PMC9500605](https://pmc.ncbi.nlm.nih.gov/articles/PMC9500605), [PMC12778369](https://pmc.ncbi.nlm.nih.gov/articles/PMC12778369) |
| 膝の内側側副靱帯損傷 | もっとも多い膝の靱帯損傷。開き 3〜5 mm・6〜10 mm・10 mm 超で I〜III 度。大腿骨側で切れやすい。脛骨の付着部は関節面の約 6 cm 下、長さ 9〜12 cm、幅 11〜12 mm | 割合・等級・切れる場所は一致 (全文)。脛骨の付着部は関節から 46〜60 mm、長さ 90〜110 mm、幅は大腿骨側 11.35 mm・脛骨側 12.30 mm (PMC9365470 の全文) で、図の値もこの範囲。ほかは検索の抜粋 ([PMC9702019](https://pmc.ncbi.nlm.nih.gov/articles/PMC9702019), [PMC3270176](https://pmc.ncbi.nlm.nih.gov/articles/PMC3270176), [PMC9365470](https://pmc.ncbi.nlm.nih.gov/articles/PMC9365470), [PMC8873958](https://pmc.ncbi.nlm.nih.gov/articles/PMC8873958))。伸展位での開きが十字靱帯などの損傷を疑わせることは一般的な知識。外反 11° は III 度になるように決めた | [PMC6129956](https://pmc.ncbi.nlm.nih.gov/articles/PMC6129956), [PMC11202733](https://pmc.ncbi.nlm.nih.gov/articles/PMC11202733), [PMC2684213](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684213), [PMC11662134](https://pmc.ncbi.nlm.nih.gov/articles/PMC11662134) |
| 膝の内側側副靱帯の再建 | 大腿骨の付着部は内側上顆の近位 3.2 mm・後方 4.8 mm。前十字靱帯との合併で急性期の手術が優れるとは示されていない | 一致 (全文)。後斜靱帯の再建を合わせることと保存療法のあとの適応は、検索の抜粋。骨孔の太さ・深さ・向きは推定 | [PMC6129956](https://pmc.ncbi.nlm.nih.gov/articles/PMC6129956), [PMC13627243](https://pmc.ncbi.nlm.nih.gov/articles/PMC13627243) |
| 膝の後外側支持組織の損傷 | 付着部 (上顆の近位 1.4 mm・後方 3.1 mm)、長さ約 7 cm、膝窩筋腱との距離 18.5 mm、単独は 28%、30° と伸展位の開きの意味、10 mm を超えると III 度、総腓骨神経の損傷 | 一致 (全文)。腓骨の付着部が茎状突起の先の 28.4 mm 下にあることは検索の抜粋 (PMC4852053)。単独の割合は 2.1% とする文献もある (PMC11899980、急性の膝の損傷での数字) | [PMC8419800](https://pmc.ncbi.nlm.nih.gov/articles/PMC8419800), [PMC4563052](https://pmc.ncbi.nlm.nih.gov/articles/PMC4563052), [PMC4852053](https://pmc.ncbi.nlm.nih.gov/articles/PMC4852053), [PMC11899980](https://pmc.ncbi.nlm.nih.gov/articles/PMC11899980) |
| 膝の後外側支持組織の再建 | I・II 度は保存、III 度は手術。失敗は修復 37%・40%、再建 9%・6%。大腿骨の孔 9 mm・深さ 25 mm、腓骨 7 mm、脛骨 9 mm (腓骨の孔の出口の 1 cm 内側・1 cm 近位)。内反の脚は先に骨切り | 一致 (全文)。骨孔の細かい向きと移植腱の太さは推定 | [PMC4563052](https://pmc.ncbi.nlm.nih.gov/articles/PMC4563052), [PMC8419800](https://pmc.ncbi.nlm.nih.gov/articles/PMC8419800) |
| 膝関節脱臼 | 外傷の 0.02〜0.2%、最大で半分は自然に戻る、動脈は内転筋腱裂孔とヒラメ筋腱弓で留まる、血管損傷は平均 18%、脈が触れても否定できない、ABI 0.9 未満、6〜8 時間、総腓骨神経 10〜40% | 一致 (全文)。骨の移動量と動脈の傷つく位置は推定 | [PMC13596754](https://pmc.ncbi.nlm.nih.gov/articles/PMC13596754), [PMC13150330](https://pmc.ncbi.nlm.nih.gov/articles/PMC13150330), [PMC13637721](https://pmc.ncbi.nlm.nih.gov/articles/PMC13637721), [PMC5609377](https://pmc.ncbi.nlm.nih.gov/articles/PMC5609377) |
| 膝をまたぐ創外固定 | 使う場面 (血管の修復・開放性・骨折・装具で保てない)、関節から約 10 cm、皮膚のえくぼは切開整復、3 週以内の手術は固まりやすい | 一致 (全文)。ピンの太さ・高さ・向きと棒の組み方は推定 | [PMC7144894](https://pmc.ncbi.nlm.nih.gov/articles/PMC7144894), [PMC13150330](https://pmc.ncbi.nlm.nih.gov/articles/PMC13150330) |
| 膝蓋腱断裂 | 年間 10 万人あたり 0.68 件、40 歳未満 (大腿四頭筋腱は 40 歳超)。膝蓋骨の下端・中央・脛骨粗面の順。Insall-Salvati 比 1.2 超で高位 | 一致 (全文)。膝蓋骨の動き (28 mm) と腱の太さは推定。このモデルの膝蓋骨は低めで、比は計測に出していない | [PMC12598257](https://pmc.ncbi.nlm.nih.gov/articles/PMC12598257), [PMC8527585](https://pmc.ncbi.nlm.nih.gov/articles/PMC8527585), [PMC13110907](https://pmc.ncbi.nlm.nih.gov/articles/PMC13110907), [PMC10327612](https://pmc.ncbi.nlm.nih.gov/articles/PMC10327612) |
| 膝蓋腱縫合術 | 2 週以内の修復、孔かアンカー。再断裂はアンカー 0%・孔 7.5%。引き寄せすぎると低位になる | 一致 (全文。割合は症例報告の中の引用)。孔の位置と糸の掛け方は模式。反対側と高さを比べることは一般的な知識 | [PMC13110907](https://pmc.ncbi.nlm.nih.gov/articles/PMC13110907), [PMC5765631](https://pmc.ncbi.nlm.nih.gov/articles/PMC5765631), [PMC12255407](https://pmc.ncbi.nlm.nih.gov/articles/PMC12255407) |
| 大腿四頭筋腱断裂 | 年間 10 万人あたり 1.37 件、手術例の 9 割が男性 (フィンランドの登録)。膝蓋骨の上端か、その 1〜2 cm 上で切れる。膝蓋骨低位。背景の病気 | 一致 (全文)。切れる高さ 12 mm・縮む量 28 mm・膝蓋骨の下がり 4 mm は推定。245 膝の報告では 89% が上端での剥離で、図 (12 mm 上) は見やすさを優先した | [PMC12082177](https://pmc.ncbi.nlm.nih.gov/articles/PMC12082177), [PMC6800863](https://pmc.ncbi.nlm.nih.gov/articles/PMC6800863), [PMC8418006](https://pmc.ncbi.nlm.nih.gov/articles/PMC8418006), [PMC11696997](https://pmc.ncbi.nlm.nih.gov/articles/PMC11696997) |
| 大腿四頭筋腱縫合術 | 骨の孔とアンカーに差はない。再手術が要る再断裂 11% (245 膝)、それまでの集計 2%。感染と再断裂の関連。遅れた例の補い方 | 一致 (全文)。孔の位置・太さ・糸の掛け方は推定 | [PMC11696997](https://pmc.ncbi.nlm.nih.gov/articles/PMC11696997), [PMC8418006](https://pmc.ncbi.nlm.nih.gov/articles/PMC8418006), [PMC12082177](https://pmc.ncbi.nlm.nih.gov/articles/PMC12082177) |
| 肘の内側側副靱帯損傷 | 前斜走線維が外反を止める主役で、もっとも傷つきやすい。上腕骨側で切れることが多い。moving valgus stress test は 120〜70°。保存療法での復帰 42% (31 例) | 一致 (全文)。靱帯の幅は、PMC7509733 の本文の表で 4.7〜7.2 mm と報告により幅がある ([PMC7509733](https://pmc.ncbi.nlm.nih.gov/articles/PMC7509733))。外反 9° は、見えるように大きくした値 | [PMC4622381](https://pmc.ncbi.nlm.nih.gov/articles/PMC4622381), [PMC8137781](https://pmc.ncbi.nlm.nih.gov/articles/PMC8137781) |
| 肘の内側側副靱帯の再建 | 骨の橋 約 1 cm、約 30° 屈曲で張る、マウンドからの投球は約 7 か月。復帰 93% (162 例)、まとめた報告で約 80% | 一致 (全文)。約 80% は検索の抜粋のみ ([PMC11616627](https://pmc.ncbi.nlm.nih.gov/articles/PMC11616627))。骨孔の太さ・深さ・向きは推定 | [PMC11881000](https://pmc.ncbi.nlm.nih.gov/articles/PMC11881000), [PMC8562628](https://pmc.ncbi.nlm.nih.gov/articles/PMC8562628) |
| 橈骨頭骨折 | 成人の肘の骨折の約 1/3、Mason 分類 (II 型は 2 mm 以上・関節面の 30% 以上)、血を抜くと痛みが減る、Essex-Lopresti 損傷、II 型は手術の有無で機能に大差なし | 一致 (全文)。II 型の比較では、回内と合併症は手術なしのほうがよい。骨折線の位置とずれは推定 | [PMC5721345](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721345), [PMC11373464](https://pmc.ncbi.nlm.nih.gov/articles/PMC11373464), [PMC12635951](https://pmc.ncbi.nlm.nih.gov/articles/PMC12635951) |
| 橈骨頭骨折のスクリュー固定 | 骨片が 3 つを超えると成績が悪い、safe zone 110°、後骨間神経まで 40〜48 mm で回内すると離れる | 一致 (全文)。スクリューの太さと位置は推定 | [PMC5721345](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721345), [PMC3745684](https://pmc.ncbi.nlm.nih.gov/articles/PMC3745684) |
| 人工橈骨頭 | overstuffing がいちばん多い失敗で 2.5 mm でも影響、骨片か橈骨切痕の近位の縁で大きさを決める、III・IV 型で骨接合より合併症が少ない傾向 (8 研究 457 例)、ゆるみと骨吸収 | 一致 (全文)。外反と軸方向の支えという役割は一般的な説明。形と軸の寸法は推定 | [PMC5721345](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721345), [PMC12635951](https://pmc.ncbi.nlm.nih.gov/articles/PMC12635951) |
| 肘部管症候群 | 上肢で 2 番目に多い絞扼性神経障害、Osborne 靱帯が屋根、屈曲 135° で容積が 30〜41% 減り神経内圧が 7 倍、断面積 7.1 → 14.6 mm2、Froment 徴候、伸展位の装具 | 一致 (全文)。神経の通り道とつぶれ方は推定 | [PMC10382899](https://pmc.ncbi.nlm.nih.gov/articles/PMC10382899), [PMC12768107](https://pmc.ncbi.nlm.nih.gov/articles/PMC12768107), [PMC12966733](https://pmc.ncbi.nlm.nih.gov/articles/PMC12966733) |
| 肘部管の開放術 | 前方移行と明らかな優劣なし、再発・再手術はやや多い可能性、Struthers の腱弓は上顆の 8〜10 cm 上 | 一致 (全文) | [PMC12966733](https://pmc.ncbi.nlm.nih.gov/articles/PMC12966733), [PMC12768107](https://pmc.ncbi.nlm.nih.gov/articles/PMC12768107) |
| 尺骨神経の前方移行術 | 亜脱臼・外反不安定・外傷後の拘縮・除圧後の再発で選ぶ、皮下・筋内・筋下の 3 通り、血管を残す | 一致 (全文)。皮下と筋下の比較で優劣は示されていない。通り道は推定 | [PMC4487434](https://pmc.ncbi.nlm.nih.gov/articles/PMC4487434), [PMC10382899](https://pmc.ncbi.nlm.nih.gov/articles/PMC10382899), [PMC12768107](https://pmc.ncbi.nlm.nih.gov/articles/PMC12768107) |
| 肘の後方脱臼 | 成人で 2 番目に多い脱臼、骨折の合併 5〜20% | 一致 (全文)。外側から内側へ傷が広がる順、整復前後の神経・血流の確認、早期運動は一般的な知識。ずれる量と靱帯の形は推定 | [PMC5721343](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721343) |
| 肘の terrible triad | Hotchkiss が 1996 年に命名、回外・外反で後外側へ脱臼、鉤状突起は Regan-Morrey I・II 型、橈骨頭は Mason II・III 型が多い | 一致 (全文)。骨片の形と場所は推定 | [PMC5721343](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721343), [PMC11981484](https://pmc.ncbi.nlm.nih.gov/articles/PMC11981484), [PMC11044357](https://pmc.ncbi.nlm.nih.gov/articles/PMC11044357) |
| terrible triad の手術 | 鉤状突起→橈骨頭→外側靱帯の順、suture lasso、鉤状突起を留めなくてもよいという報告、まだ不安定なら内側靱帯、再手術は平均 22% | 一致 (全文)。蝶番つき創外固定は検索の抜粋。スクリューとアンカーの位置は推定 | [PMC5721343](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721343), [PMC11044357](https://pmc.ncbi.nlm.nih.gov/articles/PMC11044357), [PMC7693719](https://pmc.ncbi.nlm.nih.gov/articles/PMC7693719), [PMC11458208](https://pmc.ncbi.nlm.nih.gov/articles/PMC11458208) |
| モンテジア骨折 | Bado II 型 60%・I 型 30%、鉤状突起から 7.3 cm 以内で橈骨頭脱臼の危険が高い、見落としやすい | 一致 (全文)。橈骨頸部の軸が小頭を通ることと、後骨間神経の損傷 (I 型の 23% に神経損傷。枝の名前は本文に無い) は一般的な知識。骨片の動きは推定 | [PMC10293342](https://pmc.ncbi.nlm.nih.gov/articles/PMC10293342), [PMC12637151](https://pmc.ncbi.nlm.nih.gov/articles/PMC12637151), [PMC4775490](https://pmc.ncbi.nlm.nih.gov/articles/PMC4775490) |
| モンテジア骨折の固定 | 651 例で再手術は平均 23% (尺骨の偽関節 28%、可動域制限 22%)、橈骨頭は徒手で 93% が整復、橈骨頭・鉤状突起の骨折を伴うと成績が悪い | 一致 (全文)。戻らないときの手順は一般的な知識。プレートの位置は推定 | [PMC10293342](https://pmc.ncbi.nlm.nih.gov/articles/PMC10293342), [PMC4775490](https://pmc.ncbi.nlm.nih.gov/articles/PMC4775490) |
| ガレアッツィ骨折 | 前腕骨折の成人 7%・小児 3%、X 線の所見、小児は徒手整復とギプス | 一致 (全文)。骨折の高さや短縮だけでは不安定性を決められないこと、尺骨茎状突起骨折との関連は検索の抜粋。骨片の動きは推定 | [PMC13137902](https://pmc.ncbi.nlm.nih.gov/articles/PMC13137902), [PMC12681916](https://pmc.ncbi.nlm.nih.gov/articles/PMC12681916) |
| ガレアッツィ骨折の固定 | 橈骨を先に固定してから遠位橈尺関節をみる、尺側手根伸筋などの介在、鋼線の仮固定は 6 週、ずれが残ると回外制限と痛み | 一致 (全文。鋼線の期間は症例報告)。橈骨の固定だけで足りることが多いのは検索の抜粋。プレートの位置は推定 | [PMC13137902](https://pmc.ncbi.nlm.nih.gov/articles/PMC13137902), [PMC12681916](https://pmc.ncbi.nlm.nih.gov/articles/PMC12681916) |
| 小児の上腕骨顆上骨折 | 小児の肘の骨折で最多、年齢の中央値 6 歳、伸展型 97〜99%、上腕骨前面の線は小頭のまん中 1/3、Gartland 分類、血流の異常 10〜20%、前骨間神経の損傷が最多 | 一致 (全文)。骨は成人のモデルで、骨折線とずれの量は推定。内側へのずれは 75% という記載と、外側とほぼ同じという報告がある | [PMC12110452](https://pmc.ncbi.nlm.nih.gov/articles/PMC12110452), [PMC6335593](https://pmc.ncbi.nlm.nih.gov/articles/PMC6335593), [PMC4252275](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252275) |
| 顆上骨折の経皮ピン固定 | 外側から 1.8 mm の鋼線 2 本、動けば 3 本目。骨折部で広く離し両方の柱にかける。尺骨神経の損傷は交差 3.4%、外側だけ 0.7%。4 歳以降は自家矯正が限られる | 一致 (全文)。刺入点と向きは骨に収まるように探した推定 | [PMC6335593](https://pmc.ncbi.nlm.nih.gov/articles/PMC6335593) |
| 小児の上腕骨外側顆骨折 | 小児の肘で 2 番目に多く 10〜20% (22% までという報告も)、6 歳ごろ、Milch II 型が多い、2 mm 以上で手術、4 mm 超で回転したものは Jakob III 型、内旋斜位の X 線、1 週での撮り直し、偽関節と外反肘 | 一致 (全文)。Jakob 分類の境の値は文献によって違う。骨折線とずれの量は推定 | [PMC11674084](https://pmc.ncbi.nlm.nih.gov/articles/PMC11674084), [PMC12496362](https://pmc.ncbi.nlm.nih.gov/articles/PMC12496362), [PMC11122216](https://pmc.ncbi.nlm.nih.gov/articles/PMC11122216), [PMC7592374](https://pmc.ncbi.nlm.nih.gov/articles/PMC7592374) |
| 外側顆骨折の鋼線固定 | 関節面がずれたものは切開が一般的。閉鎖整復では関節造影で確かめる。2〜3 本を骨折部で離し、1 本は関節に平行に、1 本は外側の柱へ。ギプスは平均 4 週、鋼線は平均 6 週で抜く。外側の骨の盛り上がり 89% (症状なし) | 一致 (全文)。刺入点と向きは骨に収まるように探した推定 | [PMC11674084](https://pmc.ncbi.nlm.nih.gov/articles/PMC11674084), [PMC7592374](https://pmc.ncbi.nlm.nih.gov/articles/PMC7592374), [PMC11122216](https://pmc.ncbi.nlm.nih.gov/articles/PMC11122216) |
| 上腕骨外側上顆炎 | 有病率 1〜3%、30〜50 歳、男女差なし、腱の変性 (線維血管性の過形成)、手首・中指の抵抗下の伸展で痛む、8〜9 割が 1 年以内に消える / 半数以上が 12 か月後も痛む (文献で違う)、ステロイドは 6 週以降に再発が多い | 一致 (全文)。筋の太さと通り道、傷んだ範囲は推定 | [PMC9048498](https://pmc.ncbi.nlm.nih.gov/articles/PMC9048498), [PMC13433409](https://pmc.ncbi.nlm.nih.gov/articles/PMC13433409), [PMC5637978](https://pmc.ncbi.nlm.nih.gov/articles/PMC5637978), [PMC8888164](https://pmc.ncbi.nlm.nih.gov/articles/PMC8888164) |
| 短橈側手根伸筋腱の切除 | 偽手術との比較試験 (26 人) で差がない、長橈側手根伸筋と総指伸筋の間から入り骨を削る、小頭の赤道より後ろでは外側尺側側副靱帯を傷つける、術式の優劣は未確定 | 一致 (全文。比較試験は総説 PMC11764687 の記載で、元の論文は抄録の題名だけ確認)。「半年〜1 年の保存治療のあと」は一般的な知識。取り除く範囲は推定 | [PMC11764687](https://pmc.ncbi.nlm.nih.gov/articles/PMC11764687), [PMC5400216](https://pmc.ncbi.nlm.nih.gov/articles/PMC5400216), [PMC9048498](https://pmc.ncbi.nlm.nih.gov/articles/PMC9048498), [PMC13433409](https://pmc.ncbi.nlm.nih.gov/articles/PMC13433409), [PMC13268755](https://pmc.ncbi.nlm.nih.gov/articles/PMC13268755) |
| 上腕二頭筋遠位腱断裂 | 10 万人あたり 1.2〜3 件、中年の男性、喫煙。付着部での剥離が最多。reverse Popeye 変形。手術なしでは回外力 40%・屈曲力 30% の低下 (Morrey ら)。腱の長さ 63 mm・幅 6 mm・厚さ 3 mm | 一致 (全文。力の低下は総説での引用)。hook test で外側から指を掛けることは一般的な知識。筋が縮む量 45 mm は推定 | [PMC11483819](https://pmc.ncbi.nlm.nih.gov/articles/PMC11483819), [PMC11957816](https://pmc.ncbi.nlm.nih.gov/articles/PMC11957816), [PMC12126042](https://pmc.ncbi.nlm.nih.gov/articles/PMC12126042), [PMC4622363](https://pmc.ncbi.nlm.nih.gov/articles/PMC4622363) |
| 上腕二頭筋遠位腱縫着術 | 数週間以内。術後の屈曲力 96%・回外力 91%。外側前腕皮神経の症状が最多 (8.6%)、後骨間神経の一時的な麻痺 3.8%、異所性骨化、再断裂 | 一致 (全文)。孔の太さ・向き・深さとボタンの大きさは推定 | [PMC6766377](https://pmc.ncbi.nlm.nih.gov/articles/PMC6766377), [PMC4972921](https://pmc.ncbi.nlm.nih.gov/articles/PMC4972921), [PMC11483819](https://pmc.ncbi.nlm.nih.gov/articles/PMC11483819) |
| 母指 MP 関節の尺側側副靱帯損傷 | 母指の付け根のけがの 86%、遠位端での断裂が多い、35° 超か左右差 15° 以上で完全断裂を考える、Stener 病変は完全断裂の 64〜87%、健常者にも左右差 | 一致 (全文)。付着部の位置と靱帯の大きさは検索の抜粋 ([PMC5344852](https://pmc.ncbi.nlm.nih.gov/articles/PMC5344852))。厚さは推定 | [PMC3765347](https://pmc.ncbi.nlm.nih.gov/articles/PMC3765347), [PMC2839319](https://pmc.ncbi.nlm.nih.gov/articles/PMC2839319) |
| 母指 MP 関節の尺側側副靱帯修復術 | 30° 屈曲で張りを合わせる、内転筋腱膜を開く。握力・つまむ力 83〜101%。腱移植での再建 | 一致 (全文)。アンカーの太さ・長さ・向きと糸の掛け方は推定 | [PMC12800987](https://pmc.ncbi.nlm.nih.gov/articles/PMC12800987), [PMC12310245](https://pmc.ncbi.nlm.nih.gov/articles/PMC12310245) |
| 舟状月状骨解離 | 手根不安定症で最多。3 つの部分のうち背側が最強。すき間 > 3 mm・舟状月状骨角 > 60°、DISI、SLAC。Watson テストはけがのない人の最大 32% で陽性 | 一致 (全文)。正常な角度 30〜60° の下限は一般的な知識。骨の動きの量は推定 | [PMC5644424](https://pmc.ncbi.nlm.nih.gov/articles/PMC5644424), [PMC6113079](https://pmc.ncbi.nlm.nih.gov/articles/PMC6113079), [PMC10050294](https://pmc.ncbi.nlm.nih.gov/articles/PMC10050294) |
| 舟状月状骨靱帯修復術 | 途中の断裂は縫合、剥離はアンカー。背側の関節包固定で補強。長期にすき間 2.7→3.9 mm、角度 56→62° へ戻った報告 | 検索の抜粋で確認 ([PMC10050294](https://pmc.ncbi.nlm.nih.gov/articles/PMC10050294), [PMC7355074](https://pmc.ncbi.nlm.nih.gov/articles/PMC7355074))。鋼線で月状骨・有頭骨に留めることは一般的な知識。鋼線とアンカーの位置・太さは推定 | [PMC5644424](https://pmc.ncbi.nlm.nih.gov/articles/PMC5644424), [PMC10050294](https://pmc.ncbi.nlm.nih.gov/articles/PMC10050294) |
| 月状骨周囲脱臼 | 手根骨のけがの 10% 未満、最大 25% が見逃される、経舟状骨型 61%。Mayfield I〜IV。正中神経の圧迫は約 1/3 | 割合の 3 つは一致 (全文)。Mayfield の 4 段階と、見逃すと正中神経の障害につながることも本文で確認 (PMC5887120)。圧迫の割合 約 1/3 は検索の抜粋。側面像の並びは一般的な知識。ずれの量は推定 | [PMC5887120](https://pmc.ncbi.nlm.nih.gov/articles/PMC5887120), [PMC9038303](https://pmc.ncbi.nlm.nih.gov/articles/PMC9038303), [PMC11833847](https://pmc.ncbi.nlm.nih.gov/articles/PMC11833847) |
| 月状骨周囲脱臼の整復固定術 | 1 週以内の手術で機能がよい。鋼線は 6 週で抜去。遅れや不十分な治療で痛み・こわばり・関節症 | 6 週は 1 例の報告の全文。時期と成績は検索の抜粋で確認。鋼線の組み合わせと掌側から入る場合は一般的な知識。鋼線の位置は推定 | [PMC5887120](https://pmc.ncbi.nlm.nih.gov/articles/PMC5887120), [PMC9038303](https://pmc.ncbi.nlm.nih.gov/articles/PMC9038303), [PMC3293970](https://pmc.ncbi.nlm.nih.gov/articles/PMC3293970) |
| 小児の脛骨結節の裂離骨折 | 成長軟骨の損傷の 1% 未満、平均 14〜15 歳、男性 92〜95%、ジャンプが最多、Ogden I〜V 型、コンパートメント症候群 0.46〜2% (古い報告では 21% まで)、前脛骨反回動脈の枝 | 一致 (全文)。膝蓋骨が高く見えることは一般的な知識。骨片の形・動きと成長軟骨の形は推定 | [PMC13472426](https://pmc.ncbi.nlm.nih.gov/articles/PMC13472426), [PMC12887179](https://pmc.ncbi.nlm.nih.gov/articles/PMC12887179), [PMC13316997](https://pmc.ncbi.nlm.nih.gov/articles/PMC13316997), [PMC13053776](https://pmc.ncbi.nlm.nih.gov/articles/PMC13053776) |
| 小児の脛骨結節の裂離骨折の固定術 | ずれのある骨折は手術、スクリュー 2〜3 本を縦に並べる・4.5 mm が最多 (IV 型の 72 例)、スクリューの頭の痛み 13% (475 例)・抜去 11%、はさまった骨膜、反張膝 | 一致 (全文)。膝窩動脈への注意は、近さの記述から。スクリューの位置は推定 | [PMC13053776](https://pmc.ncbi.nlm.nih.gov/articles/PMC13053776), [PMC10232303](https://pmc.ncbi.nlm.nih.gov/articles/PMC10232303), [PMC13316997](https://pmc.ncbi.nlm.nih.gov/articles/PMC13316997), [PMC13729611](https://pmc.ncbi.nlm.nih.gov/articles/PMC13729611) |
| 小児の脛骨近位骨端線損傷 | 成長軟骨の損傷の 1%、II 型が最多、過伸展では骨幹がうしろへ・屈曲では骨端がうしろへ、動脈は成長軟骨のすぐ下で固定、血管の損傷 7〜10%、脈が触れても否定できない | 一致 (全文。頻度は総説を引いた症例報告)。ずれの量は推定。腓骨神経の麻痺は検索の抜粋 | [PMC8576765](https://pmc.ncbi.nlm.nih.gov/articles/PMC8576765), [PMC10715849](https://pmc.ncbi.nlm.nih.gov/articles/PMC10715849), [PMC3806179](https://pmc.ncbi.nlm.nih.gov/articles/PMC3806179) |
| 小児の脛骨近位骨端線損傷の鋼線固定 | 交差した滑らかな鋼線 2 本、整復で血流が戻った例、過伸展・過屈曲を避ける、ギプス 3 週・鋼線 6 週 (1 例の報告)、成長の停止の危険が大きい部位 | 一致 (全文)。鋼線の位置と太さは推定 | [PMC8576765](https://pmc.ncbi.nlm.nih.gov/articles/PMC8576765), [PMC13436197](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436197) |
| 小児の脛骨近位骨幹端骨折 (Cozen 骨折) | 3〜6 歳に多い・内側が開く若木骨折・トランポリン、ギプス 4〜8 週、33 例中 15 例で外反 (平均 12.5 か月で最大)、外反は最大で平均 5.8°・平均 8.8 年後に 3.1°、24 例で脛骨が長くなる (平均 0.6 cm) | 一致 (PMC7302407・PMC2686808 は全文、ほかは該当箇所)。頻度は報告で大きく違う (最大 90%、トランポリンの小さなずれの例では 0)。骨折の高さと開く角度・外反 12° は推定 | [PMC7302407](https://pmc.ncbi.nlm.nih.gov/articles/PMC7302407), [PMC2686808](https://pmc.ncbi.nlm.nih.gov/articles/PMC2686808), [PMC8424931](https://pmc.ncbi.nlm.nih.gov/articles/PMC8424931), [PMC13515140](https://pmc.ncbi.nlm.nih.gov/articles/PMC13515140) |
| 小児の脛骨近位の外反に対する成長の誘導 | 19 例で MPTA が平均 107° から 87°、留置は平均 16 か月、1 年以上待つ、3 か月ごとの受診、受診の途切れた 2 例が内反、4 例で再発、骨幹端のスクリューだけを抜く、骨切りを避ける理由 | 一致 (全文)。1 施設の後ろ向きの報告で、比べる群はない。プレートとスクリューの大きさ・位置は推定 | [PMC6042219](https://pmc.ncbi.nlm.nih.gov/articles/PMC6042219), [PMC13515140](https://pmc.ncbi.nlm.nih.gov/articles/PMC13515140) |
| アキレス腱付着部症と Haglund 変形 | アキレス腱の痛みの約 1/3 が付着部症、強い背屈で付着部が踵骨に押される、かかとの硬い靴、出っ張りや骨棘があっても痛みのない人が多い (骨棘は 65〜80% と 25〜35%)、保存療法 3〜6 か月 | 一致 (全文)。出っ張り・滑液包・石灰化の大きさは推定 | [PMC12952929](https://pmc.ncbi.nlm.nih.gov/articles/PMC12952929), [PMC12287823](https://pmc.ncbi.nlm.nih.gov/articles/PMC12287823), [PMC13454747](https://pmc.ncbi.nlm.nih.gov/articles/PMC13454747), [PMC8446883](https://pmc.ncbi.nlm.nih.gov/articles/PMC8446883) |
| アキレス腱付着部症の手術 | 腱を縦に割る方法が最多、内外の端は残す、4 本のアンカーの 2 列固定、50% を超える切除で長母趾屈筋腱の移行、6 週のギプスで段階的に荷重、石灰化の再発 71.4% と 50%、2 列は降伏時の力 354.7 N と 198.7 N | 一致 (全文)。外側進入と縦割りの比較 (PMC7911057) は検索の抜粋。骨を切る面とアンカーの位置・長さは推定 | [PMC8446883](https://pmc.ncbi.nlm.nih.gov/articles/PMC8446883), [PMC6720369](https://pmc.ncbi.nlm.nih.gov/articles/PMC6720369), [PMC11322933](https://pmc.ncbi.nlm.nih.gov/articles/PMC11322933), [PMC7911057](https://pmc.ncbi.nlm.nih.gov/articles/PMC7911057) |
| 変形性足関節症 | 人口の約 1%、75〜80% が外傷のあとで最多は果部骨折、若い人に多い、外傷後の最大 70% が内反 | 一致 (全文) | [PMC9297055](https://pmc.ncbi.nlm.nih.gov/articles/PMC9297055/) |
| 足関節固定術 | 底背屈 0°・かかとの外反 5〜10°・外旋 5〜10°、癒合不全は直視下 11%・関節鏡 12%、喫煙で起こりやすい、2 年後の点数に差なし (TARVA 試験) | 一致 (全文、TARVA は抄録) | [PMC12061018](https://pmc.ncbi.nlm.nih.gov/articles/PMC12061018/)、[PMC7454153](https://pmc.ncbi.nlm.nih.gov/articles/PMC7454153/)、[PMC9663623](https://pmc.ncbi.nlm.nih.gov/articles/PMC9663623/) |
| 人工足関節全置換術 | 初期の型は 10 年で 29〜90% がゆるむ、セメントを使わない型へ、固定型と可動型、変形は手術中に直す / 創の問題と神経損傷は人工足関節に、血栓は固定術に多い / 25 年で隣の関節の固定術 6.82% と 8.64% (差なし) | 一致 (全文。血栓は検索の抜粋で確認) | [PMC11304414](https://pmc.ncbi.nlm.nih.gov/articles/PMC11304414/)、[PMC9663623](https://pmc.ncbi.nlm.nih.gov/articles/PMC9663623/)、[PMC12754028](https://pmc.ncbi.nlm.nih.gov/articles/PMC12754028/) |
| 成人の扁平足 | 中年以降の女性に多い、危険因子は肥満・糖尿病・高血圧・ステロイド、ばね靱帯と三角靱帯も関わる、too many toes sign と片足のつま先立ち、ステージ II は戻せる・III は固まった変形 | 一致 (全文。ステージの説明は検索の抜粋) | [PMC4367001](https://pmc.ncbi.nlm.nih.gov/articles/PMC4367001/)、[PMC5367591](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367591/)、[PMC13666464](https://pmc.ncbi.nlm.nih.gov/articles/PMC13666464/) |
| 踵骨の内側移動骨切りと長趾屈筋腱移行 | 内側へ約 1 cm、アキレス腱の外反の力と内側の靱帯の負担が減る、長趾屈筋腱を舟状骨へ、腓腹神経領域のしびれ 5 人・神経の手術 1 人 | 一致 (全文。腱移行だけでは支えきれないことは検索の抜粋) | [PMC5356448](https://pmc.ncbi.nlm.nih.gov/articles/PMC5356448/)、[PMC11093820](https://pmc.ncbi.nlm.nih.gov/articles/PMC11093820/)、[PMC5367591](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367591/) |
| PIP 関節の背側脱臼骨折 | 30% 以下は安定、30〜50% は中間、50% 超は不安定、V サイン、骨折線で折れ曲がる動き、早期の運動と伸展制限の装具、PIP 関節のけがで最多、突き指としての見過ごし | 一致 (全文)。骨片の形とずれの量は推定 | [PMC4241553](https://pmc.ncbi.nlm.nih.gov/articles/PMC4241553), [PMC5891829](https://pmc.ncbi.nlm.nih.gov/articles/PMC5891829) |
| 有鈎骨の骨軟骨移植による PIP 関節の再建 | 掌側の 50% 以上の粉砕、背側の皮質を保つ、第4・第5 CM 関節の稜から採る、ショットガン法、背側の皮質までのスクリュー 2 本、数日で運動を開始。18 例・平均 61 か月で可動域 80.6°、握力 91.7% | 一致 (全文)。背側の皮質が条件であることは検索の抜粋。スクリューの太さ・位置と段の大きさは推定 | [PMC13254866](https://pmc.ncbi.nlm.nih.gov/articles/PMC13254866), [PMC13642389](https://pmc.ncbi.nlm.nih.gov/articles/PMC13642389) |
| キーンベック病 | 10 万人あたり約 7 人、20〜40 歳の男性、原因は不明、尺骨が短いこと・月状骨の形・血流、Lichtman I〜IV 期 (IIIC は冠状面の割れ)、画像と症状の不一致 | 一致 (全文) | [PMC8836398](https://pmc.ncbi.nlm.nih.gov/articles/PMC8836398), [PMC13893338](https://pmc.ncbi.nlm.nih.gov/articles/PMC13893338) |
| 橈骨短縮骨切り術 | 6〜7 cm の高さで 2 mm を抜きプレート固定、平均 7 年で痛み・可動域・握力が改善、画像の進行 19〜44%、治療の優劣は不明、尺骨が短くなければ有頭骨の短縮 | 一致 (全文)。適応の病期と、短くしすぎたときの尺骨の突き上げは検索の抜粋 | [PMC4400708](https://pmc.ncbi.nlm.nih.gov/articles/PMC4400708), [PMC12884294](https://pmc.ncbi.nlm.nih.gov/articles/PMC12884294), [PMC13893338](https://pmc.ncbi.nlm.nih.gov/articles/PMC13893338), [PMC7850797](https://pmc.ncbi.nlm.nih.gov/articles/PMC7850797) |
| SNAC wrist | 偽関節は舟状骨骨折の約 12%、I〜III 期の順、橈骨と月状骨の間は保たれやすい、SLAC と似た経過、無症状なら治療は要らないことが多い | 一致 (全文) | [PMC11127752](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127752) |
| 四隅固定術 | III 期でもできる、背側から舟状骨を取り、4 つの骨の面を削って固定、最多の合併症は癒合しないこと、再手術は近位手根列切除術より多い、有頭月状骨固定と可動域・癒合・再手術に差なし | 一致 (全文)。スクリューの位置は推定 | [PMC11127752](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127752), [PMC13097632](https://pmc.ncbi.nlm.nih.gov/articles/PMC13097632) |
| 近位手根列切除術 | 有頭骨の頭と月状骨窩の軟骨が条件、III 期には向かない (関節包などをはさむ変法はある)、成績は四隅固定術とほぼ同じ、曲げ伸ばしは切除・握力と橈屈は固定、関節症の変化は多いが多くは無症状 | 一致 (全文) | [PMC11127752](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127752) |
| 三角線維軟骨複合体 (TFCC) 損傷 | 荷重の伝達と遠位橈尺関節の安定。深い線維が小窩に付く。血管は周辺に多く中央はほぼない。無症状の 103 人の MRI で 39 人に異常 | 一致 (全文)。中央にほとんど血管がないことも本文で確認し、治りにくいという説明はそこからの一般的な理解。受傷の仕方は一般的な知識。円板の形・厚さ・ずれの量は推定 | [PMC13854831](https://pmc.ncbi.nlm.nih.gov/articles/PMC13854831), [PMC7850810](https://pmc.ncbi.nlm.nih.gov/articles/PMC7850810) |
| 示指の屈筋腱断裂 | 滑車の長さ (示指の平均: A1 9.7、A2 15.7、A3 3.3、A4 7.3 mm)、zone II の範囲、「no man's land」、A2 と A4 を残す理由、切れた指が伸びて見えること、神経・動脈などの合併 | 一致 (全文)。zone II の範囲は文献で書き方が違い、A1 の手前の端から浅指屈筋腱の付着部とする定義を採った。腱の走行と付着は一般的な解剖 | [PMC11161822](https://pmc.ncbi.nlm.nih.gov/articles/PMC11161822), [PMC10382891](https://pmc.ncbi.nlm.nih.gov/articles/PMC10382891), [PMC2935297](https://pmc.ncbi.nlm.nih.gov/articles/PMC2935297), [PMC6806617](https://pmc.ncbi.nlm.nih.gov/articles/PMC6806617), [PMC6204440](https://pmc.ncbi.nlm.nih.gov/articles/PMC6204440) |
| 示指の屈筋腱縫合 | 2 本の縫合は再断裂が多く 4 本以上が主流、芯の糸のかけしろ 1.2 cm、縁の縫合、4 本と 6 本で癒着・動きに差なし、再断裂 1.9%・2.3%・4%・5.1〜5.4% | 一致 (全文)。早くから動かすことは標準だが、最良の方法は決まっていない。18% とする試験もある (対照群) | [PMC6806617](https://pmc.ncbi.nlm.nih.gov/articles/PMC6806617), [PMC2935297](https://pmc.ncbi.nlm.nih.gov/articles/PMC2935297), [PMC10732284](https://pmc.ncbi.nlm.nih.gov/articles/PMC10732284), [PMC6204440](https://pmc.ncbi.nlm.nih.gov/articles/PMC6204440) |
| 基節骨骨折 | 指骨骨折は上肢の骨折の約 18%、掌側に凸に曲がる理由 (骨間筋と中央索)、短縮、安定した骨折は装具、ずれた骨折も整復が保てれば保存治療、MP 関節を 70〜90° 曲げる固定 | 一致 (全文)。ねじれの見方は一般的な知識。角度・ずれは推定 | [PMC5505877](https://pmc.ncbi.nlm.nih.gov/articles/PMC5505877), [PMC13052001](https://pmc.ncbi.nlm.nih.gov/articles/PMC13052001) |
| 基節骨骨折の鋼線固定 | 付け根の橈側と尺側から 2 本を交差、抜くのは 3〜6 週 | 一致 (全文)。側索とこすれること、プレートとの比較 (手術が短い・合併症と再手術に差なし) は検索の抜粋 | [PMC5505877](https://pmc.ncbi.nlm.nih.gov/articles/PMC5505877), [PMC6081790](https://pmc.ncbi.nlm.nih.gov/articles/PMC6081790), [PMC11257138](https://pmc.ncbi.nlm.nih.gov/articles/PMC11257138) |
| 骨性槌指 | 年間 10 万人あたり 10 件、骨性は薬指・小指に多い、固定 6〜8 週で途中で曲げたらやり直し、手術は関節面の 1/3 超か亜脱臼、放置するとスワンネック変形・関節症 | 一致 (全文)。固定は 4 週で足りるとする報告もある (検索の抜粋)。骨片の大きさ・転位・角度は推定 | [PMC10607461](https://pmc.ncbi.nlm.nih.gov/articles/PMC10607461), [PMC8650668](https://pmc.ncbi.nlm.nih.gov/articles/PMC8650668), [PMC3718447](https://pmc.ncbi.nlm.nih.gov/articles/PMC3718447) |
| 骨性槌指の鋼線固定 | DIP 関節を最大屈曲し、骨片のすぐ近位から 45° で中節骨の頭へ、伸ばして整復し 2 本目で留める。太さ 0.9〜1.5 mm、フックプレートと差なし、大きな骨片の保存治療の報告 | 一致 (全文)。鋼線の深さと手術中の角度は推定 | [PMC3718447](https://pmc.ncbi.nlm.nih.gov/articles/PMC3718447), [PMC8650668](https://pmc.ncbi.nlm.nih.gov/articles/PMC8650668), [PMC6062697](https://pmc.ncbi.nlm.nih.gov/articles/PMC6062697), [PMC4721881](https://pmc.ncbi.nlm.nih.gov/articles/PMC4721881) |
| 手根管症候群 | 支帯の付着部 (舟状骨・大菱形骨・豆状骨・有鉤骨の鉤)、腱 9 本と正中神経、有病率 3.8%、滑膜の線維化、圧 14.3 と 43.0 mmHg、30 mmHg 超で伝導が落ちる、正中神経の断面積 6.5〜7 → 10〜15 mm2、支帯の厚み 0.8〜2.5 mm・幅 約 23 mm、夜のしびれ、装具と注射 | 一致 (全文)。むくみの厚みとつぶれ方は推定 | [PMC9839559](https://pmc.ncbi.nlm.nih.gov/articles/PMC9839559), [PMC12858324](https://pmc.ncbi.nlm.nih.gov/articles/PMC12858324), [PMC4727604](https://pmc.ncbi.nlm.nih.gov/articles/PMC4727604), [PMC10250024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10250024), [PMC12821589](https://pmc.ncbi.nlm.nih.gov/articles/PMC12821589) |
| 手根管開放術 | 圧が 43.0 → 6.2 mmHg、良い結果 70〜90%、運動枝が支帯を貫く型、内視鏡は回復が早く長期は同等 | 一致 (全文) | [PMC9839559](https://pmc.ncbi.nlm.nih.gov/articles/PMC9839559), [PMC10250024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10250024), [PMC12858324](https://pmc.ncbi.nlm.nih.gov/articles/PMC12858324) |
| 手根管開放術: 切る位置と切り残し | 尺側で切ると運動枝を避けやすいが鉤のわきの尺骨神経に近づく、切り残しが症状の残る主な原因 | 検索の抜粋で確認 (全文は未照合) | [PMC4208957](https://pmc.ncbi.nlm.nih.gov/articles/PMC4208957), [PMC11520360](https://pmc.ncbi.nlm.nih.gov/articles/PMC11520360) |
| ばね指 | A1 滑車と腱の肥厚・こぶ、生涯で 2.6% (糖尿病では 10%)、50〜60 代の女性、薬指と親指、正常の A1 は 0.5 mm、注射の長期の成功 45〜69% | **修正** (ばね指の A1 は 1.1 mm → 平均 1.8 mm、範囲 1.1〜2.9 mm。PMC9175481 の本文が引く値)。ほかは一致 (全文)。こぶの大きさと位置は推定 | [PMC6756654](https://pmc.ncbi.nlm.nih.gov/articles/PMC6756654), [PMC12476290](https://pmc.ncbi.nlm.nih.gov/articles/PMC12476290), [PMC12486495](https://pmc.ncbi.nlm.nih.gov/articles/PMC12486495), [PMC9175481](https://pmc.ncbi.nlm.nih.gov/articles/PMC9175481), [PMC13814560](https://pmc.ncbi.nlm.nih.gov/articles/PMC13814560) |
| ばね指の腱鞘切開 | 注射で良くならないときや引っかかったままのとき、成功 90% 超、親指では神経が近い、針で切る方法 | 一致 (全文)。A2 を残す・その場で動かして確かめるは一般的な知識 | [PMC12476290](https://pmc.ncbi.nlm.nih.gov/articles/PMC12476290), [PMC13814560](https://pmc.ncbi.nlm.nih.gov/articles/PMC13814560), [PMC12486495](https://pmc.ncbi.nlm.nih.gov/articles/PMC12486495) |
| デュピュイトラン拘縮 | 有病率 8.2%、男性が 3.5〜9 倍で 80 歳を過ぎると差がない、薬指と小指、家族歴・糖尿病・飲酒・喫煙、らせん状の索による神経血管の偏位、テーブルトップテスト | 一致 (全文) | [PMC7594412](https://pmc.ncbi.nlm.nih.gov/articles/PMC7594412/)、[PMC3149852](https://pmc.ncbi.nlm.nih.gov/articles/PMC3149852/)、[PMC11693408](https://pmc.ncbi.nlm.nih.gov/articles/PMC11693408/)、[PMC6404791](https://pmc.ncbi.nlm.nih.gov/articles/PMC6404791/) |
| 部分腱膜切除 | MP 30° 超・PIP はどの角度でも、神経損傷 3.4%・血管損傷 2%、5 年の再発 20.9% と 84.9% | 目安は著者により MP 20〜40° の幅がある。再発率は総説 (全文) と検索の抜粋 (PMC6464957) で確認し、もとの比較試験の論文は読めていない | [PMC3149852](https://pmc.ncbi.nlm.nih.gov/articles/PMC3149852/)、[PMC6404791](https://pmc.ncbi.nlm.nih.gov/articles/PMC6404791/)、[PMC13877239](https://pmc.ncbi.nlm.nih.gov/articles/PMC13877239/)、[PMC6464957](https://pmc.ncbi.nlm.nih.gov/articles/PMC6464957/) |
| 上腕骨小頭の離断性骨軟骨炎 | 10〜17 歳、少年野球で年 1.8%、痛みは 35%、安定・不安定の分け方、治癒 16/17 と 11/22、45° 屈曲の正面像、パンナー病 | 一致 (全文)。治癒の 16/17・11/22 は、総説により「安定・不安定」と「成長軟骨が開・閉」の両方の書き方がある | [PMC11329020](https://pmc.ncbi.nlm.nih.gov/articles/PMC11329020/)、[PMC11083537](https://pmc.ncbi.nlm.nih.gov/articles/PMC11083537/)、[PMC4555594](https://pmc.ncbi.nlm.nih.gov/articles/PMC4555594/)、[PMC11064639](https://pmc.ncbi.nlm.nih.gov/articles/PMC11064639/) |
| 上腕骨小頭への自家骨軟骨柱移植 | 10 mm を超える・外側の壁に及ぶ、もとのレベルへの復帰 94%・71%・64%、柱は 9 mm まで、肋骨からの移植 | 一致 (全文)。症例集積のまとめで、群の重症度はそろっていない | [PMC5489608](https://pmc.ncbi.nlm.nih.gov/articles/PMC5489608/)、[PMC4954549](https://pmc.ncbi.nlm.nih.gov/articles/PMC4954549/)、[PMC11083537](https://pmc.ncbi.nlm.nih.gov/articles/PMC11083537/)、[PMC11064639](https://pmc.ncbi.nlm.nih.gov/articles/PMC11064639/) |
| 人工股関節のステム周囲骨折 | 術後 0.4〜3.5%、86% が弱い力、術中はセメントなし 5.4%・あり 0.3%、Vancouver 分類、B 型 203 人の死亡 1 年 13%・5 年 46% | 一致 (全文)。頻度は報告により 4% まで | [PMC7845569](https://pmc.ncbi.nlm.nih.gov/articles/PMC7845569/)、[PMC9887342](https://pmc.ncbi.nlm.nih.gov/articles/PMC9887342/)、[PMC12757879](https://pmc.ncbi.nlm.nih.gov/articles/PMC12757879/) |
| ステム周囲骨折に対する長いステムへの入れ替え | 骨折を皮質の直径の 2 倍以上越える、B2・B3 の 1,064 骨折で再手術 22% と 13.5%、B2 でも骨接合で良好な報告 | 一致 (全文)。骨接合の方が再手術が少ないとするメタ解析もあり (検索の抜粋)、結論は分かれる | [PMC7845569](https://pmc.ncbi.nlm.nih.gov/articles/PMC7845569/)、[PMC9887342](https://pmc.ncbi.nlm.nih.gov/articles/PMC9887342/)、[PMC12757879](https://pmc.ncbi.nlm.nih.gov/articles/PMC12757879/) |
| TFCC の小窩への縫合術 | 骨孔を使う方法が屍体の研究でもっとも安定・強い。関節鏡と直視下で 2 年後に差なし、79 例中 10 例 (12.6%) で不安定が再発、上腕までの副子 4 週、尺骨短縮の追加 | 一致 (全文)。骨孔の位置と糸の掛け方は推定 | [PMC10617480](https://pmc.ncbi.nlm.nih.gov/articles/PMC10617480), [PMC11122638](https://pmc.ncbi.nlm.nih.gov/articles/PMC11122638) |
| Scheuermann 病の年齢 | 12〜16 歳 | 一致 (全文) | [PMC12194637](https://pmc.ncbi.nlm.nih.gov/articles/PMC12194637) |
| 分離症の癒合 (長期) | 平均 9 年の CT で 22% | 一致 (全文。39 人中 9 人、平均 9.1 年) | [PMC11411009](https://pmc.ncbi.nlm.nih.gov/articles/PMC11411009) |
| すべりの程度 (Meyerding) | III 度 50〜75%、IV 度 75〜100%。III 度以上が高度すべり | 一致 (全文) | [PMC10276366](https://pmc.ncbi.nlm.nih.gov/articles/PMC10276366) |
| 腓骨筋腱脱臼の頻度 | 足関節の外傷の 0.3〜0.5% | 一致 (全文) | [PMC4823328](https://pmc.ncbi.nlm.nih.gov/articles/PMC4823328)、[PMC11558277](https://pmc.ncbi.nlm.nih.gov/articles/PMC11558277) |
| 腓骨筋腱脱臼の型と画像 | 支帯が骨膜ごとはがれる型が 51%。X 線で分かるのは裂離骨折の型だけ | 一致 (全文。裂離骨折の型は 13%) | [PMC11558277](https://pmc.ncbi.nlm.nih.gov/articles/PMC11558277) |
| 外果のうしろの溝の形 (MRI) | 凹 28%、平ら 43%、凸 18% | 一致 (全文。残り 11% は不整) | [PMC11558277](https://pmc.ncbi.nlm.nih.gov/articles/PMC11558277) |
| 腓骨筋腱脱臼の保存療法 | 50〜76% でうまくいかない | 一致 (全文。別の文献では 44〜74% が手術になる) | [PMC4823328](https://pmc.ncbi.nlm.nih.gov/articles/PMC4823328)、[PMC9984787](https://pmc.ncbi.nlm.nih.gov/articles/PMC9984787) |
| 上腓骨筋支帯の修復の成績 | 再脱臼 1.5% 未満 (長期)。溝を深くする手術を加えた方が復帰が多い | 一致 (全文。p = 0.022)。支帯の修復だけで十分とする報告もある | [PMC4823328](https://pmc.ncbi.nlm.nih.gov/articles/PMC4823328)、[PMC8702941](https://pmc.ncbi.nlm.nih.gov/articles/PMC8702941) |
| 強剛母趾の頻度 | 50 歳を超える人の約 2.5%、女性に多い | 一致 (全文)。別の文献では、症状のあるものが 7.8% | [PMC5444234](https://pmc.ncbi.nlm.nih.gov/articles/PMC5444234)、[PMC5434342](https://pmc.ncbi.nlm.nih.gov/articles/PMC5434342)、[PMC9040205](https://pmc.ncbi.nlm.nih.gov/articles/PMC9040205) |
| 強剛母趾の背景 | 両側 79% まで、家族歴 約 3 分の 2 | 一致 (全文) | [PMC5444234](https://pmc.ncbi.nlm.nih.gov/articles/PMC5444234) |
| 母趾 MTP 関節の動き | 背屈 約 75° | 一致 (全文) | [PMC5444234](https://pmc.ncbi.nlm.nih.gov/articles/PMC5444234) |
| 骨棘切除の範囲と目標 | 骨頭の背側 30% まで、手術中の背屈 70° 以上 | 一致 (全文) | [PMC5434342](https://pmc.ncbi.nlm.nih.gov/articles/PMC5434342) |
| 骨棘切除の成績 | 満足 90% 超、骨棘の再発 31%、グレード 3 は 25〜56% が固定術へ | 一致 (全文。25% は Hattrup–Johnson、56% は Coughlin–Shurnas のグレード) | [PMC10369095](https://pmc.ncbi.nlm.nih.gov/articles/PMC10369095) |
| 母趾 MTP 関節固定の位置 | 床に対し背屈 10〜15° (第 1 中足骨に対し 20〜25°)、外反 5〜15° | 一致 (全文) | [PMC5444234](https://pmc.ncbi.nlm.nih.gov/articles/PMC5444234) |
| 母趾 MTP 関節固定の癒合 | 約 96% | 一致 (全文。全体で 95.7%。固定法の優劣は報告が分かれる) | [PMC9040205](https://pmc.ncbi.nlm.nih.gov/articles/PMC9040205) |
| 人工膝関節の上の骨折の頻度 | 0.3〜2.5% | 一致 (全文) | [PMC3954369](https://pmc.ncbi.nlm.nih.gov/articles/PMC3954369)、[PMC12999137](https://pmc.ncbi.nlm.nih.gov/articles/PMC12999137) |
| 人工膝関節の上の骨折の死亡率 | 約 14% | 一致 (全文。骨接合・置換とも統合値 14%。追跡の期間は研究により違う) | [PMC12999137](https://pmc.ncbi.nlm.nih.gov/articles/PMC12999137) |
| Lewis–Rorabeck II 型の治療の成功 | ロッキングプレート 87%、逆行性髄内釘 84% | 一致 (全文) | [PMC6254877](https://pmc.ncbi.nlm.nih.gov/articles/PMC6254877) |
| 大腿骨遠位置換と骨接合の比較 | 再手術 7% と 12%、荷重開始まで 2 日と 78 日 | 一致 (全文。別の統合では 7〜10% と 18〜24%) | [PMC12999137](https://pmc.ncbi.nlm.nih.gov/articles/PMC12999137)、[PMC13420835](https://pmc.ncbi.nlm.nih.gov/articles/PMC13420835) |
| 大腿骨遠位置換に蝶番型を使う | 側副靱帯の付く骨を取り除くため | 未照合 (一般的な知識として記載) |  |
| ドケルバン病の有病率 | 女性 1.3%、男性 0.5%、40〜50 代 | 一致 (全文) | [PMC12965109](https://pmc.ncbi.nlm.nih.gov/articles/PMC12965109)、[PMC4655850](https://pmc.ncbi.nlm.nih.gov/articles/PMC4655850) |
| ドケルバン病のはじめの治療 | ステロイド注射と、母指まで固定する装具を 3〜4 週間 | 一致 (全文) | [PMC10611995](https://pmc.ncbi.nlm.nih.gov/articles/PMC10611995) |
| ドケルバン病の手術の成績 | 最大 95% で症状がなくなる。切り方による差は示されていない | 一致 (全文) | [PMC10611995](https://pmc.ncbi.nlm.nih.gov/articles/PMC10611995) |
| 背側第1区画の隔壁 | 手術を受けた人の 62% | 一致 (全文。292/470、62.2%) | [PMC10500109](https://pmc.ncbi.nlm.nih.gov/articles/PMC10500109) |
| 支帯を背側寄りで切る理由 | 腱の亜脱臼を防ぐ。はっきりした証拠はない | 一致 (全文) | [PMC10611995](https://pmc.ncbi.nlm.nih.gov/articles/PMC10611995) |
| 橈骨神経浅枝の損傷 | 手の甲のしびれと痛みが残る | 損傷が主な合併症であることは一致 (全文)。症状の内容は未照合 (一般的な知識として記載) | [PMC10611995](https://pmc.ncbi.nlm.nih.gov/articles/PMC10611995) |
| 足底腱膜炎の生涯の頻度 | 約 10% | 一致 (全文) | [PMC10802877](https://pmc.ncbi.nlm.nih.gov/articles/PMC10802877)、[PMC9116678](https://pmc.ncbi.nlm.nih.gov/articles/PMC9116678) |
| 足底腱膜の厚さ | 正常 2〜4 mm、足底腱膜炎 4 mm 超 | 一致 (全文) | [PMC7425221](https://pmc.ncbi.nlm.nih.gov/articles/PMC7425221)、[PMC8705263](https://pmc.ncbi.nlm.nih.gov/articles/PMC8705263) |
| 足底腱膜炎の保存療法 | 約 80% が 12 か月以内によくなる | 一致 (全文) | [PMC10802877](https://pmc.ncbi.nlm.nih.gov/articles/PMC10802877) |
| 踵骨棘との関係 | 痛みが消えても残り、症状のない人にもある | 一致 (全文) | [PMC10802877](https://pmc.ncbi.nlm.nih.gov/articles/PMC10802877)、[PMC5265197](https://pmc.ncbi.nlm.nih.gov/articles/PMC5265197) |
| 足底腱膜を切る範囲 | 内側の約 40% | 一致 (全文。40〜50% を切る術式と、内側 1/3 に限る術式がある) | [PMC7903032](https://pmc.ncbi.nlm.nih.gov/articles/PMC7903032)、[PMC12841794](https://pmc.ncbi.nlm.nih.gov/articles/PMC12841794) |
| 足底腱膜の内視鏡手術の合併症 | 18.7%、しびれ 3.7% | 一致 (18.7% は 111/601) | [PMC8696496](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696496) |
| 足底腱膜を切りすぎたとき | 土踏まずが下がり、足の外側へ負担が移る | 一致 (全文) | [PMC12841794](https://pmc.ncbi.nlm.nih.gov/articles/PMC12841794)、[PMC7903032](https://pmc.ncbi.nlm.nih.gov/articles/PMC7903032) |
| モートン病の起こりやすい所と人 | 第3・4 趾のあいだに多い。40 代後半〜50 代前半の女性 | 一致 (全文) | [PMC6362341](https://pmc.ncbi.nlm.nih.gov/articles/PMC6362341)、[PMC9535891](https://pmc.ncbi.nlm.nih.gov/articles/PMC9535891) |
| モートン病のステロイド注射のあとの手術 | 約 30% | 一致 (要旨。469 人中 140 人) | [PMC8792581](https://pmc.ncbi.nlm.nih.gov/articles/PMC8792581) |
| 取り出した神経の組織 | 痛みのない人の神経と変わらない | 一致 (全文) | [PMC6362341](https://pmc.ncbi.nlm.nih.gov/articles/PMC6362341) |
| 神経を手前へ追う長さ | 3〜4 cm | 一致 (全文) | [PMC6362341](https://pmc.ncbi.nlm.nih.gov/articles/PMC6362341) |
| 足の甲から入るときの深横中足靱帯 | 切る。足の裏からは切らない | 一致 (全文) | [PMC9535891](https://pmc.ncbi.nlm.nih.gov/articles/PMC9535891) |
| 発育性股関節形成不全の頻度 | 出生 1000 人に 2〜6 人 | 一致 (全文) | [PMC8688677](https://pmc.ncbi.nlm.nih.gov/articles/PMC8688677) |
| 発育性股関節形成不全の危険因子 | 骨盤位・家族歴・女児、左に多い | 一致 (全文) | [PMC6771078](https://pmc.ncbi.nlm.nih.gov/articles/PMC6771078) |
| リーメンビューゲルの整復率 | Ortolani 陽性の股関節で 85〜92% | 一致 (全文) | [PMC6771078](https://pmc.ncbi.nlm.nih.gov/articles/PMC6771078) |
| 装具が無効だったあとの徒手整復 | 成功 52%、ギプスは屈曲 100°・外転 45° | 一致 (全文) | [PMC8384449](https://pmc.ncbi.nlm.nih.gov/articles/PMC8384449) |
| 整復後に残る寛骨臼の浅さ | 装具で 19% まで、徒手・観血整復で 22〜33% | 一致 (全文) | [PMC6771078](https://pmc.ncbi.nlm.nih.gov/articles/PMC6771078) |
| X 線で調べる時期 | 生後 4〜6 か月から | 一致 (全文) | [PMC6771078](https://pmc.ncbi.nlm.nih.gov/articles/PMC6771078) |
| 開きすぎと骨頭壊死 | 外転が大きいと危険が増す | 一致 (全文。装具では外転 30〜60° に保ち、60° を超えると危険が増す) | [PMC6771078](https://pmc.ncbi.nlm.nih.gov/articles/PMC6771078) |
| 足根骨癒合症の部位 | 踵舟状骨 53%、距踵骨 37%、約半数が両側 | 一致 (全文) | [PMC11594538](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594538)、[PMC7047898](https://pmc.ncbi.nlm.nih.gov/articles/PMC7047898) |
| 足根骨癒合症に気づく年齢 | 8〜16 歳 | 一致 (全文。距踵骨では 12〜15 歳が多い) | [PMC11594538](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594538)、[PMC13027673](https://pmc.ncbi.nlm.nih.gov/articles/PMC13027673) |
| 癒合の切除後の再発 | 全体で 9% (45/485)、踵舟状骨に筋・腱をはさむと 17% | 一致 (全文) | [PMC11594538](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594538) |
| 何もはさまない切除の再発 | 66% | 一致 (全文。Mitchell と Gibson の古い報告) | [PMC7047898](https://pmc.ncbi.nlm.nih.gov/articles/PMC7047898) |
| 関節が傷んでいるときの固定術 | 切除ではなく関節固定を考える | 一致 (全文。距踵骨癒合についての記載) | [PMC13027673](https://pmc.ncbi.nlm.nih.gov/articles/PMC13027673) |
| 距骨下関節症の原因 | 60〜80% が踵骨骨折などのけがのあと | 一致 (全文) | [PMC13167702](https://pmc.ncbi.nlm.nih.gov/articles/PMC13167702) |
| 距骨下関節固定術の骨癒合 (踵骨骨折のあと) | 6 か月以内に 65%、癒合せず 19% (119 例)。2 本は 1 本より癒合しやすい | 一致 (全文。77 例・23 例) | [PMC10398992](https://pmc.ncbi.nlm.nih.gov/articles/PMC10398992) |
| 距骨下関節固定術の骨癒合 (多施設) | 91%、骨移植の有無で差なし | 一致 (全文。90.9%、p = 0.612) | [PMC13167702](https://pmc.ncbi.nlm.nih.gov/articles/PMC13167702) |
| 距骨下関節固定術のかかとの角度 | 外反 約 5° | 一致 (全文。遺体の足での手順) | [PMC7046341](https://pmc.ncbi.nlm.nih.gov/articles/PMC7046341) |
| 骨がつきにくい原因 | 喫煙・糖尿病・足関節固定術の既往 | 一致 (全文) | [PMC10398992](https://pmc.ncbi.nlm.nih.gov/articles/PMC10398992) |
| 膝蓋大腿関節症の頻度 | 55 歳超で女性 8%、男性 2% | 一致 (全文。画像だけの調査では 20 歳超で約 25% とする総説もある: PMC12901212) | [PMC13036699](https://pmc.ncbi.nlm.nih.gov/articles/PMC13036699) |
| 滑車形成不全との関係 | 578 例のうち 78% に crossing sign | 一致 (全文) | [PMC8897539](https://pmc.ncbi.nlm.nih.gov/articles/PMC8897539) |
| 人工膝蓋大腿関節の 10 年後の残存 | 登録データで 85%、全置換術 95% | 一致 (全文) | [PMC12901212](https://pmc.ncbi.nlm.nih.gov/articles/PMC12901212) |
| 人工膝蓋大腿関節の再置換の理由 | 脛骨との関節の関節症の進行 42% | 一致 (全文。続いて痛み 16%、ゆるみ 13%) | [PMC12167627](https://pmc.ncbi.nlm.nih.gov/articles/PMC12167627) |
| 人工膝蓋大腿関節が向かない膝 | 大腿骨と脛骨のあいだの関節症 | 一致 (全文) | [PMC8897539](https://pmc.ncbi.nlm.nih.gov/articles/PMC8897539) |
| 膝離断性骨軟骨炎の部位 | 内側顆 約 64〜85%、外側顆 15〜33%、両膝 15〜30% | 一致 (全文。63.6〜85%、15〜32.5%) | [PMC13241550](https://pmc.ncbi.nlm.nih.gov/articles/PMC13241550) |
| 膝離断性骨軟骨炎の、手術によらない治療 | 安定していて成長が終わる前なら 3〜6 か月 | 一致 (全文) | [PMC13241550](https://pmc.ncbi.nlm.nih.gov/articles/PMC13241550) |
| 引っかかり・ロッキングの意味 | 不安定な病巣か遊離体 | 一致 (全文) | [PMC11049496](https://pmc.ncbi.nlm.nih.gov/articles/PMC11049496)、[PMC11346800](https://pmc.ncbi.nlm.nih.gov/articles/PMC11346800) |
| 離断性骨軟骨炎の固定の対象と方法 | 割れておらず戻せるかけら。線維を取り、孔をあけ、必要なら骨移植 | 一致 (全文) | [PMC13241550](https://pmc.ncbi.nlm.nih.gov/articles/PMC13241550) |
| 吸収される素材の欠点 | 折れる、腫れが続く (6 か月の MRI で 37%・39%) | 一致 (全文) | [PMC13241550](https://pmc.ncbi.nlm.nih.gov/articles/PMC13241550) |
| 小児の大腿骨骨幹部骨折の年齢 | 幼児期と思春期の 2 つの山。男の子に多い | 一致 (全文) | [PMC6456152](https://pmc.ncbi.nlm.nih.gov/articles/PMC6456152) |
| 歩かない子どもの大腿骨骨折 | 虐待の可能性を考える | 一致 (全文) | [PMC8233277](https://pmc.ncbi.nlm.nih.gov/articles/PMC8233277) |
| 小児の大腿骨骨幹部骨折の、年齢ごとの治療 | 6 か月未満は Pavlik 装具、6 か月〜5 歳はギプス | 一致 (全文) | [PMC13161135](https://pmc.ncbi.nlm.nih.gov/articles/PMC13161135) |
| 骨折後の過成長 | 困るほどの脚長差は少ない | 一致 (全文) | [PMC8233277](https://pmc.ncbi.nlm.nih.gov/articles/PMC8233277) |
| 弾性髄内釘の対象 | 6〜12 歳で体重が重すぎない。11 歳・50 kg を超えると合併症が増える | 一致 (全文) | [PMC9784624](https://pmc.ncbi.nlm.nih.gov/articles/PMC9784624)、[PMC7461699](https://pmc.ncbi.nlm.nih.gov/articles/PMC7461699) |
| 弾性髄内釘の太さ | 髄腔のいちばん狭い所の 40%、2 本 | 一致 (全文) | [PMC7461699](https://pmc.ncbi.nlm.nih.gov/articles/PMC7461699)、[PMC6456152](https://pmc.ncbi.nlm.nih.gov/articles/PMC6456152) |
| 弾性髄内釘の結果 | 全例で癒合、平均 8.5 週 (5〜15 週)。多い合併症は刺入部の刺激 | 一致 (全文) | [PMC6555214](https://pmc.ncbi.nlm.nih.gov/articles/PMC6555214) |
| 小児の大腿骨骨折の、ねじれの自然矯正 | 思春期では見込めない。幼い子では意見が分かれる | 一致 (全文) | [PMC5850068](https://pmc.ncbi.nlm.nih.gov/articles/PMC5850068) |
| 先天性内反足の頻度 | 1000 人に 1〜2 人、男の子に 2〜3 倍、約半数が両側 | 一致 (全文) | [PMC9965124](https://pmc.ncbi.nlm.nih.gov/articles/PMC9965124)、[PMC13234441](https://pmc.ncbi.nlm.nih.gov/articles/PMC13234441) |
| Ponseti 法で直す順番 | 凹足 → 内転 → 内反 → 尖足。距骨の頭の外側を支点にする | 一致 (全文) | [PMC9856779](https://pmc.ncbi.nlm.nih.gov/articles/PMC9856779) |
| Ponseti 法のギプスの回数 | 週 1 回、平均 6 回 | 一致 (全文) | [PMC9965124](https://pmc.ncbi.nlm.nih.gov/articles/PMC9965124) |
| アキレス腱を切る目安 | 背屈が 10° に届かないとき。約 90% で行い、切ったあと 3 週のギプス | 一致 (全文) | [PMC9965124](https://pmc.ncbi.nlm.nih.gov/articles/PMC9965124) |
| 内反足の装具と再発 | はじめの 3 か月は 23 時間、4〜5 歳まで。再発は続けた例で 6%、やめた例で 80% まで | 一致 (全文) | [PMC9965124](https://pmc.ncbi.nlm.nih.gov/articles/PMC9965124)、[PMC9856779](https://pmc.ncbi.nlm.nih.gov/articles/PMC9856779)、[PMC13234441](https://pmc.ncbi.nlm.nih.gov/articles/PMC13234441) |
| 手で戻る内反足 (姿勢によるもの) | おなかの中の姿勢による、柔らかい足 (positional) | 一致 (全文) | [PMC9856779](https://pmc.ncbi.nlm.nih.gov/articles/PMC9856779) |
| 大腿骨頭骨折の頻度 | 後方脱臼の 5〜15% | 一致 (全文) | [PMC12642180](https://pmc.ncbi.nlm.nih.gov/articles/PMC12642180) |
| Pipkin 分類 | I: 骨頭窩より下、II: 上、III: 頸部骨折、IV: 寛骨臼骨折 | 一致 (全文) | [PMC8780341](https://pmc.ncbi.nlm.nih.gov/articles/PMC8780341)、[PMC12974760](https://pmc.ncbi.nlm.nih.gov/articles/PMC12974760) |
| 大腿骨頭骨折を手術しない目安 | 整復後のずれ 1 mm 以内・適合良好・遊離片なし | 一致 (全文) | [PMC12974760](https://pmc.ncbi.nlm.nih.gov/articles/PMC12974760) |
| 骨頭の骨片を取り除く目安 | 2 cm 未満・粉砕・荷重しない所 | 一致 (全文) | [PMC10234391](https://pmc.ncbi.nlm.nih.gov/articles/PMC10234391)、[PMC13220001](https://pmc.ncbi.nlm.nih.gov/articles/PMC13220001) |
| 大腿骨頭骨折の手術の合併症 | 異所性骨化 40%、骨頭壊死 9% | 一致 (全文。1 つの施設の報告) | [PMC13220001](https://pmc.ncbi.nlm.nih.gov/articles/PMC13220001) |
| 外傷性股関節脱臼の向き | 後方が約 95% | 一致 (全文。小児の総説) | [PMC9856617](https://pmc.ncbi.nlm.nih.gov/articles/PMC9856617) |
| 股関節脱臼の整復までの時間と骨頭壊死 | 6 時間以内 4.8%、それ以降 50% 超 | 一致 (全文。元は Hougaard と Thomsen。それ以降の値は、引用する文献により 52.9% と 58.8%) | [PMC6573479](https://pmc.ncbi.nlm.nih.gov/articles/PMC6573479)、[PMC11632479](https://pmc.ncbi.nlm.nih.gov/articles/PMC11632479) |
| 股関節脱臼の徒手整復の回数 | 2 回まで | 一致 (全文) | [PMC6573479](https://pmc.ncbi.nlm.nih.gov/articles/PMC6573479) |
| Allis 法 | 膝を曲げて牽引し、股関節を 90° まで曲げる。戻ったら牽引したまま伸ばす | 一致 (全文) | [PMC5965207](https://pmc.ncbi.nlm.nih.gov/articles/PMC5965207) |
| 非定型大腿骨骨折の定義 | 小転子の直下から顆上部の手前まで。軽い外力、横の骨折線、内側のとげ、粉砕なし、外側皮質の肥厚 | 一致 (全文。ASBMR 2013) | [PMC12879135](https://pmc.ncbi.nlm.nih.gov/articles/PMC12879135)、[PMC12504398](https://pmc.ncbi.nlm.nih.gov/articles/PMC12504398)、[PMC6174857](https://pmc.ncbi.nlm.nih.gov/articles/PMC6174857) |
| 非定型大腿骨骨折の頻度 | ビスホスホネート使用者 10 万人年あたり 3.2〜50 件、3 年超で増える | 一致 (全文) | [PMC6174857](https://pmc.ncbi.nlm.nih.gov/articles/PMC6174857)、[PMC12879135](https://pmc.ncbi.nlm.nih.gov/articles/PMC12879135) |
| 非定型大腿骨骨折の癒合と再手術 | 834 骨折で癒合 85%、再手術 12.6% | 一致 (全文。Koh らの総説を引用) | [PMC6174857](https://pmc.ncbi.nlm.nih.gov/articles/PMC6174857) |
| 非定型大腿骨骨折の治療 | 完全骨折は cephalomedullary nail、内反と外側・前方のすき間を避ける。不完全骨折は痛みがあれば予防的固定 | 一致 (全文) | [PMC6174857](https://pmc.ncbi.nlm.nih.gov/articles/PMC6174857)、[PMC12504398](https://pmc.ncbi.nlm.nih.gov/articles/PMC12504398) |
| ベネット骨折の機序と骨片 | 軽く曲げた母指への軸圧。掌尺側の骨片は beak ligament で残り、長母指外転筋と母指内転筋が中手骨を引く | 一致 (全文) | [PMC10039289](https://pmc.ncbi.nlm.nih.gov/articles/PMC10039289)、[PMC10624576](https://pmc.ncbi.nlm.nih.gov/articles/PMC10624576) |
| ベネット骨折の段差と成績 | 1 mm 以内のほうが長期成績が良い (相関なしとする報告もある) | 一致 (全文) | [PMC10039289](https://pmc.ncbi.nlm.nih.gov/articles/PMC10039289)、[PMC8041494](https://pmc.ncbi.nlm.nih.gov/articles/PMC8041494) |
| ベネット骨折で切開固定を選ぶ目安 | 骨片が関節面の 20〜25% より大きい | 一致 (全文) | [PMC10764075](https://pmc.ncbi.nlm.nih.gov/articles/PMC10764075)、[PMC9244948](https://pmc.ncbi.nlm.nih.gov/articles/PMC9244948) |
| ベネット骨折の鋼線と切開固定の比較 | 切開固定は握力・つまむ力が良いが、合併症が多い | 一致 (全文・抄録) | [PMC10624576](https://pmc.ncbi.nlm.nih.gov/articles/PMC10624576) |
| ベネット骨折の癒合 | 4〜6 週 | 一致 (全文) | [PMC9733783](https://pmc.ncbi.nlm.nih.gov/articles/PMC9733783) |
| 変形性肩関節症の頻度 | 55 歳より上の人工肩関節の主な理由の一つ。年齢とともに増え、女性にやや多い | 一致 (全文) | [PMC13268757](https://pmc.ncbi.nlm.nih.gov/articles/PMC13268757) |
| 関節窩の後方の片減り (Walch B2) | 二つの面を持つ形で、治療が難しい | 一致 (全文) | [PMC12047568](https://pmc.ncbi.nlm.nih.gov/articles/PMC12047568)、[PMC5676003](https://pmc.ncbi.nlm.nih.gov/articles/PMC5676003) |
| 解剖学的人工肩関節の適応 | 腱板が保たれていること | 一致 (全文) | [PMC5676003](https://pmc.ncbi.nlm.nih.gov/articles/PMC5676003)、[PMC13388502](https://pmc.ncbi.nlm.nih.gov/articles/PMC13388502) |
| 解剖学的人工肩関節で最も多い合併症 | 関節窩の部品の緩み | 一致 (全文) | [PMC5676003](https://pmc.ncbi.nlm.nih.gov/articles/PMC5676003)、[PMC13268757](https://pmc.ncbi.nlm.nih.gov/articles/PMC13268757) |
| 解剖学的人工肩関節の生存率 | 登録の統合で 13 年 91.50%、15 年 90.82% | 一致 (全文) | [PMC13388502](https://pmc.ncbi.nlm.nih.gov/articles/PMC13388502) |
| 肩甲下筋の機能不全 | 痛み・不安定さ・自動内旋の低下 | 一致 (全文) | [PMC5676003](https://pmc.ncbi.nlm.nih.gov/articles/PMC5676003) |
| 舟状骨骨折の偽関節率 | 10〜15% | 一致 (全文) | [PMC3976175](https://pmc.ncbi.nlm.nih.gov/articles/PMC3976175)、[PMC10449721](https://pmc.ncbi.nlm.nih.gov/articles/PMC10449721) |
| DISI の目安 | 橈骨月状骨角 15° 以上 (正常 10° 以下) | 一致 (全文) | [PMC5770926](https://pmc.ncbi.nlm.nih.gov/articles/PMC5770926) |
| 舟状骨偽関節の自然経過 | 症状の軽い例でも関節の変性が進む | 一致 (全文) | [PMC5770926](https://pmc.ncbi.nlm.nih.gov/articles/PMC5770926)、[PMC3976175](https://pmc.ncbi.nlm.nih.gov/articles/PMC3976175) |
| 血管を付けない骨移植の癒合率 (舟状骨偽関節) | 60〜95% | 一致 (全文) | [PMC7708029](https://pmc.ncbi.nlm.nih.gov/articles/PMC7708029) |
| 舟状骨偽関節の術後の固定期間 | 6〜12 週 | 一致 (全文) | [PMC7708029](https://pmc.ncbi.nlm.nih.gov/articles/PMC7708029)、[PMC10449721](https://pmc.ncbi.nlm.nih.gov/articles/PMC10449721)、[PMC13476606](https://pmc.ncbi.nlm.nih.gov/articles/PMC13476606) |
| 尺骨突き上げ症候群の経過 | TFCC の変性、月状骨・尺骨頭の軟骨の傷み、月状三角骨靱帯の断裂、関節症 | 一致 (全文) | [PMC10545262](https://pmc.ncbi.nlm.nih.gov/articles/PMC10545262)、[PMC10198107](https://pmc.ncbi.nlm.nih.gov/articles/PMC10198107) |
| 尺骨突き上げ症候群を誘発する動き | 回内と強い握り、尺屈。尺骨が長くない例もある | 一致 (全文) | [PMC10545262](https://pmc.ncbi.nlm.nih.gov/articles/PMC10545262)、[PMC3162198](https://pmc.ncbi.nlm.nih.gov/articles/PMC3162198)、[PMC10198107](https://pmc.ncbi.nlm.nih.gov/articles/PMC10198107) |
| 尺骨短縮の量 | 66 手首で中央値 4 mm (四分位 3〜4) | 一致 (全文) | [PMC9134835](https://pmc.ncbi.nlm.nih.gov/articles/PMC9134835) |
| 尺骨短縮骨切りの再手術と偽関節 | 平均 6 年でプレート抜去 42/66 (64%)、偽関節 8/66 (12%) | 一致 (全文) | [PMC9134835](https://pmc.ncbi.nlm.nih.gov/articles/PMC9134835) |
| ウェハー法と尺骨短縮骨切りの比較 | 痛みと機能は同等、合併症は短縮骨切りに多い | 一致 (全文) | [PMC10545262](https://pmc.ncbi.nlm.nih.gov/articles/PMC10545262) |
| 石灰性腱炎の場所 | 棘上筋腱のみ 63%、付着部から 1.5〜2 cm | 一致 (全文) | [PMC7726362](https://pmc.ncbi.nlm.nih.gov/articles/PMC7726362) |
| 石灰性腱炎の年齢・性・両側例 | 50 歳前後、女性が約 2 倍、両側 10% | 一致 (全文) | [PMC7726362](https://pmc.ncbi.nlm.nih.gov/articles/PMC7726362) |
| 石灰性腱炎の無症状例 | 2.7〜20%。偶然見つかった例の 35〜45% が発症 | 一致 (全文) | [PMC7726362](https://pmc.ncbi.nlm.nih.gov/articles/PMC7726362) |
| 石灰性腱炎の痛む時期と経過 | 吸収期に激しく痛み、自然に治ることが多い | 一致 (全文) | [PMC13355310](https://pmc.ncbi.nlm.nih.gov/articles/PMC13355310)、[PMC11841982](https://pmc.ncbi.nlm.nih.gov/articles/PMC11841982) |
| 石灰の吸引洗浄の成績 | 70% で満足。偽の処置と長期の差なし (Moosmayer ら) | 一致 (総説の全文) | [PMC7726362](https://pmc.ncbi.nlm.nih.gov/articles/PMC7726362)、[PMC13355310](https://pmc.ncbi.nlm.nih.gov/articles/PMC13355310) |
| 内側半月板後根断裂の力学 | フープ応力を失い、全切除に近い。最大接触圧は約 25% 上がる | 一致 (全文) | [PMC10854085](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854085)、[PMC13515412](https://pmc.ncbi.nlm.nih.gov/articles/PMC13515412) |
| 内側半月板後根断裂の頻度と受傷 | 半月板断裂の 10〜21%。中年の女性に多く、階段の下りなどで起こる | 一致 (全文) | [PMC13515412](https://pmc.ncbi.nlm.nih.gov/articles/PMC13515412)、[PMC12576327](https://pmc.ncbi.nlm.nih.gov/articles/PMC12576327)、[PMC10854085](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854085) |
| 手術をしない場合の人工膝関節への移行 | 平均 30 か月で 31% | 一致 (会議抄録の全文。別の論文は 5 年で約 31% と引用) | [PMC12475810](https://pmc.ncbi.nlm.nih.gov/articles/PMC12475810)、[PMC10854085](https://pmc.ncbi.nlm.nih.gov/articles/PMC10854085) |
| 引き抜き縫合の適応 | K–L 0〜2、内反 5° 以下 | 一致 (全文) | [PMC12949494](https://pmc.ncbi.nlm.nih.gov/articles/PMC12949494)、[PMC12788781](https://pmc.ncbi.nlm.nih.gov/articles/PMC12788781) |
| 引き抜き縫合の治り方 | 完全 62%、部分 34%、不成功 3%。76 例中 64 例 (84%) で関節症は進行 | 一致 (全文) | [PMC12576327](https://pmc.ncbi.nlm.nih.gov/articles/PMC12576327) |
| 外側円板状半月の頻度 | 0.4〜17%。日本 17%、韓国 12.5% という報告がある。両膝の割合は 2〜97% と報告に大きな幅があり、画面には数値を書いていない | 一致 (全文) | [PMC10929324](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929324)、[PMC10963204](https://pmc.ncbi.nlm.nih.gov/articles/PMC10963204)、[PMC11212537](https://pmc.ncbi.nlm.nih.gov/articles/PMC11212537)、[PMC13770258](https://pmc.ncbi.nlm.nih.gov/articles/PMC13770258) |
| 円板状半月で残す縁の幅 | 6〜8 mm | 一致 (全文。10 mm 以上残した報告もある) | [PMC11894862](https://pmc.ncbi.nlm.nih.gov/articles/PMC11894862)、[PMC11212537](https://pmc.ncbi.nlm.nih.gov/articles/PMC11212537)、[PMC10963204](https://pmc.ncbi.nlm.nih.gov/articles/PMC10963204) |
| 円板状半月の縁のゆるみと再手術 | 56 膝のうち 44 膝でゆるみ (前 23、うしろ 17、後外側 4)。再手術 17.9% | 一致 (全文) | [PMC12276204](https://pmc.ncbi.nlm.nih.gov/articles/PMC12276204) |
| 円板状半月の 15 年以上の成績 | 半数近くが再手術、3 分の 2 が満足 | 一致 (抄録) | [PMC9118476](https://pmc.ncbi.nlm.nih.gov/articles/PMC9118476) |
| 関節リウマチの肘への広がり | 10 年以上で 32〜61% (3 分の 2 とする論文もある) | 一致 (全文) | [PMC12455034](https://pmc.ncbi.nlm.nih.gov/articles/PMC12455034)、[PMC2823192](https://pmc.ncbi.nlm.nih.gov/articles/PMC2823192) |
| 人工肘関節の対象と連結型の遊び | Larsen IV・V。内外反と回旋に 5〜10° | 一致 (全文) | [PMC2823192](https://pmc.ncbi.nlm.nih.gov/articles/PMC2823192)、[PMC12455034](https://pmc.ncbi.nlm.nih.gov/articles/PMC12455034) |
| 人工肘関節のあとの重さの制限 | 5 kg まで。5〜10 ポンドとする総説もある | 一致 (全文) | [PMC12455034](https://pmc.ncbi.nlm.nih.gov/articles/PMC12455034)、[PMC13092021](https://pmc.ncbi.nlm.nih.gov/articles/PMC13092021) |
| 人工肘関節の生存率 | 5 年 91% (オランダ登録)、10 年 83% (フィンランドの関節リウマチ) | 一致 (全文) | [PMC9999123](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999123)、[PMC2823192](https://pmc.ncbi.nlm.nih.gov/articles/PMC2823192) |
| 人工肘関節の入れ替えの理由 | ゆるみ 34%、感染 23%、不安定性 23% | 一致 (全文) | [PMC9999123](https://pmc.ncbi.nlm.nih.gov/articles/PMC9999123) |
| ハンマー趾の頻度と好発 | 3 人に 1 人とする引用がある。第2趾、女性に多い | 一致 (全文。頻度は引用の孫引き、趾と性別は鉤爪趾の総説と 25 例の試験) | [PMC8702909](https://pmc.ncbi.nlm.nih.gov/articles/PMC8702909)、[PMC11461019](https://pmc.ncbi.nlm.nih.gov/articles/PMC11461019)、[PMC8564933](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564933) |
| ハンマー趾の形 | MTP 関節の過伸展と PIP 関節の屈曲。鉤爪趾との違いは DIP 関節 | 一致 (全文) | [PMC8564933](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564933)、[PMC11461019](https://pmc.ncbi.nlm.nih.gov/articles/PMC11461019) |
| PIP 関節固定の鋼線を抜く時期 | 5〜6 週。3 週では 6 週より変形して付くことが多い | 一致 (全文) | [PMC8702909](https://pmc.ncbi.nlm.nih.gov/articles/PMC8702909)、[PMC11461019](https://pmc.ncbi.nlm.nih.gov/articles/PMC11461019) |
| PIP 関節固定の鋼線での癒合率 | 7〜93%、8 研究 604 趾の平均 61% | 一致 (全文) | [PMC8564933](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564933) |
| 髄内の固定具と鋼線の比較 | 満足度・癒合・合併症・再手術はほぼ同じ | 一致 (全文) | [PMC4633419](https://pmc.ncbi.nlm.nih.gov/articles/PMC4633419) |
| シャルコー足の好発部位 | 中足部が 60%、多いものでは 77% | 一致 (全文) | [PMC10103930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10103930)、[PMC13711758](https://pmc.ncbi.nlm.nih.gov/articles/PMC13711758) |
| シャルコー足の切断の危険 | 年 3% (潰瘍なし)、23% (潰瘍あり) | 一致 (全文。総説の引用) | [PMC13711758](https://pmc.ncbi.nlm.nih.gov/articles/PMC13711758) |
| シャルコー足の内固定の成績 | 歩行 94.1%、感染 21.8%、固定具の不具合 31.6%、再手術 31.7% | 一致 (全文) | [PMC13711758](https://pmc.ncbi.nlm.nih.gov/articles/PMC13711758) |
| 髄内ボルトの使い方 | 第1中足骨頭から距骨へ逆行性。1 本だけでは移動しやすく、プレートやスクリューを足す | 一致 (全文) | [PMC10929278](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929278)、[PMC10103930](https://pmc.ncbi.nlm.nih.gov/articles/PMC10103930) |
| Salter 骨盤骨切りの年齢 | 1 歳半から 6 歳まで | 一致 (全文) | [PMC4511625](https://pmc.ncbi.nlm.nih.gov/articles/PMC4511625)、[PMC6090183](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090183) |
| Salter 骨盤骨切りの支点・移植骨・固定 | 恥骨結合を支点に回す。くさびの底は上前腸骨棘と下前腸骨棘の距離ほど。鋼線 2 本 | 一致 (全文) | [PMC13797400](https://pmc.ncbi.nlm.nih.gov/articles/PMC13797400)、[PMC6090183](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090183)、[PMC3491789](https://pmc.ncbi.nlm.nih.gov/articles/PMC3491789) |
| Salter 骨盤骨切りの前後の臼蓋角 | 44.5° → 19.0° (平均) | 一致 (全文) | [PMC13797400](https://pmc.ncbi.nlm.nih.gov/articles/PMC13797400) |
| Salter の最初の 80 関節の人工股関節への置換 | 33 年で 3.8% | 一致 (全文。総説の引用) | [PMC6090183](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090183) |
| 観血整復を妨げるもの | 関節包の狭窄、線維脂肪組織、肥厚した大腿骨頭靱帯、内反した関節唇 | 一致 (全文) | [PMC3491789](https://pmc.ncbi.nlm.nih.gov/articles/PMC3491789) |
| 橈骨遠位端骨折の変形治癒の頻度 | 保存治療の 24% まで、手術の 11% (別の報告では保存治療の 17% まで) | 一致 (全文) | [PMC11846579](https://pmc.ncbi.nlm.nih.gov/articles/PMC11846579)、[PMC8343722](https://pmc.ncbi.nlm.nih.gov/articles/PMC8343722) |
| 変形治癒で大切な指標 | 掌側傾斜と尺骨の相対的な長さ | 一致 (全文) | [PMC8343722](https://pmc.ncbi.nlm.nih.gov/articles/PMC8343722) |
| 移植をしない矯正骨切り (20 人) | 傾き 23° → 11°、尺骨の相対的な長さ 3.6 → 0.9 mm、偽関節なし | 一致 (全文) | [PMC4244554](https://pmc.ncbi.nlm.nih.gov/articles/PMC4244554) |
| 矯正骨切りの開いた量と癒合の時間 | 弱い正の相関 | 一致 (全文) | [PMC11846579](https://pmc.ncbi.nlm.nih.gov/articles/PMC11846579) |
| 内反肘の頻度 | 顆上骨折の 3〜58% | 一致 (全文。総説的な引用) | [PMC13162004](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162004) |
| 内反肘の自然経過 | 伸展の変形は 10 歳未満なら直ることがあり、内反は直らない | 一致 (全文) | [PMC13162004](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162004)、[PMC11723758](https://pmc.ncbi.nlm.nih.gov/articles/PMC11723758) |
| 内反肘の続発症 | 痛み、遅発性尺骨神経麻痺、後外側不安定、外側顆骨折 | 一致 (全文) | [PMC12301707](https://pmc.ncbi.nlm.nih.gov/articles/PMC12301707)、[PMC13162004](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162004) |
| 内反肘の矯正骨切りの適応と時期 | 内反 10° 超と外見の訴え。受傷から 1 年以上 | 一致 (全文。前者は PMC2740347、後者は PMC13162004) | [PMC2740347](https://pmc.ncbi.nlm.nih.gov/articles/PMC2740347)、[PMC13162004](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162004) |
| 内反肘の矯正骨切りの合併症 | 13〜34% | 一致 (全文。引用) | [PMC9042831](https://pmc.ncbi.nlm.nih.gov/articles/PMC9042831) |
| 後果骨折の頻度 | 足関節骨折の 7〜44% | 一致 (全文) | [PMC11580813](https://pmc.ncbi.nlm.nih.gov/articles/PMC11580813)、[PMC12618896](https://pmc.ncbi.nlm.nih.gov/articles/PMC12618896) |
| 後果骨折の型 | 後外側 67%、内側へ広がる型 19%、薄い型 14% | 一致 (全文。Haraguchi の引用) | [PMC12618896](https://pmc.ncbi.nlm.nih.gov/articles/PMC12618896)、[PMC8697079](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697079) |
| 後果の段差と関節症 | 1 mm を超える段差で関節症が増える | 一致 (全文) | [PMC12618896](https://pmc.ncbi.nlm.nih.gov/articles/PMC12618896)、[PMC5620409](https://pmc.ncbi.nlm.nih.gov/articles/PMC5620409) |
| 後果の固定の適応 | 25% の基準から、形・ずれ・安定性へ | 一致 (全文) | [PMC13859950](https://pmc.ncbi.nlm.nih.gov/articles/PMC13859950)、[PMC8697079](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697079) |
| 後果の固定と脛腓靱帯結合の硬さ | 70% 対 40% (屍体) | 一致 (全文。Gardner らの引用) | [PMC5961269](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961269) |
| 中くらいの後果骨片の無作為化試験 | 短期の差なし (POSTFIX) | 一致 (全文。総説の引用) | [PMC13859950](https://pmc.ncbi.nlm.nih.gov/articles/PMC13859950) |
| 中手骨骨幹部骨折の割合 | 中手骨骨折の最大 44% | 一致 (全文) | [PMC12043361](https://pmc.ncbi.nlm.nih.gov/articles/PMC12043361) |
| 中手骨骨幹部骨折の手術の理由 | 回旋変形が 90% (英国の調査) | 一致 (全文) | [PMC12043361](https://pmc.ncbi.nlm.nih.gov/articles/PMC12043361) |
| 中手骨骨幹部骨折で許容する角度と短縮 | 示指・中指 10°、薬指 20°、小指 30°。短縮 5 mm まで (使う人の 47%) | 一致 (全文。角度は PMC11734841、短縮は PMC12043361) | [PMC11734841](https://pmc.ncbi.nlm.nih.gov/articles/PMC11734841)、[PMC12043361](https://pmc.ncbi.nlm.nih.gov/articles/PMC12043361) |
| 中手骨のプレート固定の再手術 | 最大 14% | 一致 (全文。引用) | [PMC6394543](https://pmc.ncbi.nlm.nih.gov/articles/PMC6394543) |
| 変形性肘関節症の頻度と男女比 | 人口の最大 2%、男性が女性の 4 倍 | 一致 (全文) | [PMC10214057](https://pmc.ncbi.nlm.nih.gov/articles/PMC10214057) |
| 日常生活に要る肘の範囲 | 30〜130° | 一致 (全文。引用) | [PMC6223086](https://pmc.ncbi.nlm.nih.gov/articles/PMC6223086) |
| 肘の骨棘切除と関節包の解離の経過 | 痛みと機能は中期まで改善が続き、動きは短期より減る。骨棘の再発あり | 一致 (全文) | [PMC10214057](https://pmc.ncbi.nlm.nih.gov/articles/PMC10214057) |
| 肘の拘縮の解離での尺骨神経 | 屈曲 90° 未満では先に除圧を勧める | 一致 (全文) | [PMC11520028](https://pmc.ncbi.nlm.nih.gov/articles/PMC11520028) |
| 症状のない人の肩鎖関節症 (MRI) | 48〜82% | 一致 (全文。引用) | [PMC2684214](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684214) |
| 肩鎖関節症の保存治療の期間 | 手術の前に 6 か月以上 | 一致 (全文) | [PMC2684214](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684214) |
| 鎖骨外側端を取る量 | 8〜10 mm。4〜7 mm の報告もある | 一致 (全文) | [PMC7917026](https://pmc.ncbi.nlm.nih.gov/articles/PMC7917026)、[PMC4964770](https://pmc.ncbi.nlm.nih.gov/articles/PMC4964770)、[PMC10638592](https://pmc.ncbi.nlm.nih.gov/articles/PMC10638592) |
| 鎖骨外側端切除術の成績 (59 人) | SPADI 62.65 → 6.13 (24 か月) | 一致 (全文) | [PMC10638592](https://pmc.ncbi.nlm.nih.gov/articles/PMC10638592) |
| 大腿骨顆部骨壊死の年齢と性別 | 55 歳より上、女性に多い | 一致 (全文) | [PMC9737125](https://pmc.ncbi.nlm.nih.gov/articles/PMC9737125)、[PMC12584164](https://pmc.ncbi.nlm.nih.gov/articles/PMC12584164) |
| 同、荷重を控える期間と成績 | 4〜8 週。約 6 週の免荷で 40 人中 39 人が改善 | 一致 (全文) | [PMC9718128](https://pmc.ncbi.nlm.nih.gov/articles/PMC9718128) |
| 同、潰れやすい大きさ | 5 cm² より大きい、顆の 50% 超 | 一致 (全文) | [PMC9737125](https://pmc.ncbi.nlm.nih.gov/articles/PMC9737125)、[PMC12584164](https://pmc.ncbi.nlm.nih.gov/articles/PMC12584164) |
| 骨軟骨柱移植に向く傷の大きさ | 2〜3 cm² まで | 一致 (全文) | [PMC4000472](https://pmc.ncbi.nlm.nih.gov/articles/PMC4000472) |
| 同、柱の太さと長さ | 6〜10 mm、15 mm | 一致 (全文) | [PMC2847821](https://pmc.ncbi.nlm.nih.gov/articles/PMC2847821) |
| 同、取った所の長引く症状 | 5% | 一致 (全文。サッカー選手) | [PMC4297169](https://pmc.ncbi.nlm.nih.gov/articles/PMC4297169)、[PMC11569537](https://pmc.ncbi.nlm.nih.gov/articles/PMC11569537) |
| 同、荷重の時期 | 2 週以内に部分荷重、4〜6 週で全荷重 | 一致 (全文) | [PMC2847821](https://pmc.ncbi.nlm.nih.gov/articles/PMC2847821) |
| APC II 型の恥骨結合の離開 | 2.5 cm より大きい (2 cm とする表もある) | 一致 (検索結果の要約) | [PMC4079881](https://pmc.ncbi.nlm.nih.gov/articles/PMC4079881)、[PMC5574843](https://pmc.ncbi.nlm.nih.gov/articles/PMC5574843) |
| 骨盤の開きと容積 | 3 cm で 1.5 L 増える | 一致 (全文) | [PMC7793992](https://pmc.ncbi.nlm.nih.gov/articles/PMC7793992) |
| 骨盤骨折の出血の由来と死亡率 | 静脈が最大 80%、死亡率 30〜60% | 一致 (全文。引用) | [PMC7793992](https://pmc.ncbi.nlm.nih.gov/articles/PMC7793992) |
| 創外固定・帯の容積を減らす効果 | 約 10% | 一致 (全文。引用) | [PMC7793992](https://pmc.ncbi.nlm.nih.gov/articles/PMC7793992) |
| 骨盤の帯を使う時間の上限 | 48 時間 | 一致 (全文) | [PMC13541790](https://pmc.ncbi.nlm.nih.gov/articles/PMC13541790) |
| 凍結肩の頻度と年齢 | 2〜5% (2〜10% とする文献もある)、40〜60 歳の女性 | 一致 (全文) | [PMC10670865](https://pmc.ncbi.nlm.nih.gov/articles/PMC10670865)、[PMC7787893](https://pmc.ncbi.nlm.nih.gov/articles/PMC7787893)、[PMC11333403](https://pmc.ncbi.nlm.nih.gov/articles/PMC11333403) |
| 糖尿病の人の凍結肩 | 1 型 10.3%、2 型 22.4% | 一致 (全文。引用) | [PMC10670865](https://pmc.ncbi.nlm.nih.gov/articles/PMC10670865) |
| 凍結肩の最初の痛みの時期 | 3 か月 | 一致 (全文) | [PMC10670865](https://pmc.ncbi.nlm.nih.gov/articles/PMC10670865)、[PMC7787893](https://pmc.ncbi.nlm.nih.gov/articles/PMC7787893) |
| 下の関節包を切る範囲 | 関節窩の縁から 10 mm 以内 | 一致 (検索結果の要約) | [PMC8084753](https://pmc.ncbi.nlm.nih.gov/articles/PMC8084753) |
| 関節包を一周切った成績 | ASES 約 29.5 → 約 91 (24 か月) | 一致 (検索結果の要約) | [PMC11733610](https://pmc.ncbi.nlm.nih.gov/articles/PMC11733610) |
| 切る範囲と成績 | 広く切るほど良いとは言えない | 一致 (検索結果の要約) | [PMC12698360](https://pmc.ncbi.nlm.nih.gov/articles/PMC12698360) |
| マーデルング変形の起こる人 | 女の子に多く、両側が多い。6〜13 歳で気づくことが多い (画面は「10 歳前後から思春期」) | 一致 (全文) | [PMC4993032](https://pmc.ncbi.nlm.nih.gov/articles/PMC4993032)、[PMC8056710](https://pmc.ncbi.nlm.nih.gov/articles/PMC8056710) |
| マーデルング変形の X 線の目安 | 尺側への傾き 33° 以上、月状骨の落ち込み 4 mm 以上、月状骨の関節面の傾き 40° 以上、掌側へのずれ 20 mm 以上 | 一致 (全文) | [PMC4993032](https://pmc.ncbi.nlm.nih.gov/articles/PMC4993032) |
| Vickers 靱帯が見つかる割合 | 手術した 75 手首の 83% | 一致 (全文) | [PMC8056710](https://pmc.ncbi.nlm.nih.gov/articles/PMC8056710) |
| ドーム状骨切りの矯正量 | 尺側への傾き 8.8°、月状骨の落ち込み 3 mm | 一致 (検索結果の要約と全文の断片) | [PMC8856862](https://pmc.ncbi.nlm.nih.gov/articles/PMC8856862) |
| 関節リウマチの手指でいちばん多い変形 | 尺側偏位 | 一致 (全文) | [PMC10324912](https://pmc.ncbi.nlm.nih.gov/articles/PMC10324912) |
| MP 関節の人工関節の前後の尺側偏位 | 平均 37° → 1 年後 14°、7 年後も 18°。握力とつまむ力は改善しない | 一致 (全文の表) | [PMC5376377](https://pmc.ncbi.nlm.nih.gov/articles/PMC5376377) |
| シリコン人工関節の破損と入れ替え | 平均 14 年で最大 63% が破損、入れ替え 7% | 一致 (全文。引用) | [PMC4804714](https://pmc.ncbi.nlm.nih.gov/articles/PMC4804714) |
| 踵骨の疲労骨折の場所と写り方 | 後上方が最多。骨梁に直角の硬化。前方突起・内側結節にもできる | 一致 (全文) | [PMC5359760](https://pmc.ncbi.nlm.nih.gov/articles/PMC5359760) |
| 踵骨の疲労骨折のはじめの X 線 | 写らないことが多い | 一致 (全文)。検索結果の要約では 87% で写るとする総説もあり、割合は書いていない | [PMC12121967](https://pmc.ncbi.nlm.nih.gov/articles/PMC12121967)、[PMC10904895](https://pmc.ncbi.nlm.nih.gov/articles/PMC10904895) |
| ボタン穴変形を装具・ギプスで伸ばす期間 | 6〜12 週 | 一致 (全文) | [PMC4904247](https://pmc.ncbi.nlm.nih.gov/articles/PMC4904247) |
| スワンネック変形の起こる場所と手術 | DIP・PIP・MP・手首のどこからも起こる。浅指屈筋腱による腱固定 | 一致 (全文) | [PMC3086569](https://pmc.ncbi.nlm.nih.gov/articles/PMC3086569)、[PMC5287134](https://pmc.ncbi.nlm.nih.gov/articles/PMC5287134)、[PMC4153347](https://pmc.ncbi.nlm.nih.gov/articles/PMC4153347) |
| 骨肉腫のよくできる場所と、生検の通り道の切除 | 大腿骨遠位・脛骨近位。通り道も一緒に切除 | 一致 (全文) | [PMC5890448](https://pmc.ncbi.nlm.nih.gov/articles/PMC5890448)、[PMC12659466](https://pmc.ncbi.nlm.nih.gov/articles/PMC12659466) |
| 転移のない骨肉腫の 5 年生存率 | 約 70% | 一致 (全文) | [PMC12659466](https://pmc.ncbi.nlm.nih.gov/articles/PMC12659466)、[PMC11817002](https://pmc.ncbi.nlm.nih.gov/articles/PMC11817002) |
| 大腿骨遠位の骨肉腫の腫瘍用人工関節の成績 | 部品が残る割合 5 年 67.7%・10 年 52.4%、足が残る割合 10 年 98.8%、ゆるみ 19.5%、感染 15.9%、切除の長さ平均 16.7 cm | 一致 (全文) | [PMC10319677](https://pmc.ncbi.nlm.nih.gov/articles/PMC10319677) |
| 浮遊肩の頻度 | 外傷の患者の約 0.1% | 一致 (全文) | [PMC4559540](https://pmc.ncbi.nlm.nih.gov/articles/PMC4559540) |
| 浮遊肩の治療と関節窩の角度 (GPA) | 両方の固定 15.1° → 35.5°、鎖骨だけ 25.9° → 28.2°、手術なし 24.9° → 25.2° | 一致 (全文) | [PMC4314750](https://pmc.ncbi.nlm.nih.gov/articles/PMC4314750) |
| 肩甲骨の関節外骨折の手術と保存療法 | 26 研究・601 例で有意差なし | 検索の要約で確認 | [PMC12969824](https://pmc.ncbi.nlm.nih.gov/articles/PMC12969824) |
| 中足骨の疲労骨折の多い部位と復帰 | 第2が最も多く、第3・第4が続く。復帰は第2で 10 週 | 一致 (全文) | [PMC5359760](https://pmc.ncbi.nlm.nih.gov/articles/PMC5359760)、[PMC10426306](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426306) |
| 足の疲労骨折のはじめの X 線 | 写らないことがあり、診断が遅れやすい | 一致 (全文) | [PMC10426306](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426306) |
| 人工手関節の合併症と入れ替え | 2,503 手首で合併症 36.9%、入れ替え 16.3% | 一致 (全文) | [PMC13195283](https://pmc.ncbi.nlm.nih.gov/articles/PMC13195283) |
| 関節リウマチの手関節の固定術と人工関節の合併症 | 17% と 19% | 一致 (全文) | [PMC7897788](https://pmc.ncbi.nlm.nih.gov/articles/PMC7897788) |
| 大腿骨遠位骨切り術で人工関節に換えずに済む割合 | 5 年 74〜88%、10 年 74〜90%、15 年 45〜79% | 一致 (全文) | [PMC12513449](https://pmc.ncbi.nlm.nih.gov/articles/PMC12513449) |
| 大腿骨遠位骨切り術の開大式と閉鎖式 | 成績に差はない。開大式は骨や人工骨を詰めることが多く、プレートを抜くことが多い | 一致 (全文) | [PMC5853172](https://pmc.ncbi.nlm.nih.gov/articles/PMC5853172) |
| 大腿骨遠位骨切り術の目標と支点 | 荷重線を膝の中央へ。内側の皮質を 5〜10 mm 残す | 一致 (全文) | [PMC7528581](https://pmc.ncbi.nlm.nih.gov/articles/PMC7528581) |
| 手関節の全固定術の骨癒合・握力・合併症 | 癒合 96〜97%、握力は反対側の 64〜74%、第3手根中手関節をまたぐだけの方法は 30 か月以降の合併症 52% (固定したものは 20%) | 一致 (全文。抄録は 50%、本文と表は 52%) | [PMC13098577](https://pmc.ncbi.nlm.nih.gov/articles/PMC13098577) |
| 足の舟状骨の疲労骨折の再骨折と骨癒合しない割合 | 再骨折: 手術 1.3%・保存 23.5%、骨がつかない: 手術 3.2%・保存 21.6% | 一致 (全文) | [PMC8514373](https://pmc.ncbi.nlm.nih.gov/articles/PMC8514373) |
| 足の舟状骨の疲労骨折から競技に戻る割合と期間 | 手術 99%・保存 73%、4.2 か月と 4.7 か月 (有意差なし)。診断まで平均 9 か月を超える | 一致 (全文) | [PMC8514373](https://pmc.ncbi.nlm.nih.gov/articles/PMC8514373) |
| 外脛骨の頻度と II 型の軟骨の厚さ | 4〜21%、1〜2 mm | 一致 (全文) | [PMC6667607](https://pmc.ncbi.nlm.nih.gov/articles/PMC6667607) |
| 外脛骨の手術の成績 | 26 研究・614 足で AOFAS 49.9 → 88.9 点、合併症 9.02%、再手術 2.7%。術式の間に差はない | 一致 (学会抄録) | [PMC10752170](https://pmc.ncbi.nlm.nih.gov/articles/PMC10752170) |
| 関節窩の骨折が肩甲骨骨折に占める割合 | 10〜15% | 一致 (全文) | [PMC11488237](https://pmc.ncbi.nlm.nih.gov/articles/PMC11488237)、[PMC12338208](https://pmc.ncbi.nlm.nih.gov/articles/PMC12338208) |
| 関節窩の骨折の手術の目安 | 段差・離れが 3〜5 mm を超える、骨頭の不安定。報告によって幅がある (5 mm を超える、2〜10 mm など) | 一致 (全文) | [PMC10277370](https://pmc.ncbi.nlm.nih.gov/articles/PMC10277370)、[PMC11488237](https://pmc.ncbi.nlm.nih.gov/articles/PMC11488237)、[PMC12050170](https://pmc.ncbi.nlm.nih.gov/articles/PMC12050170) |
| 中殿筋腱の断裂に対するトレンデレンブルグ徴候 | 感度 73%、特異度 77% | 一致 (全文) | [PMC8182177](https://pmc.ncbi.nlm.nih.gov/articles/PMC8182177) |
| 中殿筋腱の修復後の再断裂 | 8.7〜16.7%。対象の 89% が女性。研究の質は低い | 一致 (全文) | [PMC12958556](https://pmc.ncbi.nlm.nih.gov/articles/PMC12958556) |
| 骨延長・骨移送の待機期間と速さ | 骨切りから 5〜10 日 (5 日、1 週間、6〜10 日の報告)。1 日 1 mm、0.25 mm を 6 時間ごと | 一致 (全文) | [PMC13607127](https://pmc.ncbi.nlm.nih.gov/articles/PMC13607127)、[PMC6408636](https://pmc.ncbi.nlm.nih.gov/articles/PMC6408636)、[PMC12075981](https://pmc.ncbi.nlm.nih.gov/articles/PMC12075981) |
| 骨移送で骨がつく割合 | 平均 90.2% (範囲 77〜100%)、別の総説で 97.26% | 一致 (全文) | [PMC6468024](https://pmc.ncbi.nlm.nih.gov/articles/PMC6468024)、[PMC4631548](https://pmc.ncbi.nlm.nih.gov/articles/PMC4631548) |
| 骨移送の創外固定の期間 (1 cm あたり) | 平均 1.48 か月、別の総説で 1.70 か月 (脛骨は 1.64) | 一致 (全文) | [PMC6468024](https://pmc.ncbi.nlm.nih.gov/articles/PMC6468024)、[PMC4631548](https://pmc.ncbi.nlm.nih.gov/articles/PMC4631548) |
| 骨移送の合併症 | 刺入部の感染が最も多い (46.6%)。ドッキング部に骨移植がよく要る | 一致 (全文) | [PMC6468024](https://pmc.ncbi.nlm.nih.gov/articles/PMC6468024) |
| 人工関節の感染の頻度 | およそ 2% | 一致 (全文) | [PMC9925475](https://pmc.ncbi.nlm.nih.gov/articles/PMC9925475) |
| 人工関節の感染の時期と菌 | 4 週未満は黄色ブドウ球菌など、1〜24 か月は表皮ブドウ球菌など | 一致 (全文) | [PMC6357668](https://pmc.ncbi.nlm.nih.gov/articles/PMC6357668) |
| 人工膝関節の再置換後の再感染 | 1 期的 12.7% (7.0〜19.7)、2 期的 16.2% (13.7〜19.0)。別の総説では 7.6% と 8.8% | 一致 (全文) | [PMC9925475](https://pmc.ncbi.nlm.nih.gov/articles/PMC9925475)、[PMC4788419](https://pmc.ncbi.nlm.nih.gov/articles/PMC4788419) |
| スペーサーの型と再感染 | 動かせる型 7%、動かない型 12% (二次引用) | 一致 (全文) | [PMC6357668](https://pmc.ncbi.nlm.nih.gov/articles/PMC6357668) |
| 2 期的再置換の間隔 | 指針は 2〜4 週 (短い) と 6〜8 週 (長い)。報告の多くはそれより長い | 一致 (全文) | [PMC9981955](https://pmc.ncbi.nlm.nih.gov/articles/PMC9981955) |
| 肩の後方脱臼の割合と見逃し | 肩の脱臼の 2〜5%。見逃し 50〜79% (別の総説で 205 肩の 73.2%) | 一致 (全文) | [PMC13382454](https://pmc.ncbi.nlm.nih.gov/articles/PMC13382454)、[PMC8528979](https://pmc.ncbi.nlm.nih.gov/articles/PMC8528979)、[PMC6540946](https://pmc.ncbi.nlm.nih.gov/articles/PMC6540946) |
| reverse Hill–Sachs 損傷の大きさと治療 | 25% 未満は保存、25〜40% は McLaughlin 変法 (50% までとする報告もある)、40〜50% を超えると人工関節 | 一致 (全文) | [PMC13382454](https://pmc.ncbi.nlm.nih.gov/articles/PMC13382454)、[PMC6197171](https://pmc.ncbi.nlm.nih.gov/articles/PMC6197171)、[PMC11012447](https://pmc.ncbi.nlm.nih.gov/articles/PMC11012447) |
| ハムストリング付着部断裂の手術の目安 | 3 本の断裂、または 2 本の断裂で 2 cm を超える縮み。4〜6 週までが望ましい | 一致 (全文) | [PMC9134830](https://pmc.ncbi.nlm.nih.gov/articles/PMC9134830)、[PMC12808587](https://pmc.ncbi.nlm.nih.gov/articles/PMC12808587) |
| ハムストリング付着部の修復の成績 | 1530 例。満足 92.6%、再断裂 1.2%、坐骨神経の障害 3.5%。急性期の修復で少ない | 一致 (全文) | [PMC9134830](https://pmc.ncbi.nlm.nih.gov/articles/PMC9134830) |
| 大腿骨の前捻角の正常 | 成人 5〜20° (CT) | 一致 (全文) | [PMC13186616](https://pmc.ncbi.nlm.nih.gov/articles/PMC13186616) |
| 膝蓋骨の不安定に対する大腿骨の減捻骨切り | 12 研究・310 例・325 膝。手術の目安は 20〜30°、直した角度 14〜29°、再脱臼 0.3%、インプラント・骨切りの合併症 1.2% | 一致 (全文) | [PMC11106799](https://pmc.ncbi.nlm.nih.gov/articles/PMC11106799) |
| 子どもの内股の自然経過 | 多くは成長とともに良くなり、装具や靴の効果の証拠は乏しい | 未照合 (一般的な記載) | — |
| 大腿骨骨幹部の偽関節の定義と頻度 | 受傷から 9 か月で治りきらない、または 3 か月続けて変化がない。髄内釘のあとの 1〜14% | 一致 (全文) | [PMC9598798](https://pmc.ncbi.nlm.nih.gov/articles/PMC9598798)、[PMC11594341](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594341) |
| 大腿骨偽関節に対するプレートの追加と髄内釘の入れ替え | 骨癒合率は総説で 99.8% と 74%、無作為化試験 (12 か月) で 100% と 89.65%。入れ替える釘は 1〜2 mm 太くする | 一致 (全文) | [PMC6249146](https://pmc.ncbi.nlm.nih.gov/articles/PMC6249146)、[PMC11594341](https://pmc.ncbi.nlm.nih.gov/articles/PMC11594341) |
| 烏口突起骨折の型と合併損傷 | 197 例。I 型 77%、II 型 19%。I 型の 69% は上肩懸垂複合体が 2 か所以上で壊れ、その 76% が手術を受けた | 一致 (全文) | [PMC10426686](https://pmc.ncbi.nlm.nih.gov/articles/PMC10426686) |
| 烏口突起の基部のスクリューと肩甲上神経 | 基部のすぐ近くを神経と血管が通り、向きのわずかなずれで傷つく | 一致 (検索結果の要約) | [PMC12274602](https://pmc.ncbi.nlm.nih.gov/articles/PMC12274602) |
| 人工股関節のゆるみの画像の目安 | 2 mm を超える透亮像。1 mm 未満は意味が乏しい。ステムの沈み込みは 5 mm または 10 mm を超えるもの (文献で違う) | 一致 (全文) | [PMC11885930](https://pmc.ncbi.nlm.nih.gov/articles/PMC11885930)、[PMC6591276](https://pmc.ncbi.nlm.nih.gov/articles/PMC6591276) |
| 先細りのステムによる再置換の成績 | 115 例、約 5.1 年で無菌性の大腿骨側の再置換なし 99.1% | 一致 (全文) | [PMC12861558](https://pmc.ncbi.nlm.nih.gov/articles/PMC12861558) |
| 再置換のあとの脱臼 | 1.2〜12% (モジュラー型のステムの総説) | 一致 (全文) | [PMC10929368](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929368) |
| 手関節のガングリオンの部位 | 60〜80% が背側。背側のものは舟状月状骨靱帯の所から出ることが多い | 一致 (全文) | [PMC9812920](https://pmc.ncbi.nlm.nih.gov/articles/PMC9812920)、[PMC13839588](https://pmc.ncbi.nlm.nih.gov/articles/PMC13839588) |
| ガングリオンの年齢・性別、自然に消える割合 | 20〜40 歳代の女性に多い。49% が自然に消える | 一致 (検索結果の要約) | [PMC2682407](https://pmc.ncbi.nlm.nih.gov/articles/PMC2682407)、[PMC10010899](https://pmc.ncbi.nlm.nih.gov/articles/PMC10010899) |
| ガングリオンの再発率 | 吸引 7〜72%、切開 6〜41%、関節鏡 0〜16% | 一致 (検索結果の要約) | [PMC10010899](https://pmc.ncbi.nlm.nih.gov/articles/PMC10010899) |
| 先天性脛骨偽関節の頻度 | 出生 14〜25 万に 1 | 一致 (全文) | [PMC6442511](https://pmc.ncbi.nlm.nih.gov/articles/PMC6442511)、[PMC10997800](https://pmc.ncbi.nlm.nih.gov/articles/PMC10997800) |
| 先天性脛骨偽関節の手術の成績 | 骨癒合は平均 72% (21〜100%)。全例が癒合した報告でも再骨折 40% | 一致 (全文) | [PMC6442511](https://pmc.ncbi.nlm.nih.gov/articles/PMC6442511) |
| 後内側への弯曲の自然経過 | 自然に良くなることが多く、先天性脛骨偽関節とは分ける | 未照合 (一般的な記載) | — |
| 人工膝関節のゆるみの頻度 | やり直しの 38.3% (豪州)、26% (スウェーデン)、18.6% (米国) | 一致 (全文) | [PMC10060782](https://pmc.ncbi.nlm.nih.gov/articles/PMC10060782) |
| 脛骨の骨欠損の補い方 | 5 mm 未満はセメントのみ、5〜20 mm で受け皿の 25% 以上を支えられないときは金属のかさ上げ、大きな欠損はコーンやスリーブ | 一致 (全文) | [PMC9208118](https://pmc.ncbi.nlm.nih.gov/articles/PMC9208118) |
| 人工膝関節のゆるみの症状と X 線の見方 | 歩き始めの痛み、広がる透亮線、部品の移動 | 未照合 (一般的な記載) | — |
| 骨軟骨腫の頻度 | 良性骨腫瘍の 20〜50%、85% は単発 | 一致 (全文) | [PMC8836463](https://pmc.ncbi.nlm.nih.gov/articles/PMC8836463) |
| 骨軟骨腫の悪性化と再発 | 悪性化は単発で約 1%、遺伝性で 2〜5%。取り残したあとの再発は 2% | 一致 (全文)。遺伝性の悪性化は、ほかに 10% や 5〜35% とする報告もある (検索の要約のみ) | [PMC8836463](https://pmc.ncbi.nlm.nih.gov/articles/PMC8836463) |
| 骨軟骨腫の成長の止まる時期と、切除を待つ理由 | 骨の成熟で止まる。成長軟骨から離れるまで待つことがある | 未照合 (一般的な記載) | — |
| 距骨下関節脱臼の頻度 | 脱臼全体の 1〜2%。内側 68〜85%、外側 15〜28% | 一致 (全文) | [PMC9617962](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617962) |
| 距骨下関節脱臼の合併損傷と開放性 | 合併損傷は内側 35.5%・外側 44.5%、開放性は内側 21.9%・外側 41.8% | 一致 (全文) | [PMC9617962](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617962) |
| 距骨下関節脱臼の観血的整復 | 内側 25.4%、外側 48.2%。腱や伸筋支帯が挟まる | 一致 (全文)。徒手整復の失敗は全体で最大 14% とする総説もある | [PMC9617962](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617962)、[PMC8701958](https://pmc.ncbi.nlm.nih.gov/articles/PMC8701958) |
| 距骨下関節脱臼の固定期間 | 3〜6 週 | 一致 (全文。3〜4 週と 6 週の記載。期間は定まっていない) | [PMC9617962](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617962)、[PMC8701958](https://pmc.ncbi.nlm.nih.gov/articles/PMC8701958) |
| ブラント病と肥満 | BMI の分かる例の 56% が肥満。早く歩き始めた子に多い | 一致 (全文) | [PMC10607610](https://pmc.ncbi.nlm.nih.gov/articles/PMC10607610) |
| ブラント病の手術後の再発 | 4 歳半より前 7%、4 歳半〜11 歳 39% | 一致 (全文)。古い報告では 31% と 76% (検索の要約のみ) | [PMC10607610](https://pmc.ncbi.nlm.nih.gov/articles/PMC10607610) |
| ブラント病の過矯正 | 外反 5〜10° を勧めるものが多いが、効果がないという報告もある | 10° を勧める記載は一致 (全文)。5〜10° と、効果がないという報告は検索の要約のみ | [PMC8578239](https://pmc.ncbi.nlm.nih.gov/articles/PMC8578239)、[PMC4115124](https://pmc.ncbi.nlm.nih.gov/articles/PMC4115124) |
| 生理的な O 脚との見分けと、骨切りの合併症 (血管・神経・区画症候群) | 左右差、2 歳を過ぎた進行など | 区画症候群の危険は一致 (全文)。ほかは未照合 (一般的な記載) | [PMC11181882](https://pmc.ncbi.nlm.nih.gov/articles/PMC11181882) |
| 骨巨細胞腫の頻度・肺転移・病的骨折 | 原発性骨腫瘍の約 5%、肺転移 1〜9%、病的骨折 9〜17% | 一致 (全文) | [PMC8344974](https://pmc.ncbi.nlm.nih.gov/articles/PMC8344974) |
| 骨巨細胞腫の掻爬後の再発 | 高速ドリル・セメント・フェノールで約半分に減る (11% とする総説)。掻爬とセメントの 90 例で 42.2% | 一致 (全文)。報告による差が大きい | [PMC8344974](https://pmc.ncbi.nlm.nih.gov/articles/PMC8344974)、[PMC8881473](https://pmc.ncbi.nlm.nih.gov/articles/PMC8881473) |
| 骨巨細胞腫の掻爬前のデノスマブ | 再発が増えるという報告が多い | 一致 (全文)。因果は示されていないとする総説もある (検索の要約のみ) | [PMC8344974](https://pmc.ncbi.nlm.nih.gov/articles/PMC8344974) |
| 骨巨細胞腫の好発年齢・部位と、セメントの利点 | 20〜40 代、膝のまわり。熱で残った細胞を減らすとされる | 未照合 (一般的な記載) | — |
| 腰椎の椎間関節嚢腫の高位・合併・症状 | 約 3 分の 2 が L4/5、すべり症の合併 30〜40%、神経根症 92% | 一致 (全文) | [PMC10095101](https://pmc.ncbi.nlm.nih.gov/articles/PMC10095101) |
| 椎間関節嚢腫の摘出と固定 | 固定を加えると再発と術後の背部痛が減る。再手術・合併症は差なし | 一致 (全文)。低侵襲手術のメタ解析では再発に差がなく、結論は分かれる | [PMC10095101](https://pmc.ncbi.nlm.nih.gov/articles/PMC10095101)、[PMC10631136](https://pmc.ncbi.nlm.nih.gov/articles/PMC10631136) |
| 椎間関節嚢腫の手術と穿刺の成績 | 背部痛・下肢痛の改善は約 9 割。穿刺の失敗は 50〜100% | 一致 (全文) | [PMC3422091](https://pmc.ncbi.nlm.nih.gov/articles/PMC3422091) |
| 椎間関節嚢腫の摘出で残す関節の範囲 | 外側の半分以上 | 未照合 (除圧術の一般的な目安) | — |
| 手指の内軟骨腫の部位・病的骨折 | 基節骨が最多 (42.1%)、57 例の約半数 (49.1%) が骨折、その 89.3% が軽いけが | 一致 (全文) | [PMC12081090](https://pmc.ncbi.nlm.nih.gov/articles/PMC12081090) |
| 内軟骨腫の掻爬だけの成績と固定期間 | 57 例で再発なし。骨が弱ければ隣の関節とともに 4〜6 週固定 | 一致 (全文) | [PMC12081090](https://pmc.ncbi.nlm.nih.gov/articles/PMC12081090) |
| 内軟骨腫の掻爬と骨移植の再発 | 88 例中 1 例。ほかの報告では 2〜15% | 一致 (全文) | [PMC9902569](https://pmc.ncbi.nlm.nih.gov/articles/PMC9902569) |
| 内軟骨腫が X 線で偶然見つかること、X 線の所見 | — | 未照合 (一般的な記載) | — |
| フライバーグ病の部位・性別・年齢 | 第2中足骨 68%・第3 27%・第4 3%、女性に 5 倍、10〜18 歳 | 一致 (全文) | [PMC5516090](https://pmc.ncbi.nlm.nih.gov/articles/PMC5516090) |
| フライバーグ病の楔状骨切りの角度・位置・後療法 | 15° (必要なら大きく)、傷んだ部分の 2〜3 mm 近位で切る、鋼線は 6 週で抜去 | 一致 (全文) | [PMC7752009](https://pmc.ncbi.nlm.nih.gov/articles/PMC7752009) |
| 楔状骨切りによる中足骨の短縮 | 平均 2 mm と 3.4 mm の報告 (文中では 2〜3 mm) | 一致 (全文) | [PMC7752009](https://pmc.ncbi.nlm.nih.gov/articles/PMC7752009)、[PMC3504695](https://pmc.ncbi.nlm.nih.gov/articles/PMC3504695) |
| フライバーグ病の骨切りの成績 | 20 例の 95% が優か良。段階による差は「ある」「ない」の両方 | 一致 (全文) | [PMC3504695](https://pmc.ncbi.nlm.nih.gov/articles/PMC3504695)、[PMC7752009](https://pmc.ncbi.nlm.nih.gov/articles/PMC7752009) |
| 単純性骨嚢腫の部位・年齢・性別 | 上腕骨 59.2%、3〜14 歳、男女比 2.2:1 | 一致 (全文) | [PMC3965764](https://pmc.ncbi.nlm.nih.gov/articles/PMC3965764)、[PMC6138978](https://pmc.ncbi.nlm.nih.gov/articles/PMC6138978) |
| 骨嚢腫が骨折しやすい条件 | 骨の太さの 85% を超える、壁が 0.5 mm 未満 | 一致 (全文) | [PMC6138978](https://pmc.ncbi.nlm.nih.gov/articles/PMC6138978) |
| 骨嚢腫の弾性髄内釘の成績 | メタ解析ではほぼ 100%、22 例の報告では完全治癒 13.64%・有効 50% | 一致 (全文)。報告による差が大きい | [PMC3965764](https://pmc.ncbi.nlm.nih.gov/articles/PMC3965764)、[PMC12894267](https://pmc.ncbi.nlm.nih.gov/articles/PMC12894267) |
| 活動期の骨嚢腫が再発しやすいこと、成長の終わりに小さくなること | — | 一致 (全文) | [PMC13126734](https://pmc.ncbi.nlm.nih.gov/articles/PMC13126734) |
| 弾性髄内釘のあと早くから腕を動かせること | — | 未照合 (一般的な記載) | — |
| 脛骨骨幹部の偽関節の頻度 | 髄内釘のあと、閉鎖骨折 0〜7%・開放骨折 8〜32% | 一致 (全文) | [PMC13171982](https://pmc.ncbi.nlm.nih.gov/articles/PMC13171982) |
| 脛骨偽関節の髄内釘の入れ替えの成績 | 骨癒合 76〜96%、多施設の 63 例では 75% (平均 9.8 か月) | 一致 (全文) | [PMC7431313](https://pmc.ncbi.nlm.nih.gov/articles/PMC7431313)、[PMC13171982](https://pmc.ncbi.nlm.nih.gov/articles/PMC13171982) |
| 髄内釘の入れ替えの方法と条件 | 前より 2 mm 以上太く削る。骨の接触が 50% 未満だと失敗が増える。腓骨の部分切除は意見が分かれる | 一致 (全文) | [PMC7431313](https://pmc.ncbi.nlm.nih.gov/articles/PMC7431313) |
| オスグッド病の年齢 | 8〜15 歳の運動をする子に多い。山は男子 12 歳、女子 11 歳 | 一致 (全文) | [PMC8869186](https://pmc.ncbi.nlm.nih.gov/articles/PMC8869186) |
| オスグッド病の経過 | 成長の終わりに治まることが多い。約 10% で骨片が残る。9 年後に 24% で症状が残った | 一致 (全文。24% は引用された数値で、もとの論文は未読) | [PMC5063719](https://pmc.ncbi.nlm.nih.gov/articles/PMC5063719)、[PMC6823982](https://pmc.ncbi.nlm.nih.gov/articles/PMC6823982) |
| オスグッド病の手術 | 成長期の手術は利点が乏しい。骨片の摘出が標準で結節の切除は任意。日常動作への復帰 79〜100%、合併症 0〜75.8% | 一致 (全文) | [PMC5063719](https://pmc.ncbi.nlm.nih.gov/articles/PMC5063719)、[PMC12957582](https://pmc.ncbi.nlm.nih.gov/articles/PMC12957582) |
| ベーカー嚢胞の頻度と成り立ち | MRI で大人の約 5%。腓腹筋内側頭と半膜様筋の間。関節の中の病気に伴い、弁の働きで液がたまる。子どもは関節とつながらないものが多い | 一致 (全文) | [PMC4799332](https://pmc.ncbi.nlm.nih.gov/articles/PMC4799332)、[PMC6561675](https://pmc.ncbi.nlm.nih.gov/articles/PMC6561675) |
| ベーカー嚢胞の破裂 | ふくらはぎの急な痛みと腫れで深部静脈血栓症と紛らわしい。超音波で血栓を除外する | 一致 (全文) | [PMC12810733](https://pmc.ncbi.nlm.nih.gov/articles/PMC12810733) |
| ベーカー嚢胞の手術と再発 | 袋を取った群 0%・取らない群 6.4%、別の 97 例で 12.4% (症状を伴うもの 2.1%)、切開だけでは 63% まで | 一致 (全文。取らない群は本文の別の所に 8.0% ともある。合併症の差は有意でない p=0.08) | [PMC6561675](https://pmc.ncbi.nlm.nih.gov/articles/PMC6561675)、[PMC10199846](https://pmc.ncbi.nlm.nih.gov/articles/PMC10199846) |
| 母趾の種子骨にかかる力と偽関節 | 蹴り出しで体重の 300%。偽関節 80 例のうち内側が 62 例 (77.5%)。骨移植・固定での骨癒合 90.5〜100% | 一致 (全文) | [PMC12387510](https://pmc.ncbi.nlm.nih.gov/articles/PMC12387510) |
| 種子骨の摘出の成績 | 9 割以上が約 3 か月で競技に復帰、約 16% は元の水準に戻れない。変形・硬さ・神経の痛み・力の低下 | 一致 (全文) | [PMC13519166](https://pmc.ncbi.nlm.nih.gov/articles/PMC13519166) |
| 種子骨の骨折と二分種子骨の見分け方、骨折の起こり方 | 骨折の縁は不規則で皮質がない。二分種子骨は皮質に覆われる | 検索の抜粋でだけ確認 (全文は読めず)。骨折の起こり方は未照合 | [PMC5344861](https://pmc.ncbi.nlm.nih.gov/articles/PMC5344861) |
| 足根管症候群の原因と検査 | 原因が見つかるのは 60〜80%、ガングリオンの多くは距踵関節から (神経の中にできるものについての記載)。神経伝導検査の偽陰性は約 50% | 一致 (全文) | [PMC13803715](https://pmc.ncbi.nlm.nih.gov/articles/PMC13803715) |
| 足根管の開放の成績 | 44〜95%。原因となるかたまりがある例は良い。感覚は力より戻りやすい。枝までたどって開放する | 一致 (全文) | [PMC13803715](https://pmc.ncbi.nlm.nih.gov/articles/PMC13803715) |
| 小児の脛骨顆間隆起骨折 | 8〜14 歳、10 万人あたり年 3 人。半月板などのはさまりは最大 40% | 一致 (全文) | [PMC13361917](https://pmc.ncbi.nlm.nih.gov/articles/PMC13361917) |
| Meyers–McKeever 分類と治療 | I 型は伸展位の固定、III 型・戻らない II 型は手術 | 一致 (全文) | [PMC10453829](https://pmc.ncbi.nlm.nih.gov/articles/PMC10453829)、[PMC11002092](https://pmc.ncbi.nlm.nih.gov/articles/PMC11002092) |
| 顆間隆起骨折の糸とスクリュー | 糸は膝の点数がよいが関節線維症が多く、スクリューは抜去が多い。差がないとする 68 人の報告もある | 一致 (全文。報告どうしで食い違う) | [PMC10453829](https://pmc.ncbi.nlm.nih.gov/articles/PMC10453829)、[PMC11002092](https://pmc.ncbi.nlm.nih.gov/articles/PMC11002092) |
| 小児の上腕骨内側上顆骨折 | 小児の肘の骨折の 11〜20%、9〜14 歳の男子に多い | 一致 (全文) | [PMC8991540](https://pmc.ncbi.nlm.nih.gov/articles/PMC8991540) |
| 内側上顆骨折と肘の脱臼・骨片のはさまり | 約半数が脱臼を伴い、はさまりは 15〜18%。手術の絶対適応 (はさまり・尺骨神経麻痺・不安定・開放骨折) | 一致 (全文) | [PMC5293142](https://pmc.ncbi.nlm.nih.gov/articles/PMC5293142) |
| 内側上顆骨折のギプスと手術 | 2 mm を超えるずれでも、はさまっていなければ 3〜4 週の固定で手術と変わらない | 一致 (全文。81 人の比較。手術を勧める報告もある) | [PMC7919892](https://pmc.ncbi.nlm.nih.gov/articles/PMC7919892) |
| 内側上顆骨折の偽関節 | 保存治療の最大 90%。症状が出るのは 21% | 一致 (全文。もとの文献の引用) | [PMC6587518](https://pmc.ncbi.nlm.nih.gov/articles/PMC6587518) |
| 有鈎骨の鉤骨折 | 手根骨の骨折の 2〜4%。バット・クラブ・ラケットを握るスポーツに多い | 一致 (全文) | [PMC5626650](https://pmc.ncbi.nlm.nih.gov/articles/PMC5626650) |
| 鉤骨折の画像 | CT の感度はほぼ 100%、X 線は 53〜90% | 一致 (全文) | [PMC5892414](https://pmc.ncbi.nlm.nih.gov/articles/PMC5892414) |
| 鉤の切除後の復帰と合併症 | 復帰の中央値 6 週 (1〜36 週)、合併症 25% (多くは一時的な尺骨神経の障害) | 一致 (全文) | [PMC5626650](https://pmc.ncbi.nlm.nih.gov/articles/PMC5626650) |
| 鉤骨折の保存治療 | つきにくいが、全員ついたという 16 人の報告もある | 一致 (全文。報告どうしで食い違う) | [PMC12019143](https://pmc.ncbi.nlm.nih.gov/articles/PMC12019143)、[PMC5626650](https://pmc.ncbi.nlm.nih.gov/articles/PMC5626650) |
| ギヨン管症候群の原因と 3 つの区域 | ガングリオンが最も多い。分岐の前は運動と感覚、深い枝は運動だけ | 一致 (全文) | [PMC9118461](https://pmc.ncbi.nlm.nih.gov/articles/PMC9118461) |
| ギヨン管の開放の成績 | 鉤爪のような手になった 11 人で、全例の筋力が良くなり 8 人 (73%) が正常に戻る | 一致 (要旨と本文。分岐の前で押された例だけの報告) | [PMC13216076](https://pmc.ncbi.nlm.nih.gov/articles/PMC13216076) |
| ギヨン管症候群で手背の感覚が保たれること | 手背枝は手首より手前で分かれる | 未照合 (一般的な解剖の知識) |  |
| 足関節の前方インピンジメントの原因 | ボールの衝撃・くり返す背屈と捻挫。関節包の牽引説には反論がある | 一致 (全文) | [PMC2684147](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684147) |
| 前方インピンジメントの軟骨の溝 | 手術を受けた選手 34 人のうち 26 人 (76.5%) | 一致 (要旨) | [PMC10230799](https://pmc.ncbi.nlm.nih.gov/articles/PMC10230799) |
| 前方インピンジメントの関節鏡の成績 | 平均の成功率 81.04% | 一致 (要旨。復帰までの期間は、似た 2 つの要旨で 8 週と 8 か月に食い違うので書いていない) | [PMC8795043](https://pmc.ncbi.nlm.nih.gov/articles/PMC8795043)、[PMC8704851](https://pmc.ncbi.nlm.nih.gov/articles/PMC8704851) |
| 骨棘の再発 | X 線で再び出ても機能の点数は良いまま | 一致 (全文での引用。再発しなかったという報告もある) | [PMC6053762](https://pmc.ncbi.nlm.nih.gov/articles/PMC6053762) |
| 三角骨の頻度 | まとめた報告で 10.3%、CT で 32.5% という報告もある | 一致 (全文での引用) | [PMC11817386](https://pmc.ncbi.nlm.nih.gov/articles/PMC11817386) |
| 三角骨の切除の成績 | 26 人 (多くはバレエダンサー) のうち 25 人が競技に復帰、神経の合併症なし | 一致 (全文) | [PMC13558935](https://pmc.ncbi.nlm.nih.gov/articles/PMC13558935) |
| 大結節骨折の割合 | 上腕骨近位の骨折の 1〜14% (別の報告は 20%)。前方脱臼を伴うもの 5〜57% | 一致 (全文) | [PMC12295549](https://pmc.ncbi.nlm.nih.gov/articles/PMC12295549)、[PMC12058725](https://pmc.ncbi.nlm.nih.gov/articles/PMC12058725) |
| 大結節骨折の手術の目安 | 5 mm 以上。上・後上方へのずれは 3 mm、腕を上げて使う選手は 2 mm | 一致 (全文) | [PMC12295549](https://pmc.ncbi.nlm.nih.gov/articles/PMC12295549) |
| 大結節骨折の保存治療 | 肩峰下インピンジメントが最大 48% | 一致 (全文) | [PMC12295549](https://pmc.ncbi.nlm.nih.gov/articles/PMC12295549) |
| 大結節の 2 mm の上方転位 | 腕を上げる力が増え、肩峰の下でぶつかる | 一致 (全文での引用) | [PMC11411342](https://pmc.ncbi.nlm.nih.gov/articles/PMC11411342) |
| 内反小趾の頻度と分類 | 女性に 2〜4 倍、思春期以降。I〜IV 型 (Coughlin) | 一致 (全文) | [PMC9318869](https://pmc.ncbi.nlm.nih.gov/articles/PMC9318869)、[PMC11736747](https://pmc.ncbi.nlm.nih.gov/articles/PMC11736747) |
| 内反小趾に外反母趾を伴う割合 | 手術した 32 足のうち 15 足 (46%) | 一致 (全文) | [PMC11624943](https://pmc.ncbi.nlm.nih.gov/articles/PMC11624943) |
| 内反小趾の遠位骨切り | 骨頭を骨の幅の約 50% ずらし、金具で固定しない。大きな合併症は 6% で、近位・骨幹のほうが多い | 一致 (全文。合併症は引用) | [PMC9125066](https://pmc.ncbi.nlm.nih.gov/articles/PMC9125066) |
| 内反小趾の別名の由来 | あぐらで仕事をする仕立屋に多かった | 未照合 (広く知られた説明) |  |
| 総腓骨神経の障害の頻度と手術の時期 | 下肢でいちばん多い単神経の障害。3〜6 か月の保存治療で良くならないときに手術 | 一致 (全文) | [PMC11449461](https://pmc.ncbi.nlm.nih.gov/articles/PMC11449461) |
| 総腓骨神経の除圧の成績 | 47 件。筋力の改善 29/34、痛みの改善 31/37、感覚が正常に回復 19/42。けがから 506 日を超えると感覚が戻りにくい | 一致 (全文) | [PMC11449461](https://pmc.ncbi.nlm.nih.gov/articles/PMC11449461) |
| 総腓骨神経の障害の原因 | 足を組む癖、ひざまずく姿勢、急な体重の減少 | 一致 (全文) | [PMC12553369](https://pmc.ncbi.nlm.nih.gov/articles/PMC12553369)、[PMC13412237](https://pmc.ncbi.nlm.nih.gov/articles/PMC13412237) |
| 膝蓋腱炎の頻度 | 運動選手の 18.3%、一般の人の 0.1% (メタ解析) | 一致 (全文) | [PMC10280536](https://pmc.ncbi.nlm.nih.gov/articles/PMC10280536) |
| 膝蓋腱炎の診断と手術 | 画像だけでは診断しない。6 か月の保存治療のあとに手術。成功率は切開 87%・関節鏡 91%、競技復帰は 78%・82% | 一致 (全文。総説での引用) | [PMC10661584](https://pmc.ncbi.nlm.nih.gov/articles/PMC10661584) |
| 肩甲上神経の障害の原因と症状 | 腕を上げる動作のくり返し・ガングリオン・骨の形・腱板断裂。選手では棘窩切痕のほうが多い。まず保存治療 | 一致 (全文) | [PMC11514078](https://pmc.ncbi.nlm.nih.gov/articles/PMC11514078) |
| 肩甲上神経の除圧の成績 | 730 人。復帰 90/92、症状の残存 12% (39/322)、合併症 11% (64/576、併施を含む) | 一致 (全文) | [PMC11514078](https://pmc.ncbi.nlm.nih.gov/articles/PMC11514078) |
| 肩峰下の痛みの割合と手術の始まり | 肩の痛みの最大 70%。手術は 1972 年から | 一致 (全文) | [PMC5803129](https://pmc.ncbi.nlm.nih.gov/articles/PMC5803129) |
| 肩峰下除圧術の効果 | 見せかけの手術と差がない (6 か月・10 年)。運動療法とも 10 年で差がない。2019 年の BMJ の推奨と Cochrane は行わないよう強く推奨 | 一致 (全文) | [PMC5803129](https://pmc.ncbi.nlm.nih.gov/articles/PMC5803129)、[PMC12670246](https://pmc.ncbi.nlm.nih.gov/articles/PMC12670246) |
| 腕を上げる途中の痛みの範囲 | 60〜120° くらい | 未照合 (教科書的な説明) |  |
| 肘内障の年齢と起こり方 | 6 か月〜6 歳。伸ばして回内した腕を引かれ、輪状靱帯が関節に入り込む | 一致 (全文) | [PMC13437855](https://pmc.ncbi.nlm.nih.gov/articles/PMC13437855)、[PMC12088284](https://pmc.ncbi.nlm.nih.gov/articles/PMC12088284) |
| 肘内障の 1 回目の整復の割合 | 116 人で、回内法 85%、回外・屈曲法 53% | 一致 (全文) | [PMC6394198](https://pmc.ncbi.nlm.nih.gov/articles/PMC6394198) |
| 肘内障の再発 | 1359 人で、回内法 4.0%、回外・屈曲法 7.7% | 一致 (全文) | [PMC13437855](https://pmc.ncbi.nlm.nih.gov/articles/PMC13437855) |
| 肘内障で X 線を撮る場面 | 転倒・腫れ・骨の圧痛があるとき | 未照合 (一般的な説明) |  |
| 硬膜内髄外腫瘍の種類の割合 | 神経鞘腫 47%、髄膜腫 31% (1 施設の報告) | 一致 (全文) | [PMC13607898](https://pmc.ncbi.nlm.nih.gov/articles/PMC13607898) |
| 髄膜腫の部位と性別 | 胸椎と女性に多い | 一致 (全文) | [PMC2766751](https://pmc.ncbi.nlm.nih.gov/articles/PMC2766751) |
| 硬膜内髄外腫瘍の全摘出と再手術 | 249 人で全摘出 84.3%、髄液もれの再手術 2%。片側の椎弓切除でも同じくらい取れる | 一致 (全文) | [PMC7775672](https://pmc.ncbi.nlm.nih.gov/articles/PMC7775672) |
| 坐骨結節の裂離骨折のずれと治療 | 15 mm 未満は多くが保存、15〜20 mm は意見が分かれ、20 mm 超で偽関節の危険が高いという報告 | 一致 (全文) | [PMC12718752](https://pmc.ncbi.nlm.nih.gov/articles/PMC12718752)、[PMC13529377](https://pmc.ncbi.nlm.nih.gov/articles/PMC13529377) |
| 坐骨結節の裂離骨折の手術後の復帰 | 11 人中 10 人がもとの競技へ、63.6% がほぼもとの水準。1.5 cm を超えたら手術を相談 | 一致 (全文) | [PMC8266717](https://pmc.ncbi.nlm.nih.gov/articles/PMC8266717) |
| Hoffa 骨折の起こり方と見落とし | 膝を 90° 以上曲げて軸圧。ずれのないものは最大 30% が見落とされる | 一致 (全文) | [PMC6408088](https://pmc.ncbi.nlm.nih.gov/articles/PMC6408088) |
| Hoffa 骨折の外側の割合 | 56 例で外側 83% | 一致 (全文) | [PMC10822794](https://pmc.ncbi.nlm.nih.gov/articles/PMC10822794) |
| Hoffa 骨折の偽関節 | 群により 0〜14% | 一致 (全文) | [PMC10822794](https://pmc.ncbi.nlm.nih.gov/articles/PMC10822794) |
| Hoffa 骨折のプレートの追加 | スクリューだけと比べた明らかな利点はまだ示されていない | 検索の要約で確認 | [PMC13769685](https://pmc.ncbi.nlm.nih.gov/articles/PMC13769685) |
| 頸椎の屈曲型涙滴骨折の高位 | C5 が最大 74%、C4 16%、C6 10% | 一致 (全文) | [PMC12497533](https://pmc.ncbi.nlm.nih.gov/articles/PMC12497533) |
| 涙滴骨折の神経障害と、保存治療後の後弯 | まとまった報告で半数以上に神経障害。保存治療で遅れて後弯が残る例が多い (最大 100% とする報告) | 一致 (全文) | [PMC12497533](https://pmc.ncbi.nlm.nih.gov/articles/PMC12497533) |
| 屈曲型の手術の入り方 | 前方が最も多い。伸展型は C2 に多く、多くは保存 | 一致 (全文) | [PMC12497533](https://pmc.ncbi.nlm.nih.gov/articles/PMC12497533)、[PMC2852077](https://pmc.ncbi.nlm.nih.gov/articles/PMC2852077) |
| 先天性側弯症の進み方 | 25% は進まない、25% はゆっくり、50% は早く進む | 一致 (全文) | [PMC12653983](https://pmc.ncbi.nlm.nih.gov/articles/PMC12653983) |
| 先天性側弯症の合併 | 脊髄の異常 20–40%、尿路の異常 最大 20% | 一致 (全文) | [PMC12653983](https://pmc.ncbi.nlm.nih.gov/articles/PMC12653983) |
| 半椎体切除の矯正率 | 局所の側弯 65.9% (27 例、5 年以上) | 一致 (全文) | [PMC7993516](https://pmc.ncbi.nlm.nih.gov/articles/PMC7993516) |
| 短い固定のあとの再手術 | 35 人中 18 人 (51%)、平均 5.2 年 | 一致 (全文) | [PMC13323214](https://pmc.ncbi.nlm.nih.gov/articles/PMC13323214) |
| 膝蓋骨スリーブ骨折の年齢・男女比・割合 | 最多は 12.7 歳、男女 3:1、16 歳未満の膝蓋骨骨折の 57% | 一致 (全文) | [PMC7549850](https://pmc.ncbi.nlm.nih.gov/articles/PMC7549850) |
| 膝蓋骨スリーブ骨折を手術しない条件 | ずれ 2 mm 未満、関節面が保たれ、膝を伸ばせる | 一致 (全文) | [PMC9537542](https://pmc.ncbi.nlm.nih.gov/articles/PMC9537542) |
| Essex-Lopresti 損傷の頻度と見逃し | 橈骨頭骨折の約 1%、見逃しは最大 60% | 一致 (全文) | [PMC13830607](https://pmc.ncbi.nlm.nih.gov/articles/PMC13830607)、[PMC4157731](https://pmc.ncbi.nlm.nih.gov/articles/PMC4157731) |
| Essex-Lopresti 損傷の治療 | 急性期は橈骨頭の骨接合か置換と遠位橈尺関節の鋼線、慢性期は骨間膜の再建と尺骨短縮が多い。遅れると成績が悪い | 一致 (全文) | [PMC9619391](https://pmc.ncbi.nlm.nih.gov/articles/PMC9619391) |
| Essex-Lopresti 損傷で鋼線だけに頼る治療の成績 | よくないとする意見 | 検索の要約だけで確認 (元の論文は未確認) | [PMC4959902](https://pmc.ncbi.nlm.nih.gov/articles/PMC4959902) |
| 小児の内反股の定義と頻度 | 頸体角 110° 未満、約 25,000 人に 1 人 | 一致 (全文) | [PMC3800519](https://pmc.ncbi.nlm.nih.gov/articles/PMC3800519) |
| HE 角の正常値と手術の目安 | 正常 16° (0〜25°)、60° 超か進行で手術 | 一致 (全文) | [PMC6701436](https://pmc.ncbi.nlm.nih.gov/articles/PMC6701436) |
| HE 角の 45° 未満・45〜59° の扱い | 45° 未満は自然によくなることがある。45〜59° は経過観察 | 検索の要約で確認 (元の論文は未確認) | [PMC6494758](https://pmc.ncbi.nlm.nih.gov/articles/PMC6494758) |
| 外反骨切り後の再発 | 30〜70%。HE 角 38° 以下に直せた 95% で再発なし | 一致 (全文、引用された数値) | [PMC3800519](https://pmc.ncbi.nlm.nih.gov/articles/PMC3800519) |
| 頭蓋底陥入の McGregor 線の目安 | 歯突起の先端が線より 4.5 mm を超えて上 | 一致 (全文) | [PMC13255112](https://pmc.ncbi.nlm.nih.gov/articles/PMC13255112) |
| リウマチの偽の安定化 | 沈むにつれて環椎の前方へのずれが減るが、予後は悪い | 一致 (全文) | [PMC13255112](https://pmc.ncbi.nlm.nih.gov/articles/PMC13255112) |
| 外後頭隆起の厚さ | 平均およそ 16 mm (16.1 mm と 16.15 mm) | 一致 (全文 2 件) | [PMC6197469](https://pmc.ncbi.nlm.nih.gov/articles/PMC6197469)、[PMC9388808](https://pmc.ncbi.nlm.nih.gov/articles/PMC9388808) |
| 後頭頸椎固定のあとの飲み込みにくさ | 早期に 26.4%。C1–C2 固定のおよそ 2 倍 | 一致 (全文 2 件) | [PMC10140007](https://pmc.ncbi.nlm.nih.gov/articles/PMC10140007)、[PMC12676245](https://pmc.ncbi.nlm.nih.gov/articles/PMC12676245) |
| 頭の角度と飲み込みにくさ | 後頭骨と C2 のなす角が手術前より小さくなると起こりやすい | 一致 (全文。7 研究のうち 6 件) | [PMC10140007](https://pmc.ncbi.nlm.nih.gov/articles/PMC10140007) |
| 歯突起後方の偽腫瘍 (リウマチ以外) の年齢と厚さ | 平均 73 歳、厚さは平均 8.1 mm。19 人中 12 人に前・後縦靱帯の骨化 | 一致 (全文) | [PMC8021830](https://pmc.ncbi.nlm.nih.gov/articles/PMC8021830) |
| 偽腫瘍とする厚さ | 4 mm 以上 | 一致 (全文) | [PMC12518895](https://pmc.ncbi.nlm.nih.gov/articles/PMC12518895) |
| 固定のあとの偽腫瘍の厚さ | 3 か月 77%、6 か月 68%、12 か月 46% | 一致 (全文) | [PMC8021830](https://pmc.ncbi.nlm.nih.gov/articles/PMC8021830) |
| 嚢胞のある偽腫瘍 | 縮むのが遅く、3 か月で変わらなくても 1 年で縮む | 一致 (全文) | [PMC12518895](https://pmc.ncbi.nlm.nih.gov/articles/PMC12518895) |
| 中心性脊髄損傷の頻度と症状 | 不全損傷でもっとも多い。脚より腕と手が強く麻痺し、排尿の障害を伴う | 一致 (全文) | [PMC13636362](https://pmc.ncbi.nlm.nih.gov/articles/PMC13636362) |
| 中心性脊髄損傷の起こり方 | 過伸展で、前の骨棘と後ろのたわんだ黄色靱帯にはさまれる | 一致 (全文) | [PMC4431046](https://pmc.ncbi.nlm.nih.gov/articles/PMC4431046) |
| 24 時間以内の除圧 | 腕の運動の回復がよい (186 人の比較) | 検索の要約で確認 | [PMC9520438](https://pmc.ncbi.nlm.nih.gov/articles/PMC9520438) |
| 高齢者の早い手術 | 神経の回復に差がなかった (日本の多施設研究) | 一致 (全文) | [PMC11571412](https://pmc.ncbi.nlm.nih.gov/articles/PMC11571412) |
| 大腿骨頭の軟骨下脆弱性骨折の起こる人と MRI | 高齢の女性・骨粗鬆症。関節面に凸の、とぎれた低信号の線 | 一致 (全文) | [PMC9715932](https://pmc.ncbi.nlm.nih.gov/articles/PMC9715932) |
| 体重をかけない期間 | 6〜8 週で治るものが多い | 一致 (全文) | [PMC7195931](https://pmc.ncbi.nlm.nih.gov/articles/PMC7195931) |
| はじめからつぶれていた割合と、人工股関節になった割合 | 31 関節中 13 関節と 15 関節 | 一致 (全文) | [PMC3991806](https://pmc.ncbi.nlm.nih.gov/articles/PMC3991806) |
| 骨頭壊死と軟骨下脆弱性骨折の線の形 | 壊死の境は関節面に対して凹、脆弱性骨折は凸 (例外あり) | 検索の要約で確認 | [PMC4596207](https://pmc.ncbi.nlm.nih.gov/articles/PMC4596207) |
| 距骨の壊死の原因・病期・治療 | 距骨頸部骨折のあとが多い。Ficat–Arlet の I・II 期は関節を残し、III・IV 期は固定か置換 | 一致 (全文) | [PMC11509827](https://pmc.ncbi.nlm.nih.gov/articles/PMC11509827) |
| 人工距骨の作り方と術後 | 健側の CT から 4〜5 週で作る。歩けるギプスを 3 週 | 一致 (全文) | [PMC7111156](https://pmc.ncbi.nlm.nih.gov/articles/PMC7111156) |
| 人工距骨の成績 | 55 足関節で JSSF が 42.2 点から 89.1 点 | 一致 (別の論文の全文にある引用で確認) | [PMC9929920](https://pmc.ncbi.nlm.nih.gov/articles/PMC9929920) |
| リウマチの足の痛みと MTP 関節 | 経過中に 90% 近くが足の痛み、3 年以内に約 65% で MTP 関節がおかされる | 一致 (全文) | [PMC10730808](https://pmc.ncbi.nlm.nih.gov/articles/PMC10730808) |
| リウマチ前足部の再建の経過と成績 | 27 足。鋼線は 8 週、サンダルは 10〜12 週、平均 68 か月で 78% が無症状。プレートと鋼線で差なし | 一致 (全文) | [PMC4511664](https://pmc.ncbi.nlm.nih.gov/articles/PMC4511664) |
| 母趾 MTP 固定のあとの指節間関節症 | 38〜60% | 一致 (別の論文の全文にある引用で確認。要点には割合を書いていない) | [PMC11130625](https://pmc.ncbi.nlm.nih.gov/articles/PMC11130625) |
| 手指の創外固定の適応 | 開放骨折・重い軟部の損傷・中から留められない粉砕 | 一致 (全文) | [PMC12335198](https://pmc.ncbi.nlm.nih.gov/articles/PMC12335198) |
| 手指と中手骨の骨折 45 例の成績 | 優は閉鎖骨折 57%、開放骨折 27%。固定具は 3〜6 週で抜く。こわばりが最多の合併症 | 一致 (全文) | [PMC2989123](https://pmc.ncbi.nlm.nih.gov/articles/PMC2989123) |
| スミス骨折の起こり方 | 曲げた手首で転ぶか、掌側への直接の力。正中神経の障害に注意 | 一致 (全文) | [PMC13769408](https://pmc.ncbi.nlm.nih.gov/articles/PMC13769408) |
| バートン骨折の割合と分類 | 橈骨遠位端骨折の 1.2〜4.2%。掌側は AO の B3。保存治療では保ちにくい | 一致 (全文) | [PMC9745101](https://pmc.ncbi.nlm.nih.gov/articles/PMC9745101) |
| 掌側バートン骨折のプレート | 押さえるだけでは骨片が背側へ回り、V 字の段が残ることがある | 一致 (全文) | [PMC4840398](https://pmc.ncbi.nlm.nih.gov/articles/PMC4840398) |
| 月状骨窩の骨片と再転位 | 押さえきれないと手根骨が掌側へずれ直す | 検索の要約で確認 | [PMC9276061](https://pmc.ncbi.nlm.nih.gov/articles/PMC9276061) |
| 上腕骨小頭骨折の割合と合併損傷 | 全骨折の約 1%、肘の近くの骨折の約 6%。27 人中 10 人 (37%) に橈骨頭骨折 | 一致 (全文) | [PMC5834574](https://pmc.ncbi.nlm.nih.gov/articles/PMC5834574) |
| 上腕骨小頭骨折の型・画像・治療 | Bryan–Morrey 分類、double arc sign、保存治療はこわばり・痛み・関節症の危険が高い、前からのスクリューのほうが固定が強い、合併症はこわばりが最多 | 一致 (全文) | [PMC8788494](https://pmc.ncbi.nlm.nih.gov/articles/PMC8788494) |
| ローランド骨折の定義と重さ | もとは T・Y 字の 3 骨片。いまは 3 つ以上の関節内骨折。ベネット骨折より少なく重い | 一致 (全文) | [PMC4519440](https://pmc.ncbi.nlm.nih.gov/articles/PMC4519440) |
| ローランド骨折の起こり方と治療 | 曲げた CM 関節への軸の圧迫。保存・経皮鋼線は整復も働きも悪かった。背側から APL と EPB のあいだ | 一致 (全文) | [PMC9733042](https://pmc.ncbi.nlm.nih.gov/articles/PMC9733042) |
| 小型 T 字プレートの成績 | 9 人中 6 人が優・良、2 人が可、1 人が不良 | 検索の要約で確認 | [PMC5018985](https://pmc.ncbi.nlm.nih.gov/articles/PMC5018985) |
| 粉砕したローランド骨折の創外固定 | 骨片が小さすぎて留められないときは、牽引か創外固定 | 検索の要約で確認 (全文は読めていない) | [PMC3954132](https://pmc.ncbi.nlm.nih.gov/articles/PMC3954132)、[PMC10411102](https://pmc.ncbi.nlm.nih.gov/articles/PMC10411102) |
| メゾヌーヴ骨折の割合 | 足関節の骨折の約 7% | 一致 (全文。引用値) | [PMC9125267](https://pmc.ncbi.nlm.nih.gov/articles/PMC9125267) |
| メゾヌーヴ骨折の壊れる順・見落とし・合併 | 回内・外旋。初診の見落とし 14.28〜44.4%。41 人中、内果骨折 30 人、後果骨折 34 人 | 一致 (全文) | [PMC7767678](https://pmc.ncbi.nlm.nih.gov/articles/PMC7767678) |
| メゾヌーヴ骨折の治療の原則 | 内果は固定、三角靱帯は縫わなくてよい、スクリュー 1〜2 本、近位の腓骨は留めない | 一致 (全文) | [PMC8461909](https://pmc.ncbi.nlm.nih.gov/articles/PMC8461909) |
| 脛腓靱帯結合の固定 | 貫く皮質の数・本数で差は示されていない。透視で良く見えてもずれていることがある。suture button は抜く予定が要らない | 一致 (全文) | [PMC4128849](https://pmc.ncbi.nlm.nih.gov/articles/PMC4128849) |
| 脛骨粗面の移行術を考える TT-TG | 20 mm 以上なら強く考え、15〜20 mm は危険因子と合わせて。4.5 mm スクリュー 2 本 | 一致 (全文) | [PMC11931163](https://pmc.ncbi.nlm.nih.gov/articles/PMC11931163) |
| TT-TG 20 mm の境目の根拠の弱さ | 推奨されているが、強い根拠はない | 検索の要約で確認 | [PMC4702155](https://pmc.ncbi.nlm.nih.gov/articles/PMC4702155) |
| 脛骨粗面の骨切りの形と目標 | 長さ約 6 cm、遠位の皮質を蝶番に残せる。目標の TT-TG は 12 mm。前へ出すと関節の力が減る。粗面の骨折・偽関節・矯正しすぎ・感染・スクリューの刺激 | 一致 (全文) | [PMC5622023](https://pmc.ncbi.nlm.nih.gov/articles/PMC5622023) |
| MPFL 再建との併用 | 失敗は 3.2% と 5.1% (単独)。再手術は併用で 10.7%、単独で 1.9%。おもに固定材料の抜去 | 一致 (全文) | [PMC11514948](https://pmc.ncbi.nlm.nih.gov/articles/PMC11514948) |
| 三関節固定術の成績 | 422 例で症状のある偽関節 4.5%、予定外の再手術 13.7% | 一致 (全文。要旨のみの論文) | [PMC8696870](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696870) |
| 三関節固定術の適応・喫煙・足関節への影響 | 固まった扁平足は固定術。喫煙で偽関節 2.7 倍。戻し足りないと足関節の外反。足関節の関節症が進む | 一致 (全文) | [PMC8500395](https://pmc.ncbi.nlm.nih.gov/articles/PMC8500395) |
| 二関節固定術との比較 | 23 足 (13 と 10)。どちらも 4 か月までに全例癒合。手術時間は二関節 56 分、三関節 92 分 | 一致 (全文) | [PMC8494666](https://pmc.ncbi.nlm.nih.gov/articles/PMC8494666) |
| 三関節固定術のスクリューの太さ | 距骨下は 6.5 か 7.3 mm を 1〜2 本、距舟は 4.5 mm を 2〜3 本、踵立方は 4.0 か 4.5 mm | 一致 (全文) | [PMC8494666](https://pmc.ncbi.nlm.nih.gov/articles/PMC8494666) |
| 脛骨・距骨・踵骨の固定術の癒合と合併症 | 癒合 88.68%、合併症は多い。喫煙で偽関節が多い | 一致 (全文。要旨のみの論文) | [PMC10752208](https://pmc.ncbi.nlm.nih.gov/articles/PMC10752208) |
| 同 肢位と、釘に特有の合併症 | 底背屈 0°・外反 5°・外旋は反対側に合わせる。踵の底の痛み、内側足底神経、脛骨の疲労骨折。10 mm の釘の例 | 一致 (全文) | [PMC9523874](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523874) |
| 同 2 つの関節の癒合の差 | 足首は 6 か月 80.8%・1 年で全例、距骨下は 26.9%・73.1%・最終 80.8% | 一致 (全文。要旨のみの論文) | [PMC10750702](https://pmc.ncbi.nlm.nih.gov/articles/PMC10750702) |
| 同 適応と横止めの本数 | 人工足関節の失敗など。脛骨 2 本・距骨 1 本・踵骨 1 本 | 一致 (全文) | [PMC12868089](https://pmc.ncbi.nlm.nih.gov/articles/PMC12868089) |
| ソーヴェ・カパンジー法の切る量と適応 | 尺骨頭を 1〜1.5 cm 残し、すき間 8〜10 mm。抜きすぎると端が不安定。手根骨の尺側偏位の恐れや、よく使う人 | 一致 (全文) | [PMC13514158](https://pmc.ncbi.nlm.nih.gov/articles/PMC13514158) |
| 同 長期の成績 | 15 人 16 手首、平均 13 年。固定は全例癒合、6 人が端の不安定で再手術 | 一致 (全文) | [PMC8226425](https://pmc.ncbi.nlm.nih.gov/articles/PMC8226425) |
| 同 すき間にはさむ筋 | 方形回内筋の一部をはさむ。固定はスクリューと鋼線の例 | 一致 (全文) | [PMC5882408](https://pmc.ncbi.nlm.nih.gov/articles/PMC5882408) |
| ダラー法の切る高さと問題点 | 橈骨のくぼみの近位の高さで切る。端の不安定・手根骨の尺側偏位・握力の低下・痛み | 一致 (全文) | [PMC12444793](https://pmc.ncbi.nlm.nih.gov/articles/PMC12444793) |
| ダラー法とソーヴェ・カパンジー法の比較 | 端の不安定の症状 12.5% と 6.8%。高齢で使い分ける根拠は少ない | 検索の要約で確認 (全文は読めていない) | [PMC10786111](https://pmc.ncbi.nlm.nih.gov/articles/PMC10786111) |
| 遠位橈尺関節症の症状とはじめの治療 | 動かすときの痛み・握力の低下。装具・薬・注射・リハビリ | 検索の要約で確認 (全文は読めていない) | [PMC9904983](https://pmc.ncbi.nlm.nih.gov/articles/PMC9904983) |
| 結核性脊椎炎の頻度と部位 | 骨と関節の結核の約 50%。胸腰椎に多い | 一致 (全文) | [PMC11658241](https://pmc.ncbi.nlm.nih.gov/articles/PMC11658241) |
| 同 椎間板が残りやすい理由 | たんぱく質を溶かす酵素を持たない。初期は化膿性より椎間板が保たれる | 一致 (全文) | [PMC3996349](https://pmc.ncbi.nlm.nih.gov/articles/PMC3996349)・[PMC4461740](https://pmc.ncbi.nlm.nih.gov/articles/PMC4461740) |
| 同 MRI での化膿性との違い | 境目のはっきりした傍脊椎の信号、薄くなめらかな膿瘍の壁。1 つの所見では決められない | 前半は一致 (全文)、後半は検索の要約で確認 | [PMC10487270](https://pmc.ncbi.nlm.nih.gov/articles/PMC10487270)・[PMC13511338](https://pmc.ncbi.nlm.nih.gov/articles/PMC13511338) |
| 同 手術の適応 | 保存治療で取れない強い痛み、脊髄・神経の障害、大きな冷膿瘍、続く感染、後弯、不安定性 | 一致 (全文) | [PMC11658241](https://pmc.ncbi.nlm.nih.gov/articles/PMC11658241) |
| 同 手術の前の抗結核薬 | 緊急の例を除き、多くの研究で 2 週間以上 | 一致 (全文) | [PMC10867033](https://pmc.ncbi.nlm.nih.gov/articles/PMC10867033) |
| 同 進入路の違い | 後弯の矯正率で明らかに優れた方法はない | 一致 (全文) | [PMC10867033](https://pmc.ncbi.nlm.nih.gov/articles/PMC10867033) |
| 同 前方の支柱 | 自家骨 (腸骨・肋骨) か骨を詰めたチタンのケージ。沈み込みが問題 | 一致 (全文) | [PMC11658241](https://pmc.ncbi.nlm.nih.gov/articles/PMC11658241) |
| キアリ奇形 I 型の定義 | 小脳扁桃が大後頭孔から 5 mm 以上下がる | 一致 (全文) | [PMC12888059](https://pmc.ncbi.nlm.nih.gov/articles/PMC12888059) |
| 同 症状 | 咳・くしゃみ・いきみで強くなる後頭部の頭痛。無症状で偶然見つかることもある | 一致 (全文) | [PMC12888059](https://pmc.ncbi.nlm.nih.gov/articles/PMC12888059) |
| 脊髄空洞症の感覚障害 | 交差する線維が傷み、両上肢の痛みと温度の感覚が落ちる | 一致 (全文) | [PMC12888059](https://pmc.ncbi.nlm.nih.gov/articles/PMC12888059) |
| キアリ奇形と側弯 | 子どもの手術のきっかけは側弯が最多 (39%) | 一致 (全文) | [PMC13815757](https://pmc.ncbi.nlm.nih.gov/articles/PMC13815757) |
| 大後頭孔減圧術のあとの空洞 | 子どもの 94.4%、大人の 85.0% で縮小 | 一致 (全文) | [PMC13815757](https://pmc.ncbi.nlm.nih.gov/articles/PMC13815757) |
| 同 硬膜形成の有無 | 広げるほうが縮みやすいとするまとめと、差がないとする研究がある | 一致 (全文) | [PMC12802366](https://pmc.ncbi.nlm.nih.gov/articles/PMC12802366)・[PMC12956393](https://pmc.ncbi.nlm.nih.gov/articles/PMC12956393)・[PMC6126299](https://pmc.ncbi.nlm.nih.gov/articles/PMC6126299) |
| 同 後頭骨を切る範囲 | 3 cm × 3 cm | 一致 (全文) | [PMC6126299](https://pmc.ncbi.nlm.nih.gov/articles/PMC6126299) |
| 同 合併症 | 髄液の漏れと貯留。おもに硬膜形成の例 | 一致 (全文) | [PMC12802366](https://pmc.ncbi.nlm.nih.gov/articles/PMC12802366) |
| 空洞が縮むまでの期間 | 減圧後の中央値 3.6 か月 (画面では「数か月」) | 検索の要約で確認 (全文は読めていない) | [PMC4294217](https://pmc.ncbi.nlm.nih.gov/articles/PMC4294217) |
| 椎体テザリングの適応 | 米国の承認: 骨が未熟、Cobb 35–65° | 一致 (全文) | [PMC9125003](https://pmc.ncbi.nlm.nih.gov/articles/PMC9125003) |
| 同 しくみ | 凸側をポリエチレンのひもで締め、非対称の成長を起こす | 一致 (全文) | [PMC10587225](https://pmc.ncbi.nlm.nih.gov/articles/PMC10587225) |
| 同 カーブの変化 | 57 人。51° → 24.6° (直後) → 16.3° (1 年) → 23° (最後) | 一致 (全文) | [PMC7954148](https://pmc.ncbi.nlm.nih.gov/articles/PMC7954148) |
| 同 合併症 | ひもの断裂 21.9%、過矯正 約 11.4% | 一致 (全文) | [PMC10587225](https://pmc.ncbi.nlm.nih.gov/articles/PMC10587225) |
| 同 後方固定との比較 | 再手術が多い。大きい・硬いカーブや成長の終わりでは後方固定が標準 | 一致 (全文) | [PMC12525045](https://pmc.ncbi.nlm.nih.gov/articles/PMC12525045) |
| 強直した背骨の骨折の起こり方 | 軽いけが (立位からの転倒など)。約 75% は過伸展。長いてこと骨粗鬆症 | 一致 (全文) | [PMC3263739](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263739) |
| 同 折れる場所 | 多くは椎間板を通る。過伸展型 (AO B3) が最多 | 一致 (全文) | [PMC12775638](https://pmc.ncbi.nlm.nih.gov/articles/PMC12775638)・[PMC13277073](https://pmc.ncbi.nlm.nih.gov/articles/PMC13277073) |
| 同 あとからの神経の悪化 | 最大 15% | 一致 (全文) | [PMC3263739](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263739) |
| 同 画像 | CT を基本に、神経の症状があれば MRI を加える | 一致 (全文) | [PMC11052905](https://pmc.ncbi.nlm.nih.gov/articles/PMC11052905) |
| 同 体位 | 仰向けに寝かせると骨折が開き、神経を傷めるおそれ | 一致 (全文) | [PMC3263739](https://pmc.ncbi.nlm.nih.gov/articles/PMC3263739) |
| 同 固定の長さ | 上下 3 椎以上 | 一致 (全文) | [PMC11052905](https://pmc.ncbi.nlm.nih.gov/articles/PMC11052905) |
| 同 経皮的な固定 | 開く方法と結果は同程度で、速く、出血が少ない | 一致 (全文) | [PMC11052905](https://pmc.ncbi.nlm.nih.gov/articles/PMC11052905) |
| 脊索腫の頻度 | 原発性骨腫瘍の 1–4%。仙骨・尾骨に 50–65% | 一致 (全文) | [PMC13063029](https://pmc.ncbi.nlm.nih.gov/articles/PMC13063029) |
| 同 症状 | 座ると悪化する痛み。診断まで平均 14 か月。排便・排尿の障害が 25–50% | 一致 (全文) | [PMC13063029](https://pmc.ncbi.nlm.nih.gov/articles/PMC13063029) |
| 同 切除の余裕 | 2 cm 以上。腫瘍に切り込むと再発が増える | 一致 (全文) | [PMC13063029](https://pmc.ncbi.nlm.nih.gov/articles/PMC13063029) |
| 仙骨の神経と排泄 | 両側 S2 の温存で 78% | 一致 (全文) | [PMC13063029](https://pmc.ncbi.nlm.nih.gov/articles/PMC13063029) |
| 同 S3 の温存 | 排尿・排便の働きがより良い (S3 の効果には一致した見解が無いとする報告もある) | 一致 (全文) | [PMC12250022](https://pmc.ncbi.nlm.nih.gov/articles/PMC12250022) |
| 仙骨切除の進入 | S3 より下で直腸に及ばなければ後方のみ。上に及べば前後から | 一致 (全文) | [PMC12250022](https://pmc.ncbi.nlm.nih.gov/articles/PMC12250022) |
| 仙骨切除と安定性 | S1/S2 以上の切除で不安定 | 一致 (全文) | [PMC12250022](https://pmc.ncbi.nlm.nih.gov/articles/PMC12250022) |
| 椎体偽関節 (キュンメル病) の経過 | 軽いけがの数週〜数か月後につぶれる。血流の途絶による壊死が有力な説 | 一致 (全文) | [PMC7031591](https://pmc.ncbi.nlm.nih.gov/articles/PMC7031591)・[PMC3669703](https://pmc.ncbi.nlm.nih.gov/articles/PMC3669703) |
| 同 痛み | 起き上がり・立位・歩行で強い | 一致 (全文) | [PMC9577779](https://pmc.ncbi.nlm.nih.gov/articles/PMC9577779) |
| 同 診断 | 寝た姿勢と立位の比較、または動態撮影。すき間に気体か液体 | 一致 (全文) | [PMC13760196](https://pmc.ncbi.nlm.nih.gov/articles/PMC13760196)・[PMC9577779](https://pmc.ncbi.nlm.nih.gov/articles/PMC9577779) |
| 同 病期 | 後壁が壊れて脊髄を圧迫するのが III 期 | 一致 (全文) | [PMC7031591](https://pmc.ncbi.nlm.nih.gov/articles/PMC7031591) |
| 同 固定や除圧の目安 | 姿勢による差 >10°、後弯 >30°、神経の症状 | 一致 (全文) | [PMC7031591](https://pmc.ncbi.nlm.nih.gov/articles/PMC7031591) |
| 同 セメントの働き | すき間の動きを止めることが除痛の主な仕組み | 一致 (全文) | [PMC7031591](https://pmc.ncbi.nlm.nih.gov/articles/PMC7031591) |
| 環軸関節回旋位固定の誘因 | 子ども。軽いけが、感染、耳鼻科の手術 (グリセル症候群) | 一致 (全文) | [PMC13375065](https://pmc.ncbi.nlm.nih.gov/articles/PMC13375065)・[PMC10771032](https://pmc.ncbi.nlm.nih.gov/articles/PMC10771032) |
| 同 分類 | I 型 ADI <3 mm、II 型 3–5 mm、III 型 >5 mm、IV 型 後方 | 一致 (全文) | [PMC13375065](https://pmc.ncbi.nlm.nih.gov/articles/PMC13375065) |
| 同 I 型 | 最も多い。横靱帯は保たれ、歯突起を中心に回る | 一致 (全文) | [PMC11888030](https://pmc.ncbi.nlm.nih.gov/articles/PMC11888030) |
| 同 初期の治療 | 1 週間以内はカラーと鎮痛薬 | 一致 (全文) | [PMC11888030](https://pmc.ncbi.nlm.nih.gov/articles/PMC11888030) |
| 同 牽引による整復 | 発症 3 か月未満で多くが整復できる (30 人の報告) | 一致 (全文) | [PMC9609537](https://pmc.ncbi.nlm.nih.gov/articles/PMC9609537) |
| 同 固定術 | 3 か月で戻らない・不安定・神経症状 | 一致 (全文) | [PMC11888030](https://pmc.ncbi.nlm.nih.gov/articles/PMC11888030)・[PMC4472288](https://pmc.ncbi.nlm.nih.gov/articles/PMC4472288) |
| ダンベル型腫瘍と神経鞘腫 | 約 70% が神経鞘腫。約 3/4 が硬膜外だけ (Eden III・IV) | 一致 (全文) | [PMC11234720](https://pmc.ncbi.nlm.nih.gov/articles/PMC11234720) |
| Eden 分類 | I 硬膜内外、II さらに傍脊椎、III 硬膜外と傍脊椎、IV 椎間孔と傍脊椎 | 一致 (全文) | [PMC11234720](https://pmc.ncbi.nlm.nih.gov/articles/PMC11234720) |
| 腰椎のダンベル型腫瘍の全摘 | 椎間関節切除 10/10、温存 1/9 (11%) | 一致 (全文) | [PMC9694687](https://pmc.ncbi.nlm.nih.gov/articles/PMC9694687) |
| 同 関節切除と固定 | 腰椎の関節切除は不安定になりうるため固定を加える | 一致 (全文) | [PMC9694687](https://pmc.ncbi.nlm.nih.gov/articles/PMC9694687) |
| 同 筒を使う方法 | 固定なしで不安定・再発なし (46 人) | 一致 (全文) | [PMC9678369](https://pmc.ncbi.nlm.nih.gov/articles/PMC9678369) |
| 早期発症側弯症の定義 | 10 歳より前 | 一致 (全文) | [PMC10570638](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570638)・[PMC11721779](https://pmc.ncbi.nlm.nih.gov/articles/PMC11721779) |
| 幼い時期の固定 | 胸郭不全・呼吸不全のおそれ | 一致 (全文) | [PMC11721779](https://pmc.ncbi.nlm.nih.gov/articles/PMC11721779) |
| 成長ロッドの延長の間隔 | 従来型は約 6 か月ごとに手術。磁石型は平均 2 か月ごと (別の報告は約 3 か月) | 一致 (全文)。3 か月は検索の要約 | [PMC11721779](https://pmc.ncbi.nlm.nih.gov/articles/PMC11721779)・[PMC6908445](https://pmc.ncbi.nlm.nih.gov/articles/PMC6908445) |
| 磁石型の成績 (504 人) | Cobb 68.2° → 36.6°、T1–S1 +27.1 mm | 一致 (全文) | [PMC9188689](https://pmc.ncbi.nlm.nih.gov/articles/PMC9188689) |
| 磁石型の合併症 | 累積 42.4%、予定外の再手術 26.7% | 一致 (全文) | [PMC6908445](https://pmc.ncbi.nlm.nih.gov/articles/PMC6908445) |
| ロッドの本数 | 1 本と 2 本で合併症・予定外手術に差なし | 一致 (全文) | [PMC10570638](https://pmc.ncbi.nlm.nih.gov/articles/PMC10570638) |
| 股関節前方脱臼の割合 | 約 10% (別の報告は 10% 未満、12%、7–13%) | 一致 (全文)。報告で幅がある | [PMC12206095](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206095)・[PMC13162109](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162109)・[PMC4511777](https://pmc.ncbi.nlm.nih.gov/articles/PMC4511777)・[PMC11327686](https://pmc.ncbi.nlm.nih.gov/articles/PMC11327686) |
| 前方脱臼の型と肢位 | 伸展・外転・外旋で恥骨型、屈曲・外転・外旋で閉鎖孔型 | 一致 (全文) | [PMC4511777](https://pmc.ncbi.nlm.nih.gov/articles/PMC4511777) |
| 骨頭のへこみ (前方脱臼) | 15–35%。CT で調べた報告では前方脱臼の 100% | 一致 (全文)。引用された数字 | [PMC11327686](https://pmc.ncbi.nlm.nih.gov/articles/PMC11327686) |
| 前方脱臼の整復 | 変形の向きに引き、ゆっくり内転・内旋 | 一致 (全文) | [PMC4564414](https://pmc.ncbi.nlm.nih.gov/articles/PMC4564414) |
| 前方脱臼の整復 (戻らないとき) | 外旋を強める | 一致 (全文)。1 例報告と 4 例の報告 | [PMC12206095](https://pmc.ncbi.nlm.nih.gov/articles/PMC12206095)・[PMC13162109](https://pmc.ncbi.nlm.nih.gov/articles/PMC13162109) |
| 前方脱臼の整復までの時間 | 6 時間以内 | 一致 (全文) | [PMC4564414](https://pmc.ncbi.nlm.nih.gov/articles/PMC4564414)・[PMC9669686](https://pmc.ncbi.nlm.nih.gov/articles/PMC9669686) |
| PIP 関節の背側脱臼の機序 | 反りで掌側板が切れるか、中節骨の掌側の縁がはがれる | 一致 (全文) | [PMC5823287](https://pmc.ncbi.nlm.nih.gov/articles/PMC5823287) |
| PIP 関節の背側脱臼の整復 | 引きながら反りを強め、中節骨を掌側へ押し、ゆっくり曲げる | 一致 (全文) | [PMC7219985](https://pmc.ncbi.nlm.nih.gov/articles/PMC7219985) |
| PIP 関節の脱臼が戻らない原因 | 掌側板のはさまり | 一致 (全文)。陳旧例 (3 か月超) の報告 | [PMC11163305](https://pmc.ncbi.nlm.nih.gov/articles/PMC11163305) |
| PIP 関節の脱臼の整復後 | 安定していれば隣の指と巻く (3–4 週)。不安定なら伸展を止める装具 | 検索の要約で確認 (全文は読めていない)。脱臼骨折については一致 (全文) | [PMC5344849](https://pmc.ncbi.nlm.nih.gov/articles/PMC5344849)・[PMC5823287](https://pmc.ncbi.nlm.nih.gov/articles/PMC5823287) |
| 高齢者の寛骨臼骨折の原因 | 弱い力の転倒が最大 70% | 一致 (全文) | [PMC9751531](https://pmc.ncbi.nlm.nih.gov/articles/PMC9751531) |
| 高齢者の寛骨臼骨折の型 | 前柱か前壁を含むものが 50–60% | 一致 (全文) | [PMC9751531](https://pmc.ncbi.nlm.nih.gov/articles/PMC9751531) |
| 前柱 + 後方半横骨折 | 高齢者に典型的。骨頭の突出と四辺形面の内側へのずれを伴う | 一致 (全文) | [PMC7508287](https://pmc.ncbi.nlm.nih.gov/articles/PMC7508287) |
| gull sign | 屋根の内側上方のつぶれ。成績不良の目印 | 一致 (全文) | [PMC9751531](https://pmc.ncbi.nlm.nih.gov/articles/PMC9751531) |
| 前柱 + 後方半横骨折の固定 | 分界線の上のプレートと関節周囲の長いスクリュー 3 本が標準。下へ移すと剛性が下がる | 一致 (全文) | [PMC7508287](https://pmc.ncbi.nlm.nih.gov/articles/PMC7508287) |
| 寛骨臼骨折の経皮的スクリュー | ずれの無い、または小さい骨折 | 一致 (全文) | [PMC5994628](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994628) |
| 有鈎骨の骨折の割合 | 手根骨骨折の 5% 未満 | 一致 (全文) | [PMC13246578](https://pmc.ncbi.nlm.nih.gov/articles/PMC13246578) |
| 有鈎骨体部の骨折の型 (58 例) | 背側の斜骨折 63.8%、前後に割れる型 36.2%。斜骨折は拳で打つ機序と関連 | 一致 (全文) | [PMC13246578](https://pmc.ncbi.nlm.nih.gov/articles/PMC13246578) |
| 有鈎骨骨折と手根中手関節の不安定性の手術 | 細いスクリュー、不安定なら鋼線。45 例中 39 例で鋼線を追加 | 一致 (全文) | [PMC13246578](https://pmc.ncbi.nlm.nih.gov/articles/PMC13246578) |
| 同じ手術の後療法 | シーネ 2 週、装具 4 週、鋼線は 6 週で抜去 | 一致 (全文) | [PMC13246578](https://pmc.ncbi.nlm.nih.gov/articles/PMC13246578) |
| 同じ手術の成績 | 3 週以内の整復でおおむね良好。亜脱臼が残った 1 例は成績不良 | 一致 (全文) | [PMC13246578](https://pmc.ncbi.nlm.nih.gov/articles/PMC13246578) |
| 立方骨骨折の頻度 | 10 万人に年 1.8 人 (英国) | 一致 (全文) | [PMC6379735](https://pmc.ncbi.nlm.nih.gov/articles/PMC6379735) |
| くるみ割り骨折の機序 | 底屈・前足部の外転と軸圧で、踵骨と第4・第5中足骨にはさまれる | 一致 (全文) | [PMC6379735](https://pmc.ncbi.nlm.nih.gov/articles/PMC6379735)・[PMC5961267](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961267) |
| 立方骨骨折の手術の目安 | 外側柱の短縮 > 3 mm、関節面のずれ > 1 mm。短縮 1 mm からとする意見もある | 一致 (全文) | [PMC6379735](https://pmc.ncbi.nlm.nih.gov/articles/PMC6379735)・[PMC4899596](https://pmc.ncbi.nlm.nih.gov/articles/PMC4899596) |
| 立方骨骨折の創外固定 | 踵骨と第4・第5中足骨のピン。6–8 週 | 一致 (全文) | [PMC5961267](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961267) |
| 立方骨骨折の保存治療 | ずれの無いものは免荷ギプス 4–6 週 | 一致 (全文) | [PMC5961267](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961267) |
| 立方骨をまたぐプレート | 踵骨前方突起から第4中足骨へ。4 か月で抜去した 1 例 | 一致 (全文) | [PMC12393304](https://pmc.ncbi.nlm.nih.gov/articles/PMC12393304) |
| 足の舟状骨骨折の頻度 | 全骨折の 0.5% 未満 | 一致 (全文) | [PMC12058650](https://pmc.ncbi.nlm.nih.gov/articles/PMC12058650) |
| 足の舟状骨の体部骨折の分類 | Sangeorzan 1–3 型。3 型は中央か外側の粉砕 | 一致 (全文) | [PMC12058650](https://pmc.ncbi.nlm.nih.gov/articles/PMC12058650)・[PMC13839640](https://pmc.ncbi.nlm.nih.gov/articles/PMC13839640) |
| 足の舟状骨骨折の手術の目安 | 関節面の不適合 ≥ 2 mm、内側柱の短縮 > 3 mm、開放骨折など | 一致 (全文) | [PMC6923641](https://pmc.ncbi.nlm.nih.gov/articles/PMC6923641) |
| 足の舟状骨骨折の術後 (38 人) | 距舟関節症 7 (18.4%)、骨壊死 6 (15.8%)、アーチのつぶれ 7 (18.4%)。距舟関節をまたぐ固定で骨壊死 (P = 0.047) と再手術 (P = 0.007) が多い | 一致 (全文) | [PMC12058650](https://pmc.ncbi.nlm.nih.gov/articles/PMC12058650) |
| 足の舟状骨骨折の荷重 | 8 週免荷、12 週で全荷重 (1 例) | 一致 (全文) | [PMC8707129](https://pmc.ncbi.nlm.nih.gov/articles/PMC8707129) |
| DIP 関節の変形性関節症 | ヘバーデン結節 (DIP)・ブシャール結節 (PIP)。DIP は安定が要るため人工関節の適応でない | 一致 (全文) | [PMC3053090](https://pmc.ncbi.nlm.nih.gov/articles/PMC3053090)・[PMC8232729](https://pmc.ncbi.nlm.nih.gov/articles/PMC8232729) |
| 指の粘液嚢腫 | DIP の骨棘と関節包を取り除いた 19 指で再発なし。嚢腫だけの切除は再発 10% 超 (引用) | 一致 (全文) | [PMC8821517](https://pmc.ncbi.nlm.nih.gov/articles/PMC8821517) |
| DIP 関節の固定術 (埋め込み型スクリュー) | 35/36 指 (97.2%) が癒合。適応は KL 3 度以上か亜脱臼で痛みが続くもの | 一致 (全文) | [PMC11545980](https://pmc.ncbi.nlm.nih.gov/articles/PMC11545980) |
| DIP 関節の固定術の癒合率 (まとめた報告) | スクリュー 96.1%、鋼線 91.6% | 引用元の全文で一致 (原著は要約だけ) | [PMC11545980](https://pmc.ncbi.nlm.nih.gov/articles/PMC11545980)・[PMC4235825](https://pmc.ncbi.nlm.nih.gov/articles/PMC4235825) |
| DIP 関節を固める角度 | 10–25° (別の報告では完全伸展) | 一致 (全文) | [PMC10601124](https://pmc.ncbi.nlm.nih.gov/articles/PMC10601124)・[PMC11545980](https://pmc.ncbi.nlm.nih.gov/articles/PMC11545980) |
| 踵骨結節の裂離骨折の頻度と背景 | 踵骨骨折の 1–3%。骨粗鬆症・糖尿病のある高齢女性 | 一致 (全文) | [PMC12701032](https://pmc.ncbi.nlm.nih.gov/articles/PMC12701032)・[PMC7894793](https://pmc.ncbi.nlm.nih.gov/articles/PMC7894793) |
| 踵骨結節の裂離骨折の分類 | Beavis 1 型 (皮質がはがれる)・2 型 (くちばし型)・3 型 (浅い線維) | 一致 (全文) | [PMC12701032](https://pmc.ncbi.nlm.nih.gov/articles/PMC12701032) |
| 踵骨結節の裂離骨折の緊急性 | 皮膚の壊死を避けるため 6 時間以内の手術 | 一致 (全文) | [PMC11723731](https://pmc.ncbi.nlm.nih.gov/articles/PMC11723731) |
| 踵骨結節の裂離骨折の手術の成績 | 70 人 (手術 50)。合併症 30%、再手術はスクリューだけ 35%・補強あり 10% | 一致 (全文) | [PMC11233096](https://pmc.ncbi.nlm.nih.gov/articles/PMC11233096) |
| 踵骨結節の裂離骨折の固定期間 | 術後は底屈位ギプスで 2–6 週免荷。保存は 6–8 週 | 一致 (全文) | [PMC11233096](https://pmc.ncbi.nlm.nih.gov/articles/PMC11233096) |
| ショーファー骨折の名前と形 | 初期の車の手回しクランクの逆回転。茎状突起の斜めの関節内骨折 | 一致 (全文) | [PMC3345125](https://pmc.ncbi.nlm.nih.gov/articles/PMC3345125)・[PMC12169939](https://pmc.ncbi.nlm.nih.gov/articles/PMC12169939) |
| 橈骨茎状突起骨折と舟状月状骨靱帯損傷 | 橈骨遠位端骨折の平均 40% に合併し、茎状突起骨折に多い。修復は 4–6 週以内 | 一致 (全文) | [PMC5644424](https://pmc.ncbi.nlm.nih.gov/articles/PMC5644424) |
| 橈骨茎状突起の骨折の線 | 舟状骨窩と月状骨窩の境の稜の近くから斜めに走る | 一致 (全文) | [PMC8982567](https://pmc.ncbi.nlm.nih.gov/articles/PMC8982567) |
| 橈骨茎状突起の骨片を引く腱 | 腕橈骨筋。近位・外側へ | 一致 (全文) | [PMC2925339](https://pmc.ncbi.nlm.nih.gov/articles/PMC2925339) |
| 橈骨茎状突起骨折の手術の目安 | ずれ、または関節面の不適合 > 2 mm | 検索の要約で確認 (全文は読めていない) | [PMC7113003](https://pmc.ncbi.nlm.nih.gov/articles/PMC7113003) |
| 橈骨茎状突起骨折の中空スクリュー | 鋼線で仮固定し、関節鏡と透視で確かめて中空スクリューに置き換える | 検索の要約で確認 (全文は読めていない) | [PMC2504683](https://pmc.ncbi.nlm.nih.gov/articles/PMC2504683) |
| 人工股関節の脱臼の頻度 | 初回 0.3–10%、再置換で最大 28%。多くは術後 3 か月以内 | 一致 (全文) | [PMC6676097](https://pmc.ncbi.nlm.nih.gov/articles/PMC6676097) |
| 人工股関節の脱臼の起こる動き | 後方は屈曲と内旋、前方は伸展と外旋 | 一致 (全文) | [PMC6676097](https://pmc.ncbi.nlm.nih.gov/articles/PMC6676097) |
| 腰椎固定と人工股関節の脱臼 | 相対危険 2.03 | 一致 (全文) | [PMC6676097](https://pmc.ncbi.nlm.nih.gov/articles/PMC6676097) |
| デュアルモビリティ (くり返す脱臼への再置換) | 再脱臼 2.5%、人工関節内脱臼 1.6% | 一致 (全文) | [PMC8204435](https://pmc.ncbi.nlm.nih.gov/articles/PMC8204435) |
| デュアルモビリティの骨頭 | 22 か 28 mm。ジャンプ距離と可動域が広がる | 一致 (全文) | [PMC6131116](https://pmc.ncbi.nlm.nih.gov/articles/PMC6131116) |
| 人工関節内脱臼 | 11 例中 8 例は徒手整復の失敗のあと。徒手整復では治せない | 一致 (全文) | [PMC11732184](https://pmc.ncbi.nlm.nih.gov/articles/PMC11732184) |
| 距骨外側突起骨折の頻度 | 距骨骨折の 10–25%、スノーボードの足首のけがの 15% | 一致 (全文) | [PMC11135440](https://pmc.ncbi.nlm.nih.gov/articles/PMC11135440) |
| 距骨外側突起骨折の保存治療 | ずれ 2 mm 未満は短下肢ギプス 6 週 | 一致 (全文) | [PMC11135440](https://pmc.ncbi.nlm.nih.gov/articles/PMC11135440) |
| 距骨外側突起骨折の見逃し | 単純 X 線で約 50% | 一致 (全文) | [PMC6521553](https://pmc.ncbi.nlm.nih.gov/articles/PMC6521553) |
| 距骨外側突起骨折の手術後 | 22 人中 50% に症状のある距骨下関節症 | 一致 (全文) | [PMC6521553](https://pmc.ncbi.nlm.nih.gov/articles/PMC6521553) |
| 距骨外側突起骨折の圧痛と手術の目安 | 外果の先の 1 cm 遠位、1 型で 2 mm を超えるずれ | 一致 (全文) | [PMC4427645](https://pmc.ncbi.nlm.nih.gov/articles/PMC4427645) |
| 踵骨前方突起骨折の見逃し | 41 人中 12 人 (29.3%)。見逃したものは合併症が多い | 一致 (全文) | [PMC9615330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9615330) |
| 踵骨前方突起骨折の分類 | Degan 変法。関節面の段差 2 mm 以上が IIIB | 一致 (全文) | [PMC9615330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9615330) |
| 踵骨前方突起骨折の治療 | ずれなしは 6 週の荷重制限、IIIB の 14 骨折のうち 11 をプレートで固定し 1 つが偽関節 | 一致 (全文) | [PMC9615330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9615330) |
| 中足骨骨折の頻度 | 足の骨折の 35%、中央の中足骨の骨折の 60% に隣の骨折 | 一致 (全文) | [PMC10408340](https://pmc.ncbi.nlm.nih.gov/articles/PMC10408340) |
| 中央の中足骨骨折の手術の目安 | 骨頭の底側へのずれ 4 mm 以上、背側へのずれ、開放骨折、複数の骨折 | 一致 (全文) | [PMC10408340](https://pmc.ncbi.nlm.nih.gov/articles/PMC10408340) |
| 中足骨の髄内鋼線の順行性と逆行性 | 順行性で中足骨痛が少ない | 一致 (全文) (総説が引用した研究) | [PMC11137647](https://pmc.ncbi.nlm.nih.gov/articles/PMC11137647) |
| PIP 関節のシリコン人工関節の可動域 | 40–60° | 一致 (全文) | [PMC6598614](https://pmc.ncbi.nlm.nih.gov/articles/PMC6598614) |
| PIP 関節のシリコン人工関節の破損と再置換 | 長期で 10–30% が破損、再置換 2–13% | 一致 (全文) | [PMC6598614](https://pmc.ncbi.nlm.nih.gov/articles/PMC6598614) |
| PIP 関節の固定を考える目安 | 横への傾きが 30° を超える、強い不安定 | 一致 (全文) | [PMC6598614](https://pmc.ncbi.nlm.nih.gov/articles/PMC6598614) |
| 肩甲骨体部だけの骨折の治療 | 99% が手術なし、最大 86% で良好以上 | 一致 (全文) | [PMC7789406](https://pmc.ncbi.nlm.nih.gov/articles/PMC7789406) |
| 肩甲骨体部骨折の手術の目安 | 外側縁の離れ 25 mm 超、折れ曲がり 45° 超 | 一致 (全文)。20 mm とする報告は検索の要約で確認 | [PMC8246106](https://pmc.ncbi.nlm.nih.gov/articles/PMC8246106)、[PMC4935171](https://pmc.ncbi.nlm.nih.gov/articles/PMC4935171) |
| 肩甲骨骨折の固定後 | 痛みに合わせて動かし、6 週までに制限をなくす | 一致 (全文) | [PMC8246106](https://pmc.ncbi.nlm.nih.gov/articles/PMC8246106) |
| 大腿骨頸部の疲労骨折の割合 | スポーツの疲労骨折の約 3% | 一致 (全文) | [PMC6226070](https://pmc.ncbi.nlm.nih.gov/articles/PMC6226070) |
| 大腿骨頸部の疲労骨折 (圧迫側) の安定と治療 | 頸部の幅の 50% まで安定、50% 以上は手術 | 一致 (全文) | [PMC6226070](https://pmc.ncbi.nlm.nih.gov/articles/PMC6226070) |
| 大腿骨頸部の疲労骨折 (緊張側) の治療 | 完全骨折は手術、不全骨折は意見が分かれる、DHS を推奨 | 一致 (全文) | [PMC6226070](https://pmc.ncbi.nlm.nih.gov/articles/PMC6226070) |
| 大腿骨頸部の疲労骨折の術後の荷重 | 6 週は免荷〜つま先接地、次の 6 週は部分荷重 | 一致 (全文) | [PMC6226070](https://pmc.ncbi.nlm.nih.gov/articles/PMC6226070) |
| 棘突起の裂離骨折の高位と安定性 | C7 に最多、T1・C6 にも。安定で神経の障害を起こさない | 一致 (全文) | [PMC11808239](https://pmc.ncbi.nlm.nih.gov/articles/PMC11808239)、[PMC11823846](https://pmc.ncbi.nlm.nih.gov/articles/PMC11823846) |
| 棘突起の裂離骨折のずれと画像 | 棘突起の中ほどを斜めに横切る線、下・うしろへのずれ、二重棘突起像 | 一致 (全文)。ずれの量は推定 | [PMC11808239](https://pmc.ncbi.nlm.nih.gov/articles/PMC11808239) |
| 棘突起の裂離骨折の装具 | 4〜6 週 | 一致 (全文) | [PMC11823846](https://pmc.ncbi.nlm.nih.gov/articles/PMC11823846) |
| 棘突起の骨片の切除 | 骨のつき方が遅い・つかないために強い痛みが続くとき | 一致 (全文)。手術の手順の要点は一般的な記述で、個別の出典は未確認 | [PMC10477732](https://pmc.ncbi.nlm.nih.gov/articles/PMC10477732) |
| 脛骨の外捻の正常と、手術を考える角度 | 正常 24〜30°。30° 超・35° 超・40° 超と幅がある。保存治療 6 か月以上 | 一致 (全文) | [PMC12986476](https://pmc.ncbi.nlm.nih.gov/articles/PMC12986476)、[PMC12457529](https://pmc.ncbi.nlm.nih.gov/articles/PMC12457529) |
| 脛骨の回旋骨切りの高さと固定 | 粗面の上では粗面も内へ動く。骨幹なら髄内釘 | 一致 (全文) | [PMC12986476](https://pmc.ncbi.nlm.nih.gov/articles/PMC12986476)、[PMC12457529](https://pmc.ncbi.nlm.nih.gov/articles/PMC12457529) |
| 脛骨の回旋骨切りの神経と腓骨 | 総腓骨神経の見張りまたは除圧 (20° 超)。腓骨を切る基準は決まっていない | 一致 (全文) | [PMC12986476](https://pmc.ncbi.nlm.nih.gov/articles/PMC12986476) |
| 脛骨の回旋骨切りの成績 | 痛みと機能は改善、合併症 12.8% (偽関節 3、一時的な神経麻痺 4、コンパートメント症候群 1) | 一致 (全文) | [PMC9812606](https://pmc.ncbi.nlm.nih.gov/articles/PMC9812606) |
| 三角骨の背側の骨折の頻度 | 三角骨の骨折は手根骨の骨折の 19%、舟状骨に次ぐ。大部分が背側の骨片 | 一致 (全文) | [PMC12373524](https://pmc.ncbi.nlm.nih.gov/articles/PMC12373524) |
| 三角骨の背側の骨折のしくみと画像 | 伸展で尺骨の茎状突起が当たる、または屈曲で靱帯が引きはがす。側面像の骨片 (pooping duck sign) | 一致 (全文) | [PMC12169939](https://pmc.ncbi.nlm.nih.gov/articles/PMC12169939)、[PMC10381215](https://pmc.ncbi.nlm.nih.gov/articles/PMC10381215) |
| 三角骨の背側の骨折の治療 | 装具かギプスで 4〜6 週。成績に差なし | 一致 (全文) | [PMC12373524](https://pmc.ncbi.nlm.nih.gov/articles/PMC12373524) |
| 後頭顆骨折の分類と安定性 | I 型 圧迫・II 型 頭蓋底から・III 型 翼状靱帯の裂離。III 型は不安定になりうる (とくに両側) | 一致 (全文) | [PMC3864441](https://pmc.ncbi.nlm.nih.gov/articles/PMC3864441)、[PMC12176786](https://pmc.ncbi.nlm.nih.gov/articles/PMC12176786) |
| 後頭顆骨折の治療の分かれ目 | 後頭顆と C1 の間が 2 mm を超えると固定術かハローベスト、それ以外はカラー | 一致 (全文) | [PMC12176786](https://pmc.ncbi.nlm.nih.gov/articles/PMC12176786)、[PMC3864441](https://pmc.ncbi.nlm.nih.gov/articles/PMC3864441) |
| 後頭顆骨折と下位脳神経 | 舌下神経管・頸静脈孔に近く IX〜XII が障害されうる。遅れて出ることもある | 一致 (全文) | [PMC3899382](https://pmc.ncbi.nlm.nih.gov/articles/PMC3899382) |
| 小児の橈骨頸部骨折の頻度 | 小児の骨折の約 1%、肘のけがの 5〜10%。9〜12 歳に多い | 一致 (全文) | [PMC5961764](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961764)、[PMC6197578](https://pmc.ncbi.nlm.nih.gov/articles/PMC6197578) |
| 小児の橈骨頸部骨折の手術の目安 | 傾き 30° 超 (Judet III・IV 型) | 一致 (全文) | [PMC3828489](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828489)、[PMC5961764](https://pmc.ncbi.nlm.nih.gov/articles/PMC5961764) |
| Métaizeau 法の手順 | 骨端線の約 2 cm 近位の外側から。先端を 30〜45° 曲げ、180° 回して横のずれを戻す | 一致 (全文) | [PMC6197578](https://pmc.ncbi.nlm.nih.gov/articles/PMC6197578)、[PMC3828489](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828489)、[PMC11016808](https://pmc.ncbi.nlm.nih.gov/articles/PMC11016808) |
| 橈骨頭の血行と壊死 | 血管は遠位から骨膜に沿って入る。壊死は切開のほうが多い | 一致 (全文) | [PMC3828489](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828489) |
| 小児の前腕骨折の頻度と部位 | 小児の骨折の約 1/3。骨幹部では中央 1/3 が 63〜65% | 一致 (全文) | [PMC12782510](https://pmc.ncbi.nlm.nih.gov/articles/PMC12782510)、[PMC13167101](https://pmc.ncbi.nlm.nih.gov/articles/PMC13167101) |
| 小児の前腕骨折のリモデリングと許容角度 | 10 歳を過ぎると直りにくい。遠位・中央 15° 未満、近位 10° 未満 (一致した値はない) | 一致 (全文) | [PMC12782510](https://pmc.ncbi.nlm.nih.gov/articles/PMC12782510)、[PMC11514840](https://pmc.ncbi.nlm.nih.gov/articles/PMC11514840) |
| 前腕の弾性髄内釘の適応と手順 | 開放骨折・コンパートメント症候群・モンテジア骨折など。橈骨は遠位外側、尺骨は肘頭から。太さは髄腔の 1/3 | 一致 (全文) | [PMC5406092](https://pmc.ncbi.nlm.nih.gov/articles/PMC5406092) |
| 前腕の弾性髄内釘の合併症と抜釘 | 202 例で再骨折 10、長母指伸筋腱断裂 3。3 か月以降、4 面の癒合後に抜く | 一致 (全文) | [PMC5406092](https://pmc.ncbi.nlm.nih.gov/articles/PMC5406092) |
| Baastrup 病の好発高位と症状 | L4/5 に最も多い。伸展で悪化、屈曲で軽快 | 一致 (全文) | [PMC4330238](https://pmc.ncbi.nlm.nih.gov/articles/PMC4330238) |
| Baastrup 病の MRI で棘突起間の滑液包 | 症状のある人の 10% 未満 | 一致 (全文) | [PMC4330238](https://pmc.ncbi.nlm.nih.gov/articles/PMC4330238) |
| Baastrup 病の棘突起切除の成績 | 64 例中、完全に良くなったのは 11 例 (17%)、53 例は症状が残るか再発。部分切除 (1/3) の 1 例は 6 か月後も無痛 | 一致 (全文) | [PMC9944191](https://pmc.ncbi.nlm.nih.gov/articles/PMC9944191) |
| 三日月骨折の頻度・Day 分類・安定性 | 骨盤骨折の 10〜15%。I 型 1/3 まで、II 型 1/3〜2/3、III 型ほとんど。回旋に不安定で上下に安定、大きな後腹膜出血はまれ | 一致 (全文) | [PMC4971147](https://pmc.ncbi.nlm.nih.gov/articles/PMC4971147) |
| 三日月骨折と恥骨枝骨折の合併、切開固定 | 常に恥骨枝骨折を伴うとされる。骨片間スクリューとプレート | 一致 (全文) | [PMC7114278](https://pmc.ncbi.nlm.nih.gov/articles/PMC7114278) |
| 三日月骨折の経皮的交差スクリュー | 66 例 (40 対 26)。出血 18 mL 対 325 mL、部分荷重 3 か月、全荷重 4〜6 か月 | 一致 (全文) | [PMC7797106](https://pmc.ncbi.nlm.nih.gov/articles/PMC7797106) |
| 後十字靱帯付着部の裂離骨折の分類と適応 | Meyers–McKeever II 型 (一部がずれる)・III 型 (完全に離れる) は手術 | 一致 (全文) | [PMC13455284](https://pmc.ncbi.nlm.nih.gov/articles/PMC13455284) |
| 後十字靱帯付着部の裂離骨折: 切開と関節鏡 | 134 例と 174 例。IKDC の正常かほぼ正常が 92〜100% と 90〜100%。関節線維症は切開で少ない | 一致 (全文) | [PMC6254874](https://pmc.ncbi.nlm.nih.gov/articles/PMC6254874) |
| 後十字靱帯付着部の小プレートと糸の後療法 | 2 日目から 0〜60°、8 週以降に全荷重 | 一致 (全文) | [PMC13455284](https://pmc.ncbi.nlm.nih.gov/articles/PMC13455284) |
| Segond 骨折と前十字靱帯断裂 | 前十字靱帯断裂の 2.4% (ほかの報告は 3〜9%)。外側半月板の単独断裂が多い。どの組織が引くかは定まっていない | 一致 (全文) | [PMC9578960](https://pmc.ncbi.nlm.nih.gov/articles/PMC9578960) |
| Segond 骨折がある膝の前十字靱帯断裂の割合 | 75% まで / ほぼ全例 | 一致 (全文) | [PMC9578960](https://pmc.ncbi.nlm.nih.gov/articles/PMC9578960)、[PMC5637969](https://pmc.ncbi.nlm.nih.gov/articles/PMC5637969) |
| Segond 骨折を直さないときの成績 | 再建後の安定性・移植腱の断裂・再手術に明らかな悪影響なし (総説の引用) | 一致 (全文) | [PMC9578960](https://pmc.ncbi.nlm.nih.gov/articles/PMC9578960) |
| 前外側靱帯の走行と骨片の位置 | 外側上顆の後ろ上方から、ガーディ結節のすぐうしろへ | 一致 (全文) | [PMC13669129](https://pmc.ncbi.nlm.nih.gov/articles/PMC13669129) |
| Segond 骨折の固定法の目安 | 2 cm² 以下は糸かアンカー、大きければ中空スクリュー | 一致 (全文) | [PMC8417392](https://pmc.ncbi.nlm.nih.gov/articles/PMC8417392) |
| Segond 骨折の修復と前十字靱帯再建 | 12 人、最低 2 年で再断裂なし | 一致 (全文) | [PMC5637969](https://pmc.ncbi.nlm.nih.gov/articles/PMC5637969) |
| 上腕骨近位の成長軟骨の割合・好発年齢 | 長さの成長の 80%。10〜14 歳に多い。大胸筋が骨幹を前内側へ引く | 一致 (全文) | [PMC12088180](https://pmc.ncbi.nlm.nih.gov/articles/PMC12088180) |
| Neer-Horwitz 分類 | I 型 5 mm 未満、II 型 1/3 まで、III 型 2/3 まで、IV 型はそれ以上 | 一致 (全文) | [PMC12088180](https://pmc.ncbi.nlm.nih.gov/articles/PMC12088180) |
| 上腕骨近位の骨端線損傷の年齢ごとの方針 | I・II 型は保存。10〜13 歳は基準が定まらない。13 歳以上の III・IV 型は手術の成績がよい | 一致 (全文) | [PMC10473910](https://pmc.ncbi.nlm.nih.gov/articles/PMC10473910) |
| 上腕骨近位の小児骨折: 髄内釘と鋼線 | 合併症 7% と 9%。成長軟骨の早期閉鎖は鋼線に多い。鋼線は 3〜4 週で抜く | 一致 (全文) | [PMC10473910](https://pmc.ncbi.nlm.nih.gov/articles/PMC10473910) |
| 距骨の頸部・体部骨折の内訳と手術後の合併症 | 1,086 例のうち体部だけ 21%。変形性関節症 64%、骨壊死 29%、偽関節 8%、感染 6%、関節固定 16% | 一致 (全文) | [PMC9528034](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528034) |
| 距骨体部骨折の定義と Sneppen 分類 | 後距骨下関節の外側縁を通れば体部。A〜F の 6 つ | 一致 (全文) | [PMC9528034](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528034) |
| 距骨体部骨折の骨壊死 | ずれなし 5〜44%、ずれあり最大 50%。ずれなしは保存治療もできる | 一致 (全文) | [PMC8393919](https://pmc.ncbi.nlm.nih.gov/articles/PMC8393919) |
| 距骨体部骨折の整復の質と成績 | 整復の質が機能の成績と相関 | 一致 (全文) | [PMC4783685](https://pmc.ncbi.nlm.nih.gov/articles/PMC4783685) |
| 前額面のせん断骨折のスクリュー | 3 mm のヘッドレススクリュー、三角靱帯の血管を守る (症例報告) | 一致 (全文) | [PMC13030442](https://pmc.ncbi.nlm.nih.gov/articles/PMC13030442) |
| 垂直剪断型の割合と第5腰椎の横突起 | 骨盤輪損傷の 14%。回旋・上下に不安定で固定が要る。横突起の裂離は腸腰靱帯の断裂のしるし | 一致 (全文) | [PMC8870907](https://pmc.ncbi.nlm.nih.gov/articles/PMC8870907) |
| 第5腰椎の横突起骨折と骨盤の不安定性 | 関連の有無は報告によって分かれる | 検索の要約で確認 (多変量解析の文は未確認) | [PMC6834465](https://pmc.ncbi.nlm.nih.gov/articles/PMC6834465) |
| Tile C の死亡率 | 10% を超える | 一致 (全文) | [PMC12574301](https://pmc.ncbi.nlm.nih.gov/articles/PMC12574301) |
| 三角固定の適応 | 仙骨孔を通るか内側なら三角固定、外側なら腸骨仙骨スクリューか三角固定。前方の固定を合わせる | 一致 (全文) | [PMC10764139](https://pmc.ncbi.nlm.nih.gov/articles/PMC10764139) |
| 三角固定の荷重の伝わり方と器具の突出 | 腰椎から腸骨へ直接伝わる。低い位置から入れると突出しにくい。半年で抜ける | 一致 (全文) | [PMC9249073](https://pmc.ncbi.nlm.nih.gov/articles/PMC9249073) |
| 三角固定の抜釘 | 21 人中 15 人が 1〜2 年後に抜去 | 一致 (全文) | [PMC9811800](https://pmc.ncbi.nlm.nih.gov/articles/PMC9811800) |
| 大腿骨遠位の牽引で上へのずれを戻す | 同じ | 一致 (全文) | [PMC9912183](https://pmc.ncbi.nlm.nih.gov/articles/PMC9912183) |
| 移行椎の頻度と、1 つ上の高さの変性 | 4〜30%。上の椎間の負担が増えて早く変性する | 一致 (全文) | [PMC6191822](https://pmc.ncbi.nlm.nih.gov/articles/PMC6191822) |
| Castellvi 分類 | I 型 19 mm 以上、II 型 偽関節、III 型 癒合、IV 型 混合 | 一致 (全文) | [PMC6450150](https://pmc.ncbi.nlm.nih.gov/articles/PMC6450150)、[PMC12576454](https://pmc.ncbi.nlm.nih.gov/articles/PMC12576454) |
| Bertolotti 症候群の手術 265 例 | 切除 221、固定 35。13 例で症状が残り、6 例が再手術 | 一致 (全文) | [PMC10583961](https://pmc.ncbi.nlm.nih.gov/articles/PMC10583961) |
| 切除の適応と、第5腰椎の神経 | 注射で軽快し、変性や癒合が進んでいないこと。L5 神経に近い | 一致 (全文) | [PMC12801263](https://pmc.ncbi.nlm.nih.gov/articles/PMC12801263)、[PMC12576454](https://pmc.ncbi.nlm.nih.gov/articles/PMC12576454) |
| 近位脛腓関節の脱臼の頻度と受傷の仕方 | 膝のけがの 1% 未満。足の内旋と底屈、膝の外旋と屈曲 | 一致 (全文) | [PMC11388045](https://pmc.ncbi.nlm.nih.gov/articles/PMC11388045) |
| Ogden 分類の割合と整復 | II 型 約 85%、III 型 10%。膝を約 90° 曲げて押し戻す。反対側と X 線を見比べる | 一致 (全文) | [PMC4799133](https://pmc.ncbi.nlm.nih.gov/articles/PMC4799133) |
| スクリューの抜去と、糸とボタンの利点 | 固定した器具は腓骨の動きを止め、あとで抜くことが多い。1 組か 2 組かは不安定さで決める | 一致 (全文) | [PMC5989917](https://pmc.ncbi.nlm.nih.gov/articles/PMC5989917) |
| 糸とボタンの位置不良による再発 | 位置がずれると再発する | 一致 (全文) | [PMC8897651](https://pmc.ncbi.nlm.nih.gov/articles/PMC8897651) |
| 糸とボタンの報告 | 症例報告。神経を先に見つけて守る | 一致 (全文) | [PMC6367288](https://pmc.ncbi.nlm.nih.gov/articles/PMC6367288)、[PMC6203635](https://pmc.ncbi.nlm.nih.gov/articles/PMC6203635) |
| 尾骨痛の保存治療と、手術を考える時期 | 約 90% で満足できる結果。半年以上続き、不安定さがあるもの | 一致 (全文) | [PMC11246298](https://pmc.ncbi.nlm.nih.gov/articles/PMC11246298) |
| 尾骨切除術の成績 | 16 人のうち優 12・良 2 (87.5%) | 一致 (全文) | [PMC5898092](https://pmc.ncbi.nlm.nih.gov/articles/PMC5898092) |
| 尾骨切除術の感染 | 従来の正中切開で 14〜30%。閉じ方の工夫で 0% の報告もある | 一致 (全文) | [PMC6882096](https://pmc.ncbi.nlm.nih.gov/articles/PMC6882096)、[PMC10556909](https://pmc.ncbi.nlm.nih.gov/articles/PMC10556909) |
| 立位と座位の側面 X 線 | 不安定さを評価する | 一致 (全文) | [PMC13839605](https://pmc.ncbi.nlm.nih.gov/articles/PMC13839605) |
| 骨盤の裂離骨折での下前腸骨棘の割合 | 49%。蹴る動作が最も多い原因 | 一致 (全文) | [PMC6502104](https://pmc.ncbi.nlm.nih.gov/articles/PMC6502104) |
| 下前腸骨棘の裂離骨折の手術と保存治療の比較 | 競技復帰 95% と 90%、異所性骨化 9% と 1.8% (骨盤の裂離骨折全体) | 一致 (全文) | [PMC6502104](https://pmc.ncbi.nlm.nih.gov/articles/PMC6502104) |
| 下前腸骨棘の裂離骨折の保存治療と手術の基準 | 松葉杖 3〜6 週以上。1.5〜2 cm を超えるずれ | 一致 (全文) | [PMC10963683](https://pmc.ncbi.nlm.nih.gov/articles/PMC10963683) |
| 下前腸骨棘の固定のスクリュー | 4.5 mm。股関節の屈曲で大腿直筋をゆるめる | 一致 (全文) | [PMC11890690](https://pmc.ncbi.nlm.nih.gov/articles/PMC11890690) |
| 肩峰骨の頻度 | 1〜15%。軸位像で見やすい | 一致 (全文) | [PMC6819188](https://pmc.ncbi.nlm.nih.gov/articles/PMC6819188) |
| 肩峰の骨の核と、両側の割合 | 15〜18 歳に現れ 25 歳までに癒合。両側は 33〜62%。メソ型が最多 | 一致 (全文) | [PMC3109771](https://pmc.ncbi.nlm.nih.gov/articles/PMC3109771) |
| 肩峰骨の保存治療の期間と、金具の抜去 | 6 か月以上。スクリュー 38%、キルシュナー鋼線 88% | 一致 (全文) | [PMC6208990](https://pmc.ncbi.nlm.nih.gov/articles/PMC6208990) |
| 肩峰骨の固定の癒合率 | スクリューと鋼線で 7 肩中 6 肩、鋼線だけで 5 肩中 1 肩 | 一致 (全文) | [PMC5621774](https://pmc.ncbi.nlm.nih.gov/articles/PMC5621774) |
| 滑車形成不全の割合と Dejour 分類 | 膝蓋骨脱臼の 96%。A 型は溝の角度 145° 超 | 一致 (全文) | [PMC5994618](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994618) |
| 滑車形成術の適応 | B 型・D 型で突起 5 mm 以上。A 型には行わない | 一致 (全文) | [PMC13537812](https://pmc.ncbi.nlm.nih.gov/articles/PMC13537812) |
| 滑車形成術の再脱臼 | Bereiter 0.8%、Dejour 3.2%、Goutallier 10.5% | 一致 (全文) | [PMC13537812](https://pmc.ncbi.nlm.nih.gov/articles/PMC13537812) |
| 軟骨の板の固定 | 結び目のいらないアンカー 3 個とテープ | 一致 (全文) | [PMC3964680](https://pmc.ncbi.nlm.nih.gov/articles/PMC3964680) |
| 大菱形骨骨折の頻度 | 手根骨の骨折の 3〜5% | 一致 (全文) | [PMC5841103](https://pmc.ncbi.nlm.nih.gov/articles/PMC5841103) |
| 大菱形骨骨折の Walker 分類と、見やすい X 線の向き | I〜V 型。IV 型は縦割れ。回内位の像と CT | 一致 (全文) | [PMC8177992](https://pmc.ncbi.nlm.nih.gov/articles/PMC8177992) |
| 大菱形骨骨折の手術の目安と関節症 | 段差 2 mm 超か CM 関節の脱臼。11 例中 5 例に関節症の変化 | 一致 (全文) | [PMC9663527](https://pmc.ncbi.nlm.nih.gov/articles/PMC9663527) |
| 中手骨間の鋼線を抜く時期 | 4〜6 週 | 一致 (全文) | [PMC5841103](https://pmc.ncbi.nlm.nih.gov/articles/PMC5841103) |
| 大菱形骨の稜の骨折の受傷の仕方 | 手をついて転ぶことが多い。見逃されやすい | 一致 (全文) | [PMC13541964](https://pmc.ncbi.nlm.nih.gov/articles/PMC13541964) |
| 足底板の大きさ | 長さ 19 mm、厚さ 2 mm | 一致 (全文) | [PMC8725526](https://pmc.ncbi.nlm.nih.gov/articles/PMC8725526) |
| 足底板の断裂の引き出しテストと交差趾 | 感度 80.6%・特異度 99.8%。交差趾は感度 8.0%・特異度 88.9% | 一致 (全文) | [PMC12427879](https://pmc.ncbi.nlm.nih.gov/articles/PMC12427879) |
| 足底板の断裂の程度分類 | I 度は 50% 未満、II 度は 50% 超の横断裂、III 度は縦の断裂 | 一致 (全文) | [PMC13688609](https://pmc.ncbi.nlm.nih.gov/articles/PMC13688609) |
| 足底板の修復の成績と荷重の時期 | 引き出しテスト陽性 96% → 2 年後 2% (53 関節)。普段の靴 10〜12 週、全荷重の運動 12〜16 週 | 一致 (全文) | [PMC13688609](https://pmc.ncbi.nlm.nih.gov/articles/PMC13688609) |
| ワイル骨切りの浮き趾 | 平均 36% | 一致 (全文) | [PMC4653840](https://pmc.ncbi.nlm.nih.gov/articles/PMC4653840) |
| 重い足底板の断裂での長趾屈筋腱移行 | III・IV 度の慢性例で選ばれる | 一致 (全文) | [PMC12199964](https://pmc.ncbi.nlm.nih.gov/articles/PMC12199964) |
| STT 関節症の頻度と診断 | 16〜84%。X 線の変化は実際の傷みと一致しないことがある | 一致 (全文) | [PMC12537139](https://pmc.ncbi.nlm.nih.gov/articles/PMC12537139) |
| STT 関節固定術の骨癒合不全 | 平均 6.3%、幅は 4〜31% | 一致 (全文) | [PMC12537139](https://pmc.ncbi.nlm.nih.gov/articles/PMC12537139)、[PMC13461946](https://pmc.ncbi.nlm.nih.gov/articles/PMC13461946) |
| STT 関節固定術の動きと後療法 | 反対側の 75%。2 週で装具、6 週から可動域、8 週から筋力 (ステープル) | 一致 (全文) | [PMC12537139](https://pmc.ncbi.nlm.nih.gov/articles/PMC12537139) |
| 舟状骨遠位の切除量と DISI | 3 mm を超えると手根骨の並びがくずれやすい | 検索の要約で確認 (全文は読めていない) | [PMC9465796](https://pmc.ncbi.nlm.nih.gov/articles/PMC9465796) |
| 手根骨の並びがくずれているときは固定術が向く | 安定した構造になるため | 検索の要約で確認 (全文は読めていない) | [PMC7112996](https://pmc.ncbi.nlm.nih.gov/articles/PMC7112996) |
| 舟状骨遠位の切除のあとの腱の挿入と早期の運動 | 腱を詰めて掌側の関節包を補強。骨癒合を待たない | 一致 (全文) | [PMC13461946](https://pmc.ncbi.nlm.nih.gov/articles/PMC13461946) |
| 胸腰椎の脱臼骨折の頻度と受傷の仕方 | 胸腰椎の外傷の 16%。転落 13・交通事故 10・鉱山の崩落 7 (30 例) | 一致 (全文) | [PMC4232825](https://pmc.ncbi.nlm.nih.gov/articles/PMC4232825) |
| 胸腰椎の骨折の型ごとの神経障害 | A 型 22%・B 型 28%・C 型 51% | 一致 (全文) | [PMC8752701](https://pmc.ncbi.nlm.nih.gov/articles/PMC8752701) |
| 脱臼骨折の後方整復固定の成績 | 後弯 14.4° → −1.1°、1 年以内の骨癒合 90%、髄液漏 5 / 30 例、固定 3〜5 椎間 | 一致 (全文) | [PMC4232825](https://pmc.ncbi.nlm.nih.gov/articles/PMC4232825) |
| 脱臼骨折の麻痺の回復 | 完全麻痺 20 例は不変、不完全麻痺は平均 1 段階改善 | 一致 (全文) | [PMC4232825](https://pmc.ncbi.nlm.nih.gov/articles/PMC4232825) |
| 肘頭の疲労骨折の型と始まる年齢 | 5 つの型。骨端線の型 14.1 歳、古典の型 18.6 歳 | 一致 (全文) | [PMC6176543](https://pmc.ncbi.nlm.nih.gov/articles/PMC6176543) |
| 肘頭の疲労骨折の保存治療 | はじめ 4〜6 週休む。12 例 (1 例は上腕骨遠位) 中 11 例が復帰、1 例は追えず | 一致 (全文) | [PMC6176543](https://pmc.ncbi.nlm.nih.gov/articles/PMC6176543) |
| 肘頭の疲労骨折の手術 | 40 例中スクリュー 31 例 (77.5%)、復帰まで平均 25.7 週。約 3 か月の保存治療のあとに考える | 一致 (全文) | [PMC6176543](https://pmc.ncbi.nlm.nih.gov/articles/PMC6176543) |
| 頭のあるスクリューの金属の問題 | 18 例中 6 例 | 一致 (全文) | [PMC12573636](https://pmc.ncbi.nlm.nih.gov/articles/PMC12573636) |
| 遠位から入れるヘッドレススクリュー | 5 例が平均 5.8 か月 (3〜8) で同じ水準以上に復帰 | 一致 (全文) | [PMC10837725](https://pmc.ncbi.nlm.nih.gov/articles/PMC10837725) |
| 上前腸骨棘の裂離骨折の頻度 | 骨盤の裂離骨折の 32% (下前腸骨棘 46%) | 一致 (全文) | [PMC6502104](https://pmc.ncbi.nlm.nih.gov/articles/PMC6502104) |
| 上前腸骨棘の裂離骨折のずれ | 下へ 2 cm、前へ 0.8 cm (手術した 1 例) | 一致 (全文) | [PMC9134483](https://pmc.ncbi.nlm.nih.gov/articles/PMC9134483) |
| 上前腸骨棘の裂離骨折の復帰 | 手術 16 週、保存 17 週 (23 例) | 引用した総説の全文で確認 (原著は読めていない) | [PMC6502104](https://pmc.ncbi.nlm.nih.gov/articles/PMC6502104) |
| 骨盤の裂離骨折の手術と保存 | 競技復帰 92% と 80%、異所性骨化 8.2% と 2.4% | 一致 (全文) | [PMC5395880](https://pmc.ncbi.nlm.nih.gov/articles/PMC5395880) |
| 内果の疲労骨折の年齢と向き | 平均 26.1 歳、男性 74%、垂直 93% (37/40) | 一致 (全文) | [PMC11639028](https://pmc.ncbi.nlm.nih.gov/articles/PMC11639028) |
| 内果の疲労骨折の復帰 | 保存 18/18 が平均 2.8 か月、手術 39/40 が平均 3.5 か月 | 一致 (全文) | [PMC11639028](https://pmc.ncbi.nlm.nih.gov/articles/PMC11639028) |
| 内果の疲労骨折の保存から手術への変更 | 38 例中 14 例 | 一致 (全文) | [PMC11639028](https://pmc.ncbi.nlm.nih.gov/articles/PMC11639028) |
| 内果の疲労骨折と骨棘 | トップ選手 5 例全員に脛骨の骨棘 | 一致 (全文) | [PMC11605023](https://pmc.ncbi.nlm.nih.gov/articles/PMC11605023) |
| 脛骨の前の皮質の疲労骨折の割合 | 脛骨の疲労骨折の約 5% (疲労骨折全体の 4.6% とする報告もある) | 一致 (全文) | [PMC6787143](https://pmc.ncbi.nlm.nih.gov/articles/PMC6787143)、[PMC4622293](https://pmc.ncbi.nlm.nih.gov/articles/PMC4622293) |
| 脛骨の前の皮質の疲労骨折の X 線 | 早い時期の感度 10〜50% | 一致 (全文) | [PMC6787143](https://pmc.ncbi.nlm.nih.gov/articles/PMC6787143) |
| 脛骨の前の皮質の疲労骨折の保存治療 | 6〜12 か月。20 人中 8 人が休むだけで復帰 | 引用した報告の全文で確認 (原著は読めていない) | [PMC6787143](https://pmc.ncbi.nlm.nih.gov/articles/PMC6787143)、[PMC4722566](https://pmc.ncbi.nlm.nih.gov/articles/PMC4722566) |
| 脛骨の前の皮質の疲労骨折の髄内釘 | 7 人 11 か所。骨癒合 3 か月、復帰 4 か月 | 引用した報告の全文で確認 (原著は読めていない) | [PMC4622293](https://pmc.ncbi.nlm.nih.gov/articles/PMC4622293)、[PMC4722566](https://pmc.ncbi.nlm.nih.gov/articles/PMC4722566) |
| 脛骨の前の皮質の疲労骨折のプレート | 12 人 13 か所。復帰 11.1 週 | 引用した報告の全文で確認 (原著は読めていない) | [PMC4622293](https://pmc.ncbi.nlm.nih.gov/articles/PMC4622293) |
| 舟状骨有頭骨症候群の頻度 | 手根骨の骨折の 0.6%、有頭骨の単独骨折 0.3% | 一致 (全文) | [PMC9252330](https://pmc.ncbi.nlm.nih.gov/articles/PMC9252330) |
| 有頭骨の頭が回るしくみ | 背屈で有頭骨の首が橈骨の背側の縁に当たり、2 段階で回る | 一致 (全文) | [PMC10178814](https://pmc.ncbi.nlm.nih.gov/articles/PMC10178814) |
| 舟状骨有頭骨症候群の固定と経過 | 頭を 180° 戻してスクリュー固定。5 年で壊死なし (1 例) | 一致 (全文) | [PMC12681218](https://pmc.ncbi.nlm.nih.gov/articles/PMC12681218) |
| 有頭骨へ遠位からスクリューを入れる理由 | 手根中央関節の軟骨を守る | 検索の要約で確認 (全文は読めていない) | [PMC4530178](https://pmc.ncbi.nlm.nih.gov/articles/PMC4530178) |
| 小転子の裂離骨折の頻度 | 成長期の股関節のけがの 1% 未満 | 一致 (全文) | [PMC10127991](https://pmc.ncbi.nlm.nih.gov/articles/PMC10127991) |
| 小転子の裂離骨折の型 | I ずれなし、II 2 cm 以下、III 2 cm 超、IV 症状のある偽関節や骨の突出 | 一致 (全文) | [PMC8278968](https://pmc.ncbi.nlm.nih.gov/articles/PMC8278968) |
| 小転子の裂離骨折の保存治療 | 30 人全員が復帰、平均 11 週。ずれは平均 5.1 mm (0〜17 mm) | 一致 (全文) | [PMC8278968](https://pmc.ncbi.nlm.nih.gov/articles/PMC8278968) |
| 大人の小転子だけの裂離 | 悪性腫瘍を疑って調べる | 一致 (全文) | [PMC11281936](https://pmc.ncbi.nlm.nih.gov/articles/PMC11281936)、[PMC6588143](https://pmc.ncbi.nlm.nih.gov/articles/PMC6588143) |
| 終板輪の骨折の頻度と部位 | ヘルニアの 5.35〜8.2%。S1 上縁 47.7%、L5 上縁 29.5%。25 歳で骨端輪が癒合 | 一致 (全文) | [PMC6104734](https://pmc.ncbi.nlm.nih.gov/articles/PMC6104734) |
| 終板輪の骨折の骨片の内視鏡摘出 | 48 人中 45 人 (93.8%) で取り切れた。固定は一律には勧めない | 一致 (全文) | [PMC9537851](https://pmc.ncbi.nlm.nih.gov/articles/PMC9537851) |
| 終板輪の骨片を取るべきか | 意見が分かれる。小さく動くものは摘出 (動かないものは残すという報告は検索の要約だけで確認) | 一致 (全文) | [PMC3638266](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638266)、[PMC9537851](https://pmc.ncbi.nlm.nih.gov/articles/PMC9537851) |
| ケーラー病の男女差 | 男の子に 3〜5 倍 | 一致 (全文) | [PMC12159638](https://pmc.ncbi.nlm.nih.gov/articles/PMC12159638) |
| ケーラー病のギプス | 約 6 週の短下肢ギプスで約 3 か月、なしで約 10 か月で痛みが消えた | 引用した報告の全文で確認 (原著は読めていない) | [PMC12159638](https://pmc.ncbi.nlm.nih.gov/articles/PMC12159638) |
| 舟状骨が最後に骨化すること | 足の骨で最後。まわりの骨に挟まれて押される | 一致 (全文) | [PMC10560746](https://pmc.ncbi.nlm.nih.gov/articles/PMC10560746) |
| セーバー病の年齢 | 8〜15 歳、10〜12 歳が最多 | 一致 (全文) | [PMC10932217](https://pmc.ncbi.nlm.nih.gov/articles/PMC10932217)、[PMC3663667](https://pmc.ncbi.nlm.nih.gov/articles/PMC3663667) |
| セーバー病の治療の比較 | 様子見・踵の中敷き・理学療法で 3 か月後に差なし | 引用した報告の全文で確認 (原著は読めていない) | [PMC12375832](https://pmc.ncbi.nlm.nih.gov/articles/PMC12375832) |
| 内側上顆炎の頻度と年齢 | 一般の人の 1% 未満、30〜50 歳。外側上顆炎より少ない | 一致 (全文) | [PMC3435941](https://pmc.ncbi.nlm.nih.gov/articles/PMC3435941) |
| 内側上顆炎で傷む場所 | 円回内筋と橈側手根屈筋の付け根。圧痛は上顆の中央から 5 mm 遠位・前 | 一致 (全文) | [PMC7097873](https://pmc.ncbi.nlm.nih.gov/articles/PMC7097873)、[PMC12400455](https://pmc.ncbi.nlm.nih.gov/articles/PMC12400455) |
| 内側上顆炎の保存治療 | 1 型で約 90% が改善 | 一致 (全文) | [PMC7097873](https://pmc.ncbi.nlm.nih.gov/articles/PMC7097873) |
| 内側上顆炎の手術の合併症 | 17 研究 442 人で 3.1% | 一致 (全文) | [PMC12400455](https://pmc.ncbi.nlm.nih.gov/articles/PMC12400455) |
| 2 列での縫着の成績 | 31/33 (94%) | 検索の要約で確認 (全文は読めていない) | [PMC6928541](https://pmc.ncbi.nlm.nih.gov/articles/PMC6928541) |
| 尺骨神経の障害と成績 | 差がないという総説と、落ちるという報告がある | 一致 (全文) | [PMC12400455](https://pmc.ncbi.nlm.nih.gov/articles/PMC12400455)、[PMC3435941](https://pmc.ncbi.nlm.nih.gov/articles/PMC3435941) |
| 正中神経と円回内筋の頭の関係 | 50 肢で、2 つの頭の間 74%、両方の頭の下 12%、上腕頭だけ 14% | 一致 (全文) | [PMC11764074](https://pmc.ncbi.nlm.nih.gov/articles/PMC11764074) |
| 円回内筋症候群の保存治療 | 3〜6 か月。多くで改善 | 一致 (全文) | [PMC11764074](https://pmc.ncbi.nlm.nih.gov/articles/PMC11764074) |
| 肘の正中神経の除圧の根拠 | 無作為の比較試験がなく、保存治療との差は不明 | 一致 (全文) | [PMC9317082](https://pmc.ncbi.nlm.nih.gov/articles/PMC9317082) |
| 前骨間神経麻痺の手術後の回復 | 24 人中 8 人が 3 か月以内、ほかは最長 2 年 | 一致 (全文) | [PMC9317082](https://pmc.ncbi.nlm.nih.gov/articles/PMC9317082) |
| 後骨間神経が圧迫される所 | 5 か所。回外筋の入口 (Frohse のアーケード) が最も多い | 一致 (全文) | [PMC9925568](https://pmc.ncbi.nlm.nih.gov/articles/PMC9925568)、[PMC12777726](https://pmc.ncbi.nlm.nih.gov/articles/PMC12777726) |
| 後骨間神経麻痺の所見 | しびれはなく、指を伸ばす力が落ち、手首は橈側へ傾く | 一致 (全文) | [PMC12777726](https://pmc.ncbi.nlm.nih.gov/articles/PMC12777726) |
| 後骨間神経の除圧を考える時期と経過 | 3 か月以上の保存治療で良くならないとき。経過は良く、術後何か月も改善が続くことがある | 一致 (全文) | [PMC12777726](https://pmc.ncbi.nlm.nih.gov/articles/PMC12777726) |
| 腸脛靱帯炎の頻度と痛む角度 | 走る人の膝痛で 2 番目、ランニングのけがの約 1 割。膝 20〜30° の屈曲で痛む | 一致 (全文) | [PMC11377285](https://pmc.ncbi.nlm.nih.gov/articles/PMC11377285) |
| 腸脛靱帯炎の保存治療 | 股関節外転筋の訓練を 4〜8 週。6〜8 週で競技に戻れたのは 44% | 一致 (全文) | [PMC11377285](https://pmc.ncbi.nlm.nih.gov/articles/PMC11377285) |
| 腸脛靱帯炎のしくみ | こすれるという考えから、下の組織の圧迫という考えへ | 一致 (全文) | [PMC13641109](https://pmc.ncbi.nlm.nih.gov/articles/PMC13641109) |
| 腸脛靱帯炎の手術 | 保存治療を 3〜6 か月したあと。競技復帰は 81〜100%、三角に切り取る方法は 100% (平均 7 週) | 一致 (全文) | [PMC7451906](https://pmc.ncbi.nlm.nih.gov/articles/PMC7451906) |
| 弾発股の頻度 | 痛みのないものを含めて 5〜10% | 一致 (全文) | [PMC11377505](https://pmc.ncbi.nlm.nih.gov/articles/PMC11377505) |
| 弾発股の手術を考える時期と成績 | 保存治療 6 か月以上。内視鏡 689 関節で再発 1.02%、再手術 0.15%。成功率は 75〜100% | 一致 (全文) | [PMC11377505](https://pmc.ncbi.nlm.nih.gov/articles/PMC11377505) |
| 弾発股で切る必要があった所 | 31 関節で、腸脛靱帯だけ 22.6%、大殿筋につながる膜まで 70.9%、大殿筋の付着部の一部まで 6.5% | 一致 (全文) | [PMC10799799](https://pmc.ncbi.nlm.nih.gov/articles/PMC10799799) |
| 鵞足炎で痛む所 | 関節の線から 4〜5 cm 下の前内側。階段・立ち上がり・膝つきで痛む | 一致 (全文) | [PMC12619696](https://pmc.ncbi.nlm.nih.gov/articles/PMC12619696) |
| 鵞足炎の診察と画像の食い違い | 2 型糖尿病 48 人で、診察では 29.1%、超音波では 8.3% | 引用した総説の全文で確認 (原著は読めていない) | [PMC13676847](https://pmc.ncbi.nlm.nih.gov/articles/PMC13676847) |
| 骨の橋の切除を考える条件 | 成長軟骨の面積の 50% 未満で、成長が 2 年または 2 cm 以上残る | 一致 (全文) | [PMC9885557](https://pmc.ncbi.nlm.nih.gov/articles/PMC9885557)・[PMC13436197](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436197) |
| 骨端線損傷のあとの成長停止 | 10% まで | 引用した報告の全文で確認 (原著は読めていない) | [PMC9885557](https://pmc.ncbi.nlm.nih.gov/articles/PMC9885557) |
| 橋の切除と成長の誘導の矯正角度 | 27 例。切除だけ −0.77 ± 6.3°、成長の誘導を加えて 7.6 ± 6.2° | 一致 (全文) | [PMC11189535](https://pmc.ncbi.nlm.nih.gov/articles/PMC11189535) |
| 上腕三頭筋腱断裂の頻度 | 年間 10 万人あたり 0.46〜1.1 件。腱の損傷の 1% 未満 | 引用した報告の全文で確認 (原著は読めていない) | [PMC13521082](https://pmc.ncbi.nlm.nih.gov/articles/PMC13521082)・[PMC12989953](https://pmc.ncbi.nlm.nih.gov/articles/PMC12989953) |
| 三頭筋腱を直接付け直しやすい時期 | けがから 3 週間以内 | 一致 (全文) | [PMC13521082](https://pmc.ncbi.nlm.nih.gov/articles/PMC13521082)・[PMC13869832](https://pmc.ncbi.nlm.nih.gov/articles/PMC13869832) |
| 三頭筋腱の留め方と再断裂 | 骨の孔 6.1%、アンカー 4.4%、組み合わせ 12.5% (P = .260) | 引用した報告の全文で確認 (原著は読めていない) | [PMC12989953](https://pmc.ncbi.nlm.nih.gov/articles/PMC12989953) |
| 三頭筋腱の縫着後のスポーツ復帰 | 277 人、93% が平均 5.2 か月で復帰。再断裂 4.4%、再手術 7.8% | 一致 (全文) | [PMC12989953](https://pmc.ncbi.nlm.nih.gov/articles/PMC12989953) |
| 三頭筋腱の縫着後に残る痛み・しびれ | 69 人中 11.6% | 一致 (全文) | [PMC6492365](https://pmc.ncbi.nlm.nih.gov/articles/PMC6492365) |
| 深指屈筋腱の裂離が薬指に起こる割合 | 約 75% | 引用した報告の全文で確認 (原著は読めていない) | [PMC12478975](https://pmc.ncbi.nlm.nih.gov/articles/PMC12478975) |
| 深指屈筋腱の裂離の型 (Leddy-Packer) | I: 手のひら・腱ひも断裂、II: A3 (PIP) の高さ・長い腱ひもは残る、III: A4・大きな骨片 | 一致 (全文) | [PMC13245644](https://pmc.ncbi.nlm.nih.gov/articles/PMC13245644)・[PMC5111013](https://pmc.ncbi.nlm.nih.gov/articles/PMC5111013) |
| I 型を手術する時期 | 7〜10 日以内 | 一致 (全文) | [PMC8678645](https://pmc.ncbi.nlm.nih.gov/articles/PMC8678645) |
| 深指屈筋腱の付け直しの要点 | アンカーは 45° 逆行性、腱の前進は 1 cm まで (quadriga)、ボタン法の糸は 8 週で抜く | 一致 (全文) | [PMC13245644](https://pmc.ncbi.nlm.nih.gov/articles/PMC13245644) |
| 症状のある凹足の成人に神経の病気がある割合 | 約 3 分の 2 | 引用した報告の全文で確認 (原著は読めていない) | [PMC5633723](https://pmc.ncbi.nlm.nih.gov/articles/PMC5633723) |
| 両足の凹足がシャルコー・マリー・トゥース病である割合 | 78% | 引用した報告の全文で確認 (原著は読めていない) | [PMC5633723](https://pmc.ncbi.nlm.nih.gov/articles/PMC5633723) |
| コールマンのブロックテストの意味と、踵骨も切る条件 | かかとが戻れば前足部が原因。戻りきらないか、第1中足骨の骨切りのあとも内反が残れば踵骨も切る | 一致 (全文) | [PMC5633723](https://pmc.ncbi.nlm.nih.gov/articles/PMC5633723) |
| Dwyer 法の向き・不向き | 軽い内反に向く。1 つの面だけの矯正で、強い変形には足りないことがある | 一致 (全文) | [PMC5467681](https://pmc.ncbi.nlm.nih.gov/articles/PMC5467681)・[PMC5633723](https://pmc.ncbi.nlm.nih.gov/articles/PMC5633723) |
| ショパール関節の損傷の見落とし | 最大 40% | 引用した報告の全文で確認 (原著は読めていない) | [PMC11046766](https://pmc.ncbi.nlm.nih.gov/articles/PMC11046766) |
| Main と Jowett の分類 | 内側・縦方向・外側・底側・圧挫の 5 つ | 引用した報告の全文で確認 (原著は読めていない) | [PMC2739503](https://pmc.ncbi.nlm.nih.gov/articles/PMC2739503)・[PMC8033483](https://pmc.ncbi.nlm.nih.gov/articles/PMC8033483) |
| 距舟関節の脱臼に伴う損傷 | 75〜90% | 引用した報告の全文で確認 (原著は読めていない) | [PMC8033483](https://pmc.ncbi.nlm.nih.gov/articles/PMC8033483) |
| ショパール関節の損傷で、あとから関節固定術が要る割合 | 9.4% | 引用した報告の全文で確認 (原著は読めていない) | [PMC11422572](https://pmc.ncbi.nlm.nih.gov/articles/PMC11422572) |
| ショパール関節の脱臼の鋼線を抜く時期 | 6〜8 週 (症例報告) | 一致 (全文) | [PMC2739503](https://pmc.ncbi.nlm.nih.gov/articles/PMC2739503)・[PMC8033483](https://pmc.ncbi.nlm.nih.gov/articles/PMC8033483)・[PMC7574974](https://pmc.ncbi.nlm.nih.gov/articles/PMC7574974) |
| Mirels スコアごとの骨折の割合 | 7 点 4%、8 点 15%、9 点 33%、10 点 72%。9 点以上で予防の固定 | 引用した報告の全文で確認 (原著は読めていない) | [PMC11378396](https://pmc.ncbi.nlm.nih.gov/articles/PMC11378396)・[PMC7225068](https://pmc.ncbi.nlm.nih.gov/articles/PMC7225068) |
| 予防の固定と骨折後の手術の比較 (米国の入院データ) | 輸血 21.2% と 28.6%、尿路感染 8.5% と 15.7%、肺塞栓 2.1% と 1.2%、深部静脈血栓 3.2% と 2.2% | 引用した報告の全文で確認 (原著は読めていない) | [PMC7225068](https://pmc.ncbi.nlm.nih.gov/articles/PMC7225068) |
| 腎臓・甲状腺の転移の手術前の塞栓術、原発不明のときの生検 | 数値なし (一般的な考え方) | 未照合 (腎がんの転移で行った症例は [PMC8221853](https://pmc.ncbi.nlm.nih.gov/articles/PMC8221853) にある) | — |
| 骨へ転移しやすいがんと、溶骨性になりやすいもの | 前立腺・乳房・腎臓・甲状腺・肺。腎臓・甲状腺・肺は溶骨性が多い | 一致 (全文) | [PMC7225068](https://pmc.ncbi.nlm.nih.gov/articles/PMC7225068) |
| 上腕骨小結節骨折の頻度 | 上腕骨近位部骨折の約 2%、年間 10 万人あたり 0.46 件 | 引用した報告の全文で確認 (原著は読めていない) | [PMC12420614](https://pmc.ncbi.nlm.nih.gov/articles/PMC12420614)・[PMC13790374](https://pmc.ncbi.nlm.nih.gov/articles/PMC13790374) |
| 上腕骨小結節骨折の診断の遅れ | 最大 50% が 6 週を超える | 引用した報告の全文で確認 (原著は読めていない) | [PMC13790374](https://pmc.ncbi.nlm.nih.gov/articles/PMC13790374) |
| 上腕骨小結節骨折の手術の目安 | ずれ 5 mm・傾き 45° を超えるもの | 引用した報告の全文で確認 (原著は読めていない) | [PMC3157099](https://pmc.ncbi.nlm.nih.gov/articles/PMC3157099) |
| 橈骨遠位端骨折後の長母指伸筋腱断裂 | 419 件中 10 件 (2.4%)、すべて 3 か月以内 | 一致 (全文) | [PMC13769502](https://pmc.ncbi.nlm.nih.gov/articles/PMC13769502) |
| 示指伸筋腱と総指伸筋腱の位置 | 示指伸筋腱が尺側: 29 標本中 28 | 一致 (全文) | [PMC9685632](https://pmc.ncbi.nlm.nih.gov/articles/PMC9685632) |
| 示指伸筋腱移行術の張り | 母指を伸ばし、手首は中間位で縫う | 一致 (全文) | [PMC12369508](https://pmc.ncbi.nlm.nih.gov/articles/PMC12369508)・[PMC12506223](https://pmc.ncbi.nlm.nih.gov/articles/PMC12506223) |
| 類骨骨腫の芯の大きさと割合 | 1.5 cm より小さい。良性骨腫瘍の約 10% | 一致 (全文) | [PMC7971862](https://pmc.ncbi.nlm.nih.gov/articles/PMC7971862)・[PMC6179079](https://pmc.ncbi.nlm.nih.gov/articles/PMC6179079) |
| 類骨骨腫の自然経過 | 6〜15 年で自然に治ることがある | 一致 (全文) | [PMC12517971](https://pmc.ncbi.nlm.nih.gov/articles/PMC12517971) |
| 類骨骨腫のラジオ波焼灼の条件 | 約 90℃、約 6 分 | 一致 (全文) | [PMC7971862](https://pmc.ncbi.nlm.nih.gov/articles/PMC7971862)・[PMC13571910](https://pmc.ncbi.nlm.nih.gov/articles/PMC13571910) |
| 類骨骨腫の焼灼の成績 | 再発なし 95.2% (210 人中 200 人)。若いほど再発しやすい | 一致 (全文) | [PMC12517971](https://pmc.ncbi.nlm.nih.gov/articles/PMC12517971) |
| 針の位置と再発 | 87 人のうち、位置が不十分だった 9 人は全員再発 | 一致 (全文) | [PMC5510319](https://pmc.ncbi.nlm.nih.gov/articles/PMC5510319) |
| 先天性橈尺骨癒合症の両側例 | 30〜80% (報告により幅がある) | 一致 (全文) | [PMC11593211](https://pmc.ncbi.nlm.nih.gov/articles/PMC11593211) (系統的レビュー [PMC13081135](https://pmc.ncbi.nlm.nih.gov/articles/PMC13081135) では 29.5%) |
| 先天性橈尺骨癒合症の手術の目安 | 回内 60° を超えるもの | 一致 (全文) | [PMC11593211](https://pmc.ncbi.nlm.nih.gov/articles/PMC11593211)・[PMC13081135](https://pmc.ncbi.nlm.nih.gov/articles/PMC13081135) |
| 橈尺骨癒合症の Cleary–Omer 分類 | 1 型 線維性、2 型 骨性、3 型 後方脱臼、4 型 前方脱臼 | 一致 (全文) | [PMC12149165](https://pmc.ncbi.nlm.nih.gov/articles/PMC12149165) |
| 回旋骨切りの鋼線を抜く時期 | 約 4 週 | 一致 (全文) | [PMC13544674](https://pmc.ncbi.nlm.nih.gov/articles/PMC13544674)・[PMC12149165](https://pmc.ncbi.nlm.nih.gov/articles/PMC12149165) |
| MP 関節の脱臼の見分け方 | 単純は中手骨にほぼ垂直、複雑はほぼ平行。皮膚のくぼみは複雑脱臼のしるし | 一致 (全文) | [PMC11632482](https://pmc.ncbi.nlm.nih.gov/articles/PMC11632482)・[PMC8930320](https://pmc.ncbi.nlm.nih.gov/articles/PMC8930320) |
| MP 関節の観血的整復後の固定 | 30° 屈曲で 2 週間 | 一致 (全文) | [PMC8930320](https://pmc.ncbi.nlm.nih.gov/articles/PMC8930320)・[PMC11632482](https://pmc.ncbi.nlm.nih.gov/articles/PMC11632482) |
| 大胸筋腱断裂 | 原因の 49% (300/608) がベンチプレス。341 件のうち両頭 55%、胸骨頭だけ 44%、鎖骨頭だけ 1% | 一致 (全文) | [PMC6391551](https://pmc.ncbi.nlm.nih.gov/articles/PMC6391551/) (系統的レビュー) |
| 大胸筋腱断裂 | 若い男性に多く、ベンチプレスなどで起こる。大結節の稜に付く。6 週を超えると慢性 | 一致 (全文) | [PMC11723760](https://pmc.ncbi.nlm.nih.gov/articles/PMC11723760/) |
| 大胸筋腱断裂 | 胸骨頭が先に切れる。伸張性の収縮。縮んだ胸骨頭は鎖骨頭の内側の縁の下にもぐる。適応 | 一致 (全文) | [PMC11752762](https://pmc.ncbi.nlm.nih.gov/articles/PMC11752762/) |
| 大胸筋腱の縫着 | 付着部は結節間溝のすぐ外側。三角巾 6 週、筋力訓練 3 か月、全面復帰 6 か月。骨の溝とボタンで成績に差なし (小規模) | 一致 (全文) | [PMC13156725](https://pmc.ncbi.nlm.nih.gov/articles/PMC13156725/) |
| 大胸筋腱断裂の症状 | ブチッという感覚、皮下出血、内転と内旋の筋力低下 | 未照合 | — |
| 下腿切断で残す脛骨 | 関節面から 10〜16 cm | 一致 (全文) | [PMC11149746](https://pmc.ncbi.nlm.nih.gov/articles/PMC11149746/) |
| 脛骨の前の角を落とす理由 | 角が残るとソケットに当たり皮膚に潰瘍ができる | 一致 (全文) | [PMC13723029](https://pmc.ncbi.nlm.nih.gov/articles/PMC13723029/) |
| 腓骨を短くする量 | 脛骨より短く切る。量は 5 cm の報告があるが、図では 15 mm (推定) | 一致 (全文) | [PMC10134094](https://pmc.ncbi.nlm.nih.gov/articles/PMC10134094/)・[PMC12878370](https://pmc.ncbi.nlm.nih.gov/articles/PMC12878370/) |
| 大腿切断で残す大腿骨 | 大転子から 25〜30 cm | 一致 (全文) | [PMC10134094](https://pmc.ncbi.nlm.nih.gov/articles/PMC10134094/) |
| 内転筋の縫い付け | しないと外転・屈曲の変形が起こり義足が着けにくい | 一致 (全文) | [PMC12742489](https://pmc.ncbi.nlm.nih.gov/articles/PMC12742489/) |
| 内転筋を外側の皮質に留めること | 切った端の下をまわして外側へ | 未照合 (検索の要約のみ) | [PMC8029626](https://pmc.ncbi.nlm.nih.gov/articles/PMC8029626/) |
| 切断後の歩行で余分に要るエネルギー | 下腿 10〜40%、大腿 50〜65% | 一致 (全文) | [PMC10134094](https://pmc.ncbi.nlm.nih.gov/articles/PMC10134094/) |
| 寛骨臼底突出の定義 | 腸骨坐骨線より内側へ、男性 3 mm・女性 6 mm 以上 | 一致 (全文) | [PMC10929539](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929539/) |
| 寛骨臼底突出の程度 | 軽度 5 mm まで、中等度 6〜15 mm、高度 15 mm を超える | 一致 (全文) | [PMC9204237](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204237/)・[PMC8061755](https://pmc.ncbi.nlm.nih.gov/articles/PMC8061755/) |
| 寛骨臼底突出の原因と性別 | 関節リウマチがもっとも多い。手術例の約 80% が女性 | 一致 (全文) | [PMC10929539](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929539/) |
| 底突出の人工股関節の成績 | 骨移植とセメント固定のカップ 129 関節で、15 年の再置換なし 93.1% | 一致 (全文) | [PMC11432597](https://pmc.ncbi.nlm.nih.gov/articles/PMC11432597/) |
| 回転中心を戻すこと | 勧められる。内側に残っても固定がよければ差はなかったとする報告もある | 一致 (全文) | [PMC10929539](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929539/)・[PMC9204237](https://pmc.ncbi.nlm.nih.gov/articles/PMC9204237/) |
| 底突出の股関節の脱臼 | 脱臼させにくく、頸部を先に切ることがある | 未照合 | — |
| 先天性垂直距骨の頻度 | 1 万人の出生に 1 人。約半数はほかの病気に伴う | 一致 (全文) | [PMC10518251](https://pmc.ncbi.nlm.nih.gov/articles/PMC10518251/)・[PMC4837173](https://pmc.ncbi.nlm.nih.gov/articles/PMC4837173/) |
| 垂直距骨の診断 | 強く底屈した側面像で、距骨の軸と第1中足骨の角度が 30° を超える | 一致 (全文) | [PMC4837173](https://pmc.ncbi.nlm.nih.gov/articles/PMC4837173/) |
| Dobbs 法のギプス | 7〜10 日ごとに巻き替え、4〜6 回 | 一致 (全文) | [PMC2739479](https://pmc.ncbi.nlm.nih.gov/articles/PMC2739479/) |
| Dobbs 法の鋼線を抜く時期 | 4 週 | 一致 (全文) | [PMC2739479](https://pmc.ncbi.nlm.nih.gov/articles/PMC2739479/) |
| Dobbs 法のあとの装具 | 2 か月は終日、その後 2 年は夜間 | 一致 (全文) | [PMC4837173](https://pmc.ncbi.nlm.nih.gov/articles/PMC4837173/) |
| Dobbs 法の再発 | 18 足のうち 6 足 | 一致 (全文) | [PMC4837173](https://pmc.ncbi.nlm.nih.gov/articles/PMC4837173/) |
| 羊飼いの杖変形の頻度 | 大腿骨近位の病巣 75 例のうち 9 例。複数の骨に出る型に多い | 一致 (全文) | [PMC13374211](https://pmc.ncbi.nlm.nih.gov/articles/PMC13374211/) |
| 羊飼いの杖変形の矯正 | 頸体角は平均 90.5° から 125.6°。9 例のうち 3 例で変形が再発し再手術 | 一致 (全文) | [PMC13374211](https://pmc.ncbi.nlm.nih.gov/articles/PMC13374211/) |
| 線維性骨異形成の変形の進行 | 頸体角が 120° 未満だと進みやすい | 一致 (全文) | [PMC5382339](https://pmc.ncbi.nlm.nih.gov/articles/PMC5382339/) |
| 線維性骨異形成の原因 | 受精後に起こる GNAS 遺伝子の変異 | 一致 (全文) | [PMC5932767](https://pmc.ncbi.nlm.nih.gov/articles/PMC5932767/) |
| 羊飼いの杖変形の固定 | 頸部まで届く髄内釘が勧められる。角度付きのプレートでも良い成績の報告 | 一致 (全文) | [PMC8935334](https://pmc.ncbi.nlm.nih.gov/articles/PMC8935334/)・[PMC5932767](https://pmc.ncbi.nlm.nih.gov/articles/PMC5932767/) |
| 母指 MP 関節の単純脱臼と複雑脱臼の見分け | 単純は中手骨とほぼ 90°、複雑はほぼ平行 | 一致 (全文) | [PMC11632482](https://pmc.ncbi.nlm.nih.gov/articles/PMC11632482/) |
| 母指 MP 関節の徒手整復 | 反らせてから、基節骨の付け根を背側から押しながら曲げる。まっすぐ引くだけの整復は避ける | 一致 (全文) | [PMC6451795](https://pmc.ncbi.nlm.nih.gov/articles/PMC6451795/) |
| 母指 MP 関節の整復後の固定 | 2 週間、そのあと少しずつ動かす | 一致 (全文) | [PMC11632482](https://pmc.ncbi.nlm.nih.gov/articles/PMC11632482/) |
| 母指 MP 関節の整復を妨げるもの | 掌側板が主。長母指屈筋腱・種子骨・関節包もある | 一致 (全文) | [PMC4719401](https://pmc.ncbi.nlm.nih.gov/articles/PMC4719401/) |
| 月状三角骨解離の頻度 | 靱帯による手根骨の不安定症で 2 番目に多い | 一致 (全文) | [PMC2904904](https://pmc.ncbi.nlm.nih.gov/articles/PMC2904904/) |
| 月状三角骨靱帯の強い部分 | 掌側。単独の損傷だけでは VISI 変形になりにくい | 一致 (全文) | [PMC8041499](https://pmc.ncbi.nlm.nih.gov/articles/PMC8041499/) |
| 月状三角骨靱帯が切れたときの月状骨 | 掌側へ倒れ、舟状月状骨角が小さくなる | 一致 (全文) | [PMC11846571](https://pmc.ncbi.nlm.nih.gov/articles/PMC11846571/) |
| 月状三角骨の固定術と靱帯の修復 | 固定術で癒合せず 41%・再手術 64%、修復で再手術 22% | 一致 (全文) | [PMC11653291](https://pmc.ncbi.nlm.nih.gov/articles/PMC11653291/) |
| Garden 分類の 4 つの型 | I は不完全かはまり込んだ骨折、II は完全でずれなし、III は完全で一部がずれる、IV は完全にずれる。正面像の分類 | 一致 (全文)。原著 (Garden 1961, J Bone Joint Surg Br 43-B:647–663) は読めておらず未照合 | [PMC8335457](https://pmc.ncbi.nlm.nih.gov/articles/PMC8335457) |
| Garden 分類の骨梁の見方 | III 型は骨頭が内反して骨盤の骨梁と合わなくなり、IV 型は骨頭が寛骨臼の中で元の向きに戻って骨盤の骨梁と再びそろう | III 型の骨梁の不連続は一致 (PMC10594693 の全文)。III 型の内反と IV 型の再整列は検索の抜粋 | [PMC10594693](https://pmc.ncbi.nlm.nih.gov/articles/PMC10594693)、[Radiopaedia](https://radiopaedia.org/articles/garden-classification-of-hip-fractures) |
| Garden index | 正面で正常 160°。III 型 110 例の平均 135° (±16°) | 一致 (全文) | [PMC8712223](https://pmc.ncbi.nlm.nih.gov/articles/PMC8712223)、[PMC10594693](https://pmc.ncbi.nlm.nih.gov/articles/PMC10594693) |
| Garden 分類の一致度 | 4 型では見る人による一致が低い (κ 0.03–0.56)。2 群に分けると一致しやすい | κ は一致 (全文)。2 群で一致しやすいことは検索の抜粋 | [PMC12708817](https://pmc.ncbi.nlm.nih.gov/articles/PMC12708817) |
| 転位のない頸部骨折の後ろへの傾き | 20° 以上で固定がうまくいきにくい | 一致 (全文) | [PMC10771782](https://pmc.ncbi.nlm.nih.gov/articles/PMC10771782) |
| Schatzker 分類の 6 つの型 | I 外側の割裂、II 外側の割裂と陥没、III 外側の陥没だけ、IV 内側、V 両側 (さかさの Y)、VI 骨幹端と骨幹が離れる | 一致 (全文。原著の内容をまとめた表)。V 型で骨幹とつながることは PMC9371999 の全文。原著 (Schatzker 1979, Clin Orthop 138:94–104) は読めておらず未照合 | [PMC8858541](https://pmc.ncbi.nlm.nih.gov/articles/PMC8858541)、[PMC9371999](https://pmc.ncbi.nlm.nih.gov/articles/PMC9371999) |
| Schatzker の型の割合 | 188 件の CT で I 12、II 74、III 29、IV 15、V 30、VI 28。同じ型でも前寄りと後ろ寄りがある | 一致 (全文)。原著の 70 件は II 25%・III 36% で、報告によって違う | [PMC5002333](https://pmc.ncbi.nlm.nih.gov/articles/PMC5002333)、[PMC8858541](https://pmc.ncbi.nlm.nih.gov/articles/PMC8858541) |
| Neer 分類 | 骨頭・大結節・小結節・骨幹の 4 つのうち、1 cm を超えて離れるか 45° を超えて傾いた部分の数で分ける。線の本数は数えない | 一致 (全文)。基準が便宜上の値であることも同じ総説の記述。原著 (Neer 1970, J Bone Joint Surg Am 52:1077–89) は読めておらず未照合 | [PMC12532694](https://pmc.ncbi.nlm.nih.gov/articles/PMC12532694)、[PMC12756843](https://pmc.ncbi.nlm.nih.gov/articles/PMC12756843) |
| Neer 分類の外反陥入型 | 骨頭が結節の間にはまり込み、結節が開く。関節窩との接触は残り、骨頭壊死は 26% | 一致 (全文) | [PMC12532694](https://pmc.ncbi.nlm.nih.gov/articles/PMC12532694) |
| Weber 分類 | 腓骨の骨折が脛腓靱帯結合より下は A、同じ高さは B、上は C。メゾヌーヴ骨折は C。内果・後果は見ない | 一致 (全文)。原著 (Danis 1949、Weber 1966) は読めておらず未照合 | [PMC8152437](https://pmc.ncbi.nlm.nih.gov/articles/PMC8152437)、[PMC13663405](https://pmc.ncbi.nlm.nih.gov/articles/PMC13663405) |
| 同 靱帯結合の損傷 | A は 1% 未満、B は 40〜52%、C は 80〜92% | 一致 (全文)。2 つの総説の値を幅で書いた (8152437 は「最大」40%・80%) | [PMC13663405](https://pmc.ncbi.nlm.nih.gov/articles/PMC13663405)、[PMC8152437](https://pmc.ncbi.nlm.nih.gov/articles/PMC8152437) |
| 同 割合と機序 | 3952 例で A 31%・B 42%・C 19%。A は回外・内転の力 | 一致 (全文) | [PMC7203210](https://pmc.ncbi.nlm.nih.gov/articles/PMC7203210) |
| Hawkins 分類 | I 型はずれなし、II 型は距骨下関節、III 型は足関節も、IV 型は距舟関節も。IV 型は Canale と Kelly の追加でまれ | 一致 (全文)。原著 (Hawkins 1970、Canale と Kelly 1978) は読めておらず未照合 | [PMC8697161](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697161)、[PMC11130635](https://pmc.ncbi.nlm.nih.gov/articles/PMC11130635) |
| 同 骨壊死の割合 | I 型 0〜13%、II 型 20〜50%、III 型 20〜100%、IV 型 70〜100% | 一致 (全文)。まとめた解析では I 型 2.4%・II 型 28%・III 型 65%・IV 型 71% という値もある (検索の抜粋) | [PMC8697161](https://pmc.ncbi.nlm.nih.gov/articles/PMC8697161)、[PMC11509827](https://pmc.ncbi.nlm.nih.gov/articles/PMC11509827) |
| Mason 分類 | I 型はずれなし (2 mm 未満)、II 型はずれた縁の骨片、III 型は全体の粉砕。IV 型 (脱臼) は Johnston が 1962 年に加え、30% と 2 mm の条件は Broberg と Morrey (1987)、治療に合わせた直しは Hotchkiss (1997) | 一致 (全文)。原著 (Mason 1954、Johnston 1962) は読めておらず未照合 | [PMC11099579](https://pmc.ncbi.nlm.nih.gov/articles/PMC11099579)、[PMC6431334](https://pmc.ncbi.nlm.nih.gov/articles/PMC6431334)、[PMC5721345](https://pmc.ncbi.nlm.nih.gov/articles/PMC5721345) |
| 同 見る人による違い | 同じ人・別の人の間の一致は低いか中くらい | 一致 (全文) | [PMC6431334](https://pmc.ncbi.nlm.nih.gov/articles/PMC6431334) |
| Rockwood 分類 | I 型は肩鎖靱帯の部分損傷、II 型は断裂と烏口鎖骨靱帯の部分損傷、III 型は両方の断裂、IV 型は後方 (僧帽筋へ)、V 型は 100〜300%、VI 型は肩峰か烏口突起の下 | 一致 (全文)。原著 (Rockwood 1984) は読めておらず未照合 | [PMC7062404](https://pmc.ncbi.nlm.nih.gov/articles/PMC7062404) |
| 同 II 型と III 型の境 | 烏口鎖骨間の広がりが 25% 未満は II 型、25〜100% は III 型 | 一致 (全文) | [PMC13756458](https://pmc.ncbi.nlm.nih.gov/articles/PMC13756458) |
| 同 治療 | I・II 型は手術なし、III 型は議論があるがまず手術なし、IV〜VI 型は手術が一般的。V 型でも手術なしの試みがある | 一致 (全文) | [PMC7062404](https://pmc.ncbi.nlm.nih.gov/articles/PMC7062404)、[PMC13756458](https://pmc.ncbi.nlm.nih.gov/articles/PMC13756458) |
| Salter-Harris 分類 | I 型は成長軟骨だけ、II 型は骨幹端の骨片 (Thurston-Holland)、III 型は骨端から関節面、IV 型は 3 つすべて、V 型は圧挫。数字が大きいほど重い | 一致 (全文)。原著 (Salter と Harris 1963) は読めておらず未照合 | [PMC13436197](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436197) |
| 同 割合 | I 型 約 5%、II 型 75%、III・IV 型 それぞれ約 10%、V 型が最もまれ | 一致 (全文)。部位で違う | [PMC13436197](https://pmc.ncbi.nlm.nih.gov/articles/PMC13436197) |
| Denis 分類 | 区域 I は仙骨孔より外側、II は仙骨孔を通る、III は内側。III は U 型・H 型が多く、縦だけの III はまれで神経の損傷は 10%。割合は I が 50%、II が 35% | 一致 (全文)。原著 (Denis 1988) は読めておらず未照合 | [PMC10333055](https://pmc.ncbi.nlm.nih.gov/articles/PMC10333055) |
| 同 神経の損傷 | I 6%、II 28%、III 56% | 一致 (全文)。CT を使った後の研究はもっと低い (`sacral-fracture` に記載) | [PMC7265089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7265089)、[PMC10333055](https://pmc.ncbi.nlm.nih.gov/articles/PMC10333055) |
| Pauwels 分類 | I 型は 30° まで、II 型は 30〜50°、III 型は 50° 以上。30° と 70° は 1935 年の独語の原著の読み違い | 一致 (全文)。原著は読めておらず未照合 | [PMC5154085](https://pmc.ncbi.nlm.nih.gov/articles/PMC5154085)、[PMC8613682](https://pmc.ncbi.nlm.nih.gov/articles/PMC8613682) |
| 同 見る人による違い | 100 例を 10 人で分けて κ 0.31。測り方がそろっていない | 一致 (全文) | [PMC5154085](https://pmc.ncbi.nlm.nih.gov/articles/PMC5154085) |
| 転子部骨折の AO/OTA 分類 (31A、2018 年版) | 外側壁の厚さが 20.5 mm を超えれば A1、以下なら A2。測り方は隆起の 3 cm 下から 135°。A3.1 は逆斜、A3.2 は横、A3.3 は粉砕。2018 年版では小転子の骨片を分け方に使わない | 一致 (全文)。AO/OTA の本文 (2018) は読めておらず未照合 | [PMC9471135](https://pmc.ncbi.nlm.nih.gov/articles/PMC9471135)、[PMC10954081](https://pmc.ncbi.nlm.nih.gov/articles/PMC10954081)、[PMC10014568](https://pmc.ncbi.nlm.nih.gov/articles/PMC10014568) |
| 同 安定性 | A1 は整復後に安定、A3 は不安定 | 一致 (全文) | [PMC7407850](https://pmc.ncbi.nlm.nih.gov/articles/PMC7407850) |
| 同 CT による型の変更 | 単純 X 線で A1 とした骨折の 22% が、CT で A2 になった | 検索の抜粋 | [PMC8568429](https://pmc.ncbi.nlm.nih.gov/articles/PMC8568429) |
| 歯突起骨折の Grauer 分類 | IIA はずれ 1 mm 未満の横骨折、IIB は前上から後下か 1 mm を超えるずれ、IIC は前下から後上か粉砕。勧められた治療は順に外固定・前方スクリュー・後方の環軸椎固定 | 一致 (全文)。原著 (Anderson–D'Alonzo 1974、Grauer 2005) は読めておらず未照合 | [PMC5518434](https://pmc.ncbi.nlm.nih.gov/articles/PMC5518434) |
| 同 I 型と III 型 | I 型は環椎の前弓の下の縁より上。海綿骨で折れるので付きやすい | 一致 (全文) | [PMC11415952](https://pmc.ncbi.nlm.nih.gov/articles/PMC11415952)、[PMC5518434](https://pmc.ncbi.nlm.nih.gov/articles/PMC5518434) |
| 同 前方スクリューと骨折線の角度 | IIB は直角に近く、IIC は平行に近い | 未照合 (この図の形からの説明) | — |
| ハングマン骨折の Levine–Edwards 分類 | I 型は 3 mm 未満で傾きなし、II 型は 3 mm と 11° を超える、IIa 型は強い傾きでずれは小さい、III 型は椎間関節の脱臼を伴い最も少ない | 一致 (全文。I 型の境を 3.5 mm とする文献もある)。原著 (Levine・Edwards 1985) は読めておらず未照合 | [PMC9678138](https://pmc.ncbi.nlm.nih.gov/articles/PMC9678138)、[PMC3812556](https://pmc.ncbi.nlm.nih.gov/articles/PMC3812556) |
| 同 整復の向き | II 型は伸延と軽い伸展、IIa 型は牽引で椎間板の後ろが広がるので軽い圧迫と伸展 | 一致 (全文)。IIa 型の整復にも頭蓋牽引の器具は使うとしている | [PMC3812556](https://pmc.ncbi.nlm.nih.gov/articles/PMC3812556) |
| 同 安定性 | II 型と IIa 型の安定性は合意がない。IIa 型と III 型は手術の候補 | 一致 (全文) | [PMC4836940](https://pmc.ncbi.nlm.nih.gov/articles/PMC4836940)、[PMC9678138](https://pmc.ncbi.nlm.nih.gov/articles/PMC9678138) |
| 胸腰椎損傷の AO Spine 分類 | A0 軽微、A1 圧迫、A2 前後に割れる、A3 は終板が片方の破裂、A4 は両方の破裂。B1 は骨を貫く Chance、B2 は後方の張力帯、B3 は過伸展 (椎間板か椎体)、C は転位。複数あれば重いほうで分ける | 一致 (全文)。原著 (Vaccaro 2013) は読めておらず未照合 | [PMC8582611](https://pmc.ncbi.nlm.nih.gov/articles/PMC8582611)、[PMC11010401](https://pmc.ncbi.nlm.nih.gov/articles/PMC11010401)、[PMC12391042](https://pmc.ncbi.nlm.nih.gov/articles/PMC12391042) |
| 同 見る人による違い | A と C は一致しやすく、B は低い (κ は最も低い報告で 0.22)。細かい型では一致が下がる | 一致 (全文) | [PMC6448204](https://pmc.ncbi.nlm.nih.gov/articles/PMC6448204)、[PMC11670229](https://pmc.ncbi.nlm.nih.gov/articles/PMC11670229) |
| 橈骨遠位端骨折の AO/OTA 分類 (2R3、2018 年版) | A1 茎状突起の裂離、A2 単純、A3 くさび形か粉砕、B2 背側の縁 (Barton)、B3 掌側の縁、C2 骨幹端の粉砕、C3 関節面の粉砕 | 一致 (全文)。AO/OTA の本文 (2018) は読めておらず未照合 | [PMC11197943](https://pmc.ncbi.nlm.nih.gov/articles/PMC11197943) |
| 同 以前の版の A1 | 尺骨だけの骨折 | 一致 (全文) | [PMC4666234](https://pmc.ncbi.nlm.nih.gov/articles/PMC4666234) |
| 同 見る人による違い | 型 (A・B・C) は κ 0.48〜0.76、群まで分けると 0.22〜0.48。C2 と A3 の違いは関節内の骨折線だけ | 一致 (全文) | [PMC8235642](https://pmc.ncbi.nlm.nih.gov/articles/PMC8235642) |
| 頸椎の椎間関節の損傷の AO Spine 分類 (F 型) | F1 はずれがなく 1 cm 未満かつ外側塊の 40% 未満、F2 は 1 cm 超・40% 超・ずれのどれか、F3 は椎弓根と椎弓板が折れた floating lateral mass、F4 は亜脱臼・乗り上げ・脱臼 | 一致 (全文)。原著 (Vaccaro 2016) は読めておらず未照合 | [PMC10958245](https://pmc.ncbi.nlm.nih.gov/articles/PMC10958245)、[PMC9972275](https://pmc.ncbi.nlm.nih.gov/articles/PMC9972275) |
| 同 両側の書き方 | 両側が同じ重さなら型のあとに BL、転位を伴えば C (F4 BL) | 検索の抜粋 | [PMC10943471](https://pmc.ncbi.nlm.nih.gov/articles/PMC10943471)、[PMC12440593](https://pmc.ncbi.nlm.nih.gov/articles/PMC12440593) |
| 同 重さと治療 | 189 人の回答で、重さの点は F1 20・F2 40・F3 50・F4 100 (中央値)。F1 は多くが安定、F3 は多くで手術が要る | 一致 (全文) | [PMC8057527](https://pmc.ncbi.nlm.nih.gov/articles/PMC8057527)、[PMC12882831](https://pmc.ncbi.nlm.nih.gov/articles/PMC12882831) |
| 開放骨折の Gustilo–Anderson 分類 | I は 1 cm 未満で単純、II は 1 cm 超で大きな軟部組織の傷みなし、IIIA は骨を覆える、IIIB は骨膜がはがれて骨が露出し皮弁などが要る、IIIC は修復の要る動脈の損傷。粉砕・分節・ひどい汚染は III 型 | 一致 (全文)。原著 (1976、1984) は読めておらず未照合 | [PMC9651069](https://pmc.ncbi.nlm.nih.gov/articles/PMC9651069)、[PMC11316159](https://pmc.ncbi.nlm.nih.gov/articles/PMC11316159) |
| 同 1 年以内の手術部位の感染 | 5.1・9.7・13.8・28.9・26.2% (6,042 件) | 一致 (全文) | [PMC12614385](https://pmc.ncbi.nlm.nih.gov/articles/PMC12614385) |
| 同 見る人による違い | 245 人で一致は 60% | 検索の抜粋 (60% は PMC10573661 の全文でも一致) | [PMC3462875](https://pmc.ncbi.nlm.nih.gov/articles/PMC3462875)、[PMC10573661](https://pmc.ncbi.nlm.nih.gov/articles/PMC10573661) |
| 同 デブリドマンのあとに決める | 洗浄と切除のあとの分類を使う | 一致 (全文。小児の総説) | [PMC10573661](https://pmc.ncbi.nlm.nih.gov/articles/PMC10573661) |
| 大腿骨遠位部骨折の AO/OTA 分類 (33、2018 年版) の B と C | B1 外側顆、B2 内側顆、B3 冠状面 (Hoffa)。C1 どちらも単純、C2 骨幹端の粉砕、C3 関節面の粉砕 | 一致 (全文)。AO/OTA の本文 (2018) は読めておらず未照合 | [PMC9748934](https://pmc.ncbi.nlm.nih.gov/articles/PMC9748934) |
| 同 A の内訳 | A1 裂離、A2 単純、A3 くさび形か粉砕 | A1 は一致 (全文)、A2・A3 は検索の抜粋 | [PMC10929273](https://pmc.ncbi.nlm.nih.gov/articles/PMC10929273)、[PMC12367591](https://pmc.ncbi.nlm.nih.gov/articles/PMC12367591) |
| 同 見る人による違い | 型で κ 0.76〜0.85、群で 0.64〜0.76 (評価者間)。骨幹部 (32) との区別で迷う | 一致 (全文) | [PMC6506935](https://pmc.ncbi.nlm.nih.gov/articles/PMC6506935) |
| 胸鎖関節脱臼の頻度 | 全脱臼の 1%、上肢の脱臼の 3%。前方は後方の 3 倍までとする報告がある | 一致 (全文) | [PMC6134883](https://pmc.ncbi.nlm.nih.gov/articles/PMC6134883) |
| 同 外傷センター 12 施設の 125 例 | 前方 35%、後方 65% | 一致 (全文)。上の行と逆で、施設の偏りによるとみられる | [PMC12520207](https://pmc.ncbi.nlm.nih.gov/articles/PMC12520207) |
| 後方脱臼の圧迫症状 | 飲み込みにくさ、息苦しさ、腕神経叢の圧迫 | 一致 (全文) | [PMC12520207](https://pmc.ncbi.nlm.nih.gov/articles/PMC12520207) |
| 鎖骨内側の成長軟骨が閉じる年齢 | 23〜25 歳ごろ。それまでは成長軟骨での骨折のほうが多い | 一致 (全文) | [PMC6134883](https://pmc.ncbi.nlm.nih.gov/articles/PMC6134883) |
| 後方脱臼の整復 | 全身麻酔、腕を外転・伸展して牽引、鉗子で鎖骨をつかむ。48 時間を超えると切開を考える。心臓血管・胸部外科の待機。鋼線は禁忌 | 一致 (全文) | [PMC3980158](https://pmc.ncbi.nlm.nih.gov/articles/PMC3980158) |
| 8 の字の腱移植 | 鎖骨の内側端と胸骨柄の孔に半腱様筋腱を 8 の字に通す | 一致 (全文)。孔の位置と数、腱の太さは推定 | [PMC3980158](https://pmc.ncbi.nlm.nih.gov/articles/PMC3980158) |
| 胸郭出口症候群のうち神経性の割合 | 90〜95% | 一致 (全文、2 つの総説)。70〜80% とする表もある | [PMC13681301](https://pmc.ncbi.nlm.nih.gov/articles/PMC13681301)、[PMC9984160](https://pmc.ncbi.nlm.nih.gov/articles/PMC9984160) |
| 同 押される場所と、押されやすい神経 | 斜角筋間・鎖骨と第1肋骨の間・小胸筋の下。下神経幹 (C8・T1) が典型 | 一致 (全文)。複数の幹が合わさるとする総説もある | [PMC13681301](https://pmc.ncbi.nlm.nih.gov/articles/PMC13681301) |
| 同 治療の効果 | 理学療法で 27〜59% が改善、手術で最大 90% | 一致 (全文)。術式の優劣の証拠はない | [PMC13681301](https://pmc.ncbi.nlm.nih.gov/articles/PMC13681301) |
| T1 神経根と第1肋骨 | 肋骨の下の面に沿って約 1 cm 走り、C8 と合わさる | 一致 (全文) | [PMC9861701](https://pmc.ncbi.nlm.nih.gov/articles/PMC9861701) |
| 翼状肩甲 (長胸神経麻痺) の肩甲骨の位置 | 内側・上へ寄り、下角が内側へ。副神経麻痺では外側へ寄る | 一致 (全文) | [PMC2684151](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684151) |
| 同 自然経過 | 半年〜2 年で自然に回復する割合が高い | 一致 (全文)。9〜12 か月で待つのをやめる施設もある | [PMC12047578](https://pmc.ncbi.nlm.nih.gov/articles/PMC12047578)、[PMC10382883](https://pmc.ncbi.nlm.nih.gov/articles/PMC10382883) (検索の抜粋) |
| 大胸筋移行術の成績 | 26 例で前方挙上 112° → 149° | 一致 (全文。元の症例集積は未照合) | [PMC11931423](https://pmc.ncbi.nlm.nih.gov/articles/PMC11931423) |
| 頸肋の Gruber 分類 | I 横突起をわずかに越える、II 第1肋骨に届かない、III 帯か軟骨でつながる、IV 骨でつながる | 総説の全文と一致。II と III の書き方が違う総説もある。Gruber の原著 (1869) は未照合 | [PMC13205449](https://pmc.ncbi.nlm.nih.gov/articles/PMC13205449)、[PMC9293487](https://pmc.ncbi.nlm.nih.gov/articles/PMC9293487) |
| 頸肋の頻度 | 一般の約 1%、胸郭出口症候群の 5〜30% | 一致 (全文)。1% と 5〜9%、1.1% と 29.5% | [PMC13205449](https://pmc.ncbi.nlm.nih.gov/articles/PMC13205449)、[PMC10648912](https://pmc.ncbi.nlm.nih.gov/articles/PMC10648912) |
| 頸肋切除の成績 | 第1肋骨を残した動脈型 10 例で 2 年後に再発なし。失敗は第1肋骨を切ると 24%、残すと 41% | 一致 (全文。後者の元の報告は未照合) | [PMC13231583](https://pmc.ncbi.nlm.nih.gov/articles/PMC13231583)、[PMC9293487](https://pmc.ncbi.nlm.nih.gov/articles/PMC9293487) |
| 橈骨神経麻痺の腱移行術の組み合わせ | 円回内筋 → 短橈側手根伸筋、橈側 (か尺側) 手根屈筋 → 総指伸筋、長掌筋 → 移した長母指伸筋。手首を先に縫う | 一致 (全文) | [PMC7458847](https://pmc.ncbi.nlm.nih.gov/articles/PMC7458847)、[PMC5920251](https://pmc.ncbi.nlm.nih.gov/articles/PMC5920251) |
| 同 成績 | 20 例で 6 か月までに握力と、手首・指の伸展の筋力が改善 | 一致 (全文) | [PMC5920251](https://pmc.ncbi.nlm.nih.gov/articles/PMC5920251) |
| 後骨間神経だけの麻痺 | 長橈側手根伸筋が残り、手首は橈側へ反る | 未照合 (教科書の一般的な記載) | |
| 僧帽筋麻痺の原因 | 首のリンパ節の生検・頸部郭清など、手術による副神経の損傷が多い | 一致 (全文) | [PMC7587927](https://pmc.ncbi.nlm.nih.gov/articles/PMC7587927/)、[PMC2684151](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684151/) |
| 同 肩甲骨のずれと、浮きがはっきりする動き | 外側へずれる (前鋸筋の麻痺は内側)。横へ上げると増える (前鋸筋の麻痺は前へ上げると増える) | 一致 (全文) | [PMC2684151](https://pmc.ncbi.nlm.nih.gov/articles/PMC2684151/)、[PMC6136329](https://pmc.ncbi.nlm.nih.gov/articles/PMC6136329/) |
| 同 上の角が下の角より外へ倒れる | — | 未照合 (教科書の一般的な記載) | |
| 同 神経の剥離・移植・縫合の時期 | 6〜12 か月以内 | 一致 (全文) | [PMC6136329](https://pmc.ncbi.nlm.nih.gov/articles/PMC6136329/) |
| Eden-Lange 変法の付け方 | 肩甲挙筋を肩甲棘の外側・小菱形筋を中央・大菱形筋を内側。肩甲挙筋は肩峰のうしろ外側の角から 5 cm 内側 | 一致 (全文) | [PMC11933890](https://pmc.ncbi.nlm.nih.gov/articles/PMC11933890/) |
| 同 成績 | 22 例。外転 71° → 118°、屈曲 102° → 150° | 一致 (全文。ほかの論文による引用) | [PMC11329012](https://pmc.ncbi.nlm.nih.gov/articles/PMC11329012/) |
| 足趾骨折の頻度 | 足の骨折でいちばん多い。母趾が足趾の骨折の約 38% | 一致 (全文) | [PMC13132624](https://pmc.ncbi.nlm.nih.gov/articles/PMC13132624/)、[PMC11231525](https://pmc.ncbi.nlm.nih.gov/articles/PMC11231525/) |
| 同 テープと硬い底の靴の期間 | 4〜6 週 (成人 4〜5 週とする報告もある) | 一致 (全文) | [PMC11231525](https://pmc.ncbi.nlm.nih.gov/articles/PMC11231525/)、[PMC13132624](https://pmc.ncbi.nlm.nih.gov/articles/PMC13132624/) |
| 母趾以外の趾を手術せずに治せる目安と、専門医へ紹介する目安 | ずれ 2 mm 未満・関節面 25% 未満。紹介は左右 10°・上下 20°・ねじれ 20° を超えるとき、ずれた関節内骨折 | 検索の抜粋 | [AFP 2016](https://www.aafp.org/afp/2016/0201/p183) |
| 母趾の骨折の固定期間と、専門医が治療する条件 | 少なくとも 4 週。不安定、関節面 25% 超、ずれた関節内骨折 | 検索の抜粋 | [AFP 2003](https://www.aafp.org/afp/2003/1215/p2413) |
| 母趾の基節骨骨折の鋼線 | ねじ切りのない鋼線を使う。スクリューの頭が出ると皮膚に当たる | 検索の抜粋 | [AO Surgery Reference](https://surgeryreference.aofoundation.org/orthopedic-trauma/adult-trauma/foot-phalanges/proximal-hallux-diaphyseal-and-extraarticular-fractures/k-wire-fixation) |
| 同 創外固定の 1 例で鋼線を抜いた時期 | 4 週 | 一致 (全文) | [PMC11231525](https://pmc.ncbi.nlm.nih.gov/articles/PMC11231525/) |
| ブロディ膿瘍の年齢・性別・症状・診断までの期間 | 407 例。年齢の中央値 17 歳、男女比 2.1:1、痛み 98%、腫れ 53%、84% は熱がない、約 12 週 | 一致 (全文。ほかの論文による引用) | [PMC13214491](https://pmc.ncbi.nlm.nih.gov/articles/PMC13214491/) |
| 同 原因の菌 | 黄色ブドウ球菌が最多、4 分の 1 は培養陰性 | 一致 (全文) | [PMC7359972](https://pmc.ncbi.nlm.nih.gov/articles/PMC7359972/) |
| 同 MRI のペナンブラサイン | T1 強調像で、膿を縁取る肉芽が明るい | 一致 (全文) | [PMC12301156](https://pmc.ncbi.nlm.nih.gov/articles/PMC12301156/) |
| 同 掻爬のあとの抗菌薬と再発 | 少なくとも 6 週。再発は約 15% | 一致 (全文) | [PMC11939123](https://pmc.ncbi.nlm.nih.gov/articles/PMC11939123/)、[PMC13214491](https://pmc.ncbi.nlm.nih.gov/articles/PMC13214491/) |
| Sprengel 変形の頻度と肩甲脊椎骨 | 肩甲骨の先天異常で最多。約 3 分の 1 で肩甲骨と頸椎がつながる。Klippel-Feil 症候群に伴いやすい | 一致 (全文) | [PMC11918566](https://pmc.ncbi.nlm.nih.gov/articles/PMC11918566/) |
| 同 Woodward 法の成績 | 18 例。外転は平均 48.3° 増、Cavendish 分類は 3.1 → 1.3。左右の肩甲棘が同じ高さになるまで下げて回す | 一致 (全文) | [PMC8692818](https://pmc.ncbi.nlm.nih.gov/articles/PMC8692818/) |
| 同 Woodward 法の合併症 | 腕神経叢の麻痺がいちばん重い。翼状肩甲、肥厚性瘢痕、上の角の再伸長 | 一致 (全文) | [PMC8692818](https://pmc.ncbi.nlm.nih.gov/articles/PMC8692818/) |
| 母指多指症の Wassel 分類 I〜VII 型 | 分かれる骨の高さで I〜VI 型、VII 型は三指節母指を伴う。I 型は幼児の X 線で II 型に見えることがある | 総説の全文と一致。原著 (Wassel 1969) は未照合 | [PMC3288491](https://pmc.ncbi.nlm.nih.gov/articles/PMC3288491/) |
| 同 頻度 | 出生 1000 人あたり 0.08〜1.4。IV 型が半分以上 | 一致 (全文) | [PMC11964377](https://pmc.ncbi.nlm.nih.gov/articles/PMC11964377/) |
| 同 IV 型の再建 | 骨膜・関節包・橈側側副靱帯・母指球の筋をひと続きの弁として起こして縫う。骨頭を整え、鋼線で留める | 一致 (全文) | [PMC3288491](https://pmc.ncbi.nlm.nih.gov/articles/PMC3288491/) |
| 同 ジグザグの型 (IV-D) | MP で開き IP で寄る。切除のあとも変形が残りやすい | 一致 (全文) | [PMC10360172](https://pmc.ncbi.nlm.nih.gov/articles/PMC10360172/) |
| 滑膜骨軟骨腫症の頻度と病期 | 膝に多く、男性に多い。Milgram 1 期: 滑膜の増殖、2 期: 遊離体の形成、3 期: 安定。病期は進み方の予測にはならない | 総説の全文と一致。原著 (Milgram 1977) は未照合 | [PMC12612800](https://pmc.ncbi.nlm.nih.gov/articles/PMC12612800/) |
| 同 膝の関節鏡手術のあとの再発 | 遊離体摘出だけ 31.4% (35 例中 11、平均 6.56 年)、滑膜切除も加えると 5.71% (35 例中 2、観察はもっと短い) | 一致 (全文) | [PMC12361623](https://pmc.ncbi.nlm.nih.gov/articles/PMC12361623/) |
| 転子部骨折の Evans–Jensen 分類 | ずれ・骨片の数・後外側と内側の支えで 5 型。1・2 型は安定、3〜5 型は不安定 | 分け方と安定性は全文と一致。型ごとの定義は一般的な知識で、原著 (Evans 1949、Jensen 1975) は未照合 | [PMC9057552](https://pmc.ncbi.nlm.nih.gov/articles/PMC9057552/)、[PMC11194626](https://pmc.ncbi.nlm.nih.gov/articles/PMC11194626/) |
| 同 見る人による違い | X 線で経験のある医師の間の κ 0.498。逆斜は Evans の II 型 | 一致 (全文) | [PMC9057552](https://pmc.ncbi.nlm.nih.gov/articles/PMC9057552/) |
| フォルクマン拘縮 傷みやすい筋 | 深指屈筋と長母指屈筋。Tsuge の軽症・中等症・重症は縮んだ筋の広がりで分ける | 一致 (全文)。Tsuge 1975 の原著は未照合 | [PMC10887438](https://pmc.ncbi.nlm.nih.gov/articles/PMC10887438/) |
| 同 手首の向きと指 | 手首を起こすと指が曲がったまま、曲げると指を伸ばせる | 一致 (全文) | [PMC10140789](https://pmc.ncbi.nlm.nih.gov/articles/PMC10140789/) |
| 屈筋起始部の前進術 | 手首と指が完全に伸びるまではがす。中等症 19 人で 78% が良好。腱の延長だけでは再発が多い | 一致 (全文) | [PMC10887438](https://pmc.ncbi.nlm.nih.gov/articles/PMC10887438/) |
| 同 筋をずらす量 | 15 mm | 推定 (図の指を伸ばすのに足りない腱の道のり約 14 mm から) | — |
| 前十字靱帯の再再建 失敗の原因 | けが 32%、技術 24%、生物学的 7%、組み合わせ 37% (460 膝)。技術の中では大腿骨の骨孔 80%、脛骨 37% | 一致 (全文) | [PMC3655411](https://pmc.ncbi.nlm.nih.gov/articles/PMC3655411/) |
| 同 2 回に分ける目安 | 骨孔の拡大 12〜14 mm 超、骨孔の重なり、感染・拘縮。骨を詰めて約 6 か月待つ | 一致 (全文)。13 mm (大腿骨)・16 mm (脛骨) とする総説もある | [PMC9596458](https://pmc.ncbi.nlm.nih.gov/articles/PMC9596458/)、[PMC12938237](https://pmc.ncbi.nlm.nih.gov/articles/PMC12938237/) |
| 同 成績と脛骨の傾き | 成功 70〜80%。後ろ下がりの傾き 12° 超で骨切りを考える | 一致 (全文) | [PMC12938237](https://pmc.ncbi.nlm.nih.gov/articles/PMC12938237/) |
| 同 古い骨孔の位置と太さ | もとの付着部より約 10 mm 前と上。最大の直径は大腿骨 11 mm、脛骨 13 mm | 推定 (図示のための例) | — |
| 脚長差 膝のまわりの成長 | 1 年に大腿骨遠位 9 mm、脛骨近位 6 mm (White-Menelaus 法)。1 年以上の成長が残っていること | 一致 (全文) | [PMC9166257](https://pmc.ncbi.nlm.nih.gov/articles/PMC9166257/) |
| 同 治療の目安 | 2 cm まで治療なし・中敷き、2〜5 cm は成長の抑制、5 cm 超は延長 | 2〜5 cm は一致 (全文)。ほかは検索の抜粋。延長を 4 cm からとする文献もある | [PMC11257069](https://pmc.ncbi.nlm.nih.gov/articles/PMC11257069/) |
| 経皮的骨端線成長抑制術 (PETS) | スクリューは 7.3 mm、ねじ山 32 mm。平行に入れるときは内外側 1/3 の境目を貫く。角度の変形 4% | 一致 (全文) | [PMC4619365](https://pmc.ncbi.nlm.nih.gov/articles/PMC4619365/)、[PMC11257069](https://pmc.ncbi.nlm.nih.gov/articles/PMC11257069/) |
| 同 差の大きさと縮まる量 | 30 mm → 5 mm (約 2 年)、大腿骨と脛骨の比 9 : 6 | 推定 (年 15 mm の概算に合わせた例) | — |
| 内反手 手の傾きと尺骨の曲がり | 第3中手骨と尺骨の角度 正面 61°・側面 42°、尺骨の曲がり 25°。手術後 7°。曲がりが 30° を超えれば骨切り。再発 53% | 一致 (全文、19 手) | [PMC2762182](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762182/) |
| 同 親指 | 無い 53%、痕跡 21%、小さい 21% | 一致 (全文) | [PMC2762182](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762182/) |
| 同 分類と全身の検査 | Bayne–Klug IV 型は橈骨の完全な欠損。血液・心臓などの合併を先に調べる | 一致 (全文)。Bayne と Klug の原著 (1987) は未照合 | [PMC13862561](https://pmc.ncbi.nlm.nih.gov/articles/PMC13862561/) |
| 同 尺骨の短さと欠ける手根骨 | 約 60 mm 短い。舟状骨と大菱形骨が無い | 推定 | — |
| 梨状筋症候群 頻度と検査 | 腰痛・下肢痛の 0.3〜6%。FAIR テスト (屈曲・内転・内旋) | 一致 (全文、総説) | [PMC8241586](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241586/) |
| 同 手術の合併症 | 28 研究。切開は大 1% 未満・小 8%、内視鏡 1% | 一致 (全文。もとの総説は未照合) | [PMC8241586](https://pmc.ncbi.nlm.nih.gov/articles/PMC8241586/) |
| 同 診断と手術の確かさ | 変異だけでは原因と言えない。手術が運動療法より優れるかは比べた研究がない | 一致 (全文、総説) | [PMC13781291](https://pmc.ncbi.nlm.nih.gov/articles/PMC13781291/) |
| 梨状筋の付着 | 仙骨の前面 (第2〜4仙骨孔の高さ) から大転子の先 | 一致 (全文) | [PMC9649478](https://pmc.ncbi.nlm.nih.gov/articles/PMC9649478/) |
| 同 筋の太さ・切ったあとの縮み | 厚さ 1.35 倍、25 mm | 推定 | — |
| クリッペル・ファイル症候群 Samartzis 分類の割合 | I 型 86.5%・II 型 6.7%・III 型 6.8% (718 人)。C2/3 が最多、C5/6 が続く | 一致 (全文)。Samartzis の原著 (2006) は未照合 | [PMC9209654](https://pmc.ncbi.nlm.nih.gov/articles/PMC9209654/) |
| 同 手術 | 18.5% が手術。約 7 割が後方。男性と不安定性が独立した因子で、型とは関係なし | 一致 (全文) | [PMC9209654](https://pmc.ncbi.nlm.nih.gov/articles/PMC9209654/) |
| 同 3 つの特徴 | そろわない例が多い (最大 50% は当てはまらない) | 一致 (全文) | [PMC4922059](https://pmc.ncbi.nlm.nih.gov/articles/PMC4922059/) |
| 同 隣接椎間障害と人工椎間板 | 癒合の上下が傷みやすい。人工椎間板は良かった例と失敗例の報告 | 一致 (全文、症例報告) | [PMC4365581](https://pmc.ncbi.nlm.nih.gov/articles/PMC4365581/)、[PMC3051126](https://pmc.ncbi.nlm.nih.gov/articles/PMC3051126/) |
| 同 癒合した椎間の高さ | 60% 減 | 推定 | — |
| 椎体の血管腫 頻度と画像 | 解剖の報告で大人の 11%。縦の骨梁が太くなり、polka dot sign・corduroy sign | 一致 (全文、総説) | [PMC11127296](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127296/) |
| 同 手術 | 椎弓切除の前のセメントで出血が約 50% 減る。病巣内切除と一塊切除で再発・生存は同じ (65 人)。部分切除だけでは 50% 再発 | 一致 (全文、総説。もとの研究は未照合) | [PMC11127296](https://pmc.ncbi.nlm.nih.gov/articles/PMC11127296/) |
| 同 放射線 | 40 Gy ほど | 検索の抜粋 | [PMC10132198](https://pmc.ncbi.nlm.nih.gov/articles/PMC10132198/) |
| 同 病変と骨梁の大きさ | 椎体の幅の 72% ほど、硬膜外 6 mm、骨梁の間隔 5 mm | 推定 | — |
| 小児の化膿性股関節炎 Kocher の 4 項目 | 38.5 ℃ 超・足をつけない・赤沈 40 超・白血球 12,000 超。1〜4 項目で 3・40・93・99% | 一致 (全文、総説)。Kocher の原著 (1999) は未照合 | [PMC10771295](https://pmc.ncbi.nlm.nih.gov/articles/PMC10771295/) |
| 同 治療 | 切開が標準。391 人の総説で成功率は同程度。穿刺洗浄は 195 人中 38 人で再手術。管は 1〜3 日 (2 週までの報告も) | 一致 (全文) | [PMC10771295](https://pmc.ncbi.nlm.nih.gov/articles/PMC10771295/) |
| 同 Kingella と予測の限界 | 熱や炎症の値が上がりにくく、項目での予測が効きにくい | 一致 (全文) | [PMC10974044](https://pmc.ncbi.nlm.nih.gov/articles/PMC10974044/) |
| 同 関節包のふくらみ | 前 約 9 mm、うしろ 約 4 mm | 推定 | — |
| 脊髄係留症候群 脊髄の下端 | 出生時 L3 ほど、大人で L1〜L2。L2 より下が低い | 一致 (全文) | [PMC13114283](https://pmc.ncbi.nlm.nih.gov/articles/PMC13114283/) |
| 同 太い終糸・低い円錐の目安 | 2 mm 以上・L3 の椎体かそれより下 | 一致 (全文) | [PMC8273781](https://pmc.ncbi.nlm.nih.gov/articles/PMC8273781/) ほか |
| 終糸の切離 成績 | 痛みと筋力は 60〜80% で改善、髄液もれ 5〜15% | 一致 (全文、総説) | [PMC13114283](https://pmc.ncbi.nlm.nih.gov/articles/PMC13114283/) |
| 同 小児 95 人 | 尿流動態の改善 48%、感覚・運動の改善 42%、合併症 12% (侵襲的な処置なし) | 一致 (全文) | [PMC9160100](https://pmc.ncbi.nlm.nih.gov/articles/PMC9160100/) |
| 同 終糸の太さと切ったあとのすき間 | 正常 1.2 mm・係留 3 mm、すき間 9 mm | 推定 | — |
| 腱滑膜巨細胞腫 (びまん型) の頻度 | 100 万人年に 4〜8.4 人、30 代が最多 | 一致 (全文) | [PMC12783994](https://pmc.ncbi.nlm.nih.gov/articles/PMC12783994/) |
| 同 MRI | T1・T2 で低信号、グラジエントエコーで blooming | 一致 (全文) | [PMC12783994](https://pmc.ncbi.nlm.nih.gov/articles/PMC12783994/)・[PMC12898229](https://pmc.ncbi.nlm.nih.gov/articles/PMC12898229/) |
| びまん型の滑膜切除 再発 | 関節鏡は切開の 1.56 倍 (16 研究、1143 人) | 一致 (全文) | [PMC8667987](https://pmc.ncbi.nlm.nih.gov/articles/PMC8667987/) |
| 同 前は関節鏡・うしろは切開 | 9% (関節鏡だけ 62%、切開だけ 64%)。別の報告では全部切開が最も少なく、結果は割れる | 一致 (全文、総説) | [PMC7336191](https://pmc.ncbi.nlm.nih.gov/articles/PMC7336191/) |
| ペキシダルチニブ | 奏効 39%、偽薬 0%。肝障害 | 一致 (全文、総説) | [PMC12783994](https://pmc.ncbi.nlm.nih.gov/articles/PMC12783994/) |
| 同 かたまりの数・大きさ・位置 | — | 推定 | — |
| 恥骨結合炎 画像 | 骨髄の浮腫・不整・硬化・びらん。無症状の選手にも見られる | 一致 (全文、総説) | [PMC13607891](https://pmc.ncbi.nlm.nih.gov/articles/PMC13607891/) |
| 同 フラミンゴ撮影の境目 | 2 mm 超 (選手の固定術の報告)、5 mm 超 (ほかの報告)。定まっていない | 一致 (全文、総説) | [PMC13607891](https://pmc.ncbi.nlm.nih.gov/articles/PMC13607891/) |
| 同 掻爬 | 25 人中 18 人 (72%) が平均 5.6 か月で競技に復帰 | 一致 (全文、総説) | [PMC3719975](https://pmc.ncbi.nlm.nih.gov/articles/PMC3719975/) |
| 同 固定術 | 7 人中 7 人が復帰 | 一致 (全文、総説)。原著は未照合 | [PMC13607891](https://pmc.ncbi.nlm.nih.gov/articles/PMC13607891/) |
| 同 浮腫の広がり・線維軟骨の大きさ | 25 mm ほどまで | 推定 | — |
| 痛風結節 頻度 | 痛風の人の 12〜35%。10 年を超えて多い。第1 MTP 関節が最多 | 一致 (全文、症例報告の緒言) | [PMC9528853](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528853/)・[PMC5671880](https://pmc.ncbi.nlm.nih.gov/articles/PMC5671880/) |
| 同 尿酸の目標 | 6 mg/dL 未満、結節があれば 5 未満 | 一致 (全文)。ACR・EULAR の原文は未照合 | [PMC13171555](https://pmc.ncbi.nlm.nih.gov/articles/PMC13171555/) |
| 同 摘出の適応 | 機能の障害・治らない傷・強い痛み・1.5 cm 超の結節 | 一致 (全文) | [PMC13171555](https://pmc.ncbi.nlm.nih.gov/articles/PMC13171555/) |
| 同 軟骨の傷みが半分を超えたら固定術 | 結節を取るだけでは足りない | 一致 (全文、症例報告の考察) | [PMC11981492](https://pmc.ncbi.nlm.nih.gov/articles/PMC11981492/) |
| 同 打ち抜き像・関節のすき間が遅くまで保たれる | — | 打ち抜き像は検索の抜粋。すき間は一般的な知識 | [PMC11981492](https://pmc.ncbi.nlm.nih.gov/articles/PMC11981492/) |
| 同 結節の大きさと削れの深さ | 約 25 mm、骨頭 6 mm・基節骨 3 mm | 推定 | — |
| 上腕骨の髄内釘とプレート 骨癒合・肩の合併症・再手術 | 骨癒合は差なし。肩のインピンジメントと動きの制限、再手術は釘で多い | 一致 (全文) | [PMC4602489](https://pmc.ncbi.nlm.nih.gov/articles/PMC4602489/) |
| 同 橈骨神経麻痺 | 釘はプレートの 0.48 倍 (26 研究、1674 人)。差がないとする総説もある | 一致 (全文) | [PMC11514719](https://pmc.ncbi.nlm.nih.gov/articles/PMC11514719/)・[PMC4602489](https://pmc.ncbi.nlm.nih.gov/articles/PMC4602489/) |
| 同 神経を傷つけうる操作 | 整復・リーミング・遠位の横止め | 一致 (全文) | [PMC12610463](https://pmc.ncbi.nlm.nih.gov/articles/PMC12610463/) |
| 同 釘とスクリューの寸法 | 上 9.2 mm・骨幹 7 mm、長さ 約 24 cm | 推定 | — |
| 化膿性の肘頭滑液包炎 原因菌・発熱 | 黄色ブドウ球菌が 64% (要旨)・69% (培養した 84 人)。発熱は 14% | 一致 (全文、手術した 91 人) | [PMC11110802](https://pmc.ncbi.nlm.nih.gov/articles/PMC11110802/) |
| 同 穿刺せずに抗菌薬 | 88% が穿刺・入院・手術なしで治った。穿刺は慢性の瘻孔の危険がある | 一致 (全文) | [PMC8766900](https://pmc.ncbi.nlm.nih.gov/articles/PMC8766900/) |
| 同 摘出の適応・1 期的な手術・喫煙 | 治らない感染・瘻孔・膿瘍など。1 期のほうが創が開きにくい。喫煙で失敗が増える | 一致 (全文、一部は引用) | [PMC11110802](https://pmc.ncbi.nlm.nih.gov/articles/PMC11110802/) |
| 同 滑液包の大きさ | 約 28 × 40 × 21 mm | 推定 | — |

## 作者が確認した推定値

文献だけでは決められず、Issue で作者に見てもらい、違和感なしとされたもの。画面には引き続き「推定値」と出す。

- #29 (2026-12-22): 外側塊スクリューの向き (外側 25°・頭側 40°)、高度分離すべり症の L5 の前傾 24°・骨盤の後傾 16°、S2AI スクリューの長さ 85 mm、L4 スクリューの太さ約 5 mm、CBT スクリューの太さ 4.5 mm・長さ 32 mm
