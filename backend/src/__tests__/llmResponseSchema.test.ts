import { describe, expect, it } from "vitest";
import { validateLlmRefactorResponse } from "../llmResponseSchema.js";

describe("LLM response validator", () => {
  it("rejects missing fields", () => {
    const invalid = {
      change_scope: "block_level",
      revised_exercises: []
    };
    expect(validateLlmRefactorResponse(invalid)).toBe(false);
  });

  it("rejects wrong field types", () => {
    const invalid = {
      change_scope: "block_level",
      revised_exercises: "not-an-array",
      rationale: [],
      summary_message: "ok"
    };
    expect(validateLlmRefactorResponse(invalid)).toBe(false);
  });

  it("rejects invalid change_scope values", () => {
    const invalid = {
      change_scope: "deep_refactor",
      revised_exercises: [],
      rationale: [],
      summary_message: "ok"
    };
    expect(validateLlmRefactorResponse(invalid)).toBe(false);
  });
});
