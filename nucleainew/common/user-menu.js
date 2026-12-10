// common/user-menu.js — NucleaAI
// Menu flutuante do usuário: abre ao clicar no perfil (rodapé da sidebar) ou em "Configurações"
// e leva direto para a seção escolhida (openCfgSection em pages/config/config.js).
(function () {
  'use strict';

  function svg(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  var ICON = {
    user:    svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
    ia:      svg('<path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'),
    mic:     svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>'),
    bot:     svg('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4"/><circle cx="12" cy="3.5" r="1"/><path d="M9 14h.01M15 14h.01"/>'),
    layers:  svg('<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'),
    palette: svg('<circle cx="13.5" cy="6.5" r="1"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="16.5" cy="11.5" r="1"/><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.9 1.5-1.8-.2-.9.3-1.7 1.3-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/>'),
    shield:  svg('<path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    logout:  svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>')
  };

  var ITEMS = [
    { id: 's-perfil', label: 'Perfil',                  icon: 'user' },
    { id: 's-api',    label: 'Inteligência artificial', icon: 'ia' },
    { id: 's-voz',    label: 'Voz do assistente',       icon: 'mic' },
    { id: 's-ia',     label: 'Personalidade da IA',     icon: 'bot' },
    { id: 's-fc',     label: 'Flashcards',              icon: 'layers' },
    { id: 's-ap',     label: 'Aparência',               icon: 'palette' },
    { id: 's-dados',  label: 'Dados e privacidade',     icon: 'shield' }
  ];

  // Valor atual de cada secao (lido dos selos que a tela de Configuracoes ja mantem atualizados).
  var BADGE = { 's-voz': 'badge-voz', 's-ia': 'badge-ia', 's-fc': 'badge-fc', 's-ap': 'badge-ap' };

  var menu = null;
  var isOpen = false;

  // Ancora do menu: o perfil no rodape (logado) ou, sem login, o botao "Configuracoes".
  function anchor() {
    var a = document.getElementById('sb-user');
    if (a && a.getClientRects().length) return a;
    return document.getElementById('n-config') || a;
  }

  function currentSection() {
    var panel = document.getElementById('p-config');
    if (!panel || !panel.classList.contains('on')) return '';
    var open = document.querySelector('.acc-item.open');
    return open ? open.id : '';
  }

  function userEmail() {
    try {
      var u = window.firebase && firebase.auth && firebase.auth().currentUser;
      return (u && !u.isAnonymous && u.email) || '';
    } catch (e) { return ''; }
  }

  function build() {
    if (!menu) {
      menu = document.createElement('div');
      menu.className = 'um';
      menu.id = 'user-menu';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', 'Menu do usuário');
      document.body.appendChild(menu);
      menu.addEventListener('click', onMenuClick);
      menu.addEventListener('keydown', onMenuKey);
    }

    var nameEl = document.getElementById('sb-un');
    var name = (nameEl && nameEl.textContent.trim()) || 'Usuário';
    var cur = currentSection();

    var list = '';
    for (var i = 0; i < ITEMS.length; i++) {
      var it = ITEMS[i];
      list += '<button type="button" role="menuitem" class="um-item' + (it.id === cur ? ' cur' : '') + '" data-sec="' + it.id + '">' +
                ICON[it.icon] + '<span>' + it.label + '</span>' +
                (BADGE[it.id] ? '<span class="um-val" data-badge="' + BADGE[it.id] + '"></span>' : '') + '</button>';
    }

    menu.innerHTML =
      '<div class="um-head" data-sec="s-perfil" title="Abrir perfil">' +
        '<div class="um-av" id="um-av"></div>' +
        '<div class="um-who"><div class="um-nm" id="um-nm"></div><div class="um-sub" id="um-sub"></div></div>' +
      '</div>' +
      '<div class="um-sep"></div>' +
      '<div class="um-list">' + list + '</div>' +
      '<div class="um-sep"></div>' +
      '<div class="um-list">' +
        '<button type="button" role="menuitem" class="um-item" data-act="logout">' + ICON.logout + '<span>Sair</span></button>' +
      '</div>';

    // Textos do usuário entram via textContent (nada de HTML vindo do campo de nome).
    var letter = name.charAt(0).toUpperCase();
    var av = document.getElementById('um-av');
    av.textContent = letter;
    if (typeof pfPaintAvatar === 'function') pfPaintAvatar(av, letter);
    document.getElementById('um-nm').textContent = name;
    document.getElementById('um-sub').textContent = userEmail() || 'Conta local';
    fillDynamic();
  }

  // Preenche o valor atual ao lado de cada item (Voz, Personalidade, Flashcards, Aparência).
  function fillDynamic() {
    if (!menu) return;
    menu.querySelectorAll('[data-badge]').forEach(function (el) {
      var src = document.getElementById(el.getAttribute('data-badge'));
      el.textContent = src ? src.textContent : '';
    });
  }

  // Desktop: abre ao lado da sidebar (sem cobri-la), subindo a partir do perfil.
  // Celular: a sidebar é uma gaveta, então o menu abre por cima do perfil, como antes.
  function place() {
    var a = anchor();
    if (!a || !menu) return;
    var r = a.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var w = menu.offsetWidth || 300;
    var left, bottom;
    if (vw > 640) {
      var sb = document.getElementById('sb');
      left = (sb ? sb.getBoundingClientRect().right : r.right) + 10;
      bottom = vh - r.bottom + 16;
    } else {
      left = r.left;
      bottom = vh - r.top + 8;
    }
    bottom = Math.max(16, bottom);
    left = Math.max(8, Math.min(left, vw - w - 8));
    menu.style.left = left + 'px';
    menu.style.top = 'auto';
    menu.style.bottom = bottom + 'px';
    menu.style.maxHeight = Math.max(160, vh - bottom - 12) + 'px';
  }

  function open() {
    build();
    place();
    menu.classList.add('on');
    isOpen = true;
    var a = anchor();
    if (a) a.setAttribute('aria-expanded', 'true');
  }

  function close(returnFocus) {
    if (!menu) return;
    menu.classList.remove('on');
    isOpen = false;
    var a = anchor();
    if (a) {
      a.setAttribute('aria-expanded', 'false');
      if (returnFocus) a.focus();
    }
  }

  function onMenuClick(e) {
    var btn = e.target.closest ? e.target.closest('[data-sec], [data-act]') : null;
    if (!btn) return;
    if (btn.getAttribute('data-act') === 'logout') {
      close();
      if (typeof authLogout === 'function') authLogout();
      else if (typeof showToast === 'function') showToast('Até logo! 👋', 'ok');
      return;
    }
    var sec = btn.getAttribute('data-sec');
    close();
    if (typeof closeMobSb === 'function') closeMobSb();
    if (typeof openCfgSection === 'function') openCfgSection(sec);
  }

  function onMenuKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var items = Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"]'));
    if (!items.length) return;
    var i = items.indexOf(document.activeElement);
    i = (e.key === 'ArrowDown') ? (i + 1) % items.length : (i <= 0 ? items.length - 1 : i - 1);
    items[i].focus();
    e.preventDefault();
  }

  // true quando a tela de Configuracoes ja esta aberta (painel #p-config ativo).
  function configAberta() {
    var panel = document.getElementById('p-config');
    return !!(panel && panel.classList.contains('on'));
  }

  window.toggleUserMenu = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (isOpen) { close(); return; }
    // Clicar em "Configuracoes" estando ja nelas nao deve abrir o painelzinho.
    var t = e && e.target;
    var noBotaoConfig = !!(t && t.closest && t.closest('#n-config'));
    if (noBotaoConfig && configAberta()) return;
    open();
  };

  // Fecha ao clicar fora, com Esc ou ao redimensionar a janela.
  document.addEventListener('click', function (e) {
    if (!isOpen) return;
    if (menu && menu.contains(e.target)) return;
    if (e.target.closest && e.target.closest('#sb-user, #n-config')) return;
    close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) { close(true); return; }
    // Teclado no perfil: Enter / Espaço abrem o menu e levam o foco para o primeiro item.
    var a = anchor();
    if (a && document.activeElement === a && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      if (!isOpen) open();
      var first = menu && menu.querySelector('[role="menuitem"]');
      if (first) first.focus();
    }
  });
  window.addEventListener('resize', function () { if (isOpen) place(); });
})();
