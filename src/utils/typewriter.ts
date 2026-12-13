// Pure step logic for the prologue's nickname typewriter: type a word letter by letter,
// pause so it can be read, delete it, then move on to the next word and loop.

export type TypewriterPhase = 'typing' | 'pausing' | 'deleting';

export interface TypewriterState {
  text: string;
  phase: TypewriterPhase;
  index: number;
}

export const TYPE_DELAY_MS = 150;
export const PAUSE_DELAY_MS = 3000;
export const DELETE_DELAY_MS = 75;

/** Given the current state, return the next one and how long to wait before showing it. */
export function nextTypewriterStep(
  state: TypewriterState,
  words: readonly string[]
): { next: TypewriterState; delay: number } {
  const word = words[state.index] ?? '';

  switch (state.phase) {
    case 'typing':
      if (state.text.length < word.length) {
        return { next: { ...state, text: word.slice(0, state.text.length + 1) }, delay: TYPE_DELAY_MS };
      }
      return { next: { ...state, phase: 'pausing' }, delay: 0 };

    case 'pausing':
      return { next: { ...state, phase: 'deleting' }, delay: PAUSE_DELAY_MS };

    case 'deleting':
      if (state.text.length > 0) {
        return { next: { ...state, text: state.text.slice(0, -1) }, delay: DELETE_DELAY_MS };
      }
      return {
        next: { text: '', phase: 'typing', index: (state.index + 1) % words.length },
        delay: 0,
      };
  }
}
