import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_ior.pure.js
var NAME = "KHR_materials_ior";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_ior/README.md)
*/
var KHR_materials_ior = class KHR_materials_ior {
	/**
	* @internal
	*/
	constructor(loader) {
		/**
		* The name of this extension.
		*/
		this.name = NAME;
		/**
		* Defines a number that determines the order the extensions are applied.
		*/
		this.order = 180;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(NAME);
	}
	/** @internal */
	dispose() {
		this._loader = null;
	}
	/**
	* @internal
	*/
	loadMaterialPropertiesAsync(context, material, babylonMaterial) {
		return GLTFLoader.LoadExtensionAsync(context, material, this.name, async (extensionContext, extension) => {
			const promises = new Array();
			promises.push(this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial));
			promises.push(this._loadIorPropertiesAsync(extensionContext, extension, babylonMaterial));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadIorPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		adapter.specularIor = properties.ior !== void 0 ? properties.ior : KHR_materials_ior._DEFAULT_IOR;
		return Promise.resolve();
	}
};
/**
* Default ior Value from the spec.
*/
KHR_materials_ior._DEFAULT_IOR = 1.5;
//#endregion
export { KHR_materials_ior };
