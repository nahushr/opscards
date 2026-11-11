export function formatAddressOneLine(addr: { street: string; city: string; state: string; postalCode: string }): string {
  return `${addr.street}, ${addr.city}, ${addr.state} ${addr.postalCode}`;
}

