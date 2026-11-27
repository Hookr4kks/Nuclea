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

function renderProg() {
  // Se o progresso.frag estiver incompleto/desatualizado, avisa em vez de quebrar em silêncio
  var need = ['st-tot','st-best','st-best-sub','st-temas','pizza-svg','pizza-legend','bar-ch','rec-list'];
  var miss = need.filter(function(id){ return !document.getElementById(id); });
  if (miss.length) {
    console.warn('[Progresso] progresso.frag incompleto ou em cache. Faltam os elementos:', miss.join(', '));
    return;
  }
  applyProgPanelState();

  // Garante que S.prog sempre tem o formato esperado (evita erro com dado corrompido/vazio)
  if (!S.prog || typeof S.prog !== 'object') S.prog = {};
  var p = S.prog;
  p.total   = Number(p.total)   || 0;
  p.acertos = Number(p.acertos) || 0;
  p.erros   = Number(p.erros)   || 0;
  if (!p.temas || typeof p.temas !== 'object') p.temas = {};
  document.getElementById('st-tot').textContent = p.total;

  renderPizza(p.acertos, p.erros);

  // Barras por tema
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

  var barH = '';
  for (var i = 0; i < temas.length; i++) {
    var nome = temas[i][0], v = temas[i][1];
    var tot = v.acertos + v.erros;
    var pct = Math.round((v.acertos / tot) * 100);
    var cor = pct >= 70 ? 'var(--gn)' : pct >= 40 ? 'var(--yw)' : 'var(--rd)';
    barH += '<div class="prog-bar-row">' +
      '<div class="prog-bar-top">' +
      '<span class="prog-bar-tema">' + escH(nome) + '</span>' +
      '<span class="prog-bar-pct" style="color:' + cor + '">' + pct + '%</span>' +
      '</div>' +
      '<div class="prog-bar-track"><div class="prog-bar-fill" style="width:' + pct + '%;background:' + cor + '"></div></div>' +
      '</div>';
  }
  document.getElementById('bar-ch').innerHTML = barH ||
    '<div class="prog-empty">Complete flashcards<br>para ver aqui.</div>';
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

  // Recomendações
  var dif = temas.filter(function(x) {
    var tot = x[1].acertos + x[1].erros;
    return tot >= 2 && (x[1].erros / tot) > 0.4;
  }).sort(function(a,b){
    var ea = a[1].erros/(a[1].acertos+a[1].erros);
    var eb = b[1].erros/(b[1].acertos+b[1].erros);
    return eb - ea;
  }).slice(0, 4);

  var recH = '';
  for (var j = 0; j < dif.length; j++) {
    var nm = dif[j][0], vv = dif[j][1];
    var tt = vv.acertos + vv.erros;
    var errPct = Math.round((vv.erros / tt) * 100);
    recH += '<div class="prog-rec-item">' +
      '<div class="prog-rec-icon">📌</div>' +
      '<div class="prog-rec-info">' +
      '<div class="prog-rec-tema">' + escH(nm) + '</div>' +
      '<div class="prog-rec-sub">' + errPct + '% de erros · ' + tt + ' tentativas</div>' +
      '</div>' +
      '<button class="prog-rec-btn" data-tema="' + escH(nm) + '" onclick="goFC(this.dataset.tema)">Praticar →</button>' +
      '</div>';
  }
  document.getElementById('rec-list').innerHTML = recH ||
    '<div class="prog-empty">Aparece após praticar flashcards.</div>';
  setTxt('rec-count', dif.length ? String(dif.length) : '');
}

/* ── Gráfico de acertos: rosca com segmentos de pontas arredondadas ──────────────────────────────────────────
   Dados reais: S.prog.acertos e S.prog.erros. Entrada animada, destaque por hover,
   foco ou toque (também a partir da legenda) e tooltip com valor e porcentagem.
   A estrutura SVG é montada uma vez; cada renderização só atualiza atributos. */
var PZ = { cx: 110, cy: 110, r: 84, sw: 24, gap: 8 };
var PZ_NS = 'http://www.w3.org/2000/svg';
var PZ_SEGS = [
  { key: 'ac', label: 'Acertos', color: 'var(--gn)' },
  { key: 'er', label: 'Erros',   color: 'var(--rd)' }
];

function pzNode(tag, attrs) {
  var el = document.createElementNS(PZ_NS, tag);
  for (var k in attrs) el.setAttribute(k, attrs[k]);
  return el;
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
  var st = { segs: [], vals: [0, 0], pcts: [0, 0], total: 0, pct: 0, hl: null, raf: 0, timer: 0, ptr: 'mouse' };
  svg._pz = st;
  svg.appendChild(pzNode('circle', { 'class': 'prog-donut-track', cx: PZ.cx, cy: PZ.cy, r: PZ.r, fill: 'none', 'stroke-width': PZ.sw }));
  PZ_SEGS.forEach(function(s, i) {
    var c = pzNode('circle', {
      'class': 'prog-donut-seg prog-donut-seg--' + s.key,
      cx: PZ.cx, cy: PZ.cy, r: PZ.r, fill: 'none', 'stroke-width': PZ.sw,
      tabindex: '0', role: 'img'
    });
    st.segs.push(c);
    pzBind(svg, c, i);
    svg.appendChild(c);
  });
  st.num = pzNode('text', { 'class': 'prog-donut-num', x: PZ.cx, y: PZ.cy - 8 });
  st.lbl = pzNode('text', { 'class': 'prog-donut-lbl', x: PZ.cx, y: PZ.cy + 26 });
  svg.appendChild(st.num);
  svg.appendChild(st.lbl);
}

// Desenha o anel até `sweep` (0..1) da circunferência, no sentido horário a partir do topo.
// Com dois segmentos: pontas arredondadas e folga (PZ.gap) entre eles; com um só, anel contínuo.
function pzDraw(svg, sweep) {
  var st = svg._pz, C = 2 * Math.PI * PZ.r, sw = PZ.sw, gap = PZ.gap;
  var D = sweep * C, two = st.vals[0] > 0 && st.vals[1] > 0, start = 0;
  for (var i = 0; i < 2; i++) {
    var seg = st.segs[i], v = st.vals[i];
    if (st.total <= 0 || v <= 0) { seg.style.display = 'none'; continue; }
    var slot = (v / st.total) * C, begin, L, cap;
    if (!two) { begin = 0; L = C; cap = 'butt'; }
    else if (slot >= sw + gap + 2) { begin = start + gap / 2 + sw / 2; L = slot - gap - sw; cap = 'round'; }
    else { begin = start + gap / 2; L = Math.max(slot - gap, 1.5); cap = 'butt'; } // fatia muito fina: sem ponta redonda
    start += slot;
    var len = Math.min(L, D - begin);
    if (len <= 0) { seg.style.display = 'none'; continue; }
    seg.style.display = '';
    seg.setAttribute('stroke-linecap', cap);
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

  // Centro: % de acerto (ou — sem dados)
  st.num.classList.toggle('is-empty', empty);
  st.lbl.textContent = empty ? 'sem dados' : 'de acerto';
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
      '<span class="prog-leg-dot" style="background:' + PZ_SEGS[j].color + '" aria-hidden="true"></span>' +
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
