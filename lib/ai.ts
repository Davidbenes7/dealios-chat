import Anthropic from "@anthropic-ai/sdk";

function getClient(apiKey?: string): Anthropic {
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("Chybí Anthropic API klíč.");
  return new Anthropic({ apiKey: key });
}

const MODEL = "claude-sonnet-4-6";

export async function summarizeInsight(
  title: string,
  description: string,
  category: string,
  apiKey?: string
): Promise<{ summary: string; action: string }> {
  const client = getClient(apiKey);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 300,
    messages: [{
      role: "user",
      content: `Jsi growth advisor. Shrň tento market insight do 1 věty a navrhni 1 konkrétní akci (max 15 slov).

Insight: ${title}
Popis: ${description || "—"}
Kategorie: ${category}

Odpověz POUZE ve formátu JSON:
{"summary": "...", "action": "..."}`,
    }],
  });
  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const json = JSON.parse(text.match(/\{.*\}/s)?.[0] || "{}");
  return { summary: json.summary || "", action: json.action || "" };
}

export async function suggestWeightScore(
  subject: string,
  rationale: string,
  apiKey?: string
): Promise<{ impact: number; confidence: number; effort: number; strategicFit: number; speed: number; reasoning: string }> {
  const client = getClient(apiKey);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 400,
    messages: [{
      role: "user",
      content: `Jsi growth advisor. Navrhni scoring pro tento byznys item.

Předmět: ${subject}
Kontext: ${rationale || "—"}

Ohodnoť každé kritérium 1-10:
- impact, confidence, effort (10=velmi náročné), strategicFit, speed

Odpověz POUZE ve formátu JSON:
{"impact": 7, "confidence": 6, "effort": 4, "strategicFit": 8, "speed": 7, "reasoning": "..."}`,
    }],
  });
  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const json = JSON.parse(text.match(/\{.*\}/s)?.[0] || "{}");
  return {
    impact: Math.min(10, Math.max(1, json.impact || 5)),
    confidence: Math.min(10, Math.max(1, json.confidence || 5)),
    effort: Math.min(10, Math.max(1, json.effort || 5)),
    strategicFit: Math.min(10, Math.max(1, json.strategicFit || 5)),
    speed: Math.min(10, Math.max(1, json.speed || 5)),
    reasoning: json.reasoning || "",
  };
}

export async function draftInitiative(
  subject: string,
  rationale: string,
  apiKey?: string
): Promise<{ title: string; description: string; steps: string[] }> {
  const client = getClient(apiKey);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 600,
    messages: [{
      role: "user",
      content: `Jsi growth advisor. Vytvoř konkrétní implementační plán.

Záměr: ${subject}
Kontext: ${rationale || "—"}

Odpověz POUZE ve formátu JSON:
{"title": "...", "description": "2-3 věty...", "steps": ["Krok 1...", "Krok 2...", "Krok 3..."]}

Max 5 kroků, konkrétní a akční.`,
    }],
  });
  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const json = JSON.parse(text.match(/\{.*\}/s)?.[0] || "{}");
  return {
    title: json.title || subject,
    description: json.description || "",
    steps: Array.isArray(json.steps) ? json.steps.slice(0, 5) : [],
  };
}

export async function suggestPolishTests(
  initiativeTitle: string,
  description: string,
  apiKey?: string
): Promise<Array<{ subject: string; hypothesis: string }>> {
  const client = getClient(apiKey);
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 500,
    messages: [{
      role: "user",
      content: `Jsi growth advisor. Navrhni 3 optimalizační testy pro tuto iniciativu.

Iniciativa: ${initiativeTitle}
Popis: ${description || "—"}

Odpověz POUZE ve formátu JSON:
{"tests": [{"subject": "Co testuji", "hypothesis": "Pokud X, pak Y, protože Z"}, ...]}`,
    }],
  });
  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const json = JSON.parse(text.match(/\{.*\}/s)?.[0] || "{}");
  return Array.isArray(json.tests) ? json.tests.slice(0, 3) : [];
}
