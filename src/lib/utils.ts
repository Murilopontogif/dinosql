export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function generateRoomCode(): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `VALE-${num}`;
}
