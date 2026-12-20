/**
 * Reading a saved Thrill Park park (OpenCoaster's save: "COSV", a header length, a JSON header, then binary arrays), gzipped
 * and sent as base64. The server reads only the header: how many rides and guests, the park rating and value, and whether the
 * scenario was won. These count for achievements and the trophy, never for maths.
 *
 * Exports (keep stable): ParkFacts, readParkHeader, readParkText, SAVE_MAGIC
 */
export const SAVE_MAGIC = 0x56534f43;
/** OpenCoaster's ScenarioStatus.Won. */
const WON = 1;

export interface ParkFacts {
  rides: number;
  guests: number;
  rating: number;
  value: number;
  cash: number;
  won: boolean;
}

interface Header {
  stores?: { rides?: { count?: unknown }; guests?: { count?: unknown } };
  economy?: { parkRating?: unknown; parkValue?: unknown; cash?: unknown };
  scenario?: { status?: unknown };
}

const whole = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);

/** The facts from an unzipped save, or null if it isn't an OpenCoaster save. */
export function readParkHeader(bytes: Uint8Array): ParkFacts | null {
  if (bytes.byteLength < 8) return null;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dv.getUint32(0, true) !== SAVE_MAGIC) return null;
  const length = dv.getUint32(4, true);
  if (length <= 0 || length > 2_000_000 || 8 + length > bytes.byteLength) return null;
  try {
    const h = JSON.parse(new TextDecoder().decode(bytes.subarray(8, 8 + length))) as Header | null;
    if (!h || typeof h !== 'object' || !h.economy || !h.stores) return null;
    return {
      rides: whole(h.stores?.rides?.count),
      guests: whole(h.stores?.guests?.count),
      rating: whole(h.economy?.parkRating),
      value: whole(h.economy?.parkValue),
      cash: Math.trunc(Number(h.economy?.cash) || 0),
      won: h.scenario?.status === WON,
    };
  } catch {
    return null;
  }
}

function fromBase64(text: string): Uint8Array | null {
  try {
    const raw = atob(text);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

/** The facts from a saved park as sent (gzipped, base64), or null if it can't be read. */
export async function readParkText(text: unknown, maxLength: number): Promise<ParkFacts | null> {
  if (typeof text !== 'string' || text.length === 0 || text.length > maxLength) return null;
  const zipped = fromBase64(text);
  if (!zipped) return null;
  try {
    const stream = new Blob([zipped as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
    return readParkHeader(new Uint8Array(await new Response(stream).arrayBuffer()));
  } catch {
    return null;
  }
}
