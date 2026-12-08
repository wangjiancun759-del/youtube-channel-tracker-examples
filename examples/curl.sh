#!/usr/bin/env bash
# Run YouTube Channel Tracker synchronously and print the result rows.
# Usage: export APIFY_TOKEN=...; bash curl.sh
set -euo pipefail
: "${APIFY_TOKEN:?Set APIFY_TOKEN first (Apify Console > Settings > API & Integrations)}"

curl -sS --fail-with-body -X POST \
  "https://api.apify.com/v2/acts/duongtuanvu1111~youtube-channel-tracker/run-sync-get-dataset-items?clean=true" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "channels": ["@mkbhd", "https://www.youtube.com/@veritasium"],
    "onlyChanges": true,
    "trackViewGrowth": false
  }'
echo
