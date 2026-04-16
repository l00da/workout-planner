import { SessionSignals, WorkoutPlan } from "./types.js";

export interface RulesEngineDecision {
  change_scope: "none" | "exercise_only" | "block_level" | "session_level";
  reason_codes: string[];
  recommended_load_adjustment_pct: number;
  recommended_rest_adjustment_sec: number;
  llm_refactor_needed: boolean;
}

const HIGH_FATIGUE_THRESHOLD = 0.8;
const HIGH_VELOCITY_LOSS_THRESHOLD = 20;
const LOW_TIME_THRESHOLD_MIN = 25;

export function evaluateInterventionScope(
  _plan: WorkoutPlan,
  signals: SessionSignals
): RulesEngineDecision {
  const reason_codes: string[] = [];
  const highFatigue = signals.fatigue_score > HIGH_FATIGUE_THRESHOLD;
  const highVelocityLoss = signals.velocity_loss_pct > HIGH_VELOCITY_LOSS_THRESHOLD;
  const lowTime = signals.time_remaining_min < LOW_TIME_THRESHOLD_MIN;
  const systemicFlagCount = [highFatigue, signals.low_back_fatigue, lowTime].filter(Boolean).length;

  // Rule 4: signals look fine -> no change.
  if (!highFatigue && !highVelocityLoss && !signals.low_back_fatigue && !signals.knee_irritation && !lowTime) {
    reason_codes.push("signals_normal");
    return {
      change_scope: "none",
      reason_codes,
      recommended_load_adjustment_pct: 0,
      recommended_rest_adjustment_sec: 0,
      llm_refactor_needed: false
    };
  }

  // Rule 1: warmup issue + not systemic -> exercise-only.
  if (signals.issue_stage === "warmup" && systemicFlagCount <= 1) {
    reason_codes.push("warmup_issue_local");
    if (signals.knee_irritation) reason_codes.push("knee_irritation");
    if (highVelocityLoss) reason_codes.push("warmup_velocity_loss_high");
    return {
      change_scope: "exercise_only",
      reason_codes,
      recommended_load_adjustment_pct: -8,
      recommended_rest_adjustment_sec: 30,
      llm_refactor_needed: false
    };
  }

  // Rule 3: multiple systemic flags -> session-level.
  if (systemicFlagCount >= 2) {
    reason_codes.push("systemic_fatigue_cluster");
    if (highFatigue) reason_codes.push("fatigue_high");
    if (signals.low_back_fatigue) reason_codes.push("low_back_fatigue");
    if (lowTime) reason_codes.push("time_low");
    return {
      change_scope: "session_level",
      reason_codes,
      recommended_load_adjustment_pct: -15,
      recommended_rest_adjustment_sec: 75,
      llm_refactor_needed: true
    };
  }

  // Rule 2: high fatigue/velocity loss during work sets -> block-level.
  if (signals.issue_stage === "work_set" && (highVelocityLoss || highFatigue)) {
    reason_codes.push("work_set_output_drop");
    if (highVelocityLoss) reason_codes.push("velocity_loss_high");
    if (highFatigue) reason_codes.push("fatigue_high");
    return {
      change_scope: "block_level",
      reason_codes,
      recommended_load_adjustment_pct: -10,
      recommended_rest_adjustment_sec: 45,
      llm_refactor_needed: true
    };
  }

  // Conservative fallback: local adjustment only.
  reason_codes.push("local_issue_default");
  return {
    change_scope: "exercise_only",
    reason_codes,
    recommended_load_adjustment_pct: -5,
    recommended_rest_adjustment_sec: 20,
    llm_refactor_needed: false
  };
}
