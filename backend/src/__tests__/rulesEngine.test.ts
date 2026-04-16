import { describe, expect, it } from "vitest";
import { evaluateInterventionScope } from "../rulesEngine.js";
import { normalSignals, sampleWorkoutPlan, severeWorkSetSignals, warmupIssueSignals } from "./fixtures.js";

describe("rules engine", () => {
  it("warmup issue only does not escalate to full session rewrite", () => {
    const out = evaluateInterventionScope(sampleWorkoutPlan, warmupIssueSignals);
    expect(out.change_scope).not.toBe("session_level");
    expect(out.change_scope).toBe("exercise_only");
  });

  it("severe work-set fatigue escalates appropriately", () => {
    const out = evaluateInterventionScope(sampleWorkoutPlan, severeWorkSetSignals);
    expect(["block_level", "session_level"]).toContain(out.change_scope);
    expect(out.llm_refactor_needed).toBe(true);
  });

  it("normal session yields no intervention", () => {
    const out = evaluateInterventionScope(sampleWorkoutPlan, normalSignals);
    expect(out.change_scope).toBe("none");
    expect(out.llm_refactor_needed).toBe(false);
  });
});
