import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_materials_clearcoat.pure.js
var NAME = "KHR_materials_clearcoat";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_clearcoat/README.md)
* [Playground Sample](https://www.babylonjs-playground.com/frame.html#7F7PN6#8)
*/
var KHR_materials_clearcoat = class {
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
			promises.push(this._loadClearCoatPropertiesAsync(extensionContext, extension, babylonMaterial));
			await Promise.all(promises);
		});
	}
	_loadClearCoatPropertiesAsync(context, properties, babylonMaterial) {
		const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
		const promises = new Array();
		adapter.configureCoat();
		adapter.coatWeight = properties.clearcoatFactor !== void 0 ? properties.clearcoatFactor : 0;
		adapter.coatRoughness = properties.clearcoatRoughnessFactor !== void 0 ? properties.clearcoatRoughnessFactor : 0;
		if (properties.clearcoatTexture) promises.push(this._loader.loadTextureInfoAsync(`${context}/clearcoatTexture`, properties.clearcoatTexture, (texture) => {
			texture.name = `${babylonMaterial.name} (ClearCoat)`;
			adapter.coatWeightTexture = texture;
		}));
		if (properties.clearcoatRoughnessTexture) {
			properties.clearcoatRoughnessTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/clearcoatRoughnessTexture`, properties.clearcoatRoughnessTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (ClearCoat Roughness)`;
				adapter.coatRoughnessTexture = texture;
			}));
		}
		if (properties.clearcoatNormalTexture) {
			properties.clearcoatNormalTexture.nonColorData = true;
			promises.push(this._loader.loadTextureInfoAsync(`${context}/clearcoatNormalTexture`, properties.clearcoatNormalTexture, (texture) => {
				texture.name = `${babylonMaterial.name} (ClearCoat Normal)`;
				adapter.geometryCoatNormalTexture = texture;
				if (properties.clearcoatNormalTexture?.scale != void 0) adapter.geometryCoatNormalTextureScale = properties.clearcoatNormalTexture.scale;
			}));
			adapter.setNormalMapInversions(!babylonMaterial.getScene().useRightHandedSystem, babylonMaterial.getScene().useRightHandedSystem);
		}
		return Promise.all(promises).then(() => {});
	}
};
//#endregion
export { KHR_materials_clearcoat };
