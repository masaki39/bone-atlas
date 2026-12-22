/** 自分の API を呼ぶ。公開版の保存には合言葉が要るので、ブラウザに覚えておいてヘッダーで送る。 */
const KEY = "bone-atlas-edit-key";

/** 合言葉を覚えているか (作者の端末か) */
export function hasEditKey(): boolean {
  try {
    return !!localStorage.getItem(KEY);
  } catch {
    return false;
  }
}

function forgetEditKey() {
  localStorage.removeItem(KEY);
}

/** ask: 合言葉がない・違うときに入力を求める文。省略すると 401 をそのまま返す。 */
export async function callApi(url: string, payload: object | null, ask?: string): Promise<Response> {
  const send = () => {
    const headers: Record<string, string> = { "x-edit-key": encodeURIComponent(localStorage.getItem(KEY) ?? "") };
    if (payload) headers["content-type"] = "application/json";
    return fetch(url, payload ? { method: "POST", headers, body: JSON.stringify(payload) } : { headers, cache: "no-store" });
  };
  const res = await send();
  if (res.status !== 401) return res;
  forgetEditKey();
  const key = ask ? window.prompt(ask) : null;
  if (!key) return res;
  localStorage.setItem(KEY, key);
  const retry = await send();
  if (retry.status === 401) forgetEditKey();
  return retry;
}
