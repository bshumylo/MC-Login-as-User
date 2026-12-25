#!/usr/bin/env bash
# The same file is used in every MC extension repository.
#
# Puts "checkVersionUrl" into the manifest of a built extension ZIP and checks it.
# EspoCRM reads this field at install. Its daily job then asks
# <checkVersionUrl>release/latest/?name=<extension name> for {"version": "..."}
# and shows a new version in the admin notifications.
#
# Usage: check-version-url.sh <version file> [<zip>]
#   <version file> is extension.json (ext-template) or manifest.json.
#   Without <zip>, only the URL in the version file is checked.
#
# - The version file has no "checkVersionUrl": nothing to do, exit 0.
# - The URL must be https://<owner>.github.io/<repository>/ of this repository
#   (GITHUB_REPOSITORY), because the release workflow publishes the answer there.
# - ext-template does not copy the field into the manifest, so it is added here.
# - Prints the URL on stdout. Messages go to stderr.
set -euo pipefail

version_file="${1:?version file is required}"
zip_path="${2:-}"

url=$(jq -r '.checkVersionUrl // empty' "$version_file")
if [ -z "$url" ]; then
  echo "No checkVersionUrl in $version_file. Update notifications are off." >&2
  exit 0
fi

full_name="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is required (owner/repository)}"
owner="${full_name%%/*}"
repo="${full_name#*/}"
expected="https://${owner,,}.github.io/${repo}/"
if [ "$url" != "$expected" ]; then
  echo "::error::checkVersionUrl in $version_file is \"$url\". It must be \"$expected\"." >&2
  exit 1
fi

if [ -z "$zip_path" ]; then
  echo "checkVersionUrl = $url" >&2
  echo "$url"
  exit 0
fi

manifest_url=$(unzip -p "$zip_path" manifest.json | jq -r '.checkVersionUrl // empty')
if [ "$manifest_url" != "$url" ]; then
  tmp=$(mktemp -d)
  unzip -p "$zip_path" manifest.json | jq --arg url "$url" '.checkVersionUrl = $url' > "$tmp/manifest.json"
  zip_abs=$(realpath "$zip_path")
  (cd "$tmp" && zip -q "$zip_abs" manifest.json)
  rm -rf "$tmp"
  unzip -tq "$zip_path" >&2
fi

manifest_url=$(unzip -p "$zip_path" manifest.json | jq -r '.checkVersionUrl // empty')
if [ "$manifest_url" != "$url" ]; then
  echo "::error::manifest.json in $zip_path has checkVersionUrl \"$manifest_url\", not \"$url\"." >&2
  exit 1
fi

echo "manifest.json in $zip_path: checkVersionUrl = $url" >&2
echo "$url"
