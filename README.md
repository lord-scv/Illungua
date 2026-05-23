# illungua — Travel-Friendly Language Translation Tool

**illungua** (derived from *lingua*, Latin for language) is a premium, browser-based full-stack translation application designed for people on the move. Styled with travel-inspired aesthetics—saffron gold, warm neutrals, and terracotta gradients—the app delivers translation features including text translation, language auto-detection, copy-to-clipboard, text-to-speech, translation history, and a local travel phrasebook.

---

## Core Stack
* **Frontend**: Vanilla HTML5, CSS3 (Custom Design Tokens), Modular ES5/ES6 JavaScript.
* **Backend**: Node.js, Express.js.
* **APIs**: Google Cloud Translation API v2 (with built-in free proxy fallback).
* **Security & Reliability**: `express-rate-limit` for DDoS/API spam prevention, server-side secure credentials proxy.

---

## Architecture Overview
To keep API credentials secure, the frontend never communicates directly with third-party servers. All translation queries are channeled to a lightweight Express backend which appends the `GOOGLE_TRANSLATE_API_KEY` server-side.

```mermaid
graph TD
    Client[Browser Frontend / client] -->|1. POST /api/translate| Server[Express Backend Proxy]
    Server -->|2. Check Key| Service{API Key Present?}
    Service -->|Yes| Google[Official Google Translate API v2]
    Service -->|No / Default| Public[Free Google Web Engine Fallback]
    Google -->|3. Return translation| Server
    Public -->|3. Return translation| Server
    Server -->|4. Return response| Client
```

> [!TIP]
> **No API Key Required for Testing!**
> If no `GOOGLE_TRANSLATE_API_KEY` is provided in the `.env` file (or if it matches the default template value `"your_api_key_here"`), the backend automatically falls back to a public translation engine. This allows you to evaluate and test the application immediately without signing up for Google Cloud Billing.

---

## Getting Started

### Prerequisites
* [Node.js](https://nodejs.org/) (v16.0.0 or higher recommended)
* `npm` (bundled with Node.js)

### Installation
1. Clone the project or navigate to the project directory:
   ```bash
   cd translate-tool
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your local environment configuration:
   ```bash
   cp .env.example .env
   ```

4. *(Optional)* Add your Google Translation API Key to `.env`:
   ```env
   GOOGLE_TRANSLATE_API_KEY=your_real_google_api_key_here
   ```

---

## Running the Application

### 1. Development Mode (Hot Reloading)
Runs the server with Node's native watch utility, which automatically restarts the process on server-side code changes:
```bash
npm run dev
```

### 2. Production Mode
Starts the server in production mode:
```bash
npm start
```

Once started, open **`http://localhost:3000`** in your browser to interact with the application.

---

## API Endpoints

### `GET /health`
Validates the status and uptime of the backend server.
* **Response**:
  ```json
  {
    "status": "healthy",
    "timestamp": "2026-05-24T01:05:00.000Z"
  }
  ```

### `GET /api/languages`
Retrieves the statically bundled, searchable metadata list of 55 languages.
* **Response**:
  ```json
  {
    "languages": [
      { "code": "en", "name": "English", "nativeName": "English", "flag": "🇺🇸" },
      { "code": "es", "name": "Spanish", "nativeName": "Español", "flag": "🇪🇸" }
    ]
  }
  ```

### `POST /api/translate`
Processes translation queries. Employs `express-rate-limit` (max 30 requests per minute per IP).
* **Request Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "text": "Hello, how are you? Welcome to Paris!",
    "source": "auto",
    "target": "fr"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "translatedText": "Bonjour, comment allez-vous? Bienvenue à Paris !",
    "detectedSourceLanguage": "en",
    "confidence": 0.95
  }
  ```
* **Error Response (400 Bad Request / 429 Too Many Requests)**:
  ```json
  {
    "error": {
      "code": "RATE_LIMIT_EXCEEDED",
      "message": "Too many translation requests. Please wait a moment and try again."
    }
  }
  ```

---

## Design System Tokens
All layout variables are loaded inside `client/css/tokens.css`, including:
* **Primary Gold**: `#F5A623` (Saffron)
* **Accent Terracotta**: `#E05C2A` (Deep Terracotta)
* **Ocean Teal**: `#0D7B8A` (Action buttons / link highlights)
* **Warm Neutral Base**: Light background `#FBF9F6`, Dark background `#14100C` (retaining a warm brown undertone for low-light legibility).
* **Typography**: *Fraunces* for brand typography, *Plus Jakarta Sans* for interface controls, and *Noto Sans* for translations (ensuring script compatibility for Arabic, CJK, Cyrillic, etc.).
