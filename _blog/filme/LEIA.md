# Os filmes do site

Um filme em motion para o início (`geral`) e um para cada nicho, feitos com Remotion. Cada um conta a mesma história em 24 segundos: o WhatsApp atende, o resultado cai no painel, o assistente responde uma pergunta e a postagem sai sozinha. A última cena é igual à primeira, para repetir sem corte.

- `src/roteiros.js`: os textos de cada filme (empresa inventada, conversa, legendas, postagem)
- `src/Filme.jsx`: os tempos e a câmera · `src/pecas.jsx`: o painel, o WhatsApp, o cardápio e a postagem · `src/base.jsx`: fundo e legenda
- `telas/`: as fotos do painel real, feitas por `../gravador/ferramentas/fotos-filme.cjs` (não vão para o repositório)

O Remotion é gratuito para empresas de até três pessoas; acima disso, pede licença (remotion.dev/license).

Para refazer:

1. `npm ci` (só na primeira vez)
2. `node ../gravador/ferramentas/fotos-filme.cjs` e `CEL=1 node ../gravador/ferramentas/fotos-filme.cjs`
3. `node renderizar.mjs geral --olhar 0,5.6,9.6,16.8,21.8` mostra quadros parados em `saida/`
4. `node renderizar.mjs` faz todos (perto de 45 minutos) e salva em `/midia`: `<id>` deitado para o computador e `<id>-alto` para o celular
5. Na raiz do site: `node _blog/gerar.mjs`
