import type { FilumSpec, HerniaSpec, LigamentSpec, MassSpec, RootSpec, SoftTissueSpec } from "./scene";
import type { Side } from "./types";

/** 途中の割合 k での大きさ (完成形に対する割合)。from → to */
export type Span = [from: number, to: number];

export const spanAt = (s: Span | undefined, k: number): number => (s ? s[0] + (s[1] - s[0]) * k : 1);

/**
 * 2 つの状態の間で軟部組織を描くための指定。
 * spec は両方にあるものを合わせたもの。to で新しく現れるものは grow が [0, 1] になり、少しずつ大きくなる。
 */
export interface SoftBlend {
  spec: SoftTissueSpec;
  /** 大きさ。名前は `hernia-L4`・`flavum-L4`・`mass-0`・`opll`・`epidural`・`dish`・`syrinx`・`tonsils`・`duraplasty` */
  grow: Map<string, Span>;
  /** to では無くなるもの (薄れて消える)。椎間板は `disc-L4` */
  leaving: Set<string>;
  /** 神経根の圧迫の強さ (`L5_L`) */
  press: Map<string, Span>;
  /** 脊髄・硬膜管の残存径 (高位 → 割合) */
  cord: Map<string, Span>;
  /** 小脳扁桃の先端の下がり (mm) */
  descent?: Span;
  /** 脊髄の下端の高さと終糸 (前後の状態) */
  filum?: [FilumSpec, FilumSpec];
  /** 色と膨らみが変わる椎間板 (上位椎 ID → 前後の状態) */
  discs: Map<string, [DiscState, DiscState]>;
}

export type DiscState = "normal" | "degenerated" | "ankylosed";

export const discState = (s: SoftTissueSpec, joint: string): DiscState => (s.ankylosed?.includes(joint) ? "ankylosed" : s.degenerated?.includes(joint) ? "degenerated" : "normal");

/** 両側の指定を左右に分ける。名前は左だけに付ける */
const bySide = (roots: RootSpec[]): (RootSpec & { side: Side })[] =>
  roots.flatMap((r) => (r.side ? [{ ...r, side: r.side }] : [{ ...r, side: "L" as const }, { ...r, side: "R" as const, label: false }]));

export function blendSoft(from: SoftTissueSpec, to: SoftTissueSpec): SoftBlend {
  const grow: SoftBlend["grow"] = new Map();
  const leaving: SoftBlend["leaving"] = new Set((to.removed ?? []).map((j) => `disc-${j}`));

  /** 同じ所にあるものは大きさを補間し、片方にしかないものは現れるか消える */
  const merge = <T>(a: T[] = [], b: T[] = [], same: (x: T, y: T) => boolean, name: (x: T, i: number) => string, size: (x: T) => number): T[] => {
    const all: T[] = [];
    for (const x of a) {
      const y = b.find((o) => same(x, o));
      const id = name(x, all.length);
      if (!y) leaving.add(id);
      else if (size(x) !== size(y)) grow.set(id, [1, size(y) / size(x)]);
      all.push(x);
    }
    for (const y of b) {
      if (a.some((x) => same(x, y))) continue;
      grow.set(name(y, all.length), [0, 1]);
      all.push(y);
    }
    return all;
  };

  const hernias = merge<HerniaSpec>(from.hernias, to.hernias, (x, y) => x.joint === y.joint, (x) => `hernia-${x.joint}`, (x) => x.size ?? 8);
  const flavum = merge<LigamentSpec>(from.flavum, to.flavum, (x, y) => x.joint === y.joint, (x) => `flavum-${x.joint}`, (x) => x.thickness);
  const masses = merge<MassSpec>(from.masses, to.masses, (x, y) => x.bone === y.bone && x.site === y.site && x.side === y.side, (_, i) => `mass-${i}`, (x) => x.size ?? (x.site === "epidural" || x.site === "dens" ? 5 : 1));
  const [opll] = merge(from.opll ? [from.opll] : [], to.opll ? [to.opll] : [], () => true, () => "opll", (x) => x.thickness);
  const [epidural] = merge(from.epidural ? [from.epidural] : [], to.epidural ? [to.epidural] : [], () => true, () => "epidural", (x) => x.thickness);
  const [dish] = merge(from.dish ? [from.dish] : [], to.dish ? [to.dish] : [], () => true, () => "dish", () => 1);

  const [syrinx] = merge(from.syrinx ? [from.syrinx] : [], to.syrinx ? [to.syrinx] : [], () => true, () => "syrinx", (x) => x.width);
  const [tonsils] = merge(from.tonsils ? [from.tonsils] : [], to.tonsils ? [to.tonsils] : [], () => true, () => "tonsils", () => 1);
  const [duraplasty] = merge(from.duraplasty ? [true] : [], to.duraplasty ? [true] : [], () => true, () => "duraplasty", () => 1);

  const press: SoftBlend["press"] = new Map();
  let roots = from.roots;
  if (from.roots?.length && to.roots?.length) {
    const next = bySide(to.roots);
    roots = bySide(from.roots).map((r) => {
      const n = next.find((x) => x.root === r.root && x.side === r.side);
      if (!n || !!n.compressed === !!r.compressed) return r;
      press.set(`${r.root}_${r.side}`, r.compressed ? [1, 0] : [0, 1]);
      return { ...r, compressed: r.compressed ?? n.compressed };
    });
  }

  const cord: SoftBlend["cord"] = new Map();
  for (const lv of new Set([...Object.keys(from.cordCompression ?? {}), ...Object.keys(to.cordCompression ?? {})])) {
    cord.set(lv, [from.cordCompression?.[lv] ?? 1, to.cordCompression?.[lv] ?? 1]);
  }

  const discs: SoftBlend["discs"] = new Map();
  const changing = [from, to].flatMap((s) => [...(s.ankylosed ?? []), ...(s.degenerated ?? [])]);
  for (const j of new Set(changing)) {
    const [a, b] = [discState(from, j), discState(to, j)];
    if (a !== b && !to.removed?.includes(j)) discs.set(j, [a, b]);
  }

  return { spec: { ...from, hernias, flavum, masses, opll, epidural, dish, syrinx, tonsils, duraplasty, roots }, grow, leaving, press, cord, discs, filum: from.filum && to.filum ? [from.filum, to.filum] : undefined, descent: from.tonsils && to.tonsils ? [from.tonsils.descent, to.tonsils.descent] : undefined };
}
