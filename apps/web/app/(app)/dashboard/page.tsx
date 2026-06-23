import Link from "next/link"
import { redirect } from "next/navigation"
import {
  MOVEMENT_LABELS,
  type Movement,
} from "@workspace/coach-engine"
import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Progress } from "@workspace/ui/components/progress"
import { ProbabilityBadge } from "@/components/probability-badge"
import { createClient } from "@/lib/supabase/server"

export default async function DashboardPage() {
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

  const goal = goals?.[0]

  if (!goal) {
    return (
      <div className="flex flex-col items-center gap-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Welcome to PrOclock</h1>
        <p className="text-muted-foreground max-w-md">
          Create your first strength goal to receive a personalized training
          cycle with adaptive programming.
        </p>
        <Button asChild>
          <Link href="/goals/new">Create Your First Goal</Link>
        </Button>
      </div>
    )
  }

  const { data: nextWorkout } = await supabase
    .from("workouts")
    .select("*, workout_exercises(*, workout_sets(*))")
    .eq("goal_id", goal.id)
    .in("status", ["scheduled", "in_progress"])
    .order("week_number")
    .order("day_number")
    .limit(1)
    .single()

  const { data: recentWorkouts } = await supabase
    .from("workouts")
    .select("*")
    .eq("goal_id", goal.id)
    .eq("status", "completed")
    .order("completed_at", { ascending: false })
    .limit(5)

  const { data: allWorkouts } = await supabase
    .from("workouts")
    .select("status")
    .eq("goal_id", goal.id)

  const completed =
    allWorkouts?.filter((w) => w.status === "completed").length ?? 0
  const total = allWorkouts?.length ?? 1
  const compliance = Math.round((completed / total) * 100)

  const { data: snapshots } = await supabase
    .from("probability_snapshots")
    .select("*")
    .eq("goal_id", goal.id)
    .order("recorded_at")
    .limit(10)

  const movementLabel =
    MOVEMENT_LABELS[goal.movement as Movement] ?? goal.movement

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Your personalized strength coaching overview
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Current Goal</CardDescription>
            <CardTitle className="text-lg">{movementLabel}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {goal.current_pr} → {goal.goal_pr} {goal.unit}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Success Probability</CardDescription>
          </CardHeader>
          <CardContent>
            <ProbabilityBadge probability={goal.probability} />
            <Progress value={goal.probability} className="mt-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Projected PR</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {goal.projected_pr ?? goal.current_pr} {goal.unit}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Compliance</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{compliance}%</p>
            <p className="text-muted-foreground text-sm">
              {completed} of {total} workouts
            </p>
          </CardContent>
        </Card>
      </div>

      {nextWorkout && (
        <Card>
          <CardHeader>
            <CardTitle>Next Workout</CardTitle>
            <CardDescription>{nextWorkout.label}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4 text-sm">
              Phase: {nextWorkout.phase} · Scheduled:{" "}
              {nextWorkout.scheduled_date}
            </p>
            <Button asChild>
              <Link href={`/workouts/${nextWorkout.id}`}>Start Workout</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Workouts</CardTitle>
          </CardHeader>
          <CardContent>
            {recentWorkouts && recentWorkouts.length > 0 ? (
              <ul className="space-y-2">
                {recentWorkouts.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <span>{w.label}</span>
                    <span className="text-muted-foreground">
                      {w.completed_at
                        ? new Date(w.completed_at).toLocaleDateString()
                        : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">
                No completed workouts yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Probability Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {snapshots && snapshots.length > 0 ? (
              <ul className="space-y-2">
                {snapshots.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {new Date(s.recorded_at).toLocaleDateString()}
                    </span>
                    <span className="font-medium">{s.probability}%</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground text-sm">No data yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
