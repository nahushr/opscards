export function formatOrderTotal(subtotal: number, tax: number, shipping: number, discount = 0): number {
  return subtotal + tax + shipping - discount;
}

