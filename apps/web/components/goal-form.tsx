"use client"

import { useMemo, useState } from "react"
import {
  evaluateGoalRealism,
  EXPERIENCE_LEVELS,
  MOVEMENT_LABELS,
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

const OLYMPIC_MOVEMENTS: Movement[] = [
  "snatch",
  "clean_jerk",
  "power_clean",
  "power_snatch",
]
const POWERLIFTING_MOVEMENTS: Movement[] = [
  "back_squat",
  "front_squat",
  "deadlift",
  "bench_press",
  "strict_press",
]

const DURATIONS = [3, 4, 6, 8]
const FREQUENCIES = [1, 2, 3]

const EXPERIENCE_DISPLAY: Record<
  ExperienceLevel,
  { label: string; description: string }
> = {
  beginner: {
    label: "Beginner",
    description:
      "Can perform the movement correctly and has practiced it for at least 1 month.",
  },
  novice: {
    label: "Novice",
    description:
      "Has trained regularly in the technique for at least 6 months.",
  },
  intermediate: {
    label: "Intermediate",
    description:
      "Has trained regularly in the technique for at least 2 years.",
  },
  advanced: {
    label: "Advanced",
    description:
      "Has progressed consistently in the movement for over 5 years.",
  },
  competitive: {
    label: "Elite",
    description:
      "Has dedicated 5+ years toward competing in strength sports.",
  },
}

const TOOLTIP_TEXT: Record<string, string> = {
  durationWeeks:
    "Longer cycles allow more adaptation and increase your chances of hitting your goal.",
  trainingDays:
    "More frequency generally leads to faster progress, but recovery matters too.",
  experienceLevel:
    "Select the level that best describes your history with this specific movement.",
}

function TooltipButton({
  id,
  open,
  onToggle,
}: {
  id: string
  open: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="text-muted-foreground hover:text-foreground flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-bold leading-none"
    >
      ?
    </button>
  )
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-input bg-background hover:bg-muted"
      }`}
    >
      {children}
    </button>
  )
}

export function GoalForm() {
  const [movement, setMovement] = useState<Movement>("back_squat")
  const [currentPr, setCurrentPr] = useState(225)
  const [goalPr, setGoalPr] = useState(275)
  const [durationWeeks, setDurationWeeks] = useState(8)
  const [trainingDays, setTrainingDays] = useState(3)
  const [experience, setExperience] = useState<ExperienceLevel>("intermediate")
  const [unit, setUnit] = useState<"lbs" | "kg">("lbs")
  const [openTooltip, setOpenTooltip] = useState<string | null>(null)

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

  function toggleTooltip(key: string) {
    setOpenTooltip((prev) => (prev === key ? null : key))
  }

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

          {/* Movement */}
          <div className="space-y-2">
            <Label htmlFor="movement">Movement</Label>
            <Select
              id="movement"
              name="movement"
              value={movement}
              onChange={(e) => setMovement(e.target.value as Movement)}
            >
              <optgroup label="Olympic Lifts">
                {OLYMPIC_MOVEMENTS.map((m) => (
                  <option key={m} value={m}>
                    {MOVEMENT_LABELS[m]}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Powerlifting">
                {POWERLIFTING_MOVEMENTS.map((m) => (
                  <option key={m} value={m}>
                    {MOVEMENT_LABELS[m]}
                  </option>
                ))}
              </optgroup>
            </Select>
          </div>

          {/* Units toggle — set before PR fields */}
          <div className="space-y-2">
            <Label>Units</Label>
            <input type="hidden" name="unit" value={unit} />
            <div className="flex gap-2">
              {(["lbs", "kg"] as const).map((u) => (
                <Chip key={u} active={unit === u} onClick={() => setUnit(u)}>
                  {u}
                </Chip>
              ))}
            </div>
          </div>

          {/* Current PR / Goal PR */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentPr">Current PR ({unit})</Label>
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
              <Label htmlFor="goalPr">Goal PR ({unit})</Label>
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

          {/* Training length chips */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Label>Training Length</Label>
              <TooltipButton
                id="durationWeeks"
                open={openTooltip === "durationWeeks"}
                onToggle={() => toggleTooltip("durationWeeks")}
              />
            </div>
            {openTooltip === "durationWeeks" && (
              <p className="text-muted-foreground text-xs">
                {TOOLTIP_TEXT.durationWeeks}
              </p>
            )}
            <input type="hidden" name="durationWeeks" value={durationWeeks} />
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <Chip
                  key={d}
                  active={durationWeeks === d}
                  onClick={() => setDurationWeeks(d)}
                >
                  {d} weeks
                </Chip>
              ))}
            </div>
          </div>

          {/* Days per week chips */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Label>Days / Week</Label>
              <TooltipButton
                id="trainingDays"
                open={openTooltip === "trainingDays"}
                onToggle={() => toggleTooltip("trainingDays")}
              />
            </div>
            {openTooltip === "trainingDays" && (
              <p className="text-muted-foreground text-xs">
                {TOOLTIP_TEXT.trainingDays}
              </p>
            )}
            <input type="hidden" name="trainingDaysPerWeek" value={trainingDays} />
            <div className="flex gap-2">
              {FREQUENCIES.map((f) => (
                <Chip
                  key={f}
                  active={trainingDays === f}
                  onClick={() => setTrainingDays(f)}
                >
                  {f} {f === 1 ? "day" : "days"}
                </Chip>
              ))}
            </div>
          </div>

          {/* Experience level chips */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Label>Experience Level</Label>
              <TooltipButton
                id="experienceLevel"
                open={openTooltip === "experienceLevel"}
                onToggle={() => toggleTooltip("experienceLevel")}
              />
            </div>
            {openTooltip === "experienceLevel" && (
              <p className="text-muted-foreground text-xs">
                {TOOLTIP_TEXT.experienceLevel}
              </p>
            )}
            <input type="hidden" name="experienceLevel" value={experience} />
            <div className="flex flex-wrap gap-2">
              {EXPERIENCE_LEVELS.map((l) => (
                <Chip
                  key={l}
                  active={experience === l}
                  onClick={() => setExperience(l)}
                >
                  {EXPERIENCE_DISPLAY[l].label}
                </Chip>
              ))}
            </div>
            <p className="text-muted-foreground text-xs">
              {EXPERIENCE_DISPLAY[experience].description}
            </p>
          </div>

          <hr className="border-border" />

          {/* Bodyweight */}
          <div className="space-y-2">
            <Label htmlFor="bodyweight">
              Bodyweight ({unit}) — used in goal realism calculation
            </Label>
            <Input
              id="bodyweight"
              name="bodyweight"
              type="number"
              placeholder={unit === "lbs" ? "185" : "84"}
            />
          </div>

          {/* Age + Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">Age (optional)</Label>
              <Input id="age" name="age" type="number" placeholder="28" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender (optional)</Label>
              <Select id="gender" name="gender" defaultValue="">
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non_binary">Non-binary</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="injuryLimitations">
              Injury Limitations (optional)
            </Label>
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
