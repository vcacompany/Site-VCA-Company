/* Renderiza os vídeos em motion do site. As telas precisam existir: node ../gravador/ferramentas/fotos-filme.cjs e, para os altos, com CEL=1.
   node renderizar.mjs                         os oito filmes deitados e os oito altos (celular), em /midia (<id>.mp4, <id>.webm e o cartaz <id>.webp)
   node renderizar.mjs geral lojas-alto        só os pedidos
   node renderizar.mjs geral --olhar 0,3,9     só quadros parados nesses segundos, em saida/ (conferência)
   QPS=30 troca os 60 quadros por segundo; NAVEGADORES=3 é quantos filmes são feitos ao mesmo tempo. Cada filme tem o próprio
   navegador, com uma aba: o Chrome tira uma foto por vez, então mais abas no mesmo navegador não adiantam (4 quadros/s com uma ou oito
   abas; 10 quadros/s com três navegadores). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SITE = path.join(AQUI, "../.."), TELAS = path.join(AQUI, "telas"), COMUM = path.join(TELAS, "_comum"), SAIDA = path.join(AQUI, "saida"), MIDIA = path.join(SITE, "midia");
const FF = "C:/Users/joaonardezz/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.2-full_build/bin/ffmpeg.exe";
const browserExecutable = process.env.NAVEGADOR || "C:/Program Files/Google/Chrome/Application/chrome.exe", chromeMode = "chrome-for-testing", chromiumOptions = { gl: "angle" };
const args = process.argv.slice(2), iO = args.indexOf("--olhar"), olhar = iO >= 0 ? args[iO + 1].split(",").map(Number) : null, so = args.filter((a, i) => !a.startsWith("--") && (iO < 0 || i !== iO + 1)), QPS = +(process.env.QPS || 60), NAVEGADORES = +(process.env.NAVEGADORES || 3);
for (const d of [COMUM, SAIDA]) fs.mkdirSync(d, { recursive: true });

/* o que todos usam: a fonte, as fotos do blog, os logos oficiais e o grão que evita faixas no degradê */
for (const f of ["geist-latin.woff2", "geist-latin-ext.woff2"]) fs.copyFileSync(path.join(SITE, "fontes", f), path.join(COMUM, f));
const roteiros = await import("./src/roteiros.js");
for (const F of Object.values(roteiros.FILMES)) fs.copyFileSync(path.join(SITE, "blog/img", F.post.foto, "capa.webp"), path.join(COMUM, `foto-${F.post.foto}.webp`));
const LOGOS = { "whatsapp.svg": "https://cdn.jsdelivr.net/gh/gilbarbara/logos@875d71c5a8e4aa90a33f8b3ea15b8945de9cc183/logos/whatsapp-icon.svg", "instagram.svg": "https://cdn.jsdelivr.net/gh/tandpfun/skill-icons@7f7e691e71aec64e8354bf697835e009d1ad80f8/icons/Instagram.svg" };
for (const [f, u] of Object.entries(LOGOS)) if (!fs.existsSync(path.join(COMUM, f))) fs.writeFileSync(path.join(COMUM, f), Buffer.from(await (await fetch(u)).arrayBuffer()));
if (!fs.existsSync(path.join(COMUM, "grao.png"))) execFileSync(FF, ["-y", "-v", "error", "-f", "lavfi", "-i", "color=gray:s=256x256,noise=alls=70:allf=u", "-frames:v", "1", path.join(COMUM, "grao.png")]);

const ids = so.length ? so : Object.keys(roteiros.FILMES).flatMap((id) => [id, id + "-alto"]);
for (const id of ids) {   // "destino1" só existe quando algo entra na tela
  const f = path.join(TELAS, id, "medidas.json"), M = JSON.parse(fs.readFileSync(f, "utf8")); M.destino1 = fs.existsSync(path.join(TELAS, id, "destino1.png")); fs.writeFileSync(f, JSON.stringify(M, null, 1));
}
const serveUrl = await bundle({ entryPoint: path.join(AQUI, "src/index.jsx"), publicDir: TELAS, symlinkPublicDir: false });
const fila = [...ids], cortes = [];
const junto = (a) => new Promise((ok, nao) => { const f = spawn(FF, ["-y", "-v", "error", ...a], { stdio: "inherit" }); try { os.setPriority(f.pid, 10); } catch {} f.on("exit", (c) => (c ? nao(new Error("ffmpeg saiu com " + c)) : ok())); });
const COR = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-pix_fmt", "yuv420p"];
async function trabalha() {
  const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromeMode, chromiumOptions }), comum = { serveUrl, browserExecutable, chromeMode, chromiumOptions, puppeteerInstance };
  try { for (let id; (id = fila.shift());) {
    const c = await selectComposition({ ...comum, id, inputProps: { id: id.replace("-alto", ""), alto: id.endsWith("-alto") } }), composition = QPS === c.fps ? c : { ...c, fps: QPS, durationInFrames: Math.round((c.durationInFrames / c.fps) * QPS) }, inputProps = c.props;
    if (olhar) { for (const s of olhar) await renderStill({ ...comum, composition, inputProps, frame: Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps)), output: path.join(SAIDA, `${id}-${String(s).padStart(5, "0")}.jpeg`), imageFormat: "jpeg", jpegQuality: 88 }); console.log(id + ": " + olhar.length + " quadros"); continue; }
    const t0 = Date.now(), mestre = path.join(SAIDA, id + "-mestre.mp4"); let ult = 0;
    await renderMedia({ ...comum, composition, inputProps, codec: "h264", crf: 12, x264Preset: "veryfast", imageFormat: "jpeg", jpegQuality: 95, muted: true, colorSpace: "bt709", concurrency: 1, outputLocation: mestre, onProgress: ({ progress }) => { const x = Math.floor(progress * 4); if (x > ult) { ult = x; console.log(`${id} ${x * 25}% em ${((Date.now() - t0) / 1000).toFixed(0)} s`); } } });
    const s = (e) => path.join(MIDIA, id + "." + e);
    cortes.push(Promise.all([   // a compressão segue ao lado, sem parar o próximo filme
      junto(["-i", mestre, "-an", "-threads", "4", "-c:v", "libx264", "-preset", "slow", "-crf", "25", ...COR, "-movflags", "+faststart", s("mp4")]),
      junto(["-i", mestre, "-an", "-threads", "4", "-c:v", "libvpx-vp9", "-crf", "38", "-b:v", "0", "-row-mt", "1", "-tile-columns", "2", "-deadline", "good", "-cpu-used", "4", ...COR, s("webm")]),
      junto(["-i", mestre, "-frames:v", "1", "-c:v", "libwebp", "-quality", "84", s("webp")]),
    ]).then(() => { fs.rmSync(mestre, { force: true }); console.log(`PRONTO ${id}: ${((Date.now() - t0) / 1000).toFixed(0)} s | mp4 ${(fs.statSync(s("mp4")).size / 1e6).toFixed(2)} MB, webm ${(fs.statSync(s("webm")).size / 1e6).toFixed(2)} MB, cartaz ${(fs.statSync(s("webp")).size / 1e3).toFixed(0)} KB`); }));
  } } finally { await puppeteerInstance.close({ silent: true }); }
}
try { await Promise.all(Array.from({ length: Math.min(NAVEGADORES, ids.length) }, trabalha)); await Promise.all(cortes); } finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
process.exit(0);
