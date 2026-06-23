"use client"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { logWorkout } from "@/lib/actions"

interface WorkoutSet {
  id: string
  set_number: number
  target_weight: number | null
  target_reps: number | null
  target_rpe: number | null
  is_warmup: boolean
}

interface Exercise {
  id: string
  name: string
  workout_sets: WorkoutSet[]
}

export function WorkoutLogForm({
  workoutId,
  exercises,
  showReadiness,
  readinessScore,
}: {
  workoutId: string
  exercises: Exercise[]
  showReadiness: boolean
  readinessScore: number | null
}) {
  if (showReadiness && !readinessScore) {
    return null
  }

  return (
    <form action={logWorkout.bind(null, workoutId)} className="space-y-6">
      {exercises.map((exercise) => (
        <Card key={exercise.id}>
          <CardHeader>
            <CardTitle>{exercise.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {exercise.workout_sets
              ?.sort((a, b) => a.set_number - b.set_number)
              .map((set) => (
                <div
                  key={set.id}
                  className="grid items-end gap-3 rounded-md border p-3 sm:grid-cols-5"
                >
                  <input type="hidden" name="setId" value={set.id} />
                  <input
                    type="hidden"
                    name={`warmup_${set.id}`}
                    value={String(set.is_warmup)}
                  />
                  <div>
                    <p className="text-muted-foreground text-xs">
                      Set {set.set_number}
                      {set.is_warmup ? " (warmup)" : ""}
                    </p>
                    <p className="text-sm font-medium">
                      {set.target_weight} × {set.target_reps}
                      {!set.is_warmup && set.target_rpe
                        ? ` @ RPE ${set.target_rpe}`
                        : ""}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`weight_${set.id}`}>Weight</Label>
                    <Input
                      id={`weight_${set.id}`}
                      name={`weight_${set.id}`}
                      type="number"
                      defaultValue={set.target_weight ?? ""}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor={`reps_${set.id}`}>Reps</Label>
                    <Input
                      id={`reps_${set.id}`}
                      name={`reps_${set.id}`}
                      type="number"
                      defaultValue={set.target_reps ?? ""}
                      required
                    />
                  </div>
                  {!set.is_warmup && (
                    <div className="space-y-1">
                      <Label htmlFor={`rpe_${set.id}`}>RPE</Label>
                      <Select
                        id={`rpe_${set.id}`}
                        name={`rpe_${set.id}`}
                        defaultValue={String(set.target_rpe ?? 7)}
                      >
                        {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </Select>
                    </div>
                  )}
                </div>
              ))}
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Session Notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mood">Mood</Label>
            <Input id="mood" name="mood" placeholder="Good, tired, focused..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fatigue">Fatigue (1-10)</Label>
            <Input id="fatigue" name="fatigue" type="number" min={1} max={10} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sleepQuality">Sleep Quality (1-10)</Label>
            <Input
              id="sleepQuality"
              name="sleepQuality"
              type="number"
              min={1}
              max={10}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="energyLevel">Energy (1-10)</Label>
            <Input
              id="energyLevel"
              name="energyLevel"
              type="number"
              min={1}
              max={10}
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full">
        Complete Workout
      </Button>
    </form>
  )
}
