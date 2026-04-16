import { RulesEngineDecision } from "./rulesEngine.js";
import { SessionSignals, WorkoutPlan } from "./types.js";

export interface RefactorPromptContext {
  original_workout_plan: WorkoutPlan;
  current_exercise_context: {
    exercise_name: string;
    issue_stage: SessionSignals["issue_stage"];
    set_number: number;
  };
  session_signals: SessionSignals;
  rules_engine_result: RulesEngineDecision;
}

export function buildRefactorPrompt(plan: WorkoutPlan, signals: SessionSignals, rules: RulesEngineDecision): string {
  const context: RefactorPromptContext = {
    original_workout_plan: plan,
    current_exercise_context: {
      exercise_name: signals.exercise_name,
      issue_stage: signals.issue_stage,
      set_number: signals.set_number
    },
    session_signals: signals,
    rules_engine_result: rules
  };

  return JSON.stringify(
    {
      instruction:
        "Refactor the remaining workout only. Do not compute raw thresholds. Preserve as much of the original workout as possible unless strong evidence requires broader changes.",
      constraints: [
        "Warmup abnormalities alone should usually only justify exercise-level changes.",
        "Only escalate broader refactoring if rules_engine_result.change_scope is block_level or session_level.",
        "Return ONLY valid JSON with: change_scope, revised_exercises, rationale, summary_message."
      ],
      context
    },
    null,
    2
  );
}
