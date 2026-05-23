/**
 * test-api.js
 * Automated integration test for the illungua API.
 * Boots the server on a test port, validates endpoints, tests validation rules,
 * tests rate limiter behavior, and shuts down.
 */

const http = require('http');
const express = require('express');
const cors = require('cors');
const translateRouter = require('./routes/translate');
const rateLimiter = require('./middleware/rateLimiter');

const TEST_PORT = 3999;
const BASE_URL = `http://localhost:${TEST_PORT}`;

// Create identical server instance for testing
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/translate', rateLimiter);
app.use('/', translateRouter);

let server;

async function runTests() {
  console.log('🚀 Starting illungua integration tests...\n');
  
  // Start server
  await new Promise((resolve) => {
    server = app.listen(TEST_PORT, () => {
      console.log(`✅ Test server running on port ${TEST_PORT}`);
      resolve();
    });
  });

  try {
    // Test 1: Health Check
    console.log('\n--- Test 1: GET /health ---');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData = await healthRes.json();
    assert(healthRes.status === 200, `Expected status 200, got ${healthRes.status}`);
    assert(healthData.status === 'healthy', `Expected 'healthy', got ${healthData.status}`);
    console.log('✨ GET /health passed!');

    // Test 2: Get Supported Languages List
    console.log('\n--- Test 2: GET /api/languages ---');
    const langRes = await fetch(`${BASE_URL}/api/languages`);
    const langData = await langRes.json();
    assert(langRes.status === 200, `Expected status 200, got ${langRes.status}`);
    assert(Array.isArray(langData.languages), 'Expected languages array');
    assert(langData.languages.length >= 50, `Expected at least 50 languages, got ${langData.languages.length}`);
    console.log(`✨ GET /api/languages passed! Returned ${langData.languages.length} languages.`);

    // Test 3: Translate English to French
    console.log('\n--- Test 3: POST /api/translate (en -> fr) ---');
    const transRes = await fetch(`${BASE_URL}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Hello, world!', source: 'en', target: 'fr' })
    });
    const transData = await transRes.json();
    assert(transRes.status === 200, `Expected status 200, got ${transRes.status}`);
    assert(transData.translatedText, 'Expected translated text');
    console.log(`✨ Translation success! "Hello, world!" -> "${transData.translatedText}"`);

    // Test 4: Translate Spanish to English with Auto-Detect
    console.log('\n--- Test 4: POST /api/translate (auto-detect es -> en) ---');
    const detectRes = await fetch(`${BASE_URL}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Buenos días, ¿cómo estás?', source: 'auto', target: 'en' })
    });
    const detectData = await detectRes.json();
    assert(detectRes.status === 200, `Expected 200, got ${detectRes.status}`);
    assert(detectData.detectedSourceLanguage === 'es', `Expected detected lang 'es', got ${detectData.detectedSourceLanguage}`);
    console.log(`✨ Auto-detect success! Detected: "${detectData.detectedSourceLanguage}". Translated: "${detectData.translatedText}"`);

    // Test 5: Input Validation Checks
    console.log('\n--- Test 5: Input Validation Limits ---');
    const invalidRes = await fetch(`${BASE_URL}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '', source: 'en', target: 'fr' }) // empty string
    });
    const invalidData = await invalidRes.json();
    assert(invalidRes.status === 400, `Expected status 400 for empty text, got ${invalidRes.status}`);
    assert(invalidData.error?.code === 'INVALID_REQUEST', 'Expected INVALID_REQUEST error code');
    console.log('✨ Input validation correctly rejected empty text.');

    // Test 6: Rate Limiting Test
    console.log('\n--- Test 6: Rate Limiting (Flood with 35 requests) ---');
    console.log('Sending requests. Please wait...');
    let rateLimited = false;
    let limitResponseHeaders = null;
    
    for (let i = 0; i < 35; i++) {
      const res = await fetch(`${BASE_URL}/api/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `Req ${i}`, source: 'en', target: 'fr' })
      });
      
      if (res.status === 429) {
        rateLimited = true;
        limitResponseHeaders = res.headers;
        const errJson = await res.json();
        console.log(`ℹ️ Blocked at request #${i+1} with HTTP 429`);
        assert(errJson.error?.code === 'RATE_LIMIT_EXCEEDED', 'Expected RATE_LIMIT_EXCEEDED code');
        break;
      }
    }
    
    assert(rateLimited, 'Expected rate limiting (429) to be triggered');
    assert(limitResponseHeaders.has('Retry-After'), 'Expected Retry-After header to be returned');
    console.log(`✨ Rate limiting works! Blocked excess queries and returned Retry-After: ${limitResponseHeaders.get('Retry-After')}s`);
    
    console.log('\n🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉\n');
  } catch (error) {
    console.error('\n❌ TEST SUITE FAILED:', error);
    process.exitCode = 1;
  } finally {
    console.log('Stopping test server...');
    server.close(() => {
      console.log('Server stopped.');
      process.exit();
    });
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

runTests();
