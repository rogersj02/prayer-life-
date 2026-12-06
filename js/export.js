/**
 * export.js
 * Turns the journal into readable Markdown, for printing, sharing or
 * pasting into a notes app. (For a backup you can import again, use JSON.)
 */

import { listDays, listPrayers } from './store.js';
import { EVENING_PROMPTS, MOMENT_KINDS, PRAYER } from './content.js';
import { dayKey, formatDay, formatTime } from './dates.js';
import { verseText } from './verses.js';

export function exportMarkdown() {
  const out = ['# Safe and Seen: Journal', '', `> ${PRAYER.stanzas.join(' ')}`, `> (${PRAYER.source})`, ''];
  const days = listDays();
  const { open, answered } = listPrayers();
  if (!days.length && !open.length && !answered.length) out.push('_Nothing written yet._');

  if (open.length || answered.length) {
    out.push('## Prayers', '');
    for (const p of open) out.push(`- ${p.text} _(praying since ${formatDay(dayKey(new Date(p.at)))})_`);
    for (const p of answered) {
      out.push(`- ✓ ${p.text} _(answered ${formatDay(dayKey(new Date(p.answeredAt)))})_${p.answer ? `: ${p.answer.replace(/\s+/g, ' ')}` : ''}`);
    }
    out.push('');
  }

  for (const day of days) {
    out.push(`## ${formatDay(day.date)} (${day.date})${day.sample ? ' _sample_' : ''}`, '');
    if (day.prayed) out.push('Prayed the prayer this morning.', '');

    if (day.moments.length) {
      out.push('### Moments', '');
      for (const m of day.moments) {
        out.push(`- ${formatTime(m.at)}, **${m.who}**: ${m.text} _(${MOMENT_KINDS[m.kind].short.toLowerCase()})_`);
        if (m.note) out.push(`  ${m.note.trim().replace(/\s*\n\s*/g, ' ')}`);
      }
      out.push('');
    }

    for (const pg of day.pages) {
      out.push(`_Handwritten page (photo), ${formatTime(pg.at)}_`, '', pg.text.trim() || '_(photo only)_', '');
    }
    const written = day.entries.filter((e) => e.text.trim());
    if (written.length) {
      out.push('### Journal', '');
      for (const e of written) out.push(`_${formatTime(e.at)}_`, '', e.text.trim(), '');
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

    const answers = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
    if (answers.length) {
      out.push('### Evening reflection', '');
      for (const p of answers) out.push(`**${p.label}**`, '', day.reflection[p.key].trim(), '');
    }
  }
  return out.join('\n');
}
