import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { c as RichTypeNumber, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { n as ResolveFlowGraphSound } from "./flowGraphSoundAssets-D-z0s9BW.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/Audio/flowGraphSetSoundVolumeBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* A block that sets the volume of an Audio V2 sound.
*/
var FlowGraphSetSoundVolumeBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	/**
	* Constructs a new FlowGraphSetSoundVolumeBlock.
	* @param config - optional configuration for the block
	*/
	constructor(config) {
		super(config);
		this.sound = this.registerDataInput("sound", RichTypeAny);
		this.volume = this.registerDataInput("volume", RichTypeNumber, 1);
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
		soundValue.volume = this.volume.getValue(context);
		this.out._activateSignal(context);
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphSetSoundVolumeBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphSetSoundVolumeBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphSetSoundVolumeBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphSetSoundVolumeBlock", FlowGraphSetSoundVolumeBlock);
}
//#endregion
export { FlowGraphSetSoundVolumeBlock, RegisterFlowGraphSetSoundVolumeBlock };
