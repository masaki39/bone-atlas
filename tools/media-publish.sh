#!/usr/bin/env bash
# tools/media.mjs が描いたものを、GitHub の refs/media/cases に置く (.github/workflows/media.yml が使う)。
#   tools/media-publish.sh PARTS REMOTE COMMIT
# KEEP=1 のときは、送られてきたファイルだけを差し替えてほかは残し、「どこまで描いたか」も進めない (ONLY で一部の画像だけを描いたとき)。
# PARTS/<手分けした番号>/ に、症例ごとのフォルダーと removed.txt (なくなった症例の ID) がある。
# 置き場は合計で 1 GB ほどになるので、前のファイルはダウンロードせず、一覧だけを読んで差し替える。履歴は残さない (毎回、親のないコミットにする)。
set -euo pipefail
parts=$(realpath "$1") remote=$2 commit=$3
REF=refs/media/cases
store=$(mktemp -d)
git init -q "$store"
cd "$store"
git remote add origin "$remote"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
if [ -n "$(git ls-remote origin "$REF")" ]; then
  git fetch -q --depth 1 --filter=blob:none origin "$REF"
  git read-tree FETCH_HEAD
fi
drop() { git ls-files -z -- "$1/" | git update-index -z --force-remove --stdin; }
push() {
  local new
  new=$(git commit-tree "$(git write-tree --missing-ok)" -m "Pictures and videos of the cases ($commit)")
  git push -qf origin "$new:$REF"
  echo "pushed $1"
}
cat "$parts"/*/removed.txt 2>/dev/null | sort -u | while read -r id; do [[ $id =~ ^[a-z0-9-]+$ ]] && drop "$id"; done || true
n=0
for dir in "$parts"/*/*/; do
  [ -d "$dir" ] || continue
  id=$(basename "$dir")
  [ -n "${KEEP:-}" ] || drop "$id"
  git --work-tree="$(dirname "$dir")" add -f --ignore-removal -- "$id"
  # (--ignore-removal: 手元にないファイルを、消したことにしない)
  # 1 回に送る量に上限があるので、分けて送る
  n=$((n + 1))
  if ((n % 200 == 0)); then push "$n cases"; fi
done
# どこまで描いたか。最後に書くので、途中で止まったときは次の回が同じ所からやり直す
if [ -z "${KEEP:-}" ]; then
  printf '%s\n' "$commit" > commit.txt
  git add -f commit.txt
fi
push "$n cases, done"
