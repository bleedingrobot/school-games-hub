import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { n as ResolveFlowGraphSound } from "./flowGraphSoundAssets-D-z0s9BW.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/Audio/flowGraphPauseSoundBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* A block that pauses an Audio V2 sound. If the sound is already paused, resumes it.
*/
var FlowGraphPauseSoundBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	/**
	* Constructs a new FlowGraphPauseSoundBlock.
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
		if (soundValue.state === 5) soundValue.resume();
		else if (soundValue.state === 2 || soundValue.state === 3) soundValue.pause();
		this.out._activateSignal(context);
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphPauseSoundBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphPauseSoundBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphPauseSoundBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphPauseSoundBlock", FlowGraphPauseSoundBlock);
}
//#endregion
export { FlowGraphPauseSoundBlock, RegisterFlowGraphPauseSoundBlock };
