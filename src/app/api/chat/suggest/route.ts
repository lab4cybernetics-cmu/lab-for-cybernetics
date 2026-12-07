import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const cmuGateway = createOpenAI({
    baseURL: 'https://ai-gateway.andrew.cmu.edu',
    apiKey: process.env.CMU_GATEWAY_API_KEY,
});

/**
 * The gateway lists Anthropic models with a provider prefix
 * (us.anthropic.<name>). Overridable with CMU_GATEWAY_MODEL so a model
 * rename is a Vercel setting rather than a code change.
 */
const CHAT_MODEL = process.env.CMU_GATEWAY_MODEL || "us.anthropic.claude-haiku-4-5-20251001-v1:0";

export async function POST(req: Request) {
    try {
        const { userProfile } = await req.json();

        const result = await generateObject({
            model: cmuGateway.chat(CHAT_MODEL),
            schema: z.object({
                suggestions: z.array(z.string()),
            }),
            prompt: `You are helping a member of the Lab for Cybernetics find collaborators.

Analyze this person's profile and generate exactly 5 short, specific collaboration topics they are likely seeking.
- Output only neutral topic phrases (no first-person pronouns, no praise or filler like "Great area!").
- Synthesize and infer from their keywords, "about" text, organization, and user type — do NOT just copy keywords verbatim
- Each suggestion should be a concrete topic or area (5–10 words max), e.g. "AI governance and policy research", "Urban resilience through digital infrastructure"
- Think about what kind of collaborator they would find useful given their background
- Return only the suggestions array

Profile:
${JSON.stringify(userProfile, null, 2)}`,
        });

        return Response.json(result.object);
    } catch (error) {
        console.error('[API /api/chat/suggest] Error:', error);
        return new Response(JSON.stringify({ error: 'Failed to generate suggestions' }), { status: 500 });
    }
}
