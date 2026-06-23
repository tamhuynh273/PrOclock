"use client"

import { useMemo, useState } from "react"
import {
  evaluateGoalRealism,
  EXPERIENCE_LABELS,
  EXPERIENCE_LEVELS,
  MOVEMENT_LABELS,
  MOVEMENTS,
  type ExperienceLevel,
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
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { Progress } from "@workspace/ui/components/progress"
import { createGoal } from "@/lib/actions"
import { ProbabilityBadge } from "@/components/probability-badge"

const DURATIONS = [3, 4, 5, 6]
const FREQUENCIES = [1, 2, 3]

export function GoalForm() {
  const [movement, setMovement] = useState<Movement>("back_squat")
  const [currentPr, setCurrentPr] = useState(225)
  const [goalPr, setGoalPr] = useState(275)
  const [durationWeeks, setDurationWeeks] = useState(12)
  const [trainingDays, setTrainingDays] = useState(4)
  const [experience, setExperience] = useState<ExperienceLevel>("intermediate")
  const [unit, setUnit] = useState<"lbs" | "kg">("lbs")

  const realism = useMemo(
    () =>
      evaluateGoalRealism({
        movement,
        currentPr,
        goalPr,
        durationWeeks,
        trainingDaysPerWeek: trainingDays,
        experienceLevel: experience,
        unit,
      }),
    [movement, currentPr, goalPr, durationWeeks, trainingDays, experience, unit]
  )

  return (
    <form action={createGoal} className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Create Training Goal</CardTitle>
          <CardDescription>
            Set your target lift and training parameters. The coach engine
            evaluates realism in real time.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="movement">Movement</Label>
            <Select
              id="movement"
              name="movement"
              value={movement}
              onChange={(e) => setMovement(e.target.value as Movement)}
            >
              {MOVEMENTS.map((m) => (
                <option key={m} value={m}>
                  {MOVEMENT_LABELS[m]}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentPr">Current PR</Label>
              <Input
                id="currentPr"
                name="currentPr"
                type="number"
                value={currentPr}
                onChange={(e) => setCurrentPr(Number(e.target.value))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="goalPr">Goal PR</Label>
              <Input
                id="goalPr"
                name="goalPr"
                type="number"
                value={goalPr}
                onChange={(e) => setGoalPr(Number(e.target.value))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="durationWeeks">Training Length</Label>
              <Select
                id="durationWeeks"
                name="durationWeeks"
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value))}
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} weeks
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="trainingDaysPerWeek">Days / Week</Label>
              <Select
                id="trainingDaysPerWeek"
                name="trainingDaysPerWeek"
                value={trainingDays}
                onChange={(e) => setTrainingDays(Number(e.target.value))}
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f} days
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience</Label>
              <Select
                id="experienceLevel"
                name="experienceLevel"
                value={experience}
                onChange={(e) =>
                  setExperience(e.target.value as ExperienceLevel)
                }
              >
                {EXPERIENCE_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {EXPERIENCE_LABELS[l]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Units</Label>
              <Select
                id="unit"
                name="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as "lbs" | "kg")}
              >
                <option value="lbs">lbs</option>
                <option value="kg">kg</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">Age (optional)</Label>
              <Input id="age" name="age" type="number" placeholder="28" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bodyweight">Bodyweight (optional)</Label>
              <Input
                id="bodyweight"
                name="bodyweight"
                type="number"
                placeholder="185"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="injuryLimitations">Injury Limitations (optional)</Label>
            <Textarea
              id="injuryLimitations"
              name="injuryLimitations"
              placeholder="e.g. avoid heavy overhead work"
              rows={2}
            />
          </div>

          <Button type="submit" className="w-full">
            Generate Training Cycle
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Goal Realism</CardTitle>
          <CardDescription>
            Live probability estimate before you commit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold">{realism.probability}%</span>
            <ProbabilityBadge probability={realism.probability} />
          </div>
          <Progress value={realism.probability} />
          <p className="text-muted-foreground text-sm">{realism.reason}</p>
          {realism.suggestions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium">Suggestions</p>
              <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                {realism.suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </form>
  )
}
