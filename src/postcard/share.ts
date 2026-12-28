/**
 * Postcard hosting is undecided. The draft carries the rendered postcard image
 * into Messages or the share sheet. It does not invent a URL.
 */
export const POSTCARD_LINK_HOST = null;

export function postcardShareText(note: string, personName: string): string {
  const name = personName.trim() || 'friend';
  const trimmed = note.trim();
  return trimmed ? `Hey ${name}, Ducky sent you a postcard: ${trimmed}` : `Hey ${name}, Ducky sent you a postcard.`;
}
