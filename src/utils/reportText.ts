/** Text to paste into the county form or read out on the phone. In English, because county staff read it. */
export function reportText(problem: string, location: string, details: string): string {
  return [`Problem: ${problem}`, `Location: ${location.trim()}`, details.trim() && `Details: ${details.trim()}`]
    .filter(Boolean)
    .join('\n');
}
