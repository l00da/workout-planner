import cors from "cors";
import express from "express";
import { demoScenarios } from "./demoScenarios.js";
import { seedWorkoutPlan } from "./mockData.js";
import { runWorkoutRefactorAgent } from "./refactorAgent.js";
import { SessionSignals } from "./types.js";

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

app.get("/api/workout", (_req, res) => {
  res.json(seedWorkoutPlan);
});

app.get("/api/demo-signals", (_req, res) => {
  res.json(demoScenarios);
});

app.post("/api/refactor", async (req, res) => {
  const signals = req.body as SessionSignals;

  // TODO: Add strict runtime validation (zod or custom validator).
  if (!signals || !signals.exercise_name) {
    res.status(400).json({ error: "Invalid SessionSignals payload." });
    return;
  }

  const result = await runWorkoutRefactorAgent(seedWorkoutPlan, signals);
  res.json(result);
});

app.listen(port, () => {
  console.log(`Workout Refactor Agent API listening at http://localhost:${port}`);
});
