// pages\agenda\agenda.js — NucleaAI
// Calendário em blocos, lista de eventos do dia e painel de novo evento.
// As tarefas com data aparecem aqui derivadas de S.tasks (ver agendaTaskMap), sem cópia salva.

/* ── Ícones SVG (mesmo estilo da aba Tarefas: traço 2, pontas arredondadas) ── */
var AG_SVG = {
  clock:      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  trash:      '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  arrowOut:   '<path d="M7 17L17 7M8 7h9v9"/>',
  calendar:   '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  taskCheck:  '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  eventDot:   '<circle cx="12" cy="12" r="5"/>'
};
function agIco(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (AG_SVG[name] || '') + '</svg>';
}
function agEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function agPad(n) { return String(n).padStart(2, '0'); }

/* ── Calendário ── */
function renderCal() {
  var y = S.calY, m = S.calM;
  var ti = document.getElementById('cal-ti');
  if (ti) ti.innerHTML = MOS[m] + ' <span class="ag-year">' + y + '</span>';
  var taskMap = agendaTaskMap();
  var first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate();
  var prevDim = new Date(y, m, 0).getDate();
  var total = Math.ceil((first + dim) / 7) * 7;
  var tds = localDateStr();
  var h = '';
  for (var i = 0; i < total; i++) {
    var num, cy = y, cm = m, out = false;
    if (i < first)              { num = prevDim - first + 1 + i; cm = m - 1; out = true; }
    else if (i >= first + dim)  { num = i - first - dim + 1;     cm = m + 1; out = true; }
    else                        { num = i - first + 1; }
    if (cm < 0)  { cm = 11; cy--; }
    if (cm > 11) { cm = 0;  cy++; }
    var ds = cy + '-' + agPad(cm + 1) + '-' + agPad(num);
    var isT = ds === tds, isS = ds === S.selDate;
    var evts = (S.events[ds] || []).concat(taskMap[ds] || []);
    var cls = 'cal-d' + (out ? ' out' : '') + (isT ? ' tdy' : '') + (isS ? ' sel' : '');
    var label = num + ' de ' + MOS[cm] + (evts.length ? ', ' + evts.length + (evts.length === 1 ? ' item' : ' itens') : '');
    var ev = '';
    if (evts.length === 1) {
      ev = '<span class="cal-chip" style="--ev-color:' + evts[0].color + '">' + agEsc(evts[0].title) + '</span>' +
           '<span class="cal-dots cal-dots--solo"><i class="cal-dot" style="background:' + evts[0].color + '"></i></span>';
    } else if (evts.length > 1) {
      var dots = '';
      for (var k = 0; k < Math.min(evts.length, 3); k++) dots += '<i class="cal-dot" style="background:' + evts[k].color + '"></i>';
      ev = '<span class="cal-dots">' + dots + (evts.length > 3 ? '<span class="cal-more">+' + (evts.length - 3) + '</span>' : '') + '</span>';
    }
    h += '<button type="button" class="' + cls + '" onclick="selDate(\'' + ds + '\')" aria-label="' + label + '" aria-pressed="' + (isS ? 'true' : 'false') + '">' +
         '<span class="cal-n">' + num + '</span>' + (ev ? '<span class="cal-ev">' + ev + '</span>' : '') + '</button>';
  }
  document.getElementById('cal-g').innerHTML = h;
  renderEvts();
  var evDt = document.getElementById('ev-dt');
  if (evDt && !evDt.value) evDt.value = S.selDate;
  syncAgendaPickLabels();
}

function chMon(d) {
  S.calM += d;
  if (S.calM < 0)  { S.calM = 11; S.calY--; }
  if (S.calM > 11) { S.calM = 0;  S.calY++; }
  renderCal();
}

// Seleciona o dia; se for de outro mês (blocos apagados), o calendário vai junto.
function selDate(d) {
  S.selDate = d;
  var p = d.split('-');
  S.calY = parseInt(p[0], 10);
  S.calM = parseInt(p[1], 10) - 1;
  var evDt = document.getElementById('ev-dt');
  if (evDt) evDt.value = d;
  renderCal();
}
function goToday() { selDate(localDateStr()); }

/* ── Lista de eventos do dia selecionado ── */
function renderEvts() {
  var evts = S.events[S.selDate] || [];
  var tevts = agendaTaskMap()[S.selDate] || [];
  var tds = localDateStr();
  var dd = new Date(S.selDate + 'T12:00:00');
  var lbl = DYS[dd.getDay()] + ', ' + dd.getDate() + ' de ' + MOS[dd.getMonth()];
  var hd = document.getElementById('evts-hd');
  if (hd) hd.textContent = S.selDate === tds ? 'Hoje · ' + lbl : lbl;
  var list = document.getElementById('evts-list');
  if (!list) return;
  if (!evts.length && !tevts.length) {
    list.innerHTML = '<div class="ag-empty">' + agIco('calendar') + '<strong>Nenhum evento neste dia</strong><span>Escolha outro dia ou crie um novo evento.</span></div>';
    return;
  }
  var h = '';
  for (var i = 0; i < evts.length; i++) {
    var e = evts[i];
    h += '<div class="ag-ev" style="--ev-color:' + e.color + '">' +
      '<span class="ag-ev-bar"></span>' +
      '<div class="ag-ev-main">' +
        '<span class="ag-ev-kind">' + agIco('eventDot') + '<span>Evento</span></span>' +
        '<div class="ag-ev-ti">' + agEsc(e.title) + '</div>' +
        '<span class="ag-ev-meta">' + agIco('clock') + '<span>' + (e.time || 'Dia todo') + '</span></span>' +
      '</div>' +
      '<button type="button" class="ag-ev-act ag-ev-act--del" onclick="delEvt(\'' + S.selDate + '\',' + i + ')" title="Excluir evento" aria-label="Excluir evento">' + agIco('trash') + '</button>' +
    '</div>';
  }
  var stLbl = { todo: 'A fazer', doing: 'Em progresso', done: 'Concluída' };
  for (var j = 0; j < tevts.length; j++) {
    var te = tevts[j];
    h += '<div class="ag-ev' + (te.status === 'done' ? ' ag-ev--done' : '') + '" style="--ev-color:' + te.color + '" data-task-id="' + te.taskId + '">' +
      '<span class="ag-ev-bar"></span>' +
      '<div class="ag-ev-main">' +
        '<span class="ag-ev-kind">' + agIco('taskCheck') + '<span>Tarefa</span></span>' +
        '<div class="ag-ev-ti">' + agEsc(te.title) + '</div>' +
        '<span class="ag-ev-meta">' + agIco('clock') + '<span>' + (stLbl[te.status] || 'A fazer') + '</span></span>' +
      '</div>' +
      '<button type="button" class="ag-ev-act" onclick="openTaskFromAgenda()" title="Abrir em Tarefas" aria-label="Abrir em Tarefas">' + agIco('arrowOut') + '</button>' +
    '</div>';
  }
  list.innerHTML = h;
}

/* ── Painel de novo evento ── */
var _agOpener = null;

function agSetErr(msg) {
  var el = document.getElementById('ev-ti-err');
  var inp = document.getElementById('ev-ti');
  if (el) el.textContent = msg || '';
  if (inp) {
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    inp.classList.toggle('tk-input-err', !!msg);
  }
}

function openEvtForm(ds) {
  var modal = document.getElementById('ag-modal');
  if (!modal) return;
  closeAgendaPickers();
  _agOpener = document.activeElement;
  document.getElementById('ev-ti').value = '';
  document.getElementById('ev-dt').value = ds || S.selDate;
  document.getElementById('ev-tm').value = '';
  syncAgendaPickLabels();
  agSetErr('');
  modal.hidden = false;
  setTimeout(function() {
    var inp = document.getElementById('ev-ti');
    if (inp) inp.focus();
  }, 30);
}

function closeEvtForm() {
  var modal = document.getElementById('ag-modal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  closeAgendaPickers();
  agSetErr('');
  var op = _agOpener; _agOpener = null;
  if (op && op.focus && document.contains(op)) op.focus();
}

function addEvt(e) {
  if (e && e.preventDefault) e.preventDefault();
  var tiEl = document.getElementById('ev-ti');
  var ti = tiEl.value.trim();
  var dt = document.getElementById('ev-dt').value;
  var tm = document.getElementById('ev-tm').value;
  if (!ti) { agSetErr('Dê um título para o evento.'); tiEl.focus(); return false; }
  if (!dt) dt = S.selDate;
  if (!S.events[dt]) S.events[dt] = [];
  S.events[dt].push({ title: ti, time: tm, color: S.selColor });
  closeEvtForm();
  selDate(dt);
  saveLS();
  showToast('Evento adicionado.');
  checkAchievements();
  return false;
}

function delEvt(dt, i) {
  if (!S.events[dt]) return;
  S.events[dt].splice(i, 1);
  if (!S.events[dt].length) delete S.events[dt];
  renderCal(); saveLS(); showToast('Evento removido.');
}

function selColor(el) {
  document.querySelectorAll('.col-o').forEach(function(o) { o.classList.remove('sel'); o.setAttribute('aria-pressed', 'false'); });
  el.classList.add('sel'); el.setAttribute('aria-pressed', 'true'); S.selColor = el.dataset.c;
}

// Escape e foco preso dentro do painel de evento.
document.addEventListener('keydown', function(e) {
  var modal = document.getElementById('ag-modal');
  if (!modal || modal.hidden) return;
  if (e.key === 'Escape') {
    var dp = document.getElementById('ag-date-pop'), tp = document.getElementById('ag-time-pop');
    if ((dp && dp.classList.contains('open')) || (tp && tp.classList.contains('open'))) closeAgendaPickers();
    else closeEvtForm();
    e.preventDefault();
    return;
  }
  if (e.key === 'Tab') {
    var dlg = document.getElementById('ag-form');
    var els = Array.prototype.filter.call(
      dlg.querySelectorAll('input, textarea, button, select'),
      function(el) { return !el.disabled && el.type !== 'hidden' && el.tabIndex !== -1 && el.offsetParent !== null; }
    );
    if (!els.length) return;
    var first = els[0], last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ── Seletores de data e horário do painel ── */
var agPickY = today.getFullYear();
var agPickM = today.getMonth();
function fmtAgendaDateLabel(ds) {
  if (!ds) return 'Escolher data';
  var p = ds.split('-');
  return p[2] + ' ' + MOS3[parseInt(p[1], 10) - 1] + ' ' + p[0];
}
function syncAgendaPickLabels() {
  var dt = document.getElementById('ev-dt');
  var tm = document.getElementById('ev-tm');
  var dl = document.getElementById('ev-dt-label');
  var tl = document.getElementById('ev-tm-label');
  if (dl && dt) dl.textContent = fmtAgendaDateLabel(dt.value);
  if (tl && tm) tl.textContent = tm.value || 'Dia todo';
}
function closeAgendaPickers() {
  var dp = document.getElementById('ag-date-pop');
  var tp = document.getElementById('ag-time-pop');
  if (dp) dp.classList.remove('open');
  if (tp) tp.classList.remove('open');
}
function toggleAgendaDatePick() {
  var pop = document.getElementById('ag-date-pop');
  if (!pop) return;
  if (pop.classList.contains('open')) { closeAgendaPickers(); return; }
  closeAgendaPickers();
  var ds = document.getElementById('ev-dt').value || S.selDate || localDateStr();
  var d = new Date(ds + 'T12:00:00');
  agPickY = d.getFullYear();
  agPickM = d.getMonth();
  renderAgendaDatePick();
  pop.classList.add('open');
}
function renderAgendaDatePick() {
  var title = document.getElementById('ag-date-title');
  var grid = document.getElementById('ag-date-grid');
  if (!title || !grid) return;
  title.textContent = MOS[agPickM] + ' ' + agPickY;
  var first = new Date(agPickY, agPickM, 1).getDay(), dim = new Date(agPickY, agPickM + 1, 0).getDate();
  var selected = document.getElementById('ev-dt').value;
  var tds = localDateStr();
  var h = '';
  for (var d = 0; d < DYS.length; d++) h += '<div class="agp-dn">' + DYS[d][0] + '</div>';
  for (var i = 0; i < first; i++) h += '<button class="agp-d emp" type="button" tabindex="-1"></button>';
  for (var day = 1; day <= dim; day++) {
    var ds = agPickY + '-' + agPad(agPickM + 1) + '-' + agPad(day);
    var cls = 'agp-d';
    if (ds === tds && ds !== selected) cls += ' tdy';
    if (ds === selected) cls += ' sel';
    h += '<button class="' + cls + '" type="button" onclick="pickAgendaDate(\'' + ds + '\')">' + day + '</button>';
  }
  grid.innerHTML = h;
}
function agDateChMon(d) {
  agPickM += d;
  if (agPickM < 0) { agPickM = 11; agPickY--; }
  if (agPickM > 11) { agPickM = 0; agPickY++; }
  renderAgendaDatePick();
}
// Só preenche o campo do painel; o dia selecionado no calendário muda quando o evento é criado.
function pickAgendaDate(ds) {
  document.getElementById('ev-dt').value = ds;
  syncAgendaPickLabels();
  closeAgendaPickers();
}
function agDateToday() {
  pickAgendaDate(localDateStr());
}
function toggleAgendaTimePick() {
  var pop = document.getElementById('ag-time-pop');
  if (!pop) return;
  if (pop.classList.contains('open')) { closeAgendaPickers(); return; }
  closeAgendaPickers();
  renderAgendaTimePick();
  pop.classList.add('open');
}
function renderAgendaTimePick() {
  var pop = document.getElementById('ag-time-pop');
  if (!pop) return;
  var selected = document.getElementById('ev-tm').value;
  var h = '<button class="agt-opt' + (!selected ? ' sel' : '') + '" type="button" onclick="pickAgendaTime(\'\')">Dia todo</button>';
  for (var hour = 6; hour <= 23; hour++) {
    for (var min = 0; min < 60; min += 30) {
      var tm = agPad(hour) + ':' + agPad(min);
      h += '<button class="agt-opt' + (tm === selected ? ' sel' : '') + '" type="button" onclick="pickAgendaTime(\'' + tm + '\')">' + tm + '</button>';
    }
  }
  pop.innerHTML = h;
}
function pickAgendaTime(tm) {
  document.getElementById('ev-tm').value = tm;
  syncAgendaPickLabels();
  closeAgendaPickers();
}

function initPins() {
  var wrap = document.getElementById('col-opts');
  if (!wrap || wrap.childElementCount) return;
  PIN_COLORS.forEach(function(c, i) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'col-o' + (i === 0 ? ' sel' : '');
    el.style.background = c; el.dataset.c = c;
    el.setAttribute('aria-label', 'Cor ' + (i + 1));
    el.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    el.onclick = function() { selColor(el); };
    wrap.appendChild(el);
  });
}

/* ── Seletor de data compartilhado com a aba Tarefas (#date-pick-*) ── */
function toggleDatePick() {
  var pop = document.getElementById('date-pick-pop');
  if (pop.classList.contains('open')) { closeDatePick(); return; }
  renderDP();
  pop.classList.add('open');
  positionDatePick();
}
function closeDatePick() {
  var pop = document.getElementById('date-pick-pop');
  if (pop) pop.classList.remove('open');
}
function positionDatePick() {
  var wrap = document.getElementById('date-pick-wrap');
  var pop = document.getElementById('date-pick-pop');
  if (!wrap || !pop || !pop.classList.contains('open')) return;
  var r = wrap.getBoundingClientRect();
  var gap = 8;
  var w = pop.offsetWidth || 248;
  var h = pop.offsetHeight || 270;
  var left = Math.min(Math.max(12, r.left), window.innerWidth - w - 12);
  var top = r.bottom + gap;
  if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - h - gap);
  pop.style.left = left + 'px';
  pop.style.top = top + 'px';
}

function renderDP() {
  var y = S.dpY, m = S.dpM;
  document.getElementById('dp-title').textContent = MOS[m] + ' ' + y;
  var first = new Date(y, m, 1).getDay(), dim = new Date(y, m+1, 0).getDate();
  var tds = localDateStr();
  var h = '';
  for (var d = 0; d < DYS.length; d++) h += '<div class="dp-dn">' + DYS[d][0] + '</div>';
  for (var i = 0; i < first; i++) h += '<div class="dp-d emp"></div>';
  for (var d = 1; d <= dim; d++) {
    var ds = y + '-' + String(m+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
    var cls = 'dp-d';
    if (ds === tds && ds !== S.dpSel) cls += ' tdy';
    if (ds === S.dpSel) cls += ' sel';
    h += '<div class="' + cls + '" onclick="dpPick(\'' + ds + '\')">' + d + '</div>';
  }
  document.getElementById('dp-grid').innerHTML = h;
}

function dpChMon(dir) {
  S.dpM += dir;
  if (S.dpM < 0)  { S.dpM = 11; S.dpY--; }
  if (S.dpM > 11) { S.dpM = 0;  S.dpY++; }
  renderDP();
}

function dpPick(ds) {
  S.dpSel = ds;
  var parts = ds.split('-');
  document.getElementById('date-pick-label').textContent = parts[2] + ' ' + MOS3[parseInt(parts[1]) - 1];
  closeDatePick();
}
function dpClear() { S.dpSel = ''; document.getElementById('date-pick-label').textContent = 'Sem data'; closeDatePick(); }
// Data local (toISOString usa UTC e adianta o dia à noite no Brasil).
function localDateStr(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function dpToday() { dpPick(localDateStr()); }

// A cor de cada tarefa vem de tkColorHex (tarefas.js): a mesma do cartão no quadro.
// Eventos derivados das tarefas com data: { 'AAAA-MM-DD': [evento] }.
// Não há cópia salva — o evento É a tarefa (taskId = id da tarefa), então mudar título/data/status
// ou excluir a tarefa reflete aqui na hora, sem duplicar. Tarefa sem data não gera evento.
function agendaTaskMap() {
  var map = {};
  var prioColor = { alta: '#f87171', media: '#fbbf24', baixa: '#4ade80' };
  var tasks = S.tasks || [];
  for (var i = 0; i < tasks.length; i++) {
    var t = tasks[i];
    if (!t || !t.date) continue;
    (map[t.date] = map[t.date] || []).push({
      title: t.text, time: '', color: (typeof tkColorHex === 'function') ? tkColorHex(t) : (prioColor[t.prio] || prioColor.media),
      taskId: t.id, status: t.status || (t.done ? 'done' : 'todo'), isTask: true
    });
  }
  return map;
}
function openTaskFromAgenda() { go('tarefas', document.getElementById('n-tarefas')); }
