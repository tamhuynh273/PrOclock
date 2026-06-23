import type { AdaptationResult, WorkoutPerformance } from "./types"

export function adaptAfterWorkout(
  performance: WorkoutPerformance,
  unit: "lbs" | "kg" = "lbs"
): AdaptationResult {
  const increment = unit === "kg" ? 2.5 : 5
  const rpeDiff = performance.actualRpe - performance.targetRpe
  const hitAllReps = performance.actualReps >= performance.targetReps
  const completion = performance.completionPercent

  if (hitAllReps && performance.actualRpe <= performance.targetRpe && rpeDiff <= 0) {
    return {
      message: `Strong session — increase next week's working weight by ${increment} ${unit}.`,
      weightAdjustmentPercent: 0,
      weightAdjustmentAbsolute: increment,
    }
  }

  if (hitAllReps && rpeDiff <= 1 && completion >= 95) {
    return {
      message: `On track — maintain weight or add ${increment / 2} ${unit} next session.`,
      weightAdjustmentPercent: 0,
      weightAdjustmentAbsolute: increment / 2,
    }
  }

  if (completion < 80 || performance.actualRpe >= 9.5) {
    return {
      message: "Session was too demanding — reduce next week by 5%.",
      weightAdjustmentPercent: -0.05,
      weightAdjustmentAbsolute: 0,
    }
  }

  if (performance.readinessScore !== undefined && performance.readinessScore < 55) {
    return {
      message: "Low readiness detected — reduce volume 10% before next session.",
      weightAdjustmentPercent: -0.03,
      weightAdjustmentAbsolute: 0,
    }
  }

  return {
    message: "Proceed as programmed for next session.",
    weightAdjustmentPercent: 0,
    weightAdjustmentAbsolute: 0,
  }
}
