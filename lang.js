(function (R) {
  'use strict';

  const TRANSLATIONS = {
    id: {
      brandSubtitle: 'Asisten Kerja AI', navChat: 'Chat', navTranslate: 'Terjemahan', navReport: 'Laporan', navHistory: 'Riwayat',
      frontendMode: 'Mode Frontend', backendConnected: 'Backend Terhubung',
      backendModalTitle: 'Koneksi Backend AI',
      backendModalDesc: 'API key tidak pernah disimpan di frontend. Masukkan URL proxy backend aman Anda saat siap.',
      backendUrlLabel: 'URL Dasar Backend', resetFrontendMode: 'Pakai Mode Frontend',
      save: 'Simpan', cancel: 'Batal', newChat: 'Chat Baru', saveChat: 'Simpan ke Riwayat', clearChat: 'Bersihkan',
      chatWelcomeTitle: 'Selamat datang di Richmond AI',
      chatWelcomeDesc: 'Ketik dalam Bahasa Indonesia, Mandarin (简体中文), atau Inggris. Bahasa terdeteksi otomatis.',
      chatPlaceholder: 'Tulis pesan Anda...', send: 'Kirim', sending: 'Mengirim...',
      copy: 'Salin', copied: 'Tersalin', retry: 'Ulangi', detectedLabel: 'Terdeteksi', autoDetect: 'Deteksi Otomatis',
      langId: 'Indonesia', langZh: 'Mandarin (简体中文)', langEn: 'Inggris', langUnknown: 'Menunggu teks',
      swap: 'Tukar', translateBtn: 'Terjemahkan', translating: 'Menerjemahkan...',
      sourceText: 'Teks Sumber', targetText: 'Hasil Terjemahan',
      sourcePlaceholder: 'Masukkan teks dalam Bahasa Indonesia, 中文, atau English...',
      clear: 'Hapus', sendToChat: 'Kirim ke Chat', useInReport: 'Pakai di Laporan',
      reportType: 'Jenis Laporan', reportDaily: 'Laporan Harian', reportWeekly: 'Laporan Mingguan',
      reportProject: 'Update Proyek', reportIncident: 'Laporan Kendala',
      outputLang: 'Bahasa Hasil', reportDate: 'Tanggal', authorLabel: 'Nama / Tim', authorPlaceholder: 'Contoh: Tim Operasional',
      tasksLabel: 'Pekerjaan Selesai / Poin Utama', tasksPlaceholder: 'Tulis poin pekerjaan yang telah selesai...',
      blockersLabel: 'Kendala / Catatan', blockersPlaceholder: 'Opsional: kendala yang dihadapi...',
      nextStepsLabel: 'Rencana Berikutnya', nextStepsPlaceholder: 'Opsional: target kerja selanjutnya...',
      generateReport: 'Buat Laporan', editableResult: 'Hasil Laporan (Dapat Diedit)',
      downloadMd: 'Unduh .md', downloadFallback: 'Gunakan tombol Salin jika browser membatasi unduhan.', saveReport: 'Simpan Laporan',
      historySearch: 'Cari riwayat chat atau laporan...', filterAll: 'Semua', filterChat: 'Chat', filterReport: 'Laporan',
      clearAllHistory: 'Hapus Semua', open: 'Buka', delete: 'Hapus', emptyHistory: 'Belum ada riwayat tersimpan.',
      confirmDelete: 'Hapus item riwayat ini?', confirmClearAll: 'Hapus semua riwayat tersimpan?',
      savedSuccess: 'Berhasil disimpan ke riwayat.', nothingToSave: 'Belum ada isi untuk disimpan.',
      quickPrompts: [
        'Buatkan ringkasan agenda rapat hari ini dalam Bahasa Indonesia.',
        '请帮我用简体中文写一份专业的工作进度回复。',
        'Draft a polite follow-up email to a client in English.'
      ]
    },
    'zh-CN': {
      brandSubtitle: '智能办公助手', navChat: '对话', navTranslate: '翻译', navReport: '工作报告', navHistory: '历史记录',
      frontendMode: '前端模式', backendConnected: '后端已连接',
      backendModalTitle: '后端 AI 连接设置',
      backendModalDesc: '前端绝不保存 API 密钥。准备好后，请输入您的安全后端代理 URL。',
      backendUrlLabel: '后端基础 URL', resetFrontendMode: '仅使用前端模式',
      save: '保存', cancel: '取消', newChat: '新对话', saveChat: '保存到历史', clearChat: '清空',
      chatWelcomeTitle: '欢迎使用 Richmond AI',
      chatWelcomeDesc: '支持印尼语、简体中文与英语输入，系统将自动识别语言。',
      chatPlaceholder: '输入您的问题...', send: '发送', sending: '发送中...',
      copy: '复制', copied: '已复制', retry: '重试', detectedLabel: '识别语言', autoDetect: '自动检测',
      langId: '印度尼西亚语', langZh: '简体中文', langEn: '英语', langUnknown: '等待输入',
      swap: '互换', translateBtn: '开始翻译', translating: '翻译中...',
      sourceText: '原文', targetText: '译文结果',
      sourcePlaceholder: '请输入印尼语、简体中文或英语文本...',
      clear: '清空', sendToChat: '发送到对话', useInReport: '填入报告',
      reportType: '报告类型', reportDaily: '日报', reportWeekly: '周报',
      reportProject: '项目进展', reportIncident: '问题记录',
      outputLang: '输出语言', reportDate: '日期', authorLabel: '汇报人 / 团队', authorPlaceholder: '例如：运营团队',
      tasksLabel: '已完成工作 / 核心事项', tasksPlaceholder: '输入已完成的工作内容...',
      blockersLabel: '遇到的问题 / 风险', blockersPlaceholder: '可选：填写阻碍或注意事项...',
      nextStepsLabel: '下一步计划', nextStepsPlaceholder: '可选：下一阶段工作目标...',
      generateReport: '生成报告', editableResult: '报告结果（可直接编辑）',
      downloadMd: '下载 .md', downloadFallback: '若当前浏览器限制下载，请使用复制按钮。', saveReport: '保存报告',
      historySearch: '搜索对话或报告历史...', filterAll: '全部', filterChat: '对话', filterReport: '报告',
      clearAllHistory: '全部清空', open: '打开', delete: '删除', emptyHistory: '暂无保存的历史记录。',
      confirmDelete: '确定删除这条历史记录吗？', confirmClearAll: '确定清空所有历史记录吗？',
      savedSuccess: '已保存到历史记录。', nothingToSave: '当前没有可保存的内容。',
      quickPrompts: [
        '请帮我用简体中文写一份简洁的每日工作汇报。',
        'Buatkan draf pesan konfirmasi jadwal proyek dalam Bahasa Indonesia.',
        'Summarize key action items for a weekly team sync in English.'
      ]
    },
    en: {
      brandSubtitle: 'Workspace Assistant', navChat: 'Chat', navTranslate: 'Translate', navReport: 'Report', navHistory: 'History',
      frontendMode: 'Frontend Mode', backendConnected: 'Backend Connected',
      backendModalTitle: 'Backend AI Connection',
      backendModalDesc: 'API keys are never stored in frontend code. Enter your secure backend proxy URL when ready.',
      backendUrlLabel: 'Backend Base URL', resetFrontendMode: 'Use Frontend Mode',
      save: 'Save', cancel: 'Cancel', newChat: 'New Chat', saveChat: 'Save to History', clearChat: 'Clear',
      chatWelcomeTitle: 'Welcome to Richmond AI',
      chatWelcomeDesc: 'Write in Indonesian, Mandarin (简体中文), or English. Language is detected automatically.',
      chatPlaceholder: 'Type your message...', send: 'Send', sending: 'Sending...',
      copy: 'Copy', copied: 'Copied', retry: 'Retry', detectedLabel: 'Detected', autoDetect: 'Auto-detect',
      langId: 'Indonesian', langZh: 'Mandarin (简体中文)', langEn: 'English', langUnknown: 'Waiting for text',
      swap: 'Swap', translateBtn: 'Translate', translating: 'Translating...',
      sourceText: 'Source Text', targetText: 'Translation Output',
      sourcePlaceholder: 'Enter text in Indonesian, 简体中文, or English...',
      clear: 'Clear', sendToChat: 'Send to Chat', useInReport: 'Use in Report',
      reportType: 'Report Type', reportDaily: 'Daily Report', reportWeekly: 'Weekly Report',
      reportProject: 'Project Update', reportIncident: 'Incident Report',
      outputLang: 'Output Language', reportDate: 'Date', authorLabel: 'Author / Team', authorPlaceholder: 'e.g. Operations Team',
      tasksLabel: 'Completed Work / Key Points', tasksPlaceholder: 'List completed tasks and progress...',
      blockersLabel: 'Blockers / Notes', blockersPlaceholder: 'Optional: issues or dependencies...',
      nextStepsLabel: 'Next Steps', nextStepsPlaceholder: 'Optional: upcoming priorities...',
      generateReport: 'Generate Report', editableResult: 'Report Output (Editable)',
      downloadMd: 'Download .md', downloadFallback: 'Use Copy if your browser blocks file download.', saveReport: 'Save Report',
      historySearch: 'Search saved chats or reports...', filterAll: 'All', filterChat: 'Chats', filterReport: 'Reports',
      clearAllHistory: 'Clear All', open: 'Open', delete: 'Delete', emptyHistory: 'No saved history yet.',
      confirmDelete: 'Delete this history item?', confirmClearAll: 'Clear all saved history?',
      savedSuccess: 'Saved to history.', nothingToSave: 'Nothing to save yet.',
      quickPrompts: [
        'Write a concise daily project update in English.',
        'Tolong bantu buatkan balasan email profesional dalam Bahasa Indonesia.',
        '请帮我用简体中文起草一份客户项目确认信息。'
      ]
    }
  };

  const ID_WORDS = new Set(['yang','dan','di','ke','dari','untuk','dengan','tidak','ini','itu','saya','aku','kami','kita','anda','mereka','adalah','akan','bisa','sudah','belum','atau','juga','karena','pada','dalam','ada','hari','kerja','laporan','terjemahkan','tolong','terima','kasih','selamat','mohon','proyek','rencana','selesai','kendala','masalah','rapat','buatkan']);
  const EN_WORDS = new Set(['the','is','are','was','were','and','or','to','of','in','for','with','this','that','have','has','will','can','not','please','thank','you','we','our','they','report','translate','work','today','project','meeting','summary','completed','next','steps','help']);

  R.t = function (lang, key) {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    return dict[key] !== undefined ? dict[key] : (TRANSLATIONS.en[key] !== undefined ? TRANSLATIONS.en[key] : key);
  };

  R.detectLanguage = function (text) {
    const val = (text || '').trim();
    if (!val) return 'unknown';
    const cjk = val.match(/[\u4e00-\u9fff]/g) || [];
    const lat = val.match(/[A-Za-z]/g) || [];
    if (cjk.length > 0 && cjk.length >= lat.length * 0.25) return 'zh-CN';
    const tokens = val.toLowerCase().match(/[a-z]+/g) || [];
    if (tokens.length === 0) return 'unknown';
    let idScore = 0, enScore = 0;
    for (let i = 0; i < tokens.length; i++) {
      const w = tokens[i];
      if (ID_WORDS.has(w)) idScore += 2;
      if (EN_WORDS.has(w)) enScore += 2;
      if (/^(ber|ter|meng|meny|mem|pen|pem|di|ke)/.test(w) && w.length > 5) idScore += 1;
      if (/(kan|nya)$/.test(w) && w.length > 5) idScore += 1;
      if (/(tion|ment|ing|ness)$/.test(w) && w.length > 5) enScore += 1;
    }
    if (idScore === 0 && enScore === 0) return 'en';
    return idScore >= enScore ? 'id' : 'en';
  };

  R.getLanguageLabel = function (code, uiLang) {
    if (code === 'id') return R.t(uiLang, 'langId');
    if (code === 'zh-CN') return R.t(uiLang, 'langZh');
    if (code === 'en') return R.t(uiLang, 'langEn');
    return R.t(uiLang, 'langUnknown');
  };
})(window.RichmondAI = window.RichmondAI || {});