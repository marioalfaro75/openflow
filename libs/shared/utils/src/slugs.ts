export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function generateNumber(prefix: string, sequence: number, padLength = 7): string {
  return `${prefix}${String(sequence).padStart(padLength, '0')}`;
}
