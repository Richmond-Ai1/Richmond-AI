(function (R) {
  'use strict';

  const BACKEND_KEY = 'richmond_ai_backend_url';
  const HISTORY_KEY = 'richmond_ai_history_v1';

  R.config = {
    defaultUiLanguage: 'id',
    requestTimeoutMs: 45000,
    getBackendBaseUrl() {
      return (localStorage.getItem(BACKEND_KEY) || 'https://richmond-ai.oonhans280.workers.dev').trim().replace(/\/+$/, '');
    },
    setBackendBaseUrl(url) {
      let cleaned = (url || '').trim().replace(/\/+$/, '');
      if (!cleaned) {
        localStorage.removeItem(BACKEND_KEY);
        return '';
      }
      if (!/^https?:\/\//i.test(cleaned)) cleaned = 'https://' + cleaned;
      localStorage.setItem(BACKEND_KEY, cleaned);
      return cleaned;
    }
  };

  R.utils = {
    escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    generateId(prefix) {
      if (typeof crypto !== 'undefined' && crypto.randomUUID) return prefix + '_' + crypto.randomUUID();
      return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
    },
    formatTime(iso) {
      try { return new Date(iso).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }); }
      catch (e) { return iso || ''; }
    },
    async copyToClipboard(text) {
      if (!text) return false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (e) {}
      try {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(temp);
        temp.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(temp);
        return ok;
      } catch (e) { return false; }
    },
    downloadTextFile(filename, content, fallbackMsg) {
      try {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (e) { if (fallbackMsg) R.utils.showToast(fallbackMsg); }
    },
    showToast(message) {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const el = document.createElement('div');
      el.className = 'toast'; el.textContent = message;
      container.appendChild(el);
      setTimeout(() => el.remove(), 2600);
    },
    showConfirmModal(message) {
      return new Promise((resolve) => {
        const modal = document.getElementById('confirm-modal');
        const msgEl = document.getElementById('confirm-message');
        const cancelBtn = document.getElementById('confirm-cancel-btn');
        const okBtn = document.getElementById('confirm-ok-btn');
        msgEl.textContent = message;
        modal.classList.remove('hidden');
        function done(res) {
          modal.classList.add('hidden');
          cancelBtn.removeEventListener('click', onCancel);
          okBtn.removeEventListener('click', onOk);
          resolve(res);
        }
        function onCancel() { done(false); }
        function onOk() { done(true); }
        cancelBtn.addEventListener('click', onCancel);
        okBtn.addEventListener('click', onOk);
      });
    }
  };

  function readHistoryRaw() {
    try {
      const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
  }

  R.historyStore = {
    async list(opts) {
      const type = (opts && opts.type) || 'all';
      const q = ((opts && opts.query) || '').trim().toLowerCase();
      return readHistoryRaw()
        .filter((x) => (type === 'all' ? true : x.type === type))
        .filter((x) => !q || (x.title || '').toLowerCase().includes(q) || (x.preview || '').toLowerCase().includes(q))
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    },
    async getById(id) { return readHistoryRaw().find((x) => x.id === id) || null; },
    async save(entry) {
      const items = readHistoryRaw();
      const now = new Date().toISOString();
      const id = entry.id || R.utils.generateId(entry.type || 'item');
      const idx = items.findIndex((x) => x.id === id);
      const rec = {
        id: id, type: entry.type, title: entry.title || 'Untitled',
        preview: entry.preview || '', language: entry.language || 'id',
        payload: entry.payload, createdAt: idx >= 0 ? items[idx].createdAt : now, updatedAt: now
      };
      if (idx >= 0) items[idx] = rec; else items.unshift(rec);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
      return rec;
    },
    async remove(id) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(readHistoryRaw().filter((x) => x.id !== id)));
    },
    async clearAll() { localStorage.removeItem(HISTORY_KEY); }
  };

  async function postToBackend(endpoint, payload) {
    let base = R.config.getBackendBaseUrl();
    if (!base) return { ok: false, reason: 'NO_BACKEND' };
    if (!/^https?:\/\//i.test(base)) base = 'https://' + base;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), R.config.requestTimeoutMs);
    try {
      const res = await fetch(base + endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload), signal: ctrl.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, reason: 'SERVER_ERROR', error: data.error || ('HTTP ' + res.status) };
      return { ok: true, data: data };
    } catch (e) {
      return { ok: false, reason: 'NETWORK_ERROR', error: e.message || 'Gagal terhubung ke server' };
    } finally { clearTimeout(timer); }
  }

  function buildReportLocal(input) {
    const titles = {
      id: { daily: 'Laporan Kerja Harian', weekly: 'Laporan Kerja Mingguan', project: 'Laporan Update Proyek', incident: 'Laporan Kendala Operasional' },
      'zh-CN': { daily: '每日工作报告', weekly: '每周工作报告', project: '项目进展报告', incident: '异常与问题报告' },
      en: { daily: 'Daily Work Report', weekly: 'Weekly Work Report', project: 'Project Progress Update', incident: 'Operational Incident Report' }
    };
    const labels = {
      id: { date: 'Tanggal', author: 'Pelapor / Tim', tasks: 'Pekerjaan Selesai / Poin Utama', blockers: 'Kendala / Catatan', next: 'Rencana Selanjutnya', none: '-' },
      'zh-CN': { date: '日期', author: '汇报人 / 团队', tasks: '已完成事项 / 核心进展', blockers: '问题与阻碍', next: '下一步计划', none: '无' },
      en: { date: 'Date', author: 'Author / Team', tasks: 'Completed Work / Key Points', blockers: 'Blockers / Notes', next: 'Next Steps', none: 'None' }
    };
    const lang = input.language || 'id';
    const l = labels[lang] || labels.en;
    const title = (titles[lang] || titles.en)[input.reportType] || 'Report';
    return ['# ' + title, l.date + ': ' + (input.date || '-'), l.author + ': ' + (input.author || '-'), '', '## ' + l.tasks, (input.tasks || '').trim() || l.none, '', '## ' + l.blockers, (input.blockers || '').trim() || l.none, '', '## ' + l.next, (input.nextSteps || '').trim() || l.none].join('\n');
  }

  R.aiService = {
    async sendChat(payload) {
      const res = await postToBackend('/chat', payload);
      if (res.ok && res.data && res.data.reply) return { source: 'backend', reply: res.data.reply };
      if (res.reason !== 'NO_BACKEND') {
        return { source: 'error', reply: '[Gagal memanggil Backend AI: ' + (res.error || res.reason) + ']' };
      }
      const notices = {
        id: '[Mode Frontend — Backend AI belum terhubung]\nBahasa terdeteksi: ' + payload.detectedLanguage + '.',
        'zh-CN': '[前端模式 — 尚未连接后端 AI]\n识别语言：' + payload.detectedLanguage + '。',
        en: '[Frontend Mode — Backend AI not connected yet]\nDetected language: ' + payload.detectedLanguage + '.'
      };
      return { source: 'frontend', reply: notices[payload.uiLanguage] || notices.en };
    },
    async translate(payload) {
      const res = await postToBackend('/translate', payload);
      if (res.ok && res.data && res.data.translatedText) return { source: 'backend', translatedText: res.data.translatedText };
      if (res.reason !== 'NO_BACKEND') {
        return { source: 'error', translatedText: '[Error Terjemahan: ' + (res.error || res.reason) + ']' };
      }
      return { source: 'frontend', translatedText: '[Mode Frontend] ' + payload.sourceLang + ' → ' + payload.targetLang };
    },
    async generateReport(input) {
      const res = await postToBackend('/report', input);
      if (res.ok && res.data && res.data.reportText) return { source: 'backend', reportText: res.data.reportText };
      return { source: 'frontend', reportText: buildReportLocal(input) };
    }
  };
})(window.RichmondAI = window.RichmondAI || {});