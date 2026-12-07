import { contactLabel, sortQuestsByEase } from '@/game/rules';
import { chooseDailyNote, type DailyNote } from '@/notify/plan';

type Person = { id: string; name: string; lastContactAt: string | null };
type Quest = { title: string; status: string; energyMinutes: number; createdAt: string };

export function dailyNoteForFlock(input: {
  enabled: boolean;
  resting: boolean;
  people: Person[];
  quests: Quest[];
  now: number;
  peepBody: string;
}): DailyNote | null {
  const drifting = input.people.find((person) => contactLabel(person.lastContactAt, input.now).drifting) ?? null;
  const quest = sortQuestsByEase(input.quests.filter((item) => item.status === 'open'))[0];
  return chooseDailyNote({
    enabled: input.enabled,
    resting: input.resting,
    drifting,
    questTitle: quest?.title ?? null,
    peepBody: input.peepBody,
  });
}
