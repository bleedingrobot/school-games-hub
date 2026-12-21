import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { c as RichTypeNumber, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { a as _IsDescendantOf } from "./utils-BRS4aoJ0.js";
import { t as FlowGraphEventBlock } from "./flowGraphEventBlock-CcJn6j-2.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Event/flowGraphPointerOutEventBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* A pointe out event block.
* This block can be used as an entry pointer to when a pointer is out of a specific target mesh.
*/
var FlowGraphPointerOutEventBlock = class extends FlowGraphEventBlock {
	constructor(config) {
		super(config);
		this.type = "PointerOut";
		this.pointerId = this.registerDataOutput("pointerId", RichTypeNumber);
		this.targetMesh = this.registerDataInput("targetMesh", RichTypeAny, config?.targetMesh);
		this.meshOutOfPointer = this.registerDataOutput("meshOutOfPointer", RichTypeAny);
	}
	_executeEvent(context, payload) {
		const mesh = this.targetMesh.getValue(context);
		this.meshOutOfPointer.setValue(payload.mesh, context);
		this.pointerId.setValue(payload.pointerId, context);
		if (!(payload.over && (payload.over === mesh || _IsDescendantOf(payload.over, mesh))) && (payload.mesh === mesh || _IsDescendantOf(payload.mesh, mesh))) {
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
		return "FlowGraphPointerOutEventBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphPointerOutEventBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphPointerOutEventBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphPointerOutEventBlock", FlowGraphPointerOutEventBlock);
}
//#endregion
export { FlowGraphPointerOutEventBlock, RegisterFlowGraphPointerOutEventBlock };
