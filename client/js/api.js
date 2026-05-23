/**
 * api.js
 * Handles all backend communication for translations and languages.
 */

const API_BASE = ''; // Relative path, since backend serves static assets

/**
 * Custom error class for API errors.
 */
class APIError extends Error {
  constructor(message, code, status) {
    super(message);
    this.name = 'APIError';
    this.code = code;
    this.status = status;
  }
}

/**
 * Fetches the list of supported languages from the backend.
 * @returns {Promise<{languages: Array<{code: string, name: string, nativeName: string, flag: string}>}>}
 */
async function fetchLanguages() {
  try {
    const response = await fetch(`${API_BASE}/api/languages`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.error?.message || 'Failed to fetch languages list.',
        errorData.error?.code || 'FETCH_LANGUAGES_FAILED',
        response.status
      );
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching languages:', error);
    if (error instanceof APIError) throw error;
    throw new APIError('Network error — check your server connection.', 'NETWORK_ERROR', 0);
  }
}

/**
 * Requests translation of text from the backend API.
 * @param {string} text Text to translate.
 * @param {string} source Source language ISO-639-1 code (or 'auto').
 * @param {string} target Target language ISO-639-1 code.
 * @returns {Promise<{translatedText: string, detectedSourceLanguage: string, confidence?: number}>}
 */
async function fetchTranslation(text, source, target) {
  try {
    const response = await fetch(`${API_BASE}/api/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text, source, target })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Handles 429 Rate Limiter
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After');
        const message = retryAfter 
          ? `Too many requests. Please retry in ${retryAfter} seconds.` 
          : (data.error?.message || 'Rate limit exceeded. Please try again later.');
        throw new APIError(message, 'RATE_LIMIT_EXCEEDED', 429);
      }

      throw new APIError(
        data.error?.message || 'An error occurred during translation.',
        data.error?.code || 'TRANSLATION_FAILED',
        response.status
      );
    }

    return data;
  } catch (error) {
    console.error('Error translating text:', error);
    if (error instanceof APIError) throw error;
    throw new APIError('Translation unavailable — check your connection.', 'NETWORK_ERROR', 0);
  }
}

// Export functions to global window context
window.API = {
  fetchLanguages,
  fetchTranslation
};
