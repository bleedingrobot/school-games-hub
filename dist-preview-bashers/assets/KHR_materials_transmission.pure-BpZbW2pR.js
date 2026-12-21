import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
import { t as ensureTransmissionHelper } from "./transmissionHelper-DuUOuGGi.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_transmission.pure.js
var NAME = "KHR_materials_transmission";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_transmission/README.md)
*/
var KHR_materials_transmission = class {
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
		this.order = 175;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(NAME);
		if (this.enabled) loader.parent.transparencyAsCoverage = true;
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
			promises.push(this._loadTransparentPropertiesAsync(extensionContext, material, babylonMaterial, extension));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadTransparentPropertiesAsync(context, material, babylonMaterial, extension) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const transmissionWeight = extension.transmissionFactor !== void 0 ? extension.transmissionFactor : 0;
		if (transmissionWeight === 0 || !adapter) return Promise.resolve();
		adapter.configureTransmission();
		adapter.transmissionWeight = transmissionWeight;
		if (transmissionWeight > 0) ensureTransmissionHelper(this._loader, babylonMaterial);
		let texturePromise = Promise.resolve(null);
		if (extension.transmissionTexture) {
			extension.transmissionTexture.nonColorData = true;
			texturePromise = this._loader.loadTextureInfoAsync(`${context}/transmissionTexture`, extension.transmissionTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Transmission)`;
				adapter.transmissionWeightTexture = texture;
			});
		}
		return texturePromise.then(() => {});
	}
};
//#endregion
export { KHR_materials_transmission };
