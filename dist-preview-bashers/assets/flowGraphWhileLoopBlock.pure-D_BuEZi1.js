import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { t as Logger } from "./logger-BcrUU1RW.js";
import { r as RichTypeBoolean } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/ControlFlow/flowGraphWhileLoopBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A block that executes a branch while a condition is true.
*/
var FlowGraphWhileLoopBlock = class FlowGraphWhileLoopBlock extends FlowGraphExecutionBlockWithOutSignal {
	constructor(config) {
		super(config);
		this.config = config;
		this.condition = this.registerDataInput("condition", RichTypeBoolean);
		this.executionFlow = this._registerSignalOutput("executionFlow");
		this.completed = this._registerSignalOutput("completed");
		this._unregisterSignalOutput("out");
	}
	_execute(context, _callingSignal) {
		let conditionValue = this.condition.getValue(context);
		if (this.config?.doWhile && !conditionValue) this.executionFlow._activateSignal(context);
		let i = 0;
		while (conditionValue) {
			this.executionFlow._activateSignal(context);
			++i;
			if (i >= FlowGraphWhileLoopBlock.MaxLoopCount) {
				Logger.Warn("FlowGraphWhileLoopBlock: Max loop count reached. Breaking.");
				break;
			}
			conditionValue = this.condition.getValue(context);
		}
		this.completed._activateSignal(context);
	}
	getClassName() {
		return "FlowGraphWhileLoopBlock";
	}
};
/**
* The maximum number of iterations allowed in a loop.
* This can be set to avoid an infinite loop.
*/
FlowGraphWhileLoopBlock.MaxLoopCount = 1e3;
var _Registered = false;
/**
* Register side effects for flowGraphWhileLoopBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphWhileLoopBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphWhileLoopBlock", FlowGraphWhileLoopBlock);
}
//#endregion
export { FlowGraphWhileLoopBlock, RegisterFlowGraphWhileLoopBlock };
