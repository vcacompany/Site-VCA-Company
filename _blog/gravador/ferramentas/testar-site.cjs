/* Testa o site local (preview site-vca-local, porta 4696).
     node testar-site.cjs geral      todas as páginas do mapa do site: links, imagens, console, largura no celular, línguas, dados para o Google
     node testar-site.cjs tela       menus, tema, carrossel, vídeos, textos do painel, código de parceiro, sem JavaScript
     node testar-site.cjs filmes     só a escolha do vídeo (4K ou a menor) em cada aparelho; já faz parte do geral
     node testar-site.cjs conversa   a conversa com o assistente até marcar, nas três línguas, com erro no meio e com dúvidas
   Nada é enviado: o painel, o n8n e a contagem de visitas são barrados ou respondidos aqui mesmo. Só a leitura dos horários
   livres pode ir à agenda de verdade, com --agenda-real (é uma consulta, não marca nada). */
const p = require("puppeteer-core"), path = require("path"), fs = require("fs");
const BASE = "http://localhost:4696", SITE = "https://www.vcacompany.com", RAIZ = path.join(__dirname, "../../.."), OLHAR = process.env.FOTOS || path.join(__dirname, "../olhar/site");
const FORA = /dashboard\.vcacompany\.com|webbhook\.vcacompany\.com|googletagmanager|google-analytics|clarity\.ms|connect\.facebook|doubleclick/;
const modo = process.argv[2] || "geral", AGENDA_REAL = process.argv.includes("--agenda-real");
let falhas = 0, certos = 0; const ok = (c, t) => { if (c) { certos++; if (process.argv.includes("-v")) console.log("ok    " + t); } else { falhas++; console.log("FALHA " + t); } };
const navegador = () => p.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: "new", args: ["--no-first-run"], timeout: 120000 });
const abrir = async (b, rota, { w = 1440, h = 900, tema = "light", calmo = true, responder, js = true, antes } = {}) => {
  const pg = await b.newPage(), erros = [], pedidos = [];
  pg.on("console", (m) => m.type() === "error" && !FORA.test(m.text() + (m.location() || {}).url) && !/ERR_FAILED/.test(m.text()) && erros.push(m.text().slice(0, 200)));
  pg.on("pageerror", (e) => erros.push("JS: " + e.message));
  await pg.setRequestInterception(true);
  pg.on("request", (r) => { const u = r.url(); pedidos.push(r.method() + " " + u); const x = responder && responder(r); if (x === "passa") return r.continue(); if (x) return r.respond(x); FORA.test(u) ? r.abort() : r.continue(); });
  await pg.setJavaScriptEnabled(js); await pg.setViewport({ width: w, height: h, isMobile: w < 800, hasTouch: w < 800 });
  if (calmo) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await pg.evaluateOnNewDocument((t) => { try { localStorage.setItem("vca-theme", t); } catch (e) { } }, tema);
  if (antes) await pg.evaluateOnNewDocument(antes);
  const resp = await pg.goto(BASE + rota, { waitUntil: "load" });
  return { pg, erros, pedidos, status: resp.status() };
};
const emGrupos = async (lista, n, fazer) => { const fila = [...lista]; await Promise.all(Array.from({ length: n }, async () => { while (fila.length) await fazer(fila.shift()); })); };

/* ---------- todas as páginas ---------- */
async function geral() {
  const mapa = fs.readFileSync(path.join(RAIZ, "sitemap.xml"), "utf8"), rotas = [...mapa.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, "")), paginas = new Map(), links = new Map();
  ok(new Set(rotas).size === rotas.length, "mapa do site sem endereço repetido");
  const b = await navegador();
  await emGrupos([...rotas, "/nao-existe"], 4, async (rota) => {
    const { pg, erros, status } = await abrir(b, rota);
    const d = await pg.evaluate(() => ({
      lang: document.documentElement.lang, titulo: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content, h1: document.querySelectorAll("h1").length,
      canon: (document.querySelector('link[rel="canonical"]') || {}).href, alt: [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [l.hreflang, l.href]),
      links: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")), ids: [...document.querySelectorAll("[id]")].map((e) => e.id),
      semAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length, imgs: [...document.querySelectorAll("img[src], video[src], source[src], source[srcset], [poster], [data-poster]")].flatMap((e) => ["src", "srcset", "poster", "data-poster"].map((k) => e.getAttribute(k))).filter((u) => u && u[0] === "/"),
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { JSON.parse(s.textContent); return 1; } catch (e) { return 0; } }), texto: document.body.innerText, botoes: [...document.querySelectorAll("button, a")].filter((e) => !e.textContent.trim() && !e.getAttribute("aria-label") && !e.querySelector("img[alt]:not([alt=''])") && e.offsetParent).length,
      niveis: [...document.querySelectorAll("main h1, main h2, main h3")].map((h) => +h.tagName[1]), preco: JSON.stringify([...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent)).match(/"price/i),
    }));
    paginas.set(rota, d);
    const html = await pg.content(), velho = /.{0,30}\bvico\b.{0,30}/i.exec(html); ok(!velho, `${rota}: ainda tem o nome antigo: ${velho && velho[0]}`);
    if (rota !== "/revendedores") ok(await pg.evaluate((t) => { const a = document.querySelector(".assistente"), i = a && a.querySelector(".ft img"); return a && a.innerText.trim() === t && i && i.naturalWidth === 224 && getComputedStyle(i.parentNode).borderRadius === "50%" && a.querySelectorAll("img").length === 1; }, { en: "Talk to VCA", es: "Habla con VCA" }[(/^\/(en|es)(\/|$)/.exec(rota) || [])[1]] || "Fale com a VCA"), `${rota}: botão com a foto do João`);
    ok(status === (rota === "/nao-existe" ? 404 : 200), `${rota}: status ${status}`); ok(!erros.length || rota === "/nao-existe", `${rota}: console ${erros.join(" | ")}`);
    ok(d.h1 === 1, `${rota}: ${d.h1} h1`); ok(d.ld.every(Boolean), `${rota}: JSON-LD`); ok(!d.preco, `${rota}: preço em dado estruturado`); ok(!d.semAlt, `${rota}: ${d.semAlt} imagens sem alt`); ok(!d.botoes, `${rota}: ${d.botoes} botões sem nome`);
    ok(new Set(d.ids).size === d.ids.length, `${rota}: id repetido ${d.ids.filter((x, i) => d.ids.indexOf(x) !== i)}`);
    ok(d.niveis.every((n, i) => !i || n - d.niveis[i - 1] < 2), `${rota}: título pula de nível`);
    if (!/^\/blog/.test(rota)) ok(!/\b(agentes?( de ia)?|agents?)\b/i.test(d.texto.replace(/Muse[^\n]*/g, "").replace(/agente de IA que faz compras[^\n]*/g, "").replace(/agente de IA da Meta[^\n]*/gi, "")), `${rota}: ainda fala em agente: ${(d.texto.match(/.{0,30}\bagent(es?|s)?\b.{0,30}/i) || [])[0]}`);
    if (!/^\/blog\//.test(rota)) ok(!/[—–]|\bnuma?\b|claude/i.test(d.texto), `${rota}: palavra fora da regra: ${(d.texto.match(/.{20}([—–]|\bnuma?\b|claude).{20}/i) || [])[0]}`);
    if (rota !== "/nao-existe") { ok(d.canon === SITE + rota, `${rota}: canonical ${d.canon}`); ok(d.titulo.length <= 75 && d.desc.length >= 40 && d.desc.length <= 175, `${rota}: título ${d.titulo.length}, descrição ${d.desc.length}`); }
    const fora = /^\/(en|es)(\/|$)/.exec(rota), L = fora ? fora[1] : "pt-BR"; ok(d.lang === L, `${rota}: lang ${d.lang}`);
    for (const x of [...d.links, ...d.imgs]) if (/^[/#]/.test(x) && !/^\/\//.test(x)) { const u = x[0] === "#" ? rota + x : x; if (!links.has(u)) links.set(u, rota); }
    // celular e telas do meio, nos dois temas
    for (const [w, tema] of [[375, "light"], [320, "light"], [768, "light"], [1100, "dark"]]) {
      await pg.setViewport({ width: w, height: 800, isMobile: w < 700, hasTouch: w < 700 });
      const s = await pg.evaluate((t) => { if (t === "dark") document.documentElement.removeAttribute("data-theme"); return document.documentElement.scrollWidth; }, tema); ok(s <= w, `${rota}: em ${w} px a página tem ${s}`);
    }
    await pg.close();
  });
  for (const [rota, d] of paginas) for (const [l, h] of d.alt) {   // cada língua aponta de volta para as outras
    const r = h.replace(SITE, ""), o = paginas.get(r); ok(o && o.alt.some(([, x]) => x === SITE + rota), `${rota}: hreflang ${l} para ${r} sem volta`);
  }
  const vistos = new Map(); for (const [u, de] of links) { const [r, h] = u.split("#"), limpo = r.replace(/\?.*/, ""); if (!vistos.has(limpo)) vistos.set(limpo, (await fetch(BASE + limpo)).status); ok(vistos.get(limpo) === 200 || de === "/nao-existe", `link quebrado ${u} em ${de}`); if (h) { const d = paginas.get(limpo); ok(!d || d.ids.includes(h) || h === "conteudo", `âncora ${u} não existe (em ${de})`); } }
  const comRevenda = [...paginas].filter(([r, d]) => d.links.filter((x) => x === "/revendedores").length !== 1 && r !== "/revendedores").map(([r]) => r); ok(!comRevenda.length, "revendedores só no rodapé: " + comRevenda.slice(0, 5));
  // onda 11: artigos em três cartões do mesmo tamanho, na mesma linha; logos do rodapé parados; início sem a seção do sistema
  for (const [rota, w] of [["/", 1440], ["/en", 1440], ["/es", 820], ["/blog", 1440], ["/", 375], ["/blog", 375]]) {
    const { pg } = await abrir(b, rota, { w, calmo: false }); const r = await pg.evaluate(() => { const c = [...document.querySelectorAll(".posts .pt-c")].map((x) => x.getBoundingClientRect()), i = [...document.querySelectorAll(".posts .pt-img")].map((x) => x.getBoundingClientRect()), igual = (l, k) => l.every((x) => Math.abs(x[k] - l[0][k]) < 1); return { n: c.length, linha: ["top", "width", "height"].every((k) => igual(c, k)) && igual(i, "height"), lado: c[1].left > c[0].right, sis: !!document.querySelector("#sistema, .aparelhos"), logos: [...document.querySelectorAll(".pe-redes li, .pe-redes a, .pe-redes .marca, .pe-redes img")].every((x) => getComputedStyle(x).animationName === "none"), redes: document.querySelectorAll(".pe-redes a").length, sobra: document.documentElement.scrollWidth }; });
    ok(r.n === 3 && r.linha && r.lado, `${rota} em ${w}: três artigos iguais em uma linha ${JSON.stringify(r)}`); ok(r.redes === 3 && r.logos, `${rota} em ${w}: logos do rodapé parados`); ok(!r.sis && r.sobra <= w, `${rota} em ${w}: sem a seção do sistema e sem sobra para o lado`); await pg.close();
  }
  // os textos da conversa e a foto de quem atende
  for (const cod of ["pt", "en", "es"]) { const cru = fs.readFileSync(path.join(RAIZ, "chat", cod + ".json"), "utf8"), j = JSON.parse(cru); ok(!/\bvico\b/i.test(cru), `chat ${cod}: sem o nome antigo`); ok(!j.bonecos && fs.existsSync(path.join(RAIZ, j.foto.split("?")[0])), `chat ${cod}: a foto existe`); }
  for (const [rota, alt] of [["/", /braços cruzados/], ["/en", /arms crossed/], ["/es", /brazos cruzados/]]) {
    const { pg } = await abrir(b, rota, { calmo: false }); ok(await pg.evaluate(() => !document.querySelector('.bon, [src*="mascote"]')), `${rota}: sem o boneco`);
    await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(".fim-foto").scrollIntoView({ block: "center" }); }); const g = await pg.waitForFunction(() => { const i = document.querySelector(".fim-foto img"); return i.complete && i.naturalWidth > 600 && getComputedStyle(i).opacity === "1" && getComputedStyle(i).transform === "none"; }, { timeout: 8000 }).then(() => true, () => false);
    const r = await pg.evaluate(() => { const i = document.querySelector(".fim-foto img"), c = i.getBoundingClientRect(), q = document.querySelector(".fim-b").getBoundingClientRect(); return { n: document.querySelectorAll(".fim-foto").length, alt: i.alt, larg: Math.round(c.width), chao: Math.round(q.bottom - c.bottom), so: getComputedStyle(document.querySelector(".assistente")).visibility === "hidden" }; }); ok(g && r.n === 1 && alt.test(r.alt) && r.larg > 300 && r.chao === 0 && r.so, `${rota}: a foto do especialista aparece uma vez, no chão do cartão, sem o botão da conversa por cima ${JSON.stringify(r)}`); await pg.close();
  }
  await filmes();
  console.log(`${paginas.size} páginas, ${links.size} endereços internos conferidos`); await b.close();
}

/* ---------- os filmes: que arquivo cada aparelho recebe ----------
   A escolha é testada com um par 4K de mentira na página (os arquivos pedidos são respondidos aqui, com o vídeo de hoje). */
async function filmes() {
  const { fichaDoMp4, codecDoWebm } = await import("../../video.mjs"), mid = (n) => path.join(RAIZ, "midia", n), f = fichaDoMp4(mid("geral.mp4")); ok(f && f.w / f.h > 1.77 && f.w >= 1920 && f.fps === 60 && /^avc1\.[0-9A-F]{6}$/.test(f.codec) && /^(vp09|av01)\./.test(codecDoWebm(mid("geral.webm"))), "ficha do vídeo lida do arquivo " + JSON.stringify(f));
  const html = await (await fetch(BASE + "/")).text(), tira = (t) => JSON.parse(t.replace(/&quot;/g, '"').replace(/&amp;/g, "&")), RE = /data-fontes="([^"]+)"/;
  for (const rota of ["/", "/solucoes", "/sistema-para-restaurantes"]) for (const [, j] of (await (await fetch(BASE + rota)).text()).matchAll(new RegExp(RE, "g"))) tira(j).forEach((g) => { const id = /midia\/(.+)\.webm/.exec(g.n[0].u)[1], par = fs.existsSync(mid(id + "-4k.mp4")); ok([...g.n, ...(g.k ? g.k.f : [])].every((x) => fs.existsSync(path.join(RAIZ, x.u.split("?")[0]))) && !!g.k === par && (!g.k || (g.k.w >= 2160 && g.k.q > 0 && g.k.f.every((x) => /codecs="(av01|vp09|avc1)/.test(x.t) && x.b > 1e5))), `${rota}: ${id} com os arquivos certos${par ? ", em 4K" : ""}`); });
  const falso = tira(RE.exec(html)[1]).map((g, i) => ({ n: g.n, k: { w: i ? 2160 : 3840, h: i ? 2700 : 2160, q: 60, f: [{ u: i ? "/midia/geral-alto-4k.webm" : "/midia/geral-4k.webm", t: 'video/webm; codecs="av01.0.13M.08"', b: 2e7 }, { u: i ? "/midia/geral-alto-4k.mp4" : "/midia/geral-4k.mp4", t: 'video/mp4; codecs="avc1.640034"', b: 4e7 }] } }));
  const pagina = html.replace(RE, () => 'data-fontes="' + JSON.stringify(falso).replace(/"/g, "&quot;") + '"'), sabe = (av1, h264) => `Object.defineProperty(navigator, "mediaCapabilities", { value: { decodingInfo: async (c) => { const r = /av01/.test(c.video.contentType) ? ${JSON.stringify(av1)} : ${JSON.stringify(h264)}; if (!(c.video.width && c.video.bitrate && c.video.framerate)) throw new Error("faltou medida"); return r; } } });`, rede = (o) => `Object.defineProperty(navigator, "connection", { value: ${JSON.stringify(o)} });`;
  const BOM = { supported: true, smooth: true, powerEfficient: true }, PESA = { supported: true, smooth: true, powerEfficient: false }, NAO = { supported: true, smooth: false, powerEfficient: false }, G4 = rede({ effectiveType: "4g", saveData: false });
  await emGrupos([["toca tudo: 4K em AV1", G4 + sabe(BOM, BOM), /geral-4k\.webm/], ["AV1 pesado: 4K em H.264", G4 + sabe(PESA, BOM), /geral-4k\.mp4/], ["nada liso em 4K: a menor", G4 + sabe(NAO, NAO), /geral\.webm/, true], ["conexão 3g: a menor", rede({ effectiveType: "3g", saveData: false }) + sabe(BOM, BOM), /geral\.webm/, true], ["sem mediaCapabilities: 4K", G4 + 'Object.defineProperty(navigator, "mediaCapabilities", { value: undefined });', /geral-4k\.webm/], ["celular: 4K em pé", G4 + sabe(BOM, BOM), /geral-alto-4k\.webm/, false, 375], ["economia de dados: só no clique, e a menor", rede({ effectiveType: "4g", saveData: true }) + sabe(BOM, BOM), /geral\.webm/, true, 1440, true]], 2, async ([nome, antes, certo, so1080, w = 1440, clique]) => {
    const b = await navegador(), { pg } = await abrir(b, "/", { w, h: 800, calmo: false, antes,   // um navegador por caso: aba de trás não desenha e o filme não saberia que apareceu
      responder: (r) => r.url() === BASE + "/" ? { status: 200, contentType: "text/html; charset=utf-8", body: pagina } : /-4k\./.test(r.url()) ? { status: 200, contentType: /webm$/.test(r.url()) ? "video/webm" : "video/mp4", body: fs.readFileSync(mid(new URL(r.url()).pathname.split("/").pop().replace("-4k", ""))) } : null });
    const lista = () => pg.evaluate(() => [...document.querySelectorAll(".filme source[type]")].filter((s) => s.parentNode.tagName === "VIDEO").map((s) => s.getAttribute("src"))); await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(".filme").scrollIntoView({ block: "center" }); });
    if (clique) { await new Promise((k) => setTimeout(k, 600)); ok(!(await lista()).length, "filme: " + nome + " (nada baixa sozinho)"); await pg.evaluate(() => document.querySelector(".filme-q").click()); }
    const tocou = await pg.waitForFunction(() => document.querySelector(".filme video").currentTime > 0, { timeout: 40000 }).then(() => true, () => false), l = await lista(), usada = await pg.evaluate(() => document.querySelector(".filme video").currentSrc); ok(tocou && certo.test(l[0]) && usada.includes(l[0]) && (!so1080 || !l.some((u) => /-4k/.test(u))), `filme: ${nome} ${l[0]}`);
    await pg.setViewport({ width: w < 800 ? 780 : 600, height: 800, isMobile: w < 800, hasTouch: w < 800 });   // o mesmo modo de antes: trocar o modo recarrega a página await pg.evaluate(() => { scrollTo(0, 3000); scrollTo(0, 0); }); ok(JSON.stringify(await lista()) === JSON.stringify(l) && usada === await pg.evaluate(() => document.querySelector(".filme video").currentSrc), `filme: ${nome}, sem trocar no meio`); ok(await pg.evaluate(() => performance.getEntriesByType("resource").filter((r) => /\.(webm|mp4)/.test(r.name)).every((r) => r.startTime >= performance.getEntriesByType("navigation")[0].loadEventStart)), `filme: ${nome}, só depois que a página abre`); await b.close();
  });
}

/* ---------- peças da tela ---------- */
async function tela() {
  const b = await navegador(), espera = (ms) => new Promise((k) => setTimeout(k, ms));
  { const { pg, erros, pedidos } = await abrir(b, "/", { calmo: false, responder: (r) => /api\/site\/conteudo/.test(r.url()) ? { status: 200, contentType: "application/json", body: "{}" } : null });
    const e = (f, ...a) => pg.evaluate(f, ...a);
    ok(await e(() => performance.getEntriesByType("resource").filter((r) => /\.(webm|mp4)/.test(r.name)).every((r) => r.startTime >= performance.getEntriesByType("navigation")[0].loadEventStart)), "nenhum vídeo baixa antes de a página abrir"); ok(!pedidos.some((u) => /agente\.js|chat\/pt/.test(u)), "a conversa só carrega no clique"); ok(!pedidos.some((u) => /fonts\.g/.test(u)), "nada do Google Fonts");
    ok(await e(() => document.fonts.check('16px "Geist"') && getComputedStyle(document.body).fontFamily.includes("Geist")), "fonte Geist carregada");
    const ate = (f) => pg.waitForFunction(f, { timeout: 8000 }).then(() => true, () => false);   // espera a condição, sem tempo fixo
    const DEG = "linear-gradient(90deg, rgb(211, 174, 88) 0%, rgb(215, 182, 102) 50%, rgb(225, 200, 140) 75%, rgb(226, 203, 146) 100%)";
    ok(await e((DEG) => [...document.querySelectorAll(".bt, .assistente, .blog-filtro")].every((x) => { const c = getComputedStyle(x); return c.backgroundImage === (x.matches(".bt-p") ? DEG : "none") && !/inset/.test(c.boxShadow) && (!x.matches(".bt-p") || (c.boxShadow === "none" && c.color === "rgb(63, 52, 32)")); }), DEG), "botão principal com o degradê do João e letra escura macia, sem brilho; os outros sem degradê");
    await e(() => scrollTo({ top: 900, behavior: "instant" })); await espera(400);
    ok(await e(() => { const t = document.querySelector(".topo"), c = getComputedStyle(t), f = getComputedStyle(t, "::before"), l = t.querySelector(".logo").getBoundingClientRect(), n = t.querySelector(".topo-nav").getBoundingClientRect(); return c.borderBottomWidth === "0px" && c.boxShadow === "none" && /[/,] ?0?\.\d+\)$/.test(f.backgroundColor) && f.maskImage === "none" && /blur\(2\dpx\)/.test(f.backdropFilter) && Math.abs(parseFloat(f.height) - t.offsetHeight) < 1 && n.left - l.right > 0 && n.left - l.right < 60; }), "cabeçalho sem linha, branco meio transparente, com desfoque por igual e com o menu logo depois do logo");
    ok(await e(() => [".assistente", ".mn-caixa"].every((s) => { const c = getComputedStyle(document.querySelector(s)); return c.borderTopWidth === "0px" && c.boxShadow !== "none"; })), "botão do assistente e menus sem linha, com sombra");
    await e(() => scrollTo({ top: 0, behavior: "instant" })); await espera(200);
    const giro = () => e(() => +getComputedStyle(document.querySelector(".filme-q")).getPropertyValue("--k")), inclina = await ate(() => +getComputedStyle(document.querySelector(".filme-q")).getPropertyValue("--k") < .6), k0 = await giro(); await e(() => scrollTo({ top: 620, behavior: "instant" })); const reto = await ate(() => +getComputedStyle(document.querySelector(".filme-q")).getPropertyValue("--k") === 1), k1 = await giro();
    ok(inclina && reto, "o filme entra inclinado e endireita ao descer: " + k0 + " e " + k1); await e(() => scrollTo({ top: 0, behavior: "instant" })); await espera(200);
    await pg.hover(".topo .mn > button"); await espera(300); ok(await e(() => document.querySelector(".topo .mn").classList.contains("aberto")), "menu Automações abre com o mouse");
    await pg.click(".topo .mn > button"); ok(await e(() => document.querySelector(".topo .mn").classList.contains("aberto")), "clicar com o mouse em cima não fecha");
    await pg.keyboard.press("Escape"); ok(await e(() => !document.querySelector(".topo .mn").classList.contains("aberto")), "Esc fecha o menu");
    await pg.mouse.move(5, 500); await e(() => document.querySelector(".topo .tema").click()); ok(await e(() => !document.documentElement.hasAttribute("data-theme") && localStorage["vca-theme"] === "dark" && document.querySelector('meta[name="theme-color"]').content === "#0D0C0A"), "botão de tema escurece e guarda");
    const x = await e(async () => { const t = document.getElementById("deps"), s = document.querySelectorAll('[data-setas="deps"] button'); const a = [s[0].disabled, t.scrollLeft]; s[1].click(); for (const fim = Date.now() + 8000; (t.scrollLeft <= 300 || s[0].disabled) && Date.now() < fim;) await new Promise((k) => setTimeout(k, 50)); return [...a, s[0].disabled, t.scrollLeft]; });
    ok(x[0] && !x[2] && x[3] > 300, "carrossel anda com a seta " + x);
    await e(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(".filme").scrollIntoView({ block: "center" }); }); ok(await ate(() => { const v = document.querySelector(".filme video"); return !v.paused && v.currentTime > 0 && document.querySelector(".filme").classList.contains("tocou") && /\/geral(-4k)?\.(webm|mp4)/.test(v.currentSrc) && v.videoWidth >= 1920; }), "o filme deitado toca ao aparecer");
    await pg.hover(".filme-q"); await espera(300); await pg.click(".filme-q"); await espera(200); ok(await e(() => { const s = getComputedStyle(document.querySelector(".filme-pausa")); return s.opacity === "0" && s.pointerEvents === "none" && !document.querySelector(".filme video").paused; }), "filme sem botão de pausa à vista, e o clique não para o filme");
    await e(() => document.querySelector(".filme-pausa").click()); ok(await e(() => document.querySelector(".filme video").paused && /Tocar/.test(document.querySelector(".filme-pausa").getAttribute("aria-label"))), "pelo teclado ainda dá para pausar"); await pg.click(".filme-q"); ok(await ate(() => !document.querySelector(".filme video").paused), "filme parado começa com um toque"); await pg.mouse.move(2, 2);
    await e(() => document.querySelector("#metodo, .triangulo").scrollIntoView({ block: "center" })); ok(await ate(() => document.querySelector(".filme video").paused), "o filme para fora da tela");
    ok(await e(() => { const f = document.querySelector(".fila-c"), [a, b] = f.children, n = getComputedStyle(f).animationName; return n === "fila" && a.children.length === 12 && b.getAttribute("aria-hidden") === "true" && Math.abs(a.offsetWidth - b.offsetWidth) < 1 && !document.querySelector("#videos, .demo, .rede"); }), "integrações em uma fileira só, que se repete sem corte");
    await e(() => document.querySelector(".pe-redes").scrollIntoView({ block: "center" })); ok(await ate(() => { const l = [...document.querySelectorAll(".pe-redes li")]; return l.length === 3 && l.every((x) => getComputedStyle(x).opacity === "1" && x.querySelector("img").naturalWidth > 0 && getComputedStyle(x.querySelector("a")).borderTopWidth === "0px" && getComputedStyle(x.querySelector(".marca")).animationName === "none") && /^https:\/\/www\.linkedin\.com\/company\/vca-company$/.test(l[2].querySelector("a").href); }), "rodapé com os logos do WhatsApp, do Instagram e do LinkedIn, parados e sem linha em volta");
    ok(await e(() => document.querySelectorAll(".dep").length >= 6 && [...document.querySelectorAll(".dep")].every((d) => /exemplo/i.test(d.innerText))), "todo cartão de depoimento tem a marca Exemplo");
    await e(() => document.querySelector(".au").scrollIntoView({ block: "center" })); await pg.waitForFunction(() => document.querySelectorAll(".au-item")[1].classList.contains("on"), { timeout: 9000 }).then(() => ok(true, "as automações passam sozinhas"), () => ok(false, "as automações passam sozinhas"));
    await pg.click("#au-bt-financeiro"); ok(await e(() => { const on = [...document.querySelectorAll(".au-item.on")]; return on.length === 1 && on[0].querySelector("#au-bt-financeiro") && document.querySelector("#au-bt-financeiro").getAttribute("aria-expanded") === "true"; }), "clicar em uma automação abre só ela");
    ok(await ate(() => { const t = document.querySelector(".au-item.on .au-tela"), i = [...t.querySelectorAll("img")]; return getComputedStyle(t).opacity === "1" && i.length === 2 && i.every((x) => x.complete && x.naturalWidth) && i.reduce((a, x) => a + x.offsetHeight, 0) <= t.clientHeight; }), "a tela da automação aparece inteira");
    await e(() => document.querySelector(".triangulo").scrollIntoView({ block: "center" })); const tr = () => e(() => getComputedStyle(document.querySelector(".tri-luz")).strokeDashoffset); const t1 = await tr(); await espera(400); ok(t1 !== await tr(), "o triângulo está em movimento");
    ok(await ate(() => { const c = document.querySelector(".pontos"); return c.width > 300 && c.getContext("2d").getImageData(0, 0, c.width, c.height).data.some((v) => v); }), "os pontos dourados estão desenhados");
    ok(!erros.length, "console limpo: " + erros); await pg.close(); }
  { const { pg } = await abrir(b, "/?parceiro=Teste-123", { antes: () => localStorage.setItem("vca-site-textos", JSON.stringify({ "hero.titulo": "Título do painel", "final.botao": "Botão do painel", "hero.botao2": "", "rodape.linkedin": "https://www.linkedin.com/company/exemplo" })) });
    const t = await pg.evaluate(() => ({ h: document.querySelector("h1").innerText, b: document.querySelector(".fim .bt").innerText, s: document.querySelector(".hero-bts .seta").innerText, p: window.vcaParceiro, w: document.querySelector('.pe a[href*="wa.me"]').href, li: document.querySelector("[data-linkedin]").href })); ok(t.li === "https://www.linkedin.com/company/exemplo", "link do LinkedIn do painel entra no rodapé");
    ok(/Título do painel/.test(t.h) && /Botão do painel/.test(t.b) && t.s.length > 5, "texto do painel entra na página, e vazio não apaga"); ok(t.p === "teste-123" && /teste-123/.test(t.w), "código de parceiro guardado e no link do WhatsApp"); await pg.close(); }
  { const { pg } = await abrir(b, "/", { w: 375, h: 812 }); await pg.click(".abre-menu"); ok(await pg.evaluate(() => !document.getElementById("gaveta").hidden && document.activeElement.className.includes("fecha-menu")), "menu do celular abre com o foco dentro");
    ok(await pg.evaluate(() => document.querySelectorAll(".gaveta-linguas a").length === 3 && document.querySelector('.gaveta-bts a[href="https://dashboard.vcacompany.com/"]')), "línguas e Login no menu do celular"); await pg.keyboard.press("Escape"); ok(await pg.evaluate(() => document.getElementById("gaveta").hidden), "Esc fecha"); await pg.close(); }
  { const { pg } = await abrir(b, "/", { w: 375, h: 812, calmo: false }); await pg.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(".filme").scrollIntoView({ block: "center" }); }); ok(await pg.waitForFunction(() => { const v = document.querySelector(".filme video"); return v.currentTime > 0 && /\/geral-alto(-4k)?\./.test(v.currentSrc) && /geral-alto\.webp/.test(document.querySelector(".filme img").currentSrc); }, { timeout: 10000 }).then(() => true, () => false), "no celular toca o filme em pé"); await pg.close(); }
  { const { pg } = await abrir(b, "/", { js: false }); const t = await pg.$eval(".hero .bt-p", (a) => a.href).catch(() => ""); const v = await pg.$$eval(".rv", (l) => l.every((a) => getComputedStyle(a).opacity === "1") ? "1" : "0"); ok(/wa\.me\/5512974030135/.test(t), "sem JavaScript, o botão principal leva ao WhatsApp"); ok(v === "1", "sem JavaScript, nada fica escondido"); await pg.close(); }
  { const { pg, erros } = await abrir(b, "/", { calmo: false }); await pg.click(".assistente"); await pg.waitForSelector(".vc-pontos", { timeout: 15000 }); await pg.waitForSelector(".vc-op", { timeout: 20000 }); ok(await pg.evaluate(() => document.querySelectorAll(".vc-m p").length === 2 && !document.querySelector(".vc-pontos")) && !erros.length, "com animação, o assistente mostra que está escrevendo e depois fala"); await pg.close(); }
  { const { pg } = await abrir(b, "/sobre-nos", { calmo: false }); await pg.click(".sb-video button"); await pg.waitForFunction(() => document.querySelector(".sb-video video").currentTime > 0, { timeout: 8000 }).then(() => ok(true, "vídeo do Sobre nós toca"), () => ok(false, "vídeo do Sobre nós toca")); await pg.close(); }
  { const { pg } = await abrir(b, "/blog"); const n = await pg.evaluate(() => { const f = [...document.querySelectorAll(".blog-filtro")].find((x) => x.dataset.filtro === "clinicas"); f.click(); const c = [...document.querySelectorAll(".blog-grid-lista .blog-card")].filter((x) => !x.hidden); const r = [c.length, c.every((x) => x.dataset.cat === "clinicas"), document.querySelector(".blog-destaques").hidden]; document.querySelector(".blog-filtro").click(); return [...r, document.querySelectorAll(".blog-grid-lista .blog-card[hidden]").length, !document.querySelector(".blog-destaques").hidden]; }); ok(n[0] && n[1] && n[2] && n[3] === 3 && n[4], "filtro do blog " + n);
    const art = await pg.evaluate(() => document.querySelector(".blog-destaques a").href.replace(location.origin, "")); await pg.close(); const { pg: a, erros } = await abrir(b, art, { calmo: false }); await a.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.querySelectorAll(".indice a")[2].click(); });
    ok(await a.waitForFunction(() => document.querySelectorAll(".indice a")[2].getAttribute("aria-current") === "true" && +getComputedStyle(document.querySelector(".indice ol")).getPropertyValue("--p") > 0 && document.querySelector(".art-lado").getBoundingClientRect().top > 60, { timeout: 5000 }).then(() => true, () => false) && !erros.length, "artigo: o índice acompanha a leitura " + erros); await a.close();
    const c = await abrir(b, art, { w: 375, h: 812 }); ok(await c.pg.evaluate(() => !document.querySelector(".indice").open && document.querySelector(".art-lado").getBoundingClientRect().bottom <= document.querySelector(".post-corpo").getBoundingClientRect().top + 1), "artigo no celular: índice fechado em cima do texto"); await c.pg.close(); }
  { const { pg } = await abrir(b, "/revendedores"); ok(await pg.evaluate(() => !document.querySelector("[data-conversa]:not(.topo *, .gaveta *)") && document.querySelector('[data-cta="revenda"]')), "revenda tem o próprio contato"); await pg.click(".rv-play"); await pg.waitForFunction(() => document.querySelector(".rv-video video").currentTime > 0, { timeout: 8000 }).then(() => ok(true, "vídeo da revenda toca"), () => ok(false, "vídeo da revenda toca")); await pg.close(); }
  await b.close();
}

/* ---------- a conversa com o assistente ---------- */
const DIAS = [0, 1, 2].map((i) => { const d = new Date(Date.now() + (i + 2) * 864e5).toISOString().slice(0, 10); return { data: d, rotulo: d, horarios: ["09:00", "10:30", "15:00"] }; });
const PESSOA = { pt: ["Marina Teste", "Empresa de Teste", "11 98765-4321", "teste@example.com", "quanto tempo demora?", "Fale com o assistente"], en: ["Marina Teste", "Test Dental Clinic", "+1 415 555 0132", "test@example.com", "how long does it take?", ""], es: ["Marina Teste", "Empresa de Prueba", "+34 612 345 678", "prueba@example.com", "¿cuánto cuesta?", ""] };
async function conversa(cod, w) {
  const b = await navegador(), C = JSON.parse(fs.readFileSync(path.join(RAIZ, "chat", cod + ".json"), "utf8")), P = PESSOA[cod], n = `conversa ${cod} ${w}`; let envios = [], falhou = false;
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" }, json = (o, status = 200) => ({ status, headers: cors, contentType: "application/json", body: JSON.stringify(o) });
  const { pg, erros } = await abrir(b, cod === "pt" ? "/" : "/" + cod, { w, h: w < 800 ? 812 : 900, responder: (r) => {
    const u = r.url(); if (!/webbhook/.test(u)) return null; if (r.method() === "OPTIONS") return { status: 204, headers: cors };
    if (/vca-agenda-horarios/.test(u)) return AGENDA_REAL ? "passa" : json({ dias: DIAS });
    if (/vca-agenda-marcar/.test(u)) { envios.push(JSON.parse(r.postData())); if (!falhou) { falhou = true; return json({ ok: false, erro: "Esse horário acabou de ser ocupado." }); } return json({ ok: true, meet: "https://meet.google.com/teste" }); }   // nunca chega ao n8n
    return { status: 500, headers: cors };
  } });
  await pg.evaluate(() => { window.__conta = []; window.vcaSite = (a, b) => window.__conta.push([a, b]); });
  const foto = (x) => pg.screenshot({ path: path.join(OLHAR, `conversa-${cod}-${w}-${x}.png`) }), ops = () => pg.evaluate(() => [...document.querySelectorAll(".vc-op")].map((o) => o.textContent)), ultima = () => pg.evaluate(() => [...document.querySelectorAll(".vc-m > p")].slice(-1)[0].textContent);
  const cartao = () => pg.evaluate(() => [...document.querySelectorAll(".vc-cartao")].slice(-1)[0].innerText), recusa = async (v, o) => { await escreve(v); ok(await pg.evaluate(() => document.querySelector(".vc-erro").textContent.length > 5 && document.querySelector("#vc-campo").getAttribute("aria-invalid") === "true"), n + ": " + o); await pg.evaluate(() => { document.querySelector("#vc-campo").value = ""; }); };
  const temOp = (t) => pg.waitForFunction((x) => !document.querySelector(".vc.escrevendo") && [...document.querySelectorAll(".vc-op")].some((o) => o.textContent === x && o.offsetParent), { timeout: 20000 }, t);
  const clica = async (t) => { await temOp(t); await pg.evaluate((x) => [...document.querySelectorAll(".vc-op")].find((o) => o.textContent === x).click(), t); };
  const rotulo = (t) => pg.waitForFunction((x) => !document.querySelector(".vc.escrevendo") && document.querySelector(".vc-form")?.hidden === false && document.querySelector(".vc-form label").textContent === x && document.querySelector(".vc-op"), { timeout: 20000 }, t);
  const escreve = async (t) => { await pg.click("#vc-campo"); await pg.type("#vc-campo", t); await pg.keyboard.press("Enter"); };
  await pg.click(".assistente"); await rotulo(C.nome_rot); await foto("1-ola"); ok((await pg.evaluate(() => document.querySelector(".vc-msgs").innerText)).includes(C.ola[0]), n + ": o assistente se apresenta");
  await escreve(P[4]); await temOp(C.seguir); const r = await ultima(); ok(C.duvidas.some((d) => d[2] === r), n + ": dúvida respondida: " + r.slice(0, 50)); await foto("2-duvida"); await clica(C.seguir); await rotulo(C.nome_rot);
  await escreve("1"); ok(await pg.evaluate(() => document.querySelector(".vc-erro").textContent.length > 5), n + ": nome inválido avisa"); await pg.evaluate(() => { document.querySelector("#vc-campo").value = ""; });
  // a empresa: pelo @ (português), pelo nome (inglês) ou sem Instagram (espanhol)
  await escreve(P[0]); await rotulo(C.insta_rot); ok((await ops()).filter((x) => [C.insta_nome, C.insta_nao].includes(x)).length === 2, n + ": dois outros caminhos para o @");
  if (cod === "pt") {
    await recusa("bella vita", "@ com espaço avisa"); await escreve("https://www.instagram.com/Barbearia.Central/?hl=pt"); await temOp(C.insta_sim); ok(/@barbearia\.central/.test(await cartao()) && !/encontr|verific|achei/i.test(await cartao() + await ultima()), n + ": mostra o @ digitado, sem dizer que encontrou o perfil"); await foto("3-insta");
    await clica(C.insta_outro); await rotulo(C.insta_rot); ok(await pg.evaluate(() => document.querySelector("#vc-campo").value === "@barbearia.central"), n + ": o @ volta para corrigir"); await pg.evaluate(() => { document.querySelector("#vc-campo").value = ""; }); await escreve("@clinicabellavita"); await clica(C.insta_sim); await temOp(C.sim);
    ok((await cartao()).includes(C.seg_rot) && (await cartao()).includes(C.nichos[0][1]), n + ": sugere o segmento pelo @"); await foto("3-segmento"); await clica(C.sim);
  } else {
    await clica(cod === "en" ? C.insta_nome : C.insta_nao); await rotulo(C.empresa_rot); ok((await ops()).includes(C.insta_usar), n + ": dá para voltar ao @"); await escreve(P[1]);
    if (cod === "en") { await temOp(C.sim); ok((await cartao()).includes(C.seg_rot) && (await cartao()).includes(C.nichos[0][1]), n + ": sugere o segmento pelo nome"); await clica(C.outro); }
    await rotulo(C.nicho_rot); if (cod !== "en") ok(!(await ops()).includes(C.sim), n + ": sem pista no nome, mostra a lista de segmentos"); await foto("3-segmento"); await clica(C.nichos[0][1]);
  }
  await clica(C.clientes[2][1]);
  await rotulo(C.desafio_rot); await foto("4-desafio"); const des = (C.desafios["Clínica / consultório"] || C.desafios.padrao)[0]; await clica(des[0]);
  await pg.waitForSelector(".vc-horas button", { timeout: 25000 }); await foto("5-agenda"); const hs = await pg.evaluate(() => [document.querySelectorAll(".vc-dias button").length, document.querySelectorAll(".vc-horas button").length]); ok(hs[0] > 0 && hs[1] > 0, n + `: ${hs[0]} dias e ${hs[1]} horários no primeiro`);
  await pg.evaluate(() => document.querySelector(".vc-horas button").click()); await rotulo(C.whats_rot); await escreve("123"); ok(await pg.evaluate(() => document.querySelector(".vc-erro").textContent.length > 5), n + ": telefone inválido avisa"); await pg.evaluate(() => { document.querySelector("#vc-campo").value = ""; });
  await escreve(P[2]); await rotulo(C.email_rot); await escreve("semarroba"); ok(await pg.evaluate(() => document.querySelector(".vc-erro").textContent.length > 5), n + ": e-mail inválido avisa"); await pg.evaluate(() => { document.querySelector("#vc-campo").value = ""; });
  await escreve(P[3]); await temOp(C.conf_sim); await foto("6-confere"); ok(!envios.length, n + ": nada enviado antes de confirmar"); ok((await ops()).includes(C.conf_hora), n + ": dá para trocar o horário");
  await clica(C.conf_sim); await pg.waitForFunction(() => document.querySelectorAll(".vc-horas").length > 1, { timeout: 25000 }); ok(envios.length === 1, n + ": horário ocupado volta para a agenda");
  await pg.evaluate(() => [...document.querySelectorAll(".vc-cartao")].slice(-1)[0].querySelectorAll(".vc-horas button")[1].click()); await temOp(C.conf_sim); await clica(C.conf_dados); await clica(C.empresa_rot); if (cod === "pt") { await rotulo(C.insta_rot); await clica(C.insta_nome); } await rotulo(C.empresa_rot); await escreve(P[1] + " 2"); await temOp(C.conf_sim);
  await clica(C.conf_sim); await temOp(C.ver_automacoes); await foto("7-marcado");
  const e = envios[1]; ok(e && e.nome === P[0] && e.empresa === P[1] + " 2" && e.nicho === "Clínica / consultório" && e.clientes === "21 a 50" && e.email === P[3] && e.desafio === des[0] + (cod === "es" ? "\nInstagram: não tem" : "") && envios[0].desafio === des[0] + { pt: "\nInstagram: @clinicabellavita", en: "", es: "\nInstagram: não tem" }[cod] && envios[0].empresa === (cod === "pt" ? "@clinicabellavita" : P[1]) && e.desafio.length <= 600 && /^\d{4}-\d\d-\d\d$/.test(e.data) && /^\d\d:\d\d$/.test(e.hora) && e.site === "" && e.whatsapp.replace(/\D/g, "").length >= 10, n + ": envio " + JSON.stringify(e));
  const conta = await pg.evaluate(() => window.__conta); ok(conta.some((c) => c[0] === "clique_diagnostico") && conta.some((c) => c[0] === "diagnostico_agendado" && c[1].nicho), n + ": contagem de visitas");
  await pg.keyboard.press("Escape"); ok(await pg.evaluate(() => !document.querySelector(".vc").open && document.activeElement.classList.contains("assistente")), n + ": Esc fecha e devolve o foco"); ok(!erros.length, n + ": console " + erros);
  if (cod === "pt") {   // aberta de outro jeito: pelo endereço do anúncio e por uma automação
    const a = await abrir(b, "/?nicho=advocacia#agendar"); await a.pg.waitForSelector(".vc[open] #vc-campo"); await a.pg.waitForSelector(".vc-op"); await a.pg.type("#vc-campo", "Ana Teste"); await a.pg.keyboard.press("Enter"); await a.pg.waitForFunction((x) => document.querySelector(".vc-form label").textContent === x, {}, C.insta_rot); await a.pg.type("#vc-campo", "@teste"); await a.pg.keyboard.press("Enter"); await a.pg.waitForFunction((x) => [...document.querySelectorAll(".vc-op")].some((o) => o.textContent === x), {}, C.insta_sim); await a.pg.evaluate((x) => [...document.querySelectorAll(".vc-op")].find((o) => o.textContent === x).click(), C.insta_sim); await a.pg.waitForFunction((x) => [...document.querySelectorAll(".vc-op")].some((o) => o.textContent === x), {}, C.sim); ok((await a.pg.evaluate(() => document.querySelector(".vc-msgs").innerText)).includes("Advocacia"), "endereço com ?nicho= já começa sabendo o ramo"); ok(await a.pg.evaluate(() => [...document.querySelectorAll(".vc .ft")].every((x) => x.querySelectorAll("img").length === 1)), "com movimento reduzido, uma foto por fala"); await a.pg.close();
    const v = await abrir(b, "/", { calmo: false }); await v.pg.click(".assistente"); await v.pg.waitForSelector(".vc .ft img");
    const rot = (x) => v.pg.waitForFunction((x) => !document.querySelector(".vc.escrevendo") && document.querySelector(".vc-form")?.hidden === false && document.querySelector(".vc-form label").textContent === x, { timeout: 20000 }, x); await rot(C.nome_rot); await v.pg.type("#vc-campo", "Ana"); await v.pg.keyboard.press("Enter"); await rot(C.insta_rot);
    ok(await v.pg.evaluate(() => { const m = [...document.querySelectorAll(".vc-m:not(.junto)")], f = [...document.querySelectorAll(".vc .ft img")]; return m.length === 2 && f.length === 2 && f.every((i) => i.naturalWidth === 224) && !document.querySelector(".vc-m.junto .ft"); }), "a foto aparece uma vez em cada fala"); ok(!v.erros.length, "console da conversa com movimento: " + v.erros); await v.pg.close();
    const g = await abrir(b, "/automacoes/conteudo"); await g.pg.click(".pag-cab .bt"); await g.pg.waitForSelector(".vc-op"); ok((await g.pg.evaluate(() => document.querySelector(".vc-msgs").innerText)).includes(C.nomes.conteudo), "pela página de Conteúdo, o assistente fala dela"); await g.pg.close();
  }
  await b.close();
}

(async () => {
  fs.mkdirSync(OLHAR, { recursive: true });
  if (modo === "geral") await geral();
  if (modo === "tela") await tela();
  if (modo === "filmes") await filmes();
  if (modo === "conversa") await Promise.all([conversa("pt", 1440), conversa("en", 1440), conversa("es", 375)]);
  console.log(`${modo}: ${certos} certos, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error("PAROU", e.message.slice(0, 600), (e.stack || "").split("\n").filter((l) => /testar-site/.test(l)).slice(0, 3).join("\n")); process.exit(2); });
