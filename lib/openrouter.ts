const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
export const DEFAULT_OPENROUTER_MODEL = "poolside/laguna-m.1:free";

interface OpenRouterMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

interface OpenRouterChoice {
  message?: {
    content?: string | null;
    reasoning?: string | null;
  };
  error?: { message?: string; code?: number };
}

interface OpenRouterResponse {
  choices?: OpenRouterChoice[];
  error?: { message?: string; code?: number };
}

function extractError(data: OpenRouterResponse, status: number): string {
  const choiceError = data.choices?.[0]?.error?.message;
  if (choiceError) return choiceError;
  if (data.error?.message) return data.error.message;
  return `OpenRouter HTTP ${status}`;
}

function extractContent(choice: OpenRouterChoice | undefined): string {
  const msg = choice?.message;
  if (!msg) return "";

  const content = msg.content?.trim();
  if (content) return content;

  const reasoning = msg.reasoning?.trim();
  if (reasoning) return reasoning;

  return "";
}

export async function chatCompletion(
  messages: OpenRouterMessage[],
  options?: { model?: string; maxTokens?: number; jsonMode?: boolean },
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY manquante");
  }

  const model = options?.model ?? process.env.OPENROUTER_MODEL ?? DEFAULT_OPENROUTER_MODEL;
  const jsonMode = options?.jsonMode ?? true;

  const body: Record<string, unknown> = {
    model,
    messages,
    max_tokens: options?.maxTokens ?? 1200,
    temperature: 0.8,
    plugins: [{ id: "response-healing" }],
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost:3000",
      "X-Title": "Restaurant Le Casino",
    },
    body: JSON.stringify(body),
  });

  let data: OpenRouterResponse;
  try {
    data = (await res.json()) as OpenRouterResponse;
  } catch {
    throw new Error(`OpenRouter réponse illisible (HTTP ${res.status})`);
  }

  if (!res.ok) {
    console.error("[openrouter] HTTP error:", res.status, JSON.stringify(data));
    throw new Error(extractError(data, res.status));
  }

  const content = extractContent(data.choices?.[0]);
  if (!content) {
    console.error("[openrouter] empty content:", JSON.stringify(data));
    throw new Error("Réponse OpenRouter vide");
  }

  return content;
}
