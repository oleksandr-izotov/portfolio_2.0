#!/usr/bin/env bash
# Builds the pages and uploads dist/ to the server via tar over ssh.
# Atomic swap: extracts to dist.new/, then moves it over dist/, keeping the
# previous release as dist.bak.prev for a one-command rollback.
#
# Usage:  IZOTOV_SSH_TARGET=deploy@<host> ./deploy/deploy-static.sh
# There is deliberately no default target.

set -euo pipefail

SSH_TARGET="${IZOTOV_SSH_TARGET:?set IZOTOV_SSH_TARGET, e.g. deploy@<host>}"
SSH_KEY="${IZOTOV_SSH_KEY:-}"
SSH_OPTS=(-o StrictHostKeyChecking=accept-new)
if [ -n "$SSH_KEY" ]; then SSH_OPTS+=(-i "$SSH_KEY"); fi
REMOTE_BASE="${IZOTOV_REMOTE_BASE:-/srv/izotov.dev}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Building pages and checking paths"
( cd "$ROOT" && node legal/build.mjs && node start.mjs --check )

# Files from the release archive arrived as 0600. nginx runs as www-data and
# would answer 403 for every one of them, so make the tree world-readable.
chmod -R a+rX "$ROOT/dist"

echo "==> Preparing remote staging dir"
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" \
  "mkdir -p '$REMOTE_BASE' && rm -rf '$REMOTE_BASE/dist.new' && mkdir -p '$REMOTE_BASE/dist.new'"

echo "==> Streaming dist/ via tar over ssh"
tar czf - -C "$ROOT/dist" . \
  | ssh "${SSH_OPTS[@]}" "$SSH_TARGET" "tar xzf - --no-same-owner -C '$REMOTE_BASE/dist.new'"

echo "==> Atomic swap (dist <- dist.new), keeping previous as dist.bak.prev"
ssh "${SSH_OPTS[@]}" "$SSH_TARGET" bash -s <<REMOTE
set -euo pipefail
cd "$REMOTE_BASE"
if [ -d dist ]; then
  rm -rf dist.bak.prev
  mv dist dist.bak.prev
fi
mv dist.new dist
echo "Swap done. Previous release kept as dist.bak.prev."
REMOTE

echo "==> Done. Rollback: ssh \$IZOTOV_SSH_TARGET 'cd $REMOTE_BASE && mv dist dist.bad && mv dist.bak.prev dist'"
