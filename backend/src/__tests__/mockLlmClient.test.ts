import { describe, expect, it } from "vitest";
import { runMockLlmPlanner } from "../mockLlmClient.js";
import { sampleWorkoutPlan } from "./fixtures.js";

describe("mock LLM client", () => {
  it("returns required structured fields", async () => {
    const out = await runMockLlmPlanner("prompt", sampleWorkoutPlan, "block_level");

    expect(out).toBeTypeOf("object");
    expect(out).toHaveProperty("change_scope");
    expect(out).toHaveProperty("revised_exercises");
    expect(out).toHaveProperty("rationale");
    expect(out).toHaveProperty("summary_message");
    expect(Array.isArray(out.revised_exercises)).toBe(true);
    expect(Array.isArray(out.rationale)).toBe(true);
  });
});
