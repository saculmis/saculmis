/* =========================================================
   projetos.js — filtro, busca e modal dos arquivos
   ========================================================= */
(function () {
  'use strict';

  var EVA = window.EVA;
  var items = Array.prototype.slice.call(document.querySelectorAll('#files > li'));
  var filterBtns = document.querySelectorAll('[data-filter]');
  var search = document.getElementById('busca');
  var count = document.getElementById('result-count');
  var empty = document.getElementById('empty');
  var filter = 'todos';

  /* remove acentos para a busca funcionar com "grafico" ou "gráfico" */
  function normalize(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  function apply() {
    var q = normalize(search ? search.value.trim() : '');
    var shown = 0;
    items.forEach(function (li) {
      var article = li.querySelector('.file');
      var tags = article.getAttribute('data-tags').split(' ');
      var text = normalize(article.querySelector('.file-body').textContent);
      var ok = (filter === 'todos' || tags.indexOf(filter) !== -1) && (!q || text.indexOf(q) !== -1);
      li.hidden = !ok;
      if (ok) {
        shown++;
        article.style.animation = 'none';
        void article.offsetWidth; /* reinicia a animação de entrada */
        article.style.animation = '';
      }
    });
    if (count) {
      count.textContent = shown === 1 ? '1 arquivo encontrado' : shown + ' arquivos encontrados';
    }
    if (empty) { empty.hidden = shown !== 0; }
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      EVA.Sound.beep(900, 0.05);
      apply();
    });
  });
  if (search) { search.addEventListener('input', apply); }

  /* ---------- modal ---------- */
  var modal = document.getElementById('modal');
  if (!modal || typeof modal.showModal !== 'function') { return; }

  var mCode = document.getElementById('modal-code');
  var mThumb = document.getElementById('modal-thumb');
  var mTitle = document.getElementById('modal-title');
  var mDesc = document.getElementById('modal-desc');
  var mTags = document.getElementById('modal-tags');
  var mDetails = document.getElementById('modal-details');

  function openFile(article) {
    var thumb = article.querySelector('.thumb');
    var head = Array.prototype.map.call(article.querySelectorAll('.file-head span'), function (sp) { return sp.textContent; });
    mCode.textContent = head.join(' · ') + ' · CONFIDENCIAL';
    mThumb.className = thumb.className;
    mThumb.innerHTML = thumb.innerHTML;
    mTitle.textContent = article.querySelector('h2').textContent;
    mDesc.textContent = article.querySelector('.file-body > p').textContent;
    mTags.innerHTML = article.querySelector('.tag-list').innerHTML;
    mDetails.innerHTML = article.querySelector('.file-details').innerHTML;
    modal.showModal();
    EVA.Sound.beep(300, 0.15, 'sawtooth', 0.04);
    if (history.replaceState) { history.replaceState(null, '', '#' + article.id); }
  }

  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openFile(btn.closest('.file')); });
  });

  modal.querySelector('[data-close]').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { modal.close(); } /* clique fora fecha */
  });
  modal.addEventListener('close', function () {
    if (history.replaceState) { history.replaceState(null, '', location.pathname); }
  });

  /* abrir direto pelo link (ex.: projetos.html#projeto-02) */
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains('file')) {
      setTimeout(function () { openFile(target); }, 600);
    }
  }
})();
