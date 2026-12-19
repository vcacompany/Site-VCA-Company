/* O Vico, assistente do site (19/12/2026): conversa por regras prontas, sem IA. Pergunta, tira dúvidas comuns, mostra os
   horários reais da agenda da VCA e marca a reunião só depois que a pessoa confirma. Nada do que ela escreve sai do navegador
   antes dessa confirmação, e o único destino é a agenda da VCA. Os textos vêm de /chat/<língua>.json (feitos em _blog/textos).
   Carregado pelo /vca.js no primeiro clique. vcaAgente.abrir({ automacao, plano, nicho, de }) */
(function () {
  'use strict';
  var API = 'https://webbhook.vcacompany.com/webhook/', FUSO = 'America/Sao_Paulo';
  var PASSOS = ['nome', 'empresa', 'nicho', 'clientes', 'desafio', 'agenda', 'whats', 'email', 'confere', 'fim'];
  /* ?nicho= e data-nicho → a posição do ramo em T.nichos (o valor que vai para a agenda é sempre o português) */
  var RAMO = { clinica: 0, clinicas: 0, estetica: 1, restaurante: 2, restaurantes: 2, contabilidade: 3, advocacia: 4, eventos: 5, loja: 6, lojas: 6, imobiliaria: 7 };
  var d = document, parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T, caixa, msgs, rola, ops, form, campo, rot, erro, manda, linha, anuncio;   // pedaços da tela
  var s, vez = 0, ultimoFoco = null, horarios = null;

  var cria = function (tag, classe, txt) { var e = d.createElement(tag); if (classe) e.className = classe; if (txt != null) e.textContent = txt; return e; };
  var ICONE = { x: '<path d="m18 6-12 12"/><path d="m6 6 12 12"/>', volta: '<path d="M3 12a9 9 0 1 0 9-9 9.750 9.750 0 0 0-6.740 2.740L3 8"/><path d="M3 3v5h5"/>', sobe: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>' };
  var svg = function (n) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONE[n] + '</svg>'; };
  var poe = function (txt, v) { return String(txt).replace(/\{(\w+)\}/g, function (_, k) { return v[k] == null ? '' : v[k]; }); };
  var limpa = function (t) { return t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var espera = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
  var primeiro = function (n) { return n.trim().split(/\s+/)[0]; };
  var naLingua = function (lista, v) { for (var i = 0; i < lista.length; i++) if (lista[i][0] === v) return lista[i][1]; return v; };

  /* ---------- a janela ---------- */
  function monta() {
    caixa = cria('dialog', 'vc'); caixa.setAttribute('aria-label', T.nome + ', ' + T.papel);
    caixa.innerHTML = '<div class="vc-topo"><img class="vc-logo" src="/imagens/logo-vca.webp" alt="VCA Company" width="87" height="30"><div class="vc-quem"><i class="vca-bola"><img src="/imagens/logo-vca.webp" alt="" width="99" height="34"></i><span><b></b><small></small></span></div><div class="vc-acoes"><button type="button" class="bt-ic vc-zera">' + svg('volta') + '</button><button type="button" class="bt-ic vc-fecha">' + svg('x') + '</button></div><div class="vc-linha"><i></i></div></div>' +
      '<div class="vc-rola" tabindex="-1"><div class="vc-col vc-msgs" role="log" aria-live="polite"></div></div>' +
      '<div class="vc-pe"><div class="vc-col"><div class="vc-ops"></div><form class="vc-form" novalidate><label for="vc-campo"></label><input id="vc-campo" name="resposta" maxlength="300" autocomplete="off" aria-describedby="vc-erro"><span class="vc-site" aria-hidden="true"><input name="site" tabindex="-1" autocomplete="off"></span><button type="submit" class="vc-manda" disabled>' + svg('sobe') + '</button></form><p class="vc-erro" id="vc-erro" role="alert"></p></div></div>';
    var q = function (x) { return caixa.querySelector(x); };
    q('.vc-quem b').textContent = T.nome; q('.vc-quem small').textContent = T.papel;
    msgs = q('.vc-msgs'); rola = q('.vc-rola'); ops = q('.vc-ops'); form = q('.vc-form'); campo = q('#vc-campo'); rot = q('.vc-form label'); erro = q('.vc-erro'); manda = q('.vc-manda'); linha = q('.vc-linha i');
    q('.vc-zera').setAttribute('aria-label', T.recomecar); q('.vc-zera').title = T.recomecar; q('.vc-fecha').setAttribute('aria-label', T.fechar); manda.setAttribute('aria-label', T.enviar);
    q('.vc-fecha').addEventListener('click', function () { caixa.close(); });
    q('.vc-zera').addEventListener('click', function () { comeca({}); });
    caixa.addEventListener('close', function () { d.documentElement.classList.remove('conversa'); d.body.style.overflow = ''; if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus(); });
    campo.addEventListener('input', function () { if (s.passo === 'whats' && T.cod === 'pt') campo.value = mascara(campo.value); manda.disabled = !campo.value.trim(); avisa(''); });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = campo.value.trim(); if (v && !s.ocupado) recebe(v); });
    d.body.appendChild(caixa);
  }
  function avisa(t) { erro.textContent = t; form.classList.toggle('ruim', !!t); if (t) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid'); }
  function desce() { requestAnimationFrame(function () { rola.scrollTo({ top: rola.scrollHeight, behavior: parado ? 'auto' : 'smooth' }); }); }
  function hora() { return new Intl.DateTimeFormat(T.lang, { hour: '2-digit', minute: '2-digit' }).format(new Date()); }

  /* ---------- mensagens ---------- */
  function balao(junto) { var m = cria('div', 'vc-m' + (junto ? ' junto' : '')), f = cria('i', 'vca-bola'), g = cria('img'); g.src = '/imagens/logo-vca.webp'; g.alt = ''; f.appendChild(g); m.appendChild(f); return m; }
  /* o Vico fala uma ou mais frases, com uma pequena pausa antes de cada uma. Devolve falso se a conversa recomeçou no meio */
  async function fala(frases, extra) {
    var minha = vez; s.ocupado = true;
    frases = [].concat(frases);
    for (var i = 0; i < frases.length; i++) {
      var m = balao(i > 0), p = cria('span', 'vc-pontos'); p.innerHTML = '<i></i><i></i><i></i>'; p.setAttribute('role', 'img'); p.setAttribute('aria-label', T.digitando);
      if (!parado) { m.appendChild(p); msgs.appendChild(m); desce(); await espera(Math.min(1150, 380 + frases[i].length * 6)); if (minha !== vez) return false; p.remove(); }
      m.appendChild(cria('p', '', frases[i]));
      if (i === frases.length - 1) { if (extra) m.appendChild(extra); m.appendChild(cria('time', '', hora())); }
      if (parado) msgs.appendChild(m);
      desce();
    }
    s.ocupado = false; return true;
  }
  function eu(t) { msgs.appendChild(cria('div', 'vc-eu', t)); desce(); }
  function opcao(txt, fazer, classe) { var b = cria('button', 'vc-op' + (classe ? ' ' + classe : ''), txt); b.type = 'button'; b.addEventListener('click', function () { if (!s.ocupado) fazer(b); }); ops.appendChild(b); return b; }
  function linkWhats(classe) { var a = cria('a', classe || 'bt bt-s', T.whats_bt); a.href = T.link; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('data-cta', 'whatsapp'); return a; }
  var TIPO = { nome: ['text', 'name'], empresa: ['text', 'organization'], whats: ['tel', 'tel'], email: ['email', 'email'] };
  /* prepara a caixa de escrever para o passo: rótulo, exemplo e teclado do celular */
  function caixaPara(r, ph, tipo) {
    var t = TIPO[tipo] || ['text', 'off'];
    form.hidden = false; rot.textContent = r; campo.placeholder = ph; campo.type = t[0]; campo.autocomplete = t[1]; campo.value = ''; manda.disabled = true; avisa('');
    if (matchMedia('(hover: hover)').matches || t[1] !== 'off') campo.focus({ preventScroll: true });
  }
  function progresso() { linha.style.width = Math.round(PASSOS.indexOf(s.passo) / (PASSOS.length - 1) * 100) + '%'; }

  /* ---------- o caminho da conversa ---------- */
  async function comeca(dados) {
    vez++; s = { passo: 'nome', dados: {}, veio: dados, corrige: null }; horarios = null;
    msgs.textContent = ''; ops.textContent = ''; avisa(''); msgs.appendChild(cria('span', 'vc-dia', T.hoje)); progresso();
    if (dados.nicho && RAMO[dados.nicho] !== undefined) s.nicho = T.nichos[RAMO[dados.nicho]];
    form.hidden = false; caixaPara(T.nome_rot, T.nome_ph, 'nome');
    var ola = dados.automacao && T.nomes[dados.automacao] ? poe(T.olaAutomacao, { automacao: T.nomes[dados.automacao] }) : dados.plano && T.planos[dados.plano] ? poe(T.olaPlano, { plano: T.planos[dados.plano] }) : T.ola;
    if (await fala(ola)) duvidaPronta();
  }
  function duvidaPronta() { opcao(T.duvida, duvidas, 'leve'); }
  function vai(passo) { s.passo = passo; progresso(); return pergunta(); }
  /* mostra a pergunta do passo atual. semFalar: só recoloca as opções (depois de uma dúvida) */
  async function pergunta(semFalar, antes) {
    var v = s.dados, p = s.passo, txt = {
      nome: T.ola[T.ola.length - 1], empresa: poe(T.empresa_p, { nome: primeiro(v.nome || '') }), nicho: s.nicho ? poe(T.nicho_sabido, { empresa: v.empresa, nicho: s.nicho[1] }) : poe(T.nicho_p, { empresa: v.empresa }),
      clientes: T.clientes_p, desafio: T.desafio_p, agenda: T.agenda_p, whats: T.whats_p, email: T.email_p
    }[p];
    ops.textContent = ''; avisa('');
    if (p === 'agenda') return agenda(antes);
    if (p === 'confere') return confere();
    if (!semFalar && !(await fala([].concat(antes || [], txt)))) return;
    if (p === 'nome') caixaPara(T.nome_rot, T.nome_ph, 'nome');
    if (p === 'empresa') caixaPara(T.empresa_rot, T.empresa_ph, 'empresa');
    if (p === 'nicho') {
      if (s.nicho) { opcao(T.sim, function () { eu(T.sim); v.nicho = s.nicho[0]; segue(); }, 'forte'); opcao(T.outro, function () { eu(T.outro); s.nicho = null; pergunta(); }); form.hidden = true; }
      else { T.nichos.forEach(function (n) { opcao(n[1], function () { eu(n[1]); v.nicho = n[0]; segue(); }); }); caixaPara(T.nicho_rot, T.nicho_ph); }
    }
    if (p === 'clientes') { T.clientes.forEach(function (c) { opcao(c[1], function () { eu(c[1]); v.clientes = c[0]; segue(); }); }); form.hidden = true; }
    if (p === 'desafio') { (T.desafios[v.nicho] || T.desafios.padrao).forEach(function (x) { opcao(x[0], function () { eu(x[0]); v.desafio = x[0]; segue(T.ajuda[x[1]]); }); }); caixaPara(T.desafio_rot, T.desafio_ph); }
    if (p === 'whats') caixaPara(T.whats_rot, T.whats_ph, 'whats');
    if (p === 'email') caixaPara(T.email_rot, T.email_ph, 'email');
    duvidaPronta(); desce();
  }
  /* próximo passo, ou de volta à conferência quando a pessoa só corrigiu um dado */
  function segue(antes) {
    if (s.corrige) { s.corrige = null; return vai('confere'); }
    var n = PASSOS[PASSOS.indexOf(s.passo) + 1]; s.passo = n; progresso(); return pergunta(false, antes);
  }
  var EH_PERGUNTA = /\?|^(qual|quais|quanto|quando|como|onde|porque|por que|voces|o que|preciso|funciona|tem |da para|quero falar|what|how|when|where|which|do you|does|can |is it|cual|cuanto|cuando|donde|ustedes|puedo|necesito|quiero hablar)/;
  function recebe(v) {
    var p = s.passo, x = s.dados, t = limpa(v);
    if (s.emDuvida) { eu(v); campo.value = ''; return responde(v); }
    if ((p === 'nome' || p === 'nicho') && t.length > 5 && EH_PERGUNTA.test(t)) { eu(v); campo.value = ''; return responde(v); }
    if (/\?\s*$/.test(v)) { eu(v); campo.value = ''; return responde(v); }
    if (p === 'nome') { if (v.length < 2 || !/\p{L}{2}/u.test(v)) return avisa(T.nome_erro); x.nome = v.slice(0, 80); eu(v); return segue(); }
    if (p === 'empresa') { if (v.length < 2) return avisa(T.empresa_erro); x.empresa = v.slice(0, 80); eu(v); return segue(); }
    if (p === 'nicho') { if (v.length < 2) return avisa(T.nicho_erro); var n = T.nichos.filter(function (y) { return limpa(y[1]) === t || limpa(y[0]) === t; })[0]; x.nicho = n ? n[0] : v.slice(0, 80); eu(v); return segue(); }
    if (p === 'desafio') { if (v.length < 3) return avisa(T.desafio_erro); x.desafio = v.slice(0, 300); eu(v); return segue(T.ajuda.outro); }
    if (p === 'whats') { var f = fone(v); if (!f) return avisa(T.whats_erro); x.whatsapp = f; eu(v); return segue(); }
    if (p === 'email') { if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(v)) return avisa(T.email_erro); x.email = v; eu(v); return segue(); }
    eu(v); campo.value = ''; responde(v);
  }
  /* português: DDD e número (10 ou 11 dígitos, com ou sem 55). Outras línguas: o número com o código do país */
  function fone(v) {
    var n = v.replace(/\D/g, '');
    if (T.cod === 'pt') return n.length >= 10 && n.length <= 13 ? v.trim() : '';
    return n.length >= 8 && n.length <= 15 ? (v.trim()[0] === '+' ? '+' + n : n) : '';
  }
  function mascara(v) {
    var mais = /^\s*\+/.test(v), n = v.replace(/\D/g, ''); if (mais || n.length > 11) return (mais ? '+' : '') + n.slice(0, 13);
    if (n.length < 3) return n; var fim = n.length > 10 ? 7 : 6;
    return '(' + n.slice(0, 2) + ') ' + (n.length <= 6 ? n.slice(2) : n.slice(2, fim) + '-' + n.slice(fim));
  }

  /* ---------- dúvidas: uma lista de respostas prontas, achadas por palavra ---------- */
  async function duvidas() {
    eu(T.duvida); ops.textContent = ''; s.emDuvida = true;
    if (!(await fala(T.duvidas_p))) return;
    mostraDuvidas();
  }
  function mostraDuvidas() {
    ops.textContent = '';
    T.duvidas.forEach(function (x) { opcao(x[0], function () { eu(x[0]); resposta(x); }); });
    opcao(T.seguir, retoma, 'leve'); caixaPara(T.livre_rot, T.livre_ph); desce();
  }
  function responde(v) { var t = limpa(v); return resposta(T.duvidas.filter(function (x) { return new RegExp(limpaRegra(x[1]), 'i').test(t); })[0]); }
  /* as regras são escritas com [cç]; o texto já chega sem acento */
  function limpaRegra(r) { return r.replace(/\[([a-z])[^\]]*\]/gi, '$1'); }
  async function resposta(x) {
    ops.textContent = ''; var pessoa = !x || x === T.duvidas[T.duvidas.length - 1];
    s.emDuvida = true;
    if (!(await fala(x ? x[2] : T.nao_sei, pessoa ? linkWhats() : null))) return;
    opcao(T.seguir, retoma, 'forte'); opcao(T.mais, mostraDuvidas); caixaPara(T.livre_rot, T.livre_ph); desce();
  }
  function retoma() {
    s.emDuvida = false;
    if (s.passo === 'fim') { ops.textContent = ''; form.hidden = true; return fechaFim(); }
    if (s.passo === 'nome') { ops.textContent = ''; return fala(T.ola[T.ola.length - 1].match(/[^.!]+$/)[0].trim()).then(function (ok) { if (ok) pergunta(true); }); }
    return pergunta();
  }

  /* ---------- agenda: os dias e horários livres de verdade ---------- */
  /* o instante de um horário de Brasília (o Brasil está sem horário de verão: sempre -03:00) */
  var instante = function (data, h) { return new Date(data + 'T' + h + ':00-03:00'); };
  var formata = function (dt, o, fuso) { return new Intl.DateTimeFormat(T.lang, Object.assign({ timeZone: fuso || FUSO }, o)).format(dt); };
  var diaLongo = function (data) { return formata(instante(data, '12:00'), { weekday: 'long', day: 'numeric', month: 'long' }); };
  var horaBonita = function (data, h) { return T.cod === 'en' ? formata(instante(data, h), { hour: 'numeric', minute: '2-digit' }) : h; };
  function outroFuso(data, h) { var i = instante(data, h), la = formata(i, { hour: '2-digit', minute: '2-digit', day: 'numeric' }), aqui; try { aqui = new Intl.DateTimeFormat(T.lang, { hour: '2-digit', minute: '2-digit', day: 'numeric' }).format(i); } catch (e) { return ''; } return aqui === la ? '' : new Intl.DateTimeFormat(T.lang, { hour: 'numeric', minute: '2-digit' }).format(i); }
  async function buscaHorarios() {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    try { var r = await fetch(API + 'vca-agenda-horarios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', signal: c.signal }); if (!r.ok) throw new Error(r.status); var j = await r.json(); return (j.dias || []).filter(function (x) { return x.horarios && x.horarios.length; }); }
    finally { clearTimeout(t); }
  }
  async function agenda(antes) {
    var minha = vez; form.hidden = true; ops.textContent = '';
    var busca = horarios ? Promise.resolve(horarios) : buscaHorarios(); busca.catch(function () { });
    if (!(await fala([].concat(antes || [], T.agenda_p)))) return;
    var m = balao(true), cx = cria('div', 'vc-cartao'); cx.appendChild(cria('small', '', T.agenda_buscando)); m.appendChild(cx); msgs.appendChild(m); desce();
    try { horarios = await busca; } catch (e) { horarios = null; }
    if (minha !== vez) return;
    cx.textContent = '';
    if (!horarios || !horarios.length) {
      cx.appendChild(cria('p', '', horarios ? T.agenda_vazia : T.agenda_falha)); var b = cria('div', 'vc-bts'); b.appendChild(linkWhats('bt bt-p'));
      var de = cria('button', 'bt bt-s', T.tentar); de.type = 'button'; de.addEventListener('click', function () { horarios = null; m.remove(); agenda(); }); b.appendChild(de); cx.appendChild(b);
      duvidaPronta(); return desce();
    }
    cx.appendChild(cria('h3', '', T.agenda_titulo)); cx.appendChild(cria('small', '', T.agenda_fuso));
    var dias = cria('div', 'vc-dias'), horas = cria('div', 'vc-horas'); horas.setAttribute('role', 'group'); cx.appendChild(dias); cx.appendChild(horas);
    var mostra = function (x, bt) {
      Array.prototype.forEach.call(dias.children, function (y) { y.setAttribute('aria-pressed', String(y === bt)); });
      horas.textContent = ''; horas.setAttribute('aria-label', diaLongo(x.data));
      x.horarios.forEach(function (h) {
        var b = cria('button', '', horaBonita(x.data, h)), o = outroFuso(x.data, h); b.type = 'button'; if (o) b.appendChild(cria('small', '', poe(T.agenda_local, { hora: o })));
        b.addEventListener('click', function () { if (s.ocupado) return; s.dados.data = x.data; s.dados.hora = h; cx.classList.add('vc-passado'); cx.inert = true; eu(poe(T.escolhi, { dia: diaLongo(x.data), hora: horaBonita(x.data, h) })); if (s.dados.email) vai('confere'); else segue(); });
        horas.appendChild(b);
      });
    };
    horarios.forEach(function (x) {
      var dt = instante(x.data, '12:00'), b = cria('button', '', formata(dt, { weekday: 'short' }).replace('.', '')); b.type = 'button';
      b.appendChild(cria('b', '', formata(dt, { day: 'numeric' }))); b.appendChild(d.createTextNode(formata(dt, { month: 'short' }).replace('.', ''))); b.setAttribute('aria-label', diaLongo(x.data));
      b.addEventListener('click', function () { mostra(x, b); }); dias.appendChild(b);
    });
    mostra(horarios[0], dias.firstChild); duvidaPronta(); desce();
    if (matchMedia('(hover: hover)').matches) horas.firstChild.focus({ preventScroll: true });
  }

  /* ---------- conferência e marcação ---------- */
  async function confere() {
    var v = s.dados, cx = cria('div', 'vc-cartao'), dl = cria('dl'); form.hidden = true; ops.textContent = '';
    var item = function (r, t, menor) { var g = cria('div'), dd = cria('dd', '', t); if (menor) dd.appendChild(cria('small', '', menor)); g.appendChild(cria('dt', '', r)); g.appendChild(dd); dl.appendChild(g); };
    var o = outroFuso(v.data, v.hora);
    item(T.conf_quando, poe(T.escolhi, { dia: diaLongo(v.data), hora: horaBonita(v.data, v.hora) }), T.agenda_fuso + (o ? ' (' + poe(T.agenda_local, { hora: o }) + ')' : '') + '. ' + T.conf_duracao);
    item(T.conf_empresa, v.empresa, naLingua(T.nichos, v.nicho) + ', ' + T.clientes_rot.toLowerCase() + ': ' + naLingua(T.clientes, v.clientes));
    item(T.conf_contato, v.nome, v.whatsapp + ' · ' + v.email);
    var pr = cria('p', 'vc-priv', T.conf_priv + ' '), a = cria('a', '', T.conf_priv_link); a.href = '/privacidade'; a.target = '_blank'; a.rel = 'noopener'; pr.appendChild(a); cx.appendChild(dl); cx.appendChild(pr);
    if (!(await fala(T.conf_p, cx))) return;
    s.cartao = cx;
    opcoesDaConferencia();
  }
  function opcoesDaConferencia() {
    ops.textContent = ''; form.hidden = true;
    opcao(T.conf_sim, marca, 'forte').focus({ preventScroll: true });
    opcao(T.conf_hora, function () { eu(T.conf_hora); s.cartao.classList.add('vc-passado'); vai('agenda'); });
    opcao(T.conf_dados, function () {
      ops.textContent = '';
      [['nome', T.nome_rot], ['empresa', T.empresa_rot], ['nicho', T.nicho_rot], ['whats', T.whats_rot], ['email', T.email_rot]].forEach(function (x) {
        opcao(x[1], function () { eu(x[1]); s.cartao.classList.add('vc-passado'); s.corrige = x[0]; s.nicho = null; s.passo = x[0]; pergunta(x[0] !== 'nicho'); });
      });
      opcao(T.seguir, opcoesDaConferencia, 'leve');
    });
    duvidaPronta(); desce();
  }
  async function marca(b) {
    var v = s.dados, minha = vez; s.ocupado = true; b.textContent = T.marcando; Array.prototype.forEach.call(ops.children, function (x) { x.disabled = true; });
    var corpo = { nome: v.nome, empresa: v.empresa, nicho: v.nicho, clientes: v.clientes, whatsapp: v.whatsapp, email: v.email, desafio: v.desafio || '', site: form.elements.site.value, data: v.data, hora: v.hora, parceiro: window.vcaParceiro || undefined };
    var j = null;
    try { var r = await fetch(API + 'vca-agenda-marcar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); j = await r.json().catch(function () { return {}; }); if (!r.ok || !j.ok) j = { erro: j.erro || true }; } catch (e) { j = { erro: true }; }
    if (minha !== vez) return;
    s.ocupado = false; ops.textContent = '';
    if (j.erro) {
      horarios = null; s.cartao.classList.add('vc-passado');
      if (!(await fala(T.cod === 'pt' && typeof j.erro === 'string' ? j.erro : T.marcar_falha, linkWhats()))) return;
      return vai('agenda');
    }
    eu(T.conf_sim); s.passo = 'fim'; progresso(); s.cartao.classList.add('vc-passado');
    var origem = location.pathname; try { origem = sessionStorage.getItem('vca_origem') || origem; } catch (e) { }
    try { if (window.vcaSite) window.vcaSite('diagnostico_agendado', { nicho: v.nicho, origem: origem }); if (window.gtag) window.gtag('event', 'diagnostico_agendado'); } catch (e) { }
    var ab = null; if (/^https:\/\//.test(j.meet || '')) { ab = cria('a', 'bt bt-s', T.ok_abrir); ab.href = j.meet; ab.target = '_blank'; ab.rel = 'noopener'; }
    if (!(await fala([poe(T.ok_p, { nome: primeiro(v.nome), dia: diaLongo(v.data), hora: horaBonita(v.data, v.hora) }), j.meet ? T.ok_meet : T.ok_sem], ab))) return;
    fechaFim();
  }
  async function fechaFim() {
    if (!(await fala(T.depois))) return;
    ops.textContent = ''; form.hidden = true;
    opcao(T.ver_automacoes, function () { location.href = T.automacoes; }, 'forte'); opcao(T.fechar, function () { caixa.close(); }); duvidaPronta(); desce();
  }

  /* ---------- abrir ---------- */
  async function abrir(dados) {
    dados = dados || {};
    if (!T) { var r = await fetch('/chat/' + (d.documentElement.getAttribute('data-cod') || 'pt') + '.json'); if (!r.ok) throw new Error('chat ' + r.status); T = await r.json(); monta(); if (window.vcaParceiro) T.link += encodeURIComponent(' (indicação: ' + window.vcaParceiro + ')'); }
    if (caixa.open) return;
    ultimoFoco = dados.de || d.activeElement; d.documentElement.classList.add('conversa'); d.body.style.overflow = 'hidden'; caixa.showModal();
    /* quem fechou no meio volta de onde parou, a não ser que tenha clicado em outra automação, plano ou nicho */
    var mesmo = s && ['automacao', 'plano', 'nicho'].every(function (k) { return !dados[k] || dados[k] === s.veio[k]; });
    if (mesmo) { desce(); if (!form.hidden) campo.focus(); } else comeca(dados);
  }
  window.vcaAgente = { abrir: abrir };
})();
