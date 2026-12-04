/**
 * content.js
 * The words that shape the app: the prayer, the daily questions, the anchor
 * verses and the evening prompts. Edit this file to change any of the text.
 */

/** The Yielding Prayer, split into stanzas for gentle line breaks. */
export const PRAYER = {
  stanzas: [
    'God of rescue and restoration,',
    'I want to be a place of safety.',
    'I want to be the kind of person who makes space for others in such a way that it releases the melody of their lives.',
    'Come and clarify my vision, shape my heart, open my very life.',
  ],
  source: 'Yielding Prayer, Lectio 365, “Safe and Seen”',
};

/** One question per day, rotating. */
export const QUESTIONS = [
  'Does this person feel safer or more guarded after being with me?',
  'Where can I listen longer before I fix, advise or answer?',
  'Who needs space today, not a solution?',
  'Whose “melody” can I notice and name today?',
  'Where do I need God to clarify my vision?',
];

/** One anchor verse per day (NIV), rotating. */
export const VERSES = [
  {
    ref: 'James 1:19',
    text: 'Everyone should be quick to listen, slow to speak and slow to become angry.',
  },
  {
    ref: 'Proverbs 15:1',
    text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.',
  },
  {
    ref: 'Lamentations 3:22–23',
    text: 'Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.',
  },
  {
    ref: '2 Corinthians 12:9',
    text: 'My grace is sufficient for you, for my power is made perfect in weakness.',
  },
];

/** The built-in people chips. Custom names are added between these and Other. */
export const DEFAULT_PEOPLE = ['Wife', 'Boys', 'Family', 'Team', 'Friends', 'Church'];
export const OTHER_PERSON = 'Other';

/** How a moment went. Worded to describe, never to judge. */
export const MOMENT_KINDS = {
  space: { label: 'I made space', short: 'Made space' },
  guarded: { label: 'I got guarded / tried to fix', short: 'Got guarded' },
};

/** Evening reflection prompts. `key` is the storage field name. */
export const EVENING_PROMPTS = [
  { key: 'safety', label: 'Where was I a place of safety today?' },
  { key: 'closed', label: 'Where did I close a door, or rush to fix?' },
  { key: 'melody', label: 'What did I notice about someone’s melody?' },
];

export const CLOSING_LINE = 'They are new every morning.';
