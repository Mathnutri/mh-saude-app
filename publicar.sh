#!/bin/sh
# Gera um número de versão novo e publica
set -e
cd "$(dirname "$0")"
V=$(date +%Y%m%d%H%M%S)
cp ../trocas/index.html fonte/index.html 2>/dev/null || true   # cópia da fonte guardada no GitHub
sed "s/__VERSAO__/$V/" ../trocas/index.html > public/index.html 2>/dev/null || sed -i "s/const APP_VERSAO = \"[^\"]*\"/const APP_VERSAO = \"$V\"/" public/index.html
printf "%s" "$V" > public/versao.txt
# o que mudou (aparece no aviso "Atualização disponível" do painel): NOVIDADE="linha 1\nlinha 2" ./publicar.sh
printf "%b" "${NOVIDADE:-Melhorias no app}" > public/novidade.txt
npx wrangler deploy
# guarda o código no GitHub (Mathnutri/mh-saude-app); se falhar, a publicação continua valendo
if [ -d .git ]; then
  git add -A && git -c user.name="Dr. Matheus" -c user.email="math.nutri97@gmail.com" commit -q -m "Publicação $V

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" || true
  git push -q origin main 2>/dev/null || echo "aviso: não consegui enviar ao GitHub agora"
fi
