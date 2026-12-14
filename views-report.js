(function (R) {
  'use strict';

  R.views = R.views || {};

  R.views.renderReport = function (container, state, ctx) {
    const { escapeHtml, generateId, copyToClipboard, downloadTextFile, showToast } = R.utils;
    const t = R.t;
    const lang = state.uiLanguage;
    const rp = state.report;

    container.innerHTML = `
      <div class="panel-max">
        <div class="card">
          <div class="form-grid">
            <div>
              <label class="field-label" for="rp-type">${escapeHtml(t(lang, 'reportType'))}</label>
              <select id="rp-type" class="select-input">
                <option value="daily" ${rp.reportType === 'daily' ? 'selected' : ''}>${escapeHtml(t(lang, 'reportDaily'))}</option>
                <option value="weekly" ${rp.reportType === 'weekly' ? 'selected' : ''}>${escapeHtml(t(lang, 'reportWeekly'))}</option>
                <option value="project" ${rp.reportType === 'project' ? 'selected' : ''}>${escapeHtml(t(lang, 'reportProject'))}</option>
                <option value="incident" ${rp.reportType === 'incident' ? 'selected' : ''}>${escapeHtml(t(lang, 'reportIncident'))}</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="rp-lang">${escapeHtml(t(lang, 'outputLang'))}</label>
              <select id="rp-lang" class="select-input">
                <option value="id" ${rp.outputLang === 'id' ? 'selected' : ''}>${escapeHtml(t(lang, 'langId'))}</option>
                <option value="zh-CN" ${rp.outputLang === 'zh-CN' ? 'selected' : ''}>${escapeHtml(t(lang, 'langZh'))}</option>
                <option value="en" ${rp.outputLang === 'en' ? 'selected' : ''}>${escapeHtml(t(lang, 'langEn'))}</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="rp-date">${escapeHtml(t(lang, 'reportDate'))}</label>
              <input type="date" id="rp-date" class="text-input" value="${escapeHtml(rp.date)}" />
            </div>
          </div>
          <div style="margin-top:12px;">
            <label class="field-label" for="rp-author">${escapeHtml(t(lang, 'authorLabel'))}</label>
            <input type="text" id="rp-author" class="text-input" placeholder="${escapeHtml(t(lang, 'authorPlaceholder'))}" value="${escapeHtml(rp.author)}" />
          </div>
        </div>
        <div class="two-col">
          <div class="card">
            <div class="toolbar-row" style="margin-bottom:6px;">
              <label class="field-label" for="rp-tasks" style="margin:0;">${escapeHtml(t(lang, 'tasksLabel'))}</label>
              <span class="badge">${escapeHtml(t(lang, 'detectedLabel'))}: <strong id="rp-detect-label">&nbsp;${escapeHtml(R.getLanguageLabel(R.detectLanguage(rp.tasks), lang))}</strong></span>
            </div>
            <textarea id="rp-tasks" class="textarea-input" rows="4" placeholder="${escapeHtml(t(lang, 'tasksPlaceholder'))}">${escapeHtml(rp.tasks)}</textarea>
            <label class="field-label" for="rp-blockers" style="margin-top:12px;">${escapeHtml(t(lang, 'blockersLabel'))}</label>
            <textarea id="rp-blockers" class="textarea-input" rows="2" placeholder="${escapeHtml(t(lang, 'blockersPlaceholder'))}">${escapeHtml(rp.blockers)}</textarea>
            <label class="field-label" for="rp-next" style="margin-top:12px;">${escapeHtml(t(lang, 'nextStepsLabel'))}</label>
            <textarea id="rp-next" class="textarea-input" rows="2" placeholder="${escapeHtml(t(lang, 'nextStepsPlaceholder'))}">${escapeHtml(rp.nextSteps)}</textarea>
            <button type="button" class="btn btn-primary" id="rp-generate-btn" style="width:100%;margin-top:12px;" ${rp.isLoading ? 'disabled' : ''}>${escapeHtml(t(lang, 'generateReport'))}</button>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:10px;">
            <div class="toolbar-row">
              <label class="field-label" for="rp-output" style="margin:0;">${escapeHtml(t(lang, 'editableResult'))}</label>
              <span class="muted-text" id="rp-word-count"></span>
            </div>
            <textarea id="rp-output" class="textarea-input" rows="12" style="flex:1;">${escapeHtml(rp.output)}</textarea>
            <div class="toolbar-group">
              <button type="button" class="btn btn-secondary btn-sm" id="rp-copy-btn">${escapeHtml(t(lang, 'copy'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="rp-download-btn">${escapeHtml(t(lang, 'downloadMd'))}</button>
              <button type="button" class="btn btn-primary btn-sm" id="rp-save-btn">${escapeHtml(t(lang, 'saveReport'))}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const outEl = container.querySelector('#rp-output');
    const wcEl = container.querySelector('#rp-word-count');
    function updateWC() { wcEl.textContent = (outEl.value.trim() ? outEl.value.trim().split(/\s+/).length : 0) + ' words'; }
    updateWC();

    container.querySelector('#rp-type').addEventListener('change', (e) => (rp.reportType = e.target.value));
    container.querySelector('#rp-lang').addEventListener('change', (e) => (rp.outputLang = e.target.value));
    container.querySelector('#rp-date').addEventListener('change', (e) => (rp.date = e.target.value));
    container.querySelector('#rp-author').addEventListener('input', (e) => (rp.author = e.target.value));
    container.querySelector('#rp-tasks').addEventListener('input', (e) => {
      rp.tasks = e.target.value;
      container.querySelector('#rp-detect-label').textContent = ' ' + R.getLanguageLabel(R.detectLanguage(rp.tasks), lang);
    });
    container.querySelector('#rp-blockers').addEventListener('input', (e) => (rp.blockers = e.target.value));
    container.querySelector('#rp-next').addEventListener('input', (e) => (rp.nextSteps = e.target.value));
    outEl.addEventListener('input', () => { rp.output = outEl.value; updateWC(); });

    container.querySelector('#rp-generate-btn').addEventListener('click', async () => {
      if (rp.isLoading) return;
      rp.isLoading = true; ctx.onStateChange();
      const res = await R.aiService.generateReport({
        reportType: rp.reportType, language: rp.outputLang, date: rp.date,
        author: rp.author, tasks: rp.tasks, blockers: rp.blockers, nextSteps: rp.nextSteps
      });
      rp.output = res.reportText; rp.isLoading = false; ctx.onStateChange();
    });
    container.querySelector('#rp-copy-btn').addEventListener('click', async () => {
      if (await copyToClipboard(rp.output)) showToast(t(lang, 'copied'));
    });
    container.querySelector('#rp-download-btn').addEventListener('click', () => {
      if (!rp.output.trim()) return showToast(t(lang, 'nothingToSave'));
      downloadTextFile('richmond-report-' + (rp.date || 'draft') + '.md', rp.output, t(lang, 'downloadFallback'));
    });
    container.querySelector('#rp-save-btn').addEventListener('click', async () => {
      if (!rp.output.trim()) return showToast(t(lang, 'nothingToSave'));
      const saved = await R.historyStore.save({
        id: rp.activeHistoryId || generateId('report'), type: 'report',
        title: rp.reportType.toUpperCase() + ' — ' + (rp.date || 'Draft'),
        preview: rp.output.replace(/#/g, '').trim().slice(0, 90), language: rp.outputLang,
        payload: {
          reportType: rp.reportType, outputLang: rp.outputLang, date: rp.date, author: rp.author,
          tasks: rp.tasks, blockers: rp.blockers, nextSteps: rp.nextSteps, output: rp.output
        }
      });
      rp.activeHistoryId = saved.id;
      showToast(t(lang, 'savedSuccess'));
    });
  };

  R.views.renderHistory = async function (container, state, ctx) {
    const { escapeHtml, formatTime, showConfirmModal } = R.utils;
    const t = R.t;
    const lang = state.uiLanguage;
    const hs = state.history;

    container.innerHTML = `
      <div class="panel-max">
        <div class="card">
          <div class="toolbar-row">
            <div class="toolbar-group">
              <button type="button" class="btn btn-sm ${hs.filterType === 'all' ? 'btn-primary' : 'btn-secondary'}" data-filter="all">${escapeHtml(t(lang, 'filterAll'))}</button>
              <button type="button" class="btn btn-sm ${hs.filterType === 'chat' ? 'btn-primary' : 'btn-secondary'}" data-filter="chat">${escapeHtml(t(lang, 'filterChat'))}</button>
              <button type="button" class="btn btn-sm ${hs.filterType === 'report' ? 'btn-primary' : 'btn-secondary'}" data-filter="report">${escapeHtml(t(lang, 'filterReport'))}</button>
            </div>
            <button type="button" class="btn btn-danger btn-sm" id="hs-clear-all">${escapeHtml(t(lang, 'clearAllHistory'))}</button>
          </div>
          <div style="margin-top:12px;">
            <input type="search" id="hs-search-input" class="text-input" placeholder="${escapeHtml(t(lang, 'historySearch'))}" value="${escapeHtml(hs.searchQuery)}" />
          </div>
        </div>
        <div class="history-list" id="hs-list-container"></div>
      </div>
    `;

    const listEl = container.querySelector('#hs-list-container');
    async function renderList() {
      const items = await R.historyStore.list({ type: hs.filterType, query: hs.searchQuery });
      listEl.innerHTML = items.length === 0
        ? `<div class="card"><p class="muted-text" style="margin:0;text-align:center;">${escapeHtml(t(lang, 'emptyHistory'))}</p></div>`
        : items.map((item) => `
          <div class="card history-card">
            <div class="history-info">
              <div class="toolbar-group" style="margin-bottom:6px;">
                <span class="badge">${escapeHtml(item.type.toUpperCase())}</span>
                <span class="badge">${escapeHtml(item.language || 'id')}</span>
                <span class="muted-text">${escapeHtml(formatTime(item.updatedAt))}</span>
              </div>
              <h3 class="history-title">${escapeHtml(item.title)}</h3>
              <p class="history-snippet">${escapeHtml(item.preview)}</p>
            </div>
            <div class="toolbar-group">
              <button type="button" class="btn btn-primary btn-sm hs-open-btn" data-id="${escapeHtml(item.id)}">${escapeHtml(t(lang, 'open'))}</button>
              <button type="button" class="btn btn-danger btn-sm hs-del-btn" data-id="${escapeHtml(item.id)}">${escapeHtml(t(lang, 'delete'))}</button>
            </div>
          </div>
        `).join('');

      listEl.querySelectorAll('.hs-open-btn').forEach((b) => b.addEventListener('click', async () => {
        const rec = await R.historyStore.getById(b.dataset.id);
        if (!rec) return;
        if (rec.type === 'chat') {
          state.chat.activeHistoryId = rec.id;
          state.chat.messages = Array.isArray(rec.payload && rec.payload.messages) ? rec.payload.messages.slice() : [];
          ctx.navigateTo('chat');
        } else if (rec.type === 'report') {
          state.report = Object.assign({}, state.report, { activeHistoryId: rec.id, isLoading: false }, rec.payload || {});
          ctx.navigateTo('report');
        }
      }));
      listEl.querySelectorAll('.hs-del-btn').forEach((b) => b.addEventListener('click', async () => {
        if (await showConfirmModal(t(lang, 'confirmDelete'))) { await R.historyStore.remove(b.dataset.id); renderList(); }
      }));
    }

    await renderList();
    container.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { hs.filterType = b.dataset.filter; ctx.onStateChange(); }));
    container.querySelector('#hs-search-input').addEventListener('input', (e) => { hs.searchQuery = e.target.value; renderList(); });
    container.querySelector('#hs-clear-all').addEventListener('click', async () => {
      const cur = await R.historyStore.list({ type: hs.filterType, query: hs.searchQuery });
      if (cur.length && (await showConfirmModal(t(lang, 'confirmClearAll')))) { await R.historyStore.clearAll(); renderList(); }
    });
  };
})(window.RichmondAI = window.RichmondAI || {});