import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { c as RichTypeNumber, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Utils/flowGraphContextBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A block that outputs elements from the context
*/
var FlowGraphContextBlock = class extends FlowGraphBlock {
	constructor(config) {
		super(config);
		this.userVariables = this.registerDataOutput("userVariables", RichTypeAny);
		this.executionId = this.registerDataOutput("executionId", RichTypeNumber);
	}
	_updateOutputs(context) {
		this.userVariables.setValue(context.userVariables, context);
		this.executionId.setValue(context.executionId, context);
	}
	serialize(serializationObject) {
		super.serialize(serializationObject);
	}
	getClassName() {
		return "FlowGraphContextBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphContextBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphContextBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphContextBlock", FlowGraphContextBlock);
}
//#endregion
export { FlowGraphContextBlock, RegisterFlowGraphContextBlock };
