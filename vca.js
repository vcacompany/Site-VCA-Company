/* Comportamento de todas as páginas do site da VCA (19/12/2026). Sem biblioteca. O site funciona sem este arquivo:
   os links continuam links e os botões principais levam ao WhatsApp. A conversa com o assistente está em /agente.js e só é
   carregada quando alguém clica. */
(function () {
  'use strict';
  var d = document, raiz = d.documentElement, w = window;
  var um = function (s, e) { return (e || d).querySelector(s); }, todos = function (s, e) { return Array.prototype.slice.call((e || d).querySelectorAll(s)); };
  var guarda = { ler: function (k, onde) { try { return (onde || localStorage).getItem(k); } catch (e) { return null; } }, por: function (k, v, onde) { try { (onde || localStorage).setItem(k, v); } catch (e) { } } };
  var parado = w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var economia = !!(navigator.connection && navigator.connection.saveData);
  var conta = function (nome, dados) { if (typeof w.vcaSite === 'function') { try { w.vcaSite(nome, dados); } catch (e) { } } };

  /* ---------- por onde a visita começou ---------- */
  try { if (!guarda.ler('vca_origem', sessionStorage)) guarda.por('vca_origem', location.pathname, sessionStorage); } catch (e) { }

  /* ---------- indicação de parceiro (?parceiro=codigo), guardada por 60 dias ---------- */
  (function () {
    var m = /[?&]parceiro=([^&#]+)/.exec(location.search), c = m ? decodeURIComponent(m[1]) : '';
    if (/^[a-z0-9-]{3,40}$/i.test(c)) guarda.por('vca_parceiro', JSON.stringify({ c: c.toLowerCase(), ate: Date.now() + 60 * 864e5 }));
    var g = null; try { g = JSON.parse(guarda.ler('vca_parceiro') || 'null'); } catch (e) { }
    if (!g || !g.c || g.ate < Date.now()) return;
    w.vcaParceiro = g.c;
    todos('a[href*="wa.me/"]').forEach(function (a) { a.href = a.href.replace(/([?&]text=)([^&]*)/, function (_, p, t) { return p + t + encodeURIComponent(' (indicação: ' + g.c + ')'); }); });
  })();

  /* ---------- claro e escuro ---------- */
  function corDaBarra() { var m = um('meta[name="theme-color"]'); if (m) m.content = raiz.getAttribute('data-theme') === 'light' ? '#FFFFFF' : '#0D0C0A'; }
  corDaBarra();
  todos('.tema').forEach(function (b) {
    b.addEventListener('click', function () {
      var claro = raiz.getAttribute('data-theme') === 'light';
      if (claro) raiz.removeAttribute('data-theme'); else raiz.setAttribute('data-theme', 'light');
      guarda.por('vca-theme', claro ? 'dark' : 'light'); corDaBarra();
    });
  });

  /* ---------- topo, menus e menu do celular ---------- */
  var topo = um('#topo');
  var menus = todos('.topo .mn'), podeMouse = w.matchMedia && matchMedia('(hover: hover)').matches;
  function abre(m, sim) { m.classList.toggle('aberto', sim); m.firstElementChild.setAttribute('aria-expanded', String(sim)); }
  menus.forEach(function (m) {
    var b = m.firstElementChild, t;
    b.addEventListener('click', function () { var s = podeMouse && m.matches(':hover') && m.dataset.mouse ? true : !m.classList.contains('aberto'); menus.forEach(function (x) { abre(x, x === m && s); }); });
    if (podeMouse) {
      m.addEventListener('mouseenter', function () { clearTimeout(t); m.dataset.mouse = '1'; menus.forEach(function (x) { abre(x, x === m); }); });
      m.addEventListener('mouseleave', function () { t = setTimeout(function () { delete m.dataset.mouse; abre(m, false); }, 160); });
    }
    m.addEventListener('focusout', function (e) { if (e.relatedTarget && !m.contains(e.relatedTarget)) abre(m, false); });
  });
  d.addEventListener('click', function (e) { menus.forEach(function (m) { if (!m.contains(e.target)) abre(m, false); }); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    menus.forEach(function (m) { if (m.classList.contains('aberto')) { abre(m, false); if (m.contains(d.activeElement)) m.firstElementChild.focus(); } });
    if (gaveta && !gaveta.hidden) fechaGaveta();
  });
  var gaveta = um('#gaveta'), abridor = um('.abre-menu');
  function fechaGaveta() { gaveta.hidden = true; d.body.style.overflow = ''; abridor.setAttribute('aria-expanded', 'false'); abridor.focus(); }
  if (gaveta && abridor) {
    abridor.addEventListener('click', function () { gaveta.hidden = false; d.body.style.overflow = 'hidden'; abridor.setAttribute('aria-expanded', 'true'); um('.fecha-menu', gaveta).focus(); });
    um('.fecha-menu', gaveta).addEventListener('click', fechaGaveta);
    gaveta.addEventListener('click', function (e) { if (e.target.closest('a')) { gaveta.hidden = true; d.body.style.overflow = ''; } });
    gaveta.addEventListener('keydown', function (e) {   // o foco não sai do menu aberto
      if (e.key !== 'Tab') return;
      var f = todos('a, button, summary', gaveta).filter(function (x) { return x.offsetParent; }), p = f[0], u = f[f.length - 1];
      if (e.shiftKey && d.activeElement === p) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && d.activeElement === u) { e.preventDefault(); p.focus(); }
    });
    if (w.matchMedia) matchMedia('(min-width: 1041px)').addEventListener('change', function (e) { if (e.matches && !gaveta.hidden) fechaGaveta(); });
  }

  /* ---------- textos editados no painel da VCA (só português) ----------
     Entram os guardados da visita anterior na hora e os novos assim que chegam. Sem resposta, fica o texto da página. */
  var VIDEO_DO_SITE = '/videos/vca-institucional.mp4';
  function poeTextos(t) {
    if (!t) return;
    todos('[data-ed]').forEach(function (e) { var v = t[e.getAttribute('data-ed')]; if (typeof v === 'string' && v.trim() && e.textContent !== v) e.textContent = v; });
    var novo = t['sobre.video'];
    var li = um('[data-linkedin]'), pagina = t['rodape.linkedin'];
    if (li && typeof pagina === 'string' && /^https:\/\/([a-z]+\.)?linkedin\.com\/\S+$/i.test(pagina.trim())) { li.href = pagina.trim(); }
    if (typeof novo === 'string' && /^https:\/\/\S+$/.test(novo.trim()) && novo.trim().slice(-VIDEO_DO_SITE.length) !== VIDEO_DO_SITE) todos('.sb-video video').forEach(function (v) { if (v.getAttribute('src') !== novo.trim()) { v.removeAttribute('poster'); v.removeAttribute('data-dur'); v.src = novo.trim(); } });
  }
  if (um('[data-ed]')) {
    var salvo = null; try { salvo = JSON.parse(guarda.ler('vca-site-textos') || 'null'); } catch (e) { }
    poeTextos(salvo);
    if (w.fetch && location.hostname.slice(-14) === 'vcacompany.com') fetch('https://dashboard.vcacompany.com/api/site/conteudo?site=vca').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.dados) { guarda.por('vca-site-textos', JSON.stringify(j.dados)); poeTextos(j.dados); } }).catch(function () { });
  }

  /* ---------- setas dos carrosséis ---------- */
  todos('[data-setas]').forEach(function (s) {
    var t = d.getElementById(s.getAttribute('data-setas')), b = todos('button', s);
    if (!t || b.length < 2) return;
    var passo = function () { var a = t.children[0], c = t.children[1]; return c ? c.offsetLeft - a.offsetLeft : t.clientWidth; };
    var anda = function (n) { t.scrollBy({ left: n * passo(), behavior: parado ? 'auto' : 'smooth' }); };
    b[0].addEventListener('click', function () { anda(-1); }); b[1].addEventListener('click', function () { anda(1); });
    var ver = function () { b[0].disabled = t.scrollLeft < 8; b[1].disabled = t.scrollLeft > t.scrollWidth - t.clientWidth - 8; s.hidden = t.scrollWidth <= t.clientWidth + 8; };
    var agenda; t.addEventListener('scroll', function () { cancelAnimationFrame(agenda); agenda = requestAnimationFrame(ver); }, { passive: true });
    w.addEventListener('resize', ver); ver();
  });

  /* ---------- os pontos dourados ligados por linhas, atrás do começo da página ----------
     Só no computador, sem economia de dados e sem pedido de menos movimento. Para quando sai da tela. */
  var pontos = um('.pontos');
  if (pontos && !parado && !economia && w.matchMedia && matchMedia('(min-width: 1041px) and (hover: hover)').matches && pontos.getContext) (function () {
    var x = pontos.getContext('2d'), L, A, lista = [], mouse = null, vendo = false, rodando = false;
    function mede() { var r = Math.min(w.devicePixelRatio || 1, 2); L = pontos.clientWidth; A = pontos.clientHeight; pontos.width = L * r; pontos.height = A * r; x.setTransform(r, 0, 0, r, 0, 0); }
    function semeia() { lista = []; for (var i = 0; i < 38; i++) lista.push({ x: Math.random() * L, y: Math.random() * A, vx: (Math.random() - .5) * .34, vy: (Math.random() - .5) * .34, r: 1.2 + Math.random() * 1.5 }); }
    function quadro() {
      if (!vendo || d.hidden) { rodando = false; return; }
      x.clearRect(0, 0, L, A);
      lista.forEach(function (p, i) {
        p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > L) p.vx *= -1; if (p.y < 0 || p.y > A) p.vy *= -1;
        if (mouse) { var mx = p.x - mouse.x, my = p.y - mouse.y, q = Math.sqrt(mx * mx + my * my) || 1; if (q < 130) { p.x += mx / q * .9; p.y += my / q * .9; } }
        for (var j = i + 1; j < lista.length; j++) { var o = lista[j], dx = p.x - o.x, dy = p.y - o.y, dist = Math.sqrt(dx * dx + dy * dy); if (dist < 190) { x.strokeStyle = 'rgba(202,158,53,' + (1 - dist / 190) * .3 + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(o.x, o.y); x.stroke(); } }
        x.fillStyle = 'rgba(202,158,53,.6)'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill();
      });
      requestAnimationFrame(quadro);
    }
    function liga() { if (!rodando && vendo && !d.hidden) { rodando = true; requestAnimationFrame(quadro); } }
    mede(); semeia();
    w.addEventListener('resize', function () { mede(); semeia(); });
    w.addEventListener('mousemove', function (e) { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
    d.addEventListener('visibilitychange', liga);
    if ('IntersectionObserver' in w) new IntersectionObserver(function (l) { vendo = l[l.length - 1].isIntersecting; liga(); }).observe(pontos.parentNode); else { vendo = true; liga(); }
  })();

  /* ---------- o player de todo vídeo com som (23/12, pedido do João): o mesmo do curso no painel ----------
     Os controles ficam embaixo do vídeo, em fundo limpo, sem a faixa escura do navegador. Em tela cheia passam para cima dele e somem
     com o mouse parado. caixa: o que vai para a tela cheia; quadro: só o vídeo. começa: o que fazer antes do primeiro play. */
  var NOMES = { en: ['Play', 'Pause', 'Mute', 'Unmute', 'Volume', 'Position in the video', 'Full screen', 'Exit full screen'], es: ['Reproducir', 'Pausar', 'Silenciar', 'Activar el sonido', 'Volumen', 'Posición del video', 'Pantalla completa', 'Salir de la pantalla completa'] }[(raiz.lang || '').slice(0, 2)]
    || ['Assistir', 'Pausar', 'Tirar o som', 'Ligar o som', 'Volume', 'Posição do vídeo', 'Tela cheia', 'Sair da tela cheia'];
  function jogador(caixa, quadro, v, comeca) {
    var ic = function (c, p) { return '<svg class="' + c + '" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; }, fala = '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.400 3.400a.7.7 0 0 0 1.200-.5z"/>', toca = '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>', x = '<path d="M18 6 6 18M6 6l12 12"/>';
    var ctl = d.createElement('div'); ctl.className = 'jg-ctl';
    ctl.innerHTML = '<input type="range" class="jg-pos" min="0" max="1000" step="1" value="0" aria-label="' + NOMES[5] + '"><div class="jg-lin"><button type="button" class="jg-toca">' + ic('i-toca', toca) + ic('i-pausa', '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>') + '</button><button type="button" class="jg-som">' + ic('i-som', fala + '<path d="M16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.800"/>') + ic('i-mudo', fala + '<path d="m22 9-6 6M16 9l6 6"/>') + '</button><input type="range" class="jg-vol" min="0" max="1" step="0.05" aria-label="' + NOMES[4] + '"><span class="jg-tempo"></span><button type="button" class="jg-tela">' + ic('i-cheia', '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>') + ic('i-sai', '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>') + '</button></div>';
    caixa.classList.add('jg'); quadro.insertAdjacentHTML('beforeend', '<button type="button" class="jg-grande" aria-label="' + NOMES[0] + '">' + ic('', toca) + '</button><button type="button" class="jg-sair">' + ic('', x) + '<span>' + NOMES[7] + '</span></button>'); quadro.insertAdjacentElement('afterend', ctl);
    var e = function (c) { return um('.jg-' + c, caixa); }, pos = e('pos'), vol = e('vol'), bt = e('toca'), bs = e('som'), tela = e('tela'), relogio;
    var min = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); };
    var cheia = function () { return (d.fullscreenElement || d.webkitFullscreenElement) === caixa; };
    function alterna() { if (!v.paused) return v.pause(); if (comeca) comeca(); caixa.classList.add('comecou'); var p = v.play(); if (p) p.catch(function () { }); }
    function anda() {
      var p = v.duration ? v.currentTime / v.duration : 0, t = min(v.currentTime) + ' / ' + min(v.duration || v.getAttribute('data-dur'));
      pos.value = Math.round(p * 1000); pos.style.setProperty('--p', p * 100 + '%'); pos.setAttribute('aria-valuetext', t); e('tempo').textContent = t;
    }
    function som() { var m = v.muted || !v.volume; bs.classList.toggle('mudo', m); bs.setAttribute('aria-label', NOMES[m ? 3 : 2]); vol.value = m ? 0 : v.volume; vol.style.setProperty('--p', vol.value * 100 + '%'); }
    function estado() { var t = !v.paused; caixa.classList.toggle('tocando', t); bt.setAttribute('aria-label', NOMES[t ? 1 : 0]); }
    function mexeu() { caixa.classList.remove('quieto'); clearTimeout(relogio); if (cheia()) relogio = setTimeout(function () { caixa.classList.add('quieto'); }, 2600); }
    function telaCheia() {
      if (cheia()) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      var f = caixa.requestFullscreen || caixa.webkitRequestFullscreen;
      if (f) { var p = f.call(caixa); if (p && p.catch) p.catch(function () { }); bt.focus({ preventScroll: true }); }   // no foco, a barra de espaço pausa em vez de sair
      else if (v.webkitEnterFullscreen) try { v.webkitEnterFullscreen(); } catch (x) { }   // iPhone: a tela cheia é a do próprio aparelho
    }
    function mudou() { var c = cheia(); caixa.classList.toggle('cheia', c); tela.setAttribute('aria-label', NOMES[c ? 7 : 6]); mexeu(); }
    /* o volume escolhido fica para o próximo vídeo. No iPhone quem manda é o botão do aparelho: a régua não aparece */
    var g = parseFloat(guarda.ler('vca_volume')); v.volume = .5; if (v.volume !== .5) vol.hidden = true; v.volume = g >= 0 && g <= 1 ? g || .6 : 1;
    [bt, e('grande')].forEach(function (b) { b.addEventListener('click', alterna); });
    v.addEventListener('click', function () { if (caixa.classList.contains('comecou')) alterna(); });
    bs.addEventListener('click', function () { if (v.muted || !v.volume) { v.muted = false; if (!v.volume) v.volume = .6; } else v.muted = true; });
    [tela, e('sair')].forEach(function (b) { b.addEventListener('click', telaCheia); });
    pos.addEventListener('input', function () { if (v.duration) v.currentTime = pos.value / 1000 * v.duration; anda(); });
    pos.addEventListener('keydown', function (k) { var n = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[k.key]; if (n && v.duration) { k.preventDefault(); v.currentTime = Math.min(v.duration, Math.max(0, v.currentTime + n)); anda(); } });
    vol.addEventListener('input', function () { v.volume = +vol.value; v.muted = !+vol.value; guarda.por('vca_volume', vol.value); });
    ['play', 'pause', 'ended'].forEach(function (k) { v.addEventListener(k, estado); });
    ['timeupdate', 'seeked', 'loadedmetadata', 'loadstart'].forEach(function (k) { v.addEventListener(k, anda); }); v.addEventListener('volumechange', som);
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (k) { d.addEventListener(k, mudou); });
    caixa.addEventListener('mousemove', mexeu); caixa.addEventListener('touchstart', mexeu, { passive: true }); caixa.addEventListener('keydown', mexeu);
    /* com o vídeo começado e na tela, o botão da conversa sai da frente dos controles */
    var aqui = false; function assiste() { raiz.classList.toggle('assistindo', aqui && caixa.classList.contains('comecou')); }
    ['playing', 'pause', 'ended'].forEach(function (k) { v.addEventListener(k, function () { setTimeout(assiste); }); });
    if ('IntersectionObserver' in w) new IntersectionObserver(function (l) { aqui = l[l.length - 1].intersectionRatio > .3; assiste(); }, { threshold: [0, .3, .6] }).observe(quadro);
    anda(); som(); estado(); mudou();
    return { toca: alterna, foca: function () { bt.focus({ preventScroll: true }); } };
  }

  /* ---------- os filmes: o vídeo só baixa quando está perto de aparecer e só toca na tela ----------
     A fonte é escolhida uma vez por filme e não muda mais. 4K só entra quando o filme aparece maior que a versão de 1080 linhas
     (mais de 2000 pontos de largura); fora isso ela pesa o dobro para mostrar a mesma imagem. Fica a menor também com economia de dados,
     conexão 2g ou 3g, ou quando o aparelho responde que não toca 4K liso. Entre AV1 e H.264, vale a que o aparelho toca sem esforço. */
  function fontes(v) {
    var g = JSON.parse(v.getAttribute('data-fontes'))[w.matchMedia && matchMedia('(max-width: 720px)').matches ? 1 : 0], mc = navigator.mediaCapabilities;
    if (!g.k || economia || v.clientWidth * (w.devicePixelRatio || 1) < 2000 || /2g|3g/.test((navigator.connection || {}).effectiveType || '')) return Promise.resolve(g.n);
    if (!mc || !mc.decodingInfo) return Promise.resolve(g.k.f.concat(g.n));
    return Promise.all(g.k.f.map(function (x) { try { return mc.decodingInfo({ type: 'file', video: { contentType: x.t, width: g.k.w, height: g.k.h, bitrate: x.b, framerate: g.k.q } }).catch(function () { return null; }); } catch (e) { return null; } })).then(function (l) {
      if (!l.some(Boolean)) return g.k.f.concat(g.n);   // o navegador não soube responder: 4K, com a menor de reserva
      var liso = g.k.f.filter(function (x, i) { return l[i] && l[i].supported && l[i].smooth; }), leve = g.k.f.filter(function (x, i) { return l[i] && l[i].smooth && l[i].powerEfficient; });
      return liso.length ? leve.concat(liso.filter(function (x) { return leve.indexOf(x) < 0; }), g.n) : g.n;
    });
  }
  /* Nos primeiros instantes a montagem da página disputa a placa de vídeo e o filme engasgaria. Ele começa assim que a tela mostra
     12 quadros seguidos no ritmo, ou em 1,2 s no máximo (21/12: "o vídeo não começa na hora"; antes esperava 1 s e a página inteira).
     A espera não aparece: o cartaz é igual ao primeiro quadro. Em aba escondida o relógio de quadros para: vale o limite. */
  var calma = null;
  function assenta() {
    if (!calma) calma = new Promise(function (pronto) {
      var antes = 0, bons = 0, limite = performance.now() + 1200, fim = setTimeout(pronto, 1300);
      requestAnimationFrame(function passo(t) { bons = antes && t - antes < 24 ? bons + 1 : 0; antes = t; if (bons >= 12 || t > limite) { clearTimeout(fim); pronto(); } else requestAnimationFrame(passo); });
    });
    return calma;
  }
  /* 23/12 (o João: "não quero todos os vídeos rodando de uma vez"): toca um filme só, o que mais aparece na tela. Os outros esperam a vez,
     parados onde estavam. A troca espera a rolagem passar de um para o outro, sem ficar indo e voltando. */
  var filmes = [], vezDe = null;
  function escolhe() {
    var m = null; filmes.forEach(function (x) { if (x.parte >= .35 && (!m || x.parte > m.parte + .02)) m = x; });
    if (vezDe && m && m !== vezDe && vezDe.parte >= .35 && m.parte < vezDe.parte + .15) m = vezDe;
    if (m === vezDe) return; var antes = vezDe; vezDe = m; if (antes) antes.vai(false); if (m) m.vai(true);
  }
  /* quem baixou a versão de 4K (ou de 1440, no vídeo do topo) e está perdendo quadros passa para a de 1080, no mesmo ponto */
  function vigia(v, menores) {
    var q0 = v.getVideoPlaybackQuality && v.getVideoPlaybackQuality(); if (!q0 || !v.videoWidth || v.videoWidth < 2200) return;
    setTimeout(function () {
      var q = v.getVideoPlaybackQuality(), n = q.totalVideoFrames - q0.totalVideoFrames; if (v.paused || n < 40 || (q.droppedVideoFrames - q0.droppedVideoFrames) / n < .1) return;
      var t = v.currentTime; v.textContent = ''; menores.forEach(function (x) { var s = d.createElement('source'); s.src = x.u; s.type = x.t; v.appendChild(s); });
      v.load(); v.currentTime = t; var p = v.play(); if (p) p.catch(function () { });
    }, 2500);
  }
  todos('.filme').forEach(function (f) {
    var som = um('.filme-som', f), comSom = false, volta = false, eu = { parte: 0, vai: function (s) {
      vendo = s; if (!comSom) return toca();
      if (d.fullscreenElement) return; if (!s) { volta = !v.paused; v.pause(); } else if (volta) { var p = v.play(); if (p) p.catch(function () { }); }   // com som: sai da tela, para; volta, continua
    } }; filmes.push(eu);
    var v = um('video', f), b = um('.filme-pausa', f), q = f.firstElementChild, jogo = som && jogador(q, um('.inst-tela', f), v), vendo = false, quer = !parado && !economia, posta = null;
    function estado() { b.classList.toggle('parado', !quer); b.setAttribute('aria-label', f.getAttribute(quer ? 'data-pausar' : 'data-tocar')); }
    function prepara() {
      if (!posta) posta = fontes(v).then(function (l) { l.forEach(function (x) { var s = d.createElement('source'); s.src = x.u; s.type = x.t; v.appendChild(s); }); v.preload = 'metadata'; v.load(); });
      return posta;
    }
    /* enquanto a página assenta, o vídeo já vai baixando; começa assim que dá para tocar (o resto segue baixando), ou em mais 2 s no máximo */
    function folga() { v.preload = 'auto'; return assenta().then(function () { return v.readyState > 2 ? 0 : new Promise(function (k) { v.addEventListener('canplay', k, { once: true }); setTimeout(k, 2000); }); }); }
    function toca() { if (comSom) return; if (vendo && quer) prepara().then(folga).then(function () { if (!vendo || !quer || comSom) return; var p = v.play(); if (p) p.catch(function () { }); }); else v.pause(); }
    v.addEventListener('playing', function () { f.classList.add('tocou'); });
    v.addEventListener('playing', function () { vigia(v, JSON.parse(v.getAttribute('data-fontes'))[w.matchMedia && matchMedia('(max-width: 720px)').matches ? 1 : 0].n); }, { once: true });   // até aqui quem aparece é o cartaz, igual ao primeiro quadro
    b.addEventListener('click', function () { quer = !quer; estado(); if (quer) vendo = true; toca(); });
    /* sem botão à vista: se o aparelho não deixou tocar sozinho (bateria fraca, economia de dados), um toque no filme começa. Nunca pausa */
    f.addEventListener('click', function (e) {
      if (som || !v.paused || b.contains(e.target)) return;
      quer = vendo = true; estado(); if (!posta) return toca();
      var p = v.play(); if (p) p.catch(function () { });
    });
    /* o vídeo do topo pula o começo preto enquanto toca mudo; o botão liga o som e volta para o primeiro segundo. No fim, segue mudo */
    if (v.hasAttribute('data-inicio')) v.addEventListener('loadedmetadata', function () { if (!comSom) v.currentTime = +v.getAttribute('data-inicio'); }, { once: true });
    if (som) f.addEventListener('click', function (e) {   // vale o clique em qualquer parte do vídeo
      if (comSom || b.contains(e.target)) return;
      function liga() {
        v.muted = false; v.loop = false; v.removeAttribute('aria-hidden'); try { v.currentTime = 0; } catch (e) { }
        muda(true); var p = v.play(); if (p) p.catch(function () { }); jogo.foca();
        f.scrollIntoView({ block: 'center', behavior: parado ? 'auto' : 'smooth' });
      }
      comSom = quer = vendo = true; estado(); if (um('source', v)) liga(); else prepara().then(liga);
    });
    if (som) v.addEventListener('ended', function () {
      if (!comSom) return; comSom = false; v.muted = true; v.loop = true; v.setAttribute('aria-hidden', 'true'); muda(false);
      if (d.fullscreenElement) d.exitFullscreen(); toca();
    });
    /* com som, o vídeo encolhe só o que faltar para ele e os controles caberem juntos na tela, em um movimento só */
    function muda(ligado) {
      var antes = q.offsetWidth; f.classList.toggle('com-som', ligado); q.classList.toggle('comecou', ligado); var k = antes / q.offsetWidth;
      if (q.animate && !parado && !d.fullscreenElement && Math.abs(k - 1) > .01) q.animate([{ transform: 'scale(' + k + ')' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    }
    estado();
    if (!('IntersectionObserver' in w)) return;
    /* o filme do início (cedo) já começa a baixar e a tocar com a página ainda abrindo; os outros esperam a página terminar de abrir,
       para não atrasar o resto */
    var olha = function () {
      var perto = new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting && quer) { perto.disconnect(); prepara(); } }, { rootMargin: '50% 0px' }); perto.observe(f);
      new IntersectionObserver(function (l) { var x = l[l.length - 1]; eu.parte = x.intersectionRect.height / Math.min(x.boundingClientRect.height || 1, w.innerHeight); escolhe(); }, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(f);
    };
    if (f.classList.contains('cedo') || d.readyState === 'complete') olha(); else w.addEventListener('load', olha);
  });
  /* o filme grande entra inclinado para trás e endireita conforme a pessoa desce */
  var giram = parado ? [] : todos('.filme.gira');
  if (giram.length) (function () {
    var agenda = 0;
    function mexe() {
      agenda = 0;
      var alt = w.innerHeight, rolou = w.pageYOffset;
      giram.forEach(function (f) {   // conta a partir de onde o filme aparece: assim entra inclinado em qualquer tamanho de tela
        var topo = f.getBoundingClientRect().top, k = Math.min(1, Math.max(0, .35 + .65 * (Math.min(alt * .96, topo + rolou) - topo) / (alt * .38)));
        f.firstElementChild.style.setProperty('--k', (1 - Math.pow(1 - k, 1.6)).toFixed(4));
      });
    }
    var pede = function () { if (!agenda) agenda = requestAnimationFrame(mexe); };
    w.addEventListener('scroll', pede, { passive: true }); w.addEventListener('resize', pede); mexe();
  })();

  /* ---------- o vídeo da VCA na Sobre nós e o da página de revendedores ----------
     Só baixa quando a pessoa clica, e toca com som. A versão sai do tamanho em que ele aparece: 1440 linhas em tela grande ou nítida,
     1080 no comum e 720 no celular, em conexão lenta ou com economia de dados. */
  todos('.sb-video, .rv-video').forEach(function (c) {
    var v = um('video', c), b = um('.jg-comeca', c), jogo = jogador(c, um('.jg-q', c), v, function () {
      var l = (v.getAttribute('data-v') || '').split('|'), px = v.clientWidth * (w.devicePixelRatio || 1), lento = economia || /2g|3g/.test((navigator.connection || {}).effectiveType || '');
      if (!v.getAttribute('src') && l.length === 3) v.src = l[lento || v.clientWidth < 620 ? 2 : px > 2000 ? 0 : 1];
      if (vezDe) vezDe.vai(false);   // os filmes da página param enquanto este toca
    });
    b.addEventListener('click', function () {
      jogo.toca(); jogo.foca(); var r = c.getBoundingClientRect();
      if (r.bottom > w.innerHeight || r.top < 76) c.scrollIntoView({ block: 'center', behavior: parado ? 'auto' : 'smooth' });   // o vídeo e os controles inteiros na tela
    });
    v.addEventListener('ended', function () { c.classList.remove('comecou'); });   // no fim volta o botão de assistir, sem cobrir o logo
  });

  /* ---------- depoimentos em vídeo ---------- */
  var janela = um('.dep-video');
  if (janela && janela.showModal) {
    todos('.dep [data-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = d.createElement('div'), q = d.createElement('div'), v = d.createElement('video'); q.className = 'jg-q'; v.playsInline = true; v.src = b.getAttribute('data-video'); q.appendChild(v); c.appendChild(q); janela.appendChild(c);
        var jogo = jogador(c, q, v); janela.showModal(); jogo.toca(); jogo.foca();
      });
    });
    janela.addEventListener('close', function () { var v = um('video', janela); if (v) { v.pause(); um('.jg', janela).remove(); raiz.classList.remove('assistindo'); } });
    janela.addEventListener('click', function (e) { if (e.target === janela || e.target.closest('.dep-video > button')) janela.close(); });
  }

  /* ---------- filtro do blog ---------- */
  todos('.blog-filtro').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.classList.contains('is-active')));
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtro');
      todos('.blog-filtro').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      /* sem filtro, os três primeiros aparecem só em cima, como destaque */
      todos('.blog-destaques, .blog-todos').forEach(function (e) { e.hidden = !!f; });
      todos('.blog-grid-lista .blog-card').forEach(function (c) { c.hidden = f ? c.getAttribute('data-cat') !== f : c.hasAttribute('data-destaque'); });
    });
  });

  /* ---------- artigo: onde a pessoa está no índice, o quanto já leu e o botão de copiar o link ---------- */
  var art = um('.art-l');
  if (art) (function () {
    var corpo = um('.post-corpo', art), indice = um('.indice', art), copia = um('.copia-link', art), agenda = 0;
    if (indice) {
      if (w.matchMedia && matchMedia('(max-width: 1040px)').matches) indice.open = false;
      var links = todos('a', indice), alvos = links.map(function (a) { return d.getElementById(a.hash.slice(1)); }), lista = um('ol', indice);
      var le = function () {
        agenda = 0;
        var r = corpo.getBoundingClientRect(), linha = w.innerHeight * .32, n = -1;
        alvos.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < linha) n = i; });
        lista.style.setProperty('--p', Math.min(1, Math.max(0, (linha - r.top) / Math.max(1, r.height - w.innerHeight * .6))).toFixed(4));
        links.forEach(function (a, i) { if (i === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      };
      var pede = function () { if (!agenda) agenda = requestAnimationFrame(le); };
      w.addEventListener('scroll', pede, { passive: true }); w.addEventListener('resize', pede); le();
    }
    if (copia && navigator.clipboard) {
      copia.hidden = false; var txt = copia.lastElementChild, antes = txt.textContent, volta;
      copia.addEventListener('click', function () { navigator.clipboard.writeText(location.href.split('#')[0]).then(function () { txt.textContent = 'Link copiado'; clearTimeout(volta); volta = setTimeout(function () { txt.textContent = antes; }, 2200); }).catch(function () { }); });
    }
  })();

  /* ---------- aparecer ao rolar ---------- */
  var rvs = todos('.rv');
  if (!('IntersectionObserver' in w) || parado) rvs.forEach(function (e) { e.classList.add('viu'); });
  else { var olho = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('viu'); olho.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); rvs.forEach(function (e) { olho.observe(e); }); }

  /* ---------- o boneco do botão: só os olhos piscam ----------
     A imagem de olhos fechados só é buscada depois que a página abre. Com movimento reduzido ou economia de dados, ele fica parado. */
  function pisca(b) {
    var i = new Image(), feliz = um('img', b), pronta = function () { b.classList.add('vivo'); };
    i.alt = ''; i.className = 'pisca'; i.decoding = 'async'; i.width = feliz.width; i.height = feliz.height; i.src = b.getAttribute('data-pisca');
    um('span', b).appendChild(i); i.decode ? i.decode().then(pronta, function () { }) : (i.onload = pronta);
  }
  (function () {
    var bt = um('.assistente'), convite = um('.fim-b');
    if (bt && convite && 'IntersectionObserver' in w) new IntersectionObserver(function (l) { bt.classList.toggle('recolhe', l[l.length - 1].isIntersecting); }, { threshold: .4 }).observe(convite);
  })();
  if (!parado && !economia) w.addEventListener('load', function () { var b = um('.assistente .bon'); if (b) pisca(b); });

  /* ---------- o boneco da chamada final se mexe ----------
     O vídeo tem a cor na metade esquerda e o recorte na direita (750x1416 cada, para ficar nítido em tela de celular); a placa de vídeo junta os dois e o fundo fica transparente em qualquer
     navegador. Só baixa perto da tela e para quando sai dela. Com movimento reduzido, economia de dados ou erro, fica a imagem parada. */
  if (!parado && !economia && 'IntersectionObserver' in w) todos('.fim-foto[data-filme]').forEach(function (f) {
    var foto = um('img', f), v = null, desenha = null, perto = false, girando = false;
    function prepara() {
      var c = document.createElement('canvas'); c.width = 750; c.height = 1416; /* o tamanho vem antes: a área de desenho nasce com ele */
      var g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true }); if (!g) return false;
      c.setAttribute('aria-hidden', 'true');
      function peca(tipo, t) { var s = g.createShader(tipo); g.shaderSource(s, t); g.compileShader(s); return s; }
      var p = g.createProgram();
      g.attachShader(p, peca(g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'));
      g.attachShader(p, peca(g.FRAGMENT_SHADER, 'precision highp float;varying vec2 u;uniform sampler2D t;void main(){float x=clamp(u.x,.002,.998)*.5;float a=texture2D(t,vec2(x+.5,u.y)).r;a=clamp((a-.04)/.92,0.,1.);gl_FragColor=vec4(texture2D(t,vec2(x,u.y)).rgb*a,a);}'));
      g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(function (k) { g.texParameteri(g.TEXTURE_2D, k[0], k[1]); });
      c.addEventListener('webglcontextlost', function () { desenha = null; f.classList.remove('anda'); });
      desenha = function () { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
      v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = f.getAttribute('data-filme'); f.appendChild(c); return true;
    }
    function passo() {
      if (!perto || !desenha) { girando = false; return; }
      if (v.readyState > 1) { try { desenha(); } catch (e) { desenha = null; f.classList.remove('anda'); return; } if (foto.classList.contains('viu')) f.classList.add('anda'); }
      v.requestVideoFrameCallback ? v.requestVideoFrameCallback(passo) : requestAnimationFrame(passo);
    }
    new IntersectionObserver(function (l) {
      perto = l[l.length - 1].isIntersecting;
      if (perto && !v && !prepara()) { this.disconnect(); return; }
      if (!v) return;
      if (!perto) { v.pause(); return; }
      var t = v.play(); if (t && t.catch) t.catch(function () { });
      if (!girando) { girando = true; passo(); }
    }, { rootMargin: '200px 0px' }).observe(f);
  });

  /* ---------- a conversa com o assistente ----------
     Abre por qualquer [data-conversa], por link para #agendar e por /?nicho=clinica#agendar (endereço usado em anúncios e e-mails).
     Se o arquivo não carregar, o clique segue para o WhatsApp. */
  var carregando = null;
  function carrega() {
    if (!carregando) carregando = new Promise(function (ok, nao) {
      var faltam = 2, pronto = function () { if (!--faltam) ok(w.vcaAgente); };
      var c = d.createElement('link'); c.rel = 'stylesheet'; c.href = '/agente.css'; c.onload = pronto; c.onerror = nao; d.head.appendChild(c);
      var s = d.createElement('script'); s.src = '/agente.js'; s.onload = pronto; s.onerror = nao; d.head.appendChild(s);
    }).catch(function (e) { carregando = null; throw e; });
    return carregando;
  }
  function abreConversa(dados, falhou) { return carrega().then(function (a) { return a.abrir(dados); }).catch(falhou || function () { }); }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-conversa], a[href*="#agendar"]');
    if (!a) return;
    if (a.matches('[data-cta="diagnostico"], [href*="#agendar"]')) conta('clique_diagnostico', { pagina: location.pathname });
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !w.HTMLDialogElement || !w.Promise) return;
    e.preventDefault();
    var n = /[?&]nicho=([a-z-]+)/.exec(a.getAttribute('href') || ''), veio = a.closest('#gaveta') ? abridor : a;
    a.setAttribute('aria-busy', 'true');
    abreConversa({ automacao: a.dataset.automacao, plano: a.dataset.plano, nicho: a.dataset.nicho || (n && n[1]), de: veio }, function () { location.href = a.hasAttribute('data-conversa') ? a.href : 'https://wa.me/5512974030135'; }).then(function () { a.removeAttribute('aria-busy'); });
  });
  todos('[data-conversa]').forEach(function (a) { a.removeAttribute('target'); a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
  var pedido = /[?&]nicho=([a-z-]+)/.exec(location.search);
  if (location.hash === '#agendar') abreConversa({ nicho: pedido && pedido[1] });
})();
