"use client";

import { useMemo, useRef, useState } from "react";
import { GENERATOR_KEY_TYPES } from "../../lib/key-content";
import { ENV_TEMPLATES, N, formatEnvExample, generateRandom, type KeyFormat } from "../../lib/crypto-utils";
import { CopyBtn, KeyTicker, NInput, NLabel, NSelect, NTextarea, NeonBtn, StrengthBar } from "../ui/neon";
import styles from "./GeneratorSection.module.css";

const KEY_FORMATS = [
  { value: "hex", label: "Hex  (0-9, a-f)" },
  { value: "alphanumeric", label: "Alphanumeric (A-Z, a-z, 0-9)" },
  { value: "alphanumericSymbols", label: "Alphanumeric + Symbols" },
  { value: "base64url", label: "Base64URL (URL-safe)" },
  { value: "uuid", label: "UUID v4" },
] satisfies Array<{ value: KeyFormat; label: string }>;

export function GeneratorSection() {
  const [activeTypeId, setActiveTypeId] = useState(GENERATOR_KEY_TYPES[0]?.id ?? "api-key");
  const activeType = useMemo(
    () => GENERATOR_KEY_TYPES.find((item) => item.id === activeTypeId) ?? GENERATOR_KEY_TYPES[0],
    [activeTypeId],
  );
  const [fmt, setFmt] = useState<KeyFormat>(activeType.format);
  const [len, setLen] = useState(activeType.length);
  const [key, setKey] = useState("");
  const [masked, setMasked] = useState(true);
  const [envTpl, setEnvTpl] = useState<keyof typeof ENV_TEMPLATES>("dotenv");
  const [envName, setEnvName] = useState(activeType.envName);
  const [animating, setAnimating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scramble = (final: string) => {
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$";
    let count = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (count >= 10) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setKey(final);
        setAnimating(false);
        return;
      }
      setKey(Array.from({ length: final.length }, () => chars[Math.floor(Math.random() * chars.length)]).join(""));
      count += 1;
    }, 50);
  };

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

  const display = masked && key ? key.slice(0, 4) + "•".repeat(Math.max(0, key.length - 8)) + key.slice(-4) : key;
  const envValue = key || (activeType.canGenerate ? "generated-secret-value" : "paste-provider-key-here");
  const envOut = ENV_TEMPLATES[envTpl]?.(envValue, envName || activeType.envName) ?? "";
  const dotenvExample = formatEnvExample(envName || activeType.envName, envValue);

  return (
    <div className={styles.root}>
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
          Real provider API keys must be created in the provider dashboard. Use the example below to store the key after
          you create it.
        </div>
      )}

      {key && (
        <div className={styles.keyPanel}>
          <div className={styles.panelHeader}>
            <NLabel color={N.cyan}>Generated Key</NLabel>
            <div className={styles.buttonRow}>
              <NeonBtn onClick={() => setMasked(!masked)} color={N.purple} size="sm">
                {masked ? "👁 SHOW" : "🙈 HIDE"}
              </NeonBtn>
              <CopyBtn text={key} color={N.cyan} />
            </div>
          </div>
          <KeyTicker />
          <div className={`${styles.keyDisplay} ${animating ? styles.animating : ""}`}>
            {display}
          </div>
          <StrengthBar value={key} />
        </div>
      )}

      <div>
        <NLabel color={N.purple}>Export as Environment Variable</NLabel>
        <div className={styles.dotenvPreview}>
          <span>.env.local</span>
          <code>{dotenvExample}</code>
        </div>
        <div className={styles.envGrid}>
          <NSelect
            value={envTpl}
            onChange={(value) => setEnvTpl(value as keyof typeof ENV_TEMPLATES)}
            options={[
              { value: "dotenv", label: ".env file" },
              { value: "shell", label: "Shell export" },
              { value: "docker", label: "docker-compose" },
              { value: "github", label: "GitHub Actions" },
              { value: "k8s", label: "Kubernetes" },
            ]}
          />
          <NInput value={envName} onChange={setEnvName} placeholder="VAR_NAME (optional)" />
        </div>
        <div className={styles.copyField}>
          <NTextarea value={envOut} rows={4} readOnly />
          <div className={styles.copyOverlay}>
            <CopyBtn text={envOut} color={N.purple} />
          </div>
        </div>
      </div>
    </div>
  );
}
