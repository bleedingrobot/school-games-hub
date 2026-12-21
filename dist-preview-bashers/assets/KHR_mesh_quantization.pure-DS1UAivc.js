//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_mesh_quantization.pure.js
var NAME = "KHR_mesh_quantization";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_mesh_quantization/README.md)
*/
var KHR_mesh_quantization = class {
	/**
	* @internal
	*/
	constructor(loader) {
		/**
		* The name of this extension.
		*/
		this.name = NAME;
		this.enabled = loader.isExtensionUsed(NAME);
	}
	/** @internal */
	dispose() {}
};
//#endregion
export { KHR_mesh_quantization };
