/* As telas do painel REAL usadas nos vídeos em motion do site (_blog/filme), com empresa e dados inventados.
   node fotos-filme.cjs            os oito filmes (geral e um por nicho)
   node fotos-filme.cjs lojas      só o pedido
   CEL=1 node fotos-filme.cjs ...  as mesmas telas no celular (390 x 844), em telas/<id>-alto, para o filme em pé
   SO=posts node fotos-filme.cjs   só essas telas, sem mexer nas medidas já guardadas
   Para cada filme, em _blog/filme/telas/<id>: visao, destino0 e destino1 (antes e depois do que o WhatsApp trouxe), assist0 (pergunta
   por escrever), assist1 (pronta para enviar), assist2 (respondida) e posts, mais medidas.json com a posição de cada peça na tela. */
const path = require("path"), fs = require("fs"), { umNicho, abrir, HORA } = require("./fotografar.cjs");
const SAIDA = path.join(__dirname, "../../filme/telas"), so = process.argv.slice(2), CEL = process.env.CEL === "1", SO = (process.env.SO || "").split(",").filter(Boolean);
const dia = (id, n) => new Date(HORA(id) + n * 864e5 - 3 * 36e5).toISOString().slice(0, 10);
const consulta = (id, n, hora, title, service, professional) => (db) => {
  const c = { client_id: db.clients[0].id }, d = dia(id, n); db.appointments = db.appointments.filter((a) => !(a.date === d && a.time.slice(0, 2) === hora.slice(0, 2)));
  db.__entra = { id: "filme-1", ...c, title, date: d, time: hora + ":00", duration_min: 60, status: "confirmed", status_label: "Confirmado", professional, service, phone: "(11) 90000-0777", value: 0, origin: "WhatsApp IA", fin_status: "Pendente", created_at: new Date(HORA(id)).toISOString() };
};
/* no celular a agenda mostra dois dias e abre no de hoje (a segunda coluna): anda até o dia aparecer, sempre igual no antes e no depois */
const ateAli = (C, [css, txt, naLinha]) => C.pg.evaluate((css, txt, naLinha) => { const l = [...document.querySelectorAll(css)].filter((e) => e.textContent.includes(txt) && (!naLinha || e.closest("tr").textContent.includes(naLinha))).sort((a, b) => a.textContent.length - b.textContent.length); if (l[0]) l[0].scrollIntoView({ block: "center", inline: "center" }); }, css, txt, naLinha || "");
const naAgenda = (nome, n) => ({ pagina: "calendario", entra: (db) => db.appointments.push(db.__entra), acha: [".nc-ev", nome], rola: (C) => C.pg.evaluate((n) => { const g = document.querySelector(".nc-grade"); g.scrollLeft = g.scrollLeft * n; }, n) });
const FILMES = {
  geral: { nicho: "clinicas", marca: "Sua marca", pergunta: "Quanto faturei este mês?", prepara: consulta("clinicas", 1, "09:00", "Camila Andrade", "Limpeza de pele", "Dra. Helena"), destino: naAgenda("Camila Andrade", 1) },
  clinicas: { nicho: "clinicas", pergunta: "Quem vem hoje?", prepara: consulta("clinicas", 1, "09:00", "Camila Andrade", "Limpeza de pele", "Dra. Helena"), destino: naAgenda("Camila Andrade", 1) },
  estetica: { nicho: "estetica", pergunta: "De onde vieram os contatos?", prepara: consulta("estetica", 4, "11:00", "Isabela Prado", "Drenagem linfática", "Carol"), destino: naAgenda("Isabela Prado", 4) },
  eventos: { nicho: "eventos", pergunta: "Quais orçamentos estão sem resposta?", prepara: consulta("eventos", 4, "10:00", "Larissa e Pedro", "Visita ao espaço", "Lívia"), destino: naAgenda("Larissa e Pedro", 4) },
  advocacia: { nicho: "advocacia", pergunta: "Quais prazos tenho esta semana?", prepara: consulta("advocacia", 2, "15:00", "Marcos Siqueira", "Consulta", "Dra. Carla Lima"), destino: naAgenda("Marcos Siqueira", 2) },
  contabilidade: { nicho: "contabilidade", pergunta: "Como está o escritório hoje?", destino: { pagina: "certidoes", acha: ["td", "19/12/2026", "Construtora Prumo"],
    // a coluna da empresa fica presa à esquerda: a tela anda mais um pouco para a data não ficar embaixo dela
    rola: async (C, a) => { await ateAli(C, a); await C.pg.evaluate(() => { const g = [...document.querySelectorAll("*")].find((e) => e.scrollLeft > 100 && e.querySelector("td")); if (g) g.scrollLeft -= 90; }); } } },
  restaurantes: { nicho: "restaurantes", pergunta: "O que mais vendeu esta semana?", destino: { pagina: "cozinha", acha: [".rs-tk", "Petit gâteau"],
    // no celular cabem duas comandas: fica só a mais antiga, e a nova entra logo embaixo
    antesCel: (db) => { const abertos = db.rest_itens.filter((i) => ["novo", "preparo", "preparando", "pronto"].includes(i.status)), um = db.rest_atendimentos.find((a) => a.mesa === 9 && a.status === "aberta"); abertos.forEach((i) => { if (!um || i.atendimento_id !== um.id) i.status = "entregue"; }); }, entra: (db) => {
    const at = db.rest_atendimentos.find((a) => a.status === "aberta" && a.mesa === 14), em = new Date(HORA("restaurantes")).toISOString(), p = db.rest_produtos.find((x) => x.nome === "Petit gâteau");
    db.rest_itens.push({ id: "qr-1", client_id: db.clients[0].id, atendimento_id: at.id, produto_id: p.id, nome: p.nome, categoria: "Sobremesas", tipo: "prato", preco: p.preco, qtd: 2, destino: "cozinha", status: "novo", garcom: null, criado_em: em, pronto_em: null, origem: "qr", impresso_em: em }); at.ultimo_pedido_em = em; } } },
  lojas: { nicho: "lojas", pergunta: "Quanto vendi este mês?", destino: { pagina: "estoque", acha: ["td *", "M · Preto", "Blusa de tricô"], rola: ateAli } },
};
/* a página Conteúdos de cada um, com capas de exemplo */
const POSTS = {
  clinicas: [["Reels", "Como é a primeira consulta"], ["Carrossel", "5 cuidados com a pele no verão"], ["Story", "Pergunta da semana"], ["Feed", "Equipe completa na recepção"], ["Carrossel", "O que comer antes do exame"], ["Story", "Agenda aberta de janeiro"]],
  estetica: [["Reels", "Drenagem: como funciona"], ["Carrossel", "Antes do verão"], ["Story", "Horários de sábado"], ["Feed", "Sala nova pronta"], ["Carrossel", "Laser: 4 dúvidas"], ["Story", "Pacote com 10 sessões"]],
  eventos: [["Reels", "O jardim pronto para a festa"], ["Carrossel", "Casamento ao ar livre"], ["Story", "Visita de sábado"], ["Feed", "Salão para 220 pessoas"], ["Carrossel", "Cardápios de 2027"], ["Story", "Datas de outubro"]],
  advocacia: [["Carrossel", "Fui demitido, e agora?"], ["Reels", "Inventário em 4 passos"], ["Story", "Pergunta da semana"], ["Feed", "Novo horário de atendimento"], ["Carrossel", "Guarda compartilhada"], ["Story", "Direitos do trabalhador"]],
  contabilidade: [["Carrossel", "MEI: limite de 2026"], ["Reels", "O que é a certidão negativa"], ["Story", "Prazo do DAS"], ["Feed", "Férias coletivas"], ["Carrossel", "Reforma tributária"], ["Story", "Documentos do mês"]],
  restaurantes: [["Reels", "O petit gâteau saindo"], ["Carrossel", "Menu de fim de ano"], ["Story", "Hoje tem massa fresca"], ["Feed", "Mesa na varanda"], ["Carrossel", "Pratos para dois"], ["Story", "Reservas de sábado"]],
  lojas: [["Reels", "Chegou a nova coleção"], ["Carrossel", "3 looks com tricô"], ["Story", "Últimas peças"], ["Feed", "Vitrine de dezembro"], ["Carrossel", "Presentes até R$ 100"], ["Story", "Horário de Natal"]],
};
/* capas: fotos do blog e cartões de texto, com o título por cima, como uma postagem de verdade */
const FOTOS = { clinicas: ["crm-para-clinicas", "como-reduzir-faltas-de-pacientes", "agendamento-online-para-clinicas"], estetica: ["pacotes-e-sessoes-na-estetica", "como-vender-mais-procedimentos-esteticos", "crm-para-clinicas"], eventos: ["orcamento-de-festa-casa-de-eventos"], advocacia: ["prazos-e-processos-no-escritorio-de-advocacia", "funil-de-vendas-no-whatsapp"], contabilidade: ["sistema-para-escritorio-de-contabilidade", "portal-do-cliente-para-contabilidade", "controle-de-certidoes-negativas-dos-clientes"], restaurantes: ["sistema-para-restaurante-sem-internet", "fechamento-de-caixa-no-restaurante"], lojas: ["automacao-whatsapp-para-empresas", "fechamento-de-caixa-no-restaurante"] };
const b64 = (f) => fs.readFileSync(path.join(__dirname, "../../..", f)).toString("base64"), GEIST = b64("fontes/geist-latin.woff2");
function capa(nicho, t, i) { const l = [], fotos = FOTOS[nicho], texto = i === 2 || i === 5, fundo = i === 2 ? "#FBF3DC" : "#F3E4BC", cor = texto ? "#2F2A23" : "#fff", largura = i === 4 ? 1.5 : 1.02;
  t.split(" ").forEach((p) => { if (l.length && (l[l.length - 1] + " " + p).length < 15) l[l.length - 1] += " " + p; else l.push(p); });
  const img = texto ? "" : `<image href="data:image/webp;base64,${b64("blog/img/" + fotos[(i === 4 ? 0 : i) % fotos.length] + "/capa.webp")}" x="${-200 * (largura - 1)}" y="${-250 * (largura - 1)}" width="${400 * largura}" height="${500 * largura}" preserveAspectRatio="${i === 4 ? "xMaxYMid" : "xMidYMid"} slice"/><rect width="400" height="500" fill="url(#s)"/>`;
  return "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><style>@font-face{font-family:G;src:url(data:font/woff2;base64,${GEIST});font-weight:100 900}</style><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".4" stop-color="#261C08" stop-opacity="0"/><stop offset="1" stop-color="#261C08" stop-opacity=".78"/></linearGradient></defs><rect width="400" height="500" fill="${fundo}"/>${img}${l.map((x, j) => `<text x="32" y="${462 - (l.length - 1 - j) * 43}" font-family="G" font-weight="500" font-size="37" fill="${cor}">${x}</text>`).join("")}</svg>`).toString("base64"); }
function conteudos(db, nicho) {
  const c = db.clients[0], H = ["12:00", "18:30", "11:00", "18:30", "18:30", "11:00"]; c.ajustes = { ...(c.ajustes || {}), paginas: [{ id: "social", on: true }] }; db["rpc:client_instagram_status"] = { conectado: true, username: c.slug.replace(/-/g, "") };
  db.content_calendar = POSTS[nicho].map(([format, title], i) => ({ id: "post-" + i, client_id: c.id, capa_url: capa(nicho, title, i), kind: "conteudo", status: i ? "agendado" : "publicado", format, title, canal: "Instagram", legenda: "", event_date: dia(nicho, i), event_time: H[i] + ":00", created_at: new Date().toISOString() }));
}
/* os botões cheios saem no degradê claro da VCA, com a letra escura, como os do site */
const BOTAO = ".cf-root .rs-bt.pri,.cf-root .rs-bt.pri:hover{background:linear-gradient(90deg,#D3AE58 0%,#D7B666 50%,#E1C88C 75%,#E2CB92 100%)!important;color:#3F3420!important;box-shadow:none!important}";
const limpo = (css) => (C) => C.pg.addStyleTag({ content: "*{caret-color:transparent!important}" + BOTAO + css });
const achar = (C, [css, txt, naLinha]) => C.pg.evaluate((css, txt, naLinha) => { const l = [...document.querySelectorAll(css)].filter((e) => e.textContent.includes(txt) && (!naLinha || e.closest("tr").textContent.includes(naLinha))).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 20 && r.height > 12 && r.x > (innerWidth < 800 ? 10 : 70) && r.x + r.width < innerWidth + 4 && r.y > 0 && r.y < innerHeight - 20).sort((a, b) => a[1].width * a[1].height - b[1].width * b[1].height);
  if (!l.length) return null; let [e, r] = l[0]; const linha = e.closest("tr") && e.closest("tr").getBoundingClientRect(); return { alvo: [r.x, r.y, r.width, r.height].map(Math.round), linha: linha ? [linha.x, linha.y, linha.width, linha.height].map(Math.round) : null, texto: e.textContent.slice(0, 80) }; }, css, txt, naLinha || "");
(async () => {
  const nav = await abrir(), falhas = [];
  try {
    for (const id of so.length ? so : Object.keys(FILMES)) {
      const F = FILMES[id], pasta = path.join(SAIDA, id + (CEL ? "-alto" : "")), M = {}; fs.mkdirSync(pasta, { recursive: true });
      const tela = (nome, pagina, x = {}) => ({ nome, nicho: F.nicho, pagina, marca: F.marca, ...(CEL ? { larg: 390, alt: 844, dsf: 3 } : { dsf: 2.5 }), ...x });
      const lista = [
        tela("visao", "dashboard", { antes: limpo(""), medir: (C) => { if (C.db.__saidas) C.db.financial_records.push(...C.db.__saidas); return C.pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("aside .cf-nav-item")].map((e) => { const r = e.getBoundingClientRect(); return [(e.textContent || e.title).trim(), [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]]; }))).then((m) => (M.menu = m)); } }),
        tela("posts", "social", { antes: limpo("") }),
        tela("assist0", "assistente", { antes: limpo(".asp-caixa textarea::placeholder{color:transparent!important}"), medir: (C) => C.pg.evaluate(() => { const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }; return { caixa: R(".asp-caixa"), texto: R(".asp-caixa textarea"), enviar: R(".asp-enviar"), oi: R(".asp-oi") }; }).then((m) => (M.assist = m)) }),
        tela("assist1", "assistente", { antes: async (C) => { await limpo(".asp-caixa textarea{color:transparent!important}")(C); await C.pg.waitForSelector(".asp-caixa textarea"); await C.pg.click(".asp-caixa textarea"); await C.pg.keyboard.type(F.pergunta); await C.pg.mouse.move(1300, 400); await C.dorme(300); } }),
        tela("assist2", "assistente", { antes: async (C) => { await limpo("")(C); await C.perguntar(F.pergunta); await C.pg.mouse.move(1300, 400); await C.dorme(200); }, medir: (C) => C.pg.evaluate(() => { const B = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }; const ia = [...document.querySelectorAll(".asp-msg.ia")].pop(), eu = document.querySelector(".asp-msg.eu");
          const linhas = [...ia.querySelectorAll("p,li,h1,h2,h3,h4,tr,button")].filter((e) => !e.querySelector("p,li")).map((e) => ({ r: B(e), t: e.textContent.trim().slice(0, 90), tag: e.tagName })).filter((l) => l.r[2] > 8 && l.r[1] + l.r[3] < document.querySelector(".asp-caixa").getBoundingClientRect().top - 12); return { eu: B(eu.firstElementChild || eu), euMsg: B(eu), linhas, segue: document.querySelector(".asp-segue") ? B(document.querySelector(".asp-segue")) : null, caixa: B(document.querySelector(".asp-caixa")) }; }).then((m) => { if (CEL && F.destino.antesCel) F.destino.antesCel(C.db); return (M.resposta = m); }) }),
        tela("destino0", F.destino.pagina, { antes: async (C) => { await limpo("")(C); if (CEL && F.destino.rola) { await C.dorme(500); await F.destino.rola(C, F.destino.acha); await C.dorme(400); } }, medir: async (C) => { if (F.destino.entra) F.destino.entra(C.db); else M.destino = await achar(C, F.destino.acha); return 1; } }),
        ...(F.destino.entra ? [tela("destino1", F.destino.pagina, { antes: async (C) => { await limpo("")(C); if (CEL && F.destino.rola) { await C.dorme(500); await F.destino.rola(C, F.destino.acha); await C.dorme(400); } }, medir: async (C) => (M.destino = await achar(C, F.destino.acha)) })] : []),
      ].filter((x) => !SO.length || SO.includes(x.nome));
      await umNicho(nav, F.nicho, lista, { pasta, preparar: (db) => { conteudos(db, F.nicho); if (Array.isArray(db.financial_records)) { db.__saidas = db.financial_records.filter((r) => r.type === "expense"); db.financial_records = db.financial_records.filter((r) => r.type !== "expense"); } if (F.prepara) F.prepara(db); } });
      if (SO.length) { for (const x of lista) fs.rmSync(path.join(pasta, x.nome + ".json"), { force: true }); console.log("== " + id + ": " + SO.join(", ")); continue; }
      M.pergunta = F.pergunta; fs.writeFileSync(path.join(pasta, "medidas.json"), JSON.stringify(M, null, 1)); for (const f of fs.readdirSync(pasta)) if (/\.json$/.test(f) && f !== "medidas.json") fs.unlinkSync(path.join(pasta, f));
      if (!M.destino) falhas.push(id + ": não achei " + F.destino.acha[1]); console.log("== " + id + " | destino " + JSON.stringify(M.destino) + " | resposta " + M.resposta.linhas.map((l) => l.t).join(" / ").slice(0, 400));
    }
  } finally { await nav.close().catch(() => {}); }
  if (falhas.length) throw new Error(falhas.join("; "));
})().catch((e) => { console.error("PAROU:", e.message); process.exitCode = 1; });
