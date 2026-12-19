/* Início novo (18/12/2026): a demonstração do sistema por nicho (início e páginas de nicho), o vídeo da página Sobre nós e os textos editáveis pelo painel da VCA (Site > Editar o site). */
(function () {
  'use strict';
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- textos editáveis pelo painel ----------
     O HTML já traz o texto padrão. O que foi mudado no painel chega por aqui e troca o texto de quem tem data-ed. */
  var CHAVE = 'vca-site-textos', FONTE = 'https://dashboard.vcacompany.com/api/site/conteudo?site=vca';
  function aplicar(d) {
    if (!d || typeof d !== 'object') return;
    // guarda o texto padrão na primeira vez: campo que voltou ao padrão no painel volta ao que estava no HTML
    document.querySelectorAll('[data-ed]').forEach(function (el) {
      if (!el.hasAttribute('data-ed-p')) el.setAttribute('data-ed-p', el.textContent);
      var v = d[el.getAttribute('data-ed')];
      var novo = (typeof v === 'string' && v.trim()) ? v.trim() : el.getAttribute('data-ed-p');
      if (el.textContent !== novo) el.textContent = novo;
    });
    // o link só é mexido quando o painel tem um link próprio (o link padrão pode ter ganho o código do parceiro
    // no script.js, e isso não pode ser desfeito aqui)
    document.querySelectorAll('[data-ed-href]').forEach(function (el) {
      var v = d[el.getAttribute('data-ed-href')];
      if (typeof v === 'string' && /^(https:\/\/|\/|#|mailto:|tel:)[^\s"'<>]*$/i.test(v.trim())) {
        if (!el.hasAttribute('data-ed-hp')) el.setAttribute('data-ed-hp', el.getAttribute('href') || '');
        el.setAttribute('href', v.trim());
      } else if (el.hasAttribute('data-ed-hp')) {
        el.setAttribute('href', el.getAttribute('data-ed-hp')); el.removeAttribute('data-ed-hp');
      }
    });
    var vid = d['sobre.video'], cx = document.querySelector('.sobre-video video');
    if (cx && typeof vid === 'string' && /^(https:\/\/|\/)[^\s"'<>]+\.(mp4|webm)(\?[^\s"'<>]*)?$/i.test(vid.trim())) {
      cx.innerHTML = ''; cx.removeAttribute('poster'); cx.src = vid.trim();
    }
  }
  try { aplicar(JSON.parse(localStorage.getItem(CHAVE) || 'null')); } catch (_) {}
  if (window.fetch) {
    fetch(FONTE, { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.dados) return;
      aplicar(j.dados);
      try { localStorage.setItem(CHAVE, JSON.stringify(j.dados)); } catch (_) {}
    }).catch(function () {});
  }

  /* ---------- a demonstração: o painel gravado, um vídeo por nicho ----------
     Toca só o nicho aberto, só com a janela à vista e a aba do navegador na frente. Quem pediu menos movimento no
     aparelho (ou está economizando dados) vê o cartaz parado e toca se quiser. */
  [].forEach.call(document.querySelectorAll('.demo'), function (demo) {
    var videos = [].slice.call(demo.querySelectorAll('video')), abas = [].slice.call(demo.querySelectorAll('[role="tab"]'));
    var botao = demo.querySelector('.demo-pausa'), janela = demo.querySelector('.demo-janela'), frase = demo.querySelector('.demo-frase');
    var naTela = false, parado = calmo || !!(navigator.connection && navigator.connection.saveData);
    var atual = function () { return demo.querySelector('video.on'); };
    var conferir = function () {
      var v = atual(), pode = naTela && !document.hidden && !parado;
      videos.forEach(function (x) { if (x !== v || !pode) x.pause(); });
      if (pode && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      botao.classList.toggle('parado', parado);
      botao.setAttribute('aria-label', parado ? 'Tocar o vídeo' : 'Pausar o vídeo');
    };
    var abrir = function (aba, foco) {
      var id = aba.getAttribute('data-nicho');
      abas.forEach(function (a) { var on = a === aba; a.setAttribute('aria-selected', on ? 'true' : 'false'); a.tabIndex = on ? 0 : -1; });
      videos.forEach(function (v) {
        var on = v.getAttribute('data-nicho') === id;
        if (on && v.hasAttribute('data-poster')) { v.poster = v.getAttribute('data-poster'); v.removeAttribute('data-poster'); }
        if (on && !v.classList.contains('on') && v.readyState > 0) v.currentTime = 0;
        v.classList.toggle('on', on);
      });
      janela.setAttribute('aria-labelledby', aba.id);
      if (frase) { frase.querySelector('span').textContent = aba.getAttribute('data-frase'); frase.querySelector('a').setAttribute('href', aba.getAttribute('data-link')); }
      var fila = aba.parentNode;   // no celular a fileira rola de lado: a aba escolhida vai para o meio (sem mexer na página)
      fila.scrollTo({ left: aba.offsetLeft - (fila.clientWidth - aba.offsetWidth) / 2, behavior: calmo ? 'auto' : 'smooth' });
      if (foco) aba.focus({ preventScroll: true });
      conferir();
    };
    abas.forEach(function (aba, i) {
      aba.addEventListener('click', function () { abrir(aba); });
      aba.addEventListener('keydown', function (e) {
        var para = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
        if (para === undefined) return;
        e.preventDefault(); abrir(abas[(para + abas.length) % abas.length], true);
      });
    });
    botao.addEventListener('click', function () { parado = !parado; conferir(); });
    document.addEventListener('visibilitychange', conferir);
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { naTela = es[es.length - 1].isIntersecting; conferir(); }, { threshold: 0.2 }).observe(janela);
    else { naTela = true; conferir(); }
  });

  /* ---------- vídeo da página Sobre nós ---------- */
  var sv = document.querySelector('.sobre-video');
  if (sv) {
    var v = sv.querySelector('video'), bt = sv.querySelector('button');
    if (v && bt) {
      bt.addEventListener('click', function () { sv.classList.add('tocando'); v.controls = true; v.play(); });
      v.addEventListener('ended', function () { sv.classList.remove('tocando'); v.controls = false; v.load(); });
    }
  }
})();
