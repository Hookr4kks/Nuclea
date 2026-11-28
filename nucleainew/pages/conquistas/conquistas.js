// pages\conquistas\conquistas.js — NucleaAI
// Cada conquista tem ícone SVG e COR PRÓPRIA (campo "color"). Marcos de recompensa em ACH_MILESTONES.
var ACH_DEFS = [
  { id:'chat_1', cat:'chat', icon:'chat', color:'#60a5fa', name:'Primeira Pergunta', desc:'Envie sua primeira mensagem para a IA.', xp:30, raro:'comum', check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 1; } },
  { id:'chat_10', cat:'chat', icon:'messages', color:'#22d3ee', name:'Curioso de Plantão', desc:'Faça 10 perguntas à IA.', xp:80, raro:'comum', prog: function(s){ return { cur: s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0), max:10 }; }, check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 10; } },
  { id:'chat_50', cat:'chat', icon:'bulb', color:'#fde047', name:'Mente Inquieta', desc:'Faça 50 perguntas à IA no total.', xp:200, raro:'raro', prog: function(s){ return { cur: s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0), max:50 }; }, check: function(s){ return s.chatSessions.reduce(function(n,ss){ return n+ss.hist.filter(function(m){return m.role==='user';}).length; },0) >= 50; } },
  { id:'chat_noite', cat:'chat', icon:'moon', color:'#818cf8', name:'Estudante Noturno', desc:'Use o chat depois das 22h.', xp:60, raro:'comum', check: function(){ return new Date().getHours() >= 22 || !!localStorage.getItem('ach_chat_noite'); } },
  { id:'fc_1', cat:'flashcard', icon:'layers', color:'#a78bfa', name:'Primeiro Deck', desc:'Responda seu primeiro flashcard.', xp:50, raro:'comum', check: function(s){ return s.prog.total >= 1; } },
  { id:'fc_deck5', cat:'flashcard', icon:'bolt', color:'#f59e0b', name:'Gerador Veloz', desc:'Estude flashcards de 5 temas diferentes.', xp:100, raro:'comum', prog: function(s){ return { cur: Object.keys(s.prog.temas).length, max:5 }; }, check: function(s){ return Object.keys(s.prog.temas).length >= 5; } },
  { id:'fc_100', cat:'flashcard', icon:'medal', color:'#e879f9', name:'Centena de Cartas', desc:'Responda 100 flashcards no total.', xp:200, raro:'raro', prog: function(s){ return { cur:s.prog.total, max:100 }; }, check: function(s){ return s.prog.total >= 100; } },
  { id:'fc_70pct', cat:'flashcard', icon:'target', color:'#f43f5e', name:'Mira Certeira', desc:'Tenha 70% ou mais de taxa de acerto geral.', xp:150, raro:'raro', check: function(s){ return s.prog.total >= 10 && (s.prog.acertos/s.prog.total) >= .7; } },
  { id:'fc_500', cat:'flashcard', icon:'star', color:'#fb923c', name:'Lenda dos Flashcards', desc:'Complete 500 flashcards.', xp:500, raro:'lenda', prog: function(s){ return { cur:s.prog.total, max:500 }; }, check: function(s){ return s.prog.total >= 500; } },
  { id:'tk_1', cat:'tarefa', icon:'check', color:'#4ade80', name:'Missão Cumprida', desc:'Conclua sua primeira tarefa.', xp:40, raro:'comum', check: function(s){ return s.tasks.some(function(t){ return t.status==='done'; }); } },
  { id:'tk_10', cat:'tarefa', icon:'clipboard', color:'#2dd4bf', name:'Produtivo', desc:'Conclua 10 tarefas no total.', xp:100, raro:'comum', prog: function(s){ return { cur:s.tasks.filter(function(t){return t.status==='done';}).length, max:10 }; }, check: function(s){ return s.tasks.filter(function(t){return t.status==='done';}).length >= 10; } },
  { id:'tk_urgente', cat:'tarefa', icon:'flag', color:'#ef4444', name:'Sem Procrastinação', desc:'Conclua uma tarefa marcada como urgente.', xp:80, raro:'comum', check: function(s){ return s.tasks.some(function(t){ return t.status==='done' && t.cat==='urgente'; }); } },
  { id:'ag_1', cat:'agenda', icon:'calendar', color:'#a3e635', name:'Planejador', desc:'Adicione seu primeiro evento na agenda.', xp:40, raro:'comum', check: function(s){ return Object.values(s.events).some(function(arr){ return arr.length>0; }); } },
  { id:'ag_10', cat:'agenda', icon:'calendar-check', color:'#f472b6', name:'Agenda Cheia', desc:'Adicione 10 eventos na agenda.', xp:100, raro:'raro', prog: function(s){ return { cur:Object.values(s.events).reduce(function(n,a){return n+a.length;},0), max:10 }; }, check: function(s){ return Object.values(s.events).reduce(function(n,a){return n+a.length;},0) >= 10; } },
  { id:'voz_1', cat:'voz', icon:'mic', color:'#fb7185', name:'Primeira Voz', desc:'Use o assistente de voz pela primeira vez.', xp:50, raro:'comum', check: function(){ return !!localStorage.getItem('ach_voz_1'); } },
  { id:'voz_10', cat:'voz', icon:'volume', color:'#7dd3fc', name:'Orador', desc:'Faça 10 interações por voz.', xp:120, raro:'raro', prog: function(){ return { cur:parseInt(localStorage.getItem('ach_voz_count')||'0'), max:10 }; }, check: function(){ return parseInt(localStorage.getItem('ach_voz_count')||'0') >= 10; } }
];

var ACH_LEVELS = [
  {lvl:1,nome:'Iniciante',min:0},{lvl:2,nome:'Aprendiz',min:100},{lvl:3,nome:'Estudante',min:250},
  {lvl:4,nome:'Dedicado',min:450},{lvl:5,nome:'Focado',min:700},{lvl:6,nome:'Analista',min:1000},
  {lvl:7,nome:'Pesquisador',min:1400},{lvl:8,nome:'Mestre',min:2000},{lvl:9,nome:'Especialista',min:2800},{lvl:10,nome:'Sábio',min:3800}
];

// Recompensas por quantidade de conquistas desbloqueadas: ao atingir o marco, o bônus de XP é creditado sozinho.
var ACH_MILESTONES = [
  { id:'m3',   n:3,                 nome:'Aquecimento',  bonus:50,  icon:'flame', color:'#fb923c' },
  { id:'m6',   n:6,                 nome:'Embalado',     bonus:120, icon:'bolt',  color:'#fde047' },
  { id:'m10',  n:10,                nome:'Colecionador', bonus:250, icon:'gift',  color:'#a78bfa' },
  { id:'mall', n:ACH_DEFS.length,   nome:'Lenda',        bonus:500, icon:'crown', color:'#f472b6' }
];

var ACH_STATE = { filter:'todos', unlocked: null, claimed: null, fresh: {} };
try { ACH_STATE.unlocked = new Set(JSON.parse(localStorage.getItem('fl_ach_unlocked') || '[]')); } catch(e) { ACH_STATE.unlocked = new Set(); }
try { ACH_STATE.claimed  = new Set(JSON.parse(localStorage.getItem('fl_ach_rewards')  || '[]')); } catch(e) { ACH_STATE.claimed  = new Set(); }

function achBonusXP() {
  return ACH_MILESTONES.filter(function(m){ return ACH_STATE.claimed.has(m.id); }).reduce(function(s,m){ return s+m.bonus; },0);
}
function achXP() {
  return ACH_DEFS.filter(function(a){ return ACH_STATE.unlocked.has(a.id); }).reduce(function(s,a){ return s+a.xp; },0) + achBonusXP();
}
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
  achCheckRewards();
}

// Credita os marcos atingidos (uma única vez cada) e avisa com um toast especial.
function achCheckRewards() {
  var got = false;
  ACH_MILESTONES.forEach(function(m) {
    if (ACH_STATE.unlocked.size >= m.n && !ACH_STATE.claimed.has(m.id)) {
      ACH_STATE.claimed.add(m.id);
      ACH_STATE.fresh[m.id] = true;
      got = true;
      showAchToast(m, true);
    }
  });
  if (got) { try { localStorage.setItem('fl_ach_rewards', JSON.stringify(Array.from(ACH_STATE.claimed))); } catch(e) {} }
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
  achRewards();
  achFiltersRender();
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

// Botões de filtro: ícone + nome + contagem. O HTML base vem do conquistas.frag (atributo data-f).
var ACH_FILTER_ICON = { todos:'grid', desbloqueado:'check', chat:'chat', flashcard:'layers', tarefa:'clipboard', agenda:'calendar', voz:'mic' };
function achFiltersRender() {
  var btns = document.querySelectorAll('#ach-filters .ach-filt');
  for (var i = 0; i < btns.length; i++) {
    var b = btns[i], f = b.getAttribute('data-f');
    if (!f) continue;
    if (!b.querySelector('.ach-filt-ic')) {
      var label = b.textContent.trim();
      b.innerHTML = '<span class="ach-filt-ic">' + achIcon(ACH_FILTER_ICON[f]) + '</span><span class="ach-filt-lbl">' + label + '</span><span class="ach-filt-n"></span>';
    }
    var txt;
    if (f === 'todos') txt = String(ACH_DEFS.length);
    else if (f === 'desbloqueado') txt = String(ACH_STATE.unlocked.size);
    else {
      var tot = 0, ok = 0;
      ACH_DEFS.forEach(function(a) { if (a.cat === f) { tot++; if (ACH_STATE.unlocked.has(a.id)) ok++; } });
      txt = ok + '/' + tot;
    }
    b.querySelector('.ach-filt-n').textContent = txt;
  }
}

// Painel de recompensas: marcos por quantidade de conquistas (coletado / próximo / distante).
function achRewards() {
  var el = document.getElementById('ach-rewards');
  if (!el) return;
  var n = ACH_STATE.unlocked.size, next = null;
  for (var i = 0; i < ACH_MILESTONES.length; i++) { if (n < ACH_MILESTONES[i].n) { next = ACH_MILESTONES[i]; break; } }
  var left = next ? next.n - n : 0;
  var sub = next
    ? 'Faltam ' + left + (left === 1 ? ' conquista' : ' conquistas') + ' para "' + next.nome + '"'
    : 'Todas as recompensas coletadas';
  var cards = ACH_MILESTONES.map(function(m) {
    var got = ACH_STATE.claimed.has(m.id);
    var st = got ? 'got' : (next && m.id === next.id) ? 'next' : 'far';
    var extra = '';
    if (st === 'next') extra = '<div class="ach-rw-bar"><i style="width:' + Math.min(100, Math.round(n / m.n * 100)) + '%"></i></div>';
    var tag = got ? '<span class="ach-rw-ok">' + ACH_SVG_CHECK + '</span>' : '';
    return '<div class="ach-rw is-' + st + (ACH_STATE.fresh[m.id] ? ' is-new' : '') + '" style="--c:' + m.color + '" data-tip="' + (got ? 'Bônus coletado' : 'Desbloqueie ' + m.n + ' conquistas') + '">' +
      tag +
      '<div class="ach-rw-ic">' + achIcon(m.icon) + '</div>' +
      '<div class="ach-rw-n">' + m.n + (m.n === 1 ? ' conquista' : ' conquistas') + '</div>' +
      '<div class="ach-rw-name">' + m.nome + '</div>' +
      '<div class="ach-rw-xp">+' + m.bonus + ' XP</div>' +
      extra +
    '</div>';
  }).join('');
  el.innerHTML = '<div class="ach-rw-head"><span class="ach-rw-title">Recompensas</span><span class="ach-rw-sub">' + sub + '</span></div><div class="ach-rw-grid">' + cards + '</div>';
  ACH_STATE.fresh = {};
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
  html = seq.map(function(it, i){ return achTlItem(it.a, it.s, i, seq[i+1] ? seq[i+1].s : '', i === seq.length-1, seq[i+1] ? seq[i+1].a.color : it.a.color); }).join('');
  if (!html) html = '<div style="font-size:13px;color:var(--tx2);padding:12px 0">Nenhuma conquista nesta categoria ainda.</div>';
  document.getElementById('ach-list').innerHTML = html;
  achDockInit();
}

var ACH_CAT_LABEL = { chat:'Chat', flashcard:'Flashcards', tarefa:'Tarefas', agenda:'Agenda', voz:'Voz' };

// Efeito "dock" (mesmo do Histórico): o item sob o mouse desliza para a direita e os vizinhos recuam.
// O item inteiro se move (linha + nó + cartão) e cada linha é inclinada (skew) para continuar ligada ao nó do próximo item.
var ACH_DOCK_FALL = [0, 0.55, 0.26]; // intensidade por distância (1 = vizinho direto, 2 = segundo vizinho)
function achDockInit() {
  var list = document.getElementById('ach-list');
  if (!list || list._achDock) return; // os listeners ficam no #ach-list, que não é recriado ao filtrar
  if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
  list._achDock = true;
  var current = null;

  function items() { return Array.prototype.slice.call(list.querySelectorAll('.ach-tl-item')); }

  function reset() {
    items().forEach(function(it) {
      it.classList.remove('is-dock');
      it.style.removeProperty('--tx');
      var card = it.querySelector('.ach-tl-card');
      if (card) card.style.removeProperty('--sc');
      var ln = it.querySelector('.ach-tl-line');
      if (ln) ln.style.removeProperty('--sk');
    });
  }

  function apply(h) {
    var its = items(), xs = [];
    its.forEach(function(it, i) {
      var ad = Math.abs(i - h), f = ACH_DOCK_FALL[ad] || 0, x = 0, sc = 1;
      if (ad === 0) { x = 18; sc = 1.03; }
      else if (f) { x = -f * 12; sc = 1 + f * 0.012; }
      xs.push(x);
      it.classList.toggle('is-dock', ad === 0);
      it.style.setProperty('--tx', x + 'px');
      var card = it.querySelector('.ach-tl-card');
      if (card) card.style.setProperty('--sc', sc);
    });
    // Linha de cada item: o topo acompanha o próprio nó e a base precisa chegar no nó do item seguinte.
    its.forEach(function(it, i) {
      var ln = it.querySelector('.ach-tl-line');
      if (!ln || i === its.length - 1) return;
      var H = ln.offsetHeight || 1;
      ln.style.setProperty('--sk', Math.atan((xs[i + 1] - xs[i]) / H) + 'rad');
    });
  }

  // Só muda ao entrar em outro item ou ao sair da lista (evita tremer quando o item foge do cursor).
  list.addEventListener('mouseover', function(e) {
    var it = e.target.closest ? e.target.closest('.ach-tl-item') : null;
    if (!it || it === current) return;
    current = it;
    apply(items().indexOf(it));
  });
  list.addEventListener('mouseleave', function() { current = null; reset(); });
}

var ACH_BADGE = { done:'Concluída', prog:'Em andamento', locked:'Bloqueada' };

// Ícones em SVG (traço, herdam a cor do contexto via currentColor). A chave é o campo "icon" de cada conquista/recompensa.
var ACH_ICON_PATHS = {
  'chat': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'messages': '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  'bulb': '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  'layers': '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  'bolt': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  'medal': '<path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"/><path d="M11 12 5.12 2.2"/><path d="m13 12 5.88-9.8"/><path d="M8 7h8"/><circle cx="12" cy="17" r="5"/>',
  'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  'star': '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  'check': '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  'clipboard': '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  'flag': '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  'calendar': '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  'calendar-check': '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="m9 16 2 2 4-4"/>',
  'mic': '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
  'volume': '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  'trophy': '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  'grid': '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  'gift': '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  'crown': '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/>',
  'flame': '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'
};
function achIcon(key) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ACH_ICON_PATHS[key] || ACH_ICON_PATHS.star) + '</svg>';
}
var ACH_SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5,12.5 10,17.5 19,7"/></svg>';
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

// Item da linha do tempo: nó com o símbolo (cor própria) + linha que liga ao próximo + cartão.
// state: 'done' | 'prog' | 'locked'. O estado aparece como ícone (✓ verde, anel de progresso, cadeado).
function achTlItem(a, state, i, nextState, isLast, nextColor) {
  var rareText = a.raro==='lenda' ? 'Lendária' : a.raro==='raro' ? 'Rara' : 'Comum';
  var node = achIcon(a.icon) + (state === 'done' ? '<span class="ach-tl-ok">' + ACH_SVG_CHECK + '</span>' : '');
  var line = isLast ? 'none'
    : state === 'done' ? (nextState === 'done' ? 'done' : nextState === 'prog' ? 'done-prog' : 'done-locked')
    : state === 'prog' ? 'prog' : 'locked';
  var note = '';
  var cur = null, pct = 0;
  if (a.prog && state !== 'done') { try { cur = a.prog(S); } catch(e) {} }
  if (cur) pct = Math.min(100, Math.round(cur.cur / cur.max * 100));
  if (state === 'prog' && cur) {
    note = '<div class="ach-tl-note"><div class="ach-tl-note-top"><span class="ach-tl-dot"></span><span>Progresso atual · ' + cur.cur + ' / ' + cur.max + ' · ' + pct + '%</span></div><div class="ach-tl-bar"><i style="width:' + pct + '%"></i></div></div>';
  }
  var progMeta = (state === 'locked' && cur) ? '<span>' + cur.cur + ' / ' + cur.max + '</span>' : '';
  var tip = ACH_BADGE[state];
  var status = '<span class="ach-tl-status is-' + state + '"' + (state === 'prog' ? ' style="--pct:' + pct + '"' : '') + ' data-tip="' + tip + '" aria-label="' + tip + '" role="img">' +
    (state === 'done' ? ACH_SVG_CHECK : state === 'locked' ? ACH_SVG_LOCK : '') + '</span>';
  return '<div class="ach-tl-item is-' + state + '" style="--i:' + i + ';--c:' + a.color + ';--cn:' + nextColor + '">' +
    '<div class="ach-tl-rail"><div class="ach-tl-node">' + node + '</div><div class="ach-tl-line line-' + line + '"></div></div>' +
    '<div class="ach-tl-card">' +
      '<div class="ach-tl-top"><span class="ach-tl-name">' + a.name + '</span>' + status + '</div>' +
      '<div class="ach-tl-meta"><span>' + (ACH_CAT_LABEL[a.cat] || a.cat) + '</span><span class="ach-rare ach-rare-' + a.raro + '">' + rareText + '</span><span class="ach-xp-pill">+' + a.xp + ' XP</span>' + progMeta + '</div>' +
      '<div class="ach-tl-desc">' + a.desc + '</div>' +
      note +
    '</div>' +
  '</div>';
}

// Notificações em fila: várias conquistas (ou uma recompensa) desbloqueadas de uma vez aparecem uma após a outra.
var _achQueue = [], _achBusy = false, _achToastTimer = null;
function showAchToast(a, reward) {
  _achQueue.push({ a: a, reward: !!reward });
  if (!_achBusy) achToastNext();
}
function achToastNext() {
  var it = _achQueue.shift();
  if (!it) { _achBusy = false; return; }
  _achBusy = true;
  var a = it.a, el = document.getElementById('ach-toast-el');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ach-toast-el'; el.className = 'ach-toast';
    el.innerHTML = '<div class="ach-toast-icon" id="ach-ti"></div><div><div class="ach-toast-title" id="ach-tt"></div><div class="ach-toast-name" id="ach-tn"></div><div class="ach-toast-xp" id="ach-tx"></div></div>';
    document.body.appendChild(el);
  }
  el.style.setProperty('--tc', a.color);
  el.classList.toggle('is-reward', it.reward);
  document.getElementById('ach-tt').textContent = it.reward ? 'Recompensa desbloqueada!' : 'Conquista desbloqueada!';
  document.getElementById('ach-ti').innerHTML = achIcon(a.icon);
  document.getElementById('ach-tn').textContent = it.reward ? a.nome + ' · ' + a.n + ' conquistas' : a.name;
  document.getElementById('ach-tx').textContent = it.reward ? '+' + a.bonus + ' XP de bônus' : '+' + a.xp + ' XP';
  if (it.reward) achBurst(el, a.color);
  el.classList.add('show');
  clearTimeout(_achToastTimer);
  _achToastTimer = setTimeout(function() {
    el.classList.remove('show');
    setTimeout(achToastNext, 450);
  }, it.reward ? 4800 : 3200);
}

// Confete curto ao receber uma recompensa (ignorado com movimento reduzido).
function achBurst(el, color) {
  var old = el.querySelector('.ach-burst');
  if (old) old.remove();
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var box = document.createElement('div');
  box.className = 'ach-burst';
  var h = '';
  for (var i = 0; i < 18; i++) {
    var ang = (i / 18) * Math.PI * 2 + Math.random() * 0.4;
    var dist = 46 + Math.random() * 52;
    h += '<i style="--dx:' + Math.round(Math.cos(ang) * dist) + 'px;--dy:' + Math.round(Math.sin(ang) * dist) + 'px;--rot:' + Math.round(Math.random() * 360) + 'deg;--bc:' + (i % 3 === 0 ? '#ffffff' : color) + ';animation-delay:' + (i % 4) * 35 + 'ms"></i>';
  }
  box.innerHTML = h;
  el.appendChild(box);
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
