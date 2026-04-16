import { SessionSignals } from "./types";

export const defaultSignals: SessionSignals = {
  device_name: "BarSense V1",
  timestamp: new Date().toISOString(),
  exercise_name: "Back Squat",
  set_number: 2,
  completed_reps: 4,
  avg_velocity_mps: 0.42,
  peak_velocity_mps: 0.63,
  velocity_loss_pct: 18,
  fatigue_score: 0.6,
  heart_rate_bpm: 138,
  time_remaining_min: 35,
  low_back_fatigue: false,
  knee_irritation: false,
  issue_stage: "work_set"
};
