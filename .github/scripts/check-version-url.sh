#!/usr/bin/env bash
# The same file is used in every MC extension repository.
#
# Puts "checkVersionUrl" into the manifest of a built extension ZIP and checks it.
# EspoCRM reads this field at install. Its daily job then asks
# <checkVersionUrl>release/latest/?name=<extension name> for {"version": "..."}
# and shows a new version in the admin notifications.
#
# Usage: check-version-url.sh <zip> <version file>
#   <version file> is extension.json (ext-template) or manifest.json.
#
# - The version file has no "checkVersionUrl": nothing to do, exit 0.
# - The URL must be https://<owner>.github.io/<repository>/ of this repository
#   (GITHUB_REPOSITORY), because the release workflow publishes the answer there.
# - ext-template does not copy the field into the manifest, so it is added here.
# - Prints the URL on stdout. Messages go to stderr.
set -euo pipefail

zip_path="${1:?zip path is required}"
version_file="${2:?version file is required}"

url=$(jq -r '.checkVersionUrl // empty' "$version_file")
if [ -z "$url" ]; then
  echo "No checkVersionUrl in $version_file. Update notifications are off." >&2
  exit 0
fi

owner="${GITHUB_REPOSITORY%%/*}"
repo="${GITHUB_REPOSITORY#*/}"
expected="https://${owner,,}.github.io/${repo}/"
if [ "$url" != "$expected" ]; then
  echo "::error::checkVersionUrl in $version_file is \"$url\". It must be \"$expected\"." >&2
  exit 1
fi

manifest_url=$(unzip -p "$zip_path" manifest.json | jq -r '.checkVersionUrl // empty')
if [ "$manifest_url" != "$url" ]; then
  tmp=$(mktemp -d)
  unzip -p "$zip_path" manifest.json | jq --arg url "$url" '.checkVersionUrl = $url' > "$tmp/manifest.json"
  zip_abs=$(realpath "$zip_path")
  (cd "$tmp" && zip -q "$zip_abs" manifest.json)
  rm -rf "$tmp"
fi

manifest_url=$(unzip -p "$zip_path" manifest.json | jq -r '.checkVersionUrl // empty')
if [ "$manifest_url" != "$url" ]; then
  echo "::error::manifest.json in $zip_path has checkVersionUrl \"$manifest_url\", not \"$url\"." >&2
  exit 1
fi

echo "manifest.json in $zip_path: checkVersionUrl = $url" >&2
echo "$url"
