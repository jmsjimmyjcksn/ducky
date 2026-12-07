export const NOTE_SENDER = 'Ducktin';

export type DailyNote = {
  title: string;
  body: string;
  path: string;
};

/**
 * At most one local note a day. Drifting comes first, then an open quest,
 * then a plain peep. Rest mode and a turned-off toggle schedule nothing.
 */
export function chooseDailyNote(input: {
  enabled: boolean;
  resting: boolean;
  drifting: { id: string; name: string } | null;
  questTitle: string | null;
  peepBody: string;
}): DailyNote | null {
  if (!input.enabled || input.resting) {
    return null;
  }
  if (input.drifting) {
    return {
      title: NOTE_SENDER,
      body: `${input.drifting.name} is drifting. One tap opens them.`,
      path: `/person/${input.drifting.id}`,
    };
  }
  if (input.questTitle) {
    return {
      title: NOTE_SENDER,
      body: input.questTitle,
      path: '/quests',
    };
  }
  return {
    title: NOTE_SENDER,
    body: input.peepBody,
    path: '/(tabs)/pond',
  };
}
