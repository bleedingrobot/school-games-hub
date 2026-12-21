import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { r as RichTypeBoolean } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphKeyboardEventBlock } from "./flowGraphKeyboardEventBlock-Bd018biQ.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Event/flowGraphKeyDownEventBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A keyboard event block that fires when a key is pressed down.
* Extends {@link FlowGraphKeyboardEventBlock} with an `isRepeat` output
* and an `ignoreRepeat` configuration option.
*/
var FlowGraphKeyDownEventBlock = class extends FlowGraphKeyboardEventBlock {
	/**
	* Creates a new FlowGraphKeyDownEventBlock.
	* @param config optional configuration
	*/
	constructor(config) {
		super(config);
		/** @internal */
		this.type = "KeyDown";
		this.isRepeat = this.registerDataOutput("isRepeat", RichTypeBoolean);
	}
	/** @internal */
	_executeEvent(context, keyboardInfo) {
		const repeat = keyboardInfo.event.repeat ?? false;
		if (repeat && this.config?.ignoreRepeat) return true;
		this.isRepeat.setValue(repeat, context);
		return super._executeEvent(context, keyboardInfo);
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphKeyDownEventBlock";
	}
};
var _Registered = false;
/**
* Registers the FlowGraphKeyDownEventBlock class.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphKeyDownEventBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphKeyDownEventBlock", FlowGraphKeyDownEventBlock);
}
//#endregion
export { FlowGraphKeyDownEventBlock, RegisterFlowGraphKeyDownEventBlock };
