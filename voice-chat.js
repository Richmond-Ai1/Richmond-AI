/**
 * voice-chat.js
 * Modul terpisah untuk Mikrofon (Speech-to-Text) & Suara AI (Text-to-Speech)
 * Didesain agar non-intrusif terhadap views-chat.js dan views-report.js.
 */
(function (RichmondAI) {
  'use strict';

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speechSynthesis = window.speechSynthesis;

  const voiceState = {
    isListening: false,
    isSpeaking: false,
    recognition: null,
    selectedVoice: null
  };

  function getConfig() {
    return RichmondAI.voiceConfig || {
      micEnabled: true,
      ttsEnabled: true,
      autoSpeakReply: true,
      lang: 'id-ID',
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      preferredVoiceNames: [],
      interimResults: true,
      autoSendOnFinal: false,
      labels: { micIdle: '🎤', micListening: '🔴', ttsIdle: '🔊', ttsSpeaking: '⏹️' }
    };
  }

  // Pilih suara terbaik (prioritas Bahasa Indonesia)
  function resolveVoice() {
    if (!speechSynthesis) return null;
    const cfg = getConfig();
    const voices = speechSynthesis.getVoices() || [];
    if (!voices.length) return null;

    for (const name of (cfg.preferredVoiceNames || [])) {
      const match = voices.find(v => v.name.toLowerCase().includes(name.toLowerCase()));
      if (match) return match;
    }

    const langPrefix = (cfg.lang || 'id-ID').split('-')[0].toLowerCase();
    return (
      voices.find(v => v.lang && v.lang.toLowerCase() === cfg.lang.toLowerCase()) ||
      voices.find(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix)) ||
      voices[0]
    );
  }

  if (speechSynthesis) {
    voiceState.selectedVoice = resolveVoice();
    speechSynthesis.onvoiceschanged = function () {
      voiceState.selectedVoice = resolveVoice();
    };
  }

  // Bersihkan teks markdown/simbol sebelum dibacakan TTS
  function sanitizeForSpeech(text) {
    return String(text || '')
      .replace(/```[\s\S]*?```/g, ' kode program ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[*_#>~-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Fungsi Suara AI (Text-to-Speech)
  function speak(text, callbacks) {
    const cfg = getConfig();
    if (!cfg.ttsEnabled || !speechSynthesis) return false;

    const cleanText = sanitizeForSpeech(text);
    if (!cleanText) return false;

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voice = voiceState.selectedVoice || resolveVoice();
    if (voice) utterance.voice = voice;

    utterance.lang = cfg.lang || 'id-ID';
    utterance.rate = cfg.rate || 1.0;
    utterance.pitch = cfg.pitch || 1.0;
    utterance.volume = cfg.volume || 1.0;

    utterance.onstart = function () {
      voiceState.isSpeaking = true;
      if (callbacks && typeof callbacks.onStart === 'function') callbacks.onStart();
    };
    utterance.onend = function () {
      voiceState.isSpeaking = false;
      if (callbacks && typeof callbacks.onEnd === 'function') callbacks.onEnd();
    };
    utterance.onerror = function (err) {
      voiceState.isSpeaking = false;
      if (callbacks && typeof callbacks.onError === 'function') callbacks.onError(err);
    };

    speechSynthesis.speak(utterance);
    return true;
  }

  function stopSpeaking() {
    if (speechSynthesis && speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    voiceState.isSpeaking = false;
  }

  // Fungsi Mikrofon (Speech-to-Text)
  function startListening(options) {
    const cfg = getConfig();
    const opts = options || {};

    if (!cfg.micEnabled || !SpeechRecognition) {
      if (typeof opts.onError === 'function') {
        opts.onError(new Error(cfg.labels.unsupportedMic || 'SpeechRecognition tidak didukung'));
      }
      return false;
    }

    // Hentikan TTS saat pengguna mulai bicara
    stopSpeaking();

    if (voiceState.isListening && voiceState.recognition) {
      voiceState.recognition.stop();
      return false;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = opts.lang || cfg.lang || 'id-ID';
    recognition.continuous = Boolean(cfg.continuous);
    recognition.interimResults = Boolean(cfg.interimResults);

    let finalTranscript = '';

    recognition.onstart = function () {
      voiceState.isListening = true;
      if (typeof opts.onStart === 'function') opts.onStart();
    };

    recognition.onresult = function (event) {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += piece;
        } else {
          interimTranscript += piece;
        }
      }

      const currentText = (finalTranscript || interimTranscript).trim();
      if (opts.targetInput && currentText) {
        opts.targetInput.value = currentText;
        opts.targetInput.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (typeof opts.onResult === 'function') {
        opts.onResult({ finalTranscript: finalTranscript.trim(), interimTranscript: interimTranscript.trim() });
      }
    };

    recognition.onerror = function (event) {
      voiceState.isListening = false;
      if (typeof opts.onError === 'function') opts.onError(event);
    };

    recognition.onend = function () {
      voiceState.isListening = false;
      if (typeof opts.onEnd === 'function') {
        opts.onEnd(finalTranscript.trim());
      }
      if (cfg.autoSendOnFinal && finalTranscript.trim() && typeof opts.onAutoSend === 'function') {
        opts.onAutoSend(finalTranscript.trim());
      }
    };

    voiceState.recognition = recognition;
    recognition.start();
    return true;
  }

  function stopListening() {
    if (voiceState.recognition && voiceState.isListening) {
      voiceState.recognition.stop();
    }
    voiceState.isListening = false;
  }

  // Helper opsional untuk menempelkan tombol 🎤 & 🔊 ke elemen input/header yang sudah ada
  function attachControls(params) {
    const p = params || {};
    const cfg = getConfig();
    const container = p.container;
    const inputEl = p.inputEl;
    if (!container || !inputEl) return null;

    const micBtn = document.createElement('button');
    micBtn.type = 'button';
    micBtn.className = p.buttonClass || 'richmond-voice-mic-btn';
    micBtn.title = 'Input Suara (Mikrofon)';
    micBtn.textContent = cfg.labels.micIdle;

    micBtn.addEventListener('click', function () {
      if (voiceState.isListening) {
        stopListening();
        return;
      }
      startListening({
        targetInput: inputEl,
        onStart: function () {
          micBtn.textContent = cfg.labels.micListening;
        },
        onEnd: function () {
          micBtn.textContent = cfg.labels.micIdle;
        },
        onError: function () {
          micBtn.textContent = cfg.labels.micIdle;
        },
        onAutoSend: p.onSend
      });
    });

    const ttsBtn = document.createElement('button');
    ttsBtn.type = 'button';
    ttsBtn.className = p.buttonClass || 'richmond-voice-tts-btn';
    ttsBtn.title = 'Aktif/Nonaktifkan Suara AI';
    ttsBtn.textContent = cfg.autoSpeakReply ? cfg.labels.ttsIdle : '🔇';

    ttsBtn.addEventListener('click', function () {
      cfg.autoSpeakReply = !cfg.autoSpeakReply;
      if (!cfg.autoSpeakReply) stopSpeaking();
      ttsBtn.textContent = cfg.autoSpeakReply ? cfg.labels.ttsIdle : '🔇';
    });

    container.appendChild(micBtn);
    container.appendChild(ttsBtn);

    return { micBtn, ttsBtn };
  }

  // Ekspos API ke window.RichmondAI.voice
  RichmondAI.voice = {
    state: voiceState,
    speak: speak,
    stopSpeaking: stopSpeaking,
    startListening: startListening,
    stopListening: stopListening,
    attachControls: attachControls,
    isMicSupported: function () { return Boolean(SpeechRecognition); },
    isTtsSupported: function () { return Boolean(speechSynthesis); }
  };
})(window.RichmondAI = window.RichmondAI || {});