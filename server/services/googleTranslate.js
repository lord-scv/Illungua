const dotenv = require('dotenv');
dotenv.config();

/**
 * Translates text using the Google Translation API or a public fallback.
 * @param {string} text The text to translate.
 * @param {string} source Source language code (e.g. 'en', 'auto').
 * @param {string} target Target language code (e.g. 'fr').
 * @returns {Promise<{translatedText: string, detectedSourceLanguage: string, confidence?: number}>}
 */
async function translateText(text, source, target) {
  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  const hasKey = apiKey && apiKey !== 'your_api_key_here' && apiKey.trim() !== '';

  if (hasKey) {
    return translateWithOfficialAPI(text, source, target, apiKey);
  } else {
    return translateWithFallbackAPI(text, source, target);
  }
}

/**
 * Calls the official Google Cloud Translation API v2.
 */
async function translateWithOfficialAPI(text, source, target, apiKey) {
  const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;
  const requestBody = {
    q: [text],
    target: target
  };

  // If source is not 'auto', supply it to Google API.
  // Otherwise, Google will auto-detect it.
  if (source && source !== 'auto') {
    requestBody.source = source;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMsg = data.error?.message || 'Google Translation API error';
    const errorCode = data.error?.code || 'GOOGLE_API_ERROR';
    const err = new Error(errorMsg);
    err.code = errorCode;
    throw err;
  }

  const translation = data.data?.translations?.[0];
  if (!translation) {
    throw new Error('No translation returned from Google API');
  }

  return {
    translatedText: translation.translatedText,
    detectedSourceLanguage: translation.detectedSourceLanguage || source || 'unknown',
    confidence: 1.0
  };
}

/**
 * Calls the public free Google Translate engine as a proxy fallback.
 */
async function translateWithFallbackAPI(text, source, target) {
  const sourceLang = source === 'auto' ? 'auto' : source;
  
  // Using the classic single translation API endpoint
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${target}&dt=t&dt=bd&q=${encodeURIComponent(text)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
  });

  if (!response.ok) {
    const err = new Error('Translation service unavailable. Please check backend logs.');
    err.code = 'FALLBACK_SERVICE_ERROR';
    throw err;
  }

  const data = await response.json();

  if (!data || !data[0]) {
    throw new Error('Malformed response from fallback translation engine.');
  }

  // Segment concatenation
  let translatedText = '';
  for (let i = 0; i < data[0].length; i++) {
    if (data[0][i] && data[0][i][0]) {
      translatedText += data[0][i][0];
    }
  }

  // Extract detected language if auto-detect was active
  let detectedSourceLanguage = source;
  if (source === 'auto') {
    detectedSourceLanguage = data[2] || 'en';
  }

  return {
    translatedText: translatedText,
    detectedSourceLanguage: detectedSourceLanguage,
    confidence: 0.95
  };
}

module.exports = {
  translateText
};
