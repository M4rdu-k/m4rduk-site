#!/usr/bin/env bash
# Assemble only the shipped files into _site for a Cloudflare preview.
# Never uploads qa/, .impeccable/, PRODUCT.md or DESIGN.md.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site
mkdir -p _site
cp index.html styles.css main.js _site/
cp -r assets _site/assets
echo "staged: $(find _site -type f | wc -l) files, $(du -sk _site | cut -f1) KB"
