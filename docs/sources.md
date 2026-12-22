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
| 腰部脊柱管狭窄症の水平断の見方 | 硬膜管の形と髄液の残り、外側陥凹は別に見る。黄色靱帯の肥厚は外側陥凹狭窄の原因の一つ | 一致 (全文) | [PMC8784199](https://pmc.ncbi.nlm.nih.gov/articles/PMC8784199), [PMC9750091](https://pmc.ncbi.nlm.nih.gov/articles/PMC9750091) |
| 椎弓根の水平面での角度 | L3 12–19°、L4 16–20°、L5 23–32° | 一致 (全文。先行研究の範囲。この論文の対照群は 13°・15°・21°)。**図の軌道も修正** (L4 で 40° 近く寝ていたのを、この範囲を超えないようにした) | [PMC9121163](https://pmc.ncbi.nlm.nih.gov/articles/PMC9121163) |
| スクリュー逸脱の分類 (Gertzbein-Robbins) | A なし、B < 2 mm、C < 4 mm、D < 6 mm、E ≥ 6 mm。A・B は許容範囲 | 一致 (全文) | [PMC7398380](https://pmc.ncbi.nlm.nih.gov/articles/PMC7398380) |
| S1 椎弓根スクリュー | 内側 23–35°、長さ 37–51 mm (図の軌道) | **図を修正** (40° を超えていたのを 34°・41 mm に。全文) | [PMC6286901](https://pmc.ncbi.nlm.nih.gov/articles/PMC6286901), [PMC10476810](https://pmc.ncbi.nlm.nih.gov/articles/PMC10476810) |
| S2AI スクリュー | S1・S2 の後仙骨孔の間から外側 40° ほど、坐骨切痕のすぐ上を通る。腸骨スクリューより出っ張りにくい | 一致 (全文。日本人の計測では外側 47°、長さ 103–108 mm。図の軌道は外側 43°・85 mm) | [PMC10477215](https://pmc.ncbi.nlm.nih.gov/articles/PMC10477215), [PMC9747211](https://pmc.ncbi.nlm.nih.gov/articles/PMC9747211) |
| 胸椎・頸椎の椎弓根の水平面での角度 | T1 34°、T3 20°、T5 16°、T8 14°、T10 12°、T12 9°。C3–C6 約 45°、C7 33° (図の軌道) | おおむね一致 (全文。図は T1 38°、T5 20°、T10 18°、C3–C6 39–48°、C7 30°) | [PMC8119906](https://pmc.ncbi.nlm.nih.gov/articles/PMC8119906), [PMC7246229](https://pmc.ncbi.nlm.nih.gov/articles/PMC7246229) |
| 大腿骨の頸体角 | 約 127° (計測の目安) | 一致 (全文。CT で 127.3 ± 5.4°。このモデルは 130°) | [PMC9464406](https://pmc.ncbi.nlm.nih.gov/articles/PMC9464406) |
| 転子部骨折の髄内釘 | 刺入点は大転子の頂部かすこし内側、TAD は 25 mm 未満を目安 | 一致 (全文。30 mm 前後を境とする報告もある (検索の抜粋)。図の TAD は 20 mm)。骨折の形と内側の支えについての要点は一般的な知識で、未照合 | [PMC12348001](https://pmc.ncbi.nlm.nih.gov/articles/PMC12348001), [PMC5579311](https://pmc.ncbi.nlm.nih.gov/articles/PMC5579311) |
| 頸部骨折のスクリュー固定 | 転位の少ない骨折に 3 本を逆三角形に、間隔を広くとる。上後方の 1 本は頸部の後ろの皮質を破りやすい | 一致 (全文)。Garden 分類、骨頭の血流、人工骨頭の手順についての要点は一般的な知識で、未照合 | [PMC10069476](https://pmc.ncbi.nlm.nih.gov/articles/PMC10069476) |
| 変形性股関節症 | 関節裂隙の最小の幅が 2 mm 以下だと股関節の痛みと関連する | 一致 (全文)。日本で寛骨臼形成不全に続くものが多いこと、X 線像の所見は一般的な知識で、未照合 | [PMC3268372](https://pmc.ncbi.nlm.nih.gov/articles/PMC3268372) |
| 人工股関節のカップ | 外転角 40 ± 10°・前捻角 15 ± 10° (Lewinnek)。この範囲でも脱臼は起こる | 一致 (範囲とその根拠の弱さ、X 線像での角度の定義は全文。脱臼した 206 例の 58% が範囲内だったことは検索の抜粋) | [PMC9257731](https://pmc.ncbi.nlm.nih.gov/articles/PMC9257731), [PMC4709312](https://pmc.ncbi.nlm.nih.gov/articles/PMC4709312) |
| 大腿骨骨幹部骨折 | 近位骨片は屈曲・外転・外旋し、遠位は引き上げられて短縮する。同側の頸部骨折を 2〜6% に合併し、見逃されやすい | 一致 (全文)。ただし骨片の向きの記載は転子下骨折の総説で、骨幹の中ほどでは近位骨片のずれは小さくなりうる。出血についての要点は一般的な知識で、未照合 | [PMC8022017](https://pmc.ncbi.nlm.nih.gov/articles/PMC8022017), [PMC3666926](https://pmc.ncbi.nlm.nih.gov/articles/PMC3666926) |
| 大腿骨の順行性髄内釘 | 成人の標準的な治療。健側と 15° を超える回旋の差は回旋変形とされることが多い。釘の弯曲が骨と合わないことがある | 一致 (全文)。先端が遠位の前方の皮質に当たることは検索の抜粋で確かめた | [PMC7944689](https://pmc.ncbi.nlm.nih.gov/articles/PMC7944689), [PMC5037632](https://pmc.ncbi.nlm.nih.gov/articles/PMC5037632) |
| 下肢のアライメント | HKA は健常成人で 180° に近い (立位。男性 178.5 ± 2.9°、女性 180.1 ± 2.3°)。このモデルは臥位で約 182° | 一致 (全文)。内反が強いほど内側型の変形性膝関節症が進みやすいことは一般的な知識で、未照合 | [PMC4017250](https://pmc.ncbi.nlm.nih.gov/articles/PMC4017250) |
| 高位脛骨骨切り術 (内側開大式) | 荷重線の目標は内側縁から約 62%。骨切りは腓骨頭の先端の近くへ向け、外側の皮質を 5〜10 mm 残す。外側の支点の骨折は矯正の誤差や成績不良と関係する | 一致 (全文)。開始点は文献では関節面の 35〜40 mm 下で、図は 35 mm。適応 (活動性が高く内側だけの病変) は一般的な知識で、未照合 | [PMC9377135](https://pmc.ncbi.nlm.nih.gov/articles/PMC9377135), [PMC7923465](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923465), [PMC9703515](https://pmc.ncbi.nlm.nih.gov/articles/PMC9703515) |
| 寛骨臼形成不全 | LCE 角は 25〜40° が正常の目安。20° 未満は症状と変形性股関節症の危険が高い。20〜25° は境界域 | 一致 (全文)。18〜25° を境界域とする論文もある | [PMC7382803](https://pmc.ncbi.nlm.nih.gov/articles/PMC7382803), [PMC6090197](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090197), [PMC8113971](https://pmc.ncbi.nlm.nih.gov/articles/PMC8113971) |
| 寛骨臼周囲骨切り術 | 坐骨・恥骨・腸骨・後柱を切り、後柱の後ろを残す。Y 軟骨が閉じてから行う。40 歳未満で変性が軽い股関節の温存率は 10 年 91%、20 年 68% | 一致 (全文。温存率は総説が引いたメタ解析の値)。骨切りの線は平面で近似したもの | [PMC6090197](https://pmc.ncbi.nlm.nih.gov/articles/PMC6090197), [PMC9604972](https://pmc.ncbi.nlm.nih.gov/articles/PMC9604972) |
| 上腕骨近位端骨折 | 骨折全体の 5〜6%、高齢者で 3 番目に多い。ProFHER 試験では多くの患者で手術の成績が上回らなかった | 一致 (全文。ProFHER は総説の記述)。腱板・大胸筋に引かれる向きは一般的な説明で、個別には未照合 | [PMC10312335](https://pmc.ncbi.nlm.nih.gov/articles/PMC10312335), [PMC9950668](https://pmc.ncbi.nlm.nih.gov/articles/PMC9950668) |
| 上腕骨近位端骨折のプレート固定 | 結節間溝の 5〜10 mm 外側、大結節の先端の 15〜20 mm 下。calcar スクリューは内反の再発を減らす。関節内への突出 5〜20%、骨頭壊死 4〜33% | 一致 (全文) | [PMC5858203](https://pmc.ncbi.nlm.nih.gov/articles/PMC5858203), [PMC5613450](https://pmc.ncbi.nlm.nih.gov/articles/PMC5613450), [PMC9617439](https://pmc.ncbi.nlm.nih.gov/articles/PMC9617439) |
| 橈骨遠位端骨折 | 高齢者の骨折の最大 18%、小児の約 25%。尺側傾斜 22 ± 3°、掌側傾斜 11 ± 5°、尺骨の長さの差 0.7 ± 1.5 mm が正常 | 一致 (全文)。短縮で尺側に負担がかかることは一般的な説明で、個別には未照合 | [PMC3345129](https://pmc.ncbi.nlm.nih.gov/articles/PMC3345129), [PMC9038308](https://pmc.ncbi.nlm.nih.gov/articles/PMC9038308), [PMC3581353](https://pmc.ncbi.nlm.nih.gov/articles/PMC3581353) |
| 掌側プレート固定 | watershed line より近位に置く。遠位に出ると屈筋腱の断裂。背側の皮質を貫かない。65〜70 歳を超えると X 線の値と成績は必ずしも相関しない | 一致 (全文・抄録) | [PMC3828490](https://pmc.ncbi.nlm.nih.gov/articles/PMC3828490), [PMC4444936](https://pmc.ncbi.nlm.nih.gov/articles/PMC4444936), [PMC5137656](https://pmc.ncbi.nlm.nih.gov/articles/PMC5137656) |
| 腱板断裂性関節症 | 広範囲の腱板断裂・上腕骨の上方移動・関節の変形。偽性麻痺 (全文)。AHD の下限 6〜7 mm、浜田分類のグレード 1 は 6 mm 以上、2 は 5 mm 以下 (検索抜粋) | 一致。図は 6 mm → 2 mm | [PMC2981774](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981774), [PMC7846679](https://pmc.ncbi.nlm.nih.gov/articles/PMC7846679), [Clin Orthop Relat Res 2017](https://link.springer.com/article/10.1007/s11999-017-5340-7) |
| 反転型人工肩関節 | 回転中心の内側化で三角筋のてこの腕が伸び、上腕骨の下降で張りが戻る。ノッチングは頸体角 155° で 16.8%、135° で 2.8% (文献により 4.6〜96%)。初回 363 例の合併症 12.6% (不安定性 3.3%、上腕骨側 2.8%、関節窩側 2.5%、感染 2.2%) | 一致 (全文) | [PMC11546102](https://pmc.ncbi.nlm.nih.gov/articles/PMC11546102), [PMC8949196](https://pmc.ncbi.nlm.nih.gov/articles/PMC8949196), [PMC2981774](https://pmc.ncbi.nlm.nih.gov/articles/PMC2981774) |
| 外反母趾の頻度と基準 | 18〜65 歳の 23%、65 歳超の 35.7%。正常は HVA 15° 未満・IMA 9° 未満、中等度は HVA 20〜40°・IMA 11〜16° (図は 33°・12°)。女性、狭い靴、家族歴が関係する | 一致 (全文) | [PMC8696753](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696753) |
| 外反母趾の手術 | 軽度は遠位、中等度以上は近位の骨切り ± 軟部組織の手技。スカーフ骨切り術の 10 年の追跡で HVA が 20° を超える再発が 30% | 一致 (全文)。MTP 関節の外側の軟部組織を緩めるという具体的な内容は未照合 | [PMC8696753](https://pmc.ncbi.nlm.nih.gov/articles/PMC8696753) |
| 踵骨骨折 | 足根骨で最も多い骨折、全骨折の 1〜2%、約 75% が後距踵関節面に及ぶ。多くは転落による。Böhler 角の正常 25〜40° (20〜40° とする文献もある) | 一致 (全文) | [PMC8564939](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564939), [PMC7923822](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923822) |
| 踵骨骨折後の Böhler 角 | 手術前の平均は Sanders II 型 11.6°、III 型 1.9°、IV 型 −5° (図は約 1°) | 図は平均より小さめ (全文) | [PMC7923822](https://pmc.ncbi.nlm.nih.gov/articles/PMC7923822) |
| 踵骨骨折の手術 | L 字形の外側切開で創合併症 最大 37%・感染 最大 20% (全文)。UK HeFT は手術の利点を示さず、合併症と再手術が多い (検索抜粋)。手術が有利とするメタ解析もある | 一致。載距突起の骨片が距骨に付いて残ることは未照合 | [PMC8564939](https://pmc.ncbi.nlm.nih.gov/articles/PMC8564939), [PMC4109620](https://pmc.ncbi.nlm.nih.gov/articles/PMC4109620), [PMC9152199](https://pmc.ncbi.nlm.nih.gov/articles/PMC9152199) |
| 舟状骨骨折 | 手根骨骨折の約 60%。70〜80% が腰部。見逃して治療されないと最大 12% が癒合しない。humpback 変形は掌側皮質の短縮による | 一致 (全文) | [PMC4405116](https://pmc.ncbi.nlm.nih.gov/articles/PMC4405116) |
| 舟状骨の血流 | 主に遠位から逆行性に入り、近位の骨片の壊死が多い | 一致 (検索抜粋と、近位の壊死の割合は全文) | [PMC4405116](https://pmc.ncbi.nlm.nih.gov/articles/PMC4405116), [PMC2780658](https://pmc.ncbi.nlm.nih.gov/articles/PMC2780658) |
| 舟状骨のスクリュー固定 | 屍体で、中央に通すと端に寄せたときより 43% 硬い (12.7 対 8.9 N/mm)。ずれ 2 mm 以下ならまずギプス (SWIFFT、439 例、1 年の PRWE に差なし) | 一致 (検索抜粋)。ねじの間隔の差で圧迫される仕組みは未照合 | [Orthobullets の抄録 12533575](https://orthobullets.com/evidence/12533575), [PubMed 32771106](https://pubmed.ncbi.nlm.nih.gov/32771106/) |
| 鎖骨骨幹部骨折 | 成人の骨折の 5〜10%、その 70〜80% が中央 1/3。手術の絶対適応は開放骨折・floating shoulder・神経血管損傷。9 か月の非癒合は保存 11%、手術 0.8% (Clavicle Trial) | 一致 (頻度と適応は全文、非癒合は検索抜粋) | [PMC9709498](https://pmc.ncbi.nlm.nih.gov/articles/PMC9709498), [PubMed 28816894](https://pubmed.ncbi.nlm.nih.gov/28816894/) |
| 鎖骨骨幹部骨折のずれ | 内側の骨片は胸鎖乳突筋で上へ、外側の骨片は肩の重みで下へ・前へ回る | 一致 (総説の検索抜粋) | [Orthop Res Rev (S340538)](https://www.tandfonline.com/doi/abs/10.2147/ORR.S340538) |
| 鎖骨のプレート固定 | 上面と前下面のどちらも安全で有効。上から下へのスクリューでは鎖骨下静脈などに注意 | 一致 (上面と前下面の比較は抄録、血管は検索抜粋)。抜去の頻度は未照合 | [PMC5536688](https://pmc.ncbi.nlm.nih.gov/articles/PMC5536688), [Sci Rep 2021](https://www.nature.com/articles/s41598-021-01625-4) |
| 脛骨高原骨折 | 188 件の CT で Schatzker II 型が 74 件 (39%)、陥没は平均 7.85 mm。103 例の MRI で外側半月板の大きな断裂 81% | 一致 (全文) | [PMC5002333](https://pmc.ncbi.nlm.nih.gov/articles/PMC5002333), [PMC5367528](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367528) |
| 脛骨高原骨折のプレート固定 | 関節面を持ち上げて骨を詰め、関節面の下に並べたスクリューと外側のロッキングプレートで支える。部分荷重 6 週、全荷重 10 週 | 一致 (全文。荷重の時期は 24 例の報告の値) | [PMC5474413](https://pmc.ncbi.nlm.nih.gov/articles/PMC5474413), [PMC5367528](https://pmc.ncbi.nlm.nih.gov/articles/PMC5367528) |
| 脛骨骨幹部骨折 | 15% 以上が開放骨折。コンパートメント症候群は 3〜11.5% で、若い人に多い。足趾の他動的な伸展での痛みが早い徴候 | 一致 (全文)。骨片のずれの向きは図示のために決めたもので、出典はない | [PMC9969004](https://pmc.ncbi.nlm.nih.gov/articles/PMC9969004), [PMC6958679](https://pmc.ncbi.nlm.nih.gov/articles/PMC6958679), [PMC4676866](https://pmc.ncbi.nlm.nih.gov/articles/PMC4676866), [PMC10425000](https://pmc.ncbi.nlm.nih.gov/articles/PMC10425000) |
| 脛骨の髄内釘 | 転位のある骨幹部骨折の標準的な治療。刺入点は関節面の前縁で、外側顆間結節のすぐ内側。術後に膝の前の痛みが多い | 一致 (全文) | [PMC4676866](https://pmc.ncbi.nlm.nih.gov/articles/PMC4676866) |
| 変形性膝関節症 | 内反は内側の変形性膝関節症の進行の危険因子。狭小化は荷重位の X 線で見る。運動療法と減量が治療の基本 | 内反と進行は一致 (全文)。X 線と治療は検索の抜粋だけで確認 (本文は未照合) | [PMC9945354](https://pmc.ncbi.nlm.nih.gov/articles/PMC9945354), [AAFP 2018](https://www.aafp.org/pubs/afp/issues/2018/0415/p523.html), [AAFP 2021](https://www.aafp.org/pubs/afp/issues/2021/0115/p120.html) |
| 人工膝関節全置換術 | 機械的アライメント法は部品を機能軸に直角に置く。キネマティックアライメント法との満足度の差は示されていない。10〜20% が不満足 | 一致 (全文)。骨切りの厚さは図示のために決めた値 | [PMC11267171](https://pmc.ncbi.nlm.nih.gov/articles/PMC11267171), [PMC12487995](https://pmc.ncbi.nlm.nih.gov/articles/PMC12487995), [PMC12590092](https://pmc.ncbi.nlm.nih.gov/articles/PMC12590092) |
| 足関節両果骨折 | 回外・外旋型 (Weber B) が最多で最大 80%。内側の関節裂隙が 4 mm を超えると三角靱帯の断裂を疑う。距骨の外側へのずれで接触面積が減り、圧が上がる | 一致 (全文)。4 mm の精度には異論もある。ずれの量は図示のために決めた値 | [PMC3535131](https://pmc.ncbi.nlm.nih.gov/articles/PMC3535131), [PMC5994620](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994620), [PMC8152440](https://pmc.ncbi.nlm.nih.gov/articles/PMC8152440) |
| 足関節骨折の骨接合 | 外果はラグスクリューと中和プレート、内果は平行な 2 本のスクリュー。固定後にフックテスト | 一致 (全文) | [PMC5994620](https://pmc.ncbi.nlm.nih.gov/articles/PMC5994620) |
| 仙骨骨折の部位と神経損傷 | Denis I 6%・II 28%・III 56%。後の CT の研究では 1.9%・5.8%・8.6% | 一致 (前者は全文の総説、後者は検索抜粋)。骨折線は仙骨孔を通る形にした。ずれの量は推定 | [PMC7265089](https://pmc.ncbi.nlm.nih.gov/articles/PMC7265089), [Washington Univ.](https://profiles.wustl.edu/en/publications/relationship-of-sacral-fractures-to-nerve-injury-is-the-denis-cla/) |
| 腸骨仙骨スクリュー | 位置の不良は最大 17%。仙骨翼の前の L5 神経根を傷つけうる。上位仙骨の変異は 41% (104 例) で、安全な通り道が狭くなる | 一致 (全文)。S1 スクリューの位置は骨の余裕から計算 (軸から骨の表面まで 6 mm) | [PMC6879436](https://pmc.ncbi.nlm.nih.gov/articles/PMC6879436), [PMC6221427](https://pmc.ncbi.nlm.nih.gov/articles/PMC6221427) |
| 恥骨結合のプレート固定 | 127 例中 95 例 (75%) で緩み・折損、再手術は 1 例 | 一致 (全文の論文の引用)。循環の破綻への対応を先にすることは一般的な知識で、未照合 | [PMC10030392](https://pmc.ncbi.nlm.nih.gov/articles/PMC10030392) |
| 硬膜外血腫の除去 | 12 時間以内の手術・術前の ASIA・ワルファリンが成績と関係 (181 研究、295 例のレビュー)。2024 年の後ろ向き研究では時間との関連なし、術式は片側椎弓切除 73%・椎弓切除 19%・開窓 8% | 一致 (どちらも検索抜粋)。術後の後弯は一般的な知識で、未照合 | [Neurosurg Rev 2022](https://link.springer.com/10.1007/s10143-022-01914-0), [Acta Neurochir 2024](https://link.springer.com/10.1007/s00701-024-06169-w) |

## 作者が確認した推定値

文献だけでは決められず、Issue で作者に見てもらい、違和感なしとされたもの。画面には引き続き「推定値」と出す。

- #29 (2026-12-22): 外側塊スクリューの向き (外側 25°・頭側 40°)、高度分離すべり症の L5 の前傾 24°・骨盤の後傾 16°、S2AI スクリューの長さ 85 mm、L4 スクリューの太さ約 5 mm、CBT スクリューの太さ 4.5 mm・長さ 32 mm
