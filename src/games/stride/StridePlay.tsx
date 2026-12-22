/** Iron Stride in the hub, on the school's `stride` server function (src/data/stride.ts). */
import { liveStride } from '../../data/stride';
import { StrideGame } from './StrideGame';

export function StridePlay() {
  return <StrideGame backend={liveStride} />;
}
