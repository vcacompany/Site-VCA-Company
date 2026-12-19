/* Comportamento de todas as páginas do site da VCA (19/12/2026). Sem biblioteca. O site funciona sem este arquivo:
   os links continuam links e os botões principais levam ao WhatsApp. A conversa com o Vico está em /agente.js e só é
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
  function corDaBarra() { var m = um('meta[name="theme-color"]'); if (m) m.content = raiz.getAttribute('data-theme') === 'light' ? '#FFFFFF' : '#0B0B0C'; }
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
  if (topo) { var rolou = function () { topo.classList.toggle('rolou', w.scrollY > 8); }; rolou(); w.addEventListener('scroll', rolou, { passive: true }); }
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
    if (w.matchMedia) matchMedia('(min-width: 1021px)').addEventListener('change', function (e) { if (e.matches && !gaveta.hidden) fechaGaveta(); });
  }

  /* ---------- textos editados no painel da VCA (só português) ----------
     Entram os guardados da visita anterior na hora e os novos assim que chegam. Sem resposta, fica o texto da página. */
  var VIDEO_DO_SITE = '/videos/vca-institucional.mp4';
  function poeTextos(t) {
    if (!t) return;
    todos('[data-ed]').forEach(function (e) { var v = t[e.getAttribute('data-ed')]; if (typeof v === 'string' && v.trim() && e.textContent !== v) e.textContent = v; });
    var v = um('.sb-video video'), novo = t['sobre.video'];
    if (v && typeof novo === 'string' && /^https:\/\/\S+$/.test(novo.trim()) && novo.trim() !== VIDEO_DO_SITE && v.getAttribute('src') !== novo.trim()) { v.removeAttribute('poster'); v.src = novo.trim(); }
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

  /* ---------- vídeos do painel por nicho: tocam só quando aparecem na tela ---------- */
  todos('.demo').forEach(function (demo) {
    var videos = todos('video', demo), abas = todos('.demo-abas button', demo), pausa = um('.demo-pausa', demo), frase = um('.demo-frase', demo);
    var atual = videos[0], vendo = false, quer = !parado && !economia;
    function cartaz(v) { var p = v.getAttribute('data-poster'); if (p) { v.poster = p; v.removeAttribute('data-poster'); } }
    function estado() { pausa.classList.toggle('parado', !quer); pausa.setAttribute('aria-label', demo.getAttribute(quer ? 'data-pausar' : 'data-tocar')); }
    function toca() { if (vendo && quer) { var p = atual.play(); if (p) p.catch(function () { }); } else atual.pause(); }
    function escolhe(nicho, foco) {
      var v = videos.filter(function (x) { return x.getAttribute('data-nicho') === nicho; })[0]; if (!v) return;
      atual.pause(); cartaz(v); videos.forEach(function (x) { x.classList.toggle('on', x === v); }); atual = v;
      abas.forEach(function (b) {
        var s = b.getAttribute('data-nicho') === nicho; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1;
        if (!s) return;
        um('[role="tabpanel"]', demo).setAttribute('aria-labelledby', b.id);
        if (frase) { frase.firstElementChild.textContent = b.getAttribute('data-frase'); um('a', frase).href = b.getAttribute('data-link'); }
        if (foco) b.focus();
        var cx = b.parentNode; cx.scrollTo({ left: b.offsetLeft - (cx.clientWidth - b.offsetWidth) / 2, behavior: parado ? 'auto' : 'smooth' });
      });
      toca();
    }
    abas.forEach(function (b, i) {
      b.addEventListener('click', function () { escolhe(b.getAttribute('data-nicho')); });
      b.addEventListener('keydown', function (e) {
        var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key]; if (n === undefined) return;
        e.preventDefault(); escolhe(abas[(n + abas.length) % abas.length].getAttribute('data-nicho'), true);
      });
    });
    pausa.addEventListener('click', function () { quer = !quer; estado(); toca(); });
    estado();
    if (!('IntersectionObserver' in w)) { cartaz(atual); return; }
    new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) cartaz(atual); }); }, { rootMargin: '500px' }).observe(demo);
    /* o vídeo só começa a baixar depois que a página terminou de abrir, para não atrasar o resto */
    var olha = function () { new IntersectionObserver(function (l) { vendo = l[l.length - 1].isIntersecting; toca(); }, { threshold: .35 }).observe(um('.demo-tela', demo)); };
    if (d.readyState === 'complete') olha(); else w.addEventListener('load', olha);
  });

  /* ---------- vídeo da página Sobre nós ---------- */
  var sb = um('.sb-video');
  if (sb) um('button', sb).addEventListener('click', function () { var v = um('video', sb); sb.classList.add('tocando'); v.controls = true; v.focus(); var p = v.play(); if (p) p.catch(function () { }); });

  /* ---------- depoimentos em vídeo ---------- */
  var janela = um('.dep-video');
  if (janela && janela.showModal) {
    todos('.dep [data-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = d.createElement('video'); v.controls = true; v.playsInline = true; v.src = b.getAttribute('data-video'); janela.appendChild(v); janela.showModal();
        var p = v.play(); if (p) p.catch(function () { });
      });
    });
    janela.addEventListener('close', function () { var v = um('video', janela); if (v) { v.pause(); v.remove(); } });
    janela.addEventListener('click', function (e) { if (e.target === janela || e.target.closest('button')) janela.close(); });
  }

  /* ---------- filtro do blog ---------- */
  todos('.blog-filtro').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.classList.contains('is-active')));
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtro');
      todos('.blog-filtro').forEach(function (x) { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      todos('.blog-grid-lista .blog-card').forEach(function (c) { c.hidden = !!f && c.getAttribute('data-cat') !== f; });
    });
  });

  /* ---------- vídeo da página de revenda, com controles próprios ---------- */
  var rv = um('.rv-video');
  if (rv) (function () {
    var v = um('video', rv), pos = um('.rv-ctl-pos', rv), vol = um('.rv-ctl-vol', rv), tempo = um('.rv-ctl-tempo', rv), some;
    var bt = function (a) { return um('[data-acao="' + a + '"]', rv); }, min = function (s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var alterna = function () { if (v.paused) { var p = v.play(); if (p) p.catch(function () { }); } else v.pause(); };
    var mexe = function () { rv.classList.add('mexendo'); clearTimeout(some); some = setTimeout(function () { rv.classList.remove('mexendo'); }, 2200); };
    var anda = function () { var p = v.duration ? v.currentTime / v.duration : 0; pos.value = Math.round(p * 1000); pos.style.setProperty('--p', p * 100 + '%'); tempo.textContent = v.duration ? min(v.currentTime) + ' / ' + min(v.duration) : '0:00'; };
    var som = function () { var m = v.muted || !v.volume; bt('som').classList.toggle('mudo', m); bt('som').setAttribute('aria-label', m ? 'Ligar o som' : 'Tirar o som'); vol.value = v.muted ? 0 : v.volume; vol.style.setProperty('--p', vol.value * 100 + '%'); };
    um('.rv-play', rv).addEventListener('click', function () { rv.classList.add('comecou'); alterna(); });
    v.addEventListener('click', function () { rv.classList.add('comecou'); alterna(); });
    bt('tocar').addEventListener('click', alterna);
    bt('som').addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && !v.volume) v.volume = 1; });
    bt('tela').addEventListener('click', function () { if (d.fullscreenElement) d.exitFullscreen(); else if (rv.requestFullscreen) rv.requestFullscreen(); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
    pos.addEventListener('input', function () { if (v.duration) v.currentTime = pos.value / 1000 * v.duration; });
    vol.addEventListener('input', function () { v.volume = +vol.value; v.muted = !+vol.value; });
    v.addEventListener('play', function () { rv.classList.add('tocando'); bt('tocar').setAttribute('aria-label', 'Pausar'); mexe(); });
    v.addEventListener('pause', function () { rv.classList.remove('tocando'); bt('tocar').setAttribute('aria-label', 'Tocar'); });
    v.addEventListener('timeupdate', anda); v.addEventListener('loadedmetadata', anda); v.addEventListener('volumechange', som);
    rv.addEventListener('mousemove', mexe); rv.addEventListener('touchstart', mexe, { passive: true }); som();
  })();

  /* ---------- aparecer ao rolar ---------- */
  var rvs = todos('.rv');
  if (!('IntersectionObserver' in w) || parado) rvs.forEach(function (e) { e.classList.add('viu'); });
  else { var olho = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('viu'); olho.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' }); rvs.forEach(function (e) { olho.observe(e); }); }

  /* ---------- a conversa com o Vico ----------
     Abre por qualquer [data-vico], por link para #agendar e por /?nicho=clinica#agendar (endereço usado em anúncios e e-mails).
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
  function abreVico(dados, falhou) { return carrega().then(function (a) { return a.abrir(dados); }).catch(falhou || function () { }); }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-vico], a[href*="#agendar"]');
    if (!a) return;
    if (a.matches('[data-cta="diagnostico"], [href*="#agendar"]')) conta('clique_diagnostico', { pagina: location.pathname });
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !w.HTMLDialogElement || !w.Promise) return;
    e.preventDefault();
    var n = /[?&]nicho=([a-z-]+)/.exec(a.getAttribute('href') || ''), veio = a.closest('#gaveta') ? abridor : a;
    a.setAttribute('aria-busy', 'true');
    abreVico({ agente: a.dataset.agente, plano: a.dataset.plano, nicho: a.dataset.nicho || (n && n[1]), de: veio }, function () { location.href = a.hasAttribute('data-vico') ? a.href : 'https://wa.me/5512974030135'; }).then(function () { a.removeAttribute('aria-busy'); });
  });
  todos('[data-vico]').forEach(function (a) { a.removeAttribute('target'); a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog'); a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } }); });
  var pedido = /[?&]nicho=([a-z-]+)/.exec(location.search);
  if (location.hash === '#agendar') abreVico({ nicho: pedido && pedido[1] });
})();
