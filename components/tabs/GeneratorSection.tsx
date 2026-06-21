"use client";

import { useRef, useState } from "react";
import { ENV_TEMPLATES, N, generateRandom, type KeyFormat } from "../../lib/crypto-utils";
import { CopyBtn, KeyTicker, NInput, NLabel, NSelect, NTextarea, NeonBtn, StrengthBar } from "../ui/neon";
import styles from "./GeneratorSection.module.css";

const PRESETS = [
  { label: "JWT Secret", type: "hex", length: 64 },
  { label: "API Key 32", type: "alphanumeric", length: 32 },
  { label: "API Key 64", type: "alphanumeric", length: 64 },
  { label: "AWS-style", type: "alphanumericSymbols", length: 40 },
  { label: "UUID v4", type: "uuid", length: 36 },
  { label: "Token 24", type: "base64url", length: 24 },
] satisfies Array<{ label: string; type: KeyFormat; length: number }>;

const KEY_FORMATS = [
  { value: "hex", label: "Hex  (0-9, a-f)" },
  { value: "alphanumeric", label: "Alphanumeric (A-Z, a-z, 0-9)" },
  { value: "alphanumericSymbols", label: "Alphanumeric + Symbols" },
  { value: "base64url", label: "Base64URL (URL-safe)" },
  { value: "uuid", label: "UUID v4" },
] satisfies Array<{ value: KeyFormat; label: string }>;

export function GeneratorSection() {
  const [fmt, setFmt] = useState<KeyFormat>("hex");
  const [len, setLen] = useState(32);
  const [key, setKey] = useState("");
  const [masked, setMasked] = useState(true);
  const [envTpl, setEnvTpl] = useState<keyof typeof ENV_TEMPLATES>("dotenv");
  const [envName, setEnvName] = useState("");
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

  const generate = () => {
    setAnimating(true);
    setMasked(false);
    const result = generateRandom(fmt, fmt === "uuid" ? 36 : len);
    scramble(result);
  };

  const applyPreset = (preset: { type: KeyFormat; length: number }) => {
    setFmt(preset.type);
    setLen(preset.length);
    setAnimating(true);
    setMasked(false);
    scramble(generateRandom(preset.type, preset.length));
  };

  const display = masked && key ? key.slice(0, 4) + "•".repeat(Math.max(0, key.length - 8)) + key.slice(-4) : key;
  const envOut = key ? (ENV_TEMPLATES[envTpl]?.(key, envName) ?? "") : "";

  return (
    <div className={styles.root}>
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
        ⚡ GENERATE SECRET KEY
      </NeonBtn>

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

      {key && (
        <div>
          <NLabel color={N.purple}>Export as Environment Variable</NLabel>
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
      )}
    </div>
  );
}
