import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_sheen.pure.js
var NAME = "KHR_materials_sheen";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_sheen/README.md)
* [Playground Sample](https://www.babylonjs-playground.com/frame.html#BNIZX6#4)
*/
var KHR_materials_sheen = class {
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
			promises.push(this._loadSheenPropertiesAsync(extensionContext, extension, babylonMaterial));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadSheenPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.configureFuzz();
		const sheenColor = properties.sheenColorFactor !== void 0 ? Color3.FromArray(properties.sheenColorFactor) : Color3.Black();
		const sheenRoughness = properties.sheenRoughnessFactor !== void 0 ? properties.sheenRoughnessFactor : 0;
		adapter.fuzzWeight = 1;
		adapter.fuzzColor = sheenColor;
		adapter.fuzzRoughness = sheenRoughness;
		if (properties.sheenColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/sheenColorTexture`, properties.sheenColorTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Sheen Color)`;
			adapter.fuzzColorTexture = texture;
		}));
		if (properties.sheenRoughnessTexture) {
			properties.sheenRoughnessTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/sheenRoughnessTexture`, properties.sheenRoughnessTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Sheen Roughness)`;
				adapter.fuzzRoughnessTexture = texture;
			}));
		}
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_sheen };
