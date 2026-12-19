# Site da VCA Company

O site inteiro é HTML pronto (o Google lê sem rodar JavaScript), gerado a partir dos textos desta pasta com `node _blog/gerar.mjs`.
Não edite os arquivos `.html` da raiz, de `/en`, `/es`, `/automacoes` e `/blog`: eles são refeitos a cada geração.
Esta pasta `_blog` fica no GitHub, mas não vai para o servidor.

## Onde mexer

| O que | Onde |
| --- | --- |
| Textos do início, automações, soluções, planos, sobre nós, rodapé e conversa com o assistente | `textos/pt.mjs`, `textos/en.mjs` e `textos/es.mjs` (os três têm os mesmos campos; se faltar um, o gerador para) |
| Desenho dessas páginas | `modelo.mjs` e `../vca.css` |
| Depoimentos | `depoimentos.mjs` |
| Páginas de nicho, revenda, termos e privacidade | `nichos.mjs`, `revenda.mjs`, `legais.mjs` (estilo em `../conteudo.css`) |
| Comportamento (menus, vídeos, tema) | `../vca.js` |
| A conversa com o assistente | `../agente.js` e `../agente.css`; perguntas e respostas em `chat` dentro de `textos/*.mjs` |
| Textos que o João edita no painel | `CAMPOS` em `inicio.mjs`. `node _blog/gerar.mjs --campos` mostra a lista para o `SITE_CAMPOS` do painel |

O site tem português, inglês (`/en`) e espanhol (`/es`). Blog, páginas de nicho, revenda, termos e privacidade são só em português.
Nenhum preço entra no site: o valor sai depois do diagnóstico.

## O boneco do assistente

Quem conversa no site é "o assistente da VCA", sem outro nome, e a chamada é "Fale com a VCA". As seis poses ficam em `../imagens/mascote/`:
`ola`, `feliz`, `piscando`, `pensando`, `falando` e `apontando`, em `.webp` com fundo transparente, 800x1000.

1. Troque o arquivo e rode `node _blog/gravador/ferramentas/mascote.cjs`. Ele faz as versões pequenas (`-p`, 240x300) e avisa se o tamanho,
   a transparência ou o lugar da cabeça estiverem errados. O encaixe certo está no começo desse arquivo.
2. Rode `node _blog/gerar.mjs`. Se ainda houver silhueta provisória, ele avisa: não publique assim.

## Os vídeos em 4K

Em `../midia/`, ponha `NOME-4k.webm` (AV1) e `NOME-4k.mp4` (H.264) ao lado dos de hoje, também nos `-alto`, e rode `node _blog/gerar.mjs`.
O gerador só usa o par completo e mostra quais filmes já estão em 4K. A escolha de cada aparelho está em `../vca.js` (função `fontes`).

## Trocar um depoimento de exemplo por um vídeo de verdade

1. Ponha o vídeo (MP4, em pé, 1080x1920) e uma imagem de capa (WebP) em `videos/depoimentos/`.
2. Em `_blog/depoimentos.mjs`, troque um dos itens com `exemplo: true` por:

   ```
   { video: "/videos/depoimentos/arquivo.mp4", capa: "/videos/depoimentos/arquivo.webp", frase: "Uma frase que a pessoa disse no vídeo",
     frase_en: "...", frase_es: "...", nome: "Nome", cargo: "Cargo", empresa: "Empresa" },
   ```

3. `node _blog/gerar.mjs`. Quando não sobrar nenhum exemplo, o aviso "são exemplos" some sozinho.

Só publique com a autorização por escrito de quem aparece no vídeo.

## Testar

Com o preview `site-vca-local` ligado (porta 4696): `node _blog/gravador/ferramentas/testar-site.cjs geral`, `tela` e `conversa`.
Nenhum teste envia dado nem marca reunião.

## Publicar um artigo novo

1. Crie `_blog/posts/<endereco-do-artigo>.md` copiando o cabeçalho de um artigo existente:

   ```
   ---
   slug: endereco-do-artigo            ← vira www.vcacompany.com/blog/endereco-do-artigo
   titulo: Título que aparece no artigo (H1)
   titulo_seo: Título curto para o Google (até uns 48 caracteres; o site junta " | VCA Company")
   descricao: Resumo para o Google, até 155 caracteres
   resumo: Frase curta para o cartão da lista
   categoria: Automação
   palavra_chave: busca principal que o artigo quer ganhar
   capa: /blog/img/endereco-do-artigo/capa.webp
   capa_alt: Descrição da foto para quem não enxerga e para o Google
   capa_credito: Foto: Nome do fotógrafo / Pexels
   capa_link: https://www.pexels.com/photo/<número>/
   data: 2026-11-02
   atualizado: 2026-12-01             ← opcional, quando revisar o texto
   ---
   ```

2. Escreva o texto em Markdown simples:
   - `## Título de seção` e `### Subtítulo`
   - `- item` e `1. item`
   - `**negrito**`, `*itálico*`, `[link](/blog/outro-artigo)`
   - imagem com legenda, em uma linha sozinha:
     `![descrição da imagem](/blog/img/endereco-do-artigo/tela.webp "Legenda que aparece embaixo")`
   - `[[cta]]` em uma linha sozinha põe a caixa "Diagnóstico gratuito" no meio do texto
   - termine com `## Perguntas frequentes` e cada pergunta em `### Pergunta?` (vira também o FAQ do Google)
   - escreva "em um" / "em uma", nunca "num" / "numa"

   **Imagens:**
   - Fotos: só de bancos com licença livre para uso comercial (Pexels ou Unsplash). Imagem tirada direto do Google
     costuma ter direitos autorais. Dê o crédito do fotógrafo na capa.
   - Telas do sistema: telas reais com dados de exemplo (as dos vídeos em `VCA Company/videos/*/assets/telas` servem).
     Nunca use tela com marca, logo, cardápio ou dado de cliente de verdade; corte a barra lateral quando ela mostrar o logo.
   - Prepare tudo em WebP com `_blog/preparar-imagens.mjs` (corta, reduz e converte). A largura e a altura de cada
     imagem o gerador lê do próprio arquivo.

3. Gere as páginas (na pasta do site):

   ```
   node _blog/gerar.mjs
   ```

   Isso atualiza `blog/`, a lista do blog, os 3 artigos da página inicial nas três línguas, `sitemap.xml`, `blog/feed.xml`, `llms.txt` e `404.html`.

4. (Opcional) Imagem de compartilhamento do artigo, 1200×630, com o título:

   ```
   PUPPETEER=<caminho do puppeteer-core.js> node _blog/imagens.mjs
   node _blog/gerar.mjs
   ```

   Sem ela, o artigo usa `imagens/og-vca.png`.

5. Commit e push no `main`. Depois, implantar o site no EasyPanel da VPS.

## Apagar um artigo

Apague o `.md` em `_blog/posts` e rode `node _blog/gerar.mjs`: a página sai do site, da lista e do sitemap.

## Arquivos

- `posts/*.md`: os textos
- `gerar.mjs`: o gerador (só Node, sem dependências)
- `preparar-imagens.mjs`: corta, reduz e converte fotos e telas para WebP (`blog/img/<slug>/`)
- `imagens.mjs`: logo leve (`imagens/logo-vca.webp`) e imagens de compartilhamento do site e do blog
- `icones.mjs`: os desenhos de linha usados no site
- `../servidor.conf`: as regras do servidor na VPS (endereços sem `.html`, tempo de cache)
- `filme/`: os filmes em motion do início e de cada nicho (Remotion)
- `gravador/`: fotografa as telas do painel com dados inventados e testa o site

## Desenho

Minimalista: fundo branco, letra preta, muito espaço e o dourado só onde conduz (botão, ícone de linha fina, triângulo do método, rodapé
em dourado bem claro). O início segue a referência que o João deu: texto à esquerda e a tela real do sistema aparecendo à direita.

**Botão principal**: o degradê que o João mandou em 19/12/2026, da esquerda para a direita (#D3AE58 0%, #D7B666 50%, #E1C88C 75%, #E2CB92 100%),
com letra em um preto macio (#3F3420, contraste de 5,6 para cima) e canto de 12px. Só ele: sem brilho, relevo, sombra dourada nem outro degradê, que ele recusou no mesmo dia; o teste
`tela` confere. O preto da marca, no texto e nos títulos, é #2F2A23. Título não tem palavra em degradê.

**Cabeçalho**: logo, menu logo depois e as ações na ponta; sem linha embaixo e meio transparente ao rolar. A tela do início mostra "Sua marca".

### Tipografia

Uma família só, a Geist (a que o João mandou), em dois pesos: 400 no texto e 500 em título, botão e rótulo. 600 só em negrito dentro de
texto. O espaço entre letras aperta pouco e só no que é grande; texto corrido e botão ficam no natural.

| Uso | Tamanho (celular a computador) | Altura da linha | Peso | Entre letras |
|---|---|---|---|---|
| Título do início | 40 a 68px | 1,04 | 500 | `--ap-g` (-3,5%) |
| Título das páginas internas | 38 a 64px | 1,04 | 500 | `--ap-g` |
| Título de seção (`.h2`) | 32 a 50px | 1,08 | 500 | `--ap-m` (-2,8%) |
| Subtítulo e nome de item | 18 a 31px | 1,1 a 1,3 | 500 | `--ap-p` (-1,8%) |
| Rótulo curto | 14 a 19px | 1,3 | 500 | `--ap-mini` (-1%) |
| Texto de apoio (`.sub`) | 17 a 19px | 1,55 | 400 | 0 |
| Texto e botão | 16px | 1,6 | 400 e 500 | 0 |
| Selo de página (Geist Mono) | 12px | 1,6 | 500 | +6%, caixa alta |

Largura da linha: até 36em no apoio e 720px nos artigos. Para mudar o aperto das letras no site todo, mexa só nas variáveis `--ap-*` no
começo do `vca.css`.
 No site se fala em automações, não em agentes; o assistente da VCA é quem conversa e marca a reunião.
Os endereços antigos (`/agentes` e as páginas de cada um) são redirecionados em `servidor.conf`.
