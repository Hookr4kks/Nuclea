<!-- CONFIGURAÇÕES -->
<div class="panel panel-config" id="p-config">
  <div class="acc-page">

    <!-- Perfil -->
    <div class="acc-item" id="s-perfil">
      <button class="acc-trigger" onclick="togAcc('s-perfil')">
        <div class="acc-icon acc-blue">
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>
</div>
        <div class="acc-label"><span>Perfil</span><small>Nome, foto, email e senha</small></div>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">

            <div class="pf-avatar-row">
              <div class="pf-av" id="pf-av">U</div>
              <div class="pf-av-actions">
                <button type="button" class="btn" onclick="document.getElementById('pf-photo-input').click()">Alterar foto</button>
                <button type="button" class="btn pf-rm" id="pf-photo-rm" onclick="pfRemovePhoto()" style="display:none">Remover</button>
              </div>
              <input id="pf-photo-input" type="file" accept="image/*" hidden onchange="pfPickPhoto(event)"/>
            </div>

            <div class="pf-presets-wrap">
              <div class="pf-presets-head">
                <span class="pf-presets-title">Avatares de conquistas</span>
                <span class="pf-presets-count" id="pf-presets-count">0 / 0</span>
              </div>
              <div class="pf-presets-sub">Cada conquista e recompensa libera uma nova imagem de perfil. Passe o mouse nos bloqueados para ver como desbloquear.</div>
              <div class="pf-presets" id="pf-presets"></div>
            </div>

            <div class="field-row">
              <div class="field-info"><span class="field-label">Nome</span></div>
              <div class="field-ctrl">
                <input class="field" id="usr-nm" type="text" maxlength="40" placeholder="Seu nome" value="Usuário" autocomplete="name" onkeydown="if(event.key==='Enter')pfSaveName()"/>
                <button class="btn pr" type="button" onclick="pfSaveName()">Salvar</button>
              </div>
            </div>

            <div class="pf-note">
              <span id="pf-note-txt">Entre na sua conta para editar email e senha.</span>
              <button type="button" class="btn pr" id="pf-note-btn" onclick="pfAuth()">Entrar</button>
            </div>

            <div class="field-row pf-acct pf-email-row">
              <div class="field-info"><span class="field-label">Email</span></div>
              <div class="field-ctrl">
                <input class="field" id="pf-email" type="email" placeholder="voce@email.com" autocomplete="email" onkeydown="if(event.key==='Enter')pfSaveEmail()"/>
                <button class="btn pr pf-email-save" type="button" onclick="pfSaveEmail()">Salvar</button>
              </div>
            </div>

            <div class="field-row pf-acct pf-pass">
              <div class="field-info"><span class="field-label">Senha atual</span></div>
              <div class="field-ctrl">
                <input class="field" id="pf-pass-cur" type="password" placeholder="••••••••" autocomplete="current-password"/>
              </div>
            </div>
            <div class="field-row pf-acct pf-pass">
              <div class="field-info"><span class="field-label">Nova senha</span></div>
              <div class="field-ctrl">
                <input class="field" id="pf-pass-new" type="password" placeholder="mínimo 6 caracteres" autocomplete="new-password" onkeydown="if(event.key==='Enter')pfSavePass()"/>
              </div>
            </div>
            <div class="save-row pf-acct pf-pass">
              <button class="btn" type="button" onclick="pfResetPass()">Enviar link por email</button>
              <button class="btn pr" type="button" onclick="pfSavePass()">Alterar senha</button>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- IA (grátis) -->
    <div class="acc-item" id="s-api">
      <button class="acc-trigger" onclick="togAcc('s-api')">
        <div class="acc-icon acc-blue"><img src="icons/setting (1).png" class="ic16" alt="" onerror="this.replaceWith(document.createTextNode('⚙'))"/></div>
        <div class="acc-label"><span>Inteligência artificial</span><small>Modelo de linguagem — grátis</small></div>
        <span class="acc-badge" id="badge-api">Grátis · Pollinations</span>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Provedor de IA</span>
                <span class="field-hint">Groq e OpenRouter são grátis (com chave). Pollinations não precisa de chave.</span>
              </div>
              <div class="field-ctrl">
                <select class="field cfg-native-select" id="ai-provider" onchange="saveAIProvider()">
                  <option value="groq">Groq (grátis)</option>
                  <option value="openrouter">OpenRouter (grátis)</option>
                  <option value="gemini">Gemini (Google)</option>
                  <option value="pollinations">Pollinations (sem chave)</option>
                </select>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Chave da API</span>
                <span class="field-hint">Grátis em console.groq.com/keys (Groq) ou openrouter.ai/keys</span>
              </div>
              <div class="field-ctrl">
                <input class="field" id="ai-key" type="password" placeholder="cole a chave..." style="width:170px"/>
                <button class="btn pr" onclick="saveAIKey()">Salvar</button>
                <button class="btn" onclick="testAIKey()">Testar</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Modelo</span>
                <span class="field-hint">Modelos gratuitos do provedor ativo</span>
              </div>
              <div class="field-ctrl">
                <select class="field cfg-native-select" id="mdl-sel" onchange="saveKey()">
                  <option value="qwen/qwen3.8-27b" selected>qwen/qwen3.8-27b (Groq)</option>
                  <option value="openai/gpt-oss-120b">openai/gpt-oss-120b (Groq)</option>
                  <option value="openrouter/free">openrouter/free (OpenRouter)</option>
                  <option value="gemini-3.8-flash">gemini-3.8-flash (Gemini)</option>
                  <option value="openai-fast">openai-fast (Pollinations)</option>
                </select>
                <div class="cfg-select-wrap cfg-select-wrap--model">
                  <button class="field cfg-select-btn" id="mdl-sel-btn" type="button" onclick="toggleCfgSelect('mdl-sel')">
                    <span id="mdl-sel-label"></span><span class="cfg-select-chev">⌄</span>
                  </button>
                  <div class="cfg-select-menu" id="mdl-sel-menu"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Voz -->
    <div class="acc-item" id="s-voz">
      <button class="acc-trigger" onclick="togAcc('s-voz')">
        <div class="acc-icon acc-purple"><img src="icons/microfone.png" class="ic16" alt="" onerror="this.replaceWith(document.createTextNode('🎙'))"/></div>
        <div class="acc-label"><span>Voz do assistente</span><small>camb.ai — síntese de fala</small></div>
        <span class="acc-badge" id="badge-voz">Navegador</span>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Motor de voz</span>
                <span class="field-hint">Qual sistema usar para falar</span>
              </div>
              <div class="field-ctrl">
                <div class="cfg-pills">
                  <button class="cfg-pill on" id="pill-browser" onclick="setMotorPill('browser',this)">Navegador</button>
                  <button class="cfg-pill" id="pill-cambai" onclick="setMotorPill('cambai',this)">camb.ai</button>
                </div>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Chave de API</span>
                <span class="field-hint">DubStudio → Profile → API Key</span>
              </div>
              <div class="field-ctrl">
                <input class="field" id="el-key" type="password" placeholder="sua-api-key..." style="width:190px"/>
                <button class="btn pr" onclick="saveELKey()">Salvar</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Voice ID</span>
                <span class="field-hint">ID numérico da voz (ex: 147320)</span>
              </div>
              <div class="field-ctrl">
                <input class="field" id="el-voice" type="text" placeholder="147320" style="width:130px"/>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Idioma de síntese</span>
                <span class="field-hint">Idioma para geração de áudio</span>
              </div>
              <div class="field-ctrl">
                <select class="field cfg-native-select" id="camb-lang" onchange="saveELKey()">
                  <option value="2">Português (2)</option>
                  <option value="1">English (1)</option>
                  <option value="3">Español (3)</option>
                </select>
                <div class="cfg-select-wrap">
                  <button class="field cfg-select-btn" id="camb-lang-btn" type="button" onclick="toggleCfgSelect('camb-lang')">
                    <span id="camb-lang-label"></span><span class="cfg-select-chev">⌄</span>
                  </button>
                  <div class="cfg-select-menu" id="camb-lang-menu"></div>
                </div>
              </div>
            </div>
            <div class="save-row">
              <button class="btn pr" onclick="saveELKey()">Salvar configurações</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Personalidade -->
    <div class="acc-item" id="s-ia">
      <button class="acc-trigger" onclick="togAcc('s-ia')">
        <div class="acc-icon acc-green">
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg>
</div>

        <div class="acc-label"><span>Personalidade da IA</span><small>Tom, idioma e comportamento</small></div>
        <span class="acc-badge" id="badge-ia">Didático · pt-BR</span>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Nome do assistente</span>
                <span class="field-hint">Como a IA se apresenta</span>
              </div>
              <div class="field-ctrl">
                <input class="field" id="ai-nome" type="text" placeholder="Ex: NucleaAI" style="width:160px" value="Núclea"/>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Tom de resposta</span>
                <span class="field-hint">Estilo de comunicação da IA</span>
              </div>
              <div class="field-ctrl">
                <div class="cfg-pills">
                  <button class="cfg-pill" data-v="formal" onclick="setPillTom(this)">Formal</button>
                  <button class="cfg-pill on" data-v="didatico" onclick="setPillTom(this)">Didático</button>
                  <button class="cfg-pill" data-v="amigavel" onclick="setPillTom(this)">Amigável</button>
                  <button class="cfg-pill" data-v="socratico" onclick="setPillTom(this)">Socrático</button>
                </div>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Idioma das respostas</span>
              </div>
              <div class="field-ctrl">
                <select class="field cfg-native-select" id="ai-idioma" onchange="updIABadge()">
                  <option value="pt-BR" selected>Português (BR)</option>
                  <option value="en">English</option>
                  <option value="es">Español</option>
                </select>
                <div class="cfg-select-wrap">
                  <button class="field cfg-select-btn" id="ai-idioma-btn" type="button" onclick="toggleCfgSelect('ai-idioma')">
                    <span id="ai-idioma-label"></span><span class="cfg-select-chev">⌄</span>
                  </button>
                  <div class="cfg-select-menu" id="ai-idioma-menu"></div>
                </div>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Instrução personalizada</span>
                <span class="field-hint">Regra extra que a IA sempre segue</span>
              </div>
              <div class="field-ctrl">
                <textarea class="field" id="ai-extra"
                  placeholder="Ex: Sempre use exemplos do cotidiano"
                  style="width:220px;height:60px;resize:none;line-height:1.5"></textarea>
              </div>
            </div>
            <div class="save-row">
              <button class="btn pr" onclick="saveAIConfig()">Salvar personalidade</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Flashcards -->
    <div class="acc-item" id="s-fc">
      <button class="acc-trigger" onclick="togAcc('s-fc')">
        <div class="acc-icon acc-amber"><img src="icons/layers.png" class="ic16" alt="" onerror="this.replaceWith(document.createTextNode('🃏'))"/></div>
        <div class="acc-label"><span>Flashcards</span><small>Quantidade, dificuldade e tipos</small></div>
        <span class="acc-badge" id="badge-fc">5 cartões · Básico</span>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Cartões por geração</span>
                <span class="field-hint">Quantos flashcards criar por tema</span>
              </div>
              <div class="field-ctrl cfg-range-row">
                <input type="range" id="fc-qtd-range" min="3" max="10" value="5" step="1" style="width:110px;accent-color:var(--ac2)"
                  oninput="document.getElementById('fc-qtd-val').textContent=this.value;syncFCInlineQtd(this.value);updFCBadge()"/>
                <span class="cfg-range-val" id="fc-qtd-val">5</span>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Dificuldade padrão</span>
              </div>
              <div class="field-ctrl">
                <div class="cfg-pills">
                  <button class="cfg-pill on" data-v="basico" onclick="setPillDif(this)">Básico</button>
                  <button class="cfg-pill" data-v="intermediario" onclick="setPillDif(this)">Médio</button>
                  <button class="cfg-pill" data-v="avancado" onclick="setPillDif(this)">Avançado</button>
                  <button class="cfg-pill" data-v="misto" onclick="setPillDif(this)">Misto</button>
                </div>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Tipos de carta</span>
                <span class="field-hint">Quais formatos incluir na geração</span>
              </div>
              <div class="field-ctrl cfg-chk-group">
                <label class="cfg-chk-item">
                  <input type="checkbox" id="fc-tipo-direto" checked/>
                  <span>Perguntas diretas</span>
                </label>
                <label class="cfg-chk-item">
                  <input type="checkbox" id="fc-tipo-mc" checked/>
                  <span>Múltipla escolha</span>
                </label>
              </div>
            </div>
            <div class="save-row">
              <button class="btn pr" onclick="saveFCConfig()">Salvar</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Aparência -->
    <div class="acc-item" id="s-ap">
      <button class="acc-trigger" onclick="togAcc('s-ap')">
        <div class="acc-icon acc-gray">
<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="11.5" r="2.5"/><circle cx="13.5" cy="17" r="2.5"/><circle cx="20" cy="12" r="2"/><path d="M6.5 14v3.5"/><path d="M13.5 9v5"/><path d="M13.5 20v1"/><path d="M17.5 6.5H22"/></svg>
</div>
        <div class="acc-label"><span>Aparência</span><small>Escolha o tema que for mais confortável para você.</small></div>
        <span class="acc-badge" id="badge-ap">Escuro</span>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="theme-cards" id="theme-cards" role="group" aria-label="Tema">
              <button type="button" class="theme-card" data-theme="light" aria-pressed="false" onclick="setTheme('light')">
                <span class="tc-prev tc-prev--light" aria-hidden="true"><i class="tc-side"></i><i class="tc-body"></i></span>
                <span class="tc-foot">
                  <span class="tc-name">Claro</span>
                  <svg class="tc-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>
                </span>
              </button>
              <button type="button" class="theme-card" data-theme="dark" aria-pressed="false" onclick="setTheme('dark')">
                <span class="tc-prev tc-prev--dark" aria-hidden="true"><i class="tc-side"></i><i class="tc-body"></i></span>
                <span class="tc-foot">
                  <span class="tc-name">Escuro</span>
                  <svg class="tc-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l2.7 2.7L16 9.8"/></svg>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Dados -->
    <div class="acc-item" id="s-dados">
      <button class="acc-trigger" onclick="togAcc('s-dados')">
        <div class="acc-icon acc-red"><img src="icons/exit.png" class="ic16" alt="" onerror="this.replaceWith(document.createTextNode('🗑'))"/></div>
        <div class="acc-label"><span>Dados &amp; privacidade</span><small>Limpar histórico e estatísticas</small></div>
        <span class="acc-chev">›</span>
      </button>
      <div class="acc-body">
        <div class="acc-inner">
          <div class="field-group">
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Histórico de chats</span>
                <span class="field-hint">Remove todas as conversas salvas</span>
              </div>
              <div class="field-ctrl">
                <button class="btn danger" onclick="clearAllChats()">Limpar</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field-info">
                <span class="field-label">Flashcards e estatísticas</span>
                <span class="field-hint">Remove todos os decks e progresso</span>
              </div>
              <div class="field-ctrl">
                <button class="btn danger" onclick="clearFC()">Limpar</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</div>
