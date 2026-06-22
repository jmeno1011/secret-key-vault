# Secret Key Vault

Secret Key Vault is a local-first Next.js learning tool for people who use AI coding tools and need to understand API keys, secret keys, tokens, and environment variables.

The app helps non-developers answer three practical questions:

- What kind of key am I looking at?
- Can I generate it myself, or does it come from a provider dashboard?
- Where should I store it so it does not leak into frontend code, prompts, GitHub, or screenshots?

All generation runs in the browser. The app does not send generated secrets to a server.

## Features

### Generator

Generate or prepare common app secrets:

- API Key storage examples
- JWT Secret
- Session Secret
- Encryption Key
- Webhook Secret

Provider API keys are not falsely generated. The app explains that real provider keys, such as OpenAI or Stripe keys, must be created in the provider dashboard, then stored safely as environment variables.

### Guide

Scenario-based guidance for common vibe coding workflows:

- OpenAI API
- Supabase
- Vercel
- GitHub
- `NEXT_PUBLIC` variables

Each guide explains where the key comes from, where it belongs locally, where it belongs in deployment, whether it can be exposed to the browser, and common mistakes to avoid.

### Learning

Plain-language concept pages:

- API Key vs Secret
- Public vs Private
- Token
- `.env`
- GitHub leak risk

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- CSS Modules
- Vitest
- Browser Web Crypto API

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The dev server intentionally uses webpack:

```json
"dev": "next dev --webpack"
```

This avoids a Next 16 Turbopack development-server panic seen locally during HMR reloads. Production builds still use the normal Next build command.

## Scripts

```bash
npm run dev        # Start local dev server with webpack
npm run build      # Create production build
npm run start      # Start production server after build
npm test           # Run Vitest tests
npm run test:watch # Run Vitest in watch mode
```

## Project Structure

```text
app/
  page.tsx                 Main single-page app shell
  layout.tsx               Next metadata and root layout

components/
  layout/                  App tabs and neon grid background
  tabs/                    Generator, Guide, Learning sections
  ui/                      Shared neon UI primitives

lib/
  crypto-utils.ts          Key generation, env formatting, crypto helpers
  key-content.ts           Generator, guide, and learning content definitions

__tests__/
  crypto-utils.test.ts     Utility tests
```

## Security Notes

- Generated app secrets stay in browser state until copied.
- Real third-party API keys must be created in the provider dashboard.
- Do not commit `.env.local` or real secret values.
- Commit `.env.example` only with placeholder values.
- Variables prefixed with `NEXT_PUBLIC_` are visible in browser bundles.
- If a key is pushed to GitHub, treat it as leaked and rotate it in the provider dashboard.

## Verification

Run the standard checks before shipping changes:

```bash
npm test
npm run build
```

Current test coverage focuses on utility behavior: key formats, environment variable formatting, Base64 helpers, XOR helpers, ROT13, AES-GCM round trips, and strength scoring.
