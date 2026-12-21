import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
import { t as ensureTransmissionHelper } from "./transmissionHelper-DuUOuGGi.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_diffuse_transmission.pure.js
var NAME = "KHR_materials_diffuse_transmission";
/**
* [Proposed Specification](https://github.com/KhronosGroup/glTF/pull/1825)
* !!! Experimental Extension Subject to Changes !!!
*/
var KHR_materials_diffuse_transmission = class {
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
		this.order = 174;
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
			promises.push(this._loadTranslucentPropertiesAsync(extensionContext, material, babylonMaterial, extension));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadTranslucentPropertiesAsync(context, material, babylonMaterial, extension) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		adapter.configureSubsurface();
		adapter.subsurfaceWeight = extension.diffuseTransmissionFactor ?? 0;
		if (adapter.subsurfaceWeight > 0) ensureTransmissionHelper(this._loader, babylonMaterial);
		adapter.diffuseTransmissionTint = extension.diffuseTransmissionColorFactor !== void 0 ? Color3.FromArray(extension.diffuseTransmissionColorFactor) : Color3.White();
		const promises = new Array();
		if (extension.diffuseTransmissionTexture) {
			extension.diffuseTransmissionTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/diffuseTransmissionTexture`, extension.diffuseTransmissionTexture).then((texture) => {
				texture.name = `${babylonMaterial.name} (Diffuse Transmission)`;
				adapter.subsurfaceWeightTexture = texture;
			}));
		}
		if (extension.diffuseTransmissionColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/diffuseTransmissionColorTexture`, extension.diffuseTransmissionColorTexture).then((texture) => {
			texture.name = `${babylonMaterial.name} (Diffuse Transmission Color)`;
			adapter.diffuseTransmissionTintTexture = texture;
		}));
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_diffuse_transmission };
