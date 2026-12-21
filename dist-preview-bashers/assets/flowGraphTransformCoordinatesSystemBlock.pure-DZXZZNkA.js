import { i as TmpVectors, o as Vector3 } from "./math.vector.pure-DS8aX5Sb.js";
import { n as RegisterClass } from "./typeStore-Dj0SBy6w.js";
import { f as RichTypeVector3, n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
//#region node_modules/@babylonjs/core/FlowGraph/Blocks/Data/flowGraphTransformCoordinatesSystemBlock.pure.js
/** This file must only contain pure code and pure imports */
/**
* This blocks transforms a vector from one coordinate system to another.
*/
var FlowGraphTransformCoordinatesSystemBlock = class extends FlowGraphBlock {
	/**
	* Creates a new FlowGraphCoordinateTransformBlock
	* @param config optional configuration for this block
	*/
	constructor(config) {
		super(config);
		this.sourceSystem = this.registerDataInput("sourceSystem", RichTypeAny);
		this.destinationSystem = this.registerDataInput("destinationSystem", RichTypeAny);
		this.inputCoordinates = this.registerDataInput("inputCoordinates", RichTypeVector3);
		this.outputCoordinates = this.registerDataOutput("outputCoordinates", RichTypeVector3);
	}
	_updateOutputs(_context) {
		const sourceSystemValue = this.sourceSystem.getValue(_context);
		const destinationSystemValue = this.destinationSystem.getValue(_context);
		const inputCoordinatesValue = this.inputCoordinates.getValue(_context);
		const sourceWorld = sourceSystemValue.getWorldMatrix();
		const destinationWorld = destinationSystemValue.getWorldMatrix();
		const destinationWorldInverse = TmpVectors.Matrix[0].copyFrom(destinationWorld);
		destinationWorldInverse.invert();
		const sourceToDestination = TmpVectors.Matrix[1];
		destinationWorldInverse.multiplyToRef(sourceWorld, sourceToDestination);
		const outputCoordinatesValue = this.outputCoordinates.getValue(_context);
		Vector3.TransformCoordinatesToRef(inputCoordinatesValue, sourceToDestination, outputCoordinatesValue);
	}
	/**
	* Gets the class name of this block
	* @returns the class name
	*/
	getClassName() {
		return "FlowGraphTransformCoordinatesSystemBlock";
	}
};
var _Registered = false;
/**
* Register side effects for flowGraphTransformCoordinatesSystemBlock.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterFlowGraphTransformCoordinatesSystemBlock() {
	if (_Registered) return;
	_Registered = true;
	RegisterClass("FlowGraphTransformCoordinatesSystemBlock", FlowGraphTransformCoordinatesSystemBlock);
}
//#endregion
export { FlowGraphTransformCoordinatesSystemBlock, RegisterFlowGraphTransformCoordinatesSystemBlock };
