import "server-only";
import Groq from "groq-sdk";

let client: Groq | null = null;

/** Groq client, or null when GROQ_API_KEY is not set (callers fall back). */
export function getGroq(): Groq | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  client ??= new Groq({ apiKey, timeout: 20_000, maxRetries: 1 });
  return client;
}

/** Base model first, then the fallback model (both configurable without code changes). */
export function chatModels(): string[] {
  const models = [
    process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    process.env.GROQ_FALLBACK_MODEL || "openai/gpt-oss-20b",
  ];
  return [...new Set(models)];
}
