// Version 1 content: one planet (LLMs) with six moons, in learning order.
// Each moon's status (explored / next / locked) comes from saved progress: see App.jsx.
export const planetLLM = {
  id: 'llm',
  name: 'LLMs',
  moons: [
    { id: 'what-is-ai', name: 'What is AI?', length: '60 s', blurb: 'A machine that learns patterns from examples instead of following hand-written rules.' },
    { id: 'neural-networks', name: 'Neural networks', length: '90 s', blurb: 'Layers of tiny calculators whose connections get stronger or weaker as they learn.' },
    { id: 'tokens', name: 'Tokens', length: '60 s', blurb: 'How text is chopped into pieces a model can count and compare.' },
    { id: 'embeddings', name: 'Embeddings', length: '90 s', blurb: 'Words become points in space, and similar meanings sit close together.' },
    { id: 'attention', name: 'Attention', length: '90 s', blurb: 'How a model decides which words matter to each other.' },
    { id: 'chatbots', name: 'How chatbots write answers', short: 'Chatbots', length: '120 s', blurb: 'Predicting the next token, one at a time, until the answer is done.' },
  ],
};

export const lockedPlanets = [
  { id: 'image-ai', name: 'Image AI', color: '#E08A12', position: [4.2, 5.2, -9] },
  { id: 'agents', name: 'Agents', color: '#5B4AE0', position: [-4.4, -5.6, -7] },
];
