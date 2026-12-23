/* Fotografa páginas do painel REAL com empresa e dados inventados, para as imagens paradas do site (páginas
   das automações). Usa o mesmo painel congelado e o mesmo banco falso do gravar-demo.cjs; nada sai daqui.
   node fotografar.cjs            todas as fotos em ../olhar/fotos (PNG, 2x)
   node fotografar.cjs crm chat   só as que têm o nome pedido
   O recorte e o webp que vai para /imagens/painel são feitos por recortar.cjs. */
const p = require("puppeteer-core"), fs = require("fs"), path = require("path"), http = require("http"), { pathToFileURL } = require("url");
const { montar, HORA } = require("./dados.cjs"), { LINGUA, EXTRAI, traduzir, texto, relatorio } = require("./traduz.cjs");
const PAINEL = path.join(__dirname, "../painel-congelado/vercel"), SAIDA = EXTRAI ? EXTRAI + ".telas" : path.join(__dirname, "../olhar/fotos" + (LINGUA ? "-" + LINGUA : "")), RAIZ = path.join(__dirname, "../../..");
const so = process.argv.slice(2), dorme = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(SAIDA, { recursive: true });
process.env.SUPABASE_SERVICE_ROLE = "exemplo";

/* liga o modo escuro pelo botão do próprio painel */
const escurecer = async (C) => { await C.pg.evaluate(() => { const b = [...document.querySelectorAll("aside button, button")].find((x) => /modo escuro/i.test(x.textContent + " " + (x.title || "") + " " + (x.getAttribute("aria-label") || ""))); if (!b) throw new Error("sem o botão do modo escuro"); b.click(); }); await C.calma(); };

/* cada foto: nicho, página do painel e, se precisar, o que fazer antes do clique */
const FOTOS = [
  // marca: o nome que aparece no lugar da clínica de exemplo nas telas do início do site
  { nome: "visao", nicho: "clinicas", pagina: "dashboard", marca: "Sua marca" },
  { nome: "visao-escuro", nicho: "clinicas", pagina: "dashboard", marca: "Sua marca", antes: async (C) => { await escurecer(C); await C.pg.mouse.move(900, 20); await C.dorme(900); } },
  { nome: "chat", nicho: "clinicas", pagina: "whatsapp", antes: async (C) => { await C.conversa(); } },
  { nome: "agenda", nicho: "clinicas", pagina: "calendario" },
  { nome: "crm", nicho: "clinicas", pagina: "crm" },
  { nome: "social", nicho: "clinicas", pagina: "social" },
  { nome: "trafego", nicho: "clinicas", pagina: "trafego" },
  { nome: "trafego-alto", nicho: "clinicas", pagina: "trafego", alt: 1500 },
  { nome: "financeiro", nicho: "clinicas", pagina: "financeiro" },
  { nome: "relatorios", nicho: "clinicas", pagina: "relatorios" },
  { nome: "assistente", nicho: "clinicas", pagina: "assistente", antes: async (C) => { await C.perguntar("Quem vem hoje?"); } },
  { nome: "processos", nicho: "advocacia", pagina: "processos" },
  { nome: "documentos", nicho: "contabilidade", pagina: "documentos" },
  { nome: "certidoes", nicho: "contabilidade", pagina: "certidoes" },
  // as telas das páginas de nicho
  { nome: "impostos", nicho: "contabilidade", pagina: "impostos" },
  { nome: "est-crm", nicho: "estetica", pagina: "crm" },
  { nome: "est-agenda", nicho: "estetica", pagina: "calendario" },
  { nome: "est-financeiro", nicho: "estetica", pagina: "financeiro" },
  { nome: "eventos-visao", nicho: "eventos", pagina: "dashboard" },
  { nome: "eventos-crm", nicho: "eventos", pagina: "crm" },
  { nome: "mesas", nicho: "restaurantes", pagina: "mesas" },
  { nome: "rest-caixa", nicho: "restaurantes", pagina: "caixa" },
  { nome: "rest-prazo", nicho: "restaurantes", pagina: "clientes" },
  { nome: "sem-internet", nicho: "restaurantes", pagina: "mesas", antes: async (C) => { await C.pg.evaluate(() => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); window.dispatchEvent(new Event("offline")); }); await C.dorme(1200); } },
  // obras elétricas: as áreas de um cliente (fibra, túnel) não aparecem, e a tela fica só com o que serve a qualquer empresa do ramo
  { nome: "eng-visao", nicho: "engenharia", pagina: "dashboard" },
  { nome: "eng-obras", nicho: "engenharia", pagina: "obras" },
  { nome: "eng-concessionarias", nicho: "engenharia", pagina: "concessionarias" },
  { nome: "eng-laudos", nicho: "engenharia", pagina: "laudos" },
  { nome: "eng-manutencao", nicho: "engenharia", pagina: "manutencao", alt: 1100 },
  { nome: "eng-atividades", nicho: "engenharia", pagina: "atividades", antes: async (C) => { await C.pg.addStyleTag({ content: ".eg-td-areas{display:none!important}" }); } },
  { nome: "celular-visao", nicho: "clinicas", pagina: "dashboard", marca: "Sua marca", larg: 390, alt: 800 },
  { nome: "celular-assistente", nicho: "clinicas", pagina: "assistente", larg: 390, alt: 800, antes: async (C) => { await C.perguntar("Quem vem hoje?"); } },
  { nome: "celular-chat", nicho: "clinicas", pagina: "whatsapp", larg: 390, alt: 800 },
];

/* o que falta no banco dos vídeos para estas páginas terem o que mostrar: a cor da marca (o dourado da VCA), anúncios, postagens e despesas */
function completar(db) {
  const c = db.clients[0], C = { client_id: c.id }, d = (n) => { const x = new Date(HORA("clinicas") + n * 864e5); return x.toISOString().slice(0, 10); }; let k = 0; const id = () => "foto-" + (++k), r = (a, b, i) => a + ((i * 7919) % 97) / 97 * (b - a);
  c.primary_color = "#B0832A"; c.exemplo = true;
  if (c.slug === "cantina-modelo") {   // clientes com conta a prazo: nomes e telefones inventados
    const q = (dias) => new Date(HORA("restaurantes") - dias * 864e5).toISOString();
    [["Loja Central Calçados", "lojista", 10, 3000, "(11) 90000-0221", [[21, 1180.4], [12, 742.9], [3, 306.07]]], ["Mercado Bom Preço", "lojista", 25, 1500, "(11) 90000-0334", [[29, 611.2], [9, 762.81]]], ["Clínica Sorriso", "empresa", 15, 2000, "(11) 90000-0440", [[18, 352.82]]], ["Carla Mendes", "pessoa", null, null, "(11) 90000-0321", [[9, 319.6]]]]
      .forEach(([nome, tipo, dia_acerto, limite, telefone, vendas]) => { const cid = id(); db.rest_clientes.push({ id: cid, ...C, nome, tipo, dia_acerto, limite, telefone, ativo: true, origem: "manual", criado_em: q(90) });
        vendas.forEach(([n, valor]) => db.rest_pagamentos.push({ id: id(), ...C, atendimento_id: null, forma: "prazo", valor, troco: 0, criado_em: q(n), cliente_id: cid, cliente_nome: nome })); });
  }
  if (c.slug !== "bella-vita") return;
  c.ajustes = { paginas: [{ id: "social", on: true }] }; db["rpc:client_instagram_status"] = { conectado: true, username: "clinicabellavita" };
  db.ad_metrics = []; db.ad_campaigns = []; const CAMP = [["facebook", "Limpeza de pele, primeira visita", 34, 4], ["facebook", "Avaliação com a nutricionista", 21, 2], ["google", "Dermatologista perto de mim", 27, 3], ["facebook", "Peeling de inverno", 15, 1]];
  for (let n = -60; n <= 0; n++) { const por = {}; CAMP.forEach(([p, nome, g, l], i) => { const spend = +r(g * .7, g * 1.25, n + 70 + i * 9).toFixed(2), leads = Math.max(0, Math.round(r(l * .4, l * 1.4, n + 61 + i * 5))); db.ad_campaigns.push({ id: id(), ...C, platform: p, campaign_id: "c" + i, campaign_name: nome, status: "ACTIVE", date: d(n), spend, leads, clicks: Math.round(spend * 1.4), impressions: Math.round(spend * 62) }); const t = por[p] || (por[p] = { spend: 0, leads: 0, clicks: 0, impressions: 0 }); t.spend += spend; t.leads += leads; t.clicks += Math.round(spend * 1.4); t.impressions += Math.round(spend * 62); });
    for (const p in por) db.ad_metrics.push({ id: id(), ...C, platform: p, date: d(n), ...por[p], reach: por[p].impressions * .8 }); }
  [["Aluguel", "Estrutura", 3800, 5], ["Energia e internet", "Estrutura", 640, 8], ["Produtos e descartáveis", "Materiais", 1920, 9], ["Anúncios", "Marketing", 1450, 10], ["Contador", "Serviços", 690, 12]].forEach(([desc, cat, v, dia]) => { for (let m = 0; m < 4; m++) { const x = new Date(HORA("clinicas")); x.setDate(dia); x.setMonth(x.getMonth() - m); db.financial_records.push({ id: id(), ...C, type: "expense", patient: desc, description: desc, category: cat, service: cat, amount: v, pay_method: "Pix", installments: 1, status_label: "Pago", date: x.toISOString().slice(0, 10) }); } });
  const POST = [["Carrossel", "5 cuidados com a pele no verão", 1, "18:30"], ["Story", "Bastidores da sala nova", 0, "11:00"], ["Reels", "Como é a primeira consulta", 2, "12:00"], ["Story", "Pergunta da semana", 1, "11:00"], ["Carrossel", "O que comer antes do exame", 4, "18:30"], ["Feed", "Equipe completa na recepção", 5, "18:30"], ["Reels", "Três mitos sobre o peeling", 6, "12:00"], ["Story", "Agenda aberta de janeiro", 3, "11:00"]];
  // capa de exemplo de cada postagem: só o título sobre um degradê
  const capa = (t, i) => { const [a, b] = [["#EBD08C", "#C2912C"], ["#FBF3DC", "#E3C069"], ["#2A2312", "#8A6A1C"], ["#F3DFA6", "#CA9E35"]][i % 4], esc = i % 4 === 2, l = []; texto(t).split(" ").forEach((p) => { if (l.length && (l[l.length - 1] + " " + p).length < 13) l[l.length - 1] += " " + p; else l.push(p); });
    return "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="400" height="500" fill="url(#g)"/><circle cx="330" cy="90" r="120" fill="#fff" opacity=".12"/>' + l.map((x, j) => '<text x="34" y="' + (466 - (l.length - 1 - j) * 48) + '" font-family="Segoe UI,Arial" font-weight="700" font-size="42" fill="' + (esc ? "#FFE9C2" : "#22160A") + '">' + x + "</text>").join("") + "</svg>"); };
  db.content_calendar = POST.map(([format, title, n, h], i) => ({ capa_url: capa(title, i),  id: id(), ...C, kind: "conteudo", status: n === 0 ? "publicado" : "agendado", format, title, canal: "Instagram", legenda: "", event_date: d(n), event_time: h + ":00", created_at: new Date().toISOString() }));
}

const TIPO = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".gif": "image/gif", ".json": "application/json", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };

async function umNicho(nav, nicho, lista, { pasta = SAIDA, preparar } = {}) {
  const db = montar(nicho); completar(db); if (preparar) preparar(db); const cli = db.clients[0], NOME = cli.name, DESVIO = HORA(nicho) - Date.now();
  const consulta = (caminho) => {
    const [tab, q] = caminho.split("?"); let l = (db[tab] || []).slice(); const u = new URLSearchParams(q || "");
    for (const [k, v] of u) { const m = /^(eq|gte|lte|gt|lt)\.(.*)$/.exec(v); if (!m || ["select", "order", "limit", "offset"].includes(k)) continue; const [, op, x] = m;
      l = l.filter((r) => { const y = r[k]; return op === "eq" ? String(y) === x : y != null && (op === "gte" ? String(y) >= x : op === "lte" ? String(y) <= x : op === "gt" ? String(y) > x : String(y) < x); }); }
    return l;
  };
  globalThis.fetch = async (u) => { const m = /\/rest\/v1\/(.*)$/.exec(String(u)); if (!m) throw new Error("rede bloqueada"); return new Response(JSON.stringify(consulta(decodeURI(m[1]))), { status: 200 }); };
  let motor = null;
  const responder = async (mensagens) => {
    if (!motor) { fs.writeFileSync(path.join(PAINEL, "api/package.json"), '{"type":"module"}'); const lingua = await import(pathToFileURL(path.join(PAINEL, "api/assistente/_lingua.js"))); lingua.fixarAgora(() => Date.now() + DESVIO); motor = await import(pathToFileURL(path.join(PAINEL, "api/assistente/_motor.js"))); }
    return motor.responderCliente(cli, mensagens, "owner");
  };
  const srv = http.createServer(async (q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (u === "/dados-de-exemplo.json") { r.writeHead(200, { "Content-Type": TIPO[".json"] }); return r.end(JSON.stringify(db)); }
    if (u === "/banco-falso.js") { r.writeHead(200, { "Content-Type": TIPO[".js"] }); return r.end(fs.readFileSync(path.join(__dirname, "banco-falso.js"))); }
    if (u === "/supabase-falso.js") { r.writeHead(200, { "Content-Type": TIPO[".js"] }); return r.end("export const createClient = () => window.__mockSupabase;"); }
    if (u === "/api/assistente/conversa") {
      let corpo = ""; for await (const x of q) corpo += x;
      r.writeHead(200, { "Content-Type": "application/x-ndjson; charset=utf-8" }); r.write(JSON.stringify({ tipo: "inicio", modo: "cliente", empresa: cli.name }) + "\n");
      try { const s = await responder(JSON.parse(corpo).mensagens.map((m) => ({ role: m.role, content: m.texto }))); r.write(JSON.stringify({ t: s.texto }) + "\n"); if (s.sugestoes && s.sugestoes.length) r.write(JSON.stringify({ tipo: "sugestoes", lista: s.sugestoes.slice(0, 4) }) + "\n"); }
      catch (e) { console.log("ERRO no assistente", e.message); }
      return r.end(JSON.stringify({ tipo: "fim", stop: "end_turn" }) + "\n");
    }
    const arq = path.join(PAINEL, u === "/" ? "index.html" : u);
    if (!arq.startsWith(PAINEL) || u.startsWith("/api") || u === "/sw.js" || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { r.writeHead(404); return r.end("{}"); }
    let b = fs.readFileSync(arq);
    if (u === "/") b = Buffer.from(String(b).replace(/"https:\/\/esm\.sh\/@supabase[^"]*"/, '"/supabase-falso.js"').replace(/<link rel="modulepreload" href="https:\/\/esm\.sh\/@supabase[^>]*>/, "").replace("<head>", '<head><script src="/banco-falso.js"></script>'));
    r.writeHead(200, { "Content-Type": TIPO[path.extname(arq)] || "application/octet-stream" }); r.end(b);
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); const base = "http://localhost:" + srv.address().port;
  try {
    for (const f of lista) {
      cli.name = f.marca || NOME;
      const pg = await nav.newPage(), erros = []; await pg.setViewport({ width: f.larg || 1440, height: f.alt || 900, deviceScaleFactor: f.dsf || 2, isMobile: (f.larg || 1440) < 800, hasTouch: (f.larg || 1440) < 800 });
      pg.on("pageerror", (e) => erros.push(e.message.slice(0, 120)));
      await pg.setRequestInterception(true);
      pg.on("request", (q) => { const u = q.url(); if (u.startsWith(base) || /^(data|blob):/.test(u) || (/^https:\/\/(esm\.sh|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//.test(u) && !/supabase/.test(u))) return q.continue(); q.abort(); });
      await pg.evaluateOnNewDocument((desvio) => {
        const D = Date; const N = function (...a) { return new.target ? (a.length ? new D(...a) : new D(D.now() + desvio)) : new D(D.now() + desvio).toString(); };
        N.prototype = D.prototype; N.now = () => D.now() + desvio; N.parse = D.parse; N.UTC = D.UTC; Object.defineProperty(N, "name", { value: "Date" }); window.Date = N;
        const si = window.setInterval.bind(window); window.setInterval = (fn, ms, ...a) => si(fn, ms >= 5000 && ms <= 20000 ? 450 : ms, ...a);
        for (const [k, v] of Object.entries({ aud_email: "pessoa@exemplo.test", vca_instalar_nunca: "1", vca_portal_tema: "claro" })) localStorage.setItem(k, v);
      }, DESVIO);
      await pg.goto(base + "/#/" + cli.slug + "/" + f.pagina, { waitUntil: "load" });
      await pg.waitForFunction(() => !document.getElementById("cf-boot") && document.querySelectorAll("aside button, nav button").length > 4, { timeout: 30000 }).catch(() => { throw new Error(f.nome + ": o painel não abriu. " + erros.join(" ; ")); });
      // a fonte do painel novo (Geist), para as fotos já nascerem com ela
      await pg.addStyleTag({ content: '@font-face{font-family:"Geist";src:url("data:font/woff2;base64,' + fs.readFileSync(path.join(RAIZ, "fontes/geist-latin.woff2")).toString("base64") + '") format("woff2");font-weight:100 900}*:not(svg):not(svg *){font-family:"Geist",sans-serif!important}' });
      await pg.evaluate(() => document.fonts.load('500 16px Geist').then(() => document.fonts.ready).then(() => 1));
      const calma = () => pg.waitForFunction(() => !document.querySelector(".esq,.esqueleto,[class*=esqueleto],[class*=skeleton]") && document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity && a.playState === "running").length === 0, { timeout: 7000, polling: 120 }).catch(() => {});
      const C = { pg, dorme, calma, db, cli,
        async foto(nome) { await calma(); await dorme(300); await pg.screenshot({ path: path.join(pasta, nome + ".png") }); },
        async conversa() { const P = db.__roteiro.conversa; await calma(); for (const x of P.falas.slice(1)) await pg.evaluate((x, P, cid) => window.__db.clinic_messages.push({ id: "ao-vivo-" + Math.random(), client_id: cid, contact: P.fone, contact_name: P.nome, direction: x[0] === "c" ? "in" : "out", body: x.slice(2), created_at: new Date().toISOString() }), x, P, cli.id), await dorme(500); await dorme(900); },
        async perguntar(t) { await pg.waitForSelector(".asp-caixa textarea"); await pg.click(".asp-caixa textarea"); await pg.keyboard.type(t); await pg.click(".asp-enviar"); await dorme(3500); } };
      if (f.marca) await pg.addStyleTag({ content: "aside button,aside a{pointer-events:none!important}" });   // o menu abre com o mouse, mas nenhum item fica realçado
      await calma(); if (f.antes) await f.antes(C); await calma(); await dorme(500);
      if (f.marca) await pg.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.nodeValue.trim() === "SU") w.currentNode.nodeValue = "SM"; });   // a sigla de "Sua marca"
      if (!f.semFoto) await pg.screenshot({ path: path.join(pasta, f.nome + ".png") });
      if (f.medir) fs.writeFileSync(path.join(pasta, f.nome + ".json"), JSON.stringify(await f.medir(C), null, 1));
      console.log(f.nome + " ok" + (erros.length ? " | erros: " + erros.slice(0, 2).join(" ; ") : "")); await pg.close();
    }
  } finally { srv.close(); srv.closeAllConnections && srv.closeAllConnections(); }
}

const abrir = () => p.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--force-color-profile=srgb", "--hide-scrollbars", "--mute-audio", "--lang=pt-BR"] }).then(traduzir);
module.exports = { umNicho, abrir, HORA };   // o fotos-filme.cjs usa as mesmas peças
if (require.main === module) (async () => {
  const nav = await abrir();
  try {
    const lista = FOTOS.filter((f) => !so.length || so.includes(f.nome));
    for (const n of [...new Set(lista.map((f) => f.nicho))]) await umNicho(nav, n, lista.filter((f) => f.nicho === n));
  } finally { await nav.close().catch(() => {}); relatorio(); }
})().catch((e) => { console.error("PAROU:", e.message); process.exitCode = 1; });
