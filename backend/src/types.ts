export interface WorkoutExercise {
  exercise_name: string;
  sets: number;
  reps: number;
  load: number;
  phase: "warmup" | "main" | "accessory";
}

export interface WorkoutPlan {
  workout_name: string;
  goal: string;
  exercises: WorkoutExercise[];
}

export interface SessionSignals {
  device_name: string;
  timestamp: string;
  exercise_name: string;
  set_number: number;
  completed_reps: number;
  avg_velocity_mps: number;
  peak_velocity_mps: number;
  velocity_loss_pct: number;
  fatigue_score: number;
  heart_rate_bpm: number;
  time_remaining_min: number;
  low_back_fatigue: boolean;
  knee_irritation: boolean;
  issue_stage: "warmup" | "work_set";
}

export interface RefactorChange {
  exercise_name: string;
  change_type: "load" | "sets" | "reps" | "swap" | "note";
  from_value: string | number;
  to_value: string | number;
  reason: string;
}

export interface LlmRevisedExercise {
  exercise_name: string;
  sets: number;
  reps: number;
  load: number;
  phase: "warmup" | "main" | "accessory";
}

export interface LlmRefactorResponse {
  change_scope: "none" | "exercise_only" | "block_level" | "session_level";
  revised_exercises: LlmRevisedExercise[];
  rationale: string[];
  summary_message: string;
}

export interface RefactorResult {
  change_scope: "none" | "exercise_only" | "block_level" | "session_level";
  reason_codes: string[];
  recommended_load_adjustment_pct: number;
  recommended_rest_adjustment_sec: number;
  llm_refactor_needed: boolean;
  llm_planning_applied: boolean;
  revised_plan: WorkoutPlan;
  rationale: string[];
  changed_exercises: string[];
  summary_message: string;
}
