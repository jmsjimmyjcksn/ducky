import { dayKey } from '../game/rules';

export type MorningPerson = {
  id: string;
  name: string;
  lastContactAt: string | null;
  createdAt: string;
};

export type MorningMemory = {
  duckytinId: string;
  title: string;
  detail: string;
  source: string;
  createdAt: string;
};

export type MorningStarter = {
  duckytinId: string;
  text: string;
};

export type MorningReveal = {
  person: MorningPerson;
  warmth: string;
  gap: string;
  starter: string;
};

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function contactStamp(person: MorningPerson): number {
  if (!person.lastContactAt) {
    return 0;
  }
  const stamp = Date.parse(person.lastContactAt);
  return Number.isFinite(stamp) ? stamp : 0;
}

function daysSinceContact(person: MorningPerson, now: number): number | null {
  if (!person.lastContactAt) {
    return null;
  }
  const stamp = Date.parse(person.lastContactAt);
  if (!Number.isFinite(stamp)) {
    return null;
  }
  return Math.max(0, Math.floor((now - stamp) / 86_400_000));
}

/** People the morning screen offers first: never reached, or quiet for a few days. */
export function quietMorningPeople(people: MorningPerson[], now: number): MorningPerson[] {
  const quiet = people.filter((person) => {
    const days = daysSinceContact(person, now);
    return days === null || days >= 3;
  });
  const pool = quiet.length > 0 ? quiet : people;
  return [...pool].sort((left, right) => {
    const gap = contactStamp(left) - contactStamp(right);
    if (gap !== 0) {
      return gap;
    }
    return left.createdAt.localeCompare(right.createdAt);
  });
}

/** One person: the one gone longest without a recorded reach-out. Never a list. */
export function pickMorningPerson(people: MorningPerson[], excludeId?: string | null): MorningPerson | null {
  if (people.length === 0) {
    return null;
  }
  const pool = excludeId && people.length > 1 ? people.filter((person) => person.id !== excludeId) : people;
  return [...pool].sort((left, right) => {
    const gap = contactStamp(left) - contactStamp(right);
    if (gap !== 0) {
      return gap;
    }
    return left.createdAt.localeCompare(right.createdAt);
  })[0] ?? null;
}

export function warmthLine(person: MorningPerson, memories: MorningMemory[]): string {
  const theirs = memories
    .filter((memory) => memory.duckytinId === person.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  const thought = theirs.find((memory) => memory.source === 'thought');
  const latest = thought ?? theirs[0];
  if (latest) {
    const line = latest.detail.trim() || latest.title.trim();
    if (line) {
      return line;
    }
  }
  return `Ducky is bringing you ${firstName(person.name)}.`;
}

export function gapLine(person: MorningPerson, now: number): string {
  if (!person.lastContactAt) {
    return `You have not reached out to ${firstName(person.name)} from Ducktin yet.`;
  }
  const days = Math.max(0, Math.floor((now - Date.parse(person.lastContactAt)) / 86_400_000));
  if (days <= 0) {
    return `You reached out to ${firstName(person.name)} today.`;
  }
  if (days === 1) {
    return `It has been a day since you reached out to ${firstName(person.name)}.`;
  }
  return `It has been ${days} days since you reached out to ${firstName(person.name)}.`;
}

/** Soft morning copy from the sticker mockup. Never a countdown. */
export function morningGapLine(person: MorningPerson, now: number): string {
  if (!person.lastContactAt) {
    return "It's been a little while.";
  }
  const days = Math.max(0, Math.floor((now - Date.parse(person.lastContactAt)) / 86_400_000));
  if (days <= 0) {
    return `You reached out to ${firstName(person.name)} today.`;
  }
  return "It's been a little while.";
}

export function starterMessage(person: MorningPerson, starters: MorningStarter[], memories: MorningMemory[]): string {
  const saved = starters.find((starter) => starter.duckytinId === person.id && starter.text.trim());
  if (saved) {
    return saved.text.trim();
  }
  const latest = memories
    .filter((memory) => memory.duckytinId === person.id)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0];
  if (latest?.title.trim()) {
    return `Hey ${firstName(person.name)}, I was thinking about ${latest.title.trim()}.`;
  }
  return `Hey ${firstName(person.name)}, thinking of you.`;
}

export function buildMorningReveal(input: {
  people: MorningPerson[];
  memories: MorningMemory[];
  starters: MorningStarter[];
  now: number;
  heldPersonId?: string | null;
  heldDay?: string | null;
}): MorningReveal | null {
  const today = dayKey(new Date(input.now));
  const held =
    input.heldDay === today && input.heldPersonId
      ? input.people.find((person) => person.id === input.heldPersonId) ?? null
      : null;
  const person = held ?? pickMorningPerson(input.people);
  if (!person) {
    return null;
  }
  return {
    person,
    warmth: warmthLine(person, input.memories),
    gap: gapLine(person, input.now),
    starter: starterMessage(person, input.starters, input.memories),
  };
}

/**
 * Reply Morning stays off until Jimmy decides how a reply is known.
 * Ducktin does not read messages, so this never infers a reply.
 */
export function replyMorningReady(reply: { personId: string | null; note: string | null } | null): boolean {
  return Boolean(reply?.personId && reply.note?.trim());
}

/** Same quest cannot complete twice. Instant returns do not count as a real interval. */
export const SEND_RETURN_MIN_MS = 60_000;

export function sendReturnCounts(startedAt: string | null, now: number): boolean {
  if (!startedAt) {
    return false;
  }
  const started = Date.parse(startedAt);
  return Number.isFinite(started) && now - started >= SEND_RETURN_MIN_MS;
}
