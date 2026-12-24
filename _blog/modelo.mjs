/* O desenho das páginas do site (19/12/2026), em português, inglês e espanhol. Cada função recebe os textos da língua (T,
   de _blog/textos) e devolve HTML. O visual está em /vca.css; o blog, as páginas de nicho, a revenda e as legais usam também
   /conteudo.css. O comportamento está em /vca.js e a conversa com o assistente em /agente.js (aberta por qualquer [data-conversa]). */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { ic } from "./icones.mjs";
import { MARCAS, INTEGRACOES, DEMOS, logoMarca, filme, linkNicho, ed } from "./inicio.mjs";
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
export const IDS = Object.keys(pt.automacoes.lista);
/* o ícone de cada automação, sempre em linha fina dourada */
export const ICONE = { atendimento: "balao", vendas: "funil", conteudo: "calendario", anuncios: "alvo", financeiro: "carteira", gestao: "grafico", documentos: "documento" };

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
/* o endereço de uma página na língua T; id = uma automação (cada língua tem o seu endereço, em automacoes.lista[id].slug) */
export const rota = (T, chave, id) => T.rotas[chave] + (id ? "/" + T.automacoes.lista[id].slug : "");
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
/* as telas do painel são refeitas com o mesmo nome: a versão no endereço evita que quem já visitou veja a antiga (o navegador guarda por 7 dias) */
const versoes = new Map();
export function comVersao(src) {
  if (!/^\/(videos|imagens\/(painel|nichos|mascote|equipe))\//.test(src)) return src;
  if (!versoes.has(src)) versoes.set(src, createHash("md5").update(fs.readFileSync(new URL(src.slice(1), RAIZ))).digest("hex").slice(0, 8));
  return `${src}?v=${versoes.get(src)}`;
}
/* escala: 2 para os recortes feitos no dobro do tamanho (aparecem no tamanho real da tela) */
export function img(src, alt, { classe = "", cedo = false, escala = 1 } = {}) {
  const t = tamanhoImg(src);
  if (!t) throw new Error("imagem não encontrada: " + src);
  return `<img src="${esc(comVersao(src))}" alt="${esc(alt)}"${classe ? ` class="${classe}"` : ""} width="${Math.round(t.w / escala)}" height="${Math.round(t.h / escala)}"${cedo ? "" : ' loading="lazy"'} decoding="async">`;
}
/* o logo em um círculo branco: quem assina os artigos */
export const BOLA = '<span class="vca-bola"><img src="/imagens/logo-vca.webp" alt="" width="99" height="34"></span>';

/* ---------- o boneco: o mascote da VCA, parecido com o João ----------
   Em 22/12/2026 ele trocou as fotos por um boneco 3D carismático ("igual outras marcas que usam"). As poses estão em /imagens/mascote
   (ver _blog/gravador/ferramentas/mascote.cjs). Na página ele já vem sorrindo e parado; o vca.js busca as outras duas depois que a
   página abre, e aí só os olhos piscam. As da conversa vão no /chat/<língua>.json. */
export const POSES = ["ola", "feliz", "piscando", "pensando", "falando", "apontando"];
const pose = (k) => comVersao(`/imagens/mascote/${k}-p.webp`);
const boneco = () => `<span class="bon" data-pisca="${pose("piscando")}"><span><img class="on" src="${pose("feliz")}" alt="" width="240" height="300" decoding="async"></span></span>`;
/* o boneco grande, de braços cruzados, no convite do fim do início */
const fotoEspecialista = (T) => `<span class="fim-foto" data-filme="${comVersao("/imagens/mascote/convite.mp4")}">${img("/imagens/mascote/convite.webp", T.geral.especialistaFoto, { classe: "rv" })}</span>`;

/* ---------- botões ----------
   O botão principal abre a conversa com o assistente. Sem JavaScript, é um link para o WhatsApp da VCA. */
export function btConversa(T, texto, { classe = "bt bt-p", automacao = "", plano = "", nicho = "", k = "", antes = "", depois = "" } = {}) {
  return `<a class="${classe}" href="${esc(waDe(T))}" target="_blank" rel="noopener" data-conversa data-cta="diagnostico"${automacao ? ` data-automacao="${automacao}"` : ""}${plano ? ` data-plano="${plano}"` : ""}${nicho ? ` data-nicho="${nicho}"` : ""}>${antes}<span${k ? ed(T, k, texto) : ""}>${esc(texto)}</span>${depois}</a>`;
}
/* o botão principal, um por dobra: liso, com a seta */
export const btGrande = (T, texto, o = {}) => btConversa(T, texto, { ...o, classe: "bt bt-p bt-g", depois: ic("seta") });
const setas = (T, alvo) => `<div class="setas" data-setas="${alvo}"><button type="button" aria-label="${esc(T.geral.anterior)}">${ic("volta")}</button><button type="button" aria-label="${esc(T.geral.proximo)}">${ic("seta")}</button></div>`;

/* ---------- cabeçalho do documento ----------
   versoes: { pt: "/automacoes", en: "/en/automations", es: "/es/automatizaciones" } quando a página existe nas três línguas */
export function cabeca(T, { titulo, descricao, url, versoes = null, imagem = ogDe(T), tipo = "website", extra = [], conteudo = false, indexar = true }) {
  const abs = absoluto(url);
  return `<!DOCTYPE html>
<html lang="${T.lang}" data-cod="${T.cod}" translate="no">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta http-equiv="Content-Security-Policy" content="default-src 'self' https: 'unsafe-inline'; img-src 'self' https: data:; font-src 'self' data:; media-src 'self' https:; object-src 'none'; base-uri 'self'">
    <meta name="google" content="notranslate">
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
   ativo: automacoes | solucoes | planos | sobre | blog. versoes: para onde vai cada língua (sem ela, o início da língua). */
export function topo(T, { ativo = "", versoes = null, automacao = "" } = {}) {
  const M = T.menu, V = versoes || { pt: "/", en: "/en", es: "/es" }, so = T.geral.soPt;
  const links = [["solucoes", rota(T, "solucoes"), M.solucoes], ["planos", rota(T, "planos"), M.planos], ["sobre", rota(T, "sobre"), M.sobre], ["blog", "/blog", M.blog]];
  const lk = links.map(([k, h, t]) => `<a href="${h}"${k === ativo ? ' aria-current="page"' : ""}${k === "blog" && so ? ` hreflang="pt-BR" title="${esc(so)}"` : ""}>${esc(t)}</a>`);
  const itens = `<div class="mn-autom">${IDS.map((id) => `<a href="${rota(T, "automacoes", id)}"${id === automacao ? ' aria-current="page"' : ""}>${ic(ICONE[id])}${esc(T.automacoes.lista[id].nome)}</a>`).join("")}<a class="mn-todas" href="${rota(T, "automacoes")}">${ic("seta")}${esc(M.todas)}</a></div>`;
  const linguas = LINGUAS.map((L) => `<a href="${V[L.cod]}" hreflang="${L.lang}" lang="${L.lang}"${L.cod === T.cod ? ' aria-current="true"' : ""}>${L.nome}</a>`).join("");
  const logo = `<a href="${T.rotas.inicio}" class="logo"><img src="/imagens/logo-vca.webp" alt="VCA Company" width="99" height="34"></a>`;
  return `<a class="pular" href="#conteudo">${esc(T.geral.pular)}</a>
<header class="topo" id="topo">
    <div class="cx topo-l">
        ${logo}
        <nav class="topo-nav" aria-label="Menu">
            <div class="mn"><button type="button" aria-expanded="false"${ativo === "automacoes" ? ' class="aqui"' : ""}>${esc(M.automacoes)}${ic("baixo")}</button><div class="mn-caixa">${itens}</div></div>
            ${lk.join("\n            ")}
        </nav>
        <div class="topo-a">
            <button class="bt-ic tema" type="button" aria-label="${esc(T.geral.tema)}">${ic("sol", "i-sol")}${ic("lua", "i-lua")}</button>
            <div class="mn mn-lingua"><button type="button" aria-expanded="false" aria-label="${esc(T.geral.lingua)}">${ic("globo")}${T.sigla}${ic("baixo")}</button><div class="mn-caixa">${linguas}</div></div>
            <a class="topo-entrar" href="${LOGIN}">${esc(T.geral.login)}</a>
            ${btConversa(T, T.geral.falar, { classe: "bt bt-p bt-m" })}
            <button class="bt-ic abre-menu" type="button" aria-label="${esc(T.geral.abrirMenu)}" aria-expanded="false" aria-controls="gaveta">${ic("menu")}</button>
        </div>
    </div>
</header>
<div class="gaveta" id="gaveta" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <div class="gaveta-topo">${logo}<button class="bt-ic fecha-menu" type="button" aria-label="${esc(T.geral.fecharMenu)}">${ic("x")}</button></div>
    <nav><details><summary>${esc(M.automacoes)}${ic("baixo")}</summary>${itens}</details>${lk.join("")}</nav>
    <div class="gaveta-linguas" role="group" aria-label="${esc(T.geral.lingua)}">${linguas}</div>
    <div class="gaveta-bts">${btConversa(T, T.geral.especialista)}<a class="bt bt-s" href="${LOGIN}">${esc(T.geral.login)}</a><button class="seta tema" type="button">${ic("sol", "i-sol")}${ic("lua", "i-lua")}${esc(T.geral.tema)}</button></div>
</div>`;
}

/* ---------- rodapé e fim do documento ----------
   Os logos oficiais do WhatsApp, do Instagram e do LinkedIn. O endereço da página no LinkedIn também se edita no painel
   (rodape.linkedin): quando muda lá, o vca.js troca aqui. O COMPARTILHA_LI é o botão de compartilhar dos artigos. */
export const LINKEDIN = "https://www.linkedin.com/company/vca-company";
export const COMPARTILHA_LI = "https://www.linkedin.com/sharing/share-offsite/?url=";
export function rodape(T, { conversa = true, nicho = "" } = {}) {
  const R = T.rodape, M = T.menu, so = T.geral.soPt ? ` <small>(${esc(T.geral.soPt)})</small>` : "", a = (h, t, x = "") => `<a href="${h}"${x}>${t}</a>`, fora = ' target="_blank" rel="noopener"';
  const col = (tit, links) => `<nav class="pe-col" aria-label="${esc(tit)}"><p>${esc(tit)}</p>${links.join("")}</nav>`;
  return `<footer class="pe">
    <div class="cx">
        <div class="pe-marca"><img src="/imagens/logo-vca.webp" alt="VCA Company" width="157" height="54" loading="lazy"><p${ed(T, "rodape.frase", R.frase)}>${esc(R.frase)}</p>
            <ul class="pe-redes rv">${[["whatsapp", esc(waDe(T)), "WhatsApp", ' data-cta="whatsapp"'], ["instagram", INSTA, "Instagram", ""], ["linkedin", LINKEDIN, "LinkedIn", " data-linkedin"]].map(([k, h, nome, x]) => `<li><a href="${h}"${fora}${x} aria-label="${esc(nome)}">${logoMarca(MARCAS[k])}</a></li>`).join("")}</ul></div>
        <ul class="pe-vca">${T.metodo.passos.map(([t]) => `<li>${esc(t)}</li>`).join("")}</ul>
        <div class="pe-g">
            ${col(R.empresa, [a(rota(T, "sobre"), esc(M.sobre)), a(rota(T, "solucoes"), esc(M.solucoes)), a(rota(T, "planos"), esc(M.planos)), a("/blog", esc(M.blog) + so), a("/revendedores", esc(R.revenda) + so)])}
            ${col(R.automacoes, IDS.map((id) => a(rota(T, "automacoes", id), esc(T.automacoes.lista[id].nome))))}
            ${col(R.nichos, DEMOS.map((d) => a(linkNicho(T, d), esc(T.solucoes.nichos[d.id].titulo))))}
            ${col(R.contato, [a(esc(waDe(T)), "+55 (12) 97403-0135", fora + ' data-cta="whatsapp"'), a("mailto:vcacompanyofficial@gmail.com", esc(R.email)), a(LOGIN, esc(T.geral.login)), a("/termos", esc(R.termos) + so), a("/privacidade", esc(R.privacidade) + so)])}
        </div>
        <div class="pe-fim"><span>© ${new Date().getFullYear()} VCA Company. ${esc(R.direitos)}.</span><span>CNPJ: 65.431.552/0001-08</span><span>Caraguatatuba, SP</span></div>
    </div>
</footer>${conversa ? `
${btConversa(T, T.geral.falarCom, { classe: "assistente", nicho, antes: boneco() })}` : ""}
</body>
</html>
`;
}

/* ---------- pedaços usados em mais de uma página ---------- */
const MARCA_FERRAMENTA = ["whatsapp", "instagram", "meta", "googleads", "drive", "pix", "facebook", "tiktok", "linkedin", "youtube"];
const desenhoFerramenta = (k) => MARCA_FERRAMENTA.includes(k) ? logoMarca(MARCAS[k]) : ic(k);
const fichas = (T, lista) => `<ul class="fichas">${lista.map(([k, t, breve]) => `<li${breve ? ' class="breve"' : ""}>${desenhoFerramenta(k)}${esc(t)}${breve ? ` <span class="breve-t">${esc(T.geral.breve)}</span>` : ""}</li>`).join("")}</ul>`;
export function cartaoAutomacao(T, id, nivel = "h3") {
  const a = T.automacoes.lista[id];
  return `<li class="au-c rv">${ic(ICONE[id])}<${nivel}><a href="${rota(T, "automacoes", id)}">${esc(a.nome)}</a></${nivel}><p>${esc(a.frase)}</p><span class="seta" aria-hidden="true">${esc(T.geral.verAutomacao)}${ic("seta")}</span></li>`;
}
/* o primeiro bloco ocupa a linha toda; os outros vão de dois em dois, e o que sobrar sozinho também ocupa a linha */
export const larguraBloco = (i, n) => !i || (i === n - 1 && n % 2 === 0) ? " largo" : "";
const pergunta = ([q, r], aberta) => `<details${aberta ? " open" : ""}><summary><h3>${esc(q)}</h3>${ic("baixo")}</summary><p>${esc(r)}</p></details>`;
export const secFaq = (T, titulo, itens) => `<section class="sec" id="faq"><div class="cx faq-l"><h2 class="h2">${esc(titulo)}</h2><div class="faq">${itens.map((x, i) => pergunta(x, !i)).join("\n")}</div></div></section>`;
/* comFoto: só no início, para a foto aparecer uma vez no site */
export function secFinal(T, { nicho = "", automacao = "", comFoto = false } = {}) {
  const F = T.final;
  const txt = `<h2 class="h2"${ed(T, "final.titulo", F.titulo)}>${esc(F.titulo)}</h2><p class="sub"${ed(T, "final.texto", F.texto)}>${esc(F.texto)}</p>${btGrande(T, F.botao, { k: "final.botao", nicho, automacao })}`;
  return `<section class="sec" id="agendar"><div class="cx"><div class="fim${comFoto ? " fim-b" : ""}">${comFoto ? `<div class="fim-txt">${txt}</div>${fotoEspecialista(T)}` : txt}</div></div></section>`;
}
const ESCUDO = "M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.7 0C7.500 20.500 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.500-1.200 6.200-2.700a1.200 1.200 0 0 1 1.500 0C14.500 3.800 17 5 19 5a1 1 0 0 1 1 1z";
function secSeguranca(T) {
  const S = T.seguranca;
  return `<section class="sec" id="seguranca"><div class="cx seg"><div class="seg-t"><svg class="seg-escudo" viewBox="0 0 24 24" aria-hidden="true"><path class="fundo" d="${ESCUDO}"/><path class="traco" pathLength="100" d="${ESCUDO}"/><path d="m8.500 12 2.500 2.500 4.500-4.500"/></svg><h2 class="h2"${ed(T, "seguranca.titulo", S.titulo)}>${esc(S.titulo)}</h2><p class="sub"${ed(T, "seguranca.texto", S.texto)}>${esc(S.texto)}</p></div>
<ul class="seg-l">${S.itens.map(([i, t, p]) => `<li class="rv">${ic(i)}<h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("\n")}</ul></div></section>`;
}
/* os planos moram no início (o menu desce até aqui); sem preço: o valor sai depois do diagnóstico */
function secPlanos(T) {
  const P = T.planos;
  const item = ([t, tem]) => `<li${tem ? "" : ' class="nao"'}>${ic(tem ? "certo" : "x")}<span>${esc(t)}</span></li>`;
  const cartao = (p) => `<article class="pl${p.forte ? " forte" : ""}" id="plano-${p.id}">${p.forte ? `<span class="pl-tag">${esc(P.destaque)}</span>` : ""}<h3 class="pl-nome">${esc(p.nome)}</h3><p>${esc(p.texto)}</p><span class="pl-valor">${esc(P.valor)}</span>
${btConversa(T, p.botao, { classe: "bt " + (p.forte ? "bt-p" : "bt-s"), plano: p.id })}
<ul>${p.itens.map(item).join("")}</ul></article>`;
  return `<section class="sec" id="planos"><div class="cx"><div class="sec-cab centro"><h2 class="h2"${ed(T, "planos.titulo", P.titulo)}>${esc(P.titulo)}</h2><p class="sub"${ed(T, "planos.texto", P.texto)}>${esc(P.texto)}</p></div>
<div class="pls">${P.lista.map(cartao).join("\n")}</div>
<div class="pl-todos"><b>${esc(P.todos)}</b><ul>${P.todosItens.map((t) => `<li>${ic("certo")}${esc(t)}</li>`).join("")}</ul></div>
<p class="pl-nota">${esc(P.nota)}</p></div></section>`;
}
function secDepoimentos(T) {
  const D = T.depo, i = LINGUAS.indexOf(T), frase = (d) => d["frase_" + T.cod] || d.frase;
  const marca = (id) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DEMOS.find((x) => x.id === id).ic}</svg>`;
  const cartao = (d) => d.exemplo
    ? `<li class="dep"><svg class="dep-aspas" viewBox="0 0 38 28" aria-hidden="true"><path d="M0 28V16C0 7 5 1.500 15 0v6c-4.500 1-7 3.500-7 8h7v14H0Zm22 0V16C22 7 27 1.500 37 0v6c-4.500 1-7 3.500-7 8h7v14H22Z"/></svg><p>${esc(frase(d))}</p><footer>${marca(d.icone)}<b>${esc(d.nicho[i])}</b><span class="dep-ex">${esc(T.geral.exemplo)}</span></footer></li>`
    : `<li class="dep video"><img src="${esc(d.capa)}" alt="" loading="lazy" decoding="async"><p>${esc(frase(d))}</p><footer><span><b>${esc(d.nome)}</b>${esc([d.cargo, d.empresa].filter(Boolean).join(", "))}</span></footer><button type="button" data-video="${esc(d.video)}" aria-label="${esc(D.assistir + ": " + d.nome)}"><span>${ic("toca")}</span></button></li>`;
  return `<section class="sec" id="depoimentos"><div class="cx sec-cab"><div><h2 class="h2"${ed(T, "depo.titulo", D.titulo)}>${esc(D.titulo)}</h2>${DEPOIMENTOS.some((d) => d.exemplo) ? `<p class="sub">${esc(D.aviso)}</p>` : ""}</div>${setas(T, "deps")}</div>
<ul class="trilho" id="deps" tabindex="0" aria-label="${esc(D.titulo)}">${DEPOIMENTOS.map(cartao).join("\n")}</ul>
<dialog class="dep-video" aria-label="${esc(D.assistir)}"><button type="button" aria-label="${esc(D.fechar)}">${ic("x")}</button></dialog></section>`;
}
/* uma página que existe nas três línguas */
function pagina(T, { chave, sub = "", seo, corpo, ld = [], ativo }) {
  const versoes = Object.fromEntries(LINGUAS.map((L) => [L.cod, rota(L, chave, sub)]));
  return cabeca(T, { titulo: seo[0], descricao: seo[1], url: versoes[T.cod], versoes, extra: ld }) + `
<body>
${topo(T, { ativo, versoes, automacao: sub })}
<main id="conteudo">
${corpo}
</main>
${rodape(T)}`;
}

/* ---------- integrações: os logos oficiais passando em uma fileira só, sumindo nas pontas ---------- */
function filaDeMarcas(T) {
  const lista = (copia) => `<ul${copia ? ' aria-hidden="true"' : ""}>${INTEGRACOES.map((k) => `<li>${logoMarca(MARCAS[k], T.integra.marcas[k])}<span>${esc(T.integra.marcas[k])}</span></li>`).join("")}</ul>`;
  return `<div class="fila"><div class="fila-c">${lista(false)}${lista(true)}</div></div>`;
}


/* ---------- início ---------- */
const dataLonga = (T, iso) => new Intl.DateTimeFormat(T.lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
const ORG_COMPLETA = {
  ...ORG, "@type": ["Organization", "ProfessionalService"], alternateName: "VCA: Visão, Clareza e Ação", image: SITE + OG_PADRAO,
  description: "Sistemas, automação e CRM com inteligência artificial para empresas: atendimento automático no WhatsApp, funil de vendas, agenda e gestão em um só lugar.",
  email: "vcacompanyofficial@gmail.com", telephone: "+55-12-97403-0135", taxID: "65.431.552/0001-08",
  address: { "@type": "PostalAddress", addressLocality: "Caraguatatuba", addressRegion: "SP", addressCountry: "BR" }, geo: { "@type": "GeoCoordinates", latitude: -23.6203, longitude: -45.4138 },
  areaServed: [...["Caraguatatuba", "São Sebastião", "Ubatuba", "Ilhabela"].map((name) => ({ "@type": "City", name })), { "@type": "AdministrativeArea", name: "Litoral Norte de São Paulo" }, { "@type": "Country", name: "Brasil" }],
  knowsAbout: ["CRM com IA", "Automação de WhatsApp", "API oficial do WhatsApp Business", "Automação com inteligência artificial", "Funil de vendas", "Sistemas para clínicas", "Sistemas para restaurantes", "Sistemas para escritórios de contabilidade", "Automação de processos"],
  makesOffer: ["Sistemas e CRM com IA", "Automação de atendimento no WhatsApp", "Automação de processos", "Integração de ferramentas", "Site integrado ao sistema"].map((name) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name } })),
  sameAs: [INSTA, LINKEDIN],
};
/* um artigo no início e no alto da lista do blog: a foto, a data e o título, sem quadro */
export const dataCurta = (T, iso) => new Intl.DateTimeFormat(T.cod === "en" ? "en-GB" : T.lang, { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
export const destaque = (T, p) => { const so = T.cod === "pt" ? "" : ' hreflang="pt-BR"'; return `<a class="pt-c" href="/blog/${p.slug}"${so}><span class="pt-img">${p.capa ? img(p.capa, "") : `<span class="sem-foto" aria-hidden="true">${esc(p.categoria)}</span>`}</span><time class="pt-d" datetime="${p.data}">${esc(dataCurta(T, p.data))}</time><b>${esc(p.titulo)}</b></a>`; };
/* ---------- os problemas da empresa: uma cena pequena mostra o antes e o depois, em laço ----------
   As frases da cena vêm dos textos. O CSS (.pb-) faz a troca; com menos movimento, fica o depois. */
const CENAS = {
  resposta: ([a, b, c]) => `<p class="pb-fala">${esc(a)}</p><p class="pb-fala minha pb-dep">${esc(c)}</p><span class="pb-nota ruim pb-ant">${ic("relogio")}${esc(b)}</span>`,
  orcamento: ([a, b, c]) => `<div class="pb-ficha"><i class="pb-foto"></i><span><b>${esc(a)}</b><em class="pb-troca"><span class="ruim pb-ant">${esc(b)}</span><span class="bom pb-dep">${esc(c)}</span></em></span></div><div class="pb-funil"><i></i><i></i><i></i><i></i></div>`,
  falta: ([a, b, c]) => `<div class="pb-agenda"><i></i><div class="pb-hora"><b>${esc(a)}</b><em class="pb-troca"><span class="ruim pb-ant">${esc(b)}</span><span class="bom pb-dep">${esc(c)}</span></em></div><i></i></div>`,
  conta: ([a, b, c, d]) => `<div class="pb-barras"><span style="--v:92%"><i></i>${esc(a)}</span><span style="--v:58%"><i></i>${esc(b)}</span><span class="sobra" style="--v:34%"><i></i>${esc(c)}</span></div><span class="pb-nota ruim pb-ant">${esc(d)}</span>`,
  espalhada: (l) => `<div class="pb-papeis">${l.map((t, i) => `<span style="--i:${i}">${ic(["lista", "documento", "balao", "carta"][i])}${esc(t)}</span>`).join("")}</div>`,
  postar: ([a, b]) => `<div class="pb-semana">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<i style="--i:${n}">${ic("certo")}</i>`).join("")}</div><em class="pb-troca centro"><span class="ruim pb-ant">${esc(a)}</span><span class="bom pb-dep">${esc(b)}</span></em>`,
};
function problema(T, [cena, id, titulo, texto, frases]) {
  return `<li class="pb rv"><div class="pb-cena c-${cena}" aria-hidden="true">${CENAS[cena](frases)}</div><h3>${esc(titulo)}</h3><p>${esc(texto)}</p><a class="seta" href="${rota(T, "automacoes", id)}">${esc(T.problemas.resolve)}<span class="so-leitor">: ${esc(titulo)}</span>${ic("seta")}</a></li>`;
}
export function paginaInicio(T, posts) {
  const H = T.hero, B = T.problemas, V = T.videos, I = T.integra, M = T.metodo;
  const ld = [jsonLd({ "@context": "https://schema.org", "@graph": [
    ...(T.cod === "pt" ? [ORG_COMPLETA, { "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "VCA Company", inLanguage: LINGUAS.map((L) => L.lang), publisher: { "@id": SITE + "/#organizacao" } }]
      : [{ "@type": "WebPage", url: absoluto(T.rotas.inicio), name: T.seo.inicio[0], description: T.seo.inicio[1], inLanguage: T.lang, isPartOf: { "@id": SITE + "/#site" }, about: { "@id": SITE + "/#organizacao" } }]),
    { "@type": "FAQPage", "@id": absoluto(T.rotas.inicio) + "#faq", inLanguage: T.lang, mainEntity: pergLd(T.faq.itens) },
  ] })];
  const post = (p) => destaque(T, p);
  const corpo = `<section class="hero" id="home">
    <div class="cx hero-txt">
        <h1 class="h1"><span${ed(T, "hero.titulo", H.titulo)}>${esc(H.titulo)}</span> <span${ed(T, "hero.destaque", H.destaque)}>${esc(H.destaque)}</span></h1>
        <p class="sub"${ed(T, "hero.subtitulo", H.subtitulo)}>${esc(H.subtitulo)}</p>
        <div class="hero-bts">${btGrande(T, H.botao, { k: "hero.botao" })}<a class="seta" href="${rota(T, "automacoes")}"><span${ed(T, "hero.botao2", H.botao2)}>${esc(H.botao2)}</span>${ic("seta")}</a></div>
    </div>
    ${T.cod === "pt" && INST_TEM ? filmeInst(T) : filme("geral", T, { cedo: true, gira: true, nome: V.alt })}
    <p class="tela-nota"${ed(T, "videos.texto", V.texto)}>${esc(V.texto)}</p>
</section>

<section class="sec palco" id="metodo"><canvas class="pontos" aria-hidden="true"></canvas><div class="cx trindade">
    <div><h2 class="h2">${esc(M.titulo)} <span>${esc(M.destaque)}</span></h2><p class="sub">${esc(M.texto)}</p>
        <ol class="metodo-lista">${M.passos.map(([t, p]) => `<li><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ol></div>
    <div class="triangulo" aria-hidden="true"><div class="triangulo-c"><svg viewBox="0 0 400 400"><defs><linearGradient id="tri-ouro" gradientUnits="userSpaceOnUse" x1="50" x2="350" y1="0" y2="0"><stop stop-color="#D3AE58"/><stop offset=".5" stop-color="#DDC07C"/><stop offset="1" stop-color="#E2CB92"/></linearGradient></defs><path class="tri-linha" d="M200 50 50 320H350Z"/><path class="tri-luz" stroke="url(#tri-ouro)" d="M200 50 50 320H350Z"/></svg>${["cima", "esq", "dir"].map((v, i) => `<div class="vertice v-${v}"><i></i><span>${esc(M.passos[i][0])}</span></div>`).join("")}</div></div>
</div></section>


<section class="sec" id="problemas"><div class="cx"><div class="sec-cab centro"><h2 class="h2"${ed(T, "problemas.titulo", B.titulo)}>${esc(B.titulo)}</h2><p class="sub"${ed(T, "problemas.texto", B.texto)}>${esc(B.texto)}</p></div>
<ul class="pbs">${B.itens.map((x) => problema(T, x)).join("\n")}</ul>
<div class="pbs-fim">${btGrande(T, B.botao)}</div></div></section>

<section class="sec" id="integracoes"><div class="cx"><div class="sec-cab centro"><h2 class="h2"${ed(T, "integra.titulo", I.titulo)}>${esc(I.titulo)}</h2><p class="sub"${ed(T, "integra.texto", I.texto)}>${esc(I.texto)}</p></div></div>
${filaDeMarcas(T)}
<p class="cx fila-nota"${ed(T, "integra.nota", I.nota)}>${esc(I.nota)}</p></section>

${secDepoimentos(T)}

${secSeguranca(T)}

${secPlanos(T)}

<section class="sec" id="blog"><div class="cx"><div class="sec-cab"><div><h2 class="h2">${esc(T.blog.titulo)}</h2>${T.blog.nota ? `<p class="sub">${esc(T.blog.nota)}</p>` : ""}</div><a class="seta" href="/blog">${esc(T.blog.todos)}${ic("seta")}</a></div>
<div class="posts">${postsDe(T, posts).slice(0, 3).map(post).join("\n")}</div></div></section>

${secFaq(T, T.faq.titulo, T.faq.itens)}

${secFinal(T, { comFoto: true })}`;
  return pagina(T, { chave: "inicio", seo: T.seo.inicio, corpo, ld, ativo: "" });
}

/* ---------- automações ---------- */
const passos = (lista) => `<ol class="passos">${lista.map(([t, p]) => `<li class="rv"><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>`;
export function paginaAutomacoes(T) {
  const A = T.automacoes, url = rota(T, "automacoes");
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: A.paginaTitulo, url: absoluto(url), description: T.seo.automacoes[1], inLanguage: T.lang, mainEntity: { "@type": "ItemList", itemListElement: IDS.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: A.lista[id].nome, url: absoluto(rota(T, "automacoes", id)) })) } }), migalhas(T, [[T.menu.automacoes, url]])];
  const linha = (id) => `<li class="rv">${ic(ICONE[id])}<h2><a href="${rota(T, "automacoes", id)}">${esc(A.lista[id].nome)}</a></h2><p>${esc(A.lista[id].frase)}</p><span class="vai" aria-hidden="true">${ic("seta")}</span></li>`;
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><h1 class="h1">${esc(A.paginaTitulo)}</h1><p class="sub">${esc(A.paginaTexto)}</p>${btGrande(T, T.geral.especialista)}</div>
<ul class="au-linhas">${IDS.map(linha).join("\n")}</ul></div></section>
<section class="sec"><div class="cx"><div class="sec-cab"><h2 class="h2">${esc(A.comoTitulo)}</h2></div>${passos(A.como)}</div></section>
${secSeguranca(T)}
${secFinal(T)}`;
  return pagina(T, { chave: "automacoes", seo: T.seo.automacoes, corpo, ld, ativo: "automacoes" });
}

/* a foto do painel na língua da página: /imagens/painel/en e /es (gravador, com LINGUA=en e LINGUA=es) */
function telaDe(T, n) { return `/imagens/painel/${T.cod === "pt" ? "" : T.cod + "/"}${n}.webp`; }
/* o blog é em português: no início em inglês e em espanhol entram só os artigos com titulo_en e titulo_es no cabeçalho */
const CATEGORIAS = { "Notícias": { en: "News", es: "Noticias" } };
function postsDe(T, posts) { return T.cod === "pt" ? posts : posts.filter((p) => p["titulo_" + T.cod]).map((p) => ({ ...p, titulo: p["titulo_" + T.cod], categoria: (CATEGORIAS[p.categoria] || {})[T.cod] || p.categoria })); }

/* a tela grande do topo e o recorte de cada bloco. O número é a escala do recorte (2 = feito no dobro do tamanho) */
const TELAS = {
  atendimento: ["chat", ["r-conversa", 2], ["r-marcou", 2], ["r-lista", 2]],
  vendas: ["crm", ["r-funil", 2], ["r-cartao", 1.4], ["r-funil-mes", 2]],
  conteudo: ["social", ["r-postagens", 2], ["r-tipos", 2], ["r-capas", 2]],
  anuncios: ["trafego", ["r-anuncios", 2], ["r-campanhas", 2], ["r-analise", 2]],
  financeiro: ["financeiro", ["r-caixa", 2], ["r-categorias", 2.2], ["r-ano", 2]],
  gestao: ["assistente", ["r-resposta", 2], ["r-pergunta", 2], ["relatorios", 2]],
  documentos: ["processos", ["r-processos", 2], ["r-certidoes", 2], ["r-documentos", 2]],
};
export function paginaAutomacao(T, id) {
  const A = T.automacoes, a = A.lista[id], url = rota(T, "automacoes", id), [grande, ...recortes] = TELAS[id];
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "Service", "@id": absoluto(url) + "#servico", name: a.titulo, serviceType: a.nome, description: a.sub, url: absoluto(url), provider: { "@id": SITE + "/#organizacao" }, image: SITE + telaDe(T, grande) }), migalhas(T, [[T.menu.automacoes, rota(T, "automacoes")], [a.nome, url]]), faqLd(a.faq)];
  const bloco = ([t, p], i) => `<div class="ap-bloco${larguraBloco(i, a.blocos.length)} rv"><div class="ap-bl-txt"><h2>${esc(t)}</h2><p>${esc(p)}</p></div><div class="ap-bl-img">${img(telaDe(T, recortes[i][0]), t, { escala: recortes[i][1] })}</div></div>`;
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><nav class="trilha" aria-label="${esc(T.geral.voceEsta)}"><a href="${T.rotas.inicio}">${esc(T.geral.inicio)}</a><span aria-hidden="true">/</span><a href="${rota(T, "automacoes")}">${esc(T.menu.automacoes)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.nome)}</span></nav>
<span class="ap-ic">${ic(ICONE[id])}</span><h1 class="h1">${esc(a.titulo)}</h1><p class="sub">${esc(a.sub)}</p>${btGrande(T, T.geral.especialista, { automacao: id })}</div>
<div class="ap-janela">${img(telaDe(T, grande), `${a.nome}: ${T.geral.telaReal}`, { cedo: true })}</div>
<p class="tela-nota">${esc(T.geral.telaReal)}</p>
<ul class="ap-pontos">${a.cartoes.map(([i, t]) => `<li>${ic(i)}${esc(t)}</li>`).join("")}</ul></div></section>
<section class="cx ap-blocos">${a.blocos.map(bloco).join("\n")}</section>
<section class="sec"><div class="cx ap-quem"><div><h2>${esc(A.paraQuem)}</h2><ul class="lista-c">${a.paraQuem.map((t) => `<li>${ic("certo")}<span>${esc(t)}</span></li>`).join("")}</ul></div><div><h2>${esc(T.geral.ferramentas)}</h2>${fichas(T, a.ferramentas)}<h2 class="ap-outro">${esc(A.naoFaz)}</h2><p>${esc(a.naoFaz)}</p></div></div></section>
${secFaq(T, A.perguntas, a.faq)}
<section class="sec"><div class="cx"><div class="sec-cab"><h2 class="h2">${esc(A.outras)}</h2></div>
<ul class="au-outras">${IDS.filter((x) => x !== id).map((x) => `<li><a href="${rota(T, "automacoes", x)}">${ic(ICONE[x])}${esc(A.lista[x].nome)}${ic("seta")}</a></li>`).join("")}</ul></div></section>
${secFinal(T, { automacao: id })}`;
  return pagina(T, { chave: "automacoes", sub: id, seo: [a.titulo + " | VCA Company", a.frase], corpo, ld, ativo: "automacoes" });
}

/* ---------- soluções ---------- */
export function paginaSolucoes(T) {
  const S = T.solucoes, url = rota(T, "solucoes");
  const ld = [jsonLd({ "@context": "https://schema.org", "@type": "CollectionPage", name: S.titulo, url: absoluto(url), description: T.seo.solucoes[1], inLanguage: T.lang, mainEntity: { "@type": "ItemList", itemListElement: DEMOS.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: S.nichos[d.id].titulo, url: absoluto(linkNicho(T, d)) })) } }), migalhas(T, [[T.menu.solucoes, url]])];
  const um = (d) => {
    const n = S.nichos[d.id];
    return `<section class="sol" id="${d.id}"><div class="sol-txt"><h2>${esc(n.titulo)}</h2><p>${esc(n.texto)}</p><ul class="lista-c">${n.pontos.map((t) => `<li>${ic("certo")}<span>${esc(t)}</span></li>`).join("")}</ul><div class="sol-bts">${btConversa(T, S.falar, { nicho: d.id })}${T.cod === "pt" && d.slug ? `<a class="seta" href="/${d.slug}">${esc(S.ver)}${ic("seta")}</a>` : ""}</div></div>
${filme(d.id, T, { nome: n.titulo + ": " + n.frase })}</section>`;
  };
  const corpo = `<div class="pag"><div class="cx"><div class="pag-cab"><h1 class="h1">${esc(S.titulo)}</h1><p class="sub">${esc(S.texto)}</p></div>
${DEMOS.map(um).join("\n")}
<p class="tela-nota">${esc(T.videos.texto)}</p>
<aside class="outro-nicho"><h2>${esc(S.outro[0])}</h2><p>${esc(S.outro[1])}</p>${btConversa(T, S.falar, { classe: "bt bt-s" })}</aside></div></div>
${secFinal(T)}`;
  return pagina(T, { chave: "solucoes", seo: T.seo.solucoes, corpo, ld, ativo: "solucoes" });
}


/* ---------- o vídeo da VCA (23/12/2026), com a voz do João: só na Sobre nós (no início já tem vídeo no topo) ----------
   Feito em Desktop/VCA Company/videos/vca-institucional-2026. São três tamanhos, e o vca.js escolhe um no clique: 1440, 1080 e 720. */
const INST_TEM = fs.existsSync(new URL("../videos/vca-institucional-2026-1440.mp4", import.meta.url));   // sem os arquivos na pasta, fica o vídeo de novembro só na Sobre nós
const INST = INST_TEM ? ["-1440", "", "-720"].map((x) => comVersao(`/videos/vca-institucional-2026${x}.mp4`)) : Array(3).fill("/videos/vca-institucional.mp4"), INST_CAPA = INST_TEM ? comVersao("/videos/vca-institucional-2026.webp") : "/videos/vca-institucional-capa.webp";
const videoVca = (T) => `<div class="sb-video"><div class="jg-q"><video preload="none" playsinline poster="${INST_CAPA}" width="1920" height="1080" data-dur="${INST_TEM ? 100 : ""}" data-v="${INST.join("|")}" aria-label="${esc(T.sobre.videoTitulo)}"></video><button type="button" class="jg-comeca"><span>${ic("toca")}${esc(T.sobre.assistir)}</span></button></div></div>${T.sobre.idiomaVideo ? `<p class="tela-nota">${esc(T.sobre.idiomaVideo)}</p>` : ""}`;

/* no topo do início em português (23/12, pedido do João): toca sozinho e mudo; o botão recomeça com som. Em inglês e espanhol segue o filme
   traduzido, porque a fala é em português */
const filmeInst = (T) => { const f = (i, t = "video/mp4") => ({ u: INST[i], t }), fontes = [{ n: [f(1)], k: { w: 2560, h: 1440, q: 60, f: [{ ...f(0, 'video/mp4; codecs="avc1.640033"'), b: 4500000 }] } }, { n: [f(2)] }];
  return `<div class="filme gira cedo inst" data-pausar="${esc(T.geral.pausar)}" data-tocar="${esc(T.geral.tocar)}"><div class="filme-q"><div class="inst-tela">
    <img src="${comVersao("/videos/vca-institucional-2026-topo.webp")}" alt="${esc(T.sobre.videoTitulo)}" width="1920" height="1080" fetchpriority="high" decoding="async">
    <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" aria-label="${esc(T.sobre.videoTitulo)}" data-inicio="0.5" data-fontes="${esc(JSON.stringify(fontes))}"></video>
    <button type="button" class="filme-pausa" aria-label="${esc(T.geral.pausar)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="i-pausa" d="M9 5v14M15 5v14"/><path class="i-toca" d="M8 5v14l11-7z"/></svg></button></div>
    <button type="button" class="filme-som"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.8 6.5a8 8 0 0 1 0 11"/></svg><span>${esc(T.sobre.comSom)}</span></button>
</div></div>`; };

/* ---------- sobre nós: só o título, o vídeo e três frases ---------- */
export function paginaSobre(T) {
  const S = T.sobre, url = rota(T, "sobre");
  const ld = [
    jsonLd({ "@context": "https://schema.org", "@type": "AboutPage", name: T.seo.sobre[0], url: absoluto(url), description: T.seo.sobre[1], inLanguage: T.lang, about: { "@id": SITE + "/#organizacao" } }), migalhas(T, [[T.menu.sobre, url]]),
    jsonLd({ "@context": "https://schema.org", "@type": "VideoObject", name: "VCA Company: sua empresa em outro nível de operação", description: "Como a VCA junta atendimento, agenda, vendas, financeiro e marketing em um sistema feito para a sua empresa, com automação, inteligência artificial e as ferramentas que você já usa.", thumbnailUrl: SITE + "/videos/vca-institucional-2026.webp", contentUrl: SITE + "/videos/vca-institucional-2026.mp4", uploadDate: "2026-12-23", duration: "PT1M41S", inLanguage: "pt-BR", publisher: { "@id": SITE + "/#organizacao" } }),
  ];
  const corpo = `<section class="pag"><div class="cx"><div class="pag-cab"><p class="mono"${ed(T, "sobre.selo", S.selo)}>${esc(S.selo)}</p><h1 class="h1"><span${ed(T, "sobre.titulo", S.titulo)}>${esc(S.titulo)}</span> <span${ed(T, "sobre.destaque", S.destaque)}>${esc(S.destaque)}</span></h1></div>
<div class="sb"><h2 class="sb-tit">${esc(S.videoTitulo)}</h2>${videoVca(T)}</div>
<div class="sb-fatos">${S.fatos.map((t, i) => `<p${ed(T, "sobre.fato" + (i + 1), t)}>${esc(t)}</p>`).join("")}</div></div></section>
${secFinal(T)}`;
  return pagina(T, { chave: "sobre", seo: T.seo.sobre, corpo, ld, ativo: "sobre" });
}

/* ---------- os textos da conversa, um arquivo por língua: /chat/<cod>.json ---------- */
export function arquivoChat(T) {
  const A = T.automacoes;
  return JSON.stringify({
    lang: T.lang, cod: T.cod, automacoes: rota(T, "automacoes"), link: waDe(T), insta_logo: MARCAS.instagram.img, bonecos: Object.fromEntries(POSES.map((k) => [k, pose(k)])), ...T.chat,
    nomes: Object.fromEntries(IDS.map((id) => [id, A.falada.replace("{nome}", A.lista[id].nome.toLowerCase())])),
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
      const r = versoes[T.cod], pasta = !sub && (chave === "inicio" || chave === "automacoes");
      lista.push({ rota: r, versoes, prioridade, arquivo: r === "/" ? "index.html" : r.slice(1) + (pasta ? "/index.html" : ".html"), html: () => fazer(T) });
    }
  };
  poe("inicio", "", (T) => paginaInicio(T, posts), "1.0");
  poe("automacoes", "", paginaAutomacoes, "0.9");
  for (const id of IDS) poe("automacoes", id, (T) => paginaAutomacao(T, id), "0.8");
  poe("solucoes", "", paginaSolucoes, "0.9");
  poe("sobre", "", paginaSobre, "0.8");
  return lista;
}
