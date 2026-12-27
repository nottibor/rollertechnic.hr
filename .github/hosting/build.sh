#!/usr/bin/env bash
# Run from the repository root on a clean checkout. All generation is isolated.
set -euo pipefail
root="$(pwd)"
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
python3 -m venv "$stage/venv"
python="$stage/venv/bin/python"
"$python" -m pip install --disable-pip-version-check beautifulsoup4==4.15.0 html5lib==1.1 polib==1.2.0
mkdir "$stage/public"
cp -R css documents fonts images industries js privacy-and-terms services uvex-safety-equipment videos \
  ./*.html robots.txt sitemap.xml "$stage/public/"
(
  cd "$stage/public"
  "$python" "$root/.github/hosting/prepare.py"
  "$python" "$root/.github/i18n/build.py"
  "$python" "$root/.github/i18n/tests/check-pages.py"
  "$python" "$root/.github/hosting/routes.py"
)
# Only replace the previous output once all checks pass.
rm -rf "$root/dist"
mv "$stage/public" "$root/dist"
