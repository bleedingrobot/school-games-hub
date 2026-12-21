import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { i as RichTypeFlowGraphInteger, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/Utils/flowGraphIndexOfBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* This block takes an object as input and an array and returns the index of the object in the array.
*/
var FlowGraphIndexOfBlock = class extends FlowGraphBlock {
	/**
	* Construct a FlowGraphIndexOfBlock.
	* @param config construction parameters
	*/
	constructor(config) {
		super(config);
		this.config = config;
		this.object = this.registerDataInput("object", RichTypeAny);
		this.array = this.registerDataInput("array", RichTypeAny);
		this.index = this.registerDataOutput("index", RichTypeFlowGraphInteger, new FlowGraphInteger(-1));
	}
	/**
	* @internal
	*/
	_updateOutputs(context) {
		const object = this.object.getValue(context);
		const array = this.array.getValue(context);
		if (array) this.index.setValue(new FlowGraphInteger(array.indexOf(object)), context);
	}
	/**
	* Serializes this block
	* @param serializationObject the object to serialize to
	*/
	serialize(serializationObject) {
		super.serialize(serializationObject);
	}
	getClassName() {
		return "FlowGraphIndexOfBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphIndexOfBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphIndexOfBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphIndexOfBlock", FlowGraphIndexOfBlock);
}
//#endregion
export { FlowGraphIndexOfBlock, RegisterFlowGraphIndexOfBlock };
