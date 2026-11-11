export function getChangeTone(change: number): "positive" | "negative" | "neutral" {
  if (change > 0) return "positive";
  if (change < 0) return "negative";
  return "neutral";
}

