/* Peças usadas em mais de uma página do site: os campos que o João edita no painel, os vídeos por nicho e os logos das
   plataformas. Os textos ficam em _blog/textos (pt, en, es) e o desenho das páginas em _blog/modelo.mjs.

   CAMPOS é a lista do que pode ser trocado no painel da VCA (Site > Editar o site). O texto padrão sai de textos/pt.mjs:
   é o que aparece enquanto nada foi mudado lá, e o que o Google lê. A mesma lista existe no painel (SITE_CAMPOS no app.jsx):
   mudou aqui, rode `node _blog/gerar.mjs --campos` e cole lá. Só o português é editável. */

import fs from "node:fs";
import { createHash } from "node:crypto";
import pt from "./textos/pt.mjs";
import { fichaDoMp4, codecDoWebm } from "./video.mjs";

const campo = (g, k, r, p, t) => ({ g, k, r, ...(t ? { t } : {}), p });
export const CAMPOS = [
  campo("Início", "hero.titulo", "Título", pt.hero.titulo),
  campo("Início", "hero.destaque", "Segunda linha do título", pt.hero.destaque),
  campo("Início", "hero.subtitulo", "Texto abaixo do título", pt.hero.subtitulo, "longo"),
  campo("Início", "hero.botao", "Botão principal (abre a conversa com o assistente)", pt.hero.botao),
  campo("Início", "hero.botao2", "Segundo botão", pt.hero.botao2),
  campo("Início", "videos.texto", "Linha abaixo do vídeo do sistema", pt.videos.texto),

  campo("Problemas", "problemas.titulo", "Título", pt.problemas.titulo),
  campo("Problemas", "problemas.texto", "Texto", pt.problemas.texto, "longo"),

  campo("Integrações", "integra.titulo", "Título", pt.integra.titulo),
  campo("Integrações", "integra.texto", "Texto", pt.integra.texto, "longo"),
  campo("Integrações", "integra.nota", "Linha abaixo dos logos", pt.integra.nota),

  campo("Depoimentos", "depo.titulo", "Título", pt.depo.titulo),

  campo("Segurança", "seguranca.titulo", "Título", pt.seguranca.titulo),
  campo("Segurança", "seguranca.texto", "Texto", pt.seguranca.texto, "longo"),

  campo("Planos", "planos.titulo", "Título", pt.planos.titulo),
  campo("Planos", "planos.texto", "Texto", pt.planos.texto, "longo"),

  campo("Chamada final", "final.titulo", "Título", pt.final.titulo),
  campo("Chamada final", "final.texto", "Texto", pt.final.texto, "longo"),
  campo("Chamada final", "final.botao", "Botão", pt.final.botao),

  campo("Rodapé", "rodape.frase", "Frase abaixo do logo", pt.rodape.frase, "longo"),
  campo("Rodapé", "rodape.linkedin", "Link da página no LinkedIn", "https://www.linkedin.com/company/vca-company", "link"),

  campo("Sobre nós", "sobre.selo", "Selo", pt.sobre.selo),
  campo("Sobre nós", "sobre.titulo", "Título", pt.sobre.titulo),
  campo("Sobre nós", "sobre.destaque", "Segunda linha do título", pt.sobre.destaque),
  campo("Sobre nós", "sobre.video", "Link do vídeo (arquivo .mp4)", "", "link"),
  campo("Sobre nós", "sobre.fato1", "Parágrafo 1", pt.sobre.fatos[0], "longo"),
  campo("Sobre nós", "sobre.fato2", "Parágrafo 2", pt.sobre.fatos[1], "longo"),
  campo("Sobre nós", "sobre.fato3", "Parágrafo 3", pt.sobre.fatos[2], "longo"),
];
const PADRAO = Object.fromEntries(CAMPOS.map((c) => [c.k, c.p]));
export const usados = new Set();
/* o atributo do texto editável: só na página em português, e o texto tem de ser o mesmo da lista */
export function ed(T, k, txt) {
  if (T.cod !== "pt") return "";
  if (!(k in PADRAO)) throw new Error("campo fora da lista CAMPOS: " + k);
  if (txt !== undefined && PADRAO[k] !== txt) throw new Error("o texto de " + k + " não é o padrão da lista CAMPOS");
  usados.add(k);
  return ` data-ed="${k}"`;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- os nichos: o nome e a frase de cada um ficam nos textos (solucoes.nichos) ---------- */
const MIDIA = new URL("../midia/", import.meta.url);
const linhaFina = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const DEMOS = [
  { id: "clinicas", slug: "sistema-para-clinicas", frase: "Visão geral, CRM, agenda, a IA respondendo um paciente e o assistente.",
    ic: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>' },
  { id: "restaurantes", slug: "sistema-para-restaurantes", frase: "As mesas, o pedido do QR Code chegando na cozinha, o caixa do dia e o assistente.",
    ic: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>' },
  { id: "engenharia", slug: "sistema-para-engenharia-eletrica", frase: "O dia da equipe pelo WhatsApp, as obras por etapa, os laudos e o assistente.",
    ic: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.900-10.200a.5.5 0 0 1 .86.46l-1.920 6.020A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.630l-9.900 10.200a.5.5 0 0 1-.86-.46l1.920-6.020A1 1 0 0 0 11 14z"/>' },
  { id: "advocacia", slug: "sistema-para-advocacia", frase: "Processos, prazos, agenda, a triagem pelo WhatsApp e o assistente.",
    ic: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>' },
  { id: "contabilidade", slug: "sistema-para-contabilidade", frase: "Impostos, certidões, obrigações e o assistente com o resumo do escritório.",
    ic: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15v3"/><path d="M8 18h4"/>' },
  { id: "estetica", slug: "sistema-para-clinicas-de-estetica", frase: "CRM, agenda por profissional, a IA marcando o horário e o assistente.",
    ic: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>' },
  { id: "eventos", slug: "sistema-para-casa-de-eventos", frase: "Orçamentos no CRM, a IA marcando a visita, a agenda e o assistente.",
    ic: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>' },
  { id: "lojas", slug: "", frase: "Venda no balcão, estoque por tamanho e cor, o caixa do dia e o assistente.",
    ic: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
];
/* para onde vai o nicho: a página dele em português; nas outras línguas, o trecho dele na página de soluções */
export const linkNicho = (T, d) => T.cod === "pt" && d.slug ? "/" + d.slug : T.rotas.solucoes + "#" + d.id;

/* ---------- os vídeos em motion: "geral" no início e um por nicho ----------
   Feitos em _blog/filme (Remotion) com as telas do sistema de verdade, empresas e dados inventados. Em /midia, cada um tem
   <id> (deitado, computador) e <id>-alto (em pé, celular), em .webm, .mp4 e o cartaz .webp, e a versão em 4K ao lado, com
   <id>-4k.mp4 (H.264, que toca liso em quase todo aparelho) e, se um dia houver, <id>-4k.webm (AV1). O cartaz é o primeiro quadro e fica embaixo do vídeo.
   O 4K é o normal. O vca.js escolhe uma vez, pouco antes de o filme aparecer: só fica com a menor quando a pessoa economiza
   dados, está em 2g ou 3g, ou o aparelho responde que não toca 4K liso. Sem o -4k.mp4 na pasta, vale o arquivo de 1080.
   cedo: já aparece na abertura da página. gira: entra inclinado e endireita conforme a pessoa desce. */
const arqMidia = (id, ext) => new URL(id + "." + ext, MIDIA);
/* o endereço leva um código do conteúdo: mudou o vídeo, o navegador busca o arquivo novo */
const endMidia = (id, ext) => `/midia/${id}.${ext}?v=${createHash("md5").update(fs.readFileSync(arqMidia(id, ext))).digest("hex").slice(0, 8)}`;
const PAUSA = linhaFina('<path class="i-pausa" d="M9 5v14M15 5v14"/><path class="i-toca" d="M8 5v14l11-7z"/>');
/* [deitado, em pé], cada um com n (o arquivo normal) e, se houver 4K, k: largura, altura, quadros por segundo e os arquivos
   em 4K com o codec (t) e o peso por segundo (b), que é o que o navegador pede para dizer se toca liso */
export const em4k = new Set();
function fontesDoFilme(id) {
  const normal = { n: ["webm", "mp4"].filter((e) => fs.existsSync(arqMidia(id, e))).map((e) => ({ u: endMidia(id, e), t: "video/" + e })) }, k = id + "-4k", [w, m] = ["webm", "mp4"].map((e) => arqMidia(k, e));
  if (!fs.existsSync(m)) return normal;
  const f = fichaDoMp4(m), c = fs.existsSync(w) && codecDoWebm(w); if (!f) return normal;
  em4k.add(id); return { ...normal, k: { w: f.w, h: f.h, q: f.fps, f: [...(c ? [{ u: endMidia(k, "webm"), t: `video/webm; codecs="${c}"`, b: Math.round(fs.statSync(w).size * 8 / f.dur) }] : []), { u: endMidia(k, "mp4"), t: `video/mp4; codecs="${f.codec}"`, b: f.bps }] } };
}
export function filme(id, T, { cedo = false, gira = false, nome } = {}) {
  if (T.cod !== "pt" && ["", "-alto"].every((a) => ["mp4", "webp"].every((e) => fs.existsSync(arqMidia(`${id}-${T.cod}${a}`, e))))) id += "-" + T.cod;   // o filme na língua da página
  const alto = id + "-alto", cel = ' media="(max-width: 720px)"', fontes = [fontesDoFilme(id), fontesDoFilme(alto)];
  return `<div class="filme${gira ? " gira" : ""}${cedo ? " cedo" : ""}" data-pausar="${esc(T.geral.pausar)}" data-tocar="${esc(T.geral.tocar)}"><div class="filme-q">
    <picture><source${cel} srcset="${endMidia(alto, "webp")}" width="1080" height="1350"><img src="${endMidia(id, "webp")}" alt="${esc(nome)}" width="1920" height="1080"${cedo ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>
    <video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1" data-fontes="${esc(JSON.stringify(fontes))}"></video>
    <button type="button" class="filme-pausa" aria-label="${esc(T.geral.pausar)}">${PAUSA}</button>
</div></div>`;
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
  facebook: { nome: "Facebook", img: GB + "facebook.svg" },
  tiktok: { nome: "TikTok", img: GB + "tiktok-icon.svg" },
  linkedin: { nome: "LinkedIn", img: GB + "linkedin-icon.svg" },
  youtube: { nome: "YouTube", img: GB + "youtube-icon.svg" },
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

export const INTEGRACOES = ["whatsapp", "instagram", "meta", "googleads", "agenda", "gmail", "drive", "planilhas", "pix", "n8n", "ifood", "site"];
