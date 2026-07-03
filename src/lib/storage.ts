export function isBrowser() {
  return typeof window !== "undefined";
}

export function createId(prefix: string) {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

export function nowIso() {
  return new Date().toISOString();
}
