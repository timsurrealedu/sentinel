export function maskSecret(value: string): string {
  if (!value) return "********";
  const visibleStart = value.length >= 12 ? 4 : 2;
  const visibleEnd = value.length >= 16 ? 2 : 0;
  return `${value.slice(0, visibleStart)}${"*".repeat(Math.max(8, value.length - visibleStart - visibleEnd))}${visibleEnd ? value.slice(-visibleEnd) : ""}`;
}
