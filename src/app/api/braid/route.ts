import { answerQuestion } from "@/lib/braid/answer";
import { describeError, getModel, getProvider, isConfigured } from "@/lib/braid/model";
import { checkRate, visitorKey } from "@/lib/braid/ratelimit";

export const maxDuration = 60;

export async function POST(req: Request) {
  let question = "";
  try {
    const body = await req.json();
    question = typeof body?.question === "string" ? body.question.trim() : "";
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (question.length < 3 || question.length > 500) {
    return Response.json({ error: "Ask a question between 3 and 500 characters." }, { status: 400 });
  }
  if (!isConfigured()) {
    console.error(`[API /api/braid] No API key configured for provider "${getProvider()}".`);
    return Response.json({ error: "Braid is not configured yet." }, { status: 503 });
  }

  const rate = checkRate(visitorKey(req));
  if (!rate.ok) {
    return Response.json(
      {
        error:
          rate.reason === "daily"
            ? "Braid has reached its limit for today. Please try again tomorrow."
            : "You're asking quickly. Please wait a few minutes and try again.",
      },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  try {
    return Response.json(await answerQuestion(question, getModel()));
  } catch (err) {
    // Full detail for the Vercel log; a safe message for the visitor.
    console.error(`[API /api/braid] provider=${getProvider()} status=${(err as { statusCode?: number })?.statusCode ?? "n/a"}`, err);
    const { status, message } = describeError(err);
    return Response.json({ error: message }, { status });
  }
}
