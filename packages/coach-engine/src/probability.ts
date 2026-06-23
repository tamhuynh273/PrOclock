import type { ProbabilityUpdateInput } from "./types"

export function updateGoalProbability(
  input: ProbabilityUpdateInput
): number {
  let probability = input.initialProbability

  const compliance =
    input.totalWorkouts > 0
      ? input.completedWorkouts / input.totalWorkouts
      : 1

  probability += (compliance - 0.85) * 30
  probability += (input.avgCompletionPercent - 85) * 0.15
  probability += (input.avgReadiness - 70) * 0.2
  probability += input.performanceTrend * 10

  const timeProgress = input.weeksElapsed / input.durationWeeks
  const expectedProgress = timeProgress * 100
  const actualProgress =
    input.avgCompletionPercent * compliance * (input.weeksElapsed / input.durationWeeks)
  probability += (actualProgress - expectedProgress * 0.8) * 0.1

  if (input.missedWorkouts >= 3) {
    probability -= input.missedWorkouts * 3
  }

  return Math.min(98, Math.max(2, Math.round(probability)))
}

export function estimateCurrent1RM(
  weight: number,
  reps: number,
  rpe: number
): number {
  const repsInReserve = Math.max(0, 10 - rpe)
  const effectiveReps = reps + repsInReserve
  if (effectiveReps <= 1) return weight
  return Math.round(weight * (1 + effectiveReps / 30))
}
