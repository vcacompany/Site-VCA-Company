/* Renderiza os vídeos em motion do site. As telas precisam existir: node ../gravador/ferramentas/fotos-filme.cjs e, para os altos, com CEL=1.
   node renderizar.mjs                         os nove filmes deitados e os nove altos (celular), em /midia. De cada um:
                                              <id>-4k.mp4, <id>.webm e <id>.mp4 (a metade, como reserva) e o cartaz <id>.webp
   node renderizar.mjs geral lojas-alto        só os pedidos
   node renderizar.mjs geral --olhar 0,3,9     só quadros parados nesses segundos, em saida/ (conferência)
   node renderizar.mjs geral --trecho 18,21    só esse pedaço, em segundos, em saida/ (medir o tempo e conferir o movimento)
   node renderizar.mjs --artes                 as páginas dos carrosséis em telas/_artes (capas da tela Conteúdos, usadas pelo fotos-filme.cjs)
   Cada filme é desenhado em três pedaços, um por navegador, emendados em um mestre (saida/<id>-mestre.mp4), e depois é convertido. As
   conversões seguem ao lado dos próximos filmes, em fila: uma por vez, para não encher a memória. Se parar no meio, é só rodar de novo:
   pedaço pronto não é refeito e mestre inteiro só é convertido. Tudo é refeito se o código ou as telas mudaram depois, ou com --refaz.
   O desenho é de 1920 x 1080 (1080 x 1350 em pé) e sai em dobro, 3840 x 2160 e 2160 x 2700: o navegador desenha já nesse tamanho, nada é
   ampliado depois. ESCALA=1 volta ao tamanho antigo e DESTINO=pasta guarda fora de /midia, para testes. Os arquivos nascem em saida/prontos e
   só vão para /midia depois da conferência (todos os quadros, tempo sem salto, emendas invisíveis e, no restaurante, o QR Code legível).
   QPS=30 troca os 60 quadros por segundo; NAVEGADORES=3 é quantos pedaços são feitos ao mesmo tempo. Cada um tem o próprio
   navegador, com uma aba: o Chrome tira uma foto por vez, então mais abas no mesmo navegador não adiantam (4 quadros/s com uma ou oito
   abas; 10 quadros/s com três navegadores). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SITE = path.join(AQUI, "../.."), TELAS = path.join(AQUI, "telas"), COMUM = path.join(TELAS, "_comum"), SAIDA = path.join(AQUI, "saida"), MIDIA = process.env.DESTINO || path.join(SITE, "midia");
const FF = "C:/Users/joaonardezz/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe";
const browserExecutable = process.env.NAVEGADOR || "C:/Program Files/Google/Chrome/Application/chrome.exe", chromeMode = "chrome-for-testing", chromiumOptions = { gl: "angle" };
const ESCALA = +(process.env.ESCALA || 2), args = process.argv.slice(2), iT = args.indexOf("--trecho"), trecho = iT >= 0 ? args[iT + 1].split(",").map(Number) : null, REFAZ = args.includes("--refaz"), ARTES = args.includes("--artes"), iO = args.indexOf("--olhar"), olhar = iO >= 0 ? args[iO + 1].split(",").map(Number) : null, so = args.filter((a, i) => !a.startsWith("--") && (iO < 0 || i !== iO + 1) && (iT < 0 || i !== iT + 1)), QPS = +(process.env.QPS || 60), NAVEGADORES = +(process.env.NAVEGADORES || 3);
/* deixa a máquina livre para quem está nela: prioridade baixa e, de oito núcleos, dois sem uso (NUCLEOS=8 usa todos). O Chrome e o ffmpeg herdam */
const NUCLEOS = Math.min(os.cpus().length, +(process.env.NUCLEOS || Math.max(1, os.cpus().length - 2)));
try { os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); execFileSync("powershell.exe", ["-NoProfile", "-Command", `(Get-Process -Id ${process.pid}).ProcessorAffinity = ${2 ** NUCLEOS - 1}`]); } catch (e) { console.error("não consegui reservar núcleos: " + e.message); }
const PRONTOS = path.join(SAIDA, "prontos"), FOLGA = 5.5e9, folga = async () => { while (os.freemem() < FOLGA) await new Promise((ok) => setTimeout(ok, 4000)); };   // nada novo começa com menos de 5,5 GB livres
let menos = os.freemem(); setInterval(() => { menos = Math.min(menos, os.freemem()); }, 2000).unref();
for (const d of [COMUM, SAIDA, PRONTOS]) fs.mkdirSync(d, { recursive: true });

/* o que todos usam: a fonte, as fotos do blog, os logos oficiais e o grão que evita faixas no degradê */
for (const f of ["geist-latin.woff2", "geist-latin-ext.woff2"]) fs.copyFileSync(path.join(SITE, "fontes", f), path.join(COMUM, f));
const roteiros = await import("./src/roteiros.js");
for (const [, slug] of fs.readFileSync(path.join(AQUI, "src/artes.jsx"), "utf8").matchAll(/"foto-([a-z0-9-]+)\.webp"/g)) fs.copyFileSync(path.join(SITE, "blog/img", slug, "capa.webp"), path.join(COMUM, `foto-${slug}.webp`));
for (const f of fs.readdirSync(path.join(AQUI, "fotos"))) fs.copyFileSync(path.join(AQUI, "fotos", f), path.join(COMUM, f));
const LOGOS = { "whatsapp.svg": "https://cdn.jsdelivr.net/gh/gilbarbara/logos@875d71c5a8e4aa90a33f8b3ea15b8945de9cc183/logos/whatsapp-icon.svg", "instagram.svg": "https://cdn.jsdelivr.net/gh/tandpfun/skill-icons@7f7e691e71aec64e8354bf697835e009d1ad80f8/icons/Instagram.svg" };
for (const [f, u] of Object.entries(LOGOS)) if (!fs.existsSync(path.join(COMUM, f))) fs.writeFileSync(path.join(COMUM, f), Buffer.from(await (await fetch(u)).arrayBuffer()));
if (!fs.existsSync(path.join(COMUM, "grao.png"))) execFileSync(FF, ["-y", "-v", "error", "-f", "lavfi", "-i", "color=gray:s=256x256,noise=alls=70:allf=u", "-frames:v", "1", path.join(COMUM, "grao.png")]);

const ids = so.length ? so : Object.keys(roteiros.FILMES).flatMap((id) => [id, id + "-alto"]);
if (!ARTES) for (const id of ids) {   // "destino1" só existe quando algo entra na tela
  const f = path.join(TELAS, id, "medidas.json"), M = JSON.parse(fs.readFileSync(f, "utf8")), tem = fs.existsSync(path.join(TELAS, id, "destino1.png")), tem2 = fs.existsSync(path.join(TELAS, id, "destinoB1.png")); if (M.destino1 !== tem || M.destino2_1 !== tem2) fs.writeFileSync(f, JSON.stringify({ ...M, destino1: tem, destino2_1: tem2 }, null, 1));
}
const avisados = new Set(), avisa = (l) => { if (/^FALTA/.test(l.text) && !avisados.has(l.text)) { avisados.add(l.text); console.log(l.text); } };
const serveUrl = await bundle({ entryPoint: path.join(AQUI, "src/index.jsx"), publicDir: TELAS, symlinkPublicDir: false });
if (ARTES) {   // as páginas dos carrosséis, paradas
  const pasta = path.join(TELAS, "_artes"), puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromeMode, chromiumOptions }), comum = { serveUrl, browserExecutable, chromeMode, chromiumOptions, puppeteerInstance }; fs.mkdirSync(pasta, { recursive: true });
  try { for (const id of so.length ? so : Object.keys(roteiros.FILMES)) for (const n of [1, 2, 3]) await renderStill({ ...comum, composition: await selectComposition({ ...comum, id: `arte-${id}-${n}` }), output: path.join(pasta, `${id}-${n}.png`), imageFormat: "png", scale: 2, onBrowserLog: avisa }); console.log("artes em " + pasta); }
  finally { await puppeteerInstance.close({ silent: true }); fs.rmSync(serveUrl, { recursive: true, force: true }); } process.exit(0);
}
const P = olhar || trecho ? 1 : 3, falhas = []; let fila = ids.flatMap((id) => Array.from({ length: P }, (_, n) => ({ id, n })));
const junto = (a) => new Promise((ok, nao) => { const f = spawn(FF, ["-y", "-v", "error", ...a], { stdio: "inherit" }); try { os.setPriority(f.pid, 10); } catch {} f.on("exit", (c) => (c ? nao(new Error("ffmpeg saiu com " + c)) : ok())); });
const COR = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p"];
const nomeMestre = (id) => path.join(SAIDA, id + "-mestre.mp4"), seg = (t0) => ((Date.now() - t0) / 1000).toFixed(0) + " s";
/* o mestre vale se está inteiro (só ganha esse nome no fim) e nada do filme mudou depois dele */
const novo = (...pastas) => Math.max(...pastas.flatMap((d) => fs.readdirSync(d).map((f) => fs.statSync(path.join(d, f)).mtimeMs)));
const nomePedaco = (id, n) => path.join(SAIDA, `${id}-p${n}.mp4`), vale = (id, f = nomeMestre(id)) => !REFAZ && fs.existsSync(f) && fs.statSync(f).mtimeMs > novo(path.join(AQUI, "src"), path.join(AQUI, "fotos"), path.join(TELAS, id));
/* a esteira: converte um filme por vez, enquanto os navegadores seguem com os próximos */
let esteira = Promise.resolve();
const X264 = (crf) => ["-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-aq-mode", "3", ...COR, "-movflags", "+faststart"];
const MEIO = ["-vf", "scale=iw/2:-2:flags=lanczos"], SAIDAS = [
  ["-4k.mp4", X264(28)],
  [".webm", [...MEIO, "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-tile-columns", "2", "-deadline", "good", "-cpu-used", "3", ...COR]],
  [".mp4", [...MEIO, ...X264(25)]],
];
/* em inglês e em espanhol, para o site não triplicar de peso: sem o .webm (o .mp4 toca em todos) e, em pé, sem 4K (a tela do celular tem por volta de 1080 de largura) */
const saidasDe = (id) => SAIDAS.filter(([fim]) => !/-(en|es)(-alto)?$/.test(id) || !(fim === ".webm" || (fim === "-4k.mp4" && id.endsWith("-alto"))));
/* a conferência: devolve o que está errado (vazio = pode ir para /midia) */
const le = (a) => { const r = spawnSync(FF, ["-v", "info", "-nostats", ...a, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1e9 }); return r.stderr + r.stdout; };
const confere = (id, N, fps) => { const erros = [], arq = (e) => path.join(PRONTOS, id + e);
  for (const [fim] of saidasDe(id)) { const r = spawnSync(FF.replace("ffmpeg.exe", "ffprobe.exe"), ["-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time:stream=width,height", "-of", "json", arq(fim)], { encoding: "utf8", maxBuffer: 1e9 }), j = JSON.parse(r.stdout || "{}"), t = (j.packets || []).map((x) => +x.pts_time).sort((x, y) => x - y), [w, h] = id.endsWith("-alto") ? [1080, 1350] : [1920, 1080], k = fim.startsWith("-4k") ? ESCALA : ESCALA / 2;
    if (t.length !== N) erros.push(`${fim}: ${t.length} quadros em vez de ${N}`); if (t.some((x, i) => i && Math.abs(x - t[i - 1] - 1 / fps) > 0.0015)) erros.push(fim + ": salto no tempo"); if (!j.streams || j.streams[0].width !== w * k || j.streams[0].height !== h * k) erros.push(fim + ": tamanho errado"); }
  const d = [...le(["-i", arq(".mp4"), "-vf", "scale=480:-2,tblend=all_mode=difference,signalstats,metadata=print:key=lavfi.signalstats.YAVG"]).matchAll(/YAVG=([\d.]+)/g)].map((m) => +m[1]), n0 = N - d.length;   // quanto cada quadro muda do anterior
  for (let i = 1; i < P; i++) { const q = Math.round((i / P) * N) - n0, perto = [-4, -3, -2, 2, 3, 4].map((k) => d[q + k]); if (!(d[q] <= Math.max(...perto) * 2 + 0.4)) erros.push(`emenda no quadro ${q + n0}: muda ${d[q]}, em volta ${perto.join(" ")}`); }
  /* o QR Code tem de ser legível enquanto o celular o enquadra (entre TM.enquadra e TM.leu, no mesa.jsx); dois instantes, porque a linha de leitura passa por cima dele */
  if (id.startsWith("restaurantes")) for (const [fim] of saidasDe(id).filter(([x]) => x.endsWith("mp4"))) if (!["3.0", "3.4"].some((s) => le(["-ss", s, "-i", arq(fim), "-frames:v", "1", "-vf", "format=gray,quirc,metadata=print"]).includes("https://www.vcacompany.com/sistema-para-restaurantes"))) erros.push(fim + ": o QR Code não foi lido");
  return erros; };
const quadros = {}, converte = (id) => (esteira = esteira.then(async () => {
  await folga(); const t0 = Date.now(), mestre = nomeMestre(id), contas = [], arq = (e) => path.join(PRONTOS, id + e), mb = (f) => (fs.statSync(f).size / 1e6).toFixed(2);
  for (const [fim, opcoes] of saidasDe(id)) { const t1 = Date.now(); await junto(["-i", mestre, "-an", ...opcoes, arq(fim)]); contas.push(`${fim.replace(/^\./, "1080.")} ${mb(arq(fim))} MB (${seg(t1)})`); }
  await junto(["-i", mestre, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", arq(".webp")]);
  const t2 = Date.now(), [N, fps] = quadros[id], erros = confere(id, N, fps); if (erros.length) throw new Error("não passou na conferência (" + erros.join("; ") + "), ficou em saida/prontos");
  for (const e of [...saidasDe(id).map((x) => x[0]), ".webp"]) { fs.copyFileSync(arq(e), path.join(MIDIA, id + e)); fs.rmSync(arq(e)); }
  fs.rmSync(mestre, { force: true }); console.log(`PRONTO ${id}: ${contas.join(", ")}, conferido em ${seg(t2)}, total ${seg(t0)} | menor memória livre ${(menos / 2 ** 30).toFixed(1)} GB`);
}).catch((e) => { falhas.push(id); console.error(`FALHOU ${id}: ${e.message}`); }));
/* emenda os pedaços sem recomprimir, quando os três estão prontos */
const prontos = {};
const emenda = async (id) => { if ((prontos[id] = (prontos[id] || 0) + 1) < P) return;
  const lista = path.join(SAIDA, id + "-lista.txt"), parte = path.join(SAIDA, id + "-parte.mp4"), todos = Array.from({ length: P }, (_, n) => nomePedaco(id, n)); fs.writeFileSync(lista, todos.map((f) => `file '${path.basename(f)}'`).join("\n"));
  await junto(["-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", parte]); fs.renameSync(parte, nomeMestre(id)); for (const f of [lista, ...todos]) fs.rmSync(f, { force: true }); console.log(id + ": mestre inteiro"); converte(id); };
async function trabalha() {
  const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromeMode, chromiumOptions }), comum = { serveUrl, browserExecutable, chromeMode, chromiumOptions, puppeteerInstance };
  try { for (let vez; (vez = fila.shift());) { const { id, n } = vez;
    const c = await selectComposition({ ...comum, id, inputProps: { id: id.replace("-alto", ""), alto: id.endsWith("-alto") } }), composition = QPS === c.fps ? c : { ...c, fps: QPS, durationInFrames: Math.round((c.durationInFrames / c.fps) * QPS) }, inputProps = c.props;
    if (olhar) { for (const s of olhar) await renderStill({ ...comum, composition, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), onBrowserLog: avisa, output: path.join(SAIDA, `${id}-${String(s).padStart(5, "0")}.jpeg`), imageFormat: "jpeg", jpegQuality: 88, scale: +(process.env.ESCALA || 1) }); console.log(id + ": " + olhar.length + " quadros"); continue; }
    quadros[id] = [composition.durationInFrames, composition.fps]; await folga();
    const t0 = Date.now(), N = composition.durationInFrames, parte = path.join(SAIDA, trecho ? id + "-trecho.mp4" : `${id}-p${n}-parte.mp4`), frameRange = trecho ? trecho.map((s, i) => Math.round(s * composition.fps) - i) : [Math.round((n / P) * N), Math.round(((n + 1) / P) * N) - 1];
    if (!trecho && vale(id, nomePedaco(id, n))) { console.log(`${id}: pedaço ${n + 1} já estava pronto`); await emenda(id); continue; }
    await renderMedia({ ...comum, frameRange, composition, inputProps, scale: ESCALA, codec: "h264", crf: 12, x264Preset: "veryfast", imageFormat: "jpeg", jpegQuality: 95, muted: true, colorSpace: "bt709", concurrency: 1, outputLocation: parte });
    console.log(`${id}: ${trecho ? "trecho" : `pedaço ${n + 1} de ${P}`}, ${frameRange[1] - frameRange[0] + 1} quadros em ${seg(t0)}`); if (trecho) continue;
    fs.renameSync(parte, nomePedaco(id, n)); await emenda(id);
  } } finally { await puppeteerInstance.close({ silent: true }); }
}
if (!olhar && !trecho) for (const id of ids.filter((id) => vale(id))) { fila = fila.filter((x) => x.id !== id); console.log(id + ": mestre pronto, só converte"); const c = await selectComposition({ serveUrl, browserExecutable, chromeMode, chromiumOptions, id, inputProps: { id: id.replace("-alto", ""), alto: id.endsWith("-alto") } }); quadros[id] = [Math.round((c.durationInFrames / c.fps) * QPS), QPS]; converte(id); }
try { await Promise.all(Array.from({ length: Math.min(NAVEGADORES, fila.length) }, trabalha)); await esteira; } finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
if (falhas.length) console.error("Sem conversão: " + falhas.join(", ") + ". Rode de novo: o mestre pronto só é convertido.");
process.exit(falhas.length ? 1 : 0);
