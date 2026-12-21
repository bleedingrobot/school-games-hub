import { r as Tools } from "./tools.pure-BYA49613.js";
import { r as VertexBuffer } from "./buffer.pure-CSTEGYmM.js";
import { t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { n as AssetContainer } from "./assetContainer-CQrUr395.js";
import { C as RegisterSceneLoaderPlugin, l as STLFileLoaderMetadata } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/loaders/STL/stlFileLoader.pure.js
/**
* STL file type loader.
* This is a babylon scene loader plugin.
*/
var STLFileLoader = class STLFileLoader {
	constructor() {
		/** @internal */
		this.solidPattern = /solid (\S*)([\S\s]*?)endsolid[ ]*(\S*)/g;
		/** @internal */
		this.facetsPattern = /facet([\s\S]*?)endfacet/g;
		/** @internal */
		this.normalPattern = /normal[\s]+([-+]?[0-9]+\.?[0-9]*([eE][-+]?[0-9]+)?)+[\s]+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)+[\s]+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)+/g;
		/** @internal */
		this.vertexPattern = /vertex[\s]+([-+]?[0-9]+\.?[0-9]*([eE][-+]?[0-9]+)?)+[\s]+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)+[\s]+([-+]?[0-9]*\.?[0-9]+([eE][-+]?[0-9]+)?)+/g;
		/**
		* Defines the name of the plugin.
		*/
		this.name = STLFileLoaderMetadata.name;
		/**
		* Defines the extensions the stl loader is able to load.
		* force data to come in as an ArrayBuffer
		* we'll convert to string if it looks like it's an ASCII .stl
		*/
		this.extensions = STLFileLoaderMetadata.extensions;
	}
	/**
	* Import meshes into a scene.
	* @param meshesNames An array of mesh names, a single mesh name, or empty string for all meshes that filter what meshes are imported
	* @param scene The scene to import into
	* @param data The data to import
	* @param rootUrl The root url for scene and resources
	* @param meshes The meshes array to import into
	* @returns True if successful or false otherwise
	*/
	importMesh(meshesNames, scene, data, rootUrl, meshes) {
		let matches;
		if (typeof data !== "string") {
			if (this._isBinary(data)) {
				if (!this._isMeshRequested(meshesNames, "stlmesh")) return true;
				const babylonMesh = new Mesh("stlmesh", scene);
				this._parseBinary(babylonMesh, data);
				if (meshes) meshes.push(babylonMesh);
				return true;
			}
			data = new TextDecoder().decode(new Uint8Array(data));
		}
		while (matches = this.solidPattern.exec(data)) {
			let meshName = matches[1];
			const meshNameFromEnd = matches[3];
			if (meshNameFromEnd && meshName != meshNameFromEnd) {
				Tools.Error("Error in STL, solid name != endsolid name");
				return false;
			}
			meshName = meshName || "stlmesh";
			if (!this._isMeshRequested(meshesNames, meshName)) continue;
			const babylonMesh = new Mesh(meshName, scene);
			this._parseASCII(babylonMesh, matches[2]);
			if (meshes) meshes.push(babylonMesh);
		}
		return true;
	}
	/**
	* Load into a scene.
	* @param scene The scene to load into
	* @param data The data to import
	* @param rootUrl The root url for scene and resources
	* @returns true if successful or false otherwise
	*/
	load(scene, data, rootUrl) {
		return this.importMesh(null, scene, data, rootUrl, null);
	}
	/**
	* Load into an asset container.
	* @param scene The scene to load into
	* @param data The data to import
	* @param rootUrl The root url for scene and resources
	* @returns The loaded asset container
	*/
	loadAssetContainer(scene, data, rootUrl) {
		const container = new AssetContainer(scene);
		scene._executeWithBlockedEntityCollection(true, () => {
			this.importMesh(null, scene, data, rootUrl, container.meshes);
		});
		return container;
	}
	_isMeshRequested(meshesNames, meshName) {
		if (!meshesNames) return true;
		if (meshesNames instanceof Array) return meshesNames.indexOf(meshName) !== -1;
		return meshesNames === meshName;
	}
	_isBinary(data) {
		const reader = new DataView(data);
		if (reader.byteLength <= 80) return false;
		if (84 + reader.getUint32(80, true) * 50 === reader.byteLength) return true;
		const ascii = [
			115,
			111,
			108,
			105,
			100
		];
		for (let off = 0; off < 5; off++) if (reader.getUint8(off) !== ascii[off]) return true;
		return false;
	}
	_parseBinary(mesh, data) {
		const reader = new DataView(data);
		const faces = reader.getUint32(80, true);
		const dataOffset = 84;
		const faceLength = 50;
		let offset = 0;
		const positions = new Float32Array(faces * 3 * 3);
		const normals = new Float32Array(faces * 3 * 3);
		const indices = new Uint32Array(faces * 3);
		let indicesCount = 0;
		for (let face = 0; face < faces; face++) {
			const start = dataOffset + face * faceLength;
			const normalX = reader.getFloat32(start, true);
			const normalY = reader.getFloat32(start + 4, true);
			const normalZ = reader.getFloat32(start + 8, true);
			for (let i = 1; i <= 3; i++) {
				const vertexstart = start + i * 12;
				positions[offset] = reader.getFloat32(vertexstart, true);
				normals[offset] = normalX;
				if (!STLFileLoader.DO_NOT_ALTER_FILE_COORDINATES) {
					positions[offset + 2] = reader.getFloat32(vertexstart + 4, true);
					positions[offset + 1] = reader.getFloat32(vertexstart + 8, true);
					normals[offset + 2] = normalY;
					normals[offset + 1] = normalZ;
				} else {
					positions[offset + 1] = reader.getFloat32(vertexstart + 4, true);
					positions[offset + 2] = reader.getFloat32(vertexstart + 8, true);
					normals[offset + 1] = normalY;
					normals[offset + 2] = normalZ;
				}
				offset += 3;
			}
			if (STLFileLoader.DO_NOT_ALTER_FILE_COORDINATES) {
				indices[indicesCount] = indicesCount;
				indices[indicesCount + 1] = indicesCount + 2;
				indices[indicesCount + 2] = indicesCount + 1;
				indicesCount += 3;
			} else {
				indices[indicesCount] = indicesCount++;
				indices[indicesCount] = indicesCount++;
				indices[indicesCount] = indicesCount++;
			}
		}
		mesh.setVerticesData(VertexBuffer.PositionKind, positions);
		mesh.setVerticesData(VertexBuffer.NormalKind, normals);
		mesh.setIndices(indices);
		mesh.computeWorldMatrix(true);
	}
	_parseASCII(mesh, solidData) {
		const positions = [];
		const normals = [];
		const indices = [];
		let indicesCount = 0;
		let matches;
		while (matches = this.facetsPattern.exec(solidData)) {
			const facet = matches[1];
			const normalMatches = this.normalPattern.exec(facet);
			this.normalPattern.lastIndex = 0;
			if (!normalMatches) continue;
			const normal = [
				Number(normalMatches[1]),
				Number(normalMatches[5]),
				Number(normalMatches[3])
			];
			let vertexMatch;
			while (vertexMatch = this.vertexPattern.exec(facet)) if (!STLFileLoader.DO_NOT_ALTER_FILE_COORDINATES) {
				positions.push(Number(vertexMatch[1]), Number(vertexMatch[5]), Number(vertexMatch[3]));
				normals.push(normal[0], normal[1], normal[2]);
			} else {
				positions.push(Number(vertexMatch[1]), Number(vertexMatch[3]), Number(vertexMatch[5]));
				normals.push(normal[0], normal[2], normal[1]);
			}
			if (STLFileLoader.DO_NOT_ALTER_FILE_COORDINATES) {
				indices.push(indicesCount, indicesCount + 2, indicesCount + 1);
				indicesCount += 3;
			} else indices.push(indicesCount++, indicesCount++, indicesCount++);
			this.vertexPattern.lastIndex = 0;
		}
		this.facetsPattern.lastIndex = 0;
		mesh.setVerticesData(VertexBuffer.PositionKind, positions);
		mesh.setVerticesData(VertexBuffer.NormalKind, normals);
		mesh.setIndices(indices);
		mesh.computeWorldMatrix(true);
	}
};
/**
* Defines if Y and Z axes are swapped or not when loading an STL file.
* The default is false to maintain backward compatibility. When set to
* true, coordinates from the STL file are used without change.
*/
STLFileLoader.DO_NOT_ALTER_FILE_COORDINATES = false;
var _Registered = false;
/**
* Registers the STLFileLoader scene loader plugin.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterSTLFileLoader() {
	if (_Registered) return;
	_Registered = true;
	RegisterSceneLoaderPlugin(new STLFileLoader());
}
//#endregion
export { RegisterSTLFileLoader, STLFileLoader };
