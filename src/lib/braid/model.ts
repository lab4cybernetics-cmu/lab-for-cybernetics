import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

export type Provider = "cmu" | "gemini";

/**
 * Which AI service Braid talks to.
 *  - default: the CMU AI gateway, with the same CMU_GATEWAY_API_KEY as /api/chat
 *  - BRAID_PROVIDER=gemini: Google's Gemini API (free tier available), GEMINI_API_KEY
 * Switching is an environment change in Vercel plus a redeploy; no code change.
 */
export function getProvider(): Provider {
  return process.env.BRAID_PROVIDER === "gemini" ? "gemini" : "cmu";
}

export function isConfigured(): boolean {
  return getProvider() === "gemini" ? !!process.env.GEMINI_API_KEY : !!process.env.CMU_GATEWAY_API_KEY;
}

export function getModel(): LanguageModel {
  if (getProvider() === "gemini") {
    const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
    return google(process.env.BRAID_GEMINI_MODEL || "gemini-2.5-flash");
  }
  const gateway = createOpenAI({
    baseURL: "https://ai-gateway.andrew.cmu.edu",
    apiKey: process.env.CMU_GATEWAY_API_KEY,
  });
  return gateway.chat(process.env.BRAID_CMU_MODEL || "us.anthropic.claude-haiku-4-5-20251001-v1:0");
}

/** Map a provider error to a safe, accurate message for visitors. Details stay in the server log. */
export function describeError(err: unknown): { status: number; message: string } {
  const code = (err as { statusCode?: number })?.statusCode;
  if (code === 401 || code === 403) {
    return { status: 503, message: "Braid is temporarily unavailable: its AI service rejected our credentials. The Lab team has been notified." };
  }
  if (code === 429) return { status: 503, message: "Braid is busy right now. Please try again in a minute." };
  if (code === 404) return { status: 503, message: "Braid is temporarily unavailable: its AI model is not available." };
  return { status: 500, message: "Braid hit a problem. Please try again." };
}
