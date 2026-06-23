import type { ReadinessInput, ReadinessResult } from "./types"

export function calculateReadiness(input: ReadinessInput): ReadinessResult {
  const positive = (input.energy + input.motivation + input.sleep) / 3
  const negative = (input.soreness + input.stress) / 2
  const raw = positive * 10 - negative * 3 + 25
  const score = Math.min(100, Math.max(0, Math.round(raw)))

  if (score >= 75) {
    return {
      score,
      recommendation: "Proceed as programmed.",
      volumeAdjustment: 0,
    }
  }
  if (score >= 55) {
    return {
      score,
      recommendation: "Reduce volume by 10%. Focus on quality reps.",
      volumeAdjustment: -0.1,
    }
  }
  return {
    score,
    recommendation: "Reduce volume by 15–20% or consider a lighter session.",
    volumeAdjustment: -0.15,
  }
}
