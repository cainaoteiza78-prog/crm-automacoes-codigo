export function unique<T>(arr: T[], key: keyof T): string[] {
  return [...new Set(arr.map(item => String(item[key])).filter(Boolean))].sort();
}

