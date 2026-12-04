#!/usr/bin/env bash
# Stop: a backstop for the documentation contract. Runs at the end of every turn
# and stays silent unless this session made a commit that left the state file
# behind. Each batch of commits gets at most one reminder.
set -uo pipefail
INPUT=$(cat)
. "$(dirname "$0")/sk-common.sh"

# Set by Claude Code when a Stop hook has already blocked this turn. Always yield.
[ "$(jget stop_hook_active)" = "true" ] && exit 0
in_git || exit 0
# Personal mode with no STATE.md: the kit was removed or never finished. Stay quiet.
[ "$MODE" = team ] || [ -f "$DIR/$STATE_REL" ] || exit 0

MARK="$MARKS/base-$(sid)"
[ -f "$MARK" ] || exit 0          # no baseline: not a session we saw start
BASE=$(cat "$MARK")
HEAD=$(head_sha)
[ "$BASE" = "$HEAD" ] && exit 0   # no new commits since the last check

# Move the baseline now, so these commits are judged once whatever happens next.
printf '%s\n' "$HEAD" > "$MARK"

if [ "$BASE" != none ] && git -C "$DIR" cat-file -e "$BASE^{commit}" 2>/dev/null; then
  RANGE="$BASE..HEAD"
else
  RANGE="HEAD"
fi

# Only this person's own commits count. Commits pulled from teammates move HEAD
# too, and must not trigger a reminder.
EMAIL=$(git -C "$DIR" config user.email 2>/dev/null)
if [ -n "$EMAIL" ]; then
  MINE=$(git -C "$DIR" log --no-merges -F --committer="$EMAIL" --format=%H "$RANGE" 2>/dev/null | head -1)
else
  MINE=$(git -C "$DIR" log --no-merges --format=%H "$RANGE" 2>/dev/null | head -1)
fi
[ -n "$MINE" ] || exit 0

# Already handled: the state file is part of those commits, or is being edited now.
[ -n "$(git -C "$DIR" log --format=%H "$RANGE" -- "$STATE_REL" 2>/dev/null | head -1)" ] && exit 0
[ -n "$(git -C "$DIR" status --porcelain -- "$STATE_REL" 2>/dev/null)" ] && exit 0

cat >&2 <<MSG
Work was committed but $STATE_REL was not updated with it. Before finishing:

1. Overwrite $STATE_REL — current focus, in flight, blocked, next step. Keep it short.
2. GOTCHAS.md — add a line if time was lost to something non-obvious. Delete any line whose trap is now fixed.
3. DECISIONS.md — add a dated entry if a choice was made with a real alternative rejected.
4. BACKLOG.md — add anything found and deferred. Delete anything now done.
5. Commit these doc updates the way CLAUDE.md's workflow says.

If the commit truly changed nothing worth recording, say so in one line and finish.
This reminder comes once per batch of commits.
MSG
exit 2
