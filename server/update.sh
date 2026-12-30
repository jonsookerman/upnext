#!/bin/sh
# Downloads the latest index.html from GitHub into the site's html folder.
# The current page is kept if the download fails or looks incomplete.
# Usage: update.sh [site folder]   (default: the folder this script is in)
set -u
URL="${UPNEXT_URL:-https://raw.githubusercontent.com/jonsookerman/upnext/main/index.html}"
SITE="${1:-$(cd "$(dirname "$0")" && pwd)}"
PAGE="$SITE/html/index.html"

say() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*"; }
keep() { say "Kept the current page: $*"; exit 1; }

mkdir -p "$SITE/html" || keep "cannot create $SITE/html"
# Same disk as the page, so the final move swaps it in one step.
NEW=$(mktemp "$SITE/.index.XXXXXX") || keep "cannot write to $SITE"
trap 'rm -f "$NEW"' EXIT

curl -fsSL --retry 3 --connect-timeout 15 --max-time 120 -o "$NEW" "$URL" || keep "download failed"
[ "$(wc -c < "$NEW")" -ge 30000 ] || keep "the download is too small"
grep -q '^const SHOWS = \[' "$NEW" || keep "the download has no listings"
tail -n 3 "$NEW" | grep -qi '</html>' || keep "the download is cut off"

if [ -f "$PAGE" ] && cmp -s "$NEW" "$PAGE"; then exit 0; fi
chmod 644 "$NEW" && mv -f "$NEW" "$PAGE" || keep "cannot replace $PAGE"
say "Updated the page"
