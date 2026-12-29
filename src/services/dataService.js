import Fuse from "fuse.js";
import allMyDataRaw from "@/data/data.json";

// Process and flatten data
const allMyData = allMyDataRaw.flat();
allMyData.forEach((item) => {
  item.meanings.forEach((meaning) => {
    meaning.definitions[0].example = meaning.example;
  });
});

// Lowercase, drop accents and use straight apostrophes, so "rimí" finds "rimi" and "gen’a" finds "gen'a".
const normalise = (text) =>
  text.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’ʼ`]/g, "'").replace(/\s+/g, " ");

const isVerb = (item) => item.meanings.some((meaning) => meaning.partOfSpeech?.toLowerCase() === "verb");

// variants are other correct spellings, shown on the page. searchForms are mistakes or word pieces people may type.
const otherForms = (item) => [...(item.variants || []), ...(item.searchForms || [])];

// Create enhanced search index with verb prefixes and other spellings
const enhancedSearchData = allMyData.map((item) => ({
  ...item,
  searchTerms: [item.word, ...(isVerb(item) ? [`ku${item.word}`] : []), ...otherForms(item)],
}));

// Every form of a word -> its entries. Headwords win over other spellings, which win over ku- forms.
const formIndex = [new Map(), new Map(), new Map()];
const addForm = (level, form, item) => {
  const key = normalise(form);
  formIndex[level].set(key, [...(formIndex[level].get(key) || []), item]);
};
enhancedSearchData.forEach((item) => {
  addForm(0, item.word, item);
  otherForms(item).forEach((form) => addForm(1, form, item));
  if (isVerb(item)) addForm(2, `ku${item.word}`, item);
});
const findForm = (form) => formIndex.map((level) => level.get(form)).find(Boolean) || [];

// English side: each definition as plain text, and as separate short meanings ("to go out", "to leave")
const englishIndex = enhancedSearchData.map((item) => {
  const definitions = item.meanings.flatMap((meaning) => meaning.definitions.map((d) => normalise(d.definition)));
  return {
    item,
    text: definitions.join(" | "),
    meanings: definitions.flatMap((d) => d.split(/[;,.]/)).map((d) => d.trim().replace(/^(to be|to|a|an|the) /, "")),
  };
});

const JOINED = /^(?:pane|kune|mune|[nsywr][aeo]|ch[aeo]|zv[aeo]|dz[aeo]|rw[aeo]|hw[aeo]|kw[aeo]|tw[aeo]|pa|ku|mu|va|i)(?=.{3})/;
// The second group has "a" already joined on, as in nda-ka-famba (I walked)
const SUBJECT = /^(?:ha)?(?:ndi|chi|zvi|dzi|ti|mu|va|ri|ru|ka|tu|ku|hu|pa|nda|cha|zva|dza|rwa|twa|kwa|hwa|ta|ma|wa|ya|ra|u|a|i)(?=.{2})/;
const TENSE_OR_OBJECT = /^(?:ndi|chi|cha|zvi|dzi|nga|no|ka|zo|na|si|sa|ri|ku|mu|va|ti|ru|tu|hu|pa|i|u|a)(?=.{2})/;
const ENDINGS = [/[ei]$/, /(?:i|e)?wa$/, /(?:is|es|its|ets|idz|edz|ir|er|an|ik|ek|w)[ae]$/, /(?:is|es|ir|er)(?:w|an)[ae]$/];

const findVerb = (stem) => {
  for (const form of [stem, ...ENDINGS.filter((e) => e.test(stem)).map((e) => stem.replace(e, "a"))]) {
    const verbs = form.length > 1 ? (formIndex[0].get(form) || []).filter(isVerb) : [];
    if (verbs.length) return verbs;
  }
  return [];
};

/**
 * Take a joined-up Shona word apart to find the word inside it:
 * nemwana (and the child) -> mwana, ndakamufambisa (I made him walk) -> famba.
 */
const takeApart = (word) => {
  if (JOINED.test(word)) {
    const inside = findForm(word.replace(JOINED, ""));
    if (inside.length) return inside;
  }
  if (!SUBJECT.test(word)) return [];
  let rest = word.replace(SUBJECT, "");
  for (let step = 0; step < 5; step++) {
    const verbs = findVerb(rest);
    if (verbs.length) return verbs;
    if (!TENSE_OR_OBJECT.test(rest)) return [];
    rest = rest.replace(TENSE_OR_OBJECT, "");
  }
  return [];
};

// Fuzzy search setup with enhanced search fields
const fuse = new Fuse(enhancedSearchData, {
  keys: [
    "word", 
    "searchTerms", // Include our enhanced search terms
    "meanings.definitions.definition"
  ], 
  includeScore: true,
  threshold: 0.1, // Adjust threshold for fuzziness
});

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Best first: the word itself, then a meaning that is exactly this, then a meaning that mentions it
const findDirect = (wanted) => {
  const exact = findForm(wanted);
  const sameMeaning = englishIndex.filter((e) => e.meanings.includes(wanted)).map((e) => e.item);
  const mention = new RegExp(`(^|[^a-z'])${escapeRegExp(wanted)}($|[^a-z'])`);
  const mentioned = wanted.length > 1 ? englishIndex.filter((e) => mention.test(e.text)).map((e) => e.item) : [];
  const direct = [...exact, ...sameMeaning, ...mentioned];
  return direct.length ? direct : takeApart(wanted);
};

/**
 * Data Service
 */
const dataService = {
  /**
   * Search for words matching a query.
   * @param {string} query - The search query.
   * @returns {Array} - List of matching words.
   */
  search(query) {
    const wanted = normalise(query || "");
    if (!wanted) return [];

    const similar = fuse.search(wanted).map((result) => result.item);
    return [...new Set([...findDirect(wanted), ...similar])];
  },

  /**
   * Search split into groups for the results page. Short queries only match the
   * start of a word, so "ok" doesn't find "cook" or "smoke".
   * @param {string} query - The search query.
   * @returns {{direct: Array, startsWith: Array, similar: Array}}
   */
  searchGrouped(query) {
    const wanted = normalise(query || "");
    if (!wanted) return { direct: [], startsWith: [], similar: [] };

    const seen = new Set();
    const unseen = (items) => items.filter((item) => !seen.has(item) && seen.add(item));

    const direct = unseen(findDirect(wanted));
    if (wanted.length > 3) {
      return { direct, startsWith: [], similar: unseen(fuse.search(wanted).map((result) => result.item)) };
    }

    // "k" and "ku" would match the ku- form of every verb, so those only look at the words themselves
    const forms = (item) => (wanted.length > 2 ? item.searchTerms : [item.word, ...otherForms(item)]);
    const startsWith = unseen(
      enhancedSearchData.filter((item) => forms(item).some((form) => normalise(form).startsWith(wanted)))
    ).sort((a, b) => a.word.localeCompare(b.word));

    const startsWord = new RegExp(`(^|[^a-z'])${escapeRegExp(wanted)}`);
    const similar = wanted.length > 1
      ? unseen(englishIndex.filter((e) => startsWord.test(e.text)).map((e) => e.item))
      : [];
    return { direct, startsWith, similar };
  },

  /**
   * Get detailed data for a specific word (slug). Other spellings and ku- forms lead to the main entry.
   * @param {string} slug - The word or unique identifier.
   * @returns {Object|null} - The detailed data for the word or null if not found.
   */
  getWordDetails(slug) {
    const matches = findForm(normalise(slug));
    return matches.length > 0 ? matches : null;
  },  

  /**
   * Get all words (for index display).
   * @returns {Array} - List of all words sorted alphabetically.
   */
  getAllWords() {
    return [...new Set(enhancedSearchData.map((item) => item.word.toLowerCase()))]
      .sort((a, b) => a.localeCompare(b));
  },

  /**
   * Get a random word from the dictionary.
   * @returns {Object|null} - A random dictionary entry or null if no data.
   */
  getRandomWord() {
    if (enhancedSearchData.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * enhancedSearchData.length);
    return enhancedSearchData[randomIndex];
  },
};

export default dataService;
