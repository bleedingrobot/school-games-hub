import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
import { t as DelayReferencePrefix } from "./KHR_interactivity.pure-DMShINGI.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_interactivity/flowGraphDelayReferenceBlock.js
/**
* Loader-local conversion between FlowGraph delay indices and KHR_interactivity references.
*/
var FlowGraphDelayReferenceBlock = class extends FlowGraphBlock {
	constructor(config) {
		super(config);
		this.config = config;
		this.input = this.registerDataInput("input", RichTypeAny);
		this.value = this.registerDataOutput("value", RichTypeAny, config.decode ? new FlowGraphInteger(-1) : "");
	}
	/** @internal */
	_updateOutputs(context) {
		const input = this.input.getValue(context);
		if (this.config.decode) {
			let index = -1;
			if (input instanceof FlowGraphInteger) index = input.value;
			else if (typeof input === "string" && input.startsWith("/extensions/KHR_interactivity/delays/")) {
				const tail = input.substring(DelayReferencePrefix.length);
				if (/^(0|[1-9]\d*)$/.test(tail)) {
					const parsed = Number(tail);
					if (Number.isSafeInteger(parsed) && parsed <= 2147483647) index = parsed;
				}
			}
			this.value.setValue(new FlowGraphInteger(index), context);
		} else {
			const index = input instanceof FlowGraphInteger ? input.value : -1;
			this.value.setValue(index < 0 ? "" : DelayReferencePrefix + index, context);
		}
	}
	/** @returns the serialized class name */
	getClassName() {
		return "FlowGraphDelayReferenceBlock";
	}
};
//#endregion
export { FlowGraphDelayReferenceBlock };
