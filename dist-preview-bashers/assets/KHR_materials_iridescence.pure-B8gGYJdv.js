import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_iridescence.pure.js
var NAME = "KHR_materials_iridescence";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_iridescence/README.md)
*/
var KHR_materials_iridescence = class {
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
		this.order = 195;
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
			promises.push(this._loadIridescencePropertiesAsync(extensionContext, extension, babylonMaterial));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadIridescencePropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.thinFilmWeight = properties.iridescenceFactor ?? 0;
		adapter.thinFilmIor = properties.iridescenceIor ?? properties.iridescenceIOR ?? 1.3;
		adapter.thinFilmThicknessMinimum = properties.iridescenceThicknessMinimum ?? 100;
		adapter.thinFilmThicknessMaximum = properties.iridescenceThicknessMaximum ?? 400;
		if (properties.iridescenceTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/iridescenceTexture`, properties.iridescenceTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Iridescence)`;
			adapter.thinFilmWeightTexture = texture;
		}));
		if (properties.iridescenceThicknessTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/iridescenceThicknessTexture`, properties.iridescenceThicknessTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (Iridescence Thickness)`;
			adapter.thinFilmThicknessTexture = texture;
		}));
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_iridescence };
