# Publicar o app MH em app.nutrimatheushenrique.com.br

Cole o texto abaixo no Claude Code, aberto dentro desta pasta (mh-app).

---

Quero publicar este projeto no meu Cloudflare como um Worker com arquivos estáticos, no endereço app.nutrimatheushenrique.com.br. Não mexa no projeto Pages "nutrimatheushenrique", que é o meu site atual. Siga estes passos e me avise antes de qualquer coisa fora deles:

1. Rode `npm install`.
2. Rode `npx wrangler login` e espere eu autorizar no navegador. Depois confirme com `npx wrangler whoami` que a conta é math.nutri97@gmail.com.
3. Confirme que o domínio nutrimatheushenrique.com.br aparece como zona nesta conta (`npx wrangler` ou pelo painel). Se não aparecer, pare e me explique.
4. Crie o banco KV: `npx wrangler kv namespace create SUBS`. Copie o id retornado para `wrangler.toml`, no lugar de COLE_AQUI_O_ID_DO_KV.
5. Gere as chaves de notificação: `npx web-push generate-vapid-keys --json`.
   - Coloque a publicKey em `wrangler.toml`, no lugar de COLE_AQUI_A_CHAVE_PUBLICA.
   - Grave a privateKey como segredo: `npx wrangler secret put VAPID_PRIVATE_KEY` (cole quando pedir). Não salve a chave privada em nenhum arquivo.
   - Guarde as duas chaves em um lugar seguro meu: se a chave privada se perder, os pacientes precisam ativar os lembretes de novo.
6. Rode `npx wrangler deploy`.
7. Teste:
   - `https://app.nutrimatheushenrique.com.br/` abre o app.
   - `https://app.nutrimatheushenrique.com.br/api/vapid` devolve a chave pública.
   - `https://app.nutrimatheushenrique.com.br/#painel` abre o painel do nutricionista.
8. Me mostre os gatilhos agendados (`0 15 * * *` e `0 23 * * *`, que são 12:00 e 20:00 em Brasília) no painel do Worker.

---

## O que tem nesta pasta

- `public/index.html`: o app (trocas, plano, lista de compras, acompanhamento, painel).
- `public/sw.js`: recebe as notificações no celular.
- `public/manifest.webmanifest` e ícones: permitem instalar o app na tela inicial.
- `src/worker.js`: servidor. Guarda as inscrições e envia os lembretes às 12:00 e 20:00, só para quem ainda não marcou "Já tomei".
- `src/webpush.js`: criptografia das notificações (padrão Web Push).
- `wrangler.toml`: configuração do Cloudflare.

## O que fica guardado no servidor

Só de quem ativa os lembretes: o endereço técnico do aparelho, o primeiro nome, a lista de suplementos e o que foi marcado no dia. Nenhum dado do plano alimentar sai do celular do paciente.

## Para atualizar o app depois

Troque o `public/index.html` e rode `npx wrangler deploy` de novo.
