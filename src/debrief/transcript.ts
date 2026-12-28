function normalizeSpeech(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Drop a phrase that the recognizer pasted again at the end. */
export function collapseRepeatedTranscript(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return text.trim();
  }
  let changed = true;
  let current = words;
  while (changed && current.length >= 2) {
    changed = false;
    for (let size = Math.floor(current.length / 2); size >= 1; size -= 1) {
      const tail = current.slice(-size).join(' ').toLowerCase();
      const before = current.slice(-size * 2, -size).join(' ').toLowerCase();
      if (tail && tail === before) {
        current = current.slice(0, -size);
        changed = true;
        break;
      }
    }
  }
  return current.join(' ');
}

/**
 * iOS on-device recognition sends one growing hypothesis, then a final string.
 * A restarted session can repeat the same phrase. Keep one copy.
 */
export function applyRecognitionResult(current: string, next: string, isFinal: boolean): string {
  const spoken = next.trim();
  const soFar = current.trim();
  if (!spoken) {
    return soFar;
  }
  if (!soFar) {
    return collapseRepeatedTranscript(spoken);
  }
  const spokenKey = normalizeSpeech(spoken);
  const soFarKey = normalizeSpeech(soFar);
  if (spokenKey === soFarKey || spokenKey.startsWith(soFarKey) || soFarKey.startsWith(spokenKey) || spokenKey.includes(soFarKey)) {
    return collapseRepeatedTranscript(spoken.length >= soFar.length ? spoken : soFar);
  }
  if (!isFinal) {
    return collapseRepeatedTranscript(`${soFar} ${spoken}`);
  }
  return collapseRepeatedTranscript(`${soFar} ${spoken}`);
}

/** Keep words from earlier recognition sessions when iPhone starts listening again. */
export function joinSessionTranscript(sessionBase: string, sessionText: string): string {
  const base = sessionBase.trim();
  const spoken = sessionText.trim();
  if (!spoken) {
    return base;
  }
  if (!base) {
    return collapseRepeatedTranscript(spoken);
  }
  const baseKey = normalizeSpeech(base);
  const spokenKey = normalizeSpeech(spoken);
  if (spokenKey === baseKey || spokenKey.startsWith(baseKey) || spokenKey.includes(baseKey)) {
    return collapseRepeatedTranscript(spoken.length >= base.length ? spoken : base);
  }
  if (baseKey.endsWith(spokenKey)) {
    return base;
  }
  return collapseRepeatedTranscript(`${base} ${spoken}`);
}
