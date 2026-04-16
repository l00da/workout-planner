import { WorkoutPlan } from "./types.js";

export const seedWorkoutPlan: WorkoutPlan = {
  workout_name: "Lower Body Strength Day",
  goal: "Strength",
  exercises: [
    { exercise_name: "Back Squat", sets: 4, reps: 5, load: 140, phase: "main" },
    { exercise_name: "Pause Squat", sets: 3, reps: 4, load: 120, phase: "main" },
    { exercise_name: "RDL", sets: 3, reps: 8, load: 100, phase: "accessory" },
    { exercise_name: "Bulgarian Split Squat", sets: 3, reps: 10, load: 30, phase: "accessory" }
  ]
};
