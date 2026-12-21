import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { c as RichTypeNumber, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { a as _IsDescendantOf } from "./utils-BRS4aoJ0.js";
import { t as FlowGraphEventBlock } from "./flowGraphEventBlock-CcJn6j-2.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Event/flowGraphPointerOverEventBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A pointer over event block.
* This block can be used as an entry pointer to when a pointer is over a specific target mesh.
*/
var FlowGraphPointerOverEventBlock = class extends FlowGraphEventBlock {
	constructor(config) {
		super(config);
		this.type = "PointerOver";
		this.pointerId = this.registerDataOutput("pointerId", RichTypeNumber);
		this.targetMesh = this.registerDataInput("targetMesh", RichTypeAny, config?.targetMesh);
		this.meshUnderPointer = this.registerDataOutput("meshUnderPointer", RichTypeAny);
	}
	_executeEvent(context, payload) {
		const mesh = this.targetMesh.getValue(context);
		this.meshUnderPointer.setValue(payload.mesh, context);
		const skipEvent = payload.out && (payload.out === mesh || _IsDescendantOf(payload.out, mesh));
		this.pointerId.setValue(payload.pointerId, context);
		if (!skipEvent && (payload.mesh === mesh || _IsDescendantOf(payload.mesh, mesh))) {
			this._execute(context);
			return !this.config?.stopPropagation;
		}
		return true;
	}
	/** @internal */
	_getReferencedMesh(context) {
		return this.targetMesh.getValue(context);
	}
	_preparePendingTasks(_context) {}
	_cancelPendingTasks(_context) {}
	getClassName() {
		return "FlowGraphPointerOverEventBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphPointerOverEventBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphPointerOverEventBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphPointerOverEventBlock", FlowGraphPointerOverEventBlock);
}
//#endregion
export { FlowGraphPointerOverEventBlock, RegisterFlowGraphPointerOverEventBlock };
