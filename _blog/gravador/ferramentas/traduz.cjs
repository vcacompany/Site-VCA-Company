/* As telas do painel em inglês e em espanhol, para os filmes e as fotos das páginas nessas línguas.
   LINGUA=en ou LINGUA=es no fotos-filme.cjs e no fotografar.cjs: um instante antes de cada foto, todo texto da página é trocado pelo de
   textos-telas.txt (português|inglês|espanhol, escrito à mão; "=" repete o português). Nada passa por tradutor automático.
   # é um número: o mesmo # volta no lugar, com a data e o decimal do jeito de cada língua. Frase com " · " é montada pedaço a pedaço.
   O texto original fica guardado em cada pedaço (n.__pt): as medidas continuam achando as peças pelo português (window.__txtPt).
   O que não está na lista aparece no fim como FALTA (nome de pessoa e de empresa fica como está). EXTRAI=arquivo só lista os textos. */
const fs = require("fs"), path = require("path");
const LINGUA = process.env.LINGUA || "", EXTRAI = process.env.EXTRAI || "", faltam = new Map(), vistos = new Map();
const frases = {}; if (LINGUA) for (const l of fs.readFileSync(path.join(__dirname, "textos-telas.txt"), "utf8").split(/\r?\n/)) { const [p, e, s] = l.split("|"); if (p && s != null) { const x = LINGUA === "en" ? e : s.replace(/\$#/g, "$ #"); frases[p] = x === "=" ? p : x; } }
function motor(frases, L) {
  const NUM = /\d+(?:[.,:\/]\d+)*/g, EN = L === "en";
  const M = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split(" "), ME = "January February March April May June July August September October November December".split(" "), MS = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
  const S = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"], SE = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], SS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const cap = (s) => s[0].toUpperCase() + s.slice(1), tempo = {};
  const poe = (p, x) => { const e = EN ? cap(x) : x; tempo[p] = e; tempo[cap(p)] = cap(e); tempo[p.toUpperCase()] = e.toUpperCase(); };
  M.forEach((m, i) => { const x = (EN ? ME : MS)[i]; poe(m, x); if (m !== "maio") poe(m.slice(0, 3), x.slice(0, 3)); else poe("mai", x.slice(0, 3)); }); S.forEach((d, i) => { const x = (EN ? SE : SS)[i]; poe(d, x); poe(d.slice(0, 3), x.slice(0, 3)); if (i && i < 6) poe(d + "-feira", x); });
  const num = (n) => { if (!EN) return n; const p = n.split("/"); if (p.length > 1) return p.length === 3 || (p.length === 2 && p[0].length === 2 && p[1].length === 2) ? [p[1], p[0], ...p.slice(2)].join("/") : n; if (/:/.test(n)) return n; return /^\d{1,3}(\.\d{3})+(,\d+)?$|^\d+,\d+$/.test(n) ? n.replace(/[.,]/g, (c) => (c === "." ? "," : ".")) : n; };
  const acha = (c) => { if (c === "R$") return "$"; if (/^R\$\s?[\d.,]+k$/.test(c)) return (EN ? "$" : "$ ") + c.replace(/^R\$\s?/, ""); if (frases[c] != null) return frases[c]; const ns = c.match(NUM) || [], k = c.replace(NUM, "#"); if (ns.length && frases[k] != null) { let i = 0; return frases[k].replace(/#/g, () => num(ns[i++] || "")); }
    if (tempo[c]) return tempo[c]; if (!/[A-Za-zÀ-ÿ]/.test(c)) return c.replace(NUM, num);
    if (/^R\$/.test(c) && !/[a-zà-ÿ]/i.test(c.slice(2))) return c.replace(/R\$\s?/g, EN ? "$" : "$ ").replace(NUM, num); if (/^[-+−–]?\s?R\$/.test(c) && !/[a-zà-ÿ]/i.test(c.replace("R$", ""))) return c.replace(/R\$\s?/, EN ? "$" : "$ ").replace(NUM, num);
    let m; if ((m = /^R\$\s?([\d.,]+)\s?mil$/.exec(c))) return EN ? "$" + num(m[1]) + "k" : "$ " + m[1] + " mil"; if (/^\d+h$/.test(c)) return c; if ((m = /^(?:([A-Za-zÀ-ÿ]+) )?de (20\d\d)$/.exec(c)) && (!m[1] || tempo[m[1]])) return (m[1] ? tempo[m[1]] + " " : "") + (EN ? "" : "de ") + m[2]; if ((m = /^(\d+)h(\d\d)$/.exec(c))) return m[1] + ":" + m[2];
    if ((m = /^([A-Za-zÀ-ÿ-]+)([\/ ,]+)([\d:\/]+)$/.exec(c)) && tempo[m[1]]) return m[2] === "/" && EN && m[3].length === 4 ? tempo[m[1]] + " " + m[3] : tempo[m[1]] + m[2] + num(m[3]);
    if ((m = /^(\d+) de ([a-zç]+)(?: de (\d+))?$/i.exec(c)) && tempo[m[2]]) return EN ? tempo[m[2]] + " " + m[1] + (m[3] ? ", " + m[3] : "") : m[1] + " de " + tempo[m[2]] + (m[3] ? " de " + m[3] : "");
    if ((m = /^(\d+) ([A-Za-zç]+) [–-] (\d+) ([A-Za-zç]+)$/.exec(c)) && tempo[m[2]] && tempo[m[4]]) return m[1] + " " + tempo[m[2]] + " – " + m[3] + " " + tempo[m[4]];
    return null; };
  const falta = new Set();
  const parte = (c) => { const r = acha(c); if (r != null) return r; if (/[A-Za-zÀ-ÿ]{2}/.test(c)) falta.add(c); return c; };
  const uma = (s) => { const [, a, c0, z] = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), c = c0.replace(/\s+/g, " "); if (!c) return s; let r = acha(c);
    if (r == null && / ?· ?/.test(c)) r = c.split(/( ?· ?)/).map((x, i) => (i % 2 || !x.trim() ? x : parte(x))).join("");
    return a + (r == null ? parte(c) : r) + z; };
  return { uma, falta, tem: (s) => frases[s] != null, mes: (s) => !!tempo[s] };
}
const naPagina = (fonte, frases, L, extrai) => {
  if (!window.__trad) { window.__trad = new Function("return (" + fonte + ")")()(frases, L);
    window.__txtPt = (e) => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let s = ""; while (w.nextNode()) { const n = w.currentNode; s += n.__pt != null && n.__tr === n.nodeValue ? n.__pt : n.nodeValue; } return s; }; }
  const achou = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let ante = null;
  while (w.nextNode()) { const n = w.currentNode, p = n.parentElement; if ((!n.nodeValue.trim() && n.__pt == null) || !p || /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(p.tagName)) continue;
    if (extrai) { achou.push(n.nodeValue.trim().replace(/\s+/g, " ")); continue; }
    const vizinho = ante && ante.parentElement === p && !/\s$/.test(ante.__pt || "") ? ante : null, dono = ante; ante = n; if (n.__tr === n.nodeValue) continue;
    /* "guia" + "s", "dezembro" + "de" + "2026": o painel escreve em pedaços */
    if (n.nodeValue.trim() === "s" && vizinho && window.__trad.tem(vizinho.__pt.trim() + "s")) { const v = window.__trad.uma(vizinho.__pt.trimEnd() + "s"); vizinho.nodeValue = vizinho.__tr = v; n.__pt = n.nodeValue; n.nodeValue = n.__tr = n.nodeValue.replace("s", ""); continue; }
    if (L === "en" && n.nodeValue.trim() === "de" && dono && /^\s*[a-zç]+$/i.test(dono.__pt || "") && window.__trad.mes(dono.__pt.trim())) { n.__pt = n.nodeValue; n.nodeValue = n.__tr = " "; continue; }
    const antes = n.nodeValue, r = window.__trad.uma(antes); n.__pt = antes; n.__tr = r; if (r !== antes) n.nodeValue = r; }
  /* as iniciais dos dias da semana, letra por letra: sete peças seguidas S T Q Q S S D ou D S T Q Q S S */
  if (!extrai) document.querySelectorAll("body *").forEach((e) => { if (e.childElementCount < 7 || e.childElementCount > 60) return; const k = [...e.children].slice(0, 7), t = k.map((x) => x.textContent.trim()).join(""), i = ["STQQSSD", "DSTQQSS"].indexOf(t); if (i < 0) return;
    const l = (L === "en" ? ["MTWTFSS", "SMTWTFS"] : ["LMMJVSD", "DLMMJVS"])[i]; k.forEach((x, n) => { const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); let y; while ((y = w.nextNode())) if (y.nodeValue.trim()) { y.__pt = y.nodeValue; y.nodeValue = y.__tr = l[n]; } }); });
  document.querySelectorAll("[placeholder]").forEach((e) => { if (extrai) achou.push(e.placeholder); else if (e.__ph !== e.placeholder) { e.__ph = window.__trad.uma(e.placeholder); e.placeholder = e.__ph; } });
  return extrai ? achou : [...window.__trad.falta];
};
/* toda página aberta por este navegador fotografa já traduzida */
function traduzir(nav) {
  if (!LINGUA && !EXTRAI) return nav; const nova = nav.newPage.bind(nav);
  nav.newPage = async () => { const pg = await nova(), foto = pg.screenshot.bind(pg);
    /* o painel corre os números quando o texto muda, e leria "$30,370" como 30,37: depois da primeira tradução, troca de texto não anima mais */
    if (LINGUA) await pg.evaluateOnNewDocument(() => { const M = window.MutationObserver; window.MutationObserver = class extends M { constructor(f) { super((ms, o) => { const l = window.__trad ? ms.filter((m) => m.type !== "characterData") : ms; if (l.length) f(l, o); }); } }; }); pg.traduz = () => pg.evaluate(naPagina, motor.toString(), frases, LINGUA, !!EXTRAI); pg.screenshot = async (o) => {
    const l = await pg.traduz(), onde = path.basename(path.dirname((o && o.path) || "")) + "/" + path.basename((o && o.path) || "", ".png");
    for (const x of l) { const m = EXTRAI ? vistos : faltam; if (!m.has(x)) m.set(x, onde); }
    if (LINGUA) await pg.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); return foto(o); }; return pg; };
  return nav;
}
const M = LINGUA ? motor(frases, LINGUA) : null, texto = (s) => (M ? M.uma(s) : s);
const relatorio = () => { if (EXTRAI) fs.writeFileSync(EXTRAI, [...vistos].map(([t, o]) => o + "\t" + t).join("\n")); if (faltam.size) console.log("FALTA\n" + [...faltam].map(([t, o]) => o + "\t" + t).join("\n")); };
module.exports = { LINGUA, EXTRAI, traduzir, texto, relatorio, motor, frases };
