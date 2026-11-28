// pages/config/perfil.js — NucleaAI
// Seção "Perfil" (nome, foto, email, senha) e seletor de tema por cartões.
// Usa o Firebase Auth carregado por common/auth.js; sem login, nome e foto ficam só neste navegador.
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function toast(msg, type) { if (typeof showToast === 'function') showToast(msg, type || 'ok'); }

  function fbUser() {
    try { return (window.firebase && firebase.auth && firebase.auth().currentUser) || null; } catch (e) { return null; }
  }
  function isReal(u) { return !!(u && !u.isAnonymous); }
  function hasPasswordProvider(u) {
    return !!(u && (u.providerData || []).some(function (p) { return p && p.providerId === 'password'; }));
  }
  function profileDoc(uid) {
    return firebase.firestore().collection('users').doc(uid).collection('profile').doc('info');
  }
  function localName() {
    try { return localStorage.getItem('fl_username') || 'Usuário'; } catch (e) { return 'Usuário'; }
  }

  /* ── Avatar ─────────────────────────────────────────────── */
  function avatarSrc() {
    var s = '';
    try { s = localStorage.getItem('fl_avatar') || ''; } catch (e) {}
    if (s) return s;
    var u = fbUser();
    return (u && u.photoURL) || '';
  }
  function initial() {
    var el = $('sb-un');
    var n = (el && el.textContent.trim()) || ($('usr-nm') && $('usr-nm').value.trim()) || 'U';
    return n.charAt(0).toUpperCase();
  }

  // Pinta um elemento como avatar: foto (se houver) ou a inicial do nome.
  window.pfPaintAvatar = function (el, letter) {
    if (!el) return;
    var src = avatarSrc();
    if (src) {
      el.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
      el.textContent = '';
    } else {
      el.style.backgroundImage = '';
      el.textContent = letter || initial();
    }
  };

  function paintAll() {
    var letter = initial();
    window.pfPaintAvatar($('sb-av'), letter);
    window.pfPaintAvatar($('pf-av'), letter);
    if ($('um-av')) window.pfPaintAvatar($('um-av'), letter);
    var rm = $('pf-photo-rm');
    var hasLocal = false;
    try { hasLocal = !!localStorage.getItem('fl_avatar'); } catch (e) {}
    if (rm) rm.style.display = hasLocal ? '' : 'none';
  }

  function syncAvatarCloud(dataUrl) {
    var u = fbUser();
    if (!isReal(u)) return;
    try {
      var val = dataUrl || firebase.firestore.FieldValue.delete();
      profileDoc(u.uid).set({ photoData: val }, { merge: true }).catch(function () {});
    } catch (e) {}
  }

  var _cloudFor = null;
  function loadCloudAvatar(u) {
    if (_cloudFor === u.uid) return;
    _cloudFor = u.uid;
    try {
      profileDoc(u.uid).get().then(function (snap) {
        var d = snap.exists ? snap.data() : null;
        if (d && d.photoData) {
          try { localStorage.setItem('fl_avatar', d.photoData); } catch (e) {}
          paintAll();
        }
      }).catch(function () {});
    } catch (e) {}
  }

  window.pfPickPhoto = function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Escolha um arquivo de imagem.', 'err'); return; }
    if (file.size > 8 * 1024 * 1024) { toast('Imagem muito grande (máximo 8 MB).', 'err'); return; }
    var rd = new FileReader();
    rd.onload = function () {
      var img = new Image();
      img.onload = function () {
        // Recorta o quadrado central e reduz para 192px: leve o bastante para salvar no navegador e na nuvem.
        var size = 192;
        var c = document.createElement('canvas');
        c.width = size; c.height = size;
        var s = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        var data = c.toDataURL('image/jpeg', 0.85);
        try { localStorage.setItem('fl_avatar', data); }
        catch (err) { toast('Não foi possível salvar a foto.', 'err'); return; }
        paintAll();
        syncAvatarCloud(data);
        toast('Foto atualizada!');
      };
      img.onerror = function () { toast('Não consegui ler essa imagem.', 'err'); };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  };

  window.pfRemovePhoto = function () {
    try { localStorage.removeItem('fl_avatar'); } catch (e) {}
    paintAll();
    syncAvatarCloud(null);
    toast('Foto removida.');
  };

  /* ── Nome ───────────────────────────────────────────────── */
  function applyUserName(n) {
    var sb = $('sb-un'); if (sb) sb.textContent = n;
    var g = $('chat-greeting');
    if (g) {
      var h = new Date().getHours();
      g.textContent = (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + ', ' + n + '!';
    }
    paintAll();
  }

  window.pfSaveName = function () {
    var inp = $('usr-nm');
    var n = ((inp && inp.value) || '').trim().slice(0, 40);
    if (!n) { toast('Digite um nome.', 'err'); return; }
    if (inp) inp.value = n;
    try { localStorage.setItem('fl_username', n); } catch (e) {}
    applyUserName(n);
    var u = fbUser();
    if (isReal(u)) u.updateProfile({ displayName: n }).catch(function () {});
    if (typeof saveLS === 'function') saveLS(); // com login, isso também sincroniza o nome na nuvem
    toast('Nome atualizado!');
  };

  /* ── Email e senha (só contas reais) ────────────────────── */
  window.pfAuth = function () {
    var u = fbUser();
    if (typeof openAuthModal === 'function') openAuthModal(u && u.isAnonymous ? 'register' : 'login');
    else toast('O login ainda está carregando. Tente de novo em instantes.', 'err');
  };

  function authError(e, fallback) {
    var c = (e && e.code) || '';
    if (c === 'auth/requires-recent-login') return 'Por segurança, saia e entre de novo na conta para fazer essa alteração.';
    if (c === 'auth/wrong-password' || c === 'auth/invalid-credential' || c === 'auth/invalid-login-credentials') return 'Senha atual incorreta.';
    if (c === 'auth/weak-password') return 'A nova senha precisa ter pelo menos 6 caracteres.';
    if (c === 'auth/email-already-in-use') return 'Esse email já está em uso por outra conta.';
    if (c === 'auth/invalid-email') return 'Email inválido.';
    if (c === 'auth/too-many-requests') return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    if (c === 'auth/network-request-failed') return 'Sem conexão. Verifique sua internet.';
    return fallback || (e && e.message) || 'Algo deu errado. Tente de novo.';
  }

  window.pfSaveEmail = function () {
    var u = fbUser();
    if (!isReal(u)) { window.pfAuth(); return; }
    var em = $('pf-email');
    var v = ((em && em.value) || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) { toast('Digite um email válido.', 'err'); return; }
    if (v.toLowerCase() === (u.email || '').toLowerCase()) { toast('Esse já é o seu email.'); return; }
    // O novo email só passa a valer depois que o usuário confirmar pelo link enviado.
    var p = u.verifyBeforeUpdateEmail ? u.verifyBeforeUpdateEmail(v) : u.updateEmail(v);
    p.then(function () {
      toast(u.verifyBeforeUpdateEmail ? 'Enviamos um link de confirmação para ' + v : 'Email atualizado!');
    }).catch(function (e) { toast(authError(e), 'err'); });
  };

  window.pfSavePass = function () {
    var u = fbUser();
    if (!isReal(u) || !hasPasswordProvider(u)) { window.pfAuth(); return; }
    var cur = ($('pf-pass-cur') || {}).value || '';
    var nw = ($('pf-pass-new') || {}).value || '';
    if (!cur || !nw) { toast('Preencha a senha atual e a nova.', 'err'); return; }
    if (nw.length < 6) { toast('A nova senha precisa ter pelo menos 6 caracteres.', 'err'); return; }
    if (nw === cur) { toast('A nova senha precisa ser diferente da atual.', 'err'); return; }
    var cred = firebase.auth.EmailAuthProvider.credential(u.email, cur);
    u.reauthenticateWithCredential(cred).then(function () {
      return u.updatePassword(nw);
    }).then(function () {
      if ($('pf-pass-cur')) $('pf-pass-cur').value = '';
      if ($('pf-pass-new')) $('pf-pass-new').value = '';
      toast('Senha alterada!');
    }).catch(function (e) { toast(authError(e), 'err'); });
  };

  window.pfResetPass = function () {
    var u = fbUser();
    if (!isReal(u) || !u.email) { window.pfAuth(); return; }
    firebase.auth().sendPasswordResetEmail(u.email).then(function () {
      toast('Enviamos um link para ' + u.email);
    }).catch(function (e) { toast(authError(e), 'err'); });
  };

  /* ── Estado da seção Perfil conforme o login ────────────── */
  window.refreshProfileUI = function (user) {
    if (user === undefined) user = fbUser();
    var logged = !!user, anon = !!(user && user.isAnonymous);
    var real = logged && !anon;
    var hasPass = real && hasPasswordProvider(user);
    if (!logged) _cloudFor = null;

    var sec = $('s-perfil');
    if (sec) {
      sec.classList.toggle('pf-guest', !real);
      sec.classList.toggle('pf-nopass', real && !hasPass);

      var nm = $('usr-nm');
      if (nm && document.activeElement !== nm) nm.value = (real && user.displayName) || localName();
      var em = $('pf-email');
      if (em) { em.value = real ? (user.email || '') : ''; em.readOnly = real && !hasPass; }
      var txt = $('pf-note-txt');
      if (txt) txt.textContent = anon
        ? 'Você está como visitante. Crie uma conta para editar email e senha.'
        : 'Entre na sua conta para editar email e senha.';
      var btn = $('pf-note-btn');
      if (btn) btn.textContent = anon ? 'Criar conta' : 'Entrar';
    }
    paintAll();
    if (real) loadCloudAvatar(user);
  };

  /* ── Tema: cartões Claro / Escuro ───────────────────────── */
  function syncThemeCards() {
    var light = document.body.classList.contains('light');
    document.querySelectorAll('.theme-card').forEach(function (b) {
      var on = (b.getAttribute('data-theme') === 'light') === light;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  window.setTheme = function (mode) {
    var wantLight = mode === 'light';
    if (document.body.classList.contains('light') !== wantLight && typeof toggleTheme === 'function') toggleTheme();
    syncThemeCards();
  };

  // Mantém os cartões certos mesmo quando o tema muda por outro caminho (menu do perfil, carregamento da nuvem).
  new MutationObserver(syncThemeCards).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('nucleai:pages-loaded', function () {
    syncThemeCards();
    window.refreshProfileUI();
  });
})();
