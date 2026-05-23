/**
 * tts.js
 * Controls Text-to-Speech playback using the Web Speech API (SpeechSynthesis).
 */

const synth = window.speechSynthesis;
let currentUtterance = null;
let isPlaying = false;

/**
 * Returns whether TTS is supported in the browser.
 */
function isSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Finds the best matching voice for a given ISO 639-1 language code.
 * @param {string} langCode ISO language code, e.g. 'en', 'fr', 'zh-CN'.
 */
function findVoice(langCode) {
  if (!synth) return null;
  
  const voices = synth.getVoices();
  
  // Normalise language code
  const targetCode = langCode.toLowerCase().replace('_', '-');
  
  // Try 1: Exact match (e.g., 'en-US' === 'en-us')
  let matchingVoice = voices.find(voice => voice.lang.toLowerCase() === targetCode);
  
  if (!matchingVoice) {
    // Try 2: Prefix match (e.g., 'en' matches 'en-US', 'en-GB')
    matchingVoice = voices.find(voice => voice.lang.toLowerCase().startsWith(targetCode.split('-')[0]));
  }
  
  if (!matchingVoice) {
    // Try 3: If targetCode contains a dash (like zh-CN), check the first part (zh)
    const baseCode = targetCode.split('-')[0];
    matchingVoice = voices.find(voice => voice.lang.toLowerCase().startsWith(baseCode));
  }
  
  return matchingVoice || null;
}

/**
 * Speaks the text in the specified language.
 * @param {string} text Text to read aloud.
 * @param {string} langCode ISO language code.
 * @param {object} options Pitch and rate settings.
 * @param {function} onStart Callback fired when speech starts.
 * @param {function} onEnd Callback fired when speech ends or stops.
 */
function speak(text, langCode, options = {}, onStart = () => {}, onEnd = () => {}) {
  if (!isSupported() || !text) {
    onEnd();
    return;
  }

  // If already speaking, cancel the current utterance
  stop();

  // Handle case where source language is 'auto' (cannot speak auto, need real code)
  if (langCode === 'auto') {
    onEnd();
    return;
  }

  // Create utterance
  currentUtterance = new SpeechSynthesisUtterance(text);
  
  // Apply pitch & rate preferences
  currentUtterance.rate = parseFloat(options.rate) || 1.0;
  currentUtterance.pitch = parseFloat(options.pitch) || 1.0;

  // Search matching voice
  const voice = findVoice(langCode);
  if (voice) {
    currentUtterance.voice = voice;
    // Set language from voice explicitly to avoid browser discrepancies
    currentUtterance.lang = voice.lang;
  } else {
    currentUtterance.lang = langCode;
  }

  // Register listeners
  currentUtterance.onstart = () => {
    isPlaying = true;
    onStart();
  };

  currentUtterance.onend = () => {
    isPlaying = false;
    currentUtterance = null;
    onEnd();
  };

  currentUtterance.onerror = (event) => {
    // Fired on interruption (cancel) or system issues
    console.warn('SpeechSynthesis error:', event);
    isPlaying = false;
    currentUtterance = null;
    onEnd();
  };

  // Trigger speak
  synth.speak(currentUtterance);
}

/**
 * Stops any ongoing speech synthesis.
 */
function stop() {
  if (isSupported() && synth.speaking) {
    synth.cancel();
  }
  isPlaying = false;
  currentUtterance = null;
}

/**
 * Returns whether TTS is currently playing.
 */
function isSpeaking() {
  return isPlaying;
}

// Trigger voices load (required for Chrome/Webkit since getVoices is filled asynchronously)
if (isSupported()) {
  synth.getVoices();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => {
      synth.getVoices();
    };
  }
}

// Export functions to global window context
window.TTS = {
  isSupported,
  speak,
  stop,
  isSpeaking
};
