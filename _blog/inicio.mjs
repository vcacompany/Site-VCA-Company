/* Peças usadas em mais de uma página do site: os campos que o João edita no painel, os vídeos por nicho e os logos das
   plataformas. Os textos ficam em _blog/textos (pt, en, es) e o desenho das páginas em _blog/modelo.mjs.

   CAMPOS é a lista do que pode ser trocado no painel da VCA (Site > Editar o site). O texto padrão sai de textos/pt.mjs:
   é o que aparece enquanto nada foi mudado lá, e o que o Google lê. A mesma lista existe no painel (SITE_CAMPOS no app.jsx):
   mudou aqui, rode `node _blog/gerar.mjs --campos` e cole lá. Só o português é editável. */

import fs from "node:fs";
import { createHash } from "node:crypto";
import pt from "./textos/pt.mjs";

const campo = (g, k, r, p, t) => ({ g, k, r, ...(t ? { t } : {}), p });
export const CAMPOS = [
  campo("Início", "hero.selo", "Selo acima do título", pt.hero.selo),
  campo("Início", "hero.titulo", "Título", pt.hero.titulo),
  campo("Início", "hero.destaque", "Segunda linha do título", pt.hero.destaque),
  campo("Início", "hero.subtitulo", "Texto abaixo do título", pt.hero.subtitulo, "longo"),
  campo("Início", "hero.botao", "Botão principal (abre a conversa com o Vico)", pt.hero.botao),
  campo("Início", "hero.botao2", "Segundo botão", pt.hero.botao2),

  campo("Agentes", "agentes.titulo", "Título", pt.agentesSec.titulo),
  campo("Agentes", "agentes.texto", "Texto", pt.agentesSec.texto, "longo"),

  campo("Sistema", "sistema.titulo", "Título", pt.sistema.titulo),
  campo("Sistema", "sistema.item1", "Ponto 1", pt.sistema.itens[0]),
  campo("Sistema", "sistema.item2", "Ponto 2", pt.sistema.itens[1]),
  campo("Sistema", "sistema.item3", "Ponto 3", pt.sistema.itens[2]),
  campo("Sistema", "sistema.botao", "Botão", pt.sistema.botao),

  campo("Vídeos por nicho", "videos.titulo", "Título", pt.videos.titulo),
  campo("Vídeos por nicho", "videos.texto", "Texto", pt.videos.texto, "longo"),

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

  campo("Rodapé", "rodape.frase", "Frase ao lado do logo", pt.rodape.frase, "longo"),
  campo("Rodapé", "rodape.lema", "Frase grande", pt.rodape.lema),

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

/* ---------- a demonstração: o painel de verdade, gravado, um vídeo por nicho ----------
   Os arquivos ficam em /midia (<id>.mp4, <id>.webm e o cartaz <id>.webp, 1280x800, sem som) e são do sistema real com
   empresas e dados inventados. Nicho sem gravação não entra na fileira: basta o arquivo existir para ele aparecer.
   O nome e a frase de cada um ficam nos textos (solucoes.nichos). */
const MIDIA = new URL("../midia/", import.meta.url);
const linhaFina = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const DEMOS = [
  { id: "clinicas", slug: "sistema-para-clinicas", frase: "Visão geral, CRM, agenda, a IA respondendo um paciente e o assistente.",
    ic: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>' },
  { id: "restaurantes", slug: "sistema-para-restaurantes", frase: "As mesas, o pedido do QR Code chegando na cozinha, o caixa do dia e o assistente.",
    ic: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>' },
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
const arqDemo = (id, ext) => new URL(id + "." + ext, MIDIA);
const temDemo = (id) => fs.existsSync(arqDemo(id, "mp4")) && fs.existsSync(arqDemo(id, "webp"));
/* o endereço leva um código do conteúdo: gravou de novo, o navegador busca o arquivo novo */
const endDemo = (id, ext) => `/midia/${id}.${ext}?v=${createHash("md5").update(fs.readFileSync(arqDemo(id, ext))).digest("hex").slice(0, 8)}`;
const PAUSA = linhaFina('<path class="i-pausa" d="M9 5v14M15 5v14"/><path class="i-toca" d="M8 5v14l11-7z"/>');
/* para onde vai o nicho: a página dele em português; nas outras línguas, o trecho dele na página de soluções */
export const linkNicho = (T, d) => T.cod === "pt" && d.slug ? "/" + d.slug : T.rotas.solucoes + "#" + d.id;

/* a janela com o vídeo (cedo: o cartaz já vem na abertura da página). Com mais de um nicho, a fileira de cima troca o vídeo; só o nicho aberto é baixado. */
export function demonstracao(ids, T, { cedo = false } = {}) {
  const lista = DEMOS.filter((d) => ids.includes(d.id) && temDemo(d.id)), N = T.solucoes.nichos;
  if (!lista.length) return "";
  const varios = lista.length > 1;
  const video = (d, i) => `<video class="${i ? "" : "on"}" data-nicho="${d.id}" width="1280" height="800" muted loop playsinline preload="none" ${i || !(varios || cedo) ? "data-poster" : "poster"}="${endDemo(d.id, "webp")}" aria-label="${esc(N[d.id].titulo + ": " + N[d.id].frase)}">${fs.existsSync(arqDemo(d.id, "webm")) ? `<source src="${endDemo(d.id, "webm")}" type="video/webm">` : ""}<source src="${endDemo(d.id, "mp4")}" type="video/mp4"></video>`;
  return `<div class="demo" data-pausar="${esc(T.geral.pausar)}" data-tocar="${esc(T.geral.tocar)}">
    ${varios ? `<div class="demo-abas" role="tablist" aria-label="${esc(T.videos.abas)}">
        ${lista.map((d, i) => `<button type="button" role="tab" id="demo-aba-${d.id}" aria-controls="demo-janela" aria-selected="${i ? "false" : "true"}"${i ? ' tabindex="-1"' : ""} data-nicho="${d.id}" data-frase="${esc(N[d.id].frase)}" data-link="${linkNicho(T, d)}">${linhaFina(d.ic)}${esc(N[d.id].aba)}</button>`).join("\n        ")}
    </div>
    ` : ""}<div class="demo-janela"${varios ? ` id="demo-janela" role="tabpanel" aria-labelledby="demo-aba-${lista[0].id}"` : ""}>
        <div class="demo-tela">
            ${lista.map(video).join("\n            ")}
            <button type="button" class="demo-pausa" aria-label="${esc(T.geral.pausar)}">${PAUSA}</button>
        </div>
    </div>${varios ? `
    <p class="demo-frase"><span>${esc(N[lista[0].id].frase)}</span> <a href="${linkNicho(T, lista[0])}">${esc(T.videos.link)}</a></p>` : ""}
</div>`;
}

/* ---------- logos das plataformas ----------
   Vêm de endereço público com a versão travada (nada de logo guardado no repositório). "cor" é para o desenho de uma
   cor só (Pix e iFood): o arquivo entra como máscara e a cor oficial da marca preenche. Se a imagem não carregar,
   aparece a inicial, discreta. Sem endereço = ícone de linha fina no âmbar da VCA. */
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
