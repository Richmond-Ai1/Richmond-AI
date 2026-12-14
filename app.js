(function (R) {
  'use strict';

  const state = {
    route: 'chat',
    uiLanguage: localStorage.getItem('richmond_ai_ui_lang') || R.config.defaultUiLanguage,
    chat: { activeHistoryId: null, messages: [], draft: '', isSending: false },
    translate: { sourceLang: 'auto', targetLang: 'en', sourceText: '', resultText: '', isLoading: false },
    report: {
      activeHistoryId: null, reportType: 'daily', outputLang: 'id',
      date: new Date().toISOString().slice(0, 10), author: '', tasks: '', blockers: '', nextSteps: '', output: '', isLoading: false
    },
    history: { filterType: 'all', searchQuery: '' }
  };

  const ROUTE_TITLES = { chat: 'navChat', translate: 'navTranslate', report: 'navReport', history: 'navHistory' };
  const viewContainer = document.getElementById('view-container');
  const pageTitleEl = document.getElementById('page-title');
  const uiLangSelect = document.getElementById('ui-lang-select');

  function updateBackendStatusUI() {
    const connected = Boolean(R.config.getBackendBaseUrl());
    const lang = state.uiLanguage;
    ['status-dot-desktop', 'status-dot-mobile'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('online', connected);
    });
    const dl = document.getElementById('status-label-desktop');
    const ml = document.getElementById('status-label-mobile');
    if (dl) dl.textContent = connected ? R.t(lang, 'backendConnected') : R.t(lang, 'frontendMode');
    if (ml) ml.textContent = connected ? 'API' : 'Frontend';
  }

  function updateStaticLabels() {
    const lang = state.uiLanguage;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = R.t(lang, el.getAttribute('data-i18n'));
    });
    pageTitleEl.textContent = R.t(lang, ROUTE_TITLES[state.route] || 'navChat');
    updateBackendStatusUI();
  }

  function syncNavButtons() {
    document.querySelectorAll('[data-route]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === state.route);
    });
  }

  async function renderCurrentView() {
    updateStaticLabels();
    syncNavButtons();
    const ctx = { onStateChange: renderCurrentView, navigateTo: navigateTo };
    if (state.route === 'chat') R.views.renderChat(viewContainer, state, ctx);
    else if (state.route === 'translate') R.views.renderTranslate(viewContainer, state, ctx);
    else if (state.route === 'report') R.views.renderReport(viewContainer, state, ctx);
    else if (state.route === 'history') await R.views.renderHistory(viewContainer, state, ctx);
  }

  function navigateTo(route) {
    if (!ROUTE_TITLES[route]) return;
    state.route = route;
    if (window.location.hash !== '#' + route) window.location.hash = route;
    renderCurrentView();
  }

  document.querySelectorAll('[data-route]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.route));
  });

  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (ROUTE_TITLES[h] && h !== state.route) { state.route = h; renderCurrentView(); }
  });

  const initialHash = window.location.hash.replace('#', '');
  if (ROUTE_TITLES[initialHash]) state.route = initialHash;

  uiLangSelect.value = state.uiLanguage;
  uiLangSelect.addEventListener('change', () => {
    state.uiLanguage = uiLangSelect.value;
    localStorage.setItem('richmond_ai_ui_lang', state.uiLanguage);
    renderCurrentView();
  });

  const backendModal = document.getElementById('backend-modal');
  const backendUrlInput = document.getElementById('backend-url-input');
  const backendTestResult = document.getElementById('backend-test-result');

  function openModal() {
    backendUrlInput.value = R.config.getBackendBaseUrl();
    backendTestResult.textContent = '';
    backendModal.classList.remove('hidden');
  }

  document.getElementById('backend-status-btn-desktop').addEventListener('click', openModal);
  document.getElementById('backend-status-btn-mobile').addEventListener('click', openModal);
  document.getElementById('close-backend-modal').addEventListener('click', () => backendModal.classList.add('hidden'));
  document.getElementById('save-backend-url').addEventListener('click', () => {
    const saved = R.config.setBackendBaseUrl(backendUrlInput.value);
    updateBackendStatusUI();
    backendTestResult.textContent = saved ? 'Saved: ' + saved : 'Frontend mode active.';
    setTimeout(() => backendModal.classList.add('hidden'), 350);
  });
  document.getElementById('clear-backend-url').addEventListener('click', () => {
    backendUrlInput.value = ''; R.config.setBackendBaseUrl('');
    updateBackendStatusUI(); backendModal.classList.add('hidden');
  });

  renderCurrentView();
})(window.RichmondAI = window.RichmondAI || {});