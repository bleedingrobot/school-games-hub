import { a as Vector2, n as Quaternion, o as Vector3, s as Vector4, t as Matrix } from "./math.vector.pure-DS8aX5Sb.js";
import { n as Color4, t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { t as Animation } from "./animation.pure-Dw_tq9KX.js";
import { v as __classPrivateFieldGet, y as __classPrivateFieldSet } from "./decorators-Dnd3Vmqw.js";
import { r as Tools } from "./tools.pure-BYA49613.js";
import { t as AnimationGroup } from "./animationGroup.pure-DQgEHNV1.js";
import { n as Texture } from "./texture.pure-DP8fIk2b.js";
import { t as useOpenGLOrientationForUV } from "./compatibilityOptions-Cf3WuxrY.js";
import { F as SubMesh, t as Material } from "./material.pure-Drxifhni.js";
import { t as Axis } from "./math.axis-BGTMoDqG.js";
import { i as MultiMaterial, m as VertexData, p as TransformNode, t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { t as RegisterThinInstanceMesh } from "./thinInstanceMesh.pure-FxfKFUB6.js";
import { n as AssetContainer, t as AbstractAssetContainer } from "./assetContainer-CQrUr395.js";
import { t as Skeleton } from "./skeleton-BxHfROjE.js";
import { n as MorphTarget, t as MorphTargetManager } from "./morphTargetManager-DBb8tf6H.js";
import { c as LerpTexturesAsync, d as TextureChannel, f as TextureColorSpace, n as CreateFactorOperand, r as CreateTextureOperand } from "./textureProcessor-DrqWCyi7.js";
import { F as RegisterInstancedMesh, L as PBRMaterial, c as USDFileLoaderMetadata, m as Constants, q as Bone, s as CreateSphere, z as RegisterPbrMaterial } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/core/Meshes/Builders/boxBuilder.pure.js
/** This file must only contain pure code and pure imports */
/**
* Creates the VertexData for a box
* @param options an object used to set the following optional parameters for the box, required but can be empty
* * size sets the width, height and depth of the box to the value of size, optional default 1
* * width sets the width (x direction) of the box, overwrites the width set by size, optional, default size
* * height sets the height (y direction) of the box, overwrites the height set by size, optional, default size
* * depth sets the depth (z direction) of the box, overwrites the depth set by size, optional, default size
* * faceUV an array of 6 Vector4 elements used to set different images to each box side
* * faceColors an array of 6 Color3 elements used to set different colors to each box side
* * sideOrientation optional and takes the values : Mesh.FRONTSIDE (default), Mesh.BACKSIDE or Mesh.DOUBLESIDE
* * frontUvs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the front side, optional, default vector4 (0, 0, 1, 1)
* * backUVs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the back side, optional, default vector4 (0, 0, 1, 1)
* @returns the VertexData of the box
*/
function CreateBoxVertexData(options) {
	const nbFaces = 6;
	let indices = [
		0,
		1,
		2,
		0,
		2,
		3,
		4,
		5,
		6,
		4,
		6,
		7,
		8,
		9,
		10,
		8,
		10,
		11,
		12,
		13,
		14,
		12,
		14,
		15,
		16,
		17,
		18,
		16,
		18,
		19,
		20,
		21,
		22,
		20,
		22,
		23
	];
	const normals = [
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0,
		0,
		-1,
		0
	];
	const uvs = [];
	const width = options.width || options.size || 1;
	const height = options.height || options.size || 1;
	const depth = options.depth || options.size || 1;
	const wrap = options.wrap || false;
	let topBaseAt = options.topBaseAt === void 0 ? 1 : options.topBaseAt;
	let bottomBaseAt = options.bottomBaseAt === void 0 ? 0 : options.bottomBaseAt;
	topBaseAt = (topBaseAt + 4) % 4;
	bottomBaseAt = (bottomBaseAt + 4) % 4;
	const topOrder = [
		2,
		0,
		3,
		1
	];
	const bottomOrder = [
		2,
		0,
		1,
		3
	];
	let topIndex = topOrder[topBaseAt];
	let bottomIndex = bottomOrder[bottomBaseAt];
	let basePositions = [
		1,
		-1,
		1,
		-1,
		-1,
		1,
		-1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		-1,
		-1,
		1,
		-1,
		-1,
		-1,
		-1,
		1,
		-1,
		-1,
		1,
		1,
		-1,
		1,
		-1,
		-1,
		1,
		-1,
		1,
		1,
		1,
		1,
		-1,
		1,
		1,
		-1,
		-1,
		1,
		-1,
		-1,
		-1,
		-1,
		1,
		-1,
		-1,
		1,
		1,
		-1,
		1,
		-1,
		1,
		1,
		-1,
		1,
		1,
		1,
		1,
		-1,
		1,
		1,
		-1,
		-1,
		-1,
		-1,
		-1,
		-1,
		-1,
		1
	];
	if (wrap) {
		indices = [
			2,
			3,
			0,
			2,
			0,
			1,
			4,
			5,
			6,
			4,
			6,
			7,
			9,
			10,
			11,
			9,
			11,
			8,
			12,
			14,
			15,
			12,
			13,
			14
		];
		basePositions = [
			-1,
			1,
			1,
			1,
			1,
			1,
			1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1,
			-1,
			-1,
			1,
			-1,
			-1,
			-1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1,
			1,
			1,
			-1,
			1,
			-1,
			-1,
			1,
			-1,
			1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			-1,
			-1,
			1,
			-1,
			-1,
			-1
		];
		let topFaceBase = [
			[
				1,
				1,
				1
			],
			[
				-1,
				1,
				1
			],
			[
				-1,
				1,
				-1
			],
			[
				1,
				1,
				-1
			]
		];
		let bottomFaceBase = [
			[
				-1,
				-1,
				1
			],
			[
				1,
				-1,
				1
			],
			[
				1,
				-1,
				-1
			],
			[
				-1,
				-1,
				-1
			]
		];
		const topFaceOrder = [
			17,
			18,
			19,
			16
		];
		const bottomFaceOrder = [
			22,
			23,
			20,
			21
		];
		while (topIndex > 0) {
			topFaceBase.unshift(topFaceBase.pop());
			topFaceOrder.unshift(topFaceOrder.pop());
			topIndex--;
		}
		while (bottomIndex > 0) {
			bottomFaceBase.unshift(bottomFaceBase.pop());
			bottomFaceOrder.unshift(bottomFaceOrder.pop());
			bottomIndex--;
		}
		topFaceBase = topFaceBase.flat();
		bottomFaceBase = bottomFaceBase.flat();
		basePositions = basePositions.concat(topFaceBase).concat(bottomFaceBase);
		indices.push(topFaceOrder[0], topFaceOrder[2], topFaceOrder[3], topFaceOrder[0], topFaceOrder[1], topFaceOrder[2]);
		indices.push(bottomFaceOrder[0], bottomFaceOrder[2], bottomFaceOrder[3], bottomFaceOrder[0], bottomFaceOrder[1], bottomFaceOrder[2]);
	}
	const scaleArray = [
		width / 2,
		height / 2,
		depth / 2
	];
	const positions = basePositions.reduce((accumulator, currentValue, currentIndex) => accumulator.concat(currentValue * scaleArray[currentIndex % 3]), []);
	const sideOrientation = options.sideOrientation === 0 ? 0 : options.sideOrientation || VertexData.DEFAULTSIDE;
	const faceUV = options.faceUV || new Array(6);
	const faceColors = options.faceColors;
	const colors = [];
	for (let f = 0; f < 6; f++) {
		if (faceUV[f] === void 0) faceUV[f] = new Vector4(0, 0, 1, 1);
		if (faceColors && faceColors[f] === void 0) faceColors[f] = new Color4(1, 1, 1, 1);
	}
	for (let index = 0; index < nbFaces; index++) {
		uvs.push(faceUV[index].z, useOpenGLOrientationForUV ? 1 - faceUV[index].w : faceUV[index].w);
		uvs.push(faceUV[index].x, useOpenGLOrientationForUV ? 1 - faceUV[index].w : faceUV[index].w);
		uvs.push(faceUV[index].x, useOpenGLOrientationForUV ? 1 - faceUV[index].y : faceUV[index].y);
		uvs.push(faceUV[index].z, useOpenGLOrientationForUV ? 1 - faceUV[index].y : faceUV[index].y);
		if (faceColors) for (let c = 0; c < 4; c++) colors.push(faceColors[index].r, faceColors[index].g, faceColors[index].b, faceColors[index].a);
	}
	VertexData._ComputeSides(sideOrientation, positions, indices, normals, uvs, options.frontUVs, options.backUVs);
	const vertexData = new VertexData();
	vertexData.indices = indices;
	vertexData.positions = positions;
	vertexData.normals = normals;
	vertexData.uvs = uvs;
	if (faceColors) vertexData.colors = sideOrientation === VertexData.DOUBLESIDE ? colors.concat(colors) : colors;
	return vertexData;
}
/**
* Creates a box mesh
* * The parameter `size` sets the size (float) of each box side (default 1)
* * You can set some different box dimensions by using the parameters `width`, `height` and `depth` (all by default have the same value of `size`)
* * You can set different colors and different images to each box side by using the parameters `faceColors` (an array of 6 Color3 elements) and `faceUV` (an array of 6 Vector4 elements)
* * Please read this tutorial : https://doc.babylonjs.com/features/featuresDeepDive/materials/using/texturePerBoxFace
* * You can also set the mesh side orientation with the values : BABYLON.Mesh.FRONTSIDE (default), BABYLON.Mesh.BACKSIDE or BABYLON.Mesh.DOUBLESIDE
* * If you create a double-sided mesh, you can choose what parts of the texture image to crop and stick respectively on the front and the back sides with the parameters `frontUVs` and `backUVs` (Vector4). Detail here : https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#side-orientation
* * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#box
* @param name defines the name of the mesh
* @param options defines the options used to create the mesh
* @param scene defines the hosting scene
* @returns the box mesh
*/
function CreateBox(name, options = {}, scene = null) {
	const box = new Mesh(name, scene);
	options.sideOrientation = Mesh._GetDefaultSideOrientation(options.sideOrientation);
	box._originalBuilderSideOrientation = options.sideOrientation;
	CreateBoxVertexData(options).applyToMesh(box, options.updatable);
	return box;
}
//#endregion
//#region node_modules/@babylonjs/core/Meshes/Builders/cylinderBuilder.pure.js
/** This file must only contain pure code and pure imports */
/**
* Creates the VertexData for a cylinder, cone or prism
* @param options an object used to set the following optional parameters for the box, required but can be empty
* * height sets the height (y direction) of the cylinder, optional, default 2
* * diameterTop sets the diameter of the top of the cone, overwrites diameter,  optional, default diameter
* * diameterBottom sets the diameter of the bottom of the cone, overwrites diameter,  optional, default diameter
* * diameter sets the diameter of the top and bottom of the cone, optional default 1
* * tessellation the number of prism sides, 3 for a triangular prism, optional, default 24
* * `subdivisions` the number of rings along the cylinder height, optional, default 1
* * arc a number from 0 to 1, to create an unclosed cylinder based on the fraction of the circumference given by the arc value, optional, default 1
* * faceColors an array of Color3 elements used to set different colors to the top, rings and bottom respectively
* * faceUV an array of Vector4 elements used to set different images to the top, rings and bottom respectively
* * hasRings when true makes each subdivision independently treated as a face for faceUV and faceColors, optional, default false
* * enclose when true closes an open cylinder by adding extra flat faces between the height axis and vertical edges, think cut cake
* * sideOrientation optional and takes the values : Mesh.FRONTSIDE (default), Mesh.BACKSIDE or Mesh.DOUBLESIDE
* * frontUvs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the front side, optional, default vector4 (0, 0, 1, 1)
* * backUVs only usable when you create a double-sided mesh, used to choose what parts of the texture image to crop and apply on the back side, optional, default vector4 (0, 0, 1, 1)
* @returns the VertexData of the cylinder, cone or prism
*/
function CreateCylinderVertexData(options) {
	const height = options.height || 2;
	let diameterTop = options.diameterTop === 0 ? 0 : options.diameterTop || options.diameter || 1;
	let diameterBottom = options.diameterBottom === 0 ? 0 : options.diameterBottom || options.diameter || 1;
	diameterTop = diameterTop || 1e-5;
	diameterBottom = diameterBottom || 1e-5;
	const tessellation = (options.tessellation || 24) | 0;
	const subdivisions = (options.subdivisions || 1) | 0;
	const hasRings = options.hasRings ? true : false;
	const enclose = options.enclose ? true : false;
	const cap = options.cap === 0 ? 0 : options.cap || Mesh.CAP_ALL;
	const arc = options.arc && (options.arc <= 0 || options.arc > 1) ? 1 : options.arc || 1;
	const sideOrientation = options.sideOrientation === 0 ? 0 : options.sideOrientation || VertexData.DEFAULTSIDE;
	const faceUV = options.faceUV || new Array(3);
	const faceColors = options.faceColors;
	const quadNb = arc !== 1 && enclose ? 2 : 0;
	const ringNb = hasRings ? subdivisions : 1;
	const surfaceNb = 2 + (1 + quadNb) * ringNb;
	let f = 0;
	for (; f < surfaceNb; f++) if (faceColors && faceColors[f] === void 0) faceColors[f] = new Color4(1, 1, 1, 1);
	for (f = 0; f < surfaceNb; f++) if (faceUV && faceUV[f] === void 0) faceUV[f] = new Vector4(0, 0, 1, 1);
	const indices = [];
	const positions = [];
	const normals = [];
	const uvs = [];
	const colors = [];
	const angleStep = Math.PI * 2 * arc / tessellation;
	let angle;
	let h;
	let radius;
	const tan = (diameterBottom - diameterTop) / 2 / height;
	const ringVertex = Vector3.Zero();
	const ringNormal = Vector3.Zero();
	const ringFirstVertex = Vector3.Zero();
	const ringFirstNormal = Vector3.Zero();
	const quadNormal = Vector3.Zero();
	const y = Axis.Y;
	let i;
	let j;
	let r;
	let ringIdx;
	let s = 1;
	let cs = 0;
	let v;
	for (i = 0; i <= subdivisions; i++) {
		h = i / subdivisions;
		radius = (h * (diameterTop - diameterBottom) + diameterBottom) / 2;
		ringIdx = hasRings && i !== 0 && i !== subdivisions ? 2 : 1;
		for (r = 0; r < ringIdx; r++) {
			if (hasRings) s += r;
			if (enclose) s += 2 * r;
			for (j = 0; j <= tessellation; j++) {
				angle = j * angleStep;
				ringVertex.x = Math.cos(-angle) * radius;
				ringVertex.y = -height / 2 + h * height;
				ringVertex.z = Math.sin(-angle) * radius;
				if (diameterTop === 0 && i === subdivisions) {
					ringNormal.x = normals[normals.length - (tessellation + 1) * 3];
					ringNormal.y = normals[normals.length - (tessellation + 1) * 3 + 1];
					ringNormal.z = normals[normals.length - (tessellation + 1) * 3 + 2];
				} else {
					ringNormal.x = ringVertex.x;
					ringNormal.z = ringVertex.z;
					ringNormal.y = Math.sqrt(ringNormal.x * ringNormal.x + ringNormal.z * ringNormal.z) * tan;
					ringNormal.normalize();
				}
				if (j === 0) {
					ringFirstVertex.copyFrom(ringVertex);
					ringFirstNormal.copyFrom(ringNormal);
				}
				positions.push(ringVertex.x, ringVertex.y, ringVertex.z);
				normals.push(ringNormal.x, ringNormal.y, ringNormal.z);
				if (hasRings) v = cs !== s ? faceUV[s].y : faceUV[s].w;
				else v = faceUV[s].y + (faceUV[s].w - faceUV[s].y) * h;
				uvs.push(faceUV[s].x + (faceUV[s].z - faceUV[s].x) * j / tessellation, useOpenGLOrientationForUV ? 1 - v : v);
				if (faceColors) colors.push(faceColors[s].r, faceColors[s].g, faceColors[s].b, faceColors[s].a);
			}
			if (arc !== 1 && enclose) {
				positions.push(ringVertex.x, ringVertex.y, ringVertex.z);
				positions.push(0, ringVertex.y, 0);
				positions.push(0, ringVertex.y, 0);
				positions.push(ringFirstVertex.x, ringFirstVertex.y, ringFirstVertex.z);
				Vector3.CrossToRef(y, ringNormal, quadNormal);
				quadNormal.normalize();
				normals.push(quadNormal.x, quadNormal.y, quadNormal.z, quadNormal.x, quadNormal.y, quadNormal.z);
				Vector3.CrossToRef(ringFirstNormal, y, quadNormal);
				quadNormal.normalize();
				normals.push(quadNormal.x, quadNormal.y, quadNormal.z, quadNormal.x, quadNormal.y, quadNormal.z);
				if (hasRings) v = cs !== s ? faceUV[s + 1].y : faceUV[s + 1].w;
				else v = faceUV[s + 1].y + (faceUV[s + 1].w - faceUV[s + 1].y) * h;
				uvs.push(faceUV[s + 1].x, useOpenGLOrientationForUV ? 1 - v : v);
				uvs.push(faceUV[s + 1].z, useOpenGLOrientationForUV ? 1 - v : v);
				if (hasRings) v = cs !== s ? faceUV[s + 2].y : faceUV[s + 2].w;
				else v = faceUV[s + 2].y + (faceUV[s + 2].w - faceUV[s + 2].y) * h;
				uvs.push(faceUV[s + 2].x, useOpenGLOrientationForUV ? 1 - v : v);
				uvs.push(faceUV[s + 2].z, useOpenGLOrientationForUV ? 1 - v : v);
				if (faceColors) {
					colors.push(faceColors[s + 1].r, faceColors[s + 1].g, faceColors[s + 1].b, faceColors[s + 1].a);
					colors.push(faceColors[s + 1].r, faceColors[s + 1].g, faceColors[s + 1].b, faceColors[s + 1].a);
					colors.push(faceColors[s + 2].r, faceColors[s + 2].g, faceColors[s + 2].b, faceColors[s + 2].a);
					colors.push(faceColors[s + 2].r, faceColors[s + 2].g, faceColors[s + 2].b, faceColors[s + 2].a);
				}
			}
			if (cs !== s) cs = s;
		}
	}
	const e = arc !== 1 && enclose ? tessellation + 4 : tessellation;
	i = 0;
	for (s = 0; s < subdivisions; s++) {
		let i0 = 0;
		let i1 = 0;
		let i2 = 0;
		let i3 = 0;
		for (j = 0; j < tessellation; j++) {
			i0 = i * (e + 1) + j;
			i1 = (i + 1) * (e + 1) + j;
			i2 = i * (e + 1) + (j + 1);
			i3 = (i + 1) * (e + 1) + (j + 1);
			indices.push(i0, i1, i2);
			indices.push(i3, i2, i1);
		}
		if (arc !== 1 && enclose) {
			indices.push(i0 + 2, i1 + 2, i2 + 2);
			indices.push(i3 + 2, i2 + 2, i1 + 2);
			indices.push(i0 + 4, i1 + 4, i2 + 4);
			indices.push(i3 + 4, i2 + 4, i1 + 4);
		}
		i = hasRings ? i + 2 : i + 1;
	}
	const createCylinderCap = (isTop) => {
		const radius = isTop ? diameterTop / 2 : diameterBottom / 2;
		if (radius === 0) return;
		let angle;
		let circleVector;
		let i;
		const u = isTop ? faceUV[surfaceNb - 1] : faceUV[0];
		let c = null;
		if (faceColors) c = isTop ? faceColors[surfaceNb - 1] : faceColors[0];
		const vbase = positions.length / 3;
		const offset = isTop ? height / 2 : -height / 2;
		const center = new Vector3(0, offset, 0);
		positions.push(center.x, center.y, center.z);
		normals.push(0, isTop ? 1 : -1, 0);
		const v = u.y + (u.w - u.y) * .5;
		uvs.push(u.x + (u.z - u.x) * .5, useOpenGLOrientationForUV ? 1 - v : v);
		if (c) colors.push(c.r, c.g, c.b, c.a);
		const textureScale = new Vector2(.5, .5);
		for (i = 0; i <= tessellation; i++) {
			angle = Math.PI * 2 * i * arc / tessellation;
			const cos = Math.cos(-angle);
			const sin = Math.sin(-angle);
			circleVector = new Vector3(cos * radius, offset, sin * radius);
			const textureCoordinate = new Vector2(cos * textureScale.x + .5, sin * textureScale.y + .5);
			positions.push(circleVector.x, circleVector.y, circleVector.z);
			normals.push(0, isTop ? 1 : -1, 0);
			const v = u.y + (u.w - u.y) * textureCoordinate.y;
			uvs.push(u.x + (u.z - u.x) * textureCoordinate.x, useOpenGLOrientationForUV ? 1 - v : v);
			if (c) colors.push(c.r, c.g, c.b, c.a);
		}
		for (i = 0; i < tessellation; i++) if (!isTop) {
			indices.push(vbase);
			indices.push(vbase + (i + 1));
			indices.push(vbase + (i + 2));
		} else {
			indices.push(vbase);
			indices.push(vbase + (i + 2));
			indices.push(vbase + (i + 1));
		}
	};
	if (cap === Mesh.CAP_START || cap === Mesh.CAP_ALL) createCylinderCap(false);
	if (cap === Mesh.CAP_END || cap === Mesh.CAP_ALL) createCylinderCap(true);
	VertexData._ComputeSides(sideOrientation, positions, indices, normals, uvs, options.frontUVs, options.backUVs);
	const vertexData = new VertexData();
	vertexData.indices = indices;
	vertexData.positions = positions;
	vertexData.normals = normals;
	vertexData.uvs = uvs;
	if (faceColors) vertexData.colors = colors;
	return vertexData;
}
/**
* Creates a cylinder or a cone mesh
* * The parameter `height` sets the height size (float) of the cylinder/cone (float, default 2).
* * The parameter `diameter` sets the diameter of the top and bottom cap at once (float, default 1).
* * The parameters `diameterTop` and `diameterBottom` overwrite the parameter `diameter` and set respectively the top cap and bottom cap diameter (floats, default 1). The parameter "diameterBottom" can't be zero.
* * The parameter `tessellation` sets the number of cylinder sides (positive integer, default 24). Set it to 3 to get a prism for instance.
* * The parameter `subdivisions` sets the number of rings along the cylinder height (positive integer, default 1).
* * The parameter `hasRings` (boolean, default false) makes the subdivisions independent from each other, so they become different faces.
* * The parameter `enclose`  (boolean, default false) adds two extra faces per subdivision to a sliced cylinder to close it around its height axis.
* * The parameter `cap` sets the way the cylinder is capped. Possible values : BABYLON.Mesh.NO_CAP, BABYLON.Mesh.CAP_START, BABYLON.Mesh.CAP_END, BABYLON.Mesh.CAP_ALL (default).
* * The parameter `arc` (float, default 1) is the ratio (max 1) to apply to the circumference to slice the cylinder.
* * You can set different colors and different images to each box side by using the parameters `faceColors` (an array of n Color3 elements) and `faceUV` (an array of n Vector4 elements).
* * The value of n is the number of cylinder faces. If the cylinder has only 1 subdivisions, n equals : top face + cylinder surface + bottom face = 3
* * Now, if the cylinder has 5 independent subdivisions (hasRings = true), n equals : top face + 5 stripe surfaces + bottom face = 2 + 5 = 7
* * Finally, if the cylinder has 5 independent subdivisions and is enclose, n equals : top face + 5 x (stripe surface + 2 closing faces) + bottom face = 2 + 5 * 3 = 17
* * Each array (color or UVs) is always ordered the same way : the first element is the bottom cap, the last element is the top cap. The other elements are each a ring surface.
* * If `enclose` is false, a ring surface is one element.
* * If `enclose` is true, a ring surface is 3 successive elements in the array : the tubular surface, then the two closing faces.
* * Example how to set colors and textures on a sliced cylinder : https://www.html5gamedevs.com/topic/17945-creating-a-closed-slice-of-a-cylinder/#comment-106379
* * You can also set the mesh side orientation with the values : BABYLON.Mesh.FRONTSIDE (default), BABYLON.Mesh.BACKSIDE or BABYLON.Mesh.DOUBLESIDE
* * If you create a double-sided mesh, you can choose what parts of the texture image to crop and stick respectively on the front and the back sides with the parameters `frontUVs` and `backUVs` (Vector4). Detail here : https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#side-orientation
* * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created.
* @param name defines the name of the mesh
* @param options defines the options used to create the mesh
* @param scene defines the hosting scene
* @returns the cylinder mesh
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/set#cylinder-or-cone
*/
function CreateCylinder(name, options = {}, scene) {
	const cylinder = new Mesh(name, scene);
	options.sideOrientation = Mesh._GetDefaultSideOrientation(options.sideOrientation);
	cylinder._originalBuilderSideOrientation = options.sideOrientation;
	CreateCylinderVertexData(options).applyToMesh(cylinder, options.updatable);
	return cylinder;
}
//#endregion
//#region node_modules/@babylonjs/loaders/USD/usdCommandProtocol.js
var _PayloadReader_instances;
var _PayloadReader_view;
var _PayloadReader_end;
var _PayloadReader_require;
var Command;
(function(Command) {
	Command[Command["Scene"] = 1] = "Scene";
	Command[Command["Texture"] = 2] = "Texture";
	Command[Command["Material"] = 3] = "Material";
	Command[Command["TransformNode"] = 4] = "TransformNode";
	Command[Command["Skeleton"] = 5] = "Skeleton";
	Command[Command["Geometry"] = 6] = "Geometry";
	Command[Command["Mesh"] = 7] = "Mesh";
	Command[Command["Instance"] = 8] = "Instance";
	Command[Command["Animation"] = 9] = "Animation";
	Command[Command["AnalyticPrimitive"] = 10] = "AnalyticPrimitive";
	Command[Command["ThinInstances"] = 11] = "ThinInstances";
	Command[Command["MorphTarget"] = 12] = "MorphTarget";
})(Command || (Command = {}));
var AnalyticPrimitiveType;
(function(AnalyticPrimitiveType) {
	AnalyticPrimitiveType[AnalyticPrimitiveType["Cube"] = 0] = "Cube";
	AnalyticPrimitiveType[AnalyticPrimitiveType["Sphere"] = 1] = "Sphere";
	AnalyticPrimitiveType[AnalyticPrimitiveType["Cylinder"] = 2] = "Cylinder";
	AnalyticPrimitiveType[AnalyticPrimitiveType["Cone"] = 3] = "Cone";
})(AnalyticPrimitiveType || (AnalyticPrimitiveType = {}));
var PrimitiveAxis;
(function(PrimitiveAxis) {
	PrimitiveAxis[PrimitiveAxis["X"] = 0] = "X";
	PrimitiveAxis[PrimitiveAxis["Y"] = 1] = "Y";
	PrimitiveAxis[PrimitiveAxis["Z"] = 2] = "Z";
})(PrimitiveAxis || (PrimitiveAxis = {}));
var AnimationTarget;
(function(AnimationTarget) {
	AnimationTarget[AnimationTarget["Node"] = 0] = "Node";
	AnimationTarget[AnimationTarget["Bone"] = 1] = "Bone";
	AnimationTarget[AnimationTarget["MorphTarget"] = 2] = "MorphTarget";
})(AnimationTarget || (AnimationTarget = {}));
var AnimationProperty;
(function(AnimationProperty) {
	AnimationProperty[AnimationProperty["Position"] = 0] = "Position";
	AnimationProperty[AnimationProperty["RotationQuaternion"] = 1] = "RotationQuaternion";
	AnimationProperty[AnimationProperty["Scaling"] = 2] = "Scaling";
	AnimationProperty[AnimationProperty["Matrix"] = 3] = "Matrix";
	AnimationProperty[AnimationProperty["Influence"] = 4] = "Influence";
})(AnimationProperty || (AnimationProperty = {}));
var MaterialFlags;
(function(MaterialFlags) {
	MaterialFlags[MaterialFlags["DoubleSided"] = 1] = "DoubleSided";
	MaterialFlags[MaterialFlags["Unlit"] = 2] = "Unlit";
	MaterialFlags[MaterialFlags["AlphaBlend"] = 4] = "AlphaBlend";
})(MaterialFlags || (MaterialFlags = {}));
var TextureOutputChannel;
(function(TextureOutputChannel) {
	TextureOutputChannel[TextureOutputChannel["R"] = 0] = "R";
	TextureOutputChannel[TextureOutputChannel["G"] = 1] = "G";
	TextureOutputChannel[TextureOutputChannel["B"] = 2] = "B";
	TextureOutputChannel[TextureOutputChannel["A"] = 3] = "A";
	TextureOutputChannel[TextureOutputChannel["RGB"] = 4] = "RGB";
})(TextureOutputChannel || (TextureOutputChannel = {}));
var USDTextureColorSpace;
(function(USDTextureColorSpace) {
	USDTextureColorSpace[USDTextureColorSpace["Auto"] = 0] = "Auto";
	USDTextureColorSpace[USDTextureColorSpace["Raw"] = 1] = "Raw";
	USDTextureColorSpace[USDTextureColorSpace["SRGB"] = 2] = "SRGB";
})(USDTextureColorSpace || (USDTextureColorSpace = {}));
var MeshFlags;
(function(MeshFlags) {
	MeshFlags[MeshFlags["DoubleSided"] = 1] = "DoubleSided";
	MeshFlags[MeshFlags["LeftHanded"] = 2] = "LeftHanded";
})(MeshFlags || (MeshFlags = {}));
var GeometryFlags;
(function(GeometryFlags) {
	GeometryFlags[GeometryFlags["Normals"] = 1] = "Normals";
	GeometryFlags[GeometryFlags["Tangents"] = 2] = "Tangents";
	GeometryFlags[GeometryFlags["Uv0"] = 4] = "Uv0";
	GeometryFlags[GeometryFlags["Colors"] = 8] = "Colors";
	GeometryFlags[GeometryFlags["Skin0"] = 16] = "Skin0";
	GeometryFlags[GeometryFlags["Skin1"] = 32] = "Skin1";
})(GeometryFlags || (GeometryFlags = {}));
function expectedPayloadLength(opcode) {
	switch (opcode) {
		case 1: return 12;
		case 2: return 48;
		case 3: return 96;
		case 4:
		case 5: return 20;
		case 6: return 60;
		case 7: return 40;
		case 8: return 16;
		case 9: return 32;
		case 10: return 44;
		case 11: return 12;
		case 12: return 32;
		default: throw new Error(`Unknown OpenUSD Babylon command opcode ${opcode}.`);
	}
}
function readCommands(buffer) {
	const view = new DataView(buffer);
	if (view.byteLength < 16 || view.getUint32(0, true) !== 1111774037) throw new Error("Invalid OpenUSD Babylon command buffer.");
	if (view.getUint16(4, true) !== 5) throw new Error(`Unsupported OpenUSD Babylon protocol ${view.getUint16(4, true)}.`);
	const count = view.getUint32(8, true);
	const commands = [];
	let offset = 16;
	for (let index = 0; index < count; ++index) {
		if (offset + 8 > view.byteLength) throw new Error("Truncated OpenUSD Babylon command header.");
		const opcode = view.getUint16(offset, true);
		const flags = view.getUint16(offset + 2, true);
		const payloadLength = view.getUint32(offset + 4, true);
		const payloadOffset = offset + 8;
		const expectedLength = expectedPayloadLength(opcode);
		if (payloadLength !== expectedLength) throw new Error(`Invalid payload length ${payloadLength} for command ${opcode}; expected ${expectedLength}.`);
		if (payloadOffset + payloadLength > view.byteLength) throw new Error("Truncated OpenUSD Babylon command payload.");
		commands.push({
			opcode,
			flags,
			payloadOffset,
			payloadLength
		});
		offset = payloadOffset + payloadLength;
	}
	if (offset !== view.byteLength) throw new Error("Unexpected trailing data in OpenUSD Babylon command buffer.");
	return commands;
}
var PayloadReader = class {
	constructor(buffer, offset, length) {
		_PayloadReader_instances.add(this);
		_PayloadReader_view.set(this, void 0);
		_PayloadReader_end.set(this, void 0);
		__classPrivateFieldSet(this, _PayloadReader_view, new DataView(buffer), "f");
		this.offset = offset;
		__classPrivateFieldSet(this, _PayloadReader_end, offset + length, "f");
	}
	u32() {
		__classPrivateFieldGet(this, _PayloadReader_instances, "m", _PayloadReader_require).call(this, 4);
		const value = __classPrivateFieldGet(this, _PayloadReader_view, "f").getUint32(this.offset, true);
		this.offset += 4;
		return value;
	}
	f32() {
		__classPrivateFieldGet(this, _PayloadReader_instances, "m", _PayloadReader_require).call(this, 4);
		const value = __classPrivateFieldGet(this, _PayloadReader_view, "f").getFloat32(this.offset, true);
		this.offset += 4;
		return value;
	}
};
_PayloadReader_view = /* @__PURE__ */ new WeakMap(), _PayloadReader_end = /* @__PURE__ */ new WeakMap(), _PayloadReader_instances = /* @__PURE__ */ new WeakSet(), _PayloadReader_require = function _PayloadReader_require(byteLength) {
	if (this.offset + byteLength > __classPrivateFieldGet(this, _PayloadReader_end, "f")) throw new Error("OpenUSD Babylon command payload read exceeded its bounds.");
};
//#endregion
//#region node_modules/@babylonjs/loaders/USD/usdSceneMaterializer.js
var DirectAssetContainer = class extends AbstractAssetContainer {
	dispose() {
		for (const animationGroup of this.animationGroups.splice(0)) animationGroup.dispose();
		for (const mesh of this.meshes.splice(0)) mesh.dispose();
		for (const manager of this.morphTargetManagers.splice(0)) manager.dispose();
		for (const skeleton of this.skeletons.splice(0)) skeleton.dispose();
		for (const multiMaterial of this.multiMaterials.splice(0)) multiMaterial.dispose();
		for (const material of this.materials.splice(0)) material.dispose();
		for (const geometry of this.geometries.splice(0)) geometry.dispose();
		for (const transformNode of this.transformNodes.splice(0)) transformNode.dispose();
		for (const texture of this.textures.splice(0)) texture.dispose();
		this.rootNodes.length = 0;
	}
};
var decoder = new TextDecoder();
var NODE_MATRIX_PROPERTY = "__babylonUsdLocalMatrix";
function assertRange(data, offset, count, bytesPerElement, label) {
	if (!Number.isInteger(offset) || !Number.isInteger(count) || offset < 0 || count < 0 || offset % Math.min(bytesPerElement, 4) !== 0 || count > Math.floor((data.byteLength - offset) / bytesPerElement)) throw new Error(`Invalid ${label} range in OpenUSD Babylon data buffer.`);
}
function stringAt(data, offset, length) {
	assertRange(data, offset, length, 1, "string");
	return decoder.decode(new Uint8Array(data, offset, length));
}
function matrixAt(data, offset) {
	assertRange(data, offset, 16, 4, "matrix");
	const values = new Float32Array(data, offset, 16);
	return Matrix.FromValues(values[0], values[1], values[2], values[3], values[4], values[5], values[6], values[7], values[8], values[9], values[10], values[11], values[12], values[13], values[14], values[15]);
}
function mimeType(value) {
	switch (value) {
		case 2: return "image/jpeg";
		case 3: return "image/bmp";
		case 4: return "image/webp";
		default: return "image/png";
	}
}
function wrapMode(value) {
	switch (value) {
		case 0: return Texture.CLAMP_ADDRESSMODE;
		case 1: return Texture.WRAP_ADDRESSMODE;
		case 2: return Texture.MIRROR_ADDRESSMODE;
		default: throw new Error(`Invalid texture wrap mode ${value}.`);
	}
}
async function awaitAbortableAsync(promise, signal) {
	if (!signal) return await promise;
	let onAbort;
	const aborted = new Promise((_resolve, reject) => {
		onAbort = () => reject(signal.reason instanceof Error ? signal.reason : /* @__PURE__ */ new Error("USD materialization was aborted."));
		signal.addEventListener("abort", onAbort, { once: true });
		if (signal.aborted) onAbort();
	});
	try {
		return await Promise.race([promise, aborted]);
	} finally {
		if (onAbort) signal.removeEventListener("abort", onAbort);
	}
}
async function materializeCommandBuffers(scene, commandBuffer, dataBuffer, addToScene, signal) {
	signal?.throwIfAborted();
	const started = performance.now();
	const commands = readCommands(commandBuffer);
	const container = addToScene ? new DirectAssetContainer() : new AssetContainer(scene);
	const nodes = /* @__PURE__ */ new Map();
	const pendingParents = [];
	const textures = /* @__PURE__ */ new Map();
	const materials = /* @__PURE__ */ new Map();
	const doubleSidedMaterials = /* @__PURE__ */ new Map();
	const skeletons = /* @__PURE__ */ new Map();
	const bones = /* @__PURE__ */ new Map();
	const geometries = /* @__PURE__ */ new Map();
	const meshes = /* @__PURE__ */ new Map();
	const morphTargetManagers = /* @__PURE__ */ new Map();
	const morphTargets = /* @__PURE__ */ new Map();
	const classicInstanceSources = /* @__PURE__ */ new Set();
	const thinInstanceSources = /* @__PURE__ */ new Set();
	const animationGroups = /* @__PURE__ */ new Map();
	const textureLoads = [];
	const textureUrls = /* @__PURE__ */ new Set();
	const materialTextureBindings = [];
	const processedTextures = /* @__PURE__ */ new Map();
	const assetContainer = container instanceof AssetContainer ? container : void 0;
	let root;
	let timeCodesPerSecond = 24;
	let rollingBack = false;
	const caps = scene.getEngine().getCaps();
	const processedTextureType = caps.textureHalfFloatRender && caps.textureHalfFloatLinearFiltering ? Constants.TEXTURETYPE_HALF_FLOAT : caps.textureFloatRender && caps.textureFloatLinearFiltering ? Constants.TEXTURETYPE_FLOAT : Constants.TEXTURETYPE_UNSIGNED_BYTE;
	const trackAsset = (assets, asset) => {
		assets.push(asset);
		if (assetContainer) asset._parentContainer = assetContainer;
	};
	const applyMeshOrientation = (mesh, flags) => {
		const sourceIsRightHanded = !(flags & 2);
		mesh.sideOrientation = scene.useRightHandedSystem === sourceIsRightHanded ? Material.CounterClockWiseSideOrientation : Material.ClockWiseSideOrientation;
	};
	const materialForMesh = (id, doubleSided) => {
		const material = materials.get(id);
		if (!material || !doubleSided || !material.backFaceCulling) return material ?? null;
		let variant = doubleSidedMaterials.get(id);
		if (!variant) {
			variant = material.clone(`${material.name} (double-sided)`);
			trackAsset(container.materials, variant);
			variant.backFaceCulling = false;
			variant.twoSidedLighting = true;
			doubleSidedMaterials.set(id, variant);
		}
		return variant;
	};
	const binding = (textureId, channel, label) => {
		if (textureId === 4294967295) {
			if (channel !== 4294967295) throw new Error(`USD ${label} binding has a channel without a texture.`);
			return;
		}
		const descriptor = textures.get(textureId);
		if (!descriptor) throw new Error(`USD ${label} binding references missing texture ${textureId}.`);
		if (channel < 0 || channel > 4) throw new Error(`USD ${label} binding has invalid output channel ${channel}.`);
		return {
			descriptor,
			channel
		};
	};
	const channelIndex = (channel) => {
		if (channel === 4) throw new Error("A scalar USD texture binding cannot use the RGB output.");
		return channel;
	};
	const processorChannel = (channel) => {
		switch (channel) {
			case 0: return TextureChannel.R;
			case 1: return TextureChannel.G;
			case 2: return TextureChannel.B;
			case 3: return TextureChannel.A;
			default: return TextureChannel.RGBA;
		}
	};
	const processorColorSpace = (descriptor) => descriptor.sourceColorSpace === 1 ? TextureColorSpace.Linear : TextureColorSpace.SRGB;
	const scalarTextureIsLinear = (binding) => binding.descriptor.sourceColorSpace === 1;
	const valueTransformIs = (descriptor, scale, bias) => scale.every((value, index) => descriptor.scale[index] === value) && bias.every((value, index) => descriptor.bias[index] === value);
	const trackProcessedTexture = (texture) => {
		trackAsset(container.textures, texture);
		return texture;
	};
	const processTextureAsync = async (name, binding, scale, bias, channel = binding.channel, preserveRange = false) => {
		const source = binding.descriptor;
		const size = source.texture.getSize();
		const supportsMipMaps = !scene.getEngine().needPOTTextures || (size.width & size.width - 1) === 0 && (size.height & size.height - 1) === 0;
		const outputOptions = {
			textureType: preserveRange ? processedTextureType : Constants.TEXTURETYPE_UNSIGNED_BYTE,
			samplingMode: supportsMipMaps ? Constants.TEXTURE_TRILINEAR_SAMPLINGMODE : Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
			generateMipMaps: supportsMipMaps
		};
		if (preserveRange && processedTextureType === Constants.TEXTURETYPE_UNSIGNED_BYTE && scale.slice(0, 3).some((value, index) => Math.min(bias[index], bias[index] + value) < 0)) throw new Error(`USD texture processing for '${name}' requires a floating-point render target to preserve signed values.`);
		const key = `${source.id}:${channel}:${scale.join(",")}:${bias.join(",")}:${preserveRange}`;
		const cached = processedTextures.get(key);
		if (cached) return await cached;
		const processing = (async () => {
			const a = new Color4(bias[0], bias[1], bias[2], bias[3]);
			const b = new Color4(bias[0] + scale[0], bias[1] + scale[1], bias[2] + scale[2], bias[3] + scale[3]);
			const previousBlockEntityCollection = scene._blockEntityCollection;
			scene._blockEntityCollection = true;
			let processingPromise;
			try {
				processingPromise = LerpTexturesAsync(name, CreateFactorOperand(a), CreateFactorOperand(b), CreateTextureOperand(source.texture, processorChannel(channel), processorColorSpace(source)), scene, TextureColorSpace.Linear, void 0, outputOptions);
			} finally {
				scene._blockEntityCollection = previousBlockEntityCollection;
			}
			const processed = await processingPromise;
			if (!processed.texture) throw new Error(`USD texture processing for '${name}' did not produce a texture.`);
			if (rollingBack || signal?.aborted) {
				processed.dispose?.();
				if (signal?.aborted) signal.throwIfAborted();
				throw new Error("USD materialization was rolled back.");
			}
			if (!assetContainer) scene.addTexture(processed.texture);
			const texture = trackProcessedTexture(processed.texture);
			texture.gammaSpace = false;
			const transformedTexture = texture;
			transformedTexture.uRotationCenter = source.texture.uRotationCenter;
			transformedTexture.vRotationCenter = source.texture.vRotationCenter;
			transformedTexture.wRotationCenter = source.texture.wRotationCenter;
			transformedTexture.homogeneousRotationInUVTransform = source.texture.homogeneousRotationInUVTransform;
			return texture;
		})();
		processedTextures.set(key, processing);
		try {
			return await processing;
		} catch (error) {
			processedTextures.delete(key);
			throw error;
		}
	};
	const processScalarTextureAsync = async (name, binding) => {
		const index = channelIndex(binding.channel);
		const scale = binding.descriptor.scale[index];
		const bias = binding.descriptor.bias[index];
		return await processTextureAsync(name, binding, [
			scale,
			scale,
			scale,
			1
		], [
			bias,
			bias,
			bias,
			0
		], binding.channel);
	};
	const applyMaterialTextureBindingsAsync = async (bindings) => {
		const { material, normalScale, base, opacity, normal, metallic, roughness, occlusion, emissive } = bindings;
		if (base) {
			if (base.channel !== 4) throw new Error("A USD base-color texture must use the RGB output.");
			material.albedoColor = Color3.White();
			material.albedoTexture = valueTransformIs(base.descriptor, [
				1,
				1,
				1,
				1
			], [
				0,
				0,
				0,
				0
			]) ? base.descriptor.texture : await processTextureAsync(`${material.name} base color`, base, base.descriptor.scale, base.descriptor.bias);
		}
		if (emissive) {
			if (emissive.channel !== 4) throw new Error("A USD emissive texture must use the RGB output.");
			const descriptor = emissive.descriptor;
			if (descriptor.bias.slice(0, 3).every((value) => value === 0)) {
				material.emissiveColor = new Color3(descriptor.scale[0], descriptor.scale[1], descriptor.scale[2]);
				material.emissiveTexture = descriptor.texture;
			} else {
				const factors = Array.from({ length: 3 }, (_, index) => Math.max(1, Math.abs(descriptor.bias[index]), Math.abs(descriptor.bias[index] + descriptor.scale[index])));
				const scale = descriptor.scale.map((value, index) => index < 3 ? value / factors[index] : value);
				const bias = descriptor.bias.map((value, index) => index < 3 ? value / factors[index] : value);
				material.emissiveColor = new Color3(factors[0], factors[1], factors[2]);
				material.emissiveTexture = await processTextureAsync(`${material.name} emissive`, emissive, scale, bias, emissive.channel, true);
			}
		}
		if (normal) {
			if (normal.channel !== 4) throw new Error("A USD normal texture must use the RGB output.");
			if (normal.descriptor.sourceColorSpace === 1 && valueTransformIs(normal.descriptor, [
				2,
				2,
				2,
				1
			], [
				-1,
				-1,
				-1,
				0
			])) material.bumpTexture = normal.descriptor.texture;
			else {
				const scale = Array.from(normal.descriptor.scale, (value) => value * .5);
				const bias = Array.from(normal.descriptor.bias, (value, index) => index < 3 ? (value + 1) * .5 : value);
				material.bumpTexture = await processTextureAsync(`${material.name} normal`, normal, scale, bias);
			}
			material.bumpTexture.gammaSpace = false;
			material.bumpTexture.level = normalScale;
		}
		const packedMetallicRoughness = metallic && roughness && metallic.descriptor === roughness.descriptor && (metallic.channel === 0 || metallic.channel === 2) && (roughness.channel === 1 || roughness.channel === 3) && scalarTextureIsLinear(metallic) && metallic.descriptor.bias[channelIndex(metallic.channel)] === 0 && roughness.descriptor.bias[channelIndex(roughness.channel)] === 0;
		let packedOcclusion = false;
		if (packedMetallicRoughness) {
			const descriptor = metallic.descriptor;
			material.metallicTexture = descriptor.texture;
			material.metallic = (material.metallic ?? 1) * descriptor.scale[channelIndex(metallic.channel)];
			material.roughness = (material.roughness ?? 1) * descriptor.scale[channelIndex(roughness.channel)];
			material.useRoughnessFromMetallicTextureAlpha = roughness.channel === 3;
			material.useRoughnessFromMetallicTextureGreen = roughness.channel === 1;
			material.useMetallnessFromMetallicTextureBlue = metallic.channel === 2;
			packedOcclusion = occlusion?.descriptor === descriptor && occlusion.channel === 0 && descriptor.scale[0] === 1 && descriptor.bias[0] === 0;
			material.useAmbientOcclusionFromMetallicTextureRed = packedOcclusion;
		} else {
			if (metallic) {
				const index = channelIndex(metallic.channel);
				const direct = scalarTextureIsLinear(metallic) && (metallic.channel === 0 || metallic.channel === 2) && metallic.descriptor.bias[index] === 0;
				material.metallicTexture = direct ? metallic.descriptor.texture : await processScalarTextureAsync(`${material.name} metallic`, metallic);
				material.useRoughnessFromMetallicTextureAlpha = false;
				material.useRoughnessFromMetallicTextureGreen = false;
				material.useMetallnessFromMetallicTextureBlue = direct && metallic.channel === 2;
				material.metallic = direct ? (material.metallic ?? 1) * metallic.descriptor.scale[index] : 1;
			}
			if (roughness) {
				const index = channelIndex(roughness.channel);
				const direct = scalarTextureIsLinear(roughness) && roughness.channel === 0 && roughness.descriptor.bias[index] === 0;
				material.microSurfaceTexture = direct ? roughness.descriptor.texture : await processScalarTextureAsync(`${material.name} roughness`, roughness);
				material.microSurfaceTexture.gammaSpace = direct ? roughness.descriptor.texture.gammaSpace : false;
				material.roughness = direct ? (material.roughness ?? 1) * roughness.descriptor.scale[index] : 1;
			}
		}
		if (occlusion && !packedOcclusion) {
			const index = channelIndex(occlusion.channel);
			material.ambientTexture = scalarTextureIsLinear(occlusion) && occlusion.channel === 0 && occlusion.descriptor.scale[index] === 1 && occlusion.descriptor.bias[index] === 0 ? occlusion.descriptor.texture : await processScalarTextureAsync(`${material.name} occlusion`, occlusion);
			material.useAmbientInGrayScale = true;
		}
		if (opacity) {
			if (base && material.albedoTexture && opacity.descriptor === base.descriptor && opacity.channel === 3 && opacity.descriptor.scale[3] === 1 && opacity.descriptor.bias[3] === 0) {
				material.albedoTexture.hasAlpha = true;
				material.useAlphaFromAlbedoTexture = true;
			} else {
				const direct = opacity.channel === 3 && opacity.descriptor.scale[3] === 1 && opacity.descriptor.bias[3] === 0;
				material.opacityTexture = direct ? opacity.descriptor.texture : await processScalarTextureAsync(`${material.name} opacity`, opacity);
				material.opacityTexture.gammaSpace = direct ? opacity.descriptor.texture.gammaSpace : false;
				material.opacityTexture.getAlphaFromRGB = !direct;
			}
		}
		const doubleSidedVariant = doubleSidedMaterials.get(bindings.id);
		if (doubleSidedVariant) {
			doubleSidedVariant.albedoColor.copyFrom(material.albedoColor);
			doubleSidedVariant.albedoTexture = material.albedoTexture;
			doubleSidedVariant.emissiveColor.copyFrom(material.emissiveColor);
			doubleSidedVariant.emissiveTexture = material.emissiveTexture;
			doubleSidedVariant.bumpTexture = material.bumpTexture;
			doubleSidedVariant.metallic = material.metallic;
			doubleSidedVariant.roughness = material.roughness;
			doubleSidedVariant.metallicTexture = material.metallicTexture;
			doubleSidedVariant.microSurfaceTexture = material.microSurfaceTexture;
			doubleSidedVariant.ambientTexture = material.ambientTexture;
			doubleSidedVariant.opacityTexture = material.opacityTexture;
			doubleSidedVariant.alpha = material.alpha;
			doubleSidedVariant.useAlphaFromAlbedoTexture = material.useAlphaFromAlbedoTexture;
			doubleSidedVariant.useRoughnessFromMetallicTextureAlpha = material.useRoughnessFromMetallicTextureAlpha;
			doubleSidedVariant.useRoughnessFromMetallicTextureGreen = material.useRoughnessFromMetallicTextureGreen;
			doubleSidedVariant.useMetallnessFromMetallicTextureBlue = material.useMetallnessFromMetallicTextureBlue;
			doubleSidedVariant.useAmbientOcclusionFromMetallicTextureRed = material.useAmbientOcclusionFromMetallicTextureRed;
			doubleSidedVariant.useAmbientInGrayScale = material.useAmbientInGrayScale;
		}
	};
	try {
		const previousBlockEntityCollection = scene._blockEntityCollection;
		if (!addToScene) scene._blockEntityCollection = true;
		try {
			for (const command of commands) {
				const payload = new PayloadReader(commandBuffer, command.payloadOffset, command.payloadLength);
				switch (command.opcode) {
					case 1: {
						const zUp = payload.u32() === 1;
						const metersPerUnit = payload.f32();
						timeCodesPerSecond = payload.f32() || 24;
						root = new TransformNode("USD Root", scene);
						trackAsset(container.transformNodes, root);
						container.rootNodes.push(root);
						root.rotationQuaternion = zUp ? Quaternion.FromArray([
							-.7071068,
							0,
							0,
							.7071068
						]) : Quaternion.Identity();
						root.scaling.copyFrom(scene.useRightHandedSystem ? new Vector3(metersPerUnit, metersPerUnit, metersPerUnit) : zUp ? new Vector3(metersPerUnit, -metersPerUnit, metersPerUnit) : new Vector3(metersPerUnit, metersPerUnit, -metersPerUnit));
						break;
					}
					case 2: {
						const id = payload.u32();
						if (textures.has(id)) throw new Error(`Duplicate USD texture ${id}.`);
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const mime = mimeType(payload.u32());
						const imageOffset = payload.u32();
						const imageLength = payload.u32();
						const coordinatesIndex = payload.u32();
						const transformOffset = payload.u32();
						const wrapU = payload.u32();
						const wrapV = payload.u32();
						const sourceColorSpace = payload.u32();
						const valueTransformOffset = payload.u32();
						assertRange(dataBuffer, transformOffset, 5, 4, "texture transform");
						assertRange(dataBuffer, valueTransformOffset, 8, 4, "texture value transform");
						assertRange(dataBuffer, imageOffset, imageLength, 1, "texture image");
						if (sourceColorSpace < 0 || sourceColorSpace > 2) throw new Error(`Invalid USD texture color space ${sourceColorSpace}.`);
						const transform = new Float32Array(dataBuffer, transformOffset, 5);
						const valueTransform = new Float32Array(dataBuffer, valueTransformOffset, 8);
						if (![...transform, ...valueTransform].every(Number.isFinite)) throw new Error(`USD texture ${id} has a non-finite transform.`);
						const bytes = new Uint8Array(dataBuffer, imageOffset, imageLength);
						const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
						textureUrls.add(url);
						let resolveLoad;
						let rejectLoad;
						const loaded = new Promise((resolve, reject) => {
							resolveLoad = resolve;
							rejectLoad = reject;
						});
						textureLoads.push(loaded);
						const texture = new Texture(url, scene, false, false, Texture.TRILINEAR_SAMPLINGMODE, resolveLoad, (message, exception) => {
							URL.revokeObjectURL(url);
							rejectLoad(exception instanceof Error ? exception : new Error(message || `Could not load texture '${url}'.`));
						});
						trackAsset(container.textures, texture);
						texture.onDisposeObservable.addOnce(() => URL.revokeObjectURL(url));
						texture.name = stringAt(dataBuffer, nameOffset, nameLength);
						texture.coordinatesIndex = coordinatesIndex;
						texture.uScale = transform[0];
						texture.vScale = transform[1];
						texture.uRotationCenter = 0;
						texture.vRotationCenter = 0;
						texture.uOffset = transform[2] - transform[1] * Math.sin(transform[4]);
						texture.vOffset = 1 - transform[1] * Math.cos(transform[4]) - transform[3];
						texture.wAng = -transform[4];
						texture.wrapU = wrapMode(wrapU);
						texture.wrapV = wrapMode(wrapV);
						texture.gammaSpace = sourceColorSpace !== 1;
						textures.set(id, {
							id,
							texture,
							sourceColorSpace,
							scale: valueTransform.subarray(0, 4),
							bias: valueTransform.subarray(4, 8)
						});
						break;
					}
					case 3: {
						const id = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const baseOffset = payload.u32();
						const emissiveOffset = payload.u32();
						const metallic = payload.f32();
						const roughness = payload.f32();
						const normalScale = payload.f32();
						const alphaCutoff = payload.f32();
						const flags = payload.u32();
						const textureIds = Array.from({ length: 7 }, () => payload.u32());
						const textureChannels = Array.from({ length: 7 }, () => payload.u32());
						assertRange(dataBuffer, baseOffset, 4, 4, "material base color");
						assertRange(dataBuffer, emissiveOffset, 3, 4, "material emissive color");
						const base = new Float32Array(dataBuffer, baseOffset, 4);
						const emissive = new Float32Array(dataBuffer, emissiveOffset, 3);
						const material = new PBRMaterial(stringAt(dataBuffer, nameOffset, nameLength), scene);
						trackAsset(container.materials, material);
						material.id = `usd-material-${id}`;
						material.albedoColor = new Color3(base[0], base[1], base[2]);
						material.alpha = base[3];
						material.metallic = metallic;
						material.roughness = roughness;
						material.emissiveColor = new Color3(emissive[0], emissive[1], emissive[2]);
						const doubleSided = Boolean(flags & 1);
						material.backFaceCulling = !doubleSided;
						material.twoSidedLighting = doubleSided;
						material.unlit = Boolean(flags & 2);
						if (flags & 4) material.transparencyMode = 2;
						if (alphaCutoff > 0) {
							material.transparencyMode = 1;
							material.alphaCutOff = alphaCutoff;
						}
						materialTextureBindings.push({
							id,
							material,
							normalScale,
							base: binding(textureIds[0], textureChannels[0], "base-color texture"),
							opacity: binding(textureIds[1], textureChannels[1], "opacity texture"),
							normal: binding(textureIds[2], textureChannels[2], "normal texture"),
							metallic: binding(textureIds[3], textureChannels[3], "metallic texture"),
							roughness: binding(textureIds[4], textureChannels[4], "roughness texture"),
							occlusion: binding(textureIds[5], textureChannels[5], "occlusion texture"),
							emissive: binding(textureIds[6], textureChannels[6], "emissive texture")
						});
						materials.set(id, material);
						break;
					}
					case 4: {
						const id = payload.u32();
						const parentId = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const matrixOffset = payload.u32();
						const node = new TransformNode(stringAt(dataBuffer, nameOffset, nameLength), scene);
						trackAsset(container.transformNodes, node);
						node.setPreTransformMatrix(matrixAt(dataBuffer, matrixOffset));
						Object.defineProperty(node, NODE_MATRIX_PROPERTY, {
							configurable: true,
							get: () => node.getPivotMatrix(),
							set: (matrix) => node.setPreTransformMatrix(matrix)
						});
						nodes.set(id, node);
						if (parentId === 4294967295) node.parent = root ?? null;
						else pendingParents.push({
							node,
							parentId
						});
						break;
					}
					case 5: {
						const id = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const jointCount = payload.u32();
						const jointsOffset = payload.u32();
						const skeleton = new Skeleton(stringAt(dataBuffer, nameOffset, nameLength), `usd-skeleton-${id}`, scene);
						trackAsset(container.skeletons, skeleton);
						const jointView = new DataView(dataBuffer);
						assertRange(dataBuffer, jointsOffset, jointCount * 6, 4, "skeleton joints");
						const created = [];
						for (let index = 0; index < jointCount; ++index) {
							const offset = jointsOffset + index * 24;
							const parentIndex = jointView.getUint32(offset, true);
							const boneId = jointView.getUint32(offset + 4, true);
							const jointNameOffset = jointView.getUint32(offset + 8, true);
							const jointNameLength = jointView.getUint32(offset + 12, true);
							const restMatrixOffset = jointView.getUint32(offset + 16, true);
							const bindMatrixOffset = jointView.getUint32(offset + 20, true);
							if (parentIndex !== 4294967295 && parentIndex >= index) throw new Error(`Skeleton ${id} has an invalid parent joint index.`);
							const bone = new Bone(stringAt(dataBuffer, jointNameOffset, jointNameLength), skeleton, parentIndex === 4294967295 ? null : created[parentIndex], matrixAt(dataBuffer, restMatrixOffset), matrixAt(dataBuffer, restMatrixOffset), matrixAt(dataBuffer, bindMatrixOffset), index);
							created.push(bone);
							bones.set(boneId, bone);
						}
						skeletons.set(id, skeleton);
						break;
					}
					case 6: {
						const id = payload.u32();
						geometries.set(id, {
							vertexCount: payload.u32(),
							indexCount: payload.u32(),
							flags: payload.u32(),
							positions: payload.u32(),
							normals: payload.u32(),
							tangents: payload.u32(),
							uv0: payload.u32(),
							colors: payload.u32(),
							joints0: payload.u32(),
							weights0: payload.u32(),
							joints1: payload.u32(),
							weights1: payload.u32(),
							indices: payload.u32(),
							influences: payload.u32()
						});
						break;
					}
					case 7: {
						const id = payload.u32();
						const nodeId = payload.u32();
						const geometryId = payload.u32();
						const materialId = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const flags = payload.u32();
						const skeletonId = payload.u32();
						const submeshesOffset = payload.u32();
						const submeshCount = payload.u32();
						const descriptor = geometries.get(geometryId);
						if (!descriptor) throw new Error(`Mesh ${id} references missing geometry ${geometryId}.`);
						const mesh = new Mesh(stringAt(dataBuffer, nameOffset, nameLength), scene);
						trackAsset(container.meshes, mesh);
						applyMeshOrientation(mesh, flags);
						mesh.parent = nodes.get(nodeId) ?? root ?? null;
						const vertexData = new VertexData();
						assertRange(dataBuffer, descriptor.positions, descriptor.vertexCount * 3, 4, "positions");
						vertexData.positions = new Float32Array(dataBuffer, descriptor.positions, descriptor.vertexCount * 3);
						if (descriptor.flags & 1) {
							assertRange(dataBuffer, descriptor.normals, descriptor.vertexCount * 3, 4, "normals");
							vertexData.normals = new Float32Array(dataBuffer, descriptor.normals, descriptor.vertexCount * 3);
						}
						if (descriptor.flags & 2) {
							assertRange(dataBuffer, descriptor.tangents, descriptor.vertexCount * 4, 4, "tangents");
							vertexData.tangents = new Float32Array(dataBuffer, descriptor.tangents, descriptor.vertexCount * 4);
						}
						if (descriptor.flags & 4) {
							assertRange(dataBuffer, descriptor.uv0, descriptor.vertexCount * 2, 4, "texture coordinates");
							vertexData.uvs = new Float32Array(dataBuffer, descriptor.uv0, descriptor.vertexCount * 2);
						}
						if (descriptor.flags & 8) {
							assertRange(dataBuffer, descriptor.colors, descriptor.vertexCount * 4, 4, "vertex colors");
							vertexData.colors = new Float32Array(dataBuffer, descriptor.colors, descriptor.vertexCount * 4);
						}
						if (descriptor.flags & 16) {
							assertRange(dataBuffer, descriptor.joints0, descriptor.vertexCount * 4, 2, "joint indices");
							assertRange(dataBuffer, descriptor.weights0, descriptor.vertexCount * 4, 4, "joint weights");
							vertexData.matricesIndices = Float32Array.from(new Uint16Array(dataBuffer, descriptor.joints0, descriptor.vertexCount * 4));
							vertexData.matricesWeights = new Float32Array(dataBuffer, descriptor.weights0, descriptor.vertexCount * 4);
						}
						if (descriptor.flags & 32) {
							assertRange(dataBuffer, descriptor.joints1, descriptor.vertexCount * 4, 2, "extra joint indices");
							assertRange(dataBuffer, descriptor.weights1, descriptor.vertexCount * 4, 4, "extra joint weights");
							vertexData.matricesIndicesExtra = Float32Array.from(new Uint16Array(dataBuffer, descriptor.joints1, descriptor.vertexCount * 4));
							vertexData.matricesWeightsExtra = new Float32Array(dataBuffer, descriptor.weights1, descriptor.vertexCount * 4);
						}
						assertRange(dataBuffer, descriptor.indices, descriptor.indexCount, 4, "indices");
						vertexData.indices = new Uint32Array(dataBuffer, descriptor.indices, descriptor.indexCount);
						vertexData.applyToMesh(mesh, true);
						if (mesh.geometry) trackAsset(container.geometries, mesh.geometry);
						mesh.numBoneInfluencers = Math.min(descriptor.influences, 8);
						if (skeletonId !== 4294967295) mesh.skeleton = skeletons.get(skeletonId) ?? null;
						const submeshView = new DataView(dataBuffer);
						assertRange(dataBuffer, submeshesOffset, submeshCount * 5, 4, "submeshes");
						const doubleSided = Boolean(flags & 1);
						if (submeshCount === 1 && materialId !== 4294967295) mesh.material = materialForMesh(materialId, doubleSided);
						else {
							const multi = new MultiMaterial(`${mesh.name} materials`, scene);
							trackAsset(container.multiMaterials, multi);
							for (let index = 0; index < submeshCount; ++index) {
								const offset = submeshesOffset + index * 20;
								multi.subMaterials.push(materialForMesh(submeshView.getUint32(offset, true), doubleSided));
							}
							mesh.material = multi;
						}
						mesh.releaseSubMeshes();
						for (let index = 0; index < submeshCount; ++index) {
							const offset = submeshesOffset + index * 20;
							new SubMesh(index, submeshView.getUint32(offset + 12, true), submeshView.getUint32(offset + 16, true), submeshView.getUint32(offset + 4, true), submeshView.getUint32(offset + 8, true), mesh);
						}
						meshes.set(id, mesh);
						break;
					}
					case 12: {
						const id = payload.u32();
						const meshId = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const vertexCount = payload.u32();
						const positionsOffset = payload.u32();
						const normalsOffset = payload.u32();
						const influence = payload.f32();
						const mesh = meshes.get(meshId);
						if (!mesh) throw new Error(`Morph target references missing mesh ${meshId}.`);
						if (morphTargets.has(id) || vertexCount !== mesh.getTotalVertices() || !Number.isFinite(influence)) throw new Error(`Morph target ${id} has invalid metadata.`);
						assertRange(dataBuffer, positionsOffset, vertexCount * 3, 4, "morph target positions");
						let manager = morphTargetManagers.get(meshId);
						if (!manager) {
							manager = new MorphTargetManager(scene, mesh.name);
							manager.areUpdatesFrozen = true;
							trackAsset(container.morphTargetManagers, manager);
							morphTargetManagers.set(meshId, manager);
						}
						const target = new MorphTarget(stringAt(dataBuffer, nameOffset, nameLength), influence, scene, manager);
						target.id = `usd-morph-target-${id}`;
						target.setPositions(new Float32Array(dataBuffer, positionsOffset, vertexCount * 3));
						if (normalsOffset !== 4294967295) {
							assertRange(dataBuffer, normalsOffset, vertexCount * 3, 4, "morph target normals");
							target.setNormals(new Float32Array(dataBuffer, normalsOffset, vertexCount * 3));
						}
						manager.addTarget(target);
						morphTargets.set(id, target);
						break;
					}
					case 10: {
						const id = payload.u32();
						const nodeId = payload.u32();
						const type = payload.u32();
						const materialId = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const flags = payload.u32();
						const axis = payload.u32();
						const sizeOrRadius = payload.f32();
						const height = payload.f32();
						const tessellation = payload.u32();
						const name = stringAt(dataBuffer, nameOffset, nameLength);
						if (!Number.isFinite(sizeOrRadius) || sizeOrRadius <= 0) throw new Error(`Analytic primitive ${id} has an invalid size or radius.`);
						if ((type === 2 || type === 3) && (!Number.isFinite(height) || height <= 0)) throw new Error(`Analytic primitive ${id} has an invalid height.`);
						if (type !== 0 && (!Number.isInteger(tessellation) || tessellation < 3 || tessellation > 512)) throw new Error(`Analytic primitive ${id} has invalid tessellation.`);
						let mesh;
						switch (type) {
							case 0:
								mesh = CreateBox(name, { size: sizeOrRadius }, scene);
								break;
							case 1:
								mesh = CreateSphere(name, {
									diameter: sizeOrRadius * 2,
									segments: tessellation
								}, scene);
								break;
							case 2:
							case 3:
								mesh = CreateCylinder(name, {
									height,
									diameterTop: type === 3 ? 0 : sizeOrRadius * 2,
									diameterBottom: sizeOrRadius * 2,
									tessellation
								}, scene);
								break;
							default: throw new Error(`Unsupported analytic primitive type ${type}.`);
						}
						trackAsset(container.meshes, mesh);
						if (mesh.geometry) trackAsset(container.geometries, mesh.geometry);
						if (!(flags & 2)) {
							const sourceIndices = mesh.getIndices();
							if (!sourceIndices) throw new Error(`Analytic primitive ${id} has no generated indices.`);
							const reversed = Array.from(sourceIndices);
							for (let index = 0; index < reversed.length; index += 3) [reversed[index], reversed[index + 2]] = [reversed[index + 2], reversed[index]];
							mesh.setIndices(reversed);
						}
						if (axis === 0) mesh.rotationQuaternion = Quaternion.RotationAxis(new Vector3(0, 0, 1), -Math.PI / 2);
						else if (axis === 2) mesh.rotationQuaternion = Quaternion.RotationAxis(new Vector3(1, 0, 0), Math.PI / 2);
						else if (axis !== 1) throw new Error(`Unsupported analytic primitive axis ${axis}.`);
						applyMeshOrientation(mesh, flags);
						mesh.parent = nodes.get(nodeId) ?? root ?? null;
						mesh.material = materialForMesh(materialId, Boolean(flags & 1));
						meshes.set(id, mesh);
						break;
					}
					case 8: {
						const sourceId = payload.u32();
						const nodeId = payload.u32();
						const nameOffset = payload.u32();
						const nameLength = payload.u32();
						const source = meshes.get(sourceId);
						if (!source) throw new Error(`Instance references missing mesh ${sourceId}.`);
						if (thinInstanceSources.has(sourceId)) throw new Error(`Mesh ${sourceId} cannot mix classic and thin instances.`);
						classicInstanceSources.add(sourceId);
						const instance = source.createInstance(stringAt(dataBuffer, nameOffset, nameLength));
						trackAsset(container.meshes, instance);
						instance.parent = nodes.get(nodeId) ?? root ?? null;
						break;
					}
					case 11: {
						const sourceId = payload.u32();
						const transformsOffset = payload.u32();
						const instanceCount = payload.u32();
						const source = meshes.get(sourceId);
						if (!source) throw new Error(`Thin instances reference missing mesh ${sourceId}.`);
						if (thinInstanceSources.has(sourceId) || classicInstanceSources.has(sourceId)) throw new Error(`Mesh ${sourceId} has duplicate or mixed thin instances.`);
						assertRange(dataBuffer, transformsOffset, instanceCount * 16, 4, "thin instance transforms");
						source.thinInstanceSetBuffer("matrix", new Float32Array(dataBuffer, transformsOffset, instanceCount * 16), 16, true);
						source.thinInstanceEnablePicking = true;
						thinInstanceSources.add(sourceId);
						break;
					}
					case 9: {
						const targetKind = payload.u32();
						const targetId = payload.u32();
						const property = payload.u32();
						const trackIndex = payload.u32();
						const keyCount = payload.u32();
						const timesOffset = payload.u32();
						const valuesOffset = payload.u32();
						const stride = payload.u32();
						if (targetKind !== 0 && targetKind !== 1 && targetKind !== 2) throw new Error(`Invalid animation target kind ${targetKind}.`);
						if (targetKind === 2 !== (property === 4)) throw new Error(`Invalid animation property ${property} for target kind ${targetKind}.`);
						if (stride !== (property === 4 ? 1 : property === 0 || property === 2 ? 3 : property === 1 ? 4 : property === 3 ? 16 : 0)) throw new Error(`Invalid animation value stride ${stride} for property ${property}.`);
						const target = targetKind === 0 ? nodes.get(targetId) : targetKind === 1 ? bones.get(targetId) : morphTargets.get(targetId);
						if (!target) break;
						const propertyName = property === 0 ? "position" : property === 1 ? "rotationQuaternion" : property === 2 ? "scaling" : property === 4 ? "influence" : targetKind === 0 ? NODE_MATRIX_PROPERTY : "_matrix";
						const dataType = property === 4 ? Animation.ANIMATIONTYPE_FLOAT : property === 1 ? Animation.ANIMATIONTYPE_QUATERNION : property === 3 ? Animation.ANIMATIONTYPE_MATRIX : Animation.ANIMATIONTYPE_VECTOR3;
						const animation = new Animation(`USD ${propertyName}`, propertyName, timeCodesPerSecond, dataType, Animation.ANIMATIONLOOPMODE_CYCLE);
						assertRange(dataBuffer, timesOffset, keyCount, 4, "animation times");
						assertRange(dataBuffer, valuesOffset, keyCount * stride, 4, "animation values");
						const times = new Float32Array(dataBuffer, timesOffset, keyCount);
						const values = new Float32Array(dataBuffer, valuesOffset, keyCount * stride);
						animation.setKeys(Array.from({ length: keyCount }, (_, index) => ({
							frame: times[index],
							value: dataType === Animation.ANIMATIONTYPE_QUATERNION ? Quaternion.FromArray(values, index * stride) : dataType === Animation.ANIMATIONTYPE_MATRIX ? Matrix.FromArray(values, index * stride) : dataType === Animation.ANIMATIONTYPE_FLOAT ? values[index * stride] : Vector3.FromArray(values, index * stride)
						})));
						let group = animationGroups.get(trackIndex);
						if (!group) {
							group = new AnimationGroup(`USD Animation ${trackIndex + 1}`, scene);
							animationGroups.set(trackIndex, group);
							trackAsset(container.animationGroups, group);
						}
						group.addTargetedAnimation(animation, target);
						break;
					}
				}
			}
			for (const [meshId, manager] of morphTargetManagers) {
				manager.areUpdatesFrozen = false;
				if (!manager.isUsingTextureForTargets && manager.numTargets <= MorphTargetManager.MaxActiveMorphTargetsInVertexAttributeMode) {
					manager.optimizeInfluencers = false;
					manager.numMaxInfluencers = manager.numTargets;
				}
				meshes.get(meshId).morphTargetManager = manager;
			}
		} finally {
			if (!addToScene) scene._blockEntityCollection = previousBlockEntityCollection;
		}
		await awaitAbortableAsync(Promise.all(textureLoads), signal);
		await awaitAbortableAsync(Promise.all(materialTextureBindings.map(async (bindings) => {
			await applyMaterialTextureBindingsAsync(bindings);
		})), signal);
		for (const { node, parentId } of pendingParents) node.parent = nodes.get(parentId) ?? root ?? null;
		return {
			container,
			materializeMs: performance.now() - started
		};
	} catch (error) {
		rollingBack = true;
		Promise.allSettled(textureLoads);
		Promise.allSettled(processedTextures.values());
		container.dispose();
		for (const url of textureUrls) URL.revokeObjectURL(url);
		throw error;
	}
}
//#endregion
//#region node_modules/@babylonjs/loaders/USD/usdFileLoader.pure.js
/** This file must only contain pure code and pure imports */
var _DefaultAssetRootUrl = `${Tools._DefaultCdnUrl}/babylonUsdImporter/5/`;
var _SupportedExtension = /\.(?:usd|usda|usdc|usdz)$/i;
function _toBytes(input) {
	if (input instanceof Uint8Array) return input.slice();
	if (input instanceof ArrayBuffer) return new Uint8Array(input.slice(0));
	return new Uint8Array(input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength));
}
function _normalizeFiles(files) {
	if (!files) return;
	const normalized = {};
	for (const [path, input] of Object.entries(files)) normalized[path] = _toBytes(input);
	return normalized;
}
function _stagedFileName(fileName, bytes, preserveUrlCharacters) {
	const normalizedFileName = fileName?.replace(/\\/g, "/").replace(/^\.\/+/, "");
	const cleanFileName = preserveUrlCharacters ? normalizedFileName : normalizedFileName?.split(/[?#]/, 1)[0];
	const pathParts = cleanFileName?.split("/").filter(Boolean);
	if (cleanFileName && !cleanFileName.startsWith("/") && pathParts?.length && !pathParts.includes("..") && _SupportedExtension.test(cleanFileName)) return pathParts.join("/");
	return bytes.length >= 4 && bytes[0] === 80 && bytes[1] === 75 && bytes[2] === 3 && bytes[3] === 4 ? "scene.usdz" : "scene.usd";
}
function _toAsyncResult(container) {
	return {
		meshes: container.meshes,
		particleSystems: container.particleSystems,
		skeletons: container.skeletons,
		animationGroups: container.animationGroups,
		transformNodes: container.transformNodes,
		geometries: container.geometries,
		lights: container.lights,
		spriteManagers: container.spriteManagers
	};
}
/**
* OpenUSD scene loader backed by a WebAssembly command-buffer extractor.
*/
var USDFileLoader = class USDFileLoader {
	/**
	* Creates a USD loader.
	* @param options Options controlling worker assets, supporting files, and diagnostics.
	*/
	constructor(options = {}) {
		/**
		* Defines the name of the plugin.
		*/
		this.name = USDFileLoaderMetadata.name;
		/**
		* Defines the extensions the plugin can load.
		*/
		this.extensions = USDFileLoaderMetadata.extensions;
		this._nextRequestId = 1;
		this._pending = /* @__PURE__ */ new Map();
		this._activeLoads = /* @__PURE__ */ new Set();
		this._options = {
			...options,
			resolveByFileName: options.resolveByFileName ?? true,
			glueUrl: options.glueUrl ?? USDFileLoader.DefaultConfiguration.glueUrl,
			wasmUrl: options.wasmUrl ?? USDFileLoader.DefaultConfiguration.wasmUrl,
			dataUrl: options.dataUrl ?? USDFileLoader.DefaultConfiguration.dataUrl,
			workerUrl: options.workerUrl ?? USDFileLoader.DefaultConfiguration.workerUrl
		};
	}
	/**
	* Creates a configured plugin instance for a SceneLoader operation.
	* @param options SceneLoader plugin options.
	* @returns The configured USD loader.
	*/
	createPlugin(options) {
		_RegisterUSDLoaderDependencies();
		return new USDFileLoader(options[USDFileLoaderMetadata.name]);
	}
	/**
	* Imports all objects from a USD stage into a scene.
	* @param _meshesNames Mesh name filtering is not currently supported.
	* @param scene The scene receiving the imported objects.
	* @param data The USD, USDA, USDC, or USDZ bytes.
	* @param rootUrl The source root URL.
	* @param onProgress SceneLoader progress callback.
	* @param fileName Name of the root USD layer.
	* @returns The imported Babylon.js objects.
	*/
	async importMeshAsync(_meshesNames, scene, data, rootUrl, onProgress, fileName) {
		return _toAsyncResult((await this._loadAsync(scene, data, rootUrl, onProgress, fileName, true)).container);
	}
	/**
	* Loads a USD stage into a scene.
	* @param scene The scene receiving the imported objects.
	* @param data The USD, USDA, USDC, or USDZ bytes.
	* @param rootUrl The source root URL.
	* @param onProgress SceneLoader progress callback.
	* @param fileName Name of the root USD layer.
	*/
	async loadAsync(scene, data, rootUrl, onProgress, fileName) {
		await this._loadAsync(scene, data, rootUrl, onProgress, fileName, true);
	}
	/**
	* Loads a USD stage into an asset container.
	* @param scene The scene used to create imported objects.
	* @param data The USD, USDA, USDC, or USDZ bytes.
	* @param rootUrl The source root URL.
	* @param onProgress SceneLoader progress callback.
	* @param fileName Name of the root USD layer.
	* @returns The populated asset container.
	*/
	async loadAssetContainerAsync(scene, data, rootUrl, onProgress, fileName) {
		const container = (await this._loadAsync(scene, data, rootUrl, onProgress, fileName, false)).container;
		if (!(container instanceof AssetContainer)) throw new Error("USDFileLoader failed to create an asset container.");
		return container;
	}
	/**
	* Releases the worker and rejects pending loads.
	*/
	dispose() {
		this._terminateWorker();
		const error = /* @__PURE__ */ new Error("USDFileLoader was disposed.");
		for (const controller of this._activeLoads) controller.abort(error);
		for (const request of this._pending.values()) request.reject(error);
		this._pending.clear();
	}
	async _loadAsync(scene, data, _rootUrl, onProgress, fileName, addToScene) {
		if (!(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) throw new Error("USDFileLoader expects binary USD data.");
		const bytes = _toBytes(data);
		const files = _normalizeFiles(this._options.files);
		const requestId = this._nextRequestId++;
		const request = {
			type: "extract",
			requestId,
			asset: {
				bytes,
				files,
				fileName: _stagedFileName(this._options.rootFileName ?? fileName, bytes, this._options.rootFileName !== void 0),
				resolveByFileName: this._options.resolveByFileName ?? true,
				glueUrl: this._options.glueUrl,
				wasmUrl: this._options.wasmUrl,
				dataUrl: this._options.dataUrl
			}
		};
		const transfer = [.../* @__PURE__ */ new Set([bytes.buffer, ...Object.values(files ?? {}).map((file) => file.buffer)])];
		const controller = new AbortController();
		const signal = controller.signal;
		this._activeLoads.add(controller);
		try {
			const worker = this._getWorker(this._options.workerUrl);
			const response = await new Promise((resolve, reject) => {
				this._pending.set(requestId, {
					resolve,
					reject,
					onProgress: (progress) => {
						this._options.onProgress?.(progress);
						onProgress?.({
							lengthComputable: false,
							loaded: _ProgressPhaseIndex[progress.phase],
							total: 4
						});
					},
					onLog: this._options.onLog
				});
				try {
					worker.postMessage(request, transfer);
				} catch (error) {
					this._pending.delete(requestId);
					reject(error instanceof Error ? error : new Error(String(error)));
				}
			});
			this._options.onProgress?.({
				phase: "materializing",
				message: "Creating Babylon.js objects..."
			});
			onProgress?.({
				lengthComputable: false,
				loaded: 4,
				total: 4
			});
			signal.throwIfAborted();
			const materialized = await materializeCommandBuffers(scene, response.commands, response.data, addToScene, signal);
			const result = {
				container: materialized.container,
				timings: {
					...response.timings,
					materializeMs: materialized.materializeMs
				},
				statistics: response.statistics,
				missingAssets: response.missingAssets
			};
			try {
				signal.throwIfAborted();
				this._options.onComplete?.({
					timings: result.timings,
					statistics: result.statistics,
					missingAssets: result.missingAssets
				});
				signal.throwIfAborted();
			} catch (error) {
				materialized.container.dispose();
				throw error;
			}
			return result;
		} finally {
			this._activeLoads.delete(controller);
			if (this._pending.size === 0) this._terminateWorker();
		}
	}
	_getWorker(workerUrl) {
		if (!workerUrl) throw new Error("The USD worker URL was not configured.");
		const currentLocation = globalThis.location;
		const resolvedUrl = new URL(String(workerUrl), currentLocation?.href ?? "http://localhost/").href;
		if (this._worker && this._workerUrl !== resolvedUrl) {
			if (this._pending.size > 0) throw new Error("Cannot change the USD worker URL while requests are pending.");
			this._terminateWorker();
		}
		if (this._worker) return this._worker;
		this._workerUrl = resolvedUrl;
		if (!currentLocation || new URL(resolvedUrl).origin === currentLocation.origin) this._worker = new Worker(resolvedUrl, { type: "module" });
		else {
			this._workerBlobUrl = URL.createObjectURL(new Blob([`import ${JSON.stringify(resolvedUrl)};`], { type: "application/javascript" }));
			this._worker = new Worker(this._workerBlobUrl, { type: "module" });
		}
		this._worker.addEventListener("message", (event) => {
			const response = event.data;
			const pending = this._pending.get(response.requestId);
			if (!pending) return;
			if (response.type === "progress") {
				pending.onProgress?.(response.progress);
				return;
			}
			if (response.type === "log") {
				pending.onLog?.(response.level >= 2 ? "error" : response.level === 1 ? "warning" : "info", response.message);
				return;
			}
			this._pending.delete(response.requestId);
			if (response.type === "error") {
				const error = new Error(response.message);
				error.stack = response.stack;
				pending.reject(error);
			} else pending.resolve(response);
		});
		const fail = (error) => {
			this._terminateWorker();
			for (const request of this._pending.values()) request.reject(error);
			this._pending.clear();
		};
		this._worker.addEventListener("error", (event) => {
			fail(event.error ?? new Error(event.message || `Could not load the USD worker from '${resolvedUrl}'.`));
		});
		this._worker.addEventListener("messageerror", () => {
			fail(/* @__PURE__ */ new Error("The USD worker returned a message that could not be deserialized."));
		});
		return this._worker;
	}
	_terminateWorker() {
		this._worker?.terminate();
		this._worker = void 0;
		this._workerUrl = void 0;
		if (this._workerBlobUrl) {
			URL.revokeObjectURL(this._workerBlobUrl);
			this._workerBlobUrl = void 0;
		}
	}
};
/**
* Default URLs for the prebuilt OpenUSD importer assets.
*/
USDFileLoader.DefaultConfiguration = {
	glueUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.js`,
	wasmUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.wasm`,
	dataUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.data`,
	workerUrl: `${_DefaultAssetRootUrl}babylon-usd-importer.worker.js`
};
var _ProgressPhaseIndex = {
	initializing: 1,
	staging: 2,
	extracting: 3,
	materializing: 4
};
/** @internal */
function _RegisterUSDLoaderDependencies() {
	RegisterPbrMaterial();
	RegisterInstancedMesh();
	RegisterThinInstanceMesh();
}
//#endregion
export { USDFileLoader, _RegisterUSDLoaderDependencies };
