import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { i as RichTypeFlowGraphInteger } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { s as getNumericValue } from "./utils-BRS4aoJ0.js";
import { t as FlowGraphExecutionBlockWithOutSignal } from "./flowGraphExecutionBlockWithOutSignal-DkskihUd.js";
import { i as MarkDelayInactive } from "./KHR_interactivity.pure-DMShINGI.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Execution/ControlFlow/flowGraphCancelDelayBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* This block cancels a delay that was previously scheduled.
*/
var FlowGraphCancelDelayBlock = class extends FlowGraphExecutionBlockWithOutSignal {
	/**
	* Creates a delay cancellation block.
	* @param config optional invalid-index handling
	*/
	constructor(config) {
		super(config);
		this.delayIndex = this.registerDataInput("delayIndex", RichTypeFlowGraphInteger);
	}
	_execute(context, _callingSignal) {
		const delayIndex = getNumericValue(this.delayIndex.getValue(context));
		if (delayIndex < 0 || isNaN(delayIndex) || !isFinite(delayIndex)) {
			if (this.config?.ignoreInvalidDelay) {
				this.out._activateSignal(context);
				return;
			}
			return this._reportError(context, "Invalid delay index");
		}
		const timers = context._getGlobalContextVariable("pendingDelays", []);
		const timer = timers[delayIndex];
		if (timer) {
			timer.dispose();
			delete timers[delayIndex];
			context._setGlobalContextVariable("pendingDelays", timers);
		}
		MarkDelayInactive(context, delayIndex);
		this.out._activateSignal(context);
	}
	getClassName() {
		return "FlowGraphCancelDelayBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphCancelDelayBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphCancelDelayBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphCancelDelayBlock", FlowGraphCancelDelayBlock);
}
//#endregion
export { FlowGraphCancelDelayBlock, RegisterFlowGraphCancelDelayBlock };
