// World history for Live Earth (?mode=history). Names of eras are [한국어, English, Español, 日本語].
// Events are in history/events.json, oldest first; `id` is the English title, `to` lists the events it influenced,
// `cc` today's countries as ISO codes, `src` the English Wikipedia article or web page it was checked against, `ca` marks an approximate, traditional or disputed date. Years before 1 are BCE (-221 = 221 BCE);
// from -10000 down they count years before the present. The text is in history/<language>.json as id: [title, city, text].
export const ERAS = [
  { to: -3300, name: ['선사 시대', 'Prehistory', 'Prehistoria', '先史時代'] },
  { to: 500, name: ['고대', 'Ancient', 'Antigua', '古代'] },
  { to: 1450, name: ['중세', 'Medieval', 'Media', '中世'] },
  { to: 1750, name: ['근세', 'Early modern', 'Moderna', '近世'] },
  { to: 1914, name: ['근대', 'Age of revolutions', 'Revoluciones', '近代'] },
  { to: 1946, name: ['세계대전', 'World wars', 'Guerras mundiales', '世界大戦'] },
  { to: 1992, name: ['냉전', 'Cold War', 'Guerra Fría', '冷戦'] },
  { to: 2008, name: ['세계화', 'Globalisation', 'Globalización', 'グローバル化'] },
  { to: Infinity, name: ['최근', 'Recent', 'Actualidad', '近年'] },
];

export async function loadEvents(lang) {
  const [events, text] = await Promise.all(['events', lang].map(async (name) => (await fetch(`history/${name}.json?v=checked`)).json()));
  const index = new Map(events.map((ev, i) => [ev.id, i]));
  for (const ev of events) {
    [ev.title, ev.city, ev.text] = text[ev.id];
    Object.assign(ev, { countries: ev.cc, era: ERAS.findIndex((era) => ev.year < era.to), causes: [], effects: (ev.to ?? []).map((id) => index.get(id)) });
  }
  events.forEach((ev, i) => ev.effects.forEach((k) => events[k].causes.push(i)));
  console.assert(events.every((ev, i) => ev.era >= 0 && (!i || events[i - 1].year <= ev.year) && ev.effects.every((k) => k > i)), 'events are in order, and links name real, later events');
  return events;
}
