/**
 * Postcard hosting is undecided. This build keeps the note on the phone and
 * can hand the text to the system share sheet. It does not invent a URL.
 */
export const POSTCARD_LINK_HOST = null;

export function postcardShareText(note: string, personName: string): string {
  const trimmed = note.trim();
  return trimmed ? `A Ducky postcard for ${personName}: ${trimmed}` : `A Ducky postcard for ${personName}.`;
}
