export const MOVEMENTS = [
  "snatch",
  "clean_jerk",
  "front_squat",
  "back_squat",
  "deadlift",
  "power_clean",
  "power_snatch",
  "bench_press",
  "strict_press",
] as const

export type Movement = (typeof MOVEMENTS)[number]

export const MOVEMENT_LABELS: Record<Movement, string> = {
  snatch: "Snatch",
  clean_jerk: "Clean & Jerk",
  front_squat: "Front Squat",
  back_squat: "Back Squat",
  deadlift: "Deadlift",
  power_clean: "Power Clean",
  power_snatch: "Power Snatch",
  bench_press: "Bench Press",
  strict_press: "Strict Press",
}

export const EXPERIENCE_LEVELS = [
  "beginner",
  "novice",
  "intermediate",
  "advanced",
  "competitive",
] as const

export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number]

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  beginner: "Beginner",
  novice: "Novice",
  intermediate: "Intermediate",
  advanced: "Advanced",
  competitive: "Competitive",
}

export type WeightUnit = "lbs" | "kg"

export type ConfidenceCategory =
  | "extremely_likely"
  | "likely"
  | "achievable"
  | "aggressive"
  | "unlikely"
  | "very_unlikely"

export interface GoalInput {
  movement: Movement
  currentPr: number
  goalPr: number
  durationWeeks: number
  experienceLevel: ExperienceLevel
  trainingDaysPerWeek: number
  unit: WeightUnit
  age?: number
  bodyweight?: number
  injuryLimitations?: string
}

export interface RealismResult {
  probability: number
  category: ConfidenceCategory
  status: string
  reason: string
  suggestions: string[]
}

export interface WarmupSet {
  weight: number
  reps: number
  label: string
}

export interface PrescribedSet {
  weight: number
  reps: number
  targetRpe: number
  isWarmup: boolean
}

export interface WorkoutExercise {
  movement: Movement
  name: string
  warmupSets: WarmupSet[]
  workingSets: PrescribedSet[]
  targetRpe: number
  notes?: string
}

export interface GeneratedWorkout {
  weekNumber: number
  dayNumber: number
  label: string
  exercises: WorkoutExercise[]
  phase: "accumulation" | "intensification" | "deload" | "peak"
}

export interface ReadinessInput {
  energy: number
  motivation: number
  sleep: number
  soreness: number
  stress: number
}

export interface ReadinessResult {
  score: number
  recommendation: string
  volumeAdjustment: number
}

export interface WorkoutPerformance {
  targetWeight: number
  actualWeight: number
  targetReps: number
  actualReps: number
  targetRpe: number
  actualRpe: number
  completionPercent: number
  readinessScore?: number
}

export interface AdaptationResult {
  message: string
  weightAdjustmentPercent: number
  weightAdjustmentAbsolute: number
}

export interface ProbabilityUpdateInput {
  initialProbability: number
  completedWorkouts: number
  missedWorkouts: number
  totalWorkouts: number
  avgCompletionPercent: number
  avgReadiness: number
  performanceTrend: number
  weeksElapsed: number
  durationWeeks: number
}
