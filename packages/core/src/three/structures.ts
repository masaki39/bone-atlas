import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import type { Atlas } from "../atlas";
import { VERTEBRAE } from "../anatomy";
import type { Locale } from "../i18n";
import type { StructureId } from "../scene";
import type { Vec3 } from "../types";
import type { SceneContext } from "./context";

const COLOR = { muscle: 0xa8483f, artery: 0xd0332f, vein: 0x3f62b8, bone: 0xe9dfc9 };
const LABEL_COLOR = { muscle: "#7d2f28", artery: "#a81f1c", vein: "#2b4893", bone: "#6b5a36" };
/** ラベルを付ける高さの椎体と、短い名前 */
const LABEL: Record<StructureId, { at: string; en: string; ja: string }> = {
  psoas_L: { at: "L3", en: "Psoas major", ja: "大腰筋" },
  psoas_R: { at: "L3", en: "Psoas major", ja: "大腰筋" },
  arteries: { at: "L4", en: "Aorta", ja: "大動脈" },
  veins: { at: "L4", en: "Vena cava", ja: "下大静脈" },
  vertebral_artery_L: { at: "C5", en: "Vertebral artery", ja: "椎骨動脈" },
  vertebral_artery_R: { at: "C5", en: "Vertebral artery", ja: "椎骨動脈" },
  occiput: { at: "C1", en: "Occipital bone", ja: "後頭骨" },
};

/** 後頭骨の名前を付ける点 (後ろの左寄り。プレートとロッドを隠さない所) */
const OCCIPUT_LABEL: Vec3 = [40, 690, -66];

interface Item {
  id: StructureId;
  rest: Float32Array;
  mesh: THREE.Mesh;
  label: CSS2DObject;
  labelAt: Vec3;
}

/**
 * 点を椎体に結び付ける重み。上下の椎体中心の間で、高さに応じてなめらかに移る (姿勢が変わっても折れ目ができない)。
 * levels は上から順の椎体の高さ。範囲の外は端の椎体 (仙骨) と一緒に動く。
 */
export function levelWeights(levels: number[], y: number): [index: number, weight: number][] {
  if (y >= levels[0]) return [[0, 1]];
  for (let i = 1; i < levels.length; i++) {
    if (y < levels[i]) continue;
    const t = (levels[i - 1] - y) / (levels[i - 1] - levels[i]);
    const w = t * t * (3 - 2 * t);
    return [[i - 1, 1 - w], [i, w]];
  }
  return [[levels.length - 1, 1]];
}

/** 高さの代表点。C1 には椎体がないので外側塊の点を使う */
const centerOf = (bone: string) => (bone === "sacrum" ? "S1_sup_ant" : bone === "C1" ? "C1_lateral_mass_L" : `${bone}_body_center`);

/** 大腰筋・大血管・椎骨動脈。はじめて使うときに読み込み、姿勢に合わせて椎体と一緒に動かす。 */
export class Structures {
  readonly group = new THREE.Group();
  private readonly items = new Map<StructureId, Item>();
  private readonly loading = new Set<StructureId>();
  private shown: StructureId[] = [];
  private labelLevel?: string;
  private key = "";

  constructor(
    private readonly atlas: Atlas,
    private readonly parse: (id: string) => Promise<THREE.BufferGeometry | null>,
    private readonly onLoad: () => void,
  ) {
    this.group.name = "structures";
  }

  /** labelLevel: 名前を付ける高さの椎骨。省くと構造ごとの既定 */
  show(ids: StructureId[], locale: Locale, labelLevel?: string): void {
    this.shown = ids;
    this.labelLevel = labelLevel;
    // 左右の両方を出すときは、ラベルは左だけ
    const labelled = (id: StructureId) => !(id.endsWith("_R") && ids.includes(id.replace(/_R$/, "_L") as StructureId));
    for (const it of this.items.values()) {
      it.mesh.visible = ids.includes(it.id);
      it.label.visible = it.mesh.visible && labelled(it.id);
      it.label.element.textContent = LABEL[it.id][locale];
      const labelAt = it.id === "occiput" ? OCCIPUT_LABEL : this.frontPoint(it.rest, labelLevel ?? LABEL[it.id].at);
      if (labelAt.some((x, i) => x !== it.labelAt[i])) {
        it.labelAt = labelAt;
        this.key = "";
      }
    }
    for (const id of ids) {
      if (this.items.has(id) || this.loading.has(id) || !this.atlas.structure(id)) continue;
      this.loading.add(id);
      void this.parse(id)
        .then((geom) => {
          if (!geom) return;
          this.add(id, geom);
          this.show(this.shown, locale, this.labelLevel);
          this.onLoad();
        })
        .catch((e) => console.error(e))
        .finally(() => this.loading.delete(id));
    }
  }

  get labels(): CSS2DObject[] {
    return [...this.items.values()].filter((i) => i.label.visible).map((i) => i.label);
  }

  private add(id: StructureId, geom: THREE.BufferGeometry): void {
    const { kind } = this.atlas.structure(id)!;
    const muscle = kind === "muscle";
    const mat = new THREE.MeshStandardMaterial({ color: COLOR[kind], roughness: muscle ? 0.8 : kind === "bone" ? 0.65 : 0.45, side: THREE.DoubleSide, transparent: muscle, opacity: muscle ? 0.72 : 1 });
    const rest = new Float32Array(geom.getAttribute("position").array);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = id;
    if (kind === "bone") mesh.userData.bony = true;
    mesh.frustumCulled = false;
    const el = document.createElement("div");
    el.className = "bone-atlas-label bone-atlas-label--structure";
    Object.assign(el.style, { font: "600 12px/1.3 system-ui, sans-serif", color: "#fff", background: LABEL_COLOR[kind], padding: "1px 5px", borderRadius: "3px", whiteSpace: "nowrap" });
    const label = new CSS2DObject(el);
    // 左右に並ぶ大動脈と下大静脈のラベルが重ならないよう、それぞれ外側へ出す
    label.center.set(id === "vertebral_artery_L" ? -0.3 : id === "vertebral_artery_R" ? 1.3 : kind === "vein" ? 1.1 : kind === "artery" ? -0.1 : 0.5, 0.5);
    const labelAt = id === "occiput" ? OCCIPUT_LABEL : this.frontPoint(rest, LABEL[id].at);
    this.group.add(mesh, label);
    this.items.set(id, { id, rest, mesh, label, labelAt });
    this.key = "";
  }

  /** ラベルを付ける点: その椎骨の高さでいちばん前にある点 */
  private frontPoint(rest: Float32Array, level: string): Vec3 {
    const y = this.atlas.point(centerOf(level))[1];
    let at: Vec3 = [0, y, -Infinity];
    for (let i = 0; i < rest.length; i += 3) if (Math.abs(rest[i + 1] - y) < 12 && rest[i + 2] > at[2]) at = [rest[i], rest[i + 1], rest[i + 2]];
    return at;
  }

  /** 断面に面を張る対象。椎骨動脈と後頭骨だけ (大きな血管は管のまま切り口を見せる) */
  get sectionMeshes(): THREE.Mesh[] {
    return [...this.items.values()].filter((i) => i.mesh.visible && (i.id.startsWith("vertebral_artery") || i.id === "occiput")).map((i) => i.mesh);
  }

  update(ctx: SceneContext): void {
    const items = [...this.items.values()].filter((i) => i.mesh.visible);
    if (!items.length) return;
    const bones = [...VERTEBRAE.slice(VERTEBRAE.indexOf("C1")), "sacrum"];
    const centers = bones.map((b) => this.atlas.point(centerOf(b)));
    const inv = new THREE.Matrix4().copy(ctx.root.matrixWorld).invert();
    const mats = bones.map((b, i) => {
      const seg = ctx.segmentFor(b, centers[i]);
      seg.updateWorldMatrix(true, false);
      return new THREE.Matrix4().multiplyMatrices(inv, seg.matrixWorld);
    });
    const key = items.map((i) => i.id).join() + mats.map((m) => m.elements.map((x) => x.toFixed(3)).join()).join("|");
    if (key === this.key) return;
    this.key = key;
    const ys = centers.map((c) => c[1]);
    const p = new THREE.Vector3();
    const place = (x: number, y: number, z: number, out: THREE.Vector3) => {
      out.set(0, 0, 0);
      for (const [i, w] of levelWeights(ys, y)) out.addScaledVector(p.set(x, y, z).applyMatrix4(mats[i]), w);
      return out;
    };
    const q = new THREE.Vector3();
    for (const it of items) {
      const attr = it.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < it.rest.length; i += 3) {
        place(it.rest[i], it.rest[i + 1], it.rest[i + 2], q);
        attr.setXYZ(i / 3, q.x, q.y, q.z);
      }
      attr.needsUpdate = true;
      it.mesh.geometry.computeVertexNormals();
      place(...it.labelAt, it.label.position);
    }
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const it of this.items.values()) {
      it.mesh.geometry.dispose();
      (it.mesh.material as THREE.Material).dispose();
      it.label.element.remove();
    }
    this.items.clear();
  }
}
