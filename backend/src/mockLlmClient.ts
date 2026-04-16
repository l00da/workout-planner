import { LlmRefactorResponse, WorkoutPlan } from "./types.js";

export async function runMockLlmPlanner(
  _prompt: string,
  deterministicPlan: WorkoutPlan,
  requestedScope: LlmRefactorResponse["change_scope"]
): Promise<LlmRefactorResponse> {
  const revised = deterministicPlan.exercises.map((e) => ({ ...e }));

  if (requestedScope === "block_level") {
    for (const ex of revised) {
      if (ex.phase === "main") ex.reps = Math.max(3, ex.reps - 1);
    }
    const pause = revised.find((e) => e.exercise_name === "Pause Squat");
    if (pause) pause.load = Math.max(0, Math.round(pause.load * 0.95));
  }

  if (requestedScope === "session_level") {
    for (const ex of revised) {
      if (ex.phase === "accessory") ex.sets = Math.max(1, ex.sets - 1);
    }
    const rdl = revised.find((e) => e.exercise_name === "RDL");
    if (rdl) {
      rdl.load = Math.max(0, Math.round(rdl.load * 0.9));
      rdl.reps = Math.max(6, rdl.reps - 2);
    }
  }

  return {
    change_scope: requestedScope,
    revised_exercises: revised,
    rationale: [
      "Planning layer preserved the core session structure and adjusted only high-cost blocks.",
      "Sub-volume and intensity were tuned to keep technical quality while reducing compounding fatigue."
    ],
    summary_message:
      requestedScope === "session_level"
        ? "Session plan was globally softened while preserving main movement intent."
        : "Main training block was refactored with conservative planning adjustments."
  };
}
