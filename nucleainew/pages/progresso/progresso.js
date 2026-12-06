// pages\progresso\progresso.js — NucleaAI
// escH e setTxt são utilitários globais também usados por outras páginas.
function escH(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function setTxt(id, v) {
  var e = document.getElementById(id);
  if (e) e.textContent = v;
}

/* ── Painéis recolhíveis (só apresentação; nunca mexe nos dados) ── */
var PROG_UI_KEY = 'fl_prog_ui';
var PROG_PANELS = { tema: 'prog-acc-tema', rec: 'prog-acc-rec' };

function progUiLoad() {
  try {
    var r = JSON.parse(localStorage.getItem(PROG_UI_KEY) || '{}');
    return (r && typeof r === 'object') ? r : {};
  } catch(e) { return {}; }
}
function progUiSave(st) {
  try { localStorage.setItem(PROG_UI_KEY, JSON.stringify(st)); } catch(e) {}
}
function setProgPanel(key, collapsed) {
  var card = document.getElementById(PROG_PANELS[key]);
  if (!card) return;
  var btn  = card.querySelector('.prog-acc-btn');
  var wrap = card.querySelector('.prog-acc-wrap');
  card.classList.toggle('collapsed', !!collapsed);
  if (btn) {
    btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    btn.title = collapsed ? 'Expandir' : 'Recolher';
  }
  if (wrap) wrap.inert = !!collapsed; // conteúdo recolhido não recebe foco
}
function applyProgPanelState() {
  var st = progUiLoad();
  Object.keys(PROG_PANELS).forEach(function(k) { setProgPanel(k, !!st[k]); });
}
function toggleProgPanel(key) {
  var card = document.getElementById(PROG_PANELS[key]);
  if (!card) return;
  var collapsed = !card.classList.contains('collapsed');
  setProgPanel(key, collapsed);
  var st = progUiLoad();
  st[key] = collapsed;
  progUiSave(st);
}

/* ── Histórico por dia (alimenta o gráfico de evolução e a sequência) ──────────────
   S.prog.dias = { 'AAAA-MM-DD': { a: acertos, e: erros } }. Chamado por regTent (flashcards.js). */
var PG_DYS = ['dom','seg','ter','qua','qui','sex','sáb'];
var PG_MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];

function progDayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function progLogDay(ok) {
  if (!S.prog || typeof S.prog !== 'object') return;
  if (!S.prog.dias || typeof S.prog.dias !== 'object') S.prog.dias = {};
  var k = progDayKey();
  var d = S.prog.dias[k] || (S.prog.dias[k] = { a: 0, e: 0 });
  if (ok) d.a = (Number(d.a) || 0) + 1; else d.e = (Number(d.e) || 0) + 1;
  var keys = Object.keys(S.prog.dias).sort();
  while (keys.length > 400) delete S.prog.dias[keys.shift()]; // guarda só ~13 meses
}
function progHasAct(v) { return !!v && ((Number(v.a) || 0) + (Number(v.e) || 0)) > 0; }
function progStreak(dias) {
  if (!dias) return 0;
  var d = new Date(), n = 0;
  if (!progHasAct(dias[progDayKey(d)])) d.setDate(d.getDate() - 1); // hoje ainda sem estudo não quebra a sequência
  while (progHasAct(dias[progDayKey(d)]) && n < 3650) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ── Tooltip genérico (qualquer elemento com data-ptip='{"h":"Título","r":[["Rótulo","valor"]]}') ── */
function progTipHtml(o) {
  var h = '<div class="t-h">' + escH(o.h || '') + '</div>';
  (o.r || []).forEach(function(r) {
    h += '<div class="t-row"><span class="t-mut">' + escH(r[0]) + '</span><span>' + escH(r[1]) + '</span></div>';
  });
  return h;
}
function progTipOf(el) {
  try { return progTipHtml(JSON.parse(el.getAttribute('data-ptip'))); } catch(e) { return ''; }
}
function progTipBind() {
  var root = document.getElementById('p-progresso');
  if (!root || root._tipBound) return;
  root._tipBound = true;
  var cur = null;
  root.addEventListener('pointerover', function(e) {
    if (e.pointerType === 'touch' || !window.NucleaUI) return;
    var el = e.target.closest && e.target.closest('[data-ptip]');
    if (!el || el === cur) return;
    cur = el;
    window.NucleaUI.tip.show(progTipOf(el), e.clientX, e.clientY);
  });
  root.addEventListener('pointermove', function(e) {
    if (cur && window.NucleaUI) window.NucleaUI.tip.place(e.clientX, e.clientY);
  });
  root.addEventListener('pointerout', function(e) {
    var el = e.target.closest && e.target.closest('[data-ptip]');
    if (!el || el.contains(e.relatedTarget)) return;
    cur = null;
    if (window.NucleaUI) window.NucleaUI.tip.hide();
  });
  root.addEventListener('focusin', function(e) {
    var el = e.target.closest && e.target.closest('[data-ptip]');
    if (el && window.NucleaUI) window.NucleaUI.tip.showAt(progTipOf(el), el);
  });
  root.addEventListener('focusout', function() { if (window.NucleaUI) window.NucleaUI.tip.hide(); });
}

// Anima larguras/offsets depois que o HTML novo entrou no DOM (parte de 0 → valor final).
function progGrow(root, sel, apply) {
  if (!root) return;
  var els = root.querySelectorAll(sel);
  requestAnimationFrame(function() { requestAnimationFrame(function() {
    for (var i = 0; i < els.length; i++) apply(els[i]);
  }); });
}

function progLv(pct) { return pct >= 70 ? 'hi' : pct >= 40 ? 'mid' : 'lo'; }

function renderProg() {
  // Se o progresso.frag estiver incompleto/desatualizado, avisa em vez de quebrar em silêncio
  var need = ['st-tot','st-ac','st-er','st-streak','pizza-svg','pizza-legend','prog-rings','prog-trend','prog-trend-foot','bar-ch','rec-list'];
  var miss = need.filter(function(id){ return !document.getElementById(id); });
  if (miss.length) {
    console.warn('[Progresso] progresso.frag incompleto ou em cache. Faltam os elementos:', miss.join(', '));
    return;
  }
  applyProgPanelState();
  progTipBind();

  // Garante que S.prog sempre tem o formato esperado (evita erro com dado corrompido/vazio)
  if (!S.prog || typeof S.prog !== 'object') S.prog = {};
  var p = S.prog;
  p.total   = Number(p.total)   || 0;
  p.acertos = Number(p.acertos) || 0;
  p.erros   = Number(p.erros)   || 0;
  if (!p.temas || typeof p.temas !== 'object') p.temas = {};
  if (!p.dias || typeof p.dias !== 'object') p.dias = {};
  setTxt('st-tot', String(p.total));
  setTxt('st-ac', String(p.acertos));
  setTxt('st-er', String(p.erros));
  setTxt('st-streak', String(progStreak(p.dias)));

  renderPizza(p.acertos, p.erros);

  // Temas com tentativas, ordenados por taxa de acerto
  var temas = [];
  for (var k in p.temas) {
    var t = p.temas[k];
    if (t.acertos + t.erros > 0) temas.push([k, t]);
  }
  temas.sort(function(a,b){
    var pa = (a[1].acertos)/(a[1].acertos+a[1].erros);
    var pb = (b[1].acertos)/(b[1].acertos+b[1].erros);
    return pb - pa;
  });

  // Por tema: barras em gradiente, com acertos/erros sempre visíveis
  var barH = '';
  for (var i = 0; i < temas.length; i++) {
    var nome = temas[i][0], v = temas[i][1];
    var tot = v.acertos + v.erros;
    var pct = Math.round((v.acertos / tot) * 100);
    var lv = progLv(pct);
    var tip = JSON.stringify({ h: nome, r: [['Acertos', v.acertos], ['Erros', v.erros], ['Taxa de acerto', pct + '%']] });
    barH += '<div class="prog-bar-row" data-ptip="' + escH(tip) + '">' +
      '<div class="prog-bar-top">' +
      '<span class="prog-bar-tema">' + escH(nome) + '</span>' +
      '<span class="prog-bar-pct is-' + lv + '">' + pct + '%</span>' +
      '</div>' +
      '<div class="prog-bar-track"><div class="prog-bar-fill is-' + lv + '" data-w="' + pct + '"></div></div>' +
      '<div class="prog-bar-sub"><span class="prog-sub-ac">' + v.acertos + (v.acertos === 1 ? ' acerto' : ' acertos') + '</span><span class="prog-sub-er">' + v.erros + (v.erros === 1 ? ' erro' : ' erros') + '</span></div>' +
      '</div>';
  }
  var barBox = document.getElementById('bar-ch');
  barBox.innerHTML = barH || '<div class="prog-empty">Complete flashcards<br>para ver aqui.</div>';
  progGrow(barBox, '.prog-bar-fill', function(el) { el.style.width = el.getAttribute('data-w') + '%'; });
  setTxt('tema-count', temas.length ? String(temas.length) : '');

  // Indicadores: temas estudados e melhor tema (prefere temas com 2+ tentativas; desempate por mais tentativas)
  setTxt('st-temas', String(temas.length));
  var cand = temas.filter(function(x) { return x[1].acertos + x[1].erros >= 2; });
  if (!cand.length) cand = temas.slice();
  var best = null, bestPct = -1, bestTot = 0;
  for (var b = 0; b < cand.length; b++) {
    var bt = cand[b][1].acertos + cand[b][1].erros;
    var bp = Math.round((cand[b][1].acertos / bt) * 100);
    if (bp > bestPct || (bp === bestPct && bt > bestTot)) { best = cand[b][0]; bestPct = bp; bestTot = bt; }
  }
  var bestEl = document.getElementById('st-best');
  setTxt('st-best', best !== null ? best : '—');
  if (bestEl) bestEl.title = best !== null ? best : '';
  setTxt('st-best-sub', best !== null ? bestPct + '% de acerto · ' + bestTot + (bestTot === 1 ? ' tentativa' : ' tentativas') : 'Pratique para descobrir');

  // Para revisar: temas com 2+ tentativas e mais de 40% de erros (mostra os 4 piores)
  var difAll = temas.filter(function(x) {
    var tot = x[1].acertos + x[1].erros;
    return tot >= 2 && (x[1].erros / tot) > 0.4;
  }).sort(function(a,b){
    var ea = a[1].erros/(a[1].acertos+a[1].erros);
    var eb = b[1].erros/(b[1].acertos+b[1].erros);
    return eb - ea;
  });
  var dif = difAll.slice(0, 4);

  var recH = '';
  for (var j = 0; j < dif.length; j++) {
    var nm = dif[j][0], vv = dif[j][1];
    var tt = vv.acertos + vv.erros;
    var errPct = Math.round((vv.erros / tt) * 100);
    recH += '<div class="prog-rec-item">' +
      '<div class="prog-rec-ring" style="--p:' + errPct + '"><span>' + errPct + '%</span></div>' +
      '<div class="prog-rec-info">' +
      '<div class="prog-rec-tema">' + escH(nm) + '</div>' +
      '<div class="prog-rec-sub">' + vv.erros + (vv.erros === 1 ? ' erro' : ' erros') + ' em ' + tt + ' tentativas</div>' +
      '</div>' +
      '<button type="button" class="prog-rec-btn" data-tema="' + escH(nm) + '" onclick="goFC(this.dataset.tema)">Praticar' +
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></svg></button>' +
      '</div>';
  }
  if (difAll.length > dif.length) recH += '<div class="prog-rec-more">+ ' + (difAll.length - dif.length) + (difAll.length - dif.length === 1 ? ' outro tema' : ' outros temas') + ' para revisar</div>';
  document.getElementById('rec-list').innerHTML = recH ||
    '<div class="prog-empty">Aparece após praticar flashcards.</div>';
  setTxt('rec-count', difAll.length ? String(difAll.length) : '');

  renderRings(p, temas, difAll);
  renderTrend(p);
}

/* ── Anéis de andamento (taxa de acerto · temas dominados · a revisar) ─────────── */
function renderRings(p, temas, difAll) {
  var host = document.getElementById('prog-rings');
  if (!host) return;
  var tot = p.total, nT = temas.length;
  var dom = temas.filter(function(x) { return Math.round(x[1].acertos / (x[1].acertos + x[1].erros) * 100) >= 70; }).length;
  var rings = [
    { id: 'acerto', pct: tot ? Math.round(p.acertos / tot * 100) : 0, c: ['#22c55e', '#22c55e'],
      lbl: 'Taxa de acerto', sub: tot ? p.acertos + ' de ' + tot + ' respostas' : 'sem dados ainda',
      tip: { h: 'Taxa de acerto', r: [['Acertos', p.acertos], ['Erros', p.erros], ['Total', tot]] } },
    { id: 'dom', pct: nT ? Math.round(dom / nT * 100) : 0, c: ['#60a5fa', '#60a5fa'],
      lbl: 'Temas dominados', sub: nT ? dom + ' de ' + nT + (nT === 1 ? ' tema' : ' temas') : 'sem dados ainda',
      tip: { h: 'Temas dominados', r: [['Com 70% ou mais de acerto', dom], ['Temas estudados', nT]] } },
    { id: 'rev', pct: nT ? Math.round(difAll.length / nT * 100) : 0, c: ['#ef4444', '#ef4444'],
      lbl: 'A revisar', sub: nT ? difAll.length + ' de ' + nT + (nT === 1 ? ' tema' : ' temas') : 'sem dados ainda',
      tip: { h: 'Para revisar', r: [['Com mais de 40% de erros', difAll.length], ['Temas estudados', nT]] } }
  ];
  var R = 38, C = 2 * Math.PI * R;
  host.innerHTML = rings.map(function(r) {
    var off = C * (1 - r.pct / 100);
    return '<div class="prog-ring' + (r.pct === 0 ? ' is-zero' : '') + '" tabindex="0" data-ptip="' + escH(JSON.stringify(r.tip)) + '" aria-label="' + escH(r.lbl + ': ' + r.pct + '%') + '">' +
      '<div class="prog-ring-fig">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true">' +
          '<defs><linearGradient id="prg-' + r.id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + r.c[0] + '"/><stop offset="1" stop-color="' + r.c[1] + '"/></linearGradient></defs>' +
          '<circle class="prog-ring-track" cx="50" cy="50" r="' + R + '"/>' +
          '<circle class="prog-ring-arc" cx="50" cy="50" r="' + R + '" stroke="url(#prg-' + r.id + ')" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '" data-off="' + off.toFixed(2) + '" transform="rotate(-90 50 50)"/>' +
        '</svg>' +
        '<span class="prog-ring-pct">' + r.pct + '<small>%</small></span>' +
      '</div>' +
      '<div class="prog-ring-lbl">' + r.lbl + '</div>' +
      '<div class="prog-ring-sub">' + r.sub + '</div>' +
    '</div>';
  }).join('');
  progGrow(host, '.prog-ring-arc', function(el) { el.style.strokeDashoffset = el.getAttribute('data-off'); });
}

/* ── Evolução diária: duas curvas suaves (acertos e erros) dos últimos 14 dias ───── */
function progPath(pts) {
  var n = pts.length, d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1);
  for (var i = 0; i < n - 1; i++) {
    var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    var lo = Math.min(p1.y, p2.y), hi = Math.max(p1.y, p2.y);
    var c1y = Math.max(lo, Math.min(hi, p1.y + (p2.y - p0.y) / 6));
    var c2y = Math.max(lo, Math.min(hi, p2.y - (p3.y - p1.y) / 6));
    d += ' C' + (p1.x + (p2.x - p0.x) / 6).toFixed(1) + ',' + c1y.toFixed(1) + ' ' + (p2.x - (p3.x - p1.x) / 6).toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2.x.toFixed(1) + ',' + p2.y.toFixed(1);
  }
  return d;
}

function renderTrend(p) {
  var host = document.getElementById('prog-trend'), foot = document.getElementById('prog-trend-foot');
  if (!host || !foot) return;
  var N = 14, now = new Date(), ser = [];
  for (var i = N - 1; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    var v = (p.dias && p.dias[progDayKey(d)]) || {};
    ser.push({ d: d, a: Number(v.a) || 0, e: Number(v.e) || 0 });
  }
  var maxV = 0, sumA = 0, sumE = 0, best = null;
  ser.forEach(function(s) {
    maxV = Math.max(maxV, s.a, s.e); sumA += s.a; sumE += s.e;
    if (s.a > 0 && (!best || s.a > best.a)) best = s;
  });
  var empty = maxV === 0;

  var W = 640, H = 230, L = 24, R = 24, T = 26, B = 32, iw = W - L - R, ih = H - T - B, step = iw / (N - 1), base = T + ih;
  var yMax = empty ? 4 : Math.max(4, Math.ceil(maxV * 1.25));
  function X(i) { return L + step * i; }
  function Y(val) { return T + ih * (1 - val / yMax); }
  var ptsA = ser.map(function(s, i) { return { x: X(i), y: Y(s.a) }; });
  var ptsE = ser.map(function(s, i) { return { x: X(i), y: Y(s.e) }; });

  var g = '';
  for (var s = 0; s < N; s += 2) {
    var sx = Math.max(0, X(s) - step / 2), sw = Math.min(W, X(s) + step / 2) - sx;
    g += '<rect class="prog-tr-stripe" x="' + sx.toFixed(1) + '" y="' + (T - 10) + '" width="' + sw.toFixed(1) + '" height="' + (ih + 10) + '"/>';
  }
  [0, 0.5, 1].forEach(function(f) {
    var gy = T + ih * f;
    g += '<line class="prog-tr-grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '"/>';
  });
  for (var li = 0; li < N; li++) {
    if ((N - 1 - li) % 3 !== 0) continue;
    var dd = ser[li].d, lbl = li === N - 1 ? 'hoje' : dd.getDate() + ' ' + PG_MES[dd.getMonth()];
    g += '<text class="prog-tr-lbl" x="' + X(li).toFixed(1) + '" y="' + (H - 9) + '">' + lbl + '</text>';
  }
  if (!empty) {
    var pe = progPath(ptsE), pa = progPath(ptsA);
    g += '<path class="prog-tr-area" d="' + pe + ' L' + X(N - 1).toFixed(1) + ',' + base + ' L' + X(0).toFixed(1) + ',' + base + ' Z" fill="#ef4444" fill-opacity=".10"/>';
    g += '<path class="prog-tr-area" d="' + pa + ' L' + X(N - 1).toFixed(1) + ',' + base + ' L' + X(0).toFixed(1) + ',' + base + ' Z" fill="#22c55e" fill-opacity=".12"/>';
    g += '<path class="prog-tr-line" pathLength="1" d="' + pe + '" stroke="#ef4444"/>';
    g += '<path class="prog-tr-line" pathLength="1" d="' + pa + '" stroke="#22c55e"/>';
    ser.forEach(function(sr, ix) {
      if (sr.e > 0) g += '<circle class="prog-tr-dot" cx="' + ptsE[ix].x.toFixed(1) + '" cy="' + ptsE[ix].y.toFixed(1) + '" r="3.4" stroke="#ef4444"/>';
      if (sr.a > 0) g += '<circle class="prog-tr-dot" cx="' + ptsA[ix].x.toFixed(1) + '" cy="' + ptsA[ix].y.toFixed(1) + '" r="3.4" stroke="#22c55e"/>';
    });
    g += '<g class="prog-tr-hv"><line class="prog-tr-guide" y1="' + (T - 10) + '" y2="' + base + '"/><circle class="prog-tr-hve" r="6"/><circle class="prog-tr-hva" r="6"/></g>';
    g += '<rect class="prog-tr-hit" x="0" y="0" width="' + W + '" height="' + H + '"/>';
  }
  host.innerHTML = '<svg class="prog-trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
    (empty ? 'Evolução diária: sem atividade nos últimos 14 dias' : 'Evolução diária dos últimos 14 dias: ' + sumA + ' acertos e ' + sumE + ' erros') + '">' + g + '</svg>' +
    (empty ? '<div class="prog-trend-empty"><strong>Sem atividade nos últimos 14 dias</strong><span>Responda flashcards para acompanhar sua evolução aqui.</span></div>' : '');

  // Rodapé: indicadores do período (mesmo estilo dos indicadores do topo)
  function stat(s1, s1l, lbl, val, small) {
    return '<div class="prog-stat" style="--s1:' + s1 + ';--s1l:' + s1l + '"><dt>' + lbl + '</dt><dd>' + val + (small ? '<small>' + small + '</small>' : '') + '</dd></div>';
  }
  var avg = (sumA + sumE) / N;
  foot.innerHTML = '<dl class="prog-strip">' +
    stat('#bfdbfe', '#1e3a8a', 'Acertos', sumA, '14 dias') +
    stat('#60a5fa', '#1d4ed8', 'Média por dia', (Math.round(avg * 10) / 10).toString().replace('.', ','), 'resp.') +
    stat('#2563eb', '#3b82f6', 'Melhor dia', best ? best.d.getDate() + ' ' + PG_MES[best.d.getMonth()] : '—', best ? best.a + ' acertos' : '') +
    stat('#ef4444', '#dc2626', 'Erros', sumE, '14 dias') +
  '</dl>';

  if (empty) return;

  // Interação: guia vertical + pontos destacados + tooltip com os valores do dia
  var svg = host.querySelector('svg'), hv = svg.querySelector('.prog-tr-hv');
  var guide = hv.querySelector('.prog-tr-guide'), hve = hv.querySelector('.prog-tr-hve'), hva = hv.querySelector('.prog-tr-hva');
  var last = -1, timer = 0;
  function idxFrom(e) {
    var r = svg.getBoundingClientRect();
    var x = (e.clientX - r.left) * (W / r.width);
    return Math.max(0, Math.min(N - 1, Math.round((x - L) / step)));
  }
  function mark(ix) {
    hv.style.opacity = 1;
    var x = X(ix).toFixed(1);
    guide.setAttribute('x1', x); guide.setAttribute('x2', x);
    hve.setAttribute('cx', x); hve.setAttribute('cy', ptsE[ix].y.toFixed(1));
    hva.setAttribute('cx', x); hva.setAttribute('cy', ptsA[ix].y.toFixed(1));
  }
  function tip(ix) {
    var sr = ser[ix], tot = sr.a + sr.e;
    return progTipHtml({ h: PG_DYS[sr.d.getDay()] + ', ' + sr.d.getDate() + ' ' + PG_MES[sr.d.getMonth()],
      r: [['Acertos', sr.a], ['Erros', sr.e], ['Taxa de acerto', tot ? Math.round(sr.a / tot * 100) + '%' : '—']] });
  }
  svg.addEventListener('pointermove', function(e) {
    if (e.pointerType === 'touch' || !window.NucleaUI) return;
    var ix = idxFrom(e);
    mark(ix);
    if (ix !== last) { last = ix; window.NucleaUI.tip.show(tip(ix), e.clientX, e.clientY); }
    else window.NucleaUI.tip.place(e.clientX, e.clientY);
  });
  svg.addEventListener('pointerleave', function(e) {
    if (e.pointerType === 'touch') return;
    last = -1; hv.style.opacity = 0;
    if (window.NucleaUI) window.NucleaUI.tip.hide();
  });
  svg.addEventListener('click', function(e) { // toque: mostra por alguns segundos
    if (!window.NucleaUI || e.pointerType === 'mouse') return;
    var ix = idxFrom(e);
    mark(ix);
    window.NucleaUI.tip.show(tip(ix), e.clientX, e.clientY, 2800);
    clearTimeout(timer);
    timer = setTimeout(function() { hv.style.opacity = 0; last = -1; }, 2800);
  });
}

/* ── Gráfico de acertos: anel em gradiente com pontas arredondadas e coroa de marcas ───────
   Dados reais: S.prog.acertos e S.prog.erros. Entrada animada, destaque por hover,
   foco ou toque (também a partir da legenda) e tooltip com valor e porcentagem.
   A coroa de marcas acende na proporção do segmento destacado (como um medidor).
   A estrutura SVG é montada uma vez; cada renderização só atualiza atributos. */
var PZ = { cx: 130, cy: 130, r: 90, sw: 26, gap: 16, ticks: 0, t1: 104, t2: 114 };
var PZ_NS = 'http://www.w3.org/2000/svg';
var PZ_SEGS = [
  { key: 'ac', label: 'Acertos', stops: ['#22c55e', '#22c55e'], dot: '#22c55e' },
  { key: 'er', label: 'Erros',   stops: ['#ef4444', '#ef4444'], dot: '#ef4444' }
];
var PZ_TICK = { ac: ['#7dffb0', '#4f8cf0'], er: ['#ffb02e', '#f45bb0'] };

function pzNode(tag, attrs) {
  var el = document.createElementNS(PZ_NS, tag);
  for (var k in attrs) el.setAttribute(k, attrs[k]);
  return el;
}

// Mistura duas cores #rrggbb (t de 0 a 1)
function pzMix(a, b, t) {
  var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), out = '#';
  [16, 8, 0].forEach(function(s) {
    var ca = (pa >> s) & 255, cb = (pb >> s) & 255, c = Math.round(ca + (cb - ca) * t);
    out += (c < 16 ? '0' : '') + c.toString(16);
  });
  return out;
}

// Acende as marcas da coroa: pct% delas, em gradiente da cor `key`.
function pzTicks(svg, pct, key, stagger) {
  var st = svg._pz, lit = Math.round(pct / 100 * PZ.ticks), c = PZ_TICK[key];
  st.ticks.forEach(function(t, i) {
    var on = i < lit;
    t.classList.toggle('is-lit', on);
    t.style.stroke = on ? pzMix(c[0], c[1], lit > 1 ? i / (lit - 1) : 0) : '';
    t.style.transitionDelay = stagger ? (i * 9) + 'ms' : '0ms';
  });
}

function pzTipHtml(st, i) {
  return '<div class="t-h">' + PZ_SEGS[i].label + '</div>' +
    '<div class="t-row"><span class="t-mut">Quantidade</span><span>' + st.vals[i] + '</span></div>' +
    '<div class="t-row"><span class="t-mut">Porcentagem</span><span>' + st.pcts[i] + '%</span></div>';
}
function pzShowTip(svg, i, x, y, anchor, autoHide) {
  var st = svg._pz, UI = window.NucleaUI;
  if (!st || !UI || st.total <= 0) return;
  if (anchor) UI.tip.showAt(pzTipHtml(st, i), anchor, autoHide);
  else UI.tip.show(pzTipHtml(st, i), x, y, autoHide);
}
function pzHideTip() { if (window.NucleaUI) window.NucleaUI.tip.hide(); }

// Destaca um segmento (i) ou limpa o destaque (null); o centro mostra o valor do segmento.
function pzHover(svg, i) {
  var st = svg._pz;
  if (!st) return;
  st.hl = i;
  svg.classList.toggle('is-hl', i !== null);
  st.segs.forEach(function(s, k) { s.classList.toggle('is-on', k === i); });
  var leg = document.getElementById('pizza-legend');
  if (leg) leg.querySelectorAll('li[data-i]').forEach(function(li) {
    li.classList.toggle('is-on', Number(li.dataset.i) === i);
  });
  if (st.total <= 0) return;
  cancelAnimationFrame(st.num._nuR); // interrompe a contagem, se ainda estiver rodando
  var pct = i === null ? st.pct : st.pcts[i];
  st.num.textContent = pct + '%';
  st.num._nuV = pct;
  st.lbl.textContent = i === null ? 'de acerto' : PZ_SEGS[i].label;
  pzTicks(svg, pct, i === null ? 'ac' : PZ_SEGS[i].key, false);
}

function pzBind(svg, seg, i) {
  var st = svg._pz;
  seg.addEventListener('pointerdown', function(e) { st.ptr = e.pointerType || 'mouse'; });
  seg.addEventListener('pointerenter', function(e) {
    if (e.pointerType === 'touch') return;
    pzHover(svg, i);
    pzShowTip(svg, i, e.clientX, e.clientY, null);
  });
  seg.addEventListener('pointermove', function(e) {
    if (e.pointerType !== 'touch' && window.NucleaUI) window.NucleaUI.tip.place(e.clientX, e.clientY);
  });
  seg.addEventListener('pointerleave', function(e) {
    if (e.pointerType === 'touch') return;
    pzHover(svg, null);
    pzHideTip();
  });
  // Toque: um toque destaca o segmento e mostra o tooltip por alguns segundos.
  seg.addEventListener('click', function(e) {
    if (st.ptr !== 'touch') return;
    pzHover(svg, i);
    pzShowTip(svg, i, e.clientX, e.clientY, null, 2800);
    clearTimeout(st.timer);
    st.timer = setTimeout(function() { pzHover(svg, null); }, 2800);
  });
  // Teclado: foco visível destaca o segmento e mostra o tooltip.
  seg.addEventListener('focus', function() {
    var kb = true;
    try { kb = seg.matches(':focus-visible'); } catch (err) {}
    if (!kb) return;
    pzHover(svg, i);
    pzShowTip(svg, i, 0, 0, seg);
  });
  seg.addEventListener('blur', function() { pzHover(svg, null); pzHideTip(); });
}

function pzBuild(svg) {
  svg.innerHTML = '';
  var st = { segs: [], ticks: [], vals: [0, 0], pcts: [0, 0], total: 0, pct: 0, hl: null, raf: 0, timer: 0, ptr: 'mouse' };
  svg._pz = st;

  var defs = pzNode('defs', {});
  PZ_SEGS.forEach(function(s) {
    var gr = pzNode('linearGradient', { id: 'pz-g-' + s.key, x1: '0', y1: '0', x2: '1', y2: '1' });
    s.stops.forEach(function(c, k) { gr.appendChild(pzNode('stop', { offset: String(k / (s.stops.length - 1)), 'stop-color': c })); });
    defs.appendChild(gr);
  });
  svg.appendChild(defs);

  // Coroa de marcas (medidor)
  for (var t = 0; t < PZ.ticks; t++) {
    var a = (-90 + t * 360 / PZ.ticks) * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
    var tk = pzNode('line', { 'class': 'prog-donut-tick',
      x1: (PZ.cx + PZ.t1 * cs).toFixed(2), y1: (PZ.cy + PZ.t1 * sn).toFixed(2),
      x2: (PZ.cx + PZ.t2 * cs).toFixed(2), y2: (PZ.cy + PZ.t2 * sn).toFixed(2) });
    st.ticks.push(tk);
    svg.appendChild(tk);
  }

  svg.appendChild(pzNode('circle', { 'class': 'prog-donut-core', cx: PZ.cx, cy: PZ.cy, r: PZ.r - PZ.sw / 2 - 4 }));
  svg.appendChild(pzNode('circle', { 'class': 'prog-donut-track', cx: PZ.cx, cy: PZ.cy, r: PZ.r, fill: 'none', 'stroke-width': PZ.sw }));
  PZ_SEGS.forEach(function(s, i) {
    var c = pzNode('circle', {
      'class': 'prog-donut-seg prog-donut-seg--' + s.key,
      cx: PZ.cx, cy: PZ.cy, r: PZ.r, fill: 'none', 'stroke-width': PZ.sw,
      stroke: 'url(#pz-g-' + s.key + ')',
      tabindex: '0', role: 'img'
    });
    st.segs.push(c);
    pzBind(svg, c, i);
    svg.appendChild(c);
  });
  st.num = pzNode('text', { 'class': 'prog-donut-num', x: PZ.cx, y: PZ.cy - 8 });
  st.lbl = pzNode('text', { 'class': 'prog-donut-lbl', x: PZ.cx, y: PZ.cy + 25 });
  svg.appendChild(st.num);
  svg.appendChild(st.lbl);
}

// Desenha o anel até `sweep` (0..1) da circunferência, no sentido horário a partir do topo.
// Com dois segmentos: pontas arredondadas e folga (PZ.gap) entre eles; com um só, anel contínuo.
// Se um dos segmentos for fino demais para caber uma ponta redonda (ex.: 5% de erros), ele vira uma "pílula"
// arredondada de largura mínima (= espessura do anel) centrada na sua fatia, e o outro segmento cede o espaço.
function pzDraw(svg, sweep) {
  var st = svg._pz, C = 2 * Math.PI * PZ.r, sw = PZ.sw, gap = PZ.gap;
  var D = sweep * C, two = st.vals[0] > 0 && st.vals[1] > 0;
  var slots = [0, 0], ext = [null, null], i;
  if (st.total > 0) { slots[0] = (st.vals[0] / st.total) * C; slots[1] = (st.vals[1] / st.total) * C; }

  // ext[i] = [início visível, comprimento visível] em comprimento de arco, horário a partir do topo
  if (two && gap > 0) {
    var thin = slots[0] < sw + gap ? 0 : (slots[1] < sw + gap ? 1 : -1);
    if (thin < 0) {
      ext[0] = [gap / 2, slots[0] - gap];
      ext[1] = [slots[0] + gap / 2, slots[1] - gap];
    } else {
      var big = 1 - thin, cT = (thin === 0 ? 0 : slots[0]) + slots[thin] / 2;
      ext[thin] = [cT - sw / 2, sw];
      ext[big]  = [cT + sw / 2 + gap, C - sw - 2 * gap];
    }
  } else {
    var s0 = 0;
    for (i = 0; i < 2; i++) { if (st.vals[i] > 0 && st.total > 0) ext[i] = [s0, slots[i]]; s0 += slots[i]; }
  }

  var round = two && gap > 0;
  for (i = 0; i < 2; i++) {
    var seg = st.segs[i];
    if (st.total <= 0 || st.vals[i] <= 0 || !ext[i]) { seg.style.display = 'none'; continue; }
    // com ponta redonda, a ponta avança sw/2 para cada lado do traço
    var begin = round ? ext[i][0] + sw / 2 : ext[i][0];
    var L = round ? Math.max(ext[i][1] - sw, 0.01) : ext[i][1];
    begin = ((begin % C) + C) % C;
    var len = Math.min(L, D - begin);
    if (len <= 0) { seg.style.display = 'none'; continue; }
    seg.style.display = '';
    seg.setAttribute('stroke-linecap', round ? 'round' : 'butt');
    seg.setAttribute('stroke-dasharray', len.toFixed(2) + ' ' + C.toFixed(2));
    seg.setAttribute('transform', 'rotate(' + (-90 + (begin / C) * 360).toFixed(3) + ' ' + PZ.cx + ' ' + PZ.cy + ')');
  }
}

// Anima a entrada quando o gráfico está visível; sem animação se oculto ou com movimento reduzido.
function pzAnimate(svg, dur) {
  var st = svg._pz;
  cancelAnimationFrame(st.raf);
  var reduce = window.NucleaUI ? window.NucleaUI.reduced() : false;
  var visible = svg.getClientRects().length > 0;
  if (reduce || !visible || st.total <= 0) { pzDraw(svg, 1); return false; }
  var t0 = performance.now();
  function frame(now) {
    var p = Math.min(1, (now - t0) / dur);
    pzDraw(svg, 1 - Math.pow(1 - p, 3));
    if (p < 1) st.raf = requestAnimationFrame(frame);
  }
  pzDraw(svg, 0);
  st.raf = requestAnimationFrame(frame);
  return true;
}

function renderPizza(acertos, erros) {
  var svg = document.getElementById('pizza-svg');
  var leg = document.getElementById('pizza-legend');
  if (!svg || !leg) return;
  if (!svg._pz) pzBuild(svg);
  var st = svg._pz;
  var total = acertos + erros;
  var empty = total === 0;
  var pctAc = empty ? 0 : Math.round((acertos / total) * 100);

  clearTimeout(st.timer);
  pzHideTip();
  st.vals = [acertos, erros];
  st.total = total;
  st.pct = pctAc;
  st.pcts = [pctAc, empty ? 0 : 100 - pctAc];
  st.hl = null;
  svg.classList.remove('is-hl');
  st.segs.forEach(function(s, i) {
    s.classList.remove('is-on');
    s.setAttribute('aria-label', PZ_SEGS[i].label + ': ' + st.vals[i] + ' (' + st.pcts[i] + '%)');
  });

  svg.setAttribute('aria-label', empty
    ? 'Gráfico de desempenho geral: sem dados ainda'
    : 'Gráfico de desempenho geral: ' + pctAc + '% de acerto, ' + acertos + ' acertos e ' + erros + ' erros');

  // Centro: % de acerto (ou — sem dados); a coroa de marcas acende na mesma proporção
  st.num.classList.toggle('is-empty', empty);
  svg.classList.toggle('is-empty', empty);
  st.lbl.textContent = empty ? 'sem dados' : 'de acerto';
  pzTicks(svg, pctAc, 'ac', true);
  var animated = pzAnimate(svg, 800);
  if (empty) { st.num.textContent = '—'; st.num._nuV = 0; }
  else if (animated && window.NucleaUI) {
    st.num._nuV = 0;
    window.NucleaUI.countTo(st.num, pctAc, { fmt: function(v) { return Math.round(v) + '%'; }, dur: 800 });
  } else { st.num.textContent = pctAc + '%'; st.num._nuV = pctAc; }

  // Legenda: uma linha por categoria real (Acertos / Erros), sempre visível
  var legH = '';
  for (var j = 0; j < PZ_SEGS.length; j++) {
    legH += '<li class="prog-leg-row" data-i="' + j + '">' +
      '<span class="prog-leg-dot" style="background:' + PZ_SEGS[j].dot + '" aria-hidden="true"></span>' +
      '<span class="prog-leg-label">' + PZ_SEGS[j].label + '</span>' +
      '<span class="prog-leg-val">' + st.vals[j] + '</span>' +
      (empty ? '' : '<span class="prog-leg-pct">' + st.pcts[j] + '%</span>') +
      '</li>';
  }
  if (empty) legH += '<li class="prog-leg-hint">Pratique flashcards para ver seus resultados.</li>';
  leg.innerHTML = legH;
  if (!leg._pzBound) {
    leg._pzBound = true;
    leg.addEventListener('pointerover', function(e) {
      var li = e.target.closest && e.target.closest('li[data-i]');
      if (li && e.pointerType !== 'touch') pzHover(svg, Number(li.dataset.i));
    });
    leg.addEventListener('pointerout', function(e) {
      var li = e.target.closest && e.target.closest('li[data-i]');
      if (li && !li.contains(e.relatedTarget)) pzHover(svg, null);
    });
  }
}
