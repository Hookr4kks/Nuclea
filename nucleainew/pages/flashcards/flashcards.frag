<!-- FLASHCARDS -->
<div class="panel panel-flashcards" id="p-flashcards">

  <!-- Estado 1 — Configuração: painel único e centralizado -->
  <section class="fc-setup" id="fc-setup" aria-labelledby="fc-setup-title">
    <form class="fcs-board fc-setup-form" id="fc-setup-form" novalidate onsubmit="event.preventDefault(); genFC();">
      <div class="fcs-panel fcs-form-panel">

        <div class="fcs-head">
          <div class="fcs-brand" aria-hidden="true"><img src="icons/nuclea-symbol.svg" alt="" draggable="false"/></div>
          <h2 class="fcs-title" id="fc-setup-title">Nova sessão de estudo</h2>
          <p class="fcs-sub">Diga o que quer estudar e a IA cria os flashcards para você.</p>
        </div>

        <div class="fcs-tabs" role="tablist" aria-label="Escolha do tema">
          <button type="button" class="fcs-tab on" id="fc-tab-new-btn" role="tab" aria-selected="true" aria-controls="fc-tab-new" onclick="fcSetTab('new')">Novo tema</button>
          <button type="button" class="fcs-tab" id="fc-tab-recent-btn" role="tab" aria-selected="false" aria-controls="fc-tab-recent" onclick="fcSetTab('recent')">Meus temas</button>
        </div>

        <!-- Aba 1 — montar a sessão -->
        <div class="fcs-tabpanel" id="fc-tab-new" role="tabpanel" aria-labelledby="fc-tab-new-btn">

          <div class="fcs-field">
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

          <div class="fcs-field">
            <span class="fcs-label" id="fc-qtd-lbl">Quantidade de cards</span>
            <div class="fcs-qtd">
              <div class="fcs-stepper" role="group" aria-labelledby="fc-qtd-lbl">
                <button type="button" class="fcs-step-btn" onclick="fcStepQtd(-1)" aria-label="Diminuir quantidade">−</button>
                <span class="fcs-step-val" id="fc-qtd-inline" aria-live="polite">5</span>
                <button type="button" class="fcs-step-btn" onclick="fcStepQtd(1)" aria-label="Aumentar quantidade">+</button>
              </div>
              <span class="fcs-qtd-hint">De 3 a 10 cards por sessão</span>
            </div>
          </div>

          <div class="fcs-field">
            <span class="fcs-label" id="fc-dif-lbl">Nível de dificuldade</span>
            <div class="fc-dif-pills fcs-seg" id="fc-dif-pills" role="group" aria-labelledby="fc-dif-lbl">
              <button type="button" class="fc-dif-pill active" data-v="basico"        onclick="fcSetDif(this)" aria-pressed="true">Básico</button>
              <button type="button" class="fc-dif-pill"        data-v="intermediario" onclick="fcSetDif(this)" aria-pressed="false">Médio</button>
              <button type="button" class="fc-dif-pill"        data-v="avancado"      onclick="fcSetDif(this)" aria-pressed="false">Avançado</button>
              <button type="button" class="fc-dif-pill"        data-v="misto"         onclick="fcSetDif(this)" aria-pressed="false">Misto</button>
            </div>
          </div>

          <div class="fcs-field">
            <span class="fcs-label" id="fc-fmt-lbl">Formato das perguntas</span>
            <div class="fcs-seg fcs-seg--3" id="fc-fmt-pills" role="group" aria-labelledby="fc-fmt-lbl">
              <button type="button" class="fcs-fmt-pill active" data-v="misto"  onclick="fcSetFmt(this)" aria-pressed="true">Misto</button>
              <button type="button" class="fcs-fmt-pill"        data-v="direto" onclick="fcSetFmt(this)" aria-pressed="false">Direta</button>
              <button type="button" class="fcs-fmt-pill"        data-v="mc"     onclick="fcSetFmt(this)" aria-pressed="false">Múltipla</button>
            </div>
          </div>

          <button class="btn pr fc-start-btn fcs-cta" id="btn-gen" type="submit">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/></svg>
            <span class="fc-start-lbl">Iniciar sessão</span>
          </button>
          <div class="fc-gen-status" id="fc-gen-status" role="status" aria-live="polite"></div>
        </div>

        <!-- Aba 2 — atalho para temas já estudados -->
        <div class="fcs-tabpanel" id="fc-tab-recent" role="tabpanel" aria-labelledby="fc-tab-recent-btn" hidden>
          <ul class="fcs-recent" id="fc-recent-list"></ul>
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
