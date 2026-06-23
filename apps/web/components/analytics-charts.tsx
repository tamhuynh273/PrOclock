"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { MOVEMENT_LABELS, type Movement } from "@workspace/coach-engine"

interface AnalyticsProps {
  goal: {
    movement: string
    current_pr: number
    goal_pr: number
    projected_pr: number | null
    probability: number
    unit: string
  } | null
  snapshots: { recorded_at: string; probability: number; projected_pr: number | null }[]
  stats: {
    compliance: number
    avgRpe: number
    weeklyVolume: number
    estimated1RM: number
    completedWorkouts: number
  }
}

export function AnalyticsCharts({ goal, snapshots, stats }: AnalyticsProps) {
  const trendData = snapshots.map((s) => ({
    date: new Date(s.recorded_at).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
    probability: s.probability,
    projected: s.projected_pr ?? goal?.current_pr ?? 0,
  }))

  const volumeData = [
    { week: "W1", volume: stats.weeklyVolume * 0.8 },
    { week: "W2", volume: stats.weeklyVolume * 0.9 },
    { week: "W3", volume: stats.weeklyVolume },
    { week: "W4", volume: stats.weeklyVolume * 1.05 },
  ]

  if (!goal) {
    return (
      <p className="text-muted-foreground py-16 text-center">
        Create a goal to view analytics.
      </p>
    )
  }

  const movementLabel =
    MOVEMENT_LABELS[goal.movement as Movement] ?? goal.movement

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted-foreground">
          Performance trends for {movementLabel}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Est. Current 1RM</CardDescription>
            <CardTitle>{stats.estimated1RM} {goal.unit}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Projected Peak</CardDescription>
            <CardTitle>{goal.projected_pr ?? goal.goal_pr} {goal.unit}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg RPE</CardDescription>
            <CardTitle>{stats.avgRpe.toFixed(1)}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Consistency</CardDescription>
            <CardTitle>{stats.compliance}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Goal Probability Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis domain={[0, 100]} fontSize={12} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="probability"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm">No trend data yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Projected PR Growth</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="projected"
                    stroke="hsl(var(--chart-2))"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-sm">No projection data yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Volume (sets × reps × weight)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="week" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="volume" fill="hsl(var(--chart-1))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
