import { CBT_SCREW_LANDMARKS } from "./cbtScrew";
import { PARS_SCREW_LANDMARKS } from "./parsScrew";
import { FINGERTIP_LANDMARKS } from "./glomusTumor";
import { PATELLA_HEIGHT_LANDMARKS } from "./patellaHeight";
import { STERNUM_LANDMARKS } from "./sternum";
import { UPPER_CERVICAL_LANDMARKS } from "./upperCervical";
import type { BoneInfo, Landmark, LandmarkOverrides, Manifest, StructureInfo, Vec3 } from "./types";

/** モデルをファイルではなくデータで渡すとき (単一 HTML への埋め込みなど): 骨 ID → glb の base64 か ArrayBuffer。 */
export type InlineModels = Record<string, string | ArrayBuffer>;

/** manifest とランドマークをまとめて扱うデータ層 (three.js に依存しない)。 */
export class Atlas {
  readonly manifest: Manifest;
  readonly baseUrl: string;
  readonly bones: ReadonlyMap<string, BoneInfo>;
  readonly landmarks: ReadonlyMap<string, Landmark>;
  private readonly inline: InlineModels;

  constructor(manifest: Manifest, baseUrl: string, overrides: LandmarkOverrides = {}, inline: InlineModels = {}) {
    this.manifest = manifest;
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.inline = inline;
    this.bones = new Map(manifest.bones.map((b) => [b.id, b]));
    const lms = new Map<string, Landmark>(manifest.landmarks.map((l) => [l.id, { ...l }]));
    for (const l of [...UPPER_CERVICAL_LANDMARKS, ...PATELLA_HEIGHT_LANDMARKS, ...STERNUM_LANDMARKS, ...FINGERTIP_LANDMARKS, ...PARS_SCREW_LANDMARKS, ...CBT_SCREW_LANDMARKS]) if (this.bones.has(l.bone) && !lms.has(l.id)) lms.set(l.id, { ...l });
    for (const [id, o] of Object.entries(overrides)) {
      const base = lms.get(id);
      if (base) {
        lms.set(id, { ...base, bone: o.bone ?? base.bone, position: o.position, method: "manual", meta: o.meta });
      } else if (o.bone) {
        lms.set(id, { id, bone: o.bone, name_en: id, name_ja: id, position: o.position, method: "manual" });
      }
    }
    this.landmarks = lms;
  }

  bone(id: string): BoneInfo {
    const b = this.bones.get(id);
    if (!b) throw new Error(`unknown bone: ${id}`);
    return b;
  }

  landmark(id: string): Landmark {
    const l = this.landmarks.get(id);
    if (!l) throw new Error(`unknown landmark: ${id}`);
    return l;
  }

  /** 初期姿勢 (atlas 座標) でのランドマーク位置。 */
  point = (id: string): Vec3 => this.landmark(id).position;

  /** 骨のまわりの構造 (大腰筋・大血管)。 */
  structure(id: string): StructureInfo | undefined {
    return this.manifest.structures?.find((s) => s.id === id);
  }

  bonesInGroup(group: string): BoneInfo[] {
    return this.manifest.bones.filter((b) => b.group === group);
  }

  landmarksOnBone(bone: string): Landmark[] {
    return [...this.landmarks.values()].filter((l) => l.bone === bone);
  }

  modelUrl(id: string): string {
    const file = this.structure(id)?.file ?? this.bone(id).file;
    return `${this.baseUrl}/${file}`;
  }

  /** 骨か構造のモデル (glb) のバイト列。埋め込みがあればそれを使う。 */
  async modelData(bone: string, init?: RequestInit): Promise<ArrayBuffer> {
    const inline = this.inline[bone];
    if (inline instanceof ArrayBuffer) return inline;
    if (typeof inline === "string") return base64ToArrayBuffer(inline);
    if (!this.baseUrl && Object.keys(this.inline).length) throw new Error(`the model ${bone} is not in the inline data (data.js): pack it again with the ID of every case on the page`);
    const res = await fetch(this.modelUrl(bone), init);
    if (!res.ok) throw new Error(`failed to load ${this.modelUrl(bone)}: ${res.status}`);
    return res.arrayBuffer();
  }
}

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const s = atob(b64.replace(/^data:[^,]*,/, ""));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out.buffer;
}

declare const __BONE_ATLAS_VERSION__: string | undefined;

/** npm パッケージに同梱したアセットの CDN (jsDelivr)。 */
export const DEFAULT_ASSET_URL =
  typeof __BONE_ATLAS_VERSION__ === "string" ? `https://cdn.jsdelivr.net/npm/bone-atlas@${__BONE_ATLAS_VERSION__}/assets` : "https://cdn.jsdelivr.net/npm/bone-atlas/assets";

export interface LoadAtlasOptions {
  /** fetch のオプション */
  init?: RequestInit;
  /** landmarks.manual.json を読むか (既定: true) */
  overrides?: boolean;
}

/**
 * baseUrl から manifest.json と (あれば) landmarks.manual.json を読み込む。
 * 省略すると npm パッケージと同じ版のアセットを CDN から読む。
 *   const atlas = await loadAtlas();          // CDN
 *   const atlas = await loadAtlas("/atlas");  // 自前でホスト
 */
export async function loadAtlas(baseUrl: string = DEFAULT_ASSET_URL, opts: LoadAtlasOptions | RequestInit = {}): Promise<Atlas> {
  const o: LoadAtlasOptions = "init" in opts || "overrides" in opts ? (opts as LoadAtlasOptions) : { init: opts as RequestInit };
  const base = baseUrl.replace(/\/$/, "");
  const res = await fetch(`${base}/manifest.json`, o.init);
  if (!res.ok) throw new Error(`failed to load ${base}/manifest.json: ${res.status}`);
  const manifest = (await res.json()) as Manifest;
  let overrides: LandmarkOverrides = {};
  if (o.overrides !== false) {
    const r = await fetch(`${base}/landmarks.manual.json`, { ...o.init, cache: "no-store" }).catch(() => null);
    if (r?.ok) overrides = (await r.json().catch(() => ({}))) as LandmarkOverrides;
  }
  return new Atlas(manifest, base, overrides);
}

/** manifest とモデルのデータから直接作る (ネットワーク不要)。 */
export function createAtlas(manifest: Manifest, models: InlineModels = {}, overrides: LandmarkOverrides = {}): Atlas {
  return new Atlas(manifest, "", overrides, models);
}
