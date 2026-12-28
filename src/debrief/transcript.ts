/**
 * iOS on-device recognition sends one growing hypothesis, then a final string.
 * Android continuous mode can send a new segment after each final result.
 * A restarted iPhone session starts a new hypothesis, so earlier words stay
 * in `sessionBase` and the new words are appended.
 */
export function applyRecognitionResult(current: string, next: string, isFinal: boolean): string {
  const spoken = next.trim();
  const soFar = current.trim();
  if (!spoken) {
    return soFar;
  }
  if (!soFar) {
    return spoken;
  }
  if (spoken.startsWith(soFar) || soFar.startsWith(spoken) || spoken.includes(soFar)) {
    return spoken.length >= soFar.length ? spoken : soFar;
  }
  if (!isFinal) {
    return `${soFar} ${spoken}`;
  }
  return `${soFar} ${spoken}`;
}

/** Keep words from earlier recognition sessions when iPhone starts listening again. */
export function joinSessionTranscript(sessionBase: string, sessionText: string): string {
  const base = sessionBase.trim();
  const spoken = sessionText.trim();
  if (!spoken) {
    return base;
  }
  if (!base) {
    return spoken;
  }
  if (spoken.startsWith(base) || spoken.includes(base)) {
    return spoken;
  }
  if (base.endsWith(spoken)) {
    return base;
  }
  return `${base} ${spoken}`;
}
