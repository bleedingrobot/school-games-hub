import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_scatter.pure.js
var NAME = "KHR_materials_scatter";
/**
* [Proposed Specification](https://github.com/KhronosGroup/glTF/pull/2579)
* !!! Experimental Extension Subject to Changes !!!
*/
var KHR_materials_scatter = class {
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
		this.order = 172;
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
			promises.push(this._loadScatterPropertiesAsync(extensionContext, material, babylonMaterial, extension));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadScatterPropertiesAsync(context, material, babylonMaterial, extension) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const scatterStrength = extension.scatterStrengthFactor ?? 0;
		const multiscatterColor = extension.multiscatterColorFactor !== void 0 ? Color3.FromArray(extension.multiscatterColorFactor) : Color3.White();
		const scatterAnisotropy = extension.scatterAnisotropy ?? 0;
		const thinWalled = adapter.geometryThinWalled;
		if (thinWalled) {
			adapter.configureSubsurface();
			adapter.thinWalledScatterStrengthFactor = scatterStrength;
			adapter.subsurfaceColor = multiscatterColor;
			adapter.subsurfaceScatterAnisotropy = scatterAnisotropy;
		} else {
			adapter.transmissionScatter = multiscatterColor;
			adapter.volumetricScatterStrengthFactor = scatterStrength;
			adapter.transmissionScatterAnisotropy = scatterAnisotropy;
		}
		const promises = new Array();
		if (extension.multiscatterColorTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/multiscatterColorTexture`, extension.multiscatterColorTexture).then((texture) => {
			texture.name = `${babylonMaterial.name} (Multiscatter Color)`;
			if (thinWalled) adapter.subsurfaceColorTexture = texture;
			else adapter.transmissionScatterTexture = texture;
		}));
		if (extension.scatterStrengthTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/scatterStrengthTexture`, extension.scatterStrengthTexture).then((texture) => {
			texture.name = `${babylonMaterial.name} (Scatter Strength)`;
			if (thinWalled) adapter.thinWalledScatterStrengthTexture = texture;
			else adapter.volumetricScatterStrengthTexture = texture;
		}));
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_scatter };
