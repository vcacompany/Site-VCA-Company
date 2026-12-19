/* Grava a demonstração de um nicho do painel REAL (código da main) com empresa e dados inventados (dados.cjs).
   node gravar-demo.cjs <nicho>          grava e deixa <nicho>.mp4, .webm e .webp em ../olhar/gravacoes (o site usa os filmes de _blog/filme)
   node gravar-demo.cjs <nicho> --fotos  só abre as páginas do roteiro e fotografa (conferência), sem gravar
   Antes, quando o painel mudar: node congelar-painel.cjs  (compila uma cópia particular da main no rascunho)
   Nada sai daqui: o banco é um objeto na memória (banco-falso.js), a conta é inventada e a rede de fora é bloqueada,
   menos os arquivos públicos de biblioteca e de fonte que o painel usa. */
const p = require("puppeteer-core"), fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), { pathToFileURL } = require("url");
const id = process.argv[2], soFotos = process.argv.includes("--fotos");
const { montar, HORA } = require("./dados.cjs"), { ROTEIROS } = require("./roteiros.cjs");
const PAINEL = path.join(__dirname, "../painel-congelado/vercel"), SAIDA = path.join(__dirname, "../olhar/gravacoes"), TMP = path.join(__dirname, "../quadros", id || "x");
const FF = "C:/Users/joaonardezz/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/";
if (!ROTEIROS[id]) { console.error("nicho: " + Object.keys(ROTEIROS).join(", ")); process.exit(1); }
const L = +(process.env.LARG || 1280), A = L * .625, DSF = 1280 / L, dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const db = montar(id), cli = db.clients[0], DESVIO = HORA(id) - Date.now();

/* ---------- o motor de verdade do assistente, lendo os dados inventados ---------- */
process.env.SUPABASE_SERVICE_ROLE = "exemplo";
const consulta = (caminho) => {
  const [tab, q] = caminho.split("?"); let l = (db[tab] || []).slice(); const u = new URLSearchParams(q || ""); let ord = "", lim = 1000, de = 0;
  for (const [k, v] of u) {
    if (k === "select") continue; if (k === "order") { ord = v; continue; } if (k === "limit") { lim = +v; continue; } if (k === "offset") { de = +v; continue; }
    const m = /^(not\.)?(eq|neq|gte|lte|gt|lt|in|is|ilike)\.(.*)$/.exec(v); if (!m) continue; const [, nao, op, x] = m;
    l = l.filter((r) => { const y = r[k]; let ok = true;
      if (op === "eq") ok = String(y) === x; else if (op === "neq") ok = String(y) !== x; else if (op === "gte") ok = y != null && String(y) >= x; else if (op === "lte") ok = y != null && String(y) <= x;
      else if (op === "gt") ok = y != null && String(y) > x; else if (op === "lt") ok = y != null && String(y) < x; else if (op === "in") ok = x.slice(1, -1).split(",").includes(String(y));
      else if (op === "is") ok = x === "null" ? y == null : String(y) === x; else if (op === "ilike") ok = String(y || "").toLowerCase().includes(x.replace(/[*%]/g, "").toLowerCase());
      return nao ? !ok : ok; });
  }
  ord.split(",").filter(Boolean).reverse().forEach((o) => { const [c, d] = o.split("."); l.sort((a, b) => (a[c] == b[c] ? 0 : a[c] == null ? 1 : b[c] == null ? -1 : (a[c] > b[c] ? 1 : -1) * (d === "desc" ? -1 : 1))); });
  return l.slice(de, de + lim);
};
const redeDeVerdade = globalThis.fetch;
globalThis.fetch = async (u) => { const m = /\/rest\/v1\/(.*)$/.exec(String(u)); if (!m) throw new Error("rede bloqueada"); return new Response(JSON.stringify(consulta(decodeURI(m[1]))), { status: 200 }); };
let motor = null;
async function responder(mensagens) {
  if (!motor) { fs.writeFileSync(path.join(PAINEL, "api/package.json"), '{"type":"module"}'); const lingua = await import(pathToFileURL(path.join(PAINEL, "api/assistente/_lingua.js"))); lingua.fixarAgora(() => Date.now() + DESVIO); motor = await import(pathToFileURL(path.join(PAINEL, "api/assistente/_motor.js"))); }
  return motor.responderCliente(cli, mensagens, "owner");
}

/* ---------- servidor local só desta gravação ---------- */
const TIPO = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".gif": "image/gif", ".json": "application/json", ".webmanifest": "application/manifest+json", ".ico": "image/x-icon", ".webp": "image/webp", ".jpg": "image/jpeg" };
const srv = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/dados-de-exemplo.json") { r.writeHead(200, { "Content-Type": TIPO[".json"] }); return r.end(JSON.stringify(db)); }
  if (u === "/banco-falso.js") { r.writeHead(200, { "Content-Type": TIPO[".js"] }); return r.end(fs.readFileSync(path.join(__dirname, "banco-falso.js"))); }
  if (u === "/supabase-falso.js") { r.writeHead(200, { "Content-Type": TIPO[".js"] }); return r.end("export const createClient = () => window.__mockSupabase;"); }
  if (u === "/api/assistente/conversa") {
    let corpo = ""; for await (const x of q) corpo += x;
    r.writeHead(200, { "Content-Type": "application/x-ndjson; charset=utf-8" }); r.write(JSON.stringify({ tipo: "inicio", modo: "cliente", empresa: cli.name }) + "\n");
    try { const s = await responder(JSON.parse(corpo).mensagens.map((m) => ({ role: m.role, content: m.texto }))); await dorme(650); r.write(JSON.stringify({ t: s.texto }) + "\n"); if (s.sugestoes && s.sugestoes.length) r.write(JSON.stringify({ tipo: "sugestoes", lista: s.sugestoes.slice(0, 4) }) + "\n"); console.log("assistente: " + s.texto.replace(/\n+/g, " | ").slice(0, 300)); }
    catch (e) { console.log("ERRO no assistente", e); }
    return r.end(JSON.stringify({ tipo: "fim", stop: "end_turn" }) + "\n");
  }
  const arq = path.join(PAINEL, u === "/" ? "index.html" : u);
  if (!arq.startsWith(PAINEL) || u.startsWith("/api") || u === "/sw.js" || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { r.writeHead(404); return r.end("{}"); }
  let b = fs.readFileSync(arq);
  if (u === "/") b = Buffer.from(String(b).replace(/"https:\/\/esm\.sh\/@supabase[^"]*"/, '"/supabase-falso.js"').replace(/<link rel="modulepreload" href="https:\/\/esm\.sh\/@supabase[^>]*>/, "").replace("<head>", '<head><script src="/banco-falso.js"></script>'));
  r.writeHead(200, { "Content-Type": TIPO[path.extname(arq)] || "application/octet-stream" }); r.end(b);
});

(async () => {
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok)); const base = "http://localhost:" + srv.address().port;
  const nav = await p.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--force-color-profile=srgb", "--hide-scrollbars", "--mute-audio", "--lang=pt-BR"] });
  try {
    const pg = await nav.newPage(); await pg.setViewport({ width: L, height: A, deviceScaleFactor: DSF });
    const erros = [], avisos = [], barrados = new Set(); pg.on("console", (m) => { if (m.type() === "error") avisos.push(m.text().slice(0, 200)); }); pg.on("pageerror", (e) => erros.push(e.message.slice(0, 160)));
    await pg.setRequestInterception(true);
    pg.on("request", (q) => { const u = q.url(); if (/supabase/.test(u) && !u.startsWith(base)) { barrados.add("BANCO " + u.slice(0, 80)); return q.abort(); } if (u.startsWith(base) || /^(data|blob):/.test(u) || /^https:\/\/(esm\.sh|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//.test(u)) return q.continue(); barrados.add(u.slice(0, 90)); q.abort(); });
    await pg.evaluateOnNewDocument((desvio, u) => {
      const D = Date; const N = function (...a) { return new.target ? (a.length ? new D(...a) : new D(D.now() + desvio)) : new D(D.now() + desvio).toString(); };
      N.prototype = D.prototype; N.now = () => D.now() + desvio; N.parse = D.parse; N.UTC = D.UTC; Object.defineProperty(N, "name", { value: "Date" }); window.Date = N;
      const si = window.setInterval.bind(window); window.setInterval = (f, ms, ...a) => si(f, ms >= 5000 && ms <= 20000 ? 450 : ms, ...a);   // o "ao vivo" do banco de mentira: relê rápido
      for (const [k, v] of Object.entries(u)) localStorage.setItem(k, v);
    }, DESVIO, { aud_email: "pessoa@exemplo.test", vca_instalar_nunca: "1", vca_portal_tema: "claro", ...(ROTEIROS[id].guardado || {}) });
    await pg.goto(base + "/#/" + cli.slug + "/" + (ROTEIROS[id].inicio || "dashboard"), { waitUntil: "load" });
    await pg.waitForFunction(() => !document.getElementById("cf-boot") && document.querySelectorAll("aside button, nav button").length > 4, { timeout: 30000 }).catch(async (e) => { await pg.screenshot({ path: path.join(__dirname, "../olhar/falhou.png") }); throw new Error("o painel não abriu. erros: " + erros.join(" ; ") + " | console: " + avisos.slice(0, 6).join(" ; ") + " | barrados: " + [...barrados].join(" ; ") + " | " + (await pg.evaluate(() => location.href + " " + document.body.innerText.slice(0, 300)))); });

    /* o cursor: um desenho por cima da página; o clique de verdade é do navegador */
    await pg.evaluate(() => {
      const c = document.createElement("div"); c.id = "cursor-demo"; c.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;will-change:transform;transform:translate(640px,420px)";
      c.innerHTML = '<i style="position:absolute;left:-15px;top:-15px;width:30px;height:30px;border-radius:50%;background:rgba(202,158,53,.4);opacity:0"></i><svg width="24" height="24" viewBox="0 0 24 24" style="position:absolute;left:-4px;top:-2px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))"><path d="M4 2l14.500 8.300-6.300 1.700-3.200 5.800z" fill="#14161C" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      document.documentElement.appendChild(c); window.__cur = [640, 420];
      window.__mover = (x, y) => { const [a, b] = window.__cur, d = Math.hypot(x - a, y - b), ms = Math.min(620, 230 + d * 0.55); window.__cur = [x, y];
        const an = c.animate([{ transform: `translate(${a}px,${b}px)` }, { transform: `translate(${x}px,${y}px)` }], { duration: ms, easing: "cubic-bezier(.45,.05,.2,1)", fill: "forwards" }); return an.finished.then(() => 1); };
      window.__toque = () => { c.firstChild.animate([{ opacity: .9, transform: "scale(.4)" }, { opacity: 0, transform: "scale(1.5)" }], { duration: 420, easing: "ease-out" }); };
    });
    let n = 0;
    const acha = async (alvo) => {   // "css", "css|texto" ou função que devolve o elemento
      const h = await pg.waitForFunction((a) => { const [css, txt] = a.split("|"); const l = [...document.querySelectorAll(css)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3 && getComputedStyle(e).visibility !== "hidden" && (!txt || (e.innerText || e.getAttribute("aria-label") || e.title || e.textContent || "").replace(/\s+/g, " ").includes(txt)); }); return l[0] || null; }, { timeout: 9000 }, alvo).catch(() => { throw new Error("não achei na tela: " + alvo); });
      return h.asElement();
    };
    const meio = (h, fx = 0.5, fy = 0.5) => h.evaluate((e, fx, fy) => { const r = e.getBoundingClientRect(); return [r.x + r.width * fx, r.y + r.height * fy]; }, fx, fy);
    const C = {
      pg, db, dorme,
      async mover(alvo, fx, fy) { const [x, y] = Array.isArray(alvo) ? alvo : await meio(await acha(alvo), fx, fy); await pg.evaluate((x, y) => window.__mover(x, y), x, y); await pg.mouse.move(x, y); return [x, y]; },
      async clicar(alvo, fx, fy) { const [x, y] = await C.mover(alvo, fx, fy); await dorme(70); await pg.evaluate(() => window.__toque()); await pg.mouse.click(x, y, { delay: 40 }); },
      async menu(nome, fora = [620, 330]) {   // o menu da esquerda abre ao passar o cursor; clica e sai
        const it = "aside button.cf-nav-item|" + nome, h = await acha("aside .cf-nav-item"); const hy = await pg.evaluate((n) => { const e = [...document.querySelectorAll("aside .cf-nav-item")].find((x) => (x.textContent || x.title || x.getAttribute("aria-label") || "").includes(n)); if (!e) return null; const r = e.getBoundingClientRect(); return [38, r.y + r.height / 2]; }, nome);
        if (!hy) throw new Error("não está no menu: " + nome + " | tem: " + (await pg.evaluate(() => [...document.querySelectorAll("aside .cf-nav-item")].map((x) => x.textContent).join(", ")))); await C.mover(hy); await dorme(200); await C.clicar(it, 0.35); await dorme(90); await C.mover(fora); },
      async digitar(txt, ms = 42) { await pg.keyboard.type(txt, { delay: ms }); },
      async rolar(dy, ms = 900, sel = "") { await pg.evaluate((dy, ms, sel) => new Promise((ok) => {
        const alvo = sel ? document.querySelector(sel) : (() => { let e = document.elementFromPoint(...window.__cur); while (e && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement; return e || document.scrollingElement; })();
        const de = alvo.scrollTop, t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), s = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; alvo.scrollTop = de + dy * s; k < 1 ? requestAnimationFrame(f) : ok(1); })(t0); }), dy, ms, sel); },
      async calma(max = 5000) { await pg.waitForFunction(() => !document.querySelector(".esq,.esqueleto,[class*=esqueleto],[class*=skeleton]") && document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity && a.playState === "running").length === 0, { timeout: max, polling: 120 }).catch(() => {}); },
      async foto(nome) { if (!soFotos) return; await C.calma(); const pasta = path.join(__dirname, "../olhar/demo-" + id); fs.mkdirSync(pasta, { recursive: true }); await pg.screenshot({ path: path.join(pasta, String(++n).padStart(2, "0") + "-" + nome + ".png") }); },
      async banco(fn, ...a) { await pg.evaluate(fn, ...a); },
    };
    if (ROTEIROS[id].antes) await ROTEIROS[id].antes(C);   // o que precisa estar carregado antes de gravar
    await C.calma(9000); await dorme(900); await pg.mouse.move(640, 420);
    const quadros = []; let cdp = null;
    if (!soFotos) {
      fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
      cdp = await pg.createCDPSession();
      cdp.on("Page.screencastFrame", (f) => { quadros.push([f.metadata.timestamp, Buffer.from(f.data, "base64")]); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
      await cdp.send("Page.startScreencast", { format: "jpeg", quality: 96, everyNthFrame: 1 }); await dorme(120);
    }
    const t0 = Date.now(); await ROTEIROS[id].cena(C); const dur = (Date.now() - t0) / 1000;
    console.log("roteiro: " + dur.toFixed(1) + " s | erros da página: " + (erros.slice(0, 4).join(" ; ") || "nenhum") + " | rede barrada: " + ([...barrados].slice(0, 5).join(" ; ") || "nada"));
    if (soFotos) return;
    await pg.evaluate(() => window.__mover(window.__cur[0] + 1, window.__cur[1])); await dorme(150); await cdp.send("Page.stopScreencast");
    const fim = quadros[quadros.length - 1][0]; let lista = "ffconcat version 1.0\n";
    quadros.forEach(([t, b], i) => { const a = String(i).padStart(5, "0") + ".jpg"; fs.writeFileSync(path.join(TMP, a), b); lista += "file " + a + "\nduration " + Math.max(0.001, (i + 1 < quadros.length ? quadros[i + 1][0] : fim + 0.04) - t).toFixed(4) + "\n"; });
    fs.writeFileSync(path.join(TMP, "lista.txt"), lista); const total = fim - quadros[0][0]; console.log(quadros.length + " quadros em " + total.toFixed(1) + " s (" + (quadros.length / total).toFixed(0) + " por segundo)");
    const ff = (args) => cp.execFileSync(FF + "ffmpeg.exe", ["-y", "-v", "error", "-threads", "4", ...args], { stdio: "inherit" }), X = 0.5, COR = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
    // a ponta do fim se funde com o começo, para o laço não dar tranco
    ff(["-safe", "0", "-f", "concat", "-i", path.join(TMP, "lista.txt"), "-filter_complex", `[0:v]fps=30,scale=1280:800:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,split[a][b];[a]trim=start=${X},setpts=PTS-STARTPTS[m];[b]trim=end=${X},setpts=PTS-STARTPTS[c];[m][c]xfade=transition=fade:duration=${X}:offset=${(total - 2 * X - 0.05).toFixed(3)}[v]`, "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "10", ...COR, path.join(TMP, "mestre.mp4")]);
    fs.mkdirSync(SAIDA, { recursive: true }); const m = path.join(TMP, "mestre.mp4"), s = (e) => path.join(SAIDA, id + "." + e);
    const junto = (args) => new Promise((ok, nao) => { const f = cp.spawn(FF + "ffmpeg.exe", ["-y", "-v", "error", ...args], { stdio: "inherit" }); try { require("os").setPriority(f.pid, 10); } catch (_) {} f.on("error", nao); f.on("exit", (c) => c ? nao(new Error("ffmpeg saiu com " + c)) : ok()); });
    await Promise.all([   // os dois formatos ao mesmo tempo, com 3 linhas cada; a próxima gravação só começa depois
    junto(["-i", m, "-an", "-threads", "3", "-c:v", "libx264", "-preset", "veryslow", "-crf", "25", "-tune", "animation", "-pix_fmt", "yuv420p", ...COR, "-movflags", "+faststart", s("mp4")]),
    junto(["-i", m, "-an", "-threads", "3", "-c:v", "libvpx-vp9", "-crf", "41", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "3", ...COR, s("webm")])]);
    ff(["-i", m, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", s("webp")]);
    const info = cp.execFileSync(FF + "ffprobe.exe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,pix_fmt,codec_name:format=duration", "-of", "csv=p=0", s("mp4")], { encoding: "utf8" }).replace(/\s+/g, " ");
    console.log(info + "| mp4 " + (fs.statSync(s("mp4")).size / 1e6).toFixed(2) + " MB, webm " + (fs.statSync(s("webm")).size / 1e6).toFixed(2) + " MB, cartaz " + (fs.statSync(s("webp")).size / 1e3).toFixed(0) + " KB");
  } finally { await nav.close().catch(() => {}); srv.close(); srv.closeAllConnections && srv.closeAllConnections(); }
})().catch((e) => { console.error("PAROU:", e.message); process.exitCode = 1; });
