/* um filme por empresa de exemplo; as medidas das telas vêm de telas/<id>/medidas.json, lidas pelo renderizar.mjs */
import React from "react";
import { Composition, continueRender, delayRender, registerRoot, staticFile } from "remotion";
import { Filme } from "./Filme.jsx";
import { HA, LA, Pagina } from "./artes.jsx";
import { DUR } from "./base.jsx";
import { falar } from "./lingua.jsx";
import { FILMES } from "./roteiros.js";
const espera = delayRender("fonte Geist");
Promise.all(["geist-latin", "geist-latin-ext"].map((f, i) => new FontFace("Geist", `url(${staticFile("_comum/" + f + ".woff2")})`, { weight: "100 900", ...(i ? { unicodeRange: "U+0100-02BA,U+1E00-1E9F,U+20A0-20C0" } : {}) }).load().then((x) => document.fonts.add(x)))).then(() => continueRender(espera));
const ler = async ({ props }) => { const M = await (await fetch(staticFile(props.id + (props.alto ? "-alto" : "") + "/medidas.json"))).json(); return { props: { ...props, M } }; };
const uma = (id, alto) => <Composition key={id + alto} id={alto ? id + "-alto" : id} component={Filme} width={alto ? 1080 : 1920} height={alto ? 1350 : 1080} fps={60} durationInFrames={Math.round((DUR + (FILMES[id].mais || 0)) * 60)} defaultProps={{ id, alto }} calculateMetadata={ler} />;
const arte = (id, n) => <Composition key={id + n} id={"arte-" + id + "-" + n} component={Arte} width={LA} height={HA} fps={60} durationInFrames={1} defaultProps={{ id, n }} />, Arte = ({ id, n }) => (falar(FILMES[id].lingua, FILMES[id]), <Pagina id={id} n={n} F={FILMES[id]} />);
registerRoot(() => <>{Object.keys(FILMES).map((id) => [uma(id, false), uma(id, true), ...[1, 2, 3].map((n) => arte(id, n))])}</>);
