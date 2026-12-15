/**
 * dwell-content.js — the words for "Stay with a verse".
 * STEPS: a path of seven days through one verse, each with its own way in.
 * Shorter stays use some of the steps (PLANS). After the last step you can
 * keep going; the extra days use AGAIN.
 * BOOKS: a few lines of background on each book, so you can hear the verse
 * as its first readers did. Traditional authorship is given where scholars
 * differ. Edit freely.
 */

export const STEPS = [
  {
    key: 'read', title: 'Read it slowly',
    lead: 'Read it three times, slowly, out loud if you can. Don’t study it yet. Just let it land.',
    prompts: ['What word or phrase catches you?', 'Why do you think that one stands out today?'],
  },
  {
    key: 'context', title: 'Hear it where it was first said',
    lead: 'Every verse was first a letter, a song or a story for real people. Read the whole chapter around it, then read the background below.',
    prompts: ['What was happening for the people who first heard this?', 'What were they afraid of, or hoping for?', 'Does that change how the verse sounds?'],
    context: true,
  },
  {
    key: 'words', title: 'Word by word',
    lead: 'Pick two or three words and slow right down on each. Then put the whole verse in your own words.',
    prompts: ['What does each word you picked mean here?', 'Write the verse in your own words.'],
  },
  {
    key: 'god', title: 'What it shows about God',
    lead: 'Before asking what to do, ask who God is here.',
    prompts: ['What does this verse show about who God is and what he is like?', 'What does it show about us?'],
  },
  {
    key: 'me', title: 'Where it meets my life',
    lead: 'What was the writer trying to say? Now hold it next to your own days. Below are some things you wrote that come close to it.',
    prompts: ['What is God saying through the writer, to you, right now?', 'Where in your life does this land?'],
    journal: true,
  },
  {
    key: 'pray', title: 'Pray it back',
    lead: 'Turn the verse into a prayer, in your own words. Thank him for what’s true, and ask for what you need.',
    prompts: ['Write your prayer.', 'Where do you need to trust what it says?'],
  },
  {
    key: 'live', title: 'Carry it',
    lead: 'Say it from memory if you can (try the “first letters” view). Look back over what you’ve written this week.',
    prompts: ['What have you learned?', 'What will you carry from here?'],
    last: true,
  },
];

/** Which steps a shorter stay uses (indexes into STEPS). */
export const PLANS = {
  3: [0, 4, 6],
  5: [0, 1, 3, 4, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
};

/** The days after the plan, for staying longer. */
export const AGAIN = {
  key: 'again', title: 'Read it again',
  lead: 'Same verse, new day. Read it slowly once more.',
  prompts: ['What do you notice today that you didn’t before?', 'What is God saying now?'],
};

/**
 * The step for day n (0-based) of a stay of `length` days. A stay made
 * longer ("stay another day") keeps its plan, adds "Read it again" days, and
 * still ends with "Carry it".
 */
export function stepFor(length, n) {
  const base = Math.max(...Object.keys(PLANS).map(Number).filter((k) => k <= length), 3);
  const plan = PLANS[base];
  if (n >= length - 1) return STEPS[plan[plan.length - 1]];
  if (n < plan.length - 1) return STEPS[plan[n]];
  return AGAIN;
}

/* ---------- background on each book ---------- */

export const BOOKS = {
  Genesis: { who: 'Traditionally Moses', to: 'Israel, the people God brought out of Egypt',
    why: 'The story of beginnings: creation, how things went wrong, and God choosing Abraham’s family to bless the whole world.' },
  Exodus: { who: 'Traditionally Moses', to: 'Israel', why: 'God rescues his people from slavery in Egypt, gives them his law, and comes to live among them.' },
  Numbers: { who: 'Traditionally Moses', to: 'Israel', why: 'Forty years in the wilderness between Egypt and the promised land: grumbling, failure, and God’s patience.' },
  Deuteronomy: { who: 'Moses’ last speeches', to: 'A new generation about to enter the promised land',
    why: 'Moses, near death, reminds them who God is and urges them to love him and teach their children.' },
  Joshua: { who: 'Anonymous, about Joshua', to: 'Israel', why: 'Joshua leads Israel into the land God promised. God keeps his word, and calls them to choose to serve him.' },
  Nehemiah: { who: 'Nehemiah, in his own words', to: 'Jews back from exile in Babylon',
    why: 'A cupbearer to a Persian king leads the rebuilding of Jerusalem’s broken walls, through prayer and opposition.' },
  Psalm: { who: 'Many writers: David and others', to: 'God’s people, to sing and pray together',
    why: 'Israel’s prayer book. Every feeling is brought to God: praise, grief, fear, anger, trust. Many psalms move from crying out to trusting.' },
  Proverbs: { who: 'Mostly Solomon, and other wise teachers', to: 'Young people learning to live well (“my son”)',
    why: 'Short sayings on everyday wisdom: words, work, money, friendship, family. Wisdom starts with honouring God.' },
  Ecclesiastes: { who: '“The Teacher”, traditionally Solomon', to: 'Anyone asking what life is for',
    why: 'An honest look at how little lasts “under the sun”, and the call to enjoy God’s gifts and honour him.' },
  Isaiah: { who: 'The prophet Isaiah (and his followers)', to: 'Judah, facing invasion and later exile in Babylon',
    why: 'Warning about turning from God, then deep comfort: God will rescue, restore and send a servant to save.' },
  Jeremiah: { who: 'The prophet Jeremiah', to: 'Judah, before and during the fall of Jerusalem',
    why: 'A heartbroken prophet warns of judgement, weeps with his people, and speaks of a new covenant written on the heart.' },
  Lamentations: { who: 'Traditionally Jeremiah', to: 'Survivors of Jerusalem’s destruction',
    why: 'Five poems of grief over a ruined city. In the middle of the sorrow: “his mercies are new every morning.”' },
  Amos: { who: 'Amos, a shepherd and fig farmer', to: 'Israel, prosperous and comfortable',
    why: 'God cares about justice for the poor more than religious show.' },
  Micah: { who: 'The prophet Micah', to: 'Judah and Israel', why: 'Against corrupt leaders, Micah sums up what God asks: act justly, love mercy, walk humbly.' },
  Zechariah: { who: 'The prophet Zechariah', to: 'Jews rebuilding the temple after exile',
    why: 'Encouragement to a small, discouraged people: don’t despise small beginnings. God’s Spirit will finish the work.' },
  Matthew: { who: 'Matthew, the tax collector who followed Jesus', to: 'Mostly Jewish believers',
    why: 'Jesus as the promised King. Includes the Sermon on the Mount, Jesus’ teaching on life in God’s kingdom.' },
  Mark: { who: 'Mark, drawing on Peter’s memories', to: 'Believers, probably in Rome, facing hardship',
    why: 'The shortest, fastest account of Jesus: the servant who came not to be served but to serve and give his life.' },
  Luke: { who: 'Luke, a doctor and travelling companion of Paul', to: 'Theophilus, and through him all of us',
    why: 'A careful account of Jesus, with a special eye for the poor, the outsider, women, and prayer.' },
  John: { who: 'John, “the disciple Jesus loved”', to: 'Believers, that they may believe and have life',
    why: 'Jesus as the Word made flesh. Includes his last long talk with his friends before the cross (chapters 13 to 17).' },
  Acts: { who: 'Luke', to: 'Theophilus', why: 'How the first church grew from Jerusalem to Rome by the Holy Spirit, through ordinary, flawed people.' },
  Romans: { who: 'Paul', to: 'Believers in Rome he had not yet met',
    why: 'Paul’s fullest explanation of the good news: we are made right with God by grace, and that changes everything.' },
  '1 Corinthians': { who: 'Paul', to: 'A gifted but divided church in Corinth',
    why: 'Paul answers their questions and their quarrels. Love is the greatest gift, and the resurrection is real.' },
  '2 Corinthians': { who: 'Paul', to: 'The church in Corinth', why: 'Paul’s most personal letter: strength in weakness, comfort in suffering, and generous giving.' },
  Galatians: { who: 'Paul', to: 'Churches in Galatia being pulled back into rule-keeping', why: 'Freedom in Christ, and the fruit the Spirit grows in us.' },
  Ephesians: { who: 'Paul, writing from prison', to: 'Believers in and around Ephesus',
    why: 'Who we are in Christ, and how that shapes how we speak, work, love our families and stand firm.' },
  Philippians: { who: 'Paul, writing from prison', to: 'A church he loved, in Philippi',
    why: 'A letter full of joy from a jail cell: humility like Jesus, peace instead of anxiety, contentment in every situation.' },
  Colossians: { who: 'Paul, writing from prison', to: 'Believers in Colossae', why: 'Christ is above everything. Set your heart on him, and let that shape every word and task.' },
  '1 Thessalonians': { who: 'Paul', to: 'A young church in Thessalonica, under pressure', why: 'Encouragement to keep going, to hope in Christ’s return, and to build each other up.' },
  '2 Timothy': { who: 'Paul, near the end of his life, in prison', to: 'Timothy, his younger co-worker',
    why: 'Paul’s last letter: pass it on, endure hardship, “I have finished the race.”' },
  Hebrews: { who: 'Unknown', to: 'Jewish believers tempted to give up', why: 'Jesus is better than everything before him. Fix your eyes on him and run the race with endurance.' },
  James: { who: 'James, Jesus’ brother', to: 'Believers scattered abroad', why: 'Practical faith: trials, words, wisdom, the poor. Faith shows itself in how you live.' },
  '1 Peter': { who: 'Peter', to: 'Believers suffering for their faith', why: 'Hope in suffering. Use your gifts to serve one another, and trust God who cares for you.' },
  '1 John': { who: 'John', to: 'Churches he cared for', why: 'God is love. Those who know him love one another, in action and truth.' },
  Revelation: { who: 'John, exiled on the island of Patmos', to: 'Seven churches facing pressure and persecution',
    why: 'A vision of Jesus reigning and God making everything new: no more tears, death or pain.' },
};

/** The book's name from a reference: "1 Peter 4:10" -> "1 Peter", "Psalms 23:1" -> "Psalm". */
export function bookOf(ref) {
  const m = String(ref).trim().match(/^((?:[1-3]\s)?[A-Za-z ]+?)\s+\d/);
  const name = m ? m[1].trim() : String(ref).trim();
  return name === 'Psalms' ? 'Psalm' : name;
}

/** Read the whole chapter on Bible Gateway (NIV). */
export function chapterLink(ref) {
  const m = String(ref).trim().match(/^(.*?\d+)(?::|$)/);
  const chapter = m ? m[1] : ref;
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(chapter)}&version=NIV`;
}
