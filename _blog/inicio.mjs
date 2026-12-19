/* Início novo, rodapé novo e página Sobre nós (18/12/2026).
   Pedido do João, com o site da Honorfy de referência: "um texto logo em cima falando o que eu faço, fale com o
   especialista e uma tela mostrando por dentro do sistema, navegando por todas as páginas, mostrando a IA";
   a IA no WhatsApp "com o logo da VCA"; "a integração com as plataformas que você já usa"; "um rodapé parecido";
   "a parte de quem somos também"; e "eu quero que esse site seja editável dentro do meu sistema".

   Tudo que tem data-ed pode ser trocado no painel da VCA (Site > Editar o site). O texto daqui é o padrão: é o que
   aparece enquanto nada foi mudado lá, e o que o Google lê. A lista CAMPOS é a mesma que o painel mostra
   (SITE_CAMPOS no app.jsx do painel): mudou aqui, rode `node _blog/gerar.mjs --campos` e cole lá. */

export const WA = "https://wa.me/5512974030135?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20VCA%20e%20quero%20saber%20mais%20sobre%20o%20sistema.";
const MARCA = "/favicon-96.png";   // o VCA dourado no fundo branco: vai dentro do círculo branco

export const CAMPOS = [
  { g: "Início", k: "hero.selo", r: "Selo acima do título", p: "Sistemas sob medida com inteligência artificial" },
  { g: "Início", k: "hero.titulo", r: "Título", p: "O sistema que atende, agenda e vende" },
  { g: "Início", k: "hero.destaque", r: "Fim do título (em dourado)", p: "pela sua empresa." },
  { g: "Início", k: "hero.subtitulo", r: "Texto abaixo do título", t: "longo", p: "A VCA monta o sistema da sua empresa sob medida: CRM, agenda, financeiro e uma IA que responde os seus clientes no WhatsApp, 24 horas por dia." },
  { g: "Início", k: "hero.botao", r: "Botão principal", p: "Falar com o especialista" },
  { g: "Início", k: "hero.botao_link", r: "Link do botão principal", t: "link", p: WA },
  { g: "Início", k: "hero.botao2", r: "Segundo botão", p: "Agendar diagnóstico gratuito" },
  { g: "Início", k: "hero.nota", r: "Legenda da tela do sistema", p: "Demonstração do sistema da VCA com dados de exemplo." },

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

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  inicio: svg('<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>'),
  crm: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
  agenda: svg('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'),
  whats: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  fin: svg('<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'),
  globo: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>'),
};
const TRACO = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const REDE = {
  insta: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>`,
  whats: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path></svg>`,
  email: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" ${TRACO} aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`,
};

/* ---------- a tela do sistema (dados de exemplo) ---------- */
function telaDoSistema() {
  const item = (pg, nome, extra = "") => `<span class="pt-item${pg === "inicio" ? " on" : ""}" data-pg="${pg}">${IC[pg]}${nome}${extra}</span>`;
  const kpi = (r, v, e) => `<div class="pt-kpi"><small>${r}</small><b>${v}</b><em>${e}</em></div>`;
  const lead = (n, s, v, cls = "", ok = false) => `<div class="pt-lead${cls}">${n}<small>${s}</small><em${ok ? ' class="ok"' : ""}>${v}</em></div>`;
  const col = (t, n, ...ls) => `<div class="pt-col"><b>${t}<span>${n}</span></b>${ls.join("")}</div>`;
  const ev = (t, s, cls = "") => `<span class="pt-ev${cls}">${t}<small>${s}</small></span>`;
  // agenda: 6 horários x 5 dias; quinta e sexta somem no celular (classe x)
  const HORAS = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
  const EVS = {
    "0-0": ev("Marina Costa", "Atendimento"), "2-0": ev("Paulo Reis", "Retorno", " az"),
    "1-1": ev("Carla Dias", "Visita, 2 horas", " d2"),
    "0-2": ev("Bruno Lima", "Reunião", " vd"), "3-2": ev("Rafaela Nunes", "Marcado pela IA", " vd novo"),
    "1-3": ev("Lívia Souza", "Retorno"), "0-4": ev("Diego Alves", "Atendimento", " az"), "2-4": ev("Ana Prado", "Reunião"),
  };
  const agenda = `<span></span>` + ["Seg", "Ter", "Qua", "Qui", "Sex"].map((d, i) => `<span${i > 2 ? ' class="x"' : ""}>${d}</span>`).join("") +
    HORAS.map((h, l) => `<span class="h">${h}</span>` + [0, 1, 2, 3, 4].map((c) => `<i${c > 2 ? ' class="x"' : ""}>${EVS[l + "-" + c] || ""}</i>`).join("")).join("");
  const conv = (cls, ini, n, m, on = false) => `<div${on ? ' class="on"' : ""}><span class="pt-ava${cls}">${ini}</span><span>${n}<small>${m}</small></span></div>`;
  const barras = [[46, 30], [58, 34], [52, 40], [70, 38], [82, 44], [96, 48]].map(([a, b]) => `<span><i style="--h:${a}%"></i><i style="--h:${b}%"></i></span>`).join("");
  const cob = (n, s, e, ab = false) => `<div><span>${n}<small>${s}</small></span><em${ab ? ' class="ab"' : ""}>${e}</em></div>`;

  return `<div class="pt" id="produtoTour" role="img" aria-label="Demonstração do sistema da VCA: visão geral, CRM, agenda, WhatsApp com IA e financeiro">
    <div class="pt-palco" aria-hidden="true">
        <div class="pt-janela">
            <div class="pt-menu">
                <div class="pt-marca"><i><img src="${MARCA}" alt="" width="22" height="22"></i><b>VCA Company</b></div>
                ${item("inicio", "Visão geral")}
                ${item("crm", "CRM")}
                ${item("agenda", "Agenda")}
                ${item("whats", "WhatsApp", "<em>3</em>")}
                ${item("fin", "Financeiro")}
                <div class="pt-menu-pe"><span class="pt-ava">SE</span><span>Sua empresa<small>Painel do dono</small></span></div>
            </div>
            <div class="pt-tela">
                <div class="pt-pg on" data-pg="inicio">
                    <div class="pt-cab"><div><b>Visão geral</b><small>Tudo o que acontece na empresa, em um lugar</small></div><span class="pt-chip ia">IA atendendo agora</span></div>
                    <div class="pt-kpis">${kpi("Faturamento do mês", "R$ 48.720", "+18%")}${kpi("Novos contatos", "128", "+24%")}${kpi("Agendamentos", "64", "+12%")}${kpi("Respondidos pela IA", "92%", "24 horas por dia")}</div>
                    <div class="pt-duo">
                        <div class="pt-card"><span class="pt-ct">Funil de vendas</span><div class="pt-funil"><i style="--w:100%">Contatos<span>128</span></i><i style="--w:78%">Em conversa<span>74</span></i><i style="--w:57%">Propostas<span>41</span></i><i style="--w:40%">Fechados<span>23</span></i></div></div>
                        <div class="pt-card"><span class="pt-ct">Faturamento por semana</span><svg class="pt-graf" viewBox="0 0 480 340" preserveAspectRatio="none"><defs><linearGradient id="ptGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C2952F" stop-opacity=".28"/><stop offset="1" stop-color="#C2952F" stop-opacity="0"/></linearGradient></defs><path class="a" d="M0,280 C50,262 80,230 130,236 S200,170 250,180 S330,96 380,110 S440,40 480,30 L480,340 L0,340 Z"/><path class="l" d="M0,280 C50,262 80,230 130,236 S200,170 250,180 S330,96 380,110 S440,40 480,30"/></svg></div>
                    </div>
                </div>
                <div class="pt-pg" data-pg="crm">
                    <div class="pt-cab"><div><b>CRM</b><small>Cada contato na etapa certa do funil</small></div><span class="pt-chip">7 negócios em aberto</span></div>
                    <div class="pt-kanban">
                        ${col("Novo contato", 2, lead("Marina Costa", "Veio pelo Instagram", "IA respondeu"), lead("Paulo Reis", "Veio pelo site", "IA respondeu"))}
                        ${col("Em conversa", 2, lead("Bruno Lima", "Pediu orçamento", "R$ 2.900"), lead("Lívia Souza", "Tirando dúvidas", "R$ 1.200"))}
                        ${col("Proposta", 2, lead("Diego Alves", "Proposta enviada", "R$ 2.400"), lead("Rafaela Nunes", "Proposta enviada", "R$ 1.850", " vai"))}
                        ${col("Fechado", 1, lead("Ana Prado", "Pagamento confirmado", "R$ 3.200", "", true))}
                    </div>
                </div>
                <div class="pt-pg" data-pg="agenda">
                    <div class="pt-cab"><div><b>Agenda</b><small>Horários marcados pela equipe e pela IA</small></div><span class="pt-chip">Esta semana</span></div>
                    <div class="pt-agenda">${agenda}</div>
                </div>
                <div class="pt-pg" data-pg="whats">
                    <div class="pt-cab"><div><b>WhatsApp</b><small>A IA responde e a equipe acompanha</small></div><span class="pt-chip ia">IA respondendo</span></div>
                    <div class="pt-whats">
                        <div class="pt-card pt-conv">${conv("", "RN", "Rafaela Nunes", "Às 14h", true)}${conv(" b", "PR", "Paulo Reis", "Obrigado!")}${conv(" c", "CD", "Carla Dias", "Qual o valor?")}${conv(" d", "BL", "Bruno Lima", "Pode ser amanhã?")}</div>
                        <div class="pt-card pt-chat"><div class="pt-bal">Oi! Vocês têm horário para quarta?</div><div class="pt-bal eu">Oi, Rafaela! Temos às 14h ou às 16h. Qual prefere?</div><div class="pt-bal">Às 14h</div><div class="pt-bal eu">Pronto, marquei quarta às 14h.</div></div>
                        <div class="pt-card pt-contato"><b><span class="pt-ava">RN</span>Rafaela Nunes</b><span>Atendimento<em class="ia">IA</em></span><span>Etapa do funil<em>Agendado</em></span><span>Origem<em>Instagram</em></span></div>
                    </div>
                </div>
                <div class="pt-pg" data-pg="fin">
                    <div class="pt-cab"><div><b>Financeiro</b><small>O que entrou, o que falta e o que venceu</small></div><span class="pt-chip">Dezembro</span></div>
                    <div class="pt-kpis">${kpi("Recebido no mês", "R$ 48.720", "+18%")}${kpi("A receber", "R$ 12.300", "14 cobranças")}${kpi("Cobranças enviadas", "86", "automáticas")}${kpi("Pagas em dia", "94%", "+6%")}</div>
                    <div class="pt-fin">
                        <div class="pt-card"><span class="pt-ct">Entradas e saídas</span><div class="pt-barras">${barras}</div></div>
                        <div class="pt-card"><span class="pt-ct">Cobranças</span><div class="pt-cobs">${cob("Rafaela Nunes", "Pix, hoje", "Pago")}${cob("Diego Alves", "Boleto, vence amanhã", "Aguardando", true)}</div></div>
                    </div>
                </div>
            </div>
        </div>
        <span class="pt-num">1</span>
        <span class="pt-cursor"></span>
        <div class="pt-ia">
            <span class="pt-num">2</span>
            <div class="pt-ia-topo"><i><img src="${MARCA}" alt="" width="22" height="22"></i><div>Assistente da VCA<small>Responde com os dados do sistema</small></div><em>IA</em></div>
            <div class="pt-ia-corpo"><div class="pt-ia-p"></div><div class="pt-ia-r"></div></div>
            <div class="pt-ia-campo">Pergunte sobre o seu negócio</div>
        </div>
    </div>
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
        ${telaDoSistema().split("\n").join("\n        ")}
        ${ed("p", "hero.nota", 'class="pt-nota"')}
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
