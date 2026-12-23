/* Um filme do site: uma câmera só passeia por uma cena em 3D (o WhatsApp à esquerda, o painel real no meio, a postagem à direita)
   e termina onde começou, para o vídeo repetir sem corte. Os tempos (T) e as posições da câmera ficam aqui; os textos, em roteiros.js.
   21/12 (o João): "muito lentinho, quero mais rápido e um vídeo mais completo, com os outros tipos de automação". Seis cenas em 25 s:
   a conversa, o que ela trouxe cai no painel, uma segunda conversa (lembrete, cobrança, avaliação, laudo), o que ela trouxe cai em
   outra página, o assistente e a postagem. Cada cena tem 2 a 3 s e a câmera não descansa. */
import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { camera, Cursor, DUR, Fundo, Legenda, mix, mola, p, suave } from "./base.jsx";
import { MesaQR, TM } from "./mesa.jsx";
import { Ficha, Painel, Post, TELA, Zap } from "./pecas.jsx";
import { falar } from "./lingua.jsx";
import { FILMES } from "./roteiros.js";

export const T = { zap: 1.0, falas: [1.5, 2.4, 3.2, 4.1], ficha: 4.7, abreDestino: 4.9, cai: 6.1, zap2: 7.3, falas2: [7.9, 8.8, 9.6], ficha2: 9.9, abreDestino2: 10.1, cai2: 11.3,
  abreAssist: 12.6, digita: 13.2, digitaDur: 0.9, envia: 14.3, responde: 15.3, abrePosts: 18.0, post: 18.5, monta: 18.7, publica: 21.8, abreVisao: 23.6 };
/* no restaurante, a primeira cena é a da mesa (mesa.jsx) e dura F.mais segundos além: ali vale o tempo do filme (seg); o resto segue
   o mesmo relógio dos outros (t), que fica parado nesse trecho */
const PARA = 3.1;
/* as datas dos textos ({certidao}, {laudo}) vêm das medidas das telas: assim acompanham o dia em que elas foram fotografadas */
const comDatas = (x, d) => (typeof x === "string" ? x.replace(/\{(\w+)\}/g, (m, k) => (d && d[k]) || m) : Array.isArray(x) ? x.map((y) => comDatas(y, d)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, comDatas(v, d)])) : x);

/* deitado (1920 x 1080) para o computador; alto (1080 x 1350) para o celular: três aparelhos lado a lado, o painel no do meio,
   com a legenda em cima. As telas de cada formato têm pasta própria (telas/<id> e telas/<id>-alto). */
export const Filme = ({ id, M, alto }) => {
  const seg = useCurrentFrame() / useVideoConfig().fps, F = comDatas(FILMES[id], M.datas), mais = F.mais || 0, t = seg < PARA ? seg : Math.max(PARA, seg - mais), [W, H] = alto ? TELA.celular : TELA.largo, mundo = ([x, y, w, h]) => [x + w / 2 - W / 2, y + h / 2 - H / 2];
  falar(F.lingua, F);
  const ZAP = alto ? [-466, 10] : [-770, 24], POST = alto ? [466, 10] : [770, 24];
  // linha muito larga: a câmera enquadra o começo dela, onde está o texto
  const estreita = (D0) => (D0 && !alto && D0[2] > 620 ? [D0[0], D0[1], 540, D0[3]] : D0);
  const D = estreita(M.destino && M.destino.alvo), D2 = estreita(M.destino2 && M.destino2.alvo);
  const alvo = D ? mundo(D) : [0, 0], alvo2 = D2 ? mundo(D2) : alvo, A = M.assist, zoom = (X) => Math.min(1.75, (alto ? 900 : 760) / (X ? X[2] : 400)), grande = zoom(D), grande2 = zoom(D2);
  const med = { ...M, resposta: { ...M.resposta, linhas: M.resposta.linhas.filter((l) => l.t !== "Copiar" && l.t !== "Copy") } };
  const [cx, cy] = mundo(A.caixa), ultima = med.resposta.linhas[med.resposta.linhas.length - 1].r, meio = Math.min(alto ? 260 : 330, (66 + ultima[1] + ultima[3]) / 2) - H / 2;
  // onde cada assunto fica na tela e de que tamanho: [ox, oy, zoom]
  const P = alto ? { todo: [540, 675, 1.17], zap: [540, 862, 1.2], destino: [540, 860, 1.9], destino2: [540, 860, 1.9], escreve: [540, 1010, 2], resposta: [540, 850, 2], post: [540, 862, 1.2] }
    : { todo: [960, 540, 0.93], zap: [1230, 540, 1.3], destino: [1290, 520, grande], destino2: [1290, 520, grande2], escreve: [1330, 610, 1.5], resposta: [836, 520, 1.36], post: [1260, 540, 1.3] };
  // a resposta: no computador, a câmera chega mais perto com a margem esquerda do texto parada no lugar, até a linha mais larga caber
  const largura = Math.max(...med.resposta.linhas.map((l) => (l.r[3] > 30 && l.tag !== "BUTTON" ? 750 : l.t.length * 7.4))), perto = alto ? 1.035 : Math.max(1.03, Math.min(1.7, 1050 / largura) / 1.36), rx0 = alto ? cx : mundo(med.resposta.linhas[0].r.map((v, i) => (i === 2 ? 0 : v)))[0];
  const em = (q, x, y, mais = 1) => ({ ox: P[q][0], oy: P[q][1], s: P[q][2] * mais, x, y, corta: q === "todo" ? 0 : 1 }), y0 = alto ? 0 : 8;
  // em pé, a câmera não anda até o alvo: o aparelho ocupa a largura toda
  // no computador, um alvo perto do pé da página não deixa a câmera mostrar o fundo embaixo do painel: ela sobe o que precisar
  const mira = ([x, y], s) => (alto ? [x * 0.55, Math.min(y, 190)] : [x, Math.min(y + 20, 490 - 560 / s)]), [ax, ay] = mira(alvo, grande), [bx, by] = mira(alvo2, grande2);
  const K = [
    { t: 0, ...em("todo", 0, y0) }, { t: 0.8, ...em("todo", 0, y0, 1.02), parado: 1 },
    ...(mais ? [{ t: 1.7, ...em("zap", ...ZAP, 1.02), ry: 6, rx: 1.5, fosco: 5 }, { t: TM.enquadra, ...em("zap", ...ZAP, 1), ry: 3, rx: 1, fosco: 5, parado: 1 }, { t: TM.leu, ...em("zap", ...ZAP, 0.97), fosco: 5 }, { t: TM.abre, ...em("zap", ...ZAP, 0.99), fosco: 5, parado: 1 }, { t: TM.mais1, ...em("zap", ...ZAP, 0.97), ry: 4, fosco: 5 }, { t: T.ficha - 0.1 + mais, ...em("zap", ...ZAP, 1), ry: 1, fosco: 5, parado: 1 }]
      : [{ t: 1.5, ...em("zap", ...ZAP), ry: 9, rx: 1.5, fosco: 5 }, { t: T.ficha - 0.1, ...em("zap", ...ZAP, 1.06), ry: 3, fosco: 5, parado: 1 }]),
    { t: 5.3 + mais, ...em("destino", ax, ay), ry: alto ? -5 : -8, rx: alto ? 3 : 4 }, { t: 7.15 + mais, ...em("destino", ax, ay, 1.06), ry: -3, rx: 2, parado: 1 },
    { t: 7.85 + mais, ...em("zap", ...ZAP), ry: 9, rx: 1.5, fosco: 5 }, { t: T.ficha2 - 0.1 + mais, ...em("zap", ...ZAP, 1.05), ry: 3, fosco: 5, parado: 1 },
    { t: 10.5 + mais, ...em("destino2", bx, by), ry: alto ? -5 : -8, rx: alto ? 3 : 4 }, { t: 12.45 + mais, ...em("destino2", bx, by, 1.06), ry: -3, rx: 2, parado: 1 },
    { t: 13.1 + mais, ...em("escreve", cx, cy - (alto ? 30 : 60)) }, { t: 14.3 + mais, ...em("escreve", cx, cy - (alto ? 30 : 60), 1.04), parado: 1 },
    { t: 15.1 + mais, ...em("resposta", rx0, meio) }, { t: 17.9 + mais, ...em("resposta", rx0, meio, perto), parado: 1 },
    { t: 18.7 + mais, ...em("post", ...POST), ry: -9, rx: 1.5, fosco: 5 }, { t: 23.5 + mais, ...em("post", ...POST, 1.06), ry: -3, fosco: 5, parado: 1 },
    { t: DUR + mais, ...em("todo", 0, y0) },
  ];
  const c = camera(seg, K), fora = 1 - (c.corta || 0), mascara = c.corta ? `linear-gradient(${alto ? 180 : 90}deg, rgba(0,0,0,${fora}) 0%, rgba(0,0,0,${fora}) ${alto ? 25 : 33}%, #000 ${alto ? 34 : 45}%)` : undefined;
  // os aparelhos do lado saem da frente enquanto o painel é o assunto
  const longe = alto ? 420 : 760, sZ = -longe * p(t, T.cai2 - 0.9, 0.9, suave) * (1 - p(t, DUR - 1.9, 1.1, suave)), sP = longe * p(t, 1.6, 1, suave) * (1 - p(t, T.abrePosts - 0.1, 1.2));
  // o voo de cada ficha, em arco, da conversa até o lugar dela no painel
  const voo = (de, ate, [tx, ty]) => { const v = p(t, de + 0.3, ate - de - 0.3, suave), nasce = p(t, de, 0.4, mola), some = p(t, ate - 0.12, 0.2, Easing.linear); return { v, nasce, some, x: mix(ZAP[0] - 60, tx, v), y: mix(ZAP[1] + 170, ty, v) - Math.sin(v * Math.PI) * 130 }; };
  const F1 = voo(T.ficha, T.cai, alvo), F2 = voo(T.ficha2, T.cai2, alvo2);
  // o cursor: entra na caixa, escreve e envia
  const env = mundo(A.enviar), c1 = p(t, T.abreAssist + 0.1, 0.6, suave), c2 = p(t, T.envia - 0.5, 0.4, suave), vai = p(t, T.envia + 0.25, 0.45);
  const mx = mix(mix(cx + (alto ? 60 : 170), cx - (alto ? 90 : 150), c1), env[0], c2), my = mix(mix(cy - 170, cy + 6, c1), env[1], c2), toque = t < T.digita + 0.4 ? (t - T.digita + 0.05) / 0.45 : (t - T.envia + 0.04) / 0.45;
  const no = (x, y, w = 408, h = 716) => ({ left: x - w / 2, top: y - h / 2, transform: "translateZ(90px)" }), ve = mais ? 1 - p(seg, 1.1, 0.8, suave) * (1 - p(seg, T.ficha - 0.1 + mais, 0.7)) : 1;
  // no restaurante o celular da mesa dá lugar ao WhatsApp enquanto a câmera está no painel; na abertura o WhatsApp (igual ao fim,
  // para o vídeo repetir sem corte) cai para fora da cena e a mesa aparece
  const mesa = mais && t < T.cai + 0.4, caiZap = mais && seg < TM.some + 1 ? p(seg, TM.some, 1, (k) => k * k * k) * 1150 : null;
  return <AbsoluteFill style={{ fontFamily: "Geist, sans-serif", background: "#FBF4E2" }}>
    <Fundo t={seg} dur={DUR + mais} L={alto ? 1080 : 1920} A={alto ? 1350 : 1080} />
    <div style={{ position: "absolute", inset: 0, perspective: 2400, perspectiveOrigin: `${c.ox}px ${c.oy}px`, WebkitMaskImage: mascara, maskImage: mascara }}>
      <div style={{ position: "absolute", left: c.ox, top: c.oy, width: 0, height: 0, transformStyle: "preserve-3d", transform: `scale3d(${c.s},${c.s},${c.s}) rotateX(${c.rx || 0}deg) rotateY(${c.ry || 0}deg) translate3d(${-c.x}px,${-c.y}px,0)` }}>
        <Painel t={t} id={alto ? id + "-alto" : id} cel={alto} M={med} T={T} temDepois={M.destino1} temDepois2={M.destino2_1} fosco={c.fosco || 0} ve={ve} />
        {mesa ? <div style={{ position: "absolute", left: ZAP[0] + sZ, top: ZAP[1], width: 0, height: 0, transform: "translateZ(90px)" }}><MesaQR t={seg} id={alto ? id + "-alto" : id} F={F} M={M} fim={seg > TM.enviar + 0.6} abertura={false} /></div> : <Zap t={t} F={F} T={T} style={no(ZAP[0] + sZ, ZAP[1])} />}
        {caiZap != null && <Zap t={t} F={F} T={T} style={{ ...no(ZAP[0], ZAP[1] + caiZap), transform: "translateZ(100px)" }} />}
        <Post t={t} id={id} F={F} T={T} style={no(POST[0] + sP, POST[1])} />
        {t > T.ficha && F1.some < 1 && <Ficha texto={F.ficha} style={{ left: F1.x, top: F1.y, opacity: 1 - F1.some, transform: `translate(-50%,-50%) translateZ(150px) scale(${F1.nasce * mix(1, 0.42, F1.v)})` }} />}
        {t > T.ficha2 && F2.some < 1 && <Ficha texto={F.ficha2} style={{ left: F2.x, top: F2.y, opacity: 1 - F2.some, transform: `translate(-50%,-50%) translateZ(150px) scale(${F2.nasce * mix(1, 0.42, F2.v)})` }} />}
        {t > T.abreAssist && vai < 1 && <div style={{ position: "absolute", left: 0, top: 0, transform: "translateZ(40px)" }}><Cursor x={mx} y={my} k={p(t, T.abreAssist, 0.3) * (1 - vai)} toque={toque} /></div>}
      </div>
    </div>
    {mais ? <><Legenda t={seg} alto={alto} de={1.6} ate={TM.abre} linhas={F.legendas.zap} /><Legenda t={seg} alto={alto} de={TM.abre + 0.5} ate={T.ficha - 0.1 + mais} linhas={F.legendas.zap1b} /></> : <Legenda t={t} alto={alto} de={1.2} ate={T.ficha - 0.15} linhas={F.legendas.zap} logo="_comum/whatsapp.svg" />}
    <Legenda t={t} alto={alto} de={5.2} ate={7.1} linhas={F.legendas.destino} />
    <Legenda t={t} alto={alto} de={7.55} ate={T.ficha2 - 0.15} linhas={F.legendas.zap2} logo="_comum/whatsapp.svg" />
    <Legenda t={t} alto={alto} de={10.45} ate={12.4} linhas={F.legendas.destino2} />
    <Legenda t={t} alto={alto} de={12.95} ate={17.75} linhas={F.legendas.assist} />
    <Legenda t={t} alto={alto} de={18.85} ate={23.3} linhas={F.legendas.post} logo="_comum/instagram.svg" />
  </AbsoluteFill>;
};
