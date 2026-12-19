# Telas do painel para o site

Abre o painel de verdade, com banco falso e dados inventados, para fotografar ou gravar. Nada daqui vai para o servidor (a pasta `_blog` fica fora da imagem).

Na pasta `_blog/gravador/ferramentas`, com o computador livre:

1. `npm ci` (só na primeira vez)
2. `node congelar-painel.cjs <commit do painel>` monta uma cópia do painel naquela versão
3. `node fotografar.cjs` e `node recortar.cjs`: as telas paradas do site (`imagens/painel`)
4. `node fotos-filme.cjs` e, com `CEL=1`, as telas do celular: o material dos filmes (veja `../filme/LEIA.md`). A da advocacia precisa ser pedida sozinha (`node fotos-filme.cjs advocacia`)
5. `node gravar-demo.cjs <nicho>`: uma gravação corrida do painel, em `../olhar/gravacoes` (o site não usa mais)

Para conferir, com o site aberto em `localhost:4696`: `node testar-site.cjs geral|tela|conversa`.

Use só dados inventados: nunca nome, logo, foto ou número de cliente real.
