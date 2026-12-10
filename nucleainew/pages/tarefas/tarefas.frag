<!-- TAREFAS -->
<div class="panel panel-tarefas" id="p-tarefas">

  <!-- Barra do quadro: contagem, busca e nova tarefa -->
  <div class="kb-toolbar">
    <div class="kb-toolbar-l">
      <div class="kb-total-wrap">
        <span class="kb-total" id="kb-total">0 tarefas</span>
        <span class="kb-sub" id="kb-sub"></span>
      </div>
      <button type="button" class="btn pr kb-add-btn" onclick="openTaskForm('todo')">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        <span>Nova tarefa</span>
      </button>
      <span class="kb-hint">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>
        <span>Arraste os cartões entre as colunas para mudar o andamento</span>
      </span>
    </div>
    <label class="kb-search" for="kb-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input class="field" id="kb-search" type="search" placeholder="Buscar tarefas" autocomplete="off" oninput="kbSetQuery(this.value)" aria-label="Buscar tarefas" />
    </label>
  </div>

  <div class="kb-board" id="kb-board">

    <div class="kb-col" id="kb-col-todo" ondragover="event.preventDefault()" ondrop="dropTask(event,'todo')">
      <div class="kb-col-hd">
        <button type="button" class="kb-col-toggle" onclick="toggleKbCol('todo')" aria-expanded="true" aria-controls="kb-cards-todo" title="Minimizar coluna" aria-label="Minimizar coluna A Fazer">
          <svg class="kb-col-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          <span class="kb-col-title">A Fazer</span>
          <span class="kb-col-cnt" id="kb-cnt-todo">0</span>
        </button>
      </div>
      <div class="kb-cards" id="kb-cards-todo"></div>
    </div>

    <div class="kb-col" id="kb-col-doing" ondragover="event.preventDefault()" ondrop="dropTask(event,'doing')">
      <div class="kb-col-hd">
        <button type="button" class="kb-col-toggle" onclick="toggleKbCol('doing')" aria-expanded="true" aria-controls="kb-cards-doing" title="Minimizar coluna" aria-label="Minimizar coluna Em Progresso">
          <svg class="kb-col-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          <span class="kb-col-title">Em Progresso</span>
          <span class="kb-col-cnt" id="kb-cnt-doing">0</span>
        </button>
      </div>
      <div class="kb-cards" id="kb-cards-doing"></div>
    </div>

    <div class="kb-col" id="kb-col-done" ondragover="event.preventDefault()" ondrop="dropTask(event,'done')">
      <div class="kb-col-hd">
        <button type="button" class="kb-col-toggle" onclick="toggleKbCol('done')" aria-expanded="true" aria-controls="kb-cards-done" title="Minimizar coluna" aria-label="Minimizar coluna Concluído">
          <svg class="kb-col-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          <span class="kb-col-title">Concluído</span>
          <span class="kb-col-cnt" id="kb-cnt-done">0</span>
        </button>
      </div>
      <div class="kb-cards" id="kb-cards-done"></div>
    </div>

  </div>

  <!-- Painel de tarefa (criar / editar). Mesmo padrão das Configurações:
       cabeçalho com ícone, título e subtítulo; linhas com rótulo + dica à esquerda e controle à direita;
       rodapé com borda e botões à direita. -->
  <div class="tk-modal" id="tk-modal" hidden>
    <div class="tk-modal-bg" onclick="closeTaskForm()"></div>
    <form class="tk-dialog" id="tk-form" role="dialog" aria-modal="true" aria-labelledby="tk-modal-title" novalidate onsubmit="return submitTaskForm(event)">

      <div class="tk-head">
        <div class="tk-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14l2 2 4-4"/></svg>
        </div>
        <div class="tk-head-lb">
          <h3 class="tk-dialog-title" id="tk-modal-title">Nova tarefa</h3>
          <small class="tk-head-sub" id="tk-modal-sub">Preencha as informações da tarefa</small>
        </div>
        <button type="button" class="tk-x" onclick="closeTaskForm()" aria-label="Fechar painel" title="Fechar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="tk-body">
        <div class="tk-fields">

          <div class="tk-row tk-row--top">
            <div class="tk-info">
              <label class="tk-label" for="tk-in">Título</label>
              <span class="tk-hint">Nome curto da tarefa</span>
            </div>
            <div class="tk-ctl">
              <input class="field" id="tk-in" type="text" maxlength="120" autocomplete="off"
                placeholder="O que precisa ser feito?" required aria-describedby="tk-in-err" oninput="tkSetErr('')" />
              <div class="tk-err" id="tk-in-err" role="alert"></div>
            </div>
          </div>

          <div class="tk-row tk-row--top">
            <div class="tk-info">
              <label class="tk-label" for="tk-desc">Descrição</label>
              <span class="tk-hint">Detalhes, links ou observações</span>
            </div>
            <div class="tk-ctl">
              <textarea class="field" id="tk-desc" rows="3" maxlength="300" placeholder="Opcional"></textarea>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="tk-col-lbl">Coluna</span>
              <span class="tk-hint">Etapa em que a tarefa fica</span>
            </div>
            <div class="tk-ctl">
              <select class="tk-native-select" id="tk-col" tabindex="-1" aria-hidden="true">
                <option value="todo">A Fazer</option>
                <option value="doing">Em Progresso</option>
                <option value="done">Concluído</option>
              </select>
              <div class="tk-select-wrap">
                <button class="field tk-select-btn" id="tk-col-btn" type="button" onclick="toggleTaskSelect('tk-col')" aria-haspopup="listbox" aria-labelledby="tk-col-lbl tk-col-label">
                  <span class="tk-sel-val" id="tk-col-label"></span>
                  <svg class="tk-select-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                <div class="tk-select-menu" id="tk-col-menu"></div>
              </div>
            </div>
          </div>

          <div class="tk-row" role="radiogroup" aria-labelledby="tk-pr-lbl">
            <div class="tk-info">
              <span class="tk-label" id="tk-pr-lbl">Importância</span>
              <span class="tk-hint">Nível de prioridade da tarefa</span>
            </div>
            <div class="tk-ctl">
              <div class="tk-seg">
                <label class="tk-seg-opt tk-seg-opt--baixa"><input type="radio" name="tk-pr" value="baixa"><span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>Baixa</span></label>
                <label class="tk-seg-opt tk-seg-opt--media"><input type="radio" name="tk-pr" value="media" checked><span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/></svg>Média</span></label>
                <label class="tk-seg-opt tk-seg-opt--alta"><input type="radio" name="tk-pr" value="alta"><span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>Alta</span></label>
              </div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="tk-color-lbl">Cor</span>
              <span class="tk-hint">Usada no quadro e na agenda</span>
            </div>
            <div class="tk-ctl">
              <div class="col-opts" id="tk-colors" role="group" aria-labelledby="tk-color-lbl"></div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="tk-cat-lbl">Tipo</span>
              <span class="tk-hint">Agrupa a tarefa por assunto</span>
            </div>
            <div class="tk-ctl">
              <select class="tk-native-select" id="tk-cat" tabindex="-1" aria-hidden="true">
                <option value="geral">Geral</option>
                <option value="estudo">Estudo</option>
                <option value="projeto">Projeto</option>
                <option value="pessoal">Pessoal</option>
                <option value="urgente">Urgente</option>
              </select>
              <div class="tk-select-wrap">
                <button class="field tk-select-btn" id="tk-cat-btn" type="button" onclick="toggleTaskSelect('tk-cat')" aria-haspopup="listbox" aria-labelledby="tk-cat-lbl tk-cat-label">
                  <span class="tk-sel-val" id="tk-cat-label"></span>
                  <svg class="tk-select-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                <div class="tk-select-menu" id="tk-cat-menu"></div>
              </div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="tk-date-lbl">Data</span>
              <span class="tk-hint">Prazo da tarefa, opcional</span>
            </div>
            <div class="tk-ctl">
              <div class="date-pick-wrap" id="date-pick-wrap">
                <button type="button" class="date-pick-btn" onclick="toggleDatePick()" aria-haspopup="dialog" aria-labelledby="tk-date-lbl date-pick-label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                  <span id="date-pick-label">Sem data</span>
                </button>
                <div class="date-pick-pop" id="date-pick-pop">
                  <div class="dp-header">
                    <button type="button" class="dp-nav" onclick="dpChMon(-1)" aria-label="Mês anterior">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
                    </button>
                    <span class="dp-title" id="dp-title"></span>
                    <button type="button" class="dp-nav" onclick="dpChMon(1)" aria-label="Próximo mês">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
                    </button>
                  </div>
                  <div class="dp-grid" id="dp-grid"></div>
                  <div class="dp-footer">
                    <button type="button" class="dp-clear" onclick="dpClear()">Sem data</button>
                    <button type="button" class="dp-today" onclick="dpToday()">Hoje</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tk-actions">
            <button type="button" class="btn" onclick="closeTaskForm()">Cancelar</button>
            <button type="submit" class="btn pr" id="tk-submit">Criar tarefa</button>
          </div>

        </div>
      </div>
    </form>
  </div>

</div>
