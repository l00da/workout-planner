import { useEffect, useState } from "react";
import { defaultSignals } from "./mockData";
import { RefactorResult, SessionSignals, WorkoutPlan } from "./types";

const API_BASE = "http://localhost:4000/api";

type ScenarioKey = "default" | "warmup_readiness_dip" | "severe_work_set_fatigue" | "custom";

function scenarioLabel(key: ScenarioKey): string {
  switch (key) {
    case "default":
      return "Baseline scenario";
    case "warmup_readiness_dip":
      return "Warmup readiness dip scenario";
    case "severe_work_set_fatigue":
      return "Severe systemic fatigue scenario";
    default:
      return "Custom edited scenario";
  }
}

function App() {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [signals, setSignals] = useState<SessionSignals>(defaultSignals);
  const [result, setResult] = useState<RefactorResult | null>(null);
  const [selectedScenarioKey, setSelectedScenarioKey] = useState<ScenarioKey>("default");
  const [auditJsonText, setAuditJsonText] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [demoScenarios, setDemoScenarios] = useState<Record<string, SessionSignals>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      const [planRes, demosRes] = await Promise.all([
        fetch(`${API_BASE}/workout`),
        fetch(`${API_BASE}/demo-signals`)
      ]);
      const planData = (await planRes.json()) as WorkoutPlan;
      const demoData = (await demosRes.json()) as Record<string, SessionSignals>;
      setPlan(planData);
      setDemoScenarios(demoData);
    };
    loadData().catch(() => setError("Failed to load workout plan."));
  }, []);

  const runAgent = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/refactor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signals)
      });
      if (!res.ok) throw new Error("Request failed");
      const rawBody = await res.text();
      const data = JSON.parse(rawBody) as RefactorResult;
      setResult(data);
      try {
        setAuditJsonText(JSON.stringify(JSON.parse(rawBody), null, 2));
      } catch {
        setAuditJsonText(rawBody);
      }
    } catch {
      setError("Unable to run refactor agent.");
    } finally {
      setLoading(false);
    }
  };

  const copyAuditJson = async () => {
    if (!auditJsonText) return;
    try {
      await navigator.clipboard.writeText(auditJsonText);
      setCopyFeedback(true);
      window.setTimeout(() => setCopyFeedback(false), 2000);
    } catch {
      setError("Could not copy to clipboard.");
    }
  };

  const updateNumber = (key: keyof SessionSignals, value: string) => {
    setSelectedScenarioKey("custom");
    setSignals((prev) => ({ ...prev, [key]: Number(value) }));
  };
  const updateText = (key: keyof SessionSignals, value: string) => {
    setSelectedScenarioKey("custom");
    setSignals((prev) => ({ ...prev, [key]: value }));
  };

  const getExerciseDiff = (original: WorkoutPlan, revised: WorkoutPlan, exerciseName: string) => {
    const from = original.exercises.find((e) => e.exercise_name === exerciseName);
    const to = revised.exercises.find((e) => e.exercise_name === exerciseName);
    if (!from || !to) return [];

    const changes: string[] = [];
    if (from.sets !== to.sets) changes.push(`sets ${from.sets} → ${to.sets}`);
    if (from.reps !== to.reps) changes.push(`reps ${from.reps} → ${to.reps}`);
    if (from.load !== to.load) changes.push(`load ${from.load}kg → ${to.load}kg`);
    return changes;
  };

  const getDecisionStatus = (r: RefactorResult) => {
    if (r.llm_planning_applied) {
      return { label: "LLM-assisted planning applied", variant: "llm" as const };
    }
    if (r.llm_refactor_needed && !r.llm_planning_applied) {
      return { label: "LLM requested; deterministic fallback applied", variant: "fallback" as const };
    }
    return { label: "Rules-only result", variant: "rules" as const };
  };

  if (!plan) return <div className="container">Loading workout plan...</div>;

  return (
    <div className="container">
      <h1>Workout Refactor Agent</h1>

      <section className="card">
        <h2>Wearable Device Signals</h2>
        <p className="note">
          These values simulate live telemetry collected from a wearable workout device. They remain editable for demo use.
        </p>
        <div className="telemetryPanel">
          <div className="telemetryHeader">
            <span className="pill">{signals.device_name}</span>
            <span className="pill secondary">{new Date(signals.timestamp).toLocaleString()}</span>
          </div>
          <div className="grid">
            <label>
              Device Name
              <input value={signals.device_name} onChange={(e) => updateText("device_name", e.target.value)} />
            </label>
            <label>
              Timestamp
              <input value={signals.timestamp} onChange={(e) => updateText("timestamp", e.target.value)} />
            </label>
            <label>
              Exercise
              <input value={signals.exercise_name} onChange={(e) => updateText("exercise_name", e.target.value)} />
            </label>
            <label>
              Set Number
              <input type="number" value={signals.set_number} onChange={(e) => updateNumber("set_number", e.target.value)} />
            </label>
            <label>
              Completed Reps
              <input type="number" value={signals.completed_reps} onChange={(e) => updateNumber("completed_reps", e.target.value)} />
            </label>
            <label>
              Avg Velocity (m/s)
              <input type="number" step="0.01" value={signals.avg_velocity_mps} onChange={(e) => updateNumber("avg_velocity_mps", e.target.value)} />
            </label>
            <label>
              Peak Velocity (m/s)
              <input type="number" step="0.01" value={signals.peak_velocity_mps} onChange={(e) => updateNumber("peak_velocity_mps", e.target.value)} />
            </label>
            <label>
              Velocity Loss (%)
              <input type="number" value={signals.velocity_loss_pct} onChange={(e) => updateNumber("velocity_loss_pct", e.target.value)} />
            </label>
            <label>
              Fatigue Score
              <input
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={signals.fatigue_score}
                onChange={(e) => updateNumber("fatigue_score", e.target.value)}
              />
            </label>
            <label>
              Heart Rate (bpm)
              <input type="number" value={signals.heart_rate_bpm} onChange={(e) => updateNumber("heart_rate_bpm", e.target.value)} />
            </label>
            <label>
              Time Remaining (min)
              <input type="number" value={signals.time_remaining_min} onChange={(e) => updateNumber("time_remaining_min", e.target.value)} />
            </label>
            <label>
              Issue Stage
              <select
                value={signals.issue_stage}
                onChange={(e) => {
                  setSelectedScenarioKey("custom");
                  setSignals((prev) => ({
                    ...prev,
                    issue_stage: e.target.value as SessionSignals["issue_stage"]
                  }));
                }}
              >
                <option value="warmup">warmup</option>
                <option value="work_set">work_set</option>
              </select>
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={signals.low_back_fatigue}
                onChange={(e) => {
                  setSelectedScenarioKey("custom");
                  setSignals((prev) => ({ ...prev, low_back_fatigue: e.target.checked }));
                }}
              />
              Low Back Fatigue
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={signals.knee_irritation}
                onChange={(e) => {
                  setSelectedScenarioKey("custom");
                  setSignals((prev) => ({ ...prev, knee_irritation: e.target.checked }));
                }}
              />
              Knee Irritation
            </label>
          </div>
        </div>
        <div className="demoRow">
          <button
            type="button"
            onClick={() => {
              setSelectedScenarioKey("default");
              setSignals(defaultSignals);
            }}
          >
            Use Default
          </button>
          <button
            type="button"
            onClick={() => {
              if (demoScenarios.warmup_readiness_dip) {
                setSelectedScenarioKey("warmup_readiness_dip");
                setSignals(demoScenarios.warmup_readiness_dip);
              }
            }}
          >
            Demo: Warmup readiness dip
          </button>
          <button
            type="button"
            onClick={() => {
              if (demoScenarios.severe_work_set_fatigue) {
                setSelectedScenarioKey("severe_work_set_fatigue");
                setSignals(demoScenarios.severe_work_set_fatigue);
              }
            }}
          >
            Demo: Severe systemic fatigue
          </button>
        </div>
        <button onClick={runAgent} disabled={loading}>
          {loading ? "Running..." : "Run Refactor Agent"}
        </button>
      </section>

      <section className="card">
        <h2>Workout Comparison</h2>
        {!result ? (
          <>
            <p>Run the agent to generate a revised plan.</p>
            <div className="comparisonLayout">
              <div className="subCard">
                <h3>Original Workout Plan</h3>
                <ul>
                  {plan.exercises.map((ex) => (
                    <li key={ex.exercise_name}>
                      <strong>{ex.exercise_name}</strong> — {ex.sets} x {ex.reps} @ {ex.load}kg ({ex.phase})
                    </li>
                  ))}
                </ul>
              </div>
              <div className="subCard">
                <h3>Revised Workout Plan</h3>
                <p className="muted">No result yet.</p>
              </div>
            </div>
          </>
        ) : (
          <>
            {(() => {
              const status = getDecisionStatus(result);
              return (
            <div className="summaryPanel">
              <h3>Decision Summary</h3>
              <div className="statusRow">
                <span className={`assistBadge ${status.variant}`}>{status.label}</span>
              </div>
              {status.variant === "fallback" && (
                <p className="fallbackNote">
                  The agent escalated to LLM planning, but the response was rejected by validation, so deterministic refactoring was used.
                </p>
              )}
              <p><strong>change_scope:</strong> {result.change_scope}</p>
              <p><strong>reason_codes:</strong> {result.reason_codes.join(", ") || "none"}</p>
              <p><strong>llm_refactor_needed:</strong> {result.llm_refactor_needed ? "yes" : "no"}</p>
              <p><strong>llm_planning_applied:</strong> {result.llm_planning_applied ? "yes" : "no"}</p>
              <p><strong>summary_message:</strong> {result.summary_message}</p>
              {result.change_scope === "none" && (
                <p className="noIntervention"><strong>No intervention needed</strong></p>
              )}
            </div>
              );
            })()}

            <div className="comparisonLayout">
              <div className="subCard">
                <h3>Original Workout Plan</h3>
                <ul>
                  {plan.exercises.map((ex) => (
                    <li key={ex.exercise_name}>
                      <strong>{ex.exercise_name}</strong> — {ex.sets} x {ex.reps} @ {ex.load}kg ({ex.phase})
                    </li>
                  ))}
                </ul>
              </div>

              <div className="subCard">
                <h3>Revised Workout Plan</h3>
                <p className="note">
                  Warmup-only issues should stay exercise-local unless signals become systemic/severe.
                </p>
                <ul>
                  {result.revised_plan.exercises.map((ex) => {
                    const changed = result.changed_exercises.includes(ex.exercise_name);
                    const diff = getExerciseDiff(plan, result.revised_plan, ex.exercise_name);
                    const matchingReasons = result.rationale.filter((line) =>
                      line.toLowerCase().includes(ex.exercise_name.toLowerCase())
                    );

                    return (
                      <li key={ex.exercise_name} className={changed ? "changedItem" : ""}>
                        <div className="rowHeader">
                          <strong>{ex.exercise_name}</strong>
                          {changed && <span className="badge">CHANGED</span>}
                        </div>
                        <div>{ex.sets} x {ex.reps} @ {ex.load}kg ({ex.phase})</div>
                        {changed && (
                          <div className="changeDetail">
                            <div><strong>What changed:</strong> {diff.join(", ") || "Adjusted by deterministic policy."}</div>
                            <div><strong>Why it changed:</strong> {matchingReasons[0] || result.summary_message}</div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>

      <section className="card auditSection">
        <h2>Backend response JSON (audit)</h2>
        <p className="note auditIntro">
          Proof of work: exact backend response JSON returned by{" "}
          <code className="inlineCode">POST /api/refactor</code> for the currently selected scenario (
          <strong>{scenarioLabel(selectedScenarioKey)}</strong>). The payload is formatted for readability, and{" "}
          <strong>Copy JSON</strong> copies this exact text for documentation or screenshots.
        </p>
        <div className="auditToolbar">
          <button type="button" className="btnSecondary" onClick={copyAuditJson} disabled={!auditJsonText}>
            {copyFeedback ? "Copied!" : "Copy JSON"}
          </button>
        </div>
        <pre className="auditPre" tabIndex={0}>
          {auditJsonText ??
            "// Select a scenario, then run Refactor Agent to display the exact backend response JSON."}
        </pre>
      </section>

      {error && <p className="error">{error}</p>}
    </div>
  );
}

export default App;
