/** @jsxRuntime classic */
/** @jsx cria */
/** @jsxFrag React.Fragment */
/* A primeira cena do filme de restaurante, do jeito que o cliente vive: a plaquinha na mesa, o celular enquadrando o QR Code, a leitura,
   o cardápio de verdade (telas mesa0 a mesa4, a página mesa.html do painel) e o pedido enviado. O celular funciona como uma lente: a tela
   mostra a mesma mesa que está atrás dele. Os tempos são em segundos do filme. */
import React from "react";
import { cria } from "./lingua.jsx";
import { Img } from "remotion";
import { arq, C, mix, mola, p, sai, seno, suave } from "./base.jsx";
import { QR_PATH } from "./qr.js";

export const TM = { some: 0.8, cena: 1.15, celular: 2.1, enquadra: 2.6, leu: 3.45, toca: 4.25, abre: 4.38, mais1: 5.45, mais2: 5.9, ver: 6.5, enviar: 7.45 };   // 21/12: um quinto mais rápida
const pos = (x, y, w, h) => ({ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h });
const LENTE = 1.13, QX = 0, QY = 21;   // o centro do QR Code, medido do centro da cena

/* ---------- a mesa posta, com a plaquinha ---------- */
const LUZES = [[-330, -250, 120, 0.5], [-150, -330, 74, 0.36], [250, -292, 140, 0.46], [392, -120, 92, 0.4], [-440, -40, 96, 0.34], [120, -392, 60, 0.4], [470, -330, 66, 0.3]];
const Cenario = ({ F, t }) => {
  const brilha = ((t * 0.16) % 1) * 220 - 60, sobe = (a) => 1 - p(t, TM.cena + a, 0.95);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
    {/* o salão lá atrás: só as luzes, fora de foco */}
    {LUZES.map(([x, y, r, o], i) => <i key={i} style={{ ...pos(x + Math.sin(t * 0.5 + i) * 5, y, r, r), borderRadius: "50%", background: "radial-gradient(closest-side,rgba(255,236,190,.95),rgba(255,214,140,.75) 78%,rgba(255,214,140,0))", filter: "blur(5px)", opacity: o * (1 - sobe(0.1 + i * 0.03)) }} />)}
    {/* o tampo (fotos/mesa.webp, desenhado por ferramentas/mesa.cjs) */}
    <div style={{ position: "absolute", left: -640, top: 70 + sobe(0) * 330, width: 1280, height: 540 }}><Img src={arq("_comum/mesa.webp")} style={{ width: 1280, height: 540, display: "block" }} />
      {/* a sombra e o reflexo, encostados na base */}
      <div style={{ ...pos(664, 182, 390, 74), borderRadius: "50%", background: "radial-gradient(closest-side,rgba(34,14,4,.6),rgba(34,14,4,0))", opacity: 1 - sobe(0.35) }} />
      <div style={{ ...pos(642, 176, 252, 20), borderRadius: "50%", background: "rgba(28,11,3,.8)", filter: "blur(5px)", opacity: 1 - sobe(0.35) }} />
      <div style={{ position: "absolute", left: 528, top: 178, width: 224, height: 120, background: "linear-gradient(180deg,rgba(255,244,226,.26),rgba(255,244,226,0))", filter: "blur(7px)", opacity: 1 - sobe(0.35) }} /></div>
    {/* a plaquinha: base de madeira e cartão */}
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translateY(${sobe(0.1) * 420}px) rotate(${sobe(0.1) * -5}deg)`, opacity: Math.min(1, p(t, TM.cena + 0.1, 0.4) * 1.5) }}>
      <div style={{ ...pos(0, 8, 300, 424), borderRadius: 22, background: "#fff", boxShadow: "0 1px 0 rgba(255,255,255,.9) inset,0 24px 54px rgba(60,28,8,.3),0 3px 8px rgba(60,28,8,.16)", overflow: "hidden", textAlign: "center" }}>
        <div style={{ height: 78, background: F.marca.cor, color: F.marca.claro, display: "grid", placeItems: "center", fontSize: 27, fontWeight: 500 }}>{F.empresa}</div>
        <svg viewBox="0 0 33 33" width="218" height="218" shapeRendering="crispEdges" style={{ position: "absolute", left: 41, top: 116 }}><path d={QR_PATH} fill="#23120A" /></svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 342, fontSize: 21, fontWeight: 500, color: "#3A1D0C" }}>Aponte a câmera</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 371, fontSize: 16, color: "#8A6A55" }}>Peça daqui, da mesa {F.mesa}</div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(112deg,transparent ${brilha - 14}%,rgba(255,255,255,.3) ${brilha}%,transparent ${brilha + 14}%)` }} />
      </div>
      <div style={{ ...pos(0, 226, 226, 40), borderRadius: 10, background: "linear-gradient(180deg,#C98C5A 0,#A5673A 9px,#84502B 78%,#5E361B)", boxShadow: "inset 0 1.500px 0 rgba(255,240,215,.55)" }} /></div>
  </div>;
};

/* ---------- o telefone: aro de metal, borda preta e a câmera da frente ---------- */
const Telefone = ({ style, children }) => <div style={{ position: "absolute", width: 416, height: 724, borderRadius: 56, background: "linear-gradient(128deg,#8F8A82 0%,#3A3733 16%,#5C5852 34%,#A8A299 50%,#403D38 66%,#2B2926 84%,#77726A 100%)", boxShadow: "0 2px 4px rgba(40,24,8,.18),0 20px 44px rgba(40,24,8,.24),0 52px 110px rgba(40,24,8,.26)", ...style }}>
  {[[-3, 150, 34], [-3, 206, 62], [-3, 280, 62], [415, 222, 92]].map(([x, y, h], i) => <i key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: h, borderRadius: 2, background: "linear-gradient(90deg,#6E6962,#2F2C29)" }} />)}
  <div style={{ position: "absolute", inset: 3.500, borderRadius: 52.500, background: "#0B0A09" }} />
  <div style={{ position: "absolute", left: 13, top: 13, width: 390, height: 698, borderRadius: 43, overflow: "hidden", background: "#0B0A09" }}>{children}<i style={{ position: "absolute", left: 188, top: 10, width: 14, height: 14, borderRadius: "50%", background: "radial-gradient(circle at 40% 36%,#2B3550 0,#0A0A0C 46%)" }} /></div></div>;
/* ---------- o dedo: um toque que anda de botão em botão ---------- */
const Dedo = ({ t, pontos }) => {
  let i = 0; while (i < pontos.length - 1 && t >= pontos[i + 1][0] - 0.45) i++;
  const a = pontos[Math.max(0, i - 1)], b = pontos[i], k = suave(Math.min(1, Math.max(0, (t - b[0] + 0.45) / 0.42))), x = mix(a[1], b[1], k), y = mix(a[2], b[2], k), ve = p(t, pontos[0][0] - 0.5, 0.3) * (1 - p(t, pontos[pontos.length - 1][0] + 0.25, 0.3));
  const aperta = Math.max(...pontos.map(([q]) => Math.sin(Math.min(1, Math.max(0, (t - q + 0.1) / 0.32)) * Math.PI)));
  return ve <= 0 ? null : <>{pontos.map(([q, px, py], j) => { const e = (t - q) / 0.55; return e <= 0 || e >= 1 ? null : <i key={j} style={{ ...pos(px, py, 70, 70), borderRadius: "50%", border: "3px solid rgba(201,155,52,.95)", opacity: 1 - e, transform: `scale(${0.5 + e * 1.1})` }} />; })}
    <i style={{ ...pos(x, y, 46, 46), borderRadius: "50%", background: "rgba(47,30,16,.26)", border: "2px solid rgba(255,255,255,.9)", boxShadow: "0 4px 14px rgba(47,30,16,.3)", opacity: ve, transform: `scale(${1 - 0.24 * aperta})` }} /></>;
};
const Folha = ({ id, f, r, style }) => <div style={{ position: "absolute", left: r[0], top: r[1], width: r[2], height: r[3], overflow: "hidden", ...style }}><Img src={arq(`${id}/${f}.png`)} style={{ position: "absolute", left: -r[0], top: -r[1], width: 390, height: 698, maxWidth: "none" }} /></div>;
const meio = (r) => [r[0] + r[2] / 2, r[1] + r[3] / 2];

export const MesaQR = ({ t, id, F, M, fim, abertura = true }) => {   // fim: o filme já passou daqui (só o celular com o pedido enviado); abertura = false: na abertura quem aparece é o WhatsApp (Filme.jsx)
  const m = M.mesa, inicio = t < TM.cena + 0.6, Cheio = ({ y = 0 }) => <Telefone style={{ left: -208, top: -362 + y }}><Img src={arq(`${id}/mesa4.png`)} style={{ width: 390, height: 698, display: "block" }} /></Telefone>;
  if (fim) return <Cheio />; if (t < TM.some) return abertura ? <Cheio /> : null;
  // o celular sobe pela direita e anda até o QR Code ficar no meio
  const s1 = p(t, TM.celular, 0.85, suave), s2 = p(t, TM.enquadra, 0.85, suave), volta = p(t, TM.abre + 0.1, 0.8, suave);
  const px = mix(mix(400, 214, s1), QX, s2), py = mix(mix(900, 60, s1), 6, s2) * (1 - volta), r = mix(mix(16, 7, s1), 0, s2), lente = mix(mix(1.02, 1.04, s1), LENTE, s2);
  const foco = s2 * 5 * (1 - volta), sai1 = p(t, TM.abre, 0.8, suave), leu = p(t, TM.leu, 0.3), pulsa = Math.sin(Math.min(1, Math.max(0, (t - TM.leu) / 0.45)) * Math.PI), abre = p(t, TM.abre, 0.6, suave), lado = mix(mix(330, 300, s2), 232 * LENTE, p(t, TM.leu - 0.35, 0.45, mola)) + pulsa * 12;
  const qy = 349 + (QY - py) * lente, pil = [195, 570], folha = p(t, TM.ver + 0.08, 0.6), foi = p(t, TM.enviar + 0.1, 0.3), aviso = p(t, TM.enviar + 0.25, 0.5, mola);
  const canto = (x, y, gx, gy) => <path d={`M${x} ${y + gy * 34}V${y + gy * 14}Q${x} ${y} ${x + gx * 14} ${y}H${x + gx * 34}`} fill="none" stroke={leu > 0.5 ? "#F6C945" : "#fff"} strokeWidth="5.500" strokeLinecap="round" />;
  return <>
    {abertura && t < TM.some + 1 && <Cheio y={p(t, TM.some, 1, (k) => k * k * k) * 1150} />}
    {t > TM.cena && sai1 < 1 && <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - sai1, transform: `translateY(${sai1 * 190}px) scale(${1 - sai1 * 0.06})`, filter: foco > 0.05 ? `blur(${foco}px)` : undefined }}><Cenario F={F} t={t} /></div>}
    {t > TM.celular && <Telefone style={{ left: px - 208, top: py - 362, transform: `rotate(${r}deg)` }}><div style={{ position: "absolute", inset: 0, background: "#F0DDB4" }}>
      {abre < 1 && <>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(80% 60% at 50% 22%,#FFF8E6,#EFD9A6)" }} />
        <div style={{ position: "absolute", left: 195, top: 349, width: 0, height: 0, transform: `rotate(${-r}deg) scale(${lente}) translate(${-px}px,${-py}px)` }}><Cenario F={F} t={t} /></div>
        <div style={{ position: "absolute", inset: 0, background: "rgba(246,201,69,.2)", opacity: pulsa * 0.9 }} />
        <svg width="390" height="698" style={{ position: "absolute", inset: 0, opacity: p(t, TM.enquadra, 0.4), filter: "drop-shadow(0 1px 5px rgba(0,0,0,.4))" }}>{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => <g key={a + "" + b}>{canto(195 + (a * lado) / 2, qy + (b * lado) / 2, -a, -b)}</g>)}</svg>
        {leu < 1 && s2 > 0.3 && <div style={{ position: "absolute", left: 195 - lado / 2 + 14, width: lado - 28, top: qy - lado / 2 + 16 + (lado - 32) * (0.5 - 0.5 * Math.cos((t - TM.enquadra) * 5.200)), height: 2.500, borderRadius: 2, background: "linear-gradient(90deg,rgba(246,201,69,0),#F6C945 20%,#F6C945 80%,rgba(246,201,69,0))", opacity: (1 - leu) * s2 }} />}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, background: "rgba(24,16,10,.62)", display: "flex", alignItems: "center", justifyContent: "center", gap: 54, color: "#fff", fontSize: 15 }}><span style={{ opacity: 0.75, width: 48, textAlign: "right" }}>Vídeo</span><span style={{ width: 58, height: 58, borderRadius: "50%", background: "#fff", boxShadow: "0 0 0 4px rgba(24,16,10,.62),0 0 0 7px #fff" }} /><span style={{ color: "#F6C945", fontWeight: 500, width: 48 }}>Foto</span></div>
        <div style={{ ...pos(pil[0], pil[1], 262, 54), borderRadius: 27, background: C.bt, color: C.letra, boxShadow: "0 10px 26px rgba(40,22,6,.36)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 19, fontWeight: 500, opacity: p(t, TM.leu + 0.12, 0.2), transform: `translateY(${(1 - p(t, TM.leu + 0.12, 0.5, mola)) * 34}px) scale(${mix(0.7, 1, p(t, TM.leu + 0.12, 0.5, mola)) - 0.05 * Math.sin(Math.min(1, Math.max(0, (t - TM.toca + 0.05) / 0.3)) * Math.PI)})` }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3F3420" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4.500 4.500 0 0 0 6.400 0l3-3a4.500 4.500 0 0 0-6.400-6.400l-1 1M14 10a4.500 4.500 0 0 0-6.400 0l-3 3A4.500 4.500 0 0 0 11 19.400l1-1" /></svg>Abrir o cardápio</div></>}
      {abre > 0 && <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#F5F5F3", clipPath: abre < 1 ? `inset(${mix(540, 0, abre)}px ${mix(64, 0, abre)}px ${mix(105, 0, abre)}px ${mix(64, 0, abre)}px round ${mix(27, 2, abre)}px)` : undefined }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - abre) * 540}px)` }}><Img src={arq(`${id}/mesa0.png`)} style={{ position: "absolute", width: 390, height: 698 }} />
          {[["mesa1", TM.mais1], ["mesa2", TM.mais2]].map(([f, q]) => t > q && <Img key={f} src={arq(`${id}/${f}.png`)} style={{ position: "absolute", width: 390, height: 698, opacity: p(t, q + 0.04, 0.16) }} />)}
          {folha > 0 && <><div style={{ position: "absolute", inset: 0, background: "rgba(15,23,42,.45)", opacity: folha }} /><Folha id={id} f="mesa3" r={m.folha} style={{ borderRadius: "22px 22px 0 0", transform: `translateY(${(1 - folha) * m.folha[3]}px)` }} /></>}
          {foi > 0 && <><Img src={arq(`${id}/mesa4.png`)} style={{ position: "absolute", width: 390, height: 698, opacity: foi }} />
            {aviso < 1 && <div style={{ position: "absolute", left: 0, top: m.aviso[1] - 14, width: 390, height: m.aviso[3] + 14, background: "#F5F5F3", opacity: foi }} />}
            <Folha id={id} f="mesa4" r={m.aviso} style={{ borderRadius: 16, opacity: Math.min(1, aviso * 2), transform: `translateY(${(1 - aviso) * 60}px) scale(${mix(0.86, 1, aviso)})` }} /></>}</div></div>}
      {t > 4 && <Dedo t={t} pontos={[[TM.toca, pil[0] + 74, pil[1] + 8], [TM.mais1, ...meio(m.mais1)], [TM.mais2, ...meio(m.mais2)], [TM.ver, meio(m.ver)[0] + 40, meio(m.ver)[1]], [TM.enviar, meio(m.enviar)[0] + 84, meio(m.enviar)[1]]]} />}
    </div></Telefone>}
  </>;
};
