"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { N, S_LABELS, strengthScore } from "../../lib/crypto-utils";
import styles from "./neon.module.css";

type NeonColor = "cyan" | "purple" | "pink" | "green" | "yellow" | "orange";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function colorClass(color?: string): string {
  if (color === N.purple) return styles.purple;
  if (color === N.pink) return styles.pink;
  if (color === N.green) return styles.green;
  if (color === N.yellow) return styles.yellow;
  if (color === "#ff9a3c") return styles.orange;
  return styles.cyan;
}

function scoreClass(score: number): string {
  if (score === 1) return styles.score1;
  if (score === 2) return styles.score2;
  if (score === 3) return styles.score3;
  if (score === 4) return styles.score4;
  return styles.score5;
}

export const neonInputClassName = styles.input;

export function GlowText({ children, color = N.cyan }: { children: ReactNode; color?: string; size?: number; weight?: number }) {
  return <span className={cn(styles.glowText, colorClass(color))}>{children}</span>;
}

export function NeonBtn({
  children,
  onClick,
  color = N.cyan,
  disabled,
  fullWidth,
  size = "md",
}: {
  children: ReactNode;
  onClick: () => void;
  color?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "sm" | "md";
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        styles.btn,
        size === "sm" ? styles.btnSm : styles.btnMd,
        fullWidth && styles.fullWidth,
        colorClass(color),
      )}
    >
      {children}
    </button>
  );
}

export function NInput({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={styles.input}
    />
  );
}

export function NTextarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  readOnly,
}: {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
}) {
  return (
    <textarea
      value={value}
      onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      placeholder={placeholder}
      readOnly={readOnly}
      rows={rows}
      className={cn(styles.input, styles.textarea)}
    />
  );
}

export function NSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value)} className={cn(styles.input, styles.select)}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function NLabel({ children, color = N.cyan }: { children: ReactNode; color?: string }) {
  return <div className={cn(styles.label, colorClass(color))}>{children}</div>;
}

export function NeonCard({
  children,
  color = N.cyan,
  title,
  icon,
}: {
  children: ReactNode;
  color?: string;
  title?: string;
  icon?: ReactNode;
}) {
  return (
    <div className={cn(styles.card, colorClass(color))}>
      {title && (
        <div className={styles.cardHeader}>
          <span className={styles.cardIcon}>{icon}</span>
          <span className={styles.cardTitle}>{title}</span>
          <div className={styles.spacer} />
          <div className={styles.statusDot} />
        </div>
      )}
      <div className={styles.cardBody}>{children}</div>
    </div>
  );
}

export function CardIcon({ children }: { children: ReactNode }) {
  return <span className={styles.cardIconText}>{children}</span>;
}

export function CopyBtn({ text, color = N.cyan }: { text: string; color?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button onClick={copy} className={cn(styles.copyBtn, colorClass(copied ? N.green : color))}>
      {copied ? "✓ COPIED" : "⎘ COPY"}
    </button>
  );
}

export function StrengthBar({ value }: { value: string }) {
  const score = strengthScore(value);
  if (!score) return null;

  const activeScore = scoreClass(score);

  return (
    <div className={styles.strengthRoot}>
      <div className={styles.strengthBars}>
        {[1, 2, 3, 4, 5].map((index) => (
          <div key={index} className={cn(styles.strengthBar, index <= score && activeScore)} />
        ))}
      </div>
      <span className={cn(styles.strengthLabel, activeScore)}>{S_LABELS[score]}</span>
    </div>
  );
}

export function KeyTicker() {
  const chars = "0123456789ABCDEFabcdefghijklmnop!@#$%";
  const [ticks, setTicks] = useState(() =>
    Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setTicks((prev) =>
        prev.map((char) => (Math.random() > 0.85 ? chars[Math.floor(Math.random() * chars.length)] : char)),
      );
    }, 120);
    return () => clearInterval(id);
  }, []);

  return <div className={styles.ticker}>{ticks.join("")}</div>;
}

export function SegmentedControl<T extends string>({
  items,
  active,
  onChange,
  compact = false,
}: {
  items: Array<{ id: T; label: string; color: string | NeonColor }>;
  active: T;
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  return (
    <div className={cn(styles.segmented, compact && styles.segmentedCompact)}>
      {items.map((item) => {
        const on = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={cn(styles.segmentBtn, on && styles.segmentActive, on && colorClass(item.color))}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
