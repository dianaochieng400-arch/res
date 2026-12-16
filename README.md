# OmniAI — multi-provider AI workspace

OmniAI is a deployable Next.js + Firebase starter for a multi-model AI SaaS:
- Chat workspace with provider/model selection, conversation history in the browser, and dark/light mode.
- Server-side AI gateway for OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek, xAI and Mistral-compatible endpoints.
- Admin console to add/update/disable provider keys, configure models and inspect basic usage.
- API keys encrypted with AES-256-GCM before they are stored in Firestore.
- Firebase Authentication and server-side admin checks.
- Basic free-tier daily request limit; paid-plan fields are prepared for subscription integration.

## Important
This is a production-oriented foundation, not a fully audited billing or enterprise deployment. You must configure Firebase, create an admin account, supply your own provider API keys, configure security rules, and test it before accepting payments or public traffic. API keys are never returned to the browser. The app does not include a secret provider key or promise that all model features are identical.

## 1. Requirements
- Node.js 20.9+
- Firebase project with Authentication (Email/Password) and Firestore enabled
- One or more AI provider API keys
- Vercel account (optional for deployment)

## 2. Install
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open http://localhost:3000.

## 3. Configure Firebase
1. Create a Firebase project at https://console.firebase.google.com.
2. Enable Authentication > Sign-in method > Email/Password.
3. Create a Firestore database.
4. Register a Web App and copy its config into the `NEXT_PUBLIC_FIREBASE_*` variables.
5. Create a service account in Project settings > Service accounts. Put project ID, client email and private key into the server-only `FIREBASE_*` variables. Preserve newlines in the private key; in Vercel, paste it as a multiline value or use `\\n` escapes.
6. Generate `API_KEY_ENCRYPTION_SECRET` with `openssl rand -hex 32`.

## 4. Create your first admin
1. Register in OmniAI using the same email configured as `BOOTSTRAP_ADMIN_EMAIL`.
2. Sign out and back in after setting the environment variable.
3. The server verifies that email and grants admin access. Remove or change `BOOTSTRAP_ADMIN_EMAIL` after initial setup and use Firebase custom claims for ongoing admin management in a hardened deployment.
4. Visit `/admin` and add provider keys.

The bootstrap email must be a mailbox you control. Never expose service-account credentials or encryption secrets in `NEXT_PUBLIC_*` variables.

## 5. Provider setup
In `/admin`, choose a provider, enter its API key, and save. Choose a model ID available to your provider. Suggested IDs (availability and access depend on your provider account):
- OpenAI: `gpt-4o-mini`
- Anthropic: `claude-3-5-sonnet-latest`
- Google: `gemini-2.0-flash`
- OpenRouter: `openai/gpt-4o-mini`
- DeepSeek: `deepseek-chat`
- xAI: `grok-2-latest`
- Mistral: `mistral-small-latest`

OpenRouter, DeepSeek, xAI and Mistral use an OpenAI-compatible HTTP interface in this starter. Provider APIs change; check each vendor's current docs and model availability.

## 6. Deploy to Vercel
1. Push this folder to a new GitHub repository.
2. Import the repository in Vercel.
3. Add every variable from `.env.example` in Vercel Project Settings > Environment Variables.
4. Deploy. Do not put server secrets in `NEXT_PUBLIC_*`.
5. In Firebase Authentication > Settings > Authorized domains, add your Vercel domain.
6. Add Firestore rules from `firestore.rules` and review them before production.

## 7. Firestore security
The included rules deny client access to provider secrets and usage records. The Admin SDK bypasses rules; authorization is enforced in server routes. Review rules against your final data model before production.

## 8. Features and next steps
- To add a provider, extend `PROVIDERS` in `src/lib/providers.ts` and add its request adapter in `src/lib/ai.ts`.
- Add Stripe subscriptions and webhook verification before enabling paid checkout. Paid users currently have a plan flag/usage allowance but there is no live payment collection in this starter.
- For production: add rate limiting (Redis/Upstash), abuse prevention, moderation, retention controls, streaming, file storage, observability, backups, email verification, password reset UX, and security review.

## Install OmniAI as an app (PWA)

OmniAI includes Progressive Web App support. Deploy it over HTTPS (Vercel provides HTTPS automatically), then:

- **Android / Chrome:** use the **Install app** button in OmniAI or the browser's install prompt/menu.
- **iPhone / iPad:** open OmniAI in Safari, tap **Share**, choose **Add to Home Screen**, then tap **Add**. iOS does not expose the same automatic install prompt as Chromium browsers, so OmniAI displays these instructions.
- **Desktop Chrome / Edge:** use **Install app** in OmniAI or the install control in the browser address bar/menu.

PWA files are `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`, and `public/icons/`. The service worker caches the app's offline fallback and selected static assets. API calls and AI responses are deliberately not cached; AI features still require an internet connection. After deploying a new release, the service worker updates its cache version automatically when the browser activates the new worker.

For local testing, use `npm run dev` in a modern browser; service worker registration is only attempted in secure contexts (localhost is treated as secure). For the most reliable install test, deploy a preview to Vercel and open it in the target device's browser.
