import { calculateWarmups } from "./warmup"
import type {
  ExperienceLevel,
  GeneratedWorkout,
  GoalInput,
  Movement,
  WorkoutExercise,
} from "./types"
import { MOVEMENT_LABELS } from "./types"

const ACCESSORY_MAP: Record<Movement, { name: string; movement: Movement }[]> =
  {
    snatch: [
      { name: "Overhead Squat", movement: "snatch" },
      { name: "Snatch Pull", movement: "power_snatch" },
    ],
    clean_jerk: [
      { name: "Front Squat", movement: "front_squat" },
      { name: "Push Press", movement: "strict_press" },
    ],
    front_squat: [
      { name: "Romanian Deadlift", movement: "deadlift" },
      { name: "Core Work", movement: "back_squat" },
    ],
    back_squat: [
      { name: "Romanian Deadlift", movement: "deadlift" },
      { name: "Plank", movement: "back_squat" },
    ],
    deadlift: [
      { name: "Barbell Row", movement: "deadlift" },
      { name: "Hamstring Curl", movement: "deadlift" },
    ],
    power_clean: [
      { name: "Front Squat", movement: "front_squat" },
      { name: "Clean Pull", movement: "power_clean" },
    ],
    power_snatch: [
      { name: "Overhead Squat", movement: "snatch" },
      { name: "Snatch Balance", movement: "snatch" },
    ],
    bench_press: [
      { name: "Dumbbell Row", movement: "bench_press" },
      { name: "Tricep Pushdown", movement: "bench_press" },
    ],
    strict_press: [
      { name: "Push Press", movement: "strict_press" },
      { name: "Lateral Raise", movement: "strict_press" },
    ],
  }

interface SetScheme {
  sets: number
  reps: number
  intensity: number
  targetRpe: number
}

function getSetScheme(
  level: ExperienceLevel,
  phase: GeneratedWorkout["phase"]
): SetScheme {
  const schemes: Record<
    ExperienceLevel,
    Record<GeneratedWorkout["phase"], SetScheme>
  > = {
    beginner: {
      accumulation: { sets: 5, reps: 5, intensity: 0.68, targetRpe: 7 },
      intensification: { sets: 4, reps: 6, intensity: 0.72, targetRpe: 7 },
      deload: { sets: 3, reps: 8, intensity: 0.6, targetRpe: 6 },
      peak: { sets: 3, reps: 3, intensity: 0.78, targetRpe: 8 },
    },
    novice: {
      accumulation: { sets: 5, reps: 5, intensity: 0.72, targetRpe: 7 },
      intensification: { sets: 5, reps: 3, intensity: 0.78, targetRpe: 8 },
      deload: { sets: 3, reps: 6, intensity: 0.62, targetRpe: 6 },
      peak: { sets: 3, reps: 2, intensity: 0.85, targetRpe: 8 },
    },
    intermediate: {
      accumulation: { sets: 5, reps: 5, intensity: 0.75, targetRpe: 7 },
      intensification: { sets: 4, reps: 4, intensity: 0.82, targetRpe: 8 },
      deload: { sets: 3, reps: 5, intensity: 0.65, targetRpe: 6 },
      peak: { sets: 4, reps: 2, intensity: 0.88, targetRpe: 9 },
    },
    advanced: {
      accumulation: { sets: 4, reps: 4, intensity: 0.78, targetRpe: 7 },
      intensification: { sets: 5, reps: 2, intensity: 0.85, targetRpe: 8 },
      deload: { sets: 3, reps: 4, intensity: 0.68, targetRpe: 6 },
      peak: { sets: 3, reps: 1, intensity: 0.92, targetRpe: 9 },
    },
    competitive: {
      accumulation: { sets: 4, reps: 3, intensity: 0.8, targetRpe: 7 },
      intensification: { sets: 5, reps: 2, intensity: 0.87, targetRpe: 8 },
      deload: { sets: 3, reps: 3, intensity: 0.7, targetRpe: 6 },
      peak: { sets: 2, reps: 1, intensity: 0.95, targetRpe: 9 },
    },
  }
  return schemes[level][phase] ?? schemes.intermediate.accumulation
}

function getPhase(
  week: number,
  totalWeeks: number
): GeneratedWorkout["phase"] {
  const deloadWeek = Math.floor(totalWeeks * 0.75)
  if (week === deloadWeek) return "deload"
  if (week >= totalWeeks - 1) return "peak"
  if (week <= totalWeeks * 0.4) return "accumulation"
  return "intensification"
}

function roundWeight(weight: number, unit: GoalInput["unit"]): number {
  const increment = unit === "kg" ? 2.5 : 5
  return Math.round(weight / increment) * increment
}

function buildMainExercise(
  input: GoalInput,
  week: number,
  phase: GeneratedWorkout["phase"]
): WorkoutExercise {
  const scheme = getSetScheme(input.experienceLevel, phase)
  const progress =
    (week - 1) / Math.max(1, input.durationWeeks - 1)
  const targetWeight = roundWeight(
    input.currentPr +
      (input.goalPr - input.currentPr) * progress * scheme.intensity,
    input.unit
  )

  const warmupSets = calculateWarmups(targetWeight, input.unit)
  const workingSets = Array.from({ length: scheme.sets }, () => ({
    weight: targetWeight,
    reps: scheme.reps,
    targetRpe: scheme.targetRpe,
    isWarmup: false,
  }))

  return {
    movement: input.movement,
    name: MOVEMENT_LABELS[input.movement],
    warmupSets,
    workingSets,
    targetRpe: scheme.targetRpe,
  }
}

function buildAccessory(
  accessory: { name: string; movement: Movement },
  input: GoalInput,
  index: number
): WorkoutExercise {
  const baseWeight = roundWeight(input.currentPr * (0.55 - index * 0.05), input.unit)
  const warmupSets = calculateWarmups(baseWeight, input.unit).slice(0, 3)
  return {
    movement: accessory.movement,
    name: accessory.name,
    warmupSets,
    workingSets: Array.from({ length: 3 }, () => ({
      weight: baseWeight,
      reps: 8,
      targetRpe: 7,
      isWarmup: false,
    })),
    targetRpe: 7,
    notes: index === 1 ? "3 x 60s" : undefined,
  }
}

export function generateTrainingCycle(input: GoalInput): GeneratedWorkout[] {
  const workouts: GeneratedWorkout[] = []
  let dayCounter = 0

  for (let week = 1; week <= input.durationWeeks; week++) {
    const phase = getPhase(week, input.durationWeeks)
    for (let day = 1; day <= input.trainingDaysPerWeek; day++) {
      dayCounter++
      const isMainDay = day % 2 === 1 || day === 1
      const exercises: WorkoutExercise[] = []

      if (isMainDay) {
        exercises.push(buildMainExercise(input, week, phase))
      } else {
        const secondary =
          input.movement === "snatch" || input.movement === "clean_jerk"
            ? "back_squat"
            : input.movement
        exercises.push(
          buildMainExercise(
            { ...input, movement: secondary as Movement },
            week,
            phase
          )
        )
      }

      const accessories = (ACCESSORY_MAP[input.movement] ?? []).slice(0, 2)
      accessories.forEach((acc, i) => {
        exercises.push(buildAccessory(acc, input, i))
      })

      workouts.push({
        weekNumber: week,
        dayNumber: day,
        label: `Week ${week} · Day ${day}`,
        exercises,
        phase,
      })
    }
  }

  return workouts
}

export function projectPeakPr(
  input: GoalInput,
  weeksCompleted: number,
  performanceMultiplier = 1.0
): number {
  const progress = weeksCompleted / input.durationWeeks
  const projected =
    input.currentPr +
    (input.goalPr - input.currentPr) * progress * performanceMultiplier
  return roundWeight(projected, input.unit)
}
