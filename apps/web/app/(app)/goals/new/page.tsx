import { GoalForm } from "@/components/goal-form"

export default function NewGoalPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create Goal</h1>
        <p className="text-muted-foreground">
          Define your target and receive a full training cycle
        </p>
      </div>
      <GoalForm />
    </div>
  )
}
