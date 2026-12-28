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

export type ExtractRequest = {
  transcript: string;
  selectedPersonName: string | null;
  pondNames: string[];
};

export type ExtractMemory = {
  kind: LoreKind;
  title: string;
  detail: string;
  aboutDate: string | null;
};

export type ExtractQuest = {
  title: string;
  sourceLine: string;
  energyMinutes: number;
  dueAt: string | null;
};

export type ExtractResult = {
  personName: string;
  memories: ExtractMemory[];
  quests: ExtractQuest[];
  followUps: string[];
};

export const MAX_TRANSCRIPT = 4000;
export const MAX_NAME = 80;
export const MAX_POND = 50;

export const extractJsonSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['personName', 'memories', 'quests', 'followUps'],
  properties: {
    personName: { type: 'string' },
    memories: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['kind', 'title', 'detail', 'aboutDate'],
        properties: {
          kind: { type: 'string', enum: [...LORE_KINDS] },
          title: { type: 'string' },
          detail: { type: 'string' },
          aboutDate: { type: ['string', 'null'] },
        },
      },
    },
    quests: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'sourceLine', 'energyMinutes', 'dueAt'],
        properties: {
          title: { type: 'string' },
          sourceLine: { type: 'string' },
          energyMinutes: { type: 'integer' },
          dueAt: { type: ['string', 'null'] },
        },
      },
    },
    followUps: {
      type: 'array',
      items: { type: 'string' },
    },
  },
} as const;
