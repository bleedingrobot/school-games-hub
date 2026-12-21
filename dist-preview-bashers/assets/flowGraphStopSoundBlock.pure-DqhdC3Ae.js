import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { n as ResolveFlowGraphSound } from "./flowGraphSoundAssets-D-z0s9BW.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/Audio/flowGraphStopSoundBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* A block that stops an Audio V2 sound.
*/
var FlowGraphStopSoundBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	/**
	* Constructs a new FlowGraphStopSoundBlock.
	* @param config - optional configuration for the block
	*/
	constructor(config) {
		super(config);
		this.sound = this.registerDataInput("sound", RichTypeAny);
	}
	/**
	* @internal
	*/
	_execute(context, _callingSignal) {
		const soundValue = ResolveFlowGraphSound(context, this.sound.getValue(context));
		if (!soundValue) {
			this._reportError(context, "No sound provided");
			this.out._activateSignal(context);
			return;
		}
		soundValue.stop();
		this.out._activateSignal(context);
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphStopSoundBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphStopSoundBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphStopSoundBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphStopSoundBlock", FlowGraphStopSoundBlock);
}
//#endregion
export { FlowGraphStopSoundBlock, RegisterFlowGraphStopSoundBlock };
