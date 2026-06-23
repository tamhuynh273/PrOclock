import { redirect } from "next/navigation"
import { estimateCurrent1RM } from "@workspace/coach-engine"
import { AnalyticsCharts } from "@/components/analytics-charts"
import { createClient } from "@/lib/supabase/server"

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: goals } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", user.id)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(1)

  const goal = goals?.[0] ?? null

  const { data: snapshots } = goal
    ? await supabase
        .from("probability_snapshots")
        .select("*")
        .eq("goal_id", goal.id)
        .order("recorded_at")
    : { data: [] }

  let stats = {
    compliance: 0,
    avgRpe: 7,
    weeklyVolume: 12000,
    estimated1RM: goal?.current_pr ?? 0,
    completedWorkouts: 0,
  }

  if (goal) {
    const { data: workouts } = await supabase
      .from("workouts")
      .select("id, status")
      .eq("goal_id", goal.id)

    const completed = workouts?.filter((w) => w.status === "completed") ?? []
    stats.completedWorkouts = completed.length
    stats.compliance = workouts?.length
      ? Math.round((completed.length / workouts.length) * 100)
      : 0

    const workoutIds = workouts?.map((w) => w.id) ?? []
    if (workoutIds.length > 0) {
      const { data: exercises } = await supabase
        .from("workout_exercises")
        .select("id")
        .in("workout_id", workoutIds)

      const exerciseIds = exercises?.map((e) => e.id) ?? []
      if (exerciseIds.length > 0) {
        const { data: sets } = await supabase
          .from("workout_sets")
          .select("actual_weight, actual_reps, actual_rpe, is_warmup")
          .in("exercise_id", exerciseIds)
          .eq("is_warmup", false)

        const workingSets = sets ?? []
        if (workingSets.length > 0) {
          const rpeValues = workingSets
            .filter((s) => s.actual_rpe)
            .map((s) => s.actual_rpe as number)
          stats.avgRpe =
            rpeValues.reduce((a, b) => a + b, 0) / Math.max(1, rpeValues.length)

          stats.weeklyVolume = workingSets.reduce(
            (sum, s) =>
              sum + (s.actual_weight ?? 0) * (s.actual_reps ?? 0),
            0
          )

          stats.estimated1RM = workingSets.reduce(
            (max, s) => {
              const est = estimateCurrent1RM(
                s.actual_weight ?? 0,
                s.actual_reps ?? 1,
                s.actual_rpe ?? 7
              )
              return est > max ? est : max
            },
            goal.current_pr
          )
        }
      }
    }
  }

  return (
    <AnalyticsCharts
      goal={goal}
      snapshots={snapshots ?? []}
      stats={stats}
    />
  )
}
