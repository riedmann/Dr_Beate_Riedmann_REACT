#!/usr/bin/env bash
# Pushes the server-side variables from the local .env to Vercel, for
# Production, Preview (all branches) and Development.
#
# Values are read straight from .env and piped into the Vercel CLI; they
# are never printed. Run from anywhere:  bash scripts/push-env.sh
#
# Not pushed on purpose:
#   BLOB_READ_WRITE_TOKEN  managed by the Vercel Blob store integration
#   VERCEL_OIDC_TOKEN      short-lived, issued by Vercel itself
set -euo pipefail

cd "$(dirname "$0")/.."

VARS=(JSONBIN_ID JSONBIN_KEY ADMIN_PASSWORD TOKEN_SECRET)
# Preview variables that were scoped to a single Git branch; removed so the
# new value applies to every Preview branch.
SCOPED_PREVIEW_BRANCHES=(develop)

[ -f .env ] || { echo "Keine .env gefunden." >&2; exit 1; }
[ -f .vercel/project.json ] || [ -f .vercel/repo.json ] || {
  echo "Ordner ist nicht mit Vercel verknüpft – zuerst 'vercel link' ausführen." >&2; exit 1; }

# Prints one value from .env without a trailing newline (dotenv parsing, so
# values containing '$' such as JSONBin keys are taken literally).
value_of() {
  node --input-type=module -e '
    import { parse } from "dotenv";
    import fs from "fs";
    const v = parse(fs.readFileSync(".env"))[process.argv[1]];
    if (!v) process.exit(1);
    process.stdout.write(v);
  ' "$1"
}

for name in "${VARS[@]}"; do
  if ! value_of "$name" >/dev/null; then
    echo "✗ $name fehlt oder ist leer in .env – abgebrochen." >&2
    exit 1
  fi
done

for name in "${VARS[@]}"; do
  echo "→ $name"

  # Remove every existing entry so no old or branch-scoped value survives.
  for env in production preview development; do
    vercel env rm "$name" "$env" -y >/dev/null 2>&1 || true
  done
  for branch in "${SCOPED_PREVIEW_BRANCHES[@]}"; do
    vercel env rm "$name" preview "$branch" -y >/dev/null 2>&1 || true
  done

  # Production + Preview: Secret (hidden in the dashboard).
  value_of "$name" | vercel env add "$name" production,preview \
    --sensitive --force --non-interactive >/dev/null
  # Development: Vercel does not allow Secrets here, so it is stored as
  # Config (readable via 'vercel env pull').
  value_of "$name" | vercel env add "$name" development \
    --no-sensitive --force --non-interactive >/dev/null

  echo "  ✓ Production, Preview, Development"
done

echo
echo "Fertig. Aktueller Stand:"
vercel env ls 2>/dev/null | sed -n '/ name /,/^$/p' | sed -E 's/eyJ[^ ]*/<value>/'
echo
echo "Hinweis: Neue Werte wirken erst nach einem neuen Deployment."
