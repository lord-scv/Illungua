/**
 * history.js
 * Handles reading and writing translation history and phrasebook to LocalStorage.
 */

const HISTORY_KEY = 'illungua_history';
const PHRASEBOOK_KEY = 'illungua_phrasebook';
const PREFS_KEY = 'illungua_prefs';

/**
 * Safely fetches an item from LocalStorage.
 */
function getStorageItem(key, defaultValue = []) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

/**
 * Safely writes an item to LocalStorage.
 */
function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
    // QuotaExceededError is caught here
    return false;
  }
}

/* --- History Operations --- */

function getHistory() {
  return getStorageItem(HISTORY_KEY);
}

/**
 * Adds a new translation to history. Keeps only the last 10 entries.
 * Duplicates are moved to the top.
 */
function saveHistoryItem(sourceText, translatedText, source, target, sourceFlag, targetFlag) {
  if (!sourceText || !translatedText) return;
  
  const history = getHistory();
  const newItem = {
    sourceText,
    translatedText,
    source,
    target,
    sourceFlag,
    targetFlag,
    timestamp: Date.now()
  };

  // Remove duplicate if it matches source text, source lang and target lang
  const filtered = history.filter(item => 
    !(item.sourceText.trim() === sourceText.trim() && 
      item.source === source && 
      item.target === target)
  );

  // Add to top and cap at 10
  filtered.unshift(newItem);
  const capped = filtered.slice(0, 10);
  
  setStorageItem(HISTORY_KEY, capped);
}

function deleteHistoryItem(timestamp) {
  const history = getHistory();
  const filtered = history.filter(item => item.timestamp !== timestamp);
  setStorageItem(HISTORY_KEY, filtered);
}

function clearHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error(e);
  }
}

/* --- Phrasebook Operations --- */

function getPhrasebook() {
  return getStorageItem(PHRASEBOOK_KEY);
}

/**
 * Saves a phrase to the phrasebook.
 */
function savePhrase(sourceText, translatedText, source, target, sourceFlag, targetFlag) {
  if (!sourceText || !translatedText) return;

  const phrasebook = getPhrasebook();
  
  // Prevent duplicate saves
  const alreadySaved = phrasebook.some(item => 
    item.sourceText.trim() === sourceText.trim() && 
    item.source === source && 
    item.target === target
  );

  if (alreadySaved) return;

  const newItem = {
    sourceText,
    translatedText,
    source,
    target,
    sourceFlag,
    targetFlag,
    timestamp: Date.now()
  };

  phrasebook.unshift(newItem);
  setStorageItem(PHRASEBOOK_KEY, phrasebook);
}

/**
 * Removes a phrase from the phrasebook.
 */
function deletePhrase(sourceText, source, target) {
  const phrasebook = getPhrasebook();
  const filtered = phrasebook.filter(item => 
    !(item.sourceText.trim() === sourceText.trim() && 
      item.source === source && 
      item.target === target)
  );
  setStorageItem(PHRASEBOOK_KEY, filtered);
}

function deletePhraseByTimestamp(timestamp) {
  const phrasebook = getPhrasebook();
  const filtered = phrasebook.filter(item => item.timestamp !== timestamp);
  setStorageItem(PHRASEBOOK_KEY, filtered);
}

/**
 * Checks if a phrase is saved in the phrasebook.
 */
function isPhraseSaved(sourceText, source, target) {
  if (!sourceText) return false;
  const phrasebook = getPhrasebook();
  return phrasebook.some(item => 
    item.sourceText.trim() === sourceText.trim() && 
    item.source === source && 
    item.target === target
  );
}

function clearPhrasebook() {
  try {
    localStorage.removeItem(PHRASEBOOK_KEY);
  } catch (e) {
    console.error(e);
  }
}

/* --- Preferences Operations --- */

function getPreferences() {
  return getStorageItem(PREFS_KEY, {
    theme: 'system',
    fontSize: 'medium',
    autoTranslate: true,
    autoPlaySpeech: false,
    speechRate: 1.0,
    speechPitch: 1.0,
    lastSourceLang: 'auto',
    lastTargetLang: 'fr'
  });
}

function savePreference(key, value) {
  const prefs = getPreferences();
  prefs[key] = value;
  setStorageItem(PREFS_KEY, prefs);
}

// Export functions to global window context
window.HistoryManager = {
  getHistory,
  saveHistoryItem,
  deleteHistoryItem,
  clearHistory,
  getPhrasebook,
  savePhrase,
  deletePhrase,
  deletePhraseByTimestamp,
  isPhraseSaved,
  clearPhrasebook,
  getPreferences,
  savePreference
};
