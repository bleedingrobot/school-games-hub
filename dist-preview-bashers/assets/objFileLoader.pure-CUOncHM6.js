import { a as Vector2, o as Vector3 } from "./math.vector.pure-DS8aX5Sb.js";
import { n as Color4, t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { t as Logger } from "./logger-BcrUU1RW.js";
import { r as Tools } from "./tools.pure-BYA49613.js";
import { r as VertexBuffer } from "./buffer.pure-CSTEGYmM.js";
import { n as Texture } from "./texture.pure-DP8fIk2b.js";
import { n as StandardMaterial } from "./standardMaterial.pure-DFWYKAN1.js";
import { m as VertexData, o as Geometry, t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { n as AssetContainer } from "./assetContainer-CQrUr395.js";
import { t as Deferred } from "./deferred-BYk-iFmD.js";
import { h as OBJFileLoaderMetadata, m as Constants } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/loaders/OBJ/mtlFileLoader.js
/**
* Class reading and parsing the MTL file bundled with the obj file.
*/
var MTLFileLoader = class MTLFileLoader {
	constructor() {
		/**
		* All material loaded from the mtl will be set here
		*/
		this.materials = [];
	}
	/**
	* This function will read the mtl file and create each material described inside
	* This function could be improve by adding :
	* -some component missing (Ni, Tf...)
	* -including the specific options available
	*
	* @param scene defines the scene the material will be created in
	* @param data defines the mtl data to parse
	* @param rootUrl defines the rooturl to use in order to load relative dependencies
	* @param assetContainer defines the asset container to store the material in (can be null)
	* @param invertTextureY defines whether referenced textures are inverted on the Y axis
	* @param materialNames defines which materials to load, or all materials if omitted
	* @param trackTextureLoading collects texture loading promises and starts delayed textures when true; defaults to false
	* @returns the texture loading promises, or an empty array when trackTextureLoading is false
	*/
	parseMTL(scene, data, rootUrl, assetContainer, invertTextureY = MTLFileLoader.INVERT_TEXTURE_Y, materialNames, trackTextureLoading = false) {
		const textureLoadPromises = trackTextureLoading ? [] : null;
		if (data instanceof ArrayBuffer) return textureLoadPromises ?? [];
		const lines = data.split("\n");
		const delimiterPattern = /\s+/;
		let color;
		let material = null;
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i].trim();
			if (line.length === 0 || line.charAt(0) === "#") continue;
			const pos = line.indexOf(" ");
			let key = pos >= 0 ? line.substring(0, pos) : line;
			key = key.toLowerCase();
			const value = pos >= 0 ? line.substring(pos + 1).trim() : "";
			if (key === "newmtl") {
				if (material) this.materials.push(material);
				if (materialNames && !materialNames.has(value)) {
					material = null;
					continue;
				}
				material = scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
					material = new StandardMaterial(value, scene);
					material._parentContainer = assetContainer;
					assetContainer?.materials.push(material);
					return material;
				});
			} else if (key === "kd" && material) {
				color = value.split(delimiterPattern, 3).map(parseFloat);
				material.diffuseColor = Color3.FromArray(color);
			} else if (key === "ka" && material) {
				color = value.split(delimiterPattern, 3).map(parseFloat);
				material.ambientColor = Color3.FromArray(color);
			} else if (key === "ks" && material) {
				color = value.split(delimiterPattern, 3).map(parseFloat);
				material.specularColor = Color3.FromArray(color);
			} else if (key === "ke" && material) {
				color = value.split(delimiterPattern, 3).map(parseFloat);
				material.emissiveColor = Color3.FromArray(color);
			} else if (key === "ns" && material) material.specularPower = parseFloat(value);
			else if (key === "d" && material) material.alpha = parseFloat(value);
			else if (key === "map_ka" && material) material.ambientTexture = MTLFileLoader._GetTexture(rootUrl, value, scene, assetContainer, invertTextureY, textureLoadPromises);
			else if (key === "map_kd" && material) material.diffuseTexture = MTLFileLoader._GetTexture(rootUrl, value, scene, assetContainer, invertTextureY, textureLoadPromises);
			else if (key === "map_ks" && material) material.specularTexture = MTLFileLoader._GetTexture(rootUrl, value, scene, assetContainer, invertTextureY, textureLoadPromises);
			else if (key === "map_ns") {} else if (key === "map_bump" && material) {
				const values = value.split(delimiterPattern);
				const bumpMultiplierIndex = values.indexOf("-bm");
				let bumpMultiplier = null;
				if (bumpMultiplierIndex >= 0) {
					bumpMultiplier = values[bumpMultiplierIndex + 1];
					values.splice(bumpMultiplierIndex, 2);
				}
				material.bumpTexture = MTLFileLoader._GetTexture(rootUrl, values.join(" "), scene, assetContainer, invertTextureY, textureLoadPromises);
				if (material.bumpTexture && bumpMultiplier !== null) material.bumpTexture.level = parseFloat(bumpMultiplier);
			} else if (key === "map_d" && material) material.opacityTexture = MTLFileLoader._GetTexture(rootUrl, value, scene, assetContainer, invertTextureY, textureLoadPromises);
			else if (key === "illum") {
				if (value === "0") {} else if (value === "1") {} else if (value === "2") {} else if (value === "3") {} else if (value === "4") {} else if (value === "5") {} else if (value === "6") {} else if (value === "7") {} else if (value === "8") {} else if (value === "9") {} else if (value === "10") {}
			}
		}
		if (material) this.materials.push(material);
		return textureLoadPromises ?? [];
	}
	/**
	* Gets the texture for the material.
	*
	* If the material is imported from input file,
	* We sanitize the url to ensure it takes the texture from aside the material.
	*
	* @param rootUrl The root url to load from
	* @param value The value stored in the mtl
	* @param scene
	* @param assetContainer The asset container to store the texture in
	* @param invertTextureY Whether to invert the texture on the Y axis
	* @param textureLoadPromises The promises to wait for when loading asynchronously
	* @returns The Texture
	*/
	static _GetTexture(rootUrl, value, scene, assetContainer, invertTextureY, textureLoadPromises) {
		if (!value) return null;
		let url = rootUrl;
		if (rootUrl === "file:") {
			let lastDelimiter = value.lastIndexOf("\\");
			if (lastDelimiter === -1) lastDelimiter = value.lastIndexOf("/");
			if (lastDelimiter > -1) url += value.substring(lastDelimiter + 1);
			else url += value;
		} else url += value;
		const deferred = textureLoadPromises ? new Deferred() : null;
		if (deferred) {
			deferred.promise.catch(() => void 0);
			textureLoadPromises.push(deferred.promise);
		}
		const texture = scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
			const result = new Texture(url, scene, {
				invertY: invertTextureY,
				onLoad: deferred?.resolve,
				onError: (message, exception) => {
					if (deferred) deferred.reject(/* @__PURE__ */ new Error(`${url}: ${exception?.message || message || "Failed to load texture"}`));
				}
			});
			result._parentContainer = assetContainer;
			assetContainer?.textures.push(result);
			return result;
		});
		if (deferred && texture.delayLoadState === Constants.DELAYLOADSTATE_NOTLOADED) texture.delayLoad();
		return texture;
	}
};
/**
* Invert Y-Axis of referenced textures on load
*/
MTLFileLoader.INVERT_TEXTURE_Y = true;
//#endregion
//#region node_modules/@babylonjs/loaders/OBJ/solidParser.js
/**
* Class used to load mesh data from OBJ content
*/
var SolidParser = class SolidParser {
	/**
	* Creates a new SolidParser
	* @param materialToUse defines the array to fill with the list of materials to use (it will be filled by the parse function)
	* @param babylonMeshesArray defines the array to fill with the list of loaded meshes (it will be filled by the parse function)
	* @param loadingOptions defines the loading options to use
	*/
	constructor(materialToUse, babylonMeshesArray, loadingOptions) {
		this._positions = [];
		this._normals = [];
		this._uvs = [];
		this._colors = [];
		this._extColors = [];
		this._meshesFromObj = [];
		this._indicesForBabylon = [];
		this._wrappedPositionForBabylon = [];
		this._wrappedUvsForBabylon = [];
		this._wrappedColorsForBabylon = [];
		this._wrappedNormalsForBabylon = [];
		this._tuplePosNorm = [];
		this._curPositionInIndices = 0;
		this._hasMeshes = false;
		this._unwrappedPositionsForBabylon = [];
		this._unwrappedColorsForBabylon = [];
		this._unwrappedNormalsForBabylon = [];
		this._unwrappedUVForBabylon = [];
		this._triangles = [];
		this._materialNameFromObj = "";
		this._objMeshName = "";
		this._increment = 1;
		this._isFirstMaterial = true;
		this._grayColor = new Color4(.5, .5, .5, 1);
		this._hasLineData = false;
		this._materialToUse = materialToUse;
		this._babylonMeshesArray = babylonMeshesArray;
		this._loadingOptions = loadingOptions;
	}
	/**
	* Search for obj in the given array.
	* This function is called to check if a couple of data already exists in an array.
	*
	* If found, returns the index of the founded tuple index. Returns -1 if not found
	* @param arr Array<{ normals: Array<number>, idx: Array<number> }>
	* @param obj Array<number>
	* @returns {boolean}
	*/
	_isInArray(arr, obj) {
		if (!arr[obj[0]]) arr[obj[0]] = {
			normals: [],
			idx: []
		};
		const idx = arr[obj[0]].normals.indexOf(obj[1]);
		return idx === -1 ? -1 : arr[obj[0]].idx[idx];
	}
	_isInArrayUV(arr, obj) {
		if (!arr[obj[0]]) arr[obj[0]] = {
			normals: [],
			idx: [],
			uv: []
		};
		const idx = arr[obj[0]].normals.indexOf(obj[1]);
		if (idx != 1 && obj[2] === arr[obj[0]].uv[idx]) return arr[obj[0]].idx[idx];
		return -1;
	}
	/**
	* This function set the data for each triangle.
	* Data are position, normals and uvs
	* If a tuple of (position, normal) is not set, add the data into the corresponding array
	* If the tuple already exist, add only their indice
	*
	* @param data The vertex's data
	* * indicesPositionFromObj: The index in positions array
	* * indicesUvsFromObj: The index in uvs array
	* * indicesNormalFromObj: The index in normals array
	* * positionVectorFromOBJ: The value of position at index objIndice
	* * textureVectorFromOBJ: The value of uvs
	* * normalsVectorFromOBJ: The value of normals at index objNormale
	* * positionColorsFromOBJ: The value of color at index objIndice
	*/
	_setData(data) {
		data.indiceUvsFromObj ?? (data.indiceUvsFromObj = -1);
		data.indiceNormalFromObj ?? (data.indiceNormalFromObj = -1);
		let _index;
		if (this._loadingOptions.optimizeWithUV) _index = this._isInArrayUV(this._tuplePosNorm, [
			data.indicePositionFromObj,
			data.indiceNormalFromObj,
			data.indiceUvsFromObj
		]);
		else _index = this._isInArray(this._tuplePosNorm, [data.indicePositionFromObj, data.indiceNormalFromObj]);
		if (_index === -1) {
			this._indicesForBabylon.push(this._wrappedPositionForBabylon.length);
			this._wrappedPositionForBabylon.push(data.positionVectorFromOBJ);
			if (data.textureVectorFromOBJ !== void 0) this._wrappedUvsForBabylon.push(data.textureVectorFromOBJ);
			if (data.normalsVectorFromOBJ !== void 0) this._wrappedNormalsForBabylon.push(data.normalsVectorFromOBJ);
			if (data.positionColorsFromOBJ !== void 0) this._wrappedColorsForBabylon.push(data.positionColorsFromOBJ);
			this._tuplePosNorm[data.indicePositionFromObj].normals.push(data.indiceNormalFromObj);
			this._tuplePosNorm[data.indicePositionFromObj].idx.push(this._curPositionInIndices++);
			if (this._loadingOptions.optimizeWithUV) this._tuplePosNorm[data.indicePositionFromObj].uv.push(data.indiceUvsFromObj);
		} else this._indicesForBabylon.push(_index);
	}
	/**
	* Transform Vector() and BABYLON.Color() objects into numbers in an array
	*/
	_unwrapData() {
		try {
			for (let l = 0; l < this._wrappedPositionForBabylon.length; l++) {
				this._unwrappedPositionsForBabylon.push(this._wrappedPositionForBabylon[l].x * this._handednessSign, this._wrappedPositionForBabylon[l].y, this._wrappedPositionForBabylon[l].z);
				if (this._wrappedNormalsForBabylon.length) this._unwrappedNormalsForBabylon.push(this._wrappedNormalsForBabylon[l].x * this._handednessSign, this._wrappedNormalsForBabylon[l].y, this._wrappedNormalsForBabylon[l].z);
				if (this._wrappedUvsForBabylon.length) this._unwrappedUVForBabylon.push(this._wrappedUvsForBabylon[l].x, this._wrappedUvsForBabylon[l].y);
				if (this._wrappedColorsForBabylon.length) this._unwrappedColorsForBabylon.push(this._wrappedColorsForBabylon[l].r, this._wrappedColorsForBabylon[l].g, this._wrappedColorsForBabylon[l].b, this._wrappedColorsForBabylon[l].a);
			}
			this._wrappedPositionForBabylon.length = 0;
			this._wrappedNormalsForBabylon.length = 0;
			this._wrappedUvsForBabylon.length = 0;
			this._wrappedColorsForBabylon.length = 0;
			this._tuplePosNorm.length = 0;
			this._curPositionInIndices = 0;
		} catch (e) {
			throw new Error("Unable to unwrap data while parsing OBJ data.", { cause: e });
		}
	}
	/**
	* Create triangles from polygons
	* It is important to notice that a triangle is a polygon
	* We get 5 patterns of face defined in OBJ File :
	* facePattern1 = ["1","2","3","4","5","6"]
	* facePattern2 = ["1/1","2/2","3/3","4/4","5/5","6/6"]
	* facePattern3 = ["1/1/1","2/2/2","3/3/3","4/4/4","5/5/5","6/6/6"]
	* facePattern4 = ["1//1","2//2","3//3","4//4","5//5","6//6"]
	* facePattern5 = ["-1/-1/-1","-2/-2/-2","-3/-3/-3","-4/-4/-4","-5/-5/-5","-6/-6/-6"]
	* Each pattern is divided by the same method
	* @param faces Array[String] The indices of elements
	* @param v Integer The variable to increment
	*/
	_getTriangles(faces, v) {
		for (let faceIndex = v; faceIndex < faces.length - 1; faceIndex++) this._pushTriangle(faces, faceIndex);
	}
	/**
	* To get color between color and extension color
	* @param index Integer The index of the element in the array
	* @returns value of target color
	*/
	_getColor(index) {
		if (this._loadingOptions.importVertexColors) return this._extColors[index] ?? this._colors[index];
		else return;
	}
	/**
	* Create triangles and push the data for each polygon for the pattern 1
	* In this pattern we get vertice positions
	* @param face
	* @param v
	*/
	_setDataForCurrentFaceWithPattern1(face, v) {
		this._getTriangles(face, v);
		for (let k = 0; k < this._triangles.length; k++) {
			const indicePositionFromObj = parseInt(this._triangles[k]) - 1;
			this._setData({
				indicePositionFromObj,
				positionVectorFromOBJ: this._positions[indicePositionFromObj],
				positionColorsFromOBJ: this._getColor(indicePositionFromObj)
			});
		}
		this._triangles.length = 0;
	}
	/**
	* Create triangles and push the data for each polygon for the pattern 2
	* In this pattern we get vertice positions and uvs
	* @param face
	* @param v
	*/
	_setDataForCurrentFaceWithPattern2(face, v) {
		this._getTriangles(face, v);
		for (let k = 0; k < this._triangles.length; k++) {
			const point = this._triangles[k].split("/");
			const indicePositionFromObj = parseInt(point[0]) - 1;
			const indiceUvsFromObj = parseInt(point[1]) - 1;
			this._setData({
				indicePositionFromObj,
				indiceUvsFromObj,
				positionVectorFromOBJ: this._positions[indicePositionFromObj],
				textureVectorFromOBJ: this._uvs[indiceUvsFromObj],
				positionColorsFromOBJ: this._getColor(indicePositionFromObj)
			});
		}
		this._triangles.length = 0;
	}
	/**
	* Create triangles and push the data for each polygon for the pattern 3
	* In this pattern we get vertice positions, uvs and normals
	* @param face
	* @param v
	*/
	_setDataForCurrentFaceWithPattern3(face, v) {
		this._getTriangles(face, v);
		for (let k = 0; k < this._triangles.length; k++) {
			const point = this._triangles[k].split("/");
			const indicePositionFromObj = parseInt(point[0]) - 1;
			const indiceUvsFromObj = parseInt(point[1]) - 1;
			const indiceNormalFromObj = parseInt(point[2]) - 1;
			this._setData({
				indicePositionFromObj,
				indiceUvsFromObj,
				indiceNormalFromObj,
				positionVectorFromOBJ: this._positions[indicePositionFromObj],
				textureVectorFromOBJ: this._uvs[indiceUvsFromObj],
				normalsVectorFromOBJ: this._normals[indiceNormalFromObj]
			});
		}
		this._triangles.length = 0;
	}
	/**
	* Create triangles and push the data for each polygon for the pattern 4
	* In this pattern we get vertice positions and normals
	* @param face
	* @param v
	*/
	_setDataForCurrentFaceWithPattern4(face, v) {
		this._getTriangles(face, v);
		for (let k = 0; k < this._triangles.length; k++) {
			const point = this._triangles[k].split("//");
			const indicePositionFromObj = parseInt(point[0]) - 1;
			const indiceNormalFromObj = parseInt(point[1]) - 1;
			this._setData({
				indicePositionFromObj,
				indiceNormalFromObj,
				positionVectorFromOBJ: this._positions[indicePositionFromObj],
				normalsVectorFromOBJ: this._normals[indiceNormalFromObj],
				positionColorsFromOBJ: this._getColor(indicePositionFromObj)
			});
		}
		this._triangles.length = 0;
	}
	_setDataForCurrentFaceWithPattern5(face, v) {
		this._getTriangles(face, v);
		for (let k = 0; k < this._triangles.length; k++) {
			const point = this._triangles[k].split("/");
			const indicePositionFromObj = this._positions.length + parseInt(point[0]);
			const indiceUvsFromObj = this._uvs.length + parseInt(point[1]);
			const indiceNormalFromObj = this._normals.length + parseInt(point[2]);
			this._setData({
				indicePositionFromObj,
				indiceUvsFromObj,
				indiceNormalFromObj,
				positionVectorFromOBJ: this._positions[indicePositionFromObj],
				textureVectorFromOBJ: this._uvs[indiceUvsFromObj],
				normalsVectorFromOBJ: this._normals[indiceNormalFromObj],
				positionColorsFromOBJ: this._getColor(indicePositionFromObj)
			});
		}
		this._triangles.length = 0;
	}
	_addPreviousObjMesh() {
		if (this._meshesFromObj.length > 0) {
			this._handledMesh = this._meshesFromObj[this._meshesFromObj.length - 1];
			this._unwrapData();
			if (this._loadingOptions.useLegacyBehavior) this._indicesForBabylon.reverse();
			this._handledMesh.indices = this._indicesForBabylon.slice();
			this._handledMesh.positions = this._unwrappedPositionsForBabylon.slice();
			if (this._unwrappedNormalsForBabylon.length) this._handledMesh.normals = this._unwrappedNormalsForBabylon.slice();
			if (this._unwrappedUVForBabylon.length) this._handledMesh.uvs = this._unwrappedUVForBabylon.slice();
			if (this._unwrappedColorsForBabylon.length) this._handledMesh.colors = this._unwrappedColorsForBabylon.slice();
			this._handledMesh.hasLines = this._hasLineData;
			this._indicesForBabylon.length = 0;
			this._unwrappedPositionsForBabylon.length = 0;
			this._unwrappedColorsForBabylon.length = 0;
			this._unwrappedNormalsForBabylon.length = 0;
			this._unwrappedUVForBabylon.length = 0;
			this._hasLineData = false;
		}
	}
	_optimizeNormals(mesh) {
		const positions = mesh.getVerticesData(VertexBuffer.PositionKind);
		const normals = mesh.getVerticesData(VertexBuffer.NormalKind);
		const mapVertices = {};
		if (!positions || !normals) return;
		for (let i = 0; i < positions.length / 3; i++) {
			const x = positions[i * 3 + 0];
			const y = positions[i * 3 + 1];
			const z = positions[i * 3 + 2];
			const key = x + "_" + y + "_" + z;
			let lst = mapVertices[key];
			if (!lst) {
				lst = [];
				mapVertices[key] = lst;
			}
			lst.push(i);
		}
		const normal = new Vector3();
		for (const key in mapVertices) {
			const lst = mapVertices[key];
			if (lst.length < 2) continue;
			const v0Idx = lst[0];
			for (let i = 1; i < lst.length; ++i) {
				const vIdx = lst[i];
				normals[v0Idx * 3 + 0] += normals[vIdx * 3 + 0];
				normals[v0Idx * 3 + 1] += normals[vIdx * 3 + 1];
				normals[v0Idx * 3 + 2] += normals[vIdx * 3 + 2];
			}
			normal.copyFromFloats(normals[v0Idx * 3 + 0], normals[v0Idx * 3 + 1], normals[v0Idx * 3 + 2]);
			normal.normalize();
			for (let i = 0; i < lst.length; ++i) {
				const vIdx = lst[i];
				normals[vIdx * 3 + 0] = normal.x;
				normals[vIdx * 3 + 1] = normal.y;
				normals[vIdx * 3 + 2] = normal.z;
			}
		}
		mesh.setVerticesData(VertexBuffer.NormalKind, normals);
	}
	static _IsLineElement(line) {
		return line.startsWith("l");
	}
	static _IsObjectElement(line) {
		return line.startsWith("o");
	}
	static _IsGroupElement(line) {
		return line.startsWith("g");
	}
	static _GetZbrushMRGB(line, notParse) {
		if (!line.startsWith("mrgb")) return null;
		line = line.replace("mrgb", "").trim();
		if (notParse) return [];
		const regArray = line.match(/[a-z0-9]/g);
		if (!regArray || regArray.length % 8 !== 0) return [];
		const array = [];
		for (let regIndex = 0; regIndex < regArray.length / 8; regIndex++) {
			const r = regArray[regIndex * 8 + 2] + regArray[regIndex * 8 + 3];
			const g = regArray[regIndex * 8 + 4] + regArray[regIndex * 8 + 5];
			const b = regArray[regIndex * 8 + 6] + regArray[regIndex * 8 + 7];
			array.push(new Color4(parseInt(r, 16) / 255, parseInt(g, 16) / 255, parseInt(b, 16) / 255, 1));
		}
		return array;
	}
	/**
	* Function used to parse an OBJ string
	* @param meshesNames defines the list of meshes to load (all if not defined)
	* @param data defines the OBJ string
	* @param scene defines the hosting scene
	* @param assetContainer defines the asset container to load data in
	* @param onFileToLoadFound defines a callback that will be called if a MTL file is found
	*/
	parse(meshesNames, data, scene, assetContainer, onFileToLoadFound) {
		data = data.replace(/#MRGB/g, "mrgb");
		data = data.replace(/#.*$/gm, "").trim();
		if (this._loadingOptions.useLegacyBehavior) {
			this._pushTriangle = (faces, faceIndex) => this._triangles.push(faces[0], faces[faceIndex], faces[faceIndex + 1]);
			this._handednessSign = 1;
		} else if (scene.useRightHandedSystem) {
			this._pushTriangle = (faces, faceIndex) => this._triangles.push(faces[0], faces[faceIndex + 1], faces[faceIndex]);
			this._handednessSign = 1;
		} else {
			this._pushTriangle = (faces, faceIndex) => this._triangles.push(faces[0], faces[faceIndex], faces[faceIndex + 1]);
			this._handednessSign = -1;
		}
		const linesOBJ = data.split("\n");
		const lineLines = [];
		let currentGroup = [];
		lineLines.push(currentGroup);
		for (let i = 0; i < linesOBJ.length; i++) {
			const line = linesOBJ[i].trim().replace(/\s\s/g, " ");
			if (line.length === 0 || line.charAt(0) === "#") continue;
			if (SolidParser._IsGroupElement(line) || SolidParser._IsObjectElement(line)) {
				currentGroup = [];
				lineLines.push(currentGroup);
			}
			if (SolidParser._IsLineElement(line)) {
				const lineValues = line.split(" ");
				for (let i = 1; i < lineValues.length - 1; i++) currentGroup.push(`l ${lineValues[i]} ${lineValues[i + 1]}`);
			} else currentGroup.push(line);
		}
		const lines = lineLines.flat();
		for (let i = 0; i < lines.length; i++) {
			const line = lines[i].trim().replace(/\s\s/g, " ");
			let result;
			if (line.length === 0 || line.charAt(0) === "#") continue;
			else if (SolidParser.VertexPattern.test(line)) {
				result = line.match(/[^ ]+/g);
				this._positions.push(new Vector3(parseFloat(result[1]), parseFloat(result[2]), parseFloat(result[3])));
				if (this._loadingOptions.importVertexColors) {
					if (result.length >= 7) {
						const r = parseFloat(result[4]);
						const g = parseFloat(result[5]);
						const b = parseFloat(result[6]);
						this._colors.push(new Color4(r > 1 ? r / 255 : r, g > 1 ? g / 255 : g, b > 1 ? b / 255 : b, result.length === 7 || result[7] === void 0 ? 1 : parseFloat(result[7])));
					} else this._colors.push(this._grayColor);
				}
			} else if ((result = SolidParser.NormalPattern.exec(line)) !== null) this._normals.push(new Vector3(parseFloat(result[1]), parseFloat(result[2]), parseFloat(result[3])));
			else if ((result = SolidParser.UVPattern.exec(line)) !== null) this._uvs.push(new Vector2(parseFloat(result[1]) * this._loadingOptions.UVScaling.x, parseFloat(result[2]) * this._loadingOptions.UVScaling.y));
			else if ((result = SolidParser.FacePattern3.exec(line)) !== null) this._setDataForCurrentFaceWithPattern3(result[1].trim().split(" "), 1);
			else if ((result = SolidParser.FacePattern4.exec(line)) !== null) this._setDataForCurrentFaceWithPattern4(result[1].trim().split(" "), 1);
			else if ((result = SolidParser.FacePattern5.exec(line)) !== null) this._setDataForCurrentFaceWithPattern5(result[1].trim().split(" "), 1);
			else if ((result = SolidParser.FacePattern2.exec(line)) !== null) this._setDataForCurrentFaceWithPattern2(result[1].trim().split(" "), 1);
			else if ((result = SolidParser.FacePattern1.exec(line)) !== null) this._setDataForCurrentFaceWithPattern1(result[1].trim().split(" "), 1);
			else if ((result = SolidParser.LinePattern1.exec(line)) !== null) {
				this._setDataForCurrentFaceWithPattern1(result[1].trim().split(" "), 0);
				this._hasLineData = true;
			} else if ((result = SolidParser.LinePattern2.exec(line)) !== null) {
				this._setDataForCurrentFaceWithPattern2(result[1].trim().split(" "), 0);
				this._hasLineData = true;
			} else if (result = SolidParser._GetZbrushMRGB(line, !this._loadingOptions.importVertexColors)) for (const element of result) this._extColors.push(element);
			else if ((result = SolidParser.LinePattern3.exec(line)) !== null) {
				this._setDataForCurrentFaceWithPattern3(result[1].trim().split(" "), 0);
				this._hasLineData = true;
			} else if (SolidParser.GroupDescriptor.test(line) || SolidParser.ObjectDescriptor.test(line)) {
				const objMesh = {
					name: line.substring(2).trim(),
					indices: null,
					positions: null,
					normals: null,
					uvs: null,
					colors: null,
					materialName: this._materialNameFromObj,
					isObject: SolidParser.ObjectDescriptor.test(line)
				};
				this._addPreviousObjMesh();
				this._meshesFromObj.push(objMesh);
				this._hasMeshes = true;
				this._isFirstMaterial = true;
				this._increment = 1;
			} else if (SolidParser.UseMtlDescriptor.test(line)) {
				this._materialNameFromObj = line.substring(7).trim();
				if (!this._isFirstMaterial || !this._hasMeshes) {
					this._addPreviousObjMesh();
					const objMesh = {
						name: (this._objMeshName || "mesh") + "_mm" + this._increment.toString(),
						indices: null,
						positions: null,
						normals: null,
						uvs: null,
						colors: null,
						materialName: this._materialNameFromObj,
						isObject: false
					};
					this._increment++;
					this._meshesFromObj.push(objMesh);
					this._hasMeshes = true;
				}
				if (this._hasMeshes && this._isFirstMaterial) {
					this._meshesFromObj[this._meshesFromObj.length - 1].materialName = this._materialNameFromObj;
					this._isFirstMaterial = false;
				}
			} else if (SolidParser.MtlLibGroupDescriptor.test(line)) onFileToLoadFound(line.substring(7).trim());
			else if (SolidParser.SmoothDescriptor.test(line)) {} else Logger.Log("Unhandled expression at line : " + line);
		}
		if (this._hasMeshes) {
			this._handledMesh = this._meshesFromObj[this._meshesFromObj.length - 1];
			if (this._loadingOptions.useLegacyBehavior) this._indicesForBabylon.reverse();
			this._unwrapData();
			this._handledMesh.indices = this._indicesForBabylon;
			this._handledMesh.positions = this._unwrappedPositionsForBabylon;
			if (this._unwrappedNormalsForBabylon.length) this._handledMesh.normals = this._unwrappedNormalsForBabylon;
			if (this._unwrappedUVForBabylon.length) this._handledMesh.uvs = this._unwrappedUVForBabylon;
			if (this._unwrappedColorsForBabylon.length) this._handledMesh.colors = this._unwrappedColorsForBabylon;
			this._handledMesh.hasLines = this._hasLineData;
		}
		if (!this._hasMeshes) {
			let newMaterial = null;
			if (this._indicesForBabylon.length) {
				if (this._loadingOptions.useLegacyBehavior) this._indicesForBabylon.reverse();
				this._unwrapData();
			} else {
				for (const pos of this._positions) this._unwrappedPositionsForBabylon.push(pos.x, pos.y, pos.z);
				if (this._normals.length) for (const normal of this._normals) this._unwrappedNormalsForBabylon.push(normal.x, normal.y, normal.z);
				if (this._uvs.length) for (const uv of this._uvs) this._unwrappedUVForBabylon.push(uv.x, uv.y);
				if (this._extColors.length) for (const color of this._extColors) this._unwrappedColorsForBabylon.push(color.r, color.g, color.b, color.a);
				else if (this._colors.length) for (const color of this._colors) this._unwrappedColorsForBabylon.push(color.r, color.g, color.b, color.a);
				if (!this._materialNameFromObj) {
					newMaterial = scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
						newMaterial = new StandardMaterial(Geometry.RandomId(), scene);
						newMaterial._parentContainer = assetContainer;
						assetContainer?.materials.push(newMaterial);
						return newMaterial;
					});
					newMaterial.pointsCloud = true;
					this._materialNameFromObj = newMaterial.name;
					if (!this._normals.length) {
						newMaterial.disableLighting = true;
						newMaterial.emissiveColor = Color3.White();
					}
				}
			}
			this._meshesFromObj.push({
				name: Geometry.RandomId(),
				indices: this._indicesForBabylon,
				positions: this._unwrappedPositionsForBabylon,
				colors: this._unwrappedColorsForBabylon,
				normals: this._unwrappedNormalsForBabylon,
				uvs: this._unwrappedUVForBabylon,
				materialName: this._materialNameFromObj,
				directMaterial: newMaterial,
				isObject: true,
				hasLines: this._hasLineData
			});
		}
		for (let j = 0; j < this._meshesFromObj.length; j++) {
			if (meshesNames && this._meshesFromObj[j].name) {
				if (meshesNames instanceof Array) {
					if (meshesNames.indexOf(this._meshesFromObj[j].name) === -1) continue;
				} else if (this._meshesFromObj[j].name !== meshesNames) continue;
			}
			this._handledMesh = this._meshesFromObj[j];
			const babylonMesh = scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
				const mesh = new Mesh(this._meshesFromObj[j].name, scene);
				mesh._parentContainer = assetContainer;
				assetContainer?.meshes.push(mesh);
				return mesh;
			});
			this._handledMesh._babylonMesh = babylonMesh;
			if (!this._handledMesh.isObject) {
				for (let k = j - 1; k >= 0; --k) if (this._meshesFromObj[k].isObject && this._meshesFromObj[k]._babylonMesh) {
					babylonMesh.parent = this._meshesFromObj[k]._babylonMesh;
					break;
				}
			}
			this._materialToUse.push(this._meshesFromObj[j].materialName);
			if (this._handledMesh.hasLines) {
				babylonMesh._internalMetadata ?? (babylonMesh._internalMetadata = {});
				babylonMesh._internalMetadata["_isLine"] = true;
			}
			if (this._handledMesh.positions?.length === 0) {
				this._babylonMeshesArray.push(babylonMesh);
				continue;
			}
			const vertexData = new VertexData();
			vertexData.indices = this._handledMesh.indices;
			vertexData.positions = this._handledMesh.positions;
			if (this._loadingOptions.computeNormals || !this._handledMesh.normals?.length) {
				const normals = new Array();
				VertexData.ComputeNormals(this._handledMesh.positions, this._handledMesh.indices, normals);
				vertexData.normals = normals;
			} else vertexData.normals = this._handledMesh.normals;
			if (this._handledMesh.uvs?.length) vertexData.uvs = this._handledMesh.uvs;
			if (this._handledMesh.colors?.length) vertexData.colors = this._handledMesh.colors;
			scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
				vertexData.applyToMesh(babylonMesh);
				babylonMesh.geometry._parentContainer = assetContainer;
				assetContainer?.geometries.push(babylonMesh.geometry);
			});
			if (this._loadingOptions.invertY) babylonMesh.scaling.y *= -1;
			if (this._loadingOptions.optimizeNormals) this._optimizeNormals(babylonMesh);
			this._babylonMeshesArray.push(babylonMesh);
			if (this._handledMesh.directMaterial) babylonMesh.material = this._handledMesh.directMaterial;
		}
	}
};
/** Object descriptor */
SolidParser.ObjectDescriptor = /^o/;
/** Group descriptor */
SolidParser.GroupDescriptor = /^g/;
/** Material lib descriptor */
SolidParser.MtlLibGroupDescriptor = /^mtllib /;
/** Use a material descriptor */
SolidParser.UseMtlDescriptor = /^usemtl /;
/** Smooth descriptor */
SolidParser.SmoothDescriptor = /^s /;
/** Pattern used to detect a vertex */
SolidParser.VertexPattern = /^v(\s+[\d|.|+|\-|e|E]+){3,7}/;
/** Pattern used to detect a normal */
SolidParser.NormalPattern = /^vn(\s+[\d|.|+|\-|e|E]+)( +[\d|.|+|\-|e|E]+)( +[\d|.|+|\-|e|E]+)/;
/** Pattern used to detect a UV set */
SolidParser.UVPattern = /^vt(\s+[\d|.|+|\-|e|E]+)( +[\d|.|+|\-|e|E]+)/;
/** Pattern used to detect a first kind of face (f vertex vertex vertex) */
SolidParser.FacePattern1 = /^f\s+(([\d]{1,}[\s]?){3,})+/;
/** Pattern used to detect a second kind of face (f vertex/uvs vertex/uvs vertex/uvs) */
SolidParser.FacePattern2 = /^f\s+((([\d]{1,}\/[\d]{1,}[\s]?){3,})+)/;
/** Pattern used to detect a third kind of face (f vertex/uvs/normal vertex/uvs/normal vertex/uvs/normal) */
SolidParser.FacePattern3 = /^f\s+((([\d]{1,}\/[\d]{1,}\/[\d]{1,}[\s]?){3,})+)/;
/** Pattern used to detect a fourth kind of face (f vertex//normal vertex//normal vertex//normal)*/
SolidParser.FacePattern4 = /^f\s+((([\d]{1,}\/\/[\d]{1,}[\s]?){3,})+)/;
/** Pattern used to detect a fifth kind of face (f -vertex/-uvs/-normal -vertex/-uvs/-normal -vertex/-uvs/-normal) */
SolidParser.FacePattern5 = /^f\s+(((-[\d]{1,}\/-[\d]{1,}\/-[\d]{1,}[\s]?){3,})+)/;
/** Pattern used to detect a line(l vertex vertex) */
SolidParser.LinePattern1 = /^l\s+(([\d]{1,}[\s]?){2,})+/;
/** Pattern used to detect a second kind of line (l vertex/uvs vertex/uvs) */
SolidParser.LinePattern2 = /^l\s+((([\d]{1,}\/[\d]{1,}[\s]?){2,})+)/;
/** Pattern used to detect a third kind of line (l vertex/uvs/normal vertex/uvs/normal) */
SolidParser.LinePattern3 = /^l\s+((([\d]{1,}\/[\d]{1,}\/[\d]{1,}[\s]?){2,})+)/;
//#endregion
//#region node_modules/@babylonjs/loaders/OBJ/objFileLoader.pure.js
/**
* OBJ file type loader.
* This is a babylon scene loader plugin.
*/
var OBJFileLoader = class OBJFileLoader {
	/**
	* Invert Y-Axis of referenced textures on load
	*/
	static get INVERT_TEXTURE_Y() {
		return MTLFileLoader.INVERT_TEXTURE_Y;
	}
	static set INVERT_TEXTURE_Y(value) {
		MTLFileLoader.INVERT_TEXTURE_Y = value;
	}
	/**
	* Creates loader for .OBJ files
	*
	* @param loadingOptions options for loading and parsing OBJ/MTL files.
	*/
	constructor(loadingOptions) {
		/**
		* Defines the name of the plugin.
		*/
		this.name = OBJFileLoaderMetadata.name;
		/**
		* Defines the extension the plugin is able to load.
		*/
		this.extensions = OBJFileLoaderMetadata.extensions;
		this._assetContainer = null;
		this._loadingOptions = {
			...OBJFileLoader._DefaultLoadingOptions,
			...loadingOptions ?? {}
		};
	}
	static get _DefaultLoadingOptions() {
		return {
			encoding: OBJFileLoader.ENCODING,
			computeNormals: OBJFileLoader.COMPUTE_NORMALS,
			optimizeNormals: OBJFileLoader.OPTIMIZE_NORMALS,
			importVertexColors: OBJFileLoader.IMPORT_VERTEX_COLORS,
			invertY: OBJFileLoader.INVERT_Y,
			invertTextureY: OBJFileLoader.INVERT_TEXTURE_Y,
			waitForTextures: OBJFileLoader.WAIT_FOR_TEXTURES,
			UVScaling: OBJFileLoader.UV_SCALING,
			materialLoadingFailsSilently: OBJFileLoader.MATERIAL_LOADING_FAILS_SILENTLY,
			optimizeWithUV: OBJFileLoader.OPTIMIZE_WITH_UV,
			skipMaterials: OBJFileLoader.SKIP_MATERIALS,
			useLegacyBehavior: OBJFileLoader.USE_LEGACY_BEHAVIOR
		};
	}
	/**
	* Calls synchronously the MTL file attached to this obj.
	* Load function or importMesh function don't enable to load 2 files in the same time asynchronously.
	* Without this function materials are not displayed in the first frame (but displayed after).
	* In consequence it is impossible to get material information in your HTML file
	*
	* @param url The URL of the MTL file
	* @param rootUrl defines where to load data from
	* @param onSuccess Callback function to be called when the MTL file is loaded
	* @param onFailure
	*/
	_loadMTL(url, rootUrl, onSuccess, onFailure) {
		const pathOfFile = rootUrl + url;
		Tools.LoadFile(pathOfFile, onSuccess, void 0, void 0, true, (request, exception) => {
			onFailure(pathOfFile, exception);
		});
	}
	_decode(data) {
		if (typeof data === "string") return data;
		const bytes = new Uint8Array(data);
		const encoding = this._loadingOptions.encoding ?? "auto";
		if (encoding !== "auto") return new TextDecoder(encoding).decode(bytes);
		if (bytes[0] === 255 && bytes[1] === 254) return new TextDecoder("utf-16le").decode(bytes);
		if (bytes[0] === 254 && bytes[1] === 255) return new TextDecoder("utf-16be").decode(bytes);
		try {
			return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
		} catch {
			return new TextDecoder("gb18030").decode(bytes);
		}
	}
	/** @internal */
	createPlugin(options) {
		return new OBJFileLoader(options[OBJFileLoaderMetadata.name]);
	}
	/**
	* If the data string can be loaded directly.
	* @returns if the data can be loaded directly
	*/
	canDirectLoad() {
		return false;
	}
	/**
	* Imports one or more meshes from the loaded OBJ data and adds them to the scene
	* @param meshesNames a string or array of strings of the mesh names that should be loaded from the file
	* @param scene the scene the meshes should be added to
	* @param data the OBJ data to load
	* @param rootUrl root url to load from
	* @returns a promise containing the loaded meshes, particles, skeletons and animations
	*/
	importMeshAsync(meshesNames, scene, data, rootUrl) {
		return this._parseSolidAsync(meshesNames, scene, data, rootUrl).then((meshes) => {
			const geometries = [];
			for (let i = 0; i < meshes.length; ++i) {
				const geometry = meshes[i].geometry;
				if (geometry) geometries.push(geometry);
			}
			return {
				meshes,
				particleSystems: [],
				skeletons: [],
				animationGroups: [],
				transformNodes: [],
				geometries,
				lights: [],
				spriteManagers: []
			};
		});
	}
	/**
	* Imports all objects from the loaded OBJ data and adds them to the scene
	* @param scene the scene the objects should be added to
	* @param data the OBJ data to load
	* @param rootUrl root url to load from
	* @returns a promise which completes when objects have been loaded to the scene
	*/
	loadAsync(scene, data, rootUrl) {
		return this.importMeshAsync(null, scene, data, rootUrl).then(() => {});
	}
	/**
	* Load into an asset container.
	* @param scene The scene to load into
	* @param data The data to import
	* @param rootUrl The root url for scene and resources
	* @returns The loaded asset container
	*/
	async loadAssetContainerAsync(scene, data, rootUrl) {
		const container = new AssetContainer(scene);
		this._assetContainer = container;
		try {
			await this.importMeshAsync(null, scene, data, rootUrl);
			return container;
		} catch (ex) {
			container.dispose();
			throw ex;
		} finally {
			this._assetContainer = null;
		}
	}
	/**
	* Read the OBJ file and create an Array of meshes.
	* Each mesh contains all information given by the OBJ and the MTL file.
	* i.e. vertices positions and indices, optional normals values, optional UV values, optional material
	* @param meshesNames defines a string or array of strings of the mesh names that should be loaded from the file
	* @param scene defines the scene where are displayed the data
	* @param data defines the content of the obj file
	* @param rootUrl defines the path to the folder
	* @returns the list of loaded meshes
	*/
	_parseSolidAsync(meshesNames, scene, data, rootUrl) {
		let fileToLoad = "";
		const materialsFromMTLFile = new MTLFileLoader();
		const materialToUse = [];
		const babylonMeshesArray = [];
		data = this._decode(data);
		data = data.replace(/#.*$/gm, "").trim();
		new SolidParser(materialToUse, babylonMeshesArray, this._loadingOptions).parse(meshesNames, data, scene, this._assetContainer, (fileName) => {
			fileToLoad = fileName;
		});
		const mtlPromises = [];
		if (fileToLoad !== "" && !this._loadingOptions.skipMaterials) mtlPromises.push(new Promise((resolve, reject) => {
			this._loadMTL(fileToLoad, rootUrl, async (dataLoaded) => {
				try {
					const textureLoadPromises = materialsFromMTLFile.parseMTL(scene, this._decode(dataLoaded), rootUrl, this._assetContainer, this._loadingOptions.invertTextureY, new Set(materialToUse), this._loadingOptions.waitForTextures);
					for (let n = 0; n < materialsFromMTLFile.materials.length; ++n) {
						const material = materialsFromMTLFile.materials[n];
						for (let index = materialToUse.indexOf(material.name); index !== -1; index = materialToUse.indexOf(material.name, index + 1)) {
							const mesh = babylonMeshesArray[index];
							mesh.material = material;
							if (!mesh.getTotalIndices()) material.pointsCloud = true;
						}
					}
					if (this._loadingOptions.waitForTextures) {
						const rejected = (await Promise.allSettled(textureLoadPromises)).find((result) => result.status === "rejected");
						if (rejected) throw rejected.reason;
					}
					resolve();
				} catch (e) {
					Tools.Warn(`Error processing MTL file: '${fileToLoad}'`);
					if (this._loadingOptions.materialLoadingFailsSilently) resolve();
					else reject(e);
				}
			}, (pathOfFile, exception) => {
				Tools.Warn(`Error downloading MTL file: '${fileToLoad}'`);
				if (this._loadingOptions.materialLoadingFailsSilently) resolve();
				else reject(exception);
			});
		}));
		return Promise.all(mtlPromises).then(() => {
			const isLine = (mesh) => Boolean(mesh._internalMetadata?.["_isLine"] ?? false);
			babylonMeshesArray.forEach((mesh) => {
				if (isLine(mesh)) {
					let mat = mesh.material;
					if (!mat) mat = scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
						mat = new StandardMaterial(mesh.name + "_line", scene);
						mat._parentContainer = this._assetContainer;
						this._assetContainer?.materials.push(mat);
						return mat;
					});
					if (mat.getBindedMeshes().filter((e) => !isLine(e)).length > 0) {
						const sourceMaterial = mat;
						const { ambientTexture, diffuseTexture, specularTexture, bumpTexture, opacityTexture } = sourceMaterial;
						const lineMaterial = scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
							sourceMaterial.ambientTexture = null;
							sourceMaterial.diffuseTexture = null;
							sourceMaterial.specularTexture = null;
							sourceMaterial.bumpTexture = null;
							sourceMaterial.opacityTexture = null;
							try {
								const result = sourceMaterial.clone(sourceMaterial.name + "_line");
								result._parentContainer = this._assetContainer;
								this._assetContainer?.materials.push(result);
								return result;
							} finally {
								sourceMaterial.ambientTexture = ambientTexture;
								sourceMaterial.diffuseTexture = diffuseTexture;
								sourceMaterial.specularTexture = specularTexture;
								sourceMaterial.bumpTexture = bumpTexture;
								sourceMaterial.opacityTexture = opacityTexture;
							}
						});
						lineMaterial.ambientTexture = ambientTexture;
						lineMaterial.diffuseTexture = diffuseTexture;
						lineMaterial.specularTexture = specularTexture;
						lineMaterial.bumpTexture = bumpTexture;
						lineMaterial.opacityTexture = opacityTexture;
						mat = lineMaterial;
					}
					mat.wireframe = true;
					mesh.material = mat;
				}
			});
			babylonMeshesArray.forEach((mesh) => {
				if (mesh._internalMetadata) mesh._internalMetadata["_isLine"] = void 0;
			});
			return babylonMeshesArray;
		});
	}
};
/**
* Defines the character encoding used to decode OBJ and MTL files.
*/
OBJFileLoader.ENCODING = "auto";
/**
* Defines if UVs are optimized by default during load.
*/
OBJFileLoader.OPTIMIZE_WITH_UV = true;
/**
* Invert model on y-axis (does a model scaling inversion)
*/
OBJFileLoader.INVERT_Y = false;
/**
* Wait for referenced textures to finish loading before completing the OBJ load.
* Defaults to false for backwards compatibility.
*/
OBJFileLoader.WAIT_FOR_TEXTURES = false;
/**
* Include in meshes the vertex colors available in some OBJ files.  This is not part of OBJ standard.
*/
OBJFileLoader.IMPORT_VERTEX_COLORS = false;
/**
* Compute the normals for the model, even if normals are present in the file.
*/
OBJFileLoader.COMPUTE_NORMALS = false;
/**
* Optimize the normals for the model. Lighting can be uneven if you use OptimizeWithUV = true because new vertices can be created for the same location if they pertain to different faces.
* Using OptimizehNormals = true will help smoothing the lighting by averaging the normals of those vertices.
*/
OBJFileLoader.OPTIMIZE_NORMALS = false;
/**
* Defines custom scaling of UV coordinates of loaded meshes.
*/
OBJFileLoader.UV_SCALING = new Vector2(1, 1);
/**
* Skip loading the materials even if defined in the OBJ file (materials are ignored).
*/
OBJFileLoader.SKIP_MATERIALS = false;
/**
* When a material fails to load OBJ loader will silently fail and onSuccess() callback will be triggered.
*
* Defaults to true for backwards compatibility.
*/
OBJFileLoader.MATERIAL_LOADING_FAILS_SILENTLY = true;
/**
* Loads assets without handedness conversions. This flag is for compatibility. Use it only if absolutely required. Defaults to false.
*/
OBJFileLoader.USE_LEGACY_BEHAVIOR = false;
//#endregion
export { OBJFileLoader };
