# Vibe Coding Key Guide Expansion Design

## Goal

Expand the current Secret Key Vault into a practical learning tool for non-developers who use vibe coding tools and encounter API keys, secret keys, tokens, and environment variables.

The app should help users understand what each key is for, generate safe placeholder or secret values when appropriate, and know where those values should be stored without exposing them in frontend code, chat prompts, GitHub, or public deployments.

## Approved Direction

The user wants to extend the current app instead of rebuilding it. The existing single-page Next.js app, neon visual style, and tab-driven interaction model will remain.

The product structure will become three top-level tabs:

- `Generator`
- `Guide`
- `Learning`

The first version prioritizes the `Generator` page, then practical guide content, then conceptual learning content.

## Architecture

The app remains a client-rendered Next.js App Router page in `app/page.tsx`. The top-level tab state continues to live in React state. The current `AppTabs` component will be updated to represent the new product sections.

Content-heavy data should live in typed data modules instead of being hard-coded deeply inside JSX. This keeps the page readable and makes it easier to add new key types or guide topics later.

Suggested data boundaries:

- Key generator definitions: key type, description, recommended format, env name examples, generation behavior, safety notes.
- Guide definitions: vibe coding scenario, where the key comes from, where to paste it, where not to paste it, and common mistakes.
- Learning definitions: concept title, plain-language explanation, examples, and safety rule.

Cryptographic generation should continue to use browser Web Crypto APIs through existing utilities in `lib/crypto-utils.ts` or small additions there.

## Top-Level Sections

### Generator

`Generator` is the default landing tab. It helps a user create or prepare values commonly requested by AI coding tools, templates, and hosting dashboards.

It will use key-type tabs inside the section. Initial key types:

- `API Key`
- `JWT Secret`
- `Session Secret`
- `Encryption Key`
- `Webhook Secret`

Each key type should show:

- What this value is used for.
- Whether the app can generate it or whether the user must get it from a provider.
- Recommended length or format.
- A generated value when generation is appropriate.
- Copy action.
- `.env.local` example.
- Short warning about where it must not be exposed.

For third-party API keys, the app should not pretend to generate a real provider key. It should explain that real keys come from services such as OpenAI, Google, Stripe, Supabase, or Firebase, while the generator can create local app secrets such as JWT or webhook secrets.

### Guide

`Guide` explains what to do in common vibe coding scenarios.

Initial guide tabs:

- `OpenAI API`
- `Supabase`
- `Vercel`
- `GitHub`
- `NEXT_PUBLIC`

Each guide topic should answer:

- Where the key is created.
- Where the key is stored locally.
- Where the key is configured in deployment.
- Whether it is safe to expose to the browser.
- One or two common mistakes to avoid.

The wording should be short, direct, and written for non-developers.

### Learning

`Learning` explains the concepts behind the keys without requiring backend implementation.

Initial learning tabs:

- `API Key vs Secret`
- `Public vs Private`
- `Token`
- `.env`
- `GitHub Risk`

Each learning topic should include a plain-language explanation, a concrete example, and a safety rule.

## Existing Feature Treatment

The current encryption/decryption section should no longer be a top-level product area in this expansion. Its useful concepts will be absorbed into `Encryption Key` in `Generator` and relevant `Learning` topics.

This keeps the app focused on its new purpose: helping non-developers understand and manage the keys that appear during vibe coding workflows.

## Data Flow

The app remains local-first. Generated values live only in browser state until copied. No backend route, database, persistence layer, analytics, external API call, or authentication system is added in this phase.

When a user switches key types or guide topics, the selected sub-tab is local UI state. Static guide and learning content is imported from typed data modules.

## Error Handling

Generation should fail gracefully if the browser crypto API is unavailable, showing a short inline message.

Copy actions should only run when there is text to copy. If clipboard access fails, the UI should show a concise failure message instead of silently succeeding.

Content that refers to provider-created API keys must clearly state that the app cannot generate real provider credentials.

## Testing

Existing utility tests should continue to pass.

New tests should cover any new key generation helpers or environment-template helpers added to `lib/crypto-utils.ts`.

Content data does not need exhaustive snapshot testing, but the TypeScript build should verify that each topic has the required fields.

Manual verification should include:

- `npm test`
- `npm run build`
- Desktop and mobile visual checks of the three top-level tabs.
- Copying a generated secret and checking the `.env.local` example.

## Scope

This phase does not add real login, OAuth implementation, database connections, webhook endpoints, cloud provider integration, or secret storage.

It also does not generate real third-party API keys. It teaches users where those provider keys come from and how to store them safely.

The deliverable is an expanded client-side learning and generation app that keeps the current visual style while reorganizing the experience around `Generator`, `Guide`, and `Learning`.
