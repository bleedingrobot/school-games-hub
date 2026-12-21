import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
import { s as getNumericValue } from "./utils-BRS4aoJ0.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Utils/flowGraphArrayIndexBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* This simple Util block takes an array as input and selects a single element from it.
*/
var FlowGraphArrayIndexBlock = class extends FlowGraphBlock {
	/**
	* Construct a FlowGraphArrayIndexBlock.
	* @param config construction parameters
	*/
	constructor(config) {
		super(config);
		this.config = config;
		this.array = this.registerDataInput("array", RichTypeAny);
		this.index = this.registerDataInput("index", RichTypeAny, new FlowGraphInteger(-1));
		this.value = this.registerDataOutput("value", RichTypeAny);
	}
	/**
	* @internal
	*/
	_updateOutputs(context) {
		const array = this.array.getValue(context);
		const rawIndex = this.index.getValue(context);
		if (rawIndex === void 0 || rawIndex === null) {
			this.value.setValue(null, context);
			return;
		}
		let index;
		if (typeof rawIndex === "string") {
			const decoded = context.decodeIndexReference(rawIndex, this.config.referenceCollection);
			if (decoded === void 0) {
				this.value.setValue(null, context);
				return;
			}
			index = decoded;
		} else index = getNumericValue(rawIndex);
		if (array && index >= 0 && index < array.length) this.value.setValue(array[index], context);
		else this.value.setValue(null, context);
	}
	/**
	* Serializes this block
	* @param serializationObject the object to serialize to
	*/
	serialize(serializationObject) {
		super.serialize(serializationObject);
	}
	getClassName() {
		return "FlowGraphArrayIndexBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphArrayIndexBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphArrayIndexBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphArrayIndexBlock", FlowGraphArrayIndexBlock);
}
//#endregion
export { FlowGraphArrayIndexBlock, RegisterFlowGraphArrayIndexBlock };
