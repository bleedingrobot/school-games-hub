import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/MSFT_minecraftMesh.pure.js
var NAME = "MSFT_minecraftMesh";
/** @internal */
var MSFT_minecraftMesh = class {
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
	/** @internal */
	loadMaterialPropertiesAsync(context, material, babylonMaterial) {
		return GLTFLoader.LoadExtraAsync(context, material, this.name, async (extraContext, extra) => {
			if (extra) {
				if (!this._loader._pbrMaterialImpls.get("pbr")) throw new Error(`${extraContext}: Material type not supported`);
				const promise = this._loader.loadMaterialPropertiesAsync(context, material, babylonMaterial);
				if (babylonMaterial.needAlphaBlending()) {
					babylonMaterial.forceDepthWrite = true;
					babylonMaterial.separateCullingPass = true;
				}
				babylonMaterial.backFaceCulling = babylonMaterial.forceDepthWrite;
				babylonMaterial.twoSidedLighting = true;
				return await promise;
			}
		});
	}
};
//#endregion
export { MSFT_minecraftMesh };
