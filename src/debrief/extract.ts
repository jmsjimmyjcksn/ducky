import type { DebriefDraft, LoreKind } from '../data/types';
import { captureDuckytin, type PersonCapture } from './capture';

export type KnownPerson = { id: string; name: string };

const LORE_KINDS: LoreKind[] = [
  'birthday',
  'like',
  'dislike',
  'family',
  'pet',
  'work',
  'event',
  'worry',
  'win',
  'joke',
  'preference',
  'note',
  'milestone',
];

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

function draftFromGroups(text: string, groups: DebriefDraft['captures']): DebriefDraft {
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

/** On-device parser. Used when the extract server is unset, declined, offline, or failing. */
export function mockExtract(transcript: string, people: KnownPerson[], now = new Date()): DebriefDraft {
  const text = transcript.trim();
  const groups = captureDuckytin({ text, source: 'debrief', people, now }).map(toCapture);
  return draftFromGroups(text, groups);
}

export function debriefApiUrl(): string {
  const value = process.env.EXPO_PUBLIC_DEBRIEF_API_URL;
  return typeof value === 'string' ? value.trim().replace(/\/$/, '') : '';
}

function matchPerson(name: string, people: KnownPerson[]): KnownPerson | null {
  const needle = name.trim().toLowerCase();
  return people.find((person) => person.name.toLowerCase() === needle || person.name.toLowerCase().startsWith(needle)) ?? null;
}

function asKind(value: unknown): LoreKind {
  return typeof value === 'string' && LORE_KINDS.includes(value as LoreKind) ? (value as LoreKind) : 'note';
}

function draftFromServer(transcript: string, people: KnownPerson[], payload: unknown): DebriefDraft | null {
  if (!payload || typeof payload !== 'object') {
    return null;
  }
  const row = payload as {
    personName?: unknown;
    memories?: unknown;
    quests?: unknown;
    followUps?: unknown;
  };
  if (typeof row.personName !== 'string' || !Array.isArray(row.memories) || !Array.isArray(row.quests)) {
    return null;
  }
  const matched = matchPerson(row.personName, people);
  const memories = row.memories.flatMap((item) => {
    if (!item || typeof item !== 'object') {
      return [];
    }
    const memory = item as { kind?: unknown; title?: unknown; detail?: unknown; aboutDate?: unknown };
    if (typeof memory.title !== 'string' || !memory.title.trim()) {
      return [];
    }
    return [
      {
        kind: asKind(memory.kind),
        title: memory.title.trim(),
        detail: typeof memory.detail === 'string' ? memory.detail : memory.title,
        source: 'debrief',
        aboutDate: typeof memory.aboutDate === 'string' ? memory.aboutDate : null,
      },
    ];
  });
  const quests = row.quests.flatMap((item) => {
    if (!item || typeof item !== 'object') {
      return [];
    }
    const quest = item as { title?: unknown; sourceLine?: unknown; energyMinutes?: unknown; dueAt?: unknown };
    if (typeof quest.title !== 'string' || !quest.title.trim()) {
      return [];
    }
    return [
      {
        title: quest.title.trim(),
        sourceLine: typeof quest.sourceLine === 'string' ? quest.sourceLine : quest.title,
        energyMinutes: typeof quest.energyMinutes === 'number' ? quest.energyMinutes : 2,
        dueAt: typeof quest.dueAt === 'string' ? quest.dueAt : null,
      },
    ];
  });
  const followUps = Array.isArray(row.followUps) ? row.followUps.filter((item): item is string => typeof item === 'string') : [];
  return draftFromGroups(transcript.trim(), [
    {
      personId: matched?.id ?? null,
      personName: matched?.name ?? (row.personName.trim() || 'Someone'),
      memories,
      quests,
      followUps,
    },
  ]);
}

/**
 * Calls the extract server when a URL is configured and the user approved the disclosure.
 * Any missing URL, decline, timeout, or bad response falls back to the on-device parser.
 */
export async function extractDebrief(
  transcript: string,
  people: KnownPerson[],
  options: { allowNetwork: boolean; selectedPersonName?: string | null; fetchImpl?: typeof fetch } = { allowNetwork: false },
): Promise<DebriefDraft> {
  const local = mockExtract(transcript, people);
  const url = debriefApiUrl();
  if (!options.allowNetwork || !url) {
    return local;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const secret = process.env.EXPO_PUBLIC_DEBRIEF_SHARED_SECRET;
    const response = await (options.fetchImpl ?? fetch)(`${url}/v1/debrief/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(typeof secret === 'string' && secret.trim() ? { Authorization: `Bearer ${secret.trim()}` } : {}),
      },
      body: JSON.stringify({
        transcript: transcript.trim(),
        selectedPersonName: options.selectedPersonName ?? null,
        pondNames: people.map((person) => person.name),
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      return local;
    }
    return draftFromServer(transcript, people, await response.json()) ?? local;
  } catch {
    return local;
  } finally {
    clearTimeout(timer);
  }
}
