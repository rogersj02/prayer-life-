/**
 * verses.js
 * A small library of Bible verses (NIV) about God at work, grouped by the
 * kinds of things that happen at work, and a simple matcher that reads a
 * work event and picks a fitting verse. Everything runs on the device.
 *
 * To add a verse: add it to VERSES, then add its reference to one or more
 * themes in THEMES. To teach a theme new words, add them to its `words`
 * (a word matches anything that starts with it, e.g. "frustrat" matches
 * "frustrated" and "frustrating"; phrases with spaces match as written).
 */

/** Verse text (NIV), by reference. */
export const VERSES = {
  'John 5:17': 'In his defense Jesus said to them, “My Father is always at his work to this very day, and I too am working.”',
  'Philippians 2:13': 'for it is God who works in you to will and to act in order to fulfill his good purpose.',
  'Romans 8:28': 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
  'Ephesians 3:20–21': 'Now to him who is able to do immeasurably more than all we ask or imagine, according to his power that is at work within us, to him be glory in the church and in Christ Jesus throughout all generations, for ever and ever! Amen.',
  'Psalm 46:10': 'He says, “Be still, and know that I am God; I will be exalted among the nations, I will be exalted in the earth.”',

  'Philippians 4:19': 'And my God will meet all your needs according to the riches of his glory in Christ Jesus.',
  'Matthew 6:33': 'But seek first his kingdom and his righteousness, and all these things will be given to you as well.',
  'Deuteronomy 8:18': 'But remember the Lord your God, for it is he who gives you the ability to produce wealth, and so confirms his covenant, which he swore to your ancestors, as it is today.',
  'Psalm 127:1': 'Unless the Lord builds the house, the builders labor in vain. Unless the Lord watches over the city, the guards stand watch in vain.',
  '2 Corinthians 9:8': 'And God is able to bless you abundantly, so that in all things at all times, having all that you need, you will abound in every good work.',

  'James 1:5': 'If any of you lacks wisdom, you should ask God, who gives generously to all without finding fault, and it will be given to you.',
  'Proverbs 3:5–6': 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
  'Proverbs 16:3': 'Commit to the Lord whatever you do, and he will establish your plans.',
  'Proverbs 16:9': 'In their hearts humans plan their course, but the Lord establishes their steps.',
  'Psalm 32:8': 'I will instruct you and teach you in the way you should go; I will counsel you with my loving eye on you.',

  'Philippians 4:6–7': 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
  '1 Peter 5:7': 'Cast all your anxiety on him because he cares for you.',
  'Isaiah 26:3': 'You will keep in perfect peace those whose minds are steadfast, because they trust in you.',
  'John 14:27': 'Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.',
  'Isaiah 41:10': 'So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.',

  'Romans 12:18': 'If it is possible, as far as it depends on you, live at peace with everyone.',
  'Matthew 5:9': 'Blessed are the peacemakers, for they will be called children of God.',
  'Ephesians 4:29': 'Do not let any unwholesome talk come out of your mouths, but only what is helpful for building others up according to their needs, that it may benefit those who listen.',
  'Colossians 4:6': 'Let your conversation be always full of grace, seasoned with salt, so that you may know how to answer everyone.',
  'Proverbs 15:1': 'A gentle answer turns away wrath, but a harsh word stirs up anger.',
  'James 1:19': 'Everyone should be quick to listen, slow to speak and slow to become angry.',

  'Mark 10:45': 'For even the Son of Man did not come to be served, but to serve, and to give his life as a ransom for many.',
  'Philippians 2:3–4': 'Do nothing out of selfish ambition or vain conceit. Rather, in humility value others above yourselves, not looking to your own interests but each of you to the interests of the others.',
  '1 Peter 4:10': 'Each of you should use whatever gift you have received to serve others, as faithful stewards of God’s grace in its various forms.',
  'Galatians 6:2': 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.',

  'Colossians 3:23–24': 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters, since you know that you will receive an inheritance from the Lord as a reward. It is the Lord Christ you are serving.',
  'Ephesians 2:10': 'For we are God’s handiwork, created in Christ Jesus to do good works, which God prepared in advance for us to do.',
  'Philippians 1:6': 'being confident of this, that he who began a good work in you will carry it on to completion until the day of Christ Jesus.',
  'Psalm 90:17': 'May the favor of the Lord our God rest on us; establish the work of our hands for us— yes, establish the work of our hands.',
  '1 Corinthians 15:58': 'Therefore, my dear brothers and sisters, stand firm. Let nothing move you. Always give yourselves fully to the work of the Lord, because you know that your labor in the Lord is not in vain.',

  'Matthew 11:28': 'Come to me, all you who are weary and burdened, and I will give you rest.',
  'Psalm 127:2': 'In vain you rise early and stay up late, toiling for food to eat— for he grants sleep to those he loves.',
  'Isaiah 40:31': 'but those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.',
  'Galatians 6:9': 'Let us not become weary in doing good, for at the proper time we will reap a harvest if we do not give up.',
  'Exodus 33:14': 'The Lord replied, “My Presence will go with you, and I will give you rest.”',

  'Micah 6:8': 'He has shown you, O mortal, what is good. And what does the Lord require of you? To act justly and to love mercy and to walk humbly with your God.',
  'Proverbs 11:3': 'The integrity of the upright guides them, but the unfaithful are destroyed by their duplicity.',
  'Proverbs 10:9': 'Whoever walks in integrity walks securely, but whoever takes crooked paths will be found out.',
  'Psalm 37:5–6': 'Commit your way to the Lord; trust in him and he will do this: He will make your righteous reward shine like the dawn, your vindication like the noonday sun.',
  'Amos 5:24': 'But let justice roll on like a river, righteousness like a never-failing stream!',

  '2 Corinthians 12:9': 'My grace is sufficient for you, for my power is made perfect in weakness.',
  'Lamentations 3:22–23': 'Because of the Lord’s great love we are not consumed, for his compassions never fail. They are new every morning; great is your faithfulness.',
  'Genesis 50:20': 'You intended to harm me, but God intended it for good to accomplish what is now being done, the saving of many lives.',
  'Psalm 73:26': 'My flesh and my heart may fail, but God is the strength of my heart and my portion forever.',
  '1 John 1:9': 'If we confess our sins, he is faithful and just and will forgive us our sins and purify us from all unrighteousness.',

  'James 1:17': 'Every good and perfect gift is from above, coming down from the Father of the heavenly lights, who does not change like shifting shadows.',
  '1 Thessalonians 5:18': 'give thanks in all circumstances; for this is God’s will for you in Christ Jesus.',
  'Psalm 115:1': 'Not to us, Lord, not to us but to your name be the glory, because of your love and faithfulness.',
  '1 Corinthians 3:6–7': 'I planted the seed, Apollos watered it, but God has been making it grow. So neither the one who plants nor the one who waters is anything, but only God, who makes things grow.',
  'Psalm 118:23': 'the Lord has done this, and it is marvelous in our eyes.',

  'Isaiah 43:19': 'See, I am doing a new thing! Now it springs up; do you not perceive it? I am making a way in the wilderness and streams in the wasteland.',
  'Jeremiah 29:11': '“For I know the plans I have for you,” declares the Lord, “plans to prosper you and not to harm you, plans to give you hope and a future.”',
  'Deuteronomy 31:8': 'The Lord himself goes before you and will be with you; he will never leave you nor forsake you. Do not be afraid; do not be discouraged.',
  'Hebrews 13:8': 'Jesus Christ is the same yesterday and today and forever.',
  'Joshua 1:9': 'Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.',
};

/**
 * Themes, in priority order (earlier wins a tie). `note` is a one-line
 * reminder of how God is at work in that kind of situation.
 */
export const THEMES = [
  {
    key: 'conflict',
    label: 'a hard conversation',
    note: 'God is the great peacemaker. You can be a place of safety even when things are tense.',
    words: ['conflict', 'disagree', 'argu', 'tension', 'difficult', 'hard conversation', 'confront', 'feedback',
      'criticis', 'complain', 'angry', 'anger', 'frustrat', 'upset', 'annoy', 'defensive', 'politic', 'offend',
      'hurt', 'tense', 'clash', 'push back', 'pushback', 'escalat'],
    verses: ['Proverbs 15:1', 'James 1:19', 'Romans 12:18', 'Colossians 4:6', 'Ephesians 4:29', 'Matthew 5:9'],
  },
  {
    key: 'peace',
    label: 'pressure and worry',
    note: 'God is at work in the pressure too. His peace can hold your heart while the deadline holds your calendar.',
    words: ['stress', 'anxious', 'anxiety', 'worr', 'nervous', 'pressure', 'deadline', 'overwhelm', 'afraid', 'fear',
      'scared', 'panic', 'urgent', 'crisis', 'presentation', 'present to', 'pitch', 'audit', 'exam', 'board meeting',
      'performance review', 'dread'],
    verses: ['Philippians 4:6–7', '1 Peter 5:7', 'Isaiah 26:3', 'John 14:27', 'Isaiah 41:10'],
  },
  {
    key: 'failure',
    label: 'a mistake or setback',
    note: 'God’s grace meets you in the mistake. He can bring good out of what went wrong.',
    words: ['mistake', 'fail', 'wrong', 'missed', 'mess', 'error', 'regret', 'sorry', 'apolog', 'setback',
      'reject', 'lost', 'behind', 'blame', 'dropped the ball', 'let down', 'let them down', 'underperform'],
    verses: ['2 Corinthians 12:9', 'Lamentations 3:22–23', 'Genesis 50:20', 'Psalm 73:26', '1 John 1:9', 'Romans 8:28'],
  },
  {
    key: 'integrity',
    label: 'doing what’s right',
    note: 'God cares about what’s right. Integrity is how his justice shows up in ordinary work.',
    words: ['honest', 'integrity', 'ethic', 'fair', 'unfair', 'lie', 'lying', 'cheat', 'truth', 'transparen',
      'complian', 'cut corners', 'right thing', 'justice', 'injustice', 'credit', 'cover up', 'mislead'],
    verses: ['Micah 6:8', 'Proverbs 11:3', 'Proverbs 10:9', 'Psalm 37:5–6', 'Amos 5:24'],
  },
  {
    key: 'wisdom',
    label: 'a decision',
    note: 'God gives wisdom generously. You don’t have to see the whole road to take the next faithful step.',
    words: ['decid', 'decision', 'choose', 'choice', 'strategy', 'plan', 'direction', 'unsure', 'unclear', 'advice',
      'option', 'prioriti', 'priority', 'judgement', 'judgment', 'figure out', 'proposal', 'roadmap', 'not sure',
      'trade-off', 'tradeoff', 'which way'],
    verses: ['James 1:5', 'Proverbs 3:5–6', 'Proverbs 16:3', 'Proverbs 16:9', 'Psalm 32:8'],
  },
  {
    key: 'change',
    label: 'change and uncertainty',
    note: 'God goes ahead of you into what’s new. He doesn’t change, even when everything else does.',
    words: ['change', 'reorg', 'restructur', 'new role', 'new job', 'transition', 'merger', 'uncertain', 'unknown',
      'new manager', 'new boss', 'first day', 'leaving', 'resign', 'quit', 'relocat', 'interview', 'acquisition'],
    verses: ['Isaiah 43:19', 'Deuteronomy 31:8', 'Jeremiah 29:11', 'Hebrews 13:8', 'Joshua 1:9'],
  },
  {
    key: 'provision',
    label: 'provision and resources',
    note: 'God provides. What you need is in his hands before it’s on the spreadsheet.',
    words: ['budget', 'money', 'cost', 'pay', 'salary', 'raise', 'bonus', 'layoff', 'laid off', 'redundan',
      'job security', 'income', 'resourc', 'funding', 'revenue', 'quota', 'afford', 'hiring freeze', 'cutback',
      'cuts', 'forecast', 'numbers', 'sales'],
    verses: ['Philippians 4:19', 'Matthew 6:33', 'Deuteronomy 8:18', '2 Corinthians 9:8', 'Psalm 127:1'],
  },
  {
    key: 'rest',
    label: 'weariness',
    note: 'God works even while you rest. You are not the one holding everything up.',
    words: ['tired', 'exhaust', 'weary', 'burnout', 'burn out', 'burnt out', 'burned out', 'overtime', 'late night',
      'long day', 'rest', 'sleep', 'drained', 'too much', 'stretched', 'running on empty'],
    verses: ['Matthew 11:28', 'Psalm 127:2', 'Isaiah 40:31', 'Galatians 6:9', 'Exodus 33:14'],
  },
  {
    key: 'success',
    label: 'something good',
    note: 'This is God’s gift. Pause to notice his hand in it, and give thanks.',
    words: ['win', 'won', 'success', 'launch', 'promot', 'praise', 'celebrat', 'thank', 'grateful', 'gratitude',
      'achiev', 'milestone', 'shipped', 'finished', 'completed', 'award', 'recogni', 'good news', 'went well'],
    verses: ['1 Corinthians 3:6–7', 'James 1:17', 'Psalm 118:23', 'Psalm 115:1', '1 Thessalonians 5:18'],
  },
  {
    key: 'serving',
    label: 'leading and serving others',
    note: 'God works through people who serve. Leading well looks like making space for others.',
    words: ['team', 'lead', 'manag', '1:1', 'one on one', 'one-on-one', 'one-to-one', 'coach', 'mentor', 'hire',
      'hiring', 'onboard', 'support', 'serve', 'colleague', 'direct report', 'staff', 'customer', 'client', 'help'],
    verses: ['Mark 10:45', 'Philippians 2:3–4', '1 Peter 4:10', 'Galatians 6:2'],
  },
  {
    key: 'purpose',
    label: 'the work itself',
    note: 'Your work matters to God, and he is at work in it, and in you.',
    words: ['project', 'task', 'purpose', 'meaning', 'pointless', 'boring', 'routine', 'effort', 'career', 'calling',
      'craft', 'build', 'create', 'design', 'writ', 'code', 'report'],
    verses: ['Colossians 3:23–24', 'Ephesians 2:10', 'Psalm 90:17', '1 Corinthians 15:58', 'Philippians 1:6'],
  },
  {
    key: 'presence',
    label: 'God at work',
    note: 'God is already at work here, before you walk in.',
    words: [],
    verses: ['John 5:17', 'Philippians 2:13', 'Romans 8:28', 'Ephesians 3:20–21', 'Psalm 46:10'],
  },
];

const FALLBACK = THEMES[THEMES.length - 1];

/** Lowercase words in the text (keeps things like "1:1" and "re-org"). */
function wordsIn(text) {
  return text.toLowerCase().replace(/[’']/g, '').match(/[a-z0-9:-]+/g) || [];
}

/** The words in the text that match this keyword (e.g. "frustrat" finds "frustrated"), or null. */
function find(keyword, lowerText, tokens) {
  if (/[^a-z]/.test(keyword)) return lowerText.includes(keyword) ? keyword : null;
  return tokens.find((t) => t === keyword || (keyword.length >= 4 && t.startsWith(keyword))) || null;
}

/** Which of these keywords appear in the text? Returns the words as written in the text. */
export function findWords(keywords, text) {
  const lower = ` ${String(text || '').toLowerCase().replace(/[’']/g, '')} `;
  const tokens = wordsIn(lower);
  return [...new Set(keywords.map((w) => find(w, lower, tokens)).filter(Boolean))];
}

/**
 * Work out what a work event is mostly about.
 * Returns { theme, matched } where matched lists the words from the text that decided it.
 */
export function analyse(text) {
  const lower = ` ${String(text || '').toLowerCase().replace(/[’']/g, '')} `;
  const tokens = wordsIn(lower);
  let best = { theme: FALLBACK, matched: [] };
  for (const theme of THEMES) {
    const matched = [...new Set(theme.words.map((w) => find(w, lower, tokens)).filter(Boolean))];
    if (matched.length > best.matched.length) best = { theme, matched };
  }
  return best;
}

/** A small stable number from a string, so each event gets its own verse. */
function hash(text) {
  let h = 0;
  for (const c of String(text)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/** The verses a theme can offer: its own, then the general "God at work" ones. */
function versesFor(theme) {
  return [...new Set([...theme.verses, ...FALLBACK.verses])];
}

/** Choose a verse for an event. `seed` keeps the choice stable (use the event id). */
export function pickVerse(text, seed) {
  const { theme, matched } = analyse(text);
  const own = theme.verses;
  return { ref: own[hash(seed) % own.length], theme: theme.key, matched };
}

/** The next verse after `currentRef` for this theme (for "Show another verse"). */
export function nextVerse(themeKey, currentRef) {
  const list = versesFor(themeByKey(themeKey));
  const i = list.indexOf(currentRef);
  return list[(i + 1) % list.length];
}

export function themeByKey(key) {
  return THEMES.find((t) => t.key === key) || FALLBACK;
}

export function verseText(ref) {
  return VERSES[ref] || '';
}
