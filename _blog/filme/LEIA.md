# Os filmes do site

Um filme em motion para o início (`geral`) e um para cada nicho, feitos com Remotion. Cada um conta a mesma história em 25 segundos, em seis cenas: o WhatsApp atende e o resultado cai no painel; uma segunda conversa mostra outra automação do nicho (lembrete e Pix, contrato e sinal, guia e nota fiscal, aviso de laudo, venda pela conversa) e o resultado cai em outra página; o assistente pensa (três pontinhos, com o degradê andando) e responde; e a postagem se monta, passa as páginas e sai sozinha. No de restaurante, de 28,65 segundos, quem abre é a mesa: o celular lê o QR Code da plaquinha, abre o cardápio de verdade e o pedido cai na cozinha, e a segunda conversa pede a avaliação e fecha a conta no caixa. A última cena é igual à primeira, para repetir sem corte.

- `src/roteiros.js`: os textos de cada filme (empresa inventada, as duas conversas, legendas, cores da marca, postagem)
- `src/Filme.jsx`: os tempos e a câmera · `src/pecas.jsx`: o painel, o WhatsApp e a postagem · `src/base.jsx`: fundo e legenda
- `src/artes.jsx`: as postagens, um carrossel de três páginas por nicho, todo desenhado em código
- `src/mesa.jsx`: a cena do QR Code · `src/qr.js`: o QR Code, que leva a vcacompany.com/sistema-para-restaurantes
- `fotos/`: o prato, os recortes das fotos do blog e o tampo da mesa. `ferramentas/recortes.cjs` e `ferramentas/mesa.cjs` refazem os arquivos
- `telas/`: as fotos do painel real e do cardápio da mesa, feitas por `../gravador/ferramentas/fotos-filme.cjs` (`destino*.png` é a primeira página, `destinoB*.png` a segunda e `medidas.json` guarda as medidas e as datas que entram nos textos), e as artes paradas em `telas/_artes` (não vão para o repositório)

Cuidados ao mudar uma arte: em saúde, sem promessa de resultado e sem antes e depois; em advocacia, só conteúdo informativo; em obras elétricas, sem citar norma, prazo de lei ou concessionária de verdade. E nenhuma foto aparece maior do que a própria resolução em 4K: as medidas máximas estão no começo de `src/artes.jsx`.

O Remotion é gratuito para empresas de até três pessoas; acima disso, pede licença (remotion.dev/license).

Inglês e espanhol: cada filme existe também como `<id>-en` e `<id>-es`, escritos à mão. As falas e legendas estão em `src/roteiros-linguas.js`; as artes e as palavras dos aparelhos, em `src/lingua.jsx`; as telas do painel, em `../gravador/ferramentas/textos-telas.txt` (português|inglês|espanhol). O que não tiver tradução aparece no terminal como FALTA; nome de pessoa e de empresa é normal na lista. As telas saem com `LINGUA=en` ou `LINGUA=es` no fotos-filme.cjs (com e sem `CEL=1`), e as fotos das páginas de automações com `LINGUA=en node ../gravador/ferramentas/fotografar.cjs ...` e `recortar.cjs`. Depois: `node renderizar.mjs geral-en geral-en-alto`. Nessas línguas não sai .webm, e o em pé sai sem 4K, para o site não ficar pesado.

Para refazer:

1. `npm ci` (só na primeira vez)
2. `node renderizar.mjs --artes` (as capas que aparecem na tela Conteúdos do painel)
3. `node ../gravador/ferramentas/fotos-filme.cjs` e `CEL=1 node ../gravador/ferramentas/fotos-filme.cjs`
4. `node renderizar.mjs geral --olhar 0,2.2,5.6,8.6,10.9,14,16.5,19.5,22,24.6` mostra quadros parados em `saida/`; com `ESCALA=2`, em 4K
5. `node renderizar.mjs` faz todos e salva em `/midia`: `<id>` deitado para o computador e `<id>-alto` para o celular
6. Na raiz do site: `node _blog/gerar.mjs`

De cada filme saem quatro arquivos: `<id>-4k.mp4` (H.264), `<id>.webm` e `<id>.mp4` (a metade do tamanho, como reserva) e o cartaz `<id>.webp`. O deitado tem 3840 x 2160 e o em pé 2160 x 2700, desenhados já nesse tamanho. Cada filme nasce em `saida/prontos` e só vai para `/midia` depois de conferido. As conversões vão em fila, uma por vez, e quem já tem o mestre pronto só é convertido: se parar no meio, é só rodar de novo.
