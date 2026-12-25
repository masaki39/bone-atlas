"""BodyParts3D の要素ファイル (FJxxxx) と bone-atlas の骨 ID の対応表。

FJ 番号は partof_element_parts.txt (BodyParts3D 4.0, part_of ツリー) から引いたもの。
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Bone:
    id: str
    fj: str  # 複数の要素をまとめるときは空白で区切る
    fma: str
    name_en: str
    name_ja: str
    group: str
    side: str | None = None  # "R" / "L" / None


_VERTEBRAE = [
    # id, FJ, FMA, en, ja
    ("C1", "FJ3176", "FMA12519", "Atlas", "環椎"),
    ("C2", "FJ3177", "FMA12520", "Axis", "軸椎"),
    ("C3", "FJ3161", "FMA12521", "Third cervical vertebra", "第3頸椎"),
    ("C4", "FJ3164", "FMA12522", "Fourth cervical vertebra", "第4頸椎"),
    ("C5", "FJ3167", "FMA12523", "Fifth cervical vertebra", "第5頸椎"),
    ("C6", "FJ3170", "FMA12524", "Sixth cervical vertebra", "第6頸椎"),
    ("C7", "FJ3172", "FMA12525", "Seventh cervical vertebra", "第7頸椎"),
    ("T1", "FJ3158", "FMA9165", "First thoracic vertebra", "第1胸椎"),
    ("T2", "FJ3160", "FMA9187", "Second thoracic vertebra", "第2胸椎"),
    ("T3", "FJ3163", "FMA9209", "Third thoracic vertebra", "第3胸椎"),
    ("T4", "FJ3166", "FMA9248", "Fourth thoracic vertebra", "第4胸椎"),
    ("T5", "FJ3169", "FMA9922", "Fifth thoracic vertebra", "第5胸椎"),
    ("T6", "FJ3171", "FMA9945", "Sixth thoracic vertebra", "第6胸椎"),
    ("T7", "FJ3173", "FMA9968", "Seventh thoracic vertebra", "第7胸椎"),
    ("T8", "FJ3174", "FMA9991", "Eighth thoracic vertebra", "第8胸椎"),
    ("T9", "FJ3175", "FMA10014", "Ninth thoracic vertebra", "第9胸椎"),
    ("T10", "FJ3154", "FMA10037", "Tenth thoracic vertebra", "第10胸椎"),
    ("T11", "FJ3155", "FMA10059", "Eleventh thoracic vertebra", "第11胸椎"),
    ("T12", "FJ3156", "FMA10081", "Twelfth thoracic vertebra", "第12胸椎"),
    ("L1", "FJ3157", "FMA13072", "First lumbar vertebra", "第1腰椎"),
    ("L2", "FJ3159", "FMA13073", "Second lumbar vertebra", "第2腰椎"),
    ("L3", "FJ3162", "FMA13074", "Third lumbar vertebra", "第3腰椎"),
    ("L4", "FJ3165", "FMA13075", "Fourth lumbar vertebra", "第4腰椎"),
    ("L5", "FJ3168", "FMA13076", "Fifth lumbar vertebra", "第5腰椎"),
]

VERTEBRA_IDS = [v[0] for v in _VERTEBRAE]


def _vertebra_group(vid: str) -> str:
    return {"C": "cervical", "T": "thoracic", "L": "lumbar"}[vid[0]]


# 足。趾は節骨をまとめて 1 つにする。(ID, 右の FJ, 左の FJ, 右の FMA, 左の FMA, 英語, 日本語)
_FOOT = [
    ("talus", "FJ3385", "FJ3280", "FMA24482", "FMA24483", "talus", "距骨"),
    ("calcaneus", "FJ3360", "FJ3256", "FMA24497", "FMA24498", "calcaneus", "踵骨"),
    ("navicular", "FJ3308", "FJ3307", "FMA24500", "FMA24501", "navicular", "舟状骨"),
    ("cuboid", "FJ3364", "FJ3258", "FMA24528", "FMA24529", "cuboid", "立方骨"),
    ("cuneiform1", "FJ3377", "FJ3271", "FMA24521", "FMA24522", "medial cuneiform", "内側楔状骨"),
    ("cuneiform2", "FJ3370", "FJ3264", "FMA24523", "FMA24524", "intermediate cuneiform", "中間楔状骨"),
    ("cuneiform3", "FJ3373", "FJ3267", "FMA24525", "FMA24526", "lateral cuneiform", "外側楔状骨"),
    ("metatarsal1", "FJ3351", "FJ3241", "FMA24507", "FMA24508", "first metatarsal", "第1中足骨"),
    ("metatarsal2", "FJ3353", "FJ3244", "FMA24509", "FMA24510", "second metatarsal", "第2中足骨"),
    ("metatarsal3", "FJ3355", "FJ3247", "FMA24511", "FMA24512", "third metatarsal", "第3中足骨"),
    ("metatarsal4", "FJ3357", "FJ3250", "FMA24513", "FMA24514", "fourth metatarsal", "第4中足骨"),
    ("metatarsal5", "FJ3359", "FJ3253", "FMA24515", "FMA24516", "fifth metatarsal", "第5中足骨"),
    # FMA は「足の趾節骨」(個々の節骨の番号ではない)
    ("toe1", "FJ3310 FJ3192", "FJ3329 FJ3182", "FMA24493", "FMA24493", "big toe phalanges", "母趾の趾節骨"),
    ("toe2", "FJ3319 FJ3300 FJ3189", "FJ3328 FJ3293 FJ3179", "FMA24493", "FMA24493", "second toe phalanges", "第2趾の趾節骨"),
    ("toe3", "FJ3320 FJ3301 FJ3190", "FJ3311 FJ3294 FJ3180", "FMA24493", "FMA24493", "third toe phalanges", "第3趾の趾節骨"),
    ("toe4", "FJ3321 FJ3302 FJ3191", "FJ3312 FJ3295 FJ3181", "FMA24493", "FMA24493", "fourth toe phalanges", "第4趾の趾節骨"),
    ("toe5", "FJ3324 FJ3305 FJ3195", "FJ3315 FJ3298 FJ3185", "FMA24493", "FMA24493", "little toe phalanges", "第5趾の趾節骨"),
]

# 上肢: id, FJ (右, 左), FMA (右, 左), 名前, グループ。指は節骨をまとめて 1 つにする
_ARM = [
    ("humerus", "FJ3368", "FJ3262", "FMA23130", "FMA23131", "humerus", "上腕骨", "shoulder"),
    ("scapula", "FJ3384", "FJ3279", "FMA13395", "FMA13396", "scapula", "肩甲骨", "shoulder"),
    ("clavicle", "FJ3362", "FJ3237", "FMA13322", "FMA13323", "clavicle", "鎖骨", "shoulder"),
    ("radius", "FJ3349", "FJ3277", "FMA23464", "FMA23465", "radius", "橈骨", "forearm"),
    ("ulna", "FJ3391", "FJ3286", "FMA23467", "FMA23468", "ulna", "尺骨", "forearm"),
    ("scaphoid", "FJ3383", "FJ3278", "FMA24435", "FMA24436", "scaphoid", "手の舟状骨", "hand"),
    ("lunate", "FJ3374", "FJ3268", "FMA24437", "FMA24438", "lunate", "月状骨", "hand"),
    ("triquetrum", "FJ3390", "FJ3285", "FMA24439", "FMA24440", "triquetrum", "三角骨", "hand"),
    ("pisiform", "FJ3382", "FJ3276", "FMA24441", "FMA24442", "pisiform", "豆状骨", "hand"),
    ("trapezium", "FJ3388", "FJ3283", "FMA24443", "FMA24444", "trapezium", "大菱形骨", "hand"),
    ("trapezoid", "FJ3389", "FJ3284", "FMA23725", "FMA24445", "trapezoid", "小菱形骨", "hand"),
    ("capitate", "FJ3361", "FJ3257", "FMA24446", "FMA24447", "capitate", "有頭骨", "hand"),
    ("hamate", "FJ3367", "FJ3261", "FMA24448", "FMA24449", "hamate", "有鈎骨", "hand"),
    ("metacarpal1", "FJ3350", "FJ3240", "FMA24464", "FMA24465", "first metacarpal", "第1中手骨", "hand"),
    ("metacarpal2", "FJ3352", "FJ3243", "FMA24466", "FMA24467", "second metacarpal", "第2中手骨", "hand"),
    ("metacarpal3", "FJ3354", "FJ3246", "FMA24468", "FMA24469", "third metacarpal", "第3中手骨", "hand"),
    ("metacarpal4", "FJ3356", "FJ3249", "FMA24470", "FMA24471", "fourth metacarpal", "第4中手骨", "hand"),
    ("metacarpal5", "FJ3358", "FJ3252", "FMA24472", "FMA24473", "fifth metacarpal", "第5中手骨", "hand"),
    # FMA は基節骨のもの
    ("finger1", "FJ3327 FJ3198", "FJ3318 FJ3188", "FMA24450", "FMA65470", "thumb phalanges", "母指の指節骨", "hand"),
    ("finger2", "FJ3322 FJ3303 FJ3193", "FJ3313 FJ3296 FJ3183", "FMA24451", "FMA71915", "index finger phalanges", "示指の指節骨", "hand"),
    ("finger3", "FJ3325 FJ3306 FJ3196", "FJ3316 FJ3299 FJ3186", "FMA24452", "FMA71908", "middle finger phalanges", "中指の指節骨", "hand"),
    ("finger4", "FJ3326 FJ3292 FJ3197", "FJ3317 FJ3291 FJ3187", "FMA24453", "FMA71916", "ring finger phalanges", "環指の指節骨", "hand"),
    ("finger5", "FJ3323 FJ3304 FJ3194", "FJ3314 FJ3297 FJ3184", "FMA24454", "FMA66791", "little finger phalanges", "小指の指節骨", "hand"),
]

BONES: list[Bone] = [
    Bone("hip_R", "FJ3152", "FMA16586", "Right hip bone", "寛骨(右)", "pelvis", "R"),
    Bone("hip_L", "FJ3288", "FMA16587", "Left hip bone", "寛骨(左)", "pelvis", "L"),
    Bone("sacrum", "FJ3393", "FMA16202", "Sacrum", "仙骨", "pelvis"),
    Bone("femur_R", "FJ3365", "FMA24474", "Right femur", "大腿骨(右)", "femur", "R"),
    Bone("femur_L", "FJ3259", "FMA24475", "Left femur", "大腿骨(左)", "femur", "L"),
    Bone("tibia_R", "FJ3387", "FMA24477", "Right tibia", "脛骨(右)", "leg", "R"),
    Bone("tibia_L", "FJ3282", "FMA24478", "Left tibia", "脛骨(左)", "leg", "L"),
    Bone("fibula_R", "FJ3366", "FMA24480", "Right fibula", "腓骨(右)", "leg", "R"),
    Bone("fibula_L", "FJ3260", "FMA24481", "Left fibula", "腓骨(左)", "leg", "L"),
    Bone("patella_R", "FJ3381", "FMA24486", "Right patella", "膝蓋骨(右)", "leg", "R"),
    Bone("patella_L", "FJ3275", "FMA24487", "Left patella", "膝蓋骨(左)", "leg", "L"),
    *[
        Bone(f"{i}_{s}", fj, fma, f"{name} {en}", f"{ja}({kanji})", "foot", s)
        for i, fr, fl, mr, ml, en, ja in _FOOT
        for s, fj, fma, name, kanji in (("R", fr, mr, "Right", "右"), ("L", fl, ml, "Left", "左"))
    ],
    *[
        Bone(f"{i}_{s}", fj, fma, f"{name} {en}", f"{ja}({kanji})", group, s)
        for i, fr, fl, mr, ml, en, ja, group in _ARM
        for s, fj, fma, name, kanji in (("R", fr, mr, "Right", "右"), ("L", fl, ml, "Left", "左"))
    ],
    *[Bone(v, fj, fma, en, ja, _vertebra_group(v)) for v, fj, fma, en, ja in _VERTEBRAE],
]

BONE_BY_ID = {b.id: b for b in BONES}

GROUPS = {
    "pelvis": ("Pelvis", "骨盤"),
    "femur": ("Femur", "大腿骨"),
    "leg": ("Knee and leg", "膝・下腿"),
    "foot": ("Foot", "足"),
    "shoulder": ("Shoulder and arm", "肩・上腕"),
    "forearm": ("Forearm", "前腕"),
    "hand": ("Hand", "手"),
    "lumbar": ("Lumbar spine", "腰椎"),
    "thoracic": ("Thoracic spine", "胸椎"),
    "cervical": ("Cervical spine", "頸椎"),
}


@dataclass(frozen=True)
class Structure:
    """骨のまわりの構造 (シナリオが要るときだけ描く)。parts の OBJ を 1 つのメッシュにまとめる。"""

    id: str
    parts: tuple[str, ...]
    fma: str
    name_en: str
    name_ja: str
    kind: str  # muscle / artery / vein / bone / airway
    side: str | None = None
    keep: float = 1  # 面を減らして残す割合
    specks: bool = False  # 離れた小さなかけら (データのごみ) を除く


# FJ 番号は isa_element_parts.txt (BodyParts3D 4.0, is_a ツリー) から
STRUCTURES: list[Structure] = [
    Structure("psoas_R", ("FJ1431",), "FMA18060", "Right psoas major", "大腰筋(右)", "muscle", "R"),
    Structure("psoas_L", ("FJ1431M",), "FMA18060", "Left psoas major", "大腰筋(左)", "muscle", "L"),
    # 骨盤の内側と太ももの前 (外側大腿皮神経のまわり)
    Structure("iliacus_L", ("FJ1422M",), "FMA22323", "Left iliacus", "腸骨筋(左)", "muscle", "L"),
    Structure("sartorius_L", ("FJ1434M",), "FMA22355", "Left sartorius", "縫工筋(左)", "muscle", "L"),
    # 腹部大動脈、左右の総腸骨・外腸骨・内腸骨動脈
    Structure("arteries", ("FJ1932", "FJ3464", "FJ3565", "FJ3466", "FJ3567", "FJ3468", "FJ3569"), "FMA3789", "Abdominal aorta and iliac arteries", "腹部大動脈・腸骨動脈", "artery"),
    # 下大静脈 (腎静脈より下)、左右の総腸骨・外腸骨静脈
    Structure("veins", ("FJ3659", "FJ3465", "FJ3566", "FJ3484", "FJ3568"), "FMA10951", "Inferior vena cava and iliac veins", "下大静脈・腸骨静脈", "vein"),
    # 椎骨動脈の本幹 (C7 の下から C1 まで)
    Structure("vertebral_artery_R", ("FJ1725",), "FMA3958", "Right vertebral artery", "椎骨動脈(右)", "artery", "R"),
    Structure("vertebral_artery_L", ("FJ1725M",), "FMA4066", "Left vertebral artery", "椎骨動脈(左)", "artery", "L"),
    # 後頭骨。環椎と一緒に動かす
    Structure("occiput", ("FJ3309",), "FMA52735", "Occipital bone", "後頭骨", "bone"),
    # 胸骨 (柄・体・剣状突起)。胸鎖関節と胸郭の上口のまわり
    Structure("sternum", ("FJ3290", "FJ3178", "FJ3153"), "FMA7485", "Sternum", "胸骨", "bone"),
    # 第1肋骨と肋軟骨 (右、左)
    Structure("first_ribs", ("FJ3334", "FJ3333", "FJ3228", "FJ3239"), "FMA7597", "First ribs and costal cartilages", "第1肋骨・肋軟骨", "bone"),
    Structure("trachea", ("FJ2541",), "FMA7394", "Trachea", "気管", "airway"),
    # 大動脈弓、腕頭動脈、左右の総頸動脈と鎖骨下動脈
    Structure("chest_arteries", ("FJ3411", "FJ3417", "FJ3564", "FJ3483", "FJ3579", "FJ3479"), "FMA3768", "Aortic arch and its branches", "大動脈弓とその枝", "artery"),
    # 上大静脈、左右の腕頭静脈、右の鎖骨下静脈 (左の鎖骨下静脈はこのデータにない)
    Structure("chest_veins", ("FJ3645", "FJ3583", "FJ3482", "FJ3587"), "FMA4720", "Superior vena cava and brachiocephalic veins", "上大静脈・腕頭静脈", "vein"),
    # 第2〜12肋骨と第2〜7肋軟骨 (右、左)
    Structure("ribs", tuple("FJ3336 FJ3338 FJ3340 FJ3342 FJ3344 FJ3346 FJ3347 FJ3348 FJ3330 FJ3331 FJ3332 FJ3335 FJ3337 FJ3339 FJ3341 FJ3343 FJ3345 FJ3229 FJ3230 FJ3231 FJ3232 FJ3233 FJ3234 FJ3235 FJ3236 FJ3225 FJ3226 FJ3227 FJ3242 FJ3245 FJ3248 FJ3251 FJ3254 FJ3255".split()), "FMA7480", "Ribs 2–12 and costal cartilages", "第2〜12肋骨・肋軟骨", "bone", None, 0.2),
    Structure("serratus_L", ("FJ1459M",), "FMA13399", "Left serratus anterior", "前鋸筋(左)", "muscle", "L", 0.1),
    Structure("levator_L", ("FJ1532M",), "FMA32541", "Left levator scapulae", "肩甲挙筋(左)", "muscle", "L"),
    Structure("rhomboid_minor_L", ("FJ1537M",), "FMA13384", "Left rhomboid minor", "小菱形筋(左)", "muscle", "L"),
    Structure("rhomboid_major_L", ("FJ1536M",), "FMA13382", "Left rhomboid major", "大菱形筋(左)", "muscle", "L"),
    # 後頭骨のほかの頭蓋骨と下顎骨 (前頭骨・蝶形骨・側頭骨・頭頂骨・頬骨・上顎骨・鼻骨・下顎骨・歯)。後頭骨と一緒に環椎について動かす
    Structure("skull", ("FJ3200", "FJ3394", "FJ3281", "FJ3386", "FJ3274", "FJ3380", "FJ3287", "FJ3392", "FJ3269", "FJ3375", "FJ3272", "FJ3378", "FJ3289", *(f"FJ{i}" for i in range(1254, 1282))), "FMA46565", "Skull", "頭蓋骨", "bone", None, 0.12),
    # 左が FJ1573 (この筋だけ、番号の付け方が M の規則と違う)
    Structure("sternocleidomastoid_L", ("FJ1573",), "FMA13409", "Left sternocleidomastoid", "胸鎖乳突筋(左)", "muscle", "L"),
    Structure("sternocleidomastoid_R", ("FJ1595",), "FMA13408", "Right sternocleidomastoid", "胸鎖乳突筋(右)", "muscle", "R", specks=True),
    # 肩のうしろの四辺形間隙のまわり
    Structure("teres_minor_L", ("FJ1508M",), "FMA32554", "Left teres minor", "小円筋(左)", "muscle", "L"),
    Structure("teres_major_L", ("FJ1507M",), "FMA32552", "Left teres major", "大円筋(左)", "muscle", "L"),
    Structure("triceps_long_L", ("FJ1479M",), "FMA37696", "Long head of left triceps brachii", "上腕三頭筋長頭(左)", "muscle", "L"),
    # 腋窩動脈と、間隙を通る後上腕回旋動脈
    Structure("circumflex_artery_L", ("FJ2216", "FJ2239", "FJ2240"), "FMA22687", "Left axillary and posterior circumflex humeral arteries", "腋窩動脈・後上腕回旋動脈(左)", "artery", "L"),
]
