# Safe and Seen

**Live app:** https://rogersj02.github.io/prayer-life-/

A small, calm prayer companion for living out one daily prayer in how you treat people:

> God of rescue and restoration, I want to be a place of safety. I want to be the kind of person who makes space for others in such a way that it releases the melody of their lives. Come and clarify my vision, shape my heart, open my very life.
> (Yielding Prayer, Lectio 365, "Safe and Seen")

- **Morning**: pray the prayer, tap *Prayed it*, and read today's question.
- **Today**: an anchor verse, plus notes on moments (a short headline, and room to tell more if you want) with your wife, boys, family, team, friends, church or anyone else, and how you showed up: made space, listened well, stayed present, encouraged, prayed for them, apologised, forgave them, distracted, rushed to fix, got guarded, got short, got mentally frustrated, or just noting it (options are in `js/content.js`).
- **Prayed for me** (on Today): when someone prays for you, note it as a moment and choose **🙏 They prayed for me** under “Or was it something done for me?”. Pick who prayed, and add what they prayed in “Tell more”. These show with a gold tag, count in Your year (“Times someone prayed for me”), and get their own row under God showing up on the year timeline. To change a moment you already saved, tap Edit and pick “They prayed for me”.
- **Work**: open a work event (a meeting, a hard conversation, a decision), add some context if you like, and get a Bible verse about God at work in it, with a short note on why it fits. Tap “Show another verse” for a different one. Past work events are listed there and in the Journal. There's also a quick “Where did God show up?” note for anything worth remembering, at work or anywhere else; those notes appear in the Journal too.
- **Verse for today** (on Morning): a verse that follows where God has been moving. It looks at your recent “God showed up” notes and answered prayers, finds the strongest threads, and picks a verse for one of them each day, showing the note it came from. Before there’s anything to follow, it’s a verse about God already at work.
- **Evening**: three short prompts that save as you type. Tap **Save** and the form clears: tonight's answers are filed as a “✓ Filed tonight” card (and in the Journal under today). Tap **Edit or add to it** to change them.
- **Journal writing** (on Morning, and at the top of the Journal tab for any time of day): a roomy space to write about what’s going on in life. It saves as you type. Give it an optional **title** so it's easy to find later. Tap **Save** when you're done: the entry is folded under its heading (the title, or its first words, with the time and the themes it touches), the boxes clear for the next one, and a “✓ Journal entry saved” note pops up. Tap a folded entry to read it; **Edit** and **Delete** sit inside (Delete asks for a second tap). Entries show on their day in the Journal, are searchable, sync, export, and feed the threads in Your year.
- **Praying for** (on Morning): add prayer requests, and when God answers, tap **Answered** and note how.
- **Your year** (its own **Year** tab, with God showing up inside it): tap any number under “So far this year” to see the things behind it, newest first, with Edit on each. Tap **↗ Share** to make a phone-sized picture of your celebrations (times God showed up, times someone prayed for you, answered prayers, mornings prayed, plus your newest highlights if you choose). You see a preview first; then share the picture, or send it as a text, through the phone's share sheet (pick Messages). a year-long journey. It shows Day N of 365, how many times God showed up, answered prayers (and how long you prayed), a month-by-month record, and **threads**: themes that keep coming up across everything you write (29 areas, such as trust, your words, your work, your family, generosity, investing in people, gratitude, forgiveness and hope), each with a question to reflect on, a verse, and the entries behind it. The areas follow the four parts of the book *Leaving a Legacy* (the foundation, building a legacy every day, multiplying your legacy, a legacy that endures), using its anchor verses, plus a few signs of God at work (timing, healing, rest). The year page shows every area grouped by part with how often it has come up. Notes of where God showed up and answered prayers count double. Tap a recurring word to search the Journal for it. Threads come from simple word-spotting on the phone (`js/threads.js`), so open each one and judge for yourself.
- **Evening**: three short reflection prompts that save as you type.
- **Journal**: three chips at the top so nothing gets buried: **Write** (today's entries and page photos), **Past days** (search and filter by person) and **Keep** (backup, sync, reminder, names). Links underneath go to God showing up and Repentance & repair. Past days are folded: each shows its date and the headings of its entries, so you can skim and open just the one you want (or **Open all days**). Searching opens the matching days and entries.
- **Editing**: every saved moment, note, work event, journal entry, page caption, repentance entry and timeline season has an **Edit** button. Moments, notes and journal entries can also be **moved to Repentance & repair** from the edit sheet; the repair form opens prefilled and the original is taken out of the journal when you save. Saves show a short “✓ Saved” note at the bottom of the screen.

There's no login and no tracking. Everything is stored in `localStorage` on your phone, and it works offline. Optional **cloud sync** keeps an encrypted copy on your Netlify site (see below).

---

## Run it locally

You only need a simple static web server. Opening `index.html` straight from disk won't work, because ES modules and service workers need `http://`.

```bash
cd safe-and-seen
python3 -m http.server 8000
# or:  npx serve .
```

Then open <http://localhost:8000>.

To try it on your iPhone on the same Wi-Fi, open `http://<your-computer's-IP>:8000`. Offline mode and notifications need HTTPS, though, so deploy it (below) to get the full experience.

## Deploy for free

The app is plain files, so there's nothing to build.

### GitHub Pages
1. Create a new GitHub repository and push this folder's contents to it (`index.html` should be at the root).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute your app is live at `https://<username>.github.io/<repo>/` (for this repo: https://rogersj02.github.io/prayer-life-/).

All paths are relative, so it works from a sub-folder like this.

### Netlify
- **Drag and drop:** sign in at <https://app.netlify.com>, open **Sites**, and drop the `safe-and-seen` folder onto the page.
- **Or from Git:** choose "Import from Git", pick the repo, leave the build command empty and set the publish directory to `.` (`netlify.toml` already says this).

## Add it to your iPhone Home Screen
1. Open your deployed URL in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open it from the new icon. It runs full-screen and works offline.

> Safari and the Home Screen app keep **separate** data. Use the Home Screen app from the start, or export from one and import into the other.

## Morning reminder (optional)
Under **Journal → Keep → Morning reminder**:

- **Notify me**: on iPhone this only appears once the app has been added to the Home Screen (iOS 16.4+) and opened from there. A web app with no server can't wake itself up on a schedule, so this notification only arrives while the app is open or still running in the background. The app tells you when notifications aren't available and why.
- **Add to calendar** (recommended): downloads a `.ics` file with a 5-minute daily event and an alert at your chosen time. Open it to add it to Apple Calendar. This is the dependable option.
- Another reliable choice is an iOS **Shortcuts** personal automation ("Time of Day → Open App → Safe & Seen").

## Cloud sync (optional, private)

Turn it on in **Journal → Keep → Cloud sync** with a passphrase of at least 16 characters (a short sentence works well).

- Your journal is **encrypted on the phone** before it's sent, with a key made from your passphrase (PBKDF2-SHA-256, 600,000 rounds, then AES-256-GCM). The passphrase and key never leave the device.
- The server only stores the scrambled copy, filed under a hash of a token also made from the passphrase. Netlify can't read it, and can't tell whose it is.
- It syncs when the app opens, when you come back online, and a few seconds after each change. Use the same passphrase on another device to open the same journal there.
- Changes from different devices are merged: moments are combined, removals stay removed, and each evening answer keeps its most recent wording.
- **The passphrase can't be reset.** Keep it in a password manager or written down somewhere safe. Without it, the cloud copy can't be opened.
- **Turn off on this phone** stops syncing (both copies stay). **Delete the cloud copy** removes it from the server.

Sync needs the small function in `netlify/functions/vault.mts`, which stores data with Netlify Blobs, so it only works when the app is deployed on Netlify. On GitHub Pages the app works as before, without sync.

## Handwritten pages

Tap **✍️ Write by hand** in the writing card for a full-screen sheet of lined paper. The Pencil writes and a finger
scrolls; tap **Finger scrolls** to let a finger write too. Pages save after every stroke. **Done** puts the page with the
entry, **Next page** does the same and gives you a fresh one, and **Keep writing** opens a saved page again. An entry can
be typed, handwritten, or both. Each page is kept as a picture plus its strokes, encrypted and synced like a photo.

In the Journal writer, tap **📷 Add a photo of my handwritten page**. The photo belongs to the entry you're writing: it sits in a dashed box marked “goes with the entry you're writing”, and when you tap Save it moves into that entry's card (its heading shows “📷 1 page”). A photo saved with no writing is kept as a page on its own. Photos are shrunk and kept on the phone
(IndexedDB); with cloud sync on, each is encrypted before upload. Type or paste what the page says (iPhone Live
Text works well) and it joins search, threads and Your year like any other entry.

Each page is stored at about 150 to 300 KB. With cloud sync on, photos older than 30 days are cleared from the
phone (they stay in the cloud and download again when opened). **Journal → Keep → Space on this phone** shows
what the app uses and has a **Free up space now** button.

## Repentance & repair

For times you went your own way instead of God's. Log one from **Evening** (Log it) or **Today** (the link under
Save moment; after a moment where you shut down or pushed, it offers to carry that moment over). Note who it
affected, what was driving you, and what it led to. Later, **Make it right**: what you did (apologised, asked
forgiveness, made amends…), how it was received, where you saw grace, and what you want to do next time. Mark it
**Made right**, **Left with God**, or leave it **Still open**.

Open entries wait on the Repentance & repair page, one is gently raised on the Morning screen each day, and they
show under **Worth bringing** in For counseling. Made-right ones count as fruit. Patterns (what drives you most,
how long things usually stay open) and a yearly count are on the page and on Your year.

## God showing up (the year on a timeline)

Tap **✦ God showing up this year** (on Your year and Work) to see the calendar year month by month: where God
showed up, prayers answered, things made right, each area of repentance (what was driving you), and the themes
from *Leaving a Legacy*. Darker squares mean more that month; tap one to see the entries. Add **seasons and
events** (a trip, the holidays, a busy stretch) and they appear as bars across the top, so you can see whether
certain times of year go with certain patterns. A short summary names the busiest months and the seasons they
fall in.

## Travel

On **Morning** or **Today**, tap **Where am I today?** → Work trip or Personal trip when you travel, and Home when
you're back. Each trip is saved as a season on the year timeline (you can also add past trips there), Journal days
away get a ✈ tag, and the timeline's **Home and away** card compares an average week at home with an average week
away: times God showed up, times you went your own way, moments you shut down or made room, journal entries and
mornings prayed.

## For counseling

Your year has a **For counseling** section: entries from the last 30 days that may be worth talking through,
and fruit worth celebrating. Each can be copied as text or marked as brought. Built-in words are general on
purpose (this code is public); add your own words and a link to your counseling notes right there.
They are stored with your journal, never in the code.

**↗ Share wins** (next to Fruit to celebrate) makes a phone-sized “Fruit I'm seeing” picture to text to someone,
such as your counselor. Tick which wins go in (the fruit list starts ticked; good moments from the last 30 days
are there to add), and add wins in your own words, one per line. You see a preview before anything is sent.

## Back up your journal
Without cloud sync, your data lives only on your phone: if you clear Safari's website data or delete the app, it's gone. With or without sync, you can also keep your own copy:

- **Export JSON**: a full backup. Copy it into Notes or a file, or tap *Save as file*.
- **Export Markdown**: a readable copy of your journal.
- **Import a JSON backup**: merges a backup back in. Nothing is deleted; moments are matched so they aren't duplicated, and if a reflection differs, both versions are kept.

## Sample data
On first launch the app adds one example day (yesterday, marked **Sample**) so you can see how things look. It isn't counted in your prayer rhythm. Remove it with **Journal → Keep → Clear sample data**. It won't come back.

## About the prayer rhythm
The Morning screen counts mornings gently: "3 mornings in a row" or "You've prayed this on 12 mornings. Today is new." It never mentions a missed day or a broken streak.

## Customise
All the words are in `js/content.js`: the prayer, questions, verses, people chips and evening prompts. The verses for journal entries and work events live in `js/verses.js`: 219 NIV verses in 60 themes of everyday life, from hard conversations and hiring to marriage, sons, grief, loneliness and creation, plus gentle general verses for when nothing stands out. Each theme has keywords; the matcher folds word endings (pay, paid, paying), matches whole words only ("son" never matches "person"), scores phrases above single words, spots ideas however they’re worded (“light in others” and “what’s good in people” both mean seeing the good), ignores very common words like God, good and day on their own, and picks the best theme, with a second verse when an entry clearly holds a second idea. Entries about grief or crisis only ever get comfort verses. Tap **Another verse** on an entry to see other fitting ones. It all runs on the phone, so nothing you write is sent anywhere to choose a verse. After changing themes, run `node tests/verses.test.mjs`. Colours and fonts are CSS variables at the top of `css/styles.css`.

**After changing any file, bump `VERSION` in `sw.js`** (for example to `'v2'`) so installed copies pick up the update. The app refreshes in the background and shows the new version the next time it opens.

## Files

```
index.html              App shell and bottom tab bar
manifest.webmanifest    Install details (name, icons, colours)
sw.js                   Service worker: offline cache and notification taps
css/styles.css          All styles, with light and dark mode and reduced motion
js/app.js               Starts the app and switches screens (#pray, #carry, #reflect, #journal)
js/content.js           Prayer, questions, verses, prompts
js/verses.js            Verse library and matcher (journal entries and work events)
js/entry-verses.js      The verse shown under each journal entry
js/store.js             Saved data (localStorage), rhythm, sample day, import/export JSON, merging
js/crypto.js            Passphrase → key, and encrypt/decrypt (Web Crypto)
js/sync.js              Cloud sync: download, merge, upload
netlify/functions/vault.mts  The only server code: stores one encrypted copy per passphrase
package.json            Lists what the sync function needs on Netlify
js/export.js            Markdown export
js/reminders.js         Notification support checks and the .ics calendar reminder
js/dates.js, js/dom.js  Small helpers
js/views/*.js           One file per screen (morning, today, work, evening, journal, settings, cloud)
icons/                  App icons (SVG source and PNGs)
```

## Accessibility
- Semantic landmarks, real labels on every field, and radio groups with legends.
- A visible focus ring, a skip link, and focus that moves to the heading when you change screens.
- Tap targets are at least 44–48px, and inputs are 16px or larger so iOS doesn't zoom.
- Light and dark mode follow your phone's setting. Animation is turned off when Reduce Motion is on.

Scripture quotations are from the Holy Bible, New International Version® (NIV®).
