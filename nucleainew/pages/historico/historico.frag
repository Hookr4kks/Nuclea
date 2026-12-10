<!-- HISTÓRICO -->
<div class="panel panel-historico" id="p-historico">
  <div class="hist-search-wrap">
    <svg class="hist-search-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
    <input class="field hist-search" id="hist-search" type="text" autocomplete="off"
      aria-label="Buscar nas conversas"
      aria-keyshortcuts="/"
      placeholder="Buscar nas conversas..."
      oninput="renderHistorico(this.value)"
      onkeydown="if(event.key==='Escape'){this.value='';renderHistorico('');this.blur();}"/>
    <kbd class="hist-kbd" aria-hidden="true">/</kbd>
  </div>
  <div class="hist-list" id="hist-list"></div>
</div>
