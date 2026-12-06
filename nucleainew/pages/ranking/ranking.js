// pages/ranking/ranking.js — NucleaAI
// Top 10 por XP. Cada usuário publica o próprio resumo público em ranking/{uid} (Firestore):
//   { uid, name, avatar, xp, level, updatedAt }   — sem e-mail nem dados privados.
// O XP vem das conquistas (achXP/achLevel em conquistas.js). Visitantes (anônimos) só olham, não entram na lista.
(function () {
  'use strict';

  var TOP_N = 10;

  // Emblema por nível (ícones de conquistas.js) e cor por faixa de nível.
  var BADGE_ICON = ['bulb', 'layers', 'check', 'bolt', 'flame', 'target', 'medal', 'star', 'trophy', 'crown'];
  var TIERS = [
    { max: 2,  color: '#cd7f32', nome: 'Bronze'   },
    { max: 4,  color: '#c0c8d4', nome: 'Prata'    },
    { max: 6,  color: '#f5c542', nome: 'Ouro'     },
    { max: 8,  color: '#2dd4bf', nome: 'Platina'  },
    { max: 10, color: '#c084fc', nome: 'Diamante' }
  ];
  var POS_COLOR = ['#f5c542', '#c0c8d4', '#cd7f32'];

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Foto vinda de outro usuário: só aceita imagem em data: ou https.
  function safeImg(u) {
    return (typeof u === 'string' && /^(data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+|https:\/\/[^\s"'<>]+)$/.test(u)) ? u : '';
  }
  // Avatar de conquista é publicado como "preset:<id>" e desenhado aqui (achAvatarUri, em conquistas.js).
  // Id desconhecido devolve '' e cai na inicial do nome.
  function avatarSrcOf(u) {
    var a = u.avatar;
    if (typeof a === 'string' && a.indexOf('preset:') === 0) {
      return typeof achAvatarUri === 'function' ? achAvatarUri(a.slice(7)) : '';
    }
    return safeImg(a);
  }

  function lvlNum(l) { l = parseInt(l, 10) || 1; return Math.max(1, Math.min(10, l)); }
  function tierOf(l) {
    for (var i = 0; i < TIERS.length; i++) if (l <= TIERS[i].max) return TIERS[i];
    return TIERS[TIERS.length - 1];
  }
  function lvlName(l) {
    try { return ACH_LEVELS[l - 1].nome; } catch (e) { return 'Nível ' + l; }
  }
  function badgeSvg(l) {
    return typeof achIcon === 'function' ? achIcon(BADGE_ICON[l - 1]) : '';
  }

  /* ── Peças visuais ───────────────────────────────────────── */
  function avatarHtml(u, size) {
    var l = lvlNum(u.level), t = tierOf(l), src = avatarSrcOf(u);
    var letter = String(u.name || 'U').trim().charAt(0).toUpperCase() || 'U';
    var inner = src ? '<img src="' + esc(src) + '" alt="">' : '<span>' + esc(letter) + '</span>';
    return '<span class="rk-av" style="--c:' + t.color + ';--sz:' + size + 'px" title="' + esc(t.nome + ' · ' + lvlName(l)) + '">' +
      '<span class="rk-av-img">' + inner + '</span>' +
      '<span class="rk-av-badge">' + badgeSvg(l) + '</span></span>';
  }
  // Emblema ao lado do nome: ícone + nome do nível (ou só o ícone, no pódio).
  function chipHtml(level, iconOnly) {
    var l = lvlNum(level), t = tierOf(l);
    return '<span class="rk-chip" style="--c:' + t.color + '" title="' + esc(t.nome + ' · Nível ' + l) + '">' +
      badgeSvg(l) + (iconOnly ? '' : '<span class="rk-chip-t">' + esc(lvlName(l)) + '</span>') + '</span>';
  }

  /* ── Firebase / dados do usuário atual ───────────────────── */
  function ready() {
    try { return !!(window.firebase && firebase.apps && firebase.apps.length && firebase.auth().currentUser); }
    catch (e) { return false; }
  }
  function currentUser() { return ready() ? firebase.auth().currentUser : null; }

  function myData() {
    var u = currentUser();
    var xp = typeof achXP === 'function' ? achXP() : 0;
    var lvl = typeof achLevel === 'function' ? achLevel(xp).lvl : 1;
    var name = '', av = '';
    try { name = localStorage.getItem('fl_username') || ''; } catch (e) {}
    if (!name || name === 'Usuário') name = (u && u.displayName) || 'Usuário';
    var preset = typeof pfActiveAvatarPreset === 'function' ? pfActiveAvatarPreset() : '';
    if (preset) {
      av = 'preset:' + preset; // avatar desbloqueado por conquista
    } else {
      try { av = localStorage.getItem('fl_avatar') || ''; } catch (e) {}
      if (!av || av.length > 80000) av = (u && u.photoURL) || '';
    }
    return { uid: u ? u.uid : '', name: name.trim().slice(0, 40), avatar: av, xp: xp, level: lvl };
  }

  /* ── Publicar o próprio XP ───────────────────────────────── */
  var _sig = '', _timer = null;

  function publishNow(force) {
    var u = currentUser();
    if (!u || u.isAnonymous) return Promise.resolve();
    // Só publica depois que os dados da conta foram carregados (evita enviar XP 0 de um navegador novo).
    if (!window._nucleaiCloudReady) return Promise.resolve();
    var d = myData();
    var sig = [d.uid, d.name, d.xp, d.level, d.avatar.length, d.avatar.slice(-24)].join('|');
    if (!force && sig === _sig) return Promise.resolve();
    d.updatedAt = Date.now();
    return firebase.firestore().collection('ranking').doc(d.uid).set(d, { merge: true })
      .then(function () { _sig = sig; })
      .catch(function (e) { console.warn('[Ranking] publicar:', e); });
  }

  // Chamada de qualquer lugar (conquistas, sync da nuvem): espera um pouco e só envia se algo mudou.
  window.rankPublish = function (force) {
    clearTimeout(_timer);
    _timer = setTimeout(function () { publishNow(force); }, 800);
  };

  /* ── Desenhar a tela ─────────────────────────────────────── */
  function setStatus(msg, isErr) {
    var el = $('rk-status');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('err', !!isErr);
  }

  function podiumItem(u, pos) {
    var l = lvlNum(u.level), t = tierOf(l);
    var size = pos === 1 ? 84 : 66;
    var crown = pos === 1 ? '<span class="rk-crown">' + badgeSvg(10) + '</span>' : '';
    // .rk-pod-who é a pessoa (coroa, foto, nome, XP): ao passar o mouse ela vem para a frente; o degrau fica no lugar.
    return '<div class="rk-pod p' + pos + '" tabindex="0" style="--pc:' + POS_COLOR[pos - 1] + ';--c:' + t.color + '">' +
      '<div class="rk-pod-who">' +
        crown +
        avatarHtml(u, size) +
        '<div class="rk-pod-nm"><span class="rk-pod-name">' + esc(u.name) + '</span>' + chipHtml(l, true) + '</div>' +
        '<div class="rk-pod-lvl">' + esc(lvlName(l)) + '</div>' +
        '<div class="rk-pod-xp">' + u.xp + ' XP</div>' +
      '</div>' +
      '<div class="rk-pod-base">' + pos + '</div>' +
    '</div>';
  }

  function rowItem(u, pos, isMe, idx) {
    var l = lvlNum(u.level), t = tierOf(l);
    return '<li class="rk-row' + (isMe ? ' is-me' : '') + '" style="--c:' + t.color + ';animation-delay:' + (idx * 45) + 'ms">' +
      '<span class="rk-pos">' + pos + '</span>' +
      avatarHtml(u, 44) +
      '<div class="rk-row-info"><div class="rk-row-name">' + esc(u.name) + chipHtml(l, false) + '</div>' +
      '<div class="rk-row-lvl">Nível ' + l + ' · ' + esc(t.nome) + '</div></div>' +
      '<span class="rk-xp">' + u.xp + ' XP</span>' +
    '</li>';
  }

  function renderMe(rows) {
    var el = $('rk-me');
    if (!el) return;
    var u = currentUser();
    if (!u) { el.classList.remove('on'); return; }
    var d = myData();
    var msg = '';
    if (u.isAnonymous) {
      msg = 'Você está como visitante. Crie uma conta para aparecer no ranking.';
    } else {
      var idx = -1;
      for (var i = 0; i < rows.length; i++) if (rows[i].uid === d.uid) { idx = i; break; }
      if (idx >= 0) msg = 'Você está em ' + (idx + 1) + 'º lugar. Continue assim!';
      else if (d.xp <= 0) msg = 'Desbloqueie sua primeira conquista para entrar no ranking.';
      else if (rows.length >= TOP_N) msg = 'Faltam ' + Math.max(1, rows[TOP_N - 1].xp - d.xp + 1) + ' XP para entrar no top ' + TOP_N + '.';
      else msg = 'Seu XP já conta para o ranking.';
    }
    el.innerHTML = avatarHtml(d, 48) +
      '<div class="rk-me-info"><div class="rk-me-name">' + esc(d.name) + chipHtml(d.level, false) + '</div>' +
      '<div class="rk-me-msg">' + esc(msg) + '</div></div>' +
      '<span class="rk-me-xp">' + d.xp + ' XP</span>';
    el.classList.add('on');
  }

  function paint(rows) {
    var pod = $('rk-podium'), list = $('rk-list');
    var myUid = (currentUser() || {}).uid;

    // Pódio: 2º, 1º, 3º (o 1º fica no meio e mais alto).
    var order = [1, 0, 2], ph = '';
    order.forEach(function (i) { if (rows[i]) ph += podiumItem(rows[i], i + 1); });
    pod.innerHTML = ph;
    pod.classList.toggle('on', !!ph);

    var lh = '';
    rows.slice(3).forEach(function (u, i) { lh += rowItem(u, i + 4, u.uid === myUid, i); });
    list.innerHTML = lh;

    renderMe(rows);
    setStatus(rows.length ? '' : 'Ninguém pontuou ainda. Desbloqueie conquistas para ser o primeiro!');
  }

  var _tries = 0;
  window.renderRanking = function () {
    if (!ready()) {
      // O Firebase carrega em segundo plano: tenta de novo por alguns segundos.
      if (_tries++ < 20) { setStatus('Conectando…'); setTimeout(window.renderRanking, 600); }
      else setStatus('Entre na sua conta para ver o ranking.', true);
      return;
    }
    _tries = 0;
    setStatus('Carregando ranking…');
    publishNow(true).then(function () {
      return firebase.firestore().collection('ranking').orderBy('xp', 'desc').limit(TOP_N).get();
    }).then(function (snap) {
      var rows = [];
      snap.forEach(function (doc) {
        var d = doc.data() || {};
        if ((d.xp || 0) > 0) rows.push({ uid: d.uid || doc.id, name: d.name || 'Usuário', avatar: d.avatar || '', xp: d.xp | 0, level: d.level });
      });
      paint(rows);
    }).catch(function (e) {
      console.warn('[Ranking] carregar:', e);
      var denied = e && e.code === 'permission-denied';
      setStatus(denied
        ? 'Sem permissão para ler o ranking. Falta liberar a coleção "ranking" nas regras do Firestore.'
        : 'Não foi possível carregar o ranking agora. Tente de novo.', true);
    });
  };
})();
