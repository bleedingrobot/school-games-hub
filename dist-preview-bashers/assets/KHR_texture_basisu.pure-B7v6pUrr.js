import { ArrayItem, GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_texture_basisu.pure.js
var NAME = "KHR_texture_basisu";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_basisu/README.md)
*/
var KHR_texture_basisu = class {
	/**
	* @internal
	*/
	constructor(loader) {
		/** The name of this extension. */
		this.name = NAME;
		this._loader = loader;
		this.enabled = loader.isExtensionUsed(NAME);
	}
	/** @internal */
	dispose() {
		this._loader = null;
	}
	/**
	* @internal
	*/
	_loadTextureAsync(context, texture, assign) {
		return GLTFLoader.LoadExtensionAsync(context, texture, this.name, async (extensionContext, extension) => {
			const sampler = texture.sampler == void 0 ? GLTFLoader.DefaultSampler : ArrayItem.Get(`${context}/sampler`, this._loader.gltf.samplers, texture.sampler);
			const image = ArrayItem.Get(`${extensionContext}/source`, this._loader.gltf.images, extension.source);
			return await this._loader._createTextureAsync(context, sampler, image, (babylonTexture) => {
				assign(babylonTexture);
			}, texture._textureInfo.nonColorData ? { useRGBAIfASTCBC7NotAvailableWhenUASTC: true } : void 0, !texture._textureInfo.nonColorData, texture);
		});
	}
};
//#endregion
export { KHR_texture_basisu };
