/**
 * export.js
 * Turns the journal into readable Markdown, for printing, sharing or
 * pasting into a notes app. (For a backup you can import again, use JSON.)
 */

import { listDays } from './store.js';
import { EVENING_PROMPTS, MOMENT_KINDS, PRAYER } from './content.js';
import { formatDay, formatTime } from './dates.js';
import { verseText } from './verses.js';

export function exportMarkdown() {
  const out = ['# Safe and Seen: Journal', '', `> ${PRAYER.stanzas.join(' ')}`, `> (${PRAYER.source})`, ''];
  const days = listDays();
  if (!days.length) out.push('_Nothing written yet._');

  for (const day of days) {
    out.push(`## ${formatDay(day.date)} (${day.date})${day.sample ? ' _sample_' : ''}`, '');
    if (day.prayed) out.push('Prayed the prayer this morning.', '');

    if (day.moments.length) {
      out.push('### Moments', '');
      for (const m of day.moments) {
        out.push(`- ${formatTime(m.at)}, **${m.who}**: ${m.text} _(${MOMENT_KINDS[m.kind].short.toLowerCase()})_`);
      }
      out.push('');
    }

    if (day.noticed.length) {
      out.push('### Where God showed up', '');
      for (const n of day.noticed) out.push(`- ${formatTime(n.at)}: ${n.text.replace(/\s+/g, ' ')}`);
      out.push('');
    }

    if (day.work.length) {
      out.push('### Work', '');
      for (const w of day.work) {
        out.push(`- ${formatTime(w.at)}, **${w.title}**${w.context ? `: ${w.context.replace(/\s+/g, ' ')}` : ''}`);
        if (w.verse) out.push(`  > ${verseText(w.verse)} (${w.verse}, NIV)`);
      }
      out.push('');
    }

    const written = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
    if (written.length) {
      out.push('### Evening reflection', '');
      for (const p of written) out.push(`**${p.label}**`, '', day.reflection[p.key].trim(), '');
    }
  }
  return out.join('\n');
}
