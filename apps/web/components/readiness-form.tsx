"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { submitReadiness } from "@/lib/actions"

export function ReadinessForm({ workoutId }: { workoutId: string }) {
  const router = useRouter()
  const [result, setResult] = useState<{
    score: number
    recommendation: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    const res = await submitReadiness(workoutId, formData)
    setResult(res)
    setLoading(false)
    router.refresh()
  }

  if (result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Readiness: {result.score}/100</CardTitle>
          <CardDescription>{result.recommendation}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">Proceed to log your workout below.</p>
        </CardContent>
      </Card>
    )
  }

  const fields = [
    { name: "energy", label: "Energy (1-10)" },
    { name: "motivation", label: "Motivation (1-10)" },
    { name: "sleep", label: "Sleep (1-10)" },
    { name: "soreness", label: "Soreness (1-10)" },
    { name: "stress", label: "Stress (1-10)" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pre-Workout Readiness</CardTitle>
        <CardDescription>
          Rate how you feel before starting today&apos;s session
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ name, label }) => (
              <div key={name} className="space-y-2">
                <Label htmlFor={name}>{label}</Label>
                <Select id={name} name={name} defaultValue="7" required>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </div>
            ))}
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Calculating..." : "Calculate Readiness"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
