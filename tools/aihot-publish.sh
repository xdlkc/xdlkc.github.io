#!/usr/bin/env bash
# Publish a snapshot only if it still describes the current input data.
set -euo pipefail

branch=${1:?usage: aihot-publish.sh branch}
ref="refs/heads/$branch"
git check-ref-format "$ref"
outputs=(source/_data/news.json source/_data/news-hot.json)
inputs=("${outputs[@]}" source/_data/aihot-sources.json tools/ package.json package-lock.json .github/workflows/sync-aihot-news.yml)

if [[ -z $(git status --porcelain -- "${outputs[@]}") ]]; then
  echo "No new curated news items or hot events to commit."
  exit 0
fi

base=$(git rev-parse HEAD)
git add -- "${outputs[@]}"
git -c user.name='github-actions[bot]' \
  -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
  commit --only -m 'chore(news): sync multi-industry news and hot events' -- "${outputs[@]}"
snapshot=$(git rev-parse HEAD)
attempted_tip=
for attempt in 1 2 3; do
  git fetch --no-tags --depth=1 origin "$ref"
  tip=$(git rev-parse FETCH_HEAD)
  if [[ $tip == "$attempted_tip" ]]; then
    echo "::error::AIHOT push failed without a concurrent branch update."
    exit 1
  fi
  if git diff --quiet "$base" "$tip" -- "${inputs[@]}"; then
    :
  else
    code=$?
    if [[ $code -ne 1 ]]; then exit "$code"; fi
    echo "::notice::AIHOT publish skipped: inputs changed while curating. Keeping the newer remote data."
    exit 0
  fi
  attempted_tip=$tip
  if [[ $tip == "$base" ]]; then
    git checkout --detach "$snapshot"
  else
    git checkout --detach "$tip"
    git -c user.name='github-actions[bot]' \
      -c user.email='41898282+github-actions[bot]@users.noreply.github.com' \
      cherry-pick "$snapshot"
  fi
  if git push origin "HEAD:$ref"; then exit 0; fi
done

echo "::error::AIHOT publish failed after three concurrent push attempts."
exit 1
