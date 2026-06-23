import { Badge } from "@workspace/ui/components/badge"
import { getCategoryLabel, type ConfidenceCategory } from "@workspace/coach-engine"

function getVariant(probability: number) {
  if (probability >= 80) return "success" as const
  if (probability >= 60) return "secondary" as const
  if (probability >= 40) return "warning" as const
  return "danger" as const
}

function getCategory(probability: number): ConfidenceCategory {
  if (probability >= 95) return "extremely_likely"
  if (probability >= 80) return "likely"
  if (probability >= 60) return "achievable"
  if (probability >= 40) return "aggressive"
  if (probability >= 20) return "unlikely"
  return "very_unlikely"
}

export function ProbabilityBadge({ probability }: { probability: number }) {
  return (
    <Badge variant={getVariant(probability)}>
      {probability}% · {getCategoryLabel(getCategory(probability))}
    </Badge>
  )
}
