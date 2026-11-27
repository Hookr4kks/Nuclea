<!-- CHAT -->
<div class="panel panel-chat on" id="p-chat">
  <div class="chat-col empty" id="chat-col">
    <img class="chat-logo" id="chat-logo" src="icons/nuclea-symbol.svg" alt="Nuclea" draggable="false"/>
    <div class="chat-greeting" id="chat-greeting">Boa tarde, Usuário!</div>
    <div class="chat-msgs" id="chat-msgs"></div>
    <div class="chat-bar">
      <div class="chat-bar-inner">
        <div class="chat-img-preview" id="chat-img-preview"></div>
        <textarea class="chat-ta" id="chat-in" rows="1"
          placeholder="Como posso ajudar você hoje?"
          onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendChat()}"
          oninput="this.style.height='auto';this.style.height=Math.min(this.scrollHeight,140)+'px'"
        ></textarea>
        <button class="chat-send-btn" id="btn-send" type="button" onclick="sendChat()" aria-label="Enviar mensagem" data-tip="Enviar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>
        </button>
        <input id="chat-img-input" type="file" accept="image/*" hidden onchange="pickChatImage(event)"/>
        <button class="chat-img-btn" type="button" onclick="document.getElementById('chat-img-input').click()" aria-label="Anexar imagem" data-tip="Anexar imagem">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
        </button>
        <button class="chat-img-btn chat-voz-btn" type="button" onclick="vozAbrir()" aria-label="Conversar por voz" data-tip="Conversar por voz">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4"/><path d="M8 6v12"/><path d="M12 3v18"/><path d="M16 8v8"/><path d="M20 11v2"/></svg>
        </button>
      </div>
    </div>
  </div>

  <!-- MODO DE VOZ: abre por cima do chat e usa o mesmo histórico (lógica em pages/voz/voz.js) -->
  <div class="voz-ov" id="voz-ov" role="dialog" aria-modal="true" aria-label="Conversa por voz" aria-hidden="true">
    <button class="voz-close" type="button" onclick="vozStop()" aria-label="Encerrar conversa por voz" data-tip="Encerrar (Esc)">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>

    <div class="voz-center-wrap">
      <div class="voz-avatar" id="voz-avatar">
        <div class="voz-avatar-inner">
          <!-- Modo escuro: idle -->
          <video id="av-idle"    src="icons/atumu.mp4"          autoplay loop muted playsinline></video>
          <!-- Modo escuro: falando -->
          <video id="av-falando" src="icons/atumu-falando.mp4"  autoplay loop muted playsinline style="display:none"></video>
          <!-- Modo claro: idle -->
          <video id="av-idle-lt"    src="icons/atumu.light.mp4"         autoplay loop muted playsinline style="display:none"></video>
          <!-- Modo claro: falando -->
          <video id="av-falando-lt" src="icons/atumu.falando.ight.mp4" autoplay loop muted playsinline style="display:none"></video>
        </div>
      </div>

      <div class="voz-stage">
        <div class="voz-waves" id="voz-waves">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <div class="voz-status" id="voz-status">Toque no microfone para falar</div>
        <div class="voz-transcript" id="voz-transcript"></div>
        <div class="voz-response" id="voz-response"></div>
        <div class="voz-engine-badge" id="voz-engine-badge">🔊 Navegador</div>
      </div>

      <div class="voz-controls">
        <button class="voz-mic-btn" id="voz-mic-btn" type="button" onclick="vozMic()" aria-label="Microfone">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="22"/>
            <line x1="8" y1="22" x2="16" y2="22"/>
            <line class="voz-mute-line" x1="3" y1="3" x2="21" y2="21"/>
          </svg>
        </button>
        <div class="voz-mic-label" id="voz-mic-label">Falar</div>
      </div>
    </div>
  </div>
</div>
