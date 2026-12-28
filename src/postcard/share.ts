/**
 * Postcard hosting is undecided. The draft carries the rendered postcard image
 * into Messages or the share sheet. It does not invent a URL.
 */
export const POSTCARD_LINK_HOST = null;

export function postcardShareText(note: string, personName: string): string {
  const trimmed = note.trim();
  return trimmed ? `A Ducky postcard for ${personName}: ${trimmed}` : `A Ducky postcard for ${personName}.`;
}
