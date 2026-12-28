/**
 * On-device capture of facts about a duckytin.
 * A real model can replace `captureDuckytin` later and should return the same shape.
 */

export const QUEST_FEATHERS = 20;

export const LORE_KINDS = [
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
] as const;

export type LoreKind = (typeof LORE_KINDS)[number];

export type LoreFact = {
  kind: LoreKind;
  title: string;
  detail: string;
  source: string;
  aboutDate: string | null;
};

export type QuestIdea = {
  title: string;
  sourceLine: string;
  energyMinutes: number;
  dueAt: string | null;
  feathers: number;
};

export type PersonCapture = {
  personId: string | null;
  personName: string;
  lore: LoreFact[];
  quests: QuestIdea[];
  followUps: string[];
};

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

const MONTHS: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sept: 8,
  sep: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

const FOLLOW_UPS = [
  { gap: 'birthday', question: "When's their birthday?" },
  { gap: 'together', question: 'What do they love doing together with you?' },
  { gap: 'upcoming', question: 'Anything coming up for them I should remind you about?' },
  { gap: 'touch', question: 'How do they like to keep in touch, texts, calls or hangouts?' },
] as const;

function clean(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function clip(text: string, max = 180): string {
  const value = clean(text).replace(/[.!?]+$/, '');
  return value.length > max ? `${value.slice(0, max - 1).trim()}…` : value;
}

export function normalizeKey(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function atNoon(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12));
}

function addDays(date: Date, days: number): Date {
  const next = atNoon(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function weekdayName(date: Date): string {
  const name = WEEKDAYS[date.getUTCDay()] ?? 'day';
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function nextWeekday(now: Date, target: number): Date {
  const date = atNoon(now);
  const delta = (target - date.getUTCDay() + 7) % 7;
  return addDays(date, delta);
}

function parseDate(phrase: string, now: Date): string | null {
  const text = phrase.toLowerCase();
  if (/\btomorrow\b/.test(text)) {
    return isoDay(addDays(now, 1));
  }
  if (/\btoday\b|\btonight\b/.test(text)) {
    return isoDay(atNoon(now));
  }
  if (/\bnext week\b/.test(text)) {
    return isoDay(addDays(now, 7));
  }
  for (let index = 0; index < WEEKDAYS.length; index += 1) {
    const name = WEEKDAYS[index];
    if (name && new RegExp(`\\b${name}\\b`).test(text)) {
      return isoDay(nextWeekday(now, index));
    }
  }
  const month = text.match(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept|sep|oct|nov|dec)\b\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?/,
  );
  if (!month) {
    return null;
  }
  const monthIndex = MONTHS[month[1] ?? ''];
  const day = Number(month[2]);
  if (monthIndex == null || !Number.isInteger(day) || day < 1 || day > 31) {
    return null;
  }
  const year = month[3] ? Number(month[3]) : now.getUTCFullYear();
  const date = new Date(Date.UTC(year, monthIndex, day, 12));
  if (date.getUTCMonth() !== monthIndex) {
    return null;
  }
  if (!month[3] && date.getTime() < atNoon(now).getTime() - 24 * 60 * 60 * 1000) {
    date.setUTCFullYear(year + 1);
  }
  return isoDay(date);
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name.trim() || 'them';
}

function pronoun(text: string): string {
  if (/\bshe\b|\bher\b/i.test(text)) {
    return 'she';
  }
  if (/\bhe\b|\bhim\b/i.test(text)) {
    return 'he';
  }
  return 'they';
}

function singularTreat(phrase: string): string {
  const value = clip(phrase, 80);
  return value.endsWith('s') && !value.endsWith('ss') ? value.slice(0, -1) : value;
}

function fact(kind: LoreKind, title: string, detail: string, source: string, aboutDate: string | null): LoreFact {
  return { kind, title: clip(title, 120), detail: clip(detail, 240), source, aboutDate };
}

function extractFacts(sentence: string, source: string, now: Date): LoreFact[] {
  const text = clean(sentence);
  if (!text) {
    return [];
  }
  if (isActionLine(text)) {
    return [];
  }
  const found: LoreFact[] = [];
  const dated = parseDate(text, now);
  const birthday = text.match(/\b(?:birthday|born)\b(?:\s+(?:is|on))?\s*([^.]*)/i);
  if (birthday) {
    const when = clip(birthday[1] || text, 80);
    found.push(fact('birthday', when ? `Birthday ${when}` : 'Birthday', text, source, dated));
  }
  const love = text.match(/\b(?:loves|likes|favorite|favourite)\b\s+([^.]*)/i);
  if (love?.[1]) {
    found.push(fact('like', clip(love[1], 80), text, source, null));
  }
  const hate = text.match(/\b(?:hates|dislikes|can't stand|cannot stand)\b\s+([^.]*)/i);
  if (hate?.[1]) {
    found.push(fact('dislike', clip(hate[1], 80), text, source, null));
  }
  const family = text.match(/\b(mom|mother|dad|father|sister|brother|wife|husband|partner|son|daughter|kid|kids)\b([^.]*)/i);
  if (family) {
    found.push(fact('family', clip(`${family[1]} ${family[2] ?? ''}`, 80), text, source, null));
  }
  const pet = text.match(/\b(puppy|dog|kitten|cat|pet)\b([^.]*)/i);
  if (pet) {
    found.push(fact('pet', clip(`${pet[1]} ${pet[2] ?? ''}`, 80), text, source, null));
  }
  if (/\b(interview|new job|works at|boss|school|college|class)\b/i.test(text)) {
    found.push(fact('work', clip(text, 80), text, source, /\binterview\b/i.test(text) ? dated : null));
  }
  const upcoming = /\b(coming up|next week|tomorrow|tonight)\b/i.test(text);
  const covered = found.some((item) => item.kind === 'birthday' || (item.kind === 'work' && /interview/i.test(item.detail)));
  if ((upcoming || dated) && !covered) {
    found.push(fact('event', clip(text, 80), text, source, dated));
  }
  const worry = text.match(/\b(?:worried|stress(?:ed)?|anxious)\b(?:\s+about)?\s*([^.]*)/i);
  if (worry) {
    found.push(fact('worry', clip(worry[1] || text, 80), text, source, dated));
  }
  if (/\b(got the job|promoted|won|nailed)\b/i.test(text)) {
    found.push(fact('win', clip(text, 80), text, source, dated));
  }
  if (/\binside joke\b/i.test(text)) {
    found.push(fact('joke', clip(text, 80), text, source, null));
  }
  if (/\b(texts?|calls?|hangouts?|keep in touch)\b/i.test(text)) {
    found.push(fact('preference', clip(text, 80), text, source, null));
  }
  if (found.length === 0 && text.split(' ').length > 1 && !isActionLine(text)) {
    found.push(fact('note', clip(text, 80), text, source, dated));
  }
  return found;
}

function isActionLine(text: string): boolean {
  return /\b(i need to|i should|remind me to|don't forget to|do not forget to|pick up|grab|call|text|buy|bring)\b/i.test(text);
}

function questsFor(name: string, lore: LoreFact[], sentence: string): QuestIdea[] {
  const who = firstName(name);
  const voice = pronoun(sentence);
  const quests: QuestIdea[] = [];
  for (const item of lore) {
    if (item.kind === 'work' && /interview/i.test(item.detail) && item.aboutDate) {
      const day = new Date(`${item.aboutDate}T12:00:00Z`);
      const before = addDays(day, -1);
      quests.push({
        title: `${name}'s interview is ${weekdayName(day)}, send a good-luck text ${weekdayName(before)} night`,
        sourceLine: item.detail,
        energyMinutes: 2,
        dueAt: isoDay(before),
        feathers: QUEST_FEATHERS,
      });
    } else if (item.kind === 'birthday' && item.aboutDate) {
      quests.push({
        title: `Wish ${who} a happy birthday`,
        sourceLine: item.detail,
        energyMinutes: 2,
        dueAt: item.aboutDate,
        feathers: QUEST_FEATHERS,
      });
    } else if (item.kind === 'pet') {
      const animal = item.title.toLowerCase().includes('puppy')
        ? 'puppy'
        : item.title.toLowerCase().includes('kitten')
          ? 'kitten'
          : item.title.toLowerCase().includes('cat')
            ? 'cat'
            : item.title.toLowerCase().includes('dog')
              ? 'dog'
              : 'pet';
      quests.push({
        title: `Ask ${who} how the new ${animal} is settling in`,
        sourceLine: item.detail,
        energyMinutes: 2,
        dueAt: null,
        feathers: QUEST_FEATHERS,
      });
    } else if (item.kind === 'like' && !/^(texts?|calls?|hangouts?)$/i.test(item.title.trim())) {
      quests.push({
        title: `Grab ${who} that ${singularTreat(item.title)} ${voice} loves`,
        sourceLine: item.detail,
        energyMinutes: 5,
        dueAt: null,
        feathers: QUEST_FEATHERS,
      });
    } else if (item.kind === 'worry') {
      quests.push({
        title: `Check in with ${who}`,
        sourceLine: item.detail,
        energyMinutes: 2,
        dueAt: item.aboutDate,
        feathers: QUEST_FEATHERS,
      });
    } else if (item.kind === 'event' && item.aboutDate && !lore.some((other) => other.kind === 'work' && /interview/i.test(other.detail))) {
      quests.push({
        title: `Remember ${who}'s ${item.title}`,
        sourceLine: item.detail,
        energyMinutes: 2,
        dueAt: item.aboutDate,
        feathers: QUEST_FEATHERS,
      });
    }
  }
  if (isActionLine(sentence)) {
    quests.push({
      title: clip(sentence, 120),
      sourceLine: sentence,
      energyMinutes: 2,
      dueAt: parseDate(sentence, new Date()),
      feathers: QUEST_FEATHERS,
    });
  }
  if (quests.length === 0 && lore.length > 0) {
    quests.push({
      title: `Check in with ${who}`,
      sourceLine: lore[0]?.detail ?? sentence,
      energyMinutes: 2,
      dueAt: lore.find((item) => item.aboutDate)?.aboutDate ?? null,
      feathers: QUEST_FEATHERS,
    });
  }
  return dedupeQuests(quests, []);
}

function questKey(title: string): string {
  return normalizeKey(title)
    .replace(/\b(she|he|they|her|him|them)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function dedupeQuests(incoming: QuestIdea[], existingTitles: string[]): QuestIdea[] {
  const seen = new Set(existingTitles.map((title) => questKey(title)));
  const kept: QuestIdea[] = [];
  for (const quest of incoming) {
    const key = questKey(quest.title);
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    kept.push(quest);
  }
  return kept;
}

export function mergeLore(existing: LoreFact[], incoming: LoreFact[]): LoreFact[] {
  const merged = [...existing];
  for (const factItem of incoming) {
    const key = normalizeKey(factItem.title);
    const match = merged.find((item) => {
      if (item.kind !== factItem.kind) {
        return false;
      }
      const current = normalizeKey(item.title);
      return current === key || (key.length > 3 && (current.includes(key) || key.includes(current)));
    });
    if (!match) {
      merged.push(factItem);
      continue;
    }
    if (factItem.detail.length > match.detail.length) {
      match.detail = factItem.detail;
    }
    if (!match.aboutDate && factItem.aboutDate) {
      match.aboutDate = factItem.aboutDate;
    }
    if (!match.source.includes(factItem.source)) {
      match.source = `${match.source}, ${factItem.source}`;
    }
  }
  return merged;
}

export function followUpQuestions(lore: { kind: string }[]): string[] {
  const kinds = new Set(lore.map((item) => item.kind));
  const gaps = FOLLOW_UPS.filter((item) => {
    if (item.gap === 'birthday') {
      return !kinds.has('birthday');
    }
    if (item.gap === 'together') {
      return !kinds.has('like') && !kinds.has('preference');
    }
    if (item.gap === 'upcoming') {
      return !kinds.has('event') && !kinds.has('work');
    }
    return !kinds.has('preference');
  });
  return gaps.slice(0, 3).map((item) => item.question);
}

export function pondNudge(input: {
  resting: boolean;
  askedToday: boolean;
  people: { id: string; name: string; lore: { kind: string }[] }[];
}): { personId: string; name: string; question: string } | null {
  if (input.resting || input.askedToday) {
    return null;
  }
  const thin = [...input.people].filter((person) => person.lore.length < 2).sort((a, b) => a.lore.length - b.lore.length)[0];
  if (!thin) {
    return null;
  }
  const question = followUpQuestions(thin.lore)[0] ?? `How is ${firstName(thin.name)} doing?`;
  return { personId: thin.id, name: thin.name, question };
}

function sentencesOf(text: string): string[] {
  const parts = text
    .split(/[\n.!?]+/)
    .map((part) => clean(part))
    .filter((part) => part.length > 0);
  return parts.length > 0 ? parts : [clean(text)].filter(Boolean);
}

const SKIP_NAMES = new Set([
  'she',
  'he',
  'they',
  'the',
  'her',
  'his',
  'and',
  'when',
  'i',
  'we',
  'you',
  'it',
  'this',
  'that',
  'there',
  'today',
  'tomorrow',
  'tonight',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

function titleName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return trimmed;
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

function usableName(name: string | undefined): string | null {
  if (!name) {
    return null;
  }
  const value = name.trim();
  if (value.length < 2 || SKIP_NAMES.has(value.toLowerCase())) {
    return null;
  }
  return titleName(value);
}

function subjectName(sentence: string, people: { id: string; name: string }[], fallback: string): string {
  const lower = sentence.toLowerCase();
  const known = people.find((person) => {
    const name = person.name.toLowerCase();
    const first = firstName(person.name).toLowerCase();
    return (first.length > 1 && lower.includes(first)) || lower.includes(name);
  });
  if (known) {
    return known.name;
  }
  const spoken = sentence.match(
    /\b(?:talked to|saw|met|with|about|for)\s+([A-Za-z][a-z]{1,20})\b/i,
  );
  const spokenName = usableName(spoken?.[1]);
  if (spokenName) {
    return spokenName;
  }
  const named = sentence.match(/\b([A-Za-z][a-z]{1,20})(?:'s|\s+(?:loves|likes|has|got|is|was|said)\b)/i);
  const namedPerson = usableName(named?.[1]);
  if (namedPerson) {
    return namedPerson;
  }
  const leading = sentence.match(/^([A-Z][a-z]+)\b/);
  const leadingName = usableName(leading?.[1]);
  if (leadingName) {
    return leadingName;
  }
  return fallback;
}

export function captureDuckytin(input: {
  text: string;
  source: string;
  people?: { id: string; name: string }[];
  personId?: string | null;
  personName?: string | null;
  now?: Date;
  existing?: LoreFact[];
  existingQuestTitles?: string[];
}): PersonCapture[] {
  const now = input.now ?? new Date();
  const people = input.people ?? [];
  const hinted = input.personName?.trim() ?? '';
  const text = clean(input.text);
  const buckets = new Map<string, { personId: string | null; personName: string; sentences: string[] }>();
  const put = (name: string, sentence: string) => {
    const known = people.find((person) => firstName(person.name).toLowerCase() === firstName(name).toLowerCase());
    const personName = known?.name ?? name;
    const key = personName.toLowerCase();
    const locked = hinted.length > 0 && firstName(personName).toLowerCase() === firstName(hinted).toLowerCase();
    const personId = locked ? (input.personId ?? known?.id ?? null) : (known?.id ?? null);
    const current = buckets.get(key) ?? { personId, personName, sentences: [] };
    current.sentences.push(sentence);
    buckets.set(key, current);
  };
  let running = hinted;
  for (const sentence of sentencesOf(text)) {
    const named = subjectName(sentence, people, running || 'Someone');
    const name = named === 'Someone' && running ? running : named;
    if (!running && name !== 'Someone') {
      running = name;
    }
    put(name, sentence);
  }
  if (buckets.size === 0) {
    put(hinted || 'Someone', text);
  }
  return [...buckets.values()].map((bucket) => {
    const heard = bucket.sentences.join('. ');
    const fresh = mergeLore(
      [],
      bucket.sentences.flatMap((sentence) => extractFacts(sentence, input.source, now)),
    );
    return {
      personId: bucket.personId,
      personName: bucket.personName,
      lore: fresh,
      quests: dedupeQuests(questsFor(bucket.personName, fresh, heard), input.existingQuestTitles ?? []),
      followUps: followUpQuestions(mergeLore(input.existing ?? [], fresh)),
    };
  });
}
