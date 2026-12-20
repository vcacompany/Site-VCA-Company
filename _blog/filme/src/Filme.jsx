/* Um filme do site: uma câmera só passeia por uma cena em 3D (o WhatsApp à esquerda, o painel real no meio, a postagem à direita)
   e termina onde começou, para o vídeo repetir sem corte. Os tempos (T) e as posições da câmera ficam aqui; os textos, em roteiros.js. */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { camera, Cursor, DUR, Fundo, Legenda, mix, mola, p, suave } from "./base.jsx";
import { MesaQR, TM } from "./mesa.jsx";
import { Ficha, Painel, Post, TELA, Zap } from "./pecas.jsx";
import { FILMES } from "./roteiros.js";

export const T = { zap: 1.75, falas: [2.35, 3.8, 5, 6.4], ficha: 7.25, abreDestino: 7.45, cai: 8.95, abreAssist: 11.25, digita: 12.75, digitaDur: 1.15, envia: 14.25, responde: 15.85, abrePosts: 18.1, post: 18.7, monta: 18.95, publica: 24, abreVisao: 25.5 };
/* no restaurante, a primeira cena é a da mesa (mesa.jsx) e dura F.mais segundos além: ali vale o tempo do filme (seg); o resto segue
   o mesmo relógio dos outros (t), que fica parado nesse trecho */
const PARA = 3.1;

/* deitado (1920 x 1080) para o computador; alto (1080 x 1350) para o celular: três aparelhos lado a lado, o painel no do meio,
   com a legenda em cima. As telas de cada formato têm pasta própria (telas/<id> e telas/<id>-alto). */
export const Filme = ({ id, M, alto }) => {
  const seg = useCurrentFrame() / useVideoConfig().fps, F = FILMES[id], mais = F.mais || 0, t = seg < PARA ? seg : Math.max(PARA, seg - mais), [W, H] = alto ? TELA.celular : TELA.largo, mundo = ([x, y, w, h]) => [x + w / 2 - W / 2, y + h / 2 - H / 2];
  const ZAP = alto ? [-466, 10] : [-770, 24], POST = alto ? [466, 10] : [770, 24];
  const D0 = M.destino && M.destino.alvo, D = D0 && !alto && D0[2] > 620 ? [D0[0], D0[1], 540, D0[3]] : D0;   // linha muito larga: a câmera enquadra o começo dela, onde está o texto
  const alvo = D ? mundo(D) : [0, 0], A = M.assist, grande = Math.min(1.75, (alto ? 900 : 760) / (D ? D[2] : 400));
  const med = { ...M, resposta: { ...M.resposta, linhas: M.resposta.linhas.filter((l) => l.t !== "Copiar") } };
  const [cx, cy] = mundo(A.caixa), ultima = med.resposta.linhas[med.resposta.linhas.length - 1].r, meio = Math.min(alto ? 260 : 330, (66 + ultima[1] + ultima[3]) / 2) - H / 2;
  // onde cada assunto fica na tela e de que tamanho: [ox, oy, zoom]
  const P = alto ? { todo: [540, 675, 1.17], zap: [540, 862, 1.2], destino: [540, 860, 1.9], escreve: [540, 1010, 2], resposta: [540, 850, 2], post: [540, 862, 1.2] }
    : { todo: [960, 540, 0.93], zap: [1230, 540, 1.3], destino: [1290, 520, grande], escreve: [1330, 610, 1.5], resposta: [836, 520, 1.36], post: [1260, 540, 1.3] };
  // a resposta: no computador, a câmera chega mais perto com a margem esquerda do texto parada no lugar, até a linha mais larga caber
  const largura = Math.max(...med.resposta.linhas.map((l) => (l.r[3] > 30 && l.tag !== "BUTTON" ? 750 : l.t.length * 7.4))), perto = alto ? 1.035 : Math.max(1.03, Math.min(1.7, 1050 / largura) / 1.36), rx0 = alto ? cx : mundo(med.resposta.linhas[0].r.map((v, i) => (i === 2 ? 0 : v)))[0];
  const em = (q, x, y, mais = 1) => ({ ox: P[q][0], oy: P[q][1], s: P[q][2] * mais, x, y, corta: q === "todo" ? 0 : 1 }), y0 = alto ? 0 : 8, ax = alto ? alvo[0] * 0.55 : alvo[0], ay = alto ? Math.min(alvo[1], 190) : alvo[1] + 20;   // em pé, a câmera não anda até o alvo: o aparelho ocupa a largura toda
  const K = [
    { t: 0, ...em("todo", 0, y0) }, { t: 1, ...em("todo", 0, y0, 1.025), parado: 1 },
    ...(mais ? [{ t: 2.1, ...em("zap", ...ZAP, 1.02), ry: 6, rx: 1.5, fosco: 5 }, { t: TM.enquadra, ...em("zap", ...ZAP, 1), ry: 3, rx: 1, fosco: 5, parado: 1 }, { t: TM.leu, ...em("zap", ...ZAP, 0.97), fosco: 5 }, { t: TM.abre, ...em("zap", ...ZAP, 0.99), fosco: 5, parado: 1 }, { t: TM.mais1, ...em("zap", ...ZAP, 0.97), ry: 4, fosco: 5 }, { t: 7.35 + mais, ...em("zap", ...ZAP, 1), ry: 1, fosco: 5, parado: 1 }]
      : [{ t: 2.25, ...em("zap", ...ZAP), ry: 9, rx: 1.5, fosco: 5 }, { t: 7.35, ...em("zap", ...ZAP, 1.06), ry: 3, fosco: 5, parado: 1 }]),
    { t: 8.85 + mais, ...em("destino", ax, ay), ry: alto ? -5 : -8, rx: alto ? 3 : 4 }, { t: 11.1 + mais, ...em("destino", ax, ay, 1.06), ry: -3, rx: 2, parado: 1 },
    { t: 12.45 + mais, ...em("escreve", cx, cy - (alto ? 30 : 60)) }, { t: 14.2 + mais, ...em("escreve", cx, cy - (alto ? 30 : 60), 1.04), parado: 1 },
    { t: 15.35 + mais, ...em("resposta", rx0, meio) }, { t: 18.1 + mais, ...em("resposta", rx0, meio, perto), parado: 1 },
    { t: 19.4 + mais, ...em("post", ...POST), ry: -9, rx: 1.5, fosco: 5 }, { t: 25.3 + mais, ...em("post", ...POST, 1.06), ry: -3, fosco: 5, parado: 1 },
    { t: DUR + mais, ...em("todo", 0, y0) },
  ];
  const c = camera(seg, K), fora = 1 - (c.corta || 0), mascara = c.corta ? `linear-gradient(${alto ? 180 : 90}deg, rgba(0,0,0,${fora}) 0%, rgba(0,0,0,${fora}) ${alto ? 25 : 33}%, #000 ${alto ? 34 : 45}%)` : undefined;
  // os aparelhos do lado saem da frente enquanto o painel é o assunto
  const longe = alto ? 420 : 760, sZ = -longe * p(t, 8.1, 0.9, suave) * (1 - p(t, 25.1, 1.1, suave)), sP = longe * p(t, 2, 1, suave) * (1 - p(t, T.abrePosts - 0.1, 1.2));
  // o voo da ficha, em arco
  const v = p(t, T.ficha + 0.45, T.cai - T.ficha - 0.45, suave), nasce = p(t, T.ficha, 0.45, mola), some = p(t, T.cai - 0.12, 0.2, Easing.linear);
  const fx = mix(ZAP[0] - 60, alvo[0], v), fy = mix(ZAP[1] + 170, alvo[1], v) - Math.sin(v * Math.PI) * 130;
  // o cursor: entra na caixa, escreve e envia
  const env = mundo(A.enviar), c1 = p(t, 11.9, 0.8, suave), c2 = p(t, 13.75, 0.45, suave), vai = p(t, 14.55, 0.5);
  const mx = mix(mix(cx + (alto ? 60 : 170), cx - (alto ? 90 : 150), c1), env[0], c2), my = mix(mix(cy - 170, cy + 6, c1), env[1], c2), toque = t < 13.5 ? (t - 12.65) / 0.45 : (t - T.envia + 0.04) / 0.45;
  const no = (x, y, w = 408, h = 716) => ({ left: x - w / 2, top: y - h / 2, transform: "translateZ(90px)" }), ve = mais ? 1 - p(seg, 1.25, 0.8, suave) * (1 - p(seg, 7.2 + mais, 0.7)) : 1;
  return <AbsoluteFill style={{ fontFamily: "Geist, sans-serif", background: "#FBF4E2" }}>
    <Fundo t={seg} dur={DUR + mais} L={alto ? 1080 : 1920} A={alto ? 1350 : 1080} />
    <div style={{ position: "absolute", inset: 0, perspective: 2400, perspectiveOrigin: `${c.ox}px ${c.oy}px`, WebkitMaskImage: mascara, maskImage: mascara }}>
      <div style={{ position: "absolute", left: c.ox, top: c.oy, width: 0, height: 0, transformStyle: "preserve-3d", transform: `scale3d(${c.s},${c.s},${c.s}) rotateX(${c.rx || 0}deg) rotateY(${c.ry || 0}deg) translate3d(${-c.x}px,${-c.y}px,0)` }}>
        <Painel t={t} id={alto ? id + "-alto" : id} cel={alto} M={med} T={T} temDepois={M.destino1} fosco={c.fosco || 0} ve={ve} />
        {mais ? <div style={{ position: "absolute", left: ZAP[0] + sZ, top: ZAP[1], width: 0, height: 0, transform: "translateZ(90px)" }}><MesaQR t={seg} id={alto ? id + "-alto" : id} F={F} M={M} fim={seg > 9.6 + mais} /></div> : <Zap t={t} F={F} T={T} style={no(ZAP[0] + sZ, ZAP[1])} />}
        <Post t={t} id={id} F={F} T={T} style={no(POST[0] + sP, POST[1])} />
        {t > T.ficha && some < 1 && <Ficha F={F} style={{ left: fx, top: fy, opacity: 1 - some, transform: `translate(-50%,-50%) translateZ(150px) scale(${nasce * mix(1, 0.42, v)})` }} />}
        {t > 11.8 && vai < 1 && <div style={{ position: "absolute", left: 0, top: 0, transform: "translateZ(40px)" }}><Cursor x={mx} y={my} k={p(t, 11.8, 0.3) * (1 - vai)} toque={toque} /></div>}
      </div>
    </div>
    {mais ? <><Legenda t={seg} alto={alto} de={1.95} ate={TM.abre} linhas={F.legendas.zap} /><Legenda t={seg} alto={alto} de={TM.abre + 0.55} ate={7.25 + mais} linhas={F.legendas.zap2} /></> : <Legenda t={t} alto={alto} de={2.05} ate={7.25} linhas={F.legendas.zap} logo="_comum/whatsapp.svg" />}
    <Legenda t={t} alto={alto} de={8.35} ate={10.95} linhas={F.legendas.destino} />
    <Legenda t={t} alto={alto} de={12.1} ate={17.85} linhas={F.legendas.assist} />
    <Legenda t={t} alto={alto} de={19} ate={25.2} linhas={F.legendas.post} logo="_comum/instagram.svg" />
  </AbsoluteFill>;
};
