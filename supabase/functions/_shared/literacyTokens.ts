/**
 * Literacy for the games that hand out their own questions in the browser (Gem Keep, Maths Monsters, Wormholes & Black Holes). The
 * question bank never goes there, so the `literacy` function sends each question with its answer sealed in a token only the server
 * can open, and marks the token it gets back. A marked answer gets a receipt, so a game whose saves are checked (Monsters,
 * Wormholes) can show how the answer went. Nothing is kept in the database.
 */
import { stamper } from './stamp';

const encoder = new TextEncoder();
const base64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (text: string) => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

/** Seals text for one purpose and opens it again: null for anything it didn't seal. */
export function sealer(secret: string, purpose: string) {
  if (!secret) throw new Error('No server key.');
  let key: Promise<CryptoKey> | null = null;
  const ready = () =>
    (key ??= crypto.subtle
      .digest('SHA-256', encoder.encode(`school-games-hub:${purpose}:${secret}`))
      .then((raw) => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])));
  return {
    async seal(text: string): Promise<string> {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await ready(), encoder.encode(text)));
      return `${base64Url(iv)}.${base64Url(sealed)}`;
    },
    async open(token: string): Promise<string | null> {
      try {
        const [iv, sealed] = token.split('.').map(fromBase64Url);
        return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await ready(), sealed));
      } catch {
        return null;
      }
    },
  };
}

/** Receipts for marked answers, "<question>.<1 right, 0 wrong>.<stamp>", good only for the player who answered. */
export function receipts(secret: string) {
  const stamp = stamper(secret, 'literacy-receipt');
  const make = async (player: string, id: string, right: boolean): Promise<string> => `${id}.${right ? 1 : 0}.${await stamp(`${player}:${id}:${right ? 1 : 0}`)}`;
  return {
    make,
    async good(player: string, receipt: unknown): Promise<boolean> {
      const [, id, right] = /^([0-9a-f]{32})\.([01])\.[\w-]{43}$/.exec(typeof receipt === 'string' ? receipt : '') ?? [];
      return !!secret && !!id && receipt === (await make(player, id, right === '1'));
    },
  };
}
