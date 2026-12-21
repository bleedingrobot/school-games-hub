import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { c as RichTypeNumber, i as RichTypeFlowGraphInteger, r as RichTypeBoolean } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphUnaryOperationBlock } from "./flowGraphUnaryOperationBlock-hHdVW9jq.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Transformers/flowGraphTypeToTypeBlocks.pure.js
/** This file must only contain pure code and pure imports */
/**
* A block that converts a boolean to a float.
*/
var FlowGraphBooleanToFloat = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeBoolean, RichTypeNumber, (a) => +a, "FlowGraphBooleanToFloat", config);
	}
};
/**
* A block that converts a boolean to an integer
*/
var FlowGraphBooleanToInt = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeBoolean, RichTypeFlowGraphInteger, (a) => FlowGraphInteger.FromValue(+a), "FlowGraphBooleanToInt", config);
	}
};
/**
* A block that converts a float to a boolean.
*/
var FlowGraphFloatToBoolean = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeNumber, RichTypeBoolean, (a) => !!a, "FlowGraphFloatToBoolean", config);
	}
};
/**
* A block that converts an integer to a boolean.
*/
var FlowGraphIntToBoolean = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeFlowGraphInteger, RichTypeBoolean, (a) => !!a.value, "FlowGraphIntToBoolean", config);
	}
};
/**
* A block that converts an integer to a float.
*/
var FlowGraphIntToFloat = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeFlowGraphInteger, RichTypeNumber, (a) => a.value, "FlowGraphIntToFloat", config);
	}
};
/**
* A block that converts a float to an integer.
*/
var FlowGraphFloatToInt = class extends FlowGraphUnaryOperationBlock {
	constructor(config) {
		super(RichTypeNumber, RichTypeFlowGraphInteger, (a) => {
			switch (config?.roundingMode) {
				case "floor": return FlowGraphInteger.FromValue(Math.floor(a));
				case "ceil": return FlowGraphInteger.FromValue(Math.ceil(a));
				case "round": return FlowGraphInteger.FromValue(Math.round(a));
				default: return FlowGraphInteger.FromValue(a);
			}
		}, "FlowGraphFloatToInt", config);
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphTypeToTypeBlocks.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphTypeToTypeBlocks() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphBooleanToFloat", FlowGraphBooleanToFloat);
	RegisterClass("FlowGraphBooleanToInt", FlowGraphBooleanToInt);
	RegisterClass("FlowGraphFloatToBoolean", FlowGraphFloatToBoolean);
	RegisterClass("FlowGraphIntToBoolean", FlowGraphIntToBoolean);
	RegisterClass("FlowGraphIntToFloat", FlowGraphIntToFloat);
	RegisterClass("FlowGraphFloatToInt", FlowGraphFloatToInt);
}
//#endregion
export { FlowGraphBooleanToFloat, FlowGraphBooleanToInt, FlowGraphFloatToBoolean, FlowGraphFloatToInt, FlowGraphIntToBoolean, FlowGraphIntToFloat, RegisterFlowGraphTypeToTypeBlocks };
