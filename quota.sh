#!/bin/bash
# Output JSON: { claude: {...}, copilot: {...} }
#
# Claude:
#   - official % : Anthropic's exact 5h / weekly / sonnet % (same as the app),
#     fetched from your logged-in claude.ai browser session via claude_official.py
#     (decrypts Edge/Chrome cookies + curl_cffi to pass Cloudflare). Cached.
#   - live      : ccusage parses ~/.claude logs for this block's cost / burn (no API).
# Copilot: https://api.github.com/copilot_internal/user (editor quota UI; gh token).
#
# Requires: jq, curl, ccusage; ./.venv (python + curl_cffi) for official %.

set -o pipefail
export PATH="$HOME/.bun/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

DIR="$(cd "$(dirname "$0")" && pwd)"
STATE_FILE="${TMPDIR:-/tmp}/quota_widget_claude.json"
CCUSAGE_CACHE="${TMPDIR:-/tmp}/quota_widget_ccusage.json"
OFFICIAL_TTL="${CLAUDE_OFFICIAL_TTL:-120}"   # seconds between claude.ai usage fetches
NOW=$(date +%s)

# ---------- Claude plan label (from Keychain) ----------
CRED_BLOB=$(security find-generic-password -s 'Claude Code-credentials' -w 2>/dev/null)
TIER=$(printf '%s' "$CRED_BLOB" | jq -r '.claudeAiOauth.rateLimitTier // empty' 2>/dev/null)
SUB=$(printf '%s'  "$CRED_BLOB" | jq -r '.claudeAiOauth.subscriptionType // empty' 2>/dev/null)
case "$TIER" in
  *max_20x) PLAN="Max 20x" ;;
  *max_5x)  PLAN="Max 5x" ;;
  *pro*)    PLAN="Pro" ;;
  *)        PLAN=$(printf '%s' "$SUB" | awk 'NF{print toupper(substr($0,1,1)) substr($0,2)}') ;;
esac

# ---------- Claude official % (claude.ai web session, cached) ----------
official='null'; official_as_of=0; official_status="syncing"
if [ -f "$STATE_FILE" ]; then
  official=$(jq -c '.official // null'          "$STATE_FILE" 2>/dev/null || echo null)
  official_as_of=$(jq -r '.official_as_of // 0' "$STATE_FILE" 2>/dev/null || echo 0)
fi
case "$official_as_of" in ''|*[!0-9]*) official_as_of=0 ;; esac

if [ $((NOW - official_as_of)) -ge "$OFFICIAL_TTL" ]; then
  VENV_PY="$DIR/.venv/bin/python"
  if [ -x "$VENV_PY" ] && [ -f "$DIR/claude_official.py" ]; then
    res=$("$VENV_PY" "$DIR/claude_official.py" 2>/dev/null)
    if printf '%s' "$res" | jq -e '.five_hour' >/dev/null 2>&1; then
      official=$(printf '%s' "$res" | jq -c '{five_hour, seven_day, seven_day_opus, seven_day_sonnet}')
      official_as_of=$NOW; official_status="ok"
    else
      official_status=$(printf '%s' "$res" | jq -r '.error // "fetch_failed"' 2>/dev/null)
    fi
  else
    official_status="no_venv"
  fi
fi
# Display status: prefer showing the (possibly stale) official numbers.
if [ "$official" != "null" ]; then
  if [ $((NOW - official_as_of)) -lt 900 ]; then official_status="ok"; else official_status="stale"; fi
fi

jq -n --argjson o "$official" --argjson a "$official_as_of" --arg s "$official_status" \
  '{official:$o, official_as_of:$a, official_status:$s}' > "$STATE_FILE" 2>/dev/null

# ---------- Claude live block (ccusage, local logs; cached ~50s) ----------
live_json='null'
CCUSAGE_BIN=$(command -v ccusage 2>/dev/null)
if [ -n "$CCUSAGE_BIN" ]; then
  cc=''
  if [ -f "$CCUSAGE_CACHE" ]; then
    age=$((NOW - $(stat -f %m "$CCUSAGE_CACHE" 2>/dev/null || echo 0)))
    [ "$age" -lt 50 ] && cc=$(cat "$CCUSAGE_CACHE")
  fi
  if [ -z "$cc" ]; then
    cc=$("$CCUSAGE_BIN" blocks --active --json 2>/dev/null)
    [ -n "$cc" ] && printf '%s' "$cc" > "$CCUSAGE_CACHE"
  fi
  live_json=$(printf '%s' "$cc" | jq -c '
    (.blocks // [] | map(select(.isActive)) | .[0]) as $b
    | if $b == null then null else {
        cost:          ($b.costUSD // 0),
        tpm:           ($b.burnRate.tokensPerMinute // 0),
        remaining_min: ($b.projection.remainingMinutes // null)
      } end' 2>/dev/null || echo null)
fi

# ---------- assemble Claude ----------
claude_json=$(jq -nc \
  --argjson official "$official" \
  --arg     status   "$official_status" \
  --argjson as_of    "$official_as_of" \
  --argjson live     "$live_json" \
  '{official:$official, official_status:$status, official_as_of:$as_of, live:$live}')
[ -n "$PLAN" ] && claude_json=$(printf '%s' "$claude_json" | jq -c --arg p "$PLAN" '. + {plan:$p}')

# ---------- Copilot (official copilot_internal quota snapshots) ----------
copilot_json='{"error":"gh not configured"}'

# The active gh account may differ from the one holding the Copilot seat.
# Set COPILOT_GH_USER in ~/.zshenv to pin it.
TOKEN="${GITHUB_TOKEN:-}"
if [ -z "$TOKEN" ] && command -v gh >/dev/null 2>&1; then
  if [ -n "${COPILOT_GH_USER:-}" ]; then
    TOKEN=$(gh auth token -u "$COPILOT_GH_USER" 2>/dev/null)
  fi
  [ -z "$TOKEN" ] && TOKEN=$(gh auth token 2>/dev/null)
fi

if [ -n "$TOKEN" ]; then
  raw=$(curl -sS \
    -H "Authorization: token $TOKEN" \
    -H "Accept: application/json" \
    https://api.github.com/copilot_internal/user)
  copilot_json=$(printf '%s' "$raw" | jq -c '
    if (.quota_snapshots? | type) != "object" then
      {error: (.message // "no quota_snapshots")}
    else
      {
        plan:       (.copilot_plan // "copilot"),
        reset_date: (.quota_reset_date // null),
        quotas: [
          .quota_snapshots | to_entries[]
          | (.value.entitlement // 0)    as $ent
          | (.value.remaining   // 0)    as $rem
          | (.value.unlimited   // false) as $unl
          | {
              id:          .key,
              unlimited:   $unl,
              none:        (($ent == 0) and ($unl | not)),
              entitlement: $ent,
              used:        ($ent - $rem),
              pct: (if $unl then 0
                    elif $ent == 0 then 0
                    else (100 - (.value.percent_remaining // 100)) end)
            }
        ]
      }
    end' 2>/dev/null || echo '{"error":"parse failed"}')
fi

printf '{"claude":%s,"copilot":%s}\n' "$claude_json" "$copilot_json"
