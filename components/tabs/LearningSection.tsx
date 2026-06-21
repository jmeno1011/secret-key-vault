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
