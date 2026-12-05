<!-- FLASHCARDS -->
<div class="panel panel-flashcards" id="p-flashcards">

  <!-- Estado 1 — Configuração: grade de cartões (bento). Os ids/classes usados por flashcards.js foram mantidos. -->
  <section class="fc-setup" id="fc-setup" aria-labelledby="fc-setup-title">
    <form class="fcb fc-setup-form" id="fc-setup-form" novalidate onsubmit="event.preventDefault(); genFC();">

      <!-- Cartão principal: tema + iniciar -->
      <div class="fcb-card fcb-hero">
        <div class="fcb-head">
          <h2 class="fcb-title" id="fc-setup-title">Nova sessão de estudo</h2>
          <p class="fcb-sub">Diga o que quer estudar e a IA cria os flashcards para você.</p>
        </div>

        <div class="fcs-field fcb-hero-field">
          <label class="fcs-label" for="fc-tema">Tema de estudo</label>
          <div class="fcs-input-wrap">
            <svg class="fcs-input-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="field fcs-input" id="fc-tema" type="text" maxlength="120" autocomplete="off"
              placeholder="Ex.: Fotossíntese, Revolução Francesa…"
              aria-describedby="fc-tema-help fc-tema-err" oninput="fcSetError('')" />
          </div>
          <div class="fcs-help" id="fc-tema-help">Quanto mais específico o tema, melhores os cards.</div>
          <div class="fc-field-err" id="fc-tema-err" role="alert"></div>
        </div>

        <div class="fcb-hero-foot">
          <button class="btn pr fc-start-btn fcb-cta" id="btn-gen" type="submit">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/></svg>
            <span class="fc-start-lbl">Iniciar sessão</span>
          </button>
          <div class="fc-gen-status" id="fc-gen-status" role="status" aria-live="polite"></div>
        </div>
      </div>

      <!-- Temas já estudados (atalho) -->
      <div class="fcb-card fcb-recent" role="group" aria-labelledby="fcb-recent-title">
        <div class="fcb-card-hd">
          <h3 class="fcb-card-title" id="fcb-recent-title">Meus temas</h3>
          <p class="fcb-card-cap">Toque em um tema para estudar de novo</p>
        </div>
        <ul class="fcs-recent" id="fc-recent-list"></ul>
      </div>

      <!-- Quantidade -->
      <div class="fcb-card fcb-qtd" role="group" aria-labelledby="fc-qtd-lbl">
        <div class="fcb-card-hd">
          <h3 class="fcb-card-title" id="fc-qtd-lbl">Quantidade de cards</h3>
          <p class="fcb-card-cap">De 3 a 10 cards por sessão</p>
        </div>
        <div class="fcs-stepper">
          <button type="button" class="fcs-step-btn" onclick="fcStepQtd(-1)" aria-label="Diminuir quantidade">−</button>
          <span class="fcs-step-val" id="fc-qtd-inline" aria-live="polite">5</span>
          <button type="button" class="fcs-step-btn" onclick="fcStepQtd(1)" aria-label="Aumentar quantidade">+</button>
        </div>
      </div>

      <!-- Dificuldade -->
      <div class="fcb-card fcb-dif" role="group" aria-labelledby="fc-dif-lbl">
        <div class="fcb-card-hd">
          <h3 class="fcb-card-title" id="fc-dif-lbl">Nível de dificuldade</h3>
          <p class="fcb-card-cap">Misto alterna entre os três níveis</p>
        </div>
        <div class="fc-dif-pills fcs-seg" id="fc-dif-pills">
          <button type="button" class="fc-dif-pill active" data-v="basico"        onclick="fcSetDif(this)" aria-pressed="true">Básico</button>
          <button type="button" class="fc-dif-pill"        data-v="intermediario" onclick="fcSetDif(this)" aria-pressed="false">Médio</button>
          <button type="button" class="fc-dif-pill"        data-v="avancado"      onclick="fcSetDif(this)" aria-pressed="false">Avançado</button>
          <button type="button" class="fc-dif-pill"        data-v="misto"         onclick="fcSetDif(this)" aria-pressed="false">Misto</button>
        </div>
      </div>

      <!-- Formato -->
      <div class="fcb-card fcb-fmt" role="group" aria-labelledby="fc-fmt-lbl">
        <div class="fcb-card-hd">
          <h3 class="fcb-card-title" id="fc-fmt-lbl">Formato das perguntas</h3>
          <p class="fcb-card-cap">Misto combina direta e múltipla escolha</p>
        </div>
        <div class="fcs-seg fcs-seg--3" id="fc-fmt-pills">
          <button type="button" class="fcs-fmt-pill active" data-v="misto"  onclick="fcSetFmt(this)" aria-pressed="true">Misto</button>
          <button type="button" class="fcs-fmt-pill"        data-v="direto" onclick="fcSetFmt(this)" aria-pressed="false">Direta</button>
          <button type="button" class="fcs-fmt-pill"        data-v="mc"     onclick="fcSetFmt(this)" aria-pressed="false">Múltipla</button>
        </div>
      </div>

    </form>
  </section>

  <!-- Estado 2 — Sessão em andamento (modo de estudo dedicado) -->
  <section class="fc-session" id="fc-session" hidden aria-label="Sessão de flashcards">
    <div class="fc-session-top">
      <button type="button" class="fc-exit-btn" onclick="fcExitSession()">← Encerrar</button>
      <span class="fc-session-theme" id="fc-session-theme"></span>
      <span class="fc-deck-info" id="fc-deck-info" aria-live="polite">0 / 0</span>
    </div>
    <div class="fc-deck-progress" id="fc-deck-progress">
      <div class="fc-deck-bar-wrap" id="fc-deck-bar" role="progressbar" aria-label="Progresso da sessão" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="fc-deck-bar-fill" id="fc-deck-bar-fill" style="width:0%"></div>
      </div>
    </div>
    <div id="fc-stage"></div>
  </section>

</div>
