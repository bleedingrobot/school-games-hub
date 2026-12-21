import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_pbrSpecularGlossiness.pure.js
var NAME = "KHR_materials_pbrSpecularGlossiness";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Archived/KHR_materials_pbrSpecularGlossiness/README.md)
*/
var KHR_materials_pbrSpecularGlossiness = class {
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
		this.order = 200;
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
			promises.push(this._loader.loadMaterialBasePropertiesAsync(context, material, babylonMaterial));
			promises.push(this._loadSpecularGlossinessPropertiesAsync(extensionContext, extension, babylonMaterial));
			this._loader.loadMaterialAlphaProperties(context, material, babylonMaterial);
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadSpecularGlossinessPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.configureSpecularGlossiness();
		if (properties.diffuseFactor) {
			adapter.baseColor = Color3.FromArray(properties.diffuseFactor);
			babylonMaterial.alpha = properties.diffuseFactor[3];
		} else adapter.baseColor = Color3.White();
		adapter.specularColor = properties.specularFactor ? Color3.FromArray(properties.specularFactor) : Color3.White();
		adapter.glossiness = properties.glossinessFactor == void 0 ? 1 : properties.glossinessFactor;
		if (properties.diffuseTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/diffuseTexture`, properties.diffuseTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Diffuse)`;
			adapter.baseColorTexture = texture;
		}));
		if (properties.specularGlossinessTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/specularGlossinessTexture`, properties.specularGlossinessTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Specular Glossiness)`;
			adapter.specularColorTexture = texture;
		}));
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_pbrSpecularGlossiness };
