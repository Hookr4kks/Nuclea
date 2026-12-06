<!-- CONQUISTAS -->
<div class="panel panel-conquistas" id="p-conquistas">
  <div class="ach-wrap" id="ach-wrap">
    <div class="ach-tabs" role="tablist">
      <button class="ach-tab on" type="button" role="tab" aria-selected="true" onclick="achTab('conquistas',this)">Conquistas</button>
      <button class="ach-tab" type="button" role="tab" aria-selected="false" onclick="achTab('ranking',this)">Ranking</button>
    </div>
    <div class="ach-hero">
      <div class="ach-level-ring" id="ach-ring">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(108,142,245,0.15)" stroke-width="7"/>
          <circle id="ach-ring-arc" cx="40" cy="40" r="34" fill="none"
                  stroke="#6c8ef5" stroke-width="7" stroke-linecap="round"
                  stroke-dasharray="213.6" stroke-dashoffset="213.6"
                  transform="rotate(-90 40 40)" style="transition:stroke-dashoffset .8s ease"/>
        </svg>
        <div class="ach-lvl-num" id="ach-lvl-num">1</div>
      </div>
      <div class="ach-hero-info">
        <div class="ach-hero-title" id="ach-hero-title">Iniciante</div>
        <div class="ach-hero-sub" id="ach-hero-sub">Seu nível atual</div>
        <div class="ach-xp-row">
          <div class="ach-xp-bar-track">
            <div class="ach-xp-bar-fill" id="ach-xp-fill" style="width:0%"></div>
          </div>
          <span class="ach-xp-label" id="ach-xp-label">0 / 100 XP</span>
        </div>
      </div>
      <div class="ach-hero-stats">
        <div class="ach-hstat">
          <div class="ach-hstat-val" id="ach-stat-unlocked">0</div>
          <div class="ach-hstat-lbl">desbloqueadas</div>
        </div>
        <div class="ach-hstat">
          <div class="ach-hstat-val" id="ach-stat-total">0</div>
          <div class="ach-hstat-lbl">no total</div>
        </div>
        <div class="ach-hstat">
          <div class="ach-hstat-val" id="ach-stat-xp">0</div>
          <div class="ach-hstat-lbl">XP total</div>
        </div>
      </div>
    </div>
    <div class="ach-rewards" id="ach-rewards"></div>
    <div class="ach-filters" id="ach-filters">
      <button class="ach-filt on" data-f="todos" style="--fc:#d4b84a" onclick="achFilter('todos',this)">Todos</button>
      <button class="ach-filt" data-f="desbloqueado" style="--fc:#4ade80" onclick="achFilter('desbloqueado',this)">Desbloqueados</button>
      <button class="ach-filt" data-f="chat" style="--fc:#60a5fa" onclick="achFilter('chat',this)">Chat</button>
      <button class="ach-filt" data-f="flashcard" style="--fc:#a78bfa" onclick="achFilter('flashcard',this)">Flashcards</button>
      <button class="ach-filt" data-f="tarefa" style="--fc:#2dd4bf" onclick="achFilter('tarefa',this)">Tarefas</button>
      <button class="ach-filt" data-f="agenda" style="--fc:#fbbf24" onclick="achFilter('agenda',this)">Agenda</button>
      <button class="ach-filt" data-f="voz" style="--fc:#fb7185" onclick="achFilter('voz',this)">Voz</button>
      <button class="ach-filt" data-f="secreta" style="--fc:#94a3b8" onclick="achFilter('secreta',this)">Secretas</button>
    </div>
    <div class="ach-list" id="ach-list"></div>

    <!-- RANKING (top 10 por XP) — aparece ao escolher a aba "Ranking" acima -->
    <div class="rk-block" id="rk-block">
      <div class="rk-head">
        <div>
          <div class="rk-title">Ranking</div>
          <div class="rk-sub">Os 10 usuários com mais XP. Desbloqueie conquistas para subir!</div>
        </div>
        <button class="rk-refresh" type="button" onclick="renderRanking()" aria-label="Atualizar ranking" data-tip="Atualizar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/></svg>
        </button>
      </div>
      <div class="rk-me" id="rk-me"></div>
      <div class="rk-podium" id="rk-podium"></div>
      <ol class="rk-list" id="rk-list"></ol>
      <div class="rk-status" id="rk-status" role="status" aria-live="polite"></div>
    </div>
  </div>
</div>
