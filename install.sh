#!/usr/bin/env bash
set -euo pipefail

REPO_SLUG="${UI_UX_SKILLS_REPO:-Kaivian/ui-ux-agent-skills}"
REF="${UI_UX_SKILLS_REF:-main}"
AGENT="${1:-all}"
SCOPE="${2:-project}"
TARGET_DIR="${3:-$(pwd)}"

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_DIR"
}
trap cleanup EXIT

ARCHIVE_URL="https://github.com/${REPO_SLUG}/archive/refs/heads/${REF}.tar.gz"
echo "Downloading ${REPO_SLUG}@${REF}..."

if command -v curl >/dev/null 2>&1; then
  curl -fsSL "$ARCHIVE_URL" -o "$TMP_DIR/repo.tar.gz"
elif command -v wget >/dev/null 2>&1; then
  wget -qO "$TMP_DIR/repo.tar.gz" "$ARCHIVE_URL"
else
  echo "Error: curl or wget is required." >&2
  exit 1
fi

tar -xzf "$TMP_DIR/repo.tar.gz" -C "$TMP_DIR"
SRC_DIR="$(find "$TMP_DIR" -mindepth 1 -maxdepth 1 -type d | head -n 1)"

if [ -z "$SRC_DIR" ]; then
  echo "Error: failed to unpack repository archive." >&2
  exit 1
fi

if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
  if [ "$NODE_MAJOR" -ge 20 ]; then
    node "$SRC_DIR/bin/cli.mjs" install --agent "$AGENT" --scope "$SCOPE" --target "$TARGET_DIR"
    exit 0
  fi
fi

# Fallback pure-shell installation for environments without Node >= 20
install_skills_into() {
  mkdir -p "$1"
  cp -R "$SRC_DIR/skills/." "$1/"
}

echo "Node.js >= 20 not found; running POSIX shell fallback for agent=${AGENT} scope=${SCOPE}..."
BASE_DIR="$TARGET_DIR"
if [ "$SCOPE" = "user" ]; then
  BASE_DIR="$HOME"
fi

case "$AGENT" in
  all)
    install_skills_into "$BASE_DIR/.agents/skills"
    install_skills_into "$BASE_DIR/.claude/skills"
    install_skills_into "$BASE_DIR/.cursor/skills"
    install_skills_into "$BASE_DIR/.gemini/skills"
    if [ "$SCOPE" = "project" ]; then
      install_skills_into "$BASE_DIR/.github/skills"
      install_skills_into "$BASE_DIR/.windsurf/skills"
      mkdir -p "$BASE_DIR/.cursor/rules"
      cp "$SRC_DIR/.cursor/rules/"*.mdc "$BASE_DIR/.cursor/rules/"
    fi
    ;;
  antigravity|codex)
    install_skills_into "$BASE_DIR/.agents/skills"
    ;;
  claude)
    install_skills_into "$BASE_DIR/.claude/skills"
    ;;
  cursor)
    install_skills_into "$BASE_DIR/.cursor/skills"
    mkdir -p "$BASE_DIR/.cursor/rules"
    cp "$SRC_DIR/.cursor/rules/"*.mdc "$BASE_DIR/.cursor/rules/"
    ;;
  gemini)
    install_skills_into "$BASE_DIR/.gemini/skills"
    ;;
  copilot)
    if [ "$SCOPE" = "user" ]; then
      install_skills_into "$BASE_DIR/.copilot/skills"
    else
      install_skills_into "$BASE_DIR/.github/skills"
    fi
    ;;
  windsurf)
    if [ "$SCOPE" = "user" ]; then
      install_skills_into "$BASE_DIR/.codeium/windsurf/skills"
    else
      install_skills_into "$BASE_DIR/.windsurf/skills"
    fi
    ;;
  *)
    echo "Unsupported agent: $AGENT" >&2
    exit 1
    ;;
esac

echo "Installed ui-ux-agent-skills into $BASE_DIR ($AGENT / $SCOPE)."
