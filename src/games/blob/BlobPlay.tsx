/** Blob Knight in the hub, on the school's `blob` server function (src/data/blob.ts). */
import { liveBlob } from '../../data/blob';
import { BlobGame } from './BlobGame';

export function BlobPlay() {
  return <BlobGame backend={liveBlob} />;
}
