import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { c as RichTypeNumber, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphCachedOperationBlock } from "./flowGraphCachedOperationBlock-Cdyvl1Tp.js";
import { n as ResolveFlowGraphSound } from "./flowGraphSoundAssets-D-z0s9BW.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Audio/flowGraphGetSoundVolumeBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* A data block that reads the current volume of an Audio V2 sound.
*/
var FlowGraphGetSoundVolumeBlock = class extends FlowGraphCachedOperationBlock {
	/**
	* Constructs a new FlowGraphGetSoundVolumeBlock.
	* @param config - optional configuration for the block
	*/
	constructor(config) {
		super(RichTypeNumber, config);
		this.sound = this.registerDataInput("sound", RichTypeAny);
	}
	/**
	* @internal
	*/
	_doOperation(context) {
		const soundValue = ResolveFlowGraphSound(context, this.sound.getValue(context));
		if (!soundValue) return;
		return soundValue.volume;
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphGetSoundVolumeBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphGetSoundVolumeBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphGetSoundVolumeBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphGetSoundVolumeBlock", FlowGraphGetSoundVolumeBlock);
}
//#endregion
export { FlowGraphGetSoundVolumeBlock, RegisterFlowGraphGetSoundVolumeBlock };
