// node testar-site.cjs inicio|nichos|calmo|agenda|sobre|peso : testa o site local (4696). Nada sai para o painel, o n8n ou a contagem de visitas: tudo isso é barrado ou respondido aqui.
const p = require("puppeteer-core"), path = require("path"), zlib = require("zlib");
const BASE = "http://localhost:4696/", OLHAR = path.join(__dirname, "../olhar"), modo = process.argv[2];
const FORA = /dashboard\.vcacompany\.com|webbhook\.vcacompany\.com|googletagmanager|google-analytics|clarity\.ms|connect\.facebook|doubleclick/;
const NICHOS = ["sistema-para-clinicas", "sistema-para-restaurantes", "sistema-para-advocacia", "sistema-para-contabilidade", "sistema-para-clinicas-de-estetica", "sistema-para-casa-de-eventos"];
let falhas = 0; const ok = (c, t) => { if (!c) falhas++; console.log((c ? "ok    " : "FALHA ") + t); };
const abrir = async (b, url, { w = 1440, h = 900, tema = "light", calmo = false, responder } = {}) => {
  const pg = await b.newPage(), erros = [], pedidos = [];
  pg.on("console", (m) => m.type() === "error" && !FORA.test(m.text() + (m.location() || {}).url) && !/ERR_FAILED/.test(m.text()) && erros.push(m.text().slice(0, 160)));
  pg.on("pageerror", (e) => erros.push("JS: " + e.message));
  await pg.setRequestInterception(true);
  pg.on("request", (r) => { const u = r.url(); pedidos.push(u); const x = responder && responder(r); if (x) return r.respond(x); FORA.test(u) ? r.abort() : r.continue(); });
  await pg.setViewport({ width: w, height: h });
  if (calmo) await pg.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await pg.evaluateOnNewDocument((t) => { localStorage.setItem("vca-theme", t); window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); }, tema);
  await pg.goto(BASE + url, { waitUntil: "load" });
  await pg.waitForFunction(() => !document.getElementById("intro"), { timeout: 25000 });
  return { pg, erros, midia: () => [...new Set(pedidos.filter((u) => /\/midia\/.*\.(mp4|webm)/.test(u)).map((u) => u.replace(/.*\/midia\/|\?.*/g, "")))], pedidos };
};
const ver = (pg, sel) => pg.evaluate((s) => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(s).scrollIntoView({ block: "center" }); }, sel);
const tocando = (pg) => pg.waitForFunction(() => { const v = document.querySelector(".demo video.on"); return v && !v.paused && v.currentTime > 0.15; }, { timeout: 15000 }).then(() => true, () => false);
const sobra = (pg) => pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);

(async () => {
  const b = await p.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  try {
    if (modo === "inicio") for (const w of [375, 768, 1100, 1440]) for (const tema of ["light", "dark"]) {
      const a = await abrir(b, "", { w, tema }), { pg } = a, q = w + " " + tema + ": ";
      await ver(pg, ".demo-janela"); ok(await tocando(pg), q + "o vídeo da clínica toca sozinho");
      ok(a.midia().every((m) => m.startsWith("clinicas")) && a.midia().length >= 1, q + "só o vídeo aberto foi baixado (" + a.midia() + ")");
      const cx = await pg.evaluate(() => { const v = document.querySelector(".demo video.on"), r = v.getBoundingClientRect(); return { prop: +(r.width / r.height).toFixed(3), mudo: v.muted, capa: !!v.poster, fonte: v.currentSrc.replace(/.*\/|\?.*/g, ""), abas: document.querySelectorAll(".demo [role=tab]").length }; });
      ok(Math.abs(cx.prop - 1.6) < 0.01 && cx.mudo && cx.capa && cx.abas === 7, q + JSON.stringify(cx));
      ok((await sobra(pg)) <= 0, q + "sem sobra de largura"); ok((await pg.evaluate(() => window.__cls)) < 0.05, q + "pulo de layout " + (await pg.evaluate(() => window.__cls.toFixed(4))));
      await (await pg.$(".demo")).screenshot({ path: path.join(OLHAR, `site-demo-${w}-${tema}.png`) });
      if (tema === "light") await pg.evaluate(() => scrollTo(0, 0)).then(() => pg.screenshot({ path: path.join(OLHAR, `site-topo-${w}.png`) }));
      if (tema === "light") {
        await pg.evaluate(() => scrollTo(0, document.body.scrollHeight)); ok(await pg.waitForFunction(() => document.querySelector(".demo video.on").paused, { timeout: 8000 }).then(() => true, () => false), q + "fora da tela, pausa");
        await ver(pg, ".demo-janela"); ok(await tocando(pg), q + "ao voltar, toca de novo");
        for (const id of ["restaurantes", "advocacia", "contabilidade", "estetica", "eventos", "lojas"]) {
          const antes = a.midia().length; await pg.evaluate((i) => document.getElementById("demo-aba-" + i).click(), id); const t = await tocando(pg);
          const s = await pg.evaluate(async () => { const v = document.querySelector(".demo video.on"), l = document.querySelector(".demo-frase a").getAttribute("href"); return { id: v.dataset.nicho, vivos: [...document.querySelectorAll(".demo video")].filter((x) => !x.paused).length, frase: document.querySelector(".demo-frase span").textContent, link: l, st: (await fetch(l)).status }; });
          ok(t && s.id === id && s.vivos === 1 && s.st === 200 && a.midia().length === antes + 1, q + id + " toca sozinho, 1 arquivo novo, " + s.link + " | " + s.frase);
        }
        await pg.focus("#demo-aba-lojas"); await pg.keyboard.press("Home"); ok((await pg.evaluate(() => document.activeElement.id)) === "demo-aba-clinicas", q + "teclado troca de nicho");
        await pg.click(".demo-pausa"); ok(await pg.evaluate(() => document.querySelector(".demo video.on").paused), q + "botão pausa"); ok((await sobra(pg)) <= 0, q + "sem sobra depois das trocas");
      }
      ok(!a.erros.length, q + "console " + (a.erros.join(" ; ") || "limpo")); await pg.close();
    }
    if (modo === "nichos") for (const n of NICHOS) for (const [w, tema] of [[375, "light"], [768, "dark"], [1100, "dark"], [1440, "light"]]) {
      const a = await abrir(b, n, { w, tema }), { pg } = a, q = n + " " + w + " " + tema + ": "; await ver(pg, ".demo-janela"); const t = await tocando(pg);
      const i = await pg.evaluate(() => ({ demos: document.querySelectorAll(".demo video").length, integra: document.querySelectorAll(".nicho-integra img, .nicho-integra svg, .nicho-integra i").length, quebradas: [...document.images].filter((x) => x.complete && !x.naturalWidth).map((x) => x.src) }));
      ok(t && i.demos === 1 && i.integra > 2 && !i.quebradas.length, q + "vídeo toca (" + a.midia() + "), integrações " + i.integra + " " + i.quebradas); ok((await sobra(pg)) <= 0, q + "sem sobra"); ok(!a.erros.length, q + "console " + (a.erros.join(" ; ") || "limpo"));
      await pg.evaluate(() => scrollTo(0, 0)); await pg.screenshot({ path: path.join(OLHAR, `nicho-${n.replace("sistema-para-", "")}-${w}.png`), fullPage: false }); await pg.close();
    }
    if (modo === "calmo") for (const u of ["", ...NICHOS.slice(0, 2)]) {
      const a = await abrir(b, u, { w: 1440, calmo: true }), { pg } = a; await ver(pg, ".demo-janela");
      await pg.waitForFunction(() => { const v = document.querySelector(".demo video.on"), i = new Image(); i.src = v.poster; return i.complete && i.naturalWidth === 1280; }, { timeout: 8000 });
      const s = await pg.evaluate(() => ({ parado: document.querySelector(".demo video.on").paused, rotulo: document.querySelector(".demo-pausa").getAttribute("aria-label") }));
      ok(s.parado && s.rotulo === "Tocar o vídeo" && !a.midia().length, (u || "início") + " com menos movimento: capa parada, nenhum vídeo baixado, botão '" + s.rotulo + "'");
      await pg.click(".demo-pausa"); ok(await tocando(pg), (u || "início") + ": quem quiser toca no botão"); await pg.close();
    }
    if (modo === "agenda") for (const w of [375, 1440]) for (const cena of ["livre", "cheia", "erro"]) {
      const marcados = [], a = await abrir(b, "", { w, responder: (r) => { const u = r.url(), cab = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
        if (!/webbhook\.vcacompany\.com/.test(u)) return null; if (r.method() === "OPTIONS") return { status: 204, headers: cab };
        if (/vca-agenda-marcar/.test(u)) { marcados.push(r.postData()); return { status: 200, headers: cab, contentType: "application/json", body: '{"ok":true}' }; }
        if (cena === "erro") return { status: 500, headers: cab, body: "fora do ar" };
        return { status: 200, headers: cab, contentType: "application/json", body: JSON.stringify({ dias: cena === "cheia" ? [] : [{ data: "2026-12-21", rotulo: "segunda, 21 de dez", horarios: ["09:00", "10:30", "14:00"] }, { data: "2026-12-22", rotulo: "terça, 22 de dez", horarios: ["11:00"] }] }) }; } }), { pg } = a, q = w + " " + cena + ": ";
      await ver(pg, "#agenda"); await pg.click(".agenda-seguir").catch(() => {});
      const valida = await pg.evaluate(() => { const f = document.querySelector('#agenda [data-etapa="1"]'); return !f.hidden; }); ok(valida, q + "sem preencher, não avança");
      for (const [n, v] of [["nome", "Pessoa Teste"], ["empresa", "Empresa Teste"], ["whatsapp", "(11) 90000-0000"], ["email", "teste@exemplo.com"]]) await pg.type(`#agenda [name="${n}"]`, v);
      await pg.evaluate(() => { for (const n of ["nicho_sel", "clientes"]) { const s = document.querySelector(`#agenda [name="${n}"]`); s.selectedIndex = 1; s.dispatchEvent(new Event("change", { bubbles: true })); } }); await pg.click(".agenda-seguir");
      if (cena === "livre") {
        await pg.waitForFunction(() => document.querySelectorAll(".agenda-dia").length === 2 && document.querySelectorAll(".agenda-hora").length === 3, { timeout: 8000 }); ok(true, q + "o botão abre os dias e horários livres");
        ok((await sobra(pg)) <= 0, q + "sem sobra"); await (await pg.$("#agenda")).screenshot({ path: path.join(OLHAR, `agenda-${w}.png`) }); await pg.click(".agenda-hora"); ok(await pg.evaluate(() => !document.querySelector(".agenda-confirmar").hidden), q + "escolher a hora mostra o confirmar: " + (await pg.evaluate(() => document.querySelector(".agenda-escolhido-txt").textContent)));
      } else { await pg.waitForFunction(() => document.querySelector(".agenda-estado").dataset.estado === "erro", { timeout: 8000 }); ok(true, q + "avisa: " + (await pg.evaluate(() => document.querySelector(".agenda-estado").textContent))); }
      ok(!marcados.length, q + "nada foi marcado"); ok(!a.erros.filter((e) => !/500/.test(e)).length, q + "console " + (a.erros.filter((e) => !/500/.test(e)).join(" ; ") || "limpo")); await pg.close();
    }
    if (modo === "sobre") for (const w of [375, 1440]) {
      const a = await abrir(b, "sobre-nos", { w }), { pg } = a, q = "sobre-nos " + w + ": "; await ver(pg, ".sobre-video"); const antes = a.pedidos.filter((u) => /vca-institucional\.mp4/.test(u)).length;
      ok(!antes, q + "o vídeo só baixa no toque"); await (await pg.$(".sobre-video")).screenshot({ path: path.join(OLHAR, `sobre-video-${w}.png`) });
      await pg.click(".sobre-video button"); ok(await pg.waitForFunction(() => { const v = document.querySelector(".sobre-video video"); return !v.paused && v.currentTime > 0.2; }, { timeout: 15000 }).then(() => true, () => false), q + "toca no clique"); ok((await sobra(pg)) <= 0, q + "sem sobra"); ok(!a.erros.length, q + "console " + (a.erros.join(" ; ") || "limpo")); await pg.close();
      const c = await abrir(b, "", { w }); ok(!(await c.pg.evaluate(() => document.documentElement.innerHTML.includes("vca-institucional") || /Veja o sistema da VCA funcionando/i.test(document.body.innerText))), "início " + w + ": sem o vídeo institucional"); await c.pg.close();
    }
    if (modo === "peso") for (const w of [375, 1440]) {
      const pg = await b.newPage(), itens = []; await pg.setViewport({ width: w, height: w < 500 ? 812 : 900 }); await pg.setRequestInterception(true); pg.on("request", (r) => (FORA.test(r.url()) ? r.abort() : r.continue()));
      pg.on("response", async (r) => { if (r.status() >= 300 || r.url().startsWith("data:")) return; itens.push(r.buffer().then((x) => ({ u: r.url().replace(/\?.*/, ""), n: x.length, z: /text|javascript|json|svg/.test(r.headers()["content-type"] || "") ? zlib.gzipSync(x).length : x.length }), () => ({ u: r.url().replace(/\?.*/, ""), n: 0, z: 0, sem: 1 }))); });
      await pg.goto(BASE, { waitUntil: "networkidle2" }); if (process.argv[3] === "tudo") { await pg.evaluate(async () => { document.documentElement.style.scrollBehavior = "auto"; for (let y = 0; y < document.body.scrollHeight; y += innerHeight * .7) { scrollTo(0, y); await new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k))); } }); await pg.waitForNetworkIdle({ idleTime: 700, concurrency: 2 }); } const l = await Promise.all(itens), v = l.filter((x) => /\/midia\/.*\.(webm|mp4)/.test(x.u)), r = l.filter((x) => !v.includes(x)), s = (a, k) => (a.reduce((t, x) => t + x[k], 0) / 1e3).toFixed(0) + " KB";
      console.log(w + (process.argv[3] === "tudo" ? " px, até o fim: " : " px, na abertura: ") + r.length + " arquivos, " + s(r, "n") + " (" + s(r, "z") + " com compactação do servidor) + vídeo: " + (v.map((x) => x.u.replace(/.*\//, "") + (x.sem ? " (em partes, ver o tamanho do arquivo)" : "")).join(", ") || "nenhum"));
      r.sort((a, c) => c.z - a.z).slice(0, 8).forEach((x) => console.log("   " + (x.z / 1e3).toFixed(0) + " KB " + x.u + (x.sem ? " (não medido)" : ""))); await pg.close();
    }
    console.log(falhas ? falhas + " FALHA(S)" : "tudo certo");
  } finally { await b.close(); }
})().catch((e) => { console.error("PAROU " + e.stack); process.exit(1); });
