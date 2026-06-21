"use client";

import { useState } from "react";
import { AppTabs, type AppTab } from "../components/layout/AppTabs";
import { NeonGrid } from "../components/layout/NeonGrid";
import { GeneratorSection } from "../components/tabs/GeneratorSection";
import { GuideSection } from "../components/tabs/GuidelinesSection";
import { LearningSection } from "../components/tabs/LearningSection";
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
            Generate safe app secrets · Learn where API keys belong · Avoid leaking credentials while vibe coding
          </p>
        </div>

        <div className={styles.tabs}>
          <AppTabs active={tab} onChange={setTab} />
        </div>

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

        <div className={styles.footer}>
          <div>Web Crypto API · Environment Variables · Provider Keys · Secret Hygiene</div>
          <div>Built for people learning to ship safely with AI coding tools</div>
        </div>
      </div>
    </div>
  );
}
