/**
 * A sentence that is told word by word (D-67). In the text `^` before a word brings in the next thing
 * of the picture, and `*word*` is a word to remember; a term of two words has both between stars.
 */
export interface CaptionWord {
  readonly text: string;
  readonly key: boolean;
  readonly cue: boolean;
  /** How long this word stands before the next one comes, in ms. */
  readonly pause: number;
}

const WORD_MS = 230;
const COMMA_MS = 380;
const SENTENCE_MS = 600;

export function captionOf(say: string): readonly CaptionWord[] {
  // A number and its unit are read, and stay on one line, together
  return say.split(/ (?!kg\b)/).map((marked) => {
    const text = marked.replace(/[\^*]/g, "");
    return {
      text,
      key: marked.includes("*"),
      cue: marked.includes("^"),
      pause: /[.!?]”?$/.test(text) ? SENTENCE_MS : /[,:]$/.test(text) ? COMMA_MS : WORD_MS,
    };
  });
}
