# MH Saúde & Performance · app dos pacientes

App em https://app.nutrimatheushenrique.com.br (Cloudflare Worker `mh-app`), painel em `/painel`.

- `fonte/index.html` — o app inteiro (paciente + painel), arquivo-fonte.
- `src/worker.js` — servidor: dados dos pacientes (Cloudflare KV `SUBS`), notificações, lembretes, financeiro, backup.
- `public/` — arquivos publicados (o `index.html` é gerado a partir de `fonte/index.html` no `publicar.sh`).
- `publicar.sh` — publica (precisa de `CLOUDFLARE_API_TOKEN`).

Segredos (nunca no repositório): `ADMIN_SENHA`, `VAPID_PRIVATE_KEY`, `BACKUP_CHAVE` — ficam como *secrets* no Cloudflare.

Segurança dos dados: backup diário no KV (`bkp:AAAA-MM-DD`, 31 dias), versões por paciente (`ver:<id>:<ms>`, 90 dias), cópia semanal no Google Drive.
