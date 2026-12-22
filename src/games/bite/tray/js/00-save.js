// ---------- saves: the one door to localStorage ----------
// Every bite.* key is read and written here and nowhere else; the hub page keeps them for the pupil. Each read stands
// alone: a key that is missing, blocked or broken gives its default. A write the browser refuses is dropped.
const save = {
  str(k, def = null) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? def : v;
    } catch (e) {
      return def;
    }
  },
  // a whole number, or def when the key is missing or not a number
  int(k, def = 0) {
    const n = parseInt(save.str(k), 10);
    return Number.isNaN(n) ? def : n;
  },
  // a parsed JSON value, or def when the key is missing or does not parse; a stored null also gives def
  json(k, def = null) {
    const v = save.str(k);
    if (v === null) return def;
    try {
      const o = JSON.parse(v);
      return o === null ? def : o;
    } catch (e) {
      return def;
    }
  },
  has(k) {
    return save.str(k) !== null;
  },
  set(k, v) {
    const s = typeof v === 'string' ? v : JSON.stringify(v);
    if (save.str(k) === s) return;
    try {
      localStorage.setItem(k, s);
    } catch (e) {}
    hubDirty();
  },
};
