import type { DebriefDraft, MemoryKind } from '@/data/types';
import { strings } from '@/content/strings';

export type KnownPerson = { id: string; name: string };

/**
 * Local stand-in for the approved Debrief extractor.
 * No network call and no provider key. Swap this function for a real one later.
 */
export function mockExtract(transcript: string, people: KnownPerson[]): DebriefDraft {
  const text = transcript.trim();
  const match = people.find((person) => {
    const first = person.name.split(' ')[0]?.toLowerCase() ?? '';
    return first.length > 1 && text.toLowerCase().includes(first);
  });
  const guessed = text.split(/\s+/).find((word) => word.length > 1) ?? 'Someone';
  const cleaned = guessed.replace(/[^a-zA-Z]/g, '');
  const personName = match?.name ?? (cleaned || 'Someone');
  const sentence = text || 'A moment worth keeping';
  const kind: MemoryKind = /trip|camp|visit|going/i.test(text) ? 'milestone' : /like|love|order|coffee|food/i.test(text) ? 'preference' : 'family';
  return {
    transcript: text,
    personId: match?.id ?? null,
    personName,
    memories: [{ kind, title: sentence.slice(0, 80), detail: sentence }],
    questTitle: strings.followUp(personName),
    questSource: sentence.slice(0, 80),
    energyMinutes: 2,
  };
}
