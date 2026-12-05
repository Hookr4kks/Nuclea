// pages/login/login.js — NucleaAI
// Tela de login: e-mail/senha, criar conta, Google, visitante e "esqueci a senha".
// Quando o Firebase confirma uma sessão, grava a marca 'nuclea_logged' e leva o usuário para o index.
(function () {
  'use strict';

  var FIREBASE_CONFIG = {
    apiKey: "AIzaSyCHnPz_bb92UoMBTcjegIGQ_GgY6FluRBk",
    authDomain: "nucleaai-30555.firebaseapp.com",
    projectId: "nucleaai-30555",
    storageBucket: "nucleaai-30555.firebasestorage.app",
    messagingSenderId: "809997459519",
    appId: "1:809997459519:web:392698d2eccfe3380e988a",
    measurementId: "G-HCPBQXEJJ3"
  };

  var FLAG = 'nuclea_logged';
  var APP_URL = 'index.html';

  var auth = null;
  var mode = 'login';
  var busy = false;
  var registering = false; // evita redirecionar antes de salvar o nome na criação de conta

  function $(id) { return document.getElementById(id); }

  /* ---------------- UI ---------------- */

  function setStatus(msg, ok) {
    var el = $('lg-status');
    el.textContent = msg || '';
    el.classList.toggle('ok', !!ok);
  }

  function setBusy(b) {
    busy = b;
    var els = document.querySelectorAll('.lg-box button, .lg-box input');
    for (var i = 0; i < els.length; i++) els[i].disabled = b;
    $('lg-submit').textContent = b ? 'Aguarde...' : (mode === 'register' ? 'Criar conta' : 'Entrar');
  }

  function setMode(m) {
    mode = m === 'register' ? 'register' : 'login';
    var reg = mode === 'register';
    $('tab-login').classList.toggle('on', !reg);
    $('tab-register').classList.toggle('on', reg);
    $('tab-login').setAttribute('aria-selected', String(!reg));
    $('tab-register').setAttribute('aria-selected', String(reg));
    $('lg-title').textContent = reg ? 'Crie sua conta' : 'Bem-vindo de volta';
    $('lg-sub').textContent = reg
      ? 'Salve seus estudos na nuvem e acesse de qualquer lugar.'
      : 'Entre com a sua conta para continuar.';
    $('lg-submit').textContent = reg ? 'Criar conta' : 'Entrar';
    $('lg-name-wrap').hidden = !reg;
    // Link do rodapé: mostra "Criar conta" no login e "Entrar" no cadastro
    if ($('sw-register')) $('sw-register').hidden = reg;
    if ($('sw-login')) $('sw-login').hidden = !reg;
    $('lg-forgot').parentNode.style.visibility = reg ? 'hidden' : 'visible';
    $('lg-pass').setAttribute('autocomplete', reg ? 'new-password' : 'current-password');
    setStatus('');
  }

  function friendlyError(e) {
    switch (e && e.code) {
      case 'auth/invalid-email':          return 'Esse e-mail não parece válido.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':     return 'E-mail ou senha incorretos.';
      case 'auth/email-already-in-use':   return 'Esse e-mail já tem uma conta. Use "Entrar".';
      case 'auth/weak-password':          return 'A senha precisa ter pelo menos 6 caracteres.';
      case 'auth/too-many-requests':      return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
      case 'auth/network-request-failed': return 'Sem conexão. Verifique sua internet.';
      case 'auth/operation-not-allowed':  return 'Esse método de login não está ativado no Firebase.';
      case 'auth/popup-blocked':          return 'O navegador bloqueou a janela do Google. Libere pop-ups e tente de novo.';
      default: return 'Algo deu errado. Tente novamente.';
    }
  }

  function fail(e) {
    if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) {
      setStatus('');
    } else {
      console.warn('[NucleaAI] login:', e);
      setStatus(friendlyError(e));
    }
    registering = false;
    setBusy(false);
  }

  function goApp() {
    try { localStorage.setItem(FLAG, '1'); } catch (e) {}
    location.replace(APP_URL);
  }

  function needAuth() {
    if (auth) return false;
    setStatus('Conectando... tente de novo em instantes.');
    return true;
  }

  /* ---------------- Ações ---------------- */

  function submit(ev) {
    ev.preventDefault();
    if (busy || needAuth()) return;

    var email = $('lg-email').value.trim();
    var pass = $('lg-pass').value;
    if (!email || !pass) { setStatus('Preencha e-mail e senha.'); return; }
    if (pass.length < 6) { setStatus('A senha precisa ter pelo menos 6 caracteres.'); return; }

    setStatus('');
    setBusy(true);

    if (mode === 'register') {
      var name = $('lg-name').value.trim();
      registering = true;
      auth.createUserWithEmailAndPassword(email, pass).then(function (cred) {
        if (name && cred.user) return cred.user.updateProfile({ displayName: name }).catch(function () {});
      }).then(goApp).catch(fail);
    } else {
      auth.signInWithEmailAndPassword(email, pass).then(goApp).catch(fail);
    }
  }

  function google() {
    if (busy || needAuth()) return;
    setStatus('');
    setBusy(true);
    var provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    auth.signInWithPopup(provider).then(goApp).catch(fail);
  }

  function guest() {
    if (busy || needAuth()) return;
    setStatus('');
    setBusy(true);
    auth.signInAnonymously().then(goApp).catch(fail);
  }

  function forgot() {
    if (busy || needAuth()) return;
    var email = $('lg-email').value.trim();
    if (!email) { setStatus('Digite seu e-mail acima e clique em "Esqueceu a senha?".'); $('lg-email').focus(); return; }
    setBusy(true);
    auth.sendPasswordResetEmail(email).then(function () {
      setBusy(false);
      setStatus('Enviamos um link de redefinição para ' + email + '.', true);
    }).catch(fail);
  }

  function toggleEye() {
    var input = $('lg-pass');
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    $('lg-eye').setAttribute('aria-pressed', String(show));
    $('lg-eye').setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
  }

  /* ---------------- Firebase ---------------- */

  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.onload = cb;
    s.onerror = function () { setStatus('Não foi possível carregar o login. Verifique sua conexão.'); };
    document.head.appendChild(s);
  }

  function initAppCheck() {
    var cfg = (typeof CONFIG !== 'undefined' && CONFIG) ? CONFIG : {};
    var siteKey = (cfg.FIREBASE_APP_CHECK_SITE_KEY || '').trim();
    if (!siteKey || !firebase.appCheck) return Promise.resolve();
    try {
      firebase.appCheck().activate(siteKey, true);
      return firebase.appCheck().getToken(!!cfg.FIREBASE_APP_CHECK_DEBUG_TOKEN).catch(function (e) {
        console.warn('[NucleaAI] Falha ao solicitar token App Check:', e);
      });
    } catch (e) {
      console.warn('[NucleaAI] App Check:', e);
      return Promise.resolve();
    }
  }

  function initFirebase() {
    firebase.initializeApp(FIREBASE_CONFIG);
    initAppCheck().then(function () {
      auth = firebase.auth();
      // Já tem sessão ativa? Vai direto para o app.
      auth.onAuthStateChanged(function (user) {
        if (user && !registering) goApp();
      });
    });
  }

  function prepareDebugToken() {
    var cfg = (typeof CONFIG !== 'undefined' && CONFIG) ? CONFIG : {};
    if (!cfg.FIREBASE_APP_CHECK_DEBUG_TOKEN) return;
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = cfg.FIREBASE_APP_CHECK_DEBUG_TOKEN === true
      ? true
      : String(cfg.FIREBASE_APP_CHECK_DEBUG_TOKEN);
  }

  /* ---------------- Boot ---------------- */

  $('lg-form').addEventListener('submit', submit);
  $('tab-login').addEventListener('click', function () { setMode('login'); });
  $('tab-register').addEventListener('click', function () { setMode('register'); });
  $('lg-google').addEventListener('click', google);
  $('lg-guest').addEventListener('click', guest);
  $('lg-forgot').addEventListener('click', forgot);
  $('lg-eye').addEventListener('click', toggleEye);

  prepareDebugToken();
  var BASE = 'https://www.gstatic.com/firebasejs/9.23.0/';
  loadScript(BASE + 'firebase-app-compat.js', function () {
    loadScript(BASE + 'firebase-app-check-compat.js', function () {
      loadScript(BASE + 'firebase-auth-compat.js', initFirebase);
    });
  });
})();
