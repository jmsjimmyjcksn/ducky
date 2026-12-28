import {
  LORE_KINDS,
  MAX_NAME,
  MAX_POND,
  MAX_TRANSCRIPT,
  type ExtractRequest,
  type ExtractResult,
  type LoreKind,
} from './schema.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function readExtractRequest(value: unknown): ExtractRequest | null {
  if (!isRecord(value)) {
    return null;
  }
  if (typeof value.transcript !== 'string') {
    return null;
  }
  const transcript = value.transcript.trim();
  if (!transcript || transcript.length > MAX_TRANSCRIPT) {
    return null;
  }
  const selected =
    value.selectedPersonName == null
      ? null
      : typeof value.selectedPersonName === 'string'
        ? clip(value.selectedPersonName, MAX_NAME) || null
        : null;
  if (value.selectedPersonName != null && typeof value.selectedPersonName !== 'string') {
    return null;
  }
  if (!Array.isArray(value.pondNames) || value.pondNames.length > MAX_POND) {
    return null;
  }
  const pondNames: string[] = [];
  for (const name of value.pondNames) {
    if (typeof name !== 'string') {
      return null;
    }
    const trimmed = clip(name, MAX_NAME);
    if (trimmed) {
      pondNames.push(trimmed);
    }
  }
  return { transcript, selectedPersonName: selected, pondNames };
}

function isKind(value: unknown): value is LoreKind {
  return typeof value === 'string' && (LORE_KINDS as readonly string[]).includes(value);
}

function dayOrNull(value: unknown): string | null {
  if (value == null) {
    return null;
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  return value;
}

export function readExtractResult(value: unknown): ExtractResult | null {
  if (!isRecord(value) || typeof value.personName !== 'string') {
    return null;
  }
  if (!Array.isArray(value.memories) || !Array.isArray(value.quests) || !Array.isArray(value.followUps)) {
    return null;
  }
  const memories = [];
  for (const item of value.memories.slice(0, 12)) {
    if (!isRecord(item) || !isKind(item.kind) || typeof item.title !== 'string' || typeof item.detail !== 'string') {
      return null;
    }
    memories.push({
      kind: item.kind,
      title: clip(item.title, 80),
      detail: clip(item.detail, 280),
      aboutDate: dayOrNull(item.aboutDate),
    });
  }
  const quests = [];
  for (const item of value.quests.slice(0, 8)) {
    if (!isRecord(item) || typeof item.title !== 'string' || typeof item.sourceLine !== 'string') {
      return null;
    }
    const minutes = typeof item.energyMinutes === 'number' ? Math.round(item.energyMinutes) : 2;
    quests.push({
      title: clip(item.title, 120),
      sourceLine: clip(item.sourceLine, 160),
      energyMinutes: Math.min(30, Math.max(1, minutes)),
      dueAt: dayOrNull(item.dueAt),
    });
  }
  const followUps = value.followUps
    .filter((item): item is string => typeof item === 'string')
    .map((item) => clip(item, 120))
    .filter(Boolean)
    .slice(0, 3);
  return {
    personName: clip(value.personName, MAX_NAME) || 'Someone',
    memories: memories.filter((item) => item.title),
    quests: quests.filter((item) => item.title),
    followUps,
  };
}

/** Drop a quest that is only a restated fact, and drop a memory that is only a task. */
export function separateThoughtsAndQuests(result: ExtractResult): ExtractResult {
  const questTitles = new Set(result.quests.map((quest) => quest.title.toLowerCase()));
  return {
    ...result,
    memories: result.memories.filter((memory) => !questTitles.has(memory.title.toLowerCase())),
    quests: result.quests.filter((quest) => quest.title.trim().length > 0),
  };
}
