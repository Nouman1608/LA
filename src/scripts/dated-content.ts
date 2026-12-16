/**
 * Swaps wording on a date, with no new publish needed: an element with data-until="YYYY-MM-DD"
 * is hidden from the start of that day in Pakistan, and one with data-from is shown from then.
 * Write the data-from element with `hidden`. Without JavaScript the earlier wording stays.
 */
const started = (day: string | undefined) => Date.now() >= Date.parse(`${day}T00:00:00+05:00`);

for (const el of document.querySelectorAll<HTMLElement>('[data-until], [data-from]')) {
  const { from, until } = el.dataset;
  el.hidden = from ? !started(from) : started(until);
}
