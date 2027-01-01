/**
 * export.js
 * Turns the journal into readable Markdown, for printing, sharing or
 * pasting into a notes app. (For a backup you can import again, use JSON.)
 */

import { listDays, listPrayers } from './store.js';
import {
  DRIVERS, EVENING_PROMPTS, PRAYERS, REPAIR_ACTIONS, REPAIR_STATUS,
} from './content.js';
import { dayKey, formatDay, formatTime } from './dates.js';
import { verseText } from './verses.js';
import { kindsText } from './moment-kinds.js';

export function exportMarkdown() {
  const out = ['# Safe and Seen: Journal', '', ...PRAYERS.flatMap((p) => [`> ${p.stanzas.join(' ')}`, `> (${p.source})`, ''])];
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
        out.push(`- ${formatTime(m.at)}, **${m.who}**: ${m.text} _(${kindsText(m, { lower: true })})_`);
        if (m.note) out.push(`  ${m.note.trim().replace(/\s*\n\s*/g, ' ')}`);
      }
      out.push('');
    }

    for (const pg of day.pages) {
      const named = day.entries.find((e) => e.id === pg.entry)?.title;
      out.push(`_Handwritten page (photo)${named ? `, “${named}”` : ''}, ${formatTime(pg.at)}_`, '', pg.text.trim() || '_(photo only)_', '');
    }
    const written = day.entries.filter((e) => e.text.trim());
    if (written.length) {
      out.push('### Journal', '');
      for (const e of written) out.push(`_${formatTime(e.at)}_`, '', e.text.trim(), '');
    }

    if (day.repents.length) {
      out.push('### Repentance & repair', '');
      const one = (s) => s.trim().replace(/\s*\n\s*/g, ' ');
      for (const r of day.repents) {
        out.push(`- ${formatTime(r.at)}${r.who ? `, **${r.who}**` : ''}: ${one(r.text)} _(${REPAIR_STATUS[r.status].toLowerCase()})_`);
        if (r.drivers.length) out.push(`  Driving me: ${r.drivers.map((d) => DRIVERS[d]).join(', ')}`);
        if (r.led) out.push(`  It led to: ${one(r.led)}`);
        if (r.prayer) out.push(`  Prayer: ${one(r.prayer)}`);
        if (r.repair) {
          if (r.repair.actions.length) out.push(`  What I did: ${r.repair.actions.map((a) => REPAIR_ACTIONS[a]).join(', ')}`);
          if (r.repair.text) out.push(`  How I made it right: ${one(r.repair.text)}`);
          if (r.repair.grace) out.push(`  Where I saw grace: ${one(r.repair.grace)}`);
          if (r.repair.next) out.push(`  Next time: ${one(r.repair.next)}`);
        }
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

    const answers = EVENING_PROMPTS.filter((p) => day.reflection[p.key].trim());
    if (answers.length) {
      out.push('### Evening reflection', '');
      for (const p of answers) out.push(`**${p.label}**`, '', day.reflection[p.key].trim(), '');
    }
  }
  return out.join('\n');
}
