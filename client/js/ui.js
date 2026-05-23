/**
 * ui.js
 * Central controller for the illungua UI, state, event listeners, and animations.
 */

// Application State
const state = {
  languages: [],
  selectedSource: 'auto', // 'auto' or code
  selectedTarget: 'fr',
  pickingSlot: 'source', // Slot currently being picked: 'source' or 'target'
  detectedLanguage: null,
  activeTab: 'text',
  isTranslating: false,
  isRecording: false,
  isCameraActive: false,
  prefs: {},
  debounceTimer: null,
  
  // TTS Playback Trackers
  sourceSpeaking: false,
  targetSpeaking: false,
  voiceSpeaking: false,
  cameraSpeaking: false,

  // Voice recording references
  voiceTimerInterval: null,
  voiceDuration: 0,
  audioStream: null,
  animationId: null,

  // Camera video reference
  cameraStream: null
};

// Target elements
const DOM = {
  splash: document.getElementById('splash-screen'),
  appContainer: document.getElementById('app-container'),
  
  // Header buttons
  btnHistory: document.getElementById('btn-history'),
  btnPhrasebook: document.getElementById('btn-phrasebook'),
  btnSettings: document.getElementById('btn-settings'),
  
  // Navigation
  tabText: document.getElementById('tab-text'),
  tabVoice: document.getElementById('tab-voice'),
  tabCamera: document.getElementById('tab-camera'),
  screenText: document.getElementById('screen-text'),
  screenVoice: document.getElementById('screen-voice'),
  screenCamera: document.getElementById('screen-camera'),
  
  // Lang Selection
  btnSourceLang: document.getElementById('btn-source-lang'),
  btnTargetLang: document.getElementById('btn-target-lang'),
  btnSwapLangs: document.getElementById('btn-swap-langs'),
  
  // Text Screen
  sourceTextarea: document.getElementById('source-textarea'),
  btnClearInput: document.getElementById('btn-clear-input'),
  btnSourceTts: document.getElementById('btn-source-tts'),
  btnPaste: document.getElementById('btn-paste'),
  detectedBadge: document.getElementById('detected-badge'),
  detectedLangText: document.getElementById('detected-lang-text'),
  charCounter: document.getElementById('char-counter'),
  
  outputEmptyState: document.getElementById('output-empty-state'),
  outputShimmer: document.getElementById('output-shimmer'),
  outputDisplay: document.getElementById('output-display'),
  btnTargetTts: document.getElementById('btn-target-tts'),
  btnCopy: document.getElementById('btn-copy'),
  btnSavePhrase: document.getElementById('btn-save-phrase'),
  outputCharCounter: document.getElementById('output-char-counter'),
  
  btnTranslate: document.getElementById('btn-translate'),
  errorMessageContainer: document.getElementById('error-message-container'),
  errorMessageText: document.getElementById('error-message-text'),
  
  // Drawers/Sheets
  sheetBackdrop: document.getElementById('sheet-backdrop'),
  langPickerSheet: document.getElementById('language-picker-sheet'),
  btnClosePicker: document.getElementById('btn-close-picker'),
  languageSearchInput: document.getElementById('language-search-input'),
  btnClearSearch: document.getElementById('btn-clear-search'),
  recentLanguagesSection: document.getElementById('recent-languages-section'),
  recentLanguagesList: document.getElementById('recent-languages-list'),
  allLanguagesList: document.getElementById('all-languages-list'),
  azIndexStrip: document.getElementById('az-index-strip'),
  
  historySheet: document.getElementById('history-sheet'),
  btnClearHistory: document.getElementById('btn-clear-history'),
  btnCloseHistory: document.getElementById('btn-close-history'),
  historyEmptyState: document.getElementById('history-empty-state'),
  historyList: document.getElementById('history-list'),
  
  phrasebookSheet: document.getElementById('phrasebook-sheet'),
  btnClearPhrasebook: document.getElementById('btn-clear-phrasebook'),
  btnClosePhrasebook: document.getElementById('btn-close-phrasebook'),
  phrasebookEmptyState: document.getElementById('phrasebook-empty-state'),
  phrasebookList: document.getElementById('phrasebook-list'),
  
  // Settings
  settingsModal: document.getElementById('settings-modal'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  settingAutoTranslate: document.getElementById('setting-auto-translate'),
  settingAutoPlaySpeech: document.getElementById('setting-auto-play-speech'),
  settingSpeechRate: document.getElementById('setting-speech-rate'),
  settingSpeechPitch: document.getElementById('setting-speech-pitch'),
  rateValueDisplay: document.getElementById('rate-value-display'),
  pitchValueDisplay: document.getElementById('pitch-value-display'),
  btnDangerClearHistory: document.getElementById('btn-danger-clear-history'),
  btnDangerClearPhrasebook: document.getElementById('btn-danger-clear-phrasebook'),
  
  // Dialogs
  confirmDialog: document.getElementById('confirm-dialog'),
  confirmTitle: document.getElementById('confirm-title'),
  confirmDesc: document.getElementById('confirm-desc'),
  btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
  btnConfirmYes: document.getElementById('btn-confirm-yes'),
  
  // Voice Screen
  voiceTimer: document.getElementById('voice-timer'),
  voiceSourceText: document.getElementById('voice-source-text'),
  voiceTargetText: document.getElementById('voice-target-text'),
  btnVoiceTts: document.getElementById('btn-voice-tts'),
  btnMic: document.getElementById('btn-mic'),
  waveformCanvas: document.getElementById('waveform-canvas'),
  
  // Camera Screen
  cameraVideo: document.getElementById('camera-video'),
  cameraPlaceholder: document.getElementById('camera-placeholder'),
  btnUploadFile: document.getElementById('btn-upload-file'),
  cameraFileInput: document.getElementById('camera-file-input'),
  ocrHighlights: document.getElementById('ocr-highlights'),
  btnCameraFlash: document.getElementById('btn-camera-flash'),
  btnCameraShutter: document.getElementById('btn-camera-shutter'),
  btnCameraGallery: document.getElementById('btn-camera-gallery'),
  cameraResultsCard: document.getElementById('camera-results-card'),
  btnCloseCameraResults: document.getElementById('btn-close-camera-results'),
  cameraScannedSource: document.getElementById('camera-scanned-source'),
  cameraScannedTarget: document.getElementById('camera-scanned-target'),
  btnCameraCopy: document.getElementById('btn-camera-copy'),
  btnCameraTts: document.getElementById('btn-camera-tts')
};

// Travel Phrases Library (for Voice Mock Input transcribing & API translating)
const MOCK_TRAVEL_PHRASES = {
  en: "Excuse me, how do I get to the airport terminal?",
  es: "Disculpe, ¿cómo llego a la terminal del aeropuerto?",
  fr: "Excusez-moi, comment puis-je me rendre au terminal de l'aéroport ?",
  de: "Entschuldigung, wie komme ich zum Flughafenterminal?",
  it: "Mi scusi, come posso arrivare al terminal dell'aeroporto?",
  pt: "Com licença, como chego ao terminal do aeroporto?",
  ja: "すみません、空港ターミナルへはどう行けばいいですか？",
  ko: "실례합니다, 공항 터미널로 어떻게 가나요?",
  zh: "请问，我怎么去机场航站楼？",
  "zh-CN": "请问，我怎么去机场航站楼？",
  "zh-TW": "請問，我怎麼去機場航站樓？",
  ru: "Извините, как мне добраться до терминала аэропорта?",
  ar: "عذرًا، كيف يمكنني الوصول إلى مبنى المطار؟",
  hi: "माफ़ कीजिये, मैं हवाई अड्डे के टर्मिनल पर कैसे पहुँचूँ?",
  sw: "Samahani, ninafikaje kwenye kituo cha uwanja wa ndege?",
  tr: "Affedersiniz, havalimanı terminaline nasıl gidebilirim?",
  default: "Hello, where is the nearest translation service?"
};

// Camera Crop Signs (Mocked Scan Texts)
const MOCK_CAMERA_SIGNS = {
  en: "Caution: Wet Floor. Please Watch Your Step.",
  es: "Atención: Piso Resbaladizo. Por Favor Tenga Cuidado.",
  fr: "Attention : Sol Glissant. Faites Attention à Vos Pas.",
  de: "Achtung: Frisch gewischt. Bitte Vorsichtig Gehen.",
  it: "Attenzione: Pavimento Bagnato. Si Prega Di Fare Attenzione.",
  pt: "Atenção: Piso Escorregadio. Por Favor Tenha Cuidado.",
  ja: "注意：足元注意。滑りやすくなっております。",
  ko: "주의: 바닥 미끄러움. 발걸음을 조심하세요.",
  zh: "注意：地面湿滑。请小心行走。",
  "zh-CN": "注意：地面湿滑。请小心行走。",
  ru: "Осторожно: Скользкий пол. Пожалуйста, будьте внимательны.",
  ar: "تنبيه: أرضية زلقة. يرجى الانتباه لخطواتك.",
  tr: "Dikkat: Islak Zemin. Lütfen Adımlarınıza Dikkat Edin.",
  default: "Welcome to the International Terminal Gates"
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initPreferences();
  initLanguages();
  bindEvents();
  initSplash();
});

// Splash screen timer
function initSplash() {
  setTimeout(() => {
    DOM.splash.classList.add('fade-out');
    DOM.appContainer.classList.remove('hidden');
    
    // Web Speech API Support confirmation
    if (!window.TTS.isSupported()) {
      disableTTSButtons();
    }
  }, 2000);
}

// Load and apply cached settings
function initPreferences() {
  state.prefs = window.HistoryManager.getPreferences();
  
  // Apply theme
  applyTheme(state.prefs.theme);
  
  // Set UI inputs to match
  const selectedThemeRadio = document.querySelector(`input[name="theme-option"][value="${state.prefs.theme}"]`);
  if (selectedThemeRadio) selectedThemeRadio.checked = true;
  
  const selectedFontRadio = document.querySelector(`input[name="font-size-option"][value="${state.prefs.fontSize}"]`);
  if (selectedFontRadio) selectedFontRadio.checked = true;
  applyFontSize(state.prefs.fontSize);
  
  DOM.settingAutoTranslate.checked = state.prefs.autoTranslate;
  DOM.settingAutoPlaySpeech.checked = state.prefs.autoPlaySpeech;
  
  DOM.settingSpeechRate.value = state.prefs.speechRate;
  DOM.rateValueDisplay.textContent = `${state.prefs.speechRate}x`;
  
  DOM.settingSpeechPitch.value = state.prefs.speechPitch;
  DOM.pitchValueDisplay.textContent = state.prefs.speechPitch;
  
  state.selectedSource = state.prefs.lastSourceLang;
  state.selectedTarget = state.prefs.lastTargetLang;
}

// Fetch supported languages from backend API and render triggers
async function initLanguages() {
  try {
    const data = await window.API.fetchLanguages();
    state.languages = data.languages;
    
    updateLanguageButtons();
    renderPickerLanguageList();
  } catch (error) {
    showError(error.message);
  }
}

// Disable speech buttons if synthesis is unavailable
function disableTTSButtons() {
  const ttsButtons = [DOM.btnSourceTts, DOM.btnTargetTts, DOM.btnVoiceTts, DOM.btnCameraTts];
  ttsButtons.forEach(btn => {
    btn.disabled = true;
    btn.title = "Text-to-Speech not supported in this browser.";
    btn.setAttribute('aria-label', "TTS not supported");
  });
}

// Apply selected theme
function applyTheme(theme) {
  const html = document.documentElement;
  if (theme === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    html.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } else {
    html.setAttribute('data-theme', theme);
  }
}

// Apply translation font scale size
function applyFontSize(size) {
  DOM.outputDisplay.classList.remove('size-small', 'size-large');
  if (size === 'small') {
    DOM.outputDisplay.classList.add('size-small');
  } else if (size === 'large') {
    DOM.outputDisplay.classList.add('size-large');
  }
}

// Swaps UI labels and text
function updateLanguageButtons() {
  // Source button
  if (state.selectedSource === 'auto') {
    DOM.btnSourceLang.querySelector('.flag').textContent = '🌐';
    DOM.btnSourceLang.querySelector('.lang-name').textContent = 'Auto Detect';
    DOM.btnSwapLangs.disabled = true;
  } else {
    const lang = state.languages.find(l => l.code === state.selectedSource);
    if (lang) {
      DOM.btnSourceLang.querySelector('.flag').textContent = lang.flag;
      DOM.btnSourceLang.querySelector('.lang-name').textContent = lang.name;
    }
    DOM.btnSwapLangs.disabled = false;
  }
  
  // Target button
  const langTarget = state.languages.find(l => l.code === state.selectedTarget);
  if (langTarget) {
    DOM.btnTargetLang.querySelector('.flag').textContent = langTarget.flag;
    DOM.btnTargetLang.querySelector('.lang-name').textContent = langTarget.name;
  }
  
  // Cache to preferences
  window.HistoryManager.savePreference('lastSourceLang', state.selectedSource);
  window.HistoryManager.savePreference('lastTargetLang', state.selectedTarget);
}

// Bind event listeners to DOM controls
function bindEvents() {
  // Tab Navigation
  DOM.tabText.addEventListener('click', () => switchTab('text'));
  DOM.tabVoice.addEventListener('click', () => switchTab('voice'));
  DOM.tabCamera.addEventListener('click', () => switchTab('camera'));
  
  // Header Drawers
  DOM.btnHistory.addEventListener('click', openHistoryDrawer);
  DOM.btnCloseHistory.addEventListener('click', closeHistoryDrawer);
  DOM.btnClearHistory.addEventListener('click', () => triggerConfirmDialog('history'));
  
  DOM.btnPhrasebook.addEventListener('click', openPhrasebookDrawer);
  DOM.btnClosePhrasebook.addEventListener('click', closePhrasebookDrawer);
  DOM.btnClearPhrasebook.addEventListener('click', () => triggerConfirmDialog('phrasebook'));
  
  // Settings Trigger
  DOM.btnSettings.addEventListener('click', openSettingsModal);
  DOM.btnCloseSettings.addEventListener('click', closeSettingsModal);
  DOM.btnDangerClearHistory.addEventListener('click', () => triggerConfirmDialog('history'));
  DOM.btnDangerClearPhrasebook.addEventListener('click', () => triggerConfirmDialog('phrasebook'));
  
  // Settings Changes
  document.querySelectorAll('input[name="theme-option"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const theme = e.target.value;
      window.HistoryManager.savePreference('theme', theme);
      applyTheme(theme);
    });
  });
  
  document.querySelectorAll('input[name="font-size-option"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const size = e.target.value;
      window.HistoryManager.savePreference('fontSize', size);
      applyFontSize(size);
    });
  });
  
  DOM.settingAutoTranslate.addEventListener('change', (e) => {
    window.HistoryManager.savePreference('autoTranslate', e.target.checked);
  });
  
  DOM.settingAutoPlaySpeech.addEventListener('change', (e) => {
    window.HistoryManager.savePreference('autoPlaySpeech', e.target.checked);
  });
  
  DOM.settingSpeechRate.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    DOM.rateValueDisplay.textContent = `${val.toFixed(1)}x`;
    window.HistoryManager.savePreference('speechRate', val);
  });
  
  DOM.settingSpeechPitch.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    DOM.pitchValueDisplay.textContent = val.toFixed(1);
    window.HistoryManager.savePreference('speechPitch', val);
  });
  
  // Language picker sheet opening
  DOM.btnSourceLang.addEventListener('click', () => {
    state.pickingSlot = 'source';
    openLanguagePicker();
  });
  DOM.btnTargetLang.addEventListener('click', () => {
    state.pickingSlot = 'target';
    openLanguagePicker();
  });
  DOM.btnClosePicker.addEventListener('click', closeLanguagePicker);
  
  // Language sheet search
  DOM.languageSearchInput.addEventListener('input', (e) => {
    filterLanguagesList(e.target.value);
  });
  DOM.btnClearSearch.addEventListener('click', () => {
    DOM.languageSearchInput.value = '';
    DOM.btnClearSearch.classList.add('hidden');
    filterLanguagesList('');
    DOM.languageSearchInput.focus();
  });
  
  // Swap Languages Button
  DOM.btnSwapLangs.addEventListener('click', swapLanguages);
  
  // Backdrop dismiss sheets
  DOM.sheetBackdrop.addEventListener('click', () => {
    closeLanguagePicker();
    closeHistoryDrawer();
    closePhrasebookDrawer();
    closeSettingsModal();
  });
  
  // Clear Input Button
  DOM.btnClearInput.addEventListener('click', clearMainTranslationPanels);
  
  // Source typing auto-translate & counter
  DOM.sourceTextarea.addEventListener('input', handleSourceTextareaInput);
  
  // Manual Translate Trigger Button
  DOM.btnTranslate.addEventListener('click', () => translate(true));
  
  // Action Panel triggers
  DOM.btnPaste.addEventListener('click', pasteFromClipboard);
  DOM.btnCopy.addEventListener('click', copyTranslationToClipboard);
  DOM.btnSavePhrase.addEventListener('click', toggleSavePhrasebookItem);
  
  // TTS Playback bindings
  DOM.btnSourceTts.addEventListener('click', playSourceSpeech);
  DOM.btnTargetTts.addEventListener('click', playTargetSpeech);
  
  // Voice Recording screen listeners
  DOM.btnMic.addEventListener('click', toggleVoiceRecording);
  DOM.btnVoiceTts.addEventListener('click', playVoiceTranslationSpeech);
  
  // Camera scanning screen listeners
  DOM.btnUploadFile.addEventListener('click', () => DOM.cameraFileInput.click());
  DOM.cameraFileInput.addEventListener('change', handleCameraFileUpload);
  DOM.btnCameraFlash.addEventListener('click', toggleCameraFlash);
  DOM.btnCameraShutter.addEventListener('click', snapCameraTranslation);
  DOM.btnCameraGallery.addEventListener('click', () => DOM.cameraFileInput.click());
  DOM.btnCloseCameraResults.addEventListener('click', closeCameraResults);
  DOM.btnCameraCopy.addEventListener('click', copyCameraTranslation);
  DOM.btnCameraTts.addEventListener('click', playCameraSpeech);
  
  // Custom dialog events
  DOM.btnConfirmCancel.addEventListener('click', closeConfirmDialog);
  DOM.btnConfirmYes.addEventListener('click', executeConfirmClear);
}

// Switch tabs: 'text', 'voice', or 'camera'
function switchTab(tabId) {
  if (state.activeTab === tabId) return;
  
  // Deactivate current stream states
  if (state.isRecording) stopVoiceRecording(true);
  if (state.isCameraActive) stopCameraStream();
  window.TTS.stop();
  resetSpeechButtons();
  
  // Set tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`tab-${tabId}`).classList.add('active');
  
  // Toggle views
  document.querySelectorAll('.screen-view').forEach(view => view.classList.remove('active'));
  document.getElementById(`screen-${tabId}`).classList.add('active');
  
  state.activeTab = tabId;
  
  // If switching to camera, spin up webcam
  if (tabId === 'camera') {
    startCameraStream();
  }
}

/* --- TEXT SCREEN OPERATIONS --- */

// Clears text area inputs and outputs
function clearMainTranslationPanels() {
  DOM.sourceTextarea.value = '';
  DOM.sourceTextarea.focus();
  DOM.btnClearInput.classList.add('hidden');
  DOM.detectedBadge.classList.add('hidden');
  state.detectedLanguage = null;
  
  // Reset character counts
  DOM.charCounter.textContent = '0 / 5000';
  DOM.charCounter.className = 'char-counter';
  
  // Empty output card
  DOM.outputEmptyState.classList.remove('hidden');
  DOM.outputDisplay.classList.add('hidden');
  DOM.outputDisplay.textContent = '';
  DOM.outputCharCounter.classList.add('hidden');
  
  // Disable actions
  DOM.btnSourceTts.disabled = true;
  DOM.btnTargetTts.disabled = true;
  DOM.btnCopy.disabled = true;
  DOM.btnSavePhrase.disabled = true;
  DOM.btnSavePhrase.querySelector('i').className = 'ph ph-star';
  
  DOM.errorMessageContainer.classList.add('hidden');
  window.TTS.stop();
  resetSpeechButtons();
}

// Handles updating counters, buttons, and firing debounce auto-translate
function handleSourceTextareaInput() {
  const text = DOM.sourceTextarea.value;
  const count = text.length;
  
  // Show/hide X clear btn
  if (count > 0) {
    DOM.btnClearInput.classList.remove('hidden');
    DOM.btnSourceTts.disabled = !window.TTS.isSupported();
  } else {
    DOM.btnClearInput.classList.add('hidden');
    DOM.btnSourceTts.disabled = true;
    DOM.detectedBadge.classList.add('hidden');
    state.detectedLanguage = null;
    
    // Clear output if textarea cleared manually by backspaces
    clearMainTranslationPanels();
    return;
  }
  
  // Update char limit warnings
  DOM.charCounter.textContent = `${count} / 5000`;
  
  if (count >= 4800) {
    DOM.charCounter.className = 'char-counter danger';
  } else if (count >= 4000) {
    DOM.charCounter.className = 'char-counter warning';
  } else {
    DOM.charCounter.className = 'char-counter';
  }
  
  // Trigger auto translate debounce
  if (state.debounceTimer) clearTimeout(state.debounceTimer);
  
  if (state.prefs.autoTranslate && count >= 3) {
    state.debounceTimer = setTimeout(() => {
      translate(false);
    }, 800000 / 1000); // 800ms
  }
}

// Paste text from clip
async function pasteFromClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (text) {
      DOM.sourceTextarea.value = text.slice(0, 5000);
      handleSourceTextareaInput();
      translate(true);
    }
  } catch (err) {
    console.error('Failed to read clipboard:', err);
  }
}

// Swaps source and target codes and content
function swapLanguages() {
  if (state.selectedSource === 'auto') return;
  
  const tempLang = state.selectedSource;
  state.selectedSource = state.selectedTarget;
  state.selectedTarget = tempLang;
  
  const sourceText = DOM.sourceTextarea.value;
  const targetText = DOM.outputDisplay.textContent;
  
  updateLanguageButtons();
  
  if (sourceText || targetText) {
    DOM.sourceTextarea.value = targetText;
    DOM.outputDisplay.textContent = sourceText;
    
    // If output is displayed, flip elements
    if (targetText) {
      DOM.outputEmptyState.classList.add('hidden');
      DOM.outputDisplay.classList.remove('hidden');
      DOM.outputCharCounter.classList.remove('hidden');
      DOM.outputCharCounter.textContent = `${sourceText.length} chars`;
      
      // Update TTS states
      DOM.btnSourceTts.disabled = !window.TTS.isSupported() || !targetText;
      DOM.btnTargetTts.disabled = !window.TTS.isSupported() || !sourceText;
      DOM.btnCopy.disabled = false;
      DOM.btnSavePhrase.disabled = false;
      
      // Re-evaluate phrasebook star configuration
      updatePhrasebookSaveStar(targetText, state.selectedSource, state.selectedTarget);
    }
    
    handleSourceTextareaInput();
  }
}

// Copy translated output to clipboard
async function copyTranslationToClipboard() {
  const text = DOM.outputDisplay.textContent;
  if (!text) return;
  
  try {
    await navigator.clipboard.writeText(text);
    const copyLabel = DOM.btnCopy.querySelector('.copy-label');
    const copyIcon = DOM.btnCopy.querySelector('i');
    
    copyIcon.className = 'ph ph-check';
    copyLabel.textContent = 'Copied!';
    DOM.btnCopy.classList.add('active');
    
    setTimeout(() => {
      copyIcon.className = 'ph ph-copy';
      copyLabel.textContent = 'Copy';
      DOM.btnCopy.classList.remove('active');
    }, 2000);
  } catch (err) {
    console.error('Clipboard copy failed:', err);
  }
}

// Main translation execution flow
async function translate(isManual = false) {
  const text = DOM.sourceTextarea.value;
  
  // Guard for empty input
  if (!text || text.trim() === '') {
    if (isManual) {
      triggerTextareaShake();
    }
    return;
  }
  
  if (state.isTranslating) return;
  state.isTranslating = true;
  
  // Toggle loading views
  DOM.outputEmptyState.classList.add('hidden');
  DOM.outputDisplay.classList.add('hidden');
  DOM.outputShimmer.classList.remove('hidden');
  DOM.errorMessageContainer.classList.add('hidden');
  
  // Button loader animation
  DOM.btnTranslate.disabled = true;
  DOM.btnTranslate.querySelector('.btn-text').classList.add('hidden');
  DOM.btnTranslate.querySelector('.btn-spinner').classList.remove('hidden');
  
  try {
    const result = await window.API.fetchTranslation(text, state.selectedSource, state.selectedTarget);
    
    // Load result
    DOM.outputDisplay.textContent = result.translatedText;
    
    // Auto-detect details badge
    if (state.selectedSource === 'auto' && result.detectedSourceLanguage) {
      state.detectedLanguage = result.detectedSourceLanguage;
      const detectedLangObj = state.languages.find(l => l.code === result.detectedSourceLanguage);
      const name = detectedLangObj ? detectedLangObj.name : result.detectedSourceLanguage;
      const flag = detectedLangObj ? detectedLangObj.flag : '🏳️';
      
      DOM.detectedLangText.textContent = `Detected: ${name} ${flag}`;
      DOM.detectedBadge.classList.remove('hidden');
    } else {
      DOM.detectedBadge.classList.add('hidden');
      state.detectedLanguage = null;
    }
    
    // Load components
    DOM.outputShimmer.classList.add('hidden');
    DOM.outputDisplay.classList.remove('hidden');
    DOM.outputCharCounter.classList.remove('hidden');
    DOM.outputCharCounter.textContent = `${result.translatedText.length} chars`;
    
    // Enable play actions
    DOM.btnSourceTts.disabled = !window.TTS.isSupported();
    DOM.btnTargetTts.disabled = !window.TTS.isSupported();
    DOM.btnCopy.disabled = false;
    DOM.btnSavePhrase.disabled = false;
    
    updatePhrasebookSaveStar(text, state.selectedSource, state.selectedTarget);
    
    // Extract language metadata flags for history records
    const srcFlag = getFlagEmoji(state.selectedSource === 'auto' ? state.detectedLanguage : state.selectedSource);
    const tgtFlag = getFlagEmoji(state.selectedTarget);
    
    // Save to LocalStorage History
    window.HistoryManager.saveHistoryItem(
      text,
      result.translatedText,
      state.selectedSource,
      state.selectedTarget,
      srcFlag,
      tgtFlag
    );
    
    // Play text read-aloud if configured
    if (state.prefs.autoPlaySpeech && window.TTS.isSupported()) {
      playTargetSpeech();
    }
    
  } catch (error) {
    showError(error.message);
    DOM.outputShimmer.classList.add('hidden');
    DOM.outputEmptyState.classList.remove('hidden');
    DOM.btnTargetTts.disabled = true;
    DOM.btnCopy.disabled = true;
    DOM.btnSavePhrase.disabled = true;
  } finally {
    state.isTranslating = false;
    DOM.btnTranslate.disabled = false;
    DOM.btnTranslate.querySelector('.btn-text').classList.remove('hidden');
    DOM.btnTranslate.querySelector('.btn-spinner').classList.add('hidden');
  }
}

// Triggers shake animation and tooltip placeholder
function triggerTextareaShake() {
  DOM.sourceTextarea.classList.add('shake-element');
  DOM.sourceTextarea.setAttribute('placeholder', 'Please enter some text first!');
  
  setTimeout(() => {
    DOM.sourceTextarea.classList.remove('shake-element');
    DOM.sourceTextarea.setAttribute('placeholder', 'Type to translate…');
  }, 1000);
}

function showError(msg) {
  DOM.errorMessageText.textContent = msg || 'Translation unavailable — check your connection.';
  DOM.errorMessageContainer.classList.remove('hidden');
}

function getFlagEmoji(code) {
  if (!code) return '🏳️';
  const lang = state.languages.find(l => l.code === code);
  return lang ? lang.flag : '🏳️';
}

/* --- TTS READ ALOUD SYSTEMS --- */

function resetSpeechButtons() {
  state.sourceSpeaking = false;
  state.targetSpeaking = false;
  state.voiceSpeaking = false;
  state.cameraSpeaking = false;
  
  DOM.btnSourceTts.querySelector('i').className = 'ph ph-speaker-high';
  DOM.btnTargetTts.querySelector('i').className = 'ph ph-speaker-high';
  DOM.btnVoiceTts.querySelector('i').className = 'ph ph-speaker-high';
  DOM.btnCameraTts.querySelector('i').className = 'ph ph-speaker-high';
}

function playSourceSpeech() {
  if (state.sourceSpeaking) {
    window.TTS.stop();
    return;
  }
  
  const text = DOM.sourceTextarea.value;
  const lang = state.selectedSource === 'auto' ? state.detectedLanguage : state.selectedSource;
  
  if (!text || !lang) return;
  
  window.TTS.speak(
    text,
    lang,
    { rate: state.prefs.speechRate, pitch: state.prefs.speechPitch },
    () => {
      resetSpeechButtons();
      state.sourceSpeaking = true;
      DOM.btnSourceTts.querySelector('i').className = 'ph ph-stop-circle';
    },
    () => {
      resetSpeechButtons();
    }
  );
}

function playTargetSpeech() {
  if (state.targetSpeaking) {
    window.TTS.stop();
    return;
  }
  
  const text = DOM.outputDisplay.textContent;
  const lang = state.selectedTarget;
  
  if (!text || !lang) return;
  
  window.TTS.speak(
    text,
    lang,
    { rate: state.prefs.speechRate, pitch: state.prefs.speechPitch },
    () => {
      resetSpeechButtons();
      state.targetSpeaking = true;
      DOM.btnTargetTts.querySelector('i').className = 'ph ph-stop-circle';
    },
    () => {
      resetSpeechButtons();
    }
  );
}

function playVoiceTranslationSpeech() {
  if (state.voiceSpeaking) {
    window.TTS.stop();
    return;
  }
  
  const text = DOM.voiceTargetText.textContent;
  const lang = state.selectedTarget;
  
  if (!text || text.includes('Translation will appear')) return;
  
  window.TTS.speak(
    text,
    lang,
    { rate: state.prefs.speechRate, pitch: state.prefs.speechPitch },
    () => {
      resetSpeechButtons();
      state.voiceSpeaking = true;
      DOM.btnVoiceTts.querySelector('i').className = 'ph ph-stop-circle';
    },
    () => {
      resetSpeechButtons();
    }
  );
}

function playCameraSpeech() {
  if (state.cameraSpeaking) {
    window.TTS.stop();
    return;
  }
  
  const text = DOM.cameraScannedTarget.textContent;
  const lang = state.selectedTarget;
  
  if (!text) return;
  
  window.TTS.speak(
    text,
    lang,
    { rate: state.prefs.speechRate, pitch: state.prefs.speechPitch },
    () => {
      resetSpeechButtons();
      state.cameraSpeaking = true;
      DOM.btnCameraTts.querySelector('i').className = 'ph ph-stop-circle';
    },
    () => {
      resetSpeechButtons();
    }
  );
}

/* --- LANGUAGE SELECTION BOTTOM SHEET --- */

function openLanguagePicker() {
  DOM.sheetBackdrop.classList.remove('hidden');
  DOM.langPickerSheet.classList.remove('hidden');
  DOM.languageSearchInput.value = '';
  DOM.btnClearSearch.classList.add('hidden');
  DOM.languageSearchInput.focus();
  
  // Refresh the language list and checkmarks for the current picking slot!
  renderPickerLanguageList();
  
  // Toggle Auto-detect option visibility
  const autoDetectItem = DOM.allLanguagesList.querySelector('[data-code="auto"]');
  if (autoDetectItem) {
    if (state.pickingSlot === 'source') {
      autoDetectItem.classList.remove('hidden');
    } else {
      autoDetectItem.classList.add('hidden');
    }
  }
  
  renderRecentLanguagesSection();
  filterLanguagesList('');
}

function closeLanguagePicker() {
  DOM.sheetBackdrop.classList.add('hidden');
  DOM.langPickerSheet.classList.add('hidden');
}

// Builds alphabetical lists and sections
function renderPickerLanguageList() {
  DOM.allLanguagesList.innerHTML = '';
  
  // Magic wand Auto detect option
  const autoDetectLi = document.createElement('li');
  autoDetectLi.className = `language-item ${state.selectedSource === 'auto' ? 'selected' : ''}`;
  autoDetectLi.setAttribute('data-code', 'auto');
  autoDetectLi.innerHTML = `
    <div class="language-item-left">
      <span class="flag">🪄</span>
      <span class="lang-full-name">Auto Detect <span class="native-name">Identify automatically</span></span>
    </div>
    ${state.selectedSource === 'auto' ? '<i class="ph ph-check language-item-right"></i>' : ''}
  `;
  autoDetectLi.addEventListener('click', () => selectLanguageCode('auto'));
  DOM.allLanguagesList.appendChild(autoDetectLi);
  
  // Group languages alphabetically
  const grouped = {};
  state.languages.forEach(lang => {
    const firstChar = lang.name.charAt(0).toUpperCase();
    if (!grouped[firstChar]) grouped[firstChar] = [];
    grouped[firstChar].push(lang);
  });
  
  // Sort characters
  const letters = Object.keys(grouped).sort();
  
  // Generate scroll strip links
  DOM.azIndexStrip.innerHTML = '';
  letters.forEach(letter => {
    const idxSpan = document.createElement('span');
    idxSpan.textContent = letter;
    idxSpan.addEventListener('click', () => {
      const targetHeader = DOM.allLanguagesList.querySelector(`[data-letter="${letter}"]`);
      if (targetHeader) {
        targetHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    DOM.azIndexStrip.appendChild(idxSpan);
  });
  
  // Build groups into DOM
  letters.forEach(letter => {
    const sectionHeader = document.createElement('li');
    sectionHeader.className = 'list-section-header';
    sectionHeader.setAttribute('data-letter', letter);
    sectionHeader.textContent = letter;
    DOM.allLanguagesList.appendChild(sectionHeader);
    
    // Sort items inside letter group
    grouped[letter].sort((a,b) => a.name.localeCompare(b.name)).forEach(lang => {
      const isSelected = (state.pickingSlot === 'source' && state.selectedSource === lang.code) ||
                         (state.pickingSlot === 'target' && state.selectedTarget === lang.code);
                         
      const itemLi = document.createElement('li');
      itemLi.className = `language-item ${isSelected ? 'selected' : ''}`;
      itemLi.setAttribute('data-code', lang.code);
      itemLi.innerHTML = `
        <div class="language-item-left">
          <span class="flag">${lang.flag}</span>
          <span class="lang-full-name">${lang.name} <span class="native-name">· ${lang.nativeName}</span></span>
        </div>
        ${isSelected ? '<i class="ph ph-check language-item-right"></i>' : ''}
      `;
      itemLi.addEventListener('click', () => selectLanguageCode(lang.code));
      DOM.allLanguagesList.appendChild(itemLi);
    });
  });
}

// Select language option and store recent caches
function selectLanguageCode(code) {
  if (state.pickingSlot === 'source') {
    state.selectedSource = code;
  } else {
    state.selectedTarget = code;
  }
  
  // Cache to recents
  if (code !== 'auto') {
    let recents = window.HistoryManager.getPreferences().recentLangs || [];
    recents = recents.filter(c => c !== code);
    recents.unshift(code);
    window.HistoryManager.savePreference('recentLangs', recents.slice(0, 5));
  }
  
  updateLanguageButtons();
  closeLanguagePicker();
  
  // Auto translate if text is already entered
  if (DOM.sourceTextarea.value.trim().length >= 3) {
    translate(true);
  }
}

// Render last used languages
function renderRecentLanguagesSection() {
  DOM.recentLanguagesList.innerHTML = '';
  const recents = window.HistoryManager.getPreferences().recentLangs || [];
  
  if (recents.length === 0) {
    DOM.recentLanguagesSection.classList.add('hidden');
    return;
  }
  
  DOM.recentLanguagesSection.classList.remove('hidden');
  
  recents.forEach(code => {
    const lang = state.languages.find(l => l.code === code);
    if (!lang) return;
    
    const isSelected = (state.pickingSlot === 'source' && state.selectedSource === code) ||
                       (state.pickingSlot === 'target' && state.selectedTarget === code);
                       
    const li = document.createElement('li');
    li.className = `language-item ${isSelected ? 'selected' : ''}`;
    li.innerHTML = `
      <div class="language-item-left">
        <span class="flag">${lang.flag}</span>
        <span class="lang-full-name">${lang.name} <span class="native-name">· ${lang.nativeName}</span></span>
      </div>
      ${isSelected ? '<i class="ph ph-check language-item-right"></i>' : ''}
    `;
    li.addEventListener('click', () => selectLanguageCode(code));
    DOM.recentLanguagesList.appendChild(li);
  });
}

// Search text query input matching
function filterLanguagesList(query) {
  const q = query.toLowerCase().trim();
  
  if (q.length > 0) {
    DOM.btnClearSearch.classList.remove('hidden');
    DOM.recentLanguagesSection.classList.add('hidden');
    DOM.azIndexStrip.classList.add('hidden');
  } else {
    DOM.btnClearSearch.classList.add('hidden');
    DOM.azIndexStrip.classList.remove('hidden');
    if ((window.HistoryManager.getPreferences().recentLangs || []).length > 0) {
      DOM.recentLanguagesSection.classList.remove('hidden');
    }
  }
  
  const items = DOM.allLanguagesList.querySelectorAll('.language-item, .list-section-header');
  items.forEach(item => {
    if (item.classList.contains('list-section-header')) {
      if (q.length > 0) {
        item.classList.add('hidden');
      } else {
        item.classList.remove('hidden');
      }
      return;
    }
    
    const text = item.textContent.toLowerCase();
    const code = item.getAttribute('data-code');
    
    // Exclude auto-detect if querying targets
    if (code === 'auto' && state.pickingSlot === 'target') {
      item.classList.add('hidden');
      return;
    }
    
    if (text.includes(q)) {
      item.classList.remove('hidden');
    } else {
      item.classList.add('hidden');
    }
  });
}

/* --- PHRASEBOOK / SAVED OPERATIONS --- */

function updatePhrasebookSaveStar(sourceText, source, target) {
  const saved = window.HistoryManager.isPhraseSaved(sourceText, source, target);
  const icon = DOM.btnSavePhrase.querySelector('i');
  if (saved) {
    icon.className = 'ph ph-star-fill color-brand-deep';
    DOM.btnSavePhrase.classList.add('active');
  } else {
    icon.className = 'ph ph-star';
    DOM.btnSavePhrase.classList.remove('active');
  }
}

function toggleSavePhrasebookItem() {
  const srcText = DOM.sourceTextarea.value;
  const tgtText = DOM.outputDisplay.textContent;
  if (!srcText || !tgtText) return;
  
  const saved = window.HistoryManager.isPhraseSaved(srcText, state.selectedSource, state.selectedTarget);
  const srcFlag = getFlagEmoji(state.selectedSource === 'auto' ? state.detectedLanguage : state.selectedSource);
  const tgtFlag = getFlagEmoji(state.selectedTarget);
  
  if (saved) {
    window.HistoryManager.deletePhrase(srcText, state.selectedSource, state.selectedTarget);
  } else {
    window.HistoryManager.savePhrase(
      srcText,
      tgtText,
      state.selectedSource,
      state.selectedTarget,
      srcFlag,
      tgtFlag
    );
  }
  
  updatePhrasebookSaveStar(srcText, state.selectedSource, state.selectedTarget);
}

function openPhrasebookDrawer() {
  DOM.sheetBackdrop.classList.remove('hidden');
  DOM.phrasebookSheet.classList.remove('hidden');
  renderPhrasebookItems();
}

function closePhrasebookDrawer() {
  DOM.sheetBackdrop.classList.add('hidden');
  DOM.phrasebookSheet.classList.add('hidden');
}

function renderPhrasebookItems() {
  DOM.phrasebookList.innerHTML = '';
  const phrases = window.HistoryManager.getPhrasebook();
  
  if (phrases.length === 0) {
    DOM.phrasebookEmptyState.classList.remove('hidden');
    return;
  }
  
  DOM.phrasebookEmptyState.classList.add('hidden');
  
  phrases.forEach(item => {
    const card = document.createElement('li');
    card.className = 'phrasebook-item-card';
    card.innerHTML = `
      <div class="item-lang-row">
        <div class="item-langs">
          <span class="item-lang-badge">${item.sourceFlag} ${item.source.toUpperCase()}</span>
          <i class="ph ph-arrow-right item-arrow"></i>
          <span class="item-lang-badge">${item.targetFlag} ${item.target.toUpperCase()}</span>
        </div>
        <span class="item-timestamp">${formatRelativeTime(item.timestamp)}</span>
      </div>
      <p class="item-text-source">${item.sourceText}</p>
      <p class="item-text-target">${item.translatedText}</p>
      <div class="phrasebook-card-actions">
        <button class="btn-play-saved" title="Listen" aria-label="Listen saved phrase"><i class="ph ph-speaker-high"></i></button>
        <button class="btn-delete-saved" title="Delete" aria-label="Delete saved phrase"><i class="ph ph-trash"></i></button>
      </div>
    `;
    
    // Clicks to re-populate and run translation
    card.addEventListener('click', (e) => {
      // Prevent triggering if clicked button
      if (e.target.closest('button')) return;
      
      state.selectedSource = item.source;
      state.selectedTarget = item.target;
      DOM.sourceTextarea.value = item.sourceText;
      
      updateLanguageButtons();
      handleSourceTextareaInput();
      translate(true);
      
      closePhrasebookDrawer();
    });
    
    // Speech synthesiser trigger
    card.querySelector('.btn-play-saved').addEventListener('click', () => {
      window.TTS.speak(item.translatedText, item.target, {
        rate: state.prefs.speechRate,
        pitch: state.prefs.speechPitch
      });
    });
    
    // Delete target
    card.querySelector('.btn-delete-saved').addEventListener('click', () => {
      window.HistoryManager.deletePhraseByTimestamp(item.timestamp);
      renderPhrasebookItems();
      // Keep main star in sync
      updatePhrasebookSaveStar(DOM.sourceTextarea.value, state.selectedSource, state.selectedTarget);
    });
    
    DOM.phrasebookList.appendChild(card);
  });
}

/* --- HISTORY DRAWER OPERATIONS --- */

function openHistoryDrawer() {
  DOM.sheetBackdrop.classList.remove('hidden');
  DOM.historySheet.classList.remove('hidden');
  renderHistoryItems();
}

function closeHistoryDrawer() {
  DOM.sheetBackdrop.classList.add('hidden');
  DOM.historySheet.classList.add('hidden');
}

function renderHistoryItems() {
  DOM.historyList.innerHTML = '';
  const history = window.HistoryManager.getHistory();
  
  if (history.length === 0) {
    DOM.historyEmptyState.classList.remove('hidden');
    return;
  }
  
  DOM.historyEmptyState.classList.add('hidden');
  
  history.forEach(item => {
    const wrap = document.createElement('li');
    wrap.className = 'swipe-delete-wrapper';
    wrap.innerHTML = `
      <div class="swipe-delete-action-bg">
        <i class="ph ph-trash"></i>
      </div>
      <div class="swipe-delete-card-container">
        <div class="history-item-card">
          <div class="item-lang-row">
            <div class="item-langs">
              <span class="item-lang-badge">${item.sourceFlag} ${item.source.toUpperCase()}</span>
              <i class="ph ph-arrow-right item-arrow"></i>
              <span class="item-lang-badge">${item.targetFlag} ${item.target.toUpperCase()}</span>
            </div>
            <span class="item-timestamp">${formatRelativeTime(item.timestamp)}</span>
          </div>
          <p class="item-text-source">${item.sourceText}</p>
          <p class="item-text-target">${item.translatedText}</p>
        </div>
      </div>
    `;
    
    const container = wrap.querySelector('.swipe-delete-card-container');
    const card = wrap.querySelector('.history-item-card');
    
    // Click listener
    container.addEventListener('click', (e) => {
      if (wrap.classList.contains('swiped')) {
        // Reset swiped cards
        resetSwipedCards();
        return;
      }
      
      state.selectedSource = item.source;
      state.selectedTarget = item.target;
      DOM.sourceTextarea.value = item.sourceText;
      
      updateLanguageButtons();
      handleSourceTextareaInput();
      translate(true);
      
      closeHistoryDrawer();
    });
    
    // Swipe to delete touch and mouse tracking
    let startX = 0;
    let currentX = 0;
    let isMoving = false;
    
    container.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      isMoving = true;
      container.style.transition = 'none';
    });
    
    container.addEventListener('pointermove', (e) => {
      if (!isMoving) return;
      currentX = e.clientX;
      const diffX = currentX - startX;
      
      // Allow swiping left only
      if (diffX < 0) {
        const offset = Math.max(diffX, -90);
        container.style.transform = `translateX(${offset}px)`;
      }
    });
    
    const handleSwipeEnd = () => {
      if (!isMoving) return;
      isMoving = false;
      container.style.transition = 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
      
      const diffX = currentX - startX;
      if (diffX < -45) {
        container.style.transform = 'translateX(-80px)';
        wrap.classList.add('swiped');
      } else {
        container.style.transform = 'translateX(0)';
        wrap.classList.remove('swiped');
      }
    };
    
    container.addEventListener('pointerup', handleSwipeEnd);
    container.addEventListener('pointerleave', handleSwipeEnd);
    
    // Swipe Delete background button click handler
    wrap.querySelector('.swipe-delete-action-bg').addEventListener('click', () => {
      window.HistoryManager.deleteHistoryItem(item.timestamp);
      renderHistoryItems();
    });
    
    DOM.historyList.appendChild(wrap);
  });
}

function resetSwipedCards() {
  document.querySelectorAll('.swipe-delete-wrapper.swiped').forEach(w => {
    w.classList.remove('swiped');
    w.querySelector('.swipe-delete-card-container').style.transform = 'translateX(0)';
  });
}

function formatRelativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/* --- SETTINGS DRAWER & CONFIRM DIALOGS --- */

function openSettingsModal() {
  DOM.sheetBackdrop.classList.remove('hidden');
  DOM.settingsModal.classList.remove('hidden');
}

function closeSettingsModal() {
  if (DOM.settingsModal.classList.contains('hidden')) return;
  DOM.settingsModal.classList.add('hidden');
  if (DOM.historySheet.classList.contains('hidden') && 
      DOM.phrasebookSheet.classList.contains('hidden') &&
      DOM.langPickerSheet.classList.contains('hidden')) {
    DOM.sheetBackdrop.classList.add('hidden');
  }
}

// Triggers customizable alerts overlays
let pendingConfirmAction = null;
function triggerConfirmDialog(type) {
  pendingConfirmAction = type;
  
  if (type === 'history') {
    DOM.confirmTitle.textContent = 'Clear History?';
    DOM.confirmDesc.textContent = 'This will erase all 10 saved translation card records from your device.';
  } else if (type === 'phrasebook') {
    DOM.confirmTitle.textContent = 'Clear Phrasebook?';
    DOM.confirmDesc.textContent = 'This will delete all saved travel phrases. You will have to re-star items.';
  }
  
  DOM.confirmDialog.classList.remove('hidden');
}

function closeConfirmDialog() {
  DOM.confirmDialog.classList.add('hidden');
  pendingConfirmAction = null;
}

function executeConfirmClear() {
  if (pendingConfirmAction === 'history') {
    window.HistoryManager.clearHistory();
    renderHistoryItems();
    clearMainTranslationPanels();
  } else if (pendingConfirmAction === 'phrasebook') {
    window.HistoryManager.clearPhrasebook();
    renderPhrasebookItems();
    // Keep main star in sync
    updatePhrasebookSaveStar(DOM.sourceTextarea.value, state.selectedSource, state.selectedTarget);
  }
  
  closeConfirmDialog();
  closeSettingsModal();
  closeHistoryDrawer();
  closePhrasebookDrawer();
}

/* --- VOICE SCREEN RECORDING & WAVEFORMS --- */

function toggleVoiceRecording() {
  if (state.isRecording) {
    stopVoiceRecording(false);
  } else {
    startVoiceRecording();
  }
}

async function startVoiceRecording() {
  if (state.isRecording) return;
  
  DOM.btnMic.classList.add('recording');
  DOM.voiceTimer.textContent = '0:00';
  DOM.voiceSourceText.textContent = 'Listening...';
  DOM.voiceSourceText.parentElement.classList.remove('hidden');
  DOM.voiceTargetText.parentElement.classList.add('hidden');
  
  state.isRecording = true;
  state.voiceDuration = 0;
  
  // Timer count
  state.voiceTimerInterval = setInterval(() => {
    state.voiceDuration++;
    const min = Math.floor(state.voiceDuration / 60);
    const sec = state.voiceDuration % 60;
    DOM.voiceTimer.textContent = `${min}:${sec.toString().padStart(2, '0')}`;
  }, 1000);
  
  try {
    // Acquire user stream
    state.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    startWaveformVisualizer(state.audioStream);
  } catch (err) {
    console.warn('Microphone access denied. Using simulated pulse waveform.', err);
    // Draw mock waveform animations
    startWaveformVisualizer(null);
  }
}

// Stop mic and trigger translation API call on mock travel sentences
async function stopVoiceRecording(isCancelled = false) {
  if (!state.isRecording) return;
  
  DOM.btnMic.classList.remove('recording');
  clearInterval(state.voiceTimerInterval);
  state.isRecording = false;
  
  // Release audio hardware
  if (state.audioStream) {
    state.audioStream.getTracks().forEach(track => track.stop());
    state.audioStream = null;
  }
  
  if (state.animationId) {
    cancelAnimationFrame(state.animationId);
    state.animationId = null;
  }
  
  // Render waveform canvas flat line
  const canvas = DOM.waveformCanvas;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  if (isCancelled) {
    DOM.voiceSourceText.parentElement.classList.add('hidden');
    DOM.voiceTargetText.parentElement.classList.add('hidden');
    return;
  }
  
  // Get transcription from code dictionary
  const sourceLang = state.selectedSource === 'auto' ? 'en' : state.selectedSource;
  const transcription = MOCK_TRAVEL_PHRASES[sourceLang] || MOCK_TRAVEL_PHRASES.default;
  
  DOM.voiceSourceText.textContent = transcription;
  DOM.voiceSourceText.previousElementSibling.textContent = sourceLang.toUpperCase();
  
  // Firing API post query translation
  DOM.voiceTargetText.textContent = 'Translating speech...';
  DOM.voiceTargetText.parentElement.classList.remove('hidden');
  DOM.btnVoiceTts.disabled = true;
  
  try {
    const result = await window.API.fetchTranslation(transcription, sourceLang, state.selectedTarget);
    DOM.voiceTargetText.textContent = result.translatedText;
    DOM.voiceTargetText.previousElementSibling.textContent = state.selectedTarget.toUpperCase();
    DOM.btnVoiceTts.disabled = !window.TTS.isSupported();
    
    // Auto speak voice playback
    if (window.TTS.isSupported()) {
      playVoiceTranslationSpeech();
    }
  } catch (err) {
    DOM.voiceTargetText.textContent = 'Translation failed. Check connection.';
  }
}

// Canvas Waveform frequency graph drawing
function startWaveformVisualizer(stream) {
  const canvas = DOM.waveformCanvas;
  const ctx = canvas.getContext('2d');
  
  let audioCtx, analyser, dataArray, sourceNode;
  
  if (stream) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    sourceNode = audioCtx.createMediaStreamSource(stream);
    sourceNode.connect(analyser);
    analyser.fftSize = 64;
    const bufferLength = analyser.frequencyBinCount;
    dataArray = new Uint8Array(bufferLength);
  }
  
  function draw() {
    state.animationId = requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const barCount = 32;
    const gap = 6;
    const barWidth = (canvas.width / barCount) - gap;
    
    if (stream && analyser) {
      analyser.getByteFrequencyData(dataArray);
    }
    
    for (let i = 0; i < barCount; i++) {
      let percent = 0.05;
      if (stream && dataArray) {
        percent = dataArray[i % dataArray.length] / 255;
      } else {
        // Idle animation
        const time = Date.now() * 0.003;
        percent = 0.05 + 0.18 * Math.sin(time + i * 0.3);
      }
      
      let barHeight = percent * canvas.height * 0.85;
      if (barHeight < 6) barHeight = 6; // Rest state height
      
      const x = i * (barWidth + gap) + gap / 2;
      const y = (canvas.height - barHeight) / 2;
      
      // Draw premium curved bars
      const primaryHex = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-primary').trim() || '#F5A623';
      const deepHex = getComputedStyle(document.documentElement).getPropertyValue('--color-brand-deep').trim() || '#E05C2A';
      
      const grad = ctx.createLinearGradient(x, y + barHeight, x, y);
      grad.addColorStop(0, primaryHex);
      grad.addColorStop(1, deepHex);
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 3);
      ctx.fill();
    }
  }
  
  draw();
}

/* --- CAMERA / OCR TRANSLATION SCREEN --- */

async function startCameraStream() {
  state.isCameraActive = true;
  DOM.cameraPlaceholder.classList.add('hidden');
  DOM.cameraVideo.classList.remove('hidden');
  DOM.ocrHighlights.classList.add('hidden');
  DOM.ocrHighlights.innerHTML = '';
  closeCameraResults();
  
  try {
    state.cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: 640, height: 480 }
    });
    DOM.cameraVideo.srcObject = state.cameraStream;
  } catch (err) {
    console.warn('Webcam stream unavailable. Using file mode.', err);
    stopCameraStream();
  }
}

function stopCameraStream() {
  state.isCameraActive = false;
  DOM.cameraVideo.classList.add('hidden');
  DOM.cameraPlaceholder.classList.remove('hidden');
  
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach(track => track.stop());
    state.cameraStream = null;
  }
}

function toggleCameraFlash() {
  if (!state.cameraStream) return;
  const track = state.cameraStream.getVideoTracks()[0];
  const capabilities = track.getCapabilities();
  
  if (capabilities.torch) {
    const settings = track.getSettings();
    track.applyConstraints({
      advanced: [{ torch: !settings.torch }]
    }).then(() => {
      DOM.btnCameraFlash.classList.toggle('active');
    }).catch(err => console.error('Flash toggle failed:', err));
  } else {
    // Flash not supported alert
    DOM.btnCameraFlash.style.opacity = '0.3';
  }
}

// Snaps picture, triggers simulated scan and API text translation
async function snapCameraTranslation() {
  if (!state.isCameraActive) return;
  
  // Highlight flash overlay frame
  DOM.cameraVideo.style.filter = 'brightness(2) contrast(1.5)';
  setTimeout(() => {
    DOM.cameraVideo.style.filter = 'none';
  }, 100);
  
  const sourceLang = state.selectedSource === 'auto' ? 'en' : state.selectedSource;
  const signText = MOCK_CAMERA_SIGNS[sourceLang] || MOCK_CAMERA_SIGNS.default;
  
  // Render simulated yellow bounding highlight boxes
  DOM.ocrHighlights.innerHTML = '';
  DOM.ocrHighlights.classList.remove('hidden');
  
  const simulatedRegions = [
    { top: '35%', left: '20%', width: '60%', height: '12%' },
    { top: '50%', left: '15%', width: '70%', height: '15%' }
  ];
  
  simulatedRegions.forEach((r, i) => {
    const box = document.createElement('div');
    box.className = 'ocr-highlight-box';
    box.style.top = r.top;
    box.style.left = r.left;
    box.style.width = r.width;
    box.style.height = r.height;
    box.style.animationDelay = `${i * 150}ms`;
    DOM.ocrHighlights.appendChild(box);
  });
  
  // Process real translate proxy query
  try {
    DOM.cameraScannedSource.textContent = signText;
    DOM.cameraScannedTarget.textContent = 'Scanning and translating...';
    DOM.cameraResultsCard.classList.remove('hidden');
    DOM.btnCameraTts.disabled = true;
    
    const result = await window.API.fetchTranslation(signText, sourceLang, state.selectedTarget);
    
    DOM.cameraScannedTarget.textContent = result.translatedText;
    DOM.btnCameraTts.disabled = !window.TTS.isSupported();
  } catch (err) {
    DOM.cameraScannedTarget.textContent = 'Scan translation failed.';
  }
}

// Handle file loading OCR simulations
async function handleCameraFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  
  DOM.ocrHighlights.classList.add('hidden');
  
  const sourceLang = state.selectedSource === 'auto' ? 'en' : state.selectedSource;
  const signText = MOCK_CAMERA_SIGNS[sourceLang] || MOCK_CAMERA_SIGNS.default;
  
  // Render results directly
  try {
    DOM.cameraScannedSource.textContent = `Scanned from file (${file.name}): ${signText}`;
    DOM.cameraScannedTarget.textContent = 'Translating image text...';
    DOM.cameraResultsCard.classList.remove('hidden');
    DOM.btnCameraTts.disabled = true;
    
    const result = await window.API.fetchTranslation(signText, sourceLang, state.selectedTarget);
    
    DOM.cameraScannedTarget.textContent = result.translatedText;
    DOM.btnCameraTts.disabled = !window.TTS.isSupported();
  } catch (err) {
    DOM.cameraScannedTarget.textContent = 'Scan translation failed.';
  }
}

function closeCameraResults() {
  DOM.cameraResultsCard.classList.add('hidden');
  DOM.ocrHighlights.classList.add('hidden');
  DOM.ocrHighlights.innerHTML = '';
  window.TTS.stop();
  resetSpeechButtons();
}

async function copyCameraTranslation() {
  const text = DOM.cameraScannedTarget.textContent;
  if (!text || text.includes('Translating')) return;
  
  try {
    await navigator.clipboard.writeText(text);
    const label = DOM.btnCameraCopy.querySelector('.camera-copy-label');
    const icon = DOM.btnCameraCopy.querySelector('i');
    
    icon.className = 'ph ph-check';
    label.textContent = 'Copied!';
    
    setTimeout(() => {
      icon.className = 'ph ph-copy';
      label.textContent = 'Copy';
    }, 2000);
  } catch (err) {
    console.error(err);
  }
}
