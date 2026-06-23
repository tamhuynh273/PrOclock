"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  adaptAfterWorkout,
  calculateReadiness,
  evaluateGoalRealism,
  generateTrainingCycle,
  projectPeakPr,
  updateGoalProbability,
  type ExperienceLevel,
  type Movement,
} from "@workspace/coach-engine"
import { createClient } from "@/lib/supabase/server"

export async function signUp(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const name = formData.get("name") as string

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })

  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`)
  redirect("/dashboard")
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`)
  redirect("/dashboard")
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect("/login")
}

export async function createGoal(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const movement = formData.get("movement") as Movement
  const currentPr = Number(formData.get("currentPr"))
  const goalPr = Number(formData.get("goalPr"))
  const durationWeeks = Number(formData.get("durationWeeks"))
  const trainingDaysPerWeek = Number(formData.get("trainingDaysPerWeek"))
  const experienceLevel = formData.get("experienceLevel") as ExperienceLevel
  const unit = (formData.get("unit") as "lbs" | "kg") || "lbs"
  const age = formData.get("age") ? Number(formData.get("age")) : null
  const bodyweight = formData.get("bodyweight")
    ? Number(formData.get("bodyweight"))
    : null
  const injuryLimitations =
    (formData.get("injuryLimitations") as string) || null
  const gender = (formData.get("gender") as string) || null

  const goalInput = {
    movement,
    currentPr,
    goalPr,
    durationWeeks,
    trainingDaysPerWeek,
    experienceLevel,
    unit,
    age: age ?? undefined,
    bodyweight: bodyweight ?? undefined,
    injuryLimitations: injuryLimitations ?? undefined,
  }

  const realism = evaluateGoalRealism(goalInput)
  const projected = projectPeakPr(goalInput, 0)

  const startDate = new Date()
  const targetDate = new Date(startDate)
  targetDate.setDate(targetDate.getDate() + durationWeeks * 7)

  const { data: goal, error: goalError } = await supabase
    .from("goals")
    .insert({
      user_id: user.id,
      movement,
      current_pr: currentPr,
      goal_pr: goalPr,
      duration_weeks: durationWeeks,
      training_days_per_week: trainingDaysPerWeek,
      experience_level: experienceLevel,
      unit,
      age,
      bodyweight,
      injury_limitations: injuryLimitations,
      gender,
      probability: realism.probability,
      projected_pr: projected,
      start_date: startDate.toISOString().split("T")[0],
      target_date: targetDate.toISOString().split("T")[0],
    })
    .select()
    .single()

  if (goalError) redirect(`/goals/new?error=${encodeURIComponent(goalError.message)}`)

  await supabase.from("probability_snapshots").insert({
    goal_id: goal.id,
    probability: realism.probability,
    projected_pr: projected,
  })

  const cycle = generateTrainingCycle(goalInput)
  for (const workout of cycle) {
    const scheduledDate = new Date(startDate)
    scheduledDate.setDate(
      scheduledDate.getDate() +
        (workout.weekNumber - 1) * 7 +
        (workout.dayNumber - 1)
    )

    const { data: wk, error: wkError } = await supabase
      .from("workouts")
      .insert({
        goal_id: goal.id,
        week_number: workout.weekNumber,
        day_number: workout.dayNumber,
        label: workout.label,
        phase: workout.phase,
        scheduled_date: scheduledDate.toISOString().split("T")[0],
        status: "scheduled",
      })
      .select()
      .single()

    if (wkError || !wk) continue

    for (let i = 0; i < workout.exercises.length; i++) {
      const ex = workout.exercises[i]!
      const { data: exercise } = await supabase
        .from("workout_exercises")
        .insert({
          workout_id: wk.id,
          movement: ex.movement,
          name: ex.name,
          sort_order: i,
          target_rpe: ex.targetRpe,
          notes: ex.notes,
        })
        .select()
        .single()

      if (!exercise) continue

      let setNum = 1
      for (const ws of ex.warmupSets) {
        await supabase.from("workout_sets").insert({
          exercise_id: exercise.id,
          set_number: setNum++,
          target_weight: ws.weight,
          target_reps: ws.reps,
          is_warmup: true,
        })
      }
      for (const ws of ex.workingSets) {
        await supabase.from("workout_sets").insert({
          exercise_id: exercise.id,
          set_number: setNum++,
          target_weight: ws.weight,
          target_reps: ws.reps,
          target_rpe: ws.targetRpe,
          is_warmup: false,
        })
      }
    }
  }

  revalidatePath("/dashboard")
  redirect("/dashboard")
}

export async function submitReadiness(workoutId: string, formData: FormData) {
  const supabase = await createClient()
  const energy = Number(formData.get("energy"))
  const motivation = Number(formData.get("motivation"))
  const sleep = Number(formData.get("sleep"))
  const soreness = Number(formData.get("soreness"))
  const stress = Number(formData.get("stress"))

  const readiness = calculateReadiness({
    energy,
    motivation,
    sleep,
    soreness,
    stress,
  })

  await supabase.from("readiness_entries").insert({
    workout_id: workoutId,
    sleep,
    energy,
    soreness,
    stress,
    motivation,
    score: readiness.score,
  })

  await supabase
    .from("workouts")
    .update({ readiness_score: readiness.score, status: "in_progress" })
    .eq("id", workoutId)

  revalidatePath(`/workouts/${workoutId}`)
  return readiness
}

export async function logWorkout(workoutId: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const notes = (formData.get("notes") as string) || null
  const mood = (formData.get("mood") as string) || null
  const fatigue = formData.get("fatigue") ? Number(formData.get("fatigue")) : null
  const sleepQuality = formData.get("sleepQuality")
    ? Number(formData.get("sleepQuality"))
    : null
  const energyLevel = formData.get("energyLevel")
    ? Number(formData.get("energyLevel"))
    : null

  const setIds = formData.getAll("setId") as string[]
  let totalCompletion = 0
  let setCount = 0
  let avgRpe = 0
  let rpeCount = 0
  let mainPerformance = {
    targetWeight: 0,
    actualWeight: 0,
    targetReps: 0,
    actualReps: 0,
    targetRpe: 7,
    actualRpe: 7,
    completionPercent: 100,
  }

  for (const setId of setIds) {
    const actualWeight = Number(formData.get(`weight_${setId}`))
    const actualReps = Number(formData.get(`reps_${setId}`))
    const actualRpe = formData.get(`rpe_${setId}`)
      ? Number(formData.get(`rpe_${setId}`))
      : null
    const isWarmup = formData.get(`warmup_${setId}`) === "true"

    const { data: existing } = await supabase
      .from("workout_sets")
      .select("*")
      .eq("id", setId)
      .single()

    if (!existing) continue

    await supabase
      .from("workout_sets")
      .update({
        actual_weight: actualWeight,
        actual_reps: actualReps,
        actual_rpe: actualRpe,
        completed: actualReps > 0,
      })
      .eq("id", setId)

    if (!isWarmup && existing.target_reps) {
      const completion = Math.min(
        100,
        (actualReps / existing.target_reps) * 100
      )
      totalCompletion += completion
      setCount++
      if (actualRpe) {
        avgRpe += actualRpe
        rpeCount++
      }
      if (!mainPerformance.targetWeight) {
        mainPerformance = {
          targetWeight: existing.target_weight ?? 0,
          actualWeight: actualWeight,
          targetReps: existing.target_reps,
          actualReps: actualReps,
          targetRpe: existing.target_rpe ?? 7,
          actualRpe: actualRpe ?? 7,
          completionPercent: completion,
        }
      }
    }
  }

  const avgCompletion = setCount > 0 ? totalCompletion / setCount : 100
  const { data: workout } = await supabase
    .from("workouts")
    .select("*, goals(*)")
    .eq("id", workoutId)
    .single()

  await supabase
    .from("workouts")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      notes,
      mood,
      fatigue,
      sleep_quality: sleepQuality,
      energy_level: energyLevel,
    })
    .eq("id", workoutId)

  if (workout?.goals) {
    const goal = workout.goals as {
      id: string
      probability: number
      duration_weeks: number
      current_pr: number
      goal_pr: number
      unit: string
      movement: string
      experience_level: ExperienceLevel
      training_days_per_week: number
    }

    const { data: allWorkouts } = await supabase
      .from("workouts")
      .select("status, readiness_score, week_number")
      .eq("goal_id", goal.id)

    const completed =
      allWorkouts?.filter((w) => w.status === "completed").length ?? 0
    const missed =
      allWorkouts?.filter((w) => w.status === "skipped").length ?? 0
    const total = allWorkouts?.length ?? 1
    const readinessEntries =
      allWorkouts?.filter((w) => w.readiness_score) ?? []
    const avgReadiness =
      readinessEntries.length > 0
        ? readinessEntries.reduce(
            (s, w) => s + (w.readiness_score ?? 0),
            0
          ) / readinessEntries.length
        : 70

    const weeksElapsed = workout.week_number ?? 1
    const newProbability = updateGoalProbability({
      initialProbability: goal.probability,
      completedWorkouts: completed,
      missedWorkouts: missed,
      totalWorkouts: total,
      avgCompletionPercent: avgCompletion,
      avgReadiness,
      performanceTrend: avgCompletion >= 90 ? 1 : avgCompletion >= 75 ? 0 : -1,
      weeksElapsed,
      durationWeeks: goal.duration_weeks,
    })

    const projected = projectPeakPr(
      {
        movement: goal.movement as Movement,
        currentPr: goal.current_pr,
        goalPr: goal.goal_pr,
        durationWeeks: goal.duration_weeks,
        experienceLevel: goal.experience_level,
        trainingDaysPerWeek: goal.training_days_per_week,
        unit: goal.unit as "lbs" | "kg",
      },
      weeksElapsed,
      avgCompletion / 100
    )

    await supabase
      .from("goals")
      .update({ probability: newProbability, projected_pr: projected })
      .eq("id", goal.id)

    await supabase.from("probability_snapshots").insert({
      goal_id: goal.id,
      probability: newProbability,
      projected_pr: projected,
    })

    const adaptation = adaptAfterWorkout(
      {
        ...mainPerformance,
        readinessScore: workout.readiness_score ?? undefined,
      },
      goal.unit as "lbs" | "kg"
    )

    if (adaptation.weightAdjustmentAbsolute !== 0 || adaptation.weightAdjustmentPercent !== 0) {
      const { data: futureWorkouts } = await supabase
        .from("workouts")
        .select("id")
        .eq("goal_id", goal.id)
        .eq("status", "scheduled")
        .gt("week_number", workout.week_number ?? 0)
        .limit(5)

      for (const fw of futureWorkouts ?? []) {
        const { data: exercises } = await supabase
          .from("workout_exercises")
          .select("id")
          .eq("workout_id", fw.id)

        for (const ex of exercises ?? []) {
          const { data: sets } = await supabase
            .from("workout_sets")
            .select("*")
            .eq("exercise_id", ex.id)
            .eq("is_warmup", false)

          for (const set of sets ?? []) {
            let newWeight = set.target_weight ?? 0
            if (adaptation.weightAdjustmentAbsolute) {
              newWeight += adaptation.weightAdjustmentAbsolute
            }
            if (adaptation.weightAdjustmentPercent) {
              newWeight *= 1 + adaptation.weightAdjustmentPercent
            }
            await supabase
              .from("workout_sets")
              .update({ target_weight: Math.round(newWeight / 5) * 5 })
              .eq("id", set.id)
          }
        }
      }
    }
  }

  revalidatePath("/dashboard")
  revalidatePath("/analytics")
  redirect("/dashboard")
}
