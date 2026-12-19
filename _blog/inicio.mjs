/* Início novo, rodapé novo e página Sobre nós (18/12/2026).
   Pedido do João, com o site da Honorfy de referência: "um texto logo em cima falando o que eu faço, fale com o
   especialista e uma tela mostrando por dentro do sistema, navegando por todas as páginas, mostrando a IA"
   (no mesmo dia ele trocou a maquete pela gravação do painel de verdade, uma por nicho); "a integração com as plataformas que você já usa"; "um rodapé parecido";
   "a parte de quem somos também"; e "eu quero que esse site seja editável dentro do meu sistema".

   Tudo que tem data-ed pode ser trocado no painel da VCA (Site > Editar o site). O texto daqui é o padrão: é o que
   aparece enquanto nada foi mudado lá, e o que o Google lê. A lista CAMPOS é a mesma que o painel mostra
   (SITE_CAMPOS no app.jsx do painel): mudou aqui, rode `node _blog/gerar.mjs --campos` e cole lá. */

import fs from "node:fs";
import { createHash } from "node:crypto";

export const WA = "https://wa.me/5512974030135?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20VCA%20e%20quero%20saber%20mais%20sobre%20o%20sistema.";

export const CAMPOS = [
  { g: "Início", k: "hero.selo", r: "Selo acima do título", p: "Sistemas sob medida com inteligência artificial" },
  { g: "Início", k: "hero.titulo", r: "Título", p: "O sistema que atende, agenda e vende" },
  { g: "Início", k: "hero.destaque", r: "Fim do título (em dourado)", p: "pela sua empresa." },
  { g: "Início", k: "hero.subtitulo", r: "Texto abaixo do título", t: "longo", p: "A VCA monta o sistema da sua empresa sob medida: CRM, agenda, financeiro e uma IA que responde os seus clientes no WhatsApp, 24 horas por dia." },
  { g: "Início", k: "hero.botao", r: "Botão principal", p: "Falar com o especialista" },
  { g: "Início", k: "hero.botao_link", r: "Link do botão principal", t: "link", p: WA },
  { g: "Início", k: "hero.botao2", r: "Segundo botão", p: "Agendar diagnóstico gratuito" },
  { g: "Início", k: "hero.nota", r: "Legenda do vídeo do sistema", p: "Gravação do sistema da VCA, com empresas e dados de exemplo." },

  { g: "Integrações", k: "integra.selo", r: "Selo", p: "Integrações" },
  { g: "Integrações", k: "integra.titulo", r: "Título", p: "Conectado às plataformas que você já usa" },
  { g: "Integrações", k: "integra.texto", r: "Texto", t: "longo", p: "O sistema conversa com as ferramentas do seu dia a dia. Você não precisa trocar o que já funciona." },
  { g: "Integrações", k: "integra.nota", r: "Linha abaixo dos logos", p: "Usa outra ferramenta? No diagnóstico gratuito a gente avalia a integração." },

  { g: "Rodapé", k: "rodape.frase", r: "Frase ao lado do logo", t: "longo", p: "Sistemas, automação e CRM com inteligência artificial que colocam o atendimento e as vendas da sua empresa no automático." },
  { g: "Rodapé", k: "rodape.botao", r: "Botão", p: "Falar com o especialista" },
  { g: "Rodapé", k: "rodape.lema", r: "Frase grande", p: "Visão Clareza Ação" },
  { g: "Rodapé", k: "rodape.redes", r: "Linha das redes sociais", p: "Siga a VCA nas redes sociais" },

  { g: "Sobre nós", k: "sobre.selo", r: "Selo", p: "Quem somos" },
  { g: "Sobre nós", k: "sobre.titulo", r: "Título", p: "Tecnologia para a sua empresa atender e vender" },
  { g: "Sobre nós", k: "sobre.destaque", r: "Fim do título (em dourado)", p: "no automático." },
  { g: "Sobre nós", k: "sobre.video", r: "Link do vídeo (arquivo .mp4)", t: "link", p: "" },
  { g: "Sobre nós", k: "sobre.fato1", r: "Parágrafo 1", t: "longo", p: "A VCA Company fica em Caraguatatuba, no Litoral Norte de São Paulo, e atende empresas de todo o Brasil." },
  { g: "Sobre nós", k: "sobre.fato2", r: "Parágrafo 2", t: "longo", p: "Montamos sistemas sob medida, com CRM, agenda, financeiro e inteligência artificial no WhatsApp, e acompanhamos cada cliente da implantação ao resultado." },
  { g: "Sobre nós", k: "sobre.fato3", r: "Parágrafo 3", t: "longo", p: "Antes de propor qualquer sistema, estudamos como a empresa trabalha. É por isso que cada projeto começa com um diagnóstico gratuito." },
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const P = Object.fromEntries(CAMPOS.map((c) => [c.k, c.p]));
const tx = (k) => { if (!(k in P)) throw new Error("campo sem padrão: " + k); return esc(P[k]); };
/* <tag data-ed="chave">texto padrão</tag> */
const ed = (tag, k, atr = "") => `<${tag}${atr ? " " + atr : ""} data-ed="${k}">${tx(k)}</${tag}>`;

const TRACO = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const REDE = {
  insta: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>`,
  whats: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path></svg>`,
  email: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`,
};

/* ---------- a demonstração: o painel de verdade, gravado, um vídeo por nicho ----------
   Os arquivos ficam em /midia (<id>.mp4, <id>.webm e o cartaz <id>.webp, 1280x800, sem som) e são do sistema real com
   empresas e dados inventados. Nicho sem gravação não entra na fileira: basta o arquivo existir para ele aparecer. */
const MIDIA = new URL("../midia/", import.meta.url);
const linhaFina = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const DEMOS = [
  { id: "clinicas", aba: "Clínicas", slug: "sistema-para-clinicas", frase: "Visão geral, CRM, agenda, a IA respondendo um paciente e o assistente.",
    ic: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>' },
  { id: "restaurantes", aba: "Restaurantes", slug: "sistema-para-restaurantes", frase: "As mesas, o pedido do QR Code chegando na cozinha, o caixa do dia e o assistente.",
    ic: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>' },
  { id: "advocacia", aba: "Advocacia", slug: "sistema-para-advocacia", frase: "Processos, prazos, agenda, a triagem pelo WhatsApp e o assistente.",
    ic: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>' },
  { id: "contabilidade", aba: "Contabilidade", slug: "sistema-para-contabilidade", frase: "Impostos, certidões, obrigações e o assistente com o resumo do escritório.",
    ic: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15v3"/><path d="M8 18h4"/>' },
  { id: "estetica", aba: "Estética", slug: "sistema-para-clinicas-de-estetica", frase: "CRM, agenda por profissional, a IA marcando o horário e o assistente.",
    ic: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>' },
  { id: "eventos", aba: "Eventos", slug: "sistema-para-casa-de-eventos", frase: "Orçamentos no CRM, a IA marcando a visita, a agenda e o assistente.",
    ic: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>' },
  { id: "lojas", aba: "Lojas", slug: "", frase: "Venda no balcão, estoque por tamanho e cor, o caixa do dia e o assistente.",
    ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
];
const arqDemo = (id, ext) => new URL(id + "." + ext, MIDIA);
const temDemo = (id) => fs.existsSync(arqDemo(id, "mp4")) && fs.existsSync(arqDemo(id, "webp"));
/* o endereço leva um código do conteúdo: gravou de novo, o navegador busca o arquivo novo */
const endDemo = (id, ext) => `/midia/${id}.${ext}?v=${createHash("md5").update(fs.readFileSync(arqDemo(id, ext))).digest("hex").slice(0, 8)}`;
const PAUSA = linhaFina('<path class="i-pausa" d="M9 5v14M15 5v14"/><path class="i-toca" d="M8 5v14l11-7z"/>');

/* a moldura com o vídeo. Com mais de um nicho, a fileira de cima troca o vídeo; só o nicho aberto é baixado. */
export function demonstracao(ids) {
  const lista = DEMOS.filter((d) => ids.includes(d.id) && temDemo(d.id));
  if (!lista.length) return "";
  const varios = lista.length > 1;
  const video = (d, i) => `<video class="${i ? "" : "on"}" data-nicho="${d.id}" width="1280" height="800" muted loop playsinline preload="none" ${i ? "data-poster" : "poster"}="${endDemo(d.id, "webp")}" aria-label="Gravação do sistema da VCA para ${esc(d.aba.toLowerCase())}: ${esc(d.frase)}">${fs.existsSync(arqDemo(d.id, "webm")) ? `<source src="${endDemo(d.id, "webm")}" type="video/webm">` : ""}<source src="${endDemo(d.id, "mp4")}" type="video/mp4"></video>`;
  return `<div class="demo"${varios ? "" : " data-um"}>
    ${varios ? `<div class="demo-abas" role="tablist" aria-label="Veja o sistema no seu nicho">
        ${lista.map((d, i) => `<button type="button" role="tab" id="demo-aba-${d.id}" aria-controls="demo-janela" aria-selected="${i ? "false" : "true"}"${i ? ' tabindex="-1"' : ""} data-nicho="${d.id}" data-frase="${esc(d.frase)}" data-link="${d.slug ? "/" + d.slug : "/solucoes"}">${linhaFina(d.ic)}${esc(d.aba)}</button>`).join("\n        ")}
    </div>
    ` : ""}<div class="demo-janela" id="demo-janela"${varios ? ` role="tabpanel" aria-labelledby="demo-aba-${lista[0].id}"` : ""}>
        <div class="demo-barra"><i></i><i></i><i></i><button type="button" class="demo-pausa" aria-label="Pausar o vídeo">${PAUSA}</button></div>
        <div class="demo-tela">
            ${lista.map(video).join("\n            ")}
        </div>
    </div>${varios ? `
    <p class="demo-frase"><span>${esc(lista[0].frase)}</span> <a href="${lista[0].slug ? "/" + lista[0].slug : "/solucoes"}">Conhecer o sistema desse nicho</a></p>` : ""}
</div>`;
}

/* o botão que leva ao WhatsApp do especialista (desenho: BOTÃO DO ESPECIALISTA, no style.css) */
const ZAP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 1.67c2.2 0 4.27.86 5.82 2.42a8.2 8.2 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24ZM8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.39 1.01 2.56.13.16 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.22-.16-.47-.28-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.15.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43l-.48-.01Z"/></svg>';
const SETA = '<svg class="btn-esp-seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
export const botaoEspecialista = (k, atr = "") => `<a href="${WA}" class="btn-esp" target="_blank" rel="noopener" data-cta="whatsapp"${atr ? " " + atr : ""}><span class="btn-esp-luz" aria-hidden="true"></span><span class="btn-esp-ic">${ZAP}</span>${ed("span", k)}${SETA}</a>`;

/* ---------- blocos da página inicial (entram no index.html entre os marcadores) ---------- */
export function blocoTopo() {
  return `<section class="hero hero-v2" id="home">
    <div class="hero-glow"></div>
    <div class="container">
        <div class="hero-content hero-animate">
            ${ed("span", "hero.selo", 'class="hv-selo"')}
            <h1 class="hero-title">${ed("span", "hero.titulo")} ${ed("span", "hero.destaque", 'class="premium-gradient"')}</h1>
            ${ed("p", "hero.subtitulo", 'class="hero-subtitle"')}
            <div class="hero-cta">
                ${botaoEspecialista("hero.botao", 'data-ed-href="hero.botao_link"')}
                ${ed("a", "hero.botao2", 'href="#agendar" class="hero-secondary-cta" data-cta="diagnostico"')}
            </div>
        </div>
        ${[demonstracao(DEMOS.map((d) => d.id)), ed("p", "hero.nota", 'class="demo-nota"')].filter(Boolean).join("\n").split("\n").join("\n        ")}
    </div>
</section>`;
}

/* ---------- logos das plataformas ----------
   Vêm de endereço público com a versão travada (nada de logo guardado no repositório). "cor" é para o desenho de uma
   cor só (Pix e iFood): o arquivo entra como máscara e a cor oficial da marca preenche. Se a imagem não carregar,
   aparece a inicial, discreta. Sem endereço = ícone de linha fina no dourado da VCA. */
const GB = "https://cdn.jsdelivr.net/gh/gilbarbara/logos@875d71c5a8e4aa90a33f8b3ea15b8945de9cc183/logos/";
const SK = "https://cdn.jsdelivr.net/gh/tandpfun/skill-icons@7f7e691e71aec64e8354bf697835e009d1ad80f8/icons/";
const SI = "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/";
const GO = "https://fonts.gstatic.com/s/i/productlogos/";
export const MARCAS = {
  whatsapp: { nome: "WhatsApp Business", img: GB + "whatsapp-icon.svg" },
  instagram: { nome: "Instagram", img: SK + "Instagram.svg" },
  meta: { nome: "Meta Ads", img: GB + "meta-icon.svg" },
  googleads: { nome: "Google Ads", img: GB + "google-ads.svg" },
  agenda: { nome: "Google Agenda", img: GB + "google-calendar-2020.svg" },
  gmail: { nome: "Gmail", img: GB + "google-gmail-2020.svg" },
  drive: { nome: "Google Drive", img: GB + "google-drive-2020.svg" },
  planilhas: { nome: "Planilhas Google", img: GO + "sheets_2020q4/v8/web-96dp/logo_sheets_2020q4_color_2x_web_96dp.png" },
  pix: { nome: "Pix", img: SI + "pix.svg", cor: "#32BCAD" },
  n8n: { nome: "n8n", img: GB + "n8n-icon.svg" },
  ifood: { nome: "iFood", img: SI + "ifood.svg", cor: "#EA1D2C" },
  site: { nome: "Seu site", ic: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>' },
};
/* integrações que não são de uma marca só (ou sem logo público): ícone de linha fina no dourado */
const LINHAS = {
  noventaenove: { nome: "99Food", ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  maquininha: { nome: "Maquininha de cartão", ic: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>' },
  nota: { nome: "Nota fiscal", ic: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>' },
  impressora: { nome: "Impressora térmica", ic: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3h12v6"/><rect width="12" height="8" x="6" y="14" rx="1"/>' },
  avaliacao: { nome: "Avaliações no Google", ic: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.800 21 7 14.200 2 9.300l6.900-1Z"/>' },
  diario: { nome: "Diário de justiça", ic: '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><circle cx="6" cy="15" r="3"/><path d="m9 18 1.500 1.500"/>' },
  contabil: { nome: "Sistema contábil", ic: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15v3"/><path d="M8 18h4"/>' },
};
/* a seção "Integrações que podemos fazer no seu projeto" das páginas de nicho. itens: [marca, texto, nome (opcional)] */
export const integraNicho = (itens) => itens.map(([k, texto, nome]) => {
  const m = MARCAS[k] || LINHAS[k];
  if (!m) throw new Error("integração sem desenho: " + k);
  return `<li>${logoMarca(m)}<div><h3>${esc(nome || m.nome)}</h3><p>${esc(texto)}</p></div></li>`;
}).join("\n                ");

/* o desenho de uma marca: sem caixa nem fundo ao redor */
export function logoMarca(m, nome = m.nome) {
  if (!m.img) return `<span class="marca linha"><svg viewBox="0 0 24 24" aria-hidden="true">${m.ic}</svg></span>`;
  const falhou = `onerror="var p=this.parentNode;p.className='marca letra';p.removeAttribute('style');p.textContent=this.dataset.l"`;
  return `<span class="marca${m.cor ? " uma-cor" : ""}"${m.cor ? ` style="--c:${m.cor};--m:url(${m.img})"` : ""}><img src="${m.img}" alt="" width="44" height="44" loading="lazy" decoding="async" data-l="${esc(nome[0])}" ${falhou}></span>`;
}

const INTEGRACOES = ["whatsapp", "instagram", "meta", "googleads", "agenda", "gmail", "drive", "planilhas", "pix", "n8n", "ifood", "site"];
export function blocoIntegra() {
  return `<section id="integracoes" class="integra">
    <div class="container">
        <div class="section-heading" data-animate>
            ${ed("span", "integra.selo", 'class="hv-selo"')}
            ${ed("h2", "integra.titulo", 'class="section-title"')}
            ${ed("p", "integra.texto", 'class="section-subtitle"')}
        </div>
        <div class="integra-g" data-animate>
            ${INTEGRACOES.map((k) => `<div class="integra-c">${logoMarca(MARCAS[k])}${MARCAS[k].nome}</div>`).join("\n            ")}
        </div>
        ${ed("p", "integra.nota", 'class="integra-nota"')}
    </div>
</section>`;
}

/* ---------- rodapé (todas as páginas). raiz "" na página inicial (âncoras #x), "/" nas outras (/#x) ---------- */
export function rodapeNovo(nichos, raiz = "/") {
  const a = (h, t) => `<a href="${h}">${t}</a>`;
  return `<footer class="site-footer rodape2">
    <div class="rd-bloco">
        <div class="container">
            <div class="rd-topo">
                <div class="rd-marca">
                    <span class="rd-logo"><img src="/imagens/logo-vca.webp" alt="VCA Company" width="123" height="42" loading="lazy"></span>
                    ${ed("p", "rodape.frase", 'class="rd-frase"')}
                    ${botaoEspecialista("rodape.botao")}
                </div>
                <nav class="rd-col" aria-label="Navegação do rodapé">
                    <p>Navegação</p>
                    ${[a("/sobre-nos", "Sobre nós"), a("/solucoes", "Soluções"), a(raiz + "#metodo", "Método VCA"), a(raiz + "#depoimentos", "Depoimentos"), a("/blog", "Blog"), a(raiz + "#agendar", "Agendar"), a(raiz + "#faq", "Dúvidas")].join("\n                    ")}
                </nav>
                <nav class="rd-col" aria-label="Sistemas por nicho">
                    <p>Sistemas por nicho</p>
                    ${nichos.map((n) => a("/" + n.slug, esc(n.nome))).join("\n                    ")}
                </nav>
                <div class="rd-col">
                    <p>Fale conosco</p>
                    <a href="${WA}" target="_blank" rel="noopener" data-cta="whatsapp">(12) 97403-0135</a>
                    <a href="mailto:vcacompanyofficial@gmail.com">vcacompanyofficial@gmail.com</a>
                    ${a("/revendedores", "Seja revendedor")}
                </div>
                <nav class="rd-col" aria-label="Legal">
                    <p>Legal</p>
                    ${a("/termos", "Termos de uso")}
                    ${a("/privacidade", "Privacidade")}
                </nav>
            </div>
            ${ed("p", "rodape.lema", 'class="rd-lema"')}
            <div class="rd-redes">
                ${ed("p", "rodape.redes")}
                <div class="rd-redes-l">
                    <a href="https://www.instagram.com/vcacompany_/" aria-label="Instagram" target="_blank" rel="noopener">${REDE.insta}</a>
                    <a href="${WA}" aria-label="WhatsApp" target="_blank" rel="noopener" data-cta="whatsapp">${REDE.whats}</a>
                    <a href="mailto:vcacompanyofficial@gmail.com" aria-label="E-mail">${REDE.email}</a>
                </div>
            </div>
            <div class="rd-legal">
                <span>VCA Company · CNPJ: 65.431.552/0001-08</span>
                <span>Caraguatatuba e Litoral Norte de SP</span>
                <span>© <span id="year">${new Date().getFullYear()}</span> VCA Company. Todos os direitos reservados.</span>
            </div>
        </div>
    </div>
</footer>`;
}

/* ---------- miolo da página Sobre nós ---------- */
export function mioloSobre(nichos, dataPorExtenso) {
  return `<main>
    <section class="sobre-topo">
        <div class="hero-glow"></div>
        <div class="container">
            ${ed("span", "sobre.selo", 'class="hv-selo"')}
            <h1 class="hero-title">${ed("span", "sobre.titulo")} ${ed("span", "sobre.destaque", 'class="premium-gradient"')}</h1>
            <div class="sobre-video">
                <video preload="none" playsinline poster="/videos/vca-institucional-capa.webp"><source src="/videos/vca-institucional.mp4" type="video/mp4"></video>
                <button type="button" aria-label="Assistir ao vídeo da VCA"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></button>
            </div>
            <p class="sobre-data">Atualizado em ${dataPorExtenso}</p>
            <div class="sobre-fatos">
                ${ed("p", "sobre.fato1")}
                ${ed("p", "sobre.fato2")}
                ${ed("p", "sobre.fato3")}
            </div>
        </div>
    </section>

    <section class="sobre-sec">
        <div class="container">
            <div class="section-heading">
                <span class="hv-selo">O método VCA</span>
                <h2 class="section-title">Três pilares em todo projeto</h2>
            </div>
            <div class="sobre-pilares">
                <div class="sobre-pilar"><span>01</span><h3>Visão</h3><p>Diagnosticamos os processos e os gargalos do seu negócio antes de propor qualquer sistema ou automação.</p></div>
                <div class="sobre-pilar"><span>02</span><h3>Clareza</h3><p>Desenhamos a solução com ética e precisão, simples de usar e com alto padrão visual.</p></div>
                <div class="sobre-pilar"><span>03</span><h3>Ação</h3><p>Implementamos sistema, automações e integrações, traduzindo estratégia em operação que roda sozinha.</p></div>
            </div>
        </div>
    </section>

    <section class="sobre-sec">
        <div class="container">
            <div class="section-heading">
                <span class="hv-selo">Para quem trabalhamos</span>
                <h2 class="section-title">Um sistema montado para o seu nicho</h2>
            </div>
            <div class="sobre-nichos">
                ${nichos.map((n) => `<a href="/${n.slug}">${esc(n.nome)}</a>`).join("\n                ")}
            </div>
        </div>
    </section>

    <section class="final-cta-section">
        <div class="container">
            <div class="final-cta">
                <h2 class="final-cta-title">Quer ver o sistema funcionando<br>na sua empresa?</h2>
                <p class="final-cta-desc">Em 30 minutos, por vídeo, olhamos a sua operação e mostramos onde a automação traz mais resultado. Sem compromisso.</p>
                <a href="/#agendar" class="btn btn-primary btn-portal" data-cta="diagnostico">Agendar diagnóstico gratuito</a>
            </div>
        </div>
    </section>
</main>`;
}
