# Gravador das demonstrações do site

Grava o painel de verdade, com banco falso e dados inventados, e salva os vídeos em `midia/`. Nada daqui vai para o servidor (a pasta `_blog` fica fora da imagem).

Na pasta `_blog/gravador/ferramentas`, um nicho por vez e com o computador livre:

1. `npm ci` (só na primeira vez)
2. `node congelar-painel.cjs <commit do painel>` monta uma cópia do painel naquela versão
3. `node gravar-demo.cjs <nicho>`: clinicas, restaurantes, advocacia, contabilidade, estetica, eventos ou lojas
4. Na raiz do site: `node _blog/gerar.mjs`

Para conferir, com o site aberto em `localhost:4696`: `node testar-site.cjs inicio|nichos|calmo|agenda|sobre|peso`.

Use só dados inventados: nunca nome, logo, foto ou número de cliente real.
