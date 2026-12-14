(function (R) {
  'use strict';

  R.views = R.views || {};

  R.views.renderChat = function (container, state, ctx) {
    const { escapeHtml, formatTime, generateId, copyToClipboard, showToast } = R.utils;
    const t = R.t;
    const lang = state.uiLanguage;
    const chat = state.chat;
    const quickPrompts = t(lang, 'quickPrompts');

    container.innerHTML = `
      <div class="chat-layout">
        <div class="toolbar-row">
          <div class="toolbar-group">
            <button type="button" class="btn btn-secondary btn-sm" id="new-chat-btn">+ ${escapeHtml(t(lang, 'newChat'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="save-chat-btn">${escapeHtml(t(lang, 'saveChat'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="clear-chat-btn">${escapeHtml(t(lang, 'clearChat'))}</button>
          </div>
          <span class="badge">${escapeHtml(t(lang, 'detectedLabel'))}: <strong id="chat-detect-label">&nbsp;${escapeHtml(R.getLanguageLabel(R.detectLanguage(chat.draft), lang))}</strong></span>
        </div>

        <div class="chat-messages" id="chat-messages">
          ${chat.messages.length === 0 ? `
            <div class="empty-state card">
              <h2>${escapeHtml(t(lang, 'chatWelcomeTitle'))}</h2>
              <p class="muted-text">${escapeHtml(t(lang, 'chatWelcomeDesc'))}</p>
              <div class="prompt-chips">
                ${quickPrompts.map((p, i) => `<button type="button" class="chip-btn" data-prompt-idx="${i}">${escapeHtml(p)}</button>`).join('')}
              </div>
            </div>
          ` : chat.messages.map((msg, idx) => `
            <div class="msg-row ${msg.role === 'user' ? 'user' : 'assistant'}">
              <div class="msg-bubble">${escapeHtml(msg.content)}</div>
              <div class="msg-meta">
                <span>${msg.role === 'user' ? 'You' : 'Richmond AI'}</span>
                <span>•</span>
                <span>${escapeHtml(formatTime(msg.timestamp))}</span>
                ${msg.language ? `<span class="badge">${escapeHtml(msg.language)}</span>` : ''}
                <button type="button" class="icon-btn copy-msg-btn" data-msg-idx="${idx}" title="${escapeHtml(t(lang, 'copy'))}">⧉</button>
                ${msg.role === 'assistant' && idx === chat.messages.length - 1 ? `<button type="button" class="icon-btn retry-msg-btn" title="${escapeHtml(t(lang, 'retry'))}">↻</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <form class="chat-composer" id="chat-form">
          <div class="composer-row">
            <textarea id="chat-input" rows="1" placeholder="${escapeHtml(t(lang, 'chatPlaceholder'))}">${escapeHtml(chat.draft)}</textarea>
            <button type="submit" class="btn btn-primary" ${chat.isSending ? 'disabled' : ''}>${escapeHtml(chat.isSending ? t(lang, 'sending') : t(lang, 'send'))}</button>
          </div>
        </form>
      </div>
    `;

    const messagesEl = container.querySelector('#chat-messages');
    const inputEl = container.querySelector('#chat-input');
    const detectEl = container.querySelector('#chat-detect-label');
    messagesEl.scrollTop = messagesEl.scrollHeight;

    async function submitMessage(overrideText) {
      const content = (overrideText !== undefined ? overrideText : inputEl.value).trim();
      if (!content || chat.isSending) return;
      const msgLang = R.detectLanguage(content);
      chat.messages.push({ role: 'user', content: content, language: msgLang, timestamp: new Date().toISOString() });
      if (overrideText === undefined) chat.draft = '';
      chat.isSending = true;
      ctx.onStateChange();

      const res = await R.aiService.sendChat({
        messages: chat.messages.map((m) => ({ role: m.role, content: m.content })),
        uiLanguage: state.uiLanguage,
        detectedLanguage: msgLang
      });

      chat.messages.push({ role: 'assistant', content: res.reply, language: msgLang, timestamp: new Date().toISOString() });
      chat.isSending = false;
      const firstUser = chat.messages.find((m) => m.role === 'user');
      const saved = await R.historyStore.save({
        id: chat.activeHistoryId || generateId('chat'), type: 'chat',
        title: (firstUser ? firstUser.content : 'Richmond AI Chat').slice(0, 48),
        preview: res.reply.slice(0, 90), language: msgLang, payload: { messages: chat.messages }
      });
      chat.activeHistoryId = saved.id;
      ctx.onStateChange();
    }

    inputEl.addEventListener('input', () => {
      chat.draft = inputEl.value;
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight, 140) + 'px';
      detectEl.textContent = ' ' + R.getLanguageLabel(R.detectLanguage(chat.draft), lang);
    });
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitMessage(); }
    });
    container.querySelector('#chat-form').addEventListener('submit', (e) => { e.preventDefault(); submitMessage(); });
    container.querySelectorAll('.chip-btn').forEach((b) => b.addEventListener('click', () => submitMessage(quickPrompts[Number(b.dataset.promptIdx)])));
    container.querySelector('#new-chat-btn').addEventListener('click', () => { chat.activeHistoryId = null; chat.messages = []; chat.draft = ''; ctx.onStateChange(); });
    container.querySelector('#clear-chat-btn').addEventListener('click', () => { chat.messages = []; chat.draft = ''; ctx.onStateChange(); });
    container.querySelector('#save-chat-btn').addEventListener('click', async () => {
      if (chat.messages.length === 0) return showToast(t(lang, 'nothingToSave'));
      const firstUser = chat.messages.find((m) => m.role === 'user');
      const lastMsg = chat.messages[chat.messages.length - 1];
      const saved = await R.historyStore.save({
        id: chat.activeHistoryId || generateId('chat'), type: 'chat',
        title: (firstUser ? firstUser.content : 'Richmond AI Chat').slice(0, 48),
        preview: (lastMsg ? lastMsg.content : '').slice(0, 90),
        language: (chat.messages[0] && chat.messages[0].language) || lang,
        payload: { messages: chat.messages }
      });
      chat.activeHistoryId = saved.id;
      showToast(t(lang, 'savedSuccess'));
    });
    container.querySelectorAll('.copy-msg-btn').forEach((b) => {
      b.addEventListener('click', async () => {
        const msg = chat.messages[Number(b.dataset.msgIdx)];
        if (msg && (await copyToClipboard(msg.content))) showToast(t(lang, 'copied'));
      });
    });
    const retryBtn = container.querySelector('.retry-msg-btn');
    if (retryBtn) retryBtn.addEventListener('click', async () => {
      if (chat.messages.length < 2 || chat.isSending) return;
      chat.messages.pop();
      await submitMessage(chat.messages.pop().content);
    });
  };

  R.views.renderTranslate = function (container, state, ctx) {
    const { escapeHtml, copyToClipboard, showToast } = R.utils;
    const t = R.t;
    const lang = state.uiLanguage;
    const tr = state.translate;

    container.innerHTML = `
      <div class="panel-max">
        <div class="card">
          <div class="lang-bar">
            <select id="tr-source-lang" class="select-input">
              <option value="auto" ${tr.sourceLang === 'auto' ? 'selected' : ''}>${escapeHtml(t(lang, 'autoDetect'))}</option>
              <option value="id" ${tr.sourceLang === 'id' ? 'selected' : ''}>${escapeHtml(t(lang, 'langId'))}</option>
              <option value="zh-CN" ${tr.sourceLang === 'zh-CN' ? 'selected' : ''}>${escapeHtml(t(lang, 'langZh'))}</option>
              <option value="en" ${tr.sourceLang === 'en' ? 'selected' : ''}>${escapeHtml(t(lang, 'langEn'))}</option>
            </select>
            <button type="button" class="icon-btn" id="tr-swap-btn" title="${escapeHtml(t(lang, 'swap'))}">⇄</button>
            <select id="tr-target-lang" class="select-input">
              <option value="id" ${tr.targetLang === 'id' ? 'selected' : ''}>${escapeHtml(t(lang, 'langId'))}</option>
              <option value="zh-CN" ${tr.targetLang === 'zh-CN' ? 'selected' : ''}>${escapeHtml(t(lang, 'langZh'))}</option>
              <option value="en" ${tr.targetLang === 'en' ? 'selected' : ''}>${escapeHtml(t(lang, 'langEn'))}</option>
            </select>
          </div>
          <div class="toolbar-row" style="margin-top:12px;">
            <span class="badge">${escapeHtml(t(lang, 'detectedLabel'))}: <strong id="tr-detect-label">&nbsp;${escapeHtml(R.getLanguageLabel(R.detectLanguage(tr.sourceText), lang))}</strong></span>
            <span class="muted-text" id="tr-char-count">${tr.sourceText.length} chars</span>
          </div>
        </div>
        <div class="two-col">
          <div class="card">
            <div class="toolbar-row" style="margin-bottom:8px;">
              <label class="field-label" for="tr-source-text" style="margin:0;">${escapeHtml(t(lang, 'sourceText'))}</label>
              <button type="button" class="btn btn-secondary btn-sm" id="tr-clear-btn">${escapeHtml(t(lang, 'clear'))}</button>
            </div>
            <textarea id="tr-source-text" class="textarea-input" rows="6" placeholder="${escapeHtml(t(lang, 'sourcePlaceholder'))}">${escapeHtml(tr.sourceText)}</textarea>
            <button type="button" class="btn btn-primary" id="tr-run-btn" style="width:100%;margin-top:10px;" ${tr.isLoading ? 'disabled' : ''}>${escapeHtml(tr.isLoading ? t(lang, 'translating') : t(lang, 'translateBtn'))}</button>
          </div>
          <div class="card">
            <div class="toolbar-row" style="margin-bottom:8px;">
              <span class="field-label" style="margin:0;">${escapeHtml(t(lang, 'targetText'))}</span>
              <button type="button" class="btn btn-secondary btn-sm" id="tr-copy-btn">${escapeHtml(t(lang, 'copy'))}</button>
            </div>
            <div class="output-box">${escapeHtml(tr.resultText)}</div>
            <div class="toolbar-group" style="margin-top:10px;">
              <button type="button" class="btn btn-secondary btn-sm" id="tr-to-chat-btn">${escapeHtml(t(lang, 'sendToChat'))}</button>
              <button type="button" class="btn btn-secondary btn-sm" id="tr-to-report-btn">${escapeHtml(t(lang, 'useInReport'))}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const srcSel = container.querySelector('#tr-source-lang');
    const tgtSel = container.querySelector('#tr-target-lang');
    const srcTxt = container.querySelector('#tr-source-text');
    srcSel.addEventListener('change', () => {
      tr.sourceLang = srcSel.value;
      if (tr.sourceLang !== 'auto' && tr.sourceLang === tr.targetLang) { tr.targetLang = tr.sourceLang === 'en' ? 'id' : 'en'; tgtSel.value = tr.targetLang; }
    });
    tgtSel.addEventListener('change', () => {
      tr.targetLang = tgtSel.value;
      if (tr.sourceLang !== 'auto' && tr.sourceLang === tr.targetLang) { tr.sourceLang = tr.targetLang === 'en' ? 'id' : 'en'; srcSel.value = tr.sourceLang; }
    });
    container.querySelector('#tr-swap-btn').addEventListener('click', () => {
      const res = tr.sourceLang === 'auto' ? R.detectLanguage(tr.sourceText) : tr.sourceLang;
      const valid = ['id', 'zh-CN', 'en'].includes(res) ? res : 'id';
      if (valid === tr.targetLang) return;
      tr.sourceLang = tr.targetLang; tr.targetLang = valid;
      if (tr.resultText) { tr.sourceText = tr.resultText; tr.resultText = ''; }
      ctx.onStateChange();
    });
    srcTxt.addEventListener('input', () => {
      tr.sourceText = srcTxt.value;
      container.querySelector('#tr-char-count').textContent = tr.sourceText.length + ' chars';
      container.querySelector('#tr-detect-label').textContent = ' ' + R.getLanguageLabel(R.detectLanguage(tr.sourceText), lang);
    });
    container.querySelector('#tr-clear-btn').addEventListener('click', () => { tr.sourceText = ''; tr.resultText = ''; ctx.onStateChange(); });
    container.querySelector('#tr-run-btn').addEventListener('click', async () => {
      if (!tr.sourceText.trim() || tr.isLoading) return;
      const eff = tr.sourceLang === 'auto' ? R.detectLanguage(tr.sourceText) : tr.sourceLang;
      tr.isLoading = true; ctx.onStateChange();
      const res = await R.aiService.translate({ text: tr.sourceText, sourceLang: eff === 'unknown' ? 'en' : eff, targetLang: tr.targetLang });
      tr.resultText = res.translatedText; tr.isLoading = false; ctx.onStateChange();
    });
    container.querySelector('#tr-copy-btn').addEventListener('click', async () => {
      if (await copyToClipboard(tr.resultText)) showToast(t(lang, 'copied'));
    });
    container.querySelector('#tr-to-chat-btn').addEventListener('click', () => {
      const txt = tr.resultText || tr.sourceText;
      if (txt.trim()) { state.chat.draft = txt; ctx.navigateTo('chat'); }
    });
    container.querySelector('#tr-to-report-btn').addEventListener('click', () => {
      const txt = tr.resultText || tr.sourceText;
      if (txt.trim()) { state.report.tasks = txt; ctx.navigateTo('report'); }
    });
  };
})(window.RichmondAI = window.RichmondAI || {});