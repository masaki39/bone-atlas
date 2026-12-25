/**
 * 同じ画面を黒の背景と白の背景で描いた 2 枚から、背景を抜いた画素を作る (RGBA、乗算済みでない)。結果は black に書き込む。
 * 透けた骨や縁の中間の画素も、どれだけ背景が見えているかの分だけ透ける。
 */
export function matte(black: Uint8ClampedArray, white: Uint8ClampedArray): Uint8ClampedArray {
  for (let i = 0; i < black.length; i += 4) {
    const alpha = Math.min(255, Math.max(0, 255 - (white[i] - black[i] + white[i + 1] - black[i + 1] + white[i + 2] - black[i + 2]) / 3));
    for (let c = i; c < i + 3; c++) black[c] = alpha ? (black[c] * 255) / alpha : 0;
    black[i + 3] = alpha;
  }
  return black;
}
