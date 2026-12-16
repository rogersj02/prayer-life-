/**
 * threads.js
 * Looks across everything you've written in your year (where God showed up,
 * answered prayers, prayer requests, work events, moments and evening
 * reflections) for themes that keep coming back. A theme that keeps
 * returning may be a place where God is at work, or calling you.
 *
 * It's simple word-spotting on this device, not a judgement: each thread
 * shows the entries behind it so you can see for yourself.
 * The areas follow the four parts of the book "Leaving a Legacy" (see PARTS).
 * To add an area, add it to THREADS (words work like those in verses.js).
 */

import { VERSES, findWords } from './verses.js';
import { EVENING_PROMPTS, SEASONS, VERSES as DAY_VERSES, momentKinds } from './content.js';
import { addDays, dayKey, dayNumber } from './dates.js';

/** Extra verses (NIV) used only here, many of them the anchor verses of "Leaving a Legacy". */
const MORE_VERSES = {
  'Isaiah 6:8': 'Then I heard the voice of the Lord saying, “Whom shall I send? And who will go for us?” And I said, “Here am I. Send me!”',
  'Psalm 24:1': 'The earth is the Lord’s, and everything in it, the world, and all who live in it;',
  'Psalm 90:12': 'Teach us to number our days, that we may gain a heart of wisdom.',
  'Luke 16:10': 'Whoever can be trusted with very little can also be trusted with much, and whoever is dishonest with very little will also be dishonest with much.',
  'Matthew 25:21': 'His master replied, ‘Well done, good and faithful servant! You have been faithful with a few things; I will put you in charge of many things. Come and share your master’s happiness!’',
  'Philippians 4:11': 'I am not saying this because I am in need, for I have learned to be content whatever the circumstances.',
  'James 4:14–15': 'Why, you do not even know what will happen tomorrow. What is your life? You are a mist that appears for a little while and then vanishes. Instead, you ought to say, “If it is the Lord’s will, we will live and do this or that.”',
  'Zechariah 4:10': 'Who dares despise the day of small things, since the seven eyes of the Lord that range throughout the earth will rejoice when they see the chosen capstone in the hand of Zerubbabel?',
  'Proverbs 9:9': 'Instruct the wise and they will be wiser still; teach the righteous and they will add to their learning.',
  'Genesis 12:1': 'The Lord had said to Abram, “Go from your country, your people and your father’s household to the land I will show you.”',
  'Matthew 6:21': 'For where your treasure is, there your heart will be also.',
  'Ephesians 5:15–16': 'Be very careful, then, how you live—not as unwise but as wise, making the most of every opportunity, because the days are evil.',
  'Matthew 5:16': 'In the same way, let your light shine before others, that they may see your good deeds and glorify your Father in heaven.',
  'Deuteronomy 6:5–7': 'Love the Lord your God with all your heart and with all your soul and with all your strength. These commandments that I give you today are to be on your hearts. Impress them on your children. Talk about them when you sit at home and when you walk along the road, when you lie down and when you get up.',
  'Proverbs 27:17': 'As iron sharpens iron, so one person sharpens another.',
  'Galatians 6:10': 'Therefore, as we have opportunity, let us do good to all people, especially to those who belong to the family of believers.',
  'Proverbs 22:1': 'A good name is more desirable than great riches; to be esteemed is better than silver or gold.',
  'Mark 10:43–44': 'Not so with you. Instead, whoever wants to become great among you must be your servant, and whoever wants to be first must be slave of all.',
  'Revelation 12:11': 'They triumphed over him by the blood of the Lamb and by the word of their testimony; they did not love their lives so much as to shrink from death.',
  'Psalm 78:4': 'We will not hide them from their descendants; we will tell the next generation the praiseworthy deeds of the Lord, his power, and the wonders he has done.',
  'Romans 12:13': 'Share with the Lord’s people who are in need. Practice hospitality.',
  'Romans 12:15': 'Rejoice with those who rejoice; mourn with those who mourn.',
  'James 5:16': 'Therefore confess your sins to each other and pray for each other so that you may be healed. The prayer of a righteous person is powerful and effective.',
  'Psalm 71:18': 'Even when I am old and gray, do not forsake me, my God, till I declare your power to the next generation, your mighty acts to all who are to come.',
  'Ecclesiastes 4:9–10': 'Two are better than one, because they have a good return for their labor: If either of them falls down, one can help the other up. But pity anyone who falls and has no one to help them up.',
  'John 15:5': 'I am the vine; you are the branches. If you remain in me and I in you, you will bear much fruit; apart from me you can do nothing.',
  '2 Timothy 4:7': 'I have fought the good fight, I have finished the race, I have kept the faith.',
  'Hebrews 12:1–2': 'Therefore, since we are surrounded by such a great cloud of witnesses, let us throw off everything that hinders and the sin that so easily entangles. And let us run with perseverance the race marked out for us, fixing our eyes on Jesus, the pioneer and perfecter of faith. For the joy set before him he endured the cross, scorning its shame, and sat down at the right hand of the throne of God.',
  'Colossians 3:2': 'Set your minds on things above, not on earthly things.',
  'Acts 20:35': 'In everything I did, I showed you that by this kind of hard work we must help the weak, remembering the words the Lord Jesus himself said: ‘It is more blessed to give than to receive.’',
  '1 Corinthians 3:12–13': 'If anyone builds on this foundation using gold, silver, costly stones, wood, hay or straw, their work will be shown for what it is, because the Day will bring it to light. It will be revealed with fire, and the fire will test the quality of each person’s work.',
  'Hebrews 11:1': 'Now faith is confidence in what we hope for and assurance about what we do not see.',
  'Numbers 6:24–25': 'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you;',
  'Psalm 103:2': 'Praise the Lord, my soul, and forget not all his benefits—',
  'Ephesians 4:32': 'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.',
  'Nehemiah 8:10': 'Nehemiah said, “Go and enjoy choice food and sweet drinks, and send some to those who have nothing prepared. This day is holy to our Lord. Do not grieve, for the joy of the Lord is your strength.”',
  'Romans 15:13': 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.',
  'Revelation 21:4': 'He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain, for the old order of things has passed away.',
  'Joshua 24:15': 'But as for me and my household, we will serve the Lord.',
  '1 Thessalonians 5:11': 'Therefore encourage one another and build each other up, just as in fact you are doing.',
  'Psalm 147:3': 'He heals the brokenhearted and binds up their wounds.',
  'Hebrews 10:24–25': 'And let us consider how we may spur one another on toward love and good deeds, not giving up meeting together, as some are in the habit of doing, but encouraging one another—and all the more as you see the Day approaching.',
  'Ecclesiastes 3:11': 'He has made everything beautiful in its time. He has also set eternity in the human heart; yet no one can fathom what God has done from beginning to end.',
  '1 Peter 5:6': 'Humble yourselves, therefore, under God’s mighty hand, that he may lift you up in due time.',
  'Deuteronomy 6:6–7': 'These commandments that I give you today are to be on your hearts. Impress them on your children. Talk about them when you sit at home and when you walk along the road, when you lie down and when you get up.',
  '2 Corinthians 9:7': 'Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.',
};

export function threadVerse(ref) {
  return MORE_VERSES[ref] || VERSES[ref] || '';
}

/** Every verse the app knows, as [{ ref, text }], for finding one to stay with. */
export function libraryVerses() {
  const all = new Map();
  for (const [ref, text] of [...Object.entries(VERSES), ...Object.entries(MORE_VERSES)]) all.set(ref, text);
  for (const v of DAY_VERSES) if (!all.has(v.ref)) all.set(v.ref, v.text);
  for (const s of Object.values(SEASONS)) if (!all.has(s.verse)) all.set(s.verse, s.text);
  return [...all.entries()].map(([ref, text]) => ({ ref, text }));
}

/** The book's four parts, used to group the areas. */
export const PARTS = [
  { key: 'foundation', label: 'The foundation of a lasting legacy' },
  { key: 'everyday', label: 'Building a legacy every day' },
  { key: 'multiplying', label: 'Multiplying your legacy' },
  { key: 'enduring', label: 'Leaving a legacy that endures' },
  { key: 'signs', label: 'More signs of God at work' },
];

/**
 * Areas of life to watch for, drawn from the chapters of "Leaving a Legacy"
 * (its anchor verses come first in each list), plus a few signs of God at work.
 */
export const THREADS = [
  /* ---- Part one: the foundation ---- */
  {
    key: 'invitation', part: 'foundation', label: 'The invitation',
    question: 'What might God be inviting you into, and what would it look like to say “Here am I”?',
    verses: ['Isaiah 6:8', 'Ephesians 2:10'],
    words: ['calling', 'called to', 'invite', 'invitation', 'send me', 'purpose', 'mission', 'nudge', 'prompting',
      'stirr', 'tug', 'sense god', 'sensed god', 'felt led', 'led to'],
  },
  {
    key: 'stewardship', part: 'foundation', label: 'It’s all his',
    question: 'What has God entrusted to you that he’s asking you to handle faithfully?',
    verses: ['Psalm 24:1', 'Luke 16:10', 'Matthew 25:21'],
    words: ['steward', 'responsib', 'entrust', 'trusted with', 'faithful', 'belongs', 'possession', 'ownership',
      'look after', 'take care of'],
  },
  {
    key: 'time', part: 'foundation', label: 'The gift of today',
    question: 'How is God asking you to spend the days you’ve been given?',
    verses: ['Psalm 90:12', 'Ephesians 5:15–16', 'James 4:14–15'],
    words: ['time', 'busy', 'schedule', 'calendar', 'hurry', 'rush', 'tomorrow', 'future', 'birthday', 'getting older',
      'days are', 'make the most', 'wasted', 'present moment', 'this season'],
  },
  {
    key: 'matters', part: 'foundation', label: 'What really matters',
    question: 'What are you treasuring, and is it what really matters?',
    verses: ['Matthew 6:21', 'Philippians 4:11', 'Matthew 6:33'],
    words: ['success', 'ambition', 'achiev', 'content', 'enough', 'compar', 'envy', 'status', 'treasure', 'matters',
      'priorit', 'open hands', 'let go', 'hold loosely', 'more stuff'],
  },
  {
    key: 'trust', part: 'foundation', label: 'Learning to trust',
    question: 'What is God teaching you about trusting him instead of carrying it alone?',
    verses: ['Proverbs 3:5–6', 'Philippians 4:6–7', 'Isaiah 26:3', '1 Peter 5:7'],
    words: ['trust', 'anxious', 'anxiety', 'worr', 'stress', 'fear', 'afraid', 'nervous', 'pressure', 'overwhelm',
      'surrender', 'control', 'uncertain', 'unknown'],
  },
  {
    key: 'obey', part: 'foundation', label: 'The courage to obey',
    question: 'Is there a step God is asking you to take, even before you see the whole road?',
    verses: ['Genesis 12:1', 'Joshua 1:9', 'Isaiah 41:10'],
    words: ['obey', 'obedien', 'courage', 'brave', 'step out', 'step of faith', 'risk', 'leap', 'scary', 'hard step',
      'said yes', 'say yes', 'decid', 'decision', 'direction', 'next step'],
  },
  {
    key: 'small', part: 'foundation', label: 'Small things and a teachable heart',
    question: 'What small faithfulness, or lesson, is God using right now?',
    verses: ['Zechariah 4:10', 'Proverbs 9:9', 'Luke 16:10'],
    words: ['small', 'little thing', 'simple', 'ordinary', 'learn', 'lesson', 'teachable', 'taught me', 'feedback',
      'correct', 'humbl', 'mistake', 'grow'],
  },

  /* ---- Part two: every day ---- */
  {
    key: 'words', part: 'everyday', label: 'Your words',
    question: 'Where is God shaping how you speak, and how you listen?',
    verses: ['Ephesians 4:29', 'Proverbs 15:1', 'James 1:19', 'Colossians 4:6'],
    words: ['words', 'said', 'speak', 'spoke', 'tone', 'snap', 'gossip', 'complain', 'listen', 'conversation',
      'talk', 'sharp', 'short with', 'interrupt', 'harsh', 'gentle answer'],
  },
  {
    key: 'influence', part: 'everyday', label: 'Your influence and testimony',
    question: 'Who is watching how you live, and what are they seeing of God?',
    verses: ['Matthew 5:16', 'Proverbs 22:1', 'Revelation 12:11'],
    words: ['influence', 'example', 'witness', 'testimony', 'reputation', 'good name', 'noticed', 'watching',
      'light', 'shine', 'shared my faith', 'asked about my faith', 'integrity', 'honest'],
  },
  {
    key: 'work', part: 'everyday', label: 'Your work',
    question: 'How is God at work in your work, and how could you work for him there?',
    verses: ['Colossians 3:23–24', 'Psalm 90:17', 'Ephesians 2:10'],
    words: ['work', 'job', 'project', 'meeting', 'office', 'boss', 'manager', 'client', 'customer', 'deadline',
      'colleague', 'career', 'presentation', 'proposal'],
  },
  {
    key: 'family', part: 'everyday', label: 'Your family',
    question: 'What is God stirring in you for your family and home?',
    verses: ['Deuteronomy 6:5–7', 'Joshua 24:15', 'Psalm 127:1'],
    words: ['wife', 'boys', 'son', 'sons', 'kids', 'children', 'family', 'home', 'marriage', 'dinner', 'bedtime',
      'parent', 'dad', 'mom', 'mum', 'brother', 'sister'],
  },
  {
    key: 'friendship', part: 'everyday', label: 'Your friendships',
    question: 'Who is God using to sharpen you, and who could you sharpen?',
    verses: ['Proverbs 27:17', 'Ecclesiastes 4:9–10', 'Hebrews 10:24–25'],
    words: ['friend', 'church', 'small group', 'neighbo', 'community', 'pastor', 'bible study', 'fellowship',
      'together', 'coffee with', 'lunch with', 'brothers', 'accountab'],
  },
  {
    key: 'gifts', part: 'everyday', label: 'Your gifts and opportunities',
    question: 'What gift or open door is God putting in front of you to use for others?',
    verses: ['1 Peter 4:10', 'Galatians 6:10', 'Ephesians 2:10'],
    words: ['gift', 'gifted', 'talent', 'skill', 'strength', 'opportunit', 'open door', 'door opened', 'chance to',
      'volunteer', 'use my', 'good at'],
  },
  {
    key: 'finances', part: 'everyday', label: 'Tithing and giving money',
    question: 'Where is God inviting you to give, with your tithe and your money?',
    verses: ['2 Corinthians 9:7', 'Acts 20:35', 'Philippians 4:19', 'Matthew 6:33'],
    /* Only tithes and gifts of money: plain "gave" or "give" (time, a hug, a talk) doesn't count here. */
    words: ['tith', 'donat', 'first fruits', 'firstfruits', 'the offering', 'an offering', 'offering plate',
      'gave money', 'give money', 'giving money', 'gave $', 'give $', 'gave some money', 'gave them money',
      'gave him money', 'gave her money', 'sent money', 'money to church', 'money to the church',
      'gave to the church', 'give to the church', 'giving to the church', 'gave to church', 'give to church',
      'charity', 'charitable', 'sponsor', 'pledge', 'gave financially', 'give financially', 'giving financially',
      'financial gift', 'financially support', 'support financially', 'cheque', 'check to', 'venmo', 'zelle'],
  },
  {
    key: 'leadership', part: 'everyday', label: 'Your leadership',
    question: 'Who is God putting in front of you to serve by leading well?',
    verses: ['Mark 10:43–44', 'Mark 10:45', 'Philippians 2:3–4'],
    words: ['lead', 'leader', 'team', 'manag', '1:1', 'one on one', 'direct report', 'staff', 'hire', 'hiring',
      'serve', 'serving', 'servant'],
  },

  /* ---- Part three: multiplying ---- */
  {
    key: 'people', part: 'multiplying', label: 'Investing in people',
    question: 'Who is God asking you to invest in, mentor, or pass something on to?',
    verses: ['Philippians 2:3–4', 'Psalm 71:18', 'Psalm 78:4'],
    words: ['mentor', 'invest', 'disciple', 'coach', 'younger', 'next generation', 'pour into', 'poured into',
      'develop', 'pass on', 'passing on', 'baton', 'apprentice', 'teach'],
  },
  {
    key: 'encouragement', part: 'multiplying', label: 'Encouragement and presence',
    question: 'Who could you encourage, or simply be with, the way God has been with you?',
    verses: ['Hebrews 10:24–25', '1 Thessalonians 5:11', 'Romans 12:15'],
    words: ['encourag', 'kind word', 'kindness', 'affirm', 'appreciat', 'cheer', 'being present', 'listened',
      'sat with', 'comfort', 'mourn', 'celebrated with', 'showed up for', 'checked in'],
  },
  {
    key: 'hospitality', part: 'multiplying', label: 'Hospitality',
    question: 'Who could you welcome to your table?',
    verses: ['Romans 12:13'],
    words: ['hospitality', 'hosted', 'hosting', 'guests', 'invited them', 'had them over', 'our home', 'welcome',
      'table', 'stay with us', 'meal for', 'cooked for'],
  },
  {
    key: 'prayer', part: 'multiplying', label: 'Praying for others and sharing your story',
    question: 'Who is God putting on your heart to pray for, or to tell what he has done?',
    verses: ['James 5:16', 'Psalm 71:18', 'Psalm 78:4'],
    words: ['prayed for', 'pray for', 'praying for', 'prayed with', 'intercede', 'my story', 'testimony',
      'told them', 'told him', 'told her', 'shared what god'],
  },
  {
    key: 'fruitful', part: 'multiplying', label: 'Remaining fruitful, finishing well',
    question: 'What is God asking you to keep going in, staying close to him?',
    verses: ['John 15:5', '2 Timothy 4:7', 'Hebrews 12:1–2', 'Philippians 1:6'],
    words: ['fruit', 'abide', 'remain', 'persever', 'endure', 'keep going', 'finish', 'race', 'give up', 'long haul',
      'still kicking', 'stay close', 'faithful'],
  },

  /* ---- Part four: what endures ---- */
  {
    key: 'heaven', part: 'enduring', label: 'Heaven in view',
    question: 'What are you building that will last?',
    verses: ['Colossians 3:2', '1 Corinthians 3:12–13', 'Hebrews 11:1', 'Revelation 21:4'],
    words: ['heaven', 'eternal', 'eternity', 'forever', 'will last', 'remain', 'legacy', 'death', 'died', 'funeral',
      'grief', 'griev', 'what lasts'],
  },
  {
    key: 'blessing', part: 'enduring', label: 'Blessing future generations',
    question: 'What blessing would you like to pass on to those who come after you?',
    verses: ['Numbers 6:24–25', 'Psalm 78:4', 'Deuteronomy 6:5–7'],
    words: ['bless', 'blessing', 'grandchild', 'grandkid', 'heritage', 'legacy', 'generation', 'pass on',
      'their future', 'when they grow up'],
  },
  {
    key: 'gratitude', part: 'enduring', label: 'Gratitude',
    question: 'What has God done that you don’t want to forget?',
    verses: ['Psalm 103:2', '1 Thessalonians 5:18', 'James 1:17'],
    words: ['thank', 'grateful', 'gratitude', 'blessed', 'praise', 'appreciat', 'remember what'],
  },
  {
    key: 'forgiveness', part: 'enduring', label: 'Forgiveness',
    question: 'Where might God be asking you to forgive, or to make peace?',
    verses: ['Ephesians 4:32', 'Matthew 5:9', 'Romans 12:18'],
    words: ['forgiv', 'reconcil', 'apolog', 'sorry', 'grudge', 'resent', 'bitter', 'hurt', 'conflict', 'argu',
      'angry', 'anger', 'tension', 'frustrat', 'upset', 'make peace'],
  },
  {
    key: 'joy', part: 'enduring', label: 'Joy',
    question: 'Where is God giving you joy, and strength through it?',
    verses: ['Nehemiah 8:10', 'Romans 15:13'],
    words: ['joy', 'happy', 'laugh', 'delight', 'fun', 'celebrat', 'glad', 'smile', 'went well', 'good news'],
  },
  {
    key: 'hope', part: 'enduring', label: 'Hope',
    question: 'What is God giving you hope for?',
    verses: ['Romans 15:13', 'Jeremiah 29:11', 'Isaiah 43:19'],
    words: ['hope', 'hopeful', 'discourag', 'despair', 'waiting', 'longing', 'new thing', 'new season', 'look forward'],
  },

  /* ---- Signs of God at work ---- */
  {
    key: 'timing', part: 'signs', label: 'Perfect timing',
    question: 'Where have you seen God’s timing? What might he be lining up next?',
    verses: ['Ecclesiastes 3:11', 'Romans 8:28', 'Genesis 50:20', 'Psalm 118:23'],
    words: ['timing', 'just when', 'right time', 'right moment', 'right person', 'exactly', 'unexpected',
      'out of nowhere', 'coincidence', 'suddenly', 'at the last minute', 'just in time', 'perfect'],
  },
  {
    key: 'healing', part: 'signs', label: 'Healing',
    question: 'Where is God bringing healing, in you or someone near you?',
    verses: ['Psalm 147:3', 'Psalm 73:26', 'Isaiah 41:10', '2 Corinthians 12:9'],
    words: ['heal', 'sick', 'ill', 'health', 'doctor', 'hospital', 'surgery', 'recover', 'pain', 'diagnos', 'scan'],
  },
  {
    key: 'rest', part: 'signs', label: 'Rest and renewal',
    question: 'Is God inviting you to rest, and to trust that he keeps working while you do?',
    verses: ['Matthew 11:28', 'Exodus 33:14', 'Psalm 127:2', 'Isaiah 40:31', 'Psalm 46:10'],
    words: ['tired', 'exhaust', 'weary', 'rest', 'sleep', 'sabbath', 'burnout', 'burnt out', 'drained', 'renew',
      'refresh', 'walk', 'quiet', 'be still'],
  },
];

const KIND_LABELS = {
  noticed: 'God showed up',
  entry: 'Journal',
  page: 'Handwritten page',
  answered: 'Answered prayer',
  prayer: 'Prayer',
  work: 'Work',
  moment: 'Moment',
  reflection: 'Evening',
  repent: 'Repentance & repair',
};
export function kindLabel(kind) {
  return KIND_LABELS[kind] || '';
}

/**
 * Everything written between `start` and `end` (day keys, inclusive), as
 * [{ date, kind, text }], oldest first.
 */
export function collectEntries(days, prayers, start, end) {
  const out = [];
  const inRange = (d) => d >= start && d <= end;
  for (const day of days) {
    if (!inRange(day.date)) continue;
    for (const pg of day.pages) {
      if (pg.text.trim()) out.push({ id: pg.id, date: day.date, at: pg.at, kind: 'page', text: pg.text });
    }
    for (const r of day.repents || []) {
      const text = [r.text, r.led && `It led to: ${r.led}`, r.repair?.text && `How I made it right: ${r.repair.text}`,
        r.repair?.grace && `Where I saw grace: ${r.repair.grace}`].filter(Boolean).join('\n');
      const plain = [r.text, r.led, r.repair?.text, r.repair?.grace].filter(Boolean).join('\n'); // without the labels
      out.push({ id: r.id, date: day.date, at: r.at, kind: 'repent', text, plain, who: r.who, status: r.status, drivers: r.drivers });
    }
    for (const j of day.entries) {
      if (j.text.trim()) out.push({ id: j.id, date: day.date, at: j.at, kind: 'entry', text: j.text });
    }
    for (const n of day.noticed) out.push({ id: n.id, date: day.date, at: n.at, kind: 'noticed', text: n.text });
    for (const w of day.work) out.push({ id: w.id, date: day.date, at: w.at, kind: 'work', text: [w.title, w.context].filter(Boolean).join('. ') });
    for (const m of day.moments) out.push({ id: m.id, date: day.date, at: m.at, kind: 'moment', text: [m.text, m.note].filter(Boolean).join('. '), who: m.who, showedUp: m.kind, showedUpAll: momentKinds(m) });
    for (const { key, label } of EVENING_PROMPTS) {
      const text = day.reflection[key].trim();
      if (text) out.push({ id: `${day.date}:${key}`, date: day.date, at: `${day.date}T21:00:00`, kind: 'reflection', text, prompt: label });
    }
  }
  for (const p of prayers) {
    const asked = dayKey(new Date(p.at));
    if (inRange(asked)) out.push({ id: p.id, date: asked, at: p.at, kind: 'prayer', text: p.text });
    if (p.answered) {
      const answered = dayKey(new Date(p.answeredAt));
      if (inRange(answered)) {
        out.push({ id: `${p.id}:answered`, date: answered, at: p.answeredAt, kind: 'answered', text: p.answer ? `${p.text}: ${p.answer}` : p.text });
      }
    }
  }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/** The keys of the areas a piece of writing touches most (a fallback clue for choosing its verse). */
export function topicKeys(text, max = 2) {
  return THREADS
    .map((t) => ({ key: t.key, n: findWords(t.words, text).length }))
    .filter((t) => t.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((t) => t.key);
}

/** The one or two themes a single piece of writing touches, as labels (most words matched first). */
export function topicsOf(text, max = 2) {
  return THREADS
    .map((t) => ({ label: t.label, n: findWords(t.words, text).length }))
    .filter((t) => t.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, max)
    .map((t) => t.label);
}

/**
 * Themes that come up in at least `min` entries, most frequent first.
 * Each: { ...thread, entries: [{...entry, words}], words: [most used words], first, last }.
 * Entries about God showing up and answered prayers count double: they're
 * the clearest signs of where God is at work.
 */
export function findThreads(entries, min = 2) {
  const found = [];
  for (const thread of THREADS) {
    const hits = [];
    const wordCounts = new Map();
    for (const e of entries) {
      const words = findWords(thread.words, e.plain ?? e.text);
      if (!words.length) continue;
      hits.push({ ...e, words });
      words.forEach((w) => wordCounts.set(w, (wordCounts.get(w) || 0) + 1));
    }
    if (hits.length < min) continue;
    const weight = hits.reduce((sum, e) => sum + (e.kind === 'noticed' || e.kind === 'answered' || e.showedUp === 'prayedfor' ? 2 : 1), 0);
    found.push({
      ...thread,
      entries: hits,
      weight,
      words: [...wordCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([w]) => w),
      first: hits[0].date,
      last: hits[hits.length - 1].date,
    });
  }
  return found.sort((a, b) => b.weight - a.weight || b.last.localeCompare(a.last));
}

const STOP = new Set(`about above after again against along also always among another anything around because been
before being below between both came cant come could didnt does doesnt doing done dont down during each even every
from gave gets getting give going gone good got great had hadnt has have having hed hes her here hers herself him
himself his how into its itself just keep kept know last less like little long look made make many maybe more most
much must myself need never next nothing now off often once only other ought our ours ourselves out over own really
right said same saw say says see seem seemed should shouldnt since some something still such sure take than that
thats the their theirs them themselves then there theres these they theyre thing things think this those though
through thus today together too took toward under until upon very want wanted was wasnt way week well went were
werent what when where whether which while who whom whose why will with without wont would wouldnt yes yesterday yet
you youd your youre yours yourself day days time times felt feel feeling lot bit able back even put let lets
tomorrow morning evening night first one two three them got get`.split(/\s+/));

/**
 * Words (4+ letters) that turn up in at least `min` separate entries,
 * most frequent first: a plain view of what keeps coming up.
 */
export function recurringWords(entries, min = 3, limit = 12) {
  const counts = new Map();
  for (const e of entries) {
    const words = new Set(((e.plain ?? e.text).toLowerCase().replace(/[’']/g, '').match(/[a-z]{4,}/g) || [])
      .filter((w) => !STOP.has(w)));
    words.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= min)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

/**
 * A verse for this morning, following where God has been moving.
 * Looks at your "God showed up" notes and answered prayers from the last
 * 60 days (else everything you wrote in the last 30), takes the strongest
 * threads, and rotates through them and their verses day by day.
 * Returns { ref, text, thread, entry } (thread and entry are null when
 * there's nothing to follow yet: then it's a verse about God at work).
 */
export function morningVerse(days, prayers, today = dayKey()) {
  const n = dayNumber(today);
  const signs = collectEntries(days, prayers, addDays(today, -60), today)
    .filter((e) => e.kind === 'noticed' || e.kind === 'answered');
  let threads = findThreads(signs, 1);
  if (!threads.length) threads = findThreads(collectEntries(days, prayers, addDays(today, -30), today), 2);

  if (!threads.length) {
    const general = ['John 5:17', 'Philippians 2:13', 'Romans 8:28', 'Ephesians 3:20–21', 'Psalm 46:10'];
    const ref = general[n % general.length];
    return { ref, text: threadVerse(ref), thread: null, entry: null };
  }
  const top = threads.slice(0, 3);
  const thread = top[n % top.length];
  const ref = thread.verses[Math.floor(n / top.length) % thread.verses.length];
  const entry = thread.entries[thread.entries.length - 1];
  return { ref, text: threadVerse(ref), thread, entry };
}
