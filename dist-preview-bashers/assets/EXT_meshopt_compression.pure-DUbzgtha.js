import { r as Tools } from "./tools.pure-BYA49613.js";
import { ArrayItem, GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/core/Meshes/Compression/meshoptCompression.js
var NumberOfWorkers = 0;
var WorkerTimeout = null;
/**
* Meshopt compression (https://github.com/zeux/meshoptimizer)
*
* This class wraps the meshopt library from https://github.com/zeux/meshoptimizer/tree/master/js.
*
* **Encoder**
*
* The encoder is not currently implemented.
*
* **Decoder**
*
* By default, the configuration points to a copy of the meshopt files on the Babylon.js preview CDN (e.g. https://preview.babylonjs.com/meshopt_decoder.js).
*
* To update the configuration, use the following code:
* ```javascript
*     MeshoptCompression.Configuration = {
*         decoder: {
*             url: "<url to the meshopt decoder library>"
*         }
*     };
* ```
*/
var MeshoptCompression = class MeshoptCompression {
	/**
	* Default instance for the meshoptimizer object.
	*/
	static get Default() {
		if (!MeshoptCompression._Default) MeshoptCompression._Default = new MeshoptCompression();
		return MeshoptCompression._Default;
	}
	/**
	* Constructor
	*/
	constructor() {
		this._useNativeDecoder = typeof _native !== "undefined" && !!_native.decodeMeshopt;
		if (this._useNativeDecoder) return;
		const decoder = MeshoptCompression.Configuration.decoder;
		this._decoderModulePromise = Tools.LoadBabylonScriptAsync(decoder.url).then(() => {
			return MeshoptDecoder.ready;
		});
	}
	/**
	* Stop all async operations and release resources.
	*/
	dispose() {
		delete this._decoderModulePromise;
	}
	/**
	* Decode meshopt data.
	* @see https://github.com/zeux/meshoptimizer/tree/master/js#decoder
	* @param source The input data.
	* @param count The number of elements.
	* @param stride The stride in bytes.
	* @param mode The compression mode.
	* @param filter The compression filter.
	* @returns a Promise<Uint8Array> that resolves to the decoded data
	*/
	async decodeGltfBufferAsync(source, count, stride, mode, filter) {
		if (this._useNativeDecoder) return _native.decodeMeshopt(source, count, stride, mode, filter);
		await this._decoderModulePromise;
		if (typeof Worker === "undefined") return await MeshoptDecoder.decodeGltfBufferAsync(count, stride, source, mode, filter);
		if (NumberOfWorkers === 0) {
			MeshoptDecoder.useWorkers(1);
			NumberOfWorkers = 1;
		}
		const result = await MeshoptDecoder.decodeGltfBufferAsync(count, stride, source, mode, filter);
		if (WorkerTimeout !== null) clearTimeout(WorkerTimeout);
		WorkerTimeout = setTimeout(() => {
			MeshoptDecoder.useWorkers(0);
			NumberOfWorkers = 0;
			WorkerTimeout = null;
		}, 1e3);
		return result;
	}
};
/**
* The configuration. Defaults to the following:
* ```javascript
* decoder: {
*   url: "https://cdn.babylonjs.com/meshopt_decoder.js"
* }
* ```
*/
MeshoptCompression.Configuration = { decoder: { url: `${Tools._DefaultCdnUrl}/meshopt_decoder.js` } };
MeshoptCompression._Default = null;
//#endregion
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/EXT_meshopt_compression.pure.js
var NAME = "EXT_meshopt_compression";
/**
* [Specification](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md)
*
* This extension uses a WebAssembly decoder module from https://github.com/zeux/meshoptimizer/tree/master/js
* @since 5.0.0
*/
var EXT_meshopt_compression = class {
	/**
	* @internal
	*/
	constructor(loader) {
		/**
		* The name of this extension.
		*/
		this.name = NAME;
		this.enabled = loader.isExtensionUsed(NAME);
		this._loader = loader;
	}
	/** @internal */
	dispose() {
		this._loader = null;
	}
	/**
	* @internal
	*/
	loadBufferViewAsync(context, bufferView) {
		return GLTFLoader.LoadExtensionAsync(context, bufferView, this.name, async (extensionContext, extension) => {
			const bufferViewMeshopt = bufferView;
			if (bufferViewMeshopt._meshOptData) return await bufferViewMeshopt._meshOptData;
			const buffer = ArrayItem.Get(`${context}/buffer`, this._loader.gltf.buffers, extension.buffer);
			bufferViewMeshopt._meshOptData = this._loader.loadBufferAsync(`/buffers/${buffer.index}`, buffer, extension.byteOffset || 0, extension.byteLength).then(async (buffer) => {
				return await MeshoptCompression.Default.decodeGltfBufferAsync(buffer, extension.count, extension.byteStride, extension.mode, extension.filter);
			});
			return await bufferViewMeshopt._meshOptData;
		});
	}
};
//#endregion
export { EXT_meshopt_compression };
