// pages\conquistas\conquistas.js — NucleaAI (extraído verbatim do source original)
var ACH_DEFS = [
  { id:'chat_1', cat:'chat', icon:'💬', bg:'rgba(108,142,245,.15)', stripe:'#6c8ef5', name:'Primeira Pergunta', desc:'Envie sua primeira mensagem para a IA.', xp:30, raro:'comum', check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 1; } },
  { id:'chat_10', cat:'chat', icon:'🔥', bg:'rgba(108,142,245,.15)', stripe:'#6c8ef5', name:'Curioso de Plantão', desc:'Faça 10 perguntas à IA.', xp:80, raro:'comum', prog: function(s){ return { cur: s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0), max:10 }; }, check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 10; } },
  { id:'chat_50', cat:'chat', icon:'🧠', bg:'rgba(108,142,245,.15)', stripe:'#6c8ef5', name:'Mente Inquieta', desc:'Faça 50 perguntas à IA no total.', xp:200, raro:'raro', prog: function(s){ return { cur: s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0), max:50 }; }, check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 50; } },
  { id:'chat_noite', cat:'chat', icon:'🌙', bg:'rgba(108,142,245,.15)', stripe:'#6c8ef5', name:'Estudante Noturno', desc:'Use o chat depois das 22h.', xp:60, raro:'comum', check: function(){ return new Date().getHours() >= 22 || !!localStorage.getItem('ach_chat_noite'); } },
  { id:'fc_1', cat:'flashcard', icon:'📚', bg:'rgba(109,40,217,.12)', stripe:'#a78bfa', name:'Primeiro Deck', desc:'Responda seu primeiro flashcard.', xp:50, raro:'comum', check: function(s){ return s.prog.total >= 1; } },
  { id:'fc_deck5', cat:'flashcard', icon:'⚡', bg:'rgba(109,40,217,.12)', stripe:'#a78bfa', name:'Gerador Veloz', desc:'Estude flashcards de 5 temas diferentes.', xp:100, raro:'comum', prog: function(s){ return { cur: Object.keys(s.prog.temas).length, max:5 }; }, check: function(s){ return Object.keys(s.prog.temas).length >= 5; } },
  { id:'fc_100', cat:'flashcard', icon:'🎖', bg:'rgba(109,40,217,.12)', stripe:'#a78bfa', name:'Centena de Cartas', desc:'Responda 100 flashcards no total.', xp:200, raro:'raro', prog: function(s){ return { cur:s.prog.total, max:100 }; }, check: function(s){ return s.prog.total >= 100; } },
  { id:'fc_70pct', cat:'flashcard', icon:'🎯', bg:'rgba(109,40,217,.12)', stripe:'#a78bfa', name:'Mira Certeira', desc:'Tenha 70% ou mais de taxa de acerto geral.', xp:150, raro:'raro', check: function(s){ return s.prog.total >= 10 && (s.prog.acertos/s.prog.total) >= .7; } },
  { id:'fc_500', cat:'flashcard', icon:'🌟', bg:'rgba(109,40,217,.12)', stripe:'#a78bfa', name:'Lenda dos Flashcards', desc:'Complete 500 flashcards.', xp:500, raro:'lenda', prog: function(s){ return { cur:s.prog.total, max:500 }; }, check: function(s){ return s.prog.total >= 500; } },
  { id:'tk_1', cat:'tarefa', icon:'☑', bg:'rgba(74,222,128,.12)', stripe:'#4ade80', name:'Missão Cumprida', desc:'Conclua sua primeira tarefa.', xp:40, raro:'comum', check: function(s){ return s.tasks.some(function(t){ return t.status==='done'; }); } },
  { id:'tk_10', cat:'tarefa', icon:'📋', bg:'rgba(74,222,128,.12)', stripe:'#4ade80', name:'Produtivo', desc:'Conclua 10 tarefas no total.', xp:100, raro:'comum', prog: function(s){ return { cur:s.tasks.filter(function(t){return t.status==='done';}).length, max:10 }; }, check: function(s){ return s.tasks.filter(function(t){return t.status==='done';}).length >= 10; } },
  { id:'tk_urgente', cat:'tarefa', icon:'⚡', bg:'rgba(74,222,128,.12)', stripe:'#4ade80', name:'Sem Procrastinação', desc:'Conclua uma tarefa marcada como urgente.', xp:80, raro:'comum', check: function(s){ return s.tasks.some(function(t){ return t.status==='done' && t.cat==='urgente'; }); } },
  { id:'ag_1', cat:'agenda', icon:'📅', bg:'rgba(251,191,36,.12)', stripe:'#fbbf24', name:'Planejador', desc:'Adicione seu primeiro evento na agenda.', xp:40, raro:'comum', check: function(s){ return Object.values(s.events).some(function(arr){ return arr.length>0; }); } },
  { id:'ag_10', cat:'agenda', icon:'🗓', bg:'rgba(251,191,36,.12)', stripe:'#fbbf24', name:'Agenda Cheia', desc:'Adicione 10 eventos na agenda.', xp:100, raro:'raro', prog: function(s){ return { cur:Object.values(s.events).reduce(function(n,a){return n+a.length;},0), max:10 }; }, check: function(s){ return Object.values(s.events).reduce(function(n,a){return n+a.length;},0) >= 10; } },
  { id:'voz_1', cat:'voz', icon:'🎙', bg:'rgba(248,113,113,.12)', stripe:'#f87171', name:'Primeira Voz', desc:'Use o assistente de voz pela primeira vez.', xp:50, raro:'comum', check: function(){ return !!localStorage.getItem('ach_voz_1'); } },
  { id:'voz_10', cat:'voz', icon:'🔊', bg:'rgba(248,113,113,.12)', stripe:'#f87171', name:'Orador', desc:'Faça 10 interações por voz.', xp:120, raro:'raro', prog: function(){ return { cur:parseInt(localStorage.getItem('ach_voz_count')||'0'), max:10 }; }, check: function(){ return parseInt(localStorage.getItem('ach_voz_count')||'0') >= 10; } }
];

var ACH_LEVELS = [
  {lvl:1,nome:'Iniciante',min:0},{lvl:2,nome:'Aprendiz',min:100},{lvl:3,nome:'Estudante',min:250},
  {lvl:4,nome:'Dedicado',min:450},{lvl:5,nome:'Focado',min:700},{lvl:6,nome:'Analista',min:1000},
  {lvl:7,nome:'Pesquisador',min:1400},{lvl:8,nome:'Mestre',min:2000},{lvl:9,nome:'Especialista',min:2800},{lvl:10,nome:'Sábio',min:3800}
];

var ACH_STATE = { filter:'todos', unlocked: null };
try { ACH_STATE.unlocked = new Set(JSON.parse(localStorage.getItem('fl_ach_unlocked') || '[]')); } catch(e) { ACH_STATE.unlocked = new Set(); }

function achXP() { return ACH_DEFS.filter(function(a){ return ACH_STATE.unlocked.has(a.id); }).reduce(function(s,a){ return s+a.xp; },0); }
function achLevel(xp) { for (var i = ACH_LEVELS.length-1; i >= 0; i--) { if (xp >= ACH_LEVELS[i].min) return ACH_LEVELS[i]; } return ACH_LEVELS[0]; }

function checkAchievements() {
  var hasNew = false;
  for (var i = 0; i < ACH_DEFS.length; i++) {
    var a = ACH_DEFS[i];
    if (ACH_STATE.unlocked.has(a.id)) continue;
    try { if (a.check(S)) { ACH_STATE.unlocked.add(a.id); hasNew = true; showAchToast(a); } } catch(e) {}
  }
  if (hasNew) {
    localStorage.setItem('fl_ach_unlocked', JSON.stringify(Array.from(ACH_STATE.unlocked)));
    var badge = document.getElementById('ach-badge');
    if (badge) badge.style.display = '';
  }
}

function renderConquistas() {
  checkAchievements();
  var xp = achXP(), lvl = achLevel(xp);
  var next = null;
  for (var i = 0; i < ACH_LEVELS.length; i++) { if (ACH_LEVELS[i].lvl === lvl.lvl + 1) { next = ACH_LEVELS[i]; break; } }
  var pct = next ? Math.round((xp - lvl.min) / (next.min - lvl.min) * 100) : 100;
  document.getElementById('ach-lvl-num').textContent    = lvl.lvl;
  document.getElementById('ach-hero-title').textContent = lvl.nome;
  document.getElementById('ach-hero-sub').textContent   = next ? 'Próximo: ' + next.nome : 'Nível máximo!';
  document.getElementById('ach-xp-label').textContent   = next ? xp + ' / ' + next.min + ' XP' : xp + ' XP';
  document.getElementById('ach-stat-unlocked').textContent = ACH_STATE.unlocked.size;
  document.getElementById('ach-stat-total').textContent    = ACH_DEFS.length;
  document.getElementById('ach-stat-xp').textContent       = xp;
  var circ = 2 * Math.PI * 34;
  var arc = document.getElementById('ach-ring-arc');
  if (arc) setTimeout(function() { arc.style.strokeDashoffset = circ * (1 - pct/100); }, 100);
  achLegend();
  var fill = document.getElementById('ach-xp-fill');
  if (fill) setTimeout(function() { fill.style.width = pct + '%'; }, 120);
  renderAchList();
}

function achFilter(f, btn) {
  ACH_STATE.filter = f;
  document.querySelectorAll('.ach-filt').forEach(function(b){ b.classList.remove('on'); });
  btn.classList.add('on');
  renderAchList();
}

function renderAchList() {
  var f = ACH_STATE.filter;
  var list = f==='todos' ? ACH_DEFS : f==='desbloqueado' ? ACH_DEFS.filter(function(a){return ACH_STATE.unlocked.has(a.id);}) : ACH_DEFS.filter(function(a){return a.cat===f;});
  var done=[], inprog=[], locked=[];
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    if (ACH_STATE.unlocked.has(a.id)) { done.push(a); continue; }
    if (a.prog) { try { if (a.prog(S).cur > 0) { inprog.push(a); continue; } } catch(e) {} }
    locked.push(a);
  }
  var html = '';
  var seq = done.map(function(a){ return { a:a, s:'done' }; })
    .concat(inprog.map(function(a){ return { a:a, s:'prog' }; }), locked.map(function(a){ return { a:a, s:'locked' }; }));
  html = seq.map(function(it, i){ return achTlItem(it.a, it.s, i, seq[i+1] ? seq[i+1].s : '', i === seq.length-1); }).join('');
  if (!html) html = '<div style="font-size:13px;color:var(--tx2);padding:12px 0">Nenhuma conquista nesta categoria ainda.</div>';
  document.getElementById('ach-list').innerHTML = html;
}

var ACH_CAT_LABEL = { chat:'Chat', flashcard:'Flashcards', tarefa:'Tarefas', agenda:'Agenda', voz:'Voz' };
var ACH_BADGE = { done:'✓ Concluída', prog:'⚡ Em andamento', locked:'Bloqueada' };
var ACH_SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5,12.5 10,17.5 19,7"/></svg>';
var ACH_SVG_LOCK  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

// Legenda do painel de nível: quantas conquistas estão concluídas, em andamento e bloqueadas (sempre no total, sem filtro).
function achLegend() {
  var el = document.getElementById('ach-legend');
  if (!el) {
    var row = document.querySelector('.ach-xp-row');
    if (!row || !row.parentNode) return;
    el = document.createElement('div');
    el.id = 'ach-legend';
    el.className = 'ach-legend';
    row.parentNode.appendChild(el);
  }
  var done = 0, prog = 0, locked = 0;
  ACH_DEFS.forEach(function(a) {
    if (ACH_STATE.unlocked.has(a.id)) { done++; return; }
    var started = false;
    if (a.prog) { try { started = a.prog(S).cur > 0; } catch(e) {} }
    if (started) prog++; else locked++;
  });
  el.innerHTML =
    '<span style="--c:var(--tl-done)"><i></i>Concluídas ' + done + '</span>' +
    '<span style="--c:var(--ac2)"><i></i>Em andamento ' + prog + '</span>' +
    '<span style="--c:var(--tl-lock-dot)"><i></i>Bloqueadas ' + locked + '</span>';
}

// Item da linha do tempo: nó + linha que liga ao próximo + cartão. state: 'done' | 'prog' | 'locked'.
function achTlItem(a, state, i, nextState, isLast) {
  var rareText = a.raro==='lenda' ? 'Lendária' : a.raro==='raro' ? 'Rara' : 'Comum';
  var node = state === 'done' ? ACH_SVG_CHECK : state === 'prog' ? '<span>' + a.icon + '</span>' : ACH_SVG_LOCK;
  var line = isLast ? 'none'
    : state === 'done' ? (nextState === 'done' ? 'done' : nextState === 'prog' ? 'done-prog' : 'done-locked')
    : state === 'prog' ? 'prog' : 'locked';
  var note = '';
  var cur = null;
  if (a.prog && state !== 'done') { try { cur = a.prog(S); } catch(e) {} }
  if (state === 'prog' && cur) {
    var pct = Math.min(100, Math.round(cur.cur / cur.max * 100));
    note = '<div class="ach-tl-note"><div class="ach-tl-note-top"><span class="ach-tl-dot"></span><span>Progresso atual · ' + cur.cur + ' / ' + cur.max + ' · ' + pct + '%</span></div><div class="ach-tl-bar"><i style="width:' + pct + '%"></i></div></div>';
  }
  var progMeta = (state === 'locked' && cur) ? '<span>' + cur.cur + ' / ' + cur.max + '</span>' : '';
  return '<div class="ach-tl-item is-' + state + '" style="--i:' + i + '">' +
    '<div class="ach-tl-rail"><div class="ach-tl-node">' + node + '</div><div class="ach-tl-line line-' + line + '"></div></div>' +
    '<div class="ach-tl-card">' +
      '<div class="ach-tl-top"><span class="ach-tl-name"><span class="ach-tl-ic">' + a.icon + '</span>' + a.name + '</span><span class="ach-tl-badge">' + ACH_BADGE[state] + '</span></div>' +
      '<div class="ach-tl-meta"><span>' + (ACH_CAT_LABEL[a.cat] || a.cat) + '</span><span class="ach-rare ach-rare-' + a.raro + '">' + rareText + '</span><span class="ach-xp-pill">+' + a.xp + ' XP</span>' + progMeta + '</div>' +
      '<div class="ach-tl-desc">' + a.desc + '</div>' +
      note +
    '</div>' +
  '</div>';
}

var _achToastTimer = null;
function showAchToast(a) {
  var el = document.getElementById('ach-toast-el');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ach-toast-el'; el.className = 'ach-toast';
    el.innerHTML = '<div class="ach-toast-icon" id="ach-ti"></div><div><div class="ach-toast-title">🏆 Conquista desbloqueada!</div><div class="ach-toast-name" id="ach-tn"></div><div class="ach-toast-xp" id="ach-tx"></div></div>';
    document.body.appendChild(el);
  }
  document.getElementById('ach-ti').textContent = a.icon;
  document.getElementById('ach-tn').textContent = a.name;
  document.getElementById('ach-tx').textContent = '+' + a.xp + ' XP';
  el.classList.add('show');
  clearTimeout(_achToastTimer);
  _achToastTimer = setTimeout(function() { el.classList.remove('show'); }, 4000);
}

function achVozHook() {
  var n = parseInt(localStorage.getItem('ach_voz_count') || '0') + 1;
  localStorage.setItem('ach_voz_count', String(n));
  if (n === 1) localStorage.setItem('ach_voz_1', '1');
  checkAchievements();
}

function achChatHook() {
  if (new Date().getHours() >= 22) localStorage.setItem('ach_chat_noite', '1');
  checkAchievements();
}

