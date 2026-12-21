import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { n as RichTypeAny, r as RichTypeBoolean } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphCachedOperationBlock } from "./flowGraphCachedOperationBlock-Cdyvl1Tp.js";
import { n as ResolveFlowGraphSound } from "./flowGraphSoundAssets-D-z0s9BW.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Audio/flowGraphIsSoundPlayingBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* A data block that checks whether an Audio V2 sound is currently playing.
*/
var FlowGraphIsSoundPlayingBlock = class extends FlowGraphCachedOperationBlock {
	/**
	* Constructs a new FlowGraphIsSoundPlayingBlock.
	* @param config - optional configuration for the block
	*/
	constructor(config) {
		super(RichTypeBoolean, config);
		this.sound = this.registerDataInput("sound", RichTypeAny);
	}
	/**
	* @internal
	*/
	_doOperation(context) {
		const soundValue = ResolveFlowGraphSound(context, this.sound.getValue(context));
		if (!soundValue) return;
		return soundValue.state === 3 || soundValue.state === 2;
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphIsSoundPlayingBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphIsSoundPlayingBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphIsSoundPlayingBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphIsSoundPlayingBlock", FlowGraphIsSoundPlayingBlock);
}
//#endregion
export { FlowGraphIsSoundPlayingBlock, RegisterFlowGraphIsSoundPlayingBlock };
