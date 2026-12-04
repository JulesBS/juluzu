#!/usr/bin/env bash
# SessionStart: remember where the repo was, then print the state so the
# session opens knowing where things stand. Never blocks.
set -uo pipefail
INPUT=$(cat)
. "$(dirname "$0")/sk-common.sh"
in_git || exit 0

mkdir -p "$MARKS"
MARK="$MARKS/base-$(sid)"
# Written once per session. Resume and compaction keep the session id, so the
# baseline survives them.
[ -f "$MARK" ] || head_sha > "$MARK"
# Sweep baselines left by sessions that ended long ago.
find "$MARKS" -type f -mtime +7 -delete 2>/dev/null

if [ -f "$DIR/$STATE_REL" ]; then
  echo "=== $STATE_REL ==="
  cat "$DIR/$STATE_REL"
elif [ "$MODE" = team ]; then
  echo "No state file for you yet. Create $STATE_REL (same format as the others in .claude/state/) with your first commit."
fi

# Team mode: one line per teammate — who, when they last updated, what they are on.
if [ "$MODE" = team ]; then
  for f in "$DIR"/.claude/state/*.md; do
    [ -e "$f" ] || continue
    [ "$f" = "$DIR/$STATE_REL" ] && continue
    when=$(git -C "$DIR" log -1 --format=%cr -- "$f" 2>/dev/null)
    focus=$(sed -n 's/^focus: *//p' "$f" | head -1)
    echo "--- $(basename "$f" .md) [${when:-not committed yet}] ${focus:-no focus set}"
  done
fi
exit 0
