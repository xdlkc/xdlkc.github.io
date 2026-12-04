#!/usr/bin/env bash
set -euo pipefail
publish=$(cd "$(dirname "$0")/.." && pwd)/tools/aihot-publish.sh
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT

fixture() {
  work="$scratch/$1"
  mkdir "$work"
  git init -q --bare --initial-branch=master "$work/remote.git"
  git clone -q "$work/remote.git" "$work/local"
  (
    cd "$work/local"
    git config user.name 'CI test'
    git config user.email ci@example.invalid
    mkdir -p source/_data
    printf 'baseline\n' > source/_data/news.json
    printf 'baseline\n' > source/_data/news-hot.json
    git add .
    git commit -qm base
    git push -q origin HEAD:master
  )
  git clone -q "$work/remote.git" "$work/other"
  git -C "$work/other" config user.name 'Other writer'
  git -C "$work/other" config user.email other@example.invalid
}

publish_local() { (cd "$work/local" && bash "$publish" master) >"$work/log" 2>&1; }
stage_news() { printf 'local\n' > "$work/local/source/_data/news.json"; }
remote_value() { git --git-dir="$work/remote.git" show "master:$1"; }
other_change() {
  local file=$1
  printf 'remote\n' > "$work/other/$file"
  git -C "$work/other" add -- "$file"
  git -C "$work/other" commit -qm 'Concurrent writer'
}
prepare_push_race() {
  cat > "$work/local/.git/hooks/pre-push" <<'HOOK'
#!/usr/bin/env bash
set -euo pipefail
if [[ ! -f ../race-ran ]]; then
  touch ../race-ran
  git -C ../other push -q origin master
fi
HOOK
  chmod +x "$work/local/.git/hooks/pre-push"
}

fixture no-change
head=$(git --git-dir="$work/remote.git" rev-parse master)
publish_local
test "$(git --git-dir="$work/remote.git" rev-parse master)" = "$head"

fixture normal
stage_news
publish_local
test "$(remote_value source/_data/news.json)" = local

fixture updated-hot-data
stage_news
other_change source/_data/news-hot.json
git -C "$work/other" push -q origin master
publish_local
grep -q 'publish skipped' "$work/log"
test "$(remote_value source/_data/news.json)" = baseline
test "$(remote_value source/_data/news-hot.json)" = remote

fixture unrelated-race
stage_news
other_change unrelated.txt
prepare_push_race
publish_local
test -f "$work/race-ran"
test "$(remote_value unrelated.txt)" = remote
test "$(remote_value source/_data/news.json)" = local

fixture data-race
stage_news
other_change source/_data/news.json
prepare_push_race
publish_local
grep -q 'publish skipped' "$work/log"
test "$(remote_value source/_data/news.json)" = remote

fixture rejected
stage_news
printf '#!/bin/sh\nexit 1\n' > "$work/remote.git/hooks/pre-receive"
chmod +x "$work/remote.git/hooks/pre-receive"
if publish_local; then echo 'Push rejection unexpectedly succeeded' >&2; exit 1; fi
grep -q 'without a concurrent branch update' "$work/log"
test "$(remote_value source/_data/news.json)" = baseline

echo '6 AIHOT publish fixtures passed'
