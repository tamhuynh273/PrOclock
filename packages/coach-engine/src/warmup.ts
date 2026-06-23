import type { WarmupSet, WeightUnit } from "./types"

export function calculateWarmups(
  workingWeight: number,
  unit: WeightUnit = "lbs"
): WarmupSet[] {
  const barWeight = unit === "kg" ? 20 : 45
  const roundTo = unit === "kg" ? 2.5 : 5

  const round = (w: number) => Math.round(w / roundTo) * roundTo

  const percentages = [
    { pct: 0, reps: 10, label: "Empty bar" },
    { pct: 0.4, reps: 5, label: "40%" },
    { pct: 0.55, reps: 5, label: "55%" },
    { pct: 0.7, reps: 3, label: "70%" },
    { pct: 0.8, reps: 2, label: "80%" },
  ]

  return percentages.map(({ pct, reps, label }) => ({
    weight: pct === 0 ? barWeight : round(workingWeight * pct),
    reps,
    label: pct === 0 ? `Bar x ${reps}` : `${label} x ${reps}`,
  }))
}
