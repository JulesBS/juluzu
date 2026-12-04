#!/usr/bin/env bash
# Shared by the starter-kit hooks. Sourced, never run directly.
# Expects INPUT to hold the hook's JSON from stdin.

DIR="${CLAUDE_PROJECT_DIR:-$PWD}"
MARKS="$DIR/.claude/.starter-kit"

# Read one top-level string/boolean field from the hook JSON.
jget() {
  if command -v jq >/dev/null 2>&1; then
    printf '%s' "$INPUT" | jq -r ".$1 // empty" 2>/dev/null
  else
    printf '%s' "$INPUT" | tr ',' '\n' \
      | sed -n "s/.*\"$1\"[[:space:]]*:[[:space:]]*\"\{0,1\}\([^\"},]*\)\"\{0,1\}.*/\1/p" | head -1
  fi
}

# Session id, made safe to use in a file name.
sid() {
  local s
  s=$(jget session_id | tr -cd 'A-Za-z0-9_-')
  printf '%s' "${s:-unknown}"
}

in_git() { git -C "$DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; }
head_sha() { git -C "$DIR" rev-parse HEAD 2>/dev/null || echo none; }

# Team mode is marked by the .claude/state/ folder. Each person's state file is
# worked out here, at run time, from their own git name — never baked in, because
# this script is committed and shared by everyone on the project.
if [ -d "$DIR/.claude/state" ]; then
  MODE=team
  SLUG=$(git -C "$DIR" config user.name 2>/dev/null | tr '[:upper:]' '[:lower:]' \
    | sed 's/[^a-z0-9]\{1,\}/-/g; s/^-//; s/-$//')
  [ -n "$SLUG" ] || SLUG=$(printf '%s' "${USER:-someone}" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9-')
  [ -n "$SLUG" ] || SLUG=someone
  STATE_REL=".claude/state/$SLUG.md"
else
  MODE=personal
  SLUG=""
  STATE_REL="STATE.md"
fi
