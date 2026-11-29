#!/usr/bin/env bash
set -euo pipefail

# Local AIHOT-cadence news sync runner for xdlkc.github.io.
# Uses an isolated git worktree so background syncing NEVER disturbs your main working tree.
# Intended to be triggered every 15 minutes via macOS launchd; per-source intervals
# (60 / 120 / 180 min) are enforced by the per-source state file.

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
WORKTREE_DIR="${REPO_DIR}/tmp/news-sync-worktree"
LOCK_DIR="${REPO_DIR}/tmp/news-sync.lock"
STATE_FILE="${REPO_DIR}/tmp/news-sync-state.json"
PENDING_STATE="${STATE_FILE}.pending"
LOG_FILE="${REPO_DIR}/tmp/local-news-sync.log"

mkdir -p "${LOCK_DIR}"
exec >> "${LOG_FILE}" 2>&1
log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] [local-news-sync] $*"; }

# Ensure Node 24+ & Homebrew bins are in PATH under launchd
export HOME="${HOME:-/Users/lkc}"
export PATH="${HOME}/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:${PATH:-}"

# Keep a kernel lock on fd 9 while claiming/reaping the PID. Two launchers
# observing the same dead PID must never both enter the sync worktree.
exec 9>"${LOCK_DIR}/guard"
if perl -MFcntl=:flock -e 'flock(STDIN, LOCK_EX | LOCK_NB) or exit($!{EWOULDBLOCK} ? 1 : 2)' <&9; then
  owner="$(cat "${LOCK_DIR}/pid" 2>/dev/null || true)"
  if [[ "${owner}" =~ ^[1-9][0-9]*$ ]] && kill -0 "${owner}" 2>/dev/null; then
    log "Another sync (PID ${owner}) is running; skipping."
    exit 0
  fi
  if [ -n "${owner}" ]; then log "Recovering stale sync lock (PID ${owner})."; fi
else
  lock_status=$?
  if [ "${lock_status}" -eq 1 ]; then log "Another sync is running; skipping."; exit 0; fi
  log "Cannot acquire the sync lock (exit ${lock_status})."
  exit "${lock_status}"
fi
echo "$$" > "${LOCK_DIR}/pid"
trap 'rm -f "${LOCK_DIR}/pid" "${PENDING_STATE}"' EXIT
trap 'exit 1' HUP INT TERM

fetch_origin() {
  local attempt
  for attempt in 1 2 3; do
    if git -C "${REPO_DIR}" fetch --quiet origin master; then return 0; fi
    log "Fetch origin/master failed (attempt ${attempt}/3)."
    if [ "${attempt}" -lt 3 ]; then sleep "$((attempt * 2))"; fi
  done
  return 1
}

publish_news() {
  local attempt
  for attempt in 1 2 3; do
    fetch_origin || return 1
    if ! git -C "${WORKTREE_DIR}" rebase --quiet origin/master; then
      git -C "${WORKTREE_DIR}" rebase --abort || true
      log "Rebase onto origin/master failed. Next run will recompute from origin/master."
      return 1
    fi
    if git -C "${WORKTREE_DIR}" push --quiet origin HEAD:master; then
      log "Pushed updated news to origin/master."
      return 0
    fi
    log "Push to origin/master failed (attempt ${attempt}/3)."
    if [ "${attempt}" -lt 3 ]; then sleep "$((attempt * 2))"; fi
  done
  return 1
}

# Load local .env if present (contains GLM_API_KEY / AIHOT_LLM_API_KEY; never committed)
if [ -f "${REPO_DIR}/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "${REPO_DIR}/.env"
  set +a
fi

# Fallback: read enabled GLM provider keyFile & baseURL directly from loom's providers.json (in-memory only)
if [ -z "${AIHOT_LLM_API_KEY:-}" ] && [ -z "${GLM_API_KEY:-}" ]; then
  LOOM_PROVIDERS="${HOME}/Library/Application Support/ModelHub/.local/providers.json"
  if [ -f "${LOOM_PROVIDERS}" ]; then
    LOOM_GLM_KEY="$(node -e "
      const fs = require('fs'), path = require('path');
      const p = process.argv[1];
      const cfg = JSON.parse(fs.readFileSync(p, 'utf8'));
      for (const [id, v] of Object.entries(cfg.providers || {})) {
        if (v && v.enabled !== false && /glm|bigmodel/i.test(id + ' ' + (v.prefix || '') + ' ' + (v.baseURL || '')) && v.keyFile) {
          const kf = path.isAbsolute(v.keyFile) ? v.keyFile : path.join(path.dirname(p), v.keyFile);
          if (fs.existsSync(kf)) {
            process.stdout.write(fs.readFileSync(kf, 'utf8').trim());
            process.exit(0);
          }
        }
      }
    " "${LOOM_PROVIDERS}" 2>/dev/null || true)"
    if [ -n "${LOOM_GLM_KEY}" ]; then
      export GLM_API_KEY="${LOOM_GLM_KEY}"
      unset LOOM_GLM_KEY
    fi
  fi
fi

log "Starting local AIHOT news sync."
if [ -z "${AIHOT_LLM_API_KEY:-}" ] && [ -z "${GLM_API_KEY:-}" ] && [ -z "${ZHIPU_API_KEY:-}" ] && [ -z "${OPENAI_API_KEY:-}" ]; then
  log "Missing LLM API key in ${REPO_DIR}/.env; skipping."
  exit 0
fi

fetch_origin
# Inside the repo, rev-parse alone can walk up to the primary checkout.
# Only reset a linked worktree rooted at the exact path and sharing our Git metadata.
common_dir="$(git -C "${REPO_DIR}" rev-parse --path-format=absolute --git-common-dir)"
valid_worktree() {
  local gitdir
  [ -f "${WORKTREE_DIR}/.git" ] &&
    git -C "${WORKTREE_DIR}" rev-parse --is-inside-work-tree >/dev/null 2>&1 &&
    [ "$(git -C "${WORKTREE_DIR}" rev-parse --show-toplevel)" = "${WORKTREE_DIR}" ] &&
    [ "$(git -C "${WORKTREE_DIR}" rev-parse --path-format=absolute --git-common-dir)" = "${common_dir}" ] || return 1
  gitdir="$(git -C "${WORKTREE_DIR}" rev-parse --absolute-git-dir)" || return 1
  [ "$(cat "${gitdir}/gitdir" 2>/dev/null)" = "${WORKTREE_DIR}/.git" ] &&
    [ ! -d "${gitdir}/rebase-merge" ] && [ ! -d "${gitdir}/rebase-apply" ]
}
if ! valid_worktree || ! git -C "${WORKTREE_DIR}" checkout --quiet --detach --force origin/master; then
  log "Recreating missing or invalid sync worktree at ${WORKTREE_DIR}."
  rm -rf -- "${WORKTREE_DIR}"
  git -C "${REPO_DIR}" worktree prune --expire now
  git -C "${REPO_DIR}" worktree add --quiet --detach "${WORKTREE_DIR}" origin/master
fi

# Symlink dependencies from the primary checkout.
if [ ! -e "${WORKTREE_DIR}/node_modules" ] && [ -d "${REPO_DIR}/node_modules" ]; then
  ln -sfn "${REPO_DIR}/node_modules" "${WORKTREE_DIR}/node_modules"
fi

# Advance source intervals only after the resulting data has been published.
rm -f "${PENDING_STATE}"
if [ -f "${STATE_FILE}" ]; then cp "${STATE_FILE}" "${PENDING_STATE}"; fi
cd "${WORKTREE_DIR}"
node tools/aihot-sync.js \
  --due-state="${PENDING_STATE}" \
  --hours=36 \
  --max-candidates=25 \
  --max-new=12

if [ -n "$(git status --porcelain -- source/_data/news.json source/_data/news-hot.json)" ]; then
  git add -- source/_data/news.json source/_data/news-hot.json
  git commit --quiet -m "chore(news): local AIHOT news sync"
  publish_news
else
  log "No news changes to publish."
fi
if [ -f "${PENDING_STATE}" ]; then mv -f "${PENDING_STATE}" "${STATE_FILE}"; fi
