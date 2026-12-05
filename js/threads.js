/**
 * threads.js
 * Looks across everything you've written in your year (where God showed up,
 * answered prayers, prayer requests, work events, moments and evening
 * reflections) for themes that keep coming back. A theme that keeps
 * returning may be a place where God is at work, or calling you.
 *
 * It's simple word-spotting on this device, not a judgement: each thread
 * shows the entries behind it so you can see for yourself.
 * To add a theme, add it to THREADS (words work like those in verses.js).
 */

import { VERSES, findWords } from './verses.js';
import { EVENING_PROMPTS } from './content.js';
import { dayKey } from './dates.js';

/** A few extra verses (NIV) used only here. */
const MORE_VERSES = {
  'Joshua 24:15': 'But as for me and my household, we will serve the Lord.',
  '1 Thessalonians 5:11': 'Therefore encourage one another and build each other up, just as in fact you are doing.',
  'Psalm 147:3': 'He heals the brokenhearted and binds up their wounds.',
  'Hebrews 10:24': 'And let us consider how we may spur one another on toward love and good deeds,',
  'Ecclesiastes 3:11': 'He has made everything beautiful in its time. He has also set eternity in the human heart; yet no one can fathom what God has done from beginning to end.',
  '1 Peter 5:6': 'Humble yourselves, therefore, under God’s mighty hand, that he may lift you up in due time.',
  '2 Corinthians 9:7': 'Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.',
};

export function threadVerse(ref) {
  return MORE_VERSES[ref] || VERSES[ref] || '';
}

export const THREADS = [
  {
    key: 'listening', label: 'Listening and being present',
    question: 'Is God inviting you to slow down and really listen to someone?',
    verse: 'James 1:19',
    words: ['listen', 'heard', 'hear', 'attention', 'being present', 'fully present', 'patient', 'patience', 'phone', 'distract', 'interrupt',
      'question', 'asked', 'conversation', 'talk', 'understood', 'understand', 'slow down'],
  },
  {
    key: 'peace', label: 'Peacemaking',
    question: 'Where might God be asking you to bring peace, or to forgive?',
    verse: 'Matthew 5:9',
    words: ['conflict', 'argu', 'tension', 'forgiv', 'reconcil', 'apolog', 'angry', 'anger', 'short with', 'snap',
      'frustrat', 'upset', 'hurt', 'disagree', 'peace', 'calm', 'gentle'],
  },
  {
    key: 'trust', label: 'Trusting God under pressure',
    question: 'What is God teaching you about trusting him instead of carrying it alone?',
    verse: 'Philippians 4:6–7',
    words: ['anxious', 'anxiety', 'worr', 'stress', 'fear', 'afraid', 'nervous', 'pressure', 'deadline', 'overwhelm',
      'trust', 'surrender', 'let go', 'control', 'uncertain'],
  },
  {
    key: 'provision', label: 'Provision',
    question: 'How has God been providing, and how might he want you to hold it?',
    verse: 'Philippians 4:19',
    words: ['provid', 'provision', 'money', 'budget', 'bills', 'job', 'income', 'paid', 'raise', 'bonus', 'afford',
      'enough', 'resourc', 'funding'],
  },
  {
    key: 'guidance', label: 'Guidance and direction',
    question: 'Which door keeps opening, or closing? Where might God be pointing you?',
    verse: 'Proverbs 3:5–6',
    words: ['decid', 'decision', 'direction', 'guid', 'choice', 'choose', 'clarity', 'wisdom', 'door',
      'path', 'next step', 'calling', 'called', 'plan', 'opportunit'],
  },
  {
    key: 'timing', label: 'Perfect timing',
    question: 'Where have you seen God’s timing? What might he be lining up next?',
    verse: 'Ecclesiastes 3:11',
    words: ['timing', 'just when', 'right time', 'right moment', 'right person', 'exactly', 'unexpected', 'out of nowhere',
      'coincidence', 'suddenly', 'at the last minute', 'just in time', 'perfect'],
  },
  {
    key: 'serving', label: 'Serving and leading others',
    question: 'Who is God putting in front of you to serve or lead well?',
    verse: 'Mark 10:45',
    words: ['team', 'lead', 'serve', 'serving', 'help', 'mentor', 'coach', 'support', 'colleague', 'customer',
      'client', '1:1', 'one on one', 'staff', 'volunteer'],
  },
  {
    key: 'family', label: 'Family and home',
    question: 'What is God stirring in you for your family and home?',
    verse: 'Joshua 24:15',
    words: ['wife', 'boys', 'son', 'sons', 'kids', 'children', 'family', 'home', 'marriage', 'dinner', 'bedtime',
      'parent', 'dad', 'mom', 'mum', 'brother', 'sister'],
  },
  {
    key: 'encouragement', label: 'Encouragement',
    question: 'Who could you encourage the way God has encouraged you?',
    verse: '1 Thessalonians 5:11',
    words: ['encourag', 'kind word', 'kindness', 'kind', 'thank', 'grateful', 'affirm', 'appreciat', 'praise',
      'compliment', 'cheer', 'note from', 'text from'],
  },
  {
    key: 'community', label: 'Friendship and church',
    question: 'Who is God drawing you closer to?',
    verse: 'Hebrews 10:24',
    words: ['friend', 'church', 'small group', 'neighbo', 'community', 'pastor', 'bible study', 'fellowship',
      'together', 'coffee with', 'lunch with'],
  },
  {
    key: 'rest', label: 'Rest and renewal',
    question: 'Is God inviting you to rest, and to trust that he keeps working while you do?',
    verse: 'Matthew 11:28',
    words: ['tired', 'exhaust', 'weary', 'rest', 'sleep', 'sabbath', 'burnout', 'burnt out', 'drained', 'renew',
      'refresh', 'walk', 'quiet', 'be still'],
  },
  {
    key: 'healing', label: 'Healing',
    question: 'Where is God bringing healing, in you or someone near you?',
    verse: 'Psalm 147:3',
    words: ['heal', 'sick', 'ill', 'health', 'doctor', 'hospital', 'surgery', 'recover', 'pain', 'grief', 'griev',
      'loss', 'diagnos'],
  },
  {
    key: 'humility', label: 'Grace in weakness',
    question: 'Where is God meeting you in a weakness or a mistake?',
    verse: '1 Peter 5:6',
    words: ['mistake', 'fail', 'sorry', 'pride', 'proud', 'humbl', 'weak', 'wrong', 'regret', 'grace', 'forgive me'],
  },
  {
    key: 'generosity', label: 'Generosity',
    question: 'Where might God be inviting you to give?',
    verse: '2 Corinthians 9:7',
    words: ['give', 'gave', 'giving', 'generous', 'generosity', 'gift', 'donat', 'share', 'shared', 'tithe', 'offer'],
  },
  {
    key: 'integrity', label: 'Integrity',
    question: 'Where is God asking you to stand for what’s right?',
    verse: 'Micah 6:8',
    words: ['honest', 'integrity', 'truth', 'fair', 'unfair', 'justice', 'right thing', 'ethic', 'lie', 'cheat'],
  },
];

const KIND_LABELS = {
  noticed: 'God showed up',
  answered: 'Answered prayer',
  prayer: 'Prayer',
  work: 'Work',
  moment: 'Moment',
  reflection: 'Evening',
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
    for (const n of day.noticed) out.push({ date: day.date, at: n.at, kind: 'noticed', text: n.text });
    for (const w of day.work) out.push({ date: day.date, at: w.at, kind: 'work', text: [w.title, w.context].filter(Boolean).join('. ') });
    for (const m of day.moments) out.push({ date: day.date, at: m.at, kind: 'moment', text: m.text, who: m.who });
    for (const { key, label } of EVENING_PROMPTS) {
      const text = day.reflection[key].trim();
      if (text) out.push({ date: day.date, at: `${day.date}T21:00:00`, kind: 'reflection', text, prompt: label });
    }
  }
  for (const p of prayers) {
    const asked = dayKey(new Date(p.at));
    if (inRange(asked)) out.push({ date: asked, at: p.at, kind: 'prayer', text: p.text });
    if (p.answered) {
      const answered = dayKey(new Date(p.answeredAt));
      if (inRange(answered)) {
        out.push({ date: answered, at: p.answeredAt, kind: 'answered', text: p.answer ? `${p.text}: ${p.answer}` : p.text });
      }
    }
  }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)));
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
      const words = findWords(thread.words, e.text);
      if (!words.length) continue;
      hits.push({ ...e, words });
      words.forEach((w) => wordCounts.set(w, (wordCounts.get(w) || 0) + 1));
    }
    if (hits.length < min) continue;
    const weight = hits.reduce((sum, e) => sum + (e.kind === 'noticed' || e.kind === 'answered' ? 2 : 1), 0);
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
    const words = new Set((e.text.toLowerCase().replace(/[’']/g, '').match(/[a-z]{4,}/g) || [])
      .filter((w) => !STOP.has(w)));
    words.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));
  }
  return [...counts.entries()]
    .filter(([, n]) => n >= min)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}
