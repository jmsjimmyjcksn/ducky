import type { DebriefDraft } from '@/data/types';
import { captureDuckytin, type PersonCapture } from '@/debrief/capture';

export type KnownPerson = { id: string; name: string };

function toCapture(group: PersonCapture): DebriefDraft['captures'][number] {
  return {
    personId: group.personId,
    personName: group.personName,
    memories: group.lore.map((item) => ({
      kind: item.kind,
      title: item.title,
      detail: item.detail,
      source: item.source,
      aboutDate: item.aboutDate,
    })),
    quests: group.quests.map((quest) => ({
      title: quest.title,
      sourceLine: quest.sourceLine,
      energyMinutes: quest.energyMinutes,
      dueAt: quest.dueAt,
    })),
    followUps: group.followUps,
  };
}

/**
 * On-device stand-in for the Debrief extractor. No network and no provider key.
 *
 * A real model plugs in here. Replace the `captureDuckytin` call with a model
 * that returns the same lore, quests, and follow-up questions. Keep
 * `captureDuckytin` as the fallback when the model is offline or still unapproved.
 */
export function mockExtract(transcript: string, people: KnownPerson[], now = new Date()): DebriefDraft {
  const text = transcript.trim();
  const groups = captureDuckytin({ text, source: 'debrief', people, now }).map(toCapture);
  const primary = [...groups].sort((a, b) => b.memories.length - a.memories.length)[0];
  const quest = primary?.quests[0];
  return {
    transcript: text,
    personId: primary?.personId ?? null,
    personName: primary?.personName ?? 'Someone',
    memories: primary?.memories ?? [],
    quests: primary?.quests ?? [],
    followUps: primary?.followUps ?? [],
    questTitle: quest?.title ?? '',
    questSource: quest?.sourceLine ?? text.slice(0, 80),
    energyMinutes: quest?.energyMinutes ?? 2,
    captures: groups,
  };
}
