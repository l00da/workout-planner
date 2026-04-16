import { describe, expect, it } from "vitest";
import { runWorkoutRefactorAgent } from "../refactorAgent.js";
import { normalSignals, sampleWorkoutPlan, severeWorkSetSignals } from "./fixtures.js";
import { LlmRefactorResponse } from "../types.js";

describe("agent orchestration", () => {
  it("rules-only path works when llm_refactor_needed is false", async () => {
    const out = await runWorkoutRefactorAgent(sampleWorkoutPlan, normalSignals);
    expect(out.llm_refactor_needed).toBe(false);
    expect(out.llm_planning_applied).toBe(false);
  });

  it("LLM path works when llm_refactor_needed is true", async () => {
    const successClient = async (): Promise<LlmRefactorResponse> => ({
      change_scope: "session_level",
      revised_exercises: sampleWorkoutPlan.exercises.map((e) => ({ ...e, sets: Math.max(1, e.sets - 1) })),
      rationale: ["Mock LLM planning applied."],
      summary_message: "LLM-adjusted planning output."
    });
    const out = await runWorkoutRefactorAgent(sampleWorkoutPlan, severeWorkSetSignals, {
      llmClient: successClient
    });
    expect(out.llm_refactor_needed).toBe(true);
    expect(out.llm_planning_applied).toBe(true);
    expect(out.revised_plan.exercises.length).toBeGreaterThan(0);
  });

  it("fallback path works when LLM client throws", async () => {
    const throwingClient = async (): Promise<LlmRefactorResponse> => {
      throw new Error("mock llm failure");
    };
    const out = await runWorkoutRefactorAgent(sampleWorkoutPlan, severeWorkSetSignals, {
      llmClient: throwingClient
    });
    expect(out.llm_refactor_needed).toBe(true);
    expect(out.llm_planning_applied).toBe(false);
    expect(out.summary_message).toContain("deterministic");
  });
});
