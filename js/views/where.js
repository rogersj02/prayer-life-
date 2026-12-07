/**
 * views/where.js — "Where am I today?" Home · Work trip · Personal trip.
 * Shown on Morning and Today. Choosing a trip starts it as a season on the
 * year timeline; choosing Home ends it. The timeline then compares your
 * entries at home and away.
 */

import { formatDay } from '../dates.js';
import { currentTrip, setWhere } from '../store.js';
import { esc, $, flash } from '../dom.js';

const OPTIONS = [
  ['home', 'Home'],
  ['work', 'Work trip'],
  ['personal', 'Personal trip'],
];

export function renderWhere(box) {
  const trip = currentTrip();
  const where = trip ? trip.kind : 'home';
  const name = `where-${Math.random().toString(36).slice(2, 7)}`; // unique per screen
  box.innerHTML = `
    <fieldset class="where">
      <legend>Where am I today?</legend>
      <div class="chips where-chips">
        ${OPTIONS.map(([value, label]) => `
          <label class="chip"><input type="radio" name="${name}" value="${value}"${value === where ? ' checked' : ''}>
            <span>${value === 'home' ? '⌂' : '✈'} ${esc(label)}</span></label>`).join('')}
      </div>
      <p class="status where-status" role="status"></p>
      <p class="muted small where-note">${trip
        ? `On a ${trip.kind === 'work' ? 'work' : 'personal'} trip since ${esc(formatDay(trip.start))}. Tap Home when you’re back.`
        : 'Tap a trip when you travel, so you can see how being away shapes your days.'}</p>
      <p class="small"><a href="#timeline">See travel on your year →</a></p>
    </fieldset>`;
  box.querySelectorAll('input[type=radio]').forEach((input) =>
    input.addEventListener('change', () => {
      setWhere(input.value);
      renderWhere(box);
      $(`input[value="${input.value}"]`, box)?.focus();
      flash($('.where-status', box), input.value === 'home'
        ? 'Welcome home. The trip is saved on your timeline.'
        : `Safe travels. Marked as a ${input.value === 'work' ? 'work' : 'personal'} trip from today.`, 4000);
    }));
}
