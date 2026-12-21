import { n as RichTypeAny } from "./flowGraphRichTypes.pure-4jfBFfd4.js";
import { t as FlowGraphBlock } from "./flowGraphBlock-NSMCj8x6.js";
import "./declarationMapper-DvcJgJJ7.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_interactivity/flowGraphGLTFDataProvider.js
/**
* a glTF-based FlowGraph block that provides arrays with babylon object, based on the glTF tree
* Can be used, for example, to get animation index from a glTF animation
*/
var FlowGraphGLTFDataProvider = class extends FlowGraphBlock {
	constructor(config = {}) {
		super(config);
		const glTF = config.glTF;
		const animationGroups = glTF?.animations?.map((a) => a._babylonAnimationGroup) || [];
		this.animationGroups = this.registerDataOutput("animationGroups", RichTypeAny, animationGroups);
		const nodes = glTF?.nodes?.map((n) => n._babylonTransformNode) || [];
		this.nodes = this.registerDataOutput("nodes", RichTypeAny, nodes);
	}
	getClassName() {
		return "FlowGraphGLTFDataProvider";
	}
};
//#endregion
export { FlowGraphGLTFDataProvider };
