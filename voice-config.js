/**
 * voice-config.js
 * Data & konfigurasi terpisah untuk fitur Mikrofon (STT) dan Suara AI (TTS)
 * Terhubung ke namespace global window.RichmondAI tanpa mengubah logika inti.
 */
(function (RichmondAI) {
  'use strict';

  RichmondAI.voiceConfig = Object.assign({
    // Status aktif fitur
    micEnabled: true,
    ttsEnabled: true,
    autoSpeakReply: true,

    // Pengaturan bahasa (default Bahasa Indonesia)
    lang: 'id-ID',
    fallbackLangs: ['id-ID', 'en-US'],

    // Pengaturan Text-to-Speech (Suara AI)
    rate: 1.0,       // Kecepatan bicara (0.5 - 2.0)
    pitch: 1.0,      // Nada suara (0.0 - 2.0)
    volume: 1.0,     // Volume (0.0 - 1.0)
    preferredVoiceNames: [
      'Google Bahasa Indonesia',
      'Damayanti',
      'Microsoft Gadis',
      'Microsoft Ardi'
    ],

    // Pengaturan Speech-to-Text (Mikrofon)
    continuous: false,
    interimResults: true,
    autoSendOnFinal: false, // Ubah ke true jika ingin otomatis kirim setelah selesai bicara

    // Label & pesan status UI
    labels: {
      micIdle: '🎤',
      micListening: '🔴',
      ttsIdle: '🔊',
      ttsSpeaking: '⏹️',
      unsupportedMic: 'Browser/perangkat ini belum mendukung input mikrofon.',
      unsupportedTts: 'Browser/perangkat ini belum mendukung suara AI.'
    }
  }, RichmondAI.voiceConfig || {});
})(window.RichmondAI = window.RichmondAI || {});