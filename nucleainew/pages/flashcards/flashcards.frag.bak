<!-- FLASHCARDS -->
<div class="panel panel-flashcards" id="p-flashcards">

  <!-- Estado 1 — Configuração (painel em duas colunas: resumo | controles) -->
  <section class="fc-setup" id="fc-setup" aria-labelledby="fc-setup-title">
    <form class="fc-setup-card fc-setup-form" id="fc-setup-form" novalidate onsubmit="event.preventDefault(); genFC();">

      <div class="fc-setup-intro">
        <div class="fc-setup-brand" aria-hidden="true">
          <div class="fc-setup-ic"><img src="icons/nuclea-symbol.svg" alt="" draggable="false"/></div>
          <img class="fc-brand-wm" src="icons/nuclea-wordmark.svg" alt="" draggable="false"/>
        </div>
        <div class="fc-setup-head">
          <h2 class="fc-setup-title" id="fc-setup-title">Nova sessão de estudo</h2>
          <p class="fc-setup-sub">Diga o que quer estudar e a IA cria os flashcards para você.</p>
        </div>
        <dl class="fc-brief" aria-label="Resumo da sessão">
          <div class="fc-brief-row"><dt><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/></svg>Tema</dt><dd id="fc-brief-tema" class="is-empty">Defina o tema</dd></div>
          <div class="fc-brief-row"><dt><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>Cards</dt><dd id="fc-brief-qtd">5 cards</dd></div>
          <div class="fc-brief-row"><dt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20v-8M12 20V5M18 20v-9"/></svg>Nível</dt><dd id="fc-brief-dif">Básico</dd></div>
          <div class="fc-brief-row"><dt><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>Formato</dt><dd id="fc-brief-tipos">—</dd></div>
        </dl>
      </div>

      <div class="fc-setup-controls">
        <div class="fc-setup-field">
          <label class="fc-setup-label" for="fc-tema"><span class="fc-label-dot" aria-hidden="true"></span>Tema de estudo</label>
          <div class="fc-input-wrap">
            <svg class="fc-input-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="field fc-setup-input" id="fc-tema" type="text" maxlength="120" autocomplete="off"
              placeholder="Ex.: Fotossíntese, Revolução Francesa…"
              aria-describedby="fc-tema-err" oninput="fcSetError(''); fcUpdateBrief();" />
          </div>
          <div class="fc-field-err" id="fc-tema-err" role="alert"></div>
        </div>

        <div class="fc-setup-field">
          <span class="fc-setup-label" id="fc-dif-lbl"><svg class="fc-label-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 20v-8M12 20V5M18 20v-9"/></svg>Nível de dificuldade</span>
          <div class="fc-dif-pills" id="fc-dif-pills" role="group" aria-labelledby="fc-dif-lbl">
            <button type="button" class="fc-dif-pill active" data-v="basico"        onclick="fcSetDif(this)" aria-pressed="true">Básico</button>
            <button type="button" class="fc-dif-pill"        data-v="intermediario" onclick="fcSetDif(this)" aria-pressed="false">Médio</button>
            <button type="button" class="fc-dif-pill"        data-v="avancado"      onclick="fcSetDif(this)" aria-pressed="false">Avançado</button>
            <button type="button" class="fc-dif-pill"        data-v="misto"         onclick="fcSetDif(this)" aria-pressed="false">Misto</button>
          </div>
        </div>

        <div class="fc-setup-field">
          <span class="fc-setup-label" id="fc-qtd-lbl"><svg class="fc-label-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/></svg>Quantidade de cards</span>
          <div class="fc-setup-qtd">
            <div class="fc-stepper fc-stepper--lg" role="group" aria-labelledby="fc-qtd-lbl">
              <button type="button" class="fc-step-btn" onclick="fcStepQtd(-1)" aria-label="Diminuir quantidade">−</button>
              <span class="fc-step-val" id="fc-qtd-inline" aria-live="polite">5</span>
              <button type="button" class="fc-step-btn" onclick="fcStepQtd(1)" aria-label="Aumentar quantidade">+</button>
            </div>
            <span class="fc-setup-hint">De 3 a 10 cards por sessão</span>
          </div>
        </div>

        <div class="fc-setup-actions">
          <button class="btn pr fc-start-btn" id="btn-gen" type="submit">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z"/></svg>
            <span class="fc-start-lbl">Iniciar sessão</span>
          </button>
          <div class="fc-gen-status" id="fc-gen-status" role="status" aria-live="polite"></div>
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
