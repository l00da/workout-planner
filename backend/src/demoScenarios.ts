import { SessionSignals } from "./types.js";

export const demoScenarios: Record<string, SessionSignals> = {
  warmup_issue_only: {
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
  },
  severe_work_set_fatigue: {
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
  }
};
