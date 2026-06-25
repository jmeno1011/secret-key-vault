export type KeyFormat = "hex" | "alphanumeric" | "alphanumericSymbols" | "base64url" | "uuid";

export const ALPHABETS: Record<Exclude<KeyFormat, "uuid">, string> = {
  hex: "0123456789abcdef",
  alphanumeric: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",
  alphanumericSymbols: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*-_+=",
  base64url: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_",
};

const SCRAMBLE_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$";

export function generateRandom(type: KeyFormat, length: number): string {
  if (type === "uuid") return globalThis.crypto.randomUUID();

  const arr = new Uint8Array(length);
  globalThis.crypto.getRandomValues(arr);
  const alpha = ALPHABETS[type];
  return Array.from(arr)
    .map((byte) => alpha[byte % alpha.length])
    .join("");
}

export function scramblePreview(length: number): string {
  return Array.from({ length }, () => SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]).join("");
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await globalThis.crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveKey",
  ]);

  return globalThis.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: 100000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

export async function encryptAES(plaintext: string, password: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const encrypted = await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, key, enc.encode(plaintext));

  const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
  combined.set(salt, 0);
  combined.set(iv, 16);
  combined.set(new Uint8Array(encrypted), 28);
  return bytesToBase64(combined);
}

export async function decryptAES(ciphertext: string, password: string): Promise<string> {
  const bytes = base64ToBytes(ciphertext);
  const key = await deriveKey(password, bytes.slice(0, 16));
  const plain = await globalThis.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.slice(16, 28) as BufferSource },
    key,
    bytes.slice(28),
  );
  return new TextDecoder().decode(plain);
}

export function xorToBase64(text: string, key: string): string {
  if (!key) return text;
  const encoded = Array.from(text)
    .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(index % key.length)))
    .join("");
  return btoa(encoded);
}

export function base64ToXor(base64: string, key: string): string {
  if (!key) return atob(base64);
  const text = atob(base64);
  return Array.from(text)
    .map((char, index) => String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(index % key.length)))
    .join("");
}

export function rot13(text: string): string {
  return text.replace(/[a-zA-Z]/g, (char) => {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

export function toBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

export function fromBase64(base64: string): string {
  return new TextDecoder().decode(base64ToBytes(base64));
}

export function strengthScore(key: string): number {
  if (!key) return 0;

  let score = 0;
  if (key.length >= 16) score += 1;
  if (key.length >= 32) score += 1;
  if (key.length >= 64) score += 1;
  if (/[A-Z]/.test(key)) score += 1;
  if (/[a-z]/.test(key)) score += 1;
  if (/[0-9]/.test(key)) score += 1;
  if (/[^A-Za-z0-9]/.test(key)) score += 1;
  return Math.min(score, 5);
}

export const S_LABELS = ["", "Weak", "Fair", "Good", "Strong", "Insane"] as const;
export const S_COLORS = ["", "#ff2d55", "#ff9500", "#ffd60a", "#30d158", "#00d4ff"] as const;
export const S_GLOWS = [
  "",
  "rgba(255,45,85,0.6)",
  "rgba(255,149,0,0.6)",
  "rgba(255,214,10,0.6)",
  "rgba(48,209,88,0.6)",
  "rgba(0,212,255,0.6)",
] as const;

export const N = {
  cyan: "#00f5ff",
  purple: "#bf5fff",
  pink: "#ff2d78",
  green: "#00ff9d",
  yellow: "#ffe600",
  bg: "#050510",
  surface: "rgba(10,10,30,0.85)",
  border: "rgba(0,245,255,0.12)",
} as const;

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

export const ENV_TEMPLATES = {
  dotenv: (key: string, name?: string) => `# .env\n${name || "SECRET_KEY"}="${key}"`,
  shell: (key: string, name?: string) => `export ${name || "SECRET_KEY"}="${key}"`,
  docker: (key: string, name?: string) => `# docker-compose.yml\nenvironment:\n  - ${name || "SECRET_KEY"}=${key}`,
  github: (key: string, name?: string) =>
    `# GitHub Actions → Settings → Secrets\nName: ${name || "SECRET_KEY"}\nValue: ${key}`,
  k8s: (key: string, name?: string) =>
    `# k8s Secret\napiVersion: v1\nkind: Secret\nmetadata:\n  name: my-secret\nstringData:\n  ${(name || "secret-key").toLowerCase().replace(/[^a-z0-9]/g, "-")}: ${btoa(key)}`,
} as const;
