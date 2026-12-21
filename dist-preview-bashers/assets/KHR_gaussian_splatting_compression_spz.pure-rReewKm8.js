import { t as RegisterThinInstanceMesh } from "./thinInstanceMesh.pure-FxfKFUB6.js";
import { t as GaussianSplattingMesh } from "./gaussianSplattingMesh.pure-BEl38Aiy.js";
import { i as ParseSpz, n as DefaultSpzLibraryUrl, r as GetSpzModule, t as ConvertSpzToSplatAsync } from "./spz-zmjtrQjr.js";
import { ArrayItem, GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/KHR_gaussian_splatting_compression_spz.pure.js
var NAME = "KHR_gaussian_splatting_compression_spz_2";
var PARENT_NAME = "KHR_gaussian_splatting";
/**
* Whether a spherical harmonics coefficient changes sign when x and z are negated (a 180 degree rotation around Y).
* Real SH of band l and order m are P_l^|m|(z) times cos(m phi) (m >= 0) or sin(|m| phi) (m < 0); negating x and z
* multiplies them by (-1)^l when m >= 0 and by (-1)^(l+1) when m < 0.
* @param coefficientIndex Index of the coefficient in storage order, excluding the DC term (0 is l=1, m=-1)
* @returns true if the coefficient must be negated
*/
function ShCoefficientFlipsOnXZNegation(coefficientIndex) {
	const l = Math.floor(Math.sqrt(coefficientIndex + 1));
	return coefficientIndex + 1 - l * l - l < 0 ? l % 2 === 0 : l % 2 === 1;
}
/**
* Converts packed splat data from the SPZ coordinate system (RUB) to the glTF one (LUF), in place.
* This rotates the data by 180 degrees around the Y axis: x and z are negated.
* @param data Packed splats (32 bytes per splat: position, scale, color, quaternion wxyz)
* @param sh Spherical harmonics textures (16 bytes per splat in each texture), if any
* @param shDegree Spherical harmonics degree of `sh`
* @internal
*/
function _ConvertSpzRubToLuf(data, sh, shDegree) {
	const splatCount = data.byteLength / 32;
	const floatView = new Float32Array(data);
	const byteView = new Uint8Array(data);
	for (let i = 0; i < splatCount; i++) {
		const floatBase = i * 8;
		const byteBase = i * 32;
		floatView[floatBase + 0] = -floatView[floatBase + 0];
		floatView[floatBase + 2] = -floatView[floatBase + 2];
		byteView[byteBase + 29] = 255 - byteView[byteBase + 29];
		byteView[byteBase + 31] = 255 - byteView[byteBase + 31];
	}
	if (!sh || shDegree <= 0) return;
	const coefficientCount = (shDegree + 1) * (shDegree + 1) - 1;
	for (let coef = 0; coef < coefficientCount; coef++) {
		if (!ShCoefficientFlipsOnXZNegation(coef)) continue;
		for (let channel = 0; channel < 3; channel++) {
			const flatIndex = coef * 3 + channel;
			const texture = sh[flatIndex >> 4];
			const byteIndexInTexture = flatIndex & 15;
			for (let i = 0; i < splatCount; i++) {
				const index = i * 16 + byteIndexInTexture;
				texture[index] = Math.min(255, 256 - texture[index]);
			}
		}
	}
}
async function DecompressGzipAsync(bytes) {
	const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
	return await new Response(stream).arrayBuffer();
}
/**
* [Specification](https://github.com/KhronosGroup/glTF/pull/2531)
* Loads a KHR_gaussian_splatting primitive whose splat data is stored as an SPZ file, as a {@link GaussianSplattingMesh}.
*/
var KHR_gaussian_splatting_compression_spz = class {
	/**
	* @internal
	* @param loader The glTF loader
	* @param name The extension name this instance handles
	*/
	constructor(loader, name = NAME) {
		this.name = name;
		/**
		* Defines a number that determines the order the extensions are applied.
		* Must run before KHR_gaussian_splatting, which would otherwise try to read the (possibly missing) accessors.
		*/
		this.order = 150;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(name);
	}
	/** @internal */
	dispose() {
		this._loader = null;
	}
	/**
	* @internal
	*/
	_loadMeshPrimitiveAsync(context, name, node, mesh, primitive, assign) {
		const spzExtension = primitive.extensions?.[PARENT_NAME]?.extensions?.[this.name];
		if (!spzExtension) return null;
		const extensionContext = `${context}/extensions/${PARENT_NAME}/extensions/${this.name}`;
		return this._loadSpzPrimitiveAsync(context, extensionContext, name, primitive, spzExtension, assign);
	}
	async _loadSpzPrimitiveAsync(context, extensionContext, name, primitive, spzExtension, assign) {
		if (primitive.mode != void 0 && primitive.mode !== 0) throw new Error(`${extensionContext}: Gaussian splatting primitives must use POINTS mode`);
		const loader = this._loader;
		const bufferView = ArrayItem.Get(`${extensionContext}/bufferView`, loader.gltf.bufferViews, spzExtension.bufferView);
		const scene = loader.babylonScene;
		RegisterThinInstanceMesh();
		const gaussianSplattingMesh = scene._executeWithBlockedEntityCollection(!!loader._assetContainer, () => new GaussianSplattingMesh(name, null, scene));
		gaussianSplattingMesh._parentContainer = loader._assetContainer;
		GLTFLoader.AddPointerMetadata(gaussianSplattingMesh, context);
		loader.parent.onMeshLoadedObservable.notifyObservers(gaussianSplattingMesh);
		const material = gaussianSplattingMesh.material;
		if (material) {
			material._parentContainer = loader._assetContainer;
			loader.parent.onMaterialLoadedObservable.notifyObservers(material);
		}
		assign(gaussianSplattingMesh);
		const bytes = await loader.loadBufferViewAsync(`/bufferViews/${bufferView.index}`, bufferView);
		const spzBytes = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const options = loader.parent.extensionOptions[this.name];
		const spzLibraryUrl = options && "spzLibraryUrl" in options ? options.spzLibraryUrl : typeof WebAssembly === "object" ? DefaultSpzLibraryUrl : void 0;
		let parsed;
		if (spzLibraryUrl) {
			const spz = await GetSpzModule(spzLibraryUrl);
			const cloud = spz.loadSpzFromBuffer(spzBytes, { to: spz.CoordinateSystem.LUF });
			parsed = await ConvertSpzToSplatAsync(cloud, scene);
		} else {
			if (!(spzBytes[0] === 31 && spzBytes[1] === 139)) throw new Error(`${extensionContext}: SPZ V4+ payloads (NGSP format) require the WASM SPZ library. Provide a valid 'spzLibraryUrl' extension option.`);
			parsed = await ParseSpz(await DecompressGzipAsync(spzBytes), scene, {});
			if (parsed.mode === 3) throw new Error(`${extensionContext}: Invalid SPZ data`);
			_ConvertSpzRubToLuf(parsed.data, parsed.sh, parsed.shDegree ?? 0);
		}
		if (parsed.trainedWithAntialiasing) {
			const gaussianSplattingMaterial = material;
			gaussianSplattingMaterial.kernelSize = .1;
			gaussianSplattingMaterial.compensation = true;
		}
		if (parsed.safeOrbitCameraRadiusMin !== void 0 || parsed.safeOrbitCameraElevationMinMax !== void 0) gaussianSplattingMesh.safeOrbitCameraLimits = {
			radiusMin: parsed.safeOrbitCameraRadiusMin,
			elevationMinMax: parsed.safeOrbitCameraElevationMinMax
		};
		await gaussianSplattingMesh.updateDataAsync(parsed.data, parsed.sh, void 0, parsed.shDegree);
		this._reportGeneratedTextures(gaussianSplattingMesh);
		return gaussianSplattingMesh;
	}
	/**
	* The splat textures are created during the asynchronous upload, outside of any blocked entity collection scope,
	* so they land in the scene. Move them into the asset container (if any) and report them to the loader.
	* @param mesh The Gaussian splatting mesh whose data was just uploaded
	*/
	_reportGeneratedTextures(mesh) {
		const loader = this._loader;
		const container = loader._assetContainer;
		const scene = loader.babylonScene;
		const textures = [
			mesh.covariancesATexture,
			mesh.covariancesBTexture,
			mesh.centersTexture,
			mesh.colorsTexture,
			mesh.rotationsATexture,
			mesh.rotationsBTexture,
			mesh.rotationScaleTexture,
			...mesh.shTextures ?? []
		];
		for (const texture of textures) {
			if (!texture) continue;
			if (container) {
				scene.removeTexture(texture);
				texture._parentContainer = container;
			}
			loader.parent.onTextureLoadedObservable.notifyObservers(texture);
		}
	}
};
//#endregion
export { KHR_gaussian_splatting_compression_spz };
