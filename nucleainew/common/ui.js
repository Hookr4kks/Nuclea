// common/ui.js — NucleaAI
// Utilitários compartilhados de interação: tooltip único (mouse, foco e toque)
// e contagem animada de números. Expõe window.NucleaUI.
(function() {
  'use strict';

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function reduced() { return !!mq.matches; }

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }

  /* ── Tooltip ─────────────────────────────────────────────────── */
  var tipEl = null, owner = null, hideTimer = 0, lastPointer = 'mouse';

  function ensure() {
    if (tipEl) return tipEl;
    tipEl = document.createElement('div');
    tipEl.className = 'nu-tip';
    tipEl.id = 'nu-tip';
    tipEl.setAttribute('role', 'tooltip');
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function place(x, y) {
    var t = ensure(), pad = 10;
    var w = t.offsetWidth, h = t.offsetHeight;
    var left = x + 14, top = y - h - 12;
    if (left + w + pad > window.innerWidth) left = x - w - 14;
    if (left < pad) left = pad;
    if (top < pad) top = y + 18;
    if (top + h + pad > window.innerHeight) top = window.innerHeight - h - pad;
    t.style.left = left + 'px';
    t.style.top  = top + 'px';
  }

  function show(html, x, y, autoHideMs) {
    clearTimeout(hideTimer);
    var t = ensure();
    t.innerHTML = html;
    t.classList.add('on');
    place(x, y);
    if (autoHideMs) hideTimer = setTimeout(hide, autoHideMs);
  }
  function showAt(html, el, autoHideMs) {
    var r = el.getBoundingClientRect();
    show(html, r.left + r.width / 2, r.top, autoHideMs);
  }
  function hide() {
    clearTimeout(hideTimer);
    if (tipEl) tipEl.classList.remove('on');
  }

  // Tooltips declarativos: qualquer elemento com data-tip="texto".
  document.addEventListener('pointerdown', function(e) {
    lastPointer = e.pointerType || 'mouse';
    if (lastPointer === 'touch' && !(e.target.closest && e.target.closest('[data-tip]'))) { owner = null; hide(); }
  }, true);

  document.addEventListener('pointerover', function(e) {
    if (e.pointerType === 'touch') return;
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (!el) return;
    owner = el;
    show(esc(el.getAttribute('data-tip')), e.clientX, e.clientY);
  });
  document.addEventListener('pointermove', function(e) {
    if (owner && e.pointerType !== 'touch') place(e.clientX, e.clientY);
  });
  document.addEventListener('pointerout', function(e) {
    if (owner && (!e.relatedTarget || !owner.contains(e.relatedTarget))) { owner = null; hide(); }
  });
  document.addEventListener('focusin', function(e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (el && lastPointer !== 'touch' && e.target.matches && e.target.matches(':focus-visible')) showAt(esc(el.getAttribute('data-tip')), el);
  });
  document.addEventListener('focusout', function(e) {
    if (e.target.closest && e.target.closest('[data-tip]')) hide();
  });
  // Toque: um toque mostra a dica por alguns segundos.
  document.addEventListener('click', function(e) {
    if (lastPointer !== 'touch') return;
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (el) showAt(esc(el.getAttribute('data-tip')), el, 2800);
  });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { owner = null; hide(); } });
  window.addEventListener('scroll', hide, true);

  /* ── Contagem animada (discreta) ─────────────────────────────── */
  function countTo(el, to, opt) {
    if (!el) return;
    opt = opt || {};
    var fmt  = opt.fmt || function(v) { return String(Math.round(v)); };
    var from = (typeof el._nuV === 'number') ? el._nuV : (opt.from || 0);
    el._nuV = to;
    cancelAnimationFrame(el._nuR);
    if (reduced() || from === to) { el.textContent = fmt(to); return; }
    var dur = opt.dur || 600, t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      var k = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * k);
      if (p < 1) el._nuR = requestAnimationFrame(frame);
    }
    el._nuR = requestAnimationFrame(frame);
  }

  window.NucleaUI = {
    reduced: reduced,
    esc: esc,
    countTo: countTo,
    tip: { show: show, showAt: showAt, hide: hide, place: place }
  };
})();
