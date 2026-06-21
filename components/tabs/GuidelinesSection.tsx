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
