/* tempo, curvas, câmera, legenda e o fundo: o degradê da VCA com os pontos ligados da marca */
import React from "react";
import { Easing, Img, random, staticFile } from "remotion";

export const DUR = 25;   // o filme de restaurante tem mais (roteiros.js), por causa da cena da mesa
export const suave = Easing.bezier(0.62, 0.02, 0.16, 1), sai = Easing.bezier(0.16, 1, 0.3, 1), mola = Easing.bezier(0.3, 1.5, 0.5, 1), seno = Easing.inOut(Easing.sin);
/* de 0 a 1 entre t0 e t0 + d */
export const p = (t, t0, d = 0.5, e = sai) => e(Math.min(1, Math.max(0, (t - t0) / d)));
export const mix = (a, b, k) => a + (b - a) * k;
export const C = { tinta: "#2F2A23", ouro: "#8F6B1E", letra: "#3F3420", bt: "linear-gradient(90deg,#D3AE58 0%,#D7B666 50%,#E1C88C 75%,#E2CB92 100%)" };
export const arq = (f) => staticFile(f);

const N = 54, PONTOS = Array.from({ length: N }, (_, i) => ({ x: random("x" + i) * 2060 - 70, y: random("y" + i) * 1220 - 70, f: random("f" + i) * 6.28, a: 14 + random("a" + i) * 22, r: 2 + random("r" + i) * 2.6 }));
export const Fundo = ({ t, L = 1920, A = 1080, dur = DUR }) => {   // tudo em função do seno da volta inteira: o fim encosta no começo
  const w = (t / dur) * Math.PI * 2, s = Math.sin(w), c = Math.cos(w);
  const P = PONTOS.map((q) => [q.x + Math.sin(w + q.f) * q.a, q.y + Math.cos(w * 2 + q.f) * q.a * 0.7, q.r]), linhas = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); if (d < 230) linhas.push([P[i], P[j], 1 - d / 230]); }
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#FBF4E2" }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(60% 70% at ${80 + s * 6}% ${92 + c * 5}%, #D9B868 0%, rgba(217,184,104,0) 100%), radial-gradient(52% 62% at ${58 + c * 7}% ${-6 + s * 5}%, #EBD6A2 0%, rgba(235,214,162,0) 100%), radial-gradient(46% 60% at ${4 - s * 5}% ${104 + c * 4}%, #E9D199 0%, rgba(233,209,153,0) 100%), radial-gradient(50% 60% at ${10 + s * 5}% ${14 + c * 6}%, #FFFFFF 0%, rgba(255,255,255,0) 100%)` }} />
    <svg width={L} height={A} viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0 }}>
      {linhas.map(([a, b, k], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#B0832A" strokeWidth="1.1" opacity={k * 0.3} />)}
      {P.map((a, i) => <circle key={i} cx={a[0]} cy={a[1]} r={a[2]} fill="#B0832A" opacity=".34" />)}
    </svg>
    <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${arq("_comum/grao.png")})`, opacity: 0.035 }} />
  </div>;
};

/* a câmera: cada posição olha para um ponto do mundo (x, y), com zoom s e giro (rx, ry), e põe esse ponto no lugar (ox, oy) da tela.
   corta: quanto a imagem some do lado esquerdo, onde fica a legenda. parado: trecho de descanso, só uma deriva leve */
export function camera(t, K) {
  let i = 0; while (i < K.length - 1 && t >= K[i + 1].t) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; if (a === b) return a;
  const k = (b.parado ? seno : suave)(Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)))), o = {};
  for (const n of ["x", "y", "s", "rx", "ry", "ox", "oy", "corta", "fosco"]) o[n] = mix(a[n] || 0, b[n] || 0, k);
  return o;
}

/* a legenda: as palavras sobem uma a uma */
export const Legenda = ({ t, de, ate, linhas, logo, alto }) => {
  if (t < de - 0.1 || t > ate + 0.5) return null;
  const fim = p(t, ate, 0.4, Easing.in(Easing.cubic)); let n = 0;
  const palavra = (w, i, cor) => { const k = p(t, de + 0.15 + n++ * 0.07, 0.75); return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", color: cor, opacity: k, transform: `translateY(${(1 - k) * 34}px)` }}>{w + " "}</span>; };
  return <div style={{ position: "absolute", ...(alto ? { left: 84, top: 92, width: 920 } : { left: 100, top: 0, bottom: 0, width: 720 }), display: "flex", flexDirection: "column", justifyContent: "center", opacity: 1 - fim, transform: `translateY(${-fim * 26}px)` }}>
    {logo ? <Img src={arq(logo)} style={{ width: alto ? 72 : 88, height: alto ? 72 : 88, objectFit: "contain", objectPosition: "left", marginBottom: alto ? 22 : 34, opacity: p(t, de, 0.5), transform: `scale(${mix(0.6, 1, p(t, de, 0.6, mola))})`, transformOrigin: "0 50%" }} /> : null}
    <div style={{ fontSize: Math.min(alto ? 74 : 60, (alto ? 1720 : 1400) / Math.max(...linhas.map((l) => l.length))), lineHeight: 1.14, fontWeight: 500 }}><div>{linhas[0].split(" ").map((w, i) => palavra(w, i, C.tinta))}</div><div>{linhas[1].split(" ").map((w, i) => palavra(w, i, C.ouro))}</div></div>
  </div>;
};
export const Certo = ({ cor = "#fff", k = 1, t = 24, e = 2.4 }) => <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={e} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.6 4.6L19 7.500" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - k} /></svg>;
export const Cursor = ({ x, y, toque = 0, k = 1 }) => <div style={{ position: "absolute", left: x, top: y, opacity: k }}>
  <i style={{ position: "absolute", left: -24, top: -24, width: 48, height: 48, borderRadius: "50%", background: "rgba(202,158,53,.42)", opacity: toque > 0 && toque < 1 ? 1 - toque : 0, transform: `scale(${0.3 + toque * 1.2})` }} />
  <svg width="34" height="34" viewBox="0 0 24 24" style={{ position: "absolute", left: -6, top: -3, transform: `scale(${1 - 0.14 * Math.sin(Math.min(1, toque) * Math.PI)})`, filter: "drop-shadow(0 3px 4px rgba(0,0,0,.28))" }}><path d="M4 2l14.500 8.300-6.300 1.700-3.200 5.800z" fill="#14161C" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
</div>;
