import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { i as RichTypeFlowGraphInteger } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/ControlFlow/flowGraphDoNBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A block that executes a branch a set number of times.
*/
var FlowGraphDoNBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	constructor(config = {}) {
		super(config);
		this.config = config;
		this.config.startIndex = config.startIndex ?? new FlowGraphInteger(0);
		this.reset = this._registerSignalInput("reset");
		this.maxExecutions = this.registerDataInput("maxExecutions", RichTypeFlowGraphInteger);
		this.executionCount = this.registerDataOutput("executionCount", RichTypeFlowGraphInteger, new FlowGraphInteger(0));
	}
	_execute(context, callingSignal) {
		if (callingSignal === this.reset) this.executionCount.setValue(this.config.startIndex, context);
		else {
			const currentCountValue = this.executionCount.getValue(context);
			if (currentCountValue.value < this.maxExecutions.getValue(context).value) {
				this.executionCount.setValue(new FlowGraphInteger(currentCountValue.value + 1), context);
				this.out._activateSignal(context);
			}
		}
	}
	/**
	* @returns class name of the block.
	*/
	getClassName() {
		return "FlowGraphDoNBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphDoNBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphDoNBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphDoNBlock", FlowGraphDoNBlock);
}
//#endregion
export { FlowGraphDoNBlock, RegisterFlowGraphDoNBlock };
