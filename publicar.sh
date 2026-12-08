#!/bin/sh
# Gera um número de versão novo e publica
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d%H%M%S)
cp ../trocas/index.html fonte/index.html 2>/dev/null || true   # cópia da fonte guardada no GitHub
sed "s/__VERSAO__/$V/" ../trocas/index.html > public/index.html 2>/dev/null || sed -i "s/const APP_VERSAO = \"[^\"]*\"/const APP_VERSAO = \"$V\"/" public/index.html
printf "%s" "$V" > public/versao.txt
npx wrangler deploy
