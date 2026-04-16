import { RefactorResult, SessionSignals, WorkoutPlan } from "./types.js";
import { evaluateInterventionScope } from "./rulesEngine.js";
import { buildRefactorPrompt } from "./llmPromptBuilder.js";
import { PlannerLlmClient, runPlanningLlm } from "./llmClient.js";
import { validateLlmRefactorResponse } from "./llmResponseSchema.js";

interface AgentOptions {
  llmClient?: PlannerLlmClient;
}

export async function runWorkoutRefactorAgent(
  originalPlan: WorkoutPlan,
  signals: SessionSignals,
  options?: AgentOptions
): Promise<RefactorResult> {
  const rules = evaluateInterventionScope(originalPlan, signals);
  const revisedPlan: WorkoutPlan = JSON.parse(JSON.stringify(originalPlan));
  const rationale: string[] = [];
  const changedExercises = new Set<string>();

  const applyLoadDelta = (value: number) =>
    Math.max(0, Math.round(value * (1 + rules.recommended_load_adjustment_pct / 100)));

  // TODO: Evolve this deterministic policy with exercise metadata and athlete history.
  if (rules.change_scope === "exercise_only") {
    const target = revisedPlan.exercises.find((e) => e.exercise_name === signals.exercise_name);
    if (target) {
      target.load = applyLoadDelta(target.load);
      changedExercises.add(target.exercise_name);
      rationale.push(`${target.exercise_name}: local adjustment from warmup/local issue signals.`);
    }
  } else if (rules.change_scope === "block_level") {
    for (const ex of revisedPlan.exercises) {
      if (ex.phase === "main") {
        ex.load = applyLoadDelta(ex.load);
        changedExercises.add(ex.exercise_name);
      }
    }
    rationale.push("Main block adjusted due to high fatigue/velocity-loss signals during work sets.");
  } else if (rules.change_scope === "session_level") {
    for (const ex of revisedPlan.exercises) {
      ex.load = applyLoadDelta(ex.load);
      if (ex.phase !== "warmup") ex.sets = Math.max(1, ex.sets - 1);
      changedExercises.add(ex.exercise_name);
    }
    rationale.push("Session-level refactor applied due to systemic constraints (fatigue/time/back signal cluster).");
  } else {
    rationale.push("No deterministic intervention required.");
  }

  // LLM planning layer: only runs when deterministic rules indicate broader refactor.
  let llmPlanningApplied = false;
  const llmClient = options?.llmClient ?? runPlanningLlm;
  if (rules.llm_refactor_needed) {
    try {
      const prompt = buildRefactorPrompt(originalPlan, signals, rules);
      const llmRaw = await llmClient(prompt, revisedPlan, rules.change_scope);

      if (validateLlmRefactorResponse(llmRaw)) {
        llmPlanningApplied = true;
        revisedPlan.exercises = llmRaw.revised_exercises.map((e) => ({ ...e }));
        rationale.splice(0, rationale.length, ...llmRaw.rationale);
      } else {
        console.warn("[llm] planning response failed schema validation; falling back to deterministic result");
      }
    } catch {
      // Fallback path: keep deterministic output if the planning client fails.
      llmPlanningApplied = false;
    }
  }

  for (const ex of revisedPlan.exercises) {
    const original = originalPlan.exercises.find((o) => o.exercise_name === ex.exercise_name);
    if (!original) continue;
    if (original.load !== ex.load || original.sets !== ex.sets || original.reps !== ex.reps) {
      changedExercises.add(ex.exercise_name);
    }
  }

  const changed = Array.from(changedExercises);
  return {
    change_scope: rules.change_scope,
    reason_codes: rules.reason_codes,
    recommended_load_adjustment_pct: rules.recommended_load_adjustment_pct,
    recommended_rest_adjustment_sec: rules.recommended_rest_adjustment_sec,
    llm_refactor_needed: rules.llm_refactor_needed,
    llm_planning_applied: llmPlanningApplied,
    revised_plan: revisedPlan,
    rationale: changed.length ? rationale : ["No major risk signals detected. Plan left unchanged."],
    changed_exercises: changed,
    summary_message:
      changed.length > 0
        ? llmPlanningApplied
          ? "Workout plan adjusted with deterministic rules + planning-layer refactor."
          : "Workout plan adjusted by deterministic rules."
        : "No refactor required — continue with planned workout."
  };
}
