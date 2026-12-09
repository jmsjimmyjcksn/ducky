export type FunSound = 'thud' | 'pluck' | 'pop' | 'chime' | 'whoosh';

/** No licensed sound files are in the app. Call sites stay, so a later file can play here. */
export function playFunSound(_name: FunSound): void {}
