/* =========================================================
   contato.js — validação ao vivo e deliberação do MAGI
   ========================================================= */
(function () {
  'use strict';

  var EVA = window.EVA;
  var form = document.getElementById('contact-form');
  if (!form) { return; }

  var nome = document.getElementById('nome');
  var email = document.getElementById('email');
  var assunto = document.getElementById('assunto');
  var msg = document.getElementById('mensagem');
  var msgHint = document.getElementById('mensagem-hint');
  var verdict = document.getElementById('magi-verdict');
  var submitBtn = form.querySelector('[type="submit"]');
  var DEST = form.getAttribute('action').replace('mailto:', '');

  var CHECKS = {
    melchior: { field: nome, test: function () { return nome.value.trim().length >= 2; }, no: 'Nome muito curto.' },
    balthasar: { field: email, test: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()); }, no: 'E-mail inválido.' },
    casper: { field: msg, test: function () { return msg.value.trim().length >= 20; }, no: 'Mensagem curta demais.' }
  };

  /* ---------- rascunho salvo no navegador ---------- */
  try {
    var draft = JSON.parse(localStorage.getItem('eva-draft') || '{}');
    if (draft.nome) { nome.value = draft.nome; }
    if (draft.email) { email.value = draft.email; }
    if (draft.msg) { msg.value = draft.msg; }
  } catch (e) { /* sem rascunho */ }

  function saveDraft() {
    EVA.store.set('eva-draft', JSON.stringify({ nome: nome.value, email: email.value, msg: msg.value }));
  }

  /* ---------- validação ao vivo ---------- */
  function updateCounter() {
    var n = msg.value.length;
    msgHint.textContent = n + ' / 600' + (n < 20 ? ' · faltam ' + (20 - n) + ' caracteres' : ' · OK');
  }

  function markField(key, show) {
    var c = CHECKS[key];
    var ok = c.test();
    var wrap = c.field.closest('.field');
    if (show) {
      wrap.classList.toggle('invalid', !ok);
      c.field.setAttribute('aria-invalid', String(!ok));
    }
    return ok;
  }

  [['melchior', nome], ['balthasar', email], ['casper', msg]].forEach(function (pair) {
    pair[1].addEventListener('input', function () {
      if (pair[1].closest('.field').classList.contains('invalid')) { markField(pair[0], true); }
      if (pair[1] === msg) { updateCounter(); }
      saveDraft();
    });
    pair[1].addEventListener('blur', function () {
      if (pair[1].value) { markField(pair[0], true); }
    });
  });
  updateCounter();

  /* ---------- deliberação MAGI ---------- */
  var units = {
    melchior: document.querySelector('[data-magi="melchior"]'),
    balthasar: document.querySelector('[data-magi="balthasar"]'),
    casper: document.querySelector('[data-magi="casper"]')
  };

  function setUnit(key, state, text, why) {
    var el = units[key];
    el.classList.remove('thinking', 'yes', 'no');
    if (state) { el.classList.add(state); }
    el.querySelector('output').textContent = text;
    if (why) { el.querySelector('.why').textContent = why; }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    submitBtn.disabled = true;
    verdict.className = 'magi-verdict';
    verdict.textContent = 'DELIBERANDO… (審議中)';
    Object.keys(units).forEach(function (k) { setUnit(k, 'thinking', '審議中'); });

    var order = Object.keys(CHECKS).sort(function () { return Math.random() - 0.5; });
    var results = {};
    var delay = EVA.reduceMotion ? 0 : 700;

    order.forEach(function (key, i) {
      setTimeout(function () {
        var ok = markField(key, true);
        results[key] = ok;
        setUnit(key, ok ? 'yes' : 'no', ok ? '可決' : '否決', ok ? 'Aprovado.' : CHECKS[key].no);
        EVA.Sound.beep(ok ? 880 : 180, 0.18, ok ? 'sine' : 'sawtooth', 0.05);
        if (i === order.length - 1) { finish(results); }
      }, delay * (i + 1) + Math.random() * 300);
    });
  });

  function finish(results) {
    var keys = Object.keys(results);
    var approved = keys.filter(function (k) { return results[k]; }).length;
    submitBtn.disabled = false;

    if (approved === keys.length) {
      verdict.className = 'magi-verdict ok';
      verdict.textContent = '全会一致 · DECISÃO UNÂNIME — TRANSMISSÃO APROVADA. ABRINDO SEU PROGRAMA DE E-MAIL…';
      var subject = '[Portfólio] ' + assunto.value + ' — ' + nome.value.trim();
      var body = msg.value.trim() + '\n\n— ' + nome.value.trim() + ' (' + email.value.trim() + ')';
      setTimeout(function () {
        location.href = 'mailto:' + DEST + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        try { localStorage.removeItem('eva-draft'); } catch (err) { /* ignora */ }
      }, 1200);
    } else {
      verdict.className = 'magi-verdict fail';
      verdict.textContent = (approved === 2 ? 'MAIORIA NÃO BASTA: ESTA MISSÃO EXIGE UNANIMIDADE. ' : 'TRANSMISSÃO NEGADA. ') +
        'CORRIJA OS CAMPOS MARCADOS E TENTE DE NOVO.';
      var firstBad = ['melchior', 'balthasar', 'casper'].filter(function (k) { return !results[k]; })[0];
      if (firstBad) { CHECKS[firstBad].field.focus(); }
    }
  }
})();
