// pages\voz\voz.js — NucleaAI
// Modo de voz integrado ao chat (estilo ChatGPT).
// Fluxo: botão de voz na barra do chat -> abre #voz-ov -> ouve -> responde falando -> volta a ouvir.
// As falas e as respostas entram no MESMO histórico do chat (S.chatHist / sessão atual).

// ── Motor camb.ai (opcional) ─────────────────────────────────────
async function falarCambAI(texto, tok) {
  var key     = S.elConfig.key;
  var voiceId = parseInt(S.elConfig.voiceId) || 147320;
  var lang    = S.elConfig.lang || 2;
  var headers = { 'Content-Type': 'application/json', 'x-api-key': key };
  var createRes = await fetch('https://client.camb.ai/apis/tts', {
    method: 'POST', headers: headers,
    body: JSON.stringify({ text: texto, voice_id: voiceId, language: lang })
  });
  if (!createRes.ok) {
    var errBody = {}; try { errBody = await createRes.json(); } catch(e) {}
    throw new Error('camb.ai ' + createRes.status + ': ' + (errBody.message || errBody.detail || 'Verifique sua chave'));
  }
  var createData = await createRes.json();
  var taskId = createData.task_id;
  if (!taskId) throw new Error('camb.ai: task_id não retornado');
  var runId = null;
  for (var t = 0; t < 60; t++) {
    await new Promise(function(r) { setTimeout(r, 2000); });
    if (tok !== VOZ.tok) return; // conversa encerrada ou interrompida
    var statusRes = await fetch('https://client.camb.ai/apis/tts/' + taskId, { method: 'GET', headers: headers });
    if (!statusRes.ok) throw new Error('camb.ai: falha ao verificar status (' + statusRes.status + ')');
    var statusData = await statusRes.json();
    if (statusData.status === 'SUCCESS') { runId = statusData.run_id; break; }
    else if (statusData.status === 'FAILED') throw new Error('camb.ai: geração de áudio falhou');
  }
  if (!runId) throw new Error('camb.ai: timeout aguardando geração de áudio');
  var audioRes = await fetch('https://client.camb.ai/apis/tts-result/' + runId, { method: 'GET', headers: { 'x-api-key': key } });
  if (!audioRes.ok) throw new Error('camb.ai: falha ao baixar áudio (' + audioRes.status + ')');
  var audioBlob = await audioRes.blob();
  if (tok !== VOZ.tok) return;
  var audioUrl  = URL.createObjectURL(audioBlob);
  var audio     = new Audio();
  return new Promise(function(resolve, reject) {
    var feito = false;
    function fim(erro) {
      if (feito) return; feito = true;
      URL.revokeObjectURL(audioUrl);
      if (VOZ.audio === audio) VOZ.audio = null;
      if (VOZ.aoCalar === calar) VOZ.aoCalar = null;
      erro ? reject(erro) : resolve();
    }
    function calar() { fim(); }
    VOZ.audio = audio; VOZ.aoCalar = calar;
    audio.oncanplaythrough = function() { if (tok === VOZ.tok) vozUI('falando', ''); };
    audio.onended = function() { fim(); };
    audio.onerror = function() { fim(new Error('Falha ao reproduzir áudio do camb.ai')); };
    audio.src = audioUrl; audio.load(); audio.play().catch(function(e) { fim(e); });
  });
}

// ── Estado ───────────────────────────────────────────────────────
var VOZ = {
  rec: null, synth: window.speechSynthesis,
  ativo: false,      // modo de voz aberto
  ouvindo: false, falando: false, pensando: false,
  mudo: false,       // microfone desligado pelo usuário (ou por erro/silêncio)
  vazios: 0,         // silêncios seguidos sem fala
  tok: 0,            // muda a cada abrir/fechar/interromper: invalida fluxos assíncronos antigos
  timer: 0, audio: null, aoCalar: null
};

function vozEl(id) { return document.getElementById(id); }
function vozSuporta() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function vozLang() {
  var i = S.aiConfig && S.aiConfig.idioma;
  return i === 'en' ? 'en-US' : i === 'es' ? 'es-ES' : 'pt-BR';
}

// ── Abrir / fechar ───────────────────────────────────────────────
function vozAbrir() {
  if (VOZ.ativo) return;
  var ov = vozEl('voz-ov');
  if (!ov) return;
  if (!vozSuporta()) { showToast('Seu navegador não suporta voz. Use Chrome ou Edge.', 'err'); return; }
  VOZ.ativo = true; VOZ.mudo = false; VOZ.vazios = 0; VOZ.tok++;
  if (!S.currentSessionId) S.currentSessionId = 'sess_' + Date.now();
  vozEl('voz-transcript').textContent = '';
  vozEl('voz-response').textContent = '';
  if (typeof updateEngineBadge === 'function') updateEngineBadge();
  ov.classList.add('on');
  ov.setAttribute('aria-hidden', 'false');
  vozUI('idle', 'Iniciando...');
  vozEscutar();
}

// Também é chamada por go() ao trocar de aba.
function vozStop() {
  var estava = VOZ.ativo;
  VOZ.ativo = false; VOZ.tok++;
  clearTimeout(VOZ.timer);
  vozCalar();
  if (VOZ.rec) { try { VOZ.rec.abort(); } catch(e) {} }
  VOZ.ouvindo = false; VOZ.pensando = false;
  var ov = vozEl('voz-ov');
  if (ov) { ov.classList.remove('on'); ov.setAttribute('aria-hidden', 'true'); }
  if (estava) {
    vozUI('idle', '');
    saveCurrentSession();
    ['av-idle', 'av-falando', 'av-idle-lt', 'av-falando-lt'].forEach(function(id) {
      var v = vozEl(id); if (v) v.pause();
    });
  }
}

// Para qualquer fala em andamento (voz do navegador ou camb.ai).
function vozCalar() {
  try { VOZ.synth.cancel(); } catch(e) {}
  if (VOZ.audio) { try { VOZ.audio.pause(); } catch(e) {} VOZ.audio = null; }
  if (VOZ.aoCalar) { var f = VOZ.aoCalar; VOZ.aoCalar = null; f(); }
  VOZ.falando = false;
}

// ── Botão principal (microfone) ──────────────────────────────────
function vozMic() {
  if (!VOZ.ativo || VOZ.pensando) return;
  if (VOZ.falando) {                      // interromper a resposta e falar
    VOZ.tok++; vozCalar();
    VOZ.mudo = false; VOZ.vazios = 0;
    vozUI('idle', 'Pode falar...');
    vozEscutar();
    return;
  }
  if (VOZ.ouvindo) {                      // silenciar o microfone
    VOZ.mudo = true;
    try { VOZ.rec.abort(); } catch(e) {}
    VOZ.ouvindo = false;
    vozEl('voz-transcript').textContent = '';
    vozUI('mudo', '');
    return;
  }
  VOZ.mudo = false; VOZ.vazios = 0;       // voltar a ouvir
  vozEscutar();
}

// ── Reconhecimento de voz ────────────────────────────────────────
function vozInit() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { vozUI('idle', 'Seu navegador não suporta voz. Use Chrome ou Edge.'); return false; }
  var r = new SR();
  r.lang = vozLang(); r.continuous = false; r.interimResults = true;
  r.onstart = function() { VOZ.ouvindo = true; if (VOZ.ativo) vozUI('ouvindo', ''); };
  r.onresult = function(e) {
    if (!VOZ.ativo) return;
    var interim = '', fin = '';
    for (var i = e.resultIndex; i < e.results.length; i++) {
      var t = e.results[i][0].transcript;
      e.results[i].isFinal ? (fin += t) : (interim += t);
    }
    var txt = (fin || interim).trim();
    vozEl('voz-transcript').textContent = txt ? '“' + txt + '”' : '';
    if (fin.trim()) { VOZ.ouvindo = false; VOZ.vazios = 0; vozResponder(fin.trim()); }
  };
  r.onerror = function(e) {
    VOZ.ouvindo = false;
    if (!VOZ.ativo) return;
    if (e.error === 'no-speech') { VOZ.vazios++; return; }
    if (e.error === 'aborted') return;
    VOZ.mudo = true;
    var msgs = {
      'not-allowed': 'Permissão do microfone negada.',
      'service-not-allowed': 'Permissão do microfone negada.',
      'audio-capture': 'Nenhum microfone encontrado.',
      'network': 'Erro de rede no reconhecimento de voz.'
    };
    vozUI('mudo', msgs[e.error] || 'Erro: ' + e.error);
  };
  r.onend = function() {
    VOZ.ouvindo = false;
    if (!VOZ.ativo || VOZ.mudo || VOZ.falando || VOZ.pensando) return;
    if (VOZ.vazios >= 3) { VOZ.mudo = true; vozUI('mudo', 'Pausado. Toque no microfone para continuar.'); return; }
    clearTimeout(VOZ.timer);
    VOZ.timer = setTimeout(vozEscutar, 250);   // modo "mãos livres": volta a ouvir sozinho
  };
  VOZ.rec = r;
  return true;
}

function vozEscutar() {
  if (!VOZ.ativo || VOZ.mudo || VOZ.ouvindo || VOZ.falando || VOZ.pensando) return;
  if (!VOZ.rec && !vozInit()) return;
  VOZ.rec.lang = vozLang();
  try { VOZ.rec.start(); }
  catch(e) { clearTimeout(VOZ.timer); VOZ.timer = setTimeout(vozEscutar, 350); } // ainda encerrando a escuta anterior
}

// ── Resposta: usa o mesmo histórico e a mesma sessão do chat ─────
function vozPrompt(texto) {
  var c = S.aiConfig;
  var tomMap = { formal:'Use linguagem formal e técnica.', didatico:'Use linguagem clara e didática.', amigavel:'Use linguagem amigável e descontraída.', socratico:'Guie o aluno com uma pergunta de volta.' };
  var idiomaInstr = c.idioma === 'en' ? 'Answer in English only.' : c.idioma === 'es' ? 'Responde SOLO en español.' : 'Responda SOMENTE em português do Brasil.';
  var hist = '';
  var slice = S.chatHist.slice(-9, -1); // últimas trocas, sem a fala atual
  for (var i = 0; i < slice.length; i++) {
    hist += (slice[i].role === 'user' ? 'Aluno' : c.nome) + ': ' + slice[i].content + '\n';
  }
  return 'Você é ' + c.nome + ', um assistente educacional por voz.\n' +
    'Responda em 1 a 3 frases curtas, como numa conversa falada. ' + idiomaInstr + '\n' +
    (tomMap[c.tom] || tomMap.didatico) + '\n' +
    (c.extra ? 'Instrução extra: ' + c.extra + '\n' : '') +
    'IMPORTANTE: Nunca use markdown, listas, emojis nem JSON. Só texto simples, pronto para ser falado.\n' +
    (hist ? 'Conversa até aqui:\n' + hist : '') +
    'Aluno: ' + texto;
}

function vozLimpar(resposta) {
  var t = String(resposta || '').trim();
  if (t.charAt(0) === '{' || t.indexOf('```json') === 0) {
    try { var j = JSON.parse(t.replace(/```json|```/g, '').trim()); if (j && j.resposta) t = String(j.resposta); } catch(e) {}
  }
  return t.replace(/```[\s\S]*?```/g, '')
          .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
          .replace(/[*_#`>]/g, '')
          .replace(/\s*\n+\s*/g, ' ')
          .trim();
}

async function vozResponder(texto) {
  var tok = VOZ.tok;
  var esc = (window.NucleaUI && window.NucleaUI.esc) ? window.NucleaUI.esc : function(s) { return s; };
  VOZ.pensando = true;
  vozUI('pensando', '');
  vozEl('voz-response').textContent = '';

  // A fala do usuário entra no chat como uma mensagem normal.
  if (!S.currentSessionId) S.currentSessionId = 'sess_' + Date.now();
  addMsg('u', esc(texto));
  S.chatHist.push({ role: 'user', content: texto });

  try {
    var secReply = (typeof achSecretReply === 'function') ? achSecretReply(texto) : null;
    var resposta;
    if (secReply) {
      await new Promise(function(r) { setTimeout(r, 600); }); // conquista secreta: resposta fixa, sem chamar a IA
      resposta = secReply;
    } else {
      resposta = await callAI(vozPrompt(texto));
    }
    var final = vozLimpar(resposta) || 'Desculpe, não consegui processar.';
    S.chatHist.push({ role: 'assistant', content: final });
    addMsg('a', esc(final));              // a resposta também fica no chat, mesmo se a voz for fechada
    saveCurrentSession();
    if (typeof achSecretHook === 'function') achSecretHook(texto, 'voz');
    achVozHook();
    achChatHook();
    if (tok !== VOZ.tok || !VOZ.ativo) return; // voz encerrada enquanto pensava: só registra no chat
    vozEl('voz-response').textContent = final;
    VOZ.pensando = false; VOZ.falando = true;
    await vozFalar(final, tok);
    if (tok !== VOZ.tok || !VOZ.ativo) return;
    VOZ.falando = false;
    vozUI('idle', '');
    vozEscutar();                         // continua a conversa sem precisar tocar de novo
  } catch(e) {
    if (tok !== VOZ.tok || !VOZ.ativo) { VOZ.pensando = false; return; }
    VOZ.pensando = false; VOZ.falando = false;
    vozUI('idle', 'Erro: ' + e.message);
    showToast(e.message, 'err');
    clearTimeout(VOZ.timer);
    VOZ.timer = setTimeout(vozEscutar, 1800);
  }
}

async function vozFalar(texto, tok) {
  if (S.elConfig.motor === 'cambai' && S.elConfig.key) {
    try { await falarCambAI(texto, tok); return; }
    catch(e) {
      if (tok !== VOZ.tok) return;
      showToast('camb.ai falhou, usando voz do navegador: ' + e.message, 'err');
    }
  }
  if (tok !== VOZ.tok) return;
  await vozFalarNavegador(texto, tok);
}

function vozFalarNavegador(texto, tok) {
  return new Promise(function(resolve) {
    var synth = VOZ.synth, guard = 0, feito = false;
    function fim() {
      if (feito) return; feito = true;
      clearTimeout(guard);
      if (VOZ.aoCalar === fim) VOZ.aoCalar = null;
      resolve();
    }
    VOZ.aoCalar = fim;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(texto);
    var lang = vozLang();
    u.lang = lang; u.rate = 1.0; u.pitch = 1.05;
    var vozes = synth.getVoices(), voz = null, i;
    for (i = 0; i < vozes.length; i++) { if (vozes[i].lang === lang) { voz = vozes[i]; break; } }
    if (!voz) for (i = 0; i < vozes.length; i++) { if (vozes[i].lang.indexOf(lang.slice(0, 2)) === 0) { voz = vozes[i]; break; } }
    if (voz) u.voice = voz;
    u.onstart = function() { if (tok === VOZ.tok) vozUI('falando', ''); };
    u.onend = fim; u.onerror = fim;
    guard = setTimeout(fim, texto.length * 150 + 6000); // evita travar se o navegador não disparar onend
    setTimeout(function() { if (tok === VOZ.tok) synth.speak(u); else fim(); }, 80);
  });
}

// ── Interface do modo de voz ─────────────────────────────────────
function vozUI(estado, statusTxt) {
  var padrao = {
    idle: 'Toque no microfone para falar', ouvindo: 'Ouvindo...',
    pensando: 'Pensando...', falando: 'Respondendo...', mudo: 'Microfone desligado'
  };
  var status = vozEl('voz-status');
  var waves  = vozEl('voz-waves');
  var avatar = vozEl('voz-avatar');
  var btn    = vozEl('voz-mic-btn');
  var lbl    = vozEl('voz-mic-label');
  if (status) status.textContent = statusTxt || padrao[estado] || '';
  ['ouvindo', 'pensando', 'falando', 'mudo'].forEach(function(s) {
    if (waves)  waves.classList.remove('voz-waves--' + s);
    if (avatar) avatar.classList.remove('voz-av--' + s);
    if (btn)    btn.classList.remove('voz-btn--' + s);
  });
  if (estado !== 'idle') {
    if (waves)  waves.classList.add('voz-waves--' + estado);
    if (avatar) avatar.classList.add('voz-av--' + estado);
    if (btn)    btn.classList.add('voz-btn--' + estado);
  }
  if (typeof applyAvatarVideo === 'function') applyAvatarVideo(estado === 'falando' ? 'falando' : 'idle');
  var labels = { idle: 'Falar', ouvindo: 'Silenciar', pensando: 'Aguarde', falando: 'Interromper', mudo: 'Falar' };
  if (lbl) lbl.textContent = labels[estado] || 'Falar';
}

// Esc encerra o modo de voz.
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && VOZ.ativo) vozStop();
});
