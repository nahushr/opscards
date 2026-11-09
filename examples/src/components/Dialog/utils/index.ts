export function createConfirmPrompt(count: number, action = "archive"): string {
  return `Are you sure you want to ${action} ${count} selected item${count === 1 ? "" : "s"}?`;
}

