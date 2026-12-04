/* =========================================================
   main.js — recursos compartilhados por todas as páginas
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- armazenamento seguro ---------- */
  var store = {
    get: function (k, area) {
      try { return (area || localStorage).getItem(k); } catch (e) { return null; }
    },
    set: function (k, v, area) {
      try { (area || localStorage).setItem(k, v); } catch (e) { /* sem armazenamento */ }
    }
  };
  var session = (function () { try { return sessionStorage; } catch (e) { return null; } })();

  /* ---------- som (Web Audio, sem arquivos) ---------- */
  var Sound = {
    on: store.get('eva-sound') === 'on',
    ctx: null,
    beep: function (freq, dur, type, vol) {
      if (!this.on) { return; }
      try {
        this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
        var t = this.ctx.currentTime;
        var o = this.ctx.createOscillator();
        var g = this.ctx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(freq || 880, t);
        g.gain.setValueAtTime(vol || 0.03, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.06));
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(t);
        o.stop(t + (dur || 0.06));
      } catch (e) { /* áudio indisponível */ }
    }
  };

  /* API pública para os scripts de cada página */
  window.EVA = { store: store, session: session, Sound: Sound, reduceMotion: reduceMotion };

  function accentColor() {
    return getComputedStyle(root).getPropertyValue('--accent').trim() || '#8b5cf6';
  }
  window.EVA.accent = accentColor;

  /* ---------- botão de som ---------- */
  var soundBtn = document.getElementById('sound-toggle');
  function paintSound() {
    if (!soundBtn) { return; }
    soundBtn.setAttribute('aria-pressed', String(Sound.on));
    soundBtn.textContent = Sound.on ? 'SOM: ON' : 'SOM: OFF';
  }
  if (soundBtn) {
    paintSound();
    soundBtn.addEventListener('click', function () {
      Sound.on = !Sound.on;
      store.set('eva-sound', Sound.on ? 'on' : 'off');
      paintSound();
      Sound.beep(1320, 0.08);
    });
  }

  /* ---------- seletor de unidade (tema) ---------- */
  var unitBtns = document.querySelectorAll('.units button');
  function setUnit(unit, silent) {
    root.setAttribute('data-unit', unit);
    store.set('eva-unit', unit);
    unitBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-unit') === unit));
    });
    if (!silent) {
      Sound.beep(unit === '00' ? 520 : unit === '01' ? 660 : 780, 0.12, 'sawtooth');
      document.dispatchEvent(new CustomEvent('eva:unit', { detail: unit }));
    }
  }
  setUnit(root.getAttribute('data-unit') || '01', true);
  unitBtns.forEach(function (b) {
    b.addEventListener('click', function () { setUnit(b.getAttribute('data-unit')); });
  });

  /* ---------- menu mobile ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('menu');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.textContent = open ? 'FECHAR' : 'MENU';
    });
  }

  /* ---------- efeitos de tela: granulação + scanlines ---------- */
  var grain = document.createElement('canvas');
  grain.className = 'fx-grain';
  grain.setAttribute('aria-hidden', 'true');
  var scan = document.createElement('div');
  scan.className = 'fx-scan';
  scan.setAttribute('aria-hidden', 'true');
  document.body.appendChild(grain);
  document.body.appendChild(scan);

  var gctx = grain.getContext('2d');
  var gImg = null;
  function sizeGrain() {
    grain.width = Math.ceil(window.innerWidth / 3);
    grain.height = Math.ceil(window.innerHeight / 3);
    gImg = gctx.createImageData(grain.width, grain.height);
  }
  function drawGrain() {
    var d = gImg.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = Math.random() * 255;
      d[i] = d[i + 1] = d[i + 2] = v;
      d[i + 3] = 255;
    }
    gctx.putImageData(gImg, 0, 0);
  }
  sizeGrain();
  drawGrain();
  window.addEventListener('resize', function () { sizeGrain(); drawGrain(); });
  if (!reduceMotion) {
    setInterval(function () { if (!document.hidden) { drawGrain(); } }, 90);
  }

  /* bip discreto ao passar em links e botões */
  var lastBeep = 0;
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest && e.target.closest('a, button');
    if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) { return; }
    var now = Date.now();
    if (now - lastBeep > 70) { lastBeep = now; Sound.beep(1760, 0.025, 'square', 0.015); }
  });

  /* ---------- texto embaralhado (katakana) no menu ---------- */
  var GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789#$%';
  function scramble(el) {
    var original = el.getAttribute('data-orig') || el.textContent;
    el.setAttribute('data-orig', original);
    if (reduceMotion) { return; }
    var frame = 0;
    var total = 14;
    clearInterval(el._scr);
    el._scr = setInterval(function () {
      frame++;
      var out = '';
      for (var i = 0; i < original.length; i++) {
        out += (i < (frame / total) * original.length || original[i] === ' ')
          ? original[i]
          : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      el.textContent = out;
      if (frame >= total) { clearInterval(el._scr); el.textContent = original; }
    }, 30);
  }
  window.EVA.scramble = scramble;
  document.querySelectorAll('.main-nav a').forEach(function (a) {
    var lab = a.querySelector('.label');
    a.addEventListener('mouseenter', function () { scramble(lab); });
    a.addEventListener('focus', function () { scramble(lab); });
  });

  /* ---------- revelação ao rolar ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* glitch aleatório nos títulos */
  var glitches = document.querySelectorAll('.glitch');
  if (glitches.length && !reduceMotion) {
    setInterval(function () {
      var g = glitches[Math.floor(Math.random() * glitches.length)];
      g.classList.add('glitching');
      setTimeout(function () { g.classList.remove('glitching'); }, 280);
    }, 2600);
  }

  /* ---------- transição entre páginas: title card ---------- */
  var EPISODES = {
    'index.html': { ep: '01', small: 'Lucas Barros', big: 'Início', jp: '起動' },
    'sobre.html': { ep: '02', small: 'Perfil', big: 'Sobre mim', jp: '自己紹介' },
    'projetos.html': { ep: '03', small: 'Arquivos', big: 'Projetos', jp: '作品' },
    'contato.html': { ep: '04', small: 'Canais', big: 'Contato', jp: '連絡' }
  };

  var card = document.createElement('div');
  card.className = 'titlecard';
  card.setAttribute('aria-hidden', 'true');
  document.body.appendChild(card);

  function fillCard(info) {
    card.innerHTML =
      '<div class="titlecard-inner">' +
      '<p class="t-small">' + info.small + '</p>' +
      '<p class="t-big">' + info.big + '</p>' +
      '<div class="t-row"><span class="t-ep">Episódio:' + info.ep + '</span>' +
      '<span class="t-jp" lang="ja">' + info.jp + '</span></div></div>';
  }

  function pageOf(url) {
    var file = url.pathname.split('/').pop() || 'index.html';
    return EPISODES[file] ? file : null;
  }

  /* ao chegar por uma transição, o title card some suavemente */
  var arriving = store.get('eva-card', session);
  if (arriving && EPISODES[arriving]) {
    session && session.removeItem('eva-card');
    fillCard(EPISODES[arriving]);
    card.classList.add('on');
    setTimeout(function () {
      card.classList.add('out');
      card.classList.remove('on');
    }, reduceMotion ? 0 : 450);
  }
  window.EVA.arrivedByCard = !!arriving;

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) { card.classList.remove('on'); }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    if (a.target && a.target !== '_self') { return; }
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) { return; }
    var file = pageOf(url);
    if (!file) { return; }
    var samePage = url.pathname === location.pathname;
    if (samePage && url.hash) { return; }
    e.preventDefault();
    fillCard(EPISODES[file]);
    card.classList.remove('out');
    card.classList.add('on');
    store.set('eva-card', file, session);
    Sound.beep(110, 0.35, 'sawtooth', 0.05);
    setTimeout(function () { location.href = url.href; }, reduceMotion ? 0 : 750);
  });

  /* ano atual no rodapé */
  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }
})();
