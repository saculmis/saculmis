/* =========================================================
   home.js — tela de boot, painel WELCOME e globo 3D
   ========================================================= */
(function () {
  'use strict';

  var EVA = window.EVA;
  var store = EVA.store;
  var session = EVA.session;

  /* ---------- 1. Painel WELCOME ---------- */
  var today = document.getElementById('today');
  if (today) {
    today.textContent = new Date().toLocaleDateString('pt-BR');
  }

  var visitsEl = document.getElementById('visits');
  if (visitsEl) {
    var visits = Number(store.get('eva-visits')) || 0;
    if (!store.get('eva-counted', session)) {
      visits++;
      store.set('eva-visits', String(visits));
      store.set('eva-counted', '1', session);
    }
    visitsEl.textContent = String(Math.max(visits, 1)).padStart(3, '0');
  }

  var visitor = document.getElementById('visitor');
  if (visitor && Number(store.get('eva-visits')) > 1) {
    visitor.textContent = 'PILOTO VETERANO';
  }

  /* ---------- 2. Tela de boot (uma vez por sessão) ---------- */
  var LINES = [
    ['NERV // MAGI SYSTEM v3.11 — INICIALIZANDO', ''],
    ['> CONECTANDO MELCHIOR-1 ............ ', 'ok', '[OK]'],
    ['> CONECTANDO BALTHASAR-2 ........... ', 'ok', '[OK]'],
    ['> CONECTANDO CASPER-3 .............. ', 'ok', '[OK]'],
    ['> CARREGANDO PORTFOLIO.HTML ........ ', 'ok', '[OK]'],
    ['> CAMPO A.T. ....................... ', 'warn', '[AVISO] OSCILANDO'],
    ['> CABO UMBILICAL ................... ', 'ok', 'CONECTADO'],
    ['> SINCRONIZANDO PILOTO ............. ', 'ok', '87,4%'],
    ['', ''],
    ['', 'big', 'SISTEMA PRONTO'],
    ['', ''],
    ['PRESSIONE QUALQUER TECLA PARA CONTINUAR', '']
  ];

  function runBoot() {
    var boot = document.createElement('div');
    boot.className = 'boot';
    boot.setAttribute('role', 'dialog');
    boot.setAttribute('aria-modal', 'true');
    boot.setAttribute('aria-label', 'Sequência de inicialização');
    boot.innerHTML =
      '<pre class="boot-log"></pre>' +
      '<div class="boot-bar"><span></span></div>' +
      '<button type="button" class="boot-skip">PULAR [ESPAÇO]</button>';
    document.body.appendChild(boot);
    document.body.style.overflow = 'hidden';

    var log = boot.querySelector('.boot-log');
    var bar = boot.querySelector('.boot-bar span');
    var skipBtn = boot.querySelector('.boot-skip');
    var i = 0;
    var finished = false;
    var timer = null;
    skipBtn.focus();

    function addLine(line) {
      var text = document.createTextNode(line[0]);
      log.appendChild(text);
      if (line[2]) {
        var span = document.createElement('span');
        span.className = line[1];
        span.textContent = line[2];
        log.appendChild(span);
      }
      log.appendChild(document.createTextNode('\n'));
      bar.style.width = Math.round(((i + 1) / LINES.length) * 100) + '%';
      EVA.Sound.beep(line[1] === 'warn' ? 300 : 1200, 0.04);
    }

    function next() {
      if (i >= LINES.length) { finished = true; timer = setTimeout(close, 1800); return; }
      addLine(LINES[i]);
      i++;
      timer = setTimeout(next, EVA.reduceMotion ? 0 : 160 + Math.random() * 180);
    }

    function close() {
      clearTimeout(timer);
      store.set('eva-booted', '1', session);
      boot.classList.add('done');
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      EVA.Sound.beep(110, 0.4, 'sawtooth', 0.05);
      setTimeout(function () { boot.remove(); }, 700);
    }

    function onKey(e) {
      if (e.key === 'Tab') { e.preventDefault(); return; }
      if (finished || e.key === ' ' || e.key === 'Escape' || e.key === 'Enter') {
        e.preventDefault();
        close();
      }
    }

    skipBtn.addEventListener('click', close);
    boot.addEventListener('click', function (e) { if (finished && e.target !== skipBtn) { close(); } });
    document.addEventListener('keydown', onKey);
    next();
  }

  if (!store.get('eva-booted', session) && !EVA.arrivedByCard) {
    runBoot();
  }

  /* ---------- 3. Globo em wireframe (canvas 2D, projeção 3D) ---------- */
  var canvas = document.getElementById('globe');
  if (!canvas || !canvas.getContext) { return; }
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0;
  var H = 0;
  var color = EVA.accent();
  var red = '#d7263d';

  function resize() {
    var r = canvas.getBoundingClientRect();
    W = Math.max(200, r.width);
    H = Math.max(200, r.height);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('eva:unit', function () { color = EVA.accent(); });

  /* pontos de interesse aleatórios na superfície */
  var POIS = [];
  for (var p = 0; p < 26; p++) {
    POIS.push({ lat: (Math.random() - 0.5) * Math.PI * 0.9, lon: Math.random() * Math.PI * 2 });
  }
  var TOKYO = { lat: 0.62, lon: 2.44 };

  var rotY = 0;
  var rotX = -0.35;
  var velY = EVA.reduceMotion ? 0 : 0.004;
  var velX = 0;
  var dragging = false;
  var lastX = 0;
  var lastY = 0;
  var hoverTilt = 0;

  function sph(lat, lon) {
    return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  }

  function project(v, R, cx, cy) {
    var cosY = Math.cos(rotY);
    var sinY = Math.sin(rotY);
    var x = v[0] * cosY + v[2] * sinY;
    var z = -v[0] * sinY + v[2] * cosY;
    var cosX = Math.cos(rotX + hoverTilt);
    var sinX = Math.sin(rotX + hoverTilt);
    var y = v[1] * cosX - z * sinX;
    z = v[1] * sinX + z * cosX;
    var k = 3 / (3 - z);
    return { x: cx + x * R * k, y: cy - y * R * k, z: z };
  }

  function drawLine(points, R, cx, cy, front, back) {
    for (var i = 1; i < points.length; i++) {
      var a = project(points[i - 1], R, cx, cy);
      var b = project(points[i], R, cx, cy);
      var path = (a.z + b.z) / 2 > 0 ? front : back;
      path.moveTo(a.x, a.y);
      path.lineTo(b.x, b.y);
    }
  }

  var meshLines = [];
  (function buildMesh() {
    var lat;
    var lon;
    var line;
    for (lat = -75; lat <= 75; lat += 15) {
      line = [];
      for (lon = 0; lon <= 360; lon += 6) {
        line.push(sph(lat * Math.PI / 180, lon * Math.PI / 180));
      }
      meshLines.push(line);
    }
    for (lon = 0; lon < 360; lon += 15) {
      line = [];
      for (lat = -90; lat <= 90; lat += 6) {
        line.push(sph(lat * Math.PI / 180, lon * Math.PI / 180));
      }
      meshLines.push(line);
    }
  })();

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { return; }

    if (!dragging) {
      rotY += velY;
      rotX += velX;
      velX *= 0.94;
      if (Math.abs(velY) > 0.004) { velY *= 0.97; }
      rotX += (-0.35 - rotX) * 0.01;
    }

    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * 0.38;
    ctx.clearRect(0, 0, W, H);

    /* halo */
    var glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.4);
    glow.addColorStop(0, 'rgba(0,0,0,0)');
    glow.addColorStop(0.7, 'rgba(215,38,61,0.06)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* anel orbital */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.4);
    ctx.strokeStyle = 'rgba(236,230,214,0.35)';
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.35, R * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    var orbit = t / 1800;
    ctx.fillStyle = '#ece6d6';
    ctx.beginPath();
    ctx.arc(Math.cos(orbit) * R * 1.35, Math.sin(orbit) * R * 0.32, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* malha */
    var front = new Path2D();
    var back = new Path2D();
    meshLines.forEach(function (l) { drawLine(l, R, cx, cy, front, back); });
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.18;
    ctx.strokeStyle = color;
    ctx.stroke(back);
    ctx.globalAlpha = 0.95;
    ctx.shadowColor = color;
    ctx.shadowBlur = 6;
    ctx.stroke(front);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    /* contorno */
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.0, 0, Math.PI * 2);
    ctx.stroke();

    /* pontos */
    POIS.forEach(function (poi) {
      var s = project(sph(poi.lat, poi.lon), R, cx, cy);
      if (s.z < 0) { return; }
      ctx.fillStyle = 'rgba(236,230,214,' + (0.4 + s.z * 0.6) + ')';
      ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
    });

    /* marcador de Tóquio-3 */
    var tk = project(sph(TOKYO.lat, TOKYO.lon), R, cx, cy);
    if (tk.z > -0.1) {
      var pulse = 6 + (Math.sin(t / 220) + 1) * 5;
      ctx.strokeStyle = red;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tk.x, tk.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.arc(tk.x, tk.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(tk.x + 4, tk.y - 4);
      ctx.lineTo(tk.x + 30, tk.y - 30);
      ctx.lineTo(tk.x + 110, tk.y - 30);
      ctx.stroke();
      ctx.font = '12px "Share Tech Mono", monospace';
      ctx.fillText('TÓQUIO-3 // 第3新東京市', tk.x + 32, tk.y - 36);
    }

    /* leituras do HUD */
    ctx.fillStyle = 'rgba(236,230,214,0.7)';
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillText('ROT.Y ' + ((rotY * 180 / Math.PI) % 360).toFixed(1).padStart(6, ' ') + '°', 8, 16);
    ctx.fillText('ROT.X ' + ((rotX * 180 / Math.PI)).toFixed(1).padStart(6, ' ') + '°', 8, 30);
  }
  requestAnimationFrame(frame);

  /* arrastar para girar (mouse e toque) */
  canvas.addEventListener('pointerdown', function (e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    EVA.Sound.beep(600, 0.05);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) {
      var r = canvas.getBoundingClientRect();
      hoverTilt = ((e.clientY - r.top) / r.height - 0.5) * 0.3;
      return;
    }
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    rotY += dx * 0.01;
    rotX = Math.max(-1.3, Math.min(1.3, rotX - dy * 0.01));
    velY = dx * 0.01;
    velX = -dy * 0.004;
  });
  function release() {
    dragging = false;
    if (Math.abs(velY) < 0.004) { velY = EVA.reduceMotion ? 0 : 0.004 * (velY < 0 ? -1 : 1); }
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', function () { hoverTilt = 0; });
})();
