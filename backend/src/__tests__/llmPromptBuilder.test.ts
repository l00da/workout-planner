import { describe, expect, it } from "vitest";
import { buildRefactorPrompt } from "../llmPromptBuilder.js";
import { sampleRulesResult, sampleWorkoutPlan, warmupIssueSignals } from "./fixtures.js";

describe("prompt builder", () => {
  it("includes rules output and required planning instructions", () => {
    const prompt = buildRefactorPrompt(sampleWorkoutPlan, warmupIssueSignals, sampleRulesResult);

    expect(prompt).toContain("rules_engine_result");
    expect(prompt).toContain("Return ONLY valid JSON");
    expect(prompt).toContain("Preserve as much of the original workout as possible unless strong evidence requires broader changes");
    expect(prompt).toContain("Warmup abnormalities alone should usually only justify exercise-level changes");
  });
});
