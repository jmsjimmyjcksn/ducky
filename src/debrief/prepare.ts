import type { DebriefDraft } from '@/data/types';
import { debriefApiUrl, extractDebrief, mockExtract, type KnownPerson } from '@/debrief/extract';

export function needsDebriefDisclosure(consent: number): boolean {
  return Boolean(debriefApiUrl()) && consent === 0;
}

export async function draftFromTranscript(
  transcript: string,
  people: KnownPerson[],
  consent: number,
  selectedPersonName?: string | null,
): Promise<DebriefDraft> {
  if (!debriefApiUrl() || consent !== 1) {
    return mockExtract(transcript, people);
  }
  return extractDebrief(transcript, people, { allowNetwork: true, selectedPersonName });
}
