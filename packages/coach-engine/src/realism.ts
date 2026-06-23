import type {
  ConfidenceCategory,
  ExperienceLevel,
  GoalInput,
  Movement,
  RealismResult,
} from "./types"

const WEEKLY_PROGRESS_RATES: Record<
  ExperienceLevel,
  Record<Movement, number>
> = {
  beginner: {
    snatch: 0.025,
    clean_jerk: 0.025,
    front_squat: 0.03,
    back_squat: 0.035,
    deadlift: 0.035,
    power_clean: 0.03,
    power_snatch: 0.028,
    bench_press: 0.03,
    strict_press: 0.025,
  },
  novice: {
    snatch: 0.015,
    clean_jerk: 0.015,
    front_squat: 0.02,
    back_squat: 0.022,
    deadlift: 0.022,
    power_clean: 0.018,
    power_snatch: 0.016,
    bench_press: 0.02,
    strict_press: 0.015,
  },
  intermediate: {
    snatch: 0.008,
    clean_jerk: 0.008,
    front_squat: 0.01,
    back_squat: 0.012,
    deadlift: 0.012,
    power_clean: 0.009,
    power_snatch: 0.008,
    bench_press: 0.01,
    strict_press: 0.008,
  },
  advanced: {
    snatch: 0.004,
    clean_jerk: 0.004,
    front_squat: 0.005,
    back_squat: 0.006,
    deadlift: 0.006,
    power_clean: 0.0045,
    power_snatch: 0.004,
    bench_press: 0.005,
    strict_press: 0.004,
  },
  competitive: {
    snatch: 0.002,
    clean_jerk: 0.002,
    front_squat: 0.0025,
    back_squat: 0.003,
    deadlift: 0.003,
    power_clean: 0.0025,
    power_snatch: 0.002,
    bench_press: 0.0025,
    strict_press: 0.002,
  },
}

const FREQUENCY_BONUS: Record<number, number> = {
  2: 0.85,
  3: 0.95,
  4: 1.0,
  5: 1.05,
  6: 1.02,
}

function getCategory(probability: number): ConfidenceCategory {
  if (probability >= 95) return "extremely_likely"
  if (probability >= 80) return "likely"
  if (probability >= 60) return "achievable"
  if (probability >= 40) return "aggressive"
  if (probability >= 20) return "unlikely"
  return "very_unlikely"
}

export function getCategoryLabel(category: ConfidenceCategory): string {
  const labels: Record<ConfidenceCategory, string> = {
    extremely_likely: "Extremely Likely",
    likely: "Likely",
    achievable: "Achievable",
    aggressive: "Aggressive",
    unlikely: "Unlikely",
    very_unlikely: "Very Unlikely",
  }
  return labels[category]
}

export function evaluateGoalRealism(input: GoalInput): RealismResult {
  const increase = input.goalPr - input.currentPr
  const increasePercent = increase / input.currentPr

  if (increase <= 0) {
    return {
      probability: 100,
      category: "extremely_likely",
      status: "Already Achieved",
      reason: "Your goal is at or below your current PR.",
      suggestions: ["Set a higher goal to continue progressing."],
    }
  }

  const weeklyRate =
    WEEKLY_PROGRESS_RATES[input.experienceLevel][input.movement] ?? 0.01
  const frequencyMultiplier =
    FREQUENCY_BONUS[input.trainingDaysPerWeek] ?? 1.0
  const realisticIncrease =
    input.currentPr *
    weeklyRate *
    input.durationWeeks *
    frequencyMultiplier

  const ratio = realisticIncrease / increase
  let probability = Math.min(98, Math.max(2, Math.round(ratio * 72)))

  if (increasePercent > 0.25 && input.durationWeeks <= 4) {
    probability = Math.min(probability, 15)
  }

  const category = getCategory(probability)
  const status = getCategoryLabel(category)

  const isOlympic =
    input.movement === "snatch" ||
    input.movement === "clean_jerk" ||
    input.movement === "power_snatch" ||
    input.movement === "power_clean"

  let reason = `A ${Math.round(increase)} ${input.unit} increase (${Math.round(increasePercent * 100)}%) over ${input.durationWeeks} weeks `
  reason += isOlympic
    ? "is aggressive for Olympic lifts, which progress more slowly than powerlifts."
    : "requires consistent progressive overload at your experience level."

  const suggestions: string[] = []
  const suggestedGoal = Math.round(
    input.currentPr + realisticIncrease * 0.85
  )
  const extendedWeeks = Math.ceil(
    input.durationWeeks * (increase / realisticIncrease)
  )

  if (probability < 60) {
    suggestions.push(
      `Reduce goal to ${suggestedGoal} ${input.unit} for a more realistic target`
    )
    suggestions.push(
      `Extend timeline to ${Math.min(16, Math.max(extendedWeeks, input.durationWeeks + 4))} weeks`
    )
  }
  if (input.trainingDaysPerWeek < 3) {
    suggestions.push("Increase training frequency to 3–4 days per week")
  }

  return { probability, category, status, reason, suggestions }
}
