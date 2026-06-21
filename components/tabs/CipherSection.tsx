"use client";

import { useState } from "react";
import {
  N,
  base64ToXor,
  decryptAES,
  encryptAES,
  fromBase64,
  rot13,
  toBase64,
  xorToBase64,
} from "../../lib/crypto-utils";
import {
  CopyBtn,
  NLabel,
  NSelect,
  NTextarea,
  NeonBtn,
  SegmentedControl,
  StrengthBar,
  neonInputClassName,
} from "../ui/neon";
import styles from "./CipherSection.module.css";

type CipherMode = "encrypt" | "decrypt";
type CipherMethod = "aes-gcm" | "xor" | "base64" | "rot13";

const CIPHER_METHODS = [
  { value: "aes-gcm", label: "AES-256-GCM  ★ Recommended" },
  { value: "xor", label: "XOR + Base64 (lightweight)" },
  { value: "base64", label: "Base64 (encoding only)" },
  { value: "rot13", label: "ROT-13 (obfuscation)" },
] satisfies Array<{ value: CipherMethod; label: string }>;

const METHOD_INFO: Record<CipherMethod, { label: string; color: string; icon: string; desc: string; tone: string }> = {
  "aes-gcm": {
    label: "Military-grade",
    color: N.green,
    icon: "🛡",
    desc: "AES-256-GCM with PBKDF2 key derivation, random salt & IV. Actual cryptographic security.",
    tone: "green",
  },
  xor: {
    label: "Lightweight",
    color: N.yellow,
    icon: "⚡",
    desc: "XOR cipher + Base64. Simple & fast — not cryptographically secure. For light obfuscation only.",
    tone: "yellow",
  },
  base64: {
    label: "Encoding",
    color: N.cyan,
    icon: "📦",
    desc: "Base64 encoding. This is reversible without a key — NOT encryption.",
    tone: "cyan",
  },
  rot13: {
    label: "Obfuscation",
    color: N.pink,
    icon: "🔄",
    desc: "ROT-13 substitution cipher. Apply twice to decode. No security, just human-readability masking.",
    tone: "pink",
  },
};

const CIPHER_MODES: Array<{ id: CipherMode; label: string; color: string }> = [
  { id: "encrypt", label: "🔒  ENCRYPT", color: N.purple },
  { id: "decrypt", label: "🔓  DECRYPT", color: N.cyan },
];

function toneClass(tone: string, part: "info" | "text") {
  if (tone === "green") return part === "info" ? styles.greenInfo : styles.greenText;
  if (tone === "yellow") return part === "info" ? styles.yellowInfo : styles.yellowText;
  if (tone === "pink") return part === "info" ? styles.pinkInfo : styles.pinkText;
  if (tone === "purple") return part === "info" ? styles.purpleInfo : styles.purpleText;
  return part === "info" ? styles.cyanInfo : styles.cyanText;
}

export function CipherSection() {
  const [tab, setTab] = useState<CipherMode>("encrypt");
  const [method, setMethod] = useState<CipherMethod>("aes-gcm");
  const [input, setInput] = useState("");
  const [pass, setPass] = useState("");
  const [output, setOutput] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const needsPass = method === "aes-gcm" || method === "xor";
  const info = METHOD_INFO[method];
  const isEnc = tab === "encrypt";
  const btnColor = isEnc ? N.purple : N.cyan;

  const run = async () => {
    if (!input.trim()) {
      setErr("Input is required.");
      return;
    }
    if (needsPass && !pass.trim()) {
      setErr("Passphrase is required for this method.");
      return;
    }

    setErr("");
    setOutput("");
    setLoading(true);
    try {
      let res = "";
      if (tab === "encrypt") {
        if (method === "aes-gcm") res = await encryptAES(input, pass);
        else if (method === "xor") res = xorToBase64(input, pass);
        else if (method === "base64") res = toBase64(input);
        else if (method === "rot13") res = rot13(input);
      } else {
        if (method === "aes-gcm") res = await decryptAES(input, pass);
        else if (method === "xor") res = base64ToXor(input, pass);
        else if (method === "base64") res = fromBase64(input);
        else if (method === "rot13") res = rot13(input);
      }
      setOutput(res);
    } catch {
      setErr("Failed — wrong passphrase or corrupted input.");
    }
    setLoading(false);
  };

  return (
    <div className={styles.root}>
      <SegmentedControl
        items={CIPHER_MODES}
        active={tab}
        compact
        onChange={(value) => {
          setTab(value);
          setOutput("");
          setErr("");
        }}
      />

      <div>
        <NLabel color={N.purple}>Cipher Method</NLabel>
        <NSelect
          value={method}
          onChange={(value) => {
            setMethod(value as CipherMethod);
            setOutput("");
            setErr("");
          }}
          options={CIPHER_METHODS}
        />
        <div className={`${styles.methodInfo} ${toneClass(info.tone, "info")}`}>
          <span className={styles.infoIcon}>{info.icon}</span>
          <div>
            <span className={`${styles.infoLabel} ${toneClass(info.tone, "text")}`}>
              {info.label}
            </span>
            <div className={styles.infoDescription}>
              {info.desc}
            </div>
          </div>
        </div>
      </div>

      {needsPass && (
        <div>
          <NLabel color={N.yellow}>Passphrase</NLabel>
          <div className={styles.passphraseWrap}>
            <input
              type={showPass ? "text" : "password"}
              value={pass}
              onChange={(event) => setPass(event.target.value)}
              placeholder="Enter passphrase..."
              className={`${neonInputClassName} ${styles.passphraseInput}`}
            />
            <button
              onClick={() => setShowPass(!showPass)}
              className={styles.showPassButton}
            >
              {showPass ? "🙈" : "👁"}
            </button>
          </div>
        </div>
      )}

      <div>
        <NLabel>{isEnc ? "Plaintext" : "Encrypted Input"}</NLabel>
        <NTextarea
          value={input}
          onChange={setInput}
          placeholder={isEnc ? "Your secret key or any text..." : "Paste encrypted / encoded text..."}
          rows={3}
        />
      </div>

      <NeonBtn onClick={run} color={btnColor} disabled={loading} fullWidth>
        {loading ? "◌ PROCESSING..." : isEnc ? "🔒 ENCRYPT" : "🔓 DECRYPT"}
      </NeonBtn>

      {err && (
        <div className={styles.error}>
          ⚠ {err}
        </div>
      )}

      {output && (
        <div>
          <div className={styles.outputHeader}>
            <NLabel color={N.green}>Output</NLabel>
            <CopyBtn text={output} color={N.green} />
          </div>
          <NTextarea value={output} rows={4} readOnly />
          {isEnc && <StrengthBar value={output} />}
        </div>
      )}
    </div>
  );
}
