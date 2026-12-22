// All the words in the game. One file an area; add one with an import and a spread.
import bosses from './bosses.js';
import heroes from './heroes.js';
import world from './world.js';
import screens from './screens.js';
import battle from './battle.js';

export default { ...bosses, ...heroes, ...world, ...screens, ...battle };
