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

# push NAME ENVIRONMENTS TYPE_FLAG: overwrites in place (nothing is deleted
# first) and retries, because the Vercel API occasionally drops a request.
push() {
  local attempt log
  for attempt in 1 2 3; do
    if log=$(value_of "$1" | vercel env add "$1" "$2" "$3" \
      --force --non-interactive 2>&1); then
      return 0
    fi
    sleep 2
  done
  echo "✗ $1 ($2) konnte nicht gesetzt werden:" >&2
  echo "$log" >&2
  exit 1
}

for name in "${VARS[@]}"; do
  if ! value_of "$name" >/dev/null; then
    echo "✗ $name fehlt oder ist leer in .env – abgebrochen." >&2
    exit 1
  fi
done

for name in "${VARS[@]}"; do
  echo "→ $name"

  # Production + Preview: Secret (hidden in the dashboard).
  push "$name" production,preview --sensitive
  # Development: Vercel does not allow Secrets here, so it is stored as
  # Config (readable via 'vercel env pull').
  push "$name" development --no-sensitive

  echo "  ✓ Production, Preview, Development"
done

echo
echo "Fertig. Aktueller Stand:"
vercel env ls 2>/dev/null | sed -n '/ name /,/^$/p' | sed -E 's/eyJ[^ ]*/<value>/'
echo
echo "Hinweis: Neue Werte wirken erst nach einem neuen Deployment."
