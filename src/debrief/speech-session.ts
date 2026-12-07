export type SpeechSession = {
  available: boolean;
  stop: () => Promise<string>;
};

export const speechUnavailable: SpeechSession = {
  available: false,
  stop: async () => '',
};
