// The places in Rail Builder (they stand where Wikipedia stands in Train of Thought's rules). There is no network laid out
// in advance: a place exists once you tap the ground to build there, and it links only to the stations you join it to.
// Games Hub: each place has a friendly town name instead of p1, p2, and a saved railway brings its names back.

const FIRST = [
  'Apple', 'Bramble', 'Button', 'Clover', 'Daisy', 'Fern', 'Honey', 'Kiwi', 'Maple', 'Mossy', 'Otter', 'Pebble',
  'Pine', 'Puddle', 'Rose', 'Sunny', 'Thistle', 'Willow', 'Acorn', 'Badger', 'Biscuit', 'Cherry', 'Copper', 'Dandy',
  'Elder', 'Feather', 'Foxglove', 'Ginger', 'Hazel', 'Juniper', 'Kōwhai', 'Lantern', 'Meadow', 'Nutmeg', 'Owl',
  'Pippin', 'Quill', 'Robin', 'Saffron', 'Tui', 'Velvet', 'Wren', 'Totara', 'Puffin', 'Marble', 'Toffee', 'Kauri',
];
const LAST = [
  'brook', 'ford', 'field', ' Hill', ' Bay', 'ton', ' Vale', ' Cove', 'wick', ' Falls', ' Creek', ' Green', ' Point',
  ' Hollow', ' Junction', ' Flats', ' Glen', ' Cross', ' Beach', ' Valley', ' Springs', ' Heights', ' Park', ' Landing',
];

function mix(a) {
  a = Math.imul(a ^ (a >>> 16), 0x85ebca6b);
  a = Math.imul(a ^ (a >>> 13), 0xc2b2ae35);
  return (a ^ (a >>> 16)) >>> 0;
}
const hash = (seed, n) => mix(mix(seed >>> 0 || 1) ^ mix((n | 0) + 0x9e3779b9)) / 4294967296;

export function createPlaces(seed = 1) {
  const linked = new Map(); // title -> Set of linked titles
  const pop = new Map(); // title -> popularity, how busy its passengers make it
  let made = 0;

  function nameFor(n) {
    for (let tries = 0; tries < 400; tries++) {
      const i = Math.floor(hash(seed, n * 31 + tries) * FIRST.length);
      const j = Math.floor(hash(seed ^ 0x5bd1e995, n * 17 + tries) * LAST.length);
      const name = FIRST[i] + LAST[j];
      if (!linked.has(name)) return name;
    }
    return `Station ${n + 1}`;
  }

  function add(title) {
    linked.set(title, new Set());
    let h = seed >>> 0; // the same place is always as busy, so a saved railway comes back the same
    for (let i = 0; i < title.length; i++) h = Math.imul(h ^ title.charCodeAt(i), 16777619) >>> 0;
    pop.set(title, 0.15 + 0.7 * (mix(h) / 4294967296));
    made++;
    return title;
  }
  const START = add(nameFor(0));

  /** Links two places both ways. */
  function join(a, b) {
    if (a === b || !linked.has(a) || !linked.has(b)) return false;
    linked.get(a).add(b);
    linked.get(b).add(a);
    return true;
  }

  /** A new place, linked to `from`. `title` brings back a saved place's name. */
  function create(from, title = null) {
    const name = title && !linked.has(title) ? title : nameFor(made);
    add(name);
    join(from, name);
    return name;
  }

  /** Forgets a place that was never built. */
  function forget(title) {
    if (title === START || !linked.has(title)) return;
    for (const other of linked.get(title)) linked.get(other)?.delete(title);
    linked.delete(title);
    pop.delete(title);
  }

  const links = (title) => [...(linked.get(title) || [])];
  const stub = (title) => ({ title, kind: 'article', description: '', popularity: pop.get(title) });
  const article = (title) => ({ ...stub(title), summary: '', thumbnail: null, url: '', leadLinks: links(title), links: links(title) });

  return {
    START,
    links,
    create,
    join,
    forget,
    stub,
    async randomStart() { return article(START); },
    async getArticle(title) {
      if (!linked.has(title)) throw new Error(`No place ${title}`);
      return article(title);
    },
    async getStubs(titles) {
      const out = new Map();
      for (const t of titles) if (linked.has(t)) out.set(t, stub(t));
      return out;
    },
    async getArticleHtml() { return ''; },
  };
}
