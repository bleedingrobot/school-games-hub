// @ts-nocheck: vendored Little City code (MIT, see vendor/littlecity/LICENSE); checked by its own project, not the hub.
// Grow a town: a hill town, on generator 2's island for seed 5 (see grown-town.ts).
//
//   npm run shots -- grown-hill

import { grownTown } from './grown-town';

export default grownTown('hill', 5, 2, 'hill');
