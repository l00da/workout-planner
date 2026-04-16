import { LlmRefactorResponse } from "./types.js";

const VALID_SCOPES = new Set(["none", "exercise_only", "block_level", "session_level"]);
const VALID_PHASES = new Set(["warmup", "main", "accessory"]);

export function validateLlmRefactorResponse(payload: unknown): payload is LlmRefactorResponse {
  if (!payload || typeof payload !== "object") return false;
  const obj = payload as Record<string, unknown>;

  if (!VALID_SCOPES.has(String(obj.change_scope))) return false;
  if (!Array.isArray(obj.revised_exercises)) return false;
  if (!Array.isArray(obj.rationale)) return false;
  if (typeof obj.summary_message !== "string") return false;

  for (const r of obj.revised_exercises) {
    if (!r || typeof r !== "object") return false;
    const ex = r as Record<string, unknown>;
    if (typeof ex.exercise_name !== "string") return false;
    if (typeof ex.sets !== "number") return false;
    if (typeof ex.reps !== "number") return false;
    if (typeof ex.load !== "number") return false;
    if (!VALID_PHASES.has(String(ex.phase))) return false;
  }

  for (const line of obj.rationale) {
    if (typeof line !== "string") return false;
  }

  return true;
}
