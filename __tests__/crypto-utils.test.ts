import { describe, expect, it } from "vitest";
import {
  ENV_TEMPLATES,
  base64ToXor,
  decryptAES,
  encryptAES,
  formatEnvExample,
  fromBase64,
  generateRandom,
  rot13,
  scramblePreview,
  strengthScore,
  toBase64,
  xorToBase64,
} from "../lib/crypto-utils";

describe("crypto utilities", () => {
  it("generates random keys with the requested length and alphabet", () => {
    const key = generateRandom("base64url", 48);

    expect(key).toHaveLength(48);
    expect(key).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("generates UUID v4 keys", () => {
    const key = generateRandom("uuid", 36);

    expect(key).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("generates scramble previews without exposing component-local state", () => {
    const preview = scramblePreview(24);

    expect(preview).toHaveLength(24);
    expect(preview).toMatch(/^[0-9A-Za-z!@#$]+$/);
  });

  it("scores stronger secrets higher than weak secrets", () => {
    expect(strengthScore("abc")).toBeLessThan(strengthScore("A1!bcdefghijklmnopqrstuvwxyz0123456789"));
  });

  it("round trips UTF-8 text through Base64 helpers", () => {
    const value = "secret: 안녕하세요";

    expect(fromBase64(toBase64(value))).toBe(value);
  });

  it("round trips text through XOR Base64 helpers", () => {
    const value = "my-api-key";
    const passphrase = "pass";

    expect(base64ToXor(xorToBase64(value, passphrase), passphrase)).toBe(value);
  });

  it("round trips text through AES-GCM helpers", async () => {
    const encrypted = await encryptAES("top secret", "correct horse battery staple");

    expect(encrypted).not.toBe("top secret");
    await expect(decryptAES(encrypted, "correct horse battery staple")).resolves.toBe("top secret");
  });

  it("rejects AES-GCM decryption with a wrong passphrase", async () => {
    const encrypted = await encryptAES("top secret", "right passphrase");

    await expect(decryptAES(encrypted, "wrong passphrase")).rejects.toThrow();
  });

  it("rot13 is reversible", () => {
    expect(rot13(rot13("SecretKey"))).toBe("SecretKey");
  });

  it("formats dotenv exports", () => {
    expect(ENV_TEMPLATES.dotenv("abc123", "API_KEY")).toBe('# .env\nAPI_KEY="abc123"');
  });

  it("formats .env.local examples with safe variable names", () => {
    expect(formatEnvExample("jwt secret", "abc123")).toBe('JWT_SECRET="abc123"');
    expect(formatEnvExample("OPENAI_API_KEY", "sk-example")).toBe('OPENAI_API_KEY="sk-example"');
  });
});
