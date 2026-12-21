import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_volume.pure.js
var NAME = "KHR_materials_volume";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_volume/README.md)
* @since 5.0.0
*/
var KHR_materials_volume = class {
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
		this.order = 173;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(NAME);
		if (this.enabled) this._loader._disableInstancedMesh++;
	}
	/** @internal */
	dispose() {
		if (this.enabled) this._loader._disableInstancedMesh--;
		this._loader = null;
	}
	/**
	* @internal
	*/
	loadMaterialPropertiesAsync(context, material, babylonMaterial) {
		return GLTFLoader.LoadExtensionAsync(context, material, this.name, async (extensionContext, extension) => {
			const promises = new Array();
			promises.push(this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial));
			promises.push(this._loadVolumePropertiesAsync(extensionContext, material, babylonMaterial, extension));
			return await Promise.all(promises).then(() => {});
		});
	}
	_loadVolumePropertiesAsync(context, material, babylonMaterial, extension) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		if (adapter.transmissionWeight === 0 && adapter.subsurfaceWeight === 0 || !extension.thicknessFactor) return Promise.resolve();
		adapter.geometryThinWalled = false;
		const attenuationDistance = extension.attenuationDistance !== void 0 ? extension.attenuationDistance : Number.MAX_VALUE;
		const attenuationColor = extension.attenuationColor !== void 0 && extension.attenuationColor.length == 3 ? Color3.FromArray(extension.attenuationColor) : Color3.White();
		adapter.configureVolume();
		adapter.transmissionColor = attenuationColor;
		adapter.transmissionDepth = attenuationDistance;
		adapter.volumeThickness = extension.thicknessFactor ?? 0;
		const promises = new Array();
		if (extension.thicknessTexture) {
			extension.thicknessTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/thicknessTexture`, extension.thicknessTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (Thickness)`;
				adapter.volumeThicknessTexture = texture;
			}));
		}
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_volume };
