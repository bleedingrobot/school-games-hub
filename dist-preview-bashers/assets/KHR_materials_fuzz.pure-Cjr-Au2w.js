import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_fuzz.pure.js
var NAME = "KHR_materials_fuzz";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/9734e44accd0dfb986ec5f376117aa00192745fe/extensions/2.0/Khronos/KHR_materials_fuzz/README.md)
* @experimental
*/
var KHR_materials_fuzz = class {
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
		this.order = 190;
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
			promises.push(this._loadFuzzPropertiesAsync(extensionContext, extension, babylonMaterial));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadFuzzPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.configureFuzz();
		adapter.fuzzWeight = properties.fuzzFactor !== void 0 ? properties.fuzzFactor : 0;
		adapter.fuzzColor = properties.fuzzColorFactor !== void 0 ? Color3.FromArray(properties.fuzzColorFactor) : Color3.White();
		adapter.fuzzRoughness = properties.fuzzRoughnessFactor !== void 0 ? properties.fuzzRoughnessFactor : .5;
		if (properties.fuzzTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzTexture`, properties.fuzzTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Fuzz)`;
			adapter.fuzzWeightTexture = texture;
		}));
		if (properties.fuzzColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzColorTexture`, properties.fuzzColorTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Fuzz Color)`;
			adapter.fuzzColorTexture = texture;
		}));
		if (properties.fuzzRoughnessTexture) {
			properties.fuzzRoughnessTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/fuzzRoughnessTexture`, properties.fuzzRoughnessTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Fuzz Roughness)`;
				adapter.fuzzRoughnessTexture = texture;
			}));
		}
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_fuzz };
