<!-- PROGRESSO -->
<div class="panel panel-progresso" id="p-progresso">
  <div class="prog-layout">

    <!-- Desempenho geral: anel de acertos/erros (interativo) + indicadores -->
    <section class="prog-card prog-hero" aria-labelledby="prog-hero-title">
      <header class="prog-card-head">
        <h2 class="prog-card-title" id="prog-hero-title">Desempenho geral</h2>
        <span class="prog-card-note">Passe o mouse no anel para ver acertos e erros</span>
      </header>
      <div class="prog-hero-grid">
        <div class="prog-hero-chart">
          <svg id="pizza-svg" class="prog-donut" viewBox="0 0 260 260" role="group" aria-label="Gráfico de desempenho geral"></svg>
          <ul class="prog-legend" id="pizza-legend" aria-label="Legenda do gráfico"></ul>
        </div>

        <div class="prog-hero-side">
          <dl class="prog-strip">
            <div class="prog-stat" style="--s1:#fbbf24;--s2:#fb923c">
              <dt>Tentativas</dt>
              <dd id="st-tot">0</dd>
            </div>
            <div class="prog-stat" style="--s1:#22c55e;--s2:#22c55e">
              <dt>Acertos</dt>
              <dd id="st-ac">0</dd>
            </div>
            <div class="prog-stat" style="--s1:#ef4444;--s2:#ef4444">
              <dt>Erros</dt>
              <dd id="st-er">0</dd>
            </div>
            <div class="prog-stat" style="--s1:#60a5fa;--s2:#a78bfa">
              <dt>Sequência</dt>
              <dd><span id="st-streak">0</span><small>dias</small></dd>
            </div>
          </dl>

          <div class="prog-rings" id="prog-rings" aria-label="Indicadores de andamento"></div>

          <dl class="prog-pair">
            <div class="prog-kpi">
              <dt class="prog-kpi-lbl">Melhor tema</dt>
              <dd class="prog-kpi-val prog-kpi-val--txt" id="st-best">—</dd>
              <dd class="prog-kpi-sub" id="st-best-sub">Pratique para descobrir</dd>
            </div>
            <div class="prog-kpi">
              <dt class="prog-kpi-lbl">Temas estudados</dt>
              <dd class="prog-kpi-val" id="st-temas">0</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- Evolução diária (últimos 14 dias) -->
    <section class="prog-card prog-trend" aria-labelledby="prog-trend-title">
      <header class="prog-card-head">
        <h2 class="prog-card-title" id="prog-trend-title">Evolução diária</h2>
        <span class="prog-trend-legend">
          <span class="prog-tl"><i style="--s1:#22c55e;--s2:#22c55e"></i>Acertos</span>
          <span class="prog-tl"><i style="--s1:#ef4444;--s2:#ef4444"></i>Erros</span>
          <span class="prog-card-note">Últimos 14 dias</span>
        </span>
      </header>
      <div class="prog-trend-body" id="prog-trend"></div>
      <div class="prog-trend-foot" id="prog-trend-foot"></div>
    </section>

    <!-- Coluna direita: painéis recolhíveis -->
    <div class="prog-side">

      <section class="prog-card prog-acc" id="prog-acc-tema">
        <h2 class="prog-acc-h">
          <button type="button" class="prog-acc-btn" aria-expanded="true" aria-controls="prog-acc-tema-body" onclick="toggleProgPanel('tema')" title="Recolher">
            <svg class="prog-acc-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            <span class="prog-acc-title">Por tema</span>
            <span class="prog-acc-count" id="tema-count"></span>
            <svg class="prog-acc-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </h2>
        <div class="prog-acc-wrap" id="prog-acc-tema-body">
          <div class="prog-acc-inner">
            <div class="prog-acc-content">
              <div class="prog-bar-list" id="bar-ch">
                <div class="prog-empty">Complete flashcards<br>para ver aqui.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="prog-card prog-acc" id="prog-acc-rec">
        <h2 class="prog-acc-h">
          <button type="button" class="prog-acc-btn" aria-expanded="true" aria-controls="prog-acc-rec-body" onclick="toggleProgPanel('rec')" title="Recolher">
            <svg class="prog-acc-ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.56"/></svg>
            <span class="prog-acc-title">Recomendações para revisar</span>
            <span class="prog-acc-count" id="rec-count"></span>
            <svg class="prog-acc-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </h2>
        <div class="prog-acc-wrap" id="prog-acc-rec-body">
          <div class="prog-acc-inner">
            <div class="prog-acc-content">
              <div class="prog-recs" id="rec-list">
                <div class="prog-empty">Aparece após praticar flashcards.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  </div>
</div>
