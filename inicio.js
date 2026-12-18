/* Início novo (18/12/2026): a tela do sistema que navega sozinha, a conversa da IA no WhatsApp,
   o vídeo da página Sobre nós e os textos editáveis pelo painel da VCA (Site > Editar o site). */
(function () {
  'use strict';
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var espera = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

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

  /* ---------- a tela do sistema ---------- */
  var pt = document.getElementById('produtoTour');
  if (pt) {
    var palco = pt.querySelector('.pt-palco'), cursor = pt.querySelector('.pt-cursor');
    var itens = [].slice.call(pt.querySelectorAll('.pt-item')), pgs = [].slice.call(pt.querySelectorAll('.pt-pg'));
    var visivel = false, vez = 0;
    /* a tela é desenhada em tamanho fixo (1120 de largura; 460 no celular e no tablet) e encolhe para caber.
       A medida é a do contêiner, e não a da própria tela, que muda de largura quando troca de desenho. */
    var caixa = pt.parentElement;
    var medir = function () {
      var cs = getComputedStyle(caixa);
      var livre = caixa.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(livre > 0)) return;
      var cel = livre < 760, base = cel ? 460 : 1120;
      pt.classList.toggle('pt-cel', cel);
      pt.style.setProperty('--s', Math.min(1, livre / base).toFixed(4));
    };
    medir();
    if (window.ResizeObserver) new ResizeObserver(medir).observe(caixa); else window.addEventListener('resize', medir);

    var abrir = function (nome) {
      itens.forEach(function (i) { i.classList.toggle('on', i.getAttribute('data-pg') === nome); });
      pgs.forEach(function (p) {
        var on = p.getAttribute('data-pg') === nome;
        if (on && !p.classList.contains('on')) { p.querySelectorAll('.pt-bal').forEach(function (b) { b.classList.remove('v'); }); }
        p.classList.toggle('on', on);
      });
    };
    var ate = function (item) {   // leva o cursor até o item do menu e clica
      if (!cursor || !item || pt.classList.contains('pt-cel')) return Promise.resolve();
      cursor.style.transform = 'translate(' + (item.offsetLeft + 96) + 'px,' + (item.offsetTop + 20) + 'px)';
      return espera(950).then(function () { cursor.classList.remove('clique'); void cursor.offsetWidth; cursor.classList.add('clique'); return espera(180); });
    };
    var conversa = function (pg, minha) {   // as mensagens da página WhatsApp aparecem uma a uma
      var bs = [].slice.call(pg.querySelectorAll('.pt-bal'));
      return bs.reduce(function (p, b, k) { return p.then(function () { return minha !== vez ? null : espera(k ? 1050 : 500).then(function () { b.classList.add('v'); }); }); }, Promise.resolve());
    };
    var ORDEM = [['inicio', 4600], ['crm', 6200], ['agenda', 4400], ['whats', 2600], ['fin', 4400]];
    var rodar = function () {
      // continua da página seguinte à que está aberta (ao voltar para a aba, não recomeça do zero)
      var aberta = pgs.filter(function (x) { return x.classList.contains('on'); })[0];
      var onde = ORDEM.map(function (o) { return o[0]; }).indexOf(aberta ? aberta.getAttribute('data-pg') : 'inicio');
      var minha = ++vez, k = onde + 1;
      var passo = function () {
        if (minha !== vez || !visivel) return;
        var p = ORDEM[k % ORDEM.length], item = itens.filter(function (i) { return i.getAttribute('data-pg') === p[0]; })[0];
        ate(item).then(function () {
          if (minha !== vez) return;
          abrir(p[0]);
          var pg = pgs.filter(function (x) { return x.getAttribute('data-pg') === p[0]; })[0];
          return (p[0] === 'whats' ? conversa(pg, minha) : Promise.resolve()).then(function () { return espera(p[1]); });
        }).then(function () { k++; passo(); });
      };
      espera(2600).then(passo);
    };

    /* o assistente: pergunta e a resposta sendo escrita */
    var per = pt.querySelector('.pt-ia-p'), res = pt.querySelector('.pt-ia-r');
    var FALAS = [
      ['Quanto entrou este mês?', 'Entraram R$ 48.720 neste mês, 18% a mais que no mês passado. O melhor dia foi sexta.'],
      ['Quem está esperando resposta?', 'Três contatos esperam retorno. O Bruno pediu orçamento há 20 minutos. Quer que eu responda?'],
      ['Como está a agenda de amanhã?', 'Amanhã são 11 horários marcados e 2 livres, às 10h e às 15h30.']
    ];
    var falar = function () {
      if (!per || !res) return;
      var minha = vez, n = 0;
      var uma = function () {
        if (minha !== vez || !visivel) return;
        var f = FALAS[n % FALAS.length]; n++;
        per.textContent = ''; res.textContent = ''; res.classList.remove('dig');
        espera(700).then(function () {
          per.textContent = f[0];
          return espera(900);
        }).then(function () {
          res.classList.add('dig');
          var i = 0;
          return new Promise(function (ok) {
            var t = setInterval(function () {
              if (minha !== vez) { clearInterval(t); return ok(); }
              i += 2; res.textContent = f[1].slice(0, i);
              if (i >= f[1].length) { clearInterval(t); res.classList.remove('dig'); ok(); }
            }, 34);
          });
        }).then(function () { return espera(3600); }).then(uma);
      };
      uma();
    };

    if (calmo) {
      abrir('inicio');
      if (per && res) { per.textContent = FALAS[0][0]; res.textContent = FALAS[0][1]; }
    } else if (window.IntersectionObserver) {
      // só roda com a tela à vista e a aba aberta; para quando some e volta quando reaparece
      var naTela = false;
      var conferir = function () {
        var agora = naTela && !document.hidden;
        if (agora === visivel) return;
        visivel = agora;
        if (visivel) { rodar(); falar(); } else vez++;
      };
      new IntersectionObserver(function (es) { naTela = es[es.length - 1].isIntersecting; conferir(); }, { threshold: 0.15 }).observe(pt);
      document.addEventListener('visibilitychange', conferir);
    } else { visivel = true; rodar(); falar(); }
  }

  /* ---------- a IA respondendo no WhatsApp ---------- */
  var zf = document.querySelector('.zf-msgs');
  if (zf) {
    /* a IA da própria VCA atendendo quem chega pelo WhatsApp (o João: "mostra com o logo da VCA") */
    var ROTEIRO = [
      ['c', 'Oi! Vocês fazem sistema para clínica?'],
      ['v', 'Oi! Fazemos sim. Ele cuida da agenda, do financeiro e responde os pacientes no WhatsApp. Quer ver funcionando?'],
      ['c', 'Quero!'],
      ['v', 'Tenho horário amanhã às 14h ou às 16h30, por vídeo. Qual fica melhor?'],
      ['c', 'Às 14h'],
      ['v', 'Pronto, marquei amanhã às 14h. Um dia antes eu te lembro por aqui.']
    ];
    var hora = function (k) { return '09:' + String(41 + k).padStart(2, '0'); };
    var bolha = function (quem, txt, k) { var b = document.createElement('div'); b.className = 'zf-b' + (quem === 'c' ? ' c' : ''); b.textContent = txt; var t = document.createElement('time'); t.textContent = hora(k); b.appendChild(t); return b; };
    var rodada = 0, noAr = false, zfNaTela = false;
    var tocar = function () {
      var minha = ++rodada; zf.innerHTML = '';
      var k = 0;
      var prox = function () {
        if (minha !== rodada || !noAr) return;
        if (k >= ROTEIRO.length) return espera(4200).then(function () { if (minha === rodada && noAr) tocar(); });
        var m = ROTEIRO[k], pausa = m[0] === 'v' ? 1500 : 900;
        var dig = null;
        if (m[0] === 'v') { dig = document.createElement('div'); dig.className = 'zf-b dig'; dig.innerHTML = '<span></span><span></span><span></span>'; zf.appendChild(dig); }
        espera(pausa).then(function () {
          if (minha !== rodada) return;
          if (dig) dig.remove();
          zf.appendChild(bolha(m[0], m[1], k)); k++;
          espera(700).then(prox);
        });
      };
      espera(500).then(prox);
    };
    if (calmo) { ROTEIRO.forEach(function (m, k) { zf.appendChild(bolha(m[0], m[1], k)); }); }
    else if (window.IntersectionObserver) {
      var zfConferir = function () { var a = zfNaTela && !document.hidden; if (a === noAr) return; noAr = a; if (a) tocar(); else rodada++; };
      new IntersectionObserver(function (es) { zfNaTela = es[es.length - 1].isIntersecting; zfConferir(); }, { threshold: 0.3 }).observe(zf);
      document.addEventListener('visibilitychange', zfConferir);
    } else { noAr = true; tocar(); }
  }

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
