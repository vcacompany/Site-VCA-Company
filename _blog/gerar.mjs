/* Gerador do site da VCA Company, sem dependências (só Node). Escreve páginas estáticas, que o Google lê sem rodar JavaScript:
     index.html, automacoes, solucoes, planos, sobre-nos   em português, e as mesmas em /en e /es  (textos em _blog/textos,
                                                        desenho em _blog/modelo.mjs)
     blog/<slug>.html   → www.vcacompany.com/blog/<slug>   (artigos de _blog/posts/*.md, só em português)
     blog/index.html    → www.vcacompany.com/blog
     sistema-para-*.html, revendedores, termos, privacidade   só em português
     chat/<língua>.json → os textos da conversa com o assistente
     blog/feed.xml, 404.html, sitemap.xml e llms.txt
   node _blog/gerar.mjs --campos   mostra a lista dos textos que o painel da VCA deixa editar (SITE_CAMPOS no app.jsx do painel)
   Uso: node _blog/gerar.mjs   (rodar na raiz do repositório ou em qualquer pasta; os caminhos saem deste arquivo) */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { NICHOS } from "./nichos.mjs";
import { REVENDA } from "./revenda.mjs";
import { TERMOS, PRIVACIDADE, EMAIL_CONTATO } from "./legais.mjs";
import { CAMPOS, MARCAS, usados, em4k, filme, integraNicho, logoMarca } from "./inicio.mjs";
import { ic } from "./icones.mjs";
import { SITE, OG_PADRAO, ORG, LINGUAS, esc, jsonLd, tamanhoImg, comVersao, cabeca, topo, rodape, btConversa, btGrande, BOLA, migalhas, faqLd, secFaq, secFinal, cartaoAutomacao, larguraBloco, paginasDasLinguas, arquivoChat, waDe, COMPARTILHA_LI, destaque } from "./modelo.mjs";
import pt from "./textos/pt.mjs";

if (process.argv.includes("--campos")) {   // a lista que o painel mostra em Site > Editar o site
  console.log(JSON.stringify(CAMPOS.map((c) => ({ g: c.g, k: c.k, r: c.r, t: c.t || "texto", p: c.p }))));
  process.exit(0);
}

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const semAcento = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "");
const slugify = (s) => semAcento(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const dataBR = (iso) => { const [a, m, d] = iso.split("-").map(Number); return d + " de " + MESES[m - 1] + " de " + a; };
const escreve = (rel, txt) => { const f = path.join(RAIZ, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt, "utf8"); };

/* ---------- leitura dos artigos ---------- */
function lerPost(arq) {
  const bruto = fs.readFileSync(arq, "utf8").replace(/\r\n/g, "\n");
  const m = bruto.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("sem cabeçalho --- em " + arq);
  const meta = {};
  for (const linha of m[1].split("\n")) {
    const i = linha.indexOf(":"); if (i < 0) continue;
    meta[linha.slice(0, i).trim()] = linha.slice(i + 1).trim().replace(/^"(.*)"$/, "$1");
  }
  for (const k of ["slug", "titulo", "descricao", "data", "categoria"]) if (!meta[k]) throw new Error(`falta "${k}" em ${arq}`);
  meta.titulo_seo = meta.titulo_seo || meta.titulo;
  meta.atualizado = meta.atualizado || meta.data;
  meta.resumo = meta.resumo || meta.descricao;
  if (meta.capa && !tamanhoImg(meta.capa)) throw new Error(`capa não encontrada (${meta.capa}) em ${arq}`);
  if (meta.nicho && !NICHOS.some((n) => n.slug === meta.nicho)) throw new Error(`nicho "${meta.nicho}" não existe em _blog/nichos.mjs (${arq})`);
  const corpo = mdParaHtml(m[2], meta);
  const palavras = m[2].replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/[#>*\-\[\]()]/g, " ").split(/\s+/).filter(Boolean).length;
  return { ...meta, ...corpo, palavras, minutos: Math.max(2, Math.round(palavras / 200)) };
}

function figura(src, alt, legenda, { classe = "post-fig", prioridade = false } = {}) {
  const t = tamanhoImg(src);
  if (!t) throw new Error("imagem não encontrada: " + src);
  const img = `<img src="${esc(comVersao(src))}" alt="${esc(alt)}" width="${t.w}" height="${t.h}"${prioridade ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
  return `<figure class="${classe}"><a href="${esc(comVersao(src))}" target="_blank" rel="noopener" aria-label="Abrir a imagem em tamanho maior">${img}</a>${legenda ? `<figcaption>${legenda}</figcaption>` : ""}</figure>`;
}

/* ---------- Markdown simples → HTML ----------
   ## título · ### subtítulo · - lista · 1. lista numerada · > citação · **negrito** · *itálico* · [texto](link) · `código`
   ![texto alternativo](/blog/img/<slug>/arquivo.webp "legenda") numa linha sozinha = imagem com legenda
   [[cta]] = caixa do diagnóstico gratuito. "## Perguntas frequentes" + "### pergunta" vira também o FAQPage do Google. */
function inline(s) {
  return esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => /^https?:/.test(u) && !u.startsWith(SITE) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}
const textoPuro = (s) => s.replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/(^|[^*])\*([^*]+)\*/g, "$1$2");

function mdParaHtml(md, meta) {
  const out = [], toc = [], faq = [];
  let par = [], lista = null, emFaq = false, pergunta = null;
  const fechaPar = () => {
    if (!par.length) return;
    const t = par.join(" ");
    out.push("<p>" + inline(t) + "</p>");
    if (emFaq && pergunta) pergunta.resposta.push(textoPuro(t));
    par = [];
  };
  const fechaLista = () => { if (lista) { out.push(`<${lista.tag}>` + lista.itens.map((i) => "<li>" + inline(i) + "</li>").join("") + `</${lista.tag}>`); if (emFaq && pergunta) pergunta.resposta.push(lista.itens.map(textoPuro).join("; ")); lista = null; } };
  const fechaTudo = () => { fechaPar(); fechaLista(); };
  for (const linha of md.split("\n")) {
    const l = linha.trimEnd();
    if (!l.trim()) { fechaTudo(); continue; }
    let r;
    if ((r = l.match(/^## (.+)/))) {
      fechaTudo();
      const id = slugify(r[1]); emFaq = /^perguntas frequentes/i.test(r[1]); pergunta = null;
      toc.push({ id, texto: r[1] });
      out.push(`<h2 id="${id}">${inline(r[1])}</h2>`);
    } else if ((r = l.match(/^### (.+)/))) {
      fechaTudo();
      out.push(`<h3 id="${slugify(r[1])}">${inline(r[1])}</h3>`);
      if (emFaq) { pergunta = { pergunta: textoPuro(r[1]), resposta: [] }; faq.push(pergunta); }
    } else if ((r = l.match(/^[-*] (.+)/)) || (r = l.match(/^\d+\. (.+)/))) {
      fechaPar();
      const tag = /^\d/.test(l) ? "ol" : "ul";
      if (lista && lista.tag !== tag) fechaLista();
      if (!lista) lista = { tag, itens: [] };
      lista.itens.push(r[1]);
    } else if ((r = l.match(/^> (.+)/))) {
      fechaTudo(); out.push("<blockquote><p>" + inline(r[1]) + "</p></blockquote>");
    } else if (l.trim() === "[[cta]]") {
      fechaTudo(); out.push(caixaCta(false, meta.nicho));
    } else if ((r = l.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/))) {
      fechaTudo(); out.push(figura(r[2], r[1], r[3] ? inline(r[3]) : ""));
      (meta.imagens = meta.imagens || []).push(r[2]);
    } else if (lista && /^\s+\S/.test(linha)) {
      lista.itens[lista.itens.length - 1] += " " + l.trim();
    } else { fechaLista(); par.push(l.trim()); }
  }
  fechaTudo();
  return { html: out.join("\n"), toc: toc.filter((t) => !/^perguntas frequentes/i.test(t.texto)).concat(toc.filter((t) => /^perguntas frequentes/i.test(t.texto))), faq: faq.filter((f) => f.resposta.length) };
}

/* ---------- pedaços das páginas só em português ---------- */
/* o documento inteiro: cabeçalho, menu, miolo e rodapé. nicho = id do nicho: a conversa com o assistente já começa sabendo */
function documento({ corpo, ativo = "", versoes = null, nicho = "", conversa = true, classe = "", ...cab }) {
  return cabeca(pt, { ...cab, conteudo: true }) + `
<body${classe ? ` class="${classe}"` : ""}>
${topo(pt, { ativo, versoes })}
<main id="conteudo">
${corpo}
</main>
${rodape(pt, { nicho, conversa })}`;
}
const trilha = (itens) => `<nav class="trilha" aria-label="${pt.geral.voceEsta}"><a href="/">Início</a>${itens.map(([t, h]) => `<span aria-hidden="true">/</span>${h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}`).join("")}</nav>`;
const nichoDe = (slug) => slug ? NICHOS.find((n) => n.slug === slug) : null;

/* caixa no meio ou no fim do texto. nicho: aponta também para a página do sistema daquele nicho */
function caixaCta(final, nichoSlug) {
  const n = nichoDe(nichoSlug);
  return `<aside class="post-cta${final ? " post-cta-final" : ""}">
    ${BOLA}
    <p class="post-cta-tit">${final ? (n ? `Quer ver o sistema funcionando em ${esc(n.curto)}?` : "Quer ver isso funcionando na sua empresa?") : "Quer saber o que dá para automatizar na sua empresa?"}</p>
    <p>Converse com o nosso assistente, escolha um horário e fale por vídeo com a nossa equipe. São 30 minutos, de graça e sem compromisso.</p>
    <div class="post-cta-botoes">${btConversa(pt, "Falar com o especialista", { nicho: n ? n.id : "" })}${n ? `<a class="seta" href="/${n.slug}">Conhecer o sistema para ${esc(n.curto)}${ic("seta")}</a>` : ""}</div>
</aside>`;
}

// imagem de compartilhamento: o .png desenhado (artigos feitos à mão) ou o .jpg que o publicador corta da foto de capa (artigos do agente, 22/11)
const capaDe = (p) => fs.existsSync(path.join(RAIZ, "blog/og", p.slug + ".png")) ? "/blog/og/" + p.slug + ".png"
  : fs.existsSync(path.join(RAIZ, "blog/og", p.slug + ".jpg")) ? "/blog/og/" + p.slug + ".jpg" : OG_PADRAO;

/* a última palavra do título anda junto com a seta, para ela nunca cair sozinha na linha de baixo */
const tituloSeta = (t) => { const i = t.lastIndexOf(" "); return `${esc(t.slice(0, i + 1))}<span class="junto">${esc(t.slice(i + 1))}${ic("sobe")}</span>`; };
function cartao(p, nivel = "h3", escondido = false) {   // escondido: já está nos destaques da lista e só aparece com o filtro ligado
  const t = p.capa && tamanhoImg(p.capa), n = nichoDe(p.nicho), etiquetas = [p.categoria, ...(n && n.categoria !== p.categoria ? [n.nome] : [])];
  return `<article class="blog-card" data-cat="${esc(slugify(p.categoria))}"${escondido ? " data-destaque hidden" : ""}><a href="/blog/${p.slug}">
    <span class="blog-card-img">${t ? `<img src="${esc(p.capa)}" alt="" width="${t.w}" height="${t.h}" loading="lazy" decoding="async">` : `<span class="sem-foto" aria-hidden="true">${esc(p.categoria)}</span>`}</span>
    <${nivel} class="blog-card-tit">${tituloSeta(p.titulo)}</${nivel}>
    <p class="blog-card-resumo">${esc(p.resumo)}</p>
    <span class="blog-card-pe">${etiquetas.map((e) => `<span class="etiqueta">${esc(e)}</span>`).join("")}<span class="blog-card-min">${p.minutos} min</span></span>
</a></article>`;
}

/* ---------- página do artigo ----------
   Em cima, a data e o título ao lado da foto. Embaixo, a coluna que acompanha a leitura (índice com o quanto já foi lido,
   quem escreveu, a conversa com o assistente e os botões de compartilhar) e o texto. */
function lateral(p, url) {
  const u = encodeURIComponent(SITE + url), fora = ' target="_blank" rel="noopener"';
  return `${p.toc.length > 1 ? `<details class="indice" open><summary>Neste artigo${ic("baixo")}</summary><ol>${p.toc.map((t) => `<li><a href="#${t.id}">${esc(textoPuro(t.texto))}</a></li>`).join("")}</ol></details>` : ""}
        <div class="art-autor">${BOLA}<p><b>Equipe VCA Company</b><span>Quem implanta esses sistemas</span></p></div>
        <div class="art-cta"><p><b>Quer isso na sua empresa?</b> O nosso assistente marca uma conversa de 30 minutos, de graça.</p>${btConversa(pt, "Fale com a VCA", { nicho: (nichoDe(p.nicho) || {}).id || "" })}</div>
        <div class="partilha"><span>Compartilhar</span><a href="https://wa.me/?text=${encodeURIComponent(p.titulo + " ")}${u}"${fora} aria-label="Compartilhar no WhatsApp">${logoMarca(MARCAS.whatsapp)}</a><a href="${COMPARTILHA_LI}${u}"${fora} aria-label="Compartilhar no LinkedIn">${logoMarca(MARCAS.linkedin)}</a><button type="button" class="copia-link" hidden>${ic("elo")}<span aria-live="polite">Copiar link</span></button></div>`;
}
function paginaPost(p, todos) {
  const url = `/blog/${p.slug}`, capa = capaDe(p);
  const extra = [
    `<meta property="article:published_time" content="${p.data}T09:00:00-03:00">`,
    `<meta property="article:modified_time" content="${p.atualizado}T09:00:00-03:00">`,
    `<meta property="article:section" content="${esc(p.categoria)}">`,
    jsonLd({
      "@context": "https://schema.org", "@type": "BlogPosting", headline: p.titulo, description: p.descricao,
      image: [...(p.capa ? [p.capa] : []), capa, ...(p.imagens || [])].map((i) => SITE + i), datePublished: p.data + "T09:00:00-03:00", dateModified: p.atualizado + "T09:00:00-03:00",
      author: { "@type": "Organization", name: "Equipe VCA Company", url: SITE + "/" }, publisher: ORG,
      mainEntityOfPage: { "@type": "WebPage", "@id": SITE + url }, inLanguage: "pt-BR", articleSection: p.categoria,
      keywords: p.palavra_chave || p.categoria, wordCount: p.palavras,
    }),
    migalhas(pt, [["Blog", "/blog"], [p.titulo, url]]),
    ...(p.faq.length ? [faqLd(p.faq.map((f) => [f.pergunta, f.resposta.join(" ")]))] : []),
  ];
  const perto = (o) => (p.nicho && o.nicho === p.nicho ? 2 : 0) + (o.categoria === p.categoria ? 1 : 0);
  const relacionados = todos.filter((o) => o.slug !== p.slug).sort((a, b) => perto(b) - perto(a) || b.data.localeCompare(a.data)).slice(0, 3);
  const n = nichoDe(p.nicho);
  return documento({
    titulo: `${p.titulo_seo} | VCA Company`, descricao: p.descricao, url, imagem: capa, tipo: "article", extra, ativo: "blog", nicho: n ? n.id : "",
    corpo: `<article class="pag post art">
    <header class="cx art-cab${p.capa ? "" : " sem-capa"}"><div>
        ${trilha([["Blog", "/blog"], [p.categoria]])}
        <p class="art-data"><time datetime="${p.data}">${dataBR(p.data)}</time> · ${p.minutos} min de leitura</p>
        <h1 class="post-tit">${esc(p.titulo)}</h1>
        <p class="post-lead">${esc(p.descricao)}</p></div>
    ${p.capa ? figura(p.capa, p.capa_alt || "", p.capa_credito ? (p.capa_link ? `<a href="${esc(p.capa_link)}" target="_blank" rel="noopener">${esc(p.capa_credito)}</a>` : esc(p.capa_credito)) : "", { classe: "art-capa", prioridade: true }) : ""}</header>
    <div class="cx art-l">
    <aside class="art-lado">${lateral(p, url)}</aside>
    <div class="post-corpo">
${p.html}
${caixaCta(true, p.nicho)}
    </div></div>
</article>
<section class="sec" aria-labelledby="leia-tambem"><div class="cx"><div class="sec-cab"><h2 id="leia-tambem" class="h2">Leia também</h2></div>
<div class="blog-grid">
${relacionados.map((r) => cartao(r)).join("\n")}
</div></div></section>`,
  });
}

/* ---------- lista do blog ---------- */
function paginaLista(posts) {
  const url = "/blog";
  const descricao = "Guias práticos sobre automação de WhatsApp, CRM, funil de vendas e sistemas para clínicas, restaurantes, contabilidade e empresas do Litoral Norte.";
  const cats = [...new Set(posts.map((p) => p.categoria))];
  return documento({
    titulo: "Blog da VCA Company | Automação, CRM e sistemas para empresas", descricao, url, ativo: "blog",
    extra: [
      jsonLd({
        "@context": "https://schema.org", "@type": "Blog", "@id": SITE + url + "#blog", name: "Blog da VCA Company", url: SITE + url, description: descricao, inLanguage: "pt-BR", publisher: ORG,
        blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.titulo, url: `${SITE}/blog/${p.slug}`, datePublished: p.data, image: SITE + (p.capa || capaDe(p)) })),
      }),
      migalhas(pt, [["Blog", url]]),
    ],
    corpo: `<section class="pag"><div class="cx"><div class="pag-cab"><h1 class="h1">Conteúdo para organizar e vender mais</h1><p class="sub">Guias práticos sobre automação, CRM, WhatsApp e gestão, escritos por quem implanta esses sistemas todos os dias.</p></div>
<div class="posts blog-destaques">${posts.slice(0, 3).map((p) => destaque(pt, p)).join("\n")}</div>
<div class="sec-cab blog-todos"><h2 class="h2">Todos os artigos</h2></div>
<div class="blog-filtros" role="toolbar" aria-label="Filtrar por assunto"><button type="button" class="blog-filtro is-active" data-filtro="">Todos</button>${cats.map((c) => `<button type="button" class="blog-filtro" data-filtro="${esc(slugify(c))}">${esc(c)}</button>`).join("")}</div>
<div class="blog-grid blog-grid-lista">
${posts.map((p, i) => cartao(p, "h3", i < 3)).join("\n")}
</div></div></section>
${secFinal(pt)}`,
  });
}

/* ---------- 404 (o aviso aparece também em inglês e espanhol: o endereço errado pode vir de qualquer língua) ---------- */
function pagina404(posts) {
  return documento({
    titulo: "Página não encontrada | VCA Company", descricao: "Essa página não existe ou mudou de endereço.", url: "/404", indexar: false,
    corpo: `<section class="pag"><div class="cx"><div class="pag-cab"><p class="mono">Erro 404</p><h1 class="h1">${esc(pt.erro404.titulo)}</h1><p class="sub">${esc(pt.erro404.texto)}</p><a class="bt bt-p" href="/">${esc(pt.erro404.voltar)}</a>
<p class="erro-linguas">${LINGUAS.slice(1).map((L) => `<span lang="${L.lang}">${esc(L.erro404.titulo)}. <a href="${L.rotas.inicio}">${esc(L.erro404.voltar)}</a></span>`).join("")}</p></div>
<div class="blog-grid">
${posts.slice(0, 3).map((p) => cartao(p, "h2")).join("\n")}
</div></div></section>`,
  });
}

/* ---------- páginas por nicho (www.vcacompany.com/<slug>) ----------
   Página de venda para quem pesquisa "sistema para <nicho>": o problema, como funciona, telas reais, as automações
   que entram nele, implantação, perguntas frequentes, artigos do mesmo assunto e a conversa com o nicho já escolhido. */
const IMPLANTACAO = [
  ["Diagnóstico gratuito", "Em 30 minutos, por vídeo, olhamos a sua operação e onde a automação traz mais resultado."],
  ["Montagem sob medida", "Estruturamos o sistema, as integrações e as automações para o jeito de trabalhar do seu negócio."],
  ["Ativação e treinamento", "Colocamos tudo no ar junto com a sua equipe, migrando o que você já usa sem travar o dia a dia."],
  ["Acompanhamento", "Ajustamos as automações com os primeiros dados e expandimos mês após mês."],
];
const AUTOMACOES_DO_NICHO = { clinica: ["atendimento", "vendas", "financeiro"], estetica: ["atendimento", "conteudo", "vendas"], restaurante: ["gestao", "financeiro", "atendimento"], contabilidade: ["documentos", "gestao", "financeiro"], advocacia: ["documentos", "atendimento", "gestao"], eventos: ["vendas", "atendimento", "financeiro"] };
const SELOS = ["WhatsApp oficial (API da Meta)", "Implantação e treinamento pela VCA", "Diagnóstico gratuito de 30 minutos"];
const artigosDo = (n, posts) => posts.filter((p) => p.nicho === n.slug || p.categoria === n.categoria);
const passos = (lista) => `<ol class="passos quatro">${lista.map(([t, p]) => `<li class="rv"><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>`;

function paginaNicho(n, posts) {
  const url = `/${n.slug}`, artigos = artigosDo(n, posts), automacoes = AUTOMACOES_DO_NICHO[n.id];
  if (!automacoes) throw new Error("nicho sem automações em AUTOMACOES_DO_NICHO: " + n.id);
  const recurso = ([t, p, img, alt], i, l) => `<div class="ap-bloco${larguraBloco(i, l.length)}${img ? "" : " so-texto"} rv"><div class="ap-bl-txt"><h2>${esc(t)}</h2><p>${esc(p)}</p></div>${img ? figura(img, alt, "", { classe: "ap-bl-img" }) : ""}</div>`;
  return documento({
    titulo: `${n.titulo_seo} | VCA Company`, descricao: n.descricao, url, ativo: "solucoes", nicho: n.id,
    versoes: { pt: url, en: LINGUAS[1].rotas.solucoes + "#" + n.demo, es: LINGUAS[2].rotas.solucoes + "#" + n.demo },
    extra: [
      jsonLd({
        "@context": "https://schema.org", "@type": "Service", "@id": SITE + url + "#servico", name: n.h1, serviceType: `Sistema para ${n.curto}`,
        description: n.descricao, url: SITE + url, provider: { "@id": SITE + "/#organizacao" }, image: SITE + n.hero[0],
        audience: { "@type": "BusinessAudience", audienceType: n.nome },
        areaServed: [{ "@type": "Country", name: "Brasil" }, { "@type": "AdministrativeArea", name: "Litoral Norte de São Paulo" }],
      }),
      migalhas(pt, [["Soluções", "/solucoes"], [n.nome, url]]), faqLd(n.faq),
    ],
    corpo: `<section class="pag"><div class="cx"><div class="pag-cab">${trilha([["Soluções", "/solucoes"], [n.nome]])}
<h1 class="h1">${esc(n.h1)}</h1><p class="sub">${esc(n.sub)}</p>${btGrande(pt, "Falar com o especialista", { nicho: n.id })}
<ul class="nicho-selos">${SELOS.map((s) => `<li>${ic("certo")}${esc(s)}</li>`).join("")}</ul></div>
</div>
${filme(n.demo, pt, { cedo: true, gira: true, nome: n.hero[1] })}
<p class="tela-nota">${esc(pt.videos.texto)}</p></section>

<section class="sec" aria-labelledby="dores"><div class="cx"><div class="sec-cab"><h2 id="dores" class="h2">O que trava ${esc(n.curto)} hoje</h2></div>
<ul class="dores">${n.dores.map(([t, p]) => `<li><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ul></div></section>

<section class="sec" id="como-funciona"><div class="cx"><div class="sec-cab"><h2 class="h2">Como o sistema funciona em ${esc(n.curto)}</h2></div>
${passos(n.passos)}</div></section>

<section class="cx ap-blocos" aria-label="O que muda no dia a dia">${n.recursos.map(recurso).join("\n")}</section>

<section class="sec"><div class="cx"><div class="sec-cab"><h2 class="h2">As automações que entram no seu sistema</h2><a class="seta" href="/automacoes">Ver todas${ic("seta")}</a></div>
<ul class="au-cartoes">${automacoes.map((id) => cartaoAutomacao(pt, id)).join("\n")}</ul></div></section>

<section class="sec" id="integracoes"><div class="cx"><div class="sec-cab"><div><h2 class="h2">Integrações que podemos fazer no seu projeto</h2><p class="sub">No diagnóstico gratuito a gente confere quais fazem sentido para o seu negócio e o que cada uma exige. Usa outra ferramenta? Avaliamos também.</p></div></div>
<ul class="nicho-integra">${integraNicho(n.integra)}</ul></div></section>

<section class="sec"><div class="cx"><div class="sec-cab"><h2 class="h2">Como é a implantação</h2></div>
${passos(IMPLANTACAO)}</div></section>

${secFaq(pt, "Perguntas frequentes", n.faq)}
${artigos.length ? `
<section class="sec" aria-labelledby="artigos"><div class="cx"><div class="sec-cab"><h2 id="artigos" class="h2">Artigos para ${esc(n.curto)}</h2></div>
<div class="blog-grid">
${artigos.slice(0, 3).map((p) => cartao(p)).join("\n")}
</div></div></section>` : ""}
${secFinal(pt, { nicho: n.id })}`,
  });
}

/* ---------- revenda, termos e privacidade (02/11/2026; desenho novo em 19/12/2026) ----------
   Textos em _blog/revenda.mjs e _blog/legais.mjs. A página de revenda só tem link no rodapé. */
const linkWa = (href, txt, cls, cta) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener" data-cta="${cta}">${txt}</a>`;
const CONTROLES = `<div class="rv-ctl">
        <button type="button" class="rv-ctl-bt" data-acao="tocar" aria-label="Tocar"><svg class="i-tocar f" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg><svg class="i-pausa f" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 4h4v16h-4zM13.500 4h4v16h-4z"/></svg></button>
        <input type="range" class="rv-ctl-pos" min="0" max="1000" step="1" value="0" aria-label="Posição do vídeo">
        <span class="rv-ctl-tempo">0:00</span>
        <button type="button" class="rv-ctl-bt" data-acao="som" aria-label="Tirar o som"><svg class="i-som" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4.700a.7.7 0 0 0-1.200-.5L6.400 7.600A1.400 1.400 0 0 1 5.400 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.400a1.400 1.400 0 0 1 1 .4l3.400 3.400a.7.7 0 0 0 1.200-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.400 18.400a9 9 0 0 0 0-12.800"/></svg><svg class="i-mudo" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4.700a.7.7 0 0 0-1.200-.5L6.400 7.600A1.400 1.400 0 0 1 5.400 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.400a1.400 1.400 0 0 1 1 .4l3.400 3.400a.7.7 0 0 0 1.200-.5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/></svg></button>
        <input type="range" class="rv-ctl-vol" min="0" max="1" step="0.05" value="1" aria-label="Volume">
        <button type="button" class="rv-ctl-bt" data-acao="tela" aria-label="Tela cheia"><svg class="i-cheia" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg><svg class="i-sair" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg></button>
    </div>`;
function paginaRevenda() {
  const R = REVENDA, url = "/" + R.slug;
  const papel = (k) => { const P = R.papeis[k]; return `<div class="rv-papel ${k}"><p class="mono">${esc(P.rotulo)}</p><h3>${esc(P.tit)}</h3><ul>${P.itens.map(([t, d]) => `<li>${ic("certo")}<span><b>${esc(t)}:</b> ${esc(d)}</span></li>`).join("")}</ul></div>`; };
  return documento({
    titulo: `${R.titulo_seo} | VCA Company`, descricao: R.descricao, url, conversa: false,
    extra: [
      jsonLd({ "@context": "https://schema.org", "@type": "WebPage", name: R.h1.join(" "), url: SITE + url, description: R.descricao, inLanguage: "pt-BR", about: { "@id": SITE + "/#organizacao" } }),
      migalhas(pt, [["Seja revendedor", url]]),
      // vídeo "Como funciona" (03/11, roteiro do João): feito em HyperFrames em VCA Company/videos/parceiros-vca
      jsonLd({ "@context": "https://schema.org", "@type": "VideoObject", name: R.video.titulo, description: R.video.descricao, thumbnailUrl: SITE + R.video.capa, contentUrl: SITE + R.video.src, uploadDate: R.video.data, duration: R.video.duracao, inLanguage: "pt-BR", publisher: { "@id": SITE + "/#organizacao" } }),
      faqLd(R.faq),
    ],
    corpo: `<section class="pag"><div class="cx"><div class="pag-cab">${trilha([["Seja revendedor"]])}
<h1 class="h1">${esc(R.h1.join(" "))}</h1><p class="sub">${esc(R.sub)}</p>
<div class="rv-botoes">${linkWa(R.wa_quero, "Quero ser revendedor", "bt bt-p", "revenda")}<a class="seta" href="#como-funciona">Ver como funciona${ic("seta")}</a></div></div>
<ul class="rv-numeros">${R.numeros.map(([n, t]) => `<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`).join("")}</ul>
<p class="rv-destaque">${esc(R.destaque)}</p></div></section>

<section class="sec" id="quem-faz"><div class="cx"><div class="sec-cab centro"><h2 class="h2">${esc(R.papeis.titulo.join(""))}</h2><p class="sub">${esc(R.papeis.sub)}</p></div>
<div class="rv-papeis">${papel("voce")}${papel("vca")}</div></div></section>

<section class="sec" id="como-funciona"><div class="cx"><div class="sec-cab centro"><h2 class="h2">Do cadastro à primeira comissão</h2></div>
<figure class="rv-video">
    <video playsinline preload="none" poster="${R.video.capa}" width="1920" height="1080" aria-label="${esc(R.video.titulo)}"><source src="${R.video.src}" type="video/mp4"></video>
    <button type="button" class="bt bt-p rv-play">${ic("toca")}Assistir ao vídeo</button>
    ${CONTROLES}
</figure>
${passos(R.passos)}</div></section>

${secFaq(pt, "Perguntas sobre a revenda", R.faq)}

<section class="sec"><div class="cx"><div class="fim"><h2 class="h2">${esc(R.final.tit)}</h2><p class="sub">${esc(R.final.sub)}</p>
<div class="rv-botoes">${linkWa(R.wa_quero, "Quero ser revendedor", "bt bt-p", "revenda")}${linkWa(R.wa_duvida, "Tirar uma dúvida antes", "bt bt-s", "revenda-duvida")}</div></div></div></section>`,
  });
}

/* termos e privacidade: o e-mail vira link e "Política de Privacidade" aponta para /privacidade */
const legalTexto = (s) => esc(s)
  .replace(EMAIL_CONTATO, `<a href="mailto:${EMAIL_CONTATO}">${EMAIL_CONTATO}</a>`)
  .replace("Política de Privacidade", '<a href="/privacidade">Política de Privacidade</a>');
function paginaLegal(d) {
  const url = "/" + d.slug, outro = d.slug === "termos" ? ["/privacidade", "Política de Privacidade"] : ["/termos", "Termos de uso"];
  return documento({
    titulo: `${d.titulo_seo} | VCA Company`, descricao: d.descricao, url,
    extra: [jsonLd({ "@context": "https://schema.org", "@type": "WebPage", name: d.nome, url: SITE + url, description: d.descricao, inLanguage: "pt-BR", dateModified: d.atualizado, publisher: { "@id": SITE + "/#organizacao" } }), migalhas(pt, [[d.nome, url]])],
    corpo: `<article class="pag post legal">
    <header class="post-cab">${trilha([[d.nome]])}<h1 class="post-tit">${esc(d.nome)}</h1><p class="post-meta">Última atualização: ${dataBR(d.atualizado)}</p>
    <ul class="nicho-selos">${d.selos.map((s) => `<li>${ic("certo")}${esc(s)}</li>`).join("")}</ul></header>
    <div class="post-corpo">
<p>${legalTexto(d.intro)}</p>
${d.secoes.map(([t, ps, lis]) => `<h2>${esc(t)}</h2>${ps.map((p) => `<p>${legalTexto(p)}</p>`).join("")}${lis.length ? `<ul>${lis.map((l) => `<li>${legalTexto(l)}</li>`).join("")}</ul>` : ""}`).join("\n")}
<aside class="post-cta post-cta-final"><p class="post-cta-tit">Ficou alguma dúvida?</p>
<p>Fale com a gente pelo WhatsApp (12) 97403-0135 ou pelo e-mail ${EMAIL_CONTATO}. Veja também a página de <a href="${outro[0]}">${outro[1]}</a>.</p>
<div class="post-cta-botoes">${linkWa(waDe(pt, "Olá! Tenho uma dúvida sobre " + (d.slug === "termos" ? "os termos de uso" : "a política de privacidade") + " da VCA Company."), "Falar no WhatsApp", "bt bt-p", "whatsapp")}<a class="seta" href="mailto:${EMAIL_CONTATO}">Mandar um e-mail${ic("seta")}</a></div></aside>
    </div>
</article>`,
  });
}

/* ---------- RSS, mapa do site e llms.txt ---------- */
const rfc822 = (iso) => new Date(iso + "T09:00:00-03:00").toUTCString();
function feed(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
    <title>Blog da VCA Company</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>
    <description>Automação, CRM e sistemas para empresas.</description>
    <language>pt-BR</language>
${posts.map((p) => `    <item>
        <title>${esc(p.titulo)}</title>
        <link>${SITE}/blog/${p.slug}</link>
        <guid isPermaLink="true">${SITE}/blog/${p.slug}</guid>
        <pubDate>${rfc822(p.data)}</pubDate>
        <category>${esc(p.categoria)}</category>
        <description>${esc(p.descricao)}</description>
    </item>`).join("\n")}
</channel>
</rss>
`;
}

function sitemap(posts, paginas) {
  const hoje = new Date().toISOString().slice(0, 10), maisNovo = posts.reduce((m, p) => (p.atualizado > m ? p.atualizado : m), "");
  const alt = (v) => LINGUAS.map((L) => `<xhtml:link rel="alternate" hreflang="${L.lang}" href="${SITE + v[L.cod]}"/>`).join("") + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE + v.pt}"/>`;
  const urls = [
    ...paginas.map((p) => [p.rota, hoje, p.prioridade, alt(p.versoes)]),
    ...NICHOS.map((n) => ["/" + n.slug, hoje, "0.9"]),
    ["/revendedores", hoje, "0.5"], ["/termos", TERMOS.atualizado, "0.3"], ["/privacidade", PRIVACIDADE.atualizado, "0.3"],
    ["/blog", maisNovo, "0.8"], ...posts.map((p) => ["/blog/" + p.slug, p.atualizado, "0.7"]),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(([u, d, pr, x = ""]) => `    <url><loc>${SITE + u}</loc><lastmod>${d}</lastmod><priority>${pr}</priority>${x}</url>`).join("\n")}
</urlset>
`;
}

function llms(posts) {
  return `# VCA Company

> A VCA Company implanta sistemas, automação e CRM com inteligência artificial para empresas: atendimento automático no WhatsApp (API oficial), funil de vendas, agenda, gestão financeira e portais para os clientes. Fica em Caraguatatuba (SP), atende o Litoral Norte de São Paulo de perto e empresas de todo o Brasil de forma online.

## Serviços
- Sistemas e CRM com IA sob medida para o nicho de cada empresa (clínicas, restaurantes, escritórios de contabilidade, advocacia, casas de eventos, comércio e serviços)
- Automação de atendimento e vendas no WhatsApp, pela API oficial do WhatsApp Business
- Automação de processos e integração com as ferramentas que a empresa já usa (Google Drive, Gmail, Google Agenda, planilhas, cobrança)
- Site integrado ao sistema, com captura de contatos e agendamento

## Automações
${Object.values(pt.automacoes.lista).map((a) => `- [${a.nome}](${SITE}/automacoes/${a.slug}): ${a.frase}`).join("\n")}

## Sistemas por nicho
${NICHOS.map((n) => `- [${n.h1}](${SITE}/${n.slug}): ${n.descricao}`).join("\n")}

## Planos
- [Planos](${SITE}/planos): o que entra em cada plano. O valor depende do projeto e sai depois do diagnóstico gratuito

## Sobre a empresa
- [Sobre a VCA Company](${SITE}/sobre-nos): quem somos e onde estamos

## Programa de revenda
- [Seja revendedor](${SITE}/revendedores): ${REVENDA.descricao}

## Como contratar
- [Diagnóstico gratuito de 30 minutos](${SITE}/#agendar): conversa por vídeo, sem compromisso
- WhatsApp: +55 12 97403-0135
- E-mail: vcacompanyofficial@gmail.com

## Outras línguas
${LINGUAS.slice(1).map((L) => `- [${L.nome}](${SITE}${L.rotas.inicio}): ${L.seo.inicio[1]}`).join("\n")}

## Blog
${posts.map((p) => `- [${p.titulo}](${SITE}/blog/${p.slug}): ${p.descricao}`).join("\n")}
`;
}

/* ---------- roda ---------- */
const pasta = path.join(RAIZ, "_blog/posts");
const posts = fs.readdirSync(pasta).filter((f) => f.endsWith(".md")).map((f) => lerPost(path.join(pasta, f)))
  .sort((a, b) => b.data.localeCompare(a.data) || a.titulo.localeCompare(b.titulo, "pt-BR"));
fs.mkdirSync(path.join(RAIZ, "blog"), { recursive: true });
const slugs = new Set();
for (const p of posts) { if (slugs.has(p.slug)) throw new Error("slug repetido: " + p.slug); slugs.add(p.slug); }
for (const f of fs.readdirSync(path.join(RAIZ, "blog")).filter((f) => f.endsWith(".html") && f !== "index.html")) {
  if (!slugs.has(f.replace(/\.html$/, ""))) fs.unlinkSync(path.join(RAIZ, "blog", f));   // artigo apagado do _blog/posts sai do site
}
const paginas = paginasDasLinguas(posts);
for (const p of paginas) escreve(p.arquivo, p.html());
const semUso = CAMPOS.filter((c) => !usados.has(c.k) && !["sobre.video", "rodape.linkedin"].includes(c.k));   // esses dois são trocados no vca.js
if (semUso.length) throw new Error("campo do painel que nenhuma página usa: " + semUso.map((c) => c.k).join(", "));
for (const T of LINGUAS) escreve(`chat/${T.cod}.json`, arquivoChat(T));
for (const p of posts) escreve(`blog/${p.slug}.html`, paginaPost(p, posts));
escreve("blog/index.html", paginaLista(posts));
escreve("blog/feed.xml", feed(posts));
for (const n of NICHOS) escreve(`${n.slug}.html`, paginaNicho(n, posts));
escreve("revendedores.html", paginaRevenda());
escreve("termos.html", paginaLegal(TERMOS));
escreve("privacidade.html", paginaLegal(PRIVACIDADE));
escreve("404.html", pagina404(posts));
escreve("sitemap.xml", sitemap(posts, paginas));
escreve("llms.txt", llms(posts));
console.log(`ok: ${paginas.length} páginas em ${LINGUAS.length} línguas, ${NICHOS.length} páginas de nicho, ${CAMPOS.length} campos editáveis`);
console.log(`vídeos em 4K: ${em4k.size ? [...em4k].join(", ") : "nenhum ainda, vale o arquivo de hoje"}`);
{ const l = path.join(RAIZ, "_blog/mascote-provisorio.json"), p = fs.existsSync(l) ? Object.entries(JSON.parse(fs.readFileSync(l, "utf8"))).filter(([k, h]) => createHash("md5").update(fs.readFileSync(path.join(RAIZ, "imagens/mascote", k + ".webp"))).digest("hex") === h).map(([k]) => k) : []; if (p.length) console.log("ATENÇÃO: boneco provisório (silhueta) em " + p.join(", ") + ". Não publique assim."); }
console.log(`ok: ${posts.length} artigos:`);
for (const p of posts) console.log(`  /blog/${p.slug}  (${p.palavras} palavras, ${p.minutos} min, ${p.faq.length} perguntas${p.nicho ? ", nicho " + p.nicho : ""})`);
