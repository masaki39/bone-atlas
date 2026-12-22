"""BodyParts3D の要素ファイル (FJxxxx) と bone-atlas の骨 ID の対応表。

FJ 番号は partof_element_parts.txt (BodyParts3D 4.0, part_of ツリー) から引いたもの。
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Bone:
    id: str
    fj: str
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
    *[Bone(v, fj, fma, en, ja, _vertebra_group(v)) for v, fj, fma, en, ja in _VERTEBRAE],
]

BONE_BY_ID = {b.id: b for b in BONES}

GROUPS = {
    "pelvis": ("Pelvis", "骨盤"),
    "femur": ("Femur", "大腿骨"),
    "leg": ("Knee and leg", "膝・下腿"),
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
    kind: str  # muscle / artery / vein
    side: str | None = None


# FJ 番号は isa_element_parts.txt (BodyParts3D 4.0, is_a ツリー) から
STRUCTURES: list[Structure] = [
    Structure("psoas_R", ("FJ1431",), "FMA18060", "Right psoas major", "大腰筋(右)", "muscle", "R"),
    Structure("psoas_L", ("FJ1431M",), "FMA18060", "Left psoas major", "大腰筋(左)", "muscle", "L"),
    # 腹部大動脈、左右の総腸骨・外腸骨・内腸骨動脈
    Structure("arteries", ("FJ1932", "FJ3464", "FJ3565", "FJ3466", "FJ3567", "FJ3468", "FJ3569"), "FMA3789", "Abdominal aorta and iliac arteries", "腹部大動脈・腸骨動脈", "artery"),
    # 下大静脈 (腎静脈より下)、左右の総腸骨・外腸骨静脈
    Structure("veins", ("FJ3659", "FJ3465", "FJ3566", "FJ3484", "FJ3568"), "FMA10951", "Inferior vena cava and iliac veins", "下大静脈・腸骨静脈", "vein"),
]
