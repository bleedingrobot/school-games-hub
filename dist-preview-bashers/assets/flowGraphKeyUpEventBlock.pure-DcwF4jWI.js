import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { t as FlowGraphKeyboardEventBlock } from "./flowGraphKeyboardEventBlock-Bd018biQ.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Event/flowGraphKeyUpEventBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A keyboard event block that fires when a key is released.
* Inherits all inputs/outputs from {@link FlowGraphKeyboardEventBlock}.
*/
var FlowGraphKeyUpEventBlock = class extends FlowGraphKeyboardEventBlock {
	/**
	* Creates a new FlowGraphKeyUpEventBlock.
	* @param config optional configuration
	*/
	constructor(config) {
		super(config);
		/** @internal */
		this.type = "KeyUp";
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphKeyUpEventBlock";
	}
};
var _Registered = false;
/**
* Registers the FlowGraphKeyUpEventBlock class.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphKeyUpEventBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphKeyUpEventBlock", FlowGraphKeyUpEventBlock);
}
//#endregion
export { FlowGraphKeyUpEventBlock, RegisterFlowGraphKeyUpEventBlock };
