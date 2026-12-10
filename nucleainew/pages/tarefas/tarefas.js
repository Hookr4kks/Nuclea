// pages\tarefas\tarefas.js — NucleaAI
// Quadro Kanban. Cada tarefa: { id, text, desc?, prio, cat, date, status, done }.
// A agenda NÃO guarda cópia das tarefas: ela deriva os eventos direto de S.tasks (ver agenda.js),
// então título/data/exclusão ficam sempre sincronizados e nunca duplicam.
var KB_STATUS = ['todo', 'doing', 'done'];
var KB_LABEL  = { todo: 'A Fazer', doing: 'Em Progresso', done: 'Concluído' };
var KB_UI_KEY = 'fl_tk_ui';
var KB_QUERY  = '';

/* ── Ícones SVG (estilo único: traço 2, pontas arredondadas, herdam a cor do texto) ── */
var TK_SVG = {
  calendar:    '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  alert:       '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  arrowRight:  '<path d="M5 12h14M13 6l6 6-6 6"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>',
  rotateCcw:   '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  edit:        '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash:       '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  circle:      '<circle cx="12" cy="12" r="9"/>',
  clock:       '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  prioBaixa:   '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  prioMedia:   '<path d="M5 12h14"/>',
  prioAlta:    '<path d="M12 19V5M5 12l7-7 7 7"/>',
  folder:      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book:        '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  tool:        '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  user:        '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  zap:         '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>'
};
function tkEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function tkIco(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (TK_SVG[name] || '') + '</svg>';
}

var TK_PRIO = {
  alta:  { label: 'Alta',  icon: 'prioAlta'  },
  media: { label: 'Média', icon: 'prioMedia' },
  baixa: { label: 'Baixa', icon: 'prioBaixa' }
};
var TK_CAT = {
  geral:   { label: 'Geral',   icon: 'folder' },
  estudo:  { label: 'Estudo',  icon: 'book'   },
  projeto: { label: 'Projeto', icon: 'tool'   },
  pessoal: { label: 'Pessoal', icon: 'user'   },
  urgente: { label: 'Urgente', icon: 'zap'    }
};
var TK_COL_ICON = { todo: 'circle', doing: 'clock', done: 'checkCircle' };
// Cores que a pessoa escolhe para cada tarefa (valem no quadro e na agenda).
// Tarefas antigas, sem cor salva, herdam a cor pela prioridade.
var TK_COLORS = {
  turquesa: { label: 'Turquesa', bg: '#6fe0d8' },
  lilas:    { label: 'Lilás',    bg: '#b7a3f4' },
  laranja:  { label: 'Laranja',  bg: '#f6b15a' },
  rosa:     { label: 'Rosa',     bg: '#f5a3c7' },
  verde:    { label: 'Verde',    bg: '#8fe3a0' },
  azul:     { label: 'Azul',     bg: '#8fb4f5' },
  amarelo:  { label: 'Amarelo',  bg: '#f3e07a' }
};
var TK_PRIO_COLOR = { baixa: 'turquesa', media: 'lilas', alta: 'laranja' };
function tkColorKey(t) {
  if (t && TK_COLORS[t.color]) return t.color;
  return TK_PRIO_COLOR[t && t.prio] || 'lilas';
}
function tkColorHex(t) { return TK_COLORS[tkColorKey(t)].bg; }
// Ação principal do cartão em cada coluna: próximo status, ícone e texto de ajuda.
var TK_GO = {
  todo:  { next: 'doing', icon: 'arrowRight',  label: 'Iniciar tarefa'   },
  doing: { next: 'done',  icon: 'checkCircle', label: 'Concluir tarefa'  },
  done:  { next: 'todo',  icon: 'rotateCcw',   label: 'Reabrir tarefa'   }
};
// Ícone de cada opção, por select personalizado.
function tkOptIcon(selectId, value) {
  if (selectId === 'tk-cat' && TK_CAT[value]) return TK_CAT[value].icon;
  if (selectId === 'tk-col' && TK_COL_ICON[value]) return TK_COL_ICON[value];
  return '';
}

function migrateTask(t) {
  if (!t.status) t.status = t.done ? 'done' : 'todo';
  if (!t.cat) t.cat = 'geral';
  return t;
}

function findTask(id) {
  for (var i = 0; i < S.tasks.length; i++) { if (S.tasks[i].id === id) return S.tasks[i]; }
  return null;
}

function newTaskId() {
  var id = Date.now();
  while (findTask(id)) id++;
  return id;
}

function moveTask(id, newStatus) {
  for (var i = 0; i < S.tasks.length; i++) {
    if (S.tasks[i].id === id) { S.tasks[i].status = newStatus; S.tasks[i].done = newStatus === 'done'; break; }
  }
  kbExpandCol(newStatus); // se a coluna de destino estava minimizada, abre para mostrar a tarefa
  updBadge(); renderTasks(); saveLS();
  checkAchievements();
}

function delTask(id) {
  var newT = [];
  for (var i = 0; i < S.tasks.length; i++) { if (S.tasks[i].id !== id) newT.push(S.tasks[i]); }
  S.tasks = newT;
  updBadge(); renderTasks(); saveLS(); showToast('Tarefa removida.');
}

function updBadge() {
  var n = 0;
  for (var i = 0; i < S.tasks.length; i++) { if (S.tasks[i].status !== 'done') n++; }
  var bd = document.getElementById('tk-badge');
  if (!bd) return;
  if (n > 0) { bd.textContent = n; bd.style.display = ''; }
  else bd.style.display = 'none';
}

/* ── Busca ── */
function kbSetQuery(v) {
  KB_QUERY = (v || '').trim().toLowerCase();
  renderTasks();
}
function kbMatches(t) {
  if (!KB_QUERY) return true;
  var cat = TK_CAT[t.cat] ? TK_CAT[t.cat].label : '';
  var hay = ((t.text || '') + ' ' + (t.desc || '') + ' ' + cat).toLowerCase();
  return hay.indexOf(KB_QUERY) !== -1;
}

/* ── Colunas minimizáveis (só apresentação; as tarefas continuam todas nos dados) ── */
function kbUiLoad() {
  try {
    var r = JSON.parse(localStorage.getItem(KB_UI_KEY) || '{}');
    return (r && typeof r === 'object') ? r : {};
  } catch(e) { return {}; }
}
function kbUiSave(st) {
  try { localStorage.setItem(KB_UI_KEY, JSON.stringify(st)); } catch(e) {}
}
function applyKbColState() {
  var st = kbUiLoad();
  KB_STATUS.forEach(function(s) {
    var col = document.getElementById('kb-col-' + s);
    if (!col) return;
    var collapsed = !!st[s];
    col.classList.toggle('kb-col--collapsed', collapsed);
    var btn = col.querySelector('.kb-col-toggle');
    if (btn) {
      btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      btn.title = collapsed ? 'Expandir coluna' : 'Minimizar coluna';
      btn.setAttribute('aria-label', (collapsed ? 'Expandir coluna ' : 'Minimizar coluna ') + KB_LABEL[s]);
    }
    var cards = document.getElementById('kb-cards-' + s);
    if (cards) cards.inert = collapsed;
  });
}
function kbExpandCol(status) {
  var st = kbUiLoad();
  if (st[status]) { st[status] = false; kbUiSave(st); applyKbColState(); }
}
function toggleKbCol(status) {
  var st = kbUiLoad();
  st[status] = !st[status];
  kbUiSave(st);
  applyKbColState();
}

/* ── Selects customizados (campos "Coluna" e "Tipo" do painel) ── */
function closeTaskSelects(except) {
  document.querySelectorAll('.tk-select-wrap').forEach(function(w) {
    if (!except || w !== except) w.classList.remove('open');
  });
}
function syncTaskSelect(id) {
  var sel = document.getElementById(id);
  var lbl = document.getElementById(id + '-label');
  var menu = document.getElementById(id + '-menu');
  if (!sel || !lbl || !menu) return;
  var selected = sel.options[sel.selectedIndex];
  var ic = selected ? tkOptIcon(id, selected.value) : '';
  lbl.innerHTML = (ic ? tkIco(ic) : '') + '<span>' + (selected ? selected.textContent : '') + '</span>';
  menu.querySelectorAll('button').forEach(function(btn) {
    btn.classList.toggle('sel', btn.dataset.value === sel.value);
  });
}
function initTaskSelect(id) {
  var sel = document.getElementById(id);
  var menu = document.getElementById(id + '-menu');
  if (!sel || !menu || menu.dataset.ready) return;
  var h = '';
  for (var i = 0; i < sel.options.length; i++) {
    var opt = sel.options[i];
    var ic = tkOptIcon(id, opt.value);
    h += '<button type="button" data-value="' + opt.value + '" onclick="pickTaskSelect(\'' + id + '\',\'' + opt.value + '\')">' +
      (ic ? tkIco(ic) : '') + '<span>' + opt.textContent + '</span></button>';
  }
  menu.innerHTML = h;
  menu.dataset.ready = '1';
  syncTaskSelect(id);
}
function initTaskSelects() {
  initTaskSelect('tk-col');
  initTaskSelect('tk-cat');
  initTaskColors();
}
function toggleTaskSelect(id) {
  var wrap = document.getElementById(id + '-btn');
  wrap = wrap ? wrap.closest('.tk-select-wrap') : null;
  if (!wrap) return;
  var willOpen = !wrap.classList.contains('open');
  closeTaskSelects(wrap);
  wrap.classList.toggle('open', willOpen);
}
function pickTaskSelect(id, value) {
  var sel = document.getElementById(id);
  if (!sel) return;
  sel.value = value;
  syncTaskSelect(id);
  closeTaskSelects();
}
// O clique fora dos selects é tratado em common/core.js (closeTaskSelects).

/* ── Painel sob demanda (criar / editar uma tarefa por vez) ── */
var _tkEditId = null;
var _tkOpener = null;
var _tkColor = 'lilas';
var _tkColorTouched = false;

function setTkColor(key) {
  if (!TK_COLORS[key]) return;
  _tkColor = key;
  document.querySelectorAll('#tk-colors .col-o').forEach(function(b) {
    var on = b.dataset.c === key;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function initTaskColors() {
  var wrap = document.getElementById('tk-colors');
  if (!wrap || wrap.childElementCount) return;
  Object.keys(TK_COLORS).forEach(function(k) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'col-o'; b.dataset.c = k;
    b.style.background = TK_COLORS[k].bg;
    b.title = TK_COLORS[k].label;
    b.setAttribute('aria-label', 'Cor ' + TK_COLORS[k].label);
    b.setAttribute('aria-pressed', 'false');
    b.onclick = function() { _tkColorTouched = true; setTkColor(k); };
    wrap.appendChild(b);
  });
}
// Em tarefa nova, a cor acompanha a prioridade até a pessoa escolher uma cor.
document.addEventListener('change', function(e) {
  var el = e.target;
  if (el && el.name === 'tk-pr' && !_tkColorTouched && TK_PRIO_COLOR[el.value]) setTkColor(TK_PRIO_COLOR[el.value]);
});

function tkSetErr(msg) {
  var el = document.getElementById('tk-in-err');
  var inp = document.getElementById('tk-in');
  if (el) el.textContent = msg || '';
  if (inp) {
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    inp.classList.toggle('tk-input-err', !!msg);
  }
}

function tkSetText(id, txt) {
  var el = document.getElementById(id);
  if (el) el.textContent = txt;
}

function tkSyncDateLabel() {
  var l = document.getElementById('date-pick-label');
  if (!l) return;
  if (S.dpSel) {
    var p = S.dpSel.split('-');
    l.textContent = p[2] + ' ' + MOS3[parseInt(p[1], 10) - 1];
  } else {
    l.textContent = 'Sem data';
  }
}

function openTaskForm(status, id) {
  var modal = document.getElementById('tk-modal');
  if (!modal) return;
  initTaskSelects();
  closeTaskSelects();
  closeDatePick();
  var t = (id != null) ? findTask(id) : null;
  _tkEditId = t ? t.id : null;
  var st = t ? (t.status || 'todo') : (KB_LABEL[status] ? status : 'todo');
  _tkOpener = document.activeElement;

  tkSetText('tk-modal-title', t ? 'Editar tarefa' : 'Nova tarefa');
  tkSetText('tk-modal-sub', t ? 'Altere as informações da tarefa' : 'Preencha as informações da tarefa');
  tkSetText('tk-submit', t ? 'Salvar' : 'Criar tarefa');
  document.getElementById('tk-in').value = t ? t.text : '';
  document.getElementById('tk-desc').value = t ? (t.desc || '') : '';
  var prio = (t && TK_PRIO[t.prio]) ? t.prio : 'media';
  var radio = document.querySelector('#tk-form input[name="tk-pr"][value="' + prio + '"]');
  if (radio) radio.checked = true;
  var col = document.getElementById('tk-col');
  if (col) { col.value = st; syncTaskSelect('tk-col'); }
  var cat = document.getElementById('tk-cat');
  if (cat) { cat.value = (t && TK_CAT[t.cat]) ? t.cat : 'geral'; syncTaskSelect('tk-cat'); }
  _tkColorTouched = !!t;
  setTkColor(t ? tkColorKey(t) : TK_PRIO_COLOR[prio]);

  S.dpSel = (t && t.date) ? t.date : '';
  if (S.dpSel) {
    var p = S.dpSel.split('-');
    S.dpY = parseInt(p[0], 10); S.dpM = parseInt(p[1], 10) - 1;
  } else {
    S.dpY = today.getFullYear(); S.dpM = today.getMonth();
  }
  tkSyncDateLabel();
  tkSetErr('');

  modal.hidden = false;
  setTimeout(function() {
    var inp = document.getElementById('tk-in');
    if (inp) inp.focus();
  }, 30);
}

function closeTaskForm() {
  var modal = document.getElementById('tk-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  closeDatePick();
  closeTaskSelects();
  // limpa o estado temporário do formulário
  _tkEditId = null;
  S.dpSel = '';
  tkSyncDateLabel();
  tkSetErr('');
  var f = document.getElementById('tk-in'); if (f) f.value = '';
  f = document.getElementById('tk-desc'); if (f) f.value = '';
  var op = _tkOpener; _tkOpener = null;
  if (op && op.focus && document.contains(op)) op.focus();
}

function submitTaskForm(e) {
  if (e && e.preventDefault) e.preventDefault();
  var inp = document.getElementById('tk-in');
  var title = inp ? inp.value.trim() : '';
  if (!title) {
    tkSetErr('Dê um título para a tarefa.');
    if (inp) inp.focus();
    return false;
  }
  var desc = (document.getElementById('tk-desc').value || '').trim();
  var prioEl = document.querySelector('#tk-form input[name="tk-pr"]:checked');
  var prio = prioEl && TK_PRIO[prioEl.value] ? prioEl.value : 'media';
  var catEl = document.getElementById('tk-cat');
  var cat = catEl && TK_CAT[catEl.value] ? catEl.value : 'geral';
  var colEl = document.getElementById('tk-col');
  var status = colEl && KB_LABEL[colEl.value] ? colEl.value : 'todo';
  var date = S.dpSel || '';

  if (_tkEditId != null) {
    var t = findTask(_tkEditId);
    if (t) { t.text = title; t.desc = desc; t.prio = prio; t.cat = cat; t.date = date; t.status = status; t.done = status === 'done'; t.color = _tkColor; }
    showToast('Tarefa atualizada.');
  } else {
    S.tasks.unshift({ id: newTaskId(), text: title, desc: desc, prio: prio, cat: cat, date: date, status: status, done: status === 'done', color: _tkColor });
    showToast('Tarefa adicionada.');
  }
  // se a coluna de destino estava minimizada, abre para a pessoa ver a tarefa
  var ui = kbUiLoad();
  if (ui[status]) { ui[status] = false; kbUiSave(ui); }
  // se a busca esconderia a tarefa, limpa a busca
  if (KB_QUERY) {
    var sb = document.getElementById('kb-search');
    if (sb) sb.value = '';
    KB_QUERY = '';
  }
  closeTaskForm();
  updBadge(); renderTasks(); saveLS();
  checkAchievements();
  return false;
}

document.addEventListener('keydown', function(e) {
  var modal = document.getElementById('tk-modal');
  if (!modal || modal.hidden) return;
  if (e.key === 'Escape') {
    var pop = document.getElementById('date-pick-pop');
    if (pop && pop.classList.contains('open')) closeDatePick();
    else if (document.querySelector('.tk-select-wrap.open')) closeTaskSelects();
    else closeTaskForm();
    e.preventDefault();
    return;
  }
  if (e.key === 'Tab') {
    var dlg = document.getElementById('tk-form');
    var els = Array.prototype.filter.call(
      dlg.querySelectorAll('input, textarea, button, select'),
      function(el) { return !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null; }
    );
    if (!els.length) return;
    var first = els[0], last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ── Arrastar e soltar ── */
var _dragId = null;
var _dragSource = null;
var _dragSize = null;
var _dragPlaceholder = null;
var _dragPreview = null;
function removeDragPreview() {
  if (_dragPreview && _dragPreview.parentNode) _dragPreview.parentNode.removeChild(_dragPreview);
  _dragPreview = null;
}
function createDragPreview(card) {
  removeDragPreview();
  var r = card.getBoundingClientRect();
  var preview = card.cloneNode(true);
  preview.classList.add('kb-card--drag-preview');
  preview.style.width = r.width + 'px';
  preview.style.height = r.height + 'px';
  preview.style.position = 'fixed';
  preview.style.left = '-9999px';
  preview.style.top = '-9999px';
  preview.style.pointerEvents = 'none';
  document.body.appendChild(preview);
  _dragPreview = preview;
  return preview;
}
function ensureDragPlaceholder() {
  if (!_dragPlaceholder) {
    _dragPlaceholder = document.createElement('div');
    _dragPlaceholder.className = 'kb-drag-placeholder';
    _dragPlaceholder.setAttribute('aria-hidden', 'true');
  }
  _dragPlaceholder.classList.remove('kb-drag-placeholder--out');
  return _dragPlaceholder;
}
function sizeDragPlaceholder(open) {
  if (!_dragPlaceholder || !_dragSize) return;
  _dragPlaceholder.style.height = Math.max(1, _dragSize.height) + 'px';
  _dragPlaceholder.style.width = Math.max(1, _dragSize.width) + 'px';
  if (open) _dragPlaceholder.classList.add('kb-drag-placeholder--visible');
}
function removeDragPlaceholder(animated) {
  if (!_dragPlaceholder || !_dragPlaceholder.parentNode) return;
  var ph = _dragPlaceholder;
  if (!animated) { ph.parentNode.removeChild(ph); return; }
  ph.style.height = '0px';
  ph.classList.remove('kb-drag-placeholder--visible');
  ph.classList.add('kb-drag-placeholder--out');
  setTimeout(function() {
    if (ph.parentNode) ph.parentNode.removeChild(ph);
    ph.classList.remove('kb-drag-placeholder--out');
  }, 190);
}
function placeDragPlaceholder(container, y) {
  if (!container || !_dragSource) return;
  var ph = ensureDragPlaceholder();
  var needsOpenAnimation = ph.parentNode !== container;
  if (needsOpenAnimation) {
    ph.classList.remove('kb-drag-placeholder--visible');
    ph.style.height = '0px';
  }
  document.querySelectorAll('.kb-cards').forEach(function(c) { c.classList.toggle('kb-cards--placeholder', c === container); });
  var cards = Array.prototype.filter.call(container.querySelectorAll('.kb-card'), function(card) {
    return card !== _dragSource;
  });
  var before = null;
  for (var i = 0; i < cards.length; i++) {
    var box = cards[i].getBoundingClientRect();
    if (y < box.top + box.height / 2) { before = cards[i]; break; }
  }
  if (before) container.insertBefore(ph, before);
  else container.appendChild(ph);
  if (needsOpenAnimation) {
    requestAnimationFrame(function() { sizeDragPlaceholder(true); });
  } else {
    sizeDragPlaceholder(true);
  }
}
function clearDragState() {
  document.body.classList.remove('kb-dragging');
  document.querySelectorAll('.kb-col').forEach(function(c) { c.classList.remove('kb-col--drop'); });
  document.querySelectorAll('.kb-cards').forEach(function(c) { c.classList.remove('kb-cards--placeholder'); });
  document.querySelectorAll('.kb-card').forEach(function(c) { c.classList.remove('kb-card--dragging'); });
  removeDragPlaceholder(true);
  removeDragPreview();
  if (_dragSource) _dragSource.style.display = '';
  _dragSource = null;
  _dragSize = null;
  _dragColStatus = null;
  clearTimeout(_dragExpandTimer);
}
function setDragTarget(col) {
  document.querySelectorAll('.kb-col').forEach(function(c) { c.classList.toggle('kb-col--drop', c === col); });
}
function dragStart(e, id) {
  _dragId = id;
  _dragSource = e.currentTarget;
  _dragSize = _dragSource.getBoundingClientRect();
  document.body.classList.add('kb-dragging');
  _dragSource.classList.add('kb-card--dragging');
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
    var r = _dragSource.getBoundingClientRect();
    var preview = createDragPreview(_dragSource);
    e.dataTransfer.setDragImage(preview, e.clientX - r.left, e.clientY - r.top);
  }
  setTimeout(function() {
    if (_dragSource) _dragSource.style.display = 'none';
  }, 0);
}
function dragEnd() { _dragId = null; clearDragState(); }
function dropTask(e, status) {
  e.preventDefault();
  if (_dragId == null) return;
  moveTask(_dragId, status);
  _dragId = null;
  clearDragState();
}
/* Área de soltar ampliada: o cartão não precisa estar exatamente sobre a coluna.
   Lado a lado, cada coluna vale a faixa vertical inteira do quadro; empilhadas (celular), vale o próprio
   retângulo. Nos dois casos, soltar até KB_DROP_REACH px fora já conta para a coluna mais próxima. */
var KB_DROP_REACH = 90;
var _dragColStatus = null;
var _dragExpandTimer = null;
function kbDropColFromPoint(x, y) {
  var board = document.querySelector('.kb-board');
  if (!board) return null;
  var cols = Array.prototype.slice.call(board.querySelectorAll('.kb-col'));
  if (!cols.length) return null;
  var br = board.getBoundingClientRect();
  var sideBySide = cols.length < 2 || Math.abs(cols[0].getBoundingClientRect().left - cols[1].getBoundingClientRect().left) > 4;
  var best = null, bestD = Infinity;
  cols.forEach(function(c) {
    var r = c.getBoundingClientRect();
    var top = sideBySide ? br.top : r.top, bottom = sideBySide ? br.bottom : r.bottom;
    var dx = Math.max(r.left - x, 0, x - r.right);
    var dy = Math.max(top - y, 0, y - bottom);
    var d = Math.sqrt(dx * dx + dy * dy);
    if (d < bestD) { bestD = d; best = c; }
  });
  return bestD <= KB_DROP_REACH ? best : null;
}
document.addEventListener('dragover', function(e) {
  if (_dragId == null) return;
  var col = kbDropColFromPoint(e.clientX, e.clientY);
  if (!col) {
    if (_dragColStatus) {
      _dragColStatus = null;
      clearTimeout(_dragExpandTimer);
      setDragTarget(null);
      removeDragPlaceholder(true);
    }
    return;
  }
  e.preventDefault();
  var status = col.id.replace('kb-col-', '');
  var collapsed = col.classList.contains('kb-col--collapsed');
  if (status !== _dragColStatus) {
    _dragColStatus = status;
    clearTimeout(_dragExpandTimer);
    // coluna minimizada abre sozinha depois de uma breve pausa sobre ela
    if (collapsed) _dragExpandTimer = setTimeout(function() { kbExpandCol(status); }, 300);
  }
  setDragTarget(col);
  if (!collapsed) placeDragPlaceholder(col.querySelector('.kb-cards'), e.clientY);
});
// Soltar fora do retângulo da coluna, mas dentro da área ampliada.
document.addEventListener('drop', function(e) {
  if (_dragId == null || !_dragColStatus) return;
  e.preventDefault();
  var id = _dragId, st = _dragColStatus;
  _dragId = null;
  moveTask(id, st);
  clearDragState();
});
window.addEventListener('resize', positionDatePick);
window.addEventListener('scroll', positionDatePick, true);

/* ── Datas ── */
function verificaVencimento(dateStr) {
  var d = new Date(dateStr + 'T00:00:00'), hoje = new Date();
  hoje.setHours(0,0,0,0);
  var diff = d - hoje;
  if (diff < 0) return 'vencida';
  if (diff < 86400000) return 'hoje';
  return 'futura';
}

function fmtD(d) {
  if (!d) return '';
  var parts = d.split('-');
  return parts[2] + ' ' + MOS3[parseInt(parts[1], 10) - 1];
}

// Texto, ícone e destaque da data no topo do cartão.
function tkDateInfo(ds, status) {
  if (!ds) return { label: 'Sem data', cls: 'kb-card-date--none', icon: 'calendar' };
  if (status === 'done') return { label: fmtD(ds), cls: '', icon: 'calendar' };
  var d = new Date(ds + 'T00:00:00'), hoje = new Date();
  hoje.setHours(0,0,0,0);
  var dias = Math.round((d - hoje) / 86400000);
  if (dias < 0)  return { label: 'Vencida · ' + fmtD(ds), cls: 'kb-card-date--venc', icon: 'alert' };
  if (dias === 0) return { label: 'Hoje', cls: '', icon: 'calendar' };
  if (dias === 1) return { label: 'Amanhã', cls: '', icon: 'calendar' };
  return { label: fmtD(ds), cls: '', icon: 'calendar' };
}

/* ── Renderização ── */
function renderTasks() {
  S.tasks = S.tasks.map(migrateTask);
  var cols = { todo: [], doing: [], done: [] };
  var doneTotal = 0;
  for (var i = 0; i < S.tasks.length; i++) {
    var t = S.tasks[i];
    if (t.status === 'done') doneTotal++;
    if (cols[t.status] && kbMatches(t)) cols[t.status].push(t);
  }
  KB_STATUS.forEach(function(s) {
    var el = document.getElementById('kb-cnt-' + s);
    if (el) el.textContent = cols[s].length;
  });

  var total = S.tasks.length;
  var pct = total > 0 ? Math.round((doneTotal / total) * 100) : 0;
  tkSetText('kb-total', total + (total === 1 ? ' tarefa' : ' tarefas'));
  tkSetText('kb-sub', total > 0 ? doneTotal + ' de ' + total + ' concluídas (' + pct + '%)' : 'Nenhuma tarefa ainda');

  KB_STATUS.forEach(function(status) {
    var container = document.getElementById('kb-cards-' + status);
    if (!container) return;
    if (!cols[status].length) {
      container.innerHTML = '<div class="kb-empty">' + (KB_QUERY ? 'Nada encontrado' : 'Nenhuma tarefa') + '</div>';
      return;
    }
    var go = TK_GO[status];
    var h = '';
    for (var i = 0; i < cols[status].length; i++) {
      var t = cols[status][i];
      var pk = TK_PRIO[t.prio] ? t.prio : 'media';
      var pr = TK_PRIO[pk];
      var cat = TK_CAT[t.cat] || TK_CAT.geral;
      var di = tkDateInfo(t.date, status);
      h += '<div class="kb-card' + (status === 'done' ? ' kb-card--done' : '') + '" style="--kc-bg:' + tkColorHex(t) + '" draggable="true" ondragstart="dragStart(event,' + t.id + ')" ondragend="dragEnd()" ondragover="event.preventDefault()" ondrop="event.stopPropagation();dropTask(event,\'' + status + '\')">' +
        '<div class="kb-card-top">' +
          '<span class="kb-card-date ' + di.cls + '">' + tkIco(di.icon) + '<span>' + di.label + '</span></span>' +
          '<button type="button" class="kb-card-go" onclick="moveTask(' + t.id + ',\'' + go.next + '\')" title="' + go.label + '" aria-label="' + go.label + '">' + tkIco(go.icon) + '</button>' +
        '</div>' +
        '<div class="kb-card-text">' + tkEsc(t.text) + '</div>' +
        (t.desc ? '<div class="kb-card-desc">' + tkEsc(t.desc) + '</div>' : '') +
        '<div class="kb-card-cat">' + tkIco(cat.icon) + '<span>' + cat.label + '</span></div>' +
        '<div class="kb-card-foot">' +
          '<span class="kb-card-prio">' + tkIco(pr.icon) + '<span>Prioridade ' + pr.label.toLowerCase() + '</span></span>' +
          '<span class="kb-card-icons">' +
            '<button type="button" class="kb-btn-edit" onclick="openTaskForm(null,' + t.id + ')" title="Editar tarefa" aria-label="Editar tarefa">' + tkIco('edit') + '</button>' +
            '<button type="button" class="kb-btn-del" onclick="delTask(' + t.id + ')" title="Excluir tarefa" aria-label="Excluir tarefa">' + tkIco('trash') + '</button>' +
          '</span>' +
        '</div></div>';
    }
    container.innerHTML = h;
  });
  applyKbColState();
}
