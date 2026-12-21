import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/Animation/flowGraphPauseAnimationBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* @experimental
* Block that pauses a running animation
*/
var FlowGraphPauseAnimationBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	constructor(config) {
		super(config);
		this.animationToPause = this.registerDataInput("animationToPause", RichTypeAny);
	}
	_execute(context) {
		this.animationToPause.getValue(context).pause();
		this.out._activateSignal(context);
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphPauseAnimationBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphPauseAnimationBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphPauseAnimationBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphPauseAnimationBlock", FlowGraphPauseAnimationBlock);
}
//#endregion
export { FlowGraphPauseAnimationBlock, RegisterFlowGraphPauseAnimationBlock };
