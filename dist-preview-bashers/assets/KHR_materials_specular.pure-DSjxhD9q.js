import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_specular.pure.js
var NAME = "KHR_materials_specular";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_specular/README.md)
*/
var KHR_materials_specular = class {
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
			promises.push(this._loadSpecularPropertiesAsync(extensionContext, extension, babylonMaterial));
			const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
			if (extension.extensions && extension.extensions.EXT_materials_specular_edge_color) {
				if (extension.extensions.EXT_materials_specular_edge_color.specularEdgeColorEnabled) adapter.enableSpecularEdgeColor(true);
			}
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadSpecularPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.specularWeight = properties.specularFactor ?? 1;
		adapter.specularColor = properties.specularColorFactor !== void 0 ? Color3.FromArray(properties.specularColorFactor) : new Color3(1, 1, 1);
		if (properties.specularTexture) {
			properties.specularTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/specularTexture`, properties.specularTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Specular)`;
				adapter.specularWeightTexture = texture;
			}));
		}
		if (properties.specularColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/specularColorTexture`, properties.specularColorTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Specular Color)`;
			adapter.specularColorTexture = texture;
		}));
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_specular };
