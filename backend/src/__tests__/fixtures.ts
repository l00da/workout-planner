import { RulesEngineDecision } from "../rulesEngine.js";
import { SessionSignals, WorkoutPlan } from "../types.js";

export const sampleWorkoutPlan: WorkoutPlan = {
  workout_name: "Lower Body Strength Day",
  goal: "Strength",
  exercises: [
    { exercise_name: "Back Squat", sets: 4, reps: 5, load: 140, phase: "main" },
    { exercise_name: "Pause Squat", sets: 3, reps: 4, load: 120, phase: "main" },
    { exercise_name: "RDL", sets: 3, reps: 8, load: 100, phase: "accessory" },
    { exercise_name: "Bulgarian Split Squat", sets: 3, reps: 10, load: 30, phase: "accessory" }
  ]
};

export const warmupIssueSignals: SessionSignals = {
  device_name: "BarSense V1",
  timestamp: "2026-04-16T09:10:00.000Z",
  exercise_name: "Back Squat",
  set_number: 1,
  completed_reps: 5,
  avg_velocity_mps: 0.5,
  peak_velocity_mps: 0.72,
  velocity_loss_pct: 22,
  fatigue_score: 0.4,
  heart_rate_bpm: 126,
  time_remaining_min: 50,
  low_back_fatigue: false,
  knee_irritation: true,
  issue_stage: "warmup"
};

export const severeWorkSetSignals: SessionSignals = {
  device_name: "BarSense V1",
  timestamp: "2026-04-16T09:28:00.000Z",
  exercise_name: "Back Squat",
  set_number: 3,
  completed_reps: 3,
  avg_velocity_mps: 0.32,
  peak_velocity_mps: 0.49,
  velocity_loss_pct: 31,
  fatigue_score: 0.92,
  heart_rate_bpm: 171,
  time_remaining_min: 18,
  low_back_fatigue: true,
  knee_irritation: false,
  issue_stage: "work_set"
};

export const normalSignals: SessionSignals = {
  device_name: "BarSense V1",
  timestamp: "2026-04-16T09:20:00.000Z",
  exercise_name: "Back Squat",
  set_number: 2,
  completed_reps: 5,
  avg_velocity_mps: 0.52,
  peak_velocity_mps: 0.71,
  velocity_loss_pct: 12,
  fatigue_score: 0.4,
  heart_rate_bpm: 138,
  time_remaining_min: 40,
  low_back_fatigue: false,
  knee_irritation: false,
  issue_stage: "work_set"
};

export const sampleRulesResult: RulesEngineDecision = {
  change_scope: "block_level",
  reason_codes: ["work_set_output_drop", "velocity_loss_high"],
  recommended_load_adjustment_pct: -10,
  recommended_rest_adjustment_sec: 45,
  llm_refactor_needed: true
};
