/** Blobby Beach Volley in the hub, on the shared two-player server function (src/data/duo.ts). */
import { useLocation, useNavigate } from 'react-router';
import { liveDuo } from '../../data/duo';
import { useMatchInAddress } from '../../duo/useDuoMatch';
import { VolleyGame } from './VolleyGame';

const backend = liveDuo('volley');

export function VolleyPlay() {
  const match = useMatchInAddress();
  const navigate = useNavigate();
  const friends = new URLSearchParams(useLocation().search).get('open') === 'friends';
  return <VolleyGame backend={backend} match={match} openFriends={friends} onLeaveMatch={() => navigate('/volley', { replace: true })} />;
}
