"use client";

import { useState } from "react";
import { N } from "../../lib/crypto-utils";
import { CopyBtn } from "../ui/neon";
import styles from "./GuidelinesSection.module.css";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type GuideTone = "cyan" | "purple" | "pink" | "green" | "yellow" | "orange";

const GUIDES = [
  {
    icon: "🔑",
    color: N.pink,
    tone: "pink",
    title: "Never hardcode secrets",
    body: "Never embed API keys, tokens, or passwords directly in source code. Use environment variables or secret managers.",
    code: `# ❌ Bad\nconst apiKey = "sk-abc123...";\n\n# ✅ Good\nconst apiKey = process.env.API_KEY;`,
  },
  {
    icon: "📏",
    color: N.yellow,
    tone: "yellow",
    title: "Use sufficient length & entropy",
    body: "Use at least 32 chars. Prefer 64+ for long-lived keys. Always use a CSPRNG (not Math.random).",
    code: `# Python\nimport secrets\nkey = secrets.token_hex(32)\n\n# Node.js\nconst key = crypto.randomBytes(32).toString('hex');`,
  },
  {
    icon: "🔄",
    color: N.cyan,
    tone: "cyan",
    title: "Rotate keys regularly",
    body: "Rotate API keys periodically and immediately upon suspected compromise.",
    code: `# .env — dual-key rotation pattern\nAPI_KEY_CURRENT=...\nAPI_KEY_PREVIOUS=...  # grace period`,
  },
  {
    icon: "🛡",
    color: N.green,
    tone: "green",
    title: "Scope & restrict permissions",
    body: "Separate keys per environment (dev/staging/prod) and per service. Principle of least privilege.",
    code: `.env.development\n.env.staging\n.env.production\n\n# Never commit these!`,
  },
  {
    icon: "🚫",
    color: N.purple,
    tone: "purple",
    title: "Add .env to .gitignore",
    body: "Always gitignore .env files. Commit a .env.example with placeholder values only.",
    code: `# .gitignore\n.env\n.env.local\n.env.*.local\n\n# .env.example (safe to commit)\nAPI_KEY=your_api_key_here`,
  },
  {
    icon: "🔐",
    color: "#ff9a3c",
    tone: "orange",
    title: "Use a secrets manager in production",
    body: "AWS Secrets Manager, HashiCorp Vault, GCP Secret Manager, or Doppler for production workloads.",
    code: `aws secretsmanager get-secret-value \\\n  --secret-id MyApp/ApiKey \\\n  --query SecretString`,
  },
] satisfies Array<{
  icon: string;
  color: string;
  tone: GuideTone;
  title: string;
  body: string;
  code: string;
}>;

const toneClasses: Record<GuideTone, { tone: string; border: string }> = {
  cyan: { tone: styles.cyan, border: styles.cyanBorder },
  purple: { tone: styles.purple, border: styles.purpleBorder },
  pink: { tone: styles.pink, border: styles.pinkBorder },
  green: { tone: styles.green, border: styles.greenBorder },
  yellow: { tone: styles.yellow, border: styles.yellowBorder },
  orange: { tone: styles.orange, border: styles.orangeBorder },
};

export function GuidelinesSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className={styles.root}>
      {GUIDES.map((guide, index) => {
        const on = open === index;
        const tone = toneClasses[guide.tone];
        return (
          <div
            key={guide.title}
            className={cn(styles.guide, on && styles.guideOpen, on && styles[guide.tone])}
          >
            <button
              onClick={() => setOpen(on ? null : index)}
              className={styles.button}
            >
              <span className={styles.icon}>{guide.icon}</span>
              <span
                className={cn(styles.title, on && tone.tone)}
              >
                {guide.title}
              </span>
              <span
                className={cn(styles.arrow, tone.tone, on && styles.arrowOpen)}
              >
                ›
              </span>
            </button>
            {on && (
              <div className={styles.content}>
                <p className={styles.body}>
                  {guide.body}
                </p>
                <div
                  className={cn(styles.codeBox, tone.border)}
                >
                  <div className={styles.copy}>
                    <CopyBtn text={guide.code} color={guide.color} />
                  </div>
                  <pre
                    className={cn(styles.code, tone.tone)}
                  >
                    {guide.code}
                  </pre>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
