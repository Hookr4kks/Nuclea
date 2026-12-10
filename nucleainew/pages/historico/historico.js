// pages\historico\historico.js — NucleaAI (extraído verbatim do source original)
function renderHistorico(filtro) {
  if (filtro === undefined || filtro === null) filtro = '';
  var list = document.getElementById('hist-list');
  if (!list) return;
  var sessions;
  if (filtro === '') {
    sessions = S.chatSessions;
  } else {
    var f = filtro.toLowerCase();
    sessions = [];
    for (var i = 0; i < S.chatSessions.length; i++) {
      var s = S.chatSessions[i];
      var match = s.title.toLowerCase().indexOf(f) !== -1;
      if (!match) {
        for (var j = 0; j < s.hist.length; j++) {
          if (s.hist[j].content.toLowerCase().indexOf(f) !== -1) { match = true; break; }
        }
      }
      if (match) sessions.push(s);
    }
  }
  if (sessions.length === 0) {
    list.innerHTML = '';
    var empty = document.createElement('div');
    empty.className = 'hist-empty';
    empty.innerHTML = filtro ? 'Nenhuma conversa encontrada.' : 'Nenhuma conversa salva ainda.<br>Inicie um chat e ele aparecerá aqui.';
    list.appendChild(empty);
    return;
  }
  list.innerHTML = '';
  var grid = document.createElement('div');
  grid.className = 'hist-grid';
  for (var i = 0; i < sessions.length; i++) {
    var s = sessions[i];
    var card = document.createElement('div');
    card.className = 'hist-card' + (s.id === S.currentSessionId ? ' hist-active' : '');
    var top = document.createElement('div');
    top.className = 'hist-card-top';
    var titleEl = document.createElement('div');
    titleEl.className = 'hist-card-title';
    titleEl.textContent = s.title || 'Conversa';
    var meta = document.createElement('div');
    meta.className = 'hist-card-meta';
    var dateEl = document.createElement('span');
    dateEl.className = 'hist-card-date';
    dateEl.textContent = fmtTs(s.ts);
    var delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'hist-del-btn';
    delBtn.setAttribute('data-tip', 'Excluir conversa');
    delBtn.setAttribute('aria-label', 'Excluir conversa');
    delBtn.innerHTML = HIST_TRASH_SVG;
    // A lixeira só pede confirmação; a exclusão em si continua em deleteSession (abaixo).
    (function(sid, c, b) { b.onclick = function(e) { e.stopPropagation(); histAskDelete(c, sid, b); }; })(s.id, card, delBtn);
    meta.appendChild(dateEl);
    meta.appendChild(delBtn);
    top.appendChild(titleEl);
    top.appendChild(meta);
    var preview = document.createElement('div');
    preview.className = 'hist-card-preview';
    var msgs = s.hist ? s.hist.slice(0, 2) : [];
    for (var j = 0; j < msgs.length; j++) {
      var m = msgs[j];
      var line = document.createElement('div');
      line.className = 'hist-preview-line';
      var roleEl = document.createElement('span');
      roleEl.className = 'hist-preview-role';
      roleEl.textContent = (m.role === 'user' ? 'Você' : (S.aiConfig.nome || 'IA')) + ': ';
      var content = m.content || '';
      var txt = document.createTextNode(content.slice(0, 90) + (content.length > 90 ? '…' : ''));
      line.appendChild(roleEl);
      line.appendChild(txt);
      preview.appendChild(line);
    }
    // O card inteiro abre a conversa (lixeira e confirmação não propagam o clique).
    card.tabIndex = 0;
    (function(sid, c) {
      c.onclick = function() { if (!c.classList.contains('is-confirming')) loadSession(sid); };
      c.onkeydown = function(e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); loadSession(sid); }
      };
    })(s.id, card);
    card.appendChild(top);
    card.appendChild(preview);
    grid.appendChild(card);
  }
  list.appendChild(grid);
  histDockInit(grid);
}

var HIST_TRASH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';

// Cascata em degraus + efeito "dock": posição de cada card (0 = esquerda, 1 = direita), repetindo a cada 8.
var HIST_STAIRS = [0.5]; // 0 = esquerda, 0.5 = centralizado, 1 = direita (use vários valores para voltar ao zigue-zague)
var HIST_DOCK_FALL = [0, 0.55, 0.26]; // intensidade por distância (1 = vizinho direto, 2 = segundo vizinho)

function histDockInit(grid) {
  var cards = Array.prototype.slice.call(grid.children);
  cards.forEach(function(c, i) {
    c.style.setProperty('--p', HIST_STAIRS[i % HIST_STAIRS.length]);
  });
  if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;

  var current = null;

  function reset() {
    cards.forEach(function(c) {
      c.classList.remove('is-dock');
      c.style.removeProperty('--tx');
      c.style.removeProperty('--ty');
      c.style.removeProperty('--sc');
    });
  }

  function apply(h) {
    var dir = 1; // coluna reta: o card sob o mouse sempre desliza para a direita
    cards.forEach(function(c, i) {
      var d = i - h, ad = Math.abs(d), f = HIST_DOCK_FALL[ad] || 0;
      var tx = 0, ty = 0, sc = 1;
      if (ad === 0) { tx = dir * 26; sc = 1.03; }
      else if (f) { tx = -dir * f * 18; ty = (d < 0 ? -1 : 1) * f * 10; sc = 1 + f * 0.012; }
      c.classList.toggle('is-dock', ad === 0);
      c.style.setProperty('--tx', tx + 'px');
      c.style.setProperty('--ty', ty + 'px');
      c.style.setProperty('--sc', sc);
    });
  }

  // O estado só muda ao entrar em outro card ou ao sair da lista (evita tremer quando o card foge do cursor).
  grid.addEventListener('mouseover', function(e) {
    var card = e.target.closest ? e.target.closest('.hist-card') : null;
    if (!card || card === current) return;
    current = card;
    apply(cards.indexOf(card));
  });
  grid.addEventListener('mouseleave', function() { current = null; reset(); });
}

// Confirmação inline (um card por vez). Nenhum clique aqui chega ao card nem abre a conversa.
function histCloseConfirm() {
  document.querySelectorAll('.hist-card.is-confirming').forEach(function(c) {
    c.classList.remove('is-confirming');
    var o = c.querySelector('.hist-confirm');
    if (o) o.remove();
  });
}

function histAskDelete(card, sid, trigger) {
  histCloseConfirm();
  if (window.NucleaUI) window.NucleaUI.tip.hide();
  var ov = document.createElement('div');
  ov.className = 'hist-confirm';
  ov.setAttribute('role', 'alertdialog');
  ov.setAttribute('aria-label', 'Confirmar exclusão da conversa');
  var msg = document.createElement('span');
  msg.className = 'hist-confirm-msg';
  msg.textContent = 'Excluir esta conversa?';
  var row = document.createElement('div');
  row.className = 'hist-confirm-actions';
  var cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'hist-confirm-btn';
  cancel.textContent = 'Cancelar';
  var ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'hist-confirm-btn hist-confirm-btn--danger';
  ok.textContent = 'Excluir';
  function close() { histCloseConfirm(); if (trigger && trigger.isConnected) trigger.focus(); }
  cancel.onclick = function(e) { e.stopPropagation(); close(); };
  ok.onclick = function(e) { e.stopPropagation(); deleteSession(sid); };
  ov.onclick = function(e) { e.stopPropagation(); };
  ov.onkeydown = function(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  row.appendChild(cancel);
  row.appendChild(ok);
  ov.appendChild(msg);
  ov.appendChild(row);
  card.appendChild(ov);
  card.classList.add('is-confirming');
  cancel.focus();
}

// Clicar fora de uma confirmação aberta a fecha.
document.addEventListener('click', function(e) {
  if (e.target.closest && e.target.closest('.hist-confirm')) return;
  histCloseConfirm();
});

// Atalho "/": foca a busca quando a aba Histórico está aberta (ignora quando já se está digitando em algum campo).
document.addEventListener('keydown', function(e) {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  var panel = document.getElementById('p-historico');
  if (!panel || !panel.classList.contains('on')) return;
  var t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
  var inp = document.getElementById('hist-search');
  if (!inp) return;
  e.preventDefault();
  inp.focus();
  inp.select();
});

function chatSessionTitle(hist) {
  for (var i = 0; i < hist.length; i++) {
    if (hist[i].role === 'user') {
      var c = hist[i].content;
      return c.slice(0, 40) + (c.length > 40 ? '…' : '');
    }
  }
  return 'Conversa';
}

function saveCurrentSession() {
  if (!S.chatHist.length || !S.currentSessionId) return;
  var idx = -1;
  for (var i = 0; i < S.chatSessions.length; i++) {
    if (S.chatSessions[i].id === S.currentSessionId) { idx = i; break; }
  }
  var sess = { id: S.currentSessionId, title: chatSessionTitle(S.chatHist), hist: S.chatHist.slice(), ts: Date.now() };
  if (idx >= 0) S.chatSessions[idx] = sess;
  else S.chatSessions.unshift(sess);
  if (S.chatSessions.length > 30) S.chatSessions = S.chatSessions.slice(0, 30);
  saveLS();
}

function loadSession(id) {
  saveCurrentSession();
  var sess = null;
  for (var i = 0; i < S.chatSessions.length; i++) {
    if (S.chatSessions[i].id === id) { sess = S.chatSessions[i]; break; }
  }
  if (!sess) return;
  S.currentSessionId = id;
  S.chatHist = sess.hist.slice();
  document.getElementById('chat-msgs').innerHTML = '';
  var col = document.getElementById('chat-col');
  col.classList.remove('empty');
  col.classList.add('has-msgs');
  document.getElementById('chat-in').placeholder = 'Manda uma mensagem...';
  for (var i = 0; i < sess.hist.length; i++) {
    var m = sess.hist[i];
    if (m.role === 'user') addMsgRaw('u', m.content);
    else addMsgRaw('a', m.content, m.tema, m.nivel);
  }
  go('chat', document.getElementById('n-chat'));
}

function deleteSession(id) {
  var newSessions = [];
  for (var i = 0; i < S.chatSessions.length; i++) {
    if (S.chatSessions[i].id !== id) newSessions.push(S.chatSessions[i]);
  }
  S.chatSessions = newSessions;
  if (S.currentSessionId === id) resetChatUI();
  var searchEl = document.getElementById('hist-search');
  renderHistorico(searchEl ? searchEl.value : '');
  saveLS();
  showToast('Conversa apagada.');
}

function clearAllChats() {
  S.chatSessions = [];
  S.currentSessionId = null;
  S.chatHist = [];
  resetChatUI();
  renderHistorico('');
  saveLS();
  showToast('Histórico limpo!');
}

