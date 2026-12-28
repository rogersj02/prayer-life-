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

/** The Suscipe, St. Ignatius's prayer of surrender. */
export const SUSCIPE = {
  stanzas: [
    'Take, Lord, and receive all my liberty, my memory, my understanding, and my entire will, all I have and call my own.',
    'You have given all to me. To you, Lord, I return it.',
    'Everything is yours; do with it what you will.',
    'Give me only your love and your grace, that is enough for me. Amen.',
  ],
  source: 'Suscipe, St. Ignatius of Loyola',
};

/** The morning prayers, taking turns one per day. */
export const PRAYERS = [PRAYER, SUSCIPE];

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
/**
 * "How did I show up?" options. `tone` sets the colour: open (I made room
 * for them), closed (I shut down or pushed), or neutral. To add one, give it
 * a new key here; old moments keep the kind they were saved with.
 */
export const MOMENT_KINDS = {
  space: { label: 'Made space', short: 'Made space', tone: 'open' },
  listened: { label: 'Listened well', short: 'Listened well', tone: 'open' },
  present: { label: 'Stayed present', short: 'Stayed present', tone: 'open' },
  encouraged: { label: 'Encouraged', short: 'Encouraged', tone: 'open' },
  prayed: { label: 'Prayed for them', short: 'Prayed for them', tone: 'open' },
  apologised: { label: 'Apologised', short: 'Apologised', tone: 'open' },
  forgave: { label: 'Forgave them', short: 'Forgave them', tone: 'open' },
  distracted: { label: 'Distracted', short: 'Distracted', tone: 'closed' },
  fix: { label: 'Rushed to fix', short: 'Rushed to fix', tone: 'closed' },
  guarded: { label: 'Got guarded', short: 'Got guarded', tone: 'closed' },
  short: { label: 'Got short', short: 'Got short', tone: 'closed' },
  frustrated: { label: 'Got mentally frustrated', short: 'Got mentally frustrated', tone: 'closed' },
  noted: { label: 'Just noting it', short: 'Noted', tone: 'neutral' },
  // Not how I showed up, but grace given to me: its own chip under the form.
  prayedfor: { label: '🙏 They prayed for me', short: '🙏 Prayed for me', tone: 'grace' },
};
/**
 * Your own "How did I show up?" choices, added in the app (store.js keeps
 * them in sync). Each is added to MOMENT_KINDS so every count and label
 * treats it like a built-in one. A removed one stays known, so past moments
 * keep it, but its chip is hidden.
 */
export const CUSTOM_KIND_PREFIX = 'c-';
export function registerKinds(list = []) {
  for (const k of list) {
    if (!k?.id?.startsWith(CUSTOM_KIND_PREFIX) || !k.label) continue;
    MOMENT_KINDS[k.id] = { label: k.label, short: k.label, tone: k.tone === 'closed' ? 'closed' : 'open', custom: true, hidden: Boolean(k.hidden) };
  }
}

/** Used when no option is chosen, or for a kind this version doesn't know. */
export const DEFAULT_KIND = 'noted';
/** "Just noting it": neutral, so it stands alone. */
export const NEUTRAL_KIND = 'noted';
/** "They prayed for me": grace given, chosen on its own (as before). */
export const GRACE_KIND = 'prayedfor';

/**
 * Tidy a list of chosen options: known keys only, no repeats, "They prayed
 * for me" alone, "Just noting it" only when nothing else is chosen.
 * Never empty: falls back to `fallback` (or DEFAULT_KIND).
 */
export function cleanKinds(list, fallback = DEFAULT_KIND) {
  let out = [...new Set((Array.isArray(list) ? list : []).map(String))].filter((k) => MOMENT_KINDS[k]);
  if (out.includes(GRACE_KIND)) out = [GRACE_KIND];
  if (out.length > 1) out = out.filter((k) => k !== NEUTRAL_KIND);
  return out.length ? out : [MOMENT_KINDS[fallback] ? fallback : DEFAULT_KIND];
}

/**
 * Every option chosen for a moment. Older moments only have `kind`; newer
 * ones also keep `kinds` (with `kind` = the first, so older app versions
 * still read them). If the two disagree, `kind` wins.
 */
export function momentKinds(m) {
  const kind = MOMENT_KINDS[m?.kind] ? m.kind : DEFAULT_KIND;
  if (Array.isArray(m?.kinds) && m.kinds[0] === kind) return cleanKinds(m.kinds, kind);
  return [kind];
}

/** Evening reflection prompts. `key` is the storage field name. */
export const EVENING_PROMPTS = [
  { key: 'safety', label: 'Where did I give safety today, and where did I find it?' },
  { key: 'closed', label: 'Where did I struggle to show God’s love today?', optional: true },
  { key: 'melody', label: 'What did I notice about someone’s melody?' },
];

/**
 * The kind of season you're in (on a season or event on the timeline). Each
 * has a muted colour (see .season-* in styles.css) and one verse to hold onto.
 */
export const SEASONS = {
  grief: { label: 'Grief and sadness', verse: 'Psalm 34:18',
    text: 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.' },
  hard: { label: 'A hard season', verse: 'Psalm 46:1',
    text: 'God is our refuge and strength, an ever-present help in trouble.' },
  waiting: { label: 'Waiting', verse: 'Psalm 27:14',
    text: 'Wait for the Lord; be strong and take heart and wait for the Lord.' },
  rest: { label: 'Rest and renewal', verse: 'Matthew 11:28',
    text: 'Come to me, all you who are weary and burdened, and I will give you rest.' },
  growth: { label: 'Growth and change', verse: 'Isaiah 43:19',
    text: 'See, I am doing a new thing! Now it springs up; do you not perceive it?' },
  joy: { label: 'Joy and celebration', verse: 'Psalm 126:3',
    text: 'The Lord has done great things for us, and we are filled with joy.' },
};

export const CLOSING_LINE = 'They are new every morning.';

/* ---------- Repentance & repair ---------- */

/** What was driving me when I went my own way. Worded to name, not to shame. */
export const DRIVERS = {
  pride: 'Pride',
  anger: 'Anger',
  fear: 'Fear',
  control: 'Needing control',
  protect: 'Protecting myself',
  impatience: 'Impatience',
  avoidance: 'Avoiding it',
  selfish: 'Putting myself first',
  tired: 'Tired or worn down',
};

/** Ways of making it right. */
export const REPAIR_ACTIONS = {
  confessed: 'Confessed it to God',
  apologised: 'Apologised',
  forgiveness: 'Asked forgiveness',
  amends: 'Made amends',
  talked: 'Talked it through',
  changed: 'Changed how I act',
};

/** Where an entry stands. */
export const REPAIR_STATUS = {
  open: 'Still open',
  repaired: 'Made right',
  god: 'Left with God',
};

export const REPENT_VERSES = {
  confess: {
    ref: '1 John 1:9',
    text: 'If we confess our sins, he is faithful and just and will forgive us our sins and purify us from all unrighteousness.',
  },
  repair: {
    ref: 'Matthew 5:24',
    text: 'First go and be reconciled to them; then come and offer your gift.',
  },
  heart: {
    ref: 'Psalm 51:10',
    text: 'Create in me a pure heart, O God, and renew a steadfast spirit within me.',
  },
  mercy: {
    ref: 'Proverbs 28:13',
    text: 'Whoever conceals their sins does not prosper, but the one who confesses and renounces them finds mercy.',
  },
};
