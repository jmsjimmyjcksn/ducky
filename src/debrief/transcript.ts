/**
 * iOS on-device recognition sends one growing hypothesis, then a final string.
 * Android continuous mode can send a new segment after each final result.
 */
export function applyRecognitionResult(current: string, next: string, isFinal: boolean): string {
  const spoken = next.trim();
  const soFar = current.trim();
  if (!spoken) {
    return soFar;
  }
  if (!isFinal || !soFar) {
    return spoken;
  }
  if (spoken.startsWith(soFar) || soFar.startsWith(spoken)) {
    return spoken.length >= soFar.length ? spoken : soFar;
  }
  return `${soFar} ${spoken}`;
}
