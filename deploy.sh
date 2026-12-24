#!/bin/sh
# Build and publish dist/ to the gh-pages branch, keeping its history.
set -e
cd "$(dirname "$0")"; python3 build.py
W=$(mktemp -d); trap 'git worktree remove --force "$W" 2>/dev/null || true' EXIT
if git fetch -q origin gh-pages 2>/dev/null; then git worktree add -q --detach "$W" FETCH_HEAD; else git worktree add -q --detach "$W"; (cd "$W" && git checkout -q --orphan pages-tmp && git rm -rfq .); fi
(cd "$W" && git rm -rfq --ignore-unmatch . && cp -r "$OLDPWD"/dist/. . && git add -A && if git diff --cached --quiet; then echo "nothing new to publish"; else git commit -qm "${1:-Deploy web app}" && git push origin HEAD:gh-pages; fi)
git branch -D pages-tmp 2>/dev/null || true
