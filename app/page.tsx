"use client";

import { useState } from "react";
import { AppTabs, type AppTab } from "../components/layout/AppTabs";
import { NeonGrid } from "../components/layout/NeonGrid";
import { CipherSection } from "../components/tabs/CipherSection";
import { GeneratorSection } from "../components/tabs/GeneratorSection";
import { GuidelinesSection } from "../components/tabs/GuidelinesSection";
import { CardIcon, NeonCard } from "../components/ui/neon";
import { N } from "../lib/crypto-utils";
import styles from "./page.module.css";

export default function App() {
  const [tab, setTab] = useState<AppTab>("generator");

  return (
    <div className={styles.page}>
      <NeonGrid />

      <div className={styles.vignette} />

      <div className={styles.shell}>
        <div className={styles.header}>
          <div className={styles.statusBadge}>
            <span className={styles.statusDot} />
            All crypto runs client-side · Zero server contact
          </div>

          <h1 className={styles.title}>SECRET KEY VAULT</h1>

          <p className={styles.subtitle}>
            Generate cryptographically strong API keys · Encrypt & decrypt secrets · Follow security best practices
          </p>
        </div>

        <div className={styles.tabs}>
          <AppTabs active={tab} onChange={setTab} />
        </div>

        {tab === "generator" && (
          <NeonCard color={N.cyan} title="API KEY GENERATOR" icon={<CardIcon>⚡</CardIcon>}>
            <GeneratorSection />
          </NeonCard>
        )}
        {tab === "cipher" && (
          <NeonCard color={N.purple} title="ENCRYPT / DECRYPT" icon={<CardIcon>🔒</CardIcon>}>
            <CipherSection />
          </NeonCard>
        )}
        {tab === "guide" && (
          <NeonCard color={N.green} title="SECURITY GUIDELINES" icon={<CardIcon>🛡</CardIcon>}>
            <GuidelinesSection />
          </NeonCard>
        )}

        <div className={styles.footer}>
          <div>Web Crypto API · AES-256-GCM · PBKDF2 · React</div>
          <div>Built for developers who care about security</div>
        </div>
      </div>
    </div>
  );
}
