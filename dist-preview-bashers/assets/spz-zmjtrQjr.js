import { i as IsWindowObjectExist } from "./domManagement-Dpdt2ChI.js";
import { r as Tools } from "./tools.pure-BYA49613.js";
import { g as runCoroutineAsync, h as createYieldingScheduler } from "./mesh.pure-C34y_Lqc.js";
import { a as AllocateShBuffers, l as Scalar } from "./gaussianSplattingMesh.pure-BEl38Aiy.js";
//#region node_modules/@babylonjs/core/Misc/tools.internals.js
/**
* This file is only for internal use only and should not be used in your code
*/
var UniqueResolveID = 0;
/**
* Load an asynchronous script (identified by an url) in a module way. When the url returns, the
* content of this file is added into a new script element, attached to the DOM (body element)
* @param scriptUrl defines the url of the script to load
* @param scriptId defines the id of the script element
* @returns a promise request object
* It is up to the caller to provide a script that will do the import and prepare a "returnedValue" variable
* @internal DO NOT USE outside of Babylon.js core
*/
async function _LoadScriptModuleAsync(scriptUrl, scriptId) {
	return await new Promise((resolve, reject) => {
		let windowAsAny;
		let windowString;
		if (IsWindowObjectExist()) {
			windowAsAny = window;
			windowString = "window";
		} else if (typeof self !== "undefined") {
			windowAsAny = self;
			windowString = "self";
		} else {
			reject(/* @__PURE__ */ new Error("Cannot load script module outside of a window or a worker"));
			return;
		}
		if (!windowAsAny._LoadScriptModuleResolve) windowAsAny._LoadScriptModuleResolve = {};
		windowAsAny._LoadScriptModuleResolve[UniqueResolveID] = resolve;
		scriptUrl += `
            ${windowString}._LoadScriptModuleResolve[${UniqueResolveID}](returnedValue);
            ${windowString}._LoadScriptModuleResolve[${UniqueResolveID}] = undefined;
        `;
		UniqueResolveID++;
		Tools.LoadScript(scriptUrl, void 0, (message, exception) => {
			reject(exception || new Error(message));
		}, scriptId, true);
	});
}
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/spz.js
/**
* Default URL of the Adobe spz WASM library, used when WebAssembly is available.
*/
var DefaultSpzLibraryUrl = "https://unpkg.com/@adobe/spz@0.2.2/dist/spz.js";
var _SpzConversionBatchSize = 32768;
var _SH_C0 = .28209479177387814;
var _SpzModulePromise = null;
var _SpzModuleUrl = null;
/**
* Parses SPZ data and returns a promise resolving to an IParsedSplat object.
* @param data The ArrayBuffer containing SPZ data.
* @param scene The Babylon.js scene.
* @param _loadingOptions Options for loading Gaussian Splatting files.
* @returns A promise resolving to the parsed SPZ data.
*/
function ParseSpz(data, scene, _loadingOptions) {
	const ubuf = new Uint8Array(data);
	const ubufu32 = new Uint32Array(data.slice(0, 12));
	const splatCount = ubufu32[2];
	const shDegree = ubuf[12];
	const fractionalBits = ubuf[13];
	const flags = ubuf[14];
	const reserved = ubuf[15];
	const version = ubufu32[1];
	if (reserved || ubufu32[0] != 1347635022 || version < 2 || version > 4) return new Promise((resolve) => {
		resolve({
			mode: 3,
			data: /* @__PURE__ */ new ArrayBuffer(0),
			hasVertexColors: false
		});
	});
	const buffer = /* @__PURE__ */ new ArrayBuffer(32 * splatCount);
	const positionScale = 1 / (1 << fractionalBits);
	const int32View = /* @__PURE__ */ new Int32Array(1);
	const uint8View = new Uint8Array(int32View.buffer);
	const read24bComponent = function(u8, offset) {
		uint8View[0] = u8[offset + 0];
		uint8View[1] = u8[offset + 1];
		uint8View[2] = u8[offset + 2];
		uint8View[3] = u8[offset + 2] & 128 ? 255 : 0;
		return int32View[0] * positionScale;
	};
	let byteOffset = 16;
	const position = new Float32Array(buffer);
	const scale = new Float32Array(buffer);
	const rgba = new Uint8ClampedArray(buffer);
	const rot = new Uint8ClampedArray(buffer);
	for (let i = 0; i < splatCount; i++) {
		position[i * 8 + 0] = read24bComponent(ubuf, byteOffset + 0);
		position[i * 8 + 1] = read24bComponent(ubuf, byteOffset + 3);
		position[i * 8 + 2] = read24bComponent(ubuf, byteOffset + 6);
		byteOffset += 9;
	}
	for (let i = 0; i < splatCount; i++) {
		for (let component = 0; component < 3; component++) {
			const value = (ubuf[byteOffset + splatCount + i * 3 + component] - 127.5) / 38.25;
			rgba[i * 32 + 24 + component] = Scalar.Clamp((.5 + _SH_C0 * value) * 255, 0, 255);
		}
		rgba[i * 32 + 24 + 3] = ubuf[byteOffset + i];
	}
	byteOffset += splatCount * 4;
	for (let i = 0; i < splatCount; i++) {
		scale[i * 8 + 3 + 0] = Math.exp(ubuf[byteOffset + 0] / 16 - 10);
		scale[i * 8 + 3 + 1] = Math.exp(ubuf[byteOffset + 1] / 16 - 10);
		scale[i * 8 + 3 + 2] = Math.exp(ubuf[byteOffset + 2] / 16 - 10);
		byteOffset += 3;
	}
	if (version >= 3) {
		const sqrt12 = Math.SQRT1_2;
		for (let i = 0; i < splatCount; i++) {
			const r = [
				ubuf[byteOffset + 0],
				ubuf[byteOffset + 1],
				ubuf[byteOffset + 2],
				ubuf[byteOffset + 3]
			];
			const comp = r[0] + (r[1] << 8) + (r[2] << 16) + (r[3] << 24);
			const cmask = 511;
			const rotation = [];
			const iLargest = comp >>> 30;
			let remaining = comp;
			let sumSquares = 0;
			for (let i = 3; i >= 0; --i) if (i !== iLargest) {
				const mag = remaining & cmask;
				const negbit = remaining >>> 9 & 1;
				remaining = remaining >>> 10;
				rotation[i] = sqrt12 * (mag / cmask);
				if (negbit === 1) rotation[i] = -rotation[i];
				sumSquares += rotation[i] * rotation[i];
			}
			const square = 1 - sumSquares;
			rotation[iLargest] = Math.sqrt(Math.max(square, 0));
			const shuffle = [
				3,
				0,
				1,
				2
			];
			for (let j = 0; j < 4; j++) rot[i * 32 + 28 + j] = Math.round(127.5 + rotation[shuffle[j]] * 127.5);
			byteOffset += 4;
		}
	} else for (let i = 0; i < splatCount; i++) {
		const x = ubuf[byteOffset + 0];
		const y = ubuf[byteOffset + 1];
		const z = ubuf[byteOffset + 2];
		const nx = x / 127.5 - 1;
		const ny = y / 127.5 - 1;
		const nz = z / 127.5 - 1;
		rot[i * 32 + 28 + 1] = x;
		rot[i * 32 + 28 + 2] = y;
		rot[i * 32 + 28 + 3] = z;
		const v = 1 - (nx * nx + ny * ny + nz * nz);
		rot[i * 32 + 28 + 0] = 127.5 + Math.sqrt(v < 0 ? 0 : v) * 127.5;
		byteOffset += 3;
	}
	if (shDegree) {
		const shComponentCount = ((shDegree + 1) * (shDegree + 1) - 1) * 3;
		const textureCount = Math.ceil(shComponentCount / 16);
		let shIndexRead = byteOffset;
		const width = scene.getEngine().getCaps().maxTextureSize;
		const height = Math.ceil(splatCount / width);
		const sh = AllocateShBuffers(textureCount, height * width * 4 * 4);
		for (let i = 0; i < splatCount; i++) for (let shIndexWrite = 0; shIndexWrite < shComponentCount; shIndexWrite++) {
			const shValue = ubuf[shIndexRead++];
			const shArray = sh[Math.floor(shIndexWrite / 16)];
			const byteIndexInTexture = shIndexWrite % 16;
			const offsetPerSplat = i * 16;
			shArray[byteIndexInTexture + offsetPerSplat] = shValue;
		}
		return new Promise((resolve) => {
			resolve({
				mode: 0,
				data: buffer,
				hasVertexColors: false,
				sh,
				shDegree,
				trainedWithAntialiasing: !!flags
			});
		});
	}
	return new Promise((resolve) => {
		resolve({
			mode: 0,
			data: buffer,
			hasVertexColors: false,
			trainedWithAntialiasing: !!flags
		});
	});
}
/**
* Returns the initialized spz WASM module loaded from the given URL, loading it on first call.
* @param url URL to the spz WASM ES module (its default export should be a factory function)
* @returns A promise resolving to the initialized spz WASM module
*/
async function GetSpzModule(url) {
	if (_SpzModulePromise && _SpzModuleUrl === url) return await _SpzModulePromise;
	const spzModulePromise = _LoadScriptModuleAsync(`import createSpzModule from '${url}';
         const module = await createSpzModule();
         const returnedValue = module;`);
	_SpzModuleUrl = url;
	_SpzModulePromise = spzModulePromise;
	return await spzModulePromise;
}
/**
* Converts a GaussianCloud object (from the spz WASM module) into the packed 32-byte-per-splat
* ArrayBuffer and SH texture arrays expected by GaussianSplattingMeshBase.updateData.
*
* Packed layout per splat (32 bytes):
*   [0-11]  position xyz   (float32 x3)
*   [12-23] scale xyz      (float32 x3)
*   [24-27] color RGBA     (uint8 x4, colors in [0,255], alpha in [0,255])
*   [28-31] quaternion wxyz (uint8 x4, encoded as q * 127.5 + 127.5)
*
* SH coefficients from the cloud (Float32, range ~[-1,1]) are encoded to bytes
* using the SPZ convention (load-spz.cc unquantizeSH): byte = coeff * 128 + 128.
*
* @param cloud The GaussianCloud returned by spz.loadSpzFromBuffer
* @param scene The Babylon.js scene (used to query maxTextureSize for SH textures)
* @param useCoroutine If true, yields periodically to avoid blocking the main thread
* @returns A coroutine returning an IParsedSplat ready to be passed to updateData
*/
function* ConvertSpzToSplat(cloud, scene, useCoroutine = false) {
	const splatCount = cloud.numPoints;
	const buffer = /* @__PURE__ */ new ArrayBuffer(32 * splatCount);
	const fBuffer = new Float32Array(buffer);
	const uBuffer = new Uint8Array(buffer);
	const positions = cloud.positions;
	const scales = cloud.scales;
	const colors = cloud.colors;
	const alphas = cloud.alphas;
	const rotations = cloud.rotations;
	let sh = null;
	const shDegree = cloud.shDegree;
	let cloudSh = null;
	let shComponentCount = 0;
	let chunkStarts = null;
	let chunkEnds = null;
	let shArrays = null;
	if (shDegree > 0 && cloud.sh.length > 0) {
		shComponentCount = ((shDegree + 1) * (shDegree + 1) - 1) * 3;
		const textureCount = Math.ceil(shComponentCount / 16);
		const width = scene.getEngine().getCaps().maxTextureSize;
		const height = Math.ceil(splatCount / width);
		sh = AllocateShBuffers(textureCount, height * width * 4 * 4);
		chunkStarts = new Int32Array(textureCount);
		chunkEnds = new Int32Array(textureCount);
		for (let t = 0; t < textureCount; t++) {
			chunkStarts[t] = t * 16;
			chunkEnds[t] = Math.min((t + 1) * 16, shComponentCount);
		}
		shArrays = sh;
		cloudSh = cloud.sh;
	}
	for (let i = 0; i < splatCount; i++) {
		const fBase = i * 8;
		const uBase = i * 32;
		const p = i * 3;
		const r = i * 4;
		fBuffer[fBase + 0] = positions[p + 0];
		fBuffer[fBase + 1] = positions[p + 1];
		fBuffer[fBase + 2] = positions[p + 2];
		fBuffer[fBase + 3] = Math.exp(scales[p + 0]);
		fBuffer[fBase + 4] = Math.exp(scales[p + 1]);
		fBuffer[fBase + 5] = Math.exp(scales[p + 2]);
		const c0 = (.5 + _SH_C0 * colors[p + 0]) * 255;
		const c1 = (.5 + _SH_C0 * colors[p + 1]) * 255;
		const c2 = (.5 + _SH_C0 * colors[p + 2]) * 255;
		uBuffer[uBase + 24] = c0 <= 0 ? 0 : c0 >= 255 ? 255 : c0 + .5 | 0;
		uBuffer[uBase + 25] = c1 <= 0 ? 0 : c1 >= 255 ? 255 : c1 + .5 | 0;
		uBuffer[uBase + 26] = c2 <= 0 ? 0 : c2 >= 255 ? 255 : c2 + .5 | 0;
		uBuffer[uBase + 27] = 1 / (1 + Math.exp(-alphas[i])) * 255 + .5 | 0;
		const rw = rotations[r + 3] * 127.5 + 127.5;
		const rx = rotations[r + 0] * 127.5 + 127.5;
		const ry = rotations[r + 1] * 127.5 + 127.5;
		const rz = rotations[r + 2] * 127.5 + 127.5;
		uBuffer[uBase + 28] = rw <= 0 ? 0 : rw >= 255 ? 255 : rw + .5 | 0;
		uBuffer[uBase + 29] = rx <= 0 ? 0 : rx >= 255 ? 255 : rx + .5 | 0;
		uBuffer[uBase + 30] = ry <= 0 ? 0 : ry >= 255 ? 255 : ry + .5 | 0;
		uBuffer[uBase + 31] = rz <= 0 ? 0 : rz >= 255 ? 255 : rz + .5 | 0;
		if (cloudSh && shArrays && chunkStarts && chunkEnds) {
			const shSplatBase = i * shComponentCount;
			const offsetPerSplat = i * 16;
			for (let t = 0; t < shArrays.length; t++) {
				const shT = shArrays[t];
				const chunkStart = chunkStarts[t];
				const chunkEnd = chunkEnds[t];
				for (let j = chunkStart; j < chunkEnd; j++) {
					const v = cloudSh[shSplatBase + j] * 128 + 128;
					shT[offsetPerSplat + j - chunkStart] = v <= 0 ? 0 : v >= 255 ? 255 : v + .5 | 0;
				}
			}
		}
		if (i % _SpzConversionBatchSize === 0 && useCoroutine) yield;
	}
	let safeOrbitCameraRadiusMin;
	let safeOrbitCameraElevationMinMax;
	if (cloud.extensions) for (const ext of cloud.extensions) {
		const safeOrbitExt = ext;
		if (safeOrbitExt.safeOrbitRadiusMin !== void 0) {
			safeOrbitCameraRadiusMin = safeOrbitExt.safeOrbitRadiusMin;
			safeOrbitCameraElevationMinMax = [safeOrbitExt.safeOrbitElevationMin, safeOrbitExt.safeOrbitElevationMax];
			break;
		}
	}
	return {
		mode: 0,
		data: buffer,
		hasVertexColors: false,
		sh: sh !== null ? sh : void 0,
		shDegree: shDegree > 0 ? shDegree : void 0,
		trainedWithAntialiasing: !!cloud.antialiased,
		safeOrbitCameraRadiusMin,
		safeOrbitCameraElevationMinMax
	};
}
/**
* Async version of ConvertSpzToSplat that yields periodically to avoid blocking the main thread.
* @param cloud The GaussianCloud returned by spz.loadSpzFromBuffer
* @param scene The Babylon.js scene
* @returns A promise resolving to an IParsedSplat
*/
async function ConvertSpzToSplatAsync(cloud, scene) {
	return await runCoroutineAsync(ConvertSpzToSplat(cloud, scene, true), createYieldingScheduler());
}
//#endregion
export { ParseSpz as i, DefaultSpzLibraryUrl as n, GetSpzModule as r, ConvertSpzToSplatAsync as t };
