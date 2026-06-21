# Next.js TypeScript Vault Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a ready-to-run one-page Next.js TypeScript app from the existing `api-key-vault.jsx`.

**Architecture:** Use Next.js App Router with a single client page. Move testable crypto/key helper behavior to `lib/crypto-utils.ts` and preserve the existing inline visual component structure in `app/page.tsx`.

**Tech Stack:** Next.js, React, TypeScript, Vitest, Web Crypto API.

---

### File Structure

- Create: `package.json` for scripts and dependencies.
- Create: `tsconfig.json`, `next-env.d.ts`, `.gitignore`.
- Create: `app/layout.tsx`, `app/page.tsx`, `app/globals.css`.
- Create: `lib/crypto-utils.ts`.
- Create: `__tests__/crypto-utils.test.ts`.
- Keep: `api-key-vault.jsx` as the original source reference.

### Task 1: Project Skeleton And Failing Tests

- [x] Create documentation under `docs/superpowers`.
- [ ] Create package/config files.
- [ ] Write Vitest tests importing `lib/crypto-utils.ts`.
- [ ] Run tests and confirm they fail because `lib/crypto-utils.ts` is not implemented yet.

### Task 2: Utility Implementation

- [ ] Implement `lib/crypto-utils.ts` with the behavior from `api-key-vault.jsx`.
- [ ] Run Vitest and confirm helper tests pass.

### Task 3: Next.js Page

- [ ] Create `app/layout.tsx` and `app/globals.css`.
- [ ] Convert `api-key-vault.jsx` into `app/page.tsx` with `"use client"` and TypeScript-compatible prop/event typing.
- [ ] Import helper functions and constants from `lib/crypto-utils.ts`.

### Task 4: Verification

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Start `npm run dev` and provide the local URL.

### Self-Review

The plan covers the approved requirements: Next.js, TypeScript, single page, existing UI preservation, client-side crypto behavior, and immediate local usage. There are no placeholders or unresolved scope items.
