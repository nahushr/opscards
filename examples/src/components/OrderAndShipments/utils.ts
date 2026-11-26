export function formatOrderTotal(subtotal: number, tax: number, shipping: number, discount = 0): number {
  return subtotal + tax + shipping - discount;
}

export function formatCardExpiry(month: number, year: number): string {
  const m = String(month).padStart(2, "0");
  const y = String(year).slice(-2);
  return `${m}/${y}`;
}

