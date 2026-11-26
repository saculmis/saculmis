/* =========================================================
   sobre.js — barras de habilidade e monitor de sincronia
   ========================================================= */
(function () {
  'use strict';

  var EVA = window.EVA;
  var skills = Array.prototype.slice.call(document.querySelectorAll('.skill'));
  var list = document.querySelector('.skills');
  var canvas = document.getElementById('sync-wave');
  var readout = document.getElementById('sync-value');
  var skillName = document.getElementById('sync-skill');

  /* ---------- 1. barras animadas ao entrar na tela ---------- */
  function fillBars() {
    skills.forEach(function (s, i) {
      var bar = s.querySelector('.skill-bar span');
      var v = Math.min(100, Number(s.getAttribute('data-value')));
      setTimeout(function () { bar.style.width = v + '%'; }, i * 110);
    });
  }
  if (list && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { fillBars(); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(list);
  } else {
    fillBars();
  }

  /* ---------- 2. monitor: três ondas que se alinham ---------- */
  var values = skills.map(function (s) { return Math.min(100, Number(s.getAttribute('data-value'))); });
  var average = values.reduce(function (a, b) { return a + b; }, 0) / (values.length || 1);
  var target = average;
  var current = 0;

  function select(btn) {
    skills.forEach(function (s) { s.classList.toggle('active', s === btn); });
    if (btn) {
      target = Number(btn.getAttribute('data-value'));
      var name = btn.querySelector('.skill-top span').textContent;
      if (skillName) { skillName.textContent = name.toUpperCase(); }
      EVA.Sound.beep(400 + target * 4, 0.08, 'sine', 0.05);
      if (target > 100 && EVA.scramble && skillName) { EVA.scramble(skillName); }
    } else {
      target = average;
      if (skillName) { skillName.textContent = 'GERAL'; }
    }
  }

  skills.forEach(function (s) {
    s.addEventListener('mouseenter', function () { select(s); });
    s.addEventListener('focus', function () { select(s); });
    s.addEventListener('click', function () { select(s); });
  });
  if (list) {
    list.addEventListener('mouseleave', function () { select(null); });
  }

  if (!canvas || !canvas.getContext) { return; }
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0;
  var H = 0;

  function resize() {
    var r = canvas.getBoundingClientRect();
    W = r.width;
    H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  var phase = 0;
  function draw() {
    requestAnimationFrame(draw);
    if (document.hidden) { return; }

    current += (target - current) * 0.06;
    phase += EVA.reduceMotion ? 0 : 0.045;

    /* quanto menor a sincronia, mais as ondas se desencontram */
    var sync = Math.min(current, 100) / 100;
    var spread = (1 - sync) * Math.PI * 1.6;
    var styles = getComputedStyle(document.documentElement);
    var colors = [
      styles.getPropertyValue('--accent-2').trim(),
      styles.getPropertyValue('--accent').trim(),
      '#ece6d6'
    ];

    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 2;

    for (var w = 0; w < 3; w++) {
      ctx.strokeStyle = colors[w];
      ctx.shadowColor = colors[w];
      ctx.shadowBlur = 8;
      ctx.globalAlpha = w === 2 ? 0.6 : 1;
      ctx.beginPath();
      var offset = (w - 1) * spread;
      var freq = 0.018 + (w - 1) * (1 - sync) * 0.006;
      for (var x = 0; x <= W; x += 3) {
        var noise = current > 100 ? Math.sin(x * 0.3 + phase * 7) * 6 : 0;
        var y = H / 2 + Math.sin(x * freq + phase + offset) * (H * 0.3) + noise;
        if (x === 0) { ctx.moveTo(x, y); } else { ctx.lineTo(x, y); }
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    var jitter = EVA.reduceMotion ? 0 : (Math.random() - 0.5) * 0.4;
    if (readout) { readout.textContent = Math.max(0, current + jitter).toFixed(1) + '%'; }
  }
  requestAnimationFrame(draw);
})();
