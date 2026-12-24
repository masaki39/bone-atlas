import * as THREE from "three";

/**
 * 閉じた形の三角形の向きを外向きにそろえる (その場で書き換える)。
 * 手で組んだ形は、面の並べ方や左右の鏡映しで裏返りやすい。裏返ると手前の面が消え、奥の面の裏側が見える。
 * つながった部分ごとに隣の三角形と向きを合わせ、体積が負なら全体を返す。穴のある形 (体積で決められない) はそのままにする。
 * 返り値は向きを変えた三角形の数。
 */
export function faceOutward(geom: THREE.BufferGeometry): number {
  const pos = geom.getAttribute("position");
  const index = geom.index;
  const count = Math.floor((index?.count ?? pos.count) / 3);
  // 同じ場所の頂点を 1 つにまとめる
  const ids = new Map<string, number>();
  const weld = Array.from({ length: pos.count }, (_, i) => {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map((x) => Math.round(x * 1e3)).join();
    const known = ids.get(key);
    if (known !== undefined) return known;
    ids.set(key, ids.size);
    return ids.size - 1;
  });
  const vertex = (t: number, k: number) => (index ? index.getX(t * 3 + k) : t * 3 + k);
  const tri = (t: number) => [0, 1, 2].map((k) => weld[vertex(t, k)]);
  /** 辺 (小さい番号, 大きい番号) を使う三角形と、その向き */
  const edges = new Map<number, { t: number; forward: boolean }[]>();
  const n = ids.size;
  const edgeKey = (a: number, b: number) => Math.min(a, b) * n + Math.max(a, b);
  const real = Array.from({ length: count }, (_, t) => {
    const [a, b, c] = tri(t);
    if (a === b || b === c || c === a) return false; // つぶれた三角形
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      const key = edgeKey(p, q);
      const list = edges.get(key);
      const use = { t, forward: p < q };
      if (list) list.push(use);
      else edges.set(key, [use]);
    }
    return true;
  });
  const flip = new Int8Array(count).fill(-1); // -1: 未訪問、0: そのまま、1: 返す
  const point = (t: number, k: number) => new THREE.Vector3().fromBufferAttribute(pos, vertex(t, k));
  let turned = 0;
  for (let start = 0; start < count; start++) {
    if (!real[start] || flip[start] >= 0) continue;
    flip[start] = 0;
    const part = [start];
    let open = false;
    for (let i = 0; i < part.length; i++) {
      const t = part[i];
      const [a, b, c] = tri(t);
      for (const [p, q] of [[a, b], [b, c], [c, a]]) {
        const uses = edges.get(edgeKey(p, q))!;
        if (uses.length !== 2) {
          open = true;
          continue;
        }
        const me = uses[0].t === t ? uses[0] : uses[1];
        const other = uses[0].t === t ? uses[1] : uses[0];
        // 隣り合う三角形は、共有する辺を逆向きにたどる
        const want = me.forward === other.forward ? 1 - flip[t] : flip[t];
        if (flip[other.t] < 0) {
          flip[other.t] = want;
          part.push(other.t);
        }
      }
    }
    const o = point(start, 0);
    let volume = 0;
    for (const t of part) {
      const [a, b, c] = [0, 1, 2].map((k) => point(t, k).sub(o));
      volume += a.dot(b.cross(c)) * (flip[t] ? -1 : 1);
    }
    for (const t of part) {
      if (open) flip[t] = 0;
      else if (volume < 0) flip[t] = 1 - flip[t];
      turned += flip[t];
    }
  }
  if (!turned) return 0;
  const normal = geom.getAttribute("normal");
  if (index) {
    for (let t = 0; t < count; t++) {
      if (flip[t] !== 1) continue;
      const [b, c] = [vertex(t, 1), vertex(t, 2)];
      index.setX(t * 3 + 1, c);
      index.setX(t * 3 + 2, b);
    }
    index.needsUpdate = true;
    if (normal) geom.computeVertexNormals();
    return turned;
  }
  for (let t = 0; t < count; t++) {
    if (flip[t] !== 1) continue;
    for (const attribute of Object.values(geom.attributes)) for (let k = 0; k < attribute.itemSize; k++) {
      const [b, c] = [attribute.getComponent(t * 3 + 1, k), attribute.getComponent(t * 3 + 2, k)];
      attribute.setComponent(t * 3 + 1, k, c);
      attribute.setComponent(t * 3 + 2, k, b);
    }
    if (normal) for (let i = t * 3; i < t * 3 + 3; i++) normal.setXYZ(i, -normal.getX(i), -normal.getY(i), -normal.getZ(i));
  }
  for (const attribute of Object.values(geom.attributes)) attribute.needsUpdate = true;
  return turned;
}
