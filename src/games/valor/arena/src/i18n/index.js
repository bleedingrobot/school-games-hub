// The game's words. English only (the original's language switch is taken out).
import en from './en/index.js';

export const CATALOGS = { en };

const fill = (text, params) => (params
  ? text.replace(/\{(\w+)\}/g, (match, name) => (Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match))
  : text);

export function t(key, params) {
  const value = Object.prototype.hasOwnProperty.call(en, key) ? en[key] : undefined;
  if (value === undefined) return key;
  return Array.isArray(value) ? value.map((v) => fill(v, params)) : fill(value, params);
}
