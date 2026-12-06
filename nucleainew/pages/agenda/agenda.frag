<!-- AGENDA -->
<div class="panel panel-agenda" id="p-agenda">

  <!-- Barra: mês, navegação, hoje e novo evento -->
  <div class="ag-toolbar">
    <div class="ag-toolbar-l">
      <h2 class="cal-t" id="cal-ti"></h2>
      <div class="cal-nav">
        <button type="button" class="cal-nb" onclick="chMon(-1)" aria-label="Mês anterior" title="Mês anterior">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
        </button>
        <button type="button" class="cal-nb" onclick="chMon(1)" aria-label="Próximo mês" title="Próximo mês">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </div>
      <button type="button" class="btn ag-today-btn" onclick="goToday()">Hoje</button>
    </div>
    <button type="button" class="btn pr ag-add-btn" onclick="openEvtForm()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
      <span>Novo evento</span>
    </button>
  </div>

  <div class="ag-body">

    <!-- Calendário em blocos -->
    <div class="ag-cal">
      <div class="cal-head" aria-hidden="true">
        <div class="cal-dn">Dom</div><div class="cal-dn">Seg</div><div class="cal-dn">Ter</div><div class="cal-dn">Qua</div><div class="cal-dn">Qui</div><div class="cal-dn">Sex</div><div class="cal-dn">Sáb</div>
      </div>
      <div class="cal-g" id="cal-g"></div>
    </div>

    <!-- Lista de eventos do dia selecionado -->
    <aside class="ag-list" aria-labelledby="ag-list-ti">
      <div class="ag-list-hd">
        <div class="ag-list-ti" id="ag-list-ti">Lista de eventos</div>
        <div class="ag-list-sub" id="evts-hd">Hoje</div>
      </div>
      <div class="ag-list-body" id="evts-list"></div>
    </aside>

  </div>

  <!-- Painel de evento. Mesmo padrão das Configurações e do painel de tarefa:
       cabeçalho com ícone, linhas rótulo + dica à esquerda e controle à direita, rodapé com borda. -->
  <div class="tk-modal" id="ag-modal" hidden>
    <div class="tk-modal-bg" onclick="closeEvtForm()"></div>
    <form class="tk-dialog" id="ag-form" role="dialog" aria-modal="true" aria-labelledby="ag-modal-title" novalidate onsubmit="return addEvt(event)">

      <div class="tk-head">
        <div class="tk-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M12 14v4M10 16h4"/></svg>
        </div>
        <div class="tk-head-lb">
          <h3 class="tk-dialog-title" id="ag-modal-title">Novo evento</h3>
          <small class="tk-head-sub">Preencha as informações do evento</small>
        </div>
        <button type="button" class="tk-x" onclick="closeEvtForm()" aria-label="Fechar painel" title="Fechar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="tk-body">
        <div class="tk-fields">

          <div class="tk-row tk-row--top">
            <div class="tk-info">
              <label class="tk-label" for="ev-ti">Título</label>
              <span class="tk-hint">Nome do evento</span>
            </div>
            <div class="tk-ctl">
              <input class="field" id="ev-ti" type="text" maxlength="80" autocomplete="off" placeholder="Ex: Prova de matemática" aria-describedby="ev-ti-err" oninput="agSetErr('')" />
              <div class="tk-err" id="ev-ti-err" role="alert"></div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="ev-dt-lbl">Data</span>
              <span class="tk-hint">Dia em que acontece</span>
            </div>
            <div class="tk-ctl">
              <div class="agenda-pick-row">
                <input id="ev-dt" type="hidden"/>
                <button class="field ag-pick-btn" id="ev-dt-btn" type="button" onclick="toggleAgendaDatePick()" aria-haspopup="dialog" aria-labelledby="ev-dt-lbl ev-dt-label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                  <span id="ev-dt-label">Escolher data</span>
                </button>
                <div class="ag-date-pop" id="ag-date-pop">
                  <div class="agp-header">
                    <button class="agp-nav" type="button" onclick="agDateChMon(-1)" aria-label="Mês anterior">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
                    </button>
                    <span class="agp-title" id="ag-date-title"></span>
                    <button class="agp-nav" type="button" onclick="agDateChMon(1)" aria-label="Próximo mês">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
                    </button>
                  </div>
                  <div class="agp-grid" id="ag-date-grid"></div>
                  <div class="agp-footer">
                    <button type="button" onclick="agDateToday()">Hoje</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="ev-tm-lbl">Horário</span>
              <span class="tk-hint">Deixe em branco para o dia todo</span>
            </div>
            <div class="tk-ctl">
              <div class="agenda-pick-row">
                <input id="ev-tm" type="hidden"/>
                <button class="field ag-pick-btn" id="ev-tm-btn" type="button" onclick="toggleAgendaTimePick()" aria-haspopup="listbox" aria-labelledby="ev-tm-lbl ev-tm-label">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                  <span id="ev-tm-label">Dia todo</span>
                </button>
                <div class="ag-time-pop" id="ag-time-pop"></div>
              </div>
            </div>
          </div>

          <div class="tk-row">
            <div class="tk-info">
              <span class="tk-label" id="ev-col-lbl">Cor</span>
              <span class="tk-hint">Cor usada no calendário</span>
            </div>
            <div class="tk-ctl">
              <div class="col-opts" id="col-opts" role="group" aria-labelledby="ev-col-lbl"></div>
            </div>
          </div>

          <div class="tk-actions">
            <button type="button" class="btn" onclick="closeEvtForm()">Cancelar</button>
            <button type="submit" class="btn pr">Criar evento</button>
          </div>

        </div>
      </div>
    </form>
  </div>

</div>
