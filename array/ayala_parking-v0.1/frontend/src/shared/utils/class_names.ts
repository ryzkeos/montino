export function class_names(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
