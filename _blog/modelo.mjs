/* O desenho das páginas do site (19/12/2026), em português, inglês e espanhol. Cada função recebe os textos da língua (T,
   de _blog/textos) e devolve HTML. O visual está em /vca.css; o blog, as páginas de nicho, a revenda e as legais usam também
   /conteudo.css. O comportamento está em /vca.js e a conversa com o Vico em /agente.js (aberta por qualquer [data-vico]). */
import fs from "node:fs";
import { ic } from "./icones.mjs";
import { MARCAS, INTEGRACOES, DEMOS, logoMarca, demonstracao, linkNicho, ed } from "./inicio.mjs";
import { DEPOIMENTOS } from "./depoimentos.mjs";
import pt from "./textos/pt.mjs";
import en from "./textos/en.mjs";
import es from "./textos/es.mjs";

export const LINGUAS = [pt, en, es];
export const SITE = "https://www.vcacompany.com";
export const LOGIN = "https://dashboard.vcacompany.com/";
export const OG_PADRAO = "/imagens/og-vca.png";
const ogDe = (T) => T.cod === "pt" ? OG_PADRAO : `/imagens/og-vca-${T.cod}.png`;
export const INSTA = "https://www.instagram.com/vcacompany_/";
const RASTREIO = '<script defer src="https://dashboard.vcacompany.com/p.js" data-site="s_5c30880f08d74c9bb3b6"></script>';
export const IDS = Object.keys(pt.agentes.lista);

/* as três línguas precisam ter os mesmos campos: falta de tradução para o gerador, não vai para o site.
   Listas de perguntas podem ter tamanho diferente (em inglês e espanhol há a pergunta sobre a língua do sistema). */
(function conferir() {
  const forma = (a, b, onde) => {
    if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) throw new Error(`textos: ${onde} é diferente do português`);
    if (Array.isArray(a)) {
      if (!/faq\.itens|duvidas$/.test(onde) && a.length !== b.length) throw new Error(`textos: ${onde} tem ${b.length} itens e o português tem ${a.length}`);
      a.forEach((x, i) => { if (b[i] !== undefined) forma(x, b[i], onde + "[" + i + "]"); });
    } else if (a && typeof a === "object") {
      for (const k in a) { if (!(k in b)) throw new Error(`textos: falta ${onde}.${k}`); forma(a[k], b[k], onde + "." + k); }
      for (const k in b) if (!(k in a)) throw new Error(`textos: ${onde}.${k} não existe no português`);
    }
  };
  for (const T of [en, es]) forma(pt, T, T.cod);
  for (const T of LINGUAS) if (/[—–]/.test(JSON.stringify(T))) throw new Error("textos: travessão em " + T.cod);
})();

export const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const jsonLd = (o) => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
export const waDe = (T, txt) => "https://wa.me/5512974030135?text=" + encodeURIComponent(txt || T.chat.wa);
export const rota = (T, chave, sub) => T.rotas[chave] + (sub ? "/" + sub : "");
const absoluto = (r) => SITE + r;
export const ORG = { "@type": "Organization", "@id": SITE + "/#organizacao", name: "VCA Company", url: SITE + "/", logo: { "@type": "ImageObject", url: SITE + "/imagens/logo-vca.png" } };

/* ---------- tamanho das imagens ----------
   Sai do próprio arquivo (WebP, PNG ou JPEG): com largura e altura no <img>, a página não pula enquanto carrega. */
const RAIZ = new URL("../", import.meta.url);
export function tamanhoImg(src) {
  const f = new URL(src.replace(/^\//, "").replace(/\?.*/, ""), RAIZ);
  if (!fs.existsSync(f)) return null;
  const b = fs.readFileSync(f);
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const tipo = b.toString("ascii", 12, 16);
    if (tipo === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
    if (tipo === "VP8L") { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
    if (tipo === "VP8X") return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  }
  if (b.readUInt32BE(0) === 0x89504e47) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1];
      if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}
/* escala: 2 para os recortes feitos no dobro do tamanho (aparecem no tamanho real da tela) */
export function img(src, alt, { classe = "", cedo = false, escala = 1 } = {}) {
  const t = tamanhoImg(src);
  if (!t) throw new Error("imagem não encontrada: " + src);
  return `<img src="${esc(src)}" alt="${esc(alt)}"${classe ? ` class="${classe}"` : ""} width="${Math.round(t.w / escala)}" height="${Math.round(t.h / escala)}"${cedo ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
const rosto = (id, pequeno, alt = "", atr = "") => `<img src="/imagens/agentes/${id}${pequeno ? "-p" : ""}.webp" alt="${esc(alt)}" width="${pequeno ? 112 : 560}" height="${pequeno ? 112 : 560}" loading="lazy" decoding="async"${atr}>`;

/* ---------- botões ----------
   O botão principal abre a conversa com o Vico. Sem JavaScript, é um link para o WhatsApp da VCA. */
export function btVico(T, texto, { classe = "bt bt-p", agente = "", plano = "", nicho = "", k = "", antes = "", depois = "" } = {}) {
  return `<a class="${classe}" href="${esc(waDe(T))}" target="_blank" rel="noopener" data-vico data-cta="diagnostico"${agente ? ` data-agente="${agente}"` : ""}${plano ? ` data-plano="${plano}"` : ""}${nicho ? ` data-nicho="${nicho}"` : ""}>${antes}<span${k ? ed(T, k, texto) : ""}>${esc(texto)}</span>${depois}</a>`;
}
const setas = (T, alvo) => `<div class="setas" data-setas="${alvo}"><button type="button" aria-label="${esc(T.geral.anterior)}">${ic("volta")}</button><button type="button" aria-label="${esc(T.geral.proximo)}">${ic("seta")}</button></div>`;

/* ---------- cabeçalho do documento ----------
   versoes: { pt: "/agentes", en: "/en/agents", es: "/es/agentes" } quando a página existe nas três línguas */
export function cabeca(T, { titulo, descricao, url, versoes = null, imagem = ogDe(T), tipo = "website", extra = [], conteudo = false, indexar = true }) {
  const abs = absoluto(url);
  return `<!DOCTYPE html>
<html lang="${T.lang}" data-cod="${T.cod}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' https: 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' data:; media-src 'self' https:; object-src 'none'; base-uri 'self'">
    <title>${esc(titulo)}</title>
    <meta name="description" content="${esc(descricao)}">
    <meta name="robots" content="${indexar ? "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" : "noindex"}">
    <meta name="theme-color" content="#FFFFFF">${url === "/" ? `
    <meta name="google-site-verification" content="ZZfJrlXJ358IDVrmusHVUaFAlcgptU5s2Moo9hxR3jw">
    <meta name="facebook-domain-verification" content="jj0so2fl3232s1wimoqxl2lo1j7zws">` : ""}${indexar ? `
    <link rel="canonical" href="${abs}">` : ""}${versoes ? "\n    " + LINGUAS.map((L) => `<link rel="alternate" hreflang="${L.lang}" href="${absoluto(versoes[L.cod])}">`).join("\n    ") + `
    <link rel="alternate" hreflang="x-default" href="${absoluto(versoes.pt)}">` : ""}
    <link rel="icon" href="/favicon.ico" sizes="48x48">
    <link rel="icon" href="/Favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">
    <link rel="alternate" type="application/rss+xml" title="Blog da VCA Company" href="${SITE}/blog/feed.xml">
    <meta property="og:locale" content="${T.og}">
    <meta property="og:site_name" content="VCA Company">
    <meta property="og:type" content="${tipo}">
    <meta property="og:title" content="${esc(titulo)}">
    <meta property="og:description" content="${esc(descricao)}">
    <meta property="og:url" content="${abs}">
    <meta property="og:image" content="${SITE + imagem}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(titulo)}">
    <meta name="twitter:description" content="${esc(descricao)}">
    <meta name="twitter:image" content="${SITE + imagem}">
    <script>/* claro é o padrão; escuro só para quem escolheu no botão */(function(d){var t=null;try{t=localStorage.getItem('vca-theme');}catch(e){}if(t!=='dark')d.setAttribute('data-theme','light');d.className='js';})(document.documentElement);</script>
    <link rel="preload" href="/fontes/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/vca.css">${conteudo ? `
    <link rel="stylesheet" href="/conteudo.css">` : ""}
    <script defer src="/vca.js"></script>
    ${RASTREIO}${extra.length ? "\n    " + extra.join("\n    ") : ""}
</head>`;
}
export const migalhas = (T, itens) => jsonLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[T.geral.inicio, T.rotas.inicio], ...itens].map(([name, r], i) => ({ "@type": "ListItem", position: i + 1, name, item: absoluto(r) })) });
const pergLd = (itens) => itens.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }));
export const faqLd = (itens) => jsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pergLd(itens) });

/* ---------- topo e menu do celular ----------
   ativo: agentes | solucoes | planos | sobre | blog. versoes: para onde vai cada língua (sem ela, o início da língua). */
export function topo(T, { ativo = "", versoes = null, agente = "" } = {}) {
  const M = T.menu, V = versoes || { pt: "/", en: "/en", es: "/es" }, so = T.geral.soPt;
  const links = [["solucoes", rota(T, "solucoes"), M.solucoes], ["planos", rota(T, "planos"), M.planos], ["sobre", rota(T, "sobre"), M.sobre], ["blog", "/blog", M.blog]];
  const lk = links.map(([k, h, t]) => `<a href="${h}"${k === ativo ? ' aria-current="page"' : ""}${k === "blog" && so ? ` hreflang="pt-BR" title="${esc(so)}"` : ""}>${esc(t)}</a>`);
  const umAgente = (id) => { const a = T.agentes.lista[id]; return `<a href="${rota(T, "agentes", id)}"${id === agente ? ' aria-current="page"' : ""}>${rosto(id, 1)}<span><b>${esc(a.papel)}</b><small>${esc(a.nome)}</small></span></a>`; };
  const agentes = `<div class="mn-agentes">${IDS.map(umAgente).join("")}<a class="mn-todos" href="${rota(T, "agentes")}">${esc(M.todosAgentes)}</a></div>`;
  const linguas = LINGUAS.map((L) => `<a href="${V[L.cod]}" hreflang="${L.lang}" lang="${L.lang}"${L.cod === T.cod ? ' aria-current="true"' : ""}>${L.nome}</a>`).join("");
  const logo = `<a href="${T.rotas.inicio}" class="logo"><img src="/imagens/logo-vca.webp" alt="VCA Company" width="99" height="34"></a>`;
  return `<a class="pular" href="#conteudo">${esc(T.geral.pular)}</a>
<header class="topo" id="topo">
    <div class="cx topo-l">
        ${logo}
        <nav class="topo-nav" aria-label="Menu">
            <div class="mn"><button type="button" aria-expanded="false"${ativo === "agentes" ? ' class="aqui"' : ""}>${esc(M.agentes)}${ic("baixo")}</button><div class="mn-caixa">${agentes}</div></div>
            ${lk.join("\n            ")}
        </nav>
        <div class="topo-a">
            <button class="bt-ic tema" type="button" aria-label="${esc(T.geral.tema)}">${ic("sol", "i-sol")}${ic("lua", "i-lua")}</button>
            <div class="mn mn-lingua"><button type="button" aria-expanded="false" aria-label="${esc(T.geral.lingua)}">${ic("globo")}${T.sigla}${ic("baixo")}</button><div class="mn-caixa">${linguas}</div></div>
            <a class="bt bt-s bt-m" href="${LOGIN}">${esc(T.geral.login)}</a>
            ${btVico(T, T.geral.falar, { classe: "bt bt-p bt-m" })}
            <button class="bt-ic abre-menu" type="button" aria-label="${esc(T.geral.abrirMenu)}" aria-expanded="false" aria-controls="gaveta">${ic("menu")}</button>
        </div>
    </div>
</header>
<div class="gaveta" id="gaveta" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <div class="gaveta-topo">${logo}<button class="bt-ic fecha-menu" type="button" aria-label="${esc(T.geral.fecharMenu)}">${ic("x")}</button></div>
    <nav><details><summary>${esc(M.agentes)}${ic("baixo")}</summary>${agentes}</details>${lk.join("")}</nav>
    <div class="gaveta-linguas" role="group" aria-label="${esc(T.geral.lingua)}">${linguas}</div>
    <div class="gaveta-bts">${btVico(T, T.geral.especialista)}<a class="bt bt-s" href="${LOGIN}">${esc(T.geral.login)}</a><button class="seta tema" type="button">${ic("sol", "i-sol")}${ic("lua", "i-lua")}${esc(T.geral.tema)}</button></div>
</div>`;
}

/* ---------- rodapé e fim do documento ---------- */
export function rodape(T, { vico = true, nicho = "" } = {}) {
  const R = T.rodape, M = T.menu, so = T.geral.soPt ? ` <small>(${esc(T.geral.soPt)})</small>` : "", a = (h, t, x = "") => `<a href="${h}"${x}>${t}</a>`, fora = ' target="_blank" rel="noopener"';
  const col = (tit, links) => `<nav class="pe-col" aria-label="${esc(tit)}"><p>${esc(tit)}</p>${links.join("")}</nav>`;
  return `<footer class="pe">
    <div class="pe-c">
        <div class="pe-g">
            <div class="pe-marca"><img src="/imagens/logo-vca.webp" alt="VCA Company" width="99" height="34" loading="lazy"><p${ed(T, "rodape.frase", R.frase)}>${esc(R.frase)}</p></div>
            ${col(R.empresa, [a(rota(T, "sobre"), esc(M.sobre)), a(rota(T, "solucoes"), esc(M.solucoes)), a(rota(T, "planos"), esc(M.planos)), a("/blog", esc(M.blog) + so), a("/revendedores", esc(R.revenda) + so)])}
            ${col(R.agentes, IDS.map((id) => a(rota(T, "agentes", id), esc(T.agentes.lista[id].papel))))}
            ${col(R.nichos, DEMOS.map((d) => a(linkNicho(T, d), esc(T.solucoes.nichos[d.id].titulo))))}
            ${col(R.contato, [a(esc(waDe(T)), "+55 (12) 97403-0135", fora + ' data-cta="whatsapp"'), a("mailto:vcacompanyofficial@gmail.com", esc(R.email)), a(INSTA, "Instagram", fora), a(LOGIN, esc(T.geral.login)), a("/termos", esc(R.termos) + so), a("/privacidade", esc(R.privacidade) + so)])}
        </div>
        <p class="pe-lema"${ed(T, "rodape.lema", R.lema)} lang="pt-BR">${esc(R.lema)}</p>
    </div>
    <div class="pe-fim"><span>© ${new Date().getFullYear()} VCA Company. ${esc(R.direitos)}.</span><span>CNPJ: 65.431.552/0001-08</span><span>Caraguatatuba, SP</span></div>
</footer>${vico ? `
${btVico(T, T.geral.falarCom, { classe: "vico", nicho, antes: '<img src="/imagens/agentes/vico-p.webp" alt="" width="44" height="44">' })}` : ""}
</body>
</html>
`;
}

/* ---------- pedaços usados em mais de uma página ---------- */
const MARCA_FERRAMENTA = ["whatsapp", "instagram", "meta", "googleads", "drive", "pix", "facebook", "tiktok", "linkedin", "youtube"];
const desenhoFerramenta = (k) => MARCA_FERRAMENTA.includes(k) ? logoMarca(MARCAS[k]) : ic(k);
const fichas = (T, lista) => `<ul class="fichas">${lista.map(([k, t, breve]) => `<li${breve ? ' class="breve"' : ""}>${desenhoFerramenta(k)}${esc(t)}${breve ? ` <span class="breve-t">${esc(T.geral.breve)}</span>` : ""}</li>`).join("")}</ul>`;
export function cartaoDoAgente(T, id, nivel = "h3") {
  const a = T.agentes.lista[id];
  return `<li class="ag">${rosto(id, 0, "", ' class="ag-foto"')}<p class="ag-nome">${esc(a.nome)}</p><${nivel} class="ag-papel"><a href="${rota(T, "agentes", id)}">${esc(a.papel)}</a></${nivel}><p class="ag-frase">${esc(a.frase)}</p><p class="mono ag-rot">${esc(T.geral.ferramentas)}</p>${fichas(T, a.ferramentas)}<span class="seta" aria-hidden="true">${esc(T.geral.verAgente)}${ic("seta")}</span></li>`;
}
const trilhoAgentes = (T, ids, id = "agentes-lista") => `<ul class="trilho" id="${id}" tabindex="0" aria-label="${esc(T.menu.agentes)}">${ids.map((x) => cartaoDoAgente(T, x)).join("\n")}</ul>`;
const pergunta = ([q, r], aberta) => `<details${aberta ? " open" : ""}><summary><h3>${esc(q)}</h3>${ic("baixo")}</summary><p>${esc(r)}</p></details>`;
export const secFaq = (T, titulo, itens) => `<section class="sec" id="faq"><div class="cx faq-l"><h2 class="h2">${esc(titulo)}</h2><div class="faq">${itens.map((x, i) => pergunta(x, !i)).join("\n")}</div></div></section>`;
export function secFinal(T, { nicho = "", agente = "" } = {}) {
  const F = T.final;
  return `<section class="sec" id="agendar"><div class="cx"><div class="fim"><h2 class="h2"${ed(T, "final.titulo", F.titulo)}>${esc(F.titulo)}</h2><p class="sub"${ed(T, "final.texto", F.texto)}>${esc(F.texto)}</p>${btVico(T, F.botao, { k: "final.botao", nicho, agente })}<div class="fim-rostos" aria-hidden="true">${IDS.map((id) => rosto(id)).join("")}</div></div></div></section>`;
}
function secSeguranca(T) {
  const S = T.seguranca;
  return `<section class="sec" id="seguranca"><div class="cx sec-cab centro"><h2 class="h2"${ed(T, "seguranca.titulo", S.titulo)}>${esc(S.titulo)}</h2><p class="sub"${ed(T, "seguranca.texto", S.texto)}>${esc(S.texto)}</p></div>
<div class="seg"><div class="cx"><ul class="seg-c">${S.itens.map(([i, t, p]) => `<li>${ic(i)}<h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("\n")}</ul></div></div></section>`;
}
/* sozinha = a página Planos (o título é o h1); sem preço: o valor sai depois do diagnóstico */
function secPlanos(T, sozinha) {
  const P = T.planos, H = sozinha ? "h1" : "h2", h = sozinha ? "h2" : "h3";
  const nomes = (p) => p.agentes.map((id) => T.agentes.lista[id].nome).join(", ");
  const item = (p, [t, tem], i) => i === 0
    ? `<li><span class="rostos" aria-hidden="true">${p.agentes.map((id) => rosto(id, 1)).join("")}</span><span>${esc(t)}<span class="so-leitor">: ${esc(nomes(p))}</span></span></li>`
    : `<li${tem ? "" : ' class="nao"'}>${ic(tem ? "certo" : "x")}<span>${esc(t)}</span></li>`;
  const cartao = (p) => `<article class="pl${p.forte ? " forte" : ""}" id="plano-${p.id}">${p.forte ? `<span class="pl-tag">${esc(P.destaque)}</span>` : ""}<${h} class="pl-nome">${esc(p.nome)}</${h}><p>${esc(p.texto)}</p><span class="pl-valor">${ic("etiqueta")}${esc(P.valor)}</span>
${btVico(T, p.botao, { classe: "bt " + (p.forte ? "bt-p" : "bt-s"), plano: p.id })}
<ul>${p.itens.map((x, i) => item(p, x, i)).join("")}</ul></article>`;
  return `<section class="${sozinha ? "pag" : "sec"}" id="planos"><div class="cx"><div class="${sozinha ? "pag-cab" : "sec-cab centro"}"><${H} class="${sozinha ? "h1" : "h2"}"${ed(T, "planos.titulo", P.titulo)}>${esc(P.titulo)}</${H}><p class="sub"${ed(T, "planos.texto", P.texto)}>${esc(P.texto)}</p></div>
<div class="pls">${P.lista.map(cartao).join("\n")}</div>
<div class="pl-todos"><b>${esc(P.todos)}</b><ul>${P.todosItens.map((t) => `<li>${ic("certo")}${esc(t)}</li>`).join("")}</ul></div>
<p class="pl-nota">${esc(P.nota)}</p></div></section>`;
}
function secDepoimentos(T) {
  const D = T.depo, i = LINGUAS.indexOf(T), frase = (d) => d["frase_" + T.cod] || d.frase;
  const cartao = (d) => d.exemplo
    ? `<li class="dep ex"><img src="/imagens/agentes/${d.agente}.webp" alt="" width="560" height="560" loading="lazy" decoding="async"><span class="dep-ex">${esc(T.geral.exemplo)}</span><div class="dep-txt"><p>${esc(frase(d))}</p><footer>${esc(d.nicho[i])}</footer></div></li>`
    : `<li class="dep"><img src="${esc(d.capa)}" alt="" loading="lazy" decoding="async"><div class="dep-txt"><p>${esc(frase(d))}</p><footer><b>${esc(d.nome)}</b>${esc([d.cargo, d.empresa].filter(Boolean).join(", "))}</footer></div><button type="button" data-video="${esc(d.video)}" aria-label="${esc(D.assistir + ": " + d.nome)}"><span>${ic("toca")}</span></button></li>`;
  return `<section class="sec" id="depoimentos"><div class="cx sec-cab"><div><h2 class="h2"${ed(T, "depo.titulo", D.titulo)}>${esc(D.titulo)}</h2>${DEPOIMENTOS.some((d) => d.exemplo) ? `<p class="sub">${esc(D.aviso)}</p>` : ""}</div>${setas(T, "deps")}</div>
<ul class="trilho" id="deps" tabindex="0" aria-label="${esc(D.titulo)}">${DEPOIMENTOS.map(cartao).join("\n")}</ul>
<dialog class="dep-video" aria-label="${esc(D.assistir)}"><button type="button" aria-label="${esc(D.fechar)}">${ic("x")}</button></dialog></section>`;
}
/* uma página que existe nas três línguas */
function pagina(T, { chave, sub = "", seo, corpo, ld = [], ativo, agente = "" }) {
  const versoes = Object.fromEntries(LINGUAS.map((L) => [L.cod, rota(L, chave, sub)]));
  return cabeca(T, { titulo: seo[0], descricao: seo[1], url: versoes[T.cod], versoes, extra: ld }) + `
<body>
${topo(T, { ativo, versoes, agente })}
<main id="conteudo">
${corpo}
</main>
${rodape(T)}`;
}

/* ---------- início ---------- */
const dataLonga = (T, iso) => new Intl.DateTimeFormat(T.lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
const ORG_COMPLETA = {
  ...ORG, "@type": ["Organization", "ProfessionalService"], alternateName: "VCA: Visão, Clareza e Ação", image: SITE + OG_PADRAO,
  description: "Sistemas, automação e CRM com inteligência artificial para empresas: atendimento automático no WhatsApp, funil de vendas, agenda e gestão em um só lugar.",
  email: "vcacompanyofficial@gmail.com", telephone: "+55-12-97403-0135", taxID: "65.431.552/0001-08",
  address: { "@type": "PostalAddress", addressLocality: "Caraguatatuba", addressRegion: "SP", addressCountry: "BR" }, geo: { "@type": "GeoCoordinates", latitude: -23.6203, longitude: -45.4138 },
  areaServed: [...["Caraguatatuba", "São Sebastião", "Ubatuba", "Ilhabela"].map((name) => ({ "@type": "City", name })), { "@type": "AdministrativeArea", name: "Litoral Norte de São Paulo" }, { "@type": "Country", name: "Brasil" }],
  knowsAbout: ["CRM com IA", "Automação de WhatsApp", "API oficial do WhatsApp Business", "Agentes de IA", "Funil de vendas", "Sistemas para clínicas", "Sistemas para restaurantes", "Sistemas para escritórios de contabilidade", "Automação de processos"],
  makesOffer: ["Sistemas e CRM com IA", "Automação de atendimento no WhatsApp", "Automação de processos", "Integração de ferramentas", "Site integrado ao sistema"].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  sameAs: [INSTA],
};
export function paginaInicio(T, posts) {
  const H = T.hero, A = T.agentesSec, S = T.sistema, V = T.videos, I = T.integra, M = T.metodo, so = T.cod === "pt" ? "" : ' hreflang="pt-BR" lang="pt-BR"';
  const ld = [jsonLd({ "@context": "https://schema.org", "@graph": [
    ...(T.cod === "pt" ? [ORG_COMPLETA, { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "VCA Company", inLanguage: LINGUAS.map((L) => L.lang), publisher: { "@id": SITE + "/#organizacao" } }]
      : [{ "@type": "WebPage", url: absoluto(T.rotas.inicio), name: T.seo.inicio[0], description: T.seo.inicio[1], inLanguage: T.lang, isPartOf: { "@id": SITE + "/#site" }, about: { "@id": SITE + "/#organizacao" } }]),
    { "@type": "FAQPage", "@id": absoluto(T.rotas.inicio) + "#faq", inLanguage: T.lang, mainEntity: pergLd(T.faq.itens) },
  ] })];
  const post = (p) => `<a class="pt-c" href="/blog/${p.slug}"${so}><span class="pt-img">${p.capa ? img(p.capa, "") : `<span class="sem-foto" aria-hidden="true">${esc(p.categoria)}</span>`}</span><time datetime="${p.data}" lang="${T.lang}">${esc(dataLonga(T, p.data))}</time><b>${esc(p.titulo)}</b></a>`;
  const corpo = `<section class="hero" id="home"><div class="cx hero-l">
    <div class="hero-txt">
        <a class="selo" href="${rota(T, "agentes")}"><span${ed(T, "hero.selo", H.selo)}>${esc(H.selo)}</span>${ic("seta")}</a>
        <h1 class="h1"><span${ed(T, "hero.titulo", H.titulo)}>${esc(H.titulo)}</span> <span${ed(T, "hero.destaque", H.destaque)}>${esc(H.destaque)}</span></h1>
        <p class="sub"${ed(T, "hero.subtitulo", H.subtitulo)}>${esc(H.subtitulo)}</p>
        <div class="hero-bts">${btVico(T, H.botao, { k: "hero.botao" })}<a class="seta" href="${rota(T, "agentes")}"><span${ed(T, "hero.botao2", H.botao2)}>${esc(H.botao2)}</span>${ic("seta")}</a></div>
    </div>
    <div class="hero-img"><div class="hero-painel">${img("/imagens/painel/topo.webp", H.alt, { classe: "so-claro", cedo: true })}${img("/imagens/painel/topo-escuro.webp", H.alt, { classe: "so-escuro" })}</div></div>
</div></section>

<section class="sec" id="agentes"><div class="cx sec-cab"><div><h2 class="h2"${ed(T, "agentes.titulo", A.titulo)}>${esc(A.titulo)}</h2><p class="sub"${ed(T, "agentes.texto", A.texto)}>${esc(A.texto)}</p></div>${setas(T, "agentes-lista")}</div>
${trilhoAgentes(T, IDS)}</section>

<section class="sec" id="sistema"><div class="cx duo">
    <div class="quadro alto rv">${img("/imagens/painel/visao.webp", S.alt)}</div>
    <div class="rv"><h2 class="h2"${ed(T, "sistema.titulo", S.titulo)}>${esc(S.titulo)}</h2><ul class="lista-c">${S.itens.map((t, i) => `<li>${ic("certo")}<span${ed(T, "sistema.item" + (i + 1), t)}>${esc(t)}</span></li>`).join("")}</ul>${btVico(T, S.botao, { k: "sistema.botao" })}</div>
</div></section>

<section class="sec" id="videos"><div class="cx"><div class="sec-cab centro"><h2 class="h2"${ed(T, "videos.titulo", V.titulo)}>${esc(V.titulo)}</h2><p class="sub"${ed(T, "videos.texto", V.texto)}>${esc(V.texto)}</p></div>
${demonstracao(DEMOS.map((d) => d.id), T)}</div></section>

<section class="sec" id="integracoes"><div class="cx"><div class="sec-cab centro"><h2 class="h2"${ed(T, "integra.titulo", I.titulo)}>${esc(I.titulo)}</h2><p class="sub"${ed(T, "integra.texto", I.texto)}>${esc(I.texto)}</p></div>
<div class="marcas">${INTEGRACOES.map((k) => `<div>${logoMarca(MARCAS[k], I.marcas[k])}<span>${esc(I.marcas[k])}</span></div>`).join("")}</div>
<p class="marcas-nota"${ed(T, "integra.nota", I.nota)}>${esc(I.nota)}</p></div></section>

<section class="sec" id="metodo"><div class="cx"><div class="sec-cab"><div><h2 class="h2">${esc(M.titulo)}</h2><p class="sub">${esc(M.texto)}</p></div></div>
<ol class="passos">${M.passos.map(([t, p]) => `<li class="rv"><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ol></div></section>

${secDepoimentos(T)}

${secSeguranca(T)}

${secPlanos(T)}

<section class="sec" id="blog"><div class="cx"><div class="sec-cab"><div><h2 class="h2">${esc(T.blog.titulo)}</h2>${T.blog.nota ? `<p class="sub">${esc(T.blog.nota)}</p>` : ""}</div><a class="seta" href="/blog">${esc(T.blog.todos)}${ic("seta")}</a></div>
<div class="posts">${posts.slice(0, 3).map(post).join("\n")}</div></div></section>

${secFaq(T, T.faq.titulo, T.faq.itens)}

${secFinal(T)}`;
  return pagina(T, { chave: "inicio", seo: T.seo.inicio, corpo, ld, ativo: "" });
}

/* ---------- agentes ---------- */
export function paginaAgentes(T) {
  const A = T.agentes, url = rota(T, "agentes");
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: A.paginaTitulo, url: absoluto(url), description: T.seo.agentes[1], inLanguage: T.lang, mainEntity: { "@type": "ItemList", itemListElement: IDS.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: A.lista[id].nome + ", " + A.lista[id].papel, url: absoluto(rota(T, "agentes", id)) })) } }), migalhas(T, [[T.menu.agentes, url]])];
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><h1 class="h1">${esc(A.paginaTitulo)}</h1><p class="sub">${esc(A.paginaTexto)}</p>${btVico(T, T.geral.especialista)}</div>
<ul class="ag-grade">${IDS.map((id) => cartaoDoAgente(T, id, "h2")).join("\n")}</ul></div></section>
<section class="sec"><div class="cx"><div class="sec-cab"><h2 class="h2">${esc(A.comoTitulo)}</h2></div><ol class="passos">${A.como.map(([t, p]) => `<li class="rv"><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ol></div></section>
${secSeguranca(T)}
${secFinal(T)}`;
  return pagina(T, { chave: "agentes", seo: T.seo.agentes, corpo, ld, ativo: "agentes" });
}

/* a tela grande do topo e o recorte de cada bloco. O número é a escala do recorte (2 = feito no dobro do tamanho) */
const TELAS = {
  vico: ["chat", ["r-conversa", 2], ["r-marcou", 2], ["r-lista", 2]],
  clara: ["crm", ["r-funil", 2], ["r-cartao", 1.4], ["r-funil-mes", 2]],
  nina: ["social", ["r-postagens", 2], ["r-tipos", 2], ["r-capas", 2]],
  theo: ["trafego", ["r-anuncios", 2], ["r-campanhas", 2], ["r-analise", 2]],
  otto: ["financeiro", ["r-caixa", 2], ["r-categorias", 2.2], ["r-ano", 2]],
  lia: ["assistente", ["r-resposta", 2], ["r-pergunta", 2], ["relatorios", 2]],
  ivo: ["processos", ["r-processos", 2], ["r-certidoes", 2], ["r-documentos", 2]],
};
const TITULO_AGENTE = { pt: (a) => `${a.nome}: ${a.papel.toLowerCase()} com IA`, en: (a) => `${a.nome}: AI agent for ${a.papel.toLowerCase()}`, es: (a) => `${a.nome}: agente de IA para ${a.papel.toLowerCase()}` };
export function paginaAgente(T, id) {
  const A = T.agentes, a = A.lista[id], url = rota(T, "agentes", id), [grande, ...recortes] = TELAS[id];
  const h1 = `${A.conheca}${a.artigo ? " " + a.artigo : ""} ${a.nome}: ${a.titulo}`;
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "Service", "@id": absoluto(url) + "#servico", name: `${a.nome}, ${a.papel}`, serviceType: a.papel, description: a.sub, url: absoluto(url), provider: { "@id": SITE + "/#organizacao" }, image: `${SITE}/imagens/painel/${grande}.webp` }), migalhas(T, [[T.menu.agentes, rota(T, "agentes")], [a.nome, url]]), faqLd(a.faq)];
  const bloco = ([rot, t, p], i) => `<div class="ap-bloco"><div class="ap-bl-txt rv"><p class="mono">${esc(rot)}</p><h2>${esc(t)}</h2><p>${esc(p)}</p></div><div class="ap-bl-img rv">${img(`/imagens/painel/${recortes[i][0]}.webp`, t, { escala: recortes[i][1] })}</div></div>`;
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><nav class="trilha" aria-label="${esc(T.geral.voceEsta)}"><a href="${T.rotas.inicio}">${esc(T.geral.inicio)}</a><span aria-hidden="true">/</span><a href="${rota(T, "agentes")}">${esc(T.menu.agentes)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.nome)}</span></nav>
<h1 class="h1">${esc(h1)}</h1><p class="sub">${esc(a.sub)}</p>${btVico(T, T.geral.especialista, { agente: id })}</div>
<div class="ap-hero">${img(`/imagens/painel/${grande}.webp`, `${a.papel}: ${T.geral.telaReal}`, { classe: "ap-tela", cedo: true })}${rosto(id, 0, a.nome, ' class="ap-foto"')}</div>
<p class="tela-nota">${esc(T.geral.telaReal)}</p>
<ul class="ap-cartoes">${a.cartoes.map(([i, t]) => `<li>${ic(i)}${esc(t)}</li>`).join("")}</ul></div></section>
<section class="cx ap-blocos">${a.blocos.map(bloco).join("\n")}</section>
<section class="sec"><div class="cx ap-quem"><div><h2>${esc(A.paraQuem)}</h2><ul>${a.paraQuem.map((t) => `<li>${ic("certo")}<span>${esc(t)}</span></li>`).join("")}</ul><h2 class="ap-outro">${esc(T.geral.ferramentas)}</h2>${fichas(T, a.ferramentas)}</div><div><h2>${esc(A.naoFaz)}</h2><p>${esc(a.naoFaz)}</p></div></div></section>
${secFaq(T, A.perguntas, a.faq)}
<section class="sec"><div class="cx sec-cab"><h2 class="h2">${esc(A.outros)}</h2>${setas(T, "outros")}</div>
${trilhoAgentes(T, IDS.filter((x) => x !== id), "outros")}</section>
${secFinal(T, { agente: id })}`;
  return pagina(T, { chave: "agentes", sub: id, seo: [TITULO_AGENTE[T.cod](a) + " | VCA Company", a.frase], corpo, ld, ativo: "agentes", agente: id });
}

/* ---------- soluções ---------- */
export function paginaSolucoes(T) {
  const S = T.solucoes, url = rota(T, "solucoes");
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: S.titulo, url: absoluto(url), description: T.seo.solucoes[1], inLanguage: T.lang, mainEntity: { "@type": "ItemList", itemListElement: DEMOS.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: S.nichos[d.id].titulo, url: absoluto(linkNicho(T, d)) })) } }), migalhas(T, [[T.menu.solucoes, url]])];
  const um = (d) => {
    const n = S.nichos[d.id];
    return `<section class="sol" id="${d.id}"><div class="sol-txt"><h2>${esc(n.titulo)}</h2><p>${esc(n.texto)}</p><ul class="lista-c">${n.pontos.map((t) => `<li>${ic("certo")}<span>${esc(t)}</span></li>`).join("")}</ul><div class="sol-bts">${btVico(T, S.falar, { nicho: d.id })}${T.cod === "pt" && d.slug ? `<a class="seta" href="/${d.slug}">${esc(S.ver)}${ic("seta")}</a>` : ""}</div></div>
${demonstracao([d.id], T)}</section>`;
  };
  const corpo = `<div class="pag"><div class="cx"><div class="pag-cab"><h1 class="h1">${esc(S.titulo)}</h1><p class="sub">${esc(S.texto)}</p></div>
${DEMOS.map(um).join("\n")}
<p class="tela-nota">${esc(T.videos.texto)}</p>
<aside class="outro-nicho"><h2>${esc(S.outro[0])}</h2><p>${esc(S.outro[1])}</p>${btVico(T, S.falar, { classe: "bt bt-s" })}</aside></div></div>
${secFinal(T)}`;
  return pagina(T, { chave: "solucoes", seo: T.seo.solucoes, corpo, ld, ativo: "solucoes" });
}

/* ---------- planos ---------- */
export function paginaPlanos(T) {
  const url = rota(T, "planos"), faq = T.faq.itens;
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "WebPage", name: T.seo.planos[0], url: absoluto(url), description: T.seo.planos[1], inLanguage: T.lang, about: { "@id": SITE + "/#organizacao" } }), migalhas(T, [[T.menu.planos, url]]), faqLd(faq)];
  return pagina(T, { chave: "planos", seo: T.seo.planos, corpo: [secPlanos(T, true), secSeguranca(T), secFaq(T, T.faq.titulo, faq), secFinal(T)].join("\n"), ld, ativo: "planos" });
}

/* ---------- sobre nós: só o título, o vídeo e três frases ---------- */
export function paginaSobre(T) {
  const S = T.sobre, url = rota(T, "sobre");
  const ld = [
    jsonLd({ "@context": "https://schema.org", "@type": "AboutPage", name: T.seo.sobre[0], url: absoluto(url), description: T.seo.sobre[1], inLanguage: T.lang, about: { "@id": SITE + "/#organizacao" } }), migalhas(T, [[T.menu.sobre, url]]),
    jsonLd({ "@context": "https://schema.org", "@type": "VideoObject", name: "VCA Company: tecnologia para cada operação", description: "Sistemas personalizados, automações, inteligência artificial e integrações para restaurantes, clínicas, contabilidade, imobiliárias, comércio, indústrias e prestadores de serviços. A tecnologia deve se adaptar à sua empresa. Não o contrário.", thumbnailUrl: SITE + "/videos/vca-institucional-capa.webp", contentUrl: SITE + "/videos/vca-institucional.mp4", uploadDate: "2026-11-03", duration: "PT71S", inLanguage: "pt-BR", publisher: { "@id": SITE + "/#organizacao" } }),
  ];
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><p class="mono"${ed(T, "sobre.selo", S.selo)}>${esc(S.selo)}</p><h1 class="h1"><span${ed(T, "sobre.titulo", S.titulo)}>${esc(S.titulo)}</span> <span${ed(T, "sobre.destaque", S.destaque)}>${esc(S.destaque)}</span></h1></div>
<div class="sb"><h2 class="sb-tit">${esc(S.videoTitulo)}</h2><div class="sb-video"><video preload="none" playsinline poster="/videos/vca-institucional-capa.webp" width="1920" height="1080"><source src="/videos/vca-institucional.mp4" type="video/mp4"></video><button type="button"><span>${ic("toca")}${esc(S.assistir)}</span></button></div>${S.idiomaVideo ? `<p class="tela-nota">${esc(S.idiomaVideo)}</p>` : ""}</div>
<div class="sb-fatos">${S.fatos.map((t, i) => `<p${ed(T, "sobre.fato" + (i + 1), t)}>${esc(t)}</p>`).join("")}</div></div></section>
${secFinal(T)}`;
  return pagina(T, { chave: "sobre", seo: T.seo.sobre, corpo, ld, ativo: "sobre" });
}

/* ---------- os textos da conversa, um arquivo por língua: /chat/<cod>.json ---------- */
export function arquivoChat(T) {
  const L = T.agentes.lista;
  return JSON.stringify({
    lang: T.lang, cod: T.cod, agentes: rota(T, "agentes"), link: waDe(T), ...T.chat,
    nomes: Object.fromEntries(IDS.map((id) => [id, (L[id].artigo ? L[id].artigo + " " : "") + L[id].nome])),
    planos: Object.fromEntries(T.planos.lista.map((p) => [p.id, p.nome])),
  });
}

/* ---------- todas as páginas das três línguas ----------
   arquivo: onde grava (endereço com subpágina vira pasta com index.html). versoes: o endereço em cada língua, para o mapa do site. */
export function paginasDasLinguas(posts) {
  const lista = [];
  const poe = (chave, sub, fazer, prioridade) => {
    const versoes = Object.fromEntries(LINGUAS.map((L) => [L.cod, rota(L, chave, sub)]));
    for (const T of LINGUAS) {
      const r = versoes[T.cod], pasta = !sub && (chave === "inicio" || chave === "agentes");
      lista.push({ rota: r, versoes, prioridade, arquivo: r === "/" ? "index.html" : r.slice(1) + (pasta ? "/index.html" : ".html"), html: () => fazer(T) });
    }
  };
  poe("inicio", "", (T) => paginaInicio(T, posts), "1.0");
  poe("agentes", "", paginaAgentes, "0.9");
  for (const id of IDS) poe("agentes", id, (T) => paginaAgente(T, id), "0.8");
  poe("solucoes", "", paginaSolucoes, "0.9");
  poe("planos", "", paginaPlanos, "0.9");
  poe("sobre", "", paginaSobre, "0.8");
  return lista;
}
