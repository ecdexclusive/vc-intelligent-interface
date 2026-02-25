# Signal Discovery

Premium VC Discovery Intelligence platform.

## Setup

1.  **Environment Variables**:
    Create a `.env` file (or set in your environment) with the following:
    ```env
    GEMINI_API_KEY=your_gemini_api_key
    ```

2.  **Installation**:
    ```bash
    npm install
    ```

3.  **Development**:
    ```bash
    npm run dev
    ```
    The app runs on `http://localhost:3000`.

## Architecture

-   **Frontend**: React + Vite + Tailwind CSS.
-   **Backend**: Express server acting as a proxy for Gemini AI calls to protect API keys.
-   **AI**: Gemini 3 Flash with Google Search grounding for real-time company intelligence.

## Security

All AI enrichment and search calls are routed through server-side endpoints (`/api/search`, `/api/enrich`, `/api/deep-dive`). This ensures that the `GEMINI_API_KEY` is never exposed to the client browser.
