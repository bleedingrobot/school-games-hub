import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_unlit.pure.js
var NAME = "KHR_materials_unlit";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_unlit/README.md)
*/
var KHR_materials_unlit = class {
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
		this.order = 210;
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
		return GLTFLoader.LoadExtensionAsync(context, material, this.name, async () => {
			return await this._loadUnlitPropertiesAsync(context, material, babylonMaterial);
		});
	}
	_loadUnlitPropertiesAsync(context, material, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		const properties = material.pbrMetallicRoughness;
		if (properties) {
			if (properties.baseColorFactor) {
				adapter.baseColor = Color3.FromArray(properties.baseColorFactor);
				adapter.geometryOpacity = properties.baseColorFactor[3];
			}
			if (properties.baseColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/baseColorTexture`, properties.baseColorTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Base Color)`;
				adapter.baseColorTexture = texture;
			}));
		}
		adapter.isUnlit = true;
		if (material.doubleSided) {
			adapter.backFaceCulling = false;
			adapter.twoSidedLighting = true;
		}
		this._loader.loadMaterialAlphaProperties(context, material, babylonMaterial);
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_unlit };
