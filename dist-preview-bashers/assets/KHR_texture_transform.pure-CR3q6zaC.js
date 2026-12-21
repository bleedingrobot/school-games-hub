import { n as Texture } from "./texture.pure-DP8fIk2b.js";
import { GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_texture_transform.pure.js
var NAME = "KHR_texture_transform";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_texture_transform/README.md)
*/
var KHR_texture_transform = class {
	/**
	* @internal
	*/
	constructor(loader) {
		/**
		* The name of this extension.
		*/
		this.name = NAME;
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
	loadTextureInfoAsync(context, textureInfo, assign) {
		return GLTFLoader.LoadExtensionAsync(context, textureInfo, this.name, async (extensionContext, extension) => {
			return await this._loader.loadTextureInfoAsync(context, textureInfo, (babylonTexture) => {
				if (!(babylonTexture instanceof Texture)) throw new Error(`${extensionContext}: Texture type not supported`);
				if (extension.offset) {
					babylonTexture.uOffset = extension.offset[0];
					babylonTexture.vOffset = extension.offset[1];
				}
				babylonTexture.uRotationCenter = 0;
				babylonTexture.vRotationCenter = 0;
				if (extension.rotation) babylonTexture.wAng = -extension.rotation;
				if (extension.scale) {
					babylonTexture.uScale = extension.scale[0];
					babylonTexture.vScale = extension.scale[1];
				}
				if (extension.texCoord != void 0) babylonTexture.coordinatesIndex = extension.texCoord;
				assign(babylonTexture);
			});
		});
	}
};
//#endregion
export { KHR_texture_transform };
