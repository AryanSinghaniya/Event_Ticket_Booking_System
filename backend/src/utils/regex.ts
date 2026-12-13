/** Escapes special regular-expression metacharacters in user-provided search text. */
export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
