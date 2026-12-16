/**
 * verses.js
 * A library of Bible verses (NIV) for everyday life, grouped into themes,
 * and a matcher that reads what you wrote (a journal entry or a work event)
 * and picks fitting verses. Everything runs on this device: nothing you
 * write is sent anywhere to choose a verse.
 *
 * To add a verse: add it to VERSES (NIV, word for word), then add its
 * reference to one or more themes in THEMES. To teach a theme new words,
 * add them to its `words` (see the notes above THEMES for how they match).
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

  /* ---- Added for everyday life (all NIV, word for word) ---- */
  '2 Corinthians 4:7': 'But we have this treasure in jars of clay to show that this all-surpassing power is from God and not from us.',
  'Isaiah 6:8': 'Then I heard the voice of the Lord saying, “Whom shall I send? And who will go for us?” And I said, “Here am I. Send me!”',
  'Matthew 5:16': 'In the same way, let your light shine before others, that they may see your good deeds and glorify your Father in heaven.',

  'Romans 15:13': 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.',
  '1 Corinthians 13:7': 'It always protects, always trusts, always hopes, always perseveres.',

  '1 Samuel 16:7': 'But the Lord said to Samuel, “Do not consider his appearance or his height, for I have rejected him. The Lord does not look at the things people look at. People look at the outward appearance, but the Lord looks at the heart.”',
  'Psalm 139:14': 'I praise you because I am fearfully and wonderfully made; your works are wonderful, I know that full well.',
  '2 Corinthians 5:17': 'Therefore, if anyone is in Christ, the new creation has come: The old has gone, the new is here!',
  'Ecclesiastes 3:11': 'He has made everything beautiful in its time. He has also set eternity in the human heart; yet no one can fathom what God has done from beginning to end.',

  '2 Timothy 2:2': 'And the things you have heard me say in the presence of many witnesses entrust to reliable people who will also be qualified to teach others.',
  'Proverbs 27:17': 'As iron sharpens iron, so one person sharpens another.',
  '1 Corinthians 11:1': 'Follow my example, as I follow the example of Christ.',
  'Proverbs 9:9': 'Instruct the wise and they will be wiser still; teach the righteous and they will add to their learning.',
  'Psalm 71:18': 'Even when I am old and gray, do not forsake me, my God, till I declare your power to the next generation, your mighty acts to all who are to come.',

  'Proverbs 22:29': 'Do you see someone skilled in their work? They will serve before kings; they will not serve before officials of low rank.',
  '1 Corinthians 10:31': 'So whether you eat or drink or whatever you do, do it all for the glory of God.',

  'Revelation 3:8': 'I know your deeds. See, I have placed before you an open door that no one can shut. I know that you have little strength, yet you have kept my word and have not denied my name.',
  '1 Corinthians 16:9': 'because a great door for effective work has opened to me, and there are many who oppose me.',
  'Colossians 4:3': 'And pray for us, too, that God may open a door for our message, so that we may proclaim the mystery of Christ, for which I am in chains.',
  'Matthew 7:7': 'Ask and it will be given to you; seek and you will find; knock and the door will be opened to you.',
  'Galatians 6:10': 'Therefore, as we have opportunity, let us do good to all people, especially to those who belong to the family of believers.',

  '1 Thessalonians 5:11': 'Therefore encourage one another and build each other up, just as in fact you are doing.',
  'Hebrews 3:13': 'But encourage one another daily, as long as it is called “Today,” so that none of you may be hardened by sin’s deceitfulness.',
  'Hebrews 10:24–25': 'And let us consider how we may spur one another on toward love and good deeds, not giving up meeting together, as some are in the habit of doing, but encouraging one another—and all the more as you see the Day approaching.',
  'Proverbs 16:24': 'Gracious words are a honeycomb, sweet to the soul and healing to the bones.',

  'Matthew 6:3–4': 'But when you give to the needy, do not let your left hand know what your right hand is doing, so that your giving may be in secret. Then your Father, who sees what is done in secret, will reward you.',
  '2 Corinthians 9:7': 'Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.',
  'Proverbs 11:25': 'A generous person will prosper; whoever refreshes others will be refreshed.',
  'Acts 20:35': 'In everything I did, I showed you that by this kind of hard work we must help the weak, remembering the words the Lord Jesus himself said: ‘It is more blessed to give than to receive.’',
  'Hebrews 13:16': 'And do not forget to do good and to share with others, for with such sacrifices God is pleased.',

  'Luke 6:31': 'Do to others as you would have them do to you.',
  'Proverbs 3:27': 'Do not withhold good from those to whom it is due, when it is in your power to act.',
  'Romans 12:10': 'Be devoted to one another in love. Honor one another above yourselves.',

  'Luke 19:8': 'But Zacchaeus stood up and said to the Lord, “Look, Lord! Here and now I give half of my possessions to the poor, and if I have cheated anybody out of anything, I will pay back four times the amount.”',
  'Matthew 5:23–24': 'Therefore, if you are offering your gift at the altar and there remember that your brother or sister has something against you, leave your gift there in front of the altar. First go and be reconciled to them; then come and offer your gift.',
  'Proverbs 28:13': 'Whoever conceals their sins does not prosper, but the one who confesses and renounces them finds mercy.',

  '1 Corinthians 10:24': 'No one should seek their own good, but the good of others.',
  'Romans 15:2': 'Each of us should please our neighbors for their good, to build them up.',
  '1 Corinthians 13:4–5': 'Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It does not dishonor others, it is not self-seeking, it is not easily angered, it keeps no record of wrongs.',

  'James 4:10': 'Humble yourselves before the Lord, and he will lift you up.',
  'Proverbs 11:2': 'When pride comes, then comes disgrace, but with humility comes wisdom.',
  '1 Peter 5:6': 'Humble yourselves, therefore, under God’s mighty hand, that he may lift you up in due time.',

  'Ephesians 4:32': 'Be kind and compassionate to one another, forgiving each other, just as in Christ God forgave you.',
  'Colossians 3:13': 'Bear with each other and forgive one another if any of you has a grievance against someone. Forgive as the Lord forgave you.',
  'Matthew 6:14': 'For if you forgive other people when they sin against you, your heavenly Father will also forgive you.',
  'Psalm 103:12': 'as far as the east is from the west, so far has he removed our transgressions from us.',

  'Hebrews 12:14': 'Make every effort to live in peace with everyone and to be holy; without holiness no one will see the Lord.',
  'Romans 14:19': 'Let us therefore make every effort to do what leads to peace and to mutual edification.',
  'James 3:18': 'Peacemakers who sow in peace reap a harvest of righteousness.',

  'Romans 12:13': 'Share with the Lord’s people who are in need. Practice hospitality.',
  'Hebrews 13:2': 'Do not forget to show hospitality to strangers, for by so doing some people have shown hospitality to angels without knowing it.',
  '1 Peter 4:9': 'Offer hospitality to one another without grumbling.',
  'Luke 14:13–14': 'But when you give a banquet, invite the poor, the crippled, the lame, the blind, and you will be blessed. Although they cannot repay you, you will be repaid at the resurrection of the righteous.',

  'Ecclesiastes 4:9–10': 'Two are better than one, because they have a good return for their labor: If either of them falls down, one can help the other up. But pity anyone who falls and has no one to help them up.',
  'Proverbs 17:17': 'A friend loves at all times, and a brother is born for a time of adversity.',
  'Acts 2:46–47': 'Every day they continued to meet together in the temple courts. They broke bread in their homes and ate together with glad and sincere hearts, praising God and enjoying the favor of all the people. And the Lord added to their number daily those who were being saved.',

  'Ephesians 5:25': 'Husbands, love your wives, just as Christ loved the church and gave himself up for her',
  'Ecclesiastes 4:12': 'Though one may be overpowered, two can defend themselves. A cord of three strands is not quickly broken.',
  'Colossians 3:19': 'Husbands, love your wives and do not be harsh with them.',
  '1 Peter 3:7': 'Husbands, in the same way be considerate as you live with your wives, and treat them with respect as the weaker partner and as heirs with you of the gracious gift of life, so that nothing will hinder your prayers.',

  'Ephesians 6:4': 'Fathers, do not exasperate your children; instead, bring them up in the training and instruction of the Lord.',
  'Proverbs 22:6': 'Start children off on the way they should go, and even when they are old they will not turn from it.',
  'Psalm 127:3': 'Children are a heritage from the Lord, offspring a reward from him.',
  'Psalm 103:13': 'As a father has compassion on his children, so the Lord has compassion on those who fear him;',
  'Colossians 3:21': 'Fathers, do not embitter your children, or they will become discouraged.',

  'Psalm 133:1': 'How good and pleasant it is when God’s people live together in unity!',
  'Proverbs 18:19': 'A brother wronged is more unyielding than a fortified city; disputes are like the barred gates of a citadel.',
  'Genesis 33:4': 'But Esau ran to meet Jacob and embraced him; he threw his arms around his neck and kissed him. And they wept.',

  'Exodus 20:12': 'Honor your father and your mother, so that you may live long in the land the Lord your God is giving you.',
  'Ephesians 6:2–3': '“Honor your father and mother”—which is the first commandment with a promise— “so that it may go well with you and that you may enjoy long life on the earth.”',
  'Proverbs 23:22': 'Listen to your father, who gave you life, and do not despise your mother when she is old.',
  'Isaiah 46:4': 'Even to your old age and gray hairs I am he, I am he who will sustain you. I have made you and I will carry you; I will sustain you and I will rescue you.',

  'Ephesians 4:2': 'Be completely humble and gentle; be patient, bearing with one another in love.',
  'Psalm 27:14': 'Wait for the Lord; be strong and take heart and wait for the Lord.',
  'Galatians 5:22–23': 'But the fruit of the Spirit is love, joy, peace, forbearance, kindness, goodness, faithfulness, gentleness and self-control. Against such things there is no law.',
  'Romans 12:12': 'Be joyful in hope, patient in affliction, faithful in prayer.',
  'James 5:7': 'Be patient, then, brothers and sisters, until the Lord’s coming. See how the farmer waits for the land to yield its valuable crop, patiently waiting for the autumn and spring rains.',

  'James 1:19–20': 'My dear brothers and sisters, take note of this: Everyone should be quick to listen, slow to speak and slow to become angry, because human anger does not produce the righteousness that God desires.',
  'Ephesians 4:26–27': '“In your anger do not sin”: Do not let the sun go down while you are still angry, and do not give the devil a foothold.',
  'Proverbs 29:11': 'Fools give full vent to their rage, but the wise bring calm in the end.',
  'Proverbs 16:32': 'Better a patient person than a warrior, one with self-control than one who takes a city.',

  'Proverbs 18:13': 'To answer before listening— that is folly and shame.',
  'Proverbs 20:5': 'The purposes of a person’s heart are deep waters, but one who has insight draws them out.',
  'Proverbs 18:2': 'Fools find no pleasure in understanding but delight in airing their own opinions.',
  'Romans 12:15': 'Rejoice with those who rejoice; mourn with those who mourn.',

  'Proverbs 18:21': 'The tongue has the power of life and death, and those who love it will eat its fruit.',
  'Psalm 19:14': 'May these words of my mouth and this meditation of my heart be pleasing in your sight, Lord, my Rock and my Redeemer.',
  'Psalm 141:3': 'Set a guard over my mouth, Lord; keep watch over the door of my lips.',

  'Psalm 107:1': 'Give thanks to the Lord, for he is good; his love endures forever.',
  'Psalm 103:2': 'Praise the Lord, my soul, and forget not all his benefits—',
  'Colossians 3:17': 'And whatever you do, whether in word or deed, do it all in the name of the Lord Jesus, giving thanks to God the Father through him.',

  'Psalm 118:24': 'The Lord has done it this very day; let us rejoice today and be glad.',
  'Philippians 4:4': 'Rejoice in the Lord always. I will say it again: Rejoice!',
  'Nehemiah 8:10': 'Nehemiah said, “Go and enjoy choice food and sweet drinks, and send some to those who have nothing prepared. This day is holy to our Lord. Do not grieve, for the joy of the Lord is your strength.”',
  'Psalm 16:11': 'You make known to me the path of life; you will fill me with joy in your presence, with eternal pleasures at your right hand.',
  'Zephaniah 3:17': 'The Lord your God is with you, the Mighty Warrior who saves. He will take great delight in you; in his love he will no longer rebuke you, but will rejoice over you with singing.',

  'Psalm 4:8': 'In peace I will lie down and sleep, for you alone, Lord, make me dwell in safety.',
  'Psalm 23:1–3': 'The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul. He guides me along the right paths for his name’s sake.',
  'Mark 6:31': 'Then, because so many people were coming and going that they did not even have a chance to eat, he said to them, “Come with me by yourselves to a quiet place and get some rest.”',

  '1 Corinthians 6:19–20': 'Do you not know that your bodies are temples of the Holy Spirit, who is in you, whom you have received from God? You are not your own; you were bought at a price. Therefore honor God with your bodies.',
  '1 Timothy 4:8': 'For physical training is of some value, but godliness has value for all things, holding promise for both the present life and the life to come.',
  'Hebrews 12:11': 'No discipline seems pleasant at the time, but painful. Later on, however, it produces a harvest of righteousness and peace for those who have been trained by it.',
  '3 John 1:2': 'Dear friend, I pray that you may enjoy good health and that all may go well with you, even as your soul is getting along well.',
  'Proverbs 25:28': 'Like a city whose walls are broken through is a person who lacks self-control.',

  '1 Corinthians 10:13': 'No temptation has overtaken you except what is common to mankind. And God is faithful; he will not let you be tempted beyond what you can bear. But when you are tempted, he will also provide a way out so that you can endure it.',
  'James 4:7': 'Submit yourselves, then, to God. Resist the devil, and he will flee from you.',
  'Hebrews 4:15': 'For we do not have a high priest who is unable to empathize with our weaknesses, but we have one who has been tempted in every way, just as we are—yet he did not sin.',
  'Matthew 26:41': 'Watch and pray so that you will not fall into temptation. The spirit is willing, but the flesh is weak.',
  'Psalm 119:11': 'I have hidden your word in my heart that I might not sin against you.',
  'James 1:12': 'Blessed is the one who perseveres under trial because, having stood the test, that person will receive the crown of life that the Lord has promised to those who love him.',

  'Psalm 56:3': 'When I am afraid, I put my trust in you.',
  'Psalm 23:4': 'Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me.',
  '2 Timothy 1:7': 'For the Spirit God gave us does not make us timid, but gives us power, love and self-discipline.',

  'Matthew 6:34': 'Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.',
  'Matthew 6:27': 'Can any one of you by worrying add a single hour to your life?',
  'Psalm 94:19': 'When anxiety was great within me, your consolation brought me joy.',

  'Psalm 34:18': 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.',
  'Matthew 5:4': 'Blessed are those who mourn, for they will be comforted.',
  'Psalm 147:3': 'He heals the brokenhearted and binds up their wounds.',
  '2 Corinthians 1:3–4': 'Praise be to the God and Father of our Lord Jesus Christ, the Father of compassion and the God of all comfort, who comforts us in all our troubles, so that we can comfort those in any trouble with the comfort we ourselves receive from God.',
  'Revelation 21:4': '‘He will wipe every tear from their eyes. There will be no more death’ or mourning or crying or pain, for the old order of things has passed away.',

  'Psalm 46:1': 'God is our refuge and strength, an ever-present help in trouble.',
  'Isaiah 43:2': 'When you pass through the waters, I will be with you; and when you pass through the rivers, they will not sweep over you. When you walk through the fire, you will not be burned; the flames will not set you ablaze.',
  'Psalm 42:11': 'Why, my soul, are you downcast? Why so disturbed within me? Put your hope in God, for I will yet praise him, my Savior and my God.',

  'Psalm 25:16': 'Turn to me and be gracious to me, for I am lonely and afflicted.',
  'Matthew 28:20': 'And surely I am with you always, to the very end of the age.',
  'Psalm 139:7': 'Where can I go from your Spirit? Where can I flee from your presence?',

  'Genesis 16:13': 'She gave this name to the Lord who spoke to her: “You are the God who sees me,” for she said, “I have now seen the One who sees me.”',
  'Psalm 139:1–2': 'You have searched me, Lord, and you know me. You know when I sit and when I rise; you perceive my thoughts from afar.',
  'Matthew 10:29–31': 'Are not two sparrows sold for a penny? Yet not one of them will fall to the ground outside your Father’s care. And even the very hairs of your head are all numbered. So don’t be afraid; you are worth more than many sparrows.',
  'Isaiah 49:16': 'See, I have engraved you on the palms of my hands; your walls are ever before me.',
  'Hebrews 6:10': 'God is not unjust; he will not forget your work and the love you have shown him as you have helped his people and continue to help them.',

  'Isaiah 40:29': 'He gives strength to the weary and increases the power of the weak.',
  'Philippians 4:13': 'I can do all this through him who gives me strength.',
  'Romans 8:26': 'In the same way, the Spirit helps us in our weakness. We do not know what we ought to pray for, but the Spirit himself intercedes for us through wordless groans.',

  'Hebrews 12:1–2': 'Therefore, since we are surrounded by such a great cloud of witnesses, let us throw off everything that hinders and the sin that so easily entangles. And let us run with perseverance the race marked out for us, fixing our eyes on Jesus, the pioneer and perfecter of faith. For the joy set before him he endured the cross, scorning its shame, and sat down at the right hand of the throne of God.',
  'Romans 5:3–4': 'Not only so, but we also glory in our sufferings, because we know that suffering produces perseverance; perseverance, character; and character, hope.',
  'Philippians 3:13–14': 'Brothers and sisters, I do not consider myself yet to have taken hold of it. But one thing I do: Forgetting what is behind and straining toward what is ahead, I press on toward the goal to win the prize for which God has called me heavenward in Christ Jesus.',

  'Isaiah 43:18': 'Forget the former things; do not dwell on the past.',

  '1 Thessalonians 5:16–18': 'Rejoice always, pray continually, give thanks in all circumstances; for this is God’s will for you in Christ Jesus.',
  'James 5:16': 'Therefore confess your sins to each other and pray for each other so that you may be healed. The prayer of a righteous person is powerful and effective.',
  'Jeremiah 33:3': 'Call to me and I will answer you and tell you great and unsearchable things you do not know.',

  'Jeremiah 17:7': 'But blessed is the one who trusts in the Lord, whose confidence is in him.',
  'Psalm 9:10': 'Those who know your name trust in you, for you, Lord, have never forsaken those who seek you.',

  'Psalm 19:1': 'The heavens declare the glory of God; the skies proclaim the work of his hands.',
  'Psalm 104:24': 'How many are your works, Lord! In wisdom you made them all; the earth is full of your creatures.',
  'Psalm 8:3–4': 'When I consider your heavens, the work of your fingers, the moon and the stars, which you have set in place, what is mankind that you are mindful of them, human beings that you care for them?',
  'Psalm 121:1–2': 'I lift up my eyes to the mountains— where does my help come from? My help comes from the Lord, the Maker of heaven and earth.',
  'Genesis 1:31': 'God saw all that he had made, and it was very good. And there was evening, and there was morning—the sixth day.',

  'Numbers 6:24–25': 'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you;',

  'Genesis 1:27': 'So God created mankind in his own image, in the image of God he created them; male and female he created them.',
  'Matthew 25:40': 'The King will reply, ‘Truly I tell you, whatever you did for one of the least of these brothers and sisters of mine, you did for me.’',
  'Romans 12:1': 'Therefore, I urge you, brothers and sisters, in view of God’s mercy, to offer your bodies as a living sacrifice, holy and pleasing to God—this is your true and proper worship.',
  'Proverbs 19:21': 'Many are the plans in a person’s heart, but it is the Lord’s purpose that prevails.',
  'Deuteronomy 6:6–7': 'These commandments that I give you today are to be on your hearts. Impress them on your children. Talk about them when you sit at home and when you walk along the road, when you lie down and when you get up.',
  'Joshua 24:15': 'But as for me and my household, we will serve the Lord.',
  'Psalm 78:4': 'We will not hide them from their descendants; we will tell the next generation the praiseworthy deeds of the Lord, his power, and the wonders he has done.',
  'Psalm 90:12': 'Teach us to number our days, that we may gain a heart of wisdom.',
  'Ecclesiastes 3:1': 'There is a time for everything, and a season for every activity under the heavens:',
};

/**
 * Themes of everyday life. Each has:
 *   key, label, note   (note: a one-line reminder of how God is at work there)
 *   words   keywords worth 1 point each
 *   strong  keywords worth 2 points (clear, specific signs of the theme)
 *   weak    keywords worth half a point (common words that only count with others)
 *   verses  best fit first
 *   comfort true for grief and crisis: when these are present, only gentle
 *           comfort verses are offered (never a cheerful or corrective one)
 *   gentle  true for themes that are safe to show beside grief (loneliness...)
 *
 * How keywords match (see `compile` below):
 *   - Case doesn't matter, and whole words only: "son" never matches "person".
 *   - Word endings are folded, so "pay" also finds "pays", "paying" and
 *     "paid", and "hire" finds "hired" and "hiring".
 *   - A keyword with spaces is a phrase: its words must appear together.
 *     Phrases score more than single words (2 points, 2.5 for 3+ words).
 *   - A keyword ending in * matches any word starting with it ("apolog*").
 *   - Very common words (God, good, day...) never count on their own.
 *   - `near` finds an idea however it's worded: each rule is two to four
 *     groups of words and a distance. It counts (2.5) when one word from every
 *     group turns up within that many words, in any order. So "light in
 *     others" and "what's good in people" both find "seeing the good".
 * Earlier themes win a tie.
 */
export const THEMES = [
  /* ---- Grief and crisis come first: they decide how gentle the verse must be ---- */
  {
    key: 'grief',
    label: 'grief and loss',
    note: 'The Lord is close to the brokenhearted. There’s no hurry and no wrong way to grieve with him.',
    comfort: true,
    strong: ['grief', 'grieve', 'grieving', 'grieved', 'mourn', 'mourning', 'mourned', 'funeral', 'died', 'die', 'dies',
      'dying', 'death', 'bereaved', 'bereavement', 'widow', 'widowed', 'widower', 'miscarriage', 'miscarried',
      'stillborn', 'burial', 'buried', 'obituary', 'hospice', 'heartbroken', 'heartbreak', 'condolence*'],
    words: ['passed away', 'lost my mom', 'lost my mother', 'lost my mum', 'lost my dad', 'lost my father',
      'lost my wife', 'lost my husband', 'lost my son', 'lost my daughter', 'lost my brother', 'lost my sister',
      'lost his son', 'lost his daughter', 'lost his wife', 'lost his dad', 'lost his mom', 'lost her son', 'lost her daughter',
      'lost her husband', 'lost her dad', 'lost her mom', 'lost their son', 'lost their daughter', 'lost their baby', 'lost their child',
      'lost my friend', 'lost my best friend', 'lost our baby', 'lost the baby', 'lost a baby', 'lost my grandma',
      'lost my grandpa', 'lost my grandmother', 'lost my grandfather', 'lost a friend', 'lost a loved one',
      'miss her so', 'miss him so', 'miss them so', 'broken heart', 'broken hearted',
      'celebration of life', 'memorial service', 'put to sleep', 'the anniversary of his',
      'the anniversary of her', 'since he died', 'since she died'],
    near: [
      [['miss', 'missing', 'without'], ['grandpa', 'grandma', 'grandfather', 'grandmother', 'him', 'her', 'mom', 'dad', 'christmas'], ['first', 'without', 'today', 'still', 'gone', 'anymore'], 8],
    ],
    verses: ['Psalm 34:18', 'Matthew 5:4', 'Psalm 147:3', '2 Corinthians 1:3–4', 'Revelation 21:4'],
  },
  {
    key: 'crisis',
    label: 'a very hard place',
    note: 'You are not alone in this. God is near, and so are people who can help you carry it.',
    comfort: true,
    strong: ['despair', 'despairing', 'hopeless', 'hopelessness', 'suicide', 'suicidal', 'worthless', 'devastated',
      'devastating', 'depressed', 'depression', 'trauma', 'traumatic', 'abuse', 'abused', 'abusive', 'divorce',
      'divorced', 'cancer', 'terminal', 'shattered', 'unbearable', 'anguish'],
    words: ['cant go on', 'can not go on', 'cannot go on', 'want to die', 'wish i was dead', 'wish i were dead',
      'kill myself', 'end my life', 'end it all', 'hurt myself', 'self harm', 'no reason to live',
      'better off without me', 'no way out', 'no point in living', 'give up on life', 'life is falling apart',
      'dont want to live', 'do not want to live', 'dont want to be here anymore', 'do not want to be here anymore',
      'dont want to be alive', 'do not want to be alive', 'want to disappear', 'wish i could disappear', 'wish i was never born',
      'want it to be over', 'want it all to be over', 'want the pain to stop', 'tired of living', 'taking my life', 'take my life',
      'cant do this anymore', 'can not do this anymore', 'cannot do this anymore', 'cant keep going',
      'cant see a way', 'not see a way', 'dont see a way', 'lost all hope', 'no hope', 'given up hope', 'losing hope',
      'falling apart inside', 'my world fell apart', 'i broke down', 'broke down crying', 'broke down in tears',
      'rock bottom', 'end of my rope', 'cant take it', 'cant take this',
      'too much to bear', 'panic attack', 'dark place', 'darkest place', 'lost everything', 'feel broken',
      'felt broken', 'im broken', 'crushed in spirit', 'feel crushed', 'felt crushed', 'feel empty',
      'nothing left', 'numb', 'miserable', 'desperate', 'crisis', 'cried all', 'crying all', 'couldnt stop crying'],
    verses: ['Psalm 34:18', 'Psalm 46:1', 'Psalm 23:4', 'Isaiah 43:2', 'Psalm 42:11'],
  },

  /* ---- People and how we treat them ---- */
  {
    key: 'vessel',
    label: 'God working through you',
    note: 'God loves to work through ordinary people. You get to be part of what he’s doing in someone else’s life.',
    strong: ['vessel', 'vessels', 'instrument', 'ambassador'],
    words: ['through me', 'use me', 'used me', 'using me', 'uses me', 'work through', 'working through',
      'in their life', 'in their lives', 'in his life', 'in her life', 'in someones life', 'be used',
      'being used', 'used by god', 'god used', 'god uses', 'god could use', 'god is using', 'felt led',
      'led me to', 'make a difference', 'made a difference', 'an impact', 'impact on', 'speak into', 'spoke into',
      'plant a seed', 'planted a seed', 'planting seeds', 'part of his plan', 'for such a time', 'here am i',
      'send me', 'his hands and feet', 'be a light', 'point them to', 'pointed them to'],
    weak: ['impact', 'influence', 'useful'],
    near: [
      [['show', 'shine', 'share', 'bring', 'point', 'see', 'reflect', 'talk', 'tell', 'told'],
        ['others', 'people', 'them', 'him', 'her', 'world', 'someone', 'guy', 'man', 'coworker', 'coworkers', 'friend', 'neighbor'],
        ['god', 'jesus', 'christ', 'gospel', 'faith', 'testimony'], 8],
      [['share'], ['faith', 'gospel', 'testimony', 'jesus'], 3],
      [['talk', 'tell', 'told', 'share'], ['about'], ['jesus', 'god', 'christ', 'faith'], 7],
      [['god', 'jesus', 'christ'], ['show', 'through'], ['me', 'my'], 7],
      [['people', 'others', 'them', 'team', 'boys', 'kids'], ['see'], ['god', 'jesus', 'christ'], 6],
    ],
    verses: ['Ephesians 2:10', '1 Peter 4:10', 'Matthew 5:16', '2 Corinthians 4:7', 'Isaiah 6:8'],
  },
  {
    key: 'hopeothers',
    label: 'hope for others',
    note: 'Hope for someone else is a quiet kind of prayer. God can do far more in them than you can see yet.',
    words: ['hope', 'hopes', 'hoped', 'hoping', 'hopeful', 'possibility', 'possibilities', 'hope for',
      'what god could do', 'what god can do', 'what god might do',
      'what god will do', 'their future', 'his future', 'her future', 'believe in them', 'believe in him',
      'believe in her', 'pray for them', 'praying for them', 'come to faith', 'a better life', 'a new life'],
    weak: ['future', 'could do', 'hope and', 'turn around', 'turned around'],
    near: [
      [['hope', 'pray', 'want', 'wish'], ['him', 'her', 'them', 'he', 'she', 'they', 'friend', 'brother'], ['know', 'find', 'find', 'come', 'see', 'get', 'better', 'saved'], 8],
    ],
    verses: ['Romans 15:13', 'Philippians 1:6', 'Jeremiah 29:11', 'Ephesians 3:20–21', '1 Corinthians 13:7'],
  },
  {
    key: 'potential',
    label: 'seeing the good in people',
    note: 'God sees what he made each person to be. Seeing it in someone is seeing a little the way he does.',
    strong: ['potential', 'beauty'],
    words: ['beautiful', 'gifted', 'talented', 'promising', 'capable', 'unique', 'see in them', 'saw in them',
      'see in him', 'saw in him', 'see in her', 'saw in her', 'see the good', 'saw the good', 'the best in',
      'who they could be', 'who he could be', 'who she could be', 'who they are becoming', 'made in his image',
      'image of god', 'wonderfully made', 'so much promise', 'rough around the edges', 'diamond in the rough',
      'look past', 'looked past'],
    weak: ['worth', 'value', 'valued', 'treasure', 'promise', 'their heart', 'his heart', 'her heart'],
    near: [
      [['see', 'look', 'find', 'notice', 'recognize', 'spot', 'bring', 'there'],
        ['good', 'light', 'best', 'gift', 'gifts', 'strength', 'strengths', 'talent', 'gold', 'worth', 'value', 'heart'],
        ['others', 'people', 'everyone', 'someone', 'them', 'him', 'her', 'person', 'each', 'man', 'men', 'woman', 'guys', 'team'], 8],
      [['what', 'how'], ['see', 'saw'], ['him', 'her', 'them'], 5],
      [['something', 'so'], ['good', 'special', 'beautiful'], ['everyone', 'him', 'her', 'them', 'people', 'person'], 10],
      [['gods', 'god'], ['image', 'fingerprints', 'child', 'handiwork'], 6],
    ],
    verses: ['Genesis 1:27', 'Ephesians 2:10', 'Psalm 139:14', '1 Samuel 16:7', 'Ecclesiastes 3:11'],
  },
  {
    key: 'made',
    label: 'how God makes people',
    note: 'Every person you meet was made by God, on purpose. Looking for that in someone is a good way to love them.',
    words: ['made in his image', 'image of god', 'fearfully and wonderfully', 'child of god', 'children of god'],
    near: [
      [['god', 'lord', 'he'], ['made', 'make', 'create', 'design', 'form', 'shape'],
        ['them', 'him', 'her', 'us', 'me', 'people', 'everyone', 'person', 'each', 'boys', 'kids', 'son', 'daughter', 'wife'], 5],
    ],
    verses: ['Psalm 139:14', 'Genesis 1:27', 'Ephesians 2:10', '1 Samuel 16:7'],
  },
  {
    key: 'glory',
    label: 'honoring God',
    note: 'Ordinary things done for God become worship. He sees the heart you bring to them.',
    strong: ['glorify', 'worship', 'worshiped', 'worshipping', 'worshiping', 'glory to god', 'glory of god', 'gods glory',
      'living sacrifice'],
    near: [
      [['honor', 'honors', 'honour', 'please', 'praise', 'glory', 'glorify'], ['god', 'lord', 'jesus', 'christ'], 4],
    ],
    verses: ['1 Corinthians 10:31', 'Colossians 3:17', 'Romans 12:1', 'Matthew 5:16', 'Psalm 115:1'],
  },
  {
    key: 'helping',
    label: 'helping others',
    note: 'When you help someone, Jesus counts it as done for him.',
    strong: ['helped out', 'lend a hand', 'lent a hand', 'gave a hand', 'volunteer', 'volunteered', 'volunteering'],
    near: [
      [['help', 'serve', 'fix', 'carry', 'assist', 'care', 'support', 'drove', 'brought', 'took'],
        ['others', 'people', 'someone', 'somebody', 'neighbor', 'neighbors', 'friend', 'friends', 'stranger', 'guy',
          'man', 'woman', 'lady', 'family', 'them', 'him', 'her', 'couple', 'widow'], 3],
      [['took', 'brought', 'drop', 'made', 'deliver'], ['meal', 'food', 'dinner', 'groceries', 'soup'], ['to', 'for', 'over'], 5],
    ],
    verses: ['Matthew 25:40', 'Galatians 6:2', 'Hebrews 13:16', '1 Peter 4:10', 'Proverbs 3:27'],
  },
  {
    key: 'mentoring',
    label: 'mentoring and investing in someone',
    note: 'What God has poured into you is meant to be passed on. Investing in someone is kingdom work.',
    strong: ['mentor', 'mentors', 'mentoring', 'mentored', 'mentee', 'mentees', 'disciple', 'discipling',
      'discipleship', 'apprentice', 'protege'],
    words: ['coach him', 'coach her', 'show him how', 'showed him how', 'taught him', 'teach him', 'learn from me',
      'intern', 'interns', 'internship', 'teach', 'teaching', 'taught', 'train', 'training', 'trained',
      'pour into', 'poured into', 'pouring into', 'invest in', 'invested in', 'investing in', 'pass on',
      'passing on', 'show the ropes', 'showed him the ropes', 'next generation', 'younger guys', 'younger men',
      'younger man', 'younger guy', 'younger woman', 'younger women', 'walk alongside', 'walking alongside'],
    verses: ['2 Timothy 2:2', 'Proverbs 27:17', '1 Corinthians 11:1', 'Proverbs 9:9', 'Psalm 71:18'],
  },
  {
    key: 'calling',
    label: 'hiring, work and calling',
    note: 'God cares about who joins your work and about the work itself. He can be in every interview and every offer.',
    strong: ['hire', 'hires', 'hired', 'hiring', 'recruit', 'recruits', 'recruiting', 'recruiter', 'candidate',
      'candidates', 'applicant', 'applicants', 'vocation', 'my calling', 'a calling', 'his calling', 'the calling'],
    words: ['resume', 'vacancy', 'vacancies', 'interview', 'interviews', 'interviewed', 'interviewing',
      'job opening', 'job openings', 'open position', 'open role', 'new hire', 'new hires', 'job offer',
      'job posting', 'job ad', 'fill the role', 'fill the position', 'interested in the job', 'interested in a job',
      'interested in the role', 'interested in the position', 'hiring for', 'looking for work', 'looking for a job',
      'job search', 'job hunt', 'job hunting', 'called me to', 'god called', 'felt called', 'called by god', 'new career', 'career change',
      'what god made me', 'right person for', 'right people'],
    weak: ['position', 'role', 'offer', 'job', 'career', 'applied'],
    near: [
      [['help', 'get', 'find', 'give', 'need'], ['someone', 'him', 'her', 'them', 'people', 'others', 'guy', 'friend'], ['job', 'work', 'role', 'position'], 7],
    ],
    verses: ['Ephesians 2:10', 'Colossians 3:23–24', 'Proverbs 16:9', 'Proverbs 22:29', '1 Corinthians 10:31'],
  },
  {
    key: 'doors',
    label: 'an open door',
    note: 'God opens doors no one can shut. Watch for the one in front of you, and walk through it with him.',
    strong: ['opportunity', 'opportunities'],
    words: ['open door', 'open doors', 'opened a door', 'opened the door', 'opened doors', 'door opened',
      'doors opened', 'door is opening', 'doors are opening', 'door closed', 'doors closed', 'closed door',
      'a way forward', 'made a way', 'make a way', 'new opportunity', 'chance to', 'way opened', 'opened up',
      'big break', 'lucky break', 'foot in the door', 'an opening', 'the right place'],
    weak: ['door', 'doors', 'opening', 'chance', 'possibility'],
    verses: ['Revelation 3:8', 'Galatians 6:10', 'Matthew 7:7', '1 Corinthians 16:9', 'Colossians 4:3'],
  },
  {
    key: 'encourage',
    label: 'encouragement',
    note: 'Encouragement is one of the ways God holds people up. A few words can carry someone a long way.',
    strong: ['encourage', 'encouraged', 'encouraging', 'encouragement', 'encourager'],
    words: ['affirm', 'affirmed', 'affirming', 'uplift', 'uplifted', 'uplifting', 'compliment', 'complimented',
      'kind word', 'kind words', 'built up', 'build up', 'building up', 'lifted my spirits', 'lift his spirits',
      'lift her spirits', 'cheer up', 'cheered up', 'checked in', 'check in on', 'sent a text', 'sent a note',
      'wrote a note', 'thank you note', 'spoke life', 'speak life', 'believed in me', 'pep talk', 'proud of him',
      'proud of her', 'proud of them', 'proud of you'],
    weak: ['cheered', 'praised'],
    near: [
      [['told', 'tell', 'text', 'let'], ['him', 'her', 'them', 'buddy', 'friend'], ['great', 'proud', 'matter', 'appreciate', 'believe'], 9],
      [['great', 'good', 'amazing'], ['work', 'job'], ['told', 'him', 'her', 'them'], 7],
    ],
    verses: ['1 Thessalonians 5:11', 'Hebrews 3:13', 'Hebrews 10:24–25', 'Proverbs 16:24', 'Ephesians 4:29'],
  },
  {
    key: 'generosity',
    label: 'generosity and quiet giving',
    note: 'God sees what is given in secret. Generosity is his own heart showing through yours.',
    strong: ['generous', 'generosity', 'anonymous', 'anonymously', 'without them knowing', 'without him knowing',
      'without her knowing', 'without anyone knowing', 'without telling them', 'secretly paid', 'quietly paid'],
    words: ['donate', 'donated', 'donating', 'donation', 'tithe', 'tithed', 'tithing', 'gave away', 'give away',
      'giving away', 'in secret', 'without telling', 'didnt tell anyone', 'no one knew', 'nobody knew',
      'left a tip', 'big tip', 'gave money', 'give money', 'gift card', 'paid it forward', 'pay it forward',
      'without them knowing', 'secretly paid', 'quietly paid', 'bless them', 'blessed them', 'bless someone',
      'cheerful giver', 'gave generously', 'give generously', 'sowed', 'groceries for'],
    weak: ['give', 'gave', 'giving', 'gift', 'share', 'shared', 'sharing', 'quietly', 'secretly', 'tip'],
    near: [
      [['gave', 'give', 'left', 'slip', 'paid'], ['tip', 'cash', 'money', 'stranger', 'someone'], 6],
      [['gave', 'give', 'bless'], ['jacket', 'coat', 'money', 'cash', 'food', 'ride', 'shoes', 'tools', 'gift', 'extra', 'away'], ['him', 'her', 'them', 'man', 'woman', 'someone', 'people', 'others', 'stranger', 'family', 'guy', 'kid', 'friend'], 9],
      [['dont', 'didnt', 'never', 'without', 'no', 'not'], ['anyone', 'anybody', 'one', 'nobody', 'credit'], ['know', 'knew', 'told', 'tell', 'seek'], 9],
      [['did', 'do'], ['kind', 'nice'], ['something', 'thing'], 5],
    ],
    verses: ['Matthew 6:3–4', 'Hebrews 13:16', '2 Corinthians 9:7', 'Proverbs 11:25', 'Acts 20:35'],
  },
  {
    key: 'treating',
    label: 'treating others',
    note: 'Kindness that costs you something reflects the God who gave first.',
    words: ['paid for', 'pay for', 'paying for', 'picked up the tab', 'picked up the bill', 'picked up the check',
      'pick up the tab', 'pick up the bill', 'covered the bill', 'covered the check', 'covered their',
      'covered dinner', 'covered lunch', 'got the check', 'got the bill', 'bought them', 'bought him', 'bought her',
      'bought dinner', 'bought lunch', 'bought coffee', 'bought breakfast', 'bought a meal', 'bought drinks',
      'buy them', 'treated them', 'treat them', 'treated him', 'treated her', 'treated us', 'their dinner',
      'their meal', 'their lunch', 'their coffee', 'their drinks', 'dinner for', 'lunch for', 'coffee for',
      'a meal for', 'do to others', 'would want to be treated', 'act of kindness', 'acts of kindness',
      'random act', 'went out of my way', 'go out of my way', 'the golden rule', 'for their trouble'],
    weak: ['dinner', 'lunch', 'meal', 'treat', 'treated', 'kindness', 'kind', 'bill', 'tab'],
    near: [
      [['paid', 'cover', 'bought'], ['bill', 'dinner', 'lunch', 'meal', 'coffee', 'check', 'tab', 'table'], 6],
    ],
    verses: ['Luke 6:31', 'Hebrews 13:16', 'Proverbs 3:27', 'Romans 12:10', 'Galatians 6:10'],
  },
  {
    key: 'restitution',
    label: 'making things right',
    note: 'Owning a mistake and making it right is grace in action. God meets honesty with mercy.',
    strong: ['restitution', 'amends'],
    words: ['repay', 'repaid', 'reimburse', 'reimbursed', 'compensate', 'compensated', 'make it right',
      'made it right', 'making it right', 'make things right', 'made things right', 'make up for', 'made up for',
      'making up for', 'make amends', 'made amends', 'pay back', 'paid back', 'paying back', 'pay them back',
      'paid them back', 'own it', 'owned it', 'owned up', 'own up', 'owning up', 'my fault', 'my mistake',
      'took responsibility', 'take responsibility', 'taking responsibility', 'came clean', 'come clean',
      'set it right', 'set things right', 'to make up', 'replace it', 'replaced it', 'pay for the damage',
      'paid for the damage', 'clean up my mess', 'admitted i was wrong', 'admit i was wrong', 'i was wrong',
      'to make it up to'],
    near: [
      [['tell', 'told', 'admit', 'say'], ['i'], ['wrong'], 8],
    ],
    verses: ['Luke 19:8', 'Matthew 5:23–24', 'Proverbs 28:13', 'Romans 12:18', '1 John 1:9'],
  },
  {
    key: 'consideration',
    label: 'consideration for others',
    note: 'Love notices how we affect the people around us, and quietly makes room for them.',
    strong: ['loud', 'louder', 'loudly', 'noisy', 'rowdy', 'inconsiderate', 'considerate', 'consideration',
      'obnoxious'],
    words: ['noise', 'rude', 'rudely', 'disruptive', 'disrupt', 'disrupted', 'bother', 'bothered', 'bothering',
      'disturb', 'disturbed', 'disturbing', 'thoughtless', 'selfish', 'too loud', 'so loud', 'really loud',
      'bothered them', 'bothering them', 'bothered by', 'disturbed them', 'annoyed them',
      'other tables', 'other table', 'next table', 'people around us', 'their evening', 'their night',
      'ruined their', 'on their nerves', 'dirty looks', 'glared at', 'made a scene', 'took up space',
      'kept them up', 'woke them', 'woke the neighbors', 'complained about us', 'shushed',
      'take turns', 'make room', 'made room', 'their space', 'others first', 'put others'],
    weak: ['neighbor', 'neighbors', 'neighbour', 'neighbours', 'other people'],
    near: [
      [['we', 'i', 'our'], ['loud', 'late', 'rude', 'way'], ['they', 'them', 'their', 'others', 'people'], 10],
    ],
    verses: ['Philippians 2:3–4', 'Romans 12:18', '1 Corinthians 10:24', 'Romans 15:2', '1 Corinthians 13:4–5'],
  },
  {
    key: 'humility',
    label: 'humility',
    note: 'Humility isn’t thinking less of yourself; it’s making room for God and for others. He lifts the humble.',
    strong: ['humble', 'humbled', 'humbling', 'humility', 'prideful', 'arrogant', 'arrogance', 'conceited'],
    words: ['to be right', 'be right more than', 'prove my point', 'win the argument',
      'pride', 'proud', 'ego', 'boast', 'boasted', 'boasting', 'brag', 'bragged', 'bragging', 'show off',
      'showing off', 'showed off', 'full of myself', 'take a back seat', 'not about me', 'let others go first',
      'need to be right', 'had to be right', 'look good', 'my own glory', 'self centered', 'self-centered'],
    near: [
      [['want', 'wanted', 'took', 'take', 'need'], ['credit', 'recognition', 'praise', 'applause'], 4],
    ],
    verses: ['James 4:10', 'Philippians 2:3–4', 'Micah 6:8', 'Proverbs 11:2', '1 Peter 5:6'],
  },
  {
    key: 'forgiveness',
    label: 'apology and forgiveness',
    note: 'Forgiveness flows from the God who forgave you first. An apology opens the door for grace.',
    strong: ['forgive', 'forgave', 'forgiven', 'forgiving', 'forgiveness', 'unforgiveness', 'apolog*',
      'reconcile', 'reconciled', 'reconciliation'],
    words: ['sorry', 'grudge', 'grudges', 'resent', 'resented', 'resentment', 'resentful', 'bitter', 'bitterness',
      'pardon', 'said sorry', 'say sorry', 'saying sorry', 'im sorry', 'let it go', 'let go of it',
      'asked forgiveness', 'ask forgiveness', 'asked for forgiveness', 'ask for forgiveness', 'hold a grudge',
      'holding a grudge', 'held a grudge', 'hurt me', 'hurt him', 'hurt her', 'hurt them', 'wronged me',
      'betrayed', 'betrayal'],
    near: [
      [['what', 'how'], ['he', 'she', 'they'], ['did', 'said', 'treated', 'hurt'], ['me', 'us'], 8],
      [['hold', 'holding', 'let'], ['against', 'grudge', 'past'], 8],
    ],
    verses: ['Ephesians 4:32', 'Colossians 3:13', 'Matthew 6:14', '1 John 1:9', 'Psalm 103:12'],
  },
  {
    key: 'peacemaking',
    label: 'peace with others',
    note: 'Blessed are the peacemakers. As far as it depends on you, God can make you a bridge.',
    strong: ['peacemaker', 'peacemakers', 'peacemaking', 'estranged'],
    words: ['unity', 'harmony', 'feud', 'rift', 'divided', 'division', 'strife', 'make peace', 'made peace',
      'making peace', 'at peace with', 'keep the peace', 'keeping the peace', 'falling out', 'fell out',
      'not speaking', 'stopped speaking', 'not talking', 'on good terms', 'clear the air', 'cleared the air',
      'smooth things over', 'smoothed things over', 'bury the hatchet', 'common ground', 'meet in the middle',
      'patch things up', 'patched things up', 'reach out to', 'reached out to', 'mend', 'mended', 'peace with'],
    weak: ['peace'],
    near: [
      [['fix', 'mend', 'heal', 'repair', 'right'], ['between', 'us'], 5],
    ],
    verses: ['Romans 12:18', 'Matthew 5:9', 'Hebrews 12:14', 'Romans 14:19', 'James 3:18'],
  },
  {
    key: 'hospitality',
    label: 'hospitality',
    note: 'An open table is one of God’s oldest ways of welcoming people. Your home can be a place of grace.',
    strong: ['hospitality', 'hospitable', 'hosted', 'hosting', 'hosted a dinner', 'hosted dinner'],
    words: ['host', 'guest', 'guests', 'houseguest', 'houseguests', 'welcomed', 'welcoming',
      'stranger', 'strangers', 'had them over', 'have them over', 'had people over', 'have people over',
      'had friends over', 'invited them over', 'invite them over', 'invited them to dinner', 'over for dinner',
      'cooked for', 'cook for', 'cooking for', 'our home', 'our table', 'open home', 'open our home',
      'stay with us', 'stayed with us', 'staying with us', 'made dinner for', 'the spare room', 'guest room',
      'barbecue', 'cookout', 'potluck', 'dinner party'],
    weak: ['welcome', 'visitors', 'visit'],
    verses: ['Romans 12:13', 'Hebrews 13:2', '1 Peter 4:9', 'Luke 14:13–14'],
  },
  {
    key: 'fellowship',
    label: 'friendship and fellowship',
    note: 'God made us for each other. Friends and fellowship are one of the ways he holds you up.',
    strong: ['fellowship', 'friendship', 'friendships'],
    words: ['friend', 'friends', 'buddy', 'buddies', 'congregation', 'church', 'small group', 'small groups',
      'life group', 'community group', 'bible study', 'home group', 'growth group', 'mens group',
      'mens bible study', 'guys night', 'prayer group', 'accountability partner', 'our group', 'my group',
      'the group', 'the guys', 'got together', 'get together', 'coffee with', 'lunch with', 'breakfast with',
      'dinner with', 'hung out', 'hang out', 'catch up with', 'caught up with', 'old friend', 'best friend',
      'brothers in christ', 'church family'],
    weak: ['group', 'community', 'together'],
    near: [
      [['men', 'guys', 'brothers', 'buddies', 'friends'], ['met', 'meet', 'together', 'fire', 'around', 'breakfast', 'dinner', 'lunch', 'coffee', 'tonight', 'need', 'keep'], 7],
    ],
    verses: ['Hebrews 10:24–25', 'Proverbs 27:17', 'Ecclesiastes 4:9–10', 'Proverbs 17:17', 'Acts 2:46–47'],
  },

  /* ---- Family ---- */
  {
    key: 'marriage',
    label: 'marriage',
    note: 'Marriage is a cord of three strands. God is in it with you both, in the ordinary days too.',
    strong: ['marriage', 'married', 'spouse', 'anniversary', 'wedding'],
    words: ['my wife', 'fell in love', 'went on a date', 'date with my wife', 'time with my wife',
      'marry', 'newlywed', 'newlyweds', 'fiancee', 'fiance', 'date night',
      'our marriage', 'vows', 'my bride', 'as a husband', 'be a better husband', 'love my wife'],
    weak: ['engaged', 'wife', 'husband', 'my wife', 'my husband'],
    near: [
      [['wife', 'bride', 'she'], ['love', 'talk', 'sat', 'date', 'hand', 'hands', 'dinner', 'walk', 'together', 'laugh', 'close', 'connect', 'hard'], 8],
      [['love'], ['her', 'wife'], ['better', 'well', 'more'], 5],
      [['wife'], ['gift', 'beautiful', 'strong', 'support', 'patient', 'grace', 'thank', 'appreciate', 'best', 'amazing', 'proud', 'listened', 'helped', 'home'], 8],
      [['date', 'fell', 'married'], ['her', 'she', 'wife'], 8],
    ],
    verses: ['Ephesians 5:25', 'Ecclesiastes 4:12', '1 Corinthians 13:4–5', 'Colossians 3:19', '1 Peter 3:7'],
  },
  {
    key: 'faithhome',
    nearWeight: 3.5, // more particular than fatherhood in general
    label: 'raising your children in faith',
    note: 'Children learn God’s ways a little at a time, at home and along the road. Yours are learning them from you.',
    strong: ['family devotion', 'family devotions', 'bedtime prayer', 'bedtime prayers', 'bedtime prayers', 'legacy of faith'],
    near: [
      [['kids', 'kid', 'child', 'son', 'sons', 'boys', 'boy', 'daughter', 'daughters', 'family', 'home', 'household', 'oldest', 'youngest'],
        ['my', 'our', 'we', 'the'],
        ['god', 'gods', 'lord', 'jesus', 'christ', 'faith', 'bible', 'scripture', 'pray', 'prayer', 'devotional', 'church'], 12],
    ],
    verses: ['Deuteronomy 6:6–7', 'Proverbs 22:6', 'Joshua 24:15', 'Psalm 78:4', 'Ephesians 6:4'],
  },
  {
    key: 'fatherhood',
    label: 'fatherhood and sons',
    note: 'God is a Father who has compassion on his children. He’s with you as you raise yours.',
    strong: ['son', 'sons', 'fatherhood', 'as a parent', 'raising kids', 'my boys', 'my son', 'my sons', 'my kids', 'my children',
      'our kids', 'our boys', 'our son', 'our sons', 'our children'],
    words: ['boys', 'boy', 'kid', 'kids', 'child', 'children', 'daughter', 'daughters', 'toddler', 'teenager',
      'teenagers', 'teen', 'daddy', 'as a dad', 'as a father', 'good dad', 'better dad', 'good father',
      'better father', 'bedtime', 'homework', 'school pickup', 'school run', 'his game', 'his practice',
      'their game', 'father son', 'raising them', 'raise them', 'raising boys', 'my daughter'],
    weak: ['dad', 'father', 'baby', 'school'],
    near: [
      [['my', 'our', 'the'], ['oldest', 'youngest', 'middle'], 2],
      [['being', 'be', 'better', 'good'], ['dad', 'father'], 4],
      [['kids', 'boys', 'son', 'sons', 'children', 'daughter', 'kid'], ['grow', 'proud', 'play', 'practice', 'game', 'school', 'taught', 'teach', 'lead', 'time', 'home', 'fishing', 'talk', 'asked'], 8],
    ],
    verses: ['Ephesians 6:4', 'Proverbs 22:6', 'Psalm 127:3', 'Psalm 103:13', 'Colossians 3:21'],
  },
  {
    key: 'brothers',
    label: 'brothers and family',
    note: 'Families are where love gets tested and where God loves to bring unity. He can mend what feels stuck.',
    strong: ['brother', 'brothers', 'sibling', 'siblings', 'sister', 'sisters'],
    words: ['family', 'families', 'relatives', 'cousin', 'cousins', 'uncle', 'aunt', 'inlaws', 'in laws',
      'in law', 'my brother', 'my brothers', 'my sister', 'my sisters', 'family conflict', 'family drama',
      'family feud', 'family fight', 'family tension', 'family gathering', 'family dinner', 'fight with my brother',
      'fell out with', 'not talking to', 'the whole family', 'extended family', 'family reunion'],
    near: [
      [['brother', 'sister'], ['good', 'talk', 'place', 'fight', 'hard'], 8],
    ],
    verses: ['Psalm 133:1', 'Proverbs 17:17', 'Proverbs 18:19', 'Genesis 33:4', 'Genesis 50:20'],
  },
  {
    key: 'parents',
    label: 'parents',
    note: 'Honoring your parents is close to God’s heart, and he carries them, and you, into every season.',
    strong: ['parents', 'my mom', 'my mother', 'my mum', 'my dad', 'my father', 'my parents', 'mom and dad',
      'mum and dad', 'aging parents', 'elderly parents', 'my folks'],
    words: ['parent', 'mom', 'mother', 'mum', 'mam', 'nursing home', 'care home', 'assisted living',
      'honor my', 'visit my', 'my stepdad', 'my stepmom', 'my in laws', 'growing up', 'as a kid',
      'when i was young', 'my childhood', 'my upbringing'],
    weak: ['dad', 'father', 'childhood'],
    near: [
      [['call', 'visit', 'miss', 'see', 'hear'], ['dad', 'mom', 'father', 'mother', 'parents'], 4],
    ],
    verses: ['Exodus 20:12', 'Ephesians 6:2–3', 'Proverbs 23:22', 'Isaiah 46:4', 'Psalm 71:18'],
  },

  /* ---- The heart ---- */
  {
    key: 'lifepurpose',
    label: 'purpose and calling',
    note: 'God made you on purpose, and he’s not finished. The next faithful step is enough for today.',
    strong: ['my purpose', 'gods purpose', 'true purpose', 'sense of purpose', 'find purpose', 'purpose in life',
      'purpose for my life', 'my mission', 'why am i here', 'why im here', 'what am i here for', 'what i was made for', 'a calling', 'my calling', 'gods calling', 'god called me'],
    words: ['for a reason', 'his plan for me', 'plan for my life', 'why god has me',
      'purpose', 'mission', 'meant to do', 'meant to be', 'born to do', 'legacy'],
    near: [
      [['god', 'he', 'lord'], ['want', 'plan', 'call'], ['me', 'my'], 6],
      [['put', 'made', 'place'], ['here', 'earth'], ['i', 'me'], 6],
      [['god', 'lord'], ['here', 'place', 'put'], ['reason', 'season', 'purpose'], 9],
    ],
    verses: ['Ephesians 2:10', 'Proverbs 19:21', 'Philippians 1:6', 'Jeremiah 29:11', 'Romans 8:28'],
  },
  {
    key: 'patience',
    label: 'patience',
    note: 'God is patient with you, and he grows patience in you. Waiting with him is never wasted.',
    strong: ['patience', 'impatient', 'impatience', 'forbearance'],
    words: ['took a breath', 'deep breath', 'stayed calm', 'keep my cool', 'kept my cool', 'count to ten',
      'patient', 'wait', 'waiting', 'waited', 'delay', 'delayed', 'delays', 'slow', 'slower', 'rushed',
      'rushing', 'taking forever', 'taking so long', 'still waiting', 'bear with', 'lose patience', 'lost patience',
      'losing patience', 'wait on', 'his timing', 'gods timing', 'in time', 'not yet', 'so long', 'stuck in traffic',
      'running late'],
    weak: ['hurry', 'later'],
    near: [
      [['traffic', 'line', 'delay'], ['lose', 'long', 'terrible', 'stuck', 'late', 'crazy'], 9],
    ],
    verses: ['Ephesians 4:2', 'Psalm 27:14', 'Galatians 5:22–23', 'Romans 12:12', 'James 5:7'],
  },
  {
    key: 'anger',
    label: 'anger',
    note: 'God isn’t afraid of your anger. He can slow it down and turn it toward what is right.',
    strong: ['angry', 'anger', 'angered', 'furious', 'rage', 'raged', 'temper', 'livid', 'fuming', 'seething',
      'outburst'],
    words: ['mad', 'irritated', 'irritable', 'snapped', 'snap', 'yelled', 'yelling', 'yell', 'shouted', 'shouting',
      'hostile', 'lost my temper', 'lose my temper', 'losing my temper', 'blew up', 'blow up', 'short with',
      'fed up', 'so mad', 'got heated', 'raised my voice', 'slammed', 'hot headed', 'boiling'],
    weak: ['upset', 'annoyed', 'frustrated'],
    near: [
      [['lose', 'lost', 'losing'], ['it', 'cool', 'mind'], ['about', 'completely', 'almost', 'nearly', 'traffic'], 5],
      [['raise', 'loud'], ['voice'], 3],
    ],
    verses: ['James 1:19–20', 'Ephesians 4:26–27', 'Proverbs 15:1', 'Proverbs 29:11', 'Proverbs 16:32'],
  },
  {
    key: 'listening',
    label: 'listening',
    note: 'Listening well is a way of loving well. God listens to you, and he can help you listen to others.',
    words: ['listen', 'listened', 'listening', 'listener', 'interrupt', 'interrupted', 'interrupting', 'let them talk', 'let him talk', 'let her talk',
      'hear them out', 'heard them out', 'heard him out', 'heard her out', 'hear him out', 'hear her out',
      'really listen', 'didnt listen', 'not listening', 'talked over', 'talk over', 'quick to listen',
      'cut him off', 'cut her off', 'cut them off', 'understand them', 'understood them', 'asked questions',
      'their story', 'his story', 'her story'],
    weak: ['hear', 'heard', 'understand'],
    near: [
      [['let', 'need', 'sat', 'give'], ['hear', 'listen', 'talk', 'vent', 'out'], ['him', 'her', 'them', 'me'], 7],
    ],
    verses: ['James 1:19', 'Proverbs 18:13', 'Proverbs 20:5', 'Proverbs 18:2', 'Romans 12:15'],
  },
  {
    key: 'present',
    label: 'being present',
    note: 'God is never distracted from you. Being fully there for someone gives them a taste of that.',
    strong: ['being present', 'be present', 'fully present', 'stayed present', 'not present'],
    near: [
      [['phone', 'distracted', 'screen', 'laptop'], ['away', 'down', 'family', 'dinner', 'kids', 'wife', 'work', 'off', 'there'], 8],
    ],
    verses: ['James 1:19', 'Ecclesiastes 3:1', 'Romans 12:10', 'Psalm 90:12'],
  },
  {
    key: 'speech',
    label: 'your words',
    note: 'Words can build up or tear down. God can guard your mouth and season what you say with grace.',
    strong: ['gossip', 'gossiped', 'gossiping', 'tongue', 'sarcastic', 'sarcasm'],
    words: ['bite my tongue', 'bit my tongue', 'hold my tongue', 'held my tongue', 'think before i speak',
      'words', 'insult', 'insulted', 'harsh', 'harshly', 'swear', 'swearing', 'cursed', 'cursing', 'nagging',
      'mouth', 'complaining', 'what i said', 'things i said', 'said something', 'shouldnt have said',
      'should not have said', 'my words', 'my tone', 'the way i talked', 'the way i spoke', 'spoke harshly',
      'watch my mouth', 'careless words', 'cutting remark', 'talked behind', 'talking behind', 'put down',
      'spoke badly', 'mean comment', 'snide'],
    weak: ['tone', 'said', 'talk', 'talked'],
    verses: ['Ephesians 4:29', 'Colossians 4:6', 'Proverbs 18:21', 'Psalm 19:14', 'Psalm 141:3'],
  },
  {
    key: 'gratitude',
    label: 'gratitude',
    note: 'Every good gift comes from above. Giving thanks is how you notice his hand in it.',
    strong: ['grateful', 'gratitude', 'thankful', 'thank god', 'so grateful', 'grateful for',
      'thankful for', 'count my blessings'],
    words: ['thank', 'thanks', 'thanked', 'thanking', 'appreciate', 'appreciated', 'appreciative', 'blessed',
      'blessings', 'thank you', 'praise god', 'praise the lord', 'what a gift', 'such a gift'],
    weak: ['blessing', 'thanksgiving'],
    near: [
      [['today', 'this', 'what', 'such', 'life'], ['gift'], 4],
      [['thank', 'grateful', 'blessed', 'lucky', 'praise'], ['for', 'god', 'lord', 'man', 'life'], 4],
    ],
    verses: ['Psalm 107:1', '1 Thessalonians 5:18', 'Psalm 103:2', 'James 1:17', 'Colossians 3:17'],
  },
  {
    key: 'joy',
    label: 'joy and celebration',
    note: 'Joy is a gift to receive, not just a feeling to chase. Celebrate it with the One who gave it.',
    strong: ['joy', 'joyful', 'celebrate', 'celebrated', 'celebrating', 'celebration', 'rejoice', 'rejoiced'],
    words: ['good times', 'so good to', 'made my day', 'love this season',
      'happy', 'happiness', 'party', 'laugh', 'laughed', 'laughing', 'laughter', 'delight', 'delighted',
      'glad', 'excited', 'exciting', 'thrilled', 'wonderful', 'birthday', 'smile', 'smiled', 'smiling',
      'good news', 'great news', 'so happy', 'had fun', 'such fun', 'big day', 'best day', 'great day',
      'went well', 'so much fun', 'what a day'],
    weak: ['fun', 'amazing', 'awesome'],
    near: [
      [['great', 'good', 'fun', 'best'], ['night', 'day', 'time', 'evening', 'weekend'], 2],
    ],
    verses: ['Psalm 118:24', 'Philippians 4:4', 'Nehemiah 8:10', 'Psalm 16:11', 'Zephaniah 3:17'],
  },
  {
    key: 'sleep',
    label: 'rest and sleep',
    note: 'God grants sleep to those he loves. Rest is trust: he keeps working while you lie down.',
    strong: ['sleep', 'sleeping', 'slept', 'asleep', 'insomnia', 'sleepless', 'sabbath', 'cant sleep',
      'couldnt sleep', 'could not sleep', 'up all night', 'lay awake', 'lying awake'],
    words: ['nap', 'napped', 'rested', 'resting', 'vacation', 'restless', 'awake', 'woke up at', 'day off',
      'time off', 'slow down', 'take a break', 'took a break', 'need rest', 'needed rest', 'get some rest',
      'go to bed', 'went to bed', 'early night', 'quiet day', 'lazy day', 'rest day'],
    weak: ['rest', 'holiday', 'bed', 'nights'],
    near: [
      [['cant', 'couldnt', 'wont'], ['sleep', 'rest'], 4],
    ],
    verses: ['Psalm 4:8', 'Psalm 127:2', 'Matthew 11:28', 'Psalm 23:1–3', 'Mark 6:31'],
  },
  {
    key: 'health',
    label: 'health and discipline',
    note: 'Your body is a gift to care for. God gives strength for the daily disciplines, one step at a time.',
    strong: ['health', 'healthy', 'exercise', 'exercised', 'exercising', 'workout', 'workouts', 'fitness',
      'discipline', 'disciplined', 'self control', 'self-control'],
    words: ['pounds', 'feeling strong', 'lost a pound',
      'in shape', 'eat right', 'eating right', 'eat clean', 'protein', 'calories', 'lifting', 'stairs', 'sore',
      'gym', 'diet', 'dieting', 'weight', 'went running', 'jog', 'jogging', 'doctor', 'diagnosis', 'illness',
      'sick', 'injury', 'injured', 'surgery', 'recovery', 'recovering', 'physical therapy', 'blood pressure',
      'body', 'fasting', 'alcohol', 'sugar', 'habit', 'habits', 'work out', 'worked out', 'working out',
      'lose weight', 'lost weight', 'losing weight', 'eat better', 'eating better', 'cut back', 'my health',
      'check up', 'checkup', 'blood test', 'cholesterol', 'push ups', 'pushups', 'run this morning', 'went for a run'],
    weak: ['tired', 'eating', 'drinking', 'pain'],
    near: [
      [['up', 'early', 'morning', 'before'], ['train', 'trained', 'run', 'ran', 'lift', 'lifted', 'ride', 'rode', 'workout', 'miles'], 8],
      [['ran', 'run', 'rode', 'ride', 'walk', 'swam'], ['miles', 'mile'], 4],
    ],
    verses: ['1 Corinthians 6:19–20', '1 Timothy 4:8', 'Hebrews 12:11', '3 John 1:2', 'Proverbs 25:28'],
  },
  {
    key: 'temptation',
    label: 'temptation',
    note: 'God is faithful in temptation. There is always a way out, and grace for the one who takes it.',
    strong: ['temptation', 'temptations', 'tempted', 'tempting', 'lust', 'porn', 'pornography', 'addiction',
      'addicted', 'relapse', 'relapsed'],
    words: ['should not have looked', 'shouldnt have looked', 'saw things i', 'scrolled too', 'looked at things i',
      'craving', 'cravings', 'urge', 'urges', 'sin', 'sinned', 'sinning', 'drunk', 'gamble', 'gambling',
      'flirt', 'flirting', 'compromise', 'compromised', 'gave in', 'give in', 'giving in', 'fell into',
      'struggle with', 'struggled with', 'struggling with', 'old habits', 'resist', 'resisted', 'stay pure',
      'sober', 'sobriety', 'slipped up', 'slip up', 'accountability'],
    near: [
      [['want', 'wanted', 'almost'], ['eat', 'drink', 'look', 'click', 'buy', 'quit'], ['but', 'held', 'didnt', 'junk'], 9],
      [['held', 'walk', 'walked', 'turn', 'turned'], ['off', 'away'], ['but', 'it', 'i'], 4],
      [['old'], ['habit', 'habits', 'ways'], 3],
      [['said', 'say', 'turned'], ['no', 'down'], ['drink', 'beer', 'dessert', 'it', 'second'], 7],
      [['stop', 'quit', 'avoid', 'fight', 'fought'], ['looking', 'drinking', 'scrolling', 'urge', 'thoughts'], 5],
    ],
    verses: ['1 Corinthians 10:13', 'James 4:7', 'Hebrews 4:15', 'Matthew 26:41', 'Psalm 119:11'],
  },
  {
    key: 'fear',
    label: 'fear',
    note: 'God is with you in what scares you. You don’t face it alone.',
    strong: ['afraid', 'fear', 'fears', 'feared', 'fearful', 'scared', 'terrified', 'frightened', 'scared of',
      'afraid of'],
    words: ['scary', 'terror', 'nervous', 'intimidated', 'phobia', 'courage', 'brave', 'freaking out',
      'freaked out', 'what if', 'dreading', 'shaking', 'panicked'],
    verses: ['Isaiah 41:10', 'Psalm 56:3', 'Joshua 1:9', 'Psalm 23:4', '2 Timothy 1:7'],
  },
  {
    key: 'worry',
    label: 'worry',
    note: 'You can hand your worries to the One who cares for you. He’s already in tomorrow.',
    strong: ['worry', 'worried', 'worrying', 'worries', 'anxious', 'anxiety'],
    words: ['keep thinking about', 'cant shake', 'if i can do it', 'can i do this', 'what if i fail', 'second guessing',
      'uneasy', 'overthinking', 'overthink', 'fret', 'fretting', 'concerned', 'cant stop thinking',
      'keeps me up', 'on my mind', 'what will happen', 'what if', 'stressing', 'stressed out', 'on edge',
      'knot in my stomach'],
    weak: ['concern', 'nervous'],
    near: [
      [['mind', 'thoughts', 'head'], ['stop', 'running', 'racing', 'spinning', 'lot', 'quiet'], 5],
    ],
    verses: ['Philippians 4:6–7', 'Matthew 6:34', '1 Peter 5:7', 'Matthew 6:27', 'Psalm 94:19'],
  },
  {
    key: 'loneliness',
    label: 'loneliness',
    note: 'You are never as alone as you feel. God is with you, and he sets the lonely in families.',
    gentle: true,
    strong: ['lonely', 'loneliness', 'lonesome', 'isolated', 'isolation', 'friendless', 'all alone', 'so alone',
      'feel alone', 'felt alone', 'feeling alone'],
    words: ['alone', 'excluded', 'abandoned', 'left out', 'on my own', 'by myself', 'no friends',
      'no one to talk to', 'nobody to talk to', 'no one cares', 'nobody cares', 'no one called', 'nobody called',
      'miss having', 'empty house', 'quiet house', 'disconnected'],
    verses: ['Deuteronomy 31:8', 'Psalm 25:16', 'Matthew 28:20', 'Psalm 139:7', 'Isaiah 43:2'],
  },
  {
    key: 'unseen',
    label: 'feeling unseen',
    note: 'He is the God who sees you. Nothing you do in love is hidden from him.',
    gentle: true,
    strong: ['unseen', 'invisible', 'overlooked', 'unnoticed', 'unappreciated', 'underappreciated', 'undervalued',
      'taken for granted', 'no one notices', 'nobody notices', 'no one noticed', 'nobody noticed', 'no one sees',
      'nobody sees', 'went unnoticed'],
    words: ['ignored', 'forgotten', 'insignificant', 'unimportant', 'unrecognized', 'behind the scenes',
      'doesnt matter', 'dont matter', 'passed over', 'no credit', 'didnt notice', 'no thanks',
      'not heard', 'nobody asked', 'no one asked', 'thankless', 'does anyone care'],
    near: [
      [['no', 'nobody', 'doesnt', 'dont', 'didnt'], ['notice', 'sees', 'care', 'appreciate'], ['me'], 5],
    ],
    verses: ['Genesis 16:13', 'Psalm 139:1–2', 'Matthew 10:29–31', 'Isaiah 49:16', 'Hebrews 6:10'],
  },
  {
    key: 'weakness',
    label: 'weakness',
    note: 'His power is made perfect in weakness. Where you run out, he doesn’t.',
    gentle: true,
    strong: ['weak', 'weakness', 'weaknesses', 'inadequate', 'helpless', 'powerless', 'not enough',
      'not good enough', 'cant do this', 'cannot do this', 'out of my depth', 'in over my head'],
    words: ['insufficient', 'incapable', 'frail', 'fragile', 'limits', 'limitations', 'no strength',
      'running out of steam', 'running out of strength', 'at my limit', 'not strong enough', 'not up to', 'falling short', 'struggling',
      'barely', 'out of energy', 'spent'],
    weak: ['struggle', 'struggled'],
    near: [
      [['nothing', 'empty'], ['left', 'tank', 'give'], 4],
      [['not', 'am', 'if'], ['good', 'enough', 'doing'], ['job', 'enough', 'dad', 'husband', 'leader', 'them'], 7],
    ],
    verses: ['2 Corinthians 12:9', 'Isaiah 40:29', 'Psalm 73:26', 'Philippians 4:13', 'Romans 8:26'],
  },
  {
    key: 'perseverance',
    label: 'perseverance',
    note: 'Keep going. God is faithful in the long middle, and your labor in him is not in vain.',
    strong: ['persevere', 'persevered', 'persevering', 'perseverance', 'endurance', 'keep going', 'kept going',
      'dont give up', 'not give up', 'didnt give up', 'wont give up', 'press on', 'pressing on'],
    words: ['endure', 'endured', 'enduring', 'persist', 'persisted', 'persistence', 'resilience', 'resilient',
      'determination', 'marathon', 'keep pushing', 'want to quit', 'wanted to quit', 'hang in there',
      'long haul', 'stay the course', 'one more day', 'push through', 'pushed through', 'grind', 'uphill',
      'finish the race', 'finish well', 'still going', 'year in', 'stick with it', 'stuck with it'],
    weak: ['finish', 'hard'],
    verses: ['Galatians 6:9', 'Hebrews 12:1–2', 'Romans 5:3–4', 'James 1:12', '1 Corinthians 15:58'],
  },
  {
    key: 'newstart',
    label: 'a new beginning',
    note: 'God’s mercies are new every morning. He is doing a new thing, and you get to begin again.',
    strong: ['new beginning', 'new beginnings', 'fresh start', 'new start', 'starting over', 'start over',
      'clean slate', 'new chapter', 'second chance', 'begin again', 'starting again', 'start again'],
    words: ['fresh', 'restart', 'renewal', 'renewed', 'beginning', 'new season', 'turn the page', 'turned a corner',
      'new year', 'new home', 'new house', 'new city', 'new church', 'just moved', 'moved to', 'first week',
      'day one', 'blank page', 'from scratch', 'reset'],
    weak: ['begin', 'began', 'new'],
    verses: ['Isaiah 43:19', 'Lamentations 3:22–23', '2 Corinthians 5:17', 'Philippians 3:13–14', 'Isaiah 43:18'],
  },
  {
    key: 'prayer',
    label: 'prayer',
    note: 'God hears every prayer. Bring him the big things and the small ones; he loves to be asked.',
    strong: ['intercede', 'interceded', 'intercession', 'prayer request', 'prayer requests', 'answered prayer',
      'answer to prayer', 'unanswered prayer', 'prayer life', 'prayed for', 'pray for', 'praying for',
      'prayed with', 'pray with', 'praying with'],
    words: ['asked me to pray', 'asked me for prayer', 'for prayer',
      'prayer', 'prayers', 'petition', 'quiet time', 'time with god', 'on my knees', 'asked god', 'ask god',
      'asking god', 'cried out', 'talked to god', 'talk to god', 'heard from god', 'god answered', 'lifted up',
      'lift them up', 'praying about', 'prayed about', 'pray about', 'in prayer'],
    weak: ['pray', 'prayed', 'praying', 'amen'],
    verses: ['Philippians 4:6–7', 'Matthew 7:7', 'James 5:16', '1 Thessalonians 5:16–18', 'Jeremiah 33:3'],
  },
  {
    key: 'trust',
    label: 'trust',
    note: 'You don’t have to hold it all. Trust is leaning your full weight on the One who never fails.',
    strong: ['trust', 'trusting', 'trusted', 'surrender', 'surrendered', 'surrendering', 'step of faith',
      'leap of faith', 'in gods hands', 'in his hands', 'give it to god', 'gave it to god', 'giving it to god'],
    words: ['faith', 'rely', 'relying', 'depend', 'depending', 'doubt', 'doubts', 'doubting', 'let go', 'letting go',
      'out of my control', 'out of my hands', 'not in control', 'hand it over', 'handed it over',
      'leave it with god', 'lean on', 'leaning on', 'have faith', 'believe god', 'take god at his word',
      'his plan', 'gods plan'],
    weak: ['control', 'believe'],
    near: [
      [['cant', 'cannot', 'not'], ['control'], 4],
      [['give', 'gave', 'hand', 'leave', 'release'], ['to', 'with'], ['god', 'lord', 'jesus'], 6],
      [['even', 'though', 'dont'], ['see', 'understand', 'know'], ['god', 'plan', 'why'], 9],
      [['god', 'he', 'lord'], ['has', 'got', 'holds'], ['this', 'it', 'us', 'me'], 4],
    ],
    verses: ['Proverbs 3:5–6', 'Psalm 56:3', 'Jeremiah 17:7', 'Psalm 9:10', 'Isaiah 26:3'],
  },
  {
    key: 'creation',
    label: 'creation and the outdoors',
    note: 'The heavens declare the glory of God. Creation is one of the ways he shows you who he is.',
    strong: ['outdoors', 'nature', 'creation', 'hike', 'hiking', 'hiked', 'mountain', 'mountains', 'sunrise',
      'sunset', 'sunsets', 'stars', 'campfire', 'camping', 'wildlife', 'night sky', 'in nature', 'fresh air',
      'gods creation', 'great outdoors'],
    words: ['beach', 'ocean', 'sea', 'lake', 'river', 'forest', 'woods', 'trees', 'garden', 'gardening', 'sky',
      'moon', 'birds', 'fishing', 'trail', 'trails', 'snow', 'rainbow', 'flowers', 'canyon', 'waves', 'sunshine',
      'creek', 'meadow', 'deer', 'kayak', 'kayaking', 'went for a walk', 'took a walk', 'a long walk',
      'the view', 'the stars', 'by the water', 'mountaintop', 'valley', 'fields', 'clouds', 'thunderstorm'],
    weak: ['outside', 'walk', 'park', 'storm', 'weather', 'rain', 'bike'],
    near: [
      [['watch', 'saw', 'see', 'sat'], ['sun', 'sunrise', 'sunset', 'water', 'stars', 'sky', 'leaves', 'mountains'], 6],
    ],
    verses: ['Psalm 19:1', 'Psalm 104:24', 'Psalm 8:3–4', 'Psalm 121:1–2', 'Genesis 1:31'],
  },

  /* ---- The original Work themes (keys kept so saved work events still find them) ---- */
  {
    key: 'conflict',
    label: 'a hard conversation',
    note: 'God is the great peacemaker. You can be a place of safety even when things are tense.',
    strong: ['hard conversation', 'difficult conversation', 'tough conversation', 'confrontation'],
    words: ['conflict', 'conflicts', 'disagree', 'disagreed', 'disagreement', 'argu*', 'tension', 'tense',
      'confront', 'confronted', 'feedback', 'criticis*', 'criticiz*', 'complain*', 'frustrat*', 'annoy*',
      'defensive', 'politic*', 'offend*', 'offense', 'offence', 'clash', 'clashed', 'escalat*', 'pushback',
      'push back', 'pushed back', 'had words', 'difficult person', 'difficult people'],
    weak: ['upset', 'difficult', 'hurt'],
    verses: ['Proverbs 15:1', 'James 1:19', 'Romans 12:18', 'Colossians 4:6', 'Ephesians 4:29', 'Matthew 5:9'],
  },
  {
    key: 'peace',
    label: 'pressure and worry',
    note: 'God is at work in the pressure too. His peace can hold your heart while the deadline holds your calendar.',
    strong: ['stress', 'stressed', 'stressful', 'pressure', 'under pressure', 'overwhelm*'],
    words: ['deadline', 'deadlines', 'panic', 'urgent', 'presentation', 'pitch', 'audit', 'exam', 'exams',
      'dread', 'frantic', 'swamped', 'board meeting', 'performance review', 'present to', 'so much to do',
      'too many things', 'big meeting', 'crunch'],
    weak: ['busy'],
    verses: ['Philippians 4:6–7', '1 Peter 5:7', 'Isaiah 26:3', 'John 14:27', 'Isaiah 41:10'],
  },
  {
    key: 'failure',
    label: 'a mistake or setback',
    note: 'God’s grace meets you in the mistake. He can bring good out of what went wrong.',
    strong: ['mistake', 'mistakes', 'failure', 'failed', 'setback', 'messed up', 'screwed up', 'dropped the ball'],
    words: ['fail', 'failing', 'error', 'regret', 'regrets', 'rejected', 'rejection', 'blame', 'blamed',
      'underperform*', 'let down', 'let them down', 'let him down', 'let her down', 'fell short', 'went wrong',
      'got it wrong', 'missed the', 'blew it', 'mess', 'a mess'],
    weak: ['wrong', 'missed', 'behind'],
    verses: ['2 Corinthians 12:9', 'Lamentations 3:22–23', 'Genesis 50:20', 'Psalm 73:26', '1 John 1:9', 'Romans 8:28'],
  },
  {
    key: 'integrity',
    label: 'doing what’s right',
    note: 'God cares about what’s right. Integrity is how his justice shows up in ordinary work.',
    strong: ['integrity', 'honest', 'honesty', 'dishonest', 'ethic*', 'unethical'],
    words: ['fair', 'unfair', 'lie', 'lied', 'lying', 'lies', 'cheat', 'cheated', 'cheating', 'truth', 'truthful',
      'transparen*', 'complian*', 'justice', 'injustice', 'mislead', 'misled', 'misleading', 'corrupt', 'fraud',
      'cut corners', 'cutting corners', 'right thing', 'the right thing', 'cover up', 'covered up', 'take credit',
      'took credit'],
    verses: ['Micah 6:8', 'Proverbs 11:3', 'Proverbs 10:9', 'Psalm 37:5–6', 'Amos 5:24'],
  },
  {
    key: 'wisdom',
    label: 'a decision',
    note: 'God gives wisdom generously. You don’t have to see the whole road to take the next faithful step.',
    strong: ['decision', 'decisions', 'decide', 'decided', 'deciding', 'wisdom', 'discernment', 'dilemma',
      'crossroads'],
    words: ['should i', 'stay or go', 'take the offer', 'which job',
      'choose', 'choice', 'choices', 'strategy', 'direction', 'unsure', 'unclear', 'advice', 'options',
      'prioriti*', 'judgment', 'judgement', 'discern', 'wise', 'figure out', 'not sure', 'trade off', 'tradeoff',
      'which way', 'what to do', 'next step', 'weighing', 'proposal', 'roadmap', 'torn between', 'pros and cons'],
    weak: ['plan', 'plans', 'option'],
    near: [
      [['dont', 'not', 'cant'], ['know', 'sure', 'decide'], ['which', 'next'], 8],
      [['choices', 'choice', 'options', 'direction'], ['two', 'good', 'need', 'which', 'between', 'know'], 7],
    ],
    verses: ['James 1:5', 'Proverbs 3:5–6', 'Proverbs 16:3', 'Proverbs 16:9', 'Psalm 32:8'],
  },
  {
    key: 'change',
    label: 'change and uncertainty',
    note: 'God goes ahead of you into what’s new. He doesn’t change, even when everything else does.',
    strong: ['reorg', 'restructur*', 'transition', 'merger', 'acquisition', 'uncertain', 'uncertainty'],
    words: ['unknown', 'resign', 'resigned', 'quit', 'relocat*', 'moving', 'new role', 'new job', 'new manager',
      'new boss', 'first day', 'leaving the company', 'big change', 'changes coming', 'so much change'],
    weak: ['change', 'changes', 'leaving', 'move'],
    verses: ['Isaiah 43:19', 'Deuteronomy 31:8', 'Jeremiah 29:11', 'Hebrews 13:8', 'Joshua 1:9'],
  },
  {
    key: 'provision',
    label: 'provision and resources',
    note: 'God provides. What you need is in his hands before it’s on the spreadsheet.',
    strong: ['layoff', 'layoffs', 'laid off', 'redundan*', 'unemployed', 'lost my job', 'lose my job',
      'make ends meet'],
    words: ['budget', 'money', 'cost', 'costs', 'salary', 'bonus', 'income', 'funding', 'revenue', 'quota', 'afford',
      'bills', 'debt', 'finances', 'financial', 'mortgage', 'job security', 'hiring freeze', 'cash flow',
      'pay the bills', 'cutback', 'cutbacks', 'forecast', 'sales', 'expenses', 'savings', 'provide for',
      'provision'],
    weak: ['raise', 'rent', 'numbers', 'cuts'],
    verses: ['Philippians 4:19', 'Matthew 6:33', 'Deuteronomy 8:18', '2 Corinthians 9:8', 'Psalm 127:1'],
  },
  {
    key: 'rest',
    label: 'weariness',
    note: 'God works even while you rest. You are not the one holding everything up.',
    strong: ['exhausted', 'exhausting', 'exhaustion', 'weary', 'burnout', 'burn out', 'burnt out', 'burned out',
      'running on empty', 'worn out'],
    words: ['tired', 'drained', 'depleted', 'overtime', 'late night', 'long day', 'long week', 'too much',
      'stretched thin', 'stretched', 'no energy', 'run down'],
    weak: ['worn'],
    near: [
      [['worn', 'wiped'], ['out', 'down'], 2],
      [['need', 'needed'], ['break', 'rest', 'breather'], 4],
    ],
    verses: ['Matthew 11:28', 'Psalm 127:2', 'Isaiah 40:31', 'Galatians 6:9', 'Exodus 33:14'],
  },
  {
    key: 'success',
    label: 'something good',
    note: 'This is God’s gift. Pause to notice his hand in it, and give thanks.',
    strong: ['promoted', 'promotion', 'milestone', 'breakthrough', 'closed the deal', 'got the job', 'went well'],
    words: ['win', 'success', 'successful', 'launch', 'launched', 'achieved', 'achievement', 'shipped', 'finished',
      'completed', 'award', 'recognized', 'recognition', 'good news', 'nailed it', 'signed the contract',
      'hit our target', 'big win'],
    verses: ['1 Corinthians 3:6–7', 'James 1:17', 'Psalm 118:23', 'Psalm 115:1', '1 Thessalonians 5:18'],
  },
  {
    key: 'serving',
    label: 'leading and serving others',
    note: 'God works through people who serve. Leading well looks like making space for others.',
    strong: ['leadership', 'servant leader', 'my team', 'our team', 'direct report', 'direct reports',
      'one on one', 'one-on-one'],
    words: ['builds people up', 'servant leadership', 'lead well', 'lead them', 'lead by example', 'led by example', 'leading people', 'the crew', 'our crew', 'my crew',
      'team', 'lead', 'leading', 'leader', 'leaders', 'manage', 'manager', 'managing', 'management', 'coach',
      'coaching', 'staff', 'colleague', 'colleagues', 'customer', 'customers', 'client', 'clients', 'serve',
      'served', 'serving', 'servant', 'delegate', 'employee', 'employees', 'onboard*', 'serve them',
      'serving others', 'team meeting', 'my people', 'the team'],
    weak: ['support', 'help'],
    verses: ['Mark 10:45', 'Philippians 2:3–4', '1 Peter 4:10', 'Galatians 6:2'],
  },
  {
    key: 'purpose',
    label: 'the work itself',
    note: 'Your work matters to God, and he is at work in it, and in you.',
    strong: ['purpose', 'meaningful', 'pointless'],
    words: ['project', 'projects', 'task', 'tasks', 'meaning', 'boring', 'routine', 'effort', 'craft', 'build',
      'create', 'design', 'code', 'excellence', 'hard work', 'work hard', 'doing my best', 'do my best',
      'the work itself', 'my work', 'my job'],
    weak: ['report', 'career'],
    verses: ['Colossians 3:23–24', 'Ephesians 2:10', 'Psalm 90:17', '1 Corinthians 15:58', 'Philippians 1:6'],
  },

  /* ---- Gentle defaults, used when nothing clearly matches ---- */
  {
    key: 'presence',
    label: 'God at work',
    note: 'God is already at work here, before you walk in.',
    words: [],
    verses: ['John 5:17', 'Philippians 2:13', 'Romans 8:28', 'Ephesians 3:20–21', 'Psalm 46:10'],
  },
  {
    key: 'everyday',
    label: 'today',
    note: 'Whatever today holds, his mercies are new this morning, and he sees you in it.',
    words: [],
    verses: ['Lamentations 3:22–23', 'Numbers 6:24–25', 'Zephaniah 3:17', 'Psalm 139:1–2', 'Psalm 46:10'],
  },
];

const BY_KEY = new Map(THEMES.map((t) => [t.key, t]));
const WORK_FALLBACK = BY_KEY.get('presence');
const DAY_FALLBACK = BY_KEY.get('everyday');
const FALLBACK = WORK_FALLBACK; // kept for older callers
const MATCHABLE = THEMES.filter((t) => t !== WORK_FALLBACK && t !== DAY_FALLBACK);

/* ---------- the original word-spotter (still used by threads, counsel and dwell) ---------- */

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

/* ---------- the verse matcher ---------- */

/** Irregular forms folded to their plain word, so "paid" finds "pay". */
const IRREGULAR = {
  paid: 'pay', bought: 'buy', gave: 'give', given: 'give', spoke: 'speak', spoken: 'speak', said: 'say',
  told: 'tell', felt: 'feel', lost: 'lose', kept: 'keep', thought: 'think', brought: 'bring', taught: 'teach',
  fought: 'fight', slept: 'sleep', wept: 'weep', ate: 'eat', eaten: 'eat', went: 'go', gone: 'go',
  children: 'child', men: 'men', guys: 'guys', women: 'woman', wives: 'wife', lives: 'life', knew: 'know', known: 'know',
  saw: 'see', seen: 'see', met: 'meet', forgave: 'forgive', forgiven: 'forgive', began: 'begin', begun: 'begin',
  sat: 'sit', chose: 'choose', chosen: 'choose', led: 'lead', fell: 'fall', heard: 'hear', held: 'hold',
  sent: 'send', spent: 'spend', sought: 'seek', won: 'win', wrote: 'write', written: 'write', broke: 'break',
  broken: 'break', grew: 'grow', grown: 'grow', stood: 'stand', understood: 'understand', woke: 'wake',
  meant: 'mean', built: 'build', dealt: 'deal', did: 'do', done: 'do', does: 'do', was: 'be', were: 'be',
  is: 'be', am: 'be', are: 'be', been: 'be', has: 'have', had: 'have', ran: 'run', hid: 'hide', hidden: 'hide',
  bled: 'bleed', fed: 'feed', drank: 'drink', drunk: 'drunk', sang: 'sing', sung: 'sing', swore: 'swear',
  hung: 'hang', shook: 'shake', drove: 'drive', driven: 'drive', rode: 'ride', flew: 'fly', taken: 'take',
  took: 'take', made: 'make', got: 'get', gotten: 'get', came: 'come', left: 'left', mice: 'mouse',
};

/** Drop a doubled final consonant ("stopp" -> "stop"), but keep "ll", "ss" and "zz". */
function undouble(s) {
  const n = s.length;
  return n > 2 && s[n - 1] === s[n - 2] && !/[aeiouylsz]/.test(s[n - 1]) ? s.slice(0, -1) : s;
}

/**
 * A light word stemmer: folds endings so different forms of a word meet.
 * "hire", "hired", "hiring" -> "hir"; "pay", "paying", "paid" -> "pay";
 * "lonely", "loneliness" -> "lon". Keywords go through the same steps, so
 * they always find themselves.
 */
export function stem(word) {
  const w = String(word).toLowerCase();
  if (Object.prototype.hasOwnProperty.call(IRREGULAR, w)) return IRREGULAR[w] === w ? w : stem(IRREGULAR[w]);
  if (w.length <= 3) return w;
  let s = w;
  if (s.length > 6 && s.endsWith('ness')) s = s.slice(0, -4);
  if (s.length > 4 && s.endsWith('ies')) s = `${s.slice(0, -3)}y`;
  else if (s.length > 4 && s.endsWith('ied')) s = `${s.slice(0, -3)}y`;
  else if (s.length > 5 && s.endsWith('ing')) s = undouble(s.slice(0, -3));
  else if (s.length > 4 && s.endsWith('ed')) s = undouble(s.slice(0, -2));
  else if (/(ches|shes|sses|xes|zes)$/.test(s)) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('s') && !/(ss|us|is)$/.test(s)) s = s.slice(0, -1);
  if (s.endsWith('i')) s = `${s.slice(0, -1)}y`;
  if (s.length > 5 && s.endsWith('ly')) s = s.slice(0, -2);
  if (s.endsWith('i')) s = `${s.slice(0, -1)}y`;
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1);
  return s;
}

/** Split text into lowercase words (apostrophes dropped: "don’t" -> "dont", "couples’" -> "couples"). */
function tokenize(text) {
  return String(text || '').toLowerCase().replace(/[’'`‘]/g, '').match(/[a-z0-9]+/g) || [];
}

/** Words too common to mean anything on their own (they still count inside a phrase). */
const GENERIC = new Set(['god', 'gods', 'lord', 'jesus', 'christ', 'good', 'day', 'days', 'today', 'time', 'times',
  'life', 'thing', 'things', 'really', 'people', 'person', 'feel', 'feeling', 'think', 'make', 'get', 'go', 'see',
  'know', 'way', 'work', 'working', 'help', 'love', 'just', 'want', 'need', 'like', 'also', 'one', 'new', 'great',
  'well', 'lot', 'much', 'very', 'be', 'have', 'do', 'say', 'said', 'went', 'got', 'made', 'came', 'took', 'week',
  'morning', 'night', 'evening', 'year'].map(stem));

/** Keywords that mean someone may be in danger: the app then gently points to help. */
const DANGER = ['suicide', 'suicidal', 'kill myself', 'end my life', 'end it all', 'want to die', 'wish i was dead',
  'wish i were dead', 'hurt myself', 'self harm', 'no reason to live', 'better off without me', 'no point in living',
  'dont want to live', 'do not want to live', 'dont want to be here anymore', 'do not want to be here anymore',
  'dont want to be alive', 'do not want to be alive', 'want to disappear', 'wish i could disappear', 'wish i was never born',
  'want it to be over', 'want it all to be over', 'tired of living', 'taking my life', 'take my life'];

/** Turn a theme's keyword lists into matchers, once. */
function compile(theme) {
  if (theme.compiled) return theme.compiled;
  const out = [];
  const add = (list, weight) => {
    for (const kw of list || []) {
      const raw = String(kw).toLowerCase().trim();
      if (raw.endsWith('*')) {
        const prefix = raw.slice(0, -1).replace(/[’'`‘]/g, '');
        if (prefix.length >= 4) out.push({ kw, prefix, n: 1, weight });
        continue;
      }
      const stems = tokenize(raw).map(stem);
      if (!stems.length) continue;
      if (stems.length === 1 && GENERIC.has(stems[0])) continue;
      const w = weight === 0.5 ? 0.5 : weight + (stems.length >= 3 ? 1.5 : stems.length === 2 ? 1 : 0);
      out.push({ kw, stems, n: stems.length, weight: Math.min(w, 3) });
    }
  };
  add(theme.strong, 2);
  add(theme.words, 1);
  add(theme.weak, 0.5);
  for (const rule of theme.near || []) {
    const within = rule[rule.length - 1];
    const groups = rule.slice(0, -1).map((g) => new Set(g.map(stem)));
    out.push({ kw: 'near', near: groups, within, n: groups.length, weight: theme.nearWeight || 2.5 });
  }
  Object.defineProperty(theme, 'compiled', { value: out, enumerable: false });
  return out;
}

/** Prepare text once for matching against every theme. */
function prepare(text) {
  const tokens = tokenize(text);
  const stems = tokens.map(stem);
  const index = new Map();
  stems.forEach((s, i) => { if (!index.has(s)) index.set(s, []); index.get(s).push(i); });
  // Which sentence each word is in, so one idea isn't pieced together from two.
  const sentence = String(text || '').split(/[.!?;\n]+/).flatMap((part, n) => tokenize(part).map(() => n));
  // The words as written (with apostrophes), for quoting back.
  const raw = String(text || '').match(/[a-z0-9]+(?:[’'‘`][a-z0-9]+)*/gi) || [];
  return { tokens, stems, index, sentence, written: raw.length === tokens.length ? raw : tokens };
}

/**
 * Find one word from every group within `within` words of each other, in any
 * order, inside one sentence. Returns the closest { start, end }, or null.
 */
function findNear({ near, within }, { stems, sentence }) {
  let best = null;
  for (let i = 0; i < stems.length; i += 1) {
    if (!near.some((g) => g.has(stems[i]))) continue;
    // Give each group its own word, earliest first, starting with this one.
    const open = near.slice();
    let last = -1;
    for (let j = i; j < Math.min(stems.length, i + within) && open.length; j += 1) {
      if (sentence[j] !== sentence[i]) break;
      const g = open.findIndex((set) => set.has(stems[j]));
      if (g >= 0) { open.splice(g, 1); last = j; }
    }
    if (!open.length && (!best || last - i < best.end - best.start - 1)) best = { start: i, end: last + 1 };
  }
  return best;
}

/** Score one theme: phrases and strong words first; a word inside a phrase already counted isn't counted again. */
function scoreTheme(theme, prep) {
  const hits = [];
  for (const m of compile(theme)) {
    if (m.near) {
      const at = findNear(m, prep);
      if (at) hits.push({ m, ...at });
      continue;
    }
    if (m.prefix) {
      const i = prep.tokens.findIndex((t) => t.startsWith(m.prefix));
      if (i >= 0) hits.push({ m, start: i, end: i + 1 });
      continue;
    }
    for (const i of prep.index.get(m.stems[0]) || []) {
      let ok = true;
      for (let k = 1; k < m.n; k += 1) if (prep.stems[i + k] !== m.stems[k]) { ok = false; break; }
      if (ok) { hits.push({ m, start: i, end: i + m.n }); break; }
    }
  }
  hits.sort((a, b) => b.m.weight - a.m.weight || b.m.n - a.m.n);
  const kept = [];
  const inside = (a, b) => a.start >= b.start && a.end <= b.end;
  for (const h of hits) {
    // A word inside a phrase already counted adds nothing; nor does a weaker phrase around a word already counted.
    if (kept.some((k) => inside(h, k) || inside(k, h))) continue;
    kept.push(h);
  }
  const score = kept.reduce((sum, h) => sum + h.m.weight, 0);
  kept.sort((a, b) => b.m.weight - a.m.weight || b.m.n - a.m.n);
  // Only quote short stretches back; a loose idea across a long one reads oddly.
  const matched = [...new Set(kept.filter((h) => !h.m.near || h.end - h.start <= 4).map((h) => prep.written.slice(h.start, h.end).join(' ')))];
  return { theme, score, matched, keys: kept.map((h) => h.m.kw) };
}

/** Every theme that matches, best first (ties keep the order of THEMES). */
function rank(text) {
  const prep = prepare(text);
  return MATCHABLE.map((t) => scoreTheme(t, prep)).filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || THEMES.indexOf(a.theme) - THEMES.indexOf(b.theme));
}

const MIN_SCORE = 1;      // a theme counts as present from here
const CLEAR_SCORE = 1.5;  // a second idea must be at least this clear
const COMFORT_SCORE = 2;  // grief or crisis this clear decides the tone

/** Family themes, and the job-minded ones that mean something else beside them ("my kids give me purpose"). */
const FAMILY = new Set(['marriage', 'fatherhood', 'faithhome', 'brothers', 'parents']);
const JOB_MINDED = new Set(['purpose', 'serving', 'calling']);
const JOB_WORDS = new Set(['job', 'boss', 'office', 'project', 'meeting', 'team', 'client', 'customer', 'company',
  'manager', 'plant', 'factory', 'coworker', 'career', 'employee', 'shift', 'deadline'].map(stem));

/**
 * Work out what a piece of writing is about.
 * Returns { theme, matched, score, ranked } where matched lists the words from
 * the text that decided it (the fallback theme when nothing matches).
 */
export function analyse(text, { context = 'work' } = {}) {
  const ranked = rank(text);
  const top = ranked[0];
  if (top && top.score >= MIN_SCORE) return { theme: top.theme, matched: top.matched, score: top.score, ranked };
  return { theme: context === 'work' ? WORK_FALLBACK : DAY_FALLBACK, matched: [], score: 0, ranked };
}

/** Short sentences or clauses, each one idea. */
function ideas(text) {
  return String(text || '').split(/[.!?;\n]+|\s[-–—]\s/).map((s) => s.trim()).filter((s) => tokenize(s).length >= 3);
}

/** The first verse of a theme that isn't in `avoid`. */
function firstVerse(theme, avoid) {
  return theme.verses.find((r) => !avoid.has(r)) || theme.verses[0];
}

/**
 * Suggest verses for a piece of writing.
 * @param {string} text
 * @param {{ context?: 'work'|'journal', avoid?: string[] }} options
 *   context: 'work' always gives a verse (the Work screen); 'journal' gives
 *   one when something matches or the entry is more than a few words.
 *   avoid: verses shown on recent entries, not repeated where possible.
 *   seed: anything that differs between entries, so general verses vary.
 *   hints: theme keys to lean on when the words alone don't decide it.
 *   chosen: theme keys picked by tapping (how you showed up). Your own words
 *     lead; a choice gives the second verse, or the first when nothing else fits.
 * @returns {{ primary, second, options: string[], comfort: boolean, danger: boolean, fallback: boolean }}
 *   primary/second: { ref, theme, label, matched } (second may be null; primary is null for very short entries)
 *   options: every fitting verse, in order, for "Another verse"
 */
export function suggest(text, { context = 'journal', avoid = [], seed = '', hints = [], chosen = [] } = {}) {
  const avoidSet = new Set(avoid.filter(Boolean));
  const everything = rank(text);
  // Beside family, with no mention of a job, "purpose" and "leading" aren't about work.
  const homely = context === 'journal' && everything.some((r) => FAMILY.has(r.theme.key) && r.score >= MIN_SCORE)
    && !tokenize(text).some((t) => JOB_WORDS.has(stem(t)));
  const fitting = (list) => {
    if (!homely) return list;
    const kept = list.filter((r) => !JOB_MINDED.has(r.theme.key));
    // Purpose found in your family is about your family first.
    const i = kept.findIndex((r) => FAMILY.has(r.theme.key) && r.score >= 2);
    if (kept[0]?.theme.key === 'lifepurpose' && i > 0) kept.unshift(...kept.splice(i, 1));
    return kept;
  };
  const ranked = fitting(everything);
  const words = tokenize(text).length;
  const comfortRanked = ranked.filter((r) => r.theme.comfort);
  const comfort = comfortRanked.some((r) => r.score >= COMFORT_SCORE)
    || (ranked[0]?.theme.comfort && ranked[0].score >= MIN_SCORE);
  const danger = comfortRanked.some((r) => r.keys.some((k) => DANGER.includes(k)));
  const pool = comfort ? ranked.filter((r) => r.theme.comfort || r.theme.gentle) : ranked;
  const fallbackTheme = comfort ? BY_KEY.get('crisis') : context === 'work' ? WORK_FALLBACK : DAY_FALLBACK;

  const make = (r, ref) => ({ ref, theme: r.theme.key, label: r.theme.label, note: r.theme.note, matched: r.matched,
    hinted: Boolean(r.hinted) });
  let primary = null;
  let second = null;
  let top = pool[0] && pool[0].score >= MIN_SCORE ? pool[0] : null;
  if (!top && !comfort && (words > 4 || chosen.length)) {
    // Nothing clear: a hint (who it was with, the area it touches) beats a general verse.
    const theme = [...chosen, ...hints].map((k) => BY_KEY.get(k)).find((t) => t && !t.comfort);
    if (theme) top = { theme, score: MIN_SCORE, matched: [], keys: [], hinted: true };
  }

  if (top) {
    primary = make(top, firstVerse(top.theme, avoidSet));
    // Themes that lead with the same verse are really the same idea, so they don't make a second one.
    const distinct = (r) => r.theme !== top.theme && (comfort || !r.theme.comfort)
      && firstVerse(r.theme, avoidSet) !== primary.ref && r.theme.verses[0] !== top.theme.verses[0];
    // A second, different idea: a sentence the first theme doesn't touch...
    let next = null;
    if (!comfort) {
      const pick = chosen.map((k) => BY_KEY.get(k)).filter(Boolean)
        .map((theme) => ({ theme, score: MIN_SCORE, matched: [], keys: [], hinted: true })).find(distinct);
      if (pick) next = pick;
    }
    if (!next && !comfort) {
      const tops = ideas(text).map((s) => fitting(rank(s)))
        .filter((rs) => !rs.some((r) => r.theme === top.theme && r.score >= MIN_SCORE))
        .map((rs) => rs.filter(distinct))
        .filter((rs) => rs.length && rs[0].score >= CLEAR_SCORE);
      tops.sort((a, b) => b[0].score - a[0].score);
      if (tops.length) next = pool.find((r) => r.theme === tops[0][0].theme) || tops[0][0];
    }
    // ...or another theme that is clearly present across the whole entry.
    if (!next) {
      next = pool.slice(1).filter(distinct).find((r) => r.score >= 2 && r.score >= top.score * 0.6) || null;
    }
    if (next) {
      const ref = next.theme.verses.find((r) => r !== primary.ref && !avoidSet.has(r))
        || next.theme.verses.find((r) => r !== primary.ref);
      if (ref) second = make(next, ref);
    }
  } else if (context === 'work' || words > 4 || comfort) {
    const own = fallbackTheme.verses;
    const from = comfort ? 0 : hash(seed || text) % own.length; // vary the general verse from entry to entry
    const turned = { verses: [...own.slice(from), ...own.slice(0, from)] };
    primary = { ref: firstVerse(turned, avoidSet), theme: fallbackTheme.key, label: fallbackTheme.label,
      note: fallbackTheme.note, matched: [] };
  }

  const options = [];
  const push = (ref) => { if (ref && !options.includes(ref) && ref !== second?.ref) options.push(ref); };
  if (primary) {
    push(primary.ref);
    // "Another verse" visits each thing you wrote about in turn, then comes round again.
    const lists = [...new Set([top?.theme, ...pool.filter((x) => x.score >= MIN_SCORE).map((r) => r.theme),
      ...(comfort ? [] : chosen.map((k) => BY_KEY.get(k)).filter(Boolean))].filter(Boolean))].map((t) => t.verses);
    for (let n = 0; n < Math.max(0, ...lists.map((l) => l.length)); n += 1) lists.forEach((l) => push(l[n]));
    if (comfort) ['grief', 'crisis'].forEach((k) => BY_KEY.get(k).verses.forEach(push));
    else fallbackTheme.verses.forEach(push);
  }
  return { primary, second, options, comfort: Boolean(comfort), danger, fallback: Boolean(primary && !top) };
}

/** A small stable number from a string. */
function hash(text) {
  let h = 0;
  for (const c of String(text)) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/**
 * Choose a verse for a work event.
 * `avoid` is the verse (or verses) used last time, so it isn't repeated.
 * Returns { ref, theme, matched, second }.
 */
export function pickVerse(text, seed = '', { context = 'work', avoid = [] } = {}) {
  const s = suggest(text, { context, avoid: [].concat(avoid) });
  if (!s.primary) {
    const own = WORK_FALLBACK.verses;
    return { ref: own[hash(seed) % own.length], theme: WORK_FALLBACK.key, matched: [], second: null };
  }
  return { ref: s.primary.ref, theme: s.primary.theme, matched: s.primary.matched, second: s.second };
}

/** The next fitting verse after `currentRef` for this text (for "Another verse"). */
export function anotherVerse(text, currentRef, { context = 'work', exclude = [] } = {}) {
  const list = suggest(text, { context }).options.filter((r) => !exclude.includes(r) || r === currentRef);
  if (!list.length) return currentRef;
  const i = list.indexOf(currentRef);
  return list[(i + 1) % list.length];
}

/** The verses a theme can offer: its own, then the general "God at work" ones. */
function versesFor(theme) {
  return [...new Set([...theme.verses, ...FALLBACK.verses])];
}

/** The next verse after `currentRef` for this theme. */
export function nextVerse(themeKey, currentRef) {
  const list = versesFor(themeByKey(themeKey));
  const i = list.indexOf(currentRef);
  return list[(i + 1) % list.length];
}

export function themeByKey(key) {
  return BY_KEY.get(key) || FALLBACK;
}

export function verseText(ref) {
  return VERSES[ref] || '';
}
