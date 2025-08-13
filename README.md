## On-device PII Masker (React + Vite + TypeScript)

A small demo that detects and masks sensitive data (PII) directly in the browser. It scans leaf text nodes in the page, classifies whether they contain sensitive info, and then replaces only the sensitive spans with format-preserving redactions.

Adapters included (see `src/lib/ai-model.ts`):
- `aiSDKAdapter` – LM Studio / any OpenAI-compatible local model
- `openRouterAdapter` – OpenRouter cloud models (optional; requires API key)
- `aiBrowAdapter` – `@aibrow/web` in-browser model fallback

The logic uses two prompts:
- Detection: decides if a node is sensitive for an insurance (India) context.
- Replacement: rewrites only sensitive spans while preserving structure, labels, spacing, and punctuation.

By default the demo code prefers a local LM Studio model; you can manually swap in the OpenRouter adapter if you configure its env vars. AIBrow provides an additional purely in-browser fallback.

### Quick start

Prerequisites:
- Node.js 18+ (recommended LTS)

Install and run:

```powershell
npm install
npm run dev
```

Open the printed local URL. You’ll see sample data in the page and a “Mask Sensitive Data” button (Vaatun Devtools). Click it to classify and mask the content.

Build and preview:

```powershell
npm run build
npm run preview
```

Lint:

```powershell
npm run lint
```

### How it works
- UI: `src/App.tsx` renders example text (names, phone, PAN, etc.).
- Devtools button: `src/components/dev-tools/index.tsx` runs the flow.
- Detection prompt: `src/components/dev-tools/prompts/sensitive-detection.ts` returns JSON `{ "isSensitive": boolean }`.
- Replacement prompt: `src/components/dev-tools/prompts/sensitive-replacements.ts` returns only redacted text.
- The script scans leaf nodes (`p`, `span`, `div` without children), runs detection, outlines sensitive nodes, and then replaces content with masked output.

### Tech
- React 19, Vite 7, TypeScript 5
- Vercel AI SDK with LM Studio (OpenAI-compatible)
- `@aibrow/web` as a fallback when LM Studio/native browser models aren’t available
- ESLint flat config with TypeScript support

### Configuration
Create a `.env.local` file (Vite) in the project root to configure LM Studio:

```env
VITE_LMSTUDIO_BASE_URL=http://localhost:1234/v1
VITE_LMSTUDIO_MODEL=llama-3.2-1b
# Optional if your LM Studio server requires it
# VITE_LMSTUDIO_API_KEY=your-key
```

Ensure LM Studio server is running (Local Server tab) and the model is downloaded.

Optional: OpenRouter (remote) model

Add these variables if you want to use the OpenRouter adapter (cloud inference):

```env
VITE_OPENROUTER_API_KEY=sk-or-... # required (DO NOT commit real keys; use .env.local)
VITE_OPENROUTER_MODEL=meta-llama/llama-3.1-8b-instruct:free # any OpenRouter model slug
```

WARNING: Supplying the API key in a client-side `.env` exposes it to users (Vite inlines it). For production, proxy requests through a minimal backend (e.g. a single serverless function) that injects the OpenRouter API key server-side.

The OpenRouter adapter uses `createOpenRouter` from `@openrouter/ai-sdk-provider` (which wraps the Vercel AI SDK primitives) and then `openrouter.chat(modelId)` for text + structured JSON generation.

Security checklist:
- Never commit `.env` with real keys; only `.env.example` with placeholders.
- Consider rate limiting and basic auth on any proxy endpoint.
- Log and redact PII before sending to remote models if compliance matters.

### Troubleshooting
- Windows EPERM during install (file lock on `esbuild.exe`): close any process using the workspace (browsers, AV real-time scan), then:

  ```powershell
  Remove-Item -Recurse -Force .\node_modules
  npm install
  ```

- If LM Studio is not reachable, the app falls back to the built-in browser model and then `AI.AIBrow`/`AI.AIBrowWeb`.

### Notes and limits
- Heuristics and LLM output can be imperfect. Review masked data before relying on it.
- The replacement prompt preserves labels and structure; it should not invent new fields.
- Demo scans only simple leaf nodes; deeply nested or dynamic content may need adaptation.

### Scripts
- `npm run dev` – start dev server
- `npm run build` – typecheck + build
- `npm run preview` – preview production build
- `npm run lint` – lint sources

### License
MIT
