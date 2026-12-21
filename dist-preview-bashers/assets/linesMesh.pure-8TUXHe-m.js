const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./color.vertex-BuQ9aX5g.js","./shaderStore-CeBEoMrR.js","./bonesVertex-CX97uSU4.js","./clipPlaneVertex-DQvHZFcW.js","./fogVertex-BNd_8WyI.js","./vertexColorMixing-CyvwjZuy.js","./start-CnEkkjqC.js","./audio-ZrG5zczU.js","./preload-helper-u78yZ8EC.js","./observable.pure-BWIYtjZV.js","./math.vector.pure-DS8aX5Sb.js","./performanceConfigurator-DEFZAeu7.js","./engineStore-BX_QCK5a.js","./math.scalar.functions-Yqr9y4m2.js","./rolldown-runtime-Bk_YeHJf.js","./typeStore-Dj0SBy6w.js","./math.color.pure-qvkFKpFQ.js","./animation.pure-Dw_tq9KX.js","./decorators.serialization-3k3vGl4R.js","./decorators-Dnd3Vmqw.js","./devTools-CGEJIhrn.js","./node-C8WEhJ9n.js","./math.size-DipjcOjW.js","./webRequest-CoEiEhmJ.js","./domManagement-Dpdt2ChI.js","./precisionDate-Bh0g6gtZ.js","./logger-BcrUU1RW.js","./tools.pure-BYA49613.js","./tools.functions-3mwZLfbs.js","./halfFloat-ZPnvq6QW.js","./guid-y4FfV73h.js","./smartArray-BCwDpu76.js","./scene.pure-DeIhBLAQ.js","./lightConstants-D7RlOZVD.js","./math.frustum-VqsSN9M-.js","./buffer.pure-CSTEGYmM.js","./thinEngine.pure-CvynmrDi.js","./abstractEngine.pure-BnoX2oRG.js","./internalTexture-Dnw3RMam.js","./math.plane-BRqcnV-S.js","./renderingManager-G8nDMe7R.js","./sceneComponent-BGNG33YR.js","./pointerEvents-zh44lnSN.js","./keyboardEvents-krnh_uvT.js","./deviceInputEvents-unLtJFLL.js","./webAudioParameterComponent-m3KCufD0.js","./spatialWebAudioUpdaterComponent-Cdmu89eC.js","./audioEngineV2-F2Jgisko.js","./baseTexture.pure-C35MnI6q.js","./texture.pure-DP8fIk2b.js","./compatibilityOptions-Cf3WuxrY.js","./drawWrapper-DnTG6ogk.js","./effectRenderer.pure-sbq3Q8s_.js","./math.viewport-1tvuc1Mk.js","./postProcess.pure-C7UssZXw.js","./renderTargetTexture.pure-lQvH_CgE.js","./brdfTextureTools-Ka7XA9dR.js","./material.pure-Drxifhni.js","./pushMaterial-C0BFCzLv.js","./imageProcessing-DAmwn9a5.js","./materialHelper.geometryrendering-D_7r62Bk.js","./material.detailMapConfiguration-nyiwXAWO.js","./math.axis-BGTMoDqG.js","./sphericalPolynomial.pure-DSe3pvSt.js","./cubemapToSphericalPolynomial-BewUFq2g.js","./standardMaterial.pure-DFWYKAN1.js","./mesh.pure-C34y_Lqc.js","./thinInstanceMesh.pure-FxfKFUB6.js","./clipPlaneFragment-DBn5RULk.js","./sceneUboDeclaration-sJbbZJcw.js","./objectIdFunctions-5FnAcu1K.js","./helperFunctions-BLDBxCr9.js","./reflectionFunction-CTo2X7ek.js","./bumpFragment-C410fPcm.js","./pbrIBLFunctions-DF16vDpW.js","./pbrBRDFFunctions-DbcETpY_.js","./openpbrTransmissionLayerData-CnSk09Ur.js","./light-B0wfD6-M.js","./shaderMaterial.pure-CP_uqZPM.js","./spotLight.pure-CgRET6d8.js","./start-tSrc6THZ.css","./color.fragment-DxZSWijy.js","./fogFragment-B4biTRZ_.js","./color.vertex-C8DsBUOD.js","./bakedVertexAnimation-CcmbghaC.js","./clipPlaneVertex-DdBtWDZX.js","./fogVertex-QyPfFHGx.js","./instancesDeclaration-BmbkEVyY.js","./vertexColorMixing-jbTuLjer.js","./color.fragment-3oTDJjiP.js","./clipPlaneFragment-DhYf7ov_.js","./fogFragment-DDa2lH32.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { n as Color4, t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { n as _MissingSideEffect } from "./devTools-CGEJIhrn.js";
import { r as VertexBuffer } from "./buffer.pure-CSTEGYmM.js";
import { t as Material } from "./material.pure-Drxifhni.js";
import { t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { n as ShaderMaterial } from "./shaderMaterial.pure-CP_uqZPM.js";
import { P as InstancedMesh } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/core/Meshes/linesMesh.pure.js
/** This file must only contain pure code and pure imports */
var _a;
var _b;
/**
* Line mesh
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/param
*/
var LinesMesh = class LinesMesh extends Mesh {
	_isShaderMaterial(shader) {
		if (!shader) return false;
		return shader.getClassName() === "ShaderMaterial";
	}
	/**
	* Creates a new LinesMesh
	* @param name defines the name
	* @param scene defines the hosting scene
	* @param parent defines the parent mesh if any
	* @param source defines the optional source LinesMesh used to clone data from
	* @param doNotCloneChildren When cloning, skip cloning child meshes of source, default False.
	* When false, achieved by calling a clone(), also passing False.
	* This will make creation of children, recursive.
	* @param useVertexColor defines if this LinesMesh supports vertex color
	* @param useVertexAlpha defines if this LinesMesh supports vertex alpha
	* @param material material to use to draw the line. If not provided, will create a new one
	*/
	constructor(name, scene = null, parent = null, source = null, doNotCloneChildren, useVertexColor, useVertexAlpha, material) {
		super(name, scene, parent, source, doNotCloneChildren);
		this.useVertexColor = useVertexColor;
		this.useVertexAlpha = useVertexAlpha;
		/**
		* Color of the line (Default: White)
		*/
		this.color = new Color3(1, 1, 1);
		/**
		* Alpha of the line (Default: 1)
		*/
		this.alpha = 1;
		/** Shader language used by the material */
		this._shaderLanguage = 0;
		this._ownsMaterial = false;
		if (source) {
			this.color = source.color.clone();
			this.alpha = source.alpha;
			this.useVertexColor = source.useVertexColor;
			this.useVertexAlpha = source.useVertexAlpha;
		}
		this.intersectionThreshold = .1;
		const options = {
			attributes: [VertexBuffer.PositionKind],
			uniforms: ["world", "viewProjection"],
			needAlphaBlending: true,
			defines: [],
			useClipPlane: null,
			shaderLanguage: 0
		};
		if (!this.useVertexAlpha) options.needAlphaBlending = false;
		else options.defines.push("#define VERTEXALPHA");
		if (!this.useVertexColor) {
			options.uniforms.push("color");
			this._color4 = new Color4();
		} else {
			options.defines.push("#define VERTEXCOLOR");
			options.attributes.push(VertexBuffer.ColorKind);
		}
		if (material) this.material = material;
		else {
			if (this.getScene().getEngine().isWebGPU && !LinesMesh.ForceGLSL) this._shaderLanguage = 1;
			options.shaderLanguage = this._shaderLanguage;
			options.extraInitializationsAsync = async () => {
				if (this._shaderLanguage === 1) await Promise.all([__vitePreload(() => import("./color.vertex-BuQ9aX5g.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80]), import.meta.url), __vitePreload(() => import("./color.fragment-DxZSWijy.js"), __vite__mapDeps([81,1,68,82]), import.meta.url)]);
				else await Promise.all([__vitePreload(() => import("./color.vertex-C8DsBUOD.js"), __vite__mapDeps([83,1,84,85,86,87,88]), import.meta.url), __vitePreload(() => import("./color.fragment-3oTDJjiP.js"), __vite__mapDeps([89,1,90,91]), import.meta.url)]);
			};
			const material = new ShaderMaterial("colorShader", this.getScene(), "color", options, false);
			material.doNotSerialize = true;
			this._ownsMaterial = true;
			this._setInternalMaterial(material);
		}
	}
	/**
	* @returns the string "LineMesh"
	*/
	getClassName() {
		return "LinesMesh";
	}
	/**
	* @internal
	*/
	get material() {
		return this._internalAbstractMeshDataInfo._material;
	}
	/**
	* @internal
	*/
	set material(value) {
		const currentMaterial = this.material;
		if (currentMaterial === value) return;
		const shouldDispose = currentMaterial && this._ownsMaterial;
		this._ownsMaterial = false;
		this._setInternalMaterial(value);
		if (shouldDispose) currentMaterial?.dispose();
	}
	_setInternalMaterial(material) {
		this._setMaterial(material);
		if (this.material) {
			this.material.fillMode = Material.LineListDrawMode;
			this.material.disableLighting = true;
		}
	}
	/**
	* @internal
	*/
	get checkCollisions() {
		return false;
	}
	set checkCollisions(value) {}
	/**
	* @internal
	*/
	_bind(_subMesh, colorEffect) {
		if (!this._geometry) return this;
		const indexToBind = this.isUnIndexed ? null : this._geometry.getIndexBuffer();
		if (!this._userInstancedBuffersStorage || this.hasThinInstances) this._geometry._bind(colorEffect, indexToBind);
		else this._geometry._bind(colorEffect, indexToBind, this._userInstancedBuffersStorage.vertexBuffers, this._userInstancedBuffersStorage.vertexArrayObjects);
		if (!this.useVertexColor && this._isShaderMaterial(this.material)) {
			const { r, g, b } = this.color;
			this._color4.set(r, g, b, this.alpha);
			this.material.setColor4("color", this._color4);
		}
		return this;
	}
	/**
	* @internal
	*/
	_draw(subMesh, fillMode, instancesCount) {
		if (!this._geometry || !this._geometry.getVertexBuffers() || !this._unIndexed && !this._geometry.getIndexBuffer()) return this;
		const engine = this.getScene().getEngine();
		if (this._unIndexed) engine.drawArraysType(Material.LineListDrawMode, subMesh.verticesStart, subMesh.verticesCount, instancesCount);
		else engine.drawElementsType(Material.LineListDrawMode, subMesh.indexStart, subMesh.indexCount, instancesCount);
		return this;
	}
	/**
	* Disposes of the line mesh (this disposes of the automatically created material if not instructed otherwise).
	* @param doNotRecurse If children should be disposed
	* @param disposeMaterialAndTextures This parameter is used to force disposing the material in case it is not the default one
	* @param doNotDisposeMaterial If the material should not be disposed (default: false, meaning the material might be disposed)
	*/
	dispose(doNotRecurse, disposeMaterialAndTextures = false, doNotDisposeMaterial) {
		if (!doNotDisposeMaterial) {
			if (this._ownsMaterial) this.material?.dispose(false, false, true);
			else if (disposeMaterialAndTextures) this.material?.dispose(false, false, true);
		}
		super.dispose(doNotRecurse);
	}
	/**
	* Returns a new LineMesh object cloned from the current one.
	* @param name defines the cloned mesh name
	* @param newParent defines the new mesh parent
	* @param doNotCloneChildren if set to true, none of the mesh children are cloned (false by default)
	* @returns the new mesh
	*/
	clone(name, newParent = null, doNotCloneChildren) {
		if (newParent && newParent._addToSceneRootNodes === void 0) {
			const createOptions = newParent;
			createOptions.source = this;
			return new LinesMesh(name, this.getScene(), createOptions.parent, createOptions.source, createOptions.doNotCloneChildren);
		}
		return new LinesMesh(name, this.getScene(), newParent, this, doNotCloneChildren);
	}
	/**
	* Creates a new InstancedLinesMesh object from the mesh model.
	* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/copies/instances
	* @param name defines the name of the new instance
	* @returns a new InstancedLinesMesh
	*/
	createInstance(name) {
		const instance = new InstancedLinesMesh(name, this);
		if (this.instancedBuffers) {
			instance.instancedBuffers = {};
			for (const key in this.instancedBuffers) instance.instancedBuffers[key] = this.instancedBuffers[key];
		}
		return instance;
	}
	/**
	* Serializes this ground mesh
	* @param serializationObject object to write serialization to
	*/
	serialize(serializationObject) {
		super.serialize(serializationObject);
		serializationObject.color = this.color.asArray();
		serializationObject.alpha = this.alpha;
	}
	/**
	* Parses a serialized ground mesh
	* @param parsedMesh the serialized mesh
	* @param scene the scene to create the ground mesh in
	* @returns the created ground mesh
	*/
	static Parse(parsedMesh, scene) {
		const result = new LinesMesh(parsedMesh.name, scene);
		result.color = Color3.FromArray(parsedMesh.color);
		result.alpha = parsedMesh.alpha;
		return result;
	}
};
/**
* Force all the LineMeshes to compile their default color material to glsl even on WebGPU engines.
* False by default. This is mostly meant for backward compatibility.
*/
LinesMesh.ForceGLSL = false;
/**
* Creates an instance based on a source LinesMesh
*/
var InstancedLinesMesh = class extends InstancedMesh {
	constructor(name, source) {
		super(name, source);
		this.intersectionThreshold = source.intersectionThreshold;
	}
	/**
	* @returns the string "InstancedLinesMesh".
	*/
	getClassName() {
		return "InstancedLinesMesh";
	}
};
(_a = LinesMesh.prototype).enableEdgesRendering ?? (_a.enableEdgesRendering = _MissingSideEffect("LinesMesh", "enableEdgesRendering"));
(_b = InstancedLinesMesh.prototype).enableEdgesRendering ?? (_b.enableEdgesRendering = _MissingSideEffect("InstancedLinesMesh", "enableEdgesRendering"));
//#endregion
export { LinesMesh as t };
