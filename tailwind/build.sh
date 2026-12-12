#!/usr/bin/env bash
# Rebuild the static Tailwind stylesheets. Run from anywhere: bash tailwind/build.sh
# Requires Node.js. Installs the pinned Tailwind version into tailwind/node_modules on first run.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -d tailwind/node_modules/tailwindcss ] || npm install --prefix tailwind --no-audit --no-fund --silent
for name in blog home divisions trade; do
  node tailwind/node_modules/tailwindcss/lib/cli.js -c "tailwind/$name.config.js" -i tailwind/input.css -o "assets/css/tw-$name.css" --minify
done
