const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./MathsFocusCard-Sl79E4Uv.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./jsx-runtime-bWfWZBRE.js","./profile-Cd519782.js","./supabase-DvvZNEBB.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./focus-BKraHPbi.js","./place-3nR5JgA_.js","./focus-DrfIQcIq.js","./MathsFocusCard-lETZL88K.css","./MathsPathCard-cDEsAlAl.js","./ladder-B3nY03dU.js","./lib-BpAMa-ZI.js","./preload-helper-u78yZ8EC.js","./hooks-DndnuZ8k.js","./AuthContext-bSOSpC-1.js","./MathsPathCard-CKvRYTiA.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as GAMES$1 } from "./registry-CrLE76EO.js";
import "./supabase-DvvZNEBB.js";
import "./classSettings-BdKcg3Cg.js";
import "./profile-Cd519782.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import "./engine-L9p6a3vm.js";
import "./multiplayer-YK1nK4Dy.js";
import "./speech-B5eBjngU.js";
import "./earnedPictures-C7kiZu_8.js";
import "./trophies-BX24VIqB.js";
import { Hn as bashers_default } from "./index-BBKM3kX_.js";
import "./clock-B_P4hoKW.js";
import "./seasonRoad-eQEnQLkx.js";
import "./botGames-D8xilbyv.js";
import "./progress-CYFQp6w2.js";
import "./weather-CFT8LOMC.js";
import "./AuthContext-bSOSpC-1.js";
import "./century-C68RitsS.js";
import { t as attic_default } from "./attic-DbE2kPlv.js";
import "./classSwitches-DEdWiKiV.js";
import "./NextPartChip-0HNYeQW8.js";
import { t as blocky_default } from "./blocky-CKpVYpgO.js";
import { t as boat_default } from "./boat-BF2c5y4T.js";
import "./progress-DN0h5dVW.js";
import "./AvatarImage-CyRJFL-N.js";
import { t as catduck_default } from "./catduck-8ntE_Tst.js";
import "./BotLevelPicker-DxhNtYPR.js";
import { t as claw_small_default } from "./claw-small-CZFL8lVb.js";
import { t as cranky_default } from "./cranky-BuMN6wXe.js";
import { t as crayon_default } from "./crayon-Z4UU4g9C.js";
import { t as derby_default } from "./derby-DApo97WV.js";
import { t as discdogs_default } from "./discdogs-C4qa5Bqh.js";
import { t as doodle_default } from "./doodle-Uj6bIdwZ.js";
import { t as fruit_default } from "./fruit-BGMixk2T.js";
import { t as golf_default } from "./golf-BDDiYWHi.js";
import { t as halfpipe_default } from "./halfpipe-BNmRXYLo.js";
import { t as hockey_default } from "./hockey-GUt_ABet.js";
import { t as hotair_default } from "./hotair-zng9_CHs.js";
import { t as kaiju_default } from "./kaiju-BCY1-9Hq.js";
import { t as klepto_default } from "./klepto-Q7X763Rg.js";
import { t as magicstar_default } from "./magicstar-CYwROWJH.js";
import { t as match_default } from "./match-BOJgbQ-z.js";
import { t as menagerie_small_default } from "./menagerie-small-DVScwX4w.js";
import { t as merry_default } from "./merry-CEn6jpAc.js";
import { t as moon_default } from "./moon-BevYS9C_.js";
import { t as parkour_default } from "./parkour-BB75Q1tS.js";
import { t as plane_default } from "./plane-CxyUAlfe.js";
import { t as pulsegrid_default } from "./pulsegrid-C24rasVs.js";
import { t as quimble_default } from "./quimble-KdaRTknm.js";
import { t as rails_default } from "./rails-BTupwDLT.js";
import { t as roadster_default } from "./roadster-COkDKNhE.js";
import { t as rugby_default } from "./rugby-DlkGfSOK.js";
import { t as safari_default } from "./safari-BfkqN03g.js";
import { t as skybreak_default } from "./skybreak-DTQnZstm.js";
import { t as skyway_default } from "./skyway-DSMSVrtM.js";
import { t as snack_small_default } from "./snack-small-Cv_0zk7U.js";
import { t as snowdrift_default } from "./snowdrift-CtnJffAf.js";
import { t as spout_small_default } from "./spout-small-DvAFpZhR.js";
import { t as squirm_default } from "./squirm-CFdGN0FE.js";
import { t as tanks_default } from "./tanks-DyqNe3EL.js";
import { t as wand_default } from "./wand-I4VnrXz4.js";
import { t as whisker_default } from "./whisker-DfXeNsX8.js";
import { t as wobble_default } from "./wobble-C9mkecxX.js";
import "./saved-W4B_fg3B.js";
//#region src/data/boards.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
//#endregion
//#region src/data/homePage.ts
/**
* A card's part of the home page's answer. Shown anywhere else (no answer), or if the answer has no such part, the card asks for
* itself. If the home page's one request failed, this fails too, so the card shows what it shows when its own request fails.
*/
function partOf(homePage, part, read, own) {
	if (!homePage) return own();
	return homePage.then((home) => part in home.parts ? read(home.parts[part]) : own());
}
require_jsx_runtime();
//#endregion
//#region src/assets/home/101-small.webp?url
var _101_small_default = new URL("101-small-Db2Yg5Z9.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/101.webp?url
var _101_default = new URL("101-B6gYdId5.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/archery-small.webp?url
var archery_small_default = new URL("archery-small-5G_MX5Xs.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/archery.webp?url
var archery_default = new URL("archery-D4xLBpxQ.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/attic-small.webp?url
var attic_small_default = new URL("attic-small-Bn6rDuPA.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/bashers-small.webp?url
var bashers_small_default = new URL("bashers-small-DpfgtGR6.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/beanstalk-small.webp?url
var beanstalk_small_default = new URL("beanstalk-small-BoTpLwko.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/beanstalk.webp?url
var beanstalk_default = new URL("beanstalk-6K9ddXp-.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/blocky-small.webp?url
var blocky_small_default = new URL("blocky-small-DvS3tSmt.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/boat-small.webp?url
var boat_small_default = new URL("boat-small-870Hi7ZE.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/bond-match-small.webp?url
var bond_match_small_default = new URL("bond-match-small-Dx_JwkMC.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/bond-match.webp?url
var bond_match_default = new URL("bond-match-Bw9TCfyR.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/bonkers-small.webp?url
var bonkers_small_default = new URL("bonkers-small-DU_xg4lH.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/bonkers.webp?url
var bonkers_default = new URL("bonkers-C_m1rF_S.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/boostball-small.webp?url
var boostball_small_default = new URL("boostball-small-B8m52mvV.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/boostball.webp?url
var boostball_default = new URL("boostball-ynLnTqEf.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/brawl-small.webp?url
var brawl_small_default = new URL("brawl-small-Dfci40Br.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/brawl.webp?url
var brawl_default = new URL("brawl-BUP2SMCC.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/catduck-small.webp?url
var catduck_small_default = new URL("catduck-small-Bu_cyluU.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/century-small.webp?url
var century_small_default = new URL("century-small-BKjwZTQN.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/century.webp?url
var century_default = new URL("century-DNoeEniz.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/checkers-small.webp?url
var checkers_small_default = new URL("checkers-small-Bk5w5BnW.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/checkers.webp?url
var checkers_default = new URL("checkers-BlqusSOu.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/chess-small.webp?url
var chess_small_default = new URL("chess-small-D2X3zdfC.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/chess.webp?url
var chess_default = new URL("chess-CVD9UO-2.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/cinderwatch-small.webp?url
var cinderwatch_small_default = new URL("cinderwatch-small-DQaOz7B_.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/cinderwatch.webp?url
var cinderwatch_default = new URL("cinderwatch-BjGYDwkM.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/circuit-small.webp?url
var circuit_small_default = new URL("circuit-small-lDYxWTlQ.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/circuit.webp?url
var circuit_default = new URL("circuit-gLql9CNt.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/citty-small.webp?url
var citty_small_default = new URL("citty-small-BgUNqqNO.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/citty.webp?url
var citty_default = new URL("citty-DY7_HFjA.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/clan-quest-small.webp?url
var clan_quest_small_default = new URL("clan-quest-small-DorjSq0u.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/clan-quest.webp?url
var clan_quest_default = new URL("clan-quest-C0hkkC3O.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/classlive-small.webp?url
var classlive_small_default = new URL("classlive-small-67oDLfd2.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/classlive.webp?url
var classlive_default = new URL("classlive-BHkGqj3b.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/claw.webp?url
var claw_default = new URL("claw-DZjkjRM5.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/cozy-small.webp?url
var cozy_small_default = new URL("cozy-small-CGJNADXh.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/cozy.webp?url
var cozy_default = new URL("cozy-DNHEKodO.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/cranky-small.webp?url
var cranky_small_default = new URL("cranky-small-CkB0D3lg.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/crayon-small.webp?url
var crayon_small_default = new URL("crayon-small-8X8vlq3t.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/decree-small.webp?url
var decree_small_default = new URL("decree-small-IuSGP6DN.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/decree.webp?url
var decree_default = new URL("decree-CIDLuwb1.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/deepglow-small.webp?url
var deepglow_small_default = new URL("deepglow-small-BzGQ60N9.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/deepglow.webp?url
var deepglow_default = new URL("deepglow-BHfqGWAC.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/derby-small.webp?url
var derby_small_default = new URL("derby-small-vJSo1Xgy.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/diamond-small.webp?url
var diamond_small_default = new URL("diamond-small-Dz5hETqd.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/diamond.webp?url
var diamond_default = new URL("diamond-B03m00YW.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/discdogs-small.webp?url
var discdogs_small_default = new URL("discdogs-small-BIYh0XiH.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/doodle-small.webp?url
var doodle_small_default = new URL("doodle-small-CWyuFOkY.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/dragon-maths-small.webp?url
var dragon_maths_small_default = new URL("dragon-maths-small-x4WGFIN7.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/dragon-maths.webp?url
var dragon_maths_default = new URL("dragon-maths-BgOO41pV.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/falcon-small.webp?url
var falcon_small_default = new URL("falcon-small-CENh_UQv.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/falcon.webp?url
var falcon_default = new URL("falcon-CuOC5O39.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/fruit-small.webp?url
var fruit_small_default = new URL("fruit-small-BsmjgNA7.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/gem-keep-small.webp?url
var gem_keep_small_default = new URL("gem-keep-small-Dv7zuJi9.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/gem-keep.webp?url
var gem_keep_default = new URL("gem-keep-DSmuu2sf.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/glyph-small.webp?url
var glyph_small_default = new URL("glyph-small-DvRQ7XpF.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/glyph.webp?url
var glyph_default = new URL("glyph-DjmI3rtP.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/goblinstorm-small.webp?url
var goblinstorm_small_default = new URL("goblinstorm-small-lt2pDXYH.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/goblinstorm.webp?url
var goblinstorm_default = new URL("goblinstorm-nk583Qac.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/golf-small.webp?url
var golf_small_default = new URL("golf-small-CWje8_6L.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/halfpipe-small.webp?url
var halfpipe_small_default = new URL("halfpipe-small-CPJw96v_.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hearthlight-small.webp?url
var hearthlight_small_default = new URL("hearthlight-small-MYnmEAZg.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hearthlight.webp?url
var hearthlight_default = new URL("hearthlight-rmkmGwgh.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hockey-small.webp?url
var hockey_small_default = new URL("hockey-small-DW2t3IQB.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hollow-small.webp?url
var hollow_small_default = new URL("hollow-small-Ch2cG1c1.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hollow.webp?url
var hollow_default = new URL("hollow-DuQe-ycG.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hop-small.webp?url
var hop_small_default = new URL("hop-small-Bbe9ZgA-.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hop.webp?url
var hop_default = new URL("hop-CeTeXCJK.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/hotair-small.webp?url
var hotair_small_default = new URL("hotair-small-Di5pWmgr.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/iron-small.webp?url
var iron_small_default = new URL("iron-small-C40-ntFf.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/iron.webp?url
var iron_default = new URL("iron-XxyHWFIP.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/isles-small.webp?url
var isles_small_default = new URL("isles-small-CojY7GN-.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/isles.webp?url
var isles_default = new URL("isles-DteOvR7y.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/kaiju-small.webp?url
var kaiju_small_default = new URL("kaiju-small-U61bmHqB.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/kingdom-small.webp?url
var kingdom_small_default = new URL("kingdom-small-BqXrviah.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/kingdom.webp?url
var kingdom_default = new URL("kingdom-BVd6grPM.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/klepto-small.webp?url
var klepto_small_default = new URL("klepto-small-CTIb2uxt.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/korora-small.webp?url
var korora_small_default = new URL("korora-small-BgJ15Jbm.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/korora.webp?url
var korora_default = new URL("korora-Cwd4CkiN.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/lizard-small.webp?url
var lizard_small_default = new URL("lizard-small-_fS-5uGr.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/lizard.webp?url
var lizard_default = new URL("lizard-D5tlyR9M.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/magicstar-small.webp?url
var magicstar_small_default = new URL("magicstar-small-DZSmYi9B.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/marble-small.webp?url
var marble_small_default = new URL("marble-small-C-P_Z1VX.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/marble.webp?url
var marble_default = new URL("marble-pDCULBvI.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/match-small.webp?url
var match_small_default = new URL("match-small-BtaScFDm.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/menagerie.webp?url
var menagerie_default = new URL("menagerie-fGcjqj_c.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/merry-small.webp?url
var merry_small_default = new URL("merry-small-pq5_NNgl.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/mine-small.webp?url
var mine_small_default = new URL("mine-small-BUBnj1No.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/mine.webp?url
var mine_default = new URL("mine-SR3BlnPp.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/monsters-small.webp?url
var monsters_small_default = new URL("monsters-small-eb9S_uAR.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/monsters.webp?url
var monsters_default = new URL("monsters-DBgEsjez.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/moon-small.webp?url
var moon_small_default = new URL("moon-small-qgYye-Tx.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/neonjump-small.webp?url
var neonjump_small_default = new URL("neonjump-small-Cdwf48Kc.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/neonjump.webp?url
var neonjump_default = new URL("neonjump-DkVpgJFZ.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/orderup-small.webp?url
var orderup_small_default = new URL("orderup-small-Bc9CFZlu.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/orderup.webp?url
var orderup_default = new URL("orderup-DafBneIG.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/parkour-small.webp?url
var parkour_small_default = new URL("parkour-small-Cyewq2kj.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/parrot-small.webp?url
var parrot_small_default = new URL("parrot-small-CuF4s_GZ.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/parrot.webp?url
var parrot_default = new URL("parrot-DaCurMb-.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/pigeon-small.webp?url
var pigeon_small_default = new URL("pigeon-small-C7IQngzK.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/pigeon.webp?url
var pigeon_default = new URL("pigeon-Ce18AI0G.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/pipi-small.webp?url
var pipi_small_default = new URL("pipi-small-CoVB2Ej7.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/pipi.webp?url
var pipi_default = new URL("pipi-9ze6ng41.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/plane-small.webp?url
var plane_small_default = new URL("plane-small-DyKmSguA.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/potion-small.webp?url
var potion_small_default = new URL("potion-small-C6DrAohb.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/potion.webp?url
var potion_default = new URL("potion-DsUeRMWS.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/power-clash-small.webp?url
var power_clash_small_default = new URL("power-clash-small-ZDU80pns.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/power-clash.webp?url
var power_clash_default = new URL("power-clash-Cg6YdcFY.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/pulsegrid-small.webp?url
var pulsegrid_small_default = new URL("pulsegrid-small-SSTiU3Fq.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/quick-looks-small.webp?url
var quick_looks_small_default = new URL("quick-looks-small-Cy-sEkeL.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/quick-looks.webp?url
var quick_looks_default = new URL("quick-looks-BEFvpXJZ.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/quimble-small.webp?url
var quimble_small_default = new URL("quimble-small-BaCNR-Wy.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/rails-small.webp?url
var rails_small_default = new URL("rails-small-CCXtsEUl.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/reel-small.webp?url
var reel_small_default = new URL("reel-small-mqF7bPzv.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/reel.webp?url
var reel_default = new URL("reel-4H1uYLM2.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/roadster-small.webp?url
var roadster_small_default = new URL("roadster-small-aB1p0Ohu.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/robin-small.webp?url
var robin_small_default = new URL("robin-small-BDvhzsPz.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/robin.webp?url
var robin_default = new URL("robin-BOBNmlzL.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/rugby-small.webp?url
var rugby_small_default = new URL("rugby-small-CYXUqDNH.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/safari-small.webp?url
var safari_small_default = new URL("safari-small-CrkMcmfj.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/showdown-small.webp?url
var showdown_small_default = new URL("showdown-small-Bg080crt.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/showdown.webp?url
var showdown_default = new URL("showdown-BqPBPaq5.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/skybreak-small.webp?url
var skybreak_small_default = new URL("skybreak-small-bcS_RA33.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/skyway-small.webp?url
var skyway_small_default = new URL("skyway-small-BCannrXD.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/snack.webp?url
var snack_default = new URL("snack-D_99kU5A.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/snowdrift-small.webp?url
var snowdrift_small_default = new URL("snowdrift-small-BOEhNNbN.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/space-small.webp?url
var space_small_default = new URL("space-small-CG5PROJk.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/space.webp?url
var space_default = new URL("space-Cm5sM8mx.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/spout.webp?url
var spout_default = new URL("spout-DcsT5nL_.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/squirm-small.webp?url
var squirm_small_default = new URL("squirm-small-CCU7gbF-.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/starweb-small.webp?url
var starweb_small_default = new URL("starweb-small-Be_BCLU2.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/starweb.webp?url
var starweb_default = new URL("starweb-BnD7hTdD.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/swamphen-small.webp?url
var swamphen_small_default = new URL("swamphen-small-CEEaJpNB.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/swamphen.webp?url
var swamphen_default = new URL("swamphen-Dvd7q-NL.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/tanks-small.webp?url
var tanks_small_default = new URL("tanks-small-ChhS-5ZE.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/thrill-small.webp?url
var thrill_small_default = new URL("thrill-small-BejBJ7G5.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/thrill.webp?url
var thrill_default = new URL("thrill-9qxZUA2W.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/tinytown-small.webp?url
var tinytown_small_default = new URL("tinytown-small-CPvalahi.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/tinytown.webp?url
var tinytown_default = new URL("tinytown-BqnYn-Hx.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/toonflap-small.webp?url
var toonflap_small_default = new URL("card-small-i_BPDsnX.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/toonflap.webp?url
var toonflap_default = new URL("card-BRj3Mzmo.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/trader-small.webp?url
var trader_small_default = new URL("trader-small-Owp-G2Ei.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/trader.webp?url
var trader_default = new URL("trader-Dv2dxxcA.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/training-small.webp?url
var training_small_default = new URL("training-small-CVNWqkzM.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/training.webp?url
var training_default = new URL("training-DpV2Zd2F.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/tui-small.webp?url
var tui_small_default = new URL("tui-small-D1tNcUpq.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/tui.webp?url
var tui_default = new URL("tui-BBMBtU8T.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/wand-small.webp?url
var wand_small_default = new URL("wand-small-izbrrG6V.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/weka-small.webp?url
var weka_small_default = new URL("weka-small-BcUsO9qx.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/weka.webp?url
var weka_default = new URL("weka-YZKUhuYd.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/whisker-small.webp?url
var whisker_small_default = new URL("whisker-small-CeeqyFL5.webp", import.meta.url).href;
//#endregion
//#region src/assets/home/wobble-small.webp?url
var wobble_small_default = new URL("wobble-small-BY12LyPj.webp", import.meta.url).href;
//#endregion
//#region src/components/gameCardArt.ts
var FILES$1 = /* #__PURE__ */ Object.assign({
	"../assets/home/101-small.webp": _101_small_default,
	"../assets/home/101.webp": _101_default,
	"../assets/home/archery-small.webp": archery_small_default,
	"../assets/home/archery.webp": archery_default,
	"../assets/home/attic-small.webp": attic_small_default,
	"../assets/home/attic.webp": attic_default,
	"../assets/home/bashers-small.webp": bashers_small_default,
	"../assets/home/bashers.webp": bashers_default,
	"../assets/home/beanstalk-small.webp": beanstalk_small_default,
	"../assets/home/beanstalk.webp": beanstalk_default,
	"../assets/home/blocky-small.webp": blocky_small_default,
	"../assets/home/blocky.webp": blocky_default,
	"../assets/home/boat-small.webp": boat_small_default,
	"../assets/home/boat.webp": boat_default,
	"../assets/home/bond-match-small.webp": bond_match_small_default,
	"../assets/home/bond-match.webp": bond_match_default,
	"../assets/home/bonkers-small.webp": bonkers_small_default,
	"../assets/home/bonkers.webp": bonkers_default,
	"../assets/home/boostball-small.webp": boostball_small_default,
	"../assets/home/boostball.webp": boostball_default,
	"../assets/home/brawl-small.webp": brawl_small_default,
	"../assets/home/brawl.webp": brawl_default,
	"../assets/home/catduck-small.webp": catduck_small_default,
	"../assets/home/catduck.webp": catduck_default,
	"../assets/home/century-small.webp": century_small_default,
	"../assets/home/century.webp": century_default,
	"../assets/home/checkers-small.webp": checkers_small_default,
	"../assets/home/checkers.webp": checkers_default,
	"../assets/home/chess-small.webp": chess_small_default,
	"../assets/home/chess.webp": chess_default,
	"../assets/home/cinderwatch-small.webp": cinderwatch_small_default,
	"../assets/home/cinderwatch.webp": cinderwatch_default,
	"../assets/home/circuit-small.webp": circuit_small_default,
	"../assets/home/circuit.webp": circuit_default,
	"../assets/home/citty-small.webp": citty_small_default,
	"../assets/home/citty.webp": citty_default,
	"../assets/home/clan-quest-small.webp": clan_quest_small_default,
	"../assets/home/clan-quest.webp": clan_quest_default,
	"../assets/home/classlive-small.webp": classlive_small_default,
	"../assets/home/classlive.webp": classlive_default,
	"../assets/home/claw-small.webp": claw_small_default,
	"../assets/home/claw.webp": claw_default,
	"../assets/home/cozy-small.webp": cozy_small_default,
	"../assets/home/cozy.webp": cozy_default,
	"../assets/home/cranky-small.webp": cranky_small_default,
	"../assets/home/cranky.webp": cranky_default,
	"../assets/home/crayon-small.webp": crayon_small_default,
	"../assets/home/crayon.webp": crayon_default,
	"../assets/home/decree-small.webp": decree_small_default,
	"../assets/home/decree.webp": decree_default,
	"../assets/home/deepglow-small.webp": deepglow_small_default,
	"../assets/home/deepglow.webp": deepglow_default,
	"../assets/home/derby-small.webp": derby_small_default,
	"../assets/home/derby.webp": derby_default,
	"../assets/home/diamond-small.webp": diamond_small_default,
	"../assets/home/diamond.webp": diamond_default,
	"../assets/home/discdogs-small.webp": discdogs_small_default,
	"../assets/home/discdogs.webp": discdogs_default,
	"../assets/home/doodle-small.webp": doodle_small_default,
	"../assets/home/doodle.webp": doodle_default,
	"../assets/home/dragon-maths-small.webp": dragon_maths_small_default,
	"../assets/home/dragon-maths.webp": dragon_maths_default,
	"../assets/home/falcon-small.webp": falcon_small_default,
	"../assets/home/falcon.webp": falcon_default,
	"../assets/home/fruit-small.webp": fruit_small_default,
	"../assets/home/fruit.webp": fruit_default,
	"../assets/home/gem-keep-small.webp": gem_keep_small_default,
	"../assets/home/gem-keep.webp": gem_keep_default,
	"../assets/home/glyph-small.webp": glyph_small_default,
	"../assets/home/glyph.webp": glyph_default,
	"../assets/home/goblinstorm-small.webp": goblinstorm_small_default,
	"../assets/home/goblinstorm.webp": goblinstorm_default,
	"../assets/home/golf-small.webp": golf_small_default,
	"../assets/home/golf.webp": golf_default,
	"../assets/home/halfpipe-small.webp": halfpipe_small_default,
	"../assets/home/halfpipe.webp": halfpipe_default,
	"../assets/home/hearthlight-small.webp": hearthlight_small_default,
	"../assets/home/hearthlight.webp": hearthlight_default,
	"../assets/home/hockey-small.webp": hockey_small_default,
	"../assets/home/hockey.webp": hockey_default,
	"../assets/home/hollow-small.webp": hollow_small_default,
	"../assets/home/hollow.webp": hollow_default,
	"../assets/home/hop-small.webp": hop_small_default,
	"../assets/home/hop.webp": hop_default,
	"../assets/home/hotair-small.webp": hotair_small_default,
	"../assets/home/hotair.webp": hotair_default,
	"../assets/home/iron-small.webp": iron_small_default,
	"../assets/home/iron.webp": iron_default,
	"../assets/home/isles-small.webp": isles_small_default,
	"../assets/home/isles.webp": isles_default,
	"../assets/home/kaiju-small.webp": kaiju_small_default,
	"../assets/home/kaiju.webp": kaiju_default,
	"../assets/home/kingdom-small.webp": kingdom_small_default,
	"../assets/home/kingdom.webp": kingdom_default,
	"../assets/home/klepto-small.webp": klepto_small_default,
	"../assets/home/klepto.webp": klepto_default,
	"../assets/home/korora-small.webp": korora_small_default,
	"../assets/home/korora.webp": korora_default,
	"../assets/home/lizard-small.webp": lizard_small_default,
	"../assets/home/lizard.webp": lizard_default,
	"../assets/home/magicstar-small.webp": magicstar_small_default,
	"../assets/home/magicstar.webp": magicstar_default,
	"../assets/home/marble-small.webp": marble_small_default,
	"../assets/home/marble.webp": marble_default,
	"../assets/home/match-small.webp": match_small_default,
	"../assets/home/match.webp": match_default,
	"../assets/home/menagerie-small.webp": menagerie_small_default,
	"../assets/home/menagerie.webp": menagerie_default,
	"../assets/home/merry-small.webp": merry_small_default,
	"../assets/home/merry.webp": merry_default,
	"../assets/home/mine-small.webp": mine_small_default,
	"../assets/home/mine.webp": mine_default,
	"../assets/home/monsters-small.webp": monsters_small_default,
	"../assets/home/monsters.webp": monsters_default,
	"../assets/home/moon-small.webp": moon_small_default,
	"../assets/home/moon.webp": moon_default,
	"../assets/home/neonjump-small.webp": neonjump_small_default,
	"../assets/home/neonjump.webp": neonjump_default,
	"../assets/home/orderup-small.webp": orderup_small_default,
	"../assets/home/orderup.webp": orderup_default,
	"../assets/home/parkour-small.webp": parkour_small_default,
	"../assets/home/parkour.webp": parkour_default,
	"../assets/home/parrot-small.webp": parrot_small_default,
	"../assets/home/parrot.webp": parrot_default,
	"../assets/home/pigeon-small.webp": pigeon_small_default,
	"../assets/home/pigeon.webp": pigeon_default,
	"../assets/home/pipi-small.webp": pipi_small_default,
	"../assets/home/pipi.webp": pipi_default,
	"../assets/home/plane-small.webp": plane_small_default,
	"../assets/home/plane.webp": plane_default,
	"../assets/home/potion-small.webp": potion_small_default,
	"../assets/home/potion.webp": potion_default,
	"../assets/home/power-clash-small.webp": power_clash_small_default,
	"../assets/home/power-clash.webp": power_clash_default,
	"../assets/home/pulsegrid-small.webp": pulsegrid_small_default,
	"../assets/home/pulsegrid.webp": pulsegrid_default,
	"../assets/home/quick-looks-small.webp": quick_looks_small_default,
	"../assets/home/quick-looks.webp": quick_looks_default,
	"../assets/home/quimble-small.webp": quimble_small_default,
	"../assets/home/quimble.webp": quimble_default,
	"../assets/home/rails-small.webp": rails_small_default,
	"../assets/home/rails.webp": rails_default,
	"../assets/home/reel-small.webp": reel_small_default,
	"../assets/home/reel.webp": reel_default,
	"../assets/home/roadster-small.webp": roadster_small_default,
	"../assets/home/roadster.webp": roadster_default,
	"../assets/home/robin-small.webp": robin_small_default,
	"../assets/home/robin.webp": robin_default,
	"../assets/home/rugby-small.webp": rugby_small_default,
	"../assets/home/rugby.webp": rugby_default,
	"../assets/home/safari-small.webp": safari_small_default,
	"../assets/home/safari.webp": safari_default,
	"../assets/home/showdown-small.webp": showdown_small_default,
	"../assets/home/showdown.webp": showdown_default,
	"../assets/home/skybreak-small.webp": skybreak_small_default,
	"../assets/home/skybreak.webp": skybreak_default,
	"../assets/home/skyway-small.webp": skyway_small_default,
	"../assets/home/skyway.webp": skyway_default,
	"../assets/home/snack-small.webp": snack_small_default,
	"../assets/home/snack.webp": snack_default,
	"../assets/home/snowdrift-small.webp": snowdrift_small_default,
	"../assets/home/snowdrift.webp": snowdrift_default,
	"../assets/home/space-small.webp": space_small_default,
	"../assets/home/space.webp": space_default,
	"../assets/home/spout-small.webp": spout_small_default,
	"../assets/home/spout.webp": spout_default,
	"../assets/home/squirm-small.webp": squirm_small_default,
	"../assets/home/squirm.webp": squirm_default,
	"../assets/home/starweb-small.webp": starweb_small_default,
	"../assets/home/starweb.webp": starweb_default,
	"../assets/home/swamphen-small.webp": swamphen_small_default,
	"../assets/home/swamphen.webp": swamphen_default,
	"../assets/home/tanks-small.webp": tanks_small_default,
	"../assets/home/tanks.webp": tanks_default,
	"../assets/home/thrill-small.webp": thrill_small_default,
	"../assets/home/thrill.webp": thrill_default,
	"../assets/home/tinytown-small.webp": tinytown_small_default,
	"../assets/home/tinytown.webp": tinytown_default,
	"../assets/home/toonflap-small.webp": toonflap_small_default,
	"../assets/home/toonflap.webp": toonflap_default,
	"../assets/home/trader-small.webp": trader_small_default,
	"../assets/home/trader.webp": trader_default,
	"../assets/home/training-small.webp": training_small_default,
	"../assets/home/training.webp": training_default,
	"../assets/home/tui-small.webp": tui_small_default,
	"../assets/home/tui.webp": tui_default,
	"../assets/home/wand-small.webp": wand_small_default,
	"../assets/home/wand.webp": wand_default,
	"../assets/home/weka-small.webp": weka_small_default,
	"../assets/home/weka.webp": weka_default,
	"../assets/home/whisker-small.webp": whisker_small_default,
	"../assets/home/whisker.webp": whisker_default,
	"../assets/home/wobble-small.webp": wobble_small_default,
	"../assets/home/wobble.webp": wobble_default
});
/** Where the Play button's strip of the picture sits (CSS background-position); 'center 65%' when not listed. */
var FOCUS = {
	"checkers": "center 75%",
	"101": "center 80%",
	"decree": "center 55%",
	"marble": "center 80%",
	"trader": "center 55%",
	"diamond": "center 80%",
	"isles": "center 50%",
	"beanstalk": "center 45%",
	"hop": "center 40%",
	"pipi": "center 45%",
	"korora": "center 45%",
	"weka": "center 45%",
	"pigeon": "center 45%",
	"parrot": "center 45%",
	"robin": "center 45%",
	"lizard": "center 50%",
	"swamphen": "center 45%",
	"tui": "center 45%",
	"toonflap": "center 45%",
	"training": "center 50%",
	"quick-looks": "center 50%",
	"century": "center 40%"
};
/** Every picture, by the id in its file name. */
var ART = {};
for (const [path, url] of Object.entries(FILES$1)) {
	const name = path.split("/").pop().replace(/\.webp$/, "");
	if (name.endsWith("-small")) continue;
	const small = FILES$1[`../assets/home/${name}-small.webp`];
	if (small) ART[name] = {
		card: url,
		small,
		...FOCUS[name] ? { focus: FOCUS[name] } : {}
	};
}
//#endregion
//#region src/components/MyGames.tsx
/** "Today", "Yesterday", "Monday", or a date, in the student's own time zone. */
function whenPlayed(iso, now = /* @__PURE__ */ new Date()) {
	const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
	const then = new Date(iso);
	const daysAgo = Math.round((day(now) - day(then)) / 864e5);
	if (daysAgo <= 0) return "Today";
	if (daysAgo === 1) return "Yesterday";
	if (daysAgo < 7) return then.toLocaleDateString("en-NZ", { weekday: "long" });
	return then.toLocaleDateString("en-NZ", {
		day: "numeric",
		month: "short"
	});
}
new Intl.DateTimeFormat("en-NZ", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Pacific/Auckland"
});
//#endregion
//#region shared/training/config.ts
/** Fastest first. A thinking time of exactly 1500 ms is "Quick thinking", not "Just know it!". */
var BANDS = [
	{
		id: "bright",
		label: "Just know it!",
		upToMs: 1500,
		bg: "#2fd35a",
		fg: "#053b16"
	},
	{
		id: "light",
		label: "Quick thinking",
		upToMs: 3500,
		bg: "#a8e6a1",
		fg: "#11411a"
	},
	{
		id: "yellow",
		label: "Getting there",
		upToMs: 5e3,
		bg: "#ffe066",
		fg: "#4a3b00"
	},
	{
		id: "orange",
		label: "Working it out",
		upToMs: 8e3,
		bg: "#ffc58a",
		fg: "#5a2f00"
	},
	{
		id: "blue",
		label: "Still learning",
		upToMs: 1e4,
		bg: "#9ec9f5",
		fg: "#0f3057"
	},
	{
		id: "grey",
		label: "New to me",
		upToMs: Infinity,
		bg: "#b4bfcf",
		fg: "#26303f"
	}
];
var TRAINING_CONFIG = {
	/** How many of the latest answers decide its colour (the middle of these). */
	colourFromLastAnswers: 3,
	/** How many answers we remember per fact. */
	historyLength: 10,
	/** "Known" = bright green on this many different days. */
	knownGreenDays: 2,
	/** A fact at this band or faster is secure enough to move on to the next set of facts. */
	secureBand: "light",
	/** A session: about 3 minutes or this many questions, whichever comes first. */
	session: {
		questions: 24,
		minQuestions: 20,
		maxQuestions: 30,
		maxMs: 18e4,
		/** Share of the questions in each group. Learning gets whatever is left over. */
		reviewShare: .25,
		knownShare: .15,
		/** How many facts are being learned at once (the rest wait their turn). */
		learningFacts: 6,
		/** How many different known facts are used for the easy wins and the last question. */
		knownFacts: 6,
		/** Struggling students: 2 new facts among about 4 known ones. */
		struggling: {
			learningFacts: 2,
			knownFacts: 4,
			reviewShare: .2,
			knownShare: .4
		},
		/** Nobody sees the same fact twice in a row, and no fact is asked more than this often in one session. */
		maxAsksPerFact: 5,
		/**
		* Flying (22 Oct 2026): a student who is getting nearly everything right and quickly learns more new facts at once, so a
		* child who already knows a step isn't held on it for weeks. Measured over the last `window` answers.
		*/
		flying: {
			learningFacts: 12,
			window: 24,
			minRight: .9,
			minQuick: .75
		}
	},
	/** Struggling = fewer than this share right over the last `window` answers (needs at least `minAnswers`). */
	struggling: {
		window: 12,
		minAnswers: 8,
		belowCorrect: .6
	},
	/**
	* A practice fortnight (James, 22 Oct 2026): when a student starts struggling, Training stops pushing them on. For `days`
	* days there are no new facts at all; every session is facts they have already met, best known first, so they get wins and
	* make what they have strong. It starts on the day they begin struggling and is not stretched while it runs; if they are
	* still struggling after it, the next wrong-heavy run starts another. Worked out from the saved answers, so nothing new is stored.
	*/
	rest: {
		days: 14,
		reviewShare: .5,
		knownShare: .5,
		knownFacts: 8
	},
	/**
	* Saving answers (stage T.2). The newest `answersPerFact` answers of each fact are kept in the
	* database (enough to rebuild its colour, green days and review date), and a student can save
	* `answersPerDay` answers a day. The browser stops timing an answer at `longestAnswerMs`
	* (anything slower is "New to me" anyway), and the server turns away times over `rejectAnswerMs`.
	*/
	storage: {
		answersPerFact: 30,
		answersPerDay: 600,
		longestAnswerMs: 12e4,
		rejectAnswerMs: 6e5,
		longestTypingMs: 1e4
	},
	/**
	* Training before games (James, 22 Oct 2026): in a class with the switch on, one finished session opens the games for
	* `gamesOpenHours`. The server only counts a session it has at least this many answers for: a facts session that ran out
	* of time can be as short as 2 (the first question, then the last), and a whole Quick looks round is 12 pictures.
	*/
	gate: {
		gamesOpenHours: 2,
		minAnswers: {
			facts: 2,
			quick: 12
		},
		/**
		* School holidays (James, 21 Dec 2026): Training before games is off for everyone until this moment, then every class's
		* own switch applies again by itself. Midnight 25 Jan 2027 in New Zealand (NZDT, +13). null = no pause.
		*/
		pausedUntil: Date.parse("2027-01-25T00:00:00+13:00")
	},
	/** Days before a fact is due for review again, by how many green days it has. */
	reviewDays: [
		1,
		2,
		4,
		7,
		14
	],
	/** Typing check: how many recent checks we keep per answer length, and what we assume before any. */
	typing: {
		keep: 5,
		defaultMs: {
			1: 700,
			2: 1100,
			3: 1500
		},
		/**
		* The most that is ever taken off an answer for typing, by answer length (22 Oct 2026). The warm-up is slower than real
		* answers (the first one includes reading what to do, and a slip used to keep the clock running), so without a ceiling most
		* right answers came out as no thinking time at all and every fact went bright green. Applied when an answer is scored, so
		* saved answers are scored again with it when the records are rebuilt.
		*/
		ceilingMs: {
			1: 1e3,
			2: 1500,
			3: 2e3
		}
	},
	/** The ladder: the NZC order times tables are taught in (plan section 8). The order inside a step is the order facts are introduced. */
	tableFamilies: [
		{
			step: 1,
			tables: [
				2,
				5,
				10,
				1
			]
		},
		{
			step: 2,
			tables: [
				3,
				4,
				8
			]
		},
		{
			step: 3,
			tables: [6, 9]
		},
		{
			step: 4,
			tables: [7]
		},
		{
			step: 5,
			tables: [11, 12]
		}
	],
	maxFactor: 12
};
//#endregion
//#region src/data/placementGate.ts
/**
* The maths warm-up comes first (James, 22 Oct 2026): a student does the warm-up once before any game opens, so the games and
* Training start in the right place. Juniors (a class set to Years 1-3) never do it (23 Nov 2026). This asks whether it is still
* to do; once it is done that is remembered on the device.
*/
//#endregion
//#region shared/training/facts.ts
/**
* Times-table and division facts up to 12 x 12, grouped into fact families.
* Keys match the maths focus plan's style: "mul:6x7" (smaller number first) and "div:42/6".
*/
var mulKey = (x, y) => `mul:${Math.min(x, y)}x${Math.max(x, y)}`;
var divKey = (product, divisor) => `div:${product}/${divisor}`;
var familyKeyOf = (x, y) => `fam:${Math.min(x, y)}x${Math.max(x, y)}`;
/** The step a times table is taught at (the "x6 table" is step 3, and so on). */
function tableStep(table, config = TRAINING_CONFIG) {
	const found = config.tableFamilies.find((f) => f.tables.includes(table));
	return found ? found.step : config.tableFamilies.length;
}
/** A fact is learned with the earlier of its two tables: 2 x 7 comes with the x2 table, not the x7 one. */
function factStep(x, y, config = TRAINING_CONFIG) {
	return Math.min(tableStep(x, config), tableStep(y, config));
}
function buildFamilies(config = TRAINING_CONFIG) {
	const out = [];
	for (let a = 1; a <= config.maxFactor; a++) for (let b = a; b <= config.maxFactor; b++) {
		const product = a * b;
		out.push({
			key: familyKeyOf(a, b),
			a,
			b,
			product,
			step: factStep(a, b, config),
			mulKey: mulKey(a, b),
			divKeys: a === b ? [divKey(product, a)] : [divKey(product, a), divKey(product, b)]
		});
	}
	return out;
}
function buildFacts(config = TRAINING_CONFIG) {
	const out = [];
	for (const f of buildFamilies(config)) {
		out.push({
			key: f.mulKey,
			kind: "mul",
			a: f.a,
			b: f.b,
			answer: f.product,
			step: f.step,
			familyKey: f.key
		});
		for (const k of f.divKeys) {
			const divisor = Number(k.split("/")[1]);
			out.push({
				key: k,
				kind: "div",
				a: f.product,
				b: divisor,
				answer: f.product / divisor,
				step: f.step,
				familyKey: f.key
			});
		}
	}
	return out;
}
var FAMILIES = buildFamilies();
var FACTS = buildFacts();
new Map(FACTS.map((f) => [f.key, f]));
new Map(FAMILIES.map((f) => [f.key, f]));
BANDS.length - 1;
//#endregion
//#region shared/training/check.ts
var mul = (a, b) => ({
	prompt: `${a} × ${b}`,
	answer: a * b
});
var div = (p, d) => ({
	prompt: `${p} ÷ ${d}`,
	answer: p / d
});
mul(2, 8), mul(5, 7), mul(10, 6), mul(5, 9), mul(3, 7), mul(4, 6), mul(3, 9), mul(8, 8), mul(6, 7), mul(6, 9), mul(9, 9), mul(7, 8), mul(7, 7), mul(8, 9), mul(11, 4), mul(12, 6), div(20, 5), div(18, 3), div(32, 4), div(42, 6), div(56, 7), div(63, 9), div(72, 8), div(48, 12);
Promise.resolve();
//#endregion
//#region shared/xmas/challenges.ts
var c = (id, game, measure, amount, goal, one, many, emoji, colour) => ({
	id,
	game,
	measure,
	amount,
	goal,
	unit: {
		one,
		many
	},
	emoji,
	colour
});
[
	c("toonflap", "Toon Flap", "toonflap_runs", 5, "Fly 5 runs", "run", "runs", "🐦", "#4fb3ff"),
	c("goblinstorm", "Goblin Storm", "goblinstorm_runs", 3, "Finish 3 runs", "run", "runs", "👺", "#9b59ff"),
	c("archery", "Archery Challenge", "archery_fights", 2, "Finish 2 bot fights (win or lose)", "fight", "fights", "🏹", "#2ecc71"),
	c("diamond", "Diamond Drop", "diamond_levels", 3, "Play 3 levels (replays count)", "level", "levels", "💎", "#3a5bd9"),
	c("neonjump", "Neon Jump", "neonjump_finishes", 2, "Finish 2 levels (replays count)", "level", "levels", "🤖", "#00e5ff"),
	c("marble", "Marble Rush", "marble_runs", 3, "Roll 3 runs", "run", "runs", "🔵", "#ff8a1f"),
	c("potion", "Potion Shop", "potion_answers", 20, "Get 20 right answers", "right answer", "right answers", "🧪", "#1abc9c"),
	c("dragon-maths", "Dragon Maths", "lord_arena", 2, "Fight 2 arena fights (any result)", "arena fight", "arena fights", "🐉", "#e74c3c"),
	c("isles", "Sky Isles", "isles_races", 2, "Start 2 races (any result)", "race", "races", "🏝️", "#7fe3e0"),
	c("bonkers", "Smash Quest", "bonkers_adventures", 1, "Finish 1 adventure (win or lose)", "adventure", "adventures", "🔨", "#ff4fa3")
].length;
//#endregion
//#region src/xmas/art/banner-800.webp?url
var banner_800_default = new URL("banner-800-CSSrQPB9.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/banner.webp?url
var banner_default = new URL("banner-BTqbYpo-.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-archery-small.webp?url
var bauble_archery_small_default = new URL("bauble-archery-small-CmjxMy17.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-archery.webp?url
var bauble_archery_default = new URL("bauble-archery-DbbMrElV.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-bonkers-small.webp?url
var bauble_bonkers_small_default = new URL("bauble-bonkers-small-Dk7KexeN.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-bonkers.webp?url
var bauble_bonkers_default = new URL("bauble-bonkers-DBw6z5mf.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-diamond-small.webp?url
var bauble_diamond_small_default = new URL("bauble-diamond-small-DR55oykX.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-diamond.webp?url
var bauble_diamond_default = new URL("bauble-diamond-L3YJzf2N.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-dragon-maths-small.webp?url
var bauble_dragon_maths_small_default = new URL("bauble-dragon-maths-small-CP5cf8kE.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-dragon-maths.webp?url
var bauble_dragon_maths_default = new URL("bauble-dragon-maths-BFo9XTvy.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-goblinstorm-small.webp?url
var bauble_goblinstorm_small_default = new URL("bauble-goblinstorm-small-CXc7ogPe.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-goblinstorm.webp?url
var bauble_goblinstorm_default = new URL("bauble-goblinstorm-Bd_7EkrI.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-isles-small.webp?url
var bauble_isles_small_default = new URL("bauble-isles-small-Bi-GNbB4.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-isles.webp?url
var bauble_isles_default = new URL("bauble-isles-bW7cL8iS.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-marble-small.webp?url
var bauble_marble_small_default = new URL("bauble-marble-small-CgTPvIRq.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-marble.webp?url
var bauble_marble_default = new URL("bauble-marble-CLXlhM76.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-neonjump-small.webp?url
var bauble_neonjump_small_default = new URL("bauble-neonjump-small-uztAj2ya.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-neonjump.webp?url
var bauble_neonjump_default = new URL("bauble-neonjump-DFADrjRs.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-potion-small.webp?url
var bauble_potion_small_default = new URL("bauble-potion-small-CuFgDgD6.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-potion.webp?url
var bauble_potion_default = new URL("bauble-potion-zfQd_vwX.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-toonflap-small.webp?url
var bauble_toonflap_small_default = new URL("bauble-toonflap-small-kNN6Dv7_.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/bauble-toonflap.webp?url
var bauble_toonflap_default = new URL("bauble-toonflap-CcR5sYmr.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/sleigh.webp?url
var sleigh_default = new URL("sleigh-COWKQGp1.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art/tree.webp?url
var tree_default = new URL("tree-l9DY8j67.webp", import.meta.url).href;
//#endregion
//#region src/xmas/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/banner-800.webp": banner_800_default,
	"./art/banner.webp": banner_default,
	"./art/bauble-archery-small.webp": bauble_archery_small_default,
	"./art/bauble-archery.webp": bauble_archery_default,
	"./art/bauble-bonkers-small.webp": bauble_bonkers_small_default,
	"./art/bauble-bonkers.webp": bauble_bonkers_default,
	"./art/bauble-diamond-small.webp": bauble_diamond_small_default,
	"./art/bauble-diamond.webp": bauble_diamond_default,
	"./art/bauble-dragon-maths-small.webp": bauble_dragon_maths_small_default,
	"./art/bauble-dragon-maths.webp": bauble_dragon_maths_default,
	"./art/bauble-goblinstorm-small.webp": bauble_goblinstorm_small_default,
	"./art/bauble-goblinstorm.webp": bauble_goblinstorm_default,
	"./art/bauble-isles-small.webp": bauble_isles_small_default,
	"./art/bauble-isles.webp": bauble_isles_default,
	"./art/bauble-marble-small.webp": bauble_marble_small_default,
	"./art/bauble-marble.webp": bauble_marble_default,
	"./art/bauble-neonjump-small.webp": bauble_neonjump_small_default,
	"./art/bauble-neonjump.webp": bauble_neonjump_default,
	"./art/bauble-potion-small.webp": bauble_potion_small_default,
	"./art/bauble-potion.webp": bauble_potion_default,
	"./art/bauble-toonflap-small.webp": bauble_toonflap_small_default,
	"./art/bauble-toonflap.webp": bauble_toonflap_default,
	"./art/sleigh.webp": sleigh_default,
	"./art/tree.webp": tree_default
});
var find = (name) => FILES[`./art/${name}.webp`];
find("banner-800") ?? find("banner");
find("banner");
find("tree");
find("sleigh");
//#endregion
//#region src/xmas/XmasSpirit.tsx
/**
* Christmas Spirit on the home page (docs/plans/xmas-spirit/PLAN.md): the school's Spirit meter lighting a big tree, my 10
* challenges as baubles, the rewards ladder, snow once I've done 5, and a celebration (Bella, fanfare, Santa's sleigh for the
* Christmas Legend) the first time I see a new win. Shown only to Years 4 to 6 and teachers, in December 2026 (the server
* answers null otherwise). One call when the home page opens; nothing polls.
*/
//#endregion
//#region shared/holidays/quests.ts
var ch = (id, amount, extra = {}) => {
	const g = GAMES[id];
	return {
		id,
		game: g.game,
		measure: g.measure,
		amount,
		goal: g.goal(amount),
		emoji: g.emoji,
		colour: g.colour,
		...extra
	};
};
/** The games a holiday quest can use: each has a class-quest measure already counted by a watcher (as Christmas Spirit). */
var GAMES = {
	toonflap: {
		game: "Toon Flap",
		measure: "toonflap_runs",
		emoji: "🐦",
		colour: "#4fb3ff",
		goal: (n) => `Fly ${n} runs`
	},
	goblinstorm: {
		game: "Goblin Storm",
		measure: "goblinstorm_runs",
		emoji: "👺",
		colour: "#9b59ff",
		goal: (n) => `Finish ${n} runs`
	},
	archery: {
		game: "Archery Challenge",
		measure: "archery_fights",
		emoji: "🏹",
		colour: "#2ecc71",
		goal: (n) => `Finish ${n} bot fights (win or lose)`
	},
	diamond: {
		game: "Diamond Drop",
		measure: "diamond_levels",
		emoji: "💎",
		colour: "#3a5bd9",
		goal: (n) => `Play ${n} levels (replays count)`
	},
	neonjump: {
		game: "Neon Jump",
		measure: "neonjump_finishes",
		emoji: "🤖",
		colour: "#00e5ff",
		goal: (n) => `Finish ${n} levels (replays count)`
	},
	marble: {
		game: "Marble Rush",
		measure: "marble_runs",
		emoji: "🔵",
		colour: "#ff8a1f",
		goal: (n) => `Roll ${n} runs`
	},
	potion: {
		game: "Potion Shop",
		measure: "potion_answers",
		emoji: "🧪",
		colour: "#1abc9c",
		goal: (n) => `Get ${n} right answers`
	},
	"dragon-maths": {
		game: "Dragon Maths",
		measure: "lord_arena",
		emoji: "🐉",
		colour: "#e74c3c",
		goal: (n) => `Fight ${n} arena fights (any result)`
	},
	isles: {
		game: "Sky Isles",
		measure: "isles_races",
		emoji: "🏝️",
		colour: "#7fe3e0",
		goal: (n) => `Start ${n} races (any result)`
	},
	bonkers: {
		game: "Smash Quest",
		measure: "bonkers_adventures",
		emoji: "🔨",
		colour: "#ff4fa3",
		goal: (n) => `Finish ${n} adventure${n === 1 ? "" : "s"} (win or lose)`
	}
};
/** The rewards ladder for a quest of `n` challenges (holiday_rewards in the migration says the same). */
function ladder(n, t, first, frameName, legend, name, extra) {
	const [e1, eFrame, eLegend] = extra.emoji;
	return [
		{
			at: 1,
			emoji: e1,
			text: `Title: ${first}`
		},
		{
			at: t[0],
			emoji: eFrame,
			text: `${frameName} frame + ${extra.pic} profile picture + bronze ${name} trophy`
		},
		{
			at: t[1],
			emoji: "🥈",
			text: `Silver ${name} trophy + silver ring on your picture`
		},
		{
			at: n,
			emoji: eLegend,
			text: `${legend.toUpperCase()}: title ${legend}, the gold trophy and a gold ring`
		}
	];
}
ch("toonflap", 5), ch("marble", 3), ch("diamond", 3), ch("neonjump", 2), ch("isles", 2), ch("potion", 20), ladder(6, [
	2,
	4,
	6
], "New Year Spark", "Fireworks", "Fireworks Legend", "New Year", {
	emoji: [
		"🎇",
		"🎆",
		"🌟"
	],
	pic: "New Year Kiwi"
}), ch("isles", 2), ch("marble", 3), ch("toonflap", 5), ch("diamond", 3), ch("potion", 20), ch("neonjump", 2), ladder(6, [
	2,
	4,
	6
], "Team Player", "Harakeke", "Kotahitanga Champion", "Waitangi Day", {
	emoji: [
		"🤝",
		"🌿",
		"🌟"
	],
	pic: "Tūī"
}), ch("toonflap", 5), ch("goblinstorm", 3), ch("archery", 2), ch("diamond", 3), ch("neonjump", 2), ch("marble", 3), ch("potion", 20), ch("isles", 2), ladder(8, [
	3,
	5,
	8
], "Egg Hunter", "Easter Egg", "Golden Egg Legend", "Easter", {
	emoji: [
		"🥚",
		"🐣",
		"🐰"
	],
	pic: "Easter Bunny"
}), ch("toonflap", 5), ch("marble", 3), ch("diamond", 3), ch("neonjump", 2), ch("potion", 20), ch("isles", 2), ladder(6, [
	2,
	4,
	6
], "Poppy Planter", "Red Poppy", "Poppy Keeper", "ANZAC Day", {
	emoji: [
		"🕊️",
		"🎗️",
		"🕯️"
	],
	pic: "Dawn Poppy"
}), ch("archery", 2), ch("dragon-maths", 2), ch("goblinstorm", 3), ch("bonkers", 1), ch("diamond", 3), ch("potion", 20), ladder(6, [
	2,
	4,
	6
], "Royal Helper", "Royal Crown", "Crown Champion", "King’s Birthday", {
	emoji: [
		"🛡️",
		"👑",
		"🏰"
	],
	pic: "Royal Corgi"
}), ch("potion", 20, {
	name: "Matariki",
	about: "the mother star: health, wellbeing and gathering together"
}), ch("neonjump", 2, {
	name: "Pōhutukawa",
	about: "loved ones who have died"
}), ch("diamond", 3, {
	name: "Tupuānuku",
	about: "food grown in the ground"
}), ch("toonflap", 5, {
	name: "Tupuārangi",
	about: "food from the trees and sky: birds, fruit and berries"
}), ch("marble", 3, {
	name: "Waitī",
	about: "fresh water: rivers, lakes and their food"
}), ch("isles", 2, {
	name: "Waitā",
	about: "the ocean and its food"
}), ch("goblinstorm", 3, {
	name: "Waipuna-ā-Rangi",
	about: "rain, hail and snow"
}), ch("archery", 2, {
	name: "Ururangi",
	about: "the winds"
}), ch("dragon-maths", 2, {
	name: "Hiwa-i-te-rangi",
	about: "wishes and dreams for the year ahead"
}), ladder(9, [
	3,
	6,
	9
], "Star Gazer", "Matariki Stars", "Nine Stars Navigator", "Matariki", {
	emoji: [
		"🔭",
		"✨",
		"🌟"
	],
	pic: "Matariki at Dawn"
}), ch("toonflap", 5), ch("goblinstorm", 3), ch("diamond", 3), ch("neonjump", 2), ch("marble", 3), ch("potion", 20), ch("isles", 2), ch("bonkers", 1), ladder(8, [
	3,
	5,
	8
], "Busy Builder", "Tool Belt", "Eight Hour Hero", "Labour Day", {
	emoji: [
		"🔨",
		"🧰",
		"🏡"
	],
	pic: "Builder Kea"
});
(0, import_react.createContext)({
	classId: null,
	current: null,
	ready: true,
	classes: [],
	pick: () => {},
	reload: async () => {},
	failed: null
});
(0, import_react.lazy)(() => __vitePreload(() => import("./MathsFocusCard-Sl79E4Uv.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]), import.meta.url));
(0, import_react.lazy)(() => __vitePreload(() => import("./MathsPathCard-cDEsAlAl.js"), __vite__mapDeps([12,1,2,3,6,7,9,8,13,5,4,14,15,16,17,18]), import.meta.url));
GAMES$1.filter((g) => g.teacherSwitch).map((g) => g.id);
//#endregion
export { partOf as n, whenPlayed as t };
