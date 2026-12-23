#!/usr/bin/env bash
# Usage: launch-codex.sh <job> <branch> <brief file name>   -- Codex gpt-6.2-sol, medium effort.
set -u
JOB="$1"; BRANCH="$2"; BRIEF="$3"
ROOT=C:/mex-test-tmp/da2
DIR=$ROOT/$JOB
mkdir -p "$ROOT/runs" "$ROOT/scratch/$JOB/tmp" "$ROOT/progress" "$ROOT/reports"
STAMP=$(date +%H%M%S)
LOG="$ROOT/runs/$JOB-$STAMP.log"; LAST="$ROOT/runs/$JOB-$STAMP.last.md"
WIN_DIR=$(cygpath -w "$DIR")
RULES=$(cat "$ROOT/briefs/${RULESFILE:-00-rules-codex.md}")
RULES=${RULES//@WORKSPACE@/$WIN_DIR}
RULES=${RULES//@BRANCH@/$BRANCH}
RULES=${RULES//@JOB@/$JOB}
cd "$DIR"
{ printf '%s\n\n' "$RULES"; cat "$ROOT/briefs/$BRIEF"; } | codex exec --skip-git-repo-check -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -s danger-full-access -C "$DIR" -o "$LAST" - > "$LOG" 2>&1
echo "codex exit $?" >> "$LOG"
echo "$LOG"
