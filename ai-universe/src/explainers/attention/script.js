// Attention, 90 s. Each beat is one idea: a start time, the caption on screen,
// and (in Scene.jsx) what moves. Scores are illustrative, not from a real model.
export const WORDS = ['The', 'cat', 'sat', 'because', 'it', 'was', 'tired'];
export const FOCUS = 4; // "it"
// How much attention "it" gives each word (sums to 1, "it" itself left out for clarity).
export const SCORES = [0.05, 0.62, 0.08, 0.04, 0, 0.07, 0.14];

export const script = {
  id: 'attention',
  title: 'Attention',
  planet: 'Planet LLM',
  moonNumber: 5,
  xp: 30,
  duration: 90,
  audio: null, // e.g. new URL('./narration.opus', import.meta.url).href once recorded
  note: 'Scores are illustrative',
  beats: [
    { t: 0, caption: 'A language model reads a sentence as a list of tokens: small pieces of text it can work with.' },
    { t: 10, caption: 'To understand one word, it needs to know which other words matter. Take “it”: what does “it” mean here?' },
    { t: 22, caption: '“it” sends a question to every other word: are you the thing I’m talking about?' },
    { t: 36, caption: 'Each word answers with a score. The better the match, the thicker the beam. “cat” wins by far.' },
    { t: 50, caption: 'The scores are turned into percentages that add up to 100%. That’s how much attention “it” pays to each word.' },
    { t: 62, caption: '“it” then blends in the other words’ meaning, weighted by those percentages. Now “it” carries the idea of “cat”.' },
    { t: 76, caption: 'Every word does this at the same time, in many layers. That’s attention: the core of a transformer.' },
  ],
  hotspots: [
    { id: 'why-it', number: 1, from: 10, to: 90, title: 'Why “it”?', body: 'Pronouns are a classic puzzle: the model has to work out what they point back to. Attention is how it looks back.' },
    { id: 'cat-score', number: 2, from: 36, to: 90, title: '62% on “cat”', body: '“it” gives “cat” the most attention. During training the model saw many sentences where tired things are animals, so this link scores high.' },
    { id: 'qkv', number: 3, from: 62, to: 90, title: 'Query, key, value', body: 'Inside a real model, each word makes a query (what I’m looking for), a key (what I contain) and a value (what I pass on). Score = how well a query matches a key.' },
  ],
  // Asked after the explainer. `answer` is the index of the right option.
  quiz: [
    {
      q: 'In “The cat sat because it was tired”, which word does “it” pay the most attention to?',
      options: ['The', 'cat', 'sat', 'tired'],
      answer: 1,
      why: '“cat” got 62% of the attention: it’s the thing “it” refers to.',
    },
    {
      q: 'The attention percentages one word gives to all the others add up to…',
      options: ['It depends on the sentence', '50%', '100%'],
      answer: 2,
      why: 'Scores are turned into shares of a whole, so they always add up to 100%.',
    },
    {
      q: 'After attention, what does the word “it” carry?',
      options: ['Only its own meaning', 'A blend of other words’ meaning, weighted by attention', 'The next word the model will write'],
      answer: 1,
      why: '“it” mixes in the other words’ meaning by their percentages, so it now carries the idea of “cat”.',
    },
  ],
};
