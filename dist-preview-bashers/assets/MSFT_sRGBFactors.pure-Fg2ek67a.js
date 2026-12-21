import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/MSFT_sRGBFactors.pure.js
var NAME = "MSFT_sRGBFactors";
/** @internal */
var MSFT_sRGBFactors = class {
	/** @internal */
	constructor(loader) {
		/** @internal */
		this.name = NAME;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(NAME);
	}
	/** @internal */
	dispose() {
		this._loader = null;
	}
	/** @internal*/
	loadMaterialPropertiesAsync(context, material, babylonMaterial) {
		return GLTFLoader.LoadExtraAsync(context, material, this.name, async (extraContext, extra) => {
			if (extra) {
				const adapter = this._loader._getOrCreateMaterialAdapter(babylonMaterial);
				const promise = this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial);
				const useExactSrgbConversions = babylonMaterial.getScene().getEngine().useExactSrgbConversions;
				if (!adapter.baseColorTexture) adapter.baseColor.toLinearSpaceToRef(adapter.baseColor, useExactSrgbConversions);
				if (!adapter.specularColorTexture) adapter.specularColor.toLinearSpaceToRef(adapter.specularColor, useExactSrgbConversions);
				return await promise;
			}
		});
	}
};
//#endregion
export { MSFT_sRGBFactors };
