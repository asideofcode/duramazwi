/**
 * Verbs are stored as the stem (famba). Shona writes the infinitive as one word (kufamba, to walk), never ku-famba.
 */
interface HasPartOfSpeech {
  partOfSpeech?: string;
}

export const isVerbMeaning = (meaning: HasPartOfSpeech) => meaning.partOfSpeech?.toLowerCase() === "verb";

export const infinitive = (stem: string) => `ku${stem}`;

/** For titles, where people may look for either form: "kufamba (famba)", or "rinda / kurinda" if it is also another part of speech. */
export const wordWithInfinitive = (word: string, meanings: HasPartOfSpeech[]) => {
  if (!meanings.some(isVerbMeaning)) return word;
  return meanings.every(isVerbMeaning) ? `${infinitive(word)} (${word})` : `${word} / ${infinitive(word)}`;
};
