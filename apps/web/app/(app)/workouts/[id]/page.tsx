import { notFound, redirect } from "next/navigation"
import { Badge } from "@workspace/ui/components/badge"
import { ReadinessForm } from "@/components/readiness-form"
import { WorkoutLogForm } from "@/components/workout-log-form"
import { createClient } from "@/lib/supabase/server"

export default async function WorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: workout } = await supabase
    .from("workouts")
    .select("*, workout_exercises(*, workout_sets(*))")
    .eq("id", id)
    .single()

  if (!workout) notFound()

  const exercises = (workout.workout_exercises ?? []).sort(
    (a: { sort_order: number }, b: { sort_order: number }) =>
      a.sort_order - b.sort_order
  )

  const showReadiness =
    workout.status === "scheduled" && !workout.readiness_score
  const canLog =
    workout.status === "in_progress" ||
    (workout.readiness_score && workout.status !== "completed")

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{workout.label}</h1>
          <p className="text-muted-foreground">
            Phase: {workout.phase} · {workout.scheduled_date}
          </p>
        </div>
        <Badge variant="outline">{workout.status}</Badge>
      </div>

      {workout.status === "completed" && (
        <p className="text-muted-foreground rounded-md border p-4 text-sm">
          This workout was completed
          {workout.completed_at
            ? ` on ${new Date(workout.completed_at).toLocaleString()}`
            : ""}
          .
        </p>
      )}

      {showReadiness && <ReadinessForm workoutId={id} />}

      {workout.readiness_score && (
        <p className="text-sm">
          Readiness score:{" "}
          <span className="font-semibold">{workout.readiness_score}/100</span>
        </p>
      )}

      {canLog && workout.status !== "completed" && (
        <WorkoutLogForm
          workoutId={id}
          exercises={exercises}
          showReadiness={showReadiness}
          readinessScore={workout.readiness_score}
        />
      )}
    </div>
  )
}
