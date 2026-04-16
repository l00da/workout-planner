import { LlmRefactorResponse, WorkoutPlan } from "./types.js";

export type PlannerLlmClient = (
  prompt: string,
  deterministicPlan: WorkoutPlan,
  requestedScope: LlmRefactorResponse["change_scope"]
) => Promise<LlmRefactorResponse>;

interface OpenAiMessage {
  content?: string;
}

interface OpenAiChoice {
  message?: OpenAiMessage;
}

interface OpenAiResponse {
  choices?: OpenAiChoice[];
}

export const runPlanningLlm: PlannerLlmClient = async (
  prompt,
  deterministicPlan,
  requestedScope
) => {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not set.");
  }

  const systemInstruction =
    "You are a workout planning refactor assistant. Return JSON only. " +
    "Do not compute raw thresholds; follow the provided rules_engine_result scope constraints.";

  const packet = {
    model,
    temperature: 0.2,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "workout_refactor",
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            change_scope: { type: "string", enum: ["none", "exercise_only", "block_level", "session_level"] },
            revised_exercises: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  exercise_name: { type: "string" },
                  sets: { type: "number" },
                  reps: { type: "number" },
                  load: { type: "number" },
                  phase: { type: "string", enum: ["warmup", "main", "accessory"] }
                },
                required: ["exercise_name", "sets", "reps", "load", "phase"]
              }
            },
            rationale: { type: "array", items: { type: "string" } },
            summary_message: { type: "string" }
          },
          required: ["change_scope", "revised_exercises", "rationale", "summary_message"]
        }
      }
    },
    messages: [
      { role: "system", content: systemInstruction },
      {
        role: "user",
        content: JSON.stringify(
          {
            requested_scope: requestedScope,
            deterministic_plan: deterministicPlan,
            prompt
          },
          null,
          2
        )
      }
    ]
  };

  // Lightweight debug logging: show packet metadata and a short preview.
  console.debug("[llm] sending planning packet", {
    model,
    requestedScope: requestedScope,
    promptPreview: prompt.slice(0, 220)
  });

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(packet)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.warn("[llm] planning request failed", {
      status: response.status,
      bodyPreview: errText.slice(0, 220)
    });
    throw new Error(`OpenAI request failed: ${response.status}`);
  }

  const data = (await response.json()) as OpenAiResponse;
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("OpenAI response did not include message content.");
  }

  // Defensive parsing: extract first JSON object if extra text appears.
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const jsonString = jsonMatch ? jsonMatch[0] : text;
  return JSON.parse(jsonString) as LlmRefactorResponse;
};
