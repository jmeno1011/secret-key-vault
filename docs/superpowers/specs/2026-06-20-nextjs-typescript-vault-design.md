# Next.js TypeScript Vault Design

## Goal

Convert the existing `api-key-vault.jsx` single-page React component into a ready-to-run Next.js app using TypeScript while preserving the current visual design and behavior as closely as possible.

## Approved Direction

The user explicitly requested that the existing neon UI and all current functionality be maintained, ideally exactly the same. The implementation will avoid redesigning the product and will focus on project structure, type safety, and runnable defaults.

## Architecture

The project will use the Next.js App Router. The visual app remains a single client-rendered page in `app/page.tsx` because it depends on browser APIs such as `crypto.subtle`, `navigator.clipboard`, `window`, canvas animation, and React state.

Reusable cryptographic and formatting helpers move to `lib/crypto-utils.ts` so the security-sensitive behavior can be tested independently from the UI. The page imports those helpers and keeps local UI components inline to preserve the original look.

## Components

`app/layout.tsx` defines metadata and the root HTML shell.

`app/globals.css` holds global styles, font imports, scrollbars, range styling, and animation CSS that were previously embedded in the JSX.

`app/page.tsx` contains the single-page UI: neon background canvas, tabs, key generator, cipher section, guidelines, copy buttons, and strength meter.

`lib/crypto-utils.ts` contains key generation, AES-GCM encryption/decryption, XOR/Base64 helpers, ROT13, UTF-8 Base64 helpers, strength scoring, and environment export templates.

## Data Flow

All operations run in the browser. Generated keys and cipher inputs live only in React component state. No backend route, API call, database, cookie, or server persistence is introduced.

## Error Handling

Cipher actions validate that input is present and that passphrases are present for AES-GCM and XOR. Decrypt/decoding failures show the existing inline error message.

Clipboard copy remains optimistic and local to the browser. It only runs when text exists.

## Testing

Vitest covers `lib/crypto-utils.ts` behavior: key lengths/formats, strength scoring, Base64 round trips, XOR round trips, AES-GCM round trips, wrong-passphrase failure, and environment template generation.

Next.js build verification confirms the TypeScript app compiles.

## Scope

This does not add authentication, storage, backend secret management, deployment configuration, or a redesigned UI. The goal is a simple local one-page app that can be run immediately with `npm install` and `npm run dev`.
