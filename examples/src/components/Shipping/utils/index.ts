export function calculateDimensionalWeight(l: number, w: number, h: number, divisor = 5000): number {
  return Number(((l * w * h) / divisor).toFixed(2));
}

