/* As telas do painel REAL usadas nos vídeos em motion do site (_blog/filme), com empresa e dados inventados.
   node fotos-filme.cjs            os oito filmes (geral e um por nicho)
   node fotos-filme.cjs lojas      só o pedido
   CEL=1 node fotos-filme.cjs ...  as mesmas telas no celular (390 x 844), em telas/<id>-alto, para o filme em pé
   SO=posts node fotos-filme.cjs   só essas telas, sem mexer nas medidas já guardadas
   Para cada filme, em _blog/filme/telas/<id>: visao, destino0 e destino1 (antes e depois do que o WhatsApp trouxe), posts e o assistente
   em camadas, para o degradê andar no filme: luz0 e luz2 (só o degradê, antes e durante a conversa) e, sem fundo, assist0 (pergunta por
   escrever), assist1 (pronta para enviar), assist2 (só as mensagens) e assist2c (a conversa sem as mensagens). No restaurante, também
   mesa0 a mesa4: o cardápio do QR Code como o cliente vê (a página mesa.html do painel). Mais medidas.json, com a posição de cada peça.
   As capas da página Conteúdos são as artes do filme: antes, node ../../filme/renderizar.mjs --artes */
const path = require("path"), fs = require("fs"), http = require("http"), cp = require("child_process"), { umNicho, abrir, HORA } = require("./fotografar.cjs");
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
  restaurantes: { nicho: "restaurantes", pergunta: "O que mais vendeu esta semana?", destino: { pagina: "cozinha", acha: [".rs-tk", "Mesa 14"],
    // no celular cabem duas comandas: fica só a mais antiga, e a nova entra logo embaixo
    antesCel: (db) => { const abertos = db.rest_itens.filter((i) => ["novo", "preparo", "preparando", "pronto"].includes(i.status)), um = db.rest_atendimentos.find((a) => a.mesa === 9 && a.status === "aberta"); abertos.forEach((i) => { if (!um || i.atendimento_id !== um.id) i.status = "entregue"; }); }, entra: (db) => {
    const at = db.rest_atendimentos.find((a) => a.status === "aberta" && a.mesa === 14), em = new Date(HORA("restaurantes")).toISOString(), p = db.rest_produtos.find((x) => x.nome === "Lasanha da casa");
    db.rest_itens.push({ id: "qr-1", client_id: db.clients[0].id, atendimento_id: at.id, produto_id: p.id, nome: p.nome, categoria: "Massas", tipo: "prato", preco: p.preco, qtd: 2, destino: "cozinha", status: "novo", garcom: null, criado_em: em, pronto_em: null, origem: "qr", impresso_em: em }); at.ultimo_pedido_em = em; } } },
  engenharia: { nicho: "engenharia", pergunta: "Como estão as obras hoje?", css: ".eg-td-areas{display:none!important}", destino: { pagina: "atividades", acha: [".eg-td-item", "Troca do disjuntor"], rola: ateAli, entra: (db) => db.__lancar(["Troca do disjuntor da cabine", "manutencao", "Edifício Aurora", null, [0, 1]], 0, "10:05") } },
  lojas: { nicho: "lojas", pergunta: "Quanto vendi este mês?", destino: { pagina: "estoque", acha: ["td *", "M · Preto", "Blusa de tricô"], rola: ateAli } },
};
/* a página Conteúdos de cada um. O terceiro valor é a página do carrossel do filme (telas/_artes/<id>-<n>.png); sem ele, uma capa simples
   nas cores da empresa (marca, em _blog/filme/src/roteiros.js) */
const POSTS = {
  geral: [["Reels", "Bem-vindo, janeiro"], ["Carrossel", "Janeiro: agenda aberta", 1], ["Story", "Escolha o dia", 2], ["Feed", "Equipe na recepção"], ["Carrossel", "Perguntas da semana"], ["Story", "Chame no WhatsApp", 3]],
  clinicas: [["Reels", "Equipe na recepção"], ["Carrossel", "Primeira consulta", 1], ["Story", "O que levar", 2], ["Feed", "Horários de janeiro"], ["Carrossel", "Antes do exame"], ["Story", "Chegue 10 minutos antes", 3]],
  estetica: [["Reels", "Sala nova pronta"], ["Carrossel", "Limpeza de pele", 1], ["Story", "As quatro etapas", 2], ["Feed", "Horários de sábado"], ["Carrossel", "Laser: 4 dúvidas"], ["Story", "Depois da sessão", 3]],
  eventos: [["Reels", "O salão pronto"], ["Carrossel", "Casamento ao ar livre", 1], ["Story", "220 convidados", 2], ["Feed", "Cardápios de 2027"], ["Carrossel", "Datas de outubro"], ["Story", "Visita de sábado", 3]],
  advocacia: [["Reels", "Inventário em 4 passos"], ["Carrossel", "Fui demitido. E agora?", 1], ["Story", "O que conferir", 2], ["Feed", "Horário de atendimento"], ["Carrossel", "Guarda compartilhada"], ["Story", "O prazo da ação", 3]],
  contabilidade: [["Reels", "O que é a certidão"], ["Carrossel", "MEI: de olho no limite", 1], ["Story", "Mês a mês", 2], ["Feed", "Férias coletivas"], ["Carrossel", "Reforma tributária"], ["Story", "Passou do limite?", 3]],
  restaurantes: [["Reels", "A massa do dia"], ["Carrossel", "Lasanha da casa", 1], ["Story", "Feita em camadas", 2], ["Feed", "Mesa na varanda"], ["Carrossel", "Pratos para dois"], ["Story", "Reserve a sua mesa", 3]],
  engenharia: [["Reels", "Subestação em 30 segundos"], ["Carrossel", "Seu para-raios está em dia?", 1], ["Story", "O que a vistoria confere", 2], ["Feed", "Equipe no campo"], ["Carrossel", "Quadro antigo: 4 sinais"], ["Story", "Laudo com aviso", 3]],
  lojas: [["Reels", "Vitrine de dezembro"], ["Carrossel", "Chegou a nova coleção", 1], ["Story", "Três peças novas", 2], ["Feed", "Horário de Natal"], ["Carrossel", "Presentes até R$ 100"], ["Story", "Prove na loja", 3]],
};
const b64 = (f) => fs.readFileSync(path.join(__dirname, "../../..", f)).toString("base64"), GEIST = b64("fontes/geist-latin.woff2"), ARTES = path.join(SAIDA, "_artes");
let MARCAS = {};
function capa(id, t, i, arte) {
  if (arte) { const f = path.join(ARTES, id + "-" + arte + ".png"); if (fs.existsSync(f)) return "data:image/png;base64," + fs.readFileSync(f).toString("base64"); console.log("aviso: falta a arte " + id + "-" + arte + " (node renderizar.mjs --artes)"); }
  const m = MARCAS[id], claro = i % 2, fundo = claro ? m.claro : m.cor, letra = claro ? m.cor : m.claro, l = []; t.split(" ").forEach((p) => { if (l.length && (l[l.length - 1] + " " + p).length < 12) l[l.length - 1] += " " + p; else l.push(p); });
  return "data:image/svg+xml;base64," + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><style>@font-face{font-family:G;src:url(data:font/woff2;base64,${GEIST});font-weight:100 900}</style><rect width="400" height="500" fill="${fundo}"/><circle cx="${i === 4 ? 70 : 330}" cy="${i === 4 ? 110 : 120}" r="${i === 3 ? 92 : 128}" fill="${m.destaque}"/>${l.map((x, j) => `<text x="32" y="${456 - (l.length - 1 - j) * 56}" font-family="G" font-weight="500" font-size="52" fill="${letra}">${x}</text>`).join("")}</svg>`).toString("base64");
}
function conteudos(db, id) {
  const c = db.clients[0], H = ["12:00", "18:30", "11:00", "18:30", "18:30", "11:00"]; c.ajustes = { ...(c.ajustes || {}), paginas: [{ id: "social", on: true }] }; db["rpc:client_instagram_status"] = { conectado: true, username: c.slug.replace(/-/g, "") };
  db.content_calendar = POSTS[id].map(([format, title, arte], i) => ({ id: "post-" + i, client_id: c.id, capa_url: capa(id, title, i, arte), kind: "conteudo", status: i ? "agendado" : "publicado", format, title, canal: "Instagram", legenda: "", event_date: dia(FILMES[id].nicho, i), event_time: H[i] + ":00", created_at: new Date().toISOString() }));
}

/* ---------- o cardápio do QR Code: a página que o cliente da mesa abre (mesa.html), com o banco de exemplo ---------- */
const cena = (toalha, comida) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="l" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#F1EDE6"/><stop offset="1" stop-color="#CFC7BA"/></radialGradient><filter id="t" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .9 0 0 0 -.32" result="s"/><feComposite in="s" in2="d" operator="in" result="m"/><feMerge><feMergeNode in="d"/><feMergeNode in="m"/></feMerge></filter><filter id="b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="200" height="200" fill="${toalha}"/><ellipse cx="108" cy="114" rx="90" ry="88" fill="#000" opacity=".28" filter="url(#b)"/><circle cx="102" cy="102" r="88" fill="url(#l)"/><circle cx="102" cy="102" r="64" fill="#FBF8F2" stroke="#E2DBCF" stroke-width="1.5"/><g filter="url(#t)">${comida}</g></svg>`;
const folhas = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})" fill="#4E8A3A"><ellipse rx="13" ry="7" transform="rotate(-30)"/><ellipse cx="12" cy="10" rx="12" ry="6" fill="#6BA84E" transform="rotate(28 12 10)"/><ellipse cx="-9" cy="11" rx="10" ry="6" fill="#3E7430" transform="rotate(70 -9 11)"/></g>`;
const DESENHOS = {
  "Filé à parmegiana": cena("#8A6A4F", `<ellipse cx="96" cy="108" rx="52" ry="36" fill="#B4692E" transform="rotate(-14 96 108)"/><ellipse cx="96" cy="104" rx="45" ry="28" fill="#C2381F" transform="rotate(-14 96 104)"/><ellipse cx="97" cy="102" rx="36" ry="20" fill="#F5DD9E" transform="rotate(-14 97 102)"/><circle cx="84" cy="108" r="6" fill="#D99A45"/><circle cx="112" cy="97" r="7" fill="#DFA24B"/><circle cx="140" cy="74" r="21" fill="#FBF6EA"/>${folhas(98, 98, 0.9)}`),
  "Picanha na chapa": cena("#3B3530", `<g transform="rotate(-18 100 100)">${[0, 1, 2, 3].map((i) => `<rect x="${54 + i * 22}" y="74" width="19" height="54" rx="8" fill="#6B3320"/><rect x="${58 + i * 22}" y="80" width="11" height="42" rx="5" fill="#B8564A"/><rect x="${54 + i * 22}" y="70" width="19" height="9" rx="4" fill="#F0D9A8"/>`).join("")}</g><circle cx="136" cy="142" r="17" fill="#E0A23C"/>${folhas(66, 146, 0.8)}`),
  "Frango grelhado": cena("#5F7A6C", `<ellipse cx="88" cy="94" rx="42" ry="24" fill="#D69A4C" transform="rotate(-22 88 94)"/><ellipse cx="112" cy="118" rx="42" ry="23" fill="#CC8B3E" transform="rotate(-16 112 118)"/><g stroke="#6A3D17" stroke-width="5" stroke-linecap="round"><path d="M66 92l14 18M82 82l14 18M98 74l12 16M90 112l14 18M106 106l14 18M122 100l12 18"/></g>${folhas(140, 78, 1.2)}`),
  "Tilápia com legumes": cena("#A9B7BE", `<path d="M52 116c10-34 62-50 94-30-8 34-60 52-94 30z" fill="#EBD9B4"/><path d="M62 112c16-18 46-28 74-24" stroke="#C9A766" stroke-width="5" fill="none"/><circle cx="128" cy="130" r="11" fill="#EE8A2E"/><circle cx="110" cy="142" r="10" fill="#E57B20"/><circle cx="86" cy="140" r="12" fill="#3F7F35"/><circle cx="74" cy="132" r="9" fill="#55974A"/>${folhas(104, 94, 0.7)}`),
};
const DIZ = { "Lasanha da casa": "Massa aberta na casa, molho de tomate e queijo gratinado", "Filé à parmegiana": "Com arroz e batata. Serve duas pessoas", "Picanha na chapa": "Com farofa, vinagrete e arroz", "Frango grelhado": "Filé na grelha com salada", "Tilápia com legumes": "Filé de tilápia e legumes na manteiga" };
async function cardapioDaMesa(nav, db, pasta) {
  const D = "C:/Users/joaonardezz/Desktop/Sites/Dashboard/vercel", commit = fs.readFileSync(path.join(__dirname, "../painel-congelado/commit.txt"), "utf8").trim();
  const html = cp.execFileSync("git", ["-C", D, "show", commit + ":scripts/mesa/mesa.modelo.html"], { encoding: "utf8", maxBuffer: 1e7 }).replace(/<link[^>]*fonts\.g[^>]*>/g, "").replace("__SUPABASE_URL__", "").replace("__SUPABASE_ANON__", "exemplo")
    .replace("<style>", '<style>@font-face{font-family:"Geist";src:url("data:font/woff2;base64,' + GEIST + '") format("woff2");font-weight:100 900}');
  const prato = fs.readFileSync(path.join(__dirname, "../../filme/fotos/prato.jpg")), foto = (n) => (n === "Lasanha da casa" ? "/prato.jpg" : DESENHOS[n] ? "data:image/svg+xml;base64," + Buffer.from(DESENHOS[n]).toString("base64") : null);
  let conta = null; const c = db.clients[0], cats = db.rest_categorias.map((k) => ({ id: k.id, nome: k.nome, produtos: db.rest_produtos.filter((p) => p.categoria_id === k.id).map((p) => ({ id: p.id, nome: p.nome, preco: p.preco, descricao: DIZ[p.nome] || "", foto: foto(p.nome), hoje: p.nome === "Lasanha da casa" })) }));
  const srv = http.createServer(async (q, r) => {
    const u = q.url.split("?")[0], manda = (t, b) => { r.writeHead(200, { "Content-Type": t }); r.end(b); }; if (u === "/prato.jpg") return manda("image/jpeg", prato); if (u === "/mesa.html") return manda("text/html; charset=utf-8", html);
    let corpo = ""; for await (const x of q) corpo += x;
    if (u.endsWith("/rest_qr_cardapio")) return manda("application/json", JSON.stringify({ ok: true, restaurante: { nome: c.name, cor: "#B4532A", logo: null }, mesa: 14, taxa: 10, chamado: false, categorias: cats, conta }));
    if (u.endsWith("/rest_qr_pedir")) { conta = { status: "aberta", tem_contato: true, itens: JSON.parse(corpo).p_itens.map((i) => { const p = db.rest_produtos.find((x) => x.id === i.id); return { nome: p.nome, preco: p.preco, qtd: i.qtd, status: "novo", obs: null }; }) }; return manda("application/json", '{"ok":true}'); }
    manda("application/json", '{"ok":false}');
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); const base = "http://localhost:" + srv.address().port, pg = await nav.newPage(), m = {}, dorme = (t) => new Promise((ok) => setTimeout(ok, t));
  try {
    await pg.setViewport({ width: 390, height: 698, deviceScaleFactor: 3.25, isMobile: true, hasTouch: true });
    await pg.evaluateOnNewDocument(() => localStorage.setItem("vca_cliente_cantina-modelo", JSON.stringify({ nome: "Rafael", tel: "11900000123" })));
    await pg.goto(base + "/mesa.html?r=cantina-modelo&m=14&k=exemplo123", { waitUntil: "load" }); await pg.waitForSelector("[data-mais]"); await pg.addStyleTag({ content: "button:focus-visible{outline:0!important}" }); await pg.evaluate(() => document.fonts.ready.then(() => 1)); await dorme(500);
    const onde = (css, n = 0) => pg.evaluate((css, n) => { const r = document.querySelectorAll(css)[n].getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }, css, n), foto1 = async (n) => { await dorme(260); await pg.screenshot({ path: path.join(pasta, n + ".png") }); }, toca = (css) => pg.evaluate((css) => document.querySelector(css).click(), css);
    m.mais1 = await onde("[data-mais]"); await foto1("mesa0"); await toca("[data-mais]"); m.mais2 = await onde("[data-mais]"); await foto1("mesa1"); await toca("[data-mais]"); m.ver = await onde("#bt-ver"); await foto1("mesa2");
    await toca("#bt-ver"); await pg.waitForSelector(".folha"); m.folha = await onde(".folha"); m.enviar = await onde("#bt-enviar"); await foto1("mesa3");
    await toca("#bt-enviar"); await pg.waitForSelector("#aviso"); m.aviso = await onde("#aviso"); m.item = await onde(".conta-l"); await foto1("mesa4");
  } finally { await pg.close(); srv.close(); srv.closeAllConnections && srv.closeAllConnections(); }
  return m;
}

/* ---------- o assistente em camadas: o degradê de um lado, o resto da tela sem fundo do outro ---------- */
const LUZ = ".asp-luz", estilo = (C, css) => C.pg.evaluate((css) => { let e = document.getElementById("camada"); if (!e) { e = document.createElement("style"); e.id = "camada"; document.head.appendChild(e); } e.textContent = css; }, css);
async function semFundo(C, pasta, nome, mais = "") {   // o degradê some e os fundos atrás da conversa ficam transparentes
  await C.calma(); await C.pg.evaluate((L) => { if (!document.querySelector(L)) throw new Error("não achei o degradê do assistente (" + L + ")"); for (let e = document.querySelector(L).parentElement; e; e = e.parentElement) e.classList.add("cam-vidro"); }, LUZ);
  await estilo(C, `.cam-vidro,.cam-vidro::before,.cam-vidro::after{background:transparent!important}${LUZ}{visibility:hidden!important}${LUZ} *,${LUZ}::before,${LUZ}::after{visibility:hidden!important}*{transition:none!important}${mais}`); await C.dorme(250); await C.pg.screenshot({ path: path.join(pasta, nome + ".png"), omitBackground: true }); await estilo(C, "");
}
async function soLuz(C, pasta, nome) { await C.dorme(900); await C.pg.evaluate((L) => document.querySelector(L).parentElement.classList.add("cam-base"), LUZ); await estilo(C, `body *{visibility:hidden!important}body .cam-base,${LUZ},${LUZ} *,${LUZ}::before,${LUZ}::after{visibility:visible!important}${LUZ},${LUZ}::after{animation:none!important;translate:none!important;scale:none!important}*{box-shadow:none!important}`); await C.dorme(200); await C.pg.screenshot({ path: path.join(pasta, nome + ".png") }); await estilo(C, ""); }

/* os botões cheios saem no degradê claro da VCA, com a letra escura, como os do site */
const BOTAO = ".cf-root .rs-bt.pri,.cf-root .rs-bt.pri:hover{background:linear-gradient(90deg,#D3AE58 0%,#D7B666 50%,#E1C88C 75%,#E2CB92 100%)!important;color:#3F3420!important;box-shadow:none!important}";
const limpo = (css) => (C) => C.pg.addStyleTag({ content: "*{caret-color:transparent!important}" + BOTAO + css });
const achar = (C, [css, txt, naLinha]) => C.pg.evaluate((css, txt, naLinha) => { const l = [...document.querySelectorAll(css)].filter((e) => e.textContent.includes(txt) && (!naLinha || e.closest("tr").textContent.includes(naLinha))).map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 20 && r.height > 12 && r.x > (innerWidth < 800 ? 10 : 70) && r.x + r.width < innerWidth + 4 && r.y > 0 && r.y < innerHeight - 20).sort((a, b) => a[1].width * a[1].height - b[1].width * b[1].height);
  if (!l.length) return null; let [e, r] = l[0]; const linha = e.closest("tr") && e.closest("tr").getBoundingClientRect(); return { alvo: [r.x, r.y, r.width, r.height].map(Math.round), linha: linha ? [linha.x, linha.y, linha.width, linha.height].map(Math.round) : null, texto: e.textContent.slice(0, 80) }; }, css, txt, naLinha || "");
(async () => {
  const nav = await abrir(), falhas = [];
  try {
    MARCAS = Object.fromEntries(Object.entries((await import("../../filme/src/roteiros.js")).FILMES).map(([k, v]) => [k, v.marca]));
    for (const id of so.length ? so : Object.keys(FILMES)) {
      const F = FILMES[id], pasta = path.join(SAIDA, id + (CEL ? "-alto" : "")), M = {}; fs.mkdirSync(pasta, { recursive: true });
      // um pixel da foto vale no máximo um pixel do filme em 4K: a câmera chega a 1,86 x no computador e a 2,08 x no celular, e o 4K dobra
      const dsf = /^(visao|posts)$/, tela = (nome, pagina, x = {}) => ({ nome, nicho: F.nicho, pagina, marca: F.marca, ...(CEL ? { larg: 390, alt: 844, dsf: dsf.test(nome) ? 3 : 4.25 } : { dsf: dsf.test(nome) ? 2.75 : 3.75 }), ...x });
      const lista = [
        tela("visao", "dashboard", { antes: limpo(""), medir: (C) => { if (C.db.__saidas) C.db.financial_records.push(...C.db.__saidas); return C.pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("aside .cf-nav-item")].map((e) => { const r = e.getBoundingClientRect(); return [(e.textContent || e.title).trim(), [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]]; }))).then((m) => (M.menu = m)); } }),
        tela("posts", "social", { antes: async (C) => { await limpo("")(C);   // o cartão do story do dia cita a equipe de um cliente: fora do filme
          await C.pg.evaluate(() => { const e = [...document.querySelectorAll("h2,h3,h4,b,strong,div")].find((x) => x.textContent.trim() === "Story do prato do dia"); if (!e) return; let c = e; while (c.parentElement && c.parentElement.offsetHeight < 320) c = c.parentElement; c.style.display = "none"; }); } }),
        tela("assist0", "assistente", { semFoto: true, antes: async (C) => { await limpo(".asp-caixa textarea::placeholder{color:transparent!important}")(C); await semFundo(C, pasta, "assist0"); await soLuz(C, pasta, "luz0"); }, medir: (C) => C.pg.evaluate(() => { const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }; return { caixa: R(".asp-caixa"), texto: R(".asp-caixa textarea"), enviar: R(".asp-enviar"), oi: R(".asp-oi") }; }).then((m) => (M.assist = m)) }),
        tela("assist1", "assistente", { semFoto: true, antes: async (C) => { await limpo(".asp-caixa textarea{color:transparent!important}")(C); await C.pg.waitForSelector(".asp-caixa textarea"); await C.pg.click(".asp-caixa textarea"); await C.pg.keyboard.type(F.pergunta); await C.pg.mouse.move(1300, 400); await C.dorme(300); await semFundo(C, pasta, "assist1"); } }),
        tela("assist2", "assistente", { semFoto: true, antes: async (C) => { await limpo("")(C); await C.perguntar(F.pergunta); await C.pg.mouse.move(1300, 400); await C.dorme(200); await semFundo(C, pasta, "assist2"); await semFundo(C, pasta, "assist2c", ".asp-corpo{visibility:hidden!important}.asp-corpo *{visibility:hidden!important}"); await soLuz(C, pasta, "luz2"); }, medir: (C) => C.pg.evaluate(() => { const B = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round); }; const ia = [...document.querySelectorAll(".asp-msg.ia")].pop(), eu = document.querySelector(".asp-msg.eu");
          const linhas = [...ia.querySelectorAll("p,li,h1,h2,h3,h4,tr,button")].filter((e) => !e.querySelector("p,li")).map((e) => ({ r: B(e), t: e.textContent.trim().slice(0, 90), tag: e.tagName })).filter((l) => l.r[2] > 8 && l.r[1] + l.r[3] < document.querySelector(".asp-caixa").getBoundingClientRect().top - 12); return { eu: B(eu.firstElementChild || eu), euMsg: B(eu), linhas, segue: document.querySelector(".asp-segue") ? B(document.querySelector(".asp-segue")) : null, caixa: B(document.querySelector(".asp-caixa")) }; }).then((m) => { if (CEL && F.destino.antesCel) F.destino.antesCel(C.db); return (M.resposta = m); }) }),
        tela("destino0", F.destino.pagina, { antes: async (C) => { await limpo(F.css || "")(C); if (CEL && F.destino.rola) { await C.dorme(500); await F.destino.rola(C, F.destino.acha); await C.dorme(400); } }, medir: async (C) => { if (F.destino.entra) F.destino.entra(C.db); else M.destino = await achar(C, F.destino.acha); return 1; } }),
        ...(F.destino.entra ? [tela("destino1", F.destino.pagina, { antes: async (C) => { await limpo(F.css || "")(C); if (CEL && F.destino.rola) { await C.dorme(500); await F.destino.rola(C, F.destino.acha); await C.dorme(400); } }, medir: async (C) => (M.destino = await achar(C, F.destino.acha)) })] : []),
      ].filter((x) => !SO.length || SO.includes(x.nome));
      let banco = null; await umNicho(nav, F.nicho, lista, { pasta, preparar: (db) => { banco = db; conteudos(db, id); if (Array.isArray(db.financial_records)) { db.__saidas = db.financial_records.filter((r) => r.type === "expense"); db.financial_records = db.financial_records.filter((r) => r.type !== "expense"); } if (F.prepara) F.prepara(db); } });
      if (id === "restaurantes" && (!SO.length || SO.includes("mesa"))) { if (!banco) await umNicho(nav, F.nicho, [], { pasta, preparar: (db) => (banco = db) }); M.mesa = await cardapioDaMesa(nav, banco, pasta); const f = path.join(pasta, "medidas.json"); if (SO.length && fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify({ ...JSON.parse(fs.readFileSync(f, "utf8")), mesa: M.mesa }, null, 1)); console.log("cardápio da mesa ok"); }
      if (SO.length) { for (const x of lista) fs.rmSync(path.join(pasta, x.nome + ".json"), { force: true }); console.log("== " + id + ": " + SO.join(", ")); continue; }
      M.pergunta = F.pergunta; fs.writeFileSync(path.join(pasta, "medidas.json"), JSON.stringify(M, null, 1)); for (const f of fs.readdirSync(pasta)) if (/\.json$/.test(f) && f !== "medidas.json") fs.unlinkSync(path.join(pasta, f));
      if (!M.destino) falhas.push(id + ": não achei " + F.destino.acha[1]); console.log("== " + id + " | destino " + JSON.stringify(M.destino) + " | resposta " + M.resposta.linhas.map((l) => l.t).join(" / ").slice(0, 400));
    }
  } finally { await nav.close().catch(() => {}); }
  if (falhas.length) throw new Error(falhas.join("; "));
})().catch((e) => { console.error("PAROU:", e.message); process.exitCode = 1; });
