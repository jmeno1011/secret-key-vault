# Vibe Coding Key Guide Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the existing single-page Secret Key Vault into a three-section `Generator`, `Guide`, and `Learning` app for non-developers handling API keys and secrets during vibe coding workflows.

**Architecture:** Keep the current Next.js App Router single-page client UI and neon visual system. Move key type, guide, and learning content into typed data modules, then update tab components to render those definitions. Keep all generated secrets local to browser state and preserve existing Web Crypto based generation.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5, CSS Modules, Vitest, browser Web Crypto API.

---

## File Structure

- Create: `lib/key-content.ts`
  - Owns typed content definitions for generator key types, guide scenarios, and learning concepts.
  - Exports arrays that UI components can render without embedding large content objects in JSX.
- Modify: `lib/crypto-utils.ts`
  - Add a small `formatEnvExample(name, value)` helper used by generator content.
  - Keep existing crypto helpers intact.
- Modify: `__tests__/crypto-utils.test.ts`
  - Add coverage for `formatEnvExample`.
- Modify: `components/layout/AppTabs.tsx`
  - Replace old `generator | cipher | guide` product tabs with `generator | guide | learning`.
- Modify: `app/page.tsx`
  - Remove the top-level cipher tab.
  - Render `GeneratorSection`, `GuideSection`, and new `LearningSection`.
- Modify: `components/tabs/GeneratorSection.tsx`
  - Replace quick presets with key-type tabs sourced from `lib/key-content.ts`.
  - Keep format, length, generate, mask, copy, strength, and `.env.local` output behavior.
- Modify: `components/tabs/GeneratorSection.module.css`
  - Add styles for key-type tabs, description panels, metadata rows, env examples, and warning notes.
- Rename or replace: `components/tabs/GuidelinesSection.tsx`
  - Export `GuideSection` that renders scenario tabs from `lib/key-content.ts`.
- Modify: `components/tabs/GuidelinesSection.module.css`
  - Reuse existing accordion/card styling for scenario content.
- Create: `components/tabs/LearningSection.tsx`
  - Render learning concept tabs from `lib/key-content.ts`.
- Create: `components/tabs/LearningSection.module.css`
  - Use the same compact neon panel language as Guide.

---

### Task 1: Add Typed Content And Env Formatting

**Files:**
- Create: `lib/key-content.ts`
- Modify: `lib/crypto-utils.ts`
- Test: `__tests__/crypto-utils.test.ts`

- [ ] **Step 1: Write the failing test for env examples**

Add `formatEnvExample` to the import list in `__tests__/crypto-utils.test.ts`:

```ts
import {
  ENV_TEMPLATES,
  base64ToXor,
  decryptAES,
  encryptAES,
  formatEnvExample,
  fromBase64,
  generateRandom,
  rot13,
  strengthScore,
  toBase64,
  xorToBase64,
} from "../lib/crypto-utils";
```

Add this test immediately before the closing line of the `describe("crypto utilities", () => {` block:

```ts
  it("formats .env.local examples with safe variable names", () => {
    expect(formatEnvExample("jwt secret", "abc123")).toBe('JWT_SECRET="abc123"');
    expect(formatEnvExample("OPENAI_API_KEY", "sk-example")).toBe('OPENAI_API_KEY="sk-example"');
  });
```

- [ ] **Step 2: Run the focused test and verify it fails**

Run:

```bash
npm test -- __tests__/crypto-utils.test.ts
```

Expected: FAIL because `formatEnvExample` is not exported from `lib/crypto-utils.ts`.

- [ ] **Step 3: Add the env formatting helper**

Append this helper above `ENV_TEMPLATES` in `lib/crypto-utils.ts`:

```ts
export function normalizeEnvName(name: string): string {
  const normalized = name
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[^A-Za-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toUpperCase();

  return normalized || "SECRET_KEY";
}

export function formatEnvExample(name: string, value: string): string {
  return `${normalizeEnvName(name)}="${value}"`;
}
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run:

```bash
npm test -- __tests__/crypto-utils.test.ts
```

Expected: PASS for all crypto utility tests.

- [ ] **Step 5: Create typed content definitions**

Create `lib/key-content.ts` with this content:

```ts
import type { KeyFormat } from "./crypto-utils";

export type GeneratorKeyType = {
  id: string;
  label: string;
  envName: string;
  format: KeyFormat;
  length: number;
  canGenerate: boolean;
  purpose: string;
  source: string;
  recommendedFormat: string;
  warning: string;
  examples: string[];
};

export type GuideTopic = {
  id: string;
  label: string;
  title: string;
  createdAt: string;
  localStorage: string;
  deploymentStorage: string;
  browserExposure: string;
  mistakes: string[];
  example: string;
};

export type LearningTopic = {
  id: string;
  label: string;
  title: string;
  explanation: string;
  example: string;
  rule: string;
};

export const GENERATOR_KEY_TYPES: GeneratorKeyType[] = [
  {
    id: "api-key",
    label: "API Key",
    envName: "OPENAI_API_KEY",
    format: "alphanumeric",
    length: 48,
    canGenerate: false,
    purpose: "Identifies your app to a third-party service such as OpenAI, Google, Stripe, or Supabase.",
    source: "Real API keys must be created inside the provider dashboard. This app can only show the storage pattern.",
    recommendedFormat: "Provider-defined. Many keys start with a service prefix such as sk-, pk-, or sb_.",
    warning: "Do not paste private API keys into client-side code, public prompts, screenshots, or GitHub.",
    examples: ["OPENAI_API_KEY", "STRIPE_SECRET_KEY", "SUPABASE_SERVICE_ROLE_KEY"],
  },
  {
    id: "jwt-secret",
    label: "JWT Secret",
    envName: "JWT_SECRET",
    format: "hex",
    length: 64,
    canGenerate: true,
    purpose: "Signs and verifies login tokens so the server can detect tampering.",
    source: "Generated by your app owner and stored as an environment variable.",
    recommendedFormat: "64 hex characters or longer from a cryptographically secure random generator.",
    warning: "If this leaks, attackers may be able to forge tokens for your app.",
    examples: ["JWT_SECRET", "ACCESS_TOKEN_SECRET", "REFRESH_TOKEN_SECRET"],
  },
  {
    id: "session-secret",
    label: "Session Secret",
    envName: "SESSION_SECRET",
    format: "base64url",
    length: 48,
    canGenerate: true,
    purpose: "Protects server-managed login sessions and signed cookies.",
    source: "Generated locally, then copied into local and deployment environment variables.",
    recommendedFormat: "48 or more URL-safe random characters.",
    warning: "Use different session secrets for development and production.",
    examples: ["SESSION_SECRET", "AUTH_SECRET", "NEXTAUTH_SECRET"],
  },
  {
    id: "encryption-key",
    label: "Encryption Key",
    envName: "ENCRYPTION_KEY",
    format: "hex",
    length: 64,
    canGenerate: true,
    purpose: "Encrypts sensitive data before storage or decrypts it when the server needs it.",
    source: "Generated by the app owner and stored outside source code.",
    recommendedFormat: "32 bytes represented as 64 hex characters for AES-256 style keys.",
    warning: "Losing this key can make encrypted data unrecoverable.",
    examples: ["ENCRYPTION_KEY", "DATA_ENCRYPTION_KEY", "APP_SECRET_KEY"],
  },
  {
    id: "webhook-secret",
    label: "Webhook Secret",
    envName: "WEBHOOK_SECRET",
    format: "base64url",
    length: 48,
    canGenerate: true,
    purpose: "Verifies that incoming webhook requests came from the expected provider.",
    source: "Usually generated by Stripe, GitHub, Clerk, or another provider; custom webhooks can use a generated secret.",
    recommendedFormat: "Provider-defined, or 48 or more URL-safe random characters for custom webhooks.",
    warning: "Without verification, anyone can fake webhook requests to your app.",
    examples: ["STRIPE_WEBHOOK_SECRET", "GITHUB_WEBHOOK_SECRET", "CLERK_WEBHOOK_SECRET"],
  },
];

export const GUIDE_TOPICS: GuideTopic[] = [
  {
    id: "openai",
    label: "OpenAI API",
    title: "Using an OpenAI API key",
    createdAt: "Create the key in the OpenAI dashboard for your account or project.",
    localStorage: "Put it in `.env.local` as `OPENAI_API_KEY=\"sk-your-real-provider-key\"` and read it only from server-side code.",
    deploymentStorage: "Add the same name and value in Vercel Project Settings > Environment Variables.",
    browserExposure: "Private OpenAI keys should not be exposed to the browser.",
    mistakes: ["Putting the key in a React component", "Committing `.env.local` to GitHub"],
    example: 'OPENAI_API_KEY="sk-your-real-provider-key"',
  },
  {
    id: "supabase",
    label: "Supabase",
    title: "Using Supabase keys",
    createdAt: "Create or copy keys from Supabase Project Settings > API.",
    localStorage: "Use the anon key with `NEXT_PUBLIC_SUPABASE_ANON_KEY`; keep the service role key server-only.",
    deploymentStorage: "Add both values to Vercel only if the app needs both values in that environment.",
    browserExposure: "The anon key is designed for browser use with Row Level Security. The service role key is never browser-safe.",
    mistakes: ["Using the service role key in frontend code", "Disabling Row Level Security without understanding the impact"],
    example: 'NEXT_PUBLIC_SUPABASE_URL="https://project.supabase.co"',
  },
  {
    id: "vercel",
    label: "Vercel",
    title: "Adding environment variables to Vercel",
    createdAt: "Values come from providers or from this generator for app-owned secrets.",
    localStorage: "Keep local values in `.env.local` while developing.",
    deploymentStorage: "Use Vercel Project Settings > Environment Variables and redeploy after changes.",
    browserExposure: "Only variables intentionally prefixed with `NEXT_PUBLIC_` are exposed to browser bundles.",
    mistakes: ["Forgetting to redeploy after changing variables", "Adding production secrets to a preview environment by accident"],
    example: 'JWT_SECRET="generated-secret-value"',
  },
  {
    id: "github",
    label: "GitHub",
    title: "Keeping secrets out of GitHub",
    createdAt: "Secrets are created by providers or locally generated for your app.",
    localStorage: "Store real values in ignored `.env.local` files and commit only `.env.example` placeholders.",
    deploymentStorage: "For Actions, store values in Repository Settings > Secrets and variables > Actions.",
    browserExposure: "Anything committed to a public repository should be treated as public.",
    mistakes: ["Uploading `.env.local`", "Pasting real keys into issues, README files, or screenshots"],
    example: 'API_KEY="replace-with-your-own-key"',
  },
  {
    id: "next-public",
    label: "NEXT_PUBLIC",
    title: "Understanding NEXT_PUBLIC variables",
    createdAt: "The app owner chooses this prefix when a value is meant for browser-side code.",
    localStorage: "Put public browser config in `.env.local` with a `NEXT_PUBLIC_` prefix.",
    deploymentStorage: "Add the same public variable name in deployment settings.",
    browserExposure: "`NEXT_PUBLIC_` values are visible to users in the browser bundle.",
    mistakes: ["Adding `NEXT_PUBLIC_` to private API keys", "Assuming an exposed key is protected because it is in `.env.local`"],
    example: 'NEXT_PUBLIC_SITE_URL="https://example.com"',
  },
];

export const LEARNING_TOPICS: LearningTopic[] = [
  {
    id: "api-vs-secret",
    label: "API Key vs Secret",
    title: "API keys identify access; secrets prove trust",
    explanation: "An API key usually identifies your app to a service. A secret is usually used to sign, verify, encrypt, or protect something owned by your app.",
    example: "`OPENAI_API_KEY` comes from OpenAI. `JWT_SECRET` is generated for your own server.",
    rule: "Provider keys come from provider dashboards. App secrets can be generated locally and stored in environment variables.",
  },
  {
    id: "public-private",
    label: "Public vs Private",
    title: "Public values can be seen; private values must be hidden",
    explanation: "Public config can be shipped to the browser. Private keys and secrets must stay on the server or in deployment secret storage.",
    example: "`NEXT_PUBLIC_SUPABASE_ANON_KEY` can be browser-visible. `SUPABASE_SERVICE_ROLE_KEY` must stay server-only.",
    rule: "If a key can spend money, bypass permissions, or impersonate your server, keep it private.",
  },
  {
    id: "token",
    label: "Token",
    title: "Tokens are temporary proof",
    explanation: "A token is a value that proves a user, app, or request was allowed at a specific time. Tokens often expire and may be refreshed.",
    example: "A login flow may issue an access token for short-term access and a refresh token to request a new access token.",
    rule: "Treat tokens like passwords while they are valid.",
  },
  {
    id: "env",
    label: ".env",
    title: ".env files keep config out of source code",
    explanation: "Environment files let you configure local secrets without hardcoding them into the app source.",
    example: '`.env.local` can contain `OPENAI_API_KEY="sk-your-real-provider-key"` while `.env.example` contains only sample values.',
    rule: "Commit `.env.example`; do not commit `.env.local` or real secret values.",
  },
  {
    id: "github-risk",
    label: "GitHub Risk",
    title: "A committed secret should be considered leaked",
    explanation: "Git history, forks, caches, and bots can preserve a secret even after you delete it from the latest file.",
    example: "If `OPENAI_API_KEY` is pushed to GitHub, revoke it in the provider dashboard and create a new one.",
    rule: "Deleting the line is not enough. Rotate the exposed key.",
  },
];
```

- [ ] **Step 6: Type-check the content module**

Run:

```bash
npm run build
```

Expected: PASS, or fail only because later tasks have not yet imported the new file. If TypeScript reports an error in `lib/key-content.ts`, fix the exact field name or string type before continuing.

- [ ] **Step 7: Commit Task 1**

```bash
git add lib/crypto-utils.ts lib/key-content.ts __tests__/crypto-utils.test.ts
git commit -m "feat: add key guide content model"
```

---

### Task 2: Rework Generator Into Key-Type Tabs

**Files:**
- Modify: `components/tabs/GeneratorSection.tsx`
- Modify: `components/tabs/GeneratorSection.module.css`

- [ ] **Step 1: Replace preset constants with content imports**

In `components/tabs/GeneratorSection.tsx`, replace this import:

```ts
import { ENV_TEMPLATES, N, generateRandom, type KeyFormat } from "../../lib/crypto-utils";
```

with:

```ts
import { GENERATOR_KEY_TYPES } from "../../lib/key-content";
import { ENV_TEMPLATES, N, formatEnvExample, generateRandom, type KeyFormat } from "../../lib/crypto-utils";
```

Also change the React import from:

```ts
import { useRef, useState } from "react";
```

to:

```ts
import { useMemo, useRef, useState } from "react";
```

Remove the `PRESETS` constant. Keep `KEY_FORMATS`.

- [ ] **Step 2: Add key type state and derived active key**

Inside `GeneratorSection`, add this state before format state:

```ts
  const [activeTypeId, setActiveTypeId] = useState(GENERATOR_KEY_TYPES[0]?.id ?? "api-key");
  const activeType = useMemo(
    () => GENERATOR_KEY_TYPES.find((item) => item.id === activeTypeId) ?? GENERATOR_KEY_TYPES[0],
    [activeTypeId],
  );
```

Change the initial format and length state to use the active type:

```ts
  const [fmt, setFmt] = useState<KeyFormat>(activeType.format);
  const [len, setLen] = useState(activeType.length);
```

- [ ] **Step 3: Add a key type switch handler**

Add this function above `generate`:

```ts
  const selectKeyType = (id: string) => {
    const next = GENERATOR_KEY_TYPES.find((item) => item.id === id);
    if (!next) return;

    setActiveTypeId(next.id);
    setFmt(next.format);
    setLen(next.length);
    setEnvName(next.envName);
    setKey("");
    setMasked(true);
  };
```

- [ ] **Step 4: Update generation behavior for provider-created API keys**

Replace `generate` with:

```ts
  const generate = () => {
    if (!activeType.canGenerate) {
      setKey("");
      return;
    }

    setAnimating(true);
    setMasked(false);
    const result = generateRandom(fmt, fmt === "uuid" ? 36 : len);
    scramble(result);
  };
```

Remove the `applyPreset` function.

- [ ] **Step 5: Add key-type tabs and explanation panel**

Replace the current quick presets block:

```tsx
      <div>
        <NLabel>Quick Presets</NLabel>
        <div className={styles.presetList}>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => applyPreset(preset)}
              className={styles.presetButton}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
```

with:

```tsx
      <div>
        <NLabel>Key Type</NLabel>
        <div className={styles.typeTabs}>
          {GENERATOR_KEY_TYPES.map((item) => (
            <button
              key={item.id}
              onClick={() => selectKeyType(item.id)}
              className={`${styles.typeTab} ${activeType.id === item.id ? styles.typeTabActive : ""}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.infoPanel}>
        <div>
          <NLabel color={N.cyan}>Purpose</NLabel>
          <p>{activeType.purpose}</p>
        </div>
        <div>
          <NLabel color={N.purple}>Source</NLabel>
          <p>{activeType.source}</p>
        </div>
        <div className={styles.metaGrid}>
          <div>
            <span>Recommended</span>
            <strong>{activeType.recommendedFormat}</strong>
          </div>
          <div>
            <span>Common names</span>
            <strong>{activeType.examples.join(", ")}</strong>
          </div>
        </div>
        <div className={styles.warning}>{activeType.warning}</div>
      </div>
```

- [ ] **Step 6: Disable generation controls when a real provider key is required**

Wrap the existing controls grid and generate button in:

```tsx
      {activeType.canGenerate ? (
        <>
          <div className={styles.controlsGrid}>
            <div>
              <NLabel>Format</NLabel>
              <NSelect
                value={fmt}
                onChange={(value) => {
                  setFmt(value as KeyFormat);
                  setKey("");
                }}
                options={KEY_FORMATS}
              />
            </div>
            <div>
              <NLabel>
                Length:{" "}
                <span className={styles.lengthValue}>{fmt === "uuid" ? 36 : len}</span>
              </NLabel>
              <input
                type="range"
                min={8}
                max={128}
                value={len}
                disabled={fmt === "uuid"}
                onChange={(event) => setLen(Number(event.target.value))}
                className={styles.range}
              />
            </div>
          </div>

          <NeonBtn onClick={generate} color={N.cyan} fullWidth>
            GENERATE {activeType.label.toUpperCase()}
          </NeonBtn>
        </>
      ) : (
        <div className={styles.providerNotice}>
          Real provider API keys must be created in the provider dashboard. Use the example below to store the key after you create it.
        </div>
      )}
```

Remove the previous unwrapped controls grid and the old emoji-prefixed generate button.

- [ ] **Step 7: Show an env example even before generation**

Replace:

```ts
  const envOut = key ? (ENV_TEMPLATES[envTpl]?.(key, envName) ?? "") : "";
```

with:

```ts
  const envValue = key || (activeType.canGenerate ? "generated-secret-value" : "paste-provider-key-here");
  const envOut = ENV_TEMPLATES[envTpl]?.(envValue, envName || activeType.envName) ?? "";
  const dotenvExample = formatEnvExample(envName || activeType.envName, envValue);
```

Change both `{key && (` wrappers around the environment export section so the export UI always renders. Add this small `.env.local` preview before the template selector:

```tsx
          <div className={styles.dotenvPreview}>
            <span>.env.local</span>
            <code>{dotenvExample}</code>
          </div>
```

- [ ] **Step 8: Add CSS for generator tabs and panels**

Append these classes to `components/tabs/GeneratorSection.module.css`:

```css
.typeTabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.6rem;
}

.typeTab {
  min-height: 42px;
  border: 1px solid rgba(0, 245, 255, 0.18);
  border-radius: 8px;
  background: rgba(0, 245, 255, 0.05);
  color: rgba(255, 255, 255, 0.76);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
  cursor: pointer;
}

.typeTabActive {
  border-color: #00f5ff;
  background: rgba(0, 245, 255, 0.14);
  color: #ffffff;
  box-shadow: 0 0 16px rgba(0, 245, 255, 0.2);
}

.infoPanel,
.providerNotice,
.dotenvPreview {
  border: 1px solid rgba(0, 245, 255, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  padding: 1rem;
}

.infoPanel {
  display: grid;
  gap: 1rem;
}

.infoPanel p {
  margin: 0.35rem 0 0;
  color: rgba(255, 255, 255, 0.76);
  line-height: 1.55;
}

.metaGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.metaGrid div {
  display: grid;
  gap: 0.3rem;
}

.metaGrid span,
.dotenvPreview span {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
}

.metaGrid strong {
  color: rgba(255, 255, 255, 0.88);
  font-size: 0.86rem;
  line-height: 1.45;
}

.warning {
  border-left: 3px solid #ffe600;
  padding-left: 0.8rem;
  color: #ffe600;
  font-size: 0.86rem;
  line-height: 1.45;
}

.providerNotice {
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.55;
}

.dotenvPreview {
  display: grid;
  gap: 0.45rem;
}

.dotenvPreview code {
  overflow-wrap: anywhere;
  color: #00ff9d;
  font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85rem;
}
```

- [ ] **Step 9: Run tests and build**

Run:

```bash
npm test
npm run build
```

Expected: both PASS.

- [ ] **Step 10: Commit Task 2**

```bash
git add components/tabs/GeneratorSection.tsx components/tabs/GeneratorSection.module.css
git commit -m "feat: add key-type generator tabs"
```

---

### Task 3: Replace Guide Content With Scenario Tabs

**Files:**
- Modify: `components/tabs/GuidelinesSection.tsx`
- Modify: `components/tabs/GuidelinesSection.module.css`

- [ ] **Step 1: Rename the component export while keeping the file path**

In `components/tabs/GuidelinesSection.tsx`, replace the current file content with:

```tsx
"use client";

import { useState } from "react";
import { GUIDE_TOPICS } from "../../lib/key-content";
import { N } from "../../lib/crypto-utils";
import { CopyBtn, NLabel } from "../ui/neon";
import styles from "./GuidelinesSection.module.css";

export function GuideSection() {
  const [activeId, setActiveId] = useState(GUIDE_TOPICS[0]?.id ?? "openai");
  const active = GUIDE_TOPICS.find((topic) => topic.id === activeId) ?? GUIDE_TOPICS[0];

  return (
    <div className={styles.root}>
      <div className={styles.topicTabs}>
        {GUIDE_TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => setActiveId(topic.id)}
            className={`${styles.topicTab} ${active.id === topic.id ? styles.topicTabActive : ""}`}
          >
            {topic.label}
          </button>
        ))}
      </div>

      <div className={styles.scenarioPanel}>
        <h2>{active.title}</h2>

        <div className={styles.answerGrid}>
          <section>
            <NLabel color={N.cyan}>Where it comes from</NLabel>
            <p>{active.createdAt}</p>
          </section>
          <section>
            <NLabel color={N.purple}>Local setup</NLabel>
            <p>{active.localStorage}</p>
          </section>
          <section>
            <NLabel color={N.green}>Deployment</NLabel>
            <p>{active.deploymentStorage}</p>
          </section>
          <section>
            <NLabel color={N.yellow}>Browser exposure</NLabel>
            <p>{active.browserExposure}</p>
          </section>
        </div>

        <div className={styles.codeBox}>
          <div className={styles.copy}>
            <CopyBtn text={active.example} color={N.cyan} />
          </div>
          <pre className={styles.code}>{active.example}</pre>
        </div>

        <div className={styles.mistakes}>
          <NLabel color={N.pink}>Common mistakes</NLabel>
          <ul>
            {active.mistakes.map((mistake) => (
              <li key={mistake}>{mistake}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Replace old accordion CSS with scenario styles**

Replace `components/tabs/GuidelinesSection.module.css` with:

```css
.root {
  display: grid;
  gap: 1rem;
}

.topicTabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 0.6rem;
}

.topicTab {
  min-height: 42px;
  border: 1px solid rgba(0, 245, 255, 0.18);
  border-radius: 8px;
  background: rgba(0, 245, 255, 0.05);
  color: rgba(255, 255, 255, 0.76);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
  cursor: pointer;
}

.topicTabActive {
  border-color: #00f5ff;
  background: rgba(0, 245, 255, 0.14);
  color: #ffffff;
  box-shadow: 0 0 16px rgba(0, 245, 255, 0.2);
}

.scenarioPanel {
  display: grid;
  gap: 1rem;
}

.scenarioPanel h2 {
  margin: 0;
  color: #ffffff;
  font-size: clamp(1.15rem, 2vw, 1.6rem);
  letter-spacing: 0;
}

.answerGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.85rem;
}

.answerGrid section,
.mistakes,
.codeBox {
  border: 1px solid rgba(0, 245, 255, 0.14);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  padding: 1rem;
}

.answerGrid p {
  margin: 0.35rem 0 0;
  color: rgba(255, 255, 255, 0.76);
  line-height: 1.55;
}

.codeBox {
  position: relative;
  overflow: hidden;
}

.copy {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
}

.code {
  margin: 0;
  padding-right: 4.5rem;
  overflow-x: auto;
  color: #00ff9d;
  font-family: var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.86rem;
}

.mistakes ul {
  margin: 0.45rem 0 0;
  padding-left: 1.1rem;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.6;
}
```

- [ ] **Step 3: Run build to catch import/export issues**

Run:

```bash
npm run build
```

Expected: FAIL until `app/page.tsx` imports `GuideSection`, or PASS if Task 4 is implemented immediately after in the same working tree.

- [ ] **Step 4: Commit Task 3 only after Task 4 imports are updated if build fails**

If build fails because `GuidelinesSection` is still imported, do not commit yet. Continue to Task 4 and commit both tasks together.

If build passes:

```bash
git add components/tabs/GuidelinesSection.tsx components/tabs/GuidelinesSection.module.css
git commit -m "feat: add vibe coding guide scenarios"
```

---

### Task 4: Add Learning Section And Top-Level Tabs

**Files:**
- Create: `components/tabs/LearningSection.tsx`
- Create: `components/tabs/LearningSection.module.css`
- Modify: `components/layout/AppTabs.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create the Learning section component**

Create `components/tabs/LearningSection.tsx`:

```tsx
"use client";

import { useState } from "react";
import { LEARNING_TOPICS } from "../../lib/key-content";
import { N } from "../../lib/crypto-utils";
import { NLabel } from "../ui/neon";
import styles from "./LearningSection.module.css";

export function LearningSection() {
  const [activeId, setActiveId] = useState(LEARNING_TOPICS[0]?.id ?? "api-vs-secret");
  const active = LEARNING_TOPICS.find((topic) => topic.id === activeId) ?? LEARNING_TOPICS[0];

  return (
    <div className={styles.root}>
      <div className={styles.topicTabs}>
        {LEARNING_TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => setActiveId(topic.id)}
            className={`${styles.topicTab} ${active.id === topic.id ? styles.topicTabActive : ""}`}
          >
            {topic.label}
          </button>
        ))}
      </div>

      <article className={styles.lesson}>
        <NLabel color={N.cyan}>Concept</NLabel>
        <h2>{active.title}</h2>
        <p>{active.explanation}</p>

        <div className={styles.example}>
          <NLabel color={N.purple}>Example</NLabel>
          <p>{active.example}</p>
        </div>

        <div className={styles.rule}>
          <NLabel color={N.green}>Safety rule</NLabel>
          <strong>{active.rule}</strong>
        </div>
      </article>
    </div>
  );
}
```

- [ ] **Step 2: Create the Learning section styles**

Create `components/tabs/LearningSection.module.css`:

```css
.root {
  display: grid;
  gap: 1rem;
}

.topicTabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 0.6rem;
}

.topicTab {
  min-height: 42px;
  border: 1px solid rgba(191, 95, 255, 0.22);
  border-radius: 8px;
  background: rgba(191, 95, 255, 0.07);
  color: rgba(255, 255, 255, 0.76);
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0;
  cursor: pointer;
}

.topicTabActive {
  border-color: #bf5fff;
  background: rgba(191, 95, 255, 0.16);
  color: #ffffff;
  box-shadow: 0 0 16px rgba(191, 95, 255, 0.22);
}

.lesson {
  display: grid;
  gap: 1rem;
}

.lesson h2 {
  margin: 0;
  color: #ffffff;
  font-size: clamp(1.2rem, 2vw, 1.65rem);
  letter-spacing: 0;
}

.lesson p {
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.65;
}

.example,
.rule {
  border: 1px solid rgba(191, 95, 255, 0.18);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  padding: 1rem;
}

.rule strong {
  display: block;
  margin-top: 0.35rem;
  color: #00ff9d;
  line-height: 1.55;
}
```

- [ ] **Step 3: Update top-level tab definitions**

Replace `components/layout/AppTabs.tsx` with:

```tsx
import { N } from "../../lib/crypto-utils";
import { SegmentedControl } from "../ui/neon";

export type AppTab = "generator" | "guide" | "learning";

export const APP_TABS: Array<{ id: AppTab; label: string; color: string }> = [
  { id: "generator", label: "GENERATOR", color: N.cyan },
  { id: "guide", label: "GUIDE", color: N.green },
  { id: "learning", label: "LEARNING", color: N.purple },
];

export function AppTabs({ active, onChange }: { active: AppTab; onChange: (value: AppTab) => void }) {
  return <SegmentedControl items={APP_TABS} active={active} onChange={onChange} />;
}
```

- [ ] **Step 4: Update the app page imports and rendered tabs**

In `app/page.tsx`, remove:

```ts
import { CipherSection } from "../components/tabs/CipherSection";
import { GuidelinesSection } from "../components/tabs/GuidelinesSection";
```

Add:

```ts
import { GuideSection } from "../components/tabs/GuidelinesSection";
import { LearningSection } from "../components/tabs/LearningSection";
```

Replace the subtitle with:

```tsx
            Generate safe app secrets · Learn where API keys belong · Avoid leaking credentials while vibe coding
```

Replace the rendered tab blocks with:

```tsx
        {tab === "generator" && (
          <NeonCard color={N.cyan} title="SECRET KEY GENERATOR" icon={<CardIcon>KEY</CardIcon>}>
            <GeneratorSection />
          </NeonCard>
        )}
        {tab === "guide" && (
          <NeonCard color={N.green} title="VIBE CODING KEY GUIDE" icon={<CardIcon>ENV</CardIcon>}>
            <GuideSection />
          </NeonCard>
        )}
        {tab === "learning" && (
          <NeonCard color={N.purple} title="KEY & TOKEN LEARNING" icon={<CardIcon>101</CardIcon>}>
            <LearningSection />
          </NeonCard>
        )}
```

Replace the footer text with:

```tsx
          <div>Web Crypto API · Environment Variables · Provider Keys · Secret Hygiene</div>
          <div>Built for people learning to ship safely with AI coding tools</div>
```

- [ ] **Step 5: Run tests and build**

Run:

```bash
npm test
npm run build
```

Expected: both PASS.

- [ ] **Step 6: Commit Task 4**

If Task 3 was not committed because of import timing, include those files here:

```bash
git add app/page.tsx components/layout/AppTabs.tsx components/tabs/GuidelinesSection.tsx components/tabs/GuidelinesSection.module.css components/tabs/LearningSection.tsx components/tabs/LearningSection.module.css
git commit -m "feat: add guide and learning sections"
```

If Task 3 was already committed:

```bash
git add app/page.tsx components/layout/AppTabs.tsx components/tabs/LearningSection.tsx components/tabs/LearningSection.module.css
git commit -m "feat: add learning section tabs"
```

---

### Task 5: Visual Verification And Polish

**Files:**
- Modify only files from Tasks 2-4 if verification reveals layout issues.

- [ ] **Step 1: Start the local dev server**

Run:

```bash
npm run dev
```

Expected: Next.js starts on `http://localhost:3000` or the next available port.

- [ ] **Step 2: Verify the default Generator page**

Open the app in a browser and confirm:

- The default active top-level tab is `Generator`.
- Key-type tabs fit on desktop and mobile widths.
- `API Key` clearly says real provider keys must come from a provider dashboard.
- `JWT Secret`, `Session Secret`, `Encryption Key`, and `Webhook Secret` can generate values.
- The `.env.local` preview updates when the env variable name changes.
- Copy buttons do not overlap long generated values.

- [ ] **Step 3: Verify Guide and Learning pages**

Click `Guide` and `Learning`, then confirm:

- Each section has its own sub-tabs.
- Text does not overflow card boundaries on mobile width.
- Long examples wrap or scroll without covering copy buttons.
- No top-level `Encrypt` tab remains.

- [ ] **Step 4: Run final verification**

Stop the dev server, then run:

```bash
npm test
npm run build
git status --short
```

Expected:

- `npm test`: PASS.
- `npm run build`: PASS.
- `git status --short`: clean if all verification fixes were committed.

- [ ] **Step 5: Commit visual polish fixes if any were needed**

If Step 2 or Step 3 required CSS or JSX fixes:

```bash
git add app/page.tsx components/tabs/GeneratorSection.tsx components/tabs/GeneratorSection.module.css components/tabs/GuidelinesSection.tsx components/tabs/GuidelinesSection.module.css components/tabs/LearningSection.tsx components/tabs/LearningSection.module.css
git commit -m "fix: polish key guide layout"
```

If no fixes were needed, do not create an empty commit.

---

## Final Acceptance Criteria

- The app still runs as a single client-side Next.js app.
- Top-level tabs are exactly `Generator`, `Guide`, and `Learning`.
- `Generator` is the initial tab.
- Generator key types include `API Key`, `JWT Secret`, `Session Secret`, `Encryption Key`, and `Webhook Secret`.
- Provider-created API keys are explained but not falsely generated.
- Generated app secrets remain local browser state until copied.
- Guide topics cover OpenAI API, Supabase, Vercel, GitHub, and `NEXT_PUBLIC`.
- Learning topics explain API keys vs secrets, public vs private values, tokens, `.env`, and GitHub leak risk.
- `npm test` passes.
- `npm run build` passes.
