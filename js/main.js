/* =========================================================
   main.js — recursos compartilhados por todas as páginas
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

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

  /* ---------- bateria interna (contagem regressiva de 5 min) ---------- */
  var battery = document.getElementById('battery');
  var batteryTime = document.getElementById('battery-time');
  var LIMIT = 5 * 60 * 1000;
  var start = Number(store.get('eva-battery', session)) || Date.now();
  store.set('eva-battery', String(start), session);

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function tickBattery() {
    var left = Math.max(0, LIMIT - (Date.now() - start));
    var m = Math.floor(left / 60000);
    var s = Math.floor((left % 60000) / 1000);
    var cs = Math.floor((left % 1000) / 10);
    if (batteryTime) { batteryTime.textContent = pad(m) + ':' + pad(s) + ':' + pad(cs); }
    if (battery) { battery.classList.toggle('low', left < 60000); }
    document.body.classList.toggle('power-out', left === 0);
  }
  if (battery) {
    battery.addEventListener('click', function () {
      start = Date.now();
      store.set('eva-battery', String(start), session);
      Sound.beep(220, 0.2, 'triangle', 0.05);
      setTimeout(function () { Sound.beep(440, 0.2, 'triangle', 0.05); }, 120);
      tickBattery();
    });
  }
  tickBattery();
  setInterval(tickBattery, 50);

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

  /* ---------- cursor de mira ---------- */
  if (finePointer) {
    var cursor = document.createElement('div');
    cursor.className = 'cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="cursor-ring"></span><span class="cursor-label"></span>';
    var label = cursor.querySelector('.cursor-label');
    document.body.appendChild(cursor);
    var locked = false;
    var interactive = 'a, button, summary, label, input, textarea, select, canvas, [data-hover]';

    document.addEventListener('mousemove', function (e) {
      if (!document.body.classList.contains('has-cursor')) { document.body.classList.add('has-cursor'); }
      cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      var target = e.target.closest ? e.target.closest(interactive) : null;
      locked = !!target;
      cursor.classList.toggle('lock', locked);
      label.textContent = locked
        ? 'ALVO TRAVADO'
        : 'X:' + String(e.clientX).padStart(4, '0') + ' Y:' + String(e.clientY).padStart(4, '0');
    });
    document.addEventListener('mousedown', function () { cursor.classList.add('down'); });
    document.addEventListener('mouseup', function () { cursor.classList.remove('down'); });
    document.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { cursor.style.opacity = '1'; });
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

  /* ---------- revelação ao rolar + contadores ---------- */
  function countUp(el) {
    var target = Number(el.getAttribute('data-count'));
    if (reduceMotion) { el.textContent = target; return; }
    var t0 = performance.now();
    var dur = 1400;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) { requestAnimationFrame(step); }
    })(t0);
  }

  var reveals = document.querySelectorAll('.reveal');
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-in');
        entry.target.querySelectorAll('[data-count]').forEach(countUp);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 90 + 'ms';
      io.observe(el);
    });
    counters.forEach(function (c) { c.textContent = '0'; });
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
    'index.html': { ep: '01', small: 'Neon Genesis', big: 'Início', jp: '起動' },
    'sobre.html': { ep: '02', small: 'Ficha do', big: 'Piloto', jp: '自己紹介' },
    'projetos.html': { ep: '03', small: 'Os arquivos', big: 'Da NERV', jp: '作品' },
    'contato.html': { ep: '04', small: 'Abrir', big: 'Transmissão', jp: '連絡' }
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

  /* ---------- alerta: padrão azul (easter egg) ---------- */
  var alertEl = null;
  var siren = null;
  var lastFocus = null;

  function openAlert() {
    if (alertEl) { return; }
    lastFocus = document.activeElement;
    alertEl = document.createElement('div');
    alertEl.className = 'alert';
    alertEl.setAttribute('role', 'alertdialog');
    alertEl.setAttribute('aria-modal', 'true');
    alertEl.setAttribute('aria-labelledby', 'alert-title');
    alertEl.innerHTML =
      '<div class="alert-hex"></div>' +
      '<div class="alert-box">' +
      '<p class="jp" lang="ja">緊急事態</p>' +
      '<p class="tc" id="alert-title">Padrão azul detectado</p>' +
      '<p class="mono">ANJO SE APROXIMANDO DE TÓQUIO-3 · TODOS OS PILOTOS PARA SUAS UNIDADES</p>' +
      '<button type="button">CANCELAR ALERTA [ESC]</button>' +
      '</div>';
    document.body.appendChild(alertEl);
    var btn = alertEl.querySelector('button');
    btn.addEventListener('click', closeAlert);
    btn.focus();
    var hi = true;
    Sound.beep(960, 0.3, 'sawtooth', 0.05);
    siren = setInterval(function () {
      hi = !hi;
      Sound.beep(hi ? 960 : 720, 0.3, 'sawtooth', 0.05);
    }, 350);
  }

  function closeAlert() {
    if (!alertEl) { return; }
    clearInterval(siren);
    alertEl.remove();
    alertEl = null;
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  document.querySelectorAll('[data-alert]').forEach(function (b) {
    b.addEventListener('click', openAlert);
  });

  /* código Konami ou digitar "anjo" dispara o alerta */
  var KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  var keys = [];
  var typed = '';
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAlert(); return; }
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') { return; }
    keys.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    keys = keys.slice(-KONAMI.length);
    typed = (typed + (e.key.length === 1 ? e.key.toLowerCase() : '')).slice(-6);
    if (keys.join() === KONAMI.join() || /anjo$|angel$/.test(typed)) {
      keys = [];
      typed = '';
      openAlert();
    }
  });

  /* ano atual no rodapé */
  var year = document.getElementById('year');
  if (year) { year.textContent = new Date().getFullYear(); }
})();
