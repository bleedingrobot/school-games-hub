import { a as Vector2, o as Vector3, s as Vector4, t as Matrix } from "./math.vector.pure-DS8aX5Sb.js";
import { o as FlowGraphInteger } from "./objectModelMapping-_oMmPV5d.js";
import { n as FlowGraphMatrix3D, t as FlowGraphMatrix2D } from "./flowGraphMatrix-Czr2Tegu.js";
import { g as getRichTypeByFlowGraphType } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphExecutionBlock } from "./flowGraphExecutionBlock-SXI_EPxd.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_interactivity/flowGraphUnsupportedInteractivityBlock.js
function _GetDefaultValue(signature) {
	switch (signature) {
		case "bool": return false;
		case "int": return new FlowGraphInteger(0);
		case "float": return NaN;
		case "float2": return new Vector2(NaN, NaN);
		case "float3": return new Vector3(NaN, NaN, NaN);
		case "float4": return new Vector4(NaN, NaN, NaN, NaN);
		case "float2x2": return new FlowGraphMatrix2D([
			NaN,
			NaN,
			NaN,
			NaN
		]);
		case "float3x3": return new FlowGraphMatrix3D([
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN
		]);
		case "float4x4": return Matrix.FromArray([
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN,
			NaN
		]);
		case "ref": return "";
		default: return;
	}
}
/**
* Inspectable runtime no-op for an operation owned by an unsupported glTF extension.
*/
var FlowGraphUnsupportedInteractivityBlock = class extends FlowGraphExecutionBlock {
	constructor(config) {
		super(config);
		this.config = config;
		this._unregisterSignalInput("in");
		this._unregisterSignalOutput("error");
		for (const socket of config.inputValueSockets ?? []) this.registerDataInput(socket.name, getRichTypeByFlowGraphType(socket.type));
		for (const socket of config.outputValueSockets ?? []) this.registerDataOutput(socket.name, getRichTypeByFlowGraphType(socket.type), _GetDefaultValue(socket.signature));
		for (const socket of config.inputFlowSockets ?? []) this._registerSignalInput(socket);
		for (const socket of config.outputFlowSockets ?? []) this._registerSignalOutput(socket);
	}
	/** @internal */
	_execute(_context, _callingSignal) {}
	/** @returns the serialized class name */
	getClassName() {
		return "FlowGraphUnsupportedInteractivityBlock";
	}
};
//#endregion
export { FlowGraphUnsupportedInteractivityBlock };
