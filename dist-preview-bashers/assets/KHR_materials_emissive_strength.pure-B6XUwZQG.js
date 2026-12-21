import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_emissive_strength.pure.js
var NAME = "KHR_materials_emissive_strength";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md)
*/
var KHR_materials_emissive_strength = class {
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
		this.order = 170;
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
			await this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial);
			this._loadEmissiveProperties(extensionContext, extension, babylonMaterial);
			return await Promise.resolve();
		});
	}
	_loadEmissiveProperties(context, properties, babylonMaterial) {
		if (properties.emissiveStrength !== void 0) {
			const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
			adapter.emissionLuminance = properties.emissiveStrength;
		}
	}
};
//#endregion
export { KHR_materials_emissive_strength };
