#!/usr/bin/env bash
# Usage: launch-cursor.sh <job> <branch> <brief> [handover]  -- Cursor agent, grok-4.7-xhigh.
set -u
JOB="$1"; BRANCH="$2"; BRIEF="$3"; HO="${4:-}"; MODEL="${MODEL:-grok-4.7-xhigh}"
ROOT=C:/mex-test-tmp/da2; DIR=$ROOT/$JOB
mkdir -p "$ROOT/runs" "$ROOT/scratch/$JOB/tmp" "$ROOT/progress" "$ROOT/reports"
STAMP=$(date +%H%M%S); LOG="$ROOT/runs/$JOB-cursor-$STAMP.log"
WIN_DIR=$(cygpath -w "$DIR")
RULES=$(cat "$ROOT/briefs/${RULESFILE:-00-rules-cursor.md}")
RULES=${RULES//@WORKSPACE@/$WIN_DIR}; RULES=${RULES//@BRANCH@/$BRANCH}; RULES=${RULES//@JOB@/$JOB}
cd "$DIR"
echo "model $MODEL, brief $BRIEF, handover $HO, started $(date '+%F %T')" > "$LOG"
{ printf '%s\n\n' "$RULES"; cat "$ROOT/briefs/$BRIEF"; [ -n "$HO" ] && printf '\n\n%s\n' "$(cat "$ROOT/briefs/$HO")"; } | \
  /c/Users/yasha/AppData/Local/cursor-agent/cursor-agent.cmd -p --force --trust \
  --model "$MODEL" --workspace "$WIN_DIR" --add-dir "$(cygpath -w $ROOT)" >> "$LOG" 2>&1
echo "cursor exit $? at $(date '+%F %T')" >> "$LOG"
echo "$LOG"
