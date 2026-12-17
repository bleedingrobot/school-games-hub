// @ts-nocheck: vendored Little City code (MIT, see vendor/littlecity/LICENSE); checked by its own project, not the hub.
// Grow a town: a river town, on generator 2's island for seed 10 (see grown-town.ts).
//
//   npm run shots -- grown-river

import { grownTown } from './grown-town';

export default grownTown('river', 10, 2, 'river');
