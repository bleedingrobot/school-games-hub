const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./gaussianSplatting.fragment-CR3wArDo.js","./shaderStore-CeBEoMrR.js","./clipPlaneFragment-DBn5RULk.js","./fogFragment-B4biTRZ_.js","./objectIdFunctions-5FnAcu1K.js","./meshBlendTagFragmentOutput-D6ao1WAA.js","./logDepthDeclaration-B2oq7t6C.js","./packingFunctions-g6XN9nrg.js","./geometryRenderingFragment-ByhnB5R6.js","./gaussianSplatting.vertex-C2e66ASB.js","./clipPlaneVertex-DQvHZFcW.js","./fogVertex-BNd_8WyI.js","./sceneUboDeclaration-sJbbZJcw.js","./helperFunctions-BLDBxCr9.js","./logDepthVertex-Bddu2UrQ.js","./gaussianSplattingShared-kyAqtk5O.js","./gaussianSplatting-eD_-jkZk.js","./start-CnEkkjqC.js","./audio-ZrG5zczU.js","./preload-helper-u78yZ8EC.js","./observable.pure-BWIYtjZV.js","./math.vector.pure-DS8aX5Sb.js","./performanceConfigurator-DEFZAeu7.js","./engineStore-BX_QCK5a.js","./math.scalar.functions-Yqr9y4m2.js","./rolldown-runtime-Bk_YeHJf.js","./typeStore-Dj0SBy6w.js","./math.color.pure-qvkFKpFQ.js","./animation.pure-Dw_tq9KX.js","./decorators.serialization-3k3vGl4R.js","./decorators-Dnd3Vmqw.js","./devTools-CGEJIhrn.js","./node-C8WEhJ9n.js","./math.size-DipjcOjW.js","./webRequest-CoEiEhmJ.js","./domManagement-Dpdt2ChI.js","./precisionDate-Bh0g6gtZ.js","./logger-BcrUU1RW.js","./tools.pure-BYA49613.js","./tools.functions-3mwZLfbs.js","./halfFloat-ZPnvq6QW.js","./guid-y4FfV73h.js","./smartArray-BCwDpu76.js","./scene.pure-DeIhBLAQ.js","./lightConstants-D7RlOZVD.js","./math.frustum-VqsSN9M-.js","./buffer.pure-CSTEGYmM.js","./thinEngine.pure-CvynmrDi.js","./abstractEngine.pure-BnoX2oRG.js","./internalTexture-Dnw3RMam.js","./math.plane-BRqcnV-S.js","./renderingManager-G8nDMe7R.js","./sceneComponent-BGNG33YR.js","./pointerEvents-zh44lnSN.js","./keyboardEvents-krnh_uvT.js","./deviceInputEvents-unLtJFLL.js","./webAudioParameterComponent-m3KCufD0.js","./spatialWebAudioUpdaterComponent-Cdmu89eC.js","./audioEngineV2-F2Jgisko.js","./baseTexture.pure-C35MnI6q.js","./texture.pure-DP8fIk2b.js","./compatibilityOptions-Cf3WuxrY.js","./drawWrapper-DnTG6ogk.js","./effectRenderer.pure-sbq3Q8s_.js","./math.viewport-1tvuc1Mk.js","./postProcess.pure-C7UssZXw.js","./renderTargetTexture.pure-lQvH_CgE.js","./brdfTextureTools-Ka7XA9dR.js","./material.pure-Drxifhni.js","./pushMaterial-C0BFCzLv.js","./imageProcessing-DAmwn9a5.js","./materialHelper.geometryrendering-D_7r62Bk.js","./material.detailMapConfiguration-nyiwXAWO.js","./math.axis-BGTMoDqG.js","./sphericalPolynomial.pure-DSe3pvSt.js","./cubemapToSphericalPolynomial-BewUFq2g.js","./standardMaterial.pure-DFWYKAN1.js","./mesh.pure-C34y_Lqc.js","./thinInstanceMesh.pure-FxfKFUB6.js","./reflectionFunction-CTo2X7ek.js","./bumpFragment-C410fPcm.js","./pbrIBLFunctions-DF16vDpW.js","./pbrBRDFFunctions-DbcETpY_.js","./openpbrTransmissionLayerData-CnSk09Ur.js","./light-B0wfD6-M.js","./shaderMaterial.pure-CP_uqZPM.js","./spotLight.pure-CgRET6d8.js","./start-tSrc6THZ.css","./gaussianSplatting.fragment-BW8ZIs6F.js","./clipPlaneFragment-DhYf7ov_.js","./fogFragment-DDa2lH32.js","./objectIdFunctions-BKp10_Zo.js","./logDepthFragment-BfgC6tXZ.js","./logDepthDeclaration-B0lD0QP7.js","./packingFunctions-CydK5PQF.js","./geometryRenderingFragment-CXcxEHum.js","./gaussianSplatting.vertex-CkiRLOHa.js","./clipPlaneVertex-DdBtWDZX.js","./fogVertex-QyPfFHGx.js","./sceneUboDeclaration-BmX03VLw.js","./meshUboDeclaration-2pQXNe9J.js","./helperFunctions-Bojo2sy1.js","./logDepthVertex-BQsKxwR9.js","./gaussianSplatting-BfqlXyOB.js","./gaussianSplattingVoxel.vertex-tat-Wc4N.js","./gaussianSplattingVoxel.fragment-D801FPrH.js","./gaussianSplattingVoxel.vertex-D98iPy1u.js","./gaussianSplattingVoxel.fragment-DoSgmjOW.js","./gsSortKeys.compute-DbT_6Orx.js","./gsSortCount.compute-YdQ8rkQr.js","./gsSortScanLocal.compute-Dgz9GhLP.js","./gsSortScanSums.compute-BvwN3MRQ.js","./gsSortScatter.compute-BpCvXOoY.js","./gsSortOutput.compute-DtyDT82K.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as Observable } from "./observable.pure-BWIYtjZV.js";
import { a as Vector2, i as TmpVectors, n as Quaternion, o as Vector3, t as Matrix } from "./math.vector.pure-DS8aX5Sb.js";
import { t as EngineStore } from "./engineStore-BX_QCK5a.js";
import { r as HighestCommonFactor, u as math_scalar_functions_exports } from "./math.scalar.functions-Yqr9y4m2.js";
import { n as Color4 } from "./math.color.pure-qvkFKpFQ.js";
import { b as __esDecorate, i as serialize, x as __runInitializers } from "./decorators-Dnd3Vmqw.js";
import { t as SerializationHelper } from "./decorators.serialization-3k3vGl4R.js";
import { i as IsWindowObjectExist, t as GetDOMTextContent } from "./domManagement-Dpdt2ChI.js";
import { t as Logger } from "./logger-BcrUU1RW.js";
import { C as EncodeArrayBufferToBase64, S as DecodeBase64ToBinary } from "./tools.pure-BYA49613.js";
import { c as Finalize, l as Initialize, s as _RetryWithInterval, u as PreProcess } from "./tools.functions-3mwZLfbs.js";
import { r as ToHalfFloat, t as FromHalfFloat } from "./halfFloat-ZPnvq6QW.js";
import { t as RandomGUID } from "./guid-y4FfV73h.js";
import { r as UniqueIdGenerator } from "./scene.pure-DeIhBLAQ.js";
import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { a as Effect } from "./abstractEngine.pure-BnoX2oRG.js";
import { n as TextureSampler } from "./internalTexture-Dnw3RMam.js";
import { r as VertexBuffer, t as Buffer } from "./buffer.pure-CSTEGYmM.js";
import { n as PickingInfo } from "./math.frustum-VqsSN9M-.js";
import { t as DrawWrapper } from "./drawWrapper-DnTG6ogk.js";
import { C as PrepareDefinesForMisc, F as SubMesh, L as BoundingInfo, M as AddClipPlaneUniforms, N as BindClipPlane, c as BindLogDepth, h as PrepareAttributesForInstances, i as BindFogParameters, k as PrepareUniformsAndSamplersList, t as Material, v as PrepareDefinesForAttributes, y as PrepareDefinesForFrameBoundValues } from "./material.pure-Drxifhni.js";
import { n as PrepassDefinesMixin, o as MaterialDefines, t as PushMaterial } from "./pushMaterial-C0BFCzLv.js";
import { t as MaterialHelperGeometryRendering } from "./materialHelper.geometryrendering-D_7r62Bk.js";
import { t as MultiRenderTarget } from "./multiRenderTarget.pure-BgeDM4fJ.js";
import { _ as runCoroutineSync, c as Camera, g as runCoroutineAsync, h as createYieldingScheduler, m as VertexData, t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { n as ShaderMaterial } from "./shaderMaterial.pure-CP_uqZPM.js";
import { S as ImportMeshAsync, b as RawTexture, d as WebGPUPerfCounter, f as Engine, u as WebGPUEngine } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/core/Materials/shadowDepthWrapper.js
var MapMap = class {
	constructor() {
		this.mm = /* @__PURE__ */ new Map();
	}
	get(a, b) {
		const m = this.mm.get(a);
		if (m !== void 0) return m.get(b);
	}
	set(a, b, v) {
		let m = this.mm.get(a);
		if (m === void 0) this.mm.set(a, m = /* @__PURE__ */ new Map());
		m.set(b, v);
	}
};
/**
* Class that can be used to wrap a base material to generate accurate shadows when using custom vertex/fragment code in the base material
*/
var ShadowDepthWrapper = class {
	/** Gets the standalone status of the wrapper */
	get standalone() {
		return this._options?.standalone ?? false;
	}
	/** Gets the base material the wrapper is built upon */
	get baseMaterial() {
		return this._baseMaterial;
	}
	/** Gets the doNotInjectCode status of the wrapper */
	get doNotInjectCode() {
		return this._options?.doNotInjectCode ?? false;
	}
	/**
	* Instantiate a new shadow depth wrapper.
	* It works by injecting some specific code in the vertex/fragment shaders of the base material and is used by a shadow generator to
	* generate the shadow depth map. For more information, please refer to the documentation:
	* https://doc.babylonjs.com/features/featuresDeepDive/lights/shadows
	* @param baseMaterial Material to wrap
	* @param scene Define the scene the material belongs to
	* @param options Options used to create the wrapper
	*/
	constructor(baseMaterial, scene, options) {
		this._baseMaterial = baseMaterial;
		this._scene = scene ?? EngineStore.LastCreatedScene;
		this._options = options;
		this._subMeshToEffect = /* @__PURE__ */ new Map();
		this._subMeshToDepthWrapper = new MapMap();
		this._meshes = /* @__PURE__ */ new Map();
		this._onEffectCreatedObserver = this._baseMaterial.onEffectCreatedObservable.add((params) => {
			const mesh = params.subMesh?.getMesh();
			if (mesh && !this._meshes.has(mesh)) this._meshes.set(mesh, mesh.onDisposeObservable.add((mesh) => {
				const iterator = this._subMeshToEffect.keys();
				for (let key = iterator.next(); key.done !== true; key = iterator.next()) {
					const subMesh = key.value;
					if (subMesh?.getMesh() === mesh) {
						this._subMeshToEffect.delete(subMesh);
						this._deleteDepthWrapperEffect(subMesh);
					}
				}
			}));
			if (this._subMeshToEffect.get(params.subMesh)?.[0] !== params.effect) {
				this._subMeshToEffect.set(params.subMesh, [params.effect, this._scene.getEngine().currentRenderPassId]);
				this._deleteDepthWrapperEffect(params.subMesh);
			}
		});
	}
	_deleteDepthWrapperEffect(subMesh) {
		const depthWrapperEntries = this._subMeshToDepthWrapper.mm.get(subMesh);
		if (depthWrapperEntries) {
			depthWrapperEntries.forEach((depthWrapper) => {
				depthWrapper.mainDrawWrapper.effect?.dispose();
			});
			this._subMeshToDepthWrapper.mm.delete(subMesh);
		}
	}
	/**
	* Gets the effect to use to generate the depth map
	* @param subMesh subMesh to get the effect for
	* @param shadowGenerator shadow generator to get the effect for
	* @param passIdForDrawWrapper Id of the pass for which the effect from the draw wrapper must be retrieved from
	* @returns the effect to use to generate the depth map for the subMesh + shadow generator specified
	*/
	getEffect(subMesh, shadowGenerator, passIdForDrawWrapper) {
		const entry = this._subMeshToDepthWrapper.mm.get(subMesh)?.get(shadowGenerator);
		if (!entry) return null;
		let drawWrapper = entry.drawWrapper[passIdForDrawWrapper];
		if (!drawWrapper) {
			drawWrapper = entry.drawWrapper[passIdForDrawWrapper] = new DrawWrapper(this._scene.getEngine());
			drawWrapper.setEffect(entry.mainDrawWrapper.effect, entry.mainDrawWrapper.defines);
		}
		return drawWrapper;
	}
	/**
	* Invalidates cached vertex bindings for this submesh without releasing shadow draw resources.
	* @param subMesh defines the submesh whose shadow draws must be invalidated
	* @internal
	*/
	_invalidateVertexBuffers(subMesh) {
		const entries = this._subMeshToDepthWrapper.mm.get(subMesh);
		if (!entries) return;
		for (const entry of entries.values()) {
			entry.mainDrawWrapper.drawContext?._invalidateVertexBuffers?.();
			for (const drawWrapper of entry.drawWrapper) drawWrapper?.drawContext?._invalidateVertexBuffers?.();
		}
	}
	/**
	* Specifies that the submesh is ready to be used for depth rendering
	* @param subMesh submesh to check
	* @param defines the list of defines to take into account when checking the effect
	* @param shadowGenerator combined with subMesh, it defines the effect to check
	* @param useInstances specifies that instances should be used
	* @param passIdForDrawWrapper Id of the pass for which the draw wrapper should be created
	* @returns a boolean indicating that the submesh is ready or not
	*/
	isReadyForSubMesh(subMesh, defines, shadowGenerator, useInstances, passIdForDrawWrapper) {
		if (this.standalone) {
			if (!this._baseMaterial.isReadyForSubMesh(subMesh.getMesh(), subMesh, useInstances)) return false;
		}
		return this._makeEffect(subMesh, defines, shadowGenerator, passIdForDrawWrapper)?.isReady() ?? false;
	}
	/**
	* Disposes the resources
	*/
	dispose() {
		this._baseMaterial.onEffectCreatedObservable.remove(this._onEffectCreatedObserver);
		this._onEffectCreatedObserver = null;
		const iterator = this._meshes.entries();
		for (let entry = iterator.next(); entry.done !== true; entry = iterator.next()) {
			const [mesh, observer] = entry.value;
			mesh.onDisposeObservable.remove(observer);
		}
	}
	_makeEffect(subMesh, defines, shadowGenerator, passIdForDrawWrapper) {
		const engine = this._scene.getEngine();
		const origEffectAndRenderPassId = this._subMeshToEffect.get(subMesh);
		if (!origEffectAndRenderPassId) return null;
		const [origEffect, origRenderPassId] = origEffectAndRenderPassId;
		if (!origEffect.isReady()) return null;
		let params = this._subMeshToDepthWrapper.get(subMesh, shadowGenerator);
		if (!params) {
			const mainDrawWrapper = new DrawWrapper(engine);
			const originalDefines = subMesh._getDrawWrapper(origRenderPassId)?.defines;
			mainDrawWrapper.defines = typeof originalDefines === "string" ? null : originalDefines ?? null;
			params = {
				drawWrapper: [],
				mainDrawWrapper,
				depthDefines: "",
				token: RandomGUID()
			};
			params.drawWrapper[passIdForDrawWrapper] = mainDrawWrapper;
			this._subMeshToDepthWrapper.set(subMesh, shadowGenerator, params);
		}
		const join = defines.join("\n");
		if (params.mainDrawWrapper.effect) {
			if (join === params.depthDefines) return params.mainDrawWrapper.effect;
		}
		params.depthDefines = join;
		const uniforms = origEffect.getUniformNames().slice();
		let vertexCode = origEffect.vertexSourceCodeBeforeMigration, fragmentCode = origEffect.fragmentSourceCodeBeforeMigration;
		if (!vertexCode && !fragmentCode) return null;
		if (!this.doNotInjectCode) {
			const vertexNormalBiasCode = this._options && this._options.remappedVariables ? `#include<shadowMapVertexNormalBias>(${this._options.remappedVariables.join(",")})` : `#include<shadowMapVertexNormalBias>`, vertexMetricCode = this._options && this._options.remappedVariables ? `#include<shadowMapVertexMetric>(${this._options.remappedVariables.join(",")})` : `#include<shadowMapVertexMetric>`, fragmentSoftTransparentShadow = this._options && this._options.remappedVariables ? `#include<shadowMapFragmentSoftTransparentShadow>(${this._options.remappedVariables.join(",")})` : `#include<shadowMapFragmentSoftTransparentShadow>`, fragmentBlockCode = `#include<shadowMapFragment>`, vertexExtraDeclartion = `#include<shadowMapVertexExtraDeclaration>`;
			if (origEffect.shaderLanguage === 0) vertexCode = vertexCode.replace(/void\s+?main/g, `\n${vertexExtraDeclartion}\nvoid main`);
			else vertexCode = vertexCode.replace(/@vertex/g, `\n${vertexExtraDeclartion}\n@vertex`);
			vertexCode = vertexCode.replace(/#define SHADOWDEPTH_NORMALBIAS|#define CUSTOM_VERTEX_UPDATE_WORLDPOS/g, vertexNormalBiasCode);
			if (vertexCode.indexOf("#define SHADOWDEPTH_METRIC") !== -1) vertexCode = vertexCode.replace(/#define SHADOWDEPTH_METRIC/g, vertexMetricCode);
			else vertexCode = vertexCode.replace(/}\s*$/g, vertexMetricCode + "\n}");
			vertexCode = vertexCode.replace(/#define SHADER_NAME.*?\n|out vec4 glFragColor;\n/g, "");
			const hasLocationForSoftTransparentShadow = fragmentCode.indexOf("#define SHADOWDEPTH_SOFTTRANSPARENTSHADOW") >= 0 || fragmentCode.indexOf("#define CUSTOM_FRAGMENT_BEFORE_FOG") >= 0;
			const hasLocationForFragment = fragmentCode.indexOf("#define SHADOWDEPTH_FRAGMENT") !== -1;
			let fragmentCodeToInjectAtEnd = "";
			if (!hasLocationForSoftTransparentShadow) fragmentCodeToInjectAtEnd = fragmentSoftTransparentShadow + "\n";
			else fragmentCode = fragmentCode.replace(/#define SHADOWDEPTH_SOFTTRANSPARENTSHADOW|#define CUSTOM_FRAGMENT_BEFORE_FOG/g, fragmentSoftTransparentShadow);
			fragmentCode = fragmentCode.replace(/void\s+?main/g, Effect.IncludesShadersStore["shadowMapFragmentExtraDeclaration"] + "\nvoid main");
			if (hasLocationForFragment) fragmentCode = fragmentCode.replace(/#define SHADOWDEPTH_FRAGMENT/g, fragmentBlockCode);
			else fragmentCodeToInjectAtEnd += fragmentBlockCode + "\n";
			if (fragmentCodeToInjectAtEnd) fragmentCode = fragmentCode.replace(/}\s*$/g, fragmentCodeToInjectAtEnd + "}");
			uniforms.push("biasAndScaleSM", "depthValuesSM", "lightDataSM", "softTransparentShadowSM");
		}
		params.mainDrawWrapper.effect = engine.createEffect({
			vertexSource: vertexCode,
			fragmentSource: fragmentCode,
			vertexToken: params.token,
			fragmentToken: params.token
		}, {
			attributes: origEffect.getAttributesNames(),
			uniformsNames: uniforms,
			uniformBuffersNames: origEffect.getUniformBuffersNames(),
			samplers: origEffect.getSamplers(),
			defines: join + "\n" + origEffect.defines.replace("#define SHADOWS", "").replace(/#define SHADOW\d/g, ""),
			indexParameters: origEffect.getIndexParameters(),
			shaderLanguage: origEffect.shaderLanguage
		}, engine);
		for (let id = 0; id < params.drawWrapper.length; ++id) if (id !== passIdForDrawWrapper) params.drawWrapper[id]?.setEffect(params.mainDrawWrapper.effect, params.mainDrawWrapper.defines);
		return params.mainDrawWrapper.effect;
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianSplattingMaterial.pure.js
/** This file must only contain pure code and pure imports */
/**
* Computes the maximum number of Gaussian Splatting compound parts supported by the given engine.
* The limit is derived from the engine's maximum vertex uniform vectors capability.
* @param engine - The engine to compute the limit for
* @returns The maximum number of parts supported
*/
function GetGaussianSplattingMaxPartCount(engine) {
	const uniformsPerSplat = 5;
	const reservedUniforms = 40;
	const absoluteMax = 256;
	const maxUniformVectors = engine.getCaps().maxVertexUniformVectors;
	const available = Math.max(maxUniformVectors - reservedUniforms, 0);
	const maxFromUniforms = Math.floor(available / uniformsPerSplat);
	return Math.min(Math.max(maxFromUniforms, 1), absoluteMax);
}
/**
* Returns an include-guarded declaration of the `vPartIndex` varying shared by the Gaussian
* Splatting material plugins (debug, solid-color, GPU picking). More than one of these plugins can
* be attached to the same material at once; each needs `vPartIndex` to carry `splat.partIndex` from
* the vertex to the fragment stage. Without a guard each plugin injects its own `varying vPartIndex`,
* which is a duplicate declaration — fatal under WGSL ("redefinition of 'vPartIndex'"). The guard
* makes the declaration idempotent so exactly one survives regardless of how many plugins inject it.
* Inject the result at a CUSTOM_VERTEX_DEFINITIONS / CUSTOM_FRAGMENT_DEFINITIONS point.
* @param shaderLanguage - The shader language the host material is compiling.
* @returns The guarded `vPartIndex` varying declaration.
*/
function GetPartIndexVaryingDeclaration(shaderLanguage) {
	return `
#if !defined(VPARTINDEX_VARYING_DECLARED)
#define VPARTINDEX_VARYING_DECLARED
${shaderLanguage === 1 ? "varying vPartIndex: f32;" : "varying float vPartIndex;"}
#endif
`;
}
/**
* @internal
*/
var GaussianSplattingMaterialDefinesBase = class extends PrepassDefinesMixin(MaterialDefines) {};
/**
* @internal
*/
var GaussianSplattingMaterialDefines = class extends GaussianSplattingMaterialDefinesBase {
	/**
	* Constructor of the defines.
	* @param externalProperties External properties (e.g. from material plugins) to add to the defines.
	*/
	constructor(externalProperties) {
		super(externalProperties);
		/** Defines whether fog is enabled */
		this.FOG = false;
		/** Defines whether thin instances are used */
		this.THIN_INSTANCES = true;
		/** Defines whether logarithmic depth is enabled */
		this.LOGARITHMICDEPTH = false;
		/** Defines whether clip plane 1 is enabled */
		this.CLIPPLANE = false;
		/** Defines whether clip plane 2 is enabled */
		this.CLIPPLANE2 = false;
		/** Defines whether clip plane 3 is enabled */
		this.CLIPPLANE3 = false;
		/** Defines whether clip plane 4 is enabled */
		this.CLIPPLANE4 = false;
		/** Defines whether clip plane 5 is enabled */
		this.CLIPPLANE5 = false;
		/** Defines whether clip plane 6 is enabled */
		this.CLIPPLANE6 = false;
		/** Defines the spherical harmonics degree */
		this.SH_DEGREE = 0;
		/** Defines whether compensation is applied */
		this.COMPENSATION = false;
		/** Defines whether this is a compound splat */
		this.IS_COMPOUND = false;
		/** Defines the maximum number of parts (computed from engine caps at runtime) */
		this.MAX_PART_COUNT = 128;
		/** Defines whether SOG raw-texture in-shader dequantization is enabled */
		this.USE_SOG = false;
		/** Defines whether SOG v2 (codebook) dequantization is enabled */
		this.USE_SOG_V2 = false;
		this.rebuild();
	}
	/**
	* Checks if a define is part of the generated define list.
	* @param name define name to check
	* @returns true if the define exists
	*/
	hasDefine(name) {
		return this._keys.indexOf(name) !== -1;
	}
};
/**
* GaussianSplattingMaterial material used to render Gaussian Splatting
* @experimental
*/
var GaussianSplattingMaterial = class GaussianSplattingMaterial extends PushMaterial {
	/**
	* Instantiates a Gaussian Splatting Material in the given scene
	* @param name The friendly name of the material
	* @param scene The scene to add the material to
	*/
	constructor(name, scene) {
		super(name, scene);
		/**
		* Point spread function (default 0.3). Can be overriden per GS material, otherwise, using default static `KernelSize` value
		*/
		this.kernelSize = GaussianSplattingMaterial.KernelSize;
		/**
		* Minimum projected splat size, in pixels, below which a splat is discarded (default 0 = disabled).
		*/
		this.minPixelSize = GaussianSplattingMaterial.MinPixelSize;
		this._compensation = GaussianSplattingMaterial.Compensation;
		this._isDirty = false;
		this._sourceMesh = null;
		this._inverseProjection = Matrix.Identity();
		this._geometryProjectionUpdateFlag = -1;
		this._partMotionHistory = /* @__PURE__ */ new Map();
		this._renderPassObserver = null;
		this._voxelMissingTextureWarned = /* @__PURE__ */ new Set();
		this._voxelPartWorldData = /* @__PURE__ */ new Float32Array(0);
		this._voxelPartVisibilityData = [];
		this.backFaceCulling = false;
		this.shadowDepthWrapper = GaussianSplattingMaterial._MakeGaussianSplattingShadowDepthWrapper(scene, this.shaderLanguage);
	}
	/**
	* Set compensation default value is `GaussianSplattingMaterial.Compensation`
	*/
	set compensation(value) {
		this._isDirty = this._isDirty || this._compensation !== value;
		this._compensation = value;
	}
	/**
	* Get compensation
	*/
	get compensation() {
		return this._compensation;
	}
	/**
	* Gets a boolean indicating that current material needs to register RTT
	*/
	get hasRenderTargetTextures() {
		return false;
	}
	/**
	* Specifies whether or not this material should be rendered in alpha test mode.
	* @returns false
	*/
	needAlphaTesting() {
		return false;
	}
	/**
	* Specifies whether or not this material should be rendered in alpha blend mode.
	* @returns true
	*/
	needAlphaBlending() {
		return true;
	}
	static _BindViewportAndFocal(effect, camera, renderWidth, renderHeight, invViewportWidth = renderWidth) {
		effect.setFloat2("invViewport", 1 / invViewportWidth, 1 / renderHeight);
		if (camera) {
			const projection = camera.getProjectionMatrix();
			effect.setFloat2("focal", renderWidth * projection.m[0] / 2, renderHeight * projection.m[5] / 2);
		} else effect.setFloat2("focal", 1e3, 1e3);
	}
	/**
	* Checks whether the material is ready to be rendered for a given mesh.
	* @param mesh The mesh to render
	* @param subMesh The submesh to check against
	* @returns true if all the dependencies are ready (Textures, Effects...)
	*/
	isReadyForSubMesh(mesh, subMesh) {
		const useInstances = true;
		const drawWrapper = subMesh._drawWrapper;
		let defines = subMesh.materialDefines;
		if (defines && this._isDirty) defines.markAsUnprocessed();
		if (drawWrapper.effect && this.isFrozen) {
			if (drawWrapper._wasPreviouslyReady && drawWrapper._wasPreviouslyUsingInstances === useInstances) return true;
		}
		if (!subMesh.materialDefines || this.pluginManager) {
			this._callbackPluginEventGeneric(4, this._eventInfo);
			const defineNames = this._eventInfo.defineNames;
			if (!subMesh.materialDefines || defineNames && Object.keys(defineNames).some((name) => !defines.hasDefine(name))) defines = subMesh.materialDefines = new GaussianSplattingMaterialDefines(defineNames);
		}
		const scene = this.getScene();
		if (this._isReadyForSubMesh(subMesh)) return true;
		this._eventInfo.isReadyForSubMesh = true;
		this._eventInfo.defines = defines;
		this._eventInfo.subMesh = subMesh;
		this._callbackPluginEventIsReadyForSubMesh(this._eventInfo);
		if (!this._eventInfo.isReadyForSubMesh) return false;
		if (!this._sourceMesh) return false;
		const engine = scene.getEngine();
		const gsMesh = this._sourceMesh;
		MaterialHelperGeometryRendering.PrepareDefines(engine.currentRenderPassId, gsMesh, defines);
		PrepareDefinesForMisc(mesh, scene, this._useLogarithmicDepth, this.pointsCloud, this.fogEnabled, false, defines, void 0, void 0, void 0, this._isVertexOutputInvariant);
		PrepareDefinesForFrameBoundValues(scene, engine, this, defines, useInstances, null, true);
		this._eventInfo.defines = defines;
		this._eventInfo.mesh = mesh;
		this._callbackPluginEventPrepareDefinesBeforeAttributes(this._eventInfo);
		PrepareDefinesForAttributes(mesh, defines, false, false);
		this._callbackPluginEventPrepareDefines(this._eventInfo);
		if (engine.version > 1 || engine.isWebGPU) defines["SH_DEGREE"] = gsMesh.shDegree;
		defines["IS_COMPOUND"] = gsMesh.isCompound;
		defines["MAX_PART_COUNT"] = GetGaussianSplattingMaxPartCount(engine);
		if (gsMesh.isCompound && (defines.PREPASS_VELOCITY || defines.PREPASS_VELOCITY_LINEAR)) {
			defines.MAX_PART_COUNT = Math.min(defines.MAX_PART_COUNT, Math.max(1, Math.floor((engine.getCaps().maxVertexUniformVectors - 53) / 9)));
			if (gsMesh.partCount > defines.MAX_PART_COUNT) throw new Error(`GaussianSplattingMaterial "${this.name}": geometry velocity supports at most ${defines.MAX_PART_COUNT} compound parts on this engine`);
		}
		defines["USE_SOG"] = gsMesh.useSog;
		defines["USE_SOG_V2"] = gsMesh.useSog && gsMesh.sogParams?.version === 2;
		const splatMaterial = gsMesh.material;
		defines["COMPENSATION"] = splatMaterial?.compensation ?? GaussianSplattingMaterial.Compensation;
		if (defines.isDirty) {
			defines.markAsProcessed();
			scene.resetCachedMaterial();
			const attribs = GaussianSplattingMaterial._Attribs.slice();
			PrepareAttributesForInstances(attribs, defines);
			const uniforms = GaussianSplattingMaterial._Uniforms.slice();
			const samplers = GaussianSplattingMaterial._Samplers.slice();
			const uniformBuffers = GaussianSplattingMaterial._UniformBuffers.slice();
			MaterialHelperGeometryRendering.AddUniformsAndSamplers(uniforms, samplers);
			PrepareUniformsAndSamplersList({
				uniformsNames: uniforms,
				uniformBuffersNames: uniformBuffers,
				samplers,
				defines
			});
			AddClipPlaneUniforms(uniforms);
			if (!this._uniformBufferLayoutBuilt) this.buildUniformLayout();
			this._eventInfo.fallbackRank = 0;
			this._eventInfo.defines = defines;
			this._eventInfo.attributes = attribs;
			this._eventInfo.uniforms = uniforms;
			this._eventInfo.samplers = samplers;
			this._eventInfo.uniformBuffersNames = uniformBuffers;
			this._eventInfo.customCode = void 0;
			this._eventInfo.mesh = mesh;
			this._callbackPluginEventGeneric(128, this._eventInfo);
			const join = defines.toString();
			const effect = scene.getEngine().createEffect("gaussianSplatting", {
				attributes: attribs,
				uniformsNames: uniforms,
				uniformBuffersNames: uniformBuffers,
				samplers,
				defines: join,
				onCompiled: this.onCompiled,
				onError: this.onError,
				indexParameters: { SCENE_MRT_COUNT: defines.SCENE_MRT_COUNT },
				processCodeAfterIncludes: this._eventInfo.customCode,
				multiTarget: defines.PREPASS,
				shaderLanguage: this._shaderLanguage,
				extraInitializationsAsync: async () => {
					if (this._shaderLanguage === 1) await Promise.all([__vitePreload(() => import("./gaussianSplatting.fragment-CR3wArDo.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8]), import.meta.url), __vitePreload(() => import("./gaussianSplatting.vertex-C2e66ASB.js"), __vite__mapDeps([9,1,10,11,12,13,6,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,2,4,79,80,81,82,83,84,85,86,87]), import.meta.url)]);
					else await Promise.all([__vitePreload(() => import("./gaussianSplatting.fragment-BW8ZIs6F.js"), __vite__mapDeps([88,1,89,90,91,92,93,94,95]), import.meta.url), __vitePreload(() => import("./gaussianSplatting.vertex-CkiRLOHa.js"), __vite__mapDeps([96,1,97,98,99,100,101,93,102,103]), import.meta.url)]);
				}
			}, engine);
			subMesh.setEffect(effect, defines, this._materialContext);
		}
		if (!subMesh.effect || !subMesh.effect.isReady()) return false;
		defines._renderId = scene.getRenderId();
		drawWrapper._wasPreviouslyReady = true;
		drawWrapper._wasPreviouslyUsingInstances = useInstances;
		this._isDirty = false;
		return true;
	}
	/**
	* GaussianSplattingMaterial belongs to a single mesh
	* @param mesh mesh this material belongs to
	*/
	setSourceMesh(mesh) {
		if (this._sourceMesh !== mesh) this._partMotionHistory.clear();
		this._sourceMesh = mesh;
	}
	/**
	* Gets the source mesh of this material, which is the Gaussian Splatting mesh that provides the data for rendering
	* @returns The Gaussian Splatting mesh that provides the data for rendering, or null if not set
	*/
	getSourceMesh() {
		return this._sourceMesh;
	}
	/**
	* Bind material effect for a specific Gaussian Splatting mesh
	* @param mesh Gaussian splatting mesh
	* @param effect Splatting material or node material
	* @param scene scene that contains mesh and camera used for rendering
	*/
	static BindEffect(mesh, effect, scene) {
		const engine = scene.getEngine();
		const camera = scene.activeCamera;
		const renderWidth = engine.getRenderWidth() * (camera?.viewport.width ?? 1);
		const renderHeight = engine.getRenderHeight() * (camera?.viewport.height ?? 1);
		const material = mesh.material;
		const gsMaterial = material instanceof GaussianSplattingMaterial ? material : null;
		const gsMesh = gsMaterial?._sourceMesh ?? mesh.reservedDataStore?._gaussianSplattingSourceMesh;
		if (!gsMesh) return;
		const numberOfRigs = camera?.rigParent?.rigCameras.length || 1;
		GaussianSplattingMaterial._BindViewportAndFocal(effect, camera, renderWidth, renderHeight, renderWidth / numberOfRigs);
		effect.setFloat("kernelSize", gsMaterial?.kernelSize || GaussianSplattingMaterial.KernelSize);
		effect.setFloat("minPixelSize", gsMaterial ? gsMaterial.minPixelSize : GaussianSplattingMaterial.MinPixelSize);
		effect.setFloat("alpha", material?.alpha ?? 1);
		scene.bindEyePosition(effect, "eyePosition", true);
		if (gsMesh.covariancesATexture) {
			const textureSize = gsMesh.covariancesATexture.getSize();
			effect.setFloat2("dataTextureSize", textureSize.width, textureSize.height);
			effect.setTexture("covariancesATexture", gsMesh.covariancesATexture);
			effect.setTexture("covariancesBTexture", gsMesh.covariancesBTexture);
			effect.setTexture("centersTexture", gsMesh.centersTexture);
			effect.setTexture("colorsTexture", gsMesh.colorsTexture);
			if (gsMesh.useSog) GaussianSplattingMaterial._BindSogUniforms(gsMesh, effect);
			else if (gsMesh.shTextures) for (let i = 0; i < gsMesh.shTextures.length; i++) effect.setTexture(`shTexture${i}`, gsMesh.shTextures[i]);
			gsMesh.bindExtraEffectUniforms(effect);
		}
	}
	_bindGeometryRendering(effect, defines, mustRebind) {
		const sourceMesh = this._sourceMesh;
		if (!sourceMesh || !defines.PREPASS) return;
		const scene = this.getScene();
		const engine = scene.getEngine();
		const renderPassId = engine.currentRenderPassId;
		const configuration = MaterialHelperGeometryRendering.GetConfiguration(renderPassId);
		if (!configuration) return;
		MaterialHelperGeometryRendering.Bind(renderPassId, effect, sourceMesh, sourceMesh.getWorldMatrix(), this);
		MaterialHelperGeometryRendering._BindZeroAlphaDiscard(engine, effect);
		const camera = scene.activeCamera;
		if (camera) {
			if (defines.PREPASS_POSITION || defines.PREPASS_LOCAL_POSITION || defines.PREPASS_VELOCITY || defines.PREPASS_VELOCITY_LINEAR) {
				const projection = camera.getProjectionMatrix();
				if (projection.updateFlag !== this._geometryProjectionUpdateFlag) {
					projection.invertToRef(this._inverseProjection);
					this._geometryProjectionUpdateFlag = projection.updateFlag;
				}
				effect.setMatrix("inverseProjection", this._inverseProjection);
			}
			if (defines.PREPASS_NORMALIZED_VIEW_DEPTH) effect.setFloat2("geometryDepthRange", camera.minZ, camera.maxZ);
		}
		if (!mustRebind) sourceMesh.bindExtraEffectUniforms(effect);
		if (!sourceMesh.isCompound || !defines.PREPASS_VELOCITY && !defines.PREPASS_VELOCITY_LINEAR) return;
		const partCount = sourceMesh.partCount;
		let history = this._partMotionHistory.get(renderPassId);
		if (!history || history.configuration !== configuration || history.currentPartWorldMatrices.length !== partCount) {
			if (partCount > defines.MAX_PART_COUNT) throw new Error(`GaussianSplattingMaterial "${this.name}": geometry velocity supports at most ${defines.MAX_PART_COUNT} compound parts on this engine`);
			const currentPartWorldMatrices = new Array(partCount);
			for (let i = 0; i < partCount; i++) currentPartWorldMatrices[i] = sourceMesh.getWorldMatrixForPart(i).clone();
			history = {
				configuration,
				currentPartWorldMatrices,
				previousPartWorldData: new Float32Array(partCount * 16),
				lastUpdateFrameId: -1
			};
			this._partMotionHistory.set(renderPassId, history);
			this._renderPassObserver ?? (this._renderPassObserver = (engine._onReleaseRenderPassObservable ?? (engine._onReleaseRenderPassObservable = new Observable())).add((id) => this._partMotionHistory.delete(id)));
		}
		if (history.lastUpdateFrameId !== engine.frameId) {
			const consecutiveFrame = history.lastUpdateFrameId === engine.frameId - 1;
			for (let i = 0; i < partCount; i++) (consecutiveFrame ? history.currentPartWorldMatrices[i] : sourceMesh.getWorldMatrixForPart(i)).toArray(history.previousPartWorldData, i * 16);
			history.lastUpdateFrameId = engine.frameId;
		}
		effect.setMatrices("previousPartWorld", history.previousPartWorldData);
		for (let i = 0; i < partCount; i++) history.currentPartWorldMatrices[i].copyFrom(sourceMesh.getWorldMatrixForPart(i));
	}
	/**
	* Releases the material and its render-pass motion histories.
	* @param forceDisposeEffect whether associated effects should be disposed
	* @param forceDisposeTextures whether associated textures should be disposed
	* @param notBoundToMesh whether mesh references can be left unchanged
	*/
	dispose(forceDisposeEffect, forceDisposeTextures, notBoundToMesh) {
		this.getScene().getEngine()._onReleaseRenderPassObservable?.remove(this._renderPassObserver);
		this._renderPassObserver = null;
		this._partMotionHistory.clear();
		super.dispose(forceDisposeEffect, forceDisposeTextures, notBoundToMesh);
	}
	/**
	* Bind SOG dequantization uniforms + raw textures.
	* @internal
	*/
	static _BindSogUniforms(gsMesh, effect) {
		const p = gsMesh.sogParams;
		if (!p) return;
		effect.setTexture("sogQuatsTexture", gsMesh.rotationsATexture);
		if (gsMesh.shTextures && gsMesh.shTextures.length >= 2) {
			effect.setTexture("sogShNCentroidsTexture", gsMesh.shTextures[0]);
			effect.setTexture("sogShNLabelsTexture", gsMesh.shTextures[1]);
		}
		if (p.codebookTexture) effect.setTexture("sogCodebookTexture", p.codebookTexture);
		effect.setFloat3("sogMeansMin", p.meansMin[0], p.meansMin[1], p.meansMin[2]);
		effect.setFloat3("sogMeansMax", p.meansMax[0], p.meansMax[1], p.meansMax[2]);
		if (p.scalesMin && p.scalesMax) {
			effect.setFloat3("sogScalesMin", p.scalesMin[0], p.scalesMin[1], p.scalesMin[2]);
			effect.setFloat3("sogScalesMax", p.scalesMax[0], p.scalesMax[1], p.scalesMax[2]);
		}
		if (p.sh0Min && p.sh0Max) {
			effect.setFloat4("sogSh0Min", p.sh0Min[0], p.sh0Min[1], p.sh0Min[2], p.sh0Min[3]);
			effect.setFloat4("sogSh0Max", p.sh0Max[0], p.sh0Max[1], p.sh0Max[2], p.sh0Max[3]);
		}
		effect.setFloat("sogShnMin", p.shnMin ?? 0);
		effect.setFloat("sogShnMax", p.shnMax ?? 0);
		effect.setFloat("sogShCoeffCount", p.shCoeffCount ?? 0);
	}
	/**
	* Binds the submesh to this material by preparing the effect and shader to draw
	* @param world defines the world transformation matrix
	* @param mesh defines the mesh containing the submesh
	* @param subMesh defines the submesh to bind the material to
	*/
	bindForSubMesh(world, mesh, subMesh) {
		const scene = this.getScene();
		const defines = subMesh.materialDefines;
		if (!defines) return;
		const effect = subMesh.effect;
		if (!effect) return;
		this._activeEffect = effect;
		mesh.getMeshUniformBuffer().bindToEffect(effect, "Mesh");
		mesh.transferToEffect(world);
		const mustRebind = this._mustRebind(scene, effect, subMesh, mesh.visibility);
		if (mustRebind) {
			this.bindView(effect);
			this.bindViewProjection(effect);
			GaussianSplattingMaterial.BindEffect(mesh, this._activeEffect, scene);
			BindClipPlane(effect, this, scene);
		} else if (scene.getEngine()._features.needToAlwaysBindUniformBuffers) this._needToBindSceneUbo = true;
		this._bindGeometryRendering(effect, defines, mustRebind);
		BindFogParameters(scene, mesh, effect);
		if (this.useLogarithmicDepth) BindLogDepth(defines, effect, scene);
		this._eventInfo.subMesh = subMesh;
		this._callbackPluginEventBindForSubMesh(this._eventInfo);
		this._afterBind(mesh, this._activeEffect, subMesh);
	}
	static _BindEffectUniforms(gsMesh, gsMaterial, shaderMaterial, scene) {
		const engine = scene.getEngine();
		const effect = shaderMaterial.getEffect();
		const camera = scene.activeCamera;
		if (!camera) return;
		gsMesh.getMeshUniformBuffer().bindToEffect(effect, "Mesh");
		shaderMaterial.bindView(effect);
		shaderMaterial.bindViewProjection(effect);
		const renderWidth = engine.getRenderWidth() * camera.viewport.width;
		const renderHeight = engine.getRenderHeight() * camera.viewport.height;
		GaussianSplattingMaterial._BindViewportAndFocal(effect, camera, renderWidth, renderHeight);
		effect.setFloat("kernelSize", gsMaterial && gsMaterial.kernelSize ? gsMaterial.kernelSize : GaussianSplattingMaterial.KernelSize);
		effect.setFloat("minPixelSize", gsMaterial ? gsMaterial.minPixelSize : GaussianSplattingMaterial.MinPixelSize);
		effect.setFloat("alpha", gsMaterial.alpha);
		let minZ, maxZ;
		if (camera.mode === Camera.ORTHOGRAPHIC_CAMERA) {
			minZ = !engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : 1;
			maxZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : 1;
		} else {
			minZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? camera.minZ : engine.isNDCHalfZRange ? 0 : camera.minZ;
			maxZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : camera.maxZ;
		}
		effect.setFloat2("depthValues", minZ, minZ + maxZ);
		if (gsMesh.covariancesATexture) {
			const textureSize = gsMesh.covariancesATexture.getSize();
			effect.setFloat2("dataTextureSize", textureSize.width, textureSize.height);
			effect.setTexture("covariancesATexture", gsMesh.covariancesATexture);
			effect.setTexture("covariancesBTexture", gsMesh.covariancesBTexture);
			effect.setTexture("centersTexture", gsMesh.centersTexture);
			effect.setTexture("colorsTexture", gsMesh.colorsTexture);
			gsMesh.bindExtraEffectUniforms(effect);
		}
	}
	_bindVoxelEffectUniforms(gsMesh, gsMaterial, shaderMaterial) {
		if (!gsMesh.rotationsATexture) {
			gsMesh.needsRotationScaleTextures = true;
			if (!gsMesh.rotationsATexture) {
				if (gsMesh.centersTexture && !gsMesh.splatsData && !this._voxelMissingTextureWarned.has(gsMesh.uniqueId)) {
					this._voxelMissingTextureWarned.add(gsMesh.uniqueId);
					Logger.Error("IBL voxelization: GaussianSplattingMesh rotation/scale textures are not available. Create the mesh either with keepInRam=true or needsRotationScaleTextures=true to enable IBL shadow voxelization.");
				}
				return false;
			}
		}
		this._voxelMissingTextureWarned.delete(gsMesh.uniqueId);
		const effect = shaderMaterial.getEffect();
		gsMesh.getMeshUniformBuffer().bindToEffect(effect, "Mesh");
		const textureSize = gsMesh.rotationsATexture.getSize();
		effect.setFloat("alpha", gsMaterial.alpha);
		effect.setFloat2("dataTextureSize", textureSize.width, textureSize.height);
		effect.setTexture("rotationsATexture", gsMesh.rotationsATexture);
		effect.setTexture("rotationsBTexture", gsMesh.rotationsBTexture);
		effect.setTexture("rotationScaleTexture", gsMesh.rotationScaleTexture);
		effect.setTexture("centersTexture", gsMesh.centersTexture);
		effect.setTexture("colorsTexture", gsMesh.colorsTexture);
		if (gsMesh.partIndicesTexture) {
			effect.setTexture("partIndicesTexture", gsMesh.partIndicesTexture);
			const partWorldDataLength = gsMesh.partCount * 16;
			if (this._voxelPartWorldData.length !== partWorldDataLength) this._voxelPartWorldData = new Float32Array(partWorldDataLength);
			const partWorldData = this._voxelPartWorldData;
			for (let i = 0; i < gsMesh.partCount; i++) gsMesh.getWorldMatrixForPart(i).toArray(partWorldData, i * 16);
			effect.setMatrices("partWorld", partWorldData);
			const partVisibilityData = this._voxelPartVisibilityData;
			partVisibilityData.length = gsMesh.partCount;
			for (let i = 0; i < gsMesh.partCount; i++) partVisibilityData[i] = gsMesh.partVisibility[i] ?? 1;
			effect.setArray("partVisibility", partVisibilityData);
		}
		return true;
	}
	/**
	* Create a voxel rendering material for a Gaussian Splatting mesh, for use with IBL shadow voxelization.
	* The returned ShaderMaterial's onBindObservable binds the GS mesh-side uniforms (textures, alpha, dataTextureSize, part data).
	* The caller (e.g. iblShadowsVoxelRenderer) is responsible for setting the per-slab uniforms on the returned material:
	* viewMatrix, invWorldScale, nearPlane, farPlane, stepSize.
	* @param scene scene it belongs to
	* @param shaderLanguage GLSL or WGSL
	* @param maxDrawBuffers number of draw buffers (MRT outputs) per voxelization slab
	* @param compoundMesh whether the mesh is a compound mesh
	* @returns voxel rendering shader material
	*/
	makeVoxelRenderingMaterial(scene, shaderLanguage, maxDrawBuffers, compoundMesh = false) {
		const defines = [`#define MAX_DRAW_BUFFERS ${maxDrawBuffers}`];
		defines.push("#define IS_FOR_VOXELIZATION");
		if (compoundMesh) {
			defines.push("#define IS_COMPOUND 1");
			defines.push(`#define MAX_PART_COUNT ${GetGaussianSplattingMaxPartCount(scene.getEngine())}`);
		}
		const shaderMaterial = new ShaderMaterial("gaussianSplattingVoxelRender", scene, {
			vertex: "gaussianSplattingVoxel",
			fragment: "gaussianSplattingVoxel"
		}, {
			attributes: GaussianSplattingMaterial._Attribs.slice(),
			uniforms: GaussianSplattingMaterial._VoxelUniforms,
			samplers: GaussianSplattingMaterial._VoxelSamplers,
			uniformBuffers: GaussianSplattingMaterial._UniformBuffers,
			storageBuffers: shaderLanguage === 1 ? ["voxelOpacityBuffer"] : [],
			shaderLanguage,
			defines,
			needAlphaBlending: false,
			extraInitializationsAsync: async () => {
				if (shaderLanguage === 1) await Promise.all([__vitePreload(() => import("./gaussianSplattingVoxel.vertex-tat-Wc4N.js"), __vite__mapDeps([104,1,12,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,2,4,13,79,80,81,82,83,84,85,86,87]), import.meta.url), __vitePreload(() => import("./gaussianSplattingVoxel.fragment-D801FPrH.js"), __vite__mapDeps([105,1]), import.meta.url)]);
				else await Promise.all([__vitePreload(() => import("./gaussianSplattingVoxel.vertex-D98iPy1u.js"), __vite__mapDeps([106,1,99,100,103]), import.meta.url), __vitePreload(() => import("./gaussianSplattingVoxel.fragment-DoSgmjOW.js"), __vite__mapDeps([107,1]), import.meta.url)]);
			}
		});
		shaderMaterial.cullBackFaces = false;
		shaderMaterial.backFaceCulling = false;
		shaderMaterial.depthFunction = Engine.ALWAYS;
		shaderMaterial.onBindObservable.add((mesh) => {
			const gsMaterial = mesh.material;
			const gsMesh = mesh;
			this._bindVoxelEffectUniforms(gsMesh, gsMaterial, shaderMaterial);
		});
		return shaderMaterial;
	}
	/**
	* Create a depth rendering material for a Gaussian Splatting mesh
	* @param scene scene it belongs to
	* @param shaderLanguage GLSL or WGSL
	* @param alphaBlendedDepth whether to enable alpha blended depth rendering
	* @param compoundMesh whether the mesh is a compound mesh
	* @returns depth rendering shader material
	*/
	makeDepthRenderingMaterial(scene, shaderLanguage, alphaBlendedDepth = false, compoundMesh = false) {
		const defines = ["#define DEPTH_RENDER"];
		if (alphaBlendedDepth) defines.push("#define ALPHA_BLENDED_DEPTH");
		if (compoundMesh) {
			defines.push("#define IS_COMPOUND 1");
			defines.push(`#define MAX_PART_COUNT ${GetGaussianSplattingMaxPartCount(scene.getEngine())}`);
		}
		const shaderMaterial = new ShaderMaterial("gaussianSplattingDepthRender", scene, {
			vertex: "gaussianSplattingDepth",
			fragment: "gaussianSplattingDepth"
		}, {
			attributes: GaussianSplattingMaterial._Attribs.slice(),
			uniforms: GaussianSplattingMaterial._Uniforms,
			samplers: GaussianSplattingMaterial._Samplers,
			uniformBuffers: GaussianSplattingMaterial._UniformBuffers,
			shaderLanguage,
			defines,
			needAlphaBlending: alphaBlendedDepth
		});
		shaderMaterial.doNotSerialize = true;
		shaderMaterial.backFaceCulling = false;
		shaderMaterial.onBindObservable.add((mesh) => {
			const gsMaterial = mesh.material;
			const gsMesh = gsMaterial?.getSourceMesh() ?? mesh;
			GaussianSplattingMaterial._BindEffectUniforms(gsMesh, gsMaterial, shaderMaterial, scene);
		});
		return shaderMaterial;
	}
	static _MakeGaussianSplattingShadowDepthWrapper(scene, shaderLanguage) {
		const shaderMaterial = new ShaderMaterial("gaussianSplattingDepth", scene, {
			vertex: "gaussianSplattingDepth",
			fragment: "gaussianSplattingDepth"
		}, {
			attributes: GaussianSplattingMaterial._Attribs.slice(),
			uniforms: GaussianSplattingMaterial._Uniforms,
			samplers: GaussianSplattingMaterial._Samplers,
			uniformBuffers: GaussianSplattingMaterial._UniformBuffers,
			shaderLanguage
		});
		shaderMaterial.doNotSerialize = true;
		shaderMaterial.backFaceCulling = false;
		const shadowDepthWrapper = new ShadowDepthWrapper(shaderMaterial, scene, { standalone: true });
		shaderMaterial.onBindObservable.add((mesh) => {
			const gsMaterial = mesh.material;
			const gsMesh = gsMaterial?.getSourceMesh() ?? mesh;
			GaussianSplattingMaterial._BindEffectUniforms(gsMesh, gsMaterial, shaderMaterial, scene);
		});
		return shadowDepthWrapper;
	}
	/**
	* Clones the material.
	* @param name The cloned name.
	* @returns The cloned material.
	*/
	clone(name) {
		const clone = SerializationHelper.Clone(() => new GaussianSplattingMaterial(name, this.getScene()), this);
		clone.id = name;
		clone.name = name;
		this._clonePlugins(clone, "");
		return clone;
	}
	/**
	* Serializes the current material to its JSON representation.
	* @returns The JSON representation.
	*/
	serialize() {
		const serializationObject = super.serialize();
		serializationObject.customType = "BABYLON.GaussianSplattingMaterial";
		return serializationObject;
	}
	/**
	* Gets the class name of the material
	* @returns "GaussianSplattingMaterial"
	*/
	getClassName() {
		return "GaussianSplattingMaterial";
	}
	/**
	* Parse a JSON input to create back a Gaussian Splatting material.
	* @param source The JSON data to parse
	* @param scene The scene to create the parsed material in
	* @param rootUrl The root url of the assets the material depends upon
	* @returns the instantiated GaussianSplattingMaterial.
	*/
	static Parse(source, scene, rootUrl) {
		const material = SerializationHelper.Parse(() => new GaussianSplattingMaterial(source.name, scene), source, scene, rootUrl);
		Material._ParsePlugins(source, material, scene, rootUrl);
		return material;
	}
};
/**
* Point spread function (default 0.3). Can be overriden per GS material
*/
GaussianSplattingMaterial.KernelSize = .3;
/**
* Compensation
*/
GaussianSplattingMaterial.Compensation = false;
/**
* Minimum projected splat size, in pixels, below which a splat is discarded (default 0 = disabled).
* Matches PlayCanvas `minPixelSize`. Applies to all Gaussian Splatting meshes using this material.
*/
GaussianSplattingMaterial.MinPixelSize = 0;
GaussianSplattingMaterial._Attribs = [
	VertexBuffer.PositionKind,
	"splatIndex0",
	"splatIndex1",
	"splatIndex2",
	"splatIndex3"
];
GaussianSplattingMaterial._Samplers = [
	"covariancesATexture",
	"covariancesBTexture",
	"centersTexture",
	"colorsTexture",
	"shTexture0",
	"shTexture1",
	"shTexture2",
	"shTexture3",
	"shTexture4",
	"partIndicesTexture",
	"sogQuatsTexture",
	"sogShNCentroidsTexture",
	"sogShNLabelsTexture",
	"sogCodebookTexture"
];
GaussianSplattingMaterial._UniformBuffers = ["Scene", "Mesh"];
GaussianSplattingMaterial._VoxelUniforms = [
	"world",
	"dataTextureSize",
	"alpha",
	"invWorldScale",
	"viewMatrix",
	"nearPlane",
	"farPlane",
	"stepSize",
	"partWorld",
	"partVisibility",
	"axis"
];
GaussianSplattingMaterial._VoxelSamplers = [
	"rotationsATexture",
	"rotationsBTexture",
	"rotationScaleTexture",
	"centersTexture",
	"colorsTexture",
	"partIndicesTexture"
];
GaussianSplattingMaterial._Uniforms = [
	"world",
	"view",
	"projection",
	"inverseProjection",
	"vFogInfos",
	"vFogColor",
	"logarithmicDepthConstant",
	"invViewport",
	"dataTextureSize",
	"focal",
	"eyePosition",
	"kernelSize",
	"minPixelSize",
	"alpha",
	"depthValues",
	"geometryDepthRange",
	"geometryZeroAlphaDiscard",
	"partWorld",
	"previousPartWorld",
	"partVisibility",
	"sogMeansMin",
	"sogMeansMax",
	"sogScalesMin",
	"sogScalesMax",
	"sogSh0Min",
	"sogSh0Max",
	"sogShnMin",
	"sogShnMax",
	"sogShCoeffCount"
];
//#endregion
//#region node_modules/@babylonjs/core/Maths/math.scalar.js
var HCF = HighestCommonFactor;
/**
* Scalar computation library
*/
var Scalar = {
	...math_scalar_functions_exports,
	/**
	* Two pi constants convenient for computation.
	*/
	TwoPi: Math.PI * 2,
	/**
	* Returns -1 if value is negative and +1 is value is positive.
	* @param value the value
	* @returns the value itself if it's equal to zero.
	*/
	Sign: Math.sign,
	/**
	* the log2 of value.
	* @param value the value to compute log2 of
	* @returns the log2 of value.
	*/
	Log2: Math.log2,
	/**
	* Returns the highest common factor of two integers.
	* @param a first parameter
	* @param b second parameter
	* @returns HCF of a and b
	*/
	HCF
};
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingSortWorker.js
/** This file must only contain pure code and pure imports */
/**
* Message commands exchanged with the Gaussian Splatting depth-sort worker. Every message carries a
* `command` field naming the intended work, instead of inferring it from which payload is present.
*/
var GaussianSplattingSortWorkerCommand = {
	/** Main -> worker: set the source splat centers (stride 4: xyz + 1). */
	POSITIONS: "positions",
	/** Main -> worker: patch a contiguous sub-range of the existing source splat centers in place. */
	POSITIONS_UPDATE: "positionsUpdate",
	/** Main -> worker: set the compound-mesh rig node matrices. */
	PART_MATRICES: "partMatrices",
	/** Main -> worker: set the compound-mesh per-splat rig node indices. */
	PART_INDICES: "partIndices",
	/** Main -> worker: set the active source-splat ranges (flat [start0, count0, ...]). */
	INTERVALS: "intervals",
	/** Main -> worker: sort the active splats for a camera view. */
	SORT: "sort",
	/** Worker -> main: a completed sort result. */
	SORTED: "sorted"
};
/**
* Depth-sort web worker body for Gaussian Splatting meshes.
*
* The function is self-contained: it is serialized with `Function.prototype.toString()` and run
* inside a `Blob`-backed `Worker`, so it must not reference anything from its enclosing module
* (including {@link GaussianSplattingSortWorkerCommand} — the command literals are duplicated here).
*
* The intended work for each message is selected explicitly via its `command` field:
* - `positions`    set source splat centers (stride 4: xyz + 1).
* - `partMatrices` set compound-mesh rig node matrices.
* - `partIndices`  set compound-mesh per-splat rig node indices.
* - `intervals`    set active source-splat ranges (flat [start0, count0, ...]); persisted across sorts.
* - `sort`         sort the active splats for `{ worldMatrix, cameraForward, cameraPosition, depthMix,
*                  cameraId, sortRequestId, rightHanded }` and post back a `sorted` result.
*
* @param self - the worker global scope
*/
var GaussianSplattingSortWorker = function(self) {
	let positions;
	let vertexCount = 0;
	let depthMix;
	let partIndices;
	let partMatrices;
	let intervals = null;
	let sortSourceIndices;
	let sortDepths;
	let sortKeys;
	let sortCounts;
	self.onmessage = (e) => {
		const command = e.data.command;
		if (command === "positions") {
			positions = e.data.positions;
			vertexCount = e.data.vertexCount;
		} else if (command === "positionsUpdate") {
			if (positions && e.data.data) positions.set(e.data.data, e.data.offset);
		} else if (command === "partMatrices") partMatrices = e.data.partMatrices;
		else if (command === "partIndices") partIndices = e.data.partIndices;
		else if (command === "intervals") intervals = e.data.intervals;
		else if (command === "sort") {
			const cameraId = e.data.cameraId;
			const sortRequestId = e.data.sortRequestId;
			const rangeVersion = e.data.rangeVersion;
			const globalWorldMatrix = e.data.worldMatrix;
			const cameraForward = e.data.cameraForward;
			const cameraPosition = e.data.cameraPosition;
			depthMix = e.data.depthMix;
			if (!positions || !cameraForward) {
				self.postMessage({
					command: "sorted",
					depthMix,
					cameraId,
					sortRequestId,
					rangeVersion
				}, [depthMix.buffer]);
				return;
			}
			const useCountingSort = e.data.useCountingSort !== false;
			const logSortPerformance = !!e.data.logSortPerformance;
			const depthSign = e.data.rightHanded ? -1 : 1;
			const activeIntervals = intervals;
			const totalSplats = positions.length / 4;
			const emptySplatIndex = vertexCount;
			let renderSplatCount = totalSplats;
			if (activeIntervals) {
				renderSplatCount = 0;
				for (let rangeIndex = 1; rangeIndex < activeIntervals.length; rangeIndex += 2) renderSplatCount += activeIntervals[rangeIndex];
			}
			const vertexCountPadded = Math.max(renderSplatCount + 15 & -16, 16);
			const camDot = cameraForward[0] * cameraPosition[0] + cameraForward[1] * cameraPosition[1] + cameraForward[2] * cameraPosition[2];
			const computeDepthCoeffs = (m) => {
				return [
					cameraForward[0] * m[0] + cameraForward[1] * m[1] + cameraForward[2] * m[2],
					cameraForward[0] * m[4] + cameraForward[1] * m[5] + cameraForward[2] * m[6],
					cameraForward[0] * m[8] + cameraForward[1] * m[9] + cameraForward[2] * m[10],
					cameraForward[0] * m[12] + cameraForward[1] * m[13] + cameraForward[2] * m[14] - camDot
				];
			};
			const perf = globalThis.performance;
			const sortStart = logSortPerformance && perf ? perf.now() : 0;
			try {
				if (useCountingSort) {
					const outIndices = new Uint32Array(depthMix.buffer);
					if (!sortSourceIndices || sortSourceIndices.length < renderSplatCount) {
						const capacity = Math.max(renderSplatCount, 16);
						sortSourceIndices = new Uint32Array(capacity);
						sortDepths = new Float32Array(capacity);
						sortKeys = new Uint32Array(capacity);
					}
					const compound = !!(partMatrices && partMatrices.length > 0 && partIndices && partIndices.length > 0);
					let depthCoeffs = [];
					let partLen = 0;
					let a = 0;
					let b = 0;
					let c = 0;
					let d = 0;
					if (compound) {
						depthCoeffs = partMatrices.map((m) => {
							const co = computeDepthCoeffs(m);
							co[0] *= depthSign;
							co[1] *= depthSign;
							co[2] *= depthSign;
							co[3] *= depthSign;
							return co;
						});
						partLen = partIndices.length;
					} else {
						const coeff = computeDepthCoeffs(globalWorldMatrix);
						a = coeff[0] * depthSign;
						b = coeff[1] * depthSign;
						c = coeff[2] * depthSign;
						d = coeff[3] * depthSign;
					}
					let writeIndex = 0;
					let minDepth = Infinity;
					let maxDepth = -Infinity;
					const partCount = depthCoeffs.length;
					let inconsistentSnapshot = false;
					const rangeWords = activeIntervals ? activeIntervals.length : 2;
					gather: for (let r = 0; r < rangeWords; r += 2) {
						const start = activeIntervals ? activeIntervals[r] : 0;
						const end = start + (activeIntervals ? activeIntervals[r + 1] : totalSplats);
						if (compound) for (let sourceIndex = start; sourceIndex < end; sourceIndex++) {
							const o = 4 * sourceIndex;
							const rawPart = partIndices[sourceIndex < partLen ? sourceIndex : partLen - 1];
							if (rawPart >= partCount) {
								inconsistentSnapshot = true;
								break gather;
							}
							const coeff = depthCoeffs[rawPart];
							const depth = coeff[0] * positions[o] + coeff[1] * positions[o + 1] + coeff[2] * positions[o + 2] + coeff[3];
							sortSourceIndices[writeIndex] = sourceIndex;
							sortDepths[writeIndex] = depth;
							writeIndex++;
							if (depth < minDepth) minDepth = depth;
							if (depth > maxDepth) maxDepth = depth;
						}
						else for (let sourceIndex = start; sourceIndex < end; sourceIndex++) {
							const o = 4 * sourceIndex;
							const depth = a * positions[o] + b * positions[o + 1] + c * positions[o + 2] + d;
							sortSourceIndices[writeIndex] = sourceIndex;
							sortDepths[writeIndex] = depth;
							writeIndex++;
							if (depth < minDepth) minDepth = depth;
							if (depth > maxDepth) maxDepth = depth;
						}
					}
					if (inconsistentSnapshot) {
						self.postMessage({
							command: "sorted",
							depthMix,
							cameraId,
							sortRequestId,
							rangeVersion
						}, [depthMix.buffer]);
						return;
					}
					const bucketCount = 2 ** Math.max(10, Math.min(20, Math.round(Math.log2(Math.max(1, renderSplatCount) / 4)))) + 1;
					if (!sortCounts || sortCounts.length !== bucketCount) sortCounts = new Uint32Array(bucketCount);
					else sortCounts.fill(0);
					const range = maxDepth - minDepth;
					if (!(range > 1e-12)) {
						for (let k = 0; k < renderSplatCount; k++) sortKeys[k] = 0;
						sortCounts[0] = renderSplatCount;
					} else {
						const scale = (bucketCount - 1) / range;
						const maxKey = bucketCount - 1;
						for (let k = 0; k < renderSplatCount; k++) {
							let key = (maxDepth - sortDepths[k]) * scale >>> 0;
							if (key > maxKey) key = maxKey;
							sortKeys[k] = key;
							sortCounts[key]++;
						}
					}
					for (let i = 1; i < bucketCount; i++) sortCounts[i] += sortCounts[i - 1];
					for (let k = 0; k < renderSplatCount; k++) {
						const dest = --sortCounts[sortKeys[k]];
						outIndices[2 * dest] = sortSourceIndices[k];
					}
					for (let dest = renderSplatCount; dest < vertexCountPadded; dest++) outIndices[2 * dest] = emptySplatIndex;
				} else {
					const indices = new Uint32Array(depthMix.buffer);
					const floatMix = new Float32Array(depthMix.buffer);
					if (activeIntervals) {
						let writeIndex = 0;
						for (let rangeIndex = 0; rangeIndex < activeIntervals.length; rangeIndex += 2) {
							const start = activeIntervals[rangeIndex];
							const count = activeIntervals[rangeIndex + 1];
							for (let sourceIndex = start; sourceIndex < start + count; sourceIndex++) indices[2 * writeIndex++] = sourceIndex;
						}
						for (; writeIndex < vertexCountPadded; writeIndex++) indices[2 * writeIndex] = emptySplatIndex;
					} else for (let j = 0; j < vertexCountPadded; j++) indices[2 * j] = j;
					let inconsistentSnapshot = false;
					if (partMatrices && partMatrices.length > 0 && partIndices && partIndices.length > 0) {
						const depthCoeffs = partMatrices.map((m) => computeDepthCoeffs(m));
						const length = partIndices.length;
						for (let j = 0; j < vertexCountPadded; j++) {
							const sourceIndex = indices[2 * j];
							const partIndex = partIndices[Math.min(sourceIndex, length - 1)];
							if (partIndex >= depthCoeffs.length) {
								inconsistentSnapshot = true;
								break;
							}
							const coeff = depthCoeffs[partIndex];
							floatMix[2 * j + 1] = coeff[0] * positions[4 * sourceIndex + 0] + coeff[1] * positions[4 * sourceIndex + 1] + coeff[2] * positions[4 * sourceIndex + 2] + coeff[3];
							indices[2 * j + 1] = ~indices[2 * j + 1];
						}
					} else {
						const [a, b, c, d] = computeDepthCoeffs(globalWorldMatrix);
						for (let j = 0; j < vertexCountPadded; j++) {
							const sourceIndex = indices[2 * j];
							floatMix[2 * j + 1] = a * positions[4 * sourceIndex + 0] + b * positions[4 * sourceIndex + 1] + c * positions[4 * sourceIndex + 2] + d;
							indices[2 * j + 1] = ~indices[2 * j + 1];
						}
					}
					if (!inconsistentSnapshot) depthMix.sort();
				}
			} catch (sortError) {
				console.error("Gaussian splat sort worker encountered an error (will retry next frame):", sortError);
			}
			if (logSortPerformance && perf) console.log(`[GaussianSplatting] ${useCountingSort ? "counting" : "legacy"} sort: ${renderSplatCount} splats in ${(perf.now() - sortStart).toFixed(2)}ms`);
			self.postMessage({
				command: "sorted",
				depthMix,
				cameraId,
				sortRequestId,
				rangeVersion
			}, [depthMix.buffer]);
		}
	};
};
//#endregion
//#region node_modules/@babylonjs/core/Compute/computeShader.pure.js
/** This file must only contain pure code and pure imports */
/**
* The ComputeShader object lets you execute a compute shader on your GPU (if supported by the engine)
*/
var ComputeShader = (() => {
	var _a;
	let _name_decorators;
	let _name_initializers = [];
	let _name_extraInitializers = [];
	let _fastMode_decorators;
	let _fastMode_initializers = [];
	let _fastMode_extraInitializers = [];
	return _a = class ComputeShader {
		/**
		* The options used to create the shader
		*/
		get options() {
			return this._options;
		}
		/**
		* The shaderPath used to create the shader
		*/
		get shaderPath() {
			return this._shaderPath;
		}
		/**
		* Instantiates a new compute shader.
		* @param name Defines the name of the compute shader in the scene
		* @param engine Defines the engine the compute shader belongs to
		* @param shaderPath Defines the route to the shader code in one of three ways:
		*  * object: \{ compute: "custom" \}, used with ShaderStore.ShadersStoreWGSL["customComputeShader"]
		*  * object: \{ computeElement: "HTMLElementId" \}, used with shader code in script tags
		*  * object: \{ computeSource: "compute shader code string" \}, where the string contains the shader code
		*  * string: try first to find the code in ShaderStore.ShadersStoreWGSL[shaderPath + "ComputeShader"]. If not, assumes it is a file with name shaderPath.compute.fx in index.html folder.
		* @param options Define the options used to create the shader
		*/
		constructor(name, engine, shaderPath, options = {}) {
			this._bindings = {};
			this._samplers = {};
			this._contextIsDirty = false;
			/**
			* The name of the shader
			*/
			this.name = __runInitializers(this, _name_initializers, void 0);
			/**
			* When set to true, dispatch won't call isReady anymore and won't check if the underlying GPU resources should be (re)created because of a change in the inputs (texture, uniform buffer, etc.)
			* If you know that your inputs did not change since last time dispatch was called and that isReady() returns true, set this flag to true to improve performance
			*/
			this.fastMode = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _fastMode_initializers, false));
			/**
			* Callback triggered when the shader is compiled
			*/
			this.onCompiled = (__runInitializers(this, _fastMode_extraInitializers), null);
			/**
			* Callback triggered when an error occurs
			*/
			this.onError = null;
			/**
			* If set to true, the compute context will be rebuilt at the next dispatch even if in fast mode
			*/
			this.triggerContextRebuild = false;
			this.name = name;
			this._engine = engine;
			this.uniqueId = UniqueIdGenerator.UniqueId;
			if (engine.enableGPUTimingMeasurements) this.gpuTimeInFrame = new WebGPUPerfCounter();
			if (!this._engine.getCaps().supportComputeShaders) {
				Logger.Error("This engine does not support compute shaders!");
				return;
			}
			if (!options.bindingsMapping) {
				Logger.Error("You must provide the binding mappings as browsers don't support reflection for wgsl shaders yet!");
				return;
			}
			this._context = engine.createComputeContext();
			this._shaderPath = shaderPath;
			this._options = {
				bindingsMapping: {},
				defines: [],
				entryPoint: "main",
				...options
			};
		}
		/**
		* Gets the current class name of the material e.g. "ComputeShader"
		* Mainly use in serialization.
		* @returns the class name
		*/
		getClassName() {
			return "ComputeShader";
		}
		/**
		* Binds a texture to the shader
		* @param name Binding name of the texture
		* @param texture Texture to bind
		* @param bindSampler Bind the sampler corresponding to the texture (default: true). The sampler will be bound just before the binding index of the texture
		*/
		setTexture(name, texture, bindSampler = true) {
			const current = this._bindings[name];
			this._bindings[name] = {
				type: bindSampler ? 0 : 4,
				object: texture,
				indexInGroupEntries: current?.indexInGroupEntries
			};
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== texture || current.type !== this._bindings[name].type);
		}
		/**
		* Binds an internal texture to the shader
		* @param name Binding name of the texture
		* @param texture Texture to bind
		*/
		setInternalTexture(name, texture) {
			const current = this._bindings[name];
			this._bindings[name] = {
				type: 8,
				object: texture,
				indexInGroupEntries: current?.indexInGroupEntries
			};
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== texture || current.type !== this._bindings[name].type);
		}
		/**
		* Binds a storage texture to the shader
		* @param name Binding name of the texture
		* @param texture Texture to bind
		*/
		setStorageTexture(name, texture) {
			const current = this._bindings[name];
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== texture);
			this._bindings[name] = {
				type: 1,
				object: texture,
				indexInGroupEntries: current?.indexInGroupEntries
			};
		}
		/**
		* Binds an external texture to the shader
		* @param name Binding name of the texture
		* @param texture Texture to bind
		*/
		setExternalTexture(name, texture) {
			const current = this._bindings[name];
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== texture);
			this._bindings[name] = {
				type: 6,
				object: texture,
				indexInGroupEntries: current?.indexInGroupEntries
			};
		}
		/**
		* Binds a video texture to the shader (by binding the external texture attached to this video)
		* @param name Binding name of the texture
		* @param texture Texture to bind
		* @returns true if the video texture was successfully bound, else false. false will be returned if the current engine does not support external textures
		*/
		setVideoTexture(name, texture) {
			if (texture.externalTexture) {
				this.setExternalTexture(name, texture.externalTexture);
				return true;
			}
			return false;
		}
		/**
		* Binds a uniform buffer to the shader
		* @param name Binding name of the buffer
		* @param buffer Buffer to bind
		*/
		setUniformBuffer(name, buffer) {
			const current = this._bindings[name];
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== buffer);
			this._bindings[name] = {
				type: _a._BufferIsDataBuffer(buffer) ? 7 : 2,
				object: buffer,
				indexInGroupEntries: current?.indexInGroupEntries
			};
		}
		/**
		* Binds a storage buffer to the shader
		* @param name Binding name of the buffer
		* @param buffer Buffer to bind
		*/
		setStorageBuffer(name, buffer) {
			const current = this._bindings[name];
			this._contextIsDirty || (this._contextIsDirty = !current || current.object !== buffer);
			this._bindings[name] = {
				type: _a._BufferIsDataBuffer(buffer) ? 7 : 3,
				object: buffer,
				indexInGroupEntries: current?.indexInGroupEntries
			};
		}
		/**
		* Binds a texture sampler to the shader
		* @param name Binding name of the sampler
		* @param sampler Sampler to bind
		*/
		setTextureSampler(name, sampler) {
			const current = this._bindings[name];
			this._contextIsDirty || (this._contextIsDirty = !current || !sampler.compareSampler(current.object));
			this._bindings[name] = {
				type: 5,
				object: sampler,
				indexInGroupEntries: current?.indexInGroupEntries
			};
		}
		/**
		* Specifies that the compute shader is ready to be executed (the compute effect and all the resources are ready)
		* @returns true if the compute shader is ready to be executed
		*/
		isReady() {
			const effect = this._getRequestedEffect();
			for (const key in this._bindings) {
				const binding = this._bindings[key], type = binding.type, object = binding.object;
				switch (type) {
					case 0:
					case 4:
					case 1:
						if (!object.isReady()) return false;
						break;
					case 6: if (!object.isReady()) return false;
				}
			}
			if (!effect.isReady()) return false;
			return true;
		}
		_getRequestedEffect() {
			const defines = ["#define " + this._options.entryPoint];
			const shaderName = this._shaderPath;
			if (this._options.defines) for (let index = 0; index < this._options.defines.length; index++) defines.push(this._options.defines[index]);
			const join = defines.join("\n");
			if (this._cachedDefines !== join) {
				this._cachedDefines = join;
				this._effect = this._engine.createComputeEffect(shaderName, {
					defines: join,
					entryPoint: this._options.entryPoint,
					onCompiled: this.onCompiled,
					onError: this.onError,
					useExplicitComputePipelineLayout: this._options.useExplicitComputePipelineLayout
				});
			}
			return this._effect;
		}
		/**
		* Dispatches (executes) the compute shader
		* @param x Number of workgroups to execute on the X dimension
		* @param y Number of workgroups to execute on the Y dimension (default: 1)
		* @param z Number of workgroups to execute on the Z dimension (default: 1)
		* @returns True if the dispatch could be done, else false (meaning either the compute effect or at least one of the bound resources was not ready)
		*/
		dispatch(x, y, z) {
			if ((!this.fastMode || this.triggerContextRebuild) && !this._checkContext()) return false;
			this._engine.computeDispatch(this._effect, this._context, this._bindings, x, y, z, this._options.bindingsMapping, this.gpuTimeInFrame);
			return true;
		}
		/**
		* Dispatches (executes) the compute shader.
		* @param buffer Buffer containing the number of workgroups to execute on the X, Y and Z dimensions
		* @param offset Offset in the buffer where the workgroup counts are stored (default: 0)
		* @returns True if the dispatch could be done, else false (meaning either the compute effect or at least one of the bound resources was not ready)
		*/
		dispatchIndirect(buffer, offset = 0) {
			if ((!this.fastMode || this.triggerContextRebuild) && !this._checkContext()) return false;
			const dataBuffer = _a._BufferIsDataBuffer(buffer) ? buffer : buffer.getBuffer();
			this._engine.computeDispatchIndirect(this._effect, this._context, this._bindings, dataBuffer, offset, this._options.bindingsMapping, this.gpuTimeInFrame);
			return true;
		}
		_checkContext() {
			if (!this.isReady()) return false;
			for (const key in this._bindings) {
				const binding = this._bindings[key];
				if (!this._options.bindingsMapping[key]) throw new Error("ComputeShader ('" + this.name + "'): No binding mapping has been provided for the property '" + key + "'");
				switch (binding.type) {
					case 0: {
						const sampler = this._samplers[key];
						const texture = binding.object;
						if (!sampler || !texture._texture || !sampler.compareSampler(texture._texture)) {
							this._samplers[key] = new TextureSampler().setParameters(texture.wrapU, texture.wrapV, texture.wrapR, texture.anisotropicFilteringLevel, texture._texture.samplingMode, texture._texture?._comparisonFunction);
							this._contextIsDirty = true;
						}
						break;
					}
					case 6:
						this._contextIsDirty = true;
						break;
					case 2: {
						const ubo = binding.object;
						if (ubo.getBuffer() !== binding.buffer) {
							binding.buffer = ubo.getBuffer();
							this._contextIsDirty = true;
						}
						break;
					}
				}
			}
			if (this._contextIsDirty) {
				this.triggerContextRebuild = false;
				this._contextIsDirty = false;
				this._context.clear();
			}
			return true;
		}
		/**
		* Waits for the compute shader to be ready and executes it
		* @param x Number of workgroups to execute on the X dimension
		* @param y Number of workgroups to execute on the Y dimension (default: 1)
		* @param z Number of workgroups to execute on the Z dimension (default: 1)
		* @param delay Delay between the retries while the shader is not ready (in milliseconds - 10 by default)
		* @returns A promise that is resolved once the shader has been sent to the GPU, or rejected if compilation or dispatch fails or readiness times out. Note that resolution does not mean that the shader execution itself is finished!
		*/
		async dispatchWhenReady(x, y, z, delay = 10) {
			return await new Promise((resolve, reject) => {
				const throwIfCompilationFailed = () => {
					const compilationError = this._effect?.getCompilationError();
					if (compilationError && !this._effect.isReady()) throw new Error(`Compute shader '${this.name}' compilation failed: ${compilationError}`);
				};
				_RetryWithInterval(() => {
					if (this.dispatch(x, y, z)) return true;
					throwIfCompilationFailed();
					return false;
				}, resolve, reject, delay);
			});
		}
		/**
		* Serializes this compute shader in a JSON representation
		* @returns the serialized compute shader object
		*/
		serialize() {
			const serializationObject = SerializationHelper.Serialize(this);
			serializationObject.options = this._options;
			serializationObject.shaderPath = this._shaderPath;
			serializationObject.bindings = {};
			serializationObject.textures = {};
			for (const key in this._bindings) {
				const binding = this._bindings[key];
				const object = binding.object;
				switch (binding.type) {
					case 0:
					case 4:
					case 1: {
						const serializedData = object.serialize();
						if (serializedData) {
							serializationObject.textures[key] = serializedData;
							serializationObject.bindings[key] = { type: binding.type };
						}
						break;
					}
				}
			}
			return serializationObject;
		}
		static _BufferIsDataBuffer(buffer) {
			return buffer.underlyingResource !== void 0;
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
		_name_decorators = [serialize()];
		_fastMode_decorators = [serialize()];
		__esDecorate(null, null, _name_decorators, {
			kind: "field",
			name: "name",
			static: false,
			private: false,
			access: {
				has: (obj) => "name" in obj,
				get: (obj) => obj.name,
				set: (obj, value) => {
					obj.name = value;
				}
			},
			metadata: _metadata
		}, _name_initializers, _name_extraInitializers);
		__esDecorate(null, null, _fastMode_decorators, {
			kind: "field",
			name: "fastMode",
			static: false,
			private: false,
			access: {
				has: (obj) => "fastMode" in obj,
				get: (obj) => obj.fastMode,
				set: (obj, value) => {
					obj.fastMode = value;
				}
			},
			metadata: _metadata
		}, _fastMode_initializers, _fastMode_extraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
//#region node_modules/@babylonjs/core/Buffers/storageBuffer.js
/**
* This class is a small wrapper around a native buffer that can be read and/or written
*/
var StorageBuffer = class {
	/**
	* Creates a new storage buffer instance
	* @param engine The engine the buffer will be created inside
	* @param size The size of the buffer in bytes
	* @param creationFlags flags to use when creating the buffer (see undefined). The BUFFER_CREATIONFLAG_STORAGE flag will be automatically added.
	* @param label defines the label of the buffer (for debug purpose)
	*/
	constructor(engine, size, creationFlags = 3, label) {
		this._engine = engine;
		this._label = label;
		this._engine._storageBuffers.push(this);
		this._create(size, creationFlags);
	}
	_create(size, creationFlags) {
		this._bufferSize = size;
		this._creationFlags = creationFlags;
		this._buffer = this._engine.createStorageBuffer(size, creationFlags, this._label);
	}
	/** @internal */
	_rebuild() {
		this._create(this._bufferSize, this._creationFlags);
	}
	/**
	* Gets underlying native buffer
	* @returns underlying native buffer
	*/
	getBuffer() {
		return this._buffer;
	}
	/**
	* Clears the storage buffer to zeros
	* @param byteOffset the byte offset to start clearing (optional)
	* @param byteLength the byte length to clear (optional)
	*/
	clear(byteOffset, byteLength) {
		this._engine.clearStorageBuffer(this._buffer, byteOffset, byteLength);
	}
	/**
	* Updates the storage buffer
	* @param data the data used to update the storage buffer
	* @param byteOffset the byte offset of the data (optional)
	* @param byteLength the byte length of the data (optional)
	*/
	update(data, byteOffset, byteLength) {
		if (!this._buffer) return;
		this._engine.updateStorageBuffer(this._buffer, data, byteOffset, byteLength);
	}
	/**
	* Reads data from the storage buffer
	* @param offset The offset in the storage buffer to start reading from (default: 0)
	* @param size  The number of bytes to read from the storage buffer (default: capacity of the buffer)
	* @param buffer The buffer to write the data we have read from the storage buffer to (optional)
	* @param noDelay If true, a call to flushFramebuffer will be issued so that the data can be read back immediately. This can speed up data retrieval, at the cost of a small perf penalty (default: false).
	* @returns If not undefined, returns the (promise) buffer (as provided by the 4th parameter) filled with the data, else it returns a (promise) Uint8Array with the data read from the storage buffer
	*/
	async read(offset, size, buffer, noDelay) {
		return await this._engine.readFromStorageBuffer(this._buffer, offset, size, buffer, noDelay);
	}
	/**
	* Disposes the storage buffer
	*/
	dispose() {
		const storageBuffers = this._engine._storageBuffers;
		const index = storageBuffers.indexOf(this);
		if (index !== -1) {
			storageBuffers[index] = storageBuffers[storageBuffers.length - 1];
			storageBuffers.pop();
		}
		this._engine._releaseBuffer(this._buffer);
		this._buffer = null;
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Compute/computeEffect.js
/**
* Effect wrapping a compute shader and let execute (dispatch) the shader
*/
var ComputeEffect = class ComputeEffect {
	/**
	* Creates a compute effect that can be used to execute a compute shader
	* @param baseName Name of the effect
	* @param options Set of all options to create the effect
	* @param engine The engine the effect is created for
	* @param key Effect Key identifying uniquely compiled shader variants
	*/
	constructor(baseName, options, engine, key = "") {
		/**
		* String container all the define statements that should be set on the shader.
		*/
		this.defines = "";
		/**
		* Callback that will be called when the shader is compiled.
		*/
		this.onCompiled = null;
		/**
		* Callback that will be called if an error occurs during shader compilation.
		*/
		this.onError = null;
		/**
		* Unique ID of the effect.
		*/
		this.uniqueId = 0;
		/**
		* Observable that will be called when the shader is compiled.
		* It is recommended to use executeWhenCompile() or to make sure that scene.isReady() is called to get this observable raised.
		*/
		this.onCompileObservable = new Observable();
		/**
		* Observable that will be called if an error occurs during shader compilation.
		*/
		this.onErrorObservable = new Observable();
		/**
		* Observable that will be called when effect is bound.
		*/
		this.onBindObservable = new Observable();
		/**
		* @internal
		* Specifies if the effect was previously ready
		*/
		this._wasPreviouslyReady = false;
		this._isReady = false;
		this._compilationError = "";
		/** @internal */
		this._key = "";
		this._computeSourceCodeOverride = "";
		/** @internal */
		this._pipelineContext = null;
		/** @internal */
		this._computeSourceCode = "";
		/** @internal */
		this._useExplicitComputePipelineLayout = false;
		this._rawComputeSourceCode = "";
		this._shaderLanguage = 1;
		this.name = baseName;
		this._key = key;
		this._engine = engine;
		this.uniqueId = ComputeEffect._UniqueIdSeed++;
		this.defines = options.defines ?? "";
		this.onError = options.onError;
		this.onCompiled = options.onCompiled;
		this._entryPoint = options.entryPoint ?? "main";
		this._useExplicitComputePipelineLayout = !!options.useExplicitComputePipelineLayout;
		this._shaderStore = ShaderStore.GetShadersStore(this._shaderLanguage);
		this._shaderRepository = ShaderStore.GetShadersRepository(this._shaderLanguage);
		this._includeShaderStore = ShaderStore.GetIncludesShadersStore(this._shaderLanguage);
		let computeSource;
		const hostDocument = IsWindowObjectExist() ? this._engine.getHostDocument() : null;
		if (typeof baseName === "string") computeSource = baseName;
		else if (typeof baseName.computeSource === "string") computeSource = "source:" + baseName.computeSource;
		else if (typeof baseName.computeElement === "string") computeSource = hostDocument?.getElementById(baseName.computeElement) || baseName.computeElement;
		else computeSource = baseName.compute || baseName;
		const processorOptions = {
			defines: this.defines.split("\n"),
			indexParameters: void 0,
			isFragment: false,
			shouldUseHighPrecisionShader: false,
			processor: null,
			supportsUniformBuffers: this._engine.supportsUniformBuffers,
			shadersRepository: this._shaderRepository,
			includesShadersStore: this._includeShaderStore,
			version: (this._engine.version * 100).toString(),
			platformName: this._engine.shaderPlatformName,
			processingContext: null,
			isNDCHalfZRange: this._engine.isNDCHalfZRange,
			useReverseDepthBuffer: this._engine.useReverseDepthBuffer,
			processCodeAfterIncludes: (shaderType, code, defines) => {
				if (!defines) return code;
				for (const define of defines) {
					const split = define.replace("#define", "").replace(";", "").trim().split(" ");
					if (split.length === 2) {
						const key = split[0];
						const value = split[1];
						if (!isNaN(parseInt(value)) || !isNaN(parseFloat(value))) code = `const ${key} = ${value};\n` + code;
					}
				}
				return code;
			}
		};
		this._loadShader(computeSource, "Compute", "", (computeCode) => {
			Initialize(processorOptions);
			PreProcess(computeCode, processorOptions, (migratedComputeCode) => {
				this._rawComputeSourceCode = computeCode;
				if (options.processFinalCode) migratedComputeCode = options.processFinalCode(migratedComputeCode);
				const finalShaders = Finalize(migratedComputeCode, "", processorOptions);
				this._useFinalCode(finalShaders.vertexCode, baseName);
			}, this._engine);
		});
	}
	_useFinalCode(migratedCommputeCode, baseName) {
		if (baseName) {
			const compute = baseName.computeElement || baseName.compute || baseName.spectorName || baseName;
			this._computeSourceCode = "//#define SHADER_NAME compute:" + compute + "\n" + migratedCommputeCode;
		} else this._computeSourceCode = migratedCommputeCode;
		this._prepareEffect();
	}
	/**
	* Unique key for this effect
	*/
	get key() {
		return this._key;
	}
	/**
	* If the effect has been compiled and prepared.
	* @returns if the effect is compiled and prepared.
	*/
	isReady() {
		try {
			return this._isReadyInternal();
		} catch {
			return false;
		}
	}
	_isReadyInternal() {
		if (this._isReady) return true;
		if (this._pipelineContext) return this._pipelineContext.isReady;
		return false;
	}
	/**
	* The engine the effect was initialized with.
	* @returns the engine.
	*/
	getEngine() {
		return this._engine;
	}
	/**
	* The pipeline context for this effect
	* @returns the associated pipeline context
	*/
	getPipelineContext() {
		return this._pipelineContext;
	}
	/**
	* The error from the last compilation.
	* @returns the error string.
	*/
	getCompilationError() {
		return this._compilationError;
	}
	/**
	* Adds a callback to the onCompiled observable and call the callback immediately if already ready.
	* @param func The callback to be used.
	*/
	executeWhenCompiled(func) {
		if (this.isReady()) {
			func(this);
			return;
		}
		this.onCompileObservable.add((effect) => {
			func(effect);
		});
		if (!this._pipelineContext || this._pipelineContext.isAsync) this._checkIsReady(null);
	}
	_checkIsReady(previousPipelineContext) {
		_RetryWithInterval(() => this._isReadyInternal(), () => {}, (e) => {
			this._processCompilationErrors(e, previousPipelineContext);
		}, void 0, void 0, false);
	}
	_loadShader(shader, key, optionalKey, callback) {
		if (typeof HTMLElement !== "undefined") {
			if (shader instanceof HTMLElement) {
				callback(GetDOMTextContent(shader));
				return;
			}
		}
		if (shader.substring(0, 7) === "source:") {
			callback(shader.substring(7));
			return;
		}
		if (shader.substring(0, 7) === "base64:") {
			callback(window.atob(shader.substring(7)));
			return;
		}
		if (this._shaderStore[shader + key + "Shader"]) {
			callback(this._shaderStore[shader + key + "Shader"]);
			return;
		}
		if (optionalKey && this._shaderStore[shader + optionalKey + "Shader"]) {
			callback(this._shaderStore[shader + optionalKey + "Shader"]);
			return;
		}
		let shaderUrl;
		if (shader[0] === "." || shader[0] === "/" || shader.indexOf("http") > -1) shaderUrl = shader;
		else shaderUrl = this._shaderRepository + shader;
		this._engine._loadFile(shaderUrl + "." + key.toLowerCase() + ".fx", callback);
	}
	/**
	* Gets the compute shader source code of this effect
	*/
	get computeSourceCode() {
		return this._computeSourceCodeOverride ? this._computeSourceCodeOverride : this._pipelineContext?._getComputeShaderCode() ?? this._computeSourceCode;
	}
	/**
	* Gets the compute shader source code before it has been processed by the preprocessor
	*/
	get rawComputeSourceCode() {
		return this._rawComputeSourceCode;
	}
	/**
	* Prepares the effect
	* @internal
	*/
	_prepareEffect() {
		const defines = this.defines;
		const previousPipelineContext = this._pipelineContext;
		this._isReady = false;
		try {
			const engine = this._engine;
			this._pipelineContext = engine.createComputePipelineContext();
			this._pipelineContext._name = this._key;
			engine._prepareComputePipelineContext(this._pipelineContext, this._computeSourceCodeOverride ? this._computeSourceCodeOverride : this._computeSourceCode, this._rawComputeSourceCode, this._computeSourceCodeOverride ? null : defines, this._entryPoint);
			engine._executeWhenComputeStateIsCompiled(this._pipelineContext, (messages) => {
				if (messages && messages.numErrors > 0) {
					this._processCompilationErrors(messages, previousPipelineContext);
					return;
				}
				this._compilationError = "";
				this._isReady = true;
				if (this.onCompiled) this.onCompiled(this);
				this.onCompileObservable.notifyObservers(this);
				this.onCompileObservable.clear();
				if (previousPipelineContext) this.getEngine()._deleteComputePipelineContext(previousPipelineContext);
			});
			if (this._pipelineContext.isAsync) this._checkIsReady(previousPipelineContext);
		} catch (e) {
			let err = "" + e;
			if (e instanceof Error && e.stack) err = e.stack;
			this._processCompilationErrors(err, previousPipelineContext);
		}
	}
	_processCompilationErrors(e, previousPipelineContext = null) {
		this._compilationError = "";
		Logger.Error("Unable to compile compute effect:");
		if (this.defines) Logger.Error("Defines:\n" + this.defines);
		if (ComputeEffect.LogShaderCodeOnCompilationError) {
			const code = this._pipelineContext?._getComputeShaderCode();
			if (code) {
				Logger.Error("Compute code:");
				Logger.Error(code);
			}
		}
		if (typeof e === "string") {
			this._compilationError = e;
			Logger.Error("Error: " + this._compilationError);
		} else for (const message of e.messages) {
			let msg = "";
			if (message.line !== void 0) msg += "Line " + message.line + ", ";
			if (message.offset !== void 0) msg += "Offset " + message.offset + ", ";
			if (message.length !== void 0) msg += "Length " + message.length + ", ";
			msg += message.type + ": " + message.text;
			if (this._compilationError) this._compilationError += "\n";
			this._compilationError += msg;
			Logger.Error(msg);
		}
		if (previousPipelineContext) {
			this._pipelineContext = previousPipelineContext;
			this._isReady = true;
		}
		if (this.onError) this.onError(this, this._compilationError);
		this.onErrorObservable.notifyObservers(this);
	}
	/**
	* Release all associated resources.
	**/
	dispose() {
		if (this._pipelineContext) this._pipelineContext.dispose();
		this._engine._releaseComputeEffect(this);
	}
	/**
	* This function will add a new compute shader to the shader store
	* @param name the name of the shader
	* @param computeShader compute shader content
	*/
	static RegisterShader(name, computeShader) {
		ShaderStore.GetShadersStore(1)[`${name}ComputeShader`] = computeShader;
	}
};
ComputeEffect._UniqueIdSeed = 0;
/**
* Enable logging of the shader code when a compilation error occurs
*/
ComputeEffect.LogShaderCodeOnCompilationError = true;
//#endregion
//#region node_modules/@babylonjs/core/Engines/WebGPU/webgpuComputeContext.js
/** @internal */
var WebGPUComputeContext = class WebGPUComputeContext {
	getBindGroups(bindings, computePipeline, bindingsMapping) {
		if (!bindingsMapping) throw new Error("WebGPUComputeContext.getBindGroups: bindingsMapping is required until browsers support reflection for wgsl shaders!");
		if (this._bindGroups.length === 0) {
			const bindGroupEntriesExist = this._bindGroupEntries.length > 0;
			for (const key in bindings) {
				const binding = bindings[key], location = bindingsMapping[key], group = location.group, index = location.binding, type = binding.type, object = binding.object;
				let indexInGroupEntries = binding.indexInGroupEntries;
				let entries = this._bindGroupEntries[group];
				if (!entries) entries = this._bindGroupEntries[group] = [];
				switch (type) {
					case 5: {
						const sampler = object;
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) entries[indexInGroupEntries].resource = this._cacheSampler.getSampler(sampler);
						else {
							binding.indexInGroupEntries = entries.length;
							entries.push({
								binding: index,
								resource: this._cacheSampler.getSampler(sampler)
							});
						}
						break;
					}
					case 0:
					case 4: {
						const texture = object;
						const hardwareTexture = texture._texture._hardwareTexture;
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) {
							if (type === 0) entries[indexInGroupEntries++].resource = this._cacheSampler.getSampler(texture._texture);
							entries[indexInGroupEntries].resource = hardwareTexture.view;
						} else {
							binding.indexInGroupEntries = entries.length;
							if (type === 0) entries.push({
								binding: index - 1,
								resource: this._cacheSampler.getSampler(texture._texture)
							});
							entries.push({
								binding: index,
								resource: hardwareTexture.view
							});
						}
						break;
					}
					case 8: {
						const hardwareTexture = object._hardwareTexture;
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) entries[indexInGroupEntries].resource = hardwareTexture.view;
						else {
							binding.indexInGroupEntries = entries.length;
							entries.push({
								binding: index,
								resource: hardwareTexture.view
							});
						}
						break;
					}
					case 1: {
						const texture = object;
						const hardwareTexture = texture._texture._hardwareTexture;
						if ((hardwareTexture.textureAdditionalUsages & 8) === 0) Logger.Error(`computeDispatch: The texture (name=${texture.name}, uniqueId=${texture.uniqueId}) is not a storage texture!`, 50);
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) entries[indexInGroupEntries].resource = hardwareTexture.viewForWriting;
						else {
							binding.indexInGroupEntries = entries.length;
							entries.push({
								binding: index,
								resource: hardwareTexture.viewForWriting
							});
						}
						break;
					}
					case 6: {
						const externalTexture = object.underlyingResource;
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) entries[indexInGroupEntries].resource = this._device.importExternalTexture({ source: externalTexture });
						else {
							binding.indexInGroupEntries = entries.length;
							entries.push({
								binding: index,
								resource: this._device.importExternalTexture({ source: externalTexture })
							});
						}
						break;
					}
					case 2:
					case 3:
					case 7: {
						const dataBuffer = type === 7 ? object : type === 2 ? object.getBuffer() : object.getBuffer();
						const webgpuBuffer = dataBuffer.underlyingResource;
						if (indexInGroupEntries !== void 0 && bindGroupEntriesExist) {
							entries[indexInGroupEntries].resource.buffer = webgpuBuffer;
							entries[indexInGroupEntries].resource.size = dataBuffer.capacity;
						} else {
							binding.indexInGroupEntries = entries.length;
							entries.push({
								binding: index,
								resource: {
									buffer: webgpuBuffer,
									offset: 0,
									size: dataBuffer.capacity
								}
							});
						}
						break;
					}
				}
			}
			for (let i = 0; i < this._bindGroupEntries.length; ++i) {
				const entries = this._bindGroupEntries[i];
				if (!entries) {
					this._bindGroups[i] = void 0;
					continue;
				}
				this._bindGroups[i] = this._device.createBindGroup({
					layout: computePipeline.getBindGroupLayout(i),
					entries
				});
			}
			this._bindGroups.length = this._bindGroupEntries.length;
		}
		return this._bindGroups;
	}
	constructor(device, cacheSampler) {
		this._device = device;
		this._cacheSampler = cacheSampler;
		this.uniqueId = WebGPUComputeContext._Counter++;
		this._bindGroupEntries = [];
		this.clear();
	}
	clear() {
		this._bindGroups = [];
	}
};
WebGPUComputeContext._Counter = 0;
//#endregion
//#region node_modules/@babylonjs/core/Engines/WebGPU/webgpuComputePipelineContext.js
/** @internal */
var WebGPUComputePipelineContext = class {
	get isAsync() {
		return false;
	}
	get isReady() {
		if (this.isAsync) return false;
		return false;
	}
	constructor(engine) {
		this._name = "unnamed";
		this.engine = engine;
	}
	_getComputeShaderCode() {
		return this.sources?.compute;
	}
	dispose() {}
};
//#endregion
//#region node_modules/@babylonjs/core/Engines/WebGPU/Extensions/engine.computeShader.pure.js
/** This file must only contain pure code and pure imports */
var _Registered$2 = false;
var _GetComputeStorageBufferType = (source, group, binding) => {
	const declarationPattern = `(?:${`@binding\\(${binding}\\)\\s*@group\\(${group}\\)`}|${`@group\\(${group}\\)\\s*@binding\\(${binding}\\)`})\\s*var<storage\\s*,\\s*(read|read_write)>`;
	return source.match(new RegExp(declarationPattern))?.[1] === "read" ? "read-only-storage" : "storage";
};
var _GetComputeTextureViewDimension = (source, group, binding) => {
	const bindingPattern = `@binding\\(${binding}\\)\\s*@group\\(${group}\\)`;
	const groupPattern = `@group\\(${group}\\)\\s*@binding\\(${binding}\\)`;
	switch (source.match(new RegExp(`(?:${bindingPattern}|${groupPattern})\\s*var\\s+\\w+\\s*:\\s*(texture_\\w+)`))?.[1]) {
		case "texture_2d_array":
		case "texture_depth_2d_array": return "2d-array";
		case "texture_cube": return "cube";
		case "texture_cube_array": return "cube-array";
		case "texture_3d": return "3d";
		default: return "2d";
	}
};
var _GetInternalTexture = (texture) => {
	const internalTexture = texture;
	if (internalTexture._hardwareTexture !== void 0) return internalTexture;
	return texture._texture;
};
var _GetComputeTextureSampleType = (texture, textureFloatLinearFiltering) => {
	const internalTexture = _GetInternalTexture(texture);
	if (!internalTexture) return "float";
	if (internalTexture.format >= 13 && internalTexture.format <= 18) return "depth";
	if (internalTexture.type === 1 && !textureFloatLinearFiltering) return "unfilterable-float";
	return "float";
};
var _GetComputePipelineLayout = (device, bindings, bindingsMapping, shaderSource, textureFloatLinearFiltering) => {
	if (!bindingsMapping) return null;
	const bindGroupLayoutEntries = [];
	const addEntry = (group, entry) => {
		const entries = bindGroupLayoutEntries[group] ?? (bindGroupLayoutEntries[group] = []);
		const existingIndex = entries.findIndex((item) => item.binding === entry.binding);
		if (existingIndex >= 0) entries[existingIndex] = entry;
		else entries.push(entry);
	};
	for (const key in bindings) {
		const binding = bindings[key];
		const location = bindingsMapping[key];
		if (!location) continue;
		const group = location.group;
		const bindingIndex = location.binding;
		switch (binding.type) {
			case 0:
			case 4:
			case 8: {
				const sampleType = _GetComputeTextureSampleType(binding.object, textureFloatLinearFiltering);
				if (binding.type === 0) addEntry(group, {
					binding: bindingIndex - 1,
					visibility: 4,
					sampler: { type: sampleType === "unfilterable-float" ? "non-filtering" : "filtering" }
				});
				addEntry(group, {
					binding: bindingIndex,
					visibility: 4,
					texture: {
						sampleType,
						viewDimension: _GetComputeTextureViewDimension(shaderSource, group, bindingIndex),
						multisampled: false
					}
				});
				break;
			}
			case 1:
				addEntry(group, {
					binding: bindingIndex,
					visibility: 4,
					storageTexture: {
						access: "write-only",
						format: binding.object._texture._hardwareTexture.format,
						viewDimension: _GetComputeTextureViewDimension(shaderSource, group, bindingIndex)
					}
				});
				break;
			case 2:
				addEntry(group, {
					binding: bindingIndex,
					visibility: 4,
					buffer: { type: "uniform" }
				});
				break;
			case 3:
			case 7:
				addEntry(group, {
					binding: bindingIndex,
					visibility: 4,
					buffer: { type: _GetComputeStorageBufferType(shaderSource, group, bindingIndex) }
				});
				break;
			case 5:
				addEntry(group, {
					binding: bindingIndex,
					visibility: 4,
					sampler: { type: "filtering" }
				});
				break;
			case 6: addEntry(group, {
				binding: bindingIndex,
				visibility: 4,
				externalTexture: {}
			});
		}
	}
	const bindGroupLayouts = [];
	for (let i = 0; i < bindGroupLayoutEntries.length; i++) {
		const entries = bindGroupLayoutEntries[i] ?? [];
		entries.sort((a, b) => a.binding - b.binding);
		bindGroupLayouts[i] = device.createBindGroupLayout({ entries });
	}
	return device.createPipelineLayout({ bindGroupLayouts });
};
/**
* Register side effects for enginesWebGPUExtensionsEngineComputeShader.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterEnginesWebGPUExtensionsEngineComputeShader() {
	if (_Registered$2) return;
	_Registered$2 = true;
	const ComputePassDescriptor = {};
	WebGPUEngine.prototype.createComputeContext = function() {
		return new WebGPUComputeContext(this._device, this._cacheSampler);
	};
	WebGPUEngine.prototype.createComputeEffect = function(baseName, options) {
		const name = (typeof baseName === "string" ? baseName : baseName.computeToken || baseName.computeSource || baseName.computeElement || baseName.compute) + "@" + options.defines + (options.useExplicitComputePipelineLayout ? "@explicitComputePipelineLayout" : "");
		if (this._compiledComputeEffects[name]) {
			const compiledEffect = this._compiledComputeEffects[name];
			if (options.onCompiled && compiledEffect.isReady()) options.onCompiled(compiledEffect);
			return compiledEffect;
		}
		const effect = new ComputeEffect(baseName, options, this, name);
		this._compiledComputeEffects[name] = effect;
		return effect;
	};
	WebGPUEngine.prototype.createComputePipelineContext = function() {
		return new WebGPUComputePipelineContext(this);
	};
	WebGPUEngine.prototype.areAllComputeEffectsReady = function() {
		for (const key in this._compiledComputeEffects) if (!this._compiledComputeEffects[key].isReady()) return false;
		return true;
	};
	WebGPUEngine.prototype.computeDispatch = function(effect, context, bindings, x, y = 1, z = 1, bindingsMapping, gpuPerfCounter) {
		this._computeDispatch(effect, context, bindings, x, y, z, void 0, void 0, bindingsMapping, gpuPerfCounter);
	};
	WebGPUEngine.prototype.computeDispatchIndirect = function(effect, context, bindings, buffer, offset = 0, bindingsMapping, gpuPerfCounter) {
		this._computeDispatch(effect, context, bindings, void 0, void 0, void 0, buffer, offset, bindingsMapping, gpuPerfCounter);
	};
	WebGPUEngine.prototype._computeDispatch = function(effect, context, bindings, x, y, z, buffer, offset, bindingsMapping, gpuPerfCounter) {
		this._endCurrentRenderPass();
		const contextPipeline = effect._pipelineContext;
		const computeContext = context;
		if (!contextPipeline.computePipeline) {
			const explicitLayout = effect._useExplicitComputePipelineLayout ? _GetComputePipelineLayout(this._device, bindings, bindingsMapping, contextPipeline.sources?.compute ?? "", this._caps.textureFloatLinearFiltering) : null;
			computeContext.clear();
			contextPipeline.computePipeline = this._device.createComputePipeline({
				layout: explicitLayout ?? "auto",
				compute: contextPipeline.stage
			});
		}
		if (gpuPerfCounter) this._timestampQuery.startPass(ComputePassDescriptor, this._timestampIndex);
		const computePass = this._renderEncoder.beginComputePass(ComputePassDescriptor);
		computePass.setPipeline(contextPipeline.computePipeline);
		const bindGroups = computeContext.getBindGroups(bindings, contextPipeline.computePipeline, bindingsMapping);
		for (let i = 0; i < bindGroups.length; ++i) {
			const bindGroup = bindGroups[i];
			if (!bindGroup) continue;
			computePass.setBindGroup(i, bindGroup);
		}
		if (buffer !== void 0) computePass.dispatchWorkgroupsIndirect(buffer.underlyingResource, offset);
		else if (x + y + z > 0) computePass.dispatchWorkgroups(x, y, z);
		computePass.end();
		if (gpuPerfCounter) {
			this._timestampQuery.endPass(this._timestampIndex, gpuPerfCounter);
			this._timestampIndex += 2;
		}
	};
	WebGPUEngine.prototype.releaseComputeEffects = function() {
		for (const name in this._compiledComputeEffects) {
			const webGPUPipelineContextCompute = this._compiledComputeEffects[name].getPipelineContext();
			this._deleteComputePipelineContext(webGPUPipelineContextCompute);
		}
		this._compiledComputeEffects = {};
	};
	WebGPUEngine.prototype._prepareComputePipelineContext = function(pipelineContext, computeSourceCode, rawComputeSourceCode, defines, entryPoint) {
		const webGpuContext = pipelineContext;
		if (this.dbgShowShaderCode) {
			Logger.Log(defines);
			Logger.Log(computeSourceCode);
		}
		webGpuContext.sources = {
			compute: computeSourceCode,
			rawCompute: rawComputeSourceCode
		};
		webGpuContext.stage = this._createComputePipelineStageDescriptor(computeSourceCode, defines, entryPoint);
	};
	WebGPUEngine.prototype._releaseComputeEffect = function(effect) {
		if (this._compiledComputeEffects[effect._key]) {
			delete this._compiledComputeEffects[effect._key];
			this._deleteComputePipelineContext(effect.getPipelineContext());
		}
	};
	WebGPUEngine.prototype._rebuildComputeEffects = function() {
		for (const key in this._compiledComputeEffects) {
			const effect = this._compiledComputeEffects[key];
			effect._pipelineContext = null;
			effect._wasPreviouslyReady = false;
			effect._prepareEffect();
		}
	};
	WebGPUEngine.prototype._executeWhenComputeStateIsCompiled = function(pipelineContext, action) {
		pipelineContext.stage.module.getCompilationInfo().then((info) => {
			const compilationMessages = {
				numErrors: 0,
				messages: []
			};
			for (const message of info.messages) {
				if (message.type === "error") compilationMessages.numErrors++;
				compilationMessages.messages.push({
					type: message.type,
					text: message.message,
					line: message.lineNum,
					column: message.linePos,
					length: message.length,
					offset: message.offset
				});
			}
			action(compilationMessages);
		});
	};
	WebGPUEngine.prototype._deleteComputePipelineContext = function(pipelineContext) {
		if (pipelineContext) pipelineContext.dispose();
	};
	WebGPUEngine.prototype._createComputePipelineStageDescriptor = function(computeShader, defines, entryPoint) {
		if (defines) defines = "//" + defines.split("\n").join("\n//") + "\n";
		else defines = "";
		return {
			module: this._device.createShaderModule({ code: defines + computeShader }),
			entryPoint
		};
	};
}
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingGpuSorter.js
var WorkgroupSize = 256;
var SortBlockSize = 1024;
var RadixBits = 4;
var RadixBins = 16;
var BlocksPerScanChunk = 64;
var MaxScanChunks = 256;
var MaxSortKeyCount = SortBlockSize * BlocksPerScanChunk * MaxScanChunks;
var MaxDispatchGroupsPerDimension = 65535;
var MaxFloatExactSplatCount = 1 << 24;
var DefaultMaxStorageBufferSize = 134217728;
var MinKeyBits = 8;
var MaxKeyBits = 24;
var DefaultKeyBits = 16;
var ParamsByteSize = 80;
var PassParamsByteSize = 16;
var MinCapacity = 16;
var MinDepthRange = 1e-12;
/**
* Number of keys bits clamped to the supported range.
* @param keyBits requested number of sort key bits
* @returns the clamped, integral number of key bits
* @internal
*/
function _ClampGpuSortKeyBits(keyBits) {
	return Math.min(MaxKeyBits, Math.max(MinKeyBits, Math.round(keyBits)));
}
/**
* Number of radix passes needed to sort keys of a given size.
* @param keyBits number of bits of the sort keys
* @returns the number of 4-bit radix passes
* @internal
*/
function _GetGpuSortPassCount(keyBits) {
	return Math.ceil(_ClampGpuSortKeyBits(keyBits) / RadixBits);
}
/**
* Count of output slots: the active count rounded up to a multiple of 16 (16 splats per instance), at least 16.
* @param activeCount number of splats to render
* @returns the padded count
* @internal
*/
function _GetGpuSortPaddedCount(activeCount) {
	return Math.max(activeCount + 15 & -16, 16);
}
/**
* Packs flat `[start0, count0, start1, count1, ...]` splat intervals for the key shader. Each GPU entry is `(exclusive prefix of the counts, start)`.
* Empty intervals are dropped and intervals are clamped to `[0, vertexCount)`.
* @param intervals flat source-splat intervals (start, count pairs)
* @param vertexCount number of splats in the mesh
* @returns the packed entries, the number of entries and the total number of active splats
* @internal
*/
function _PackGpuSortIntervals(intervals, vertexCount) {
	const data = new Uint32Array(Math.max(intervals.length & -2, 2));
	let count = 0;
	let total = 0;
	for (let i = 0; i + 1 < intervals.length; i += 2) {
		const start = Math.min(Math.max(intervals[i], 0), vertexCount);
		const length = Math.min(Math.max(intervals[i + 1], 0), vertexCount - start);
		if (length > 0) {
			data[count * 2] = total;
			data[count * 2 + 1] = start;
			count++;
			total += length;
		}
	}
	return {
		data,
		count,
		total
	};
}
/**
* Computes the coefficients of the depth of a splat center: `depth = dot(coef.xyz, center) + coef.w`, in the same space and sign convention as the CPU sort worker
* (the signed distance along the camera forward axis, negated in right-handed scenes, so a larger value is farther).
* @param world world matrix (array of 16 numbers) transforming the splat center
* @param view view matrix (array of 16 numbers)
* @param depthSign 1 for left-handed scenes, -1 for right-handed scenes
* @param cameraPosition world camera position, or null to use the view matrix translation
* @param out receives the 4 coefficients
* @param offset index of the first coefficient in out
* @param worldOffset index of the first element of the world matrix in world (defaults to 0), so a matrix can be read from a flat array without creating a view
* @internal
*/
function _ComputeGpuSortDepthCoefficients(world, view, depthSign, cameraPosition, out, offset, worldOffset = 0) {
	const fx = view[2];
	const fy = view[6];
	const fz = view[10];
	const w = worldOffset;
	out[offset] = (fx * world[w] + fy * world[w + 1] + fz * world[w + 2]) * depthSign;
	out[offset + 1] = (fx * world[w + 4] + fy * world[w + 5] + fz * world[w + 6]) * depthSign;
	out[offset + 2] = (fx * world[w + 8] + fy * world[w + 9] + fz * world[w + 10]) * depthSign;
	const translation = fx * world[w + 12] + fy * world[w + 13] + fz * world[w + 14];
	const d = cameraPosition ? translation - (fx * cameraPosition[0] + fy * cameraPosition[1] + fz * cameraPosition[2]) : translation + view[14];
	out[offset + 3] = d * depthSign;
}
/**
* Computes the interval of depths reached by the points of a box, for one or several sets of depth coefficients.
* @param coefficients depth coefficients (4 per set)
* @param setCount number of coefficient sets
* @param boundsMin box minimum (xyz)
* @param boundsMax box maximum (xyz)
* @param result optional object receiving the interval, to avoid an allocation when called every frame
* @returns the min and max depths (the result object when provided)
* @internal
*/
function _ComputeGpuSortDepthRange(coefficients, setCount, boundsMin, boundsMax, result = {
	min: 0,
	max: 0
}) {
	let min = Infinity;
	let max = -Infinity;
	for (let set = 0; set < setCount; set++) {
		let setMin = coefficients[set * 4 + 3];
		let setMax = setMin;
		for (let axis = 0; axis < 3; axis++) {
			const a = coefficients[set * 4 + axis] * boundsMin[axis];
			const b = coefficients[set * 4 + axis] * boundsMax[axis];
			setMin += Math.min(a, b);
			setMax += Math.max(a, b);
		}
		min = Math.min(min, setMin);
		max = Math.max(max, setMax);
	}
	result.min = min;
	result.max = max;
	return result;
}
/**
* Scale converting a depth distance to a sort key: `key = (depthMax - depth) * scale`, so the farthest splat gets key 0 (sorted first).
* @param depthMin smallest depth
* @param depthMax largest depth
* @param keyBits number of bits of the sort keys
* @returns the scale, 0 when the depth range is degenerate (all keys are 0, like the CPU worker)
* @internal
*/
function _ComputeGpuSortKeyScale(depthMin, depthMax, keyBits) {
	const range = depthMax - depthMin;
	return range > MinDepthRange ? (Math.pow(2, _ClampGpuSortKeyBits(keyBits)) - 1) / range : 0;
}
/**
* Inverse of the SOG means log-transform, applied to a quantization range bound.
* @param value log-encoded value
* @returns the decoded value
* @internal
*/
function _DecodeGpuSortSogMean(value) {
	return Math.sign(value) * (Math.exp(Math.abs(value)) - 1);
}
/**
* Gets the number of splats a GPU sorter can handle on an engine: limited by the maximum storage buffer binding size (4 bytes per splat),
* and by 2^24 so that source indices are exactly representable as float32 in the instanced vertex buffer.
* @param engine the engine
* @returns the maximum number of splats (a multiple of 16)
*/
function GetGaussianSplattingGpuSorterMaxSplatCount(engine) {
	const limits = engine.currentLimits;
	const maxBytes = limits ? Math.min(limits.maxStorageBufferBindingSize ?? DefaultMaxStorageBufferSize, limits.maxBufferSize ?? DefaultMaxStorageBufferSize) : DefaultMaxStorageBufferSize;
	return Math.min(MaxFloatExactSplatCount, MaxSortKeyCount, Math.floor(maxBytes / Float32Array.BYTES_PER_ELEMENT) & -16);
}
function _RoundUp16(value) {
	return Math.ceil(value) + 15 & -16;
}
/**
* Per-view GPU buffer receiving a sorted splat index list. It can be bound as the four instanced `splatIndex0` ... `splatIndex3` vertex attributes
* of the Gaussian Splatting vertex shader (16 splats per instance), in place of the CPU-uploaded index buffer.
*
* Create it with {@link GaussianSplattingGpuSorter.createOutput}. After each successful sort, if {@link buffersVersion} changed,
* the vertex buffers were recreated (the output grew) and must be bound again.
*/
var GaussianSplattingGpuSortOutput = class {
	/**
	* @param engine the WebGPU engine
	* @param label debug label
	* @internal
	*/
	constructor(engine, label) {
		this._storageBuffer = null;
		this._vertexBuffers = [];
		this._wrapper = null;
		this._capacity = 0;
		this._buffersVersion = 0;
		/** @internal */
		this._sortedPaddedCount = 0;
		/** @internal */
		this._coefsBuffer = null;
		/** @internal */
		this._coefsCapacity = 0;
		/** @internal */
		this._keysCs = null;
		/** @internal */
		this._keysCsSog = false;
		/** @internal */
		this._keysCsCompound = false;
		/** @internal Texture views used by the keys context, which may change without replacing their BaseTexture objects. */
		this._keysCsCentersView = null;
		/** @internal */
		this._keysCsMeansHighView = null;
		/** @internal */
		this._keysCsPartIndicesView = null;
		/** @internal Sorter binding version the compute shaders of this output were last bound with. */
		this._boundSorterVersion = -1;
		/** @internal Buffers version of the output storage buffer the output shader was last bound with. */
		this._boundBuffersVersion = -1;
		/** @internal */
		this._boundCoefsBuffer = null;
		/** @internal */
		this._boundKeysCs = null;
		/** @internal */
		this._lastSortError = false;
		/** @internal */
		this._onDisposed = null;
		this._disposed = false;
		this._engine = engine;
		this._label = label;
		this._paramsBuffer = new StorageBuffer(engine, ParamsByteSize, 3, label + "_params");
		this._outputCs = new ComputeShader(label + "_output", engine, "gsSortOutput", { bindingsMapping: {
			params: {
				group: 0,
				binding: 0
			},
			vals: {
				group: 0,
				binding: 1
			},
			indexOut: {
				group: 0,
				binding: 2
			}
		} });
	}
	/**
	* The buffer holding the sorted splat indices as float32 (back-to-front), padded to a multiple of 16 with the empty splat index.
	*/
	get buffer() {
		return this._storageBuffer;
	}
	/**
	* The 4 instanced vertex buffers `splatIndex0` ... `splatIndex3` (vec4 each, stride 16 floats) viewing {@link buffer}.
	*/
	get vertexBuffers() {
		return this._vertexBuffers;
	}
	/**
	* Number of output slots written by the last successful sort: a multiple of 16 (0 before the first successful sort).
	*/
	get paddedCount() {
		return this._sortedPaddedCount;
	}
	/**
	* Number of instances to draw (16 splats per instance) after the last successful sort.
	*/
	get instanceCount() {
		return this._sortedPaddedCount >> 4;
	}
	/**
	* Incremented each time the underlying buffer and vertex buffers are recreated.
	*/
	get buffersVersion() {
		return this._buffersVersion;
	}
	/**
	* Creates (or grows) the GPU buffer so it can hold the given number of slots.
	* @param paddedCount number of slots
	* @param maxCapacity maximum capacity allowed by the device limits
	* @internal
	*/
	_ensureCapacity(paddedCount, maxCapacity) {
		if (this._storageBuffer && this._capacity >= paddedCount) return;
		const capacity = Math.max(paddedCount, Math.min(_RoundUp16(this._capacity * 1.5), maxCapacity));
		this._releaseBuffers();
		this._capacity = capacity;
		this._storageBuffer = new StorageBuffer(this._engine, capacity * Float32Array.BYTES_PER_ELEMENT, 11, this._label + "_indices");
		this._wrapper = new Buffer(this._engine, this._storageBuffer.getBuffer(), false, 16, true, true);
		for (let i = 0; i < 4; i++) this._vertexBuffers.push(this._wrapper.createVertexBuffer("splatIndex" + i, i * 4, 4));
		this._buffersVersion++;
	}
	/**
	* Releases the GPU resources.
	*/
	dispose() {
		if (this._disposed) return;
		this._disposed = true;
		this._onDisposed?.();
		this._onDisposed = null;
		this._releaseBuffers();
		this._paramsBuffer.dispose();
		this._coefsBuffer?.dispose();
		this._coefsBuffer = null;
		this._keysCs = null;
	}
	_releaseBuffers() {
		for (const vertexBuffer of this._vertexBuffers) vertexBuffer.dispose();
		this._vertexBuffers = [];
		if (this._wrapper && this._wrapper.getBuffer() !== this._storageBuffer?.getBuffer()) this._wrapper.dispose();
		this._wrapper = null;
		this._storageBuffer?.dispose();
		this._storageBuffer = null;
	}
};
function _Dispatch(cs, groups) {
	const dispatched = groups <= MaxDispatchGroupsPerDimension ? cs.dispatch(Math.max(groups, 1), 1, 1) : cs.dispatch(MaxDispatchGroupsPerDimension, Math.ceil(groups / MaxDispatchGroupsPerDimension), 1);
	if (dispatched) cs.triggerContextRebuild = false;
	return dispatched;
}
function _IsShaderReady(cs) {
	if (cs.fastMode) return true;
	if (!cs.isReady()) return false;
	cs.fastMode = true;
	cs.triggerContextRebuild = true;
	return true;
}
/**
* WebGPU compute depth sorter for Gaussian Splatting. It reproduces the ordering of the CPU sort worker (back-to-front counting sort) entirely on the GPU,
* and writes the sorted splat indices in a vertex buffer ready to be used as the instanced `splatIndex` attributes ({@link GaussianSplattingGpuSortOutput}).
*
* Pipeline of a sort (all dispatches are enqueued on the engine's command encoder, without any CPU readback):
*   1. keys: for each active splat, compute the view depth and quantize it to a `keyBits`-bit key (farthest = smallest). Supports splat intervals,
*      compound parts (per-part matrices) and SOG decoded means.
*   2. a stable LSD radix sort with 4-bit digits, `ceil(keyBits / 4)` passes of count, scan (2 levels) and scatter. No subgroup operation is required.
*   3. output: writes the sorted indices as float32, padding to a multiple of 16 with `vertexCount`.
*
* Usage constraints:
* - {@link sort} ends the current render pass: call it outside of any render pass (e.g. in `onBeforeRenderObservable` / `onBeforeCameraRenderObservable`).
* - Uniform-like data is written with queue writes, which take effect before the whole frame's commands. So call {@link sort} at most once per output and per frame, and do not
*   change the source, the intervals or the part matrices between two sorts of the same frame.
* - If the textures given to {@link setSource} are recreated, call {@link setSource} again.
* - The compute shaders and the WebGPU compute engine extension are loaded by {@link GaussianSplattingGpuSorter.LoadDependenciesAsync}: await it before the first {@link sort}.
* Until it has completed, {@link sort} returns false without enqueuing anything.
* @experimental
*/
var GaussianSplattingGpuSorter = class GaussianSplattingGpuSorter {
	/**
	* Whether GPU sorting is available on an engine: a WebGPU engine with compute shader support.
	* @param engine the engine
	* @returns true if a {@link GaussianSplattingGpuSorter} can be created
	*/
	static IsSupported(engine) {
		return !!engine && engine.isWebGPU && !!engine.getCaps().supportComputeShaders;
	}
	/**
	* Gets the maximum number of splats the sorter can sort on an engine.
	* @param engine the engine
	* @returns the maximum splat count
	*/
	static GetMaxSupportedSplatCount(engine) {
		return GetGaussianSplattingGpuSorterMaxSplatCount(engine);
	}
	/**
	* Registers the WebGPU compute engine extension and loads the compute shaders of the sorter. The result is cached: calling it again returns the same promise.
	* It must have completed before the first {@link sort} (which returns false until then). If loading fails, the promise rejects and the next call retries.
	* @returns a promise resolved when the dependencies are ready
	*/
	static async LoadDependenciesAsync() {
		if (GaussianSplattingGpuSorter._DependenciesReady) return;
		GaussianSplattingGpuSorter._DependenciesPromise ?? (GaussianSplattingGpuSorter._DependenciesPromise = (async () => {
			try {
				RegisterEnginesWebGPUExtensionsEngineComputeShader();
				await Promise.all([
					__vitePreload(() => import("./gsSortKeys.compute-DbT_6Orx.js"), __vite__mapDeps([108,1]), import.meta.url),
					__vitePreload(() => import("./gsSortCount.compute-YdQ8rkQr.js"), __vite__mapDeps([109,1]), import.meta.url),
					__vitePreload(() => import("./gsSortScanLocal.compute-Dgz9GhLP.js"), __vite__mapDeps([110,1]), import.meta.url),
					__vitePreload(() => import("./gsSortScanSums.compute-BvwN3MRQ.js"), __vite__mapDeps([111,1]), import.meta.url),
					__vitePreload(() => import("./gsSortScatter.compute-BpCvXOoY.js"), __vite__mapDeps([112,1]), import.meta.url),
					__vitePreload(() => import("./gsSortOutput.compute-DtyDT82K.js"), __vite__mapDeps([113,1]), import.meta.url)
				]);
				GaussianSplattingGpuSorter._DependenciesReady = true;
			} catch (e) {
				GaussianSplattingGpuSorter._DependenciesPromise = null;
				throw e;
			}
		})());
		await GaussianSplattingGpuSorter._DependenciesPromise;
	}
	/**
	* Creates a GPU sorter. Shaders are compiled asynchronously: {@link sort} returns false until they are ready.
	* Await {@link GaussianSplattingGpuSorter.LoadDependenciesAsync} before the first {@link sort}.
	* @param engine the WebGPU engine
	* @param name debug name
	* @param keyBits number of bits of the depth sort keys (8 to 24, default 16). Each 4 bits cost one radix pass; 16 bits is enough for most scenes.
	*/
	constructor(engine, name = "GaussianSplattingGpuSorter", keyBits = DefaultKeyBits) {
		this._vertexCount = 0;
		this._textureWidth = 0;
		this._centersTexture = null;
		this._meansHighTexture = null;
		this._partIndicesTexture = null;
		this._meansMin = /* @__PURE__ */ new Float32Array(4);
		this._meansMax = /* @__PURE__ */ new Float32Array(4);
		this._boundsMin = null;
		this._boundsMax = null;
		this._partMatrices = null;
		this._partCount = 0;
		this._rawIntervals = null;
		this._packedIntervals = null;
		this._intervalCount = 0;
		this._intervalsDirty = true;
		this._intervalsValid = true;
		this._activeCount = 0;
		this._bindingsVersion = 0;
		this._sortShadersBoundVersion = -1;
		this._capacity = 0;
		this._keysA = null;
		this._keysB = null;
		this._valsA = null;
		this._valsB = null;
		this._sumTable = null;
		this._intervalsBuffer = null;
		this._intervalsCapacity = 0;
		this._passParams = [];
		this._passParamsActiveCount = -1;
		this._passData = /* @__PURE__ */ new Uint32Array(4);
		this._countCs = [];
		this._scatterCs = [];
		this._paramsData = /* @__PURE__ */ new ArrayBuffer(ParamsByteSize);
		this._paramsU32 = new Uint32Array(this._paramsData);
		this._paramsF32 = new Float32Array(this._paramsData);
		this._coefs = /* @__PURE__ */ new Float32Array(4);
		this._depthRange = {
			min: 0,
			max: 0
		};
		this._outputs = [];
		this._disposed = false;
		if (!GaussianSplattingGpuSorter.IsSupported(engine)) throw new Error("GaussianSplattingGpuSorter requires a WebGPU engine with compute shader support.");
		RegisterEnginesWebGPUExtensionsEngineComputeShader();
		this._engine = engine;
		this._name = name;
		this._keyBits = _ClampGpuSortKeyBits(keyBits);
		this._passCount = _GetGpuSortPassCount(this._keyBits);
		this._maxSplatCount = GetGaussianSplattingGpuSorterMaxSplatCount(engine);
		const limits = this._engine.currentLimits;
		this._maxIntervalCount = Math.floor(Math.min(limits?.maxStorageBufferBindingSize ?? DefaultMaxStorageBufferSize, limits?.maxBufferSize ?? DefaultMaxStorageBufferSize) / (2 * Uint32Array.BYTES_PER_ELEMENT));
		const passBindings = { params: {
			group: 0,
			binding: 0
		} };
		this._chunkSums = new StorageBuffer(this._engine, MaxScanChunks * Uint32Array.BYTES_PER_ELEMENT, 3, name + "_chunkSums");
		for (let pass = 0; pass < this._passCount; pass++) {
			this._passParams.push(new StorageBuffer(this._engine, PassParamsByteSize, 3, name + "_passParams" + pass));
			this._countCs.push(new ComputeShader(name + "_count" + pass, engine, "gsSortCount", { bindingsMapping: {
				...passBindings,
				keysIn: {
					group: 0,
					binding: 1
				},
				sumTable: {
					group: 0,
					binding: 2
				}
			} }));
			this._scatterCs.push(new ComputeShader(name + "_scatter" + pass, engine, "gsSortScatter", { bindingsMapping: {
				...passBindings,
				keysIn: {
					group: 0,
					binding: 1
				},
				valsIn: {
					group: 0,
					binding: 2
				},
				keysOut: {
					group: 0,
					binding: 3
				},
				valsOut: {
					group: 0,
					binding: 4
				},
				sumTable: {
					group: 0,
					binding: 5
				},
				chunkSums: {
					group: 0,
					binding: 6
				}
			} }));
		}
		this._scanLocalCs = new ComputeShader(name + "_scanLocal", engine, "gsSortScanLocal", { bindingsMapping: {
			...passBindings,
			sumTable: {
				group: 0,
				binding: 1
			},
			chunkSums: {
				group: 0,
				binding: 2
			}
		} });
		this._scanSumsCs = new ComputeShader(name + "_scanSums", engine, "gsSortScanSums", { bindingsMapping: {
			...passBindings,
			chunkSums: {
				group: 0,
				binding: 1
			}
		} });
	}
	/**
	* Number of splats rendered after applying the intervals (the number of keys sorted).
	*/
	get activeCount() {
		return this._activeCount;
	}
	/**
	* Number of output slots (activeCount rounded up to a multiple of 16).
	*/
	get paddedCount() {
		return _GetGpuSortPaddedCount(this._activeCount);
	}
	/**
	* Number of bits of the depth sort keys.
	*/
	get keyBits() {
		return this._keyBits;
	}
	/**
	* Sets the splat data to sort.
	* @param source the source textures and layout
	* @returns false (and logs an error) if the source or active interval count exceeds {@link GaussianSplattingGpuSorter.GetMaxSupportedSplatCount}
	*/
	setSource(source) {
		if (source.vertexCount > this._maxSplatCount) {
			Logger.Error(`${this._name}: ${source.vertexCount} splats exceeds the GPU sorter limit of ${this._maxSplatCount}.`);
			return false;
		}
		this._vertexCount = source.vertexCount;
		this._textureWidth = source.textureWidth;
		this._bindingsVersion++;
		this._centersTexture = source.centersTexture;
		this._partIndicesTexture = source.partIndicesTexture ?? null;
		this._meansHighTexture = source.sog?.meansHighTexture ?? null;
		this._boundsMin = null;
		this._boundsMax = null;
		if (source.sog) {
			this._meansMin.fill(0);
			this._meansMax.fill(0);
			this._boundsMin = /* @__PURE__ */ new Float32Array(3);
			this._boundsMax = /* @__PURE__ */ new Float32Array(3);
			for (let i = 0; i < 3; i++) {
				this._meansMin[i] = source.sog.meansMin[i];
				this._meansMax[i] = source.sog.meansMax[i];
				this._boundsMin[i] = _DecodeGpuSortSogMean(source.sog.meansMin[i]);
				this._boundsMax[i] = _DecodeGpuSortSogMean(source.sog.meansMax[i]);
			}
		} else if (source.boundsMin && source.boundsMax) {
			this._boundsMin = Float32Array.from(source.boundsMin);
			this._boundsMax = Float32Array.from(source.boundsMax);
		}
		return this._refreshIntervals();
	}
	/**
	* Sets the transform of each part of a compound mesh. Used instead of the world matrix given to {@link sort} when a part indices texture was set in {@link setSource}.
	* The matrices are copied: call this again when they change.
	* @param matrices one matrix per part, or a flat array of 16 floats per part, or null for a non-compound mesh
	*/
	setPartMatrices(matrices) {
		if (!matrices || matrices.length === 0) {
			this._partCount = 0;
			return;
		}
		const isFlat = typeof matrices[0] === "number";
		const count = isFlat ? Math.floor(matrices.length / 16) : matrices.length;
		if (!this._partMatrices || this._partMatrices.length < count * 16) this._partMatrices = new Float32Array(count * 16);
		for (let i = 0; i < count; i++) for (let j = 0; j < 16; j++) this._partMatrices[i * 16 + j] = isFlat ? matrices[i * 16 + j] : matrices[i].m[j];
		this._partCount = count;
	}
	/**
	* Restricts the sort to ranges of source splats, like the CPU worker's `intervals` message.
	* @param intervals flat `[start0, count0, start1, count1, ...]` (start, COUNT pairs), or null to sort every splat
	* @returns false (and logs an error) if the packed intervals or padded active count exceed the scan or device storage-buffer limits.
	* Overlapping intervals count each occurrence. Sorting is disabled until valid intervals or a valid source are set.
	*/
	setIntervals(intervals) {
		this._rawIntervals = intervals ? Uint32Array.from(intervals) : null;
		return this._refreshIntervals();
	}
	/**
	* Creates an output receiving the sorted indices of one view. Use one output per camera that is sorted independently.
	* @returns the new output
	*/
	createOutput() {
		if (!this._intervalsValid) throw new Error(`${this._name}: cannot create an output for unsupported active intervals.`);
		const output = new GaussianSplattingGpuSortOutput(this._engine, this._name + "_out" + this._outputs.length);
		output._ensureCapacity(this.paddedCount, this._maxSplatCount);
		this._outputs.push(output);
		output._onDisposed = () => {
			const index = this._outputs.indexOf(output);
			if (index >= 0) this._outputs.splice(index, 1);
		};
		return output;
	}
	/**
	* Enqueues the sort of the active splats for a view. Call it outside of any render pass, once per output and per frame.
	* @param output the output receiving the sorted indices
	* @param worldMatrix world matrix of the mesh (ignored for compound meshes, which use the part matrices)
	* @param viewMatrix view matrix of the camera
	* @param options handedness, camera position and depth range
	* @returns false if nothing was enqueued (unsupported active intervals, shaders still compiling, no source, or no depth range), true otherwise
	*/
	sort(output, worldMatrix, viewMatrix, options) {
		if (this._disposed || !this._intervalsValid || !this._centersTexture || !GaussianSplattingGpuSorter._DependenciesReady) return false;
		const sog = !!this._meansHighTexture;
		const compound = !!this._partIndicesTexture && this._partCount > 0 && !!this._partMatrices;
		const coefCount = compound ? this._partCount : 1;
		const activeCount = this._activeCount;
		const paddedCount = this.paddedCount;
		this._ensureCapacity(Math.max(activeCount, MinCapacity));
		output._ensureCapacity(paddedCount, this._maxSplatCount);
		this._ensureIntervalsBuffer();
		this._ensureCoefsBuffer(output, coefCount);
		const keysCs = this._getKeysComputeShader(output, sog, compound);
		this._bindResources(output, keysCs, sog, compound);
		if (!this._isReady(keysCs, output)) return false;
		const depthSign = options?.rightHanded ? -1 : 1;
		const cameraPosition = options?.cameraPosition ?? null;
		if (this._coefs.length < coefCount * 4) this._coefs = new Float32Array(coefCount * 4);
		if (compound) {
			const partMatrices = this._partMatrices;
			for (let i = 0; i < coefCount; i++) _ComputeGpuSortDepthCoefficients(partMatrices, viewMatrix.m, depthSign, cameraPosition, this._coefs, i * 4, i * 16);
		} else _ComputeGpuSortDepthCoefficients(worldMatrix.m, viewMatrix.m, depthSign, cameraPosition, this._coefs, 0);
		let range = options?.depthRange;
		if (!range && this._boundsMin && this._boundsMax) range = _ComputeGpuSortDepthRange(this._coefs, coefCount, this._boundsMin, this._boundsMax, this._depthRange);
		if (!range) {
			if (!output._lastSortError) {
				Logger.Error(`${this._name}: no depth range available. Provide options.depthRange or source bounds.`);
				output._lastSortError = true;
			}
			return false;
		}
		output._lastSortError = false;
		this._writeParams(output, coefCount, range.min, range.max);
		output._coefsBuffer.update(this._coefs, 0, coefCount * 4 * Float32Array.BYTES_PER_ELEMENT);
		this._writeIntervals();
		this._writePassParams(activeCount);
		if (activeCount > 0 && !this._dispatchSort(keysCs, activeCount)) return false;
		if (!_Dispatch(output._outputCs, Math.ceil(paddedCount / WorkgroupSize))) return false;
		output._sortedPaddedCount = paddedCount;
		return true;
	}
	/**
	* Releases all the GPU resources, including the outputs created by {@link createOutput}.
	*/
	dispose() {
		this._disposed = true;
		const outputs = this._outputs.slice();
		for (const output of outputs) output.dispose();
		this._outputs.length = 0;
		this._releaseSortBuffers();
		this._intervalsBuffer?.dispose();
		this._intervalsBuffer = null;
		this._chunkSums.dispose();
		for (const buffer of this._passParams) buffer.dispose();
		this._passParams.length = 0;
		this._centersTexture = null;
		this._meansHighTexture = null;
		this._partIndicesTexture = null;
	}
	_refreshIntervals() {
		if (this._rawIntervals) {
			const packed = _PackGpuSortIntervals(this._rawIntervals, this._vertexCount);
			this._packedIntervals = packed.data;
			this._intervalCount = packed.count;
			this._activeCount = packed.total;
		} else {
			this._packedIntervals = null;
			this._intervalCount = 0;
			this._activeCount = this._vertexCount;
		}
		this._intervalsDirty = true;
		this._intervalsValid = this._activeCount <= this._maxSplatCount && this.paddedCount <= this._maxSplatCount;
		if (!this._intervalsValid) Logger.Error(`${this._name}: ${this._activeCount} active splats exceeds the GPU sorter limit of ${this._maxSplatCount}.`);
		if (Math.max(this._intervalCount, 2) > this._maxIntervalCount) {
			this._intervalsValid = false;
			Logger.Error(`${this._name}: ${this._intervalCount} intervals exceeds the GPU sorter limit of ${this._maxIntervalCount}.`);
		}
		return this._intervalsValid;
	}
	_releaseSortBuffers() {
		this._keysA?.dispose();
		this._keysB?.dispose();
		this._valsA?.dispose();
		this._valsB?.dispose();
		this._sumTable?.dispose();
		this._keysA = this._keysB = this._valsA = this._valsB = this._sumTable = null;
		this._capacity = 0;
		this._passParamsActiveCount = -1;
		this._bindingsVersion++;
	}
	_ensureCapacity(needed) {
		if (this._keysA && this._capacity >= needed) return;
		const capacity = Math.max(needed, Math.min(Math.ceil(this._capacity * 1.5), this._maxSplatCount));
		this._releaseSortBuffers();
		this._capacity = capacity;
		const bytes = _RoundUp16(capacity) * Uint32Array.BYTES_PER_ELEMENT;
		const create = (label, size) => new StorageBuffer(this._engine, size, 3, this._name + label);
		this._keysA = create("_keysA", bytes);
		this._keysB = create("_keysB", bytes);
		this._valsA = create("_valsA", bytes);
		this._valsB = create("_valsB", bytes);
		this._sumTable = create("_sumTable", RadixBins * Math.ceil(capacity / SortBlockSize) * Uint32Array.BYTES_PER_ELEMENT);
	}
	_ensureIntervalsBuffer() {
		const entries = Math.max(this._intervalCount, 2);
		if (this._intervalsBuffer && this._intervalsCapacity >= entries) return;
		this._intervalsBuffer?.dispose();
		this._intervalsCapacity = Math.max(entries, Math.min(Math.ceil(this._intervalsCapacity * 1.5), this._maxIntervalCount));
		this._intervalsBuffer = new StorageBuffer(this._engine, this._intervalsCapacity * 2 * Uint32Array.BYTES_PER_ELEMENT, 3, this._name + "_intervals");
		this._intervalsDirty = true;
		this._bindingsVersion++;
	}
	_ensureCoefsBuffer(output, coefCount) {
		if (output._coefsBuffer && output._coefsCapacity >= coefCount) return;
		output._coefsBuffer?.dispose();
		output._coefsCapacity = Math.max(coefCount, 1);
		output._coefsBuffer = new StorageBuffer(this._engine, output._coefsCapacity * 4 * Float32Array.BYTES_PER_ELEMENT, 3, this._name + "_coefs");
	}
	_getKeysComputeShader(output, sog, compound) {
		const centersView = this._centersTexture?.getInternalTexture()?._hardwareTexture?.view ?? null;
		const meansHighView = sog ? this._meansHighTexture?.getInternalTexture()?._hardwareTexture?.view ?? null : null;
		const partIndicesView = compound ? this._partIndicesTexture?.getInternalTexture()?._hardwareTexture?.view ?? null : null;
		if (!output._keysCs || output._keysCsSog !== sog || output._keysCsCompound !== compound || output._keysCsCentersView !== centersView || output._keysCsMeansHighView !== meansHighView || output._keysCsPartIndicesView !== partIndicesView) {
			const bindingsMapping = {
				params: {
					group: 0,
					binding: 0
				},
				intervals: {
					group: 0,
					binding: 1
				},
				coefs: {
					group: 0,
					binding: 2
				},
				keys: {
					group: 0,
					binding: 3
				},
				vals: {
					group: 0,
					binding: 4
				},
				centersTexture: {
					group: 0,
					binding: 5
				}
			};
			const defines = [];
			if (sog) {
				bindingsMapping.meansUTexture = {
					group: 0,
					binding: 6
				};
				defines.push("#define USE_SOG");
			}
			if (compound) {
				bindingsMapping.partIndicesTexture = {
					group: 0,
					binding: 7
				};
				defines.push("#define COMPOUND");
			}
			const key = `${sog ? "S" : ""}${compound ? "C" : ""}`;
			output._keysCs = new ComputeShader(this._name + "_keys" + key, this._engine, "gsSortKeys", {
				bindingsMapping,
				defines,
				useExplicitComputePipelineLayout: true
			});
			output._keysCsSog = sog;
			output._keysCsCompound = compound;
			output._keysCsCentersView = centersView;
			output._keysCsMeansHighView = meansHighView;
			output._keysCsPartIndicesView = partIndicesView;
		}
		return output._keysCs;
	}
	_bindResources(output, keysCs, sog, compound) {
		if (this._sortShadersBoundVersion !== this._bindingsVersion) {
			this._sortShadersBoundVersion = this._bindingsVersion;
			this._bindSortShaders();
		}
		if (output._boundSorterVersion === this._bindingsVersion && output._boundBuffersVersion === output.buffersVersion && output._boundCoefsBuffer === output._coefsBuffer && output._boundKeysCs === keysCs) return;
		output._boundSorterVersion = this._bindingsVersion;
		output._boundBuffersVersion = output.buffersVersion;
		output._boundCoefsBuffer = output._coefsBuffer;
		output._boundKeysCs = keysCs;
		keysCs.fastMode = false;
		output._outputCs.fastMode = false;
		keysCs.setStorageBuffer("params", output._paramsBuffer);
		keysCs.setStorageBuffer("intervals", this._intervalsBuffer);
		keysCs.setStorageBuffer("coefs", output._coefsBuffer);
		keysCs.setStorageBuffer("keys", this._keysA);
		keysCs.setStorageBuffer("vals", this._valsA);
		keysCs.setTexture("centersTexture", this._centersTexture, false);
		if (sog) keysCs.setTexture("meansUTexture", this._meansHighTexture, false);
		if (compound) keysCs.setTexture("partIndicesTexture", this._partIndicesTexture, false);
		output._outputCs.setStorageBuffer("params", output._paramsBuffer);
		output._outputCs.setStorageBuffer("vals", (this._passCount & 1) === 0 ? this._valsA : this._valsB);
		output._outputCs.setStorageBuffer("indexOut", output.buffer);
	}
	_bindSortShaders() {
		let keysIn = this._keysA;
		let valsIn = this._valsA;
		let keysOut = this._keysB;
		let valsOut = this._valsB;
		for (let pass = 0; pass < this._passCount; pass++) {
			const params = this._passParams[pass];
			const count = this._countCs[pass];
			count.fastMode = false;
			count.setStorageBuffer("params", params);
			count.setStorageBuffer("keysIn", keysIn);
			count.setStorageBuffer("sumTable", this._sumTable);
			const scatter = this._scatterCs[pass];
			scatter.fastMode = false;
			scatter.setStorageBuffer("params", params);
			scatter.setStorageBuffer("keysIn", keysIn);
			scatter.setStorageBuffer("valsIn", valsIn);
			scatter.setStorageBuffer("keysOut", keysOut);
			scatter.setStorageBuffer("valsOut", valsOut);
			scatter.setStorageBuffer("sumTable", this._sumTable);
			scatter.setStorageBuffer("chunkSums", this._chunkSums);
			const keysTemp = keysIn;
			keysIn = keysOut;
			keysOut = keysTemp;
			const valsTemp = valsIn;
			valsIn = valsOut;
			valsOut = valsTemp;
		}
		this._scanLocalCs.fastMode = false;
		this._scanSumsCs.fastMode = false;
		this._scanLocalCs.setStorageBuffer("params", this._passParams[0]);
		this._scanLocalCs.setStorageBuffer("sumTable", this._sumTable);
		this._scanLocalCs.setStorageBuffer("chunkSums", this._chunkSums);
		this._scanSumsCs.setStorageBuffer("params", this._passParams[0]);
		this._scanSumsCs.setStorageBuffer("chunkSums", this._chunkSums);
	}
	_isReady(keysCs, output) {
		let ready = _IsShaderReady(keysCs) && _IsShaderReady(output._outputCs) && _IsShaderReady(this._scanLocalCs) && _IsShaderReady(this._scanSumsCs);
		for (let pass = 0; pass < this._passCount && ready; pass++) ready = _IsShaderReady(this._countCs[pass]) && _IsShaderReady(this._scatterCs[pass]);
		return ready;
	}
	_writeParams(output, coefCount, depthMin, depthMax) {
		const u32 = this._paramsU32;
		const f32 = this._paramsF32;
		u32[0] = this._activeCount;
		u32[1] = this._vertexCount;
		u32[2] = this.paddedCount;
		u32[3] = this._textureWidth;
		u32[4] = coefCount;
		u32[5] = this._intervalCount;
		f32[6] = depthMax;
		f32[7] = _ComputeGpuSortKeyScale(depthMin, depthMax, this._keyBits);
		f32[8] = Math.pow(2, this._keyBits) - 1;
		f32[9] = f32[10] = f32[11] = 0;
		f32.set(this._meansMin, 12);
		f32.set(this._meansMax, 16);
		output._paramsBuffer.update(this._paramsData);
	}
	_writeIntervals() {
		if (!this._intervalsDirty) return;
		this._intervalsDirty = false;
		if (this._packedIntervals && this._intervalCount > 0) this._intervalsBuffer.update(this._packedIntervals, 0, this._intervalCount * 2 * Uint32Array.BYTES_PER_ELEMENT);
	}
	_writePassParams(activeCount) {
		if (this._passParamsActiveCount === activeCount) return;
		this._passParamsActiveCount = activeCount;
		const numBlocks = Math.ceil(activeCount / SortBlockSize);
		const chunkCount = Math.ceil(numBlocks / BlocksPerScanChunk);
		for (let pass = 0; pass < this._passCount; pass++) {
			this._passData[0] = activeCount;
			this._passData[1] = numBlocks;
			this._passData[2] = pass * RadixBits;
			this._passData[3] = chunkCount;
			this._passParams[pass].update(this._passData);
		}
	}
	_dispatchSort(keysCs, activeCount) {
		const numBlocks = Math.ceil(activeCount / SortBlockSize);
		const chunkCount = Math.ceil(numBlocks / BlocksPerScanChunk);
		if (!_Dispatch(keysCs, Math.ceil(activeCount / WorkgroupSize))) return false;
		for (let pass = 0; pass < this._passCount; pass++) {
			_Dispatch(this._countCs[pass], numBlocks);
			_Dispatch(this._scanLocalCs, chunkCount);
			_Dispatch(this._scanSumsCs, 1);
			_Dispatch(this._scatterCs[pass], numBlocks);
		}
		return true;
	}
};
GaussianSplattingGpuSorter._DependenciesReady = false;
GaussianSplattingGpuSorter._DependenciesPromise = null;
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingMeshBase.pure.js
/** This file must only contain pure code and pure imports */
var _GpuSortDependenciesReady = false;
var _GpuSortDependenciesFailed = false;
var _GpuSortDependenciesLoading = false;
async function _LoadGpuSortDependenciesAsync() {
	if (_GpuSortDependenciesLoading) return;
	_GpuSortDependenciesLoading = true;
	try {
		await GaussianSplattingGpuSorter.LoadDependenciesAsync();
		_GpuSortDependenciesReady = true;
	} catch (e) {
		_GpuSortDependenciesFailed = true;
		Logger.Warn("Gaussian Splatting GPU sort shaders failed to load, falling back to the CPU sort: " + e);
	}
}
var IsNative = typeof _native !== "undefined";
var Native = IsNative ? _native : null;
var UnpackUnorm = (value, bits) => {
	const t = (1 << bits) - 1;
	return (value & t) / t;
};
var Unpack111011 = (value, result) => {
	result.x = UnpackUnorm(value >>> 21, 11);
	result.y = UnpackUnorm(value >>> 11, 10);
	result.z = UnpackUnorm(value, 11);
};
var Unpack8888 = (value, result) => {
	result[0] = UnpackUnorm(value >>> 24, 8) * 255;
	result[1] = UnpackUnorm(value >>> 16, 8) * 255;
	result[2] = UnpackUnorm(value >>> 8, 8) * 255;
	result[3] = UnpackUnorm(value, 8) * 255;
};
var UnpackRot = (value, result) => {
	const norm = 1 / (Math.sqrt(2) * .5);
	const a = (UnpackUnorm(value >>> 20, 10) - .5) * norm;
	const b = (UnpackUnorm(value >>> 10, 10) - .5) * norm;
	const c = (UnpackUnorm(value, 10) - .5) * norm;
	const m = Math.sqrt(1 - (a * a + b * b + c * c));
	switch (value >>> 30) {
		case 0:
			result.set(m, a, b, c);
			break;
		case 1:
			result.set(a, m, b, c);
			break;
		case 2:
			result.set(a, b, m, c);
			break;
		case 3: result.set(a, b, c, m);
	}
};
/**
* Representation of the types
*/
var PLYType;
(function(PLYType) {
	PLYType[PLYType["FLOAT"] = 0] = "FLOAT";
	PLYType[PLYType["INT"] = 1] = "INT";
	PLYType[PLYType["UINT"] = 2] = "UINT";
	PLYType[PLYType["DOUBLE"] = 3] = "DOUBLE";
	PLYType[PLYType["UCHAR"] = 4] = "UCHAR";
	PLYType[PLYType["USHORT"] = 5] = "USHORT";
	PLYType[PLYType["UNDEFINED"] = 6] = "UNDEFINED";
})(PLYType || (PLYType = {}));
/**
* Usage types of the PLY values
*/
var PLYValue;
(function(PLYValue) {
	PLYValue[PLYValue["MIN_X"] = 0] = "MIN_X";
	PLYValue[PLYValue["MIN_Y"] = 1] = "MIN_Y";
	PLYValue[PLYValue["MIN_Z"] = 2] = "MIN_Z";
	PLYValue[PLYValue["MAX_X"] = 3] = "MAX_X";
	PLYValue[PLYValue["MAX_Y"] = 4] = "MAX_Y";
	PLYValue[PLYValue["MAX_Z"] = 5] = "MAX_Z";
	PLYValue[PLYValue["MIN_SCALE_X"] = 6] = "MIN_SCALE_X";
	PLYValue[PLYValue["MIN_SCALE_Y"] = 7] = "MIN_SCALE_Y";
	PLYValue[PLYValue["MIN_SCALE_Z"] = 8] = "MIN_SCALE_Z";
	PLYValue[PLYValue["MAX_SCALE_X"] = 9] = "MAX_SCALE_X";
	PLYValue[PLYValue["MAX_SCALE_Y"] = 10] = "MAX_SCALE_Y";
	PLYValue[PLYValue["MAX_SCALE_Z"] = 11] = "MAX_SCALE_Z";
	PLYValue[PLYValue["PACKED_POSITION"] = 12] = "PACKED_POSITION";
	PLYValue[PLYValue["PACKED_ROTATION"] = 13] = "PACKED_ROTATION";
	PLYValue[PLYValue["PACKED_SCALE"] = 14] = "PACKED_SCALE";
	PLYValue[PLYValue["PACKED_COLOR"] = 15] = "PACKED_COLOR";
	PLYValue[PLYValue["X"] = 16] = "X";
	PLYValue[PLYValue["Y"] = 17] = "Y";
	PLYValue[PLYValue["Z"] = 18] = "Z";
	PLYValue[PLYValue["SCALE_0"] = 19] = "SCALE_0";
	PLYValue[PLYValue["SCALE_1"] = 20] = "SCALE_1";
	PLYValue[PLYValue["SCALE_2"] = 21] = "SCALE_2";
	PLYValue[PLYValue["DIFFUSE_RED"] = 22] = "DIFFUSE_RED";
	PLYValue[PLYValue["DIFFUSE_GREEN"] = 23] = "DIFFUSE_GREEN";
	PLYValue[PLYValue["DIFFUSE_BLUE"] = 24] = "DIFFUSE_BLUE";
	PLYValue[PLYValue["OPACITY"] = 25] = "OPACITY";
	PLYValue[PLYValue["F_DC_0"] = 26] = "F_DC_0";
	PLYValue[PLYValue["F_DC_1"] = 27] = "F_DC_1";
	PLYValue[PLYValue["F_DC_2"] = 28] = "F_DC_2";
	PLYValue[PLYValue["F_DC_3"] = 29] = "F_DC_3";
	PLYValue[PLYValue["ROT_0"] = 30] = "ROT_0";
	PLYValue[PLYValue["ROT_1"] = 31] = "ROT_1";
	PLYValue[PLYValue["ROT_2"] = 32] = "ROT_2";
	PLYValue[PLYValue["ROT_3"] = 33] = "ROT_3";
	PLYValue[PLYValue["MIN_COLOR_R"] = 34] = "MIN_COLOR_R";
	PLYValue[PLYValue["MIN_COLOR_G"] = 35] = "MIN_COLOR_G";
	PLYValue[PLYValue["MIN_COLOR_B"] = 36] = "MIN_COLOR_B";
	PLYValue[PLYValue["MAX_COLOR_R"] = 37] = "MAX_COLOR_R";
	PLYValue[PLYValue["MAX_COLOR_G"] = 38] = "MAX_COLOR_G";
	PLYValue[PLYValue["MAX_COLOR_B"] = 39] = "MAX_COLOR_B";
	PLYValue[PLYValue["SH_0"] = 40] = "SH_0";
	PLYValue[PLYValue["SH_1"] = 41] = "SH_1";
	PLYValue[PLYValue["SH_2"] = 42] = "SH_2";
	PLYValue[PLYValue["SH_3"] = 43] = "SH_3";
	PLYValue[PLYValue["SH_4"] = 44] = "SH_4";
	PLYValue[PLYValue["SH_5"] = 45] = "SH_5";
	PLYValue[PLYValue["SH_6"] = 46] = "SH_6";
	PLYValue[PLYValue["SH_7"] = 47] = "SH_7";
	PLYValue[PLYValue["SH_8"] = 48] = "SH_8";
	PLYValue[PLYValue["SH_9"] = 49] = "SH_9";
	PLYValue[PLYValue["SH_10"] = 50] = "SH_10";
	PLYValue[PLYValue["SH_11"] = 51] = "SH_11";
	PLYValue[PLYValue["SH_12"] = 52] = "SH_12";
	PLYValue[PLYValue["SH_13"] = 53] = "SH_13";
	PLYValue[PLYValue["SH_14"] = 54] = "SH_14";
	PLYValue[PLYValue["SH_15"] = 55] = "SH_15";
	PLYValue[PLYValue["SH_16"] = 56] = "SH_16";
	PLYValue[PLYValue["SH_17"] = 57] = "SH_17";
	PLYValue[PLYValue["SH_18"] = 58] = "SH_18";
	PLYValue[PLYValue["SH_19"] = 59] = "SH_19";
	PLYValue[PLYValue["SH_20"] = 60] = "SH_20";
	PLYValue[PLYValue["SH_21"] = 61] = "SH_21";
	PLYValue[PLYValue["SH_22"] = 62] = "SH_22";
	PLYValue[PLYValue["SH_23"] = 63] = "SH_23";
	PLYValue[PLYValue["SH_24"] = 64] = "SH_24";
	PLYValue[PLYValue["SH_25"] = 65] = "SH_25";
	PLYValue[PLYValue["SH_26"] = 66] = "SH_26";
	PLYValue[PLYValue["SH_27"] = 67] = "SH_27";
	PLYValue[PLYValue["SH_28"] = 68] = "SH_28";
	PLYValue[PLYValue["SH_29"] = 69] = "SH_29";
	PLYValue[PLYValue["SH_30"] = 70] = "SH_30";
	PLYValue[PLYValue["SH_31"] = 71] = "SH_31";
	PLYValue[PLYValue["SH_32"] = 72] = "SH_32";
	PLYValue[PLYValue["SH_33"] = 73] = "SH_33";
	PLYValue[PLYValue["SH_34"] = 74] = "SH_34";
	PLYValue[PLYValue["SH_35"] = 75] = "SH_35";
	PLYValue[PLYValue["SH_36"] = 76] = "SH_36";
	PLYValue[PLYValue["SH_37"] = 77] = "SH_37";
	PLYValue[PLYValue["SH_38"] = 78] = "SH_38";
	PLYValue[PLYValue["SH_39"] = 79] = "SH_39";
	PLYValue[PLYValue["SH_40"] = 80] = "SH_40";
	PLYValue[PLYValue["SH_41"] = 81] = "SH_41";
	PLYValue[PLYValue["SH_42"] = 82] = "SH_42";
	PLYValue[PLYValue["SH_43"] = 83] = "SH_43";
	PLYValue[PLYValue["SH_44"] = 84] = "SH_44";
	PLYValue[PLYValue["SH_45"] = 85] = "SH_45";
	PLYValue[PLYValue["SH_46"] = 86] = "SH_46";
	PLYValue[PLYValue["SH_47"] = 87] = "SH_47";
	PLYValue[PLYValue["SH_48"] = 88] = "SH_48";
	PLYValue[PLYValue["SH_49"] = 89] = "SH_49";
	PLYValue[PLYValue["SH_50"] = 90] = "SH_50";
	PLYValue[PLYValue["SH_51"] = 91] = "SH_51";
	PLYValue[PLYValue["SH_52"] = 92] = "SH_52";
	PLYValue[PLYValue["SH_53"] = 93] = "SH_53";
	PLYValue[PLYValue["SH_54"] = 94] = "SH_54";
	PLYValue[PLYValue["SH_55"] = 95] = "SH_55";
	PLYValue[PLYValue["SH_56"] = 96] = "SH_56";
	PLYValue[PLYValue["SH_57"] = 97] = "SH_57";
	PLYValue[PLYValue["SH_58"] = 98] = "SH_58";
	PLYValue[PLYValue["SH_59"] = 99] = "SH_59";
	PLYValue[PLYValue["SH_60"] = 100] = "SH_60";
	PLYValue[PLYValue["SH_61"] = 101] = "SH_61";
	PLYValue[PLYValue["SH_62"] = 102] = "SH_62";
	PLYValue[PLYValue["SH_63"] = 103] = "SH_63";
	PLYValue[PLYValue["SH_64"] = 104] = "SH_64";
	PLYValue[PLYValue["SH_65"] = 105] = "SH_65";
	PLYValue[PLYValue["SH_66"] = 106] = "SH_66";
	PLYValue[PLYValue["SH_67"] = 107] = "SH_67";
	PLYValue[PLYValue["SH_68"] = 108] = "SH_68";
	PLYValue[PLYValue["SH_69"] = 109] = "SH_69";
	PLYValue[PLYValue["SH_70"] = 110] = "SH_70";
	PLYValue[PLYValue["SH_71"] = 111] = "SH_71";
	PLYValue[PLYValue["UNDEFINED"] = 112] = "UNDEFINED";
})(PLYValue || (PLYValue = {}));
function _AcquireGsInterFrameYield(engine) {
	if (IsNative) return;
	const existing = engine.customAnimationFrameRequester;
	if (existing?._gsInterFrameYield) {
		existing._refCount++;
		return;
	}
	if (existing) return;
	let _timeoutId = 0;
	let _innerRafId = 0;
	engine.customAnimationFrameRequester = {
		_gsInterFrameYield: true,
		_refCount: 1,
		requestAnimationFrame: (callback) => {
			_timeoutId = setTimeout(() => {
				_innerRafId = requestAnimationFrame(callback);
			}, 0);
			return _timeoutId;
		},
		cancelAnimationFrame: (_id) => {
			clearTimeout(_timeoutId);
			if (_innerRafId > 0) cancelAnimationFrame(_innerRafId);
			_timeoutId = 0;
			_innerRafId = 0;
		}
	};
}
function _ReleaseGsInterFrameYield(engine) {
	const existing = engine.customAnimationFrameRequester;
	if (!existing?._gsInterFrameYield) return;
	existing._refCount--;
	if (existing._refCount === 0) engine.customAnimationFrameRequester = null;
}
/**
* Base class for Gaussian Splatting meshes. Contains all single-cloud rendering logic.
* @internal Use GaussianSplattingMesh instead; this class is an internal implementation detail.
*/
var GaussianSplattingMeshBase = class GaussianSplattingMeshBase extends Mesh {
	/**
	* Returns a byte-accurate view for retained splat data, preserving any non-zero byte offset.
	* @param data The retained splat source bytes.
	* @returns A Uint8Array covering the exact source byte range.
	* @internal
	*/
	static _GetSplatDataBytes(data) {
		return ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(data);
	}
	/**
	* Returns a Float32 reinterpretation for retained splat data, copying only when alignment requires it.
	* @param data The retained splat source bytes.
	* @returns A Float32Array over the exact source byte range.
	* @internal
	*/
	static _GetSplatDataFloats(data) {
		const bytes = GaussianSplattingMeshBase._GetSplatDataBytes(data);
		const floatSize = Float32Array.BYTES_PER_ELEMENT;
		if (bytes.byteLength % floatSize !== 0) throw new Error(`Gaussian splat data byte length (${bytes.byteLength}) is not divisible by ${floatSize} and cannot be reinterpreted as Float32 data.`);
		if (bytes.byteOffset % floatSize !== 0) {
			const copy = new Uint8Array(bytes.byteLength);
			copy.set(bytes);
			return new Float32Array(copy.buffer, 0, bytes.byteLength / floatSize);
		}
		return new Float32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / floatSize);
	}
	static _BuildSplatRangeData(ranges, vertexCount) {
		if (ranges === null) return {
			ranges: null,
			count: vertexCount,
			key: ""
		};
		const rangePairs = [];
		let totalCount = 0;
		let key = "";
		for (const range of ranges) {
			const start = Math.max(0, Math.floor(range.offset));
			const count = Math.max(0, Math.floor(range.count));
			const end = Math.min(vertexCount, start + count);
			const rangeCount = Math.max(0, end - start);
			if (rangeCount === 0) continue;
			rangePairs.push(start, rangeCount);
			totalCount += rangeCount;
			key += `${start}:${rangeCount};`;
		}
		return {
			ranges: new Uint32Array(rangePairs),
			count: totalCount,
			key
		};
	}
	/**
	* If true, disables depth sorting of the splats (default: false)
	* Disabling sorting also discards deferred forced-sort requests.
	* A mesh sorted on the GPU (see {@link GaussianSplattingMeshBase.UseGpuSort}) leaves the GPU sort when it is disabled at runtime
	* and uses the identity index buffer of the CPU path. It does not return to the GPU sort when sorting is enabled again: the CPU worker is used instead.
	*/
	get disableDepthSort() {
		return this._disableDepthSort;
	}
	set disableDepthSort(value) {
		if (!this._disableDepthSort && value) {
			this._worker?.terminate();
			this._worker = null;
			this._disableDepthSort = true;
			this._forcedSortPending = false;
			if (this._gpuMode) this._switchToWorkerSort();
		} else if (this._disableDepthSort && !value) {
			this._disableDepthSort = false;
			this._sortIsDirty = true;
			this._instantiateWorker();
		}
	}
	/**
	* View direction factor used to compute the SH view direction in the shader.
	* @deprecated Not used anymore for SH rendering
	*/
	get viewDirectionFactor() {
		return Vector3.OneReadOnly;
	}
	/**
	* SH degree. 0 = no sh (default). 1 = 3 parameters. 2 = 8 parameters. 3 = 15 parameters.
	* Value is clamped between 0 and the maximum degree available from loaded data.
	*/
	get shDegree() {
		return this._shDegree;
	}
	set shDegree(value) {
		const maxDegree = this._maxShDegree;
		const clamped = Math.max(0, Math.min(Math.round(value), maxDegree));
		if (this._shDegree === clamped) return;
		this._shDegree = clamped;
		this.material?.resetDrawCache();
	}
	/**
	* Maximum SH degree available from the loaded data.
	*/
	get maxShDegree() {
		return this._maxShDegree;
	}
	/**
	* Number of splats in the mesh
	*/
	get splatCount() {
		return this._gpuMode ? this._gpuPaddedCount : this._splatIndex?.length;
	}
	/**
	* Number of source splats currently selected for rendering.
	* When no range filter is active, this is the mesh's full source splat count.
	*/
	get renderedSplatCount() {
		return this._activeSplatRanges ? this._activeSplatRenderCount : this._vertexCount;
	}
	/**
	* Restricts rendering to the provided source splat ranges.
	* Passing `null` clears the range filter and renders the full source splat set.
	* @param ranges contiguous source ranges to render, or null to render all splats
	*/
	setSplatIndexRanges(ranges) {
		this._setSplatIndexRanges(ranges);
	}
	_setSplatIndexRanges(ranges) {
		const rangeData = GaussianSplattingMeshBase._BuildSplatRangeData(ranges, this._vertexCount);
		if (this._activeSplatRanges === null ? rangeData.ranges === null : rangeData.ranges !== null && this._activeSplatRangeKey === rangeData.key) return;
		this._activeSplatRanges = rangeData.ranges;
		this._activeSplatRangeKey = rangeData.key;
		this._activeSplatRenderCount = rangeData.count;
		this._activeRangeVersion++;
		if (this._gpuMode) {
			this._gpuIntervalsDirty = true;
			this._gpuDataRevision++;
			this._sortIsDirty = true;
			this._postToWorker(true);
			return;
		}
		this._postIntervalsToWorker();
		if (this._worker) {
			this._ensureDepthMixSize(Math.max(this._activeSplatRenderCount + 15 & -16, 16));
			this._sortIsDirty = true;
			this._postToWorker(true);
		} else {
			this._updateSplatIndexBuffer(this._vertexCount);
			this._postToWorker(true);
		}
	}
	/**
	* Whether the depth sort is settled: a sort computed for the current active ranges and camera has been
	* applied to the rendered index buffer, and no further sort is pending or in flight (including a forced sort
	* deferred until a classic pass needs it). For a static camera
	* and a fixed active set this becomes true once the final sort completes. Used by streaming subclasses to
	* detect when rendering is fully up to date (e.g. for deterministic screenshots) and by IBL shadows to
	* avoid voxelizing against an index buffer the worker has not finished (re)building yet.
	* @internal
	*/
	get _isDepthSortSettled() {
		if (this._gpuMode) return this._readyToDisplay && !this._gpuSortPending && !this._forcedSortPending && this._canPostToWorker;
		return this._readyToDisplay && !this._sortIsDirty && !this._forcedSortPending && this._canPostToWorker;
	}
	_ensureDepthMixSize(paddedCount) {
		if (IsNative) return;
		if (!this._depthMix || this._depthMix.length !== paddedCount || this._depthMix.buffer.byteLength === 0) this._depthMix = new BigInt64Array(paddedCount);
	}
	/**
	* Sends the active source-splat intervals to the sort worker. When no range filter is active,
	* a single interval covering all source splats is sent so the worker never assumes the full set.
	*/
	_postIntervalsToWorker() {
		if (this._gpuMode) {
			this._gpuIntervalsDirty = true;
			this._gpuDataRevision++;
			return;
		}
		if (!this._worker) return;
		const intervals = this._activeSplatRanges ? new Uint32Array(this._activeSplatRanges) : new Uint32Array([0, this._vertexCount]);
		this._worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.INTERVALS,
			intervals
		}, [intervals.buffer]);
	}
	/**
	* Initializes this mesh to render from an externally-provided, GPU-decoded work buffer, bypassing the
	* CPU `updateData` path. The four textures must hold the standard decoded GS layout addressed by linear
	* splat index over a square texture: centers (x,y,z,1), covariance A (Sigma00,01,02,11) and B
	* (Sigma12,22,*,*) as full covariance (so `center.w` is 1), and RGBA color. `splatPositions` are the
	* stride-4 CPU centers consumed by the depth-sort worker.
	* @param centers centers texture
	* @param covariancesA covariance A texture
	* @param covariancesB covariance B texture
	* @param colors color texture
	* @param splatPositions stride-4 CPU centers for depth sorting (length vertexCount*4)
	* @param vertexCount number of splats addressable in the work buffer
	* @param shTextures optional baked higher-order SH textures (packed-u32) produced by the work buffer's SH decode.
	*   When provided, the draw path lights the decoded splats with view-dependent SH (the non-SOG `shTexture0..N`
	*   path). `shDegree` sets both the max and active SH degree.
	* @param shDegree SH degree of the baked SH textures (0 = none). Ignored when `shTextures` is empty/omitted.
	* @param rotationTextures optional decoded rotation/scale textures ([rotA, rotB, rotScale]) produced by the work
	*   buffer's rotation decode. When provided, they drive the voxel-IBL rotation/scale samplers so the streamed
	*   splats participate in voxel-based IBL shadowing.
	*/
	_setExternalWorkBuffer(centers, covariancesA, covariancesB, colors, splatPositions, vertexCount, shTextures, shDegree = 0, rotationTextures) {
		this._covariancesATexture = covariancesA;
		this._covariancesBTexture = covariancesB;
		this._centersTexture = centers;
		this._colorsTexture = colors;
		this._splatPositions = splatPositions;
		this._vertexCount = vertexCount;
		if (shTextures && shTextures.length) {
			this._shTextures = shTextures;
			this._maxShDegree = shDegree;
			this._shDegree = shDegree;
		}
		if (rotationTextures && rotationTextures.length >= 3) {
			this._rotationsATexture = rotationTextures[0];
			this._rotationsBTexture = rotationTextures[1];
			this._rotationScaleTexture = rotationTextures[2];
			this._needsRotationScaleTextures = true;
		}
		this._gpuSortForbidden = true;
		this._activeSplatRanges = null;
		this._activeSplatRangeKey = "";
		this._activeSplatRenderCount = 0;
		this._readyToDisplay = false;
		this._instantiateWorker();
		this.setEnabled(true);
	}
	/**
	* returns the splats data array buffer that contains in order : postions (3 floats), size (3 floats), color (4 bytes), orientation quaternion (4 bytes)
	* Only available if the mesh was created with keepInRam: true
	*/
	get splatsData() {
		return this._keepInRam ? this._splatsData : null;
	}
	/**
	* returns the SH data arrays
	* Only available if the mesh was created with keepInRam: true
	*/
	get shData() {
		return this._keepInRam ? this._shData : null;
	}
	/**
	* Returns the min/max size range of splats in this mesh, where size is pow(|det(Σ)|, 1/6)
	* of the 3D covariance matrix — equivalent to the geometric mean of the principal radii.
	* Computed automatically during updateData(). Returns null before any data has been loaded.
	*/
	get splatSizeRange() {
		if (!isFinite(this._splatSizeMin) || !isFinite(this._splatSizeMax)) return null;
		return {
			min: this._splatSizeMin,
			max: this._splatSizeMax
		};
	}
	/**
	* Gets the covariancesA texture.
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get covariancesATexture() {
		return this._covariancesATexture;
	}
	/**
	* Gets the covariancesB texture.
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get covariancesBTexture() {
		return this._covariancesBTexture;
	}
	/**
	* Gets the centers texture.
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get centersTexture() {
		return this._centersTexture;
	}
	/**
	* Gets the colors texture.
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get colorsTexture() {
		return this._colorsTexture;
	}
	/**
	* Gets the rotation matrix A texture (rotation elements m[0],m[1],m[2],m[4]).
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get rotationsATexture() {
		return this._rotationsATexture;
	}
	/**
	* Gets the rotation matrix B texture (rotation elements m[5],m[6],m[8],m[9]).
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get rotationsBTexture() {
		return this._rotationsBTexture;
	}
	/**
	* Gets the rotation scale texture (rotation element m[10] followed by scale diagonal sx,sy,sz).
	* On WebGPU it is created as a sampled-data-only texture (no render attachment usage), so it cannot be used as a render target.
	*/
	get rotationScaleTexture() {
		return this._rotationScaleTexture;
	}
	/**
	* Enables or disables generation of rotation and scale matrix textures, required for voxel-based IBL shadows.
	*/
	get needsRotationScaleTextures() {
		return this._needsRotationScaleTextures;
	}
	set needsRotationScaleTextures(value) {
		if (this._needsRotationScaleTextures === value) return;
		this._needsRotationScaleTextures = value;
		if (value && this._covariancesATexture) {
			if (this._splatsData) this.updateData(this._splatsData, this._shData ?? void 0, { flipY: false }, void 0, this._shDegree);
			else Logger.Error("GaussianSplattingMeshBase: needsRotationScaleTextures was enabled after the mesh was already loaded, but the splat data is not kept in RAM. The rotation and scale matrix textures cannot be initialized. Please reload the mesh data via updateData() or construct with keepInRam=true.");
		}
	}
	/**
	* Gets the SH textures.
	* On WebGPU these are created as sampled-data-only textures (no render attachment usage), so they cannot be used as render targets.
	*/
	get shTextures() {
		return this._shTextures;
	}
	/**
	* True when this mesh holds raw SOG webp textures (dequantized in-shader) rather than the
	* pre-decoded covariance/center/color textures produced by the standard splat loader.
	*/
	get useSog() {
		return this._useSog;
	}
	/**
	* SOG dequantization parameters paired with the raw textures.
	* Set by the splat loader when `useSogTextures: true`. Null otherwise.
	*/
	get sogParams() {
		return this._sogParams;
	}
	/**
	* Install a set of raw SOG webp textures and bind the mesh to the in-shader dequantization path.
	* @param pack SOG texture pack produced by ParseSogMetaAsTextures.
	* @internal
	*/
	setSogTextureData(pack) {
		this._useSog = true;
		this._sogParams?.codebookTexture?.dispose();
		this._sogParams = pack;
		this._vertexCount = pack.splatCount;
		this._shDegree = pack.shDegree ?? 0;
		this._maxShDegree = this._shDegree;
		this._splatPositions = pack.positions;
		this._covariancesATexture?.dispose();
		this._covariancesBTexture?.dispose();
		this._centersTexture?.dispose();
		this._colorsTexture?.dispose();
		this._rotationsATexture?.dispose();
		if (this._shTextures) for (const t of this._shTextures) t.dispose();
		this._centersTexture = pack.meansTextureL;
		this._covariancesATexture = pack.meansTextureU;
		this._covariancesBTexture = pack.scalesTexture;
		this._rotationsATexture = pack.quatsTexture;
		this._colorsTexture = pack.sh0Texture;
		const shTextures = [];
		if (pack.shCentroidsTexture) shTextures.push(pack.shCentroidsTexture);
		if (pack.shLabelsTexture) shTextures.push(pack.shLabelsTexture);
		this._shTextures = shTextures.length ? shTextures : null;
		this._material?.resetDrawCache();
		const size = pack.meansTextureL.getSize();
		this._textureSize.x = size.width;
		this._textureSize.y = size.height;
		this._updateSplatIndexBuffer(this._vertexCount);
		this._instantiateWorker();
		const positions = pack.positions;
		const minimum = new Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
		const maximum = new Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
		for (let i = 0; i < this._vertexCount; i++) {
			const x = positions[i * 4 + 0];
			const y = positions[i * 4 + 1];
			const z = positions[i * 4 + 2];
			if (x < minimum.x) minimum.x = x;
			if (y < minimum.y) minimum.y = y;
			if (z < minimum.z) minimum.z = z;
			if (x > maximum.x) maximum.x = x;
			if (y > maximum.y) maximum.y = y;
			if (z > maximum.z) maximum.z = z;
		}
		this.getBoundingInfo().reConstruct(minimum, maximum, this.getWorldMatrix());
		this.setEnabled(true);
		this._sortIsDirty = true;
	}
	/**
	* Gets the kernel size
	* Documentation and mathematical explanations here:
	* https://github.com/graphdeco-inria/gaussian-splatting/issues/294#issuecomment-1772688093
	* https://github.com/autonomousvision/mip-splatting/issues/18#issuecomment-1929388931
	*/
	get kernelSize() {
		return this._material instanceof GaussianSplattingMaterial ? this._material.kernelSize : 0;
	}
	/**
	* Get the compensation state
	*/
	get compensation() {
		return this._material instanceof GaussianSplattingMaterial ? this._material.compensation : false;
	}
	/**
	* Minimum projected splat size, in pixels, below which a splat is discarded (0 = disabled).
	* Applied in real time; no rebuild required.
	*/
	get minPixelSize() {
		return this._material instanceof GaussianSplattingMaterial ? this._material.minPixelSize : 0;
	}
	set minPixelSize(value) {
		if (this._material instanceof GaussianSplattingMaterial) this._material.minPixelSize = Math.max(0, value);
	}
	/**
	* Sets the rendering material and updates camera views. Notifies material-change observers when the material changes.
	*/
	set material(value) {
		const previous = this._material;
		this._material = value;
		if (value) {
			value.backFaceCulling = false;
			value.cullBackFaces = false;
			value.resetDrawCache();
		}
		this._cameraViewInfos?.forEach((cameraViewInfo) => {
			cameraViewInfo.mesh.material = value;
		});
		if (previous !== value && this.onMaterialChangedObservable.hasObservers()) this.onMaterialChangedObservable.notifyObservers(this);
	}
	/**
	* get rendering material
	*/
	get material() {
		return this._material;
	}
	static _MakeSplatGeometryForMesh(mesh) {
		const vertexData = new VertexData();
		const originPositions = [
			-2,
			-2,
			0,
			2,
			-2,
			0,
			2,
			2,
			0,
			-2,
			2,
			0
		];
		const originIndices = [
			0,
			1,
			2,
			0,
			2,
			3
		];
		const positions = [];
		const indices = [];
		for (let i = 0; i < GaussianSplattingMeshBase._BatchSize; i++) {
			for (let j = 0; j < 12; j++) if (j == 2 || j == 5 || j == 8 || j == 11) positions.push(i);
			else positions.push(originPositions[j]);
			indices.push(originIndices.map((v) => v + i * 4));
		}
		vertexData.positions = positions;
		vertexData.indices = indices.flat();
		vertexData.applyToMesh(mesh);
	}
	/**
	* Creates a new gaussian splatting mesh
	* @param name defines the name of the mesh
	* @param url defines the url to load from (optional)
	* @param scene defines the hosting scene (optional)
	* @param keepInRam keep datas in ram for editing purpose
	*/
	constructor(name, url = null, scene = null, keepInRam = false) {
		super(name, scene);
		/**
		* Overrides {@link GaussianSplattingMeshBase.UseGpuSort} for this mesh when not null. Set it before loading data.
		* @experimental
		*/
		this.useGpuSort = null;
		/**
		* Safe-orbit camera limits parsed from the source file's metadata, or `null` when the file
		* carries none. The loader also auto-applies these to an active ArcRotateCamera at load time
		* (unless `disableAutoCameraLimits` is set); this field exposes the raw values so they can be
		* applied or tracked regardless of the active camera type. See {@link ISafeOrbitCameraLimits}.
		*/
		this.safeOrbitCameraLimits = null;
		/** @internal */
		this._vertexCount = 0;
		this._worker = null;
		this._modelViewProjectionMatrix = Matrix.Identity();
		this._nativeSortViewProjectionMatrix = Matrix.Identity();
		this._canPostToWorker = true;
		this._readyToDisplay = false;
		this._sortRequestId = 0;
		this._activeRangeVersion = 0;
		this._hasRenderedOnce = false;
		this._covariancesATexture = null;
		this._covariancesBTexture = null;
		this._centersTexture = null;
		this._colorsTexture = null;
		this._mrtAtlas = null;
		this._useMrtAtlas = false;
		this._shMrtAtlas = null;
		this._useShMrtAtlas = false;
		this._shMrtAtlasTextureCount = 0;
		this._rotationsATexture = null;
		this._rotationsBTexture = null;
		this._rotationScaleTexture = null;
		this._rotMrtAtlas = null;
		this._useRotMrtAtlas = false;
		this._rotationDataA = null;
		this._rotationDataB = null;
		this._rotationScaleData = null;
		this._needsRotationScaleTextures = false;
		this._splatPositions = null;
		this._splatIndex = null;
		this._shTextures = null;
		/** @internal */
		this._splatsData = null;
		/** @internal */
		this._shData = null;
		this._textureSize = new Vector2(0, 0);
		this._keepInRam = false;
		this._alwaysRetainSplatsData = false;
		this._flipY = false;
		this._delayedTextureUpdate = null;
		this._useRGBACovariants = false;
		this._useSog = false;
		this._sogParams = null;
		this._material = null;
		this._tmpCovariances = [
			0,
			0,
			0,
			0,
			0,
			0
		];
		this._splatSizeMin = Infinity;
		this._splatSizeMax = -Infinity;
		this._sortIsDirty = false;
		this._forcedSortPending = false;
		this._gpuMode = false;
		this._gpuSorter = null;
		this._gpuObserver = null;
		this._gpuRestoreObserver = null;
		this._gpuDataRevision = 1;
		this._gpuSourceDirty = true;
		this._gpuIntervalsDirty = true;
		this._gpuProgressiveCount = null;
		this._gpuSortPending = false;
		this._gpuPaddedCount = 0;
		this._gpuBoundsMin = null;
		this._gpuBoundsMax = null;
		this._gpuBoundsDirty = true;
		this._gpuSortOptions = {};
		this._gpuViewInfos = [];
		this._gpuCollectFrameId = 0;
		this._gpuCameraPosition = [
			0,
			0,
			0
		];
		this._workerPending = false;
		this._gpuPartMatricesDirty = false;
		this._gpuSortForbidden = false;
		this._activeSplatRanges = null;
		this._activeSplatRangeKey = "";
		this._activeSplatRenderCount = 0;
		this._cachedBoundingMin = null;
		this._cachedBoundingMax = null;
		/** @internal */
		this._shDegree = 0;
		/** Incremented whenever `_updateData` replaces the splat data, even when it reuses the same buffer. @internal */
		this._splatDataRevision = 0;
		/** True while `_updateData` is filling the atlas, so consumers keep the last complete data. @internal */
		this._splatDataPending = false;
		this._maxShDegree = 0;
		this._cameraViewInfos = /* @__PURE__ */ new Map();
		this._cameraRemovedObserver = null;
		/** Fired after parts are added or the mesh is rebuilt following a removal. Payload is the new part count. */
		this.onPartCountChangedObservable = new Observable();
		/** Fired after part-removal validation passes but before the mesh is rebuilt.
		*  Payload is the original (pre-removal) part index. */
		this.onPartRemovedObservable = new Observable();
		/**
		* Fired just before an existing MRT-backed atlas is recreated to grow it (e.g. adding a part while a streaming
		* part exists). Payload is the OLD atlas. Streaming parts subscribe to back up their GPU-only region before it
		* is disposed. Only fires when growing an existing MRT atlas (not on first creation).
		* @internal
		*/
		this._onBeforeAtlasRebuildObservable = new Observable();
		/**
		* Fired after the new (grown) MRT-backed atlas has been created and its CPU data uploaded. Payload is the NEW
		* atlas. Streaming parts subscribe to rebind to it and restore their backed-up region.
		* @internal
		*/
		this._onAfterAtlasRebuildObservable = new Observable();
		/**
		* Cosine value of the angle threshold to update view dependent splat sorting. Default is 0.0001.
		*/
		this.viewUpdateThreshold = GaussianSplattingMeshBase._DefaultViewUpdateThreshold;
		this._disableDepthSort = false;
		this._loadingPromise = null;
		this._nativeSortWorldMatrices = [];
		this._collectRecentViewInfo = (info) => {
			if (this._gpuCollectFrameId - info.frameIdLastUpdate <= 1 && this._gpuViewInfos.indexOf(info) < 0) this._gpuViewInfos.push(info);
		};
		this._updateTextureFromData = (texture, data, width, lineStart, lineCount) => {
			const engine = this._getTextureDataUpdateEngine();
			const internalTexture = texture.getInternalTexture();
			if (!engine._gl && !engine.isWebGPU && lineStart === 0 && lineCount === internalTexture.height) {
				engine.updateRawTexture(internalTexture, data, internalTexture.format, internalTexture.invertY, null, internalTexture.type, internalTexture._useSRGBBuffer);
				return;
			}
			engine.updateTextureData(internalTexture, data, 0, lineStart, width, lineCount, 0, 0, false);
		};
		this._updateTextureFromDataRect = (texture, data, xOffset, yOffset, width, height) => {
			this._getTextureDataUpdateEngine().updateTextureData(texture.getInternalTexture(), data, xOffset, yOffset, width, height, 0, 0, false);
		};
		this.subMeshes = [];
		new SubMesh(0, 0, 4 * GaussianSplattingMeshBase._BatchSize, 0, 6 * GaussianSplattingMeshBase._BatchSize, this);
		this.setEnabled(false);
		this._useRGBACovariants = !this.getEngine().isWebGPU && this.getEngine().version === 1;
		_AcquireGsInterFrameYield(this.getEngine());
		this._keepInRam = keepInRam;
		if (url) this._loadingPromise = this.loadFileAsync(url);
		const gaussianSplattingMaterial = new GaussianSplattingMaterial(this.name + "_material", this._scene);
		gaussianSplattingMaterial.setSourceMesh(this);
		gaussianSplattingMaterial.doNotSerialize = true;
		this._material = gaussianSplattingMaterial;
		this._cameraRemovedObserver = this._scene.onCameraRemovedObservable.add((camera) => {
			const cameraId = camera.uniqueId;
			const cameraViewInfos = this._cameraViewInfos.get(cameraId);
			if (cameraViewInfos) {
				if (this._geometry === cameraViewInfos.mesh.geometry) this._geometry = null;
				cameraViewInfos.mesh.dispose();
				cameraViewInfos.gpuOutput?.dispose();
				cameraViewInfos.gpuOutput = null;
				this._cameraViewInfos.delete(cameraId);
			}
		});
	}
	/**
	* Get the loading promise when loading the mesh from a URL in the constructor
	* @returns constructor loading promise or null if no URL was provided
	*/
	getLoadingPromise() {
		return this._loadingPromise;
	}
	/** @internal */
	get _isGaussianSplatting() {
		return true;
	}
	/**
	* Returns the class name
	* @returns "GaussianSplattingMeshBase"
	*/
	getClassName() {
		return "GaussianSplattingMeshBase";
	}
	/**
	* Returns the total number of vertices (splats) within the mesh
	* @returns the total number of vertices
	*/
	getTotalVertices() {
		return this._vertexCount;
	}
	/**
	* Is this node ready to be used/rendered
	* @param completeCheck defines if a complete check (including materials and lights) has to be done (false by default)
	* @returns true when ready
	*/
	isReady(completeCheck = false) {
		const sortRequired = this._isSortRequired();
		if (!super.isReady(sortRequired && completeCheck, true)) return false;
		if (!sortRequired && !this._geometry) this._postToWorker();
		if (sortRequired && !this._readyToDisplay) {
			this._postToWorker(true);
			return false;
		}
		if (sortRequired && !this._hasRenderedOnce && !this._disableDepthSort) {
			const cameras = this._scene.activeCameras?.length ? this._scene.activeCameras : [this._scene.activeCamera];
			const canRenderWithPendingRefresh = this._scene._isInRenderingMeshEvaluation() && cameras.filter((camera) => camera !== null).length === 1;
			const worldMatrix = this.computeWorldMatrix(true);
			let sortBufferMissing = false;
			let sortRefreshPending = false;
			let worldMatrixDirty = false;
			for (const camera of cameras) {
				if (!camera) continue;
				const cameraViewInfo = this._cameraViewInfos.get(camera.uniqueId);
				if (!cameraViewInfo || !cameraViewInfo.splatIndexBufferSet || cameraViewInfo.sortAppliedId === 0) {
					sortBufferMissing = true;
					continue;
				}
				if (cameraViewInfo.sortAppliedId !== cameraViewInfo.sortRequestId) {
					sortRefreshPending = true;
					continue;
				}
				if (this._isSortStateDirty(cameraViewInfo, worldMatrix, camera, true)) worldMatrixDirty = true;
			}
			if (sortBufferMissing || sortRefreshPending || worldMatrixDirty) {
				this._postToWorker(true);
				if (sortBufferMissing || !canRenderWithPendingRefresh) return false;
			}
		}
		if (!this._geometry && this._cameraViewInfos.size) this._geometry = this._cameraViewInfos.values().next().value.mesh.geometry;
		if (this.material && this.material.shadowDepthWrapper) {
			const engine = this._scene.getEngine();
			const previousRenderPassId = engine.currentRenderPassId;
			try {
				for (const light of this._scene.lights) {
					const shadowGenerator = light.getShadowGenerator();
					if (!shadowGenerator) continue;
					const renderPassIds = shadowGenerator.getShadowMap()?.renderPassIds;
					if (!renderPassIds || renderPassIds.length === 0) continue;
					for (let p = 0; p < renderPassIds.length; ++p) {
						engine.currentRenderPassId = renderPassIds[p];
						for (const subMesh of this.subMeshes) if (!shadowGenerator.isReady(subMesh, true, false)) return false;
					}
				}
			} finally {
				engine.currentRenderPassId = previousRenderPassId;
			}
		}
		return true;
	}
	_getCameraDirection(camera) {
		const cameraViewMatrix = camera.getViewMatrix();
		const cameraProjectionMatrix = camera.getProjectionMatrix();
		const cameraViewProjectionMatrix = this._nativeSortViewProjectionMatrix;
		cameraViewMatrix.multiplyToRef(cameraProjectionMatrix, cameraViewProjectionMatrix);
		const modelMatrix = this.computeWorldMatrix(true);
		const modelViewMatrix = TmpVectors.Matrix[1];
		modelMatrix.multiplyToRef(cameraViewMatrix, modelViewMatrix);
		modelMatrix.multiplyToRef(cameraViewProjectionMatrix, this._modelViewProjectionMatrix);
		const localDirection = TmpVectors.Vector3[1];
		localDirection.set(modelViewMatrix.m[2], modelViewMatrix.m[6], modelViewMatrix.m[10]);
		localDirection.normalize();
		return localDirection;
	}
	_isSortStateDirty(cameraViewInfo, worldMatrix, camera, worldMatrixOnly = false) {
		const world = worldMatrix.m;
		const previousWorld = cameraViewInfo.sortWorldMatrix.m;
		for (let i = 0; i < previousWorld.length; i++) if (!Scalar.WithinEpsilon(previousWorld[i], world[i], this.viewUpdateThreshold)) return true;
		if (worldMatrixOnly) return false;
		const cameraViewMatrix = camera.getViewMatrix();
		if (!Scalar.WithinEpsilon(cameraViewInfo.sortCameraForward.x, cameraViewMatrix.m[2], this.viewUpdateThreshold) || !Scalar.WithinEpsilon(cameraViewInfo.sortCameraForward.y, cameraViewMatrix.m[6], this.viewUpdateThreshold) || !Scalar.WithinEpsilon(cameraViewInfo.sortCameraForward.z, cameraViewMatrix.m[10], this.viewUpdateThreshold)) return true;
		const cameraPosition = camera.globalPosition;
		return !Scalar.WithinEpsilon(cameraViewInfo.sortCameraPosition.x, cameraPosition.x, this.viewUpdateThreshold) || !Scalar.WithinEpsilon(cameraViewInfo.sortCameraPosition.y, cameraPosition.y, this.viewUpdateThreshold) || !Scalar.WithinEpsilon(cameraViewInfo.sortCameraPosition.z, cameraPosition.z, this.viewUpdateThreshold);
	}
	/** @internal */
	_postToWorker(forced = false) {
		if (this._gpuMode) {
			this._postToGpuSort(forced);
			return;
		}
		if (this._workerPending && this._vertexCount && this._splatPositions) this._instantiateWorker();
		const frameId = this._scene.getFrameId();
		let outdated = false;
		this._cameraViewInfos.forEach((cameraViewInfos) => {
			if (cameraViewInfos.frameIdLastUpdate !== frameId) outdated = true;
		});
		const activeViewInfos = [];
		this._collectActiveViewInfos(frameId, false, activeViewInfos);
		activeViewInfos.sort((a, b) => {
			if (a.sortAppliedId === 0 !== (b.sortAppliedId === 0)) return a.sortAppliedId === 0 ? -1 : 1;
			if (a.splatIndexBufferSet !== b.splatIndexBufferSet) return a.splatIndexBufferSet ? 1 : -1;
			return a.frameIdLastUpdate - b.frameIdLastUpdate;
		});
		const hasNativeSort = !!(Native?.sortSplatIndices || Native?.sortSplats) && !!this._splatPositions && !!this._splatIndex;
		const sortRequired = this._isSortRequired();
		const hasSortFunction = sortRequired && !this._disableDepthSort && (this._worker || hasNativeSort);
		if (forced && !sortRequired && !this._disableDepthSort) this._forcedSortPending = true;
		else if (hasSortFunction && this._forcedSortPending) forced = true;
		if ((forced || outdated) && hasSortFunction && (this._scene.activeCameras?.length || this._scene.activeCamera) && this._canPostToWorker) {
			const worldMatrix = this.computeWorldMatrix(true);
			activeViewInfos.forEach((cameraViewInfos) => {
				const camera = cameraViewInfos.camera;
				const cameraDirection = this._getCameraDirection(camera);
				if ((forced || this._isSortStateDirty(cameraViewInfos, worldMatrix, camera)) && this._canPostToWorker) {
					const cameraViewMatrix = camera.getViewMatrix();
					cameraViewInfos.cameraDirection.copyFrom(cameraDirection);
					cameraViewInfos.sortWorldMatrix.copyFrom(worldMatrix);
					cameraViewInfos.sortCameraForward.set(cameraViewMatrix.m[2], cameraViewMatrix.m[6], cameraViewMatrix.m[10]);
					cameraViewInfos.sortCameraPosition.copyFrom(camera.globalPosition);
					cameraViewInfos.sortRequestId = ++this._sortRequestId;
					cameraViewInfos.frameIdLastUpdate = frameId;
					this._canPostToWorker = false;
					this._forcedSortPending = false;
					if (this._worker) this._worker.postMessage({
						command: GaussianSplattingSortWorkerCommand.SORT,
						worldMatrix: worldMatrix.m,
						cameraForward: [
							cameraViewMatrix.m[2],
							cameraViewMatrix.m[6],
							cameraViewMatrix.m[10]
						],
						cameraPosition: [
							camera.globalPosition.x,
							camera.globalPosition.y,
							camera.globalPosition.z
						],
						depthMix: this._depthMix,
						cameraId: camera.uniqueId,
						sortRequestId: cameraViewInfos.sortRequestId,
						rangeVersion: this._activeRangeVersion,
						useCountingSort: GaussianSplattingMeshBase.UseCountingSort,
						rightHanded: this._scene.useRightHandedSystem,
						logSortPerformance: GaussianSplattingMeshBase.LogSortPerformance
					}, [this._depthMix.buffer]);
					else if (Native?.sortSplatIndices || Native?.sortSplats) {
						if (Native.sortSplatIndices) this._sortSplatIndicesNative(worldMatrix);
						else if (this._activeSplatRanges) this._updateSplatIndexBuffer(this._vertexCount);
						else Native.sortSplats(this._modelViewProjectionMatrix, this._splatPositions, this._splatIndex, this._scene.useRightHandedSystem);
						if (cameraViewInfos.splatIndexBufferSet) cameraViewInfos.mesh.thinInstanceBufferUpdated("splatIndex");
						else {
							cameraViewInfos.mesh.thinInstanceSetBuffer("splatIndex", this._splatIndex, 16, false);
							cameraViewInfos.splatIndexBufferSet = true;
						}
						cameraViewInfos.sortAppliedId = cameraViewInfos.sortRequestId;
						this._canPostToWorker = true;
						this._readyToDisplay = true;
						this._sortIsDirty = false;
					}
				}
			});
		} else if (this._disableDepthSort || !sortRequired) {
			if (this._delayedTextureUpdate) {
				this._updateSplatIndexBuffer(this._vertexCount);
				this._cameraViewInfos.forEach((info) => {
					if (info.splatIndexBufferSet) info.mesh.thinInstanceBufferUpdated("splatIndex");
				});
				this._commitDelayedTextureUpdate();
			}
			if (this._splatIndex) {
				activeViewInfos.forEach((cameraViewInfos) => {
					if (!cameraViewInfos.splatIndexBufferSet) {
						cameraViewInfos.mesh.thinInstanceSetBuffer("splatIndex", this._splatIndex, 16, false);
						cameraViewInfos.splatIndexBufferSet = true;
					}
				});
				this._readyToDisplay = true;
			}
			if (this._disableDepthSort || !this._worker) this._canPostToWorker = true;
		}
	}
	_collectActiveViewInfos(frameId, stampFrame, out) {
		out.length = 0;
		const activeCameras = this._scene.activeCameras;
		if (activeCameras && activeCameras.length) for (let i = 0; i < activeCameras.length; i++) this._collectCameraViewInfo(activeCameras[i], frameId, stampFrame, out);
		else this._collectCameraViewInfo(this._scene.activeCamera, frameId, stampFrame, out);
	}
	_collectCameraViewInfo(camera, frameId, stampFrame, out) {
		if (!camera) return;
		const cameraId = camera.uniqueId;
		const existingViewInfos = this._cameraViewInfos.get(cameraId);
		if (existingViewInfos) {
			if (stampFrame) existingViewInfos.frameIdLastUpdate = frameId;
			out.push(existingViewInfos);
			return;
		}
		const cameraMesh = new Mesh(this.name + "_cameraMesh_" + cameraId, this._scene);
		cameraMesh.doNotSerialize = true;
		cameraMesh.reservedDataStore = {
			hidden: true,
			_gaussianSplattingSourceMesh: this
		};
		cameraMesh.setEnabled(false);
		cameraMesh.material = this.material;
		if (cameraMesh.material && cameraMesh.material instanceof GaussianSplattingMaterial) {
			const gsMaterial = cameraMesh.material;
			if (!gsMaterial.getSourceMesh()) gsMaterial.setSourceMesh(this);
		}
		GaussianSplattingMeshBase._MakeSplatGeometryForMesh(cameraMesh);
		const newViewInfos = {
			camera,
			cameraDirection: new Vector3(0, 0, 0),
			sortWorldMatrix: Matrix.Identity(),
			sortCameraForward: new Vector3(0, 0, 0),
			sortCameraPosition: new Vector3(0, 0, 0),
			sortRequestId: 0,
			sortAppliedId: 0,
			mesh: cameraMesh,
			frameIdLastUpdate: frameId,
			splatIndexBufferSet: false,
			gpuOutput: null,
			gpuAppliedRevision: 0,
			gpuBuffersVersion: 0,
			gpuLastSortFrameId: 0
		};
		out.push(newViewInfos);
		this._cameraViewInfos.set(cameraId, newViewInfos);
	}
	/**
	* Whether the sort of this mesh runs on the GPU (WebGPU compute) instead of the CPU worker.
	* @internal
	*/
	get _isGpuSortActive() {
		return this._gpuMode;
	}
	/** @internal */
	_markGpuSourceDirty() {
		this._gpuSourceDirty = true;
		this._gpuIntervalsDirty = true;
		this._gpuBoundsDirty = true;
		this._gpuDataRevision++;
	}
	/** @internal */
	_markGpuPartMatricesDirty() {
		this._gpuPartMatricesDirty = true;
		this._gpuDataRevision++;
	}
	/**
	* Texture holding the part index of each splat, for compound meshes. Null for a regular mesh.
	* @returns the part indices texture
	*/
	_getGpuSortPartIndicesTexture() {
		return null;
	}
	/**
	* Transforms of the parts of a compound mesh. They replace the world matrix when sorting. Null for a regular mesh.
	* @returns the part matrices
	*/
	_getGpuSortPartMatrices() {
		return null;
	}
	/**
	* Part index of each splat, for compound meshes. Null for a regular mesh.
	* @returns the part indices
	*/
	_getSortPartIndices() {
		return null;
	}
	_getNativeSortWorldMatrices(worldMatrix) {
		this._nativeSortWorldMatrices[0] = worldMatrix;
		return this._nativeSortWorldMatrices;
	}
	_sortSplatIndicesNative(worldMatrix) {
		const renderedPadded = Math.max(this.renderedSplatCount + 15 & -16, 16);
		if (this._splatIndex.length !== renderedPadded) this._updateSplatIndexBuffer(this._vertexCount);
		const partIndices = this._getSortPartIndices();
		const partMatrices = partIndices ? this._getGpuSortPartMatrices() : null;
		const compound = !!partMatrices && partMatrices.length > 0;
		if (!Native.sortSplatIndices(this._nativeSortViewProjectionMatrix, compound ? partMatrices : this._getNativeSortWorldMatrices(worldMatrix), this._splatPositions, this._splatIndex, this._vertexCount, this._activeSplatRanges, compound ? partIndices : null)) this._forcedSortPending = true;
	}
	/**
	* Synchronizes compound part transforms before checking whether the GPU sort is up to date.
	*/
	_syncPartProxyWorldMatrices() {}
	_isGpuSortEligible(vertexCount) {
		if (!(this.useGpuSort ?? GaussianSplattingMeshBase.UseGpuSort) || IsNative || this._gpuSortForbidden || _GpuSortDependenciesFailed) return false;
		if (this._useMrtAtlas || this._mrtAtlas) return false;
		const scene = this._scene;
		if (scene.customRenderFunction && !scene.frameGraph) return false;
		const engine = scene.getEngine();
		if (!GaussianSplattingGpuSorter.IsSupported(engine) || vertexCount > GaussianSplattingGpuSorter.GetMaxSupportedSplatCount(engine)) return false;
		return this._gpuMode || !this._disableDepthSort && !this._splatIndex;
	}
	_enterGpuMode() {
		this._gpuMode = true;
		this._workerPending = false;
		this._worker?.terminate();
		this._worker = null;
		this._canPostToWorker = true;
		this._markGpuSourceDirty();
		if (!this._gpuObserver) this._gpuObserver = this._scene.onBeforeRenderObservable.add(() => this._runGpuSort());
		if (!this._gpuRestoreObserver) this._gpuRestoreObserver = this._scene.getEngine().onContextRestoredObservable.add(() => this._onGpuContextRestored());
		_LoadGpuSortDependenciesAsync();
	}
	_onGpuContextRestored() {
		if (!this._gpuMode) return;
		this._resetGpuViews();
		this._gpuSorter?.dispose();
		this._gpuSorter = null;
		this._readyToDisplay = false;
		this._gpuSortPending = true;
		this._canPostToWorker = true;
		this._markGpuSourceDirty();
	}
	_resetGpuViews() {
		this._cameraViewInfos.forEach((info) => {
			info.gpuOutput = null;
			info.gpuAppliedRevision = 0;
			info.gpuBuffersVersion = 0;
			info.splatIndexBufferSet = false;
			info.sortAppliedId = 0;
			info.sortRequestId = 0;
			info.mesh.forcedInstanceCount = 0;
		});
	}
	_exitGpuMode() {
		if (!this._gpuMode) return;
		this._gpuMode = false;
		if (this._gpuObserver) {
			this._scene.onBeforeRenderObservable.remove(this._gpuObserver);
			this._gpuObserver = null;
		}
		if (this._gpuRestoreObserver) {
			this._scene.getEngine().onContextRestoredObservable.remove(this._gpuRestoreObserver);
			this._gpuRestoreObserver = null;
		}
		this._resetGpuViews();
		this._gpuSorter?.dispose();
		this._gpuSorter = null;
		this._gpuSortPending = false;
		this._readyToDisplay = false;
		this._canPostToWorker = true;
		this._sortIsDirty = true;
		this._workerPending = true;
	}
	/**
	* Switches a mesh sorted on the GPU to the CPU worker (e.g. when it starts streaming, which needs a render-target atlas).
	* @internal
	*/
	_switchToWorkerSort() {
		this._gpuSortForbidden = true;
		this._exitGpuMode();
	}
	_postToGpuSort(forced) {
		if (this._scene.customRenderFunction && !this._scene.frameGraph) {
			this._switchToWorkerSort();
			this._postToWorker(forced);
			return;
		}
		const frameId = this._scene.getFrameId();
		this._collectActiveViewInfos(frameId, true, this._gpuViewInfos);
		const sortRequired = this._isSortRequired();
		if (forced) {
			if (!sortRequired) {
				if (!this._disableDepthSort) this._forcedSortPending = true;
			} else if (!this._gpuSortPending) this._gpuDataRevision++;
			this._gpuSortPending = true;
		} else if (sortRequired && this._forcedSortPending && !this._disableDepthSort) {
			this._forcedSortPending = false;
			if (!this._gpuSortPending) this._gpuDataRevision++;
			this._gpuSortPending = true;
		}
		if (!sortRequired) {
			this._commitDelayedTextureUpdate();
			this._canPostToWorker = true;
			return;
		}
		if ((!this._readyToDisplay || !this._hasRenderedOnce) && !this._scene._isInRenderingMeshEvaluation() && !this._scene.getEngine()._currentRenderTarget) this._runGpuSort();
	}
	_gpuViewNeedsSort(info, world) {
		if (info.gpuAppliedRevision !== this._gpuDataRevision || info.sortAppliedId === 0) return true;
		const minInterval = GaussianSplattingMeshBase.GpuSortMinFrameInterval;
		if (minInterval > 1 && this._scene.getFrameId() - info.gpuLastSortFrameId < minInterval) return false;
		return !this._disableDepthSort && this._isSortStateDirty(info, world, info.camera);
	}
	_ensureGpuSorter() {
		if (this._gpuSorter) return true;
		if (_GpuSortDependenciesFailed) {
			this._exitGpuMode();
			return false;
		}
		if (!_GpuSortDependenciesReady) {
			_LoadGpuSortDependenciesAsync();
			return false;
		}
		this._gpuSorter = new GaussianSplattingGpuSorter(this._scene.getEngine(), this.name + "_gpuSort");
		this._gpuSourceDirty = true;
		return true;
	}
	_updateGpuBounds() {
		const positions = this._splatPositions;
		if (!positions) return false;
		if (!this._gpuBoundsDirty && this._gpuBoundsMin) return true;
		const min = this._gpuBoundsMin ?? (this._gpuBoundsMin = new Vector3());
		const max = this._gpuBoundsMax ?? (this._gpuBoundsMax = new Vector3());
		min.setAll(Number.MAX_VALUE);
		max.setAll(-Number.MAX_VALUE);
		const count = Math.min(this._gpuProgressiveCount ?? this._vertexCount, Math.floor(positions.length / 4));
		for (let i = 0; i < count; i++) {
			const x = positions[i * 4];
			const y = positions[i * 4 + 1];
			const z = positions[i * 4 + 2];
			if (x < min.x) min.x = x;
			if (y < min.y) min.y = y;
			if (z < min.z) min.z = z;
			if (x > max.x) max.x = x;
			if (y > max.y) max.y = y;
			if (z > max.z) max.z = z;
		}
		if (count === 0) {
			min.setAll(0);
			max.setAll(0);
		}
		this._gpuBoundsDirty = false;
		return true;
	}
	_applyGpuIntervals(sorter) {
		let intervals = this._activeSplatRanges;
		const uploaded = this._gpuProgressiveCount;
		if (uploaded !== null) {
			if (intervals) {
				intervals = new Uint32Array(intervals);
				for (let i = 0; i < intervals.length; i += 2) intervals[i + 1] = Math.max(0, Math.min(intervals[i + 1], uploaded - intervals[i]));
			} else intervals = new Uint32Array([0, uploaded]);
		}
		if (!sorter.setIntervals(intervals)) {
			this._switchToWorkerSort();
			return false;
		}
		this._gpuIntervalsDirty = false;
		return true;
	}
	_applyGpuSource(sorter) {
		const sog = this._useSog ? this._sogParams : null;
		const centersTexture = sog ? sog.meansTextureL : this._centersTexture;
		if (!centersTexture) return false;
		const partIndicesTexture = this._getGpuSortPartIndicesTexture();
		let accepted;
		if (sog) accepted = sorter.setSource({
			vertexCount: this._vertexCount,
			textureWidth: this._textureSize.x,
			centersTexture,
			sog: {
				meansHighTexture: sog.meansTextureU,
				meansMin: sog.meansMin,
				meansMax: sog.meansMax
			}
		});
		else {
			if (!this._updateGpuBounds()) return false;
			accepted = sorter.setSource({
				vertexCount: this._vertexCount,
				textureWidth: this._textureSize.x,
				centersTexture,
				partIndicesTexture: partIndicesTexture ?? void 0,
				boundsMin: this._gpuBoundsMin.asArray(),
				boundsMax: this._gpuBoundsMax.asArray()
			});
		}
		if (!accepted) {
			this._switchToWorkerSort();
			return false;
		}
		if (!this._applyGpuIntervals(sorter)) return false;
		sorter.setPartMatrices(partIndicesTexture ? this._getGpuSortPartMatrices() : null);
		this._gpuSourceDirty = false;
		this._gpuPartMatricesDirty = false;
		return true;
	}
	_bindGpuOutput(info, output) {
		const mesh = info.mesh;
		if (info.gpuBuffersVersion !== output.buffersVersion || !info.splatIndexBufferSet) {
			const vertexBuffers = output.vertexBuffers;
			for (let i = 0; i < vertexBuffers.length; i++) mesh.setVerticesBuffer(vertexBuffers[i], false);
			info.gpuBuffersVersion = output.buffersVersion;
		}
		mesh.forcedInstanceCount = Math.max(output.instanceCount, 1);
	}
	_runGpuSort() {
		if (!this._gpuMode || !this._canPostToWorker || !this._vertexCount || !this._centersTexture || this._splatDataPending && !this._gpuProgressiveCount || !this._isSortRequired()) return;
		this._syncPartProxyWorldMatrices();
		const scene = this._scene;
		const frameId = scene.getFrameId();
		const views = this._gpuViewInfos;
		views.length = 0;
		this._gpuCollectFrameId = frameId;
		this._cameraViewInfos.forEach(this._collectRecentViewInfo);
		if (views.length === 0) return;
		const world = this.computeWorldMatrix(true);
		let needsSort = false;
		for (let i = 0; i < views.length && !needsSort; i++) needsSort = this._gpuViewNeedsSort(views[i], world);
		if (!needsSort) return;
		if (!this._ensureGpuSorter()) return;
		const sorter = this._gpuSorter;
		this._commitDelayedTextureUpdate();
		if (this._gpuSourceDirty && !this._applyGpuSource(sorter)) return;
		if (this._gpuIntervalsDirty && !this._applyGpuIntervals(sorter)) return;
		if (this._gpuPartMatricesDirty) {
			sorter.setPartMatrices(this._getGpuSortPartIndicesTexture() ? this._getGpuSortPartMatrices() : null);
			this._gpuPartMatricesDirty = false;
		}
		const options = this._gpuSortOptions;
		options.rightHanded = scene.useRightHandedSystem;
		const cameraPosition = this._gpuCameraPosition;
		options.cameraPosition = cameraPosition;
		const revision = this._gpuDataRevision;
		let allApplied = true;
		for (let i = 0; i < views.length; i++) {
			const info = views[i];
			if (!this._gpuViewNeedsSort(info, world)) continue;
			const camera = info.camera;
			const viewMatrix = camera.getViewMatrix();
			const position = camera.globalPosition;
			cameraPosition[0] = position.x;
			cameraPosition[1] = position.y;
			cameraPosition[2] = position.z;
			const output = info.gpuOutput ?? (info.gpuOutput = sorter.createOutput());
			if (!sorter.sort(output, world, viewMatrix, options)) {
				allApplied = false;
				if (info.gpuBuffersVersion !== output.buffersVersion) {
					this._bindGpuOutput(info, output);
					info.splatIndexBufferSet = false;
					info.sortAppliedId = 0;
				}
				continue;
			}
			this._bindGpuOutput(info, output);
			info.sortWorldMatrix.copyFrom(world);
			info.sortCameraForward.set(viewMatrix.m[2], viewMatrix.m[6], viewMatrix.m[10]);
			info.sortCameraPosition.copyFrom(position);
			info.sortRequestId = info.sortAppliedId = ++this._sortRequestId;
			info.gpuAppliedRevision = revision;
			info.gpuLastSortFrameId = frameId;
			info.splatIndexBufferSet = true;
			this._gpuPaddedCount = output.paddedCount;
			this.forcedInstanceCount = Math.max(output.instanceCount, 1);
			this._readyToDisplay = true;
			this._sortIsDirty = false;
		}
		if (allApplied) {
			this._gpuSortPending = false;
			this._forcedSortPending = false;
		}
	}
	/**
	* Triggers the draw call for the mesh. Usually, you don't need to call this method by your own because the mesh rendering is handled by the scene rendering manager
	* @param subMesh defines the subMesh to render
	* @param enableAlphaMode defines if alpha mode can be changed
	* @param effectiveMeshReplacement defines an optional mesh used to provide info for the rendering
	* @returns the current mesh
	*/
	render(subMesh, enableAlphaMode, effectiveMeshReplacement) {
		let beforeNotified = false;
		if (!this._isSortRequired()) {
			this.onBeforeRenderObservable.notifyObservers(this);
			beforeNotified = true;
			if (this._drawPointPass(enableAlphaMode)) {
				this.onAfterRenderObservable.notifyObservers(this);
				return this;
			}
		}
		this._postToWorker();
		if (!this._geometry && this._cameraViewInfos.size) this._geometry = this._cameraViewInfos.values().next().value.mesh.geometry;
		const cameraId = this._scene.activeCamera.uniqueId;
		const cameraViewInfos = this._cameraViewInfos.get(cameraId);
		if (!cameraViewInfos || !cameraViewInfos.splatIndexBufferSet) {
			if (beforeNotified) this.onAfterRenderObservable.notifyObservers(this);
			return this;
		}
		if (!beforeNotified && this.onBeforeRenderObservable) this.onBeforeRenderObservable.notifyObservers(this);
		const mesh = cameraViewInfos.mesh;
		mesh.getWorldMatrix().copyFrom(this.getWorldMatrix());
		const renderPassId = this._scene.getEngine().currentRenderPassId;
		const renderPassMaterial = this.getMaterialForRenderPass(renderPassId);
		if (renderPassMaterial) mesh.setMaterialForRenderPass(renderPassId, renderPassMaterial);
		const ret = this._drawColorPass(mesh, subMesh, enableAlphaMode, effectiveMeshReplacement);
		this._hasRenderedOnce = true;
		if (renderPassMaterial) mesh.setMaterialForRenderPass(renderPassId, void 0);
		if (this.onAfterRenderObservable) this.onAfterRenderObservable.notifyObservers(this);
		return ret;
	}
	/**
	* Draws the inner per-camera mesh for one render pass. Subclasses may replace selected passes.
	* @param mesh inner per-camera mesh carrying the sorted splat geometry
	* @param subMesh the submesh to draw
	* @param enableAlphaMode whether alpha mode can be changed
	* @param effectiveMeshReplacement optional mesh providing render info
	* @returns the drawn mesh
	*/
	_drawColorPass(mesh, subMesh, enableAlphaMode, effectiveMeshReplacement) {
		return mesh.render(subMesh, enableAlphaMode, effectiveMeshReplacement);
	}
	/**
	* Whether the current pass needs classic sorted splat geometry.
	* @returns whether classic sorting is required
	*/
	_isSortRequired() {
		return true;
	}
	/**
	* Handles a compute-owned pass before allocating or waiting for sorted geometry.
	* @param _enableAlphaMode whether alpha mode can be changed
	* @returns whether the pass was handled
	*/
	_drawPointPass(_enableAlphaMode) {
		return false;
	}
	static _TypeNameToEnum(name) {
		switch (name) {
			case "float": return 0;
			case "int": return 1;
			case "uint": return 2;
			case "double": return 3;
			case "uchar": return 4;
			case "ushort":
			case "uint16": return 5;
		}
		return 6;
	}
	static _ValueNameToEnum(name) {
		switch (name) {
			case "min_x": return 0;
			case "min_y": return 1;
			case "min_z": return 2;
			case "max_x": return 3;
			case "max_y": return 4;
			case "max_z": return 5;
			case "min_scale_x": return 6;
			case "min_scale_y": return 7;
			case "min_scale_z": return 8;
			case "max_scale_x": return 9;
			case "max_scale_y": return 10;
			case "max_scale_z": return 11;
			case "packed_position": return 12;
			case "packed_rotation": return 13;
			case "packed_scale": return 14;
			case "packed_color": return 15;
			case "x": return 16;
			case "y": return 17;
			case "z": return 18;
			case "scale_0": return 19;
			case "scale_1": return 20;
			case "scale_2": return 21;
			case "diffuse_red":
			case "red": return 22;
			case "diffuse_green":
			case "green": return 23;
			case "diffuse_blue":
			case "blue": return 24;
			case "f_dc_0": return 26;
			case "f_dc_1": return 27;
			case "f_dc_2": return 28;
			case "f_dc_3": return 29;
			case "opacity": return 25;
			case "rot_0": return 30;
			case "rot_1": return 31;
			case "rot_2": return 32;
			case "rot_3": return 33;
			case "min_r": return 34;
			case "min_g": return 35;
			case "min_b": return 36;
			case "max_r": return 37;
			case "max_g": return 38;
			case "max_b": return 39;
			case "f_rest_0": return 40;
			case "f_rest_1": return 41;
			case "f_rest_2": return 42;
			case "f_rest_3": return 43;
			case "f_rest_4": return 44;
			case "f_rest_5": return 45;
			case "f_rest_6": return 46;
			case "f_rest_7": return 47;
			case "f_rest_8": return 48;
			case "f_rest_9": return 49;
			case "f_rest_10": return 50;
			case "f_rest_11": return 51;
			case "f_rest_12": return 52;
			case "f_rest_13": return 53;
			case "f_rest_14": return 54;
			case "f_rest_15": return 55;
			case "f_rest_16": return 56;
			case "f_rest_17": return 57;
			case "f_rest_18": return 58;
			case "f_rest_19": return 59;
			case "f_rest_20": return 60;
			case "f_rest_21": return 61;
			case "f_rest_22": return 62;
			case "f_rest_23": return 63;
			case "f_rest_24": return 64;
			case "f_rest_25": return 65;
			case "f_rest_26": return 66;
			case "f_rest_27": return 67;
			case "f_rest_28": return 68;
			case "f_rest_29": return 69;
			case "f_rest_30": return 70;
			case "f_rest_31": return 71;
			case "f_rest_32": return 72;
			case "f_rest_33": return 73;
			case "f_rest_34": return 74;
			case "f_rest_35": return 75;
			case "f_rest_36": return 76;
			case "f_rest_37": return 77;
			case "f_rest_38": return 78;
			case "f_rest_39": return 79;
			case "f_rest_40": return 80;
			case "f_rest_41": return 81;
			case "f_rest_42": return 82;
			case "f_rest_43": return 83;
			case "f_rest_44": return 84;
			case "f_rest_45": return 85;
			case "f_rest_46": return 86;
			case "f_rest_47": return 87;
			case "f_rest_48": return 88;
			case "f_rest_49": return 89;
			case "f_rest_50": return 90;
			case "f_rest_51": return 91;
			case "f_rest_52": return 92;
			case "f_rest_53": return 93;
			case "f_rest_54": return 94;
			case "f_rest_55": return 95;
			case "f_rest_56": return 96;
			case "f_rest_57": return 97;
			case "f_rest_58": return 98;
			case "f_rest_59": return 99;
			case "f_rest_60": return 100;
			case "f_rest_61": return 101;
			case "f_rest_62": return 102;
			case "f_rest_63": return 103;
			case "f_rest_64": return 104;
			case "f_rest_65": return 105;
			case "f_rest_66": return 106;
			case "f_rest_67": return 107;
			case "f_rest_68": return 108;
			case "f_rest_69": return 109;
			case "f_rest_70": return 110;
			case "f_rest_71": return 111;
		}
		return 112;
	}
	/**
	* Parse a PLY file header and returns metas infos on splats and chunks
	* @param data the loaded buffer
	* @returns a PLYHeader
	*/
	static ParseHeader(data) {
		const ubuf = new Uint8Array(data);
		const header = new TextDecoder().decode(ubuf.slice(0, 10240));
		const headerEndIndex = header.indexOf("end_header\n");
		if (headerEndIndex < 0 || !header) return null;
		const vertexCount = parseInt(/element vertex (\d+)\n/.exec(header)[1]);
		const chunkElement = /element chunk (\d+)\n/.exec(header);
		let chunkCount = 0;
		if (chunkElement) chunkCount = parseInt(chunkElement[1]);
		let rowVertexOffset = 0;
		let rowChunkOffset = 0;
		const offsets = {
			double: 8,
			int: 4,
			uint: 4,
			float: 4,
			short: 2,
			ushort: 2,
			uint16: 2,
			uchar: 1,
			list: 0
		};
		let ElementMode;
		(function(ElementMode) {
			ElementMode[ElementMode["Vertex"] = 0] = "Vertex";
			ElementMode[ElementMode["Chunk"] = 1] = "Chunk";
			ElementMode[ElementMode["SH"] = 2] = "SH";
			ElementMode[ElementMode["Unused"] = 3] = "Unused";
		})(ElementMode || (ElementMode = {}));
		let chunkMode = 1;
		const vertexProperties = [];
		const chunkProperties = [];
		const filtered = header.slice(0, headerEndIndex).split("\n");
		let shDegree = 0;
		for (const prop of filtered) if (prop.startsWith("property ")) {
			const [, typeName, name] = prop.split(" ");
			const value = GaussianSplattingMeshBase._ValueNameToEnum(name);
			if (value != 112) {
				if (value >= 111) shDegree = 4;
				else if (value >= 84) shDegree = Math.max(shDegree, 3);
				else if (value >= 63) shDegree = Math.max(shDegree, 2);
				else if (value >= 48) shDegree = Math.max(shDegree, 1);
			}
			const type = GaussianSplattingMeshBase._TypeNameToEnum(typeName);
			if (chunkMode == 1) {
				chunkProperties.push({
					value,
					type,
					offset: rowChunkOffset
				});
				rowChunkOffset += offsets[typeName];
			} else if (chunkMode == 0) {
				vertexProperties.push({
					value,
					type,
					offset: rowVertexOffset
				});
				rowVertexOffset += offsets[typeName];
			} else if (chunkMode == 2) vertexProperties.push({
				value,
				type,
				offset: rowVertexOffset
			});
			if (!offsets[typeName]) Logger.Warn(`Unsupported property type: ${typeName}.`);
		} else if (prop.startsWith("element ")) {
			const [, type] = prop.split(" ");
			if (type == "chunk") chunkMode = 1;
			else if (type == "vertex") chunkMode = 0;
			else if (type == "sh") chunkMode = 2;
			else chunkMode = 3;
		}
		const dataView = new DataView(data, headerEndIndex + 11);
		const buffer = new ArrayBuffer(GaussianSplattingMeshBase._RowOutputLength * vertexCount);
		let shBuffer = null;
		let shCoefficientCount = 0;
		if (shDegree) {
			shCoefficientCount = ((shDegree + 1) * (shDegree + 1) - 1) * 3;
			shBuffer = new ArrayBuffer(shCoefficientCount * vertexCount);
		}
		return {
			vertexCount,
			chunkCount,
			rowVertexLength: rowVertexOffset,
			rowChunkLength: rowChunkOffset,
			vertexProperties,
			chunkProperties,
			dataView,
			buffer,
			shDegree,
			shCoefficientCount,
			shBuffer
		};
	}
	static _GetCompressedChunks(header, offset) {
		if (!header.chunkCount) return null;
		const dataView = header.dataView;
		const compressedChunks = new Array(header.chunkCount);
		for (let i = 0; i < header.chunkCount; i++) {
			const currentChunk = {
				min: new Vector3(),
				max: new Vector3(),
				minScale: new Vector3(),
				maxScale: new Vector3(),
				minColor: new Vector3(0, 0, 0),
				maxColor: new Vector3(1, 1, 1)
			};
			compressedChunks[i] = currentChunk;
			for (let propertyIndex = 0; propertyIndex < header.chunkProperties.length; propertyIndex++) {
				const property = header.chunkProperties[propertyIndex];
				let value;
				switch (property.type) {
					case 0:
						value = dataView.getFloat32(property.offset + offset.value, true);
						break;
					default: continue;
				}
				switch (property.value) {
					case 0:
						currentChunk.min.x = value;
						break;
					case 1:
						currentChunk.min.y = value;
						break;
					case 2:
						currentChunk.min.z = value;
						break;
					case 3:
						currentChunk.max.x = value;
						break;
					case 4:
						currentChunk.max.y = value;
						break;
					case 5:
						currentChunk.max.z = value;
						break;
					case 6:
						currentChunk.minScale.x = value;
						break;
					case 7:
						currentChunk.minScale.y = value;
						break;
					case 8:
						currentChunk.minScale.z = value;
						break;
					case 9:
						currentChunk.maxScale.x = value;
						break;
					case 10:
						currentChunk.maxScale.y = value;
						break;
					case 11:
						currentChunk.maxScale.z = value;
						break;
					case 34:
						currentChunk.minColor.x = value;
						break;
					case 35:
						currentChunk.minColor.y = value;
						break;
					case 36:
						currentChunk.minColor.z = value;
						break;
					case 37:
						currentChunk.maxColor.x = value;
						break;
					case 38:
						currentChunk.maxColor.y = value;
						break;
					case 39: currentChunk.maxColor.z = value;
				}
			}
			offset.value += header.rowChunkLength;
		}
		return compressedChunks;
	}
	static _GetSplat(header, index, compressedChunks, offset) {
		const q = TmpVectors.Quaternion[0];
		const temp3 = TmpVectors.Vector3[0];
		const rowOutputLength = GaussianSplattingMeshBase._RowOutputLength;
		const buffer = header.buffer;
		const dataView = header.dataView;
		const position = new Float32Array(buffer, index * rowOutputLength, 3);
		const scale = new Float32Array(buffer, index * rowOutputLength + 12, 3);
		const rgba = new Uint8ClampedArray(buffer, index * rowOutputLength + 24, 4);
		const rot = new Uint8ClampedArray(buffer, index * rowOutputLength + 28, 4);
		let sh = null;
		if (header.shBuffer) sh = new Uint8ClampedArray(header.shBuffer, index * header.shCoefficientCount, header.shCoefficientCount);
		const chunkIndex = index >> 8;
		let r0 = 255;
		let r1 = 0;
		let r2 = 0;
		let r3 = 0;
		const plySH = [];
		for (let propertyIndex = 0; propertyIndex < header.vertexProperties.length; propertyIndex++) {
			const property = header.vertexProperties[propertyIndex];
			let value;
			switch (property.type) {
				case 0:
					value = dataView.getFloat32(offset.value + property.offset, true);
					break;
				case 1:
					value = dataView.getInt32(offset.value + property.offset, true);
					break;
				case 2:
					value = dataView.getUint32(offset.value + property.offset, true);
					break;
				case 3:
					value = dataView.getFloat64(offset.value + property.offset, true);
					break;
				case 4:
					value = dataView.getUint8(offset.value + property.offset);
					break;
				case 5:
					value = FromHalfFloat(dataView.getUint16(offset.value + property.offset, true));
					break;
				default: continue;
			}
			switch (property.value) {
				case 12:
					{
						const compressedChunk = compressedChunks[chunkIndex];
						Unpack111011(value, temp3);
						position[0] = Scalar.Lerp(compressedChunk.min.x, compressedChunk.max.x, temp3.x);
						position[1] = Scalar.Lerp(compressedChunk.min.y, compressedChunk.max.y, temp3.y);
						position[2] = Scalar.Lerp(compressedChunk.min.z, compressedChunk.max.z, temp3.z);
					}
					break;
				case 13:
					UnpackRot(value, q);
					r0 = q.x;
					r1 = q.y;
					r2 = q.z;
					r3 = q.w;
					break;
				case 14:
					{
						const compressedChunk = compressedChunks[chunkIndex];
						Unpack111011(value, temp3);
						scale[0] = Math.exp(Scalar.Lerp(compressedChunk.minScale.x, compressedChunk.maxScale.x, temp3.x));
						scale[1] = Math.exp(Scalar.Lerp(compressedChunk.minScale.y, compressedChunk.maxScale.y, temp3.y));
						scale[2] = Math.exp(Scalar.Lerp(compressedChunk.minScale.z, compressedChunk.maxScale.z, temp3.z));
					}
					break;
				case 15:
					{
						const compressedChunk = compressedChunks[chunkIndex];
						Unpack8888(value, rgba);
						rgba[0] = Scalar.Lerp(compressedChunk.minColor.x, compressedChunk.maxColor.x, rgba[0] / 255) * 255;
						rgba[1] = Scalar.Lerp(compressedChunk.minColor.y, compressedChunk.maxColor.y, rgba[1] / 255) * 255;
						rgba[2] = Scalar.Lerp(compressedChunk.minColor.z, compressedChunk.maxColor.z, rgba[2] / 255) * 255;
					}
					break;
				case 16:
					position[0] = value;
					break;
				case 17:
					position[1] = value;
					break;
				case 18:
					position[2] = value;
					break;
				case 19:
					scale[0] = Math.exp(value);
					break;
				case 20:
					scale[1] = Math.exp(value);
					break;
				case 21:
					scale[2] = Math.exp(value);
					break;
				case 22:
					rgba[0] = value;
					break;
				case 23:
					rgba[1] = value;
					break;
				case 24:
					rgba[2] = value;
					break;
				case 26:
					rgba[0] = (.5 + GaussianSplattingMeshBase._SH_C0 * value) * 255;
					break;
				case 27:
					rgba[1] = (.5 + GaussianSplattingMeshBase._SH_C0 * value) * 255;
					break;
				case 28:
					rgba[2] = (.5 + GaussianSplattingMeshBase._SH_C0 * value) * 255;
					break;
				case 29:
					rgba[3] = (.5 + GaussianSplattingMeshBase._SH_C0 * value) * 255;
					break;
				case 25:
					rgba[3] = 1 / (1 + Math.exp(-value)) * 255;
					break;
				case 30:
					r0 = value;
					break;
				case 31:
					r1 = value;
					break;
				case 32:
					r2 = value;
					break;
				case 33: r3 = value;
			}
			if (sh && property.value >= 40 && property.value <= 111) {
				const shIndex = property.value - 40;
				if (property.type == 4 && header.chunkCount) plySH[shIndex] = (dataView.getUint8(header.rowChunkLength * header.chunkCount + header.vertexCount * header.rowVertexLength + index * header.shCoefficientCount + shIndex) * (8 / 255) - 4) * 127.5 + 127.5;
				else plySH[shIndex] = Scalar.Clamp(value * 127.5 + 127.5, 0, 255);
			}
		}
		if (sh) {
			const shDim = header.shDegree == 1 ? 3 : header.shDegree == 2 ? 8 : header.shDegree == 3 ? 15 : 24;
			for (let j = 0; j < shDim; j++) {
				sh[j * 3 + 0] = plySH[j];
				sh[j * 3 + 1] = plySH[j + shDim];
				sh[j * 3 + 2] = plySH[j + shDim * 2];
			}
		}
		q.set(r1, r2, r3, r0);
		q.normalize();
		rot[0] = q.w * 127.5 + 127.5;
		rot[1] = q.x * 127.5 + 127.5;
		rot[2] = q.y * 127.5 + 127.5;
		rot[3] = q.z * 127.5 + 127.5;
		offset.value += header.rowVertexLength;
	}
	/**
	* Converts a .ply data with SH coefficients splat
	* if data array buffer is not ply, returns the original buffer
	* @param data the .ply data to load
	* @param useCoroutine use coroutine and yield
	* @returns the loaded splat buffer and optional array of sh coefficients
	*/
	static *ConvertPLYWithSHToSplat(data, useCoroutine = false) {
		const header = GaussianSplattingMeshBase.ParseHeader(data);
		if (!header) return { buffer: data };
		const offset = { value: 0 };
		const compressedChunks = GaussianSplattingMeshBase._GetCompressedChunks(header, offset);
		for (let i = 0; i < header.vertexCount; i++) {
			GaussianSplattingMeshBase._GetSplat(header, i, compressedChunks, offset);
			if (i % GaussianSplattingMeshBase._PlyConversionBatchSize === 0 && useCoroutine) yield;
		}
		let sh = null;
		if (header.shDegree && header.shBuffer) {
			const textureCount = Math.ceil(header.shCoefficientCount / 16);
			let shIndexRead = 0;
			const ubuf = new Uint8Array(header.shBuffer);
			sh = [];
			const splatCount = header.vertexCount;
			const engine = EngineStore.LastCreatedEngine;
			if (engine) {
				const width = engine.getCaps().maxTextureSize;
				sh = AllocateShBuffers(textureCount, Math.ceil(splatCount / width) * width * 4 * 4);
				for (let i = 0; i < splatCount; i++) for (let shIndexWrite = 0; shIndexWrite < header.shCoefficientCount; shIndexWrite++) {
					const shValue = ubuf[shIndexRead++];
					const textureIndex = Math.floor(shIndexWrite / 16);
					const shArray = sh[textureIndex];
					const byteIndexInTexture = shIndexWrite % 16;
					const offsetPerSplat = i * 16;
					shArray[byteIndexInTexture + offsetPerSplat] = shValue;
				}
			}
		}
		return {
			buffer: header.buffer,
			sh,
			shDegree: header.shDegree
		};
	}
	/**
	* Converts a .ply data array buffer to splat
	* if data array buffer is not ply, returns the original buffer
	* @param data the .ply data to load
	* @param useCoroutine use coroutine and yield
	* @returns the loaded splat buffer without SH coefficient, whether ply contains or not SH.
	*/
	static *ConvertPLYToSplat(data, useCoroutine = false) {
		const header = GaussianSplattingMeshBase.ParseHeader(data);
		if (!header) return data;
		const offset = { value: 0 };
		const compressedChunks = GaussianSplattingMeshBase._GetCompressedChunks(header, offset);
		for (let i = 0; i < header.vertexCount; i++) {
			GaussianSplattingMeshBase._GetSplat(header, i, compressedChunks, offset);
			if (i % GaussianSplattingMeshBase._PlyConversionBatchSize === 0 && useCoroutine) yield;
		}
		return header.buffer;
	}
	/**
	* Converts a .ply data array buffer to splat
	* if data array buffer is not ply, returns the original buffer
	* @param data the .ply data to load
	* @returns the loaded splat buffer
	*/
	static async ConvertPLYToSplatAsync(data) {
		return await runCoroutineAsync(GaussianSplattingMeshBase.ConvertPLYToSplat(data, true), createYieldingScheduler());
	}
	/**
	* Converts a .ply with SH data array buffer to splat
	* if data array buffer is not ply, returns the original buffer
	* @param data the .ply data to load
	* @returns the loaded splat buffer with SH
	*/
	static async ConvertPLYWithSHToSplatAsync(data) {
		return await runCoroutineAsync(GaussianSplattingMeshBase.ConvertPLYWithSHToSplat(data, true), createYieldingScheduler());
	}
	/**
	* Loads a .splat Gaussian Splatting array buffer asynchronously
	* @param data arraybuffer containing splat file
	* @returns a promise that resolves when the operation is complete
	*/
	async loadDataAsync(data) {
		return await this.updateDataAsync(data);
	}
	/**
	* Loads a Gaussian or Splatting file asynchronously
	* @param url path to the splat file to load
	* @param scene optional scene it belongs to
	* @returns a promise that resolves when the operation is complete
	* @deprecated Please use SceneLoader.ImportMeshAsync instead
	*/
	async loadFileAsync(url, scene) {
		await ImportMeshAsync(url, scene || EngineStore.LastCreatedScene, { pluginOptions: { splat: { gaussianSplattingMesh: this } } });
	}
	/**
	* Releases resources associated with this mesh.
	* @param doNotRecurse Set to true to not recurse into each children (recurse into each children by default)
	*/
	dispose(doNotRecurse) {
		if (this._mrtAtlas) {
			this._mrtAtlas.dispose();
			this._mrtAtlas = null;
			this._covariancesATexture = this._covariancesBTexture = this._centersTexture = this._colorsTexture = null;
		} else {
			this._covariancesATexture?.dispose();
			this._covariancesBTexture?.dispose();
			this._centersTexture?.dispose();
			this._colorsTexture?.dispose();
		}
		if (this._shMrtAtlas) {
			for (const mrt of this._shMrtAtlas) mrt.dispose();
			if (this._shTextures) for (let k = this._shMrtAtlas.length; k < this._shTextures.length; k++) this._shTextures[k].dispose();
			this._shMrtAtlas = null;
		} else if (this._shTextures) for (const shTexture of this._shTextures) shTexture.dispose();
		this._shTextures = null;
		if (this._rotMrtAtlas) {
			this._rotMrtAtlas.dispose();
			this._rotMrtAtlas = null;
		} else {
			this._rotationsATexture?.dispose();
			this._rotationsBTexture?.dispose();
			this._rotationScaleTexture?.dispose();
		}
		this._sogParams?.codebookTexture?.dispose();
		this._rotationsATexture = null;
		this._rotationsBTexture = null;
		this._rotationScaleTexture = null;
		this._rotationDataA = null;
		this._rotationDataB = null;
		this._rotationScaleData = null;
		this._covariancesATexture = null;
		this._covariancesBTexture = null;
		this._centersTexture = null;
		this._colorsTexture = null;
		this._shTextures = null;
		this._cachedBoundingMin = null;
		this._cachedBoundingMax = null;
		_ReleaseGsInterFrameYield(this.getEngine());
		this._worker?.terminate();
		this._worker = null;
		this.onPartCountChangedObservable.clear();
		this.onPartRemovedObservable.clear();
		this._scene.onCameraRemovedObservable.remove(this._cameraRemovedObserver);
		this._cameraRemovedObserver = null;
		this._cameraViewInfos.forEach((cameraViewInfo) => {
			cameraViewInfo.mesh.dispose();
			cameraViewInfo.gpuOutput?.dispose();
			cameraViewInfo.gpuOutput = null;
		});
		if (this._gpuObserver) {
			this._scene.onBeforeRenderObservable.remove(this._gpuObserver);
			this._gpuObserver = null;
		}
		if (this._gpuRestoreObserver) {
			this._scene.getEngine().onContextRestoredObservable.remove(this._gpuRestoreObserver);
			this._gpuRestoreObserver = null;
		}
		this._gpuSorter?.dispose();
		this._gpuSorter = null;
		this._gpuMode = false;
		super.dispose(doNotRecurse, true);
	}
	_copyTextures(source) {
		this._textureSize.copyFrom(source._textureSize);
		this._covariancesATexture = source.covariancesATexture?.clone();
		this._covariancesBTexture = source.covariancesBTexture?.clone();
		this._centersTexture = source.centersTexture?.clone();
		this._colorsTexture = source.colorsTexture?.clone();
		if (source._shTextures) {
			this._shTextures = [];
			for (const shTexture of source._shTextures) this._shTextures?.push(shTexture.clone());
		}
		if (source._rotationsATexture) {
			this._rotationsATexture = source._rotationsATexture.clone();
			this._rotationsBTexture = source._rotationsBTexture?.clone();
			this._rotationScaleTexture = source._rotationScaleTexture?.clone();
		}
	}
	/**
	* Returns a new Mesh object generated from the current mesh properties.
	* @param name is a string, the name given to the new mesh
	* @returns a new Gaussian Splatting Mesh
	*/
	clone(name = "") {
		const newGS = new GaussianSplattingMeshBase(name, void 0, this.getScene());
		newGS._copySource(this);
		newGS.makeGeometryUnique();
		newGS._vertexCount = this._vertexCount;
		newGS._copyTextures(this);
		newGS._modelViewProjectionMatrix = Matrix.Identity();
		newGS._splatPositions = this._splatPositions;
		newGS._readyToDisplay = false;
		newGS._hasRenderedOnce = false;
		newGS._disableDepthSort = this._disableDepthSort;
		newGS.useGpuSort = this.useGpuSort;
		newGS._instantiateWorker();
		const binfo = this.getBoundingInfo();
		newGS.getBoundingInfo().reConstruct(binfo.minimum, binfo.maximum, this.getWorldMatrix());
		newGS.forcedInstanceCount = this.forcedInstanceCount;
		newGS.setEnabled(true);
		return newGS;
	}
	_makeEmptySplat(index, covA, covB, colorArray) {
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		this._splatPositions[4 * index + 0] = 0;
		this._splatPositions[4 * index + 1] = 0;
		this._splatPositions[4 * index + 2] = 0;
		covA[index * 4 + 0] = ToHalfFloat(0);
		covA[index * 4 + 1] = ToHalfFloat(0);
		covA[index * 4 + 2] = ToHalfFloat(0);
		covA[index * 4 + 3] = ToHalfFloat(0);
		covB[index * covBSItemSize + 0] = ToHalfFloat(0);
		covB[index * covBSItemSize + 1] = ToHalfFloat(0);
		colorArray[index * 4 + 3] = 0;
	}
	/**
	* Processes a single splat from the source buffer (at srcIndex) and writes the result into
	* the destination texture arrays at dstIndex. This decoupling allows addPart to feed multiple
	* independent source buffers into a single set of destination arrays without merging them first.
	* @param dstIndex - destination splat index (into _splatPositions, covA, covB, colorArray)
	* @param fBuffer - float32 view of the source .splat buffer
	* @param uBuffer - uint8 view of the source .splat buffer
	* @param covA - destination covariancesA array
	* @param covB - destination covariancesB array
	* @param colorArray - destination color array
	* @param minimum - accumulated bounding minimum (updated in-place)
	* @param maximum - accumulated bounding maximum (updated in-place)
	* @param flipY - whether to negate the Y position
	* @param srcIndex - source splat index (defaults to dstIndex when omitted)
	* @param dstArrayIndex - index into the covA/covB/colorArray transients (defaults to dstIndex). Lets a streaming
	* write pass count-sized transients indexed from 0 while dstIndex still addresses the atlas-sized _splatPositions.
	*/
	_makeSplat(dstIndex, fBuffer, uBuffer, covA, covB, colorArray, minimum, maximum, flipY, srcIndex = dstIndex, dstArrayIndex = dstIndex) {
		const matrixRotation = TmpVectors.Matrix[0];
		const matrixScale = TmpVectors.Matrix[1];
		const quaternion = TmpVectors.Quaternion[0];
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		const x = fBuffer[8 * srcIndex + 0];
		const y = fBuffer[8 * srcIndex + 1] * (flipY ? -1 : 1);
		const z = fBuffer[8 * srcIndex + 2];
		this._splatPositions[4 * dstIndex + 0] = x;
		this._splatPositions[4 * dstIndex + 1] = y;
		this._splatPositions[4 * dstIndex + 2] = z;
		minimum.minimizeInPlaceFromFloats(x, y, z);
		maximum.maximizeInPlaceFromFloats(x, y, z);
		quaternion.set((uBuffer[32 * srcIndex + 28 + 1] - 127.5) / 127.5, (uBuffer[32 * srcIndex + 28 + 2] - 127.5) / 127.5, (uBuffer[32 * srcIndex + 28 + 3] - 127.5) / 127.5, -(uBuffer[32 * srcIndex + 28 + 0] - 127.5) / 127.5);
		quaternion.normalize();
		quaternion.toRotationMatrix(matrixRotation);
		Matrix.ScalingToRef(fBuffer[8 * srcIndex + 3 + 0] * 2, fBuffer[8 * srcIndex + 3 + 1] * 2, fBuffer[8 * srcIndex + 3 + 2] * 2, matrixScale);
		if (this._needsRotationScaleTextures) {
			const rotLength = this._splatPositions.length;
			if (!this._rotationDataA || this._rotationDataA.length < rotLength) {
				this._rotationDataA = new Uint16Array(rotLength);
				this._rotationDataB = new Uint16Array(rotLength);
				this._rotationScaleData = new Uint16Array(rotLength);
			}
			const rotDataA = this._rotationDataA;
			const rotDataB = this._rotationDataB;
			const rotScaleData = this._rotationScaleData;
			const rm = matrixRotation.m;
			const sm = matrixScale.m;
			rotDataA[dstIndex * 4 + 0] = ToHalfFloat(rm[0]);
			rotDataA[dstIndex * 4 + 1] = ToHalfFloat(rm[1]);
			rotDataA[dstIndex * 4 + 2] = ToHalfFloat(rm[2]);
			rotDataA[dstIndex * 4 + 3] = ToHalfFloat(rm[4]);
			rotDataB[dstIndex * 4 + 0] = ToHalfFloat(rm[5]);
			rotDataB[dstIndex * 4 + 1] = ToHalfFloat(rm[6]);
			rotDataB[dstIndex * 4 + 2] = ToHalfFloat(rm[8]);
			rotDataB[dstIndex * 4 + 3] = ToHalfFloat(rm[9]);
			rotScaleData[dstIndex * 4 + 0] = ToHalfFloat(rm[10]);
			rotScaleData[dstIndex * 4 + 1] = ToHalfFloat(sm[0]);
			rotScaleData[dstIndex * 4 + 2] = ToHalfFloat(sm[5]);
			rotScaleData[dstIndex * 4 + 3] = ToHalfFloat(sm[10]);
		}
		const m = matrixRotation.multiplyToRef(matrixScale, TmpVectors.Matrix[0]).m;
		const covariances = this._tmpCovariances;
		covariances[0] = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
		covariances[1] = m[0] * m[4] + m[1] * m[5] + m[2] * m[6];
		covariances[2] = m[0] * m[8] + m[1] * m[9] + m[2] * m[10];
		covariances[3] = m[4] * m[4] + m[5] * m[5] + m[6] * m[6];
		covariances[4] = m[4] * m[8] + m[5] * m[9] + m[6] * m[10];
		covariances[5] = m[8] * m[8] + m[9] * m[9] + m[10] * m[10];
		let factor = -1e4;
		for (let covIndex = 0; covIndex < 6; covIndex++) factor = Math.max(factor, Math.abs(covariances[covIndex]));
		this._splatPositions[4 * dstIndex + 3] = factor;
		const transform = factor;
		covA[dstArrayIndex * 4 + 0] = ToHalfFloat(covariances[0] / transform);
		covA[dstArrayIndex * 4 + 1] = ToHalfFloat(covariances[1] / transform);
		covA[dstArrayIndex * 4 + 2] = ToHalfFloat(covariances[2] / transform);
		covA[dstArrayIndex * 4 + 3] = ToHalfFloat(covariances[3] / transform);
		covB[dstArrayIndex * covBSItemSize + 0] = ToHalfFloat(covariances[4] / transform);
		covB[dstArrayIndex * covBSItemSize + 1] = ToHalfFloat(covariances[5] / transform);
		const c0 = covariances[0];
		const c1 = covariances[1];
		const c2 = covariances[2];
		const c3 = covariances[3];
		const c4 = covariances[4];
		const c5 = covariances[5];
		const det3d = c0 * (c3 * c5 - c4 * c4) - c1 * (c1 * c5 - c4 * c2) + c2 * (c1 * c4 - c3 * c2);
		const splatSize = Math.pow(Math.abs(det3d), 1 / 6);
		if (splatSize < this._splatSizeMin) this._splatSizeMin = splatSize;
		if (splatSize > this._splatSizeMax) this._splatSizeMax = splatSize;
		colorArray[dstArrayIndex * 4 + 0] = uBuffer[32 * srcIndex + 24 + 0];
		colorArray[dstArrayIndex * 4 + 1] = uBuffer[32 * srcIndex + 24 + 1];
		colorArray[dstArrayIndex * 4 + 2] = uBuffer[32 * srcIndex + 24 + 2];
		colorArray[dstArrayIndex * 4 + 3] = uBuffer[32 * srcIndex + 24 + 3];
	}
	_onUpdateTextures(_textureSize) {}
	/**
	* Called when part index data is received during a data load. Override to store and manage
	* part index state (e.g. allocating the padded Uint8Array).
	* No-op in the base class.
	* @param _partIndices - the raw part indices passed in by the caller
	* @param _textureLength - the padded texture length (width × height) to allocate into
	*/
	_onIndexDataReceived(_partIndices, _textureLength) {}
	/**
	* Called at the start of an incremental texture update, before any splats are processed.
	* Override to perform incremental-specific setup, such as ensuring the part-index GPU texture
	* exists before the sub-texture upload begins.
	* No-op in the base class.
	* @param _textureSize - current texture dimensions
	*/
	_onIncrementalUpdateStart(_textureSize) {}
	/**
	* Whether this mesh is in compound mode (has at least one part added via addPart).
	* Returns `false` in the base class; overridden to return `true` in the compound subclass.
	* Consumed by the material and depth renderer to toggle compound-specific shader paths.
	* @internal
	*/
	get isCompound() {
		return false;
	}
	_setDelayedTextureUpdate(covA, covB, colorArray, sh) {
		this._delayedTextureUpdate = {
			covA,
			covB,
			colors: colorArray,
			centers: this._splatPositions,
			sh
		};
	}
	_commitDelayedTextureUpdate() {
		const update = this._delayedTextureUpdate;
		if (!update) return;
		const textureSize = this._getTextureSize(this._vertexCount);
		this._updateSubTextures(update.centers, update.covA, update.covB, update.colors, 0, textureSize.y, update.sh);
		this._delayedTextureUpdate = null;
	}
	/**
	* Creates (or recreates) the MRT-backed data atlas at the given size and points the four core data
	* textures at its attachments. The attachments use the same decoded GS layout as {@link GaussianSplattingWorkBuffer}
	* — [centers F32, covA HALF_FLOAT, covB HALF_FLOAT, colors U8], all RGBA — so a streaming engine can render
	* (decode/relayout) directly into the same textures the GS material samples, while static parts CPU-upload
	* into them via {@link _updateSubTextures}. Covariance B is RGBA here (its extra channels unused), so the
	* atlas forces {@link _useRGBACovariants}.
	* @param textureSize atlas dimensions (width, height)
	*/
	_createMrtAtlas(textureSize) {
		this._useRGBACovariants = true;
		const engine = this.getEngine();
		if (!this._supportsRenderTargetAtlas()) return;
		const covType = engine.getCaps().textureHalfFloatRender ? 2 : 1;
		const mrt = new MultiRenderTarget(this.name + "_gsAtlas", {
			width: textureSize.x,
			height: textureSize.y
		}, 4, this._scene, {
			types: [
				1,
				covType,
				covType,
				0
			],
			formats: [
				5,
				5,
				5,
				5
			],
			samplingModes: [
				1,
				1,
				1,
				1
			],
			generateDepthBuffer: false,
			generateDepthTexture: false,
			generateMipMaps: false
		}, [
			this.name + "_gsCenters",
			this.name + "_gsCovA",
			this.name + "_gsCovB",
			this.name + "_gsColors"
		]);
		mrt.clearColor = new Color4(0, 0, 0, 0);
		mrt.renderList = [];
		mrt.onClearObservable.add(() => {});
		mrt.render();
		this._mrtAtlas = mrt;
		this._centersTexture = mrt.textures[0];
		this._covariancesATexture = mrt.textures[1];
		this._covariancesBTexture = mrt.textures[2];
		this._colorsTexture = mrt.textures[3];
	}
	/**
	* Creates the shared higher-order SH atlas: `_shMrtAtlasTextureCount` single-attachment integer render targets
	* (RGBA_INTEGER / UNSIGNED_INTEGER, packed-u32), sized to the whole atlas, so a streaming engine can GPU-decode
	* baked SH into the reserved region and static SH parts CPU-upload into the same attachments. `_shTextures` (the
	* draw path's `shTexture0..N` samplers) are the attachments. One MRT per attachment keeps within WebGPU's
	* per-sample color-attachment byte budget. No-op without a real GPU backend (mirrors {@link _createMrtAtlas}).
	* @param textureSize atlas dimensions (width, height)
	*/
	_createShMrtAtlas(textureSize) {
		if (!this._supportsRenderTargetAtlas()) return;
		const count = this._shMrtAtlasTextureCount;
		if (count <= 0) return;
		const mrts = [];
		const shTextures = [];
		for (let k = 0; k < count; k++) {
			const name = `${this.name}_gsShAtlas${k}`;
			const mrt = new MultiRenderTarget(name, {
				width: textureSize.x,
				height: textureSize.y
			}, 1, this._scene, {
				types: [7],
				formats: [11],
				samplingModes: [1],
				generateDepthBuffer: false,
				generateDepthTexture: false,
				generateMipMaps: false
			}, [name]);
			mrt.clearColor = new Color4(0, 0, 0, 0);
			mrt.renderList = [];
			mrt.onClearObservable.add(() => {});
			const attachment = mrt.textures[0];
			attachment.wrapU = 0;
			attachment.wrapV = 0;
			mrt.render();
			mrts.push(mrt);
			shTextures.push(attachment);
		}
		this._shMrtAtlas = mrts;
		this._shTextures = shTextures;
	}
	/**
	* Creates the shared rotation/scale atlas: one 3-attachment half-float render target ([rotA, rotB, rotScale])
	* sized to the whole atlas, so a streaming engine can GPU-decode rotation/scale into the reserved region and
	* static parts CPU-upload into the same attachments. `_rotationsATexture`/`_rotationsBTexture`/
	* `_rotationScaleTexture` (the voxel-IBL samplers) become the three attachments. No-op without a real GPU
	* backend (mirrors {@link _createMrtAtlas}).
	* @param textureSize atlas dimensions (width, height)
	*/
	_createRotMrtAtlas(textureSize) {
		if (!this._supportsRenderTargetAtlas()) return;
		const rotType = this.getEngine().getCaps().textureHalfFloatRender ? 2 : 1;
		const name = this.name + "_gsRotAtlas";
		const mrt = new MultiRenderTarget(name, {
			width: textureSize.x,
			height: textureSize.y
		}, 3, this._scene, {
			types: [
				rotType,
				rotType,
				rotType
			],
			formats: [
				5,
				5,
				5
			],
			samplingModes: [
				1,
				1,
				1
			],
			generateDepthBuffer: false,
			generateDepthTexture: false,
			generateMipMaps: false
		}, [
			name + "A",
			name + "B",
			name + "Scale"
		]);
		mrt.clearColor = new Color4(0, 0, 0, 0);
		mrt.renderList = [];
		mrt.onClearObservable.add(() => {});
		for (const attachment of mrt.textures) {
			attachment.wrapU = 0;
			attachment.wrapV = 0;
		}
		mrt.render();
		this._rotMrtAtlas = mrt;
		this._rotationsATexture = mrt.textures[0];
		this._rotationsBTexture = mrt.textures[1];
		this._rotationScaleTexture = mrt.textures[2];
	}
	_updateTextures(covA, covB, colorArray, sh) {
		const textureSize = this._getTextureSize(this._vertexCount);
		const createTextureFromData = (data, width, height, format) => {
			return new RawTexture(data, width, height, format, this._scene, false, false, 1, 1, 2);
		};
		const createTextureFromDataU8 = (data, width, height, format) => {
			return new RawTexture(data, width, height, format, this._scene, false, false, 1, 0, 2);
		};
		const createEmptyTextureU32 = (width, height, format) => {
			return new RawTexture(null, width, height, format, this._scene, false, false, 1, 7, 2);
		};
		const createTextureFromDataF16 = (data, width, height, format) => {
			return new RawTexture(data, width, height, format, this._scene, false, false, 1, 2, 2);
		};
		const firstTime = this._covariancesATexture === null;
		const textureSizeChanged = this._textureSize.y != textureSize.y;
		if (this._useShMrtAtlas && sh) this._shMrtAtlasTextureCount = sh.length;
		const needsMrtConversion = this._useMrtAtlas && !this._mrtAtlas || this._useShMrtAtlas && (!this._shMrtAtlas || this._shMrtAtlas.length !== this._shMrtAtlasTextureCount) || this._useRotMrtAtlas && !this._rotMrtAtlas;
		if (!firstTime && !textureSizeChanged && !needsMrtConversion) {
			this._setDelayedTextureUpdate(covA, covB, colorArray, sh);
			if (this._worker) {
				const positions = Float32Array.from(this._splatPositions);
				const vertexCount = this._vertexCount;
				this._worker.postMessage({
					command: GaussianSplattingSortWorkerCommand.POSITIONS,
					positions,
					vertexCount
				}, [positions.buffer]);
				this._postIntervalsToWorker();
			} else if (this._gpuMode) this._markGpuSourceDirty();
			const commitWithoutWorker = !this._worker;
			if (sh && !this._useShMrtAtlas && (!this._shTextures || this._shTextures.length < sh.length)) {
				this._shTextures ?? (this._shTextures = []);
				for (let textureIndex = this._shTextures.length; textureIndex < sh.length; textureIndex++) {
					const shTexture = createEmptyTextureU32(textureSize.x, textureSize.y, 11);
					shTexture.wrapU = 0;
					shTexture.wrapV = 0;
					this._shTextures.push(shTexture);
					if (!commitWithoutWorker) this._updateShTextureData(shTexture, sh[textureIndex], textureSize.x, 0, textureSize.y);
				}
			}
			if (commitWithoutWorker) this._commitDelayedTextureUpdate();
			if (this._needsRotationScaleTextures && this._rotationDataA) {
				if (this._rotationsATexture) {
					if (!commitWithoutWorker) {
						this._updateTextureFromData(this._rotationsATexture, this._rotationDataA, textureSize.x, 0, textureSize.y);
						this._updateTextureFromData(this._rotationsBTexture, this._rotationDataB, textureSize.x, 0, textureSize.y);
						this._updateTextureFromData(this._rotationScaleTexture, this._rotationScaleData, textureSize.x, 0, textureSize.y);
					}
				} else {
					this._rotationsATexture = createTextureFromDataF16(this._rotationDataA, textureSize.x, textureSize.y, 5);
					this._rotationsBTexture = createTextureFromDataF16(this._rotationDataB, textureSize.x, textureSize.y, 5);
					this._rotationScaleTexture = createTextureFromDataF16(this._rotationScaleData, textureSize.x, textureSize.y, 5);
					this._rotationsATexture.wrapU = 0;
					this._rotationsATexture.wrapV = 0;
					this._rotationsBTexture.wrapU = 0;
					this._rotationsBTexture.wrapV = 0;
					this._rotationScaleTexture.wrapU = 0;
					this._rotationScaleTexture.wrapV = 0;
				}
			}
			this._onUpdateTextures(textureSize);
			this._postToWorker(true);
		} else {
			const growingMrtAtlas = this._useMrtAtlas && !!this._mrtAtlas;
			if (growingMrtAtlas) this._onBeforeAtlasRebuildObservable.notifyObservers(this._mrtAtlas);
			if (this._mrtAtlas) {
				this._mrtAtlas.dispose();
				this._mrtAtlas = null;
				this._covariancesATexture = this._covariancesBTexture = this._centersTexture = this._colorsTexture = null;
			} else {
				this._covariancesATexture?.dispose();
				this._covariancesBTexture?.dispose();
				this._centersTexture?.dispose();
				this._colorsTexture?.dispose();
			}
			if (this._rotMrtAtlas) {
				this._rotMrtAtlas.dispose();
				this._rotMrtAtlas = null;
				this._rotationsATexture = null;
				this._rotationsBTexture = null;
				this._rotationScaleTexture = null;
			} else if (this._rotationsATexture) {
				this._rotationsATexture.dispose();
				this._rotationsBTexture?.dispose();
				this._rotationScaleTexture?.dispose();
				this._rotationsATexture = null;
				this._rotationsBTexture = null;
				this._rotationScaleTexture = null;
			}
			if (this._shTextures) {
				if (this._shMrtAtlas) {
					for (const mrt of this._shMrtAtlas) mrt.dispose();
					for (let k = this._shMrtAtlas.length; k < this._shTextures.length; k++) this._shTextures[k].dispose();
					this._shMrtAtlas = null;
				} else for (const shTexture of this._shTextures) shTexture.dispose();
				this._shTextures = null;
			}
			this._textureSize = textureSize;
			if (this._useMrtAtlas) {
				this._createMrtAtlas(textureSize);
				if (this._useShMrtAtlas) this._createShMrtAtlas(textureSize);
				if (this._useRotMrtAtlas) this._createRotMrtAtlas(textureSize);
				if (this._mrtAtlas) {
					this._updateSubTextures(this._splatPositions, covA, covB, colorArray, 0, textureSize.y);
					if (this._useShMrtAtlas && sh) {
						const shTex = this._shTextures;
						if (shTex) for (let textureIndex = 0; textureIndex < sh.length && textureIndex < shTex.length; textureIndex++) this._updateShTextureData(shTex[textureIndex], sh[textureIndex], textureSize.x, 0, textureSize.y);
					}
					if (growingMrtAtlas) this._onAfterAtlasRebuildObservable.notifyObservers(this._mrtAtlas);
				}
			} else {
				this._covariancesATexture = createTextureFromDataF16(covA, textureSize.x, textureSize.y, 5);
				this._covariancesBTexture = createTextureFromDataF16(covB, textureSize.x, textureSize.y, this._useRGBACovariants ? 5 : 7);
				this._centersTexture = createTextureFromData(this._splatPositions, textureSize.x, textureSize.y, 5);
				this._colorsTexture = createTextureFromDataU8(colorArray, textureSize.x, textureSize.y, 5);
			}
			if (sh && !this._useShMrtAtlas) {
				this._shTextures = [];
				for (let textureIndex = 0; textureIndex < sh.length; textureIndex++) {
					const shTexture = createEmptyTextureU32(textureSize.x, textureSize.y, 11);
					shTexture.wrapU = 0;
					shTexture.wrapV = 0;
					this._shTextures.push(shTexture);
				}
				for (let textureIndex = 0; textureIndex < sh.length; textureIndex++) this._updateShTextureData(this._shTextures[textureIndex], sh[textureIndex], textureSize.x, 0, textureSize.y);
			}
			if (this._needsRotationScaleTextures && !this._useRotMrtAtlas) {
				const rotDataA = this._rotationDataA ?? new Uint16Array(covA.length);
				const rotDataB = this._rotationDataB ?? new Uint16Array(covA.length);
				const rotScaleData = this._rotationScaleData ?? new Uint16Array(covA.length);
				this._rotationsATexture = createTextureFromDataF16(rotDataA, textureSize.x, textureSize.y, 5);
				this._rotationsBTexture = createTextureFromDataF16(rotDataB, textureSize.x, textureSize.y, 5);
				this._rotationScaleTexture = createTextureFromDataF16(rotScaleData, textureSize.x, textureSize.y, 5);
				this._rotationsATexture.wrapU = 0;
				this._rotationsATexture.wrapV = 0;
				this._rotationsBTexture.wrapU = 0;
				this._rotationsBTexture.wrapV = 0;
				this._rotationScaleTexture.wrapU = 0;
				this._rotationScaleTexture.wrapV = 0;
			}
			this._onUpdateTextures(textureSize);
			if (firstTime) this._instantiateWorker();
			else {
				if (this._worker) {
					const positions = Float32Array.from(this._splatPositions);
					const vertexCount = this._vertexCount;
					this._worker.postMessage({
						command: GaussianSplattingSortWorkerCommand.POSITIONS,
						positions,
						vertexCount
					}, [positions.buffer]);
					this._postIntervalsToWorker();
				} else if (this._gpuMode) this._markGpuSourceDirty();
				this._postToWorker(true);
			}
		}
	}
	/**
	* Checks whether the GPU textures can be incrementally updated for a new addPart operation,
	* avoiding a full texture re-upload for existing splats.
	* Requires that the GPU textures already exist and the texture height won't change.
	* @param previousVertexCount - The number of splats previously committed to GPU
	* @param vertexCount - The new total number of splats
	* @param requiredShTextureCount - SH texture count this update requires (the merged `sh.length`), 0 when no SH
	* @returns true when only the new splat region needs to be uploaded
	*/
	_canReuseCachedData(previousVertexCount, vertexCount, requiredShTextureCount = 0) {
		if (previousVertexCount <= 0 || previousVertexCount > vertexCount) return false;
		if (this._splatPositions === null || this._cachedBoundingMin === null || this._cachedBoundingMax === null) return false;
		if (this._covariancesATexture === null) return false;
		if (this._useMrtAtlas && !this._mrtAtlas) return false;
		if (this._useShMrtAtlas && (!this._shMrtAtlas || this._shMrtAtlas.length !== requiredShTextureCount)) return false;
		if (this._useRotMrtAtlas && !this._rotMrtAtlas) return false;
		return this._getTextureSize(vertexCount).y === this._textureSize.y;
	}
	/**
	* Posts updated positions to the sort worker and marks the sort as dirty.
	* Called after processing new splats so the worker can re-sort with the complete position set.
	* Subclasses (e.g. compound) may override to additionally post part-index data.
	*/
	_notifyWorkerNewData() {
		if (this._worker) {
			const positions = Float32Array.from(this._splatPositions);
			const vertexCount = this._vertexCount;
			this._worker.postMessage({
				command: GaussianSplattingSortWorkerCommand.POSITIONS,
				positions,
				vertexCount
			}, [positions.buffer]);
			this._postIntervalsToWorker();
		} else if (this._gpuMode) this._markGpuSourceDirty();
		this._sortIsDirty = true;
	}
	/**
	* Patches only a contiguous range of source-splat centers in the sort worker, instead of re-copying and
	* transferring the entire position buffer (which is hundreds of MB for large streamed datasets and caused
	* a multi-frame freeze on every LOD decode). The worker must already hold a full-size position buffer (from
	* the initial {@link GaussianSplattingSortWorkerCommand.POSITIONS} message at worker creation). Marks the
	* sort dirty so the new splats are sorted in; the caller is responsible for any interval/range refresh.
	* @param splatOffset first splat index of the updated range
	* @param splatCount number of splats in the updated range
	*/
	_postWorkerPositionsRange(splatOffset, splatCount) {
		if (this._gpuMode && splatCount > 0) {
			this._markGpuSourceDirty();
			this._sortIsDirty = true;
			return;
		}
		if (!this._worker || !this._splatPositions || splatCount <= 0) return;
		const floatOffset = splatOffset * 4;
		const data = this._splatPositions.slice(floatOffset, floatOffset + splatCount * 4);
		this._worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.POSITIONS_UPDATE,
			offset: floatOffset,
			data
		}, [data.buffer]);
		this._sortIsDirty = true;
	}
	/**
	* Decodes raw `.splat` bytes (32 bytes/splat) into a contiguous sub-range of the already-allocated atlas,
	* uploading only the affected texels (never touching neighboring parts' texels) and patching just that
	* range of positions in the sort worker. Used to populate a region reserved by
	* {@link GaussianSplattingMesh.reserveStreamingPart} — the CPU path a streaming engine uses when GPU
	* decode/readback is unavailable, and the seam that verifies reservation + interleaving before the
	* streaming engine exists.
	*
	* The atlas textures and `_splatPositions` must already be sized to cover `[globalOffset, globalOffset+count)`
	* (guaranteed after `reserveStreamingPart`). Bounds of the written centers are accumulated into `min`/`max`
	* when provided (so the caller can grow the owning part's bounding info).
	* @param globalOffset first atlas splat index to write
	* @param count number of splats to write
	* @param splatsData raw `.splat` bytes for `count` splats (stride 32)
	* @param min optional running min accumulator for the written centers
	* @param max optional running max accumulator for the written centers
	*/
	_writeStreamingSplats(globalOffset, count, splatsData, min, max) {
		if (!this._splatPositions) return;
		const capacity = this._splatPositions.length / 4;
		const uBuffer = GaussianSplattingMeshBase._GetSplatDataBytes(splatsData);
		if (!Number.isInteger(globalOffset) || !Number.isInteger(count) || globalOffset < 0 || count < 0 || globalOffset + count > capacity) throw new Error(`_writeStreamingSplats: range [${globalOffset}, ${globalOffset + count}) is outside the atlas bounds [0, ${capacity})`);
		if (uBuffer.length < count * 32) throw new Error(`_writeStreamingSplats: splatsData has ${uBuffer.length} bytes, need ${count * 32} for ${count} splats (stride 32)`);
		if (count === 0 || !this._covariancesATexture) return;
		const width = this._getTextureSize(this._vertexCount).x;
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		const end = globalOffset + count;
		const fBuffer = GaussianSplattingMeshBase._GetSplatDataFloats(splatsData);
		const covA = new Uint16Array(count * 4);
		const covB = new Uint16Array(count * covBSItemSize);
		const colorArray = new Uint8Array(count * 4);
		const localMin = min ?? new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const localMax = max ?? new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		for (let i = 0; i < count; i++) this._makeSplat(globalOffset + i, fBuffer, uBuffer, covA, covB, colorArray, localMin, localMax, this._flipY, i, i);
		if (this._splatsData) new Uint8Array(GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData).buffer).set(uBuffer.subarray(0, count * 32), globalOffset * 32);
		const positions = this._splatPositions;
		let gi = globalOffset;
		while (gi < end) {
			const row = Math.floor(gi / width);
			const runEnd = Math.min(end, (row + 1) * width);
			const col = gi - row * width;
			const runLen = runEnd - gi;
			const li = gi - globalOffset;
			this._updateTextureFromDataRect(this._covariancesATexture, new Uint16Array(covA.buffer, li * 4 * 2, runLen * 4), col, row, runLen, 1);
			this._updateTextureFromDataRect(this._covariancesBTexture, new Uint16Array(covB.buffer, li * covBSItemSize * 2, runLen * covBSItemSize), col, row, runLen, 1);
			this._updateTextureFromDataRect(this._centersTexture, new Float32Array(positions.buffer, gi * 4 * 4, runLen * 4), col, row, runLen, 1);
			this._updateTextureFromDataRect(this._colorsTexture, new Uint8Array(colorArray.buffer, li * 4, runLen * 4), col, row, runLen, 1);
			gi = runEnd;
		}
		this._postWorkerPositionsRange(globalOffset, count);
	}
	*_updateData(data, isAsync, sh, partIndices, { flipY = false, previousVertexCount = 0 } = {}, shDegree) {
		if (!this._covariancesATexture) this._readyToDisplay = false;
		this._flipY = flipY;
		this._splatDataRevision++;
		this._splatDataPending = true;
		this._gpuProgressiveCount = GaussianSplattingMeshBase.ProgressiveUpdateAmount ? 0 : null;
		const uBuffer = new Uint8Array(data);
		const fBuffer = new Float32Array(uBuffer.buffer);
		if (this._keepInRam || this._alwaysRetainSplatsData) {
			this._splatsData = uBuffer.buffer;
			this._shData = sh ? sh.map((arr) => new Uint8Array(arr)) : null;
		} else {
			this._splatsData = null;
			this._shData = null;
		}
		const vertexCount = uBuffer.length / GaussianSplattingMeshBase._RowOutputLength;
		if (vertexCount != this._vertexCount) {
			this._activeSplatRanges = null;
			this._activeSplatRangeKey = "";
			this._activeSplatRenderCount = 0;
			this._updateSplatIndexBuffer(vertexCount);
		}
		this._vertexCount = vertexCount;
		this._maxShDegree = sh ? shDegree ?? 0 : 0;
		this._shDegree = this._maxShDegree;
		const textureSize = this._getTextureSize(vertexCount);
		const textureLength = textureSize.x * textureSize.y;
		const lineCountUpdate = GaussianSplattingMeshBase.ProgressiveUpdateAmount ?? textureSize.y;
		if (partIndices) this._onIndexDataReceived(partIndices, textureLength);
		const minimum = new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const maximum = new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		const covA = new Uint16Array(textureLength * 4);
		const covB = new Uint16Array(covBSItemSize * textureLength);
		const colorArray = new Uint8Array(textureLength * 4);
		const incremental = this._canReuseCachedData(previousVertexCount, vertexCount, sh?.length ?? 0);
		if (!incremental) {
			this._splatSizeMin = Infinity;
			this._splatSizeMax = -Infinity;
		}
		const firstNewLine = incremental ? Math.floor(previousVertexCount / textureSize.x) : 0;
		const firstNewTexel = firstNewLine * textureSize.x;
		const oldPositions = this._splatPositions;
		this._splatPositions = new Float32Array(4 * textureLength);
		if (incremental) {
			this._splatPositions.set(oldPositions.subarray(0, previousVertexCount * 4));
			minimum.copyFrom(this._cachedBoundingMin);
			maximum.copyFrom(this._cachedBoundingMax);
			this._onIncrementalUpdateStart(textureSize);
		}
		if (GaussianSplattingMeshBase.ProgressiveUpdateAmount) {
			if (!incremental) this._updateTextures(covA, covB, colorArray, sh);
			this.setEnabled(true);
			const partCount = Math.ceil(textureSize.y / lineCountUpdate);
			for (let partIndex = 0; partIndex < partCount; partIndex++) {
				const updateLine = partIndex * lineCountUpdate;
				const batchEndLine = Math.min(updateLine + lineCountUpdate, textureSize.y);
				if (batchEndLine <= firstNewLine) continue;
				const uploadStartLine = Math.max(updateLine, firstNewLine);
				const uploadStartTexel = uploadStartLine * textureSize.x;
				const batchEndTexel = batchEndLine * textureSize.x;
				for (let splatIdx = uploadStartTexel; splatIdx < batchEndTexel; splatIdx++) if (splatIdx < vertexCount) this._makeSplat(splatIdx, fBuffer, uBuffer, covA, covB, colorArray, minimum, maximum, flipY);
				else this._makeEmptySplat(splatIdx, covA, covB, colorArray);
				this._updateSubTextures(this._splatPositions, covA, covB, colorArray, uploadStartLine, batchEndLine - uploadStartLine, sh);
				this.getBoundingInfo().reConstruct(minimum, maximum, this.getWorldMatrix());
				if (this._gpuMode) {
					this._gpuProgressiveCount = Math.min(batchEndTexel, vertexCount);
					this._markGpuSourceDirty();
					(this._gpuBoundsMin ?? (this._gpuBoundsMin = new Vector3())).copyFrom(minimum);
					(this._gpuBoundsMax ?? (this._gpuBoundsMax = new Vector3())).copyFrom(maximum);
					this._gpuBoundsDirty = false;
				}
				if (isAsync) yield;
			}
			this._notifyWorkerNewData();
		} else {
			for (let i = firstNewTexel; i < vertexCount; i++) {
				this._makeSplat(i, fBuffer, uBuffer, covA, covB, colorArray, minimum, maximum, flipY);
				if (isAsync && i % GaussianSplattingMeshBase._SplatBatchSize === 0) yield;
			}
			const paddedEnd = incremental ? textureLength : vertexCount + 15 & -16;
			for (let i = vertexCount; i < paddedEnd; i++) this._makeEmptySplat(i, covA, covB, colorArray);
			if (incremental) {
				this._updateSubTextures(this._splatPositions, covA, covB, colorArray, firstNewLine, textureSize.y - firstNewLine, sh);
				this.getBoundingInfo().reConstruct(minimum, maximum, this.getWorldMatrix());
				this.setEnabled(true);
				this._notifyWorkerNewData();
			} else {
				this._updateTextures(covA, covB, colorArray, sh);
				this.getBoundingInfo().reConstruct(minimum, maximum, this.getWorldMatrix());
				this.setEnabled(true);
				this._sortIsDirty = true;
			}
		}
		this._cachedBoundingMin = minimum.clone();
		this._cachedBoundingMax = maximum.clone();
		this._splatDataPending = false;
		this._gpuProgressiveCount = null;
		this._postToWorker(true);
	}
	/**
	* Update asynchronously the buffer
	* @param data array buffer containing center, color, orientation and scale of splats
	* @param sh optional array of uint8 array for SH data
	* @param partIndices optional array of uint8 for rig node indices
	* @param shDegree optional SH degree of the data
	* @returns a promise
	*/
	async updateDataAsync(data, sh, partIndices, shDegree) {
		return await runCoroutineAsync(this._updateData(data, true, sh, partIndices, void 0, shDegree), createYieldingScheduler());
	}
	/**
	* @experimental
	* Update data from GS (position, orientation, color, scaling)
	* @param data array that contain all the datas
	* @param sh optional array of uint8 array for SH data
	* @param options optional informations on how to treat data (needs to be 3rd for backward compatibility)
	* @param partIndices optional array of uint8 for rig node indices
	* @param shDegree optional SH degree of the data
	*/
	updateData(data, sh, options = { flipY: true }, partIndices, shDegree) {
		runCoroutineSync(this._updateData(data, false, sh, partIndices, options, shDegree));
	}
	/**
	* Refreshes the bounding info, taking into account all the thin instances defined
	* @returns the current Gaussian Splatting
	*/
	refreshBoundingInfo() {
		this.thinInstanceRefreshBoundingInfo(false);
		return this;
	}
	_updateSplatIndexBuffer(vertexCount) {
		const renderedSplatCount = this._activeSplatRanges ? this._activeSplatRenderCount : vertexCount;
		const paddedVertexCount = Math.max(renderedSplatCount + 15 & -16, 16);
		const gpuEligible = this._isGpuSortEligible(vertexCount);
		if (!this._gpuMode && gpuEligible) this._enterGpuMode();
		else if (this._gpuMode && !gpuEligible) this._exitGpuMode();
		if (this._gpuMode) {
			this._gpuPaddedCount = paddedVertexCount;
			this.forcedInstanceCount = Math.max(paddedVertexCount >> 4, 1);
			return;
		}
		const previousIndex = this._splatIndex;
		if (!previousIndex || paddedVertexCount !== previousIndex.length) {
			this._splatIndex = new Float32Array(paddedVertexCount);
			this._cameraViewInfos.forEach((cameraViewInfos) => {
				cameraViewInfos.mesh.thinInstanceSetBuffer("splatIndex", this._splatIndex, 16, false);
			});
		}
		const splatIndex = this._splatIndex;
		if (this._activeSplatRanges) {
			let index = 0;
			for (let rangeIndex = 0; rangeIndex < this._activeSplatRanges.length; rangeIndex += 2) {
				const start = this._activeSplatRanges[rangeIndex];
				const count = this._activeSplatRanges[rangeIndex + 1];
				for (let sourceIndex = start; sourceIndex < start + count; sourceIndex++) splatIndex[index++] = sourceIndex;
			}
			for (; index < paddedVertexCount; index++) splatIndex[index] = vertexCount;
		} else for (let i = 0; i < paddedVertexCount; i++) splatIndex[i] = i;
		if ((!this._depthMix || paddedVertexCount !== this._depthMix.length) && !IsNative) this._depthMix = new BigInt64Array(paddedVertexCount);
		this.forcedInstanceCount = Math.max(paddedVertexCount >> 4, 1);
	}
	/**
	* Whether the engine can back the data atlas with render targets (WebGL, WebGPU, and Native with MRT support; not NullEngine).
	* @returns true when render-target atlases can be created
	*/
	_supportsRenderTargetAtlas() {
		const engine = this._getTextureDataUpdateEngine();
		return !!engine._gl || !!engine.isWebGPU || IsNative && this.getEngine().getCaps().drawBuffersExtension;
	}
	_getTextureDataUpdateEngine() {
		return this.getEngine();
	}
	_updateShTextureData(texture, shData, textureWidth, lineStart, lineCount) {
		const engine = this._getTextureDataUpdateEngine();
		const internalTexture = texture.getInternalTexture();
		if (!engine._gl && !engine.isWebGPU && lineStart === 0 && lineCount === internalTexture.height) {
			const expectedByteLength = textureWidth * internalTexture.height * 16;
			let uploadData;
			if (shData.byteLength === expectedByteLength && shData.byteOffset % Uint32Array.BYTES_PER_ELEMENT === 0) uploadData = new Uint32Array(shData.buffer, shData.byteOffset, shData.byteLength / Uint32Array.BYTES_PER_ELEMENT);
			else {
				const padded = new Uint8Array(expectedByteLength);
				padded.set(shData.subarray(0, Math.min(shData.byteLength, expectedByteLength)));
				uploadData = new Uint32Array(padded.buffer);
			}
			engine.updateRawTexture(internalTexture, uploadData, internalTexture.format, internalTexture.invertY, null, internalTexture.type, internalTexture._useSRGBBuffer);
			return;
		}
		const bytesPerTexel = 16;
		const componentsPerTexel = 4;
		const startTexel = lineStart * textureWidth;
		const availableTexelCount = Math.floor(shData.byteLength / bytesPerTexel);
		if (startTexel >= availableTexelCount) return;
		let texelCount = Math.min(lineCount * textureWidth, availableTexelCount - startTexel);
		if (texelCount <= 0) return;
		const createView = (byteOffset, viewTexelCount) => {
			const absoluteByteOffset = shData.byteOffset + byteOffset;
			if (absoluteByteOffset % Uint32Array.BYTES_PER_ELEMENT === 0) return new Uint32Array(shData.buffer, absoluteByteOffset, viewTexelCount * componentsPerTexel);
			const aligned = new Uint32Array(viewTexelCount * componentsPerTexel);
			new Uint8Array(aligned.buffer).set(shData.subarray(byteOffset, byteOffset + aligned.byteLength));
			return aligned;
		};
		const fullRowCount = Math.floor(texelCount / textureWidth);
		if (fullRowCount > 0) {
			const fullRowTexelCount = fullRowCount * textureWidth;
			this._updateTextureFromData(texture, createView(startTexel * bytesPerTexel, fullRowTexelCount), textureWidth, lineStart, fullRowCount);
			texelCount -= fullRowTexelCount;
		}
		if (texelCount > 0) {
			const partialRowOffset = (startTexel + fullRowCount * textureWidth) * bytesPerTexel;
			this._updateTextureFromDataRect(texture, createView(partialRowOffset, texelCount), 0, lineStart + fullRowCount, texelCount, 1);
		}
	}
	_updateSubTextures(centers, covA, covB, colors, lineStart, lineCount, sh) {
		const textureSize = this._getTextureSize(this._vertexCount);
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		const texelStart = lineStart * textureSize.x;
		const texelCount = lineCount * textureSize.x;
		const covAView = new Uint16Array(covA.buffer, texelStart * 4 * Uint16Array.BYTES_PER_ELEMENT, texelCount * 4);
		const covBView = new Uint16Array(covB.buffer, texelStart * covBSItemSize * Uint16Array.BYTES_PER_ELEMENT, texelCount * covBSItemSize);
		const colorsView = new Uint8Array(colors.buffer, texelStart * 4, texelCount * 4);
		const centersView = new Float32Array(centers.buffer, texelStart * 4 * Float32Array.BYTES_PER_ELEMENT, texelCount * 4);
		this._updateTextureFromData(this._covariancesATexture, covAView, textureSize.x, lineStart, lineCount);
		this._updateTextureFromData(this._covariancesBTexture, covBView, textureSize.x, lineStart, lineCount);
		this._updateTextureFromData(this._centersTexture, centersView, textureSize.x, lineStart, lineCount);
		this._updateTextureFromData(this._colorsTexture, colorsView, textureSize.x, lineStart, lineCount);
		if (this._rotationsATexture && this._rotationDataA) {
			const rotAView = new Uint16Array(this._rotationDataA.buffer, texelStart * 4 * Uint16Array.BYTES_PER_ELEMENT, texelCount * 4);
			const rotBView = new Uint16Array(this._rotationDataB.buffer, texelStart * 4 * Uint16Array.BYTES_PER_ELEMENT, texelCount * 4);
			const rotScaleView = new Uint16Array(this._rotationScaleData.buffer, texelStart * 4 * Uint16Array.BYTES_PER_ELEMENT, texelCount * 4);
			this._updateTextureFromData(this._rotationsATexture, rotAView, textureSize.x, lineStart, lineCount);
			this._updateTextureFromData(this._rotationsBTexture, rotBView, textureSize.x, lineStart, lineCount);
			this._updateTextureFromData(this._rotationScaleTexture, rotScaleView, textureSize.x, lineStart, lineCount);
		}
		if (sh) for (let i = 0; i < sh.length; i++) this._updateShTextureData(this._shTextures[i], sh[i], textureSize.x, lineStart, lineCount);
	}
	_instantiateWorker() {
		if (!this._vertexCount) return;
		this._updateSplatIndexBuffer(this._vertexCount);
		if (this._gpuMode) {
			this._markGpuSourceDirty();
			this._sortIsDirty = true;
			this._canPostToWorker = true;
			return;
		}
		this._workerPending = false;
		if (this._disableDepthSort) return;
		if (IsNative) return;
		this._worker?.terminate();
		this._canPostToWorker = true;
		this._worker = new Worker(URL.createObjectURL(new Blob([
			"(",
			GaussianSplattingSortWorker.toString(),
			")(self)"
		], { type: "application/javascript" })));
		const positions = Float32Array.from(this._splatPositions);
		const vertexCount = this._vertexCount;
		this._worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.POSITIONS,
			positions,
			vertexCount
		}, [positions.buffer]);
		this._postIntervalsToWorker();
		this._onWorkerCreated(this._worker);
		this._worker.onerror = () => {
			this._canPostToWorker = true;
		};
		this._worker.onmessage = (e) => {
			const renderedPadded = Math.max(this.renderedSplatCount + 15 & -16, 16);
			if (e.data.depthMix.length != renderedPadded || e.data.rangeVersion !== this._activeRangeVersion) {
				if (this._depthMix.buffer.byteLength > 0) {
					this._canPostToWorker = true;
					this._postToWorker(true);
					this._sortIsDirty = false;
				}
				return;
			}
			this._depthMix = e.data.depthMix;
			const cameraId = e.data.cameraId;
			const sortRequestId = e.data.sortRequestId;
			if (!this._splatIndex || this._splatIndex.length !== renderedPadded) {
				this._splatIndex = new Float32Array(renderedPadded);
				this._cameraViewInfos.forEach((info) => {
					info.mesh.thinInstanceSetBuffer("splatIndex", this._splatIndex, 16, false);
					info.splatIndexBufferSet = true;
				});
			}
			const indexMix = new Uint32Array(e.data.depthMix.buffer);
			if (this._splatIndex) for (let j = 0; j < renderedPadded; j++) this._splatIndex[j] = indexMix[2 * j];
			this.forcedInstanceCount = Math.max(renderedPadded >> 4, 1);
			this._commitDelayedTextureUpdate();
			const cameraViewInfos = this._cameraViewInfos.get(cameraId);
			if (cameraViewInfos) {
				if (cameraViewInfos.splatIndexBufferSet) cameraViewInfos.mesh.thinInstanceBufferUpdated("splatIndex");
				else {
					cameraViewInfos.mesh.thinInstanceSetBuffer("splatIndex", this._splatIndex, 16, false);
					cameraViewInfos.splatIndexBufferSet = true;
				}
				cameraViewInfos.sortAppliedId = sortRequestId;
			}
			this._canPostToWorker = true;
			this._readyToDisplay = true;
			if (this._sortIsDirty) {
				this._postToWorker(true);
				this._sortIsDirty = false;
			}
		};
	}
	_getTextureSize(length) {
		const engine = this._scene.getEngine();
		const width = engine.getCaps().maxTextureSize;
		let height = 1;
		if (engine.version === 1 && !engine.isWebGPU) {
			while (width * height < length) height *= 2;
			if (length > 0 && width * height === length) height *= 2;
		} else {
			height = Math.ceil(length / width);
			if (length > 0 && height * width === length) height += 1;
		}
		if (height > width) {
			Logger.Error("GaussianSplatting texture size: (" + width + ", " + height + "), maxTextureSize: " + width);
			height = width;
		}
		return new Vector2(width, height);
	}
	/**
	* Called after the sort worker has been created and the initial positions message has been sent.
	* Override in subclasses to post any additional setup messages the worker needs (e.g. group
	* indices, per-part matrices, etc.).
	* @param _worker the newly created worker
	*/
	_onWorkerCreated(_worker) {}
	/**
	* Called by the material to bind any extra shader uniforms that are specific to this mesh type.
	* The base implementation is a no-op; override in subclasses to bind additional data.
	* @param _effect the shader effect that is being bound
	* @internal
	*/
	bindExtraEffectUniforms(_effect) {}
	/**
	* Processes all splats from a source GaussianSplattingMesh directly into the destination
	* texture arrays starting at dstOffset. This is the core of the texture-direct compound API:
	* no merged CPU buffer is ever created; each source mesh is written straight into its region.
	*
	* @param source - The source mesh whose splats are appended
	* @param dstOffset - The destination splat index at which writing starts
	* @param covA - Destination covA array (full texture size)
	* @param covB - Destination covB array (full texture size)
	* @param colorArray - Destination color array (full texture size)
	* @param sh - Destination SH arrays (full texture size), or undefined
	* @param minimum - Accumulated bounding min (updated in-place)
	* @param maximum - Accumulated bounding max (updated in-place)
	* @internal Use GaussianSplattingMesh.addPart instead
	*/
	_appendSourceToArrays(source, dstOffset, covA, covB, colorArray, sh, minimum, maximum) {
		const srcCount = source._vertexCount;
		const bytesPerTexel = 16;
		const srcRaw = source._splatsData;
		if (!srcRaw || srcCount === 0) return;
		const uBuffer = GaussianSplattingMeshBase._GetSplatDataBytes(srcRaw);
		const fBuffer = GaussianSplattingMeshBase._GetSplatDataFloats(srcRaw);
		for (let i = 0; i < srcCount; i++) this._makeSplat(dstOffset + i, fBuffer, uBuffer, covA, covB, colorArray, minimum, maximum, false, i);
		if (sh && source._shData) {
			for (let texIdx = 0; texIdx < sh.length; texIdx++) if (texIdx < source._shData.length) sh[texIdx].set(source._shData[texIdx].subarray(0, srcCount * bytesPerTexel), dstOffset * bytesPerTexel);
		}
	}
	/**
	* Modifies the splats according to the passed transformation matrix.
	* @param transform defines the transform matrix to use
	* @returns the current mesh
	*/
	bakeTransformIntoVertices(transform) {
		const arrayBuffer = this.splatsData;
		if (!arrayBuffer) {
			Logger.Error("Cannot bake transform into vertices if splatsData is not kept in RAM");
			return this;
		}
		const m = transform.m;
		const scaleX = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]);
		const scaleY = Math.sqrt(m[4] * m[4] + m[5] * m[5] + m[6] * m[6]);
		const scaleZ = Math.sqrt(m[8] * m[8] + m[9] * m[9] + m[10] * m[10]);
		const epsilon = .001;
		if (Math.abs(scaleX - scaleY) > epsilon || Math.abs(scaleX - scaleZ) > epsilon) {
			Logger.Error("Gaussian Splatting bakeTransformIntoVertices does not support non-uniform scaling");
			return this;
		}
		const uBuffer = new Uint8Array(arrayBuffer);
		const fBuffer = new Float32Array(arrayBuffer);
		const temp = TmpVectors.Vector3[0];
		let index;
		const quaternion = TmpVectors.Quaternion[0];
		const transformedQuaternion = TmpVectors.Quaternion[1];
		transform.decompose(temp, transformedQuaternion, temp);
		for (index = 0; index < this._vertexCount; index++) {
			const floatIndex = index * 8;
			Vector3.TransformCoordinatesFromFloatsToRef(fBuffer[floatIndex], fBuffer[floatIndex + 1], fBuffer[floatIndex + 2], transform, temp);
			fBuffer[floatIndex] = temp.x;
			fBuffer[floatIndex + 1] = temp.y;
			fBuffer[floatIndex + 2] = temp.z;
			fBuffer[floatIndex + 3] *= scaleX;
			fBuffer[floatIndex + 4] *= scaleX;
			fBuffer[floatIndex + 5] *= scaleX;
			quaternion.set((uBuffer[32 * index + 28 + 1] - 127.5) / 127.5, (uBuffer[32 * index + 28 + 2] - 127.5) / 127.5, (uBuffer[32 * index + 28 + 3] - 127.5) / 127.5, (uBuffer[32 * index + 28 + 0] - 127.5) / 127.5);
			quaternion.normalize();
			if (this.scaling.x < 0) {
				quaternion.x = -quaternion.x;
				quaternion.w = -quaternion.w;
			}
			if (this.scaling.y < 0) {
				quaternion.y = -quaternion.y;
				quaternion.w = -quaternion.w;
			}
			if (this.scaling.z < 0) {
				quaternion.z = -quaternion.z;
				quaternion.w = -quaternion.w;
			}
			transformedQuaternion.multiplyToRef(quaternion, quaternion);
			quaternion.normalize();
			uBuffer[32 * index + 28 + 0] = Math.round(quaternion.w * 127.5 + 127.5);
			uBuffer[32 * index + 28 + 1] = Math.round(quaternion.x * 127.5 + 127.5);
			uBuffer[32 * index + 28 + 2] = Math.round(quaternion.y * 127.5 + 127.5);
			uBuffer[32 * index + 28 + 3] = Math.round(quaternion.z * 127.5 + 127.5);
		}
		this.updateData(arrayBuffer, this.shData ?? void 0, { flipY: false });
		return this;
	}
};
/**
* When true (default), the depth-sort worker uses the fast O(n) counting (radix) sort. Set to false to
* fall back to the legacy comparison sort (useful for A/B comparison or as a safety fallback). The change
* takes effect on the next sort.
*/
GaussianSplattingMeshBase.UseCountingSort = true;
/**
* When true, the depth-sort worker logs each sort's duration (ms) and active splat count to the console.
* Off by default; intended for performance investigation only.
*/
GaussianSplattingMeshBase.LogSortPerformance = false;
/**
* When true, meshes sort their splats on the GPU with a compute shader when the engine is WebGPU with compute shader support
* and the splat count is within the GPU sorter limit. The CPU worker is then not created. False by default: the asynchronous CPU
* worker is usually faster on low-end GPUs while the camera moves, because the GPU sort competes with rendering. Other engines
* (WebGL, Native) always use the CPU worker. Meshes of a scene using a custom render function (`scene.customRenderFunction`, other than
* the frame graph one) also keep the CPU worker, because the GPU sort is dispatched from `onBeforeRenderObservable`.
* A mesh leaves the GPU sort for the CPU worker, and does not come back to it, when depth sorting is disabled at runtime
* (see {@link GaussianSplattingMeshBase.disableDepthSort}), when point splatting is enabled, or when it starts streaming parts.
* After a WebGPU device restoration, the sorter and its buffers are recreated.
* Progressive loading sorts only the batches already uploaded, making them displayable before loading completes.
* Read when the mesh instantiates its sort, so set it before loading data.
* See also {@link GaussianSplattingMeshBase.useGpuSort} to override it on a single mesh.
* @experimental
*/
GaussianSplattingMeshBase.UseGpuSort = false;
/**
* Minimum number of frames between two GPU sorts of the same camera view when only the view changed (the camera moved or the mesh world
* transform changed). Sorts caused by data changes (new splat data, parts, ranges) and the first sort of a view bypass this throttle.
* After the first render, requests are coalesced at the next scene pre-render; initial readiness checks can sort synchronously.
* The default of 1 re-sorts whenever the view changed. On a slow GPU the sort competes with rendering; a value of 2 or
* more trades a slightly stale order during camera motion for a lower GPU cost, like the asynchronous CPU worker does.
* @experimental
*/
GaussianSplattingMeshBase.GpuSortMinFrameInterval = 1;
GaussianSplattingMeshBase._RowOutputLength = 32;
GaussianSplattingMeshBase._SH_C0 = .28209479177387814;
GaussianSplattingMeshBase._SplatBatchSize = 327680;
GaussianSplattingMeshBase._PlyConversionBatchSize = 32768;
GaussianSplattingMeshBase._BatchSize = 16;
GaussianSplattingMeshBase._DefaultViewUpdateThreshold = 1e-4;
/**
* Set the number of batch (a batch is 16384 splats) after which a display update is performed
* A value of 0 (default) means display update will not happens before splat is ready.
*/
GaussianSplattingMeshBase.ProgressiveUpdateAmount = 0;
/**
* Allocates SH texture buffers pre-filled with 128 (the neutral encoding of ~0.0 in the
* shader's decompose() function). Padding bytes beyond the actual coefficients in the last
* texture are read as higher-order SH bands when the mesh is added to a compound with a
* higher degree; zero would decode to -1.0 instead, producing wrong colors.
* @param textureCount number of SH textures to allocate
* @param bytesEach byte size of each texture buffer
* @returns array of initialized Uint8Array buffers
*/
function AllocateShBuffers(textureCount, bytesEach) {
	const result = [];
	for (let i = 0; i < textureCount; i++) {
		const arr = new Uint8Array(bytesEach);
		arr.fill(128);
		result.push(arr);
	}
	return result;
}
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingPartProxyMesh.pure.js
/** This file must only contain pure code and pure imports */
/**
* Class used as a proxy mesh for a part of a compound Gaussian Splatting mesh
*/
var GaussianSplattingPartProxyMesh = class GaussianSplattingPartProxyMesh extends Mesh {
	/**
	* Gets the index of the part in the compound mesh
	*/
	get partIndex() {
		return this._partIndex;
	}
	/**
	* Backward-compatible alias for the owning compound mesh.
	* @deprecated Use `compoundSplatMesh` instead.
	*/
	get proxiedMesh() {
		return this.compoundSplatMesh;
	}
	/**
	* Creates a new Gaussian Splatting part proxy mesh
	* @param name The name of the proxy mesh
	* @param scene The scene the proxy mesh belongs to
	* @param compoundSplatMesh The compound mesh that owns this part proxy
	* @param partIndex The index of the part in the compound mesh
	* @param boundingInfo Local-space bounds of the part inside the compound mesh
	* @param vertexCount Number of splats owned by the part
	* @param splatsDataOffset Offset of the part in the compound splat ordering
	* @param shDataOffset Offset of the part in the compound SH textures
	*/
	constructor(name, scene, compoundSplatMesh, partIndex, boundingInfo, vertexCount, splatsDataOffset, shDataOffset = splatsDataOffset) {
		super(name, scene);
		this._disabledVisibility = null;
		this._partIndex = partIndex;
		this._vertexCount = vertexCount;
		this._splatsDataOffset = splatsDataOffset;
		this._shDataOffset = shDataOffset;
		this._minimum = boundingInfo.minimum.clone();
		this._maximum = boundingInfo.maximum.clone();
		this.compoundSplatMesh = compoundSplatMesh;
		this._applyBoundingInfo();
		this.compoundSplatMesh.setWorldMatrixForPart(this.partIndex, this.getWorldMatrix());
		this.onAfterWorldMatrixUpdateObservable.add(() => {
			this.compoundSplatMesh.setWorldMatrixForPart(this.partIndex, this.getWorldMatrix());
		});
		this.onEffectiveEnabledStateChangedObservable.add((isEnabled) => {
			if (isEnabled) {
				this.compoundSplatMesh.setPartVisibility(this.partIndex, this._disabledVisibility ?? this.compoundSplatMesh.getPartVisibility(this.partIndex));
				this._disabledVisibility = null;
			} else {
				this._disabledVisibility = this.compoundSplatMesh.getPartVisibility(this.partIndex);
				this.compoundSplatMesh.setPartVisibility(this.partIndex, 0);
			}
		});
	}
	/**
	* Updates the bounding info of this proxy mesh from its stored part metadata.
	*/
	updateBoundingInfoFromPartData() {
		this._applyBoundingInfo();
	}
	/**
	* Backward-compatible alias retained while callers move away from source-mesh based semantics.
	*/
	updateBoundingInfoFromProxiedMesh() {
		this.updateBoundingInfoFromPartData();
	}
	_applyBoundingInfo() {
		this.setBoundingInfo(new BoundingInfo(this._minimum.clone(), this._maximum.clone()));
	}
	/**
	* Returns the class name
	* @returns "GaussianSplattingPartProxyMesh"
	*/
	getClassName() {
		return "GaussianSplattingPartProxyMesh";
	}
	/**
	* Returns the world-space bounding vectors spanning this part (and any descendants).
	*
	* A part proxy carries real bounds (set via {@link setBoundingInfo}) but owns NO geometry — the compound
	* holds the splats. The base {@link Node.getHierarchyBoundingVectors} only folds in a mesh's own bounds
	* when it has a `subMeshes` array (a geometry-less mesh's is `undefined`) and skips zero-vertex descendants,
	* so for a bare proxy it returns a degenerate ±MAX_VALUE box. Callers that treat the proxy as a normal mesh
	* (camera framing, grounding, picking) would then derive NaN / astronomically large offsets. This override
	* folds the proxy's own world-space box into whatever the base returns for descendants.
	* @param includeDescendants include bounding vectors from descendant meshes
	* @param predicate optional filter applied to each descendant mesh
	* @returns the world-space min/max spanning this part (and any descendants)
	*/
	getHierarchyBoundingVectors(includeDescendants = true, predicate = null) {
		const result = super.getHierarchyBoundingVectors(includeDescendants, predicate);
		const info = this.getBoundingInfo();
		info.update(this.getWorldMatrix());
		Vector3.CheckExtends(info.boundingBox.minimumWorld, result.min, result.max);
		Vector3.CheckExtends(info.boundingBox.maximumWorld, result.min, result.max);
		return result;
	}
	/**
	* Updates the part index for this proxy mesh.
	* This should only be called internally when parts are removed from the compound mesh.
	* @param newPartIndex the new part index
	* @internal
	*/
	updatePartIndex(newPartIndex) {
		this._partIndex = newPartIndex;
	}
	/**
	* Updates the per-part metadata for this proxy mesh.
	* This is used internally when compound parts are rebuilt and re-indexed.
	* @param vertexCount the number of splats owned by the part
	* @param splatsDataOffset the new splat offset in the compound
	* @param shDataOffset the new SH texel offset in the compound
	* @internal
	*/
	updatePartMetadata(vertexCount, splatsDataOffset, shDataOffset = splatsDataOffset) {
		this._vertexCount = vertexCount;
		this._splatsDataOffset = splatsDataOffset;
		this._shDataOffset = shDataOffset;
	}
	/**
	* Gets whether the part should be visible when this proxy is enabled
	*/
	get isVisible() {
		return this.visibility > 0;
	}
	/**
	* Sets whether the part should be visible when this proxy is enabled
	*/
	set isVisible(value) {
		this.visibility = value ? 1 : 0;
	}
	/**
	* Gets the visibility applied to the part while this proxy is enabled (0.0 to 1.0)
	*/
	get visibility() {
		return this._disabledVisibility ?? this.compoundSplatMesh.getPartVisibility(this.partIndex);
	}
	/**
	* Sets the visibility to apply to the part while this proxy is enabled (0.0 to 1.0)
	*/
	set visibility(value) {
		const visibility = Math.max(0, Math.min(1, value));
		if (this.isEnabled()) this.compoundSplatMesh.setPartVisibility(this.partIndex, visibility);
		else this._disabledVisibility = visibility;
	}
	/**
	* Checks if a ray intersects with this proxy mesh using only bounding info
	* @param ray defines the ray to test
	* @returns the picking info with this mesh set as pickedMesh if hit
	*/
	intersects(ray) {
		const pickingInfo = new PickingInfo();
		const boundingInfo = this.getBoundingInfo();
		if (!boundingInfo) return pickingInfo;
		if (!ray.intersectsSphere(boundingInfo.boundingSphere) || !ray.intersectsBox(boundingInfo.boundingBox)) return pickingInfo;
		pickingInfo.hit = true;
		pickingInfo.pickedMesh = this;
		pickingInfo.distance = Vector3.Distance(ray.origin, boundingInfo.boundingSphere.center);
		pickingInfo.subMeshId = 0;
		return pickingInfo;
	}
	/**
	* Serialize current GaussianSplattingPartProxyMesh
	* @param serializationObject defines the object which will receive the serialization data
	* @returns the serialized object
	*/
	serialize(serializationObject = {}) {
		serializationObject = super.serialize(serializationObject);
		serializationObject.subMeshes = [];
		serializationObject.geometryUniqueId = void 0;
		serializationObject.geometryId = void 0;
		serializationObject.materialUniqueId = void 0;
		serializationObject.materialId = void 0;
		serializationObject.instances = [];
		serializationObject.actions = void 0;
		serializationObject.type = this.getClassName();
		serializationObject.compoundSplatMeshId = this.compoundSplatMesh.id;
		serializationObject.partIndex = this._partIndex;
		serializationObject.vertexCount = this._vertexCount;
		serializationObject.splatsDataOffset = this._splatsDataOffset;
		serializationObject.shDataOffset = this._shDataOffset;
		const boundingInfo = this.getBoundingInfo();
		serializationObject.boundingInfo = {
			minimum: boundingInfo.minimum.asArray(),
			maximum: boundingInfo.maximum.asArray()
		};
		return serializationObject;
	}
	/**
	* Parses a serialized GaussianSplattingPartProxyMesh
	* @param parsedMesh the serialized mesh
	* @param scene the scene to create the GaussianSplattingPartProxyMesh in
	* @returns the created GaussianSplattingPartProxyMesh
	*/
	static Parse(parsedMesh, scene) {
		const partIndex = parsedMesh.partIndex;
		const compoundSplatMesh = parsedMesh.compoundSplatMesh ?? scene.getLastMeshById(parsedMesh.compoundSplatMeshId);
		if (!compoundSplatMesh) throw new Error(`GaussianSplattingPartProxyMesh: compound mesh not found with ID ${parsedMesh.compoundSplatMeshId}`);
		const minimum = Vector3.FromArray(parsedMesh.boundingInfo.minimum);
		const maximum = Vector3.FromArray(parsedMesh.boundingInfo.maximum);
		const boundingInfo = new BoundingInfo(minimum, maximum);
		const vertexCount = parsedMesh.vertexCount ?? 0;
		const splatsDataOffset = parsedMesh.splatsDataOffset ?? 0;
		const shDataOffset = parsedMesh.shDataOffset ?? splatsDataOffset;
		return new GaussianSplattingPartProxyMesh(parsedMesh.name, scene, compoundSplatMesh, partIndex, boundingInfo, vertexCount, splatsDataOffset, shDataOffset);
	}
};
var _Registered$1 = false;
/**
* Register side effects for gaussianSplattingPartProxyMesh.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterGaussianSplattingPartProxyMesh() {
	if (_Registered$1) return;
	_Registered$1 = true;
	Mesh._GaussianSplattingPartProxyMeshParser = GaussianSplattingPartProxyMesh.Parse;
}
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingMesh.pure.js
/** This file must only contain pure code and pure imports */
var _PointSplattingControllerFactory = null;
/**
* Installs the point-splatting controller factory. Called by the optional point-splatting module's
* registration; until then every point-splatting mode on {@link GaussianSplattingMesh} is a no-op.
* @param factory creates a controller for a given mesh
* @internal
*/
function _SetGaussianPointSplattingControllerFactory(factory) {
	_PointSplattingControllerFactory = factory;
}
var _GaussianSplattingBytesPerSplat = 32;
var _GaussianSplattingBytesPerShTexel = 16;
/**
* Run-Length Encoding (RLE) compression for serialization
* Compressed Uint32Array can be parsed using {@link ParsePartIndices}
* Some notes for devs: We do not expect Uint8Array larger than 4GB,
* so it should be safe to use Uint32Array.
* @param partIndices A view of partIndices from GaussianSplattingMesh
* @returns A compressed Uint32Array of [count, value, ...]
*/
function CompressPartIndices(partIndices) {
	const runs = [];
	const length = partIndices.length;
	let i = 0;
	while (i < length) {
		const value = partIndices[i];
		let count = 1;
		while (i + count < length && partIndices[i + count] === value) count++;
		runs.push(count, value);
		i += count;
	}
	return new Uint32Array(runs);
}
/**
* Parse partIndices compressed by {@link CompressPartIndices} to runtime array
* @param compressed The compressed partIndices of [count, value, ...]
* @returns runtime Uint8Array for GaussianSplattingMesh
*/
function ParsePartIndices(compressed) {
	let totalCount = 0;
	const length = compressed.length;
	for (let i = 0; i < length; i += 2) totalCount += compressed[i];
	const partIndices = new Uint8Array(totalCount);
	let offset = 0;
	for (let i = 0; i < length; i += 2) {
		const count = compressed[i];
		const value = compressed[i + 1];
		partIndices.fill(value, offset, offset + count);
		offset += count;
	}
	return partIndices;
}
/**
* Class used to render a Gaussian Splatting mesh. Supports both single-cloud and compound
* (multi-part) rendering. In compound mode, multiple Gaussian Splatting source meshes are
* merged into one draw call while retaining per-part world-matrix control via
* addPart/addParts and removePart.
*/
var GaussianSplattingMesh = class GaussianSplattingMesh extends GaussianSplattingMeshBase {
	/**
	* Internal render-resolution scale for point splatting (1 = full). Lower values emit ~scale^2 fewer
	* points; full resolution is reconstructed over frames. `"auto"` (default) targets a device-tiered point
	* budget, with the upscale factor capped at 8. Setting it restarts accumulation.
	*/
	get pointSplattingRenderScale() {
		return this._pointRenderScale;
	}
	set pointSplattingRenderScale(value) {
		if (value === this._pointRenderScale) return;
		this._pointRenderScale = value;
		if (this._pointController) this._pointController.renderScale = value;
	}
	/** Enables previous-frame Hi-Z culling in point mode. Off by default because translucent splats can be biased. */
	get pointSplattingOcclusionCulling() {
		return this._pointOcclusionCulling;
	}
	set pointSplattingOcclusionCulling(value) {
		if (value === this._pointOcclusionCulling) return;
		this._pointOcclusionCulling = value;
		if (this._pointController) this._pointController.occlusionCulling = value;
	}
	/** Gets the part indices texture used for compound rendering */
	get partIndicesTexture() {
		return this._partIndicesTexture;
	}
	/**
	* Creates a new GaussianSplattingMesh
	* @param name the name of the mesh
	* @param url optional URL to load a Gaussian Splatting file from
	* @param scene the hosting scene
	* @param keepInRam whether to keep the raw splat data in RAM after uploading to GPU
	* @param needsRotationScaleTextures generate rotation and scale matrix textures required for voxel-based IBL shadows
	*/
	constructor(name, url = null, scene = null, keepInRam = false, needsRotationScaleTextures = false) {
		super(name, url, scene, keepInRam);
		/**
		* Proxy meshes indexed by part index. Maintained in sync with _partMatrices.
		*/
		this._partProxies = [];
		/** Part 0 local-space AABB when owned directly (not proxied). Set on first addPart, cleared on dispose/reset. */
		this._part0LocalMin = null;
		this._part0LocalMax = null;
		/**
		* World matrices for each part, indexed by part index.
		*/
		this._partMatrices = [];
		/** When true, suppresses the sort trigger inside setWorldMatrixForPart during batch rebuilds. */
		this._rebuilding = false;
		/**
		* Visibility values for each part (0.0 to 1.0), indexed by part index.
		*/
		this._partVisibility = [];
		this._pointScale = 1;
		this._pointRenderScale = "auto";
		this._pointOcclusionCulling = false;
		this._pointController = null;
		/**
		* Per-part active source-splat range overrides, indexed by part index, in GLOBAL source-splat
		* coordinates (offsets into the merged atlas). A part with no entry (undefined) renders its full
		* range; a part with an entry renders only those ranges. Used by streaming parts to render just
		* their currently-active LOD splats while static parts render fully. No overrides at all means no
		* filter (the base renders every splat, preserving the non-streaming fast path).
		*/
		this._partSplatRanges = [];
		/**
		* True once a streaming part has been reserved. A streamed region's data lives only on the GPU (no retained CPU
		* source), so atlas rebuilds and part add/remove take the streaming-aware paths that back up and restore each
		* region rather than regenerating it from a CPU source.
		* @internal
		*/
		this._hasStreamingPart = false;
		/** Mutable bookkeeping for each reserved streaming region, so {@link compactAtlas} can relocate them. */
		this._streamingStates = [];
		/**
		* Shared LOD splat budget for the whole compound (0 = disabled). When set, {@link _apportionBudget} divides it
		* (net of static parts) across the registered {@link IGaussianSplattingLodBudgetParticipant}s each frame, so
		* all hosted streams together stay within one cap. See {@link splatBudget}.
		* Protected so {@link GaussianSplattingStream} can reuse it as its own per-stream budget.
		*/
		this._splatBudget = 0;
		/** LOD engines sharing {@link _splatBudget} (e.g. hosted streamed parts). */
		this._lodBudgetParticipants = [];
		/** Per-frame budget apportionment observer, installed only while a budget and participants are both present. */
		this._budgetObserver = null;
		this._budgetDemands = [];
		this._budgetAlloc = [];
		this._budgetSettled = [];
		/**
		* Max SH degree contributed by the live (non-tombstoned) streaming parts. Recomputed by
		* {@link _refreshStreamingShState} whenever parts change, so removing the last SH stream turns the shared SH
		* atlas off instead of leaving SH_DEGREE high over texels nothing refills.
		*/
		this._streamingShDegree = 0;
		/** Part indices tombstoned by {@link removePart} while streaming — excluded from render, reclaimed by {@link compactAtlas}. */
		this._tombstonedPartIndices = /* @__PURE__ */ new Set();
		this._partIndicesTexture = null;
		this._partIndices = null;
		this._partWorldData = /* @__PURE__ */ new Float32Array(0);
		this._partVisibilityData = [];
		this._alwaysRetainSplatsData = true;
		this._needsRotationScaleTextures = needsRotationScaleTextures;
	}
	/**
	* Returns the class name
	* @returns "GaussianSplattingMesh"
	*/
	getClassName() {
		return "GaussianSplattingMesh";
	}
	/**
	* Is this node ready to be used/rendered.
	* Force-syncs every part proxy's world matrix into `_partMatrices` BEFORE delegating to
	* the base readiness check. This guarantees that any pending proxy transform changes
	* (for example a user-set `proxy.position`) are reflected in the next sort post, so the
	* base `isReady` will only return true once `sortAppliedId === sortRequestId` for that
	* up-to-date state. Without this, the proxy's `onAfterWorldMatrixUpdateObservable` would
	* fire during the first render and queue a fresh sort AFTER readiness was reported,
	* leaving the rendered frame with stale splat order on `renderCount=1` runs.
	* @param completeCheck defines if a complete check (including materials and lights) has to be done (false by default)
	* @returns true when ready
	*/
	isReady(completeCheck = false) {
		this._syncPartProxyWorldMatrices();
		return super.isReady(completeCheck);
	}
	/**
	* Recomputes compound local-space bounds from part 0's stored AABB (if unproxied) plus all
	* proxy world AABBs inverse-transformed to compound-local space. All 8 corners of each proxy
	* AABB are transformed so the result is correct under non-identity compound rotation/scale.
	*/
	_updateBoundingInfoFromProxies() {
		const compoundWorld = this.getWorldMatrix();
		const invCompoundWorld = Matrix.Invert(compoundWorld);
		const localMin = this._part0LocalMin ? this._part0LocalMin.clone() : new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const localMax = this._part0LocalMax ? this._part0LocalMax.clone() : new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		const corner = new Vector3();
		for (const proxy of this._partProxies) {
			if (!proxy || this._tombstonedPartIndices.has(proxy.partIndex)) continue;
			proxy.computeWorldMatrix(false);
			const bb = proxy.getBoundingInfo().boundingBox;
			const wMin = bb.minimumWorld;
			const wMax = bb.maximumWorld;
			for (let b = 0; b < 8; b++) {
				corner.set(b & 1 ? wMax.x : wMin.x, b & 2 ? wMax.y : wMin.y, b & 4 ? wMax.z : wMin.z);
				Vector3.TransformCoordinatesToRef(corner, invCompoundWorld, corner);
				localMin.minimizeInPlace(corner);
				localMax.maximizeInPlace(corner);
			}
		}
		if (localMin.x <= localMax.x) {
			if (this._boundingInfo) this._boundingInfo.reConstruct(localMin, localMax, compoundWorld);
			else this._boundingInfo = new BoundingInfo(localMin, localMax, compoundWorld);
			this._cachedBoundingMin = localMin.clone();
			this._cachedBoundingMax = localMax.clone();
		}
	}
	/**
	* Override for compound meshes: recomputes bounds from proxy world extents instead of
	* local bounds × world matrix, which is wrong for proxied parts with independent transforms.
	* @returns this mesh
	*/
	_updateBoundingInfo() {
		if (this.isCompound) {
			this._updateBoundingInfoFromProxies();
			this._updateSubMeshesBoundingInfo(this.worldMatrixFromCache);
			return this;
		}
		return super._updateBoundingInfo();
	}
	/**
	* Replaces the base hierarchy bounds computation for compound meshes: computes world bounds
	* from scratch by iterating part 0's local AABB and all proxy meshes, rather than delegating
	* to the base _children traversal which never reaches proxies (they are not parented to the
	* compound). Visibility per-part is respected; invisible parts are excluded.
	* @param includeDescendants when true, includes descendants (default: true)
	* @param predicate optional filter predicate
	* @returns world-space min/max of the hierarchy bounding box
	*/
	getHierarchyBoundingVectors(includeDescendants = true, predicate = null) {
		if (!this.isCompound) return super.getHierarchyBoundingVectors(includeDescendants, predicate);
		const min = new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const max = new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		if (this._part0LocalMin && (this._partVisibility[0] ?? 1) > 0) {
			const wm = this.getWorldMatrix();
			const lMin = this._part0LocalMin;
			const lMax = this._part0LocalMax;
			const corner = new Vector3();
			for (let b = 0; b < 8; b++) {
				corner.set(b & 1 ? lMax.x : lMin.x, b & 2 ? lMax.y : lMin.y, b & 4 ? lMax.z : lMin.z);
				Vector3.TransformCoordinatesToRef(corner, wm, corner);
				min.minimizeInPlace(corner);
				max.maximizeInPlace(corner);
			}
		}
		for (let i = 0; i < this._partProxies.length; i++) {
			const proxy = this._partProxies[i];
			if (!proxy || (this._partVisibility[i] ?? 1) === 0) continue;
			proxy.computeWorldMatrix(false);
			const bb = proxy.getBoundingInfo().boundingBox;
			min.minimizeInPlace(bb.minimumWorld);
			max.maximizeInPlace(bb.maximumWorld);
		}
		return {
			min,
			max
		};
	}
	/**
	* Disposes proxy meshes and clears part data in addition to the base class GPU resources.
	* @param doNotRecurse Set to true to not recurse into each children
	*/
	dispose(doNotRecurse) {
		if (this._budgetObserver) {
			this.getScene().onBeforeRenderObservable.remove(this._budgetObserver);
			this._budgetObserver = null;
		}
		this._lodBudgetParticipants = [];
		for (const proxy of this._partProxies) proxy.dispose();
		this._partIndicesTexture?.dispose();
		this._partProxies = [];
		this._partMatrices = [];
		this._partVisibility = [];
		this._partIndicesTexture = null;
		this._part0LocalMin = null;
		this._part0LocalMax = null;
		this._pointController?.dispose();
		this._pointController = null;
		super.dispose(doNotRecurse);
	}
	/**
	* Posts the initial per-part data to the sort worker after it has been created.
	* Sends the current part matrices and group index array so the worker can correctly
	* weight depth values per part.
	* @param worker the newly created sort worker
	*/
	_onWorkerCreated(worker) {
		worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.PART_MATRICES,
			partMatrices: this._partMatrices.map((matrix) => new Float32Array(matrix.m))
		});
		worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.PART_INDICES,
			partIndices: this._partIndices ? new Uint8Array(this._partIndices) : null
		});
	}
	/**
	* Stores the raw part index array, padded to texture length, so the worker and GPU texture
	* creation step have access to it.
	* @param partIndices - the raw part indices array received during a data load
	* @param textureLength - the padded texture length to allocate into
	*/
	_onIndexDataReceived(partIndices, textureLength) {
		this._partIndices = new Uint8Array(textureLength);
		this._partIndices.set(partIndices);
	}
	/**
	* Lazily creates this mesh's point-splatting controller, or null when the optional module is absent.
	* @returns the controller, or null when point splatting has not been registered
	*/
	_ensurePointController() {
		if (!this._pointController) {
			if (!_PointSplattingControllerFactory) {
				Logger.Warn("GaussianSplattingMesh: point splatting is not registered; import \"@babylonjs/core/Meshes/GaussianSplatting/gaussianPointSplattingController\" to enable it.");
				return null;
			}
			this._pointController = _PointSplattingControllerFactory(this);
			this._pointController.pointScale = this._pointScale;
			this._pointController.renderScale = this._pointRenderScale;
			this._pointController.occlusionCulling = this._pointOcclusionCulling;
		}
		return this._pointController;
	}
	/**
	* Whether the main color pass is rendered with the WebGPU compute point-splatting path instead of the
	* classic sorted quads. Off by default; other passes (shadows, picking, prepass) are unaffected. Falls
	* back to the classic path for multiple or rig cameras, floating-origin scenes, clip planes, and streamed parts.
	* Color rendering also falls back when the camera viewport does not cover the full target or projected-size visualization is enabled.
	* Wireframe, point-cloud, and other non-triangle fill modes use classic color, including scene-wide and mesh overrides.
	* Clipping and depth quantization use the supplied projection's planes, including frozen projections.
	* Tilted and custom projections are supported by the point path. Compute runs immediately
	* before compositing with the pass's actual view and target dimensions; matching color and depth passes share one result.
	* While point shaders compile, the pass waits without drawing classic splats. The color pass uses the classic path
	* while the GaussianSplattingSolidColorMaterialPlugin override is enabled or the source material's
	* alpha mode is not ALPHA_COMBINE. Point color supports only the built-in GaussianSplattingMaterial;
	* NodeMaterials, subclasses, and other source materials use classic color to preserve their shader behavior.
	* Custom material plugins and built-in visualization or picking plugins use classic color unless their
	* behavior is explicitly reproduced or they are known neutral while disabled. The built-in debug plugin is supported.
	* The source must require alpha blending without alpha testing; opaque and alpha-test transparency modes use classic color.
	* Material compatibility is reevaluated each draw, including after material replacement or plugin attachment. WebGPU only.
	*
	* Limitation: each pixel's accumulated color is depth-tested as a whole against its latest sample's depth. Where
	* other geometry intersects the splats, occluded splats can bleed through or visible ones drop out, and the
	* result can flicker as the latest sample changes. Non-intersecting geometry composites correctly, and mostly
	* opaque splats show no visible artifacts.
	*
	* Requires `@babylonjs/core/Meshes/GaussianSplatting/gaussianPointSplattingController` (included in
	* `@babylonjs/core`); without it, enabling this logs a warning and does nothing.
	* @see https://playground.babylonjs.com/#F39YWU#1
	*/
	get pointSplattingRenderMode() {
		return this._pointController?.colorRenderMode ?? false;
	}
	set pointSplattingRenderMode(value) {
		if (value === this.pointSplattingRenderMode) return;
		const controller = value ? this._ensurePointController() : this._pointController;
		if (controller) {
			controller.colorRenderMode = value;
			if (value && controller.colorRenderMode) this._leaveGpuSortForPointSplatting();
		}
	}
	/**
	* Whether the active camera's DepthRenderer depth for this mesh comes from the point-splatting compute
	* (an opaque nearest-surface depth) instead of the classic path. Off by default and independent of
	* {@link pointSplattingRenderMode}, with the same camera, floating-origin, clip-plane, data fallbacks and module requirement.
	* Color-only material fallbacks do not disable point depth. Scene-wide wireframe or point-cloud overrides
	* use classic depth. For partial camera viewports, point depth
	* requires a depth map with ignoreCameraViewport enabled. When point color is supported, depth maps
	* with different pixel dimensions use classic depth to preserve color accumulation.
	* Depth passes whose view, material parameters, or part inputs differ from retained point-color history
	* also use classic depth rather than resetting that history. WebGPU only.
	*/
	get pointSplattingDepthRenderMode() {
		return this._pointController?.depthRenderMode ?? false;
	}
	set pointSplattingDepthRenderMode(value) {
		if (value === this.pointSplattingDepthRenderMode) return;
		const controller = value ? this._ensurePointController() : this._pointController;
		if (controller) {
			controller.depthRenderMode = value;
			if (value && controller.depthRenderMode) this._leaveGpuSortForPointSplatting();
		}
	}
	_leaveGpuSortForPointSplatting() {
		this._switchToWorkerSort();
	}
	/**
	* Counters of the most recent point-splatting compute frame, or null when compute has no available result.
	* Individual render passes may still use the classic path for unsupported configurations.
	*
	* Snapshot `renderedFrameCount` whenever `accumulationVersion` changes: after the first frame of a
	* generation, each further `pixelCycleLength` frames add one sample to every output pixel.
	* @returns the latest compute counters, or null when point splatting is not producing frames
	*/
	get pointSplattingProgress() {
		return this._pointController?.progress ?? null;
	}
	/** Density multiplier for point splatting (higher = denser and slower). */
	get pointSplattingScale() {
		return this._pointScale;
	}
	set pointSplattingScale(value) {
		this._pointScale = value;
		if (this._pointController) this._pointController.pointScale = value;
	}
	/**
	* True when this mesh hosts a streamed (GPU-decoded) region, which is absent from the CPU `_splatsData`
	* that point splatting decodes.
	* @internal
	*/
	get _pointStreamingUnsupported() {
		return this._hasStreamingPart;
	}
	/**
	* Force-computes every part proxy's world matrix (a non-forced call skips nodes already computed this frame).
	* @internal
	*/
	_syncPartProxyWorldMatrices() {
		for (const proxy of this._partProxies) proxy?.computeWorldMatrix(true);
	}
	/**
	* Protected state the point-splatting controller needs to decode {@link _splatsData}.
	* @returns the decoded atlas positions, fallback flip-Y convention, part indices, and active splat-range pairs
	* @internal
	*/
	_getPointDecodeInputs() {
		return {
			positions: this._splatPositions,
			flipY: this._flipY,
			partIndices: this._partIndices,
			activeRanges: this._activeSplatRanges
		};
	}
	_drawColorPass(mesh, subMesh, enableAlphaMode, effectiveMeshReplacement) {
		if (this._pointController?.drawColorPass(enableAlphaMode)) return mesh;
		return super._drawColorPass(mesh, subMesh, enableAlphaMode, effectiveMeshReplacement);
	}
	_isSortRequired() {
		return !this._pointController?.handlesCurrentPass;
	}
	_drawPointPass(enableAlphaMode) {
		return this._pointController?.drawColorPass(enableAlphaMode) ?? false;
	}
	/**
	* Returns `true` when at least one part has been added to this compound mesh.
	* Returns `false` before any parts are added, so the mesh renders in normal
	* (non-compound) mode until the first addPart/addParts call. This matches the
	* old base-class behavior of `this._partMatrices.length > 0` and avoids
	* binding unset partWorld uniforms (which would cause division-by-zero in the
	* Gaussian projection Jacobian and produce huge distorted splats).
	* @internal
	*/
	get isCompound() {
		return this._partMatrices.length > 0;
	}
	/**
	* During a removePart rebuild, keep the existing sort worker alive rather than
	* tearing it down and spinning up a new one. This avoids startup latency and the
	* transient state window where a stale sort could fire against an incomplete
	* partMatrices array.
	* Outside of a rebuild the base-class behaviour is used unchanged.
	*/
	_instantiateWorker() {
		if (this._rebuilding && this._worker && !this._isGpuSortActive) {
			this._updateSplatIndexBuffer(this._vertexCount);
			return;
		}
		super._instantiateWorker();
	}
	_getGpuSortPartIndicesTexture() {
		return this._partMatrices.length > 0 ? this._partIndicesTexture : null;
	}
	_getGpuSortPartMatrices() {
		return this._partMatrices;
	}
	_getSortPartIndices() {
		return this._partMatrices.length > 0 ? this._partIndices : null;
	}
	/**
	* Ensures the part-index GPU texture exists at the start of an incremental update.
	* Called before the sub-texture upload so the correct texture is available for the first batch.
	* @param textureSize - current texture dimensions
	*/
	_onIncrementalUpdateStart(textureSize) {
		this._ensurePartIndicesTexture(textureSize, this._partIndices ?? void 0);
	}
	/**
	* Posts positions (via super) and then additionally posts the current part-index array
	* to the sort worker so it can associate each splat with its part.
	*/
	_notifyWorkerNewData() {
		super._notifyWorkerNewData();
		this._markGpuSourceDirty();
		if (this._worker) this._worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.PART_INDICES,
			partIndices: this._partIndices ?? null
		});
	}
	/**
	* Binds all compound-specific shader uniforms: the group index texture, per-part world
	* matrices, and per-part visibility values.
	* @param effect the shader effect that is being bound
	* @internal
	*/
	bindExtraEffectUniforms(effect) {
		if (!this._partIndicesTexture) return;
		effect.setTexture("partIndicesTexture", this._partIndicesTexture);
		const partWorldDataLength = this.partCount * 16;
		if (this._partWorldData.length !== partWorldDataLength) this._partWorldData = new Float32Array(partWorldDataLength);
		const partWorldData = this._partWorldData;
		for (let i = 0; i < this.partCount; i++) this._partMatrices[i].toArray(partWorldData, i * 16);
		effect.setMatrices("partWorld", partWorldData);
		const partVisibilityData = this._partVisibilityData;
		partVisibilityData.length = this.partCount;
		for (let i = 0; i < this.partCount; i++) partVisibilityData[i] = this._partVisibility[i] ?? 1;
		effect.setArray("partVisibility", partVisibilityData);
	}
	/**
	* Gets the number of parts in the compound.
	*/
	get partCount() {
		return this._partMatrices.length;
	}
	/**
	* Shared LOD splat budget for the whole compound: a cap on the total splats its budget-participating LOD
	* engines (hosted streamed parts) render together, net of static parts. `0`/undefined disables it (each stream
	* uses its own budget, or none). Setting it apportions the cap across all registered participants by demand and
	* takes effect on the next frame. See {@link IGaussianSplattingLodBudgetParticipant}.
	* @experimental
	*/
	get splatBudget() {
		return this._splatBudget;
	}
	set splatBudget(value) {
		const budget = value > 0 ? Math.floor(value) : 0;
		if (budget === this._splatBudget) return;
		this._splatBudget = budget;
		this._updateBudgetCoordination();
	}
	/**
	* Registers a LOD engine to share this compound's {@link splatBudget}. The compound apportions the budget
	* across all registered participants each frame. No-op if already registered.
	* @param participant the LOD engine (e.g. a hosted streamed part)
	* @experimental
	*/
	registerLodBudgetParticipant(participant) {
		if (this._lodBudgetParticipants.indexOf(participant) === -1) {
			this._lodBudgetParticipants.push(participant);
			this._updateBudgetCoordination();
		}
	}
	/**
	* Removes a previously registered budget participant and releases its coordinated allocation (it reverts to its
	* own budget).
	* @param participant the LOD engine to remove
	* @experimental
	*/
	unregisterLodBudgetParticipant(participant) {
		const i = this._lodBudgetParticipants.indexOf(participant);
		if (i !== -1) {
			this._lodBudgetParticipants.splice(i, 1);
			participant.setBudgetAllocation(null);
			this._updateBudgetCoordination();
		}
	}
	/**
	* Total splats contributed by static (non-streaming) parts — the fixed floor subtracted from the budget before
	* the streamable remainder is apportioned. Streaming regions are excluded (their rendered count is LOD-driven).
	* @returns the static parts' splat count
	*/
	_staticSplatCount() {
		let proxied = 0;
		let sum = 0;
		for (const proxy of this._partProxies) {
			if (!proxy) continue;
			proxied += proxy._vertexCount;
			if (!this._streamingStates.some((s) => s.proxy === proxy) && !this._tombstonedPartIndices.has(proxy.partIndex)) sum += proxy._vertexCount;
		}
		if (!this._partProxies[0] && !this._tombstonedPartIndices.has(0)) sum += Math.max(0, this._vertexCount - proxied);
		return sum;
	}
	/**
	* Installs or removes the per-frame apportionment observer so it runs only while a budget and at least one
	* participant are both present. When coordination turns off, participants are released to their own budgets.
	*/
	_updateBudgetCoordination() {
		const active = this._splatBudget > 0 && this._lodBudgetParticipants.length > 0;
		if (active && !this._budgetObserver) this._budgetObserver = this.getScene().onBeforeRenderObservable.add(() => this._apportionBudget());
		else if (!active && this._budgetObserver) {
			this.getScene().onBeforeRenderObservable.remove(this._budgetObserver);
			this._budgetObserver = null;
			for (const participant of this._lodBudgetParticipants) participant.setBudgetAllocation(null);
		}
	}
	/**
	* Apportions {@link splatBudget} (net of {@link _staticSplatCount}) across the registered participants by demand
	* via water-filling: each gets `min(demand, fairShare)` and any leftover is redistributed to the still-unmet
	* ones. Pushes each participant its allocation.
	*/
	_apportionBudget() {
		const participants = this._lodBudgetParticipants;
		if (this._splatBudget <= 0 || participants.length === 0) return;
		const streamable = Math.max(0, this._splatBudget - this._staticSplatCount());
		const n = participants.length;
		const demands = this._budgetDemands;
		const alloc = this._budgetAlloc;
		const settled = this._budgetSettled;
		demands.length = n;
		alloc.length = n;
		settled.length = n;
		for (let i = 0; i < n; i++) {
			demands[i] = Math.max(0, participants[i].getBudgetDemand());
			alloc[i] = 0;
			settled[i] = false;
		}
		let remaining = streamable;
		let activeCount = participants.length;
		for (let pass = 0; pass < participants.length && activeCount > 0 && remaining > 0; pass++) {
			const share = remaining / activeCount;
			let progressed = false;
			for (let i = 0; i < participants.length; i++) if (!settled[i] && demands[i] <= share) {
				alloc[i] = demands[i];
				remaining -= demands[i];
				settled[i] = true;
				activeCount--;
				progressed = true;
			}
			if (!progressed) {
				for (let i = 0; i < participants.length; i++) if (!settled[i]) alloc[i] = share;
				break;
			}
		}
		for (let i = 0; i < participants.length; i++) participants[i].setBudgetAllocation(Math.floor(alloc[i]));
	}
	/**
	* Gets the part visibility array.
	*/
	get partVisibility() {
		return this._partVisibility;
	}
	/**
	* Sets the world matrix for a specific part of the compound.
	* This will trigger a re-sort of the mesh.
	* The `_partMatrices` array is automatically extended when `partIndex >= partCount`.
	* @param partIndex index of the part
	* @param worldMatrix the world matrix to set
	*/
	setWorldMatrixForPart(partIndex, worldMatrix) {
		if (this._partMatrices.length <= partIndex) {
			if (this._partMatrices.length === 0) this._markGpuSourceDirty();
			this.computeWorldMatrix(true);
			const defaultMatrix = this.getWorldMatrix();
			while (this._partMatrices.length <= partIndex) {
				this._partMatrices.push(defaultMatrix.clone());
				this._partVisibility.push(1);
			}
		}
		if (this._partMatrices[partIndex].equals(worldMatrix)) return;
		this._partMatrices[partIndex].copyFrom(worldMatrix);
		if (!this._rebuilding) {
			if (this._worker) this._worker.postMessage({
				command: GaussianSplattingSortWorkerCommand.PART_MATRICES,
				partMatrices: this._partMatrices.map((matrix) => new Float32Array(matrix.m))
			});
			this._markGpuPartMatricesDirty();
			this._postToWorker(true);
		}
	}
	/**
	* Gets the world matrix for a specific part of the compound.
	* @param partIndex index of the part, that must be between 0 and partCount - 1
	* @returns the world matrix for the part, or the current world matrix of the mesh if the part is not found
	*/
	getWorldMatrixForPart(partIndex) {
		return this._partMatrices[partIndex] ?? this.getWorldMatrix();
	}
	/**
	* Gets the visibility for a specific part of the compound.
	* @param partIndex index of the part, that must be between 0 and partCount - 1
	* @returns the visibility value (0.0 to 1.0) for the part
	*/
	getPartVisibility(partIndex) {
		return this._partVisibility[partIndex] ?? 1;
	}
	/**
	* Sets the visibility for a specific part of the compound.
	* @param partIndex index of the part, that must be between 0 and partCount - 1
	* @param value the visibility value (0.0 to 1.0) to set
	*/
	setPartVisibility(partIndex, value) {
		this._partVisibility[partIndex] = Math.max(0, Math.min(1, value));
	}
	/**
	* Restricts which source splats of a single part are sorted and rendered, in GLOBAL source-splat
	* coordinates (offsets into the merged atlas). Static parts render fully by default; a streaming
	* part uses this to render only its currently-active LOD splats. The compound recomputes the union
	* of every part's active ranges and drives the single shared depth sort / draw with it, so all
	* parts still sort together in one pass.
	*
	* Passing `null` clears the override for that part (it reverts to rendering its full range). When no
	* part has an override, the compound clears the range filter entirely (renders every splat), which
	* preserves the non-streaming fast path.
	* @param partIndex index of the part to constrain
	* @param ranges active global source-splat ranges for the part, or `null` to render the whole part
	*/
	setPartSplatRanges(partIndex, ranges) {
		if (partIndex < 0) return;
		this._partSplatRanges[partIndex] = ranges ? ranges.map((r) => ({
			offset: r.offset,
			count: r.count
		})) : null;
		this._refreshPartRangeUnion();
	}
	/**
	* Sets the active splat ranges and invalidates decoded point-splatting data when they change.
	* @param ranges global source-splat ranges to render, or null to render all splats
	*/
	setSplatIndexRanges(ranges) {
		const previous = this._activeSplatRanges;
		super.setSplatIndexRanges(ranges);
		if (previous !== this._activeSplatRanges) this._pointController?.invalidateDecodedSplats();
	}
	/**
	* Recomputes the global active-range union across all parts and pushes it to the shared sort/draw
	* via the base {@link setSplatIndexRanges}. When no part carries an override the filter is cleared
	* (render everything). A part without an override contributes its full `[offset, count)` derived
	* from its proxy; a part with an override contributes exactly those ranges.
	*/
	_refreshPartRangeUnion() {
		let hasOverride = false;
		for (let i = 0; i < this._partSplatRanges.length; i++) if (this._partSplatRanges[i]) {
			hasOverride = true;
			break;
		}
		if (!hasOverride) {
			this.setSplatIndexRanges(null);
			return;
		}
		const collected = [];
		const partCount = this.partCount;
		for (let partIndex = 0; partIndex < partCount; partIndex++) {
			const override = this._partSplatRanges[partIndex];
			if (override) {
				for (const range of override) if (range.count > 0) collected.push({
					offset: range.offset,
					count: range.count
				});
				continue;
			}
			const proxy = this._partProxies[partIndex];
			if (proxy && proxy._vertexCount > 0) collected.push({
				offset: proxy._splatsDataOffset,
				count: proxy._vertexCount
			});
		}
		this.setSplatIndexRanges(GaussianSplattingMesh._CoalesceSplatRanges(collected));
	}
	/**
	* Sorts and merges adjacent/overlapping source-splat ranges so the interval list handed to the sort
	* worker stays compact (parts occupy disjoint regions, so this mainly coalesces contiguous parts).
	* @param ranges raw ranges
	* @returns coalesced ranges sorted by offset
	*/
	static _CoalesceSplatRanges(ranges) {
		if (ranges.length <= 1) return ranges;
		const sorted = ranges.slice().sort((a, b) => a.offset - b.offset);
		const merged = [{
			offset: sorted[0].offset,
			count: sorted[0].count
		}];
		for (let i = 1; i < sorted.length; i++) {
			const last = merged[merged.length - 1];
			const range = sorted[i];
			const lastEnd = last.offset + last.count;
			if (range.offset <= lastEnd) last.count = Math.max(lastEnd, range.offset + range.count) - last.offset;
			else merged.push({
				offset: range.offset,
				count: range.count
			});
		}
		return merged;
	}
	_copyTextures(source) {
		super._copyTextures(source);
		this._partIndicesTexture = source._partIndicesTexture?.clone();
	}
	_onUpdateTextures(textureSize) {
		this._markGpuSourceDirty();
		const createTextureFromDataU8 = (data, width, height, format) => {
			return new RawTexture(data, width, height, format, this._scene, false, false, 1, 0, 2);
		};
		if (this._partIndices) {
			const buffer = new Uint8Array(this._partIndices);
			if (!this._partIndicesTexture) {
				this._partIndicesTexture = createTextureFromDataU8(buffer, textureSize.x, textureSize.y, 6);
				this._partIndicesTexture.wrapU = 0;
				this._partIndicesTexture.wrapV = 0;
			} else {
				const existingSize = this._partIndicesTexture.getSize();
				if (existingSize.width !== textureSize.x || existingSize.height !== textureSize.y) {
					this._partIndicesTexture.dispose();
					this._partIndicesTexture = createTextureFromDataU8(buffer, textureSize.x, textureSize.y, 6);
					this._partIndicesTexture.wrapU = 0;
					this._partIndicesTexture.wrapV = 0;
				} else this._updateTextureFromData(this._partIndicesTexture, buffer, textureSize.x, 0, textureSize.y);
			}
		}
	}
	_updateSubTextures(splatPositions, covA, covB, colorArray, lineStart, lineCount, sh, partIndices) {
		super._updateSubTextures(splatPositions, covA, covB, colorArray, lineStart, lineCount, sh);
		if (partIndices && this._partIndicesTexture) {
			const textureSize = this._getTextureSize(this._vertexCount);
			const texelStart = lineStart * textureSize.x;
			const texelCount = lineCount * textureSize.x;
			const partIndicesView = new Uint8Array(partIndices.buffer, texelStart, texelCount);
			this._updateTextureFromData(this._partIndicesTexture, partIndicesView, textureSize.x, lineStart, lineCount);
			this._markGpuSourceDirty();
			if (this._worker) this._worker.postMessage({
				command: GaussianSplattingSortWorkerCommand.PART_INDICES,
				partIndices
			});
		}
	}
	/**
	* Creates the part indices GPU texture the first time an incremental addPart introduces
	* compound data. Has no effect if the texture already exists or no partIndices are provided.
	* @param textureSize - Current texture dimensions
	* @param partIndices - Part index data; if undefined the method is a no-op
	*/
	_ensurePartIndicesTexture(textureSize, partIndices) {
		if (!partIndices || this._partIndicesTexture) return;
		const buffer = new Uint8Array(this._partIndices);
		this._partIndicesTexture = new RawTexture(buffer, textureSize.x, textureSize.y, 6, this._scene, false, false, 1, 0, 2);
		this._partIndicesTexture.wrapU = 0;
		this._partIndicesTexture.wrapV = 0;
		this._markGpuSourceDirty();
		if (this._worker) this._worker.postMessage({
			command: GaussianSplattingSortWorkerCommand.PART_INDICES,
			partIndices: partIndices ?? null
		});
	}
	_appendPartSourceToArrays(source, dstOffset, covA, covB, colorArray, sh, minimum, maximum) {
		this._appendSourceToArrays(source, dstOffset, covA, covB, colorArray, sh, minimum, maximum);
	}
	_createRetainedPartSource(proxy) {
		if (!this._splatsData || this._shDegree > 0 && !this._shData) return null;
		const splatByteOffset = proxy._splatsDataOffset * _GaussianSplattingBytesPerSplat;
		const splatByteLength = proxy._vertexCount * _GaussianSplattingBytesPerSplat;
		const shByteOffset = proxy._shDataOffset * _GaussianSplattingBytesPerShTexel;
		const shByteLength = proxy._vertexCount * _GaussianSplattingBytesPerShTexel;
		const splatBytes = GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData);
		return {
			name: proxy.name,
			_vertexCount: proxy._vertexCount,
			_splatsData: splatBytes.subarray(splatByteOffset, splatByteOffset + splatByteLength),
			_shData: this._shData?.map((texture) => texture.subarray(shByteOffset, shByteOffset + shByteLength)) ?? null,
			_shDegree: this._shData ? this._shDegree : 0,
			isCompound: false,
			getWorldMatrix: () => proxy.getWorldMatrix(),
			getBoundingInfo: () => proxy.getBoundingInfo(),
			dispose: () => {}
		};
	}
	_retainMergedPartData(existingVertexCount, totalCount, others, shDegree) {
		if (!this._keepInRam && !this._alwaysRetainSplatsData) {
			this._splatsData = null;
			this._shData = null;
			return;
		}
		const mergedSplatsData = new Uint8Array(totalCount * _GaussianSplattingBytesPerSplat);
		let splatByteOffset = 0;
		if (this._splatsData && existingVertexCount > 0) {
			mergedSplatsData.set(GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData).subarray(0, existingVertexCount * _GaussianSplattingBytesPerSplat), splatByteOffset);
			splatByteOffset += existingVertexCount * _GaussianSplattingBytesPerSplat;
		}
		for (const other of others) {
			const splatByteLength = other._vertexCount * _GaussianSplattingBytesPerSplat;
			if (other._splatsData) mergedSplatsData.set(GaussianSplattingMeshBase._GetSplatDataBytes(other._splatsData).subarray(0, splatByteLength), splatByteOffset);
			splatByteOffset += splatByteLength;
		}
		this._splatsData = mergedSplatsData.buffer;
		if (shDegree <= 0) {
			this._shData = null;
			return;
		}
		const mergedShData = AllocateShBuffers(Math.ceil(((shDegree + 1) * (shDegree + 1) - 1) * 3 / _GaussianSplattingBytesPerShTexel), totalCount * _GaussianSplattingBytesPerShTexel);
		let shByteOffset = 0;
		if (this._shData && existingVertexCount > 0) {
			const existingShByteLength = existingVertexCount * _GaussianSplattingBytesPerShTexel;
			for (let textureIndex = 0; textureIndex < mergedShData.length; textureIndex++) if (textureIndex < this._shData.length) mergedShData[textureIndex].set(this._shData[textureIndex].subarray(0, existingShByteLength), shByteOffset);
			shByteOffset += existingShByteLength;
		}
		for (const other of others) {
			const otherShByteLength = other._vertexCount * _GaussianSplattingBytesPerShTexel;
			if (other._shData) {
				for (let textureIndex = 0; textureIndex < mergedShData.length; textureIndex++) if (textureIndex < other._shData.length) mergedShData[textureIndex].set(other._shData[textureIndex].subarray(0, otherShByteLength), shByteOffset);
			}
			shByteOffset += otherShByteLength;
		}
		this._shData = mergedShData;
	}
	/**
	* Core implementation for adding one or more source parts as new
	* parts. Writes directly into texture-sized CPU arrays, updates the retained merged source
	* buffers, and uploads in one pass.
	*
	* @param others - Source meshes to append (must each be non-compound and fully loaded)
	* @param disposeOthers - Dispose source meshes after appending
	* @returns Proxy meshes and their assigned part indices
	*/
	_addPartsInternal(others, disposeOthers) {
		if (others.length === 0) return {
			proxyMeshes: [],
			assignedPartIndices: []
		};
		for (const other of others) {
			if (!other._splatsData && !other._isReservedEmpty) throw new Error(`To call addPart()/addParts(), each source mesh must be fully loaded`);
			if (other.isCompound) throw new Error(`To call addPart()/addParts(), each source mesh must not be a compound`);
		}
		const splatCountA = this._vertexCount;
		const totalCount = splatCountA + others.reduce((s, o) => s + o._vertexCount, 0);
		const textureSize = this._getTextureSize(totalCount);
		const textureLength = textureSize.x * textureSize.y;
		const covBSItemSize = this._useRGBACovariants ? 4 : 2;
		const covA = new Uint16Array(textureLength * 4);
		const covB = new Uint16Array(covBSItemSize * textureLength);
		const colorArray = new Uint8Array(textureLength * 4);
		const streamingShDegree = this._streamingShDegree;
		const staticHasSH = this._shDegree > 0 || others.some((o) => o._shData !== null);
		const hasSH = staticHasSH || streamingShDegree > 0;
		const shDegreeNew = hasSH ? Math.max(this._shDegree, streamingShDegree, ...others.map((o) => o._shDegree)) : 0;
		let sh = void 0;
		if (hasSH && shDegreeNew > 0) sh = AllocateShBuffers(Math.ceil(((shDegreeNew + 1) * (shDegreeNew + 1) - 1) * 3 / _GaussianSplattingBytesPerShTexel), textureLength * _GaussianSplattingBytesPerShTexel);
		const incremental = this._canReuseCachedData(splatCountA, totalCount, sh?.length ?? 0);
		const firstNewLine = incremental ? Math.floor(splatCountA / textureSize.x) : 0;
		const minimum = incremental ? this._cachedBoundingMin.clone() : new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const maximum = incremental ? this._cachedBoundingMax.clone() : new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		const oldPositions = this._splatPositions;
		this._splatPositions = new Float32Array(4 * textureLength);
		if (incremental && oldPositions) this._splatPositions.set(oldPositions.subarray(0, splatCountA * 4));
		let nextPartIndex = this.partCount;
		let partIndicesA = this._partIndices;
		if (!partIndicesA) {
			partIndicesA = new Uint8Array(splatCountA);
			nextPartIndex = splatCountA > 0 ? 1 : 0;
		}
		this._partIndices = new Uint8Array(textureLength);
		this._partIndices.set(partIndicesA.subarray(0, splatCountA));
		const assignedPartIndices = [];
		const assignedSplatsDataOffsets = [];
		let dstOffset = splatCountA;
		const maxPartCount = GetGaussianSplattingMaxPartCount(this._scene.getEngine());
		for (const other of others) {
			if (nextPartIndex >= maxPartCount) throw new Error(`Cannot add part, as the maximum part count (${maxPartCount}) has been reached`);
			const newPartIndex = nextPartIndex++;
			assignedPartIndices.push(newPartIndex);
			assignedSplatsDataOffsets.push(dstOffset);
			this._partIndices.fill(newPartIndex, dstOffset, dstOffset + other._vertexCount);
			dstOffset += other._vertexCount;
		}
		if (!incremental) {
			if (splatCountA > 0) {
				if (this._partProxies.length > 0) {
					let rebuildOffset = 0;
					if (!this._partProxies[0] && this._splatsData) {
						const part0Count = splatCountA - this._partProxies.reduce((sum, proxy) => sum + (proxy ? proxy._vertexCount : 0), 0);
						if (part0Count > 0) {
							const uBufA = GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData);
							const fBufA = GaussianSplattingMeshBase._GetSplatDataFloats(this._splatsData);
							for (let i = 0; i < part0Count; i++) this._makeSplat(i, fBufA, uBufA, covA, covB, colorArray, minimum, maximum, false);
							if (sh && this._shData) {
								for (let texIdx = 0; texIdx < sh.length; texIdx++) if (texIdx < this._shData.length) sh[texIdx].set(this._shData[texIdx].subarray(0, part0Count * _GaussianSplattingBytesPerShTexel), 0);
							}
							rebuildOffset += part0Count;
						}
					}
					for (let partIndex = 0; partIndex < this._partProxies.length; partIndex++) {
						const proxy = this._partProxies[partIndex];
						if (!proxy) continue;
						if (this._streamingStates.some((s) => s.proxy === proxy)) {
							rebuildOffset += proxy._vertexCount;
							continue;
						}
						const source = this._createRetainedPartSource(proxy);
						if (!source) throw new Error(`Cannot rebuild compound part "${proxy.name}": the retained compound source data is not available.`);
						this._appendPartSourceToArrays(source, rebuildOffset, covA, covB, colorArray, sh, minimum, maximum);
						rebuildOffset += source._vertexCount;
					}
				} else if (this._splatsData) {
					const uBufA = GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData);
					const fBufA = GaussianSplattingMeshBase._GetSplatDataFloats(this._splatsData);
					for (let i = 0; i < splatCountA; i++) this._makeSplat(i, fBufA, uBufA, covA, covB, colorArray, minimum, maximum, false);
					if (sh && this._shData) {
						for (let texIdx = 0; texIdx < sh.length; texIdx++) if (texIdx < this._shData.length) sh[texIdx].set(this._shData[texIdx].subarray(0, splatCountA * _GaussianSplattingBytesPerShTexel), 0);
					}
				}
			}
		}
		if (incremental) {
			const firstNewTexel = firstNewLine * textureSize.x;
			if (firstNewTexel < splatCountA) {
				if (this._partProxies.length === 0) {
					if (this._splatsData) {
						const uBufA = GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData);
						const fBufA = GaussianSplattingMeshBase._GetSplatDataFloats(this._splatsData);
						for (let i = firstNewTexel; i < splatCountA; i++) this._makeSplat(i, fBufA, uBufA, covA, covB, colorArray, minimum, maximum, false, i);
					}
				} else {
					const part0Count = splatCountA - this._partProxies.reduce((s, p) => s + (p ? p._vertexCount : 0), 0);
					const srcUBufs = new Array(this._partProxies.length).fill(null);
					const srcFBufs = new Array(this._partProxies.length).fill(null);
					const partStarts = new Array(this._partProxies.length).fill(0);
					if (!this._partProxies[0] && this._splatsData && part0Count > 0) {
						srcUBufs[0] = GaussianSplattingMeshBase._GetSplatDataBytes(this._splatsData);
						srcFBufs[0] = GaussianSplattingMeshBase._GetSplatDataFloats(this._splatsData);
						partStarts[0] = 0;
					}
					let cumOffset = part0Count;
					for (let pi = 0; pi < this._partProxies.length; pi++) {
						const proxy = this._partProxies[pi];
						if (!proxy) continue;
						if (this._streamingStates.some((s) => s.proxy === proxy)) {
							partStarts[pi] = cumOffset;
							cumOffset += proxy._vertexCount;
							continue;
						}
						const source = this._createRetainedPartSource(proxy);
						if (!source || !source._splatsData) throw new Error(`Cannot rebuild compound part "${proxy.name}": the retained compound source data is not available.`);
						srcUBufs[pi] = GaussianSplattingMeshBase._GetSplatDataBytes(source._splatsData);
						srcFBufs[pi] = GaussianSplattingMeshBase._GetSplatDataFloats(source._splatsData);
						partStarts[pi] = cumOffset;
						cumOffset += source._vertexCount;
					}
					for (let splatIdx = firstNewTexel; splatIdx < splatCountA; splatIdx++) {
						const partIdx = this._partIndices ? this._partIndices[splatIdx] : 0;
						const uBuf = partIdx < srcUBufs.length ? srcUBufs[partIdx] : null;
						const fBuf = partIdx < srcFBufs.length ? srcFBufs[partIdx] : null;
						if (uBuf && fBuf) this._makeSplat(splatIdx, fBuf, uBuf, covA, covB, colorArray, minimum, maximum, false, splatIdx - (partStarts[partIdx] ?? 0));
					}
				}
			}
		}
		dstOffset = splatCountA;
		for (const other of others) {
			this._appendPartSourceToArrays(other, dstOffset, covA, covB, colorArray, sh, minimum, maximum);
			dstOffset += other._vertexCount;
		}
		const paddedEnd = totalCount + 15 & -16;
		for (let i = totalCount; i < paddedEnd; i++) this._makeEmptySplat(i, covA, covB, colorArray);
		if (totalCount !== this._vertexCount) this._updateSplatIndexBuffer(totalCount);
		this._retainMergedPartData(splatCountA, totalCount, others, staticHasSH ? shDegreeNew : 0);
		this._vertexCount = totalCount;
		this._shDegree = shDegreeNew;
		this._maxShDegree = shDegreeNew;
		const needsWorkerGate = !this._rebuilding;
		if (needsWorkerGate) {
			this._canPostToWorker = false;
			this._rebuilding = true;
		}
		try {
			if (incremental) {
				if (sh && (!this._shTextures || sh.length > this._shTextures.length)) {
					if (!this._shTextures) this._shTextures = [];
					while (this._shTextures.length < sh.length) {
						const idx = this._shTextures.length;
						const shTexture = new RawTexture(null, textureSize.x, textureSize.y, 11, this._scene, false, false, 1, 7, 2);
						shTexture.wrapU = 0;
						shTexture.wrapV = 0;
						this._shTextures.push(shTexture);
						const src = this._shData && idx < this._shData.length ? this._shData[idx] : sh[idx];
						this._updateShTextureData(shTexture, src, textureSize.x, 0, textureSize.y);
					}
				}
				if (sh && this._shData) {
					const firstNewTexel = firstNewLine * textureSize.x;
					if (firstNewTexel < splatCountA) {
						const byteStart = firstNewTexel * _GaussianSplattingBytesPerShTexel;
						const byteEnd = splatCountA * _GaussianSplattingBytesPerShTexel;
						for (let texIdx = 0; texIdx < sh.length; texIdx++) if (texIdx < this._shData.length) sh[texIdx].set(this._shData[texIdx].subarray(byteStart, byteEnd), byteStart);
					}
				}
				this._onUpdateTextures(textureSize);
				this._updateSubTextures(this._splatPositions, covA, covB, colorArray, firstNewLine, textureSize.y - firstNewLine, sh);
			} else this._updateTextures(covA, covB, colorArray, sh);
			this.setEnabled(true);
			this._notifyWorkerNewData();
			if (!this._partProxies[0] && splatCountA > 0 && !this._part0LocalMin) {
				this._part0LocalMin = this.getBoundingInfo().minimum.clone();
				this._part0LocalMax = this.getBoundingInfo().maximum.clone();
			}
			const proxyMeshes = [];
			for (let i = 0; i < others.length; i++) {
				const other = others[i];
				const newPartIndex = assignedPartIndices[i];
				const partWorldMatrix = other.getWorldMatrix();
				this.setWorldMatrixForPart(newPartIndex, partWorldMatrix);
				const proxyMesh = new GaussianSplattingPartProxyMesh(other.name, this.getScene(), this, newPartIndex, other.getBoundingInfo(), other._vertexCount, assignedSplatsDataOffsets[i], assignedSplatsDataOffsets[i]);
				if (disposeOthers) other.dispose();
				const quaternion = new Quaternion();
				partWorldMatrix.decompose(proxyMesh.scaling, quaternion, proxyMesh.position);
				proxyMesh.rotationQuaternion = quaternion;
				proxyMesh.computeWorldMatrix(true);
				this._partProxies[newPartIndex] = proxyMesh;
				proxyMeshes.push(proxyMesh);
			}
			this._updateBoundingInfoFromProxies();
			if (needsWorkerGate) {
				this._rebuilding = false;
				if (this._worker) this._worker.postMessage({
					command: GaussianSplattingSortWorkerCommand.PART_MATRICES,
					partMatrices: this._partMatrices.map((matrix) => new Float32Array(matrix.m))
				});
				this._markGpuPartMatricesDirty();
				this._canPostToWorker = true;
				if (this._hasStreamingPart) this._refreshPartRangeUnion();
				this._postToWorker(true);
			}
			this.onPartCountChangedObservable.notifyObservers(this.partCount);
			return {
				proxyMeshes,
				assignedPartIndices
			};
		} catch (e) {
			if (needsWorkerGate) {
				this._rebuilding = false;
				this._canPostToWorker = true;
			}
			throw e;
		}
	}
	/**
	* Add another mesh to this mesh, as a new part. This makes the current mesh a compound, if not already.
	* The source mesh's splat data is read directly and copied into the compound's retained source buffers.
	* @param other - The other mesh to add. Must be fully loaded before calling this method.
	* @param disposeOther - Whether to dispose the other mesh after adding it to the current mesh.
	* @returns a placeholder mesh that can be used to manipulate the part transform
	* @deprecated Use {@link GaussianSplattingCompoundMesh.addPart} instead.
	*/
	addPart(other, disposeOther = true) {
		const { proxyMeshes } = this._addPartsInternal([other], disposeOther);
		return proxyMeshes[0];
	}
	/**
	* Recomputes the shared SH-atlas state ({@link _useShMrtAtlas}, {@link _shMrtAtlasTextureCount},
	* {@link _streamingShDegree}) from the currently-live (non-tombstoned) streaming parts. Call before an atlas
	* rebuild that follows a removal so a stale SH degree/count from a removed part can't keep the SH atlas active
	* (and SH_DEGREE high) with nothing refilling the SH texels.
	*/
	_refreshStreamingShState() {
		let count = 0;
		let degree = 0;
		let needsRot = false;
		for (const state of this._streamingStates) {
			if (this._tombstonedPartIndices.has(state.partIndex)) continue;
			if (state.shTextureCount > count) count = state.shTextureCount;
			if (state.shDegree > degree) degree = state.shDegree;
			if (state.needsRotationScale) needsRot = true;
		}
		this._shMrtAtlasTextureCount = count;
		this._useShMrtAtlas = count > 0;
		this._streamingShDegree = degree;
		this._useRotMrtAtlas = needsRot;
	}
	/**
	* Tombstones a part of a streaming compound: excludes it from the render union permanently and hides its
	* proxy, leaving its atlas rows idle. Used instead of the compacting {@link removePart} rebuild whenever a
	* streaming part is reserved — a streamed region has no retained CPU source and decodes at a FIXED base
	* offset, so the rebuild can neither reconstruct it nor shift any part without desynchronizing the streaming
	* engine. Every other part keeps its exact offset (no shift), so resident streams keep decoding at their base.
	* The empty `[]` override survives future add-driven rebuilds, so the region stays invisible even though its
	* texels get rebuilt; memory is only reclaimed by disposing/recreating the whole compound.
	* @param index the part index to tombstone
	*/
	_tombstonePart(index) {
		this.onPartRemovedObservable.notifyObservers(index);
		const proxy = this._partProxies[index];
		if (proxy) {
			proxy.setEnabled(false);
			proxy.visibility = 0;
		}
		this._partVisibility[index] = 0;
		const removedState = this._streamingStates.find((s) => s.partIndex === index);
		if (removedState) removedState.removed = true;
		this._partSplatRanges[index] = [];
		this._tombstonedPartIndices.add(index);
		this._refreshPartRangeUnion();
		this._updateBoundingInfoFromProxies();
	}
	/**
	* Tears the compound down to an empty state so a subsequent {@link _addPartsInternal} recreates fresh GPU
	* textures. Shared by {@link removePart} (compacting rebuild) and {@link compactAtlas}. Does NOT dispose the
	* part proxies — callers dispose only the proxies being removed and reuse the survivors' proxy objects.
	* @internal
	*/
	_resetForRebuild() {
		if (this._worker) {
			this._worker.terminate();
			this._worker = null;
		}
		this._markGpuSourceDirty();
		if (this._mrtAtlas) {
			this._mrtAtlas.dispose();
			this._mrtAtlas = null;
			this._covariancesATexture = this._covariancesBTexture = this._centersTexture = this._colorsTexture = null;
		} else {
			this._covariancesATexture?.dispose();
			this._covariancesBTexture?.dispose();
			this._centersTexture?.dispose();
			this._colorsTexture?.dispose();
			this._covariancesATexture = null;
			this._covariancesBTexture = null;
			this._centersTexture = null;
			this._colorsTexture = null;
		}
		if (this._rotMrtAtlas) {
			this._rotMrtAtlas.dispose();
			this._rotMrtAtlas = null;
		} else {
			this._rotationsATexture?.dispose();
			this._rotationsBTexture?.dispose();
			this._rotationScaleTexture?.dispose();
		}
		this._rotationsATexture = null;
		this._rotationsBTexture = null;
		this._rotationScaleTexture = null;
		if (this._shMrtAtlas) {
			for (const mrt of this._shMrtAtlas) mrt.dispose();
			this._shMrtAtlas = null;
			this._shTextures = null;
		} else if (this._shTextures) {
			for (const t of this._shTextures) t.dispose();
			this._shTextures = null;
		}
		if (this._partIndicesTexture) {
			this._partIndicesTexture.dispose();
			this._partIndicesTexture = null;
		}
		this._vertexCount = 0;
		this._splatPositions = null;
		this._partIndices = null;
		this._partMatrices = [];
		this._partVisibility = [];
		this._cachedBoundingMin = null;
		this._cachedBoundingMax = null;
		this._part0LocalMin = null;
		this._part0LocalMax = null;
		this._splatsData = null;
		this._shData = null;
		this._shDegree = 0;
		this._partProxies = [];
		this._partSplatRanges = [];
	}
	/**
	* Reclaims the atlas rows of parts removed (tombstoned) while a streaming part was resident. `removePart`
	* on a streaming compound only tombstones — it excludes the part from the render union and hides its proxy,
	* but leaves its rows allocated, since compacting them would relocate the still-resident streaming regions.
	* This method performs that compaction: it rebuilds the shared atlas from the LIVE parts at new, contiguous
	* (row-aligned for streaming) offsets, physically relocating each surviving streaming region's GPU texels,
	* CPU sort positions, and decode/render base offset, and drops the tombstoned rows — shrinking the atlas.
	*
	* Call it after removing one or more models to actually free the GPU/CPU memory (e.g. on idle, or once a
	* batch of removals settles). No-op when nothing is tombstoned. Safe while streams are actively decoding:
	* each surviving region is backed up before the old atlas is disposed and restored at its new base after.
	*/
	compactAtlas() {
		if (this._tombstonedPartIndices.size === 0) return;
		const atlasWidth = this._getTextureSize(1).x;
		const specs = [];
		let cumOffset = 0;
		for (let i = 0; i < this._partProxies.length; i++) {
			const proxy = this._partProxies[i];
			if (!proxy || this._tombstonedPartIndices.has(i)) continue;
			const state = this._streamingStates.find((s) => s.proxy === proxy) ?? null;
			const worldMatrix = proxy.getWorldMatrix().clone();
			const visibility = this._partVisibility[i] ?? 1;
			if (state) {
				const alignedBase = Math.ceil(cumOffset / atlasWidth) * atlasWidth;
				const frontPad = alignedBase - cumOffset;
				const regionSplats = frontPad + state.capacity;
				const source = {
					name: proxy.name,
					_vertexCount: regionSplats,
					_splatsData: null,
					_shData: null,
					_shDegree: 0,
					isCompound: false,
					getWorldMatrix: () => worldMatrix,
					getBoundingInfo: () => new BoundingInfo(Vector3.ZeroReadOnly, Vector3.ZeroReadOnly),
					dispose: () => {},
					_isReservedEmpty: true
				};
				specs.push({
					oldProxy: proxy,
					source,
					worldMatrix,
					visibility,
					state,
					newBase: alignedBase,
					frontPad
				});
				cumOffset += regionSplats;
			} else {
				const source = this._createRetainedPartSource(proxy);
				if (!source || !source._splatsData) throw new Error(`compactAtlas: the retained source data for static part "${proxy.name}" is not available.`);
				specs.push({
					oldProxy: proxy,
					source,
					worldMatrix,
					visibility,
					state: null,
					newBase: 0,
					frontPad: 0
				});
				cumOffset += source._vertexCount;
			}
		}
		if (this._mrtAtlas) this._onBeforeAtlasRebuildObservable.notifyObservers(this._mrtAtlas);
		for (const i of this._tombstonedPartIndices) this._partProxies[i]?.dispose();
		this._resetForRebuild();
		if (specs.length === 0) {
			this._streamingStates.length = 0;
			this._hasStreamingPart = false;
			this._tombstonedPartIndices.clear();
			this._refreshStreamingShState();
			this._useMrtAtlas = false;
			this._useRGBACovariants = !this.getEngine().isWebGPU && this.getEngine().version === 1;
			this.setEnabled(false);
			this.onPartCountChangedObservable.notifyObservers(0);
			return;
		}
		this._refreshStreamingShState();
		this._rebuilding = true;
		this._canPostToWorker = false;
		try {
			const { proxyMeshes: newProxies } = this._addPartsInternal(specs.map((s) => s.source), false);
			for (let i = 0; i < specs.length; i++) {
				const spec = specs[i];
				const newProxy = newProxies[i];
				const newPartIndex = newProxy.partIndex;
				this.setWorldMatrixForPart(newPartIndex, spec.worldMatrix);
				this.setPartVisibility(newPartIndex, spec.visibility);
				const quaternion = new Quaternion();
				spec.worldMatrix.decompose(newProxy.scaling, quaternion, newProxy.position);
				newProxy.rotationQuaternion = quaternion;
				newProxy.computeWorldMatrix(true);
				spec.oldProxy.updatePartIndex(newPartIndex);
				spec.oldProxy.updatePartMetadata(newProxy._vertexCount, newProxy._splatsDataOffset, newProxy._shDataOffset);
				this._partProxies[newPartIndex] = spec.oldProxy;
				newProxy.dispose();
				if (spec.state) {
					spec.state.partIndex = newPartIndex;
					spec.state.base = newProxy._splatsDataOffset + spec.frontPad;
					this._partSplatRanges[newPartIndex] = spec.state.localRanges ? spec.state.localRanges.map((r) => ({
						offset: spec.state.base + r.offset,
						count: r.count
					})) : null;
				} else this._partSplatRanges[newPartIndex] = null;
			}
			if (this._mrtAtlas) this._onAfterAtlasRebuildObservable.notifyObservers(this._mrtAtlas);
			this._streamingStates = specs.filter((s) => s.state).map((s) => s.state);
			this._hasStreamingPart = this._streamingStates.length > 0;
			this._tombstonedPartIndices.clear();
			this._updateBoundingInfoFromProxies();
			this._rebuilding = false;
			this._canPostToWorker = true;
			this._refreshPartRangeUnion();
			this._notifyWorkerNewData();
			this._worker?.postMessage({
				command: GaussianSplattingSortWorkerCommand.PART_MATRICES,
				partMatrices: this._partMatrices.map((matrix) => new Float32Array(matrix.m))
			});
			this._markGpuPartMatricesDirty();
			this._postToWorker(true);
			this.onPartCountChangedObservable.notifyObservers(this.partCount);
		} catch (e) {
			this._rebuilding = false;
			this._canPostToWorker = true;
			throw e;
		}
	}
	/**
	* Remove a part from this compound mesh.
	* The remaining parts are rebuilt directly from the compound mesh's retained source buffers.
	* The current mesh is reset to a plain (single-part) state and then each remaining source is
	* re-added via addParts.
	* When a streaming part is reserved the part is tombstoned instead of compacted (see {@link _tombstonePart}).
	* @param index - The index of the part to remove
	* @deprecated Use {@link GaussianSplattingCompoundMesh.removePart} instead.
	*/
	removePart(index) {
		if (index < 0 || index >= this.partCount) throw new Error(`Part index ${index} is out of range [0, ${this.partCount})`);
		if (this._hasStreamingPart) {
			this._tombstonePart(index);
			return;
		}
		const survivors = [];
		for (let proxyIndex = 0; proxyIndex < this._partProxies.length; proxyIndex++) {
			const proxy = this._partProxies[proxyIndex];
			if (!proxy || proxyIndex === index) continue;
			const source = this._createRetainedPartSource(proxy);
			if (!source) throw new Error(`Cannot remove part: the retained compound source data is not available for part "${proxy.name}".`);
			survivors.push({
				proxyMesh: proxy,
				source,
				oldIndex: proxyIndex,
				worldMatrix: proxy.getWorldMatrix().clone(),
				visibility: this._partVisibility[proxyIndex] ?? 1
			});
		}
		survivors.sort((a, b) => a.oldIndex - b.oldIndex);
		for (const { proxyMesh, source } of survivors) {
			if (!source._splatsData) throw new Error(`Cannot remove part: the source data for part "${proxyMesh.name}" is not available.`);
			if (source._shDegree > 0 && !source._shData) throw new Error(`Cannot remove part: the SH data for part "${proxyMesh.name}" is not available.`);
		}
		this.onPartRemovedObservable.notifyObservers(index);
		this._partProxies[index]?.dispose();
		this._resetForRebuild();
		if (survivors.length === 0) {
			this.setEnabled(false);
			this.onPartCountChangedObservable.notifyObservers(0);
			return;
		}
		this._rebuilding = true;
		this._canPostToWorker = false;
		try {
			const sources = survivors.map((s) => s.source);
			const { proxyMeshes: newProxies } = this._addPartsInternal(sources, false);
			for (let i = 0; i < survivors.length; i++) {
				const oldProxy = survivors[i].proxyMesh;
				const newProxy = newProxies[i];
				const newPartIndex = newProxy.partIndex;
				this.setWorldMatrixForPart(newPartIndex, survivors[i].worldMatrix);
				this.setPartVisibility(newPartIndex, survivors[i].visibility);
				const quaternion = new Quaternion();
				survivors[i].worldMatrix.decompose(newProxy.scaling, quaternion, newProxy.position);
				newProxy.rotationQuaternion = quaternion;
				newProxy.computeWorldMatrix(true);
				oldProxy.updatePartIndex(newPartIndex);
				oldProxy.updatePartMetadata(newProxy._vertexCount, newProxy._splatsDataOffset, newProxy._shDataOffset);
				this._partProxies[newPartIndex] = oldProxy;
				newProxy.dispose();
			}
			this._rebuilding = false;
			this._worker?.postMessage({
				command: GaussianSplattingSortWorkerCommand.PART_MATRICES,
				partMatrices: this._partMatrices.map((matrix) => new Float32Array(matrix.m))
			});
			this._markGpuPartMatricesDirty();
			this._canPostToWorker = true;
			this._postToWorker(true);
		} catch (e) {
			this._rebuilding = false;
			this._canPostToWorker = true;
			throw e;
		}
	}
	/**
	* Reserves a contiguous region of `capacity` splats in the compound as a new part for dynamic (streamed)
	* content. Unlike {@link addPart}, no source data is copied: the region is created as invisible padding
	* (zeroed) for a streaming engine to populate over time via the returned handle. The reserved part
	* participates in the compound's single shared depth sort and draw exactly like a static part — it has a
	* `partIndex`, a per-part world matrix (via its proxy), and a per-part visibility — so streamed splats are
	* sorted and rendered together in one pass with the static parts.
	*
	* Add the streaming part LAST (after all static parts). The returned handle drives which of the region's
	* splats render (LOD) and writes their data.
	* @param capacity number of splats to reserve
	* @param worldMatrix initial world matrix for the region's proxy (e.g. carrying a source's up-axis
	*   convention); defaults to identity
	* @param name name for the region's proxy mesh
	* @param shTextureCount number of packed-u32 higher-order SH textures to allocate as a shared render-target SH
	*   atlas the streaming engine bakes into (`ceil(coeffs*3/16)` for the stream's max SH degree); 0 = no SH
	* @param shDegree SH degree of the streamed content (drives the compound's `SH_DEGREE`); ignored when
	*   `shTextureCount` is 0. The compound keeps the MAX SH degree across its parts.
	* @param needsRotationScale when true, converts the compound's rotation/scale textures to a shared render-target
	*   half-float atlas the streaming engine decodes into, so the streamed splats participate in voxel-IBL shadows.
	* @returns a handle used to populate and control the reserved region
	*/
	reserveStreamingPart(capacity, worldMatrix = Matrix.Identity(), name = this.name + "_streamingPart", shTextureCount = 0, shDegree = 0, needsRotationScale = false) {
		if (!Number.isSafeInteger(capacity) || capacity < 1) throw new Error("reserveStreamingPart: capacity must be a positive integer");
		const maxSupportedShDegree = 4;
		if (!Number.isSafeInteger(shDegree) || shDegree < 0 || shDegree > maxSupportedShDegree) throw new Error(`reserveStreamingPart: shDegree must be an integer in [0, ${maxSupportedShDegree}]`);
		if (!Number.isSafeInteger(shTextureCount) || shTextureCount < 0) throw new Error("reserveStreamingPart: shTextureCount must be a non-negative integer");
		if (shDegree > 0 !== shTextureCount > 0) throw new Error("reserveStreamingPart: shDegree and shTextureCount must both be positive (SH) or both zero (no SH)");
		if (shDegree > 0) {
			const expectedShTextureCount = Math.ceil(((shDegree + 1) * (shDegree + 1) - 1) * 3 / _GaussianSplattingBytesPerShTexel);
			if (shTextureCount !== expectedShTextureCount) throw new Error(`reserveStreamingPart: shTextureCount ${shTextureCount} does not match shDegree ${shDegree} (expected ${expectedShTextureCount})`);
		}
		const maxTextureSize = this._scene.getEngine().getCaps().maxTextureSize;
		const maxCapacity = maxTextureSize * maxTextureSize;
		const atlasWidth = this._getTextureSize(1).x;
		const startOffset = this._vertexCount;
		const alignedBase = Math.ceil(startOffset / atlasWidth) * atlasWidth;
		const frontPad = alignedBase - startOffset;
		const alignedCapacity = Math.ceil(capacity / atlasWidth) * atlasWidth;
		const regionSplats = frontPad + alignedCapacity;
		const projectedSplats = startOffset + regionSplats;
		if (projectedSplats + 1 > maxCapacity) throw new Error(`reserveStreamingPart: capacity ${capacity} would grow the atlas to ${projectedSplats} splats (plus a sentinel), exceeding the maximum atlas capacity ${maxCapacity}`);
		this._useMrtAtlas = true;
		this._useRGBACovariants = true;
		this._switchToWorkerSort();
		if (shTextureCount > 0 && shDegree > 0) {
			this._useShMrtAtlas = true;
			this._shMrtAtlasTextureCount = Math.max(this._shMrtAtlasTextureCount, shTextureCount);
			this._streamingShDegree = Math.max(this._streamingShDegree, shDegree);
		}
		if (needsRotationScale) {
			this._useRotMrtAtlas = true;
			this._needsRotationScaleTextures = true;
		}
		const boundsMin = new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		const boundsMax = new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		const reservedSource = {
			name,
			_vertexCount: regionSplats,
			_splatsData: null,
			_shData: null,
			_shDegree: 0,
			isCompound: false,
			getWorldMatrix: () => worldMatrix,
			getBoundingInfo: () => new BoundingInfo(Vector3.ZeroReadOnly, Vector3.ZeroReadOnly),
			dispose: () => {},
			_isReservedEmpty: true
		};
		const { proxyMeshes, assignedPartIndices } = this._addPartsInternal([reservedSource], false);
		const proxy = proxyMeshes[0];
		const state = {
			proxy,
			base: alignedBase,
			partIndex: assignedPartIndices[0],
			capacity: alignedCapacity,
			boundsMin,
			boundsMax,
			localRanges: null,
			shTextureCount: shTextureCount > 0 && shDegree > 0 ? shTextureCount : 0,
			shDegree: shTextureCount > 0 && shDegree > 0 ? shDegree : 0,
			needsRotationScale,
			removed: false
		};
		this._streamingStates.push(state);
		capacity = alignedCapacity;
		const compound = this;
		const applyBounds = () => {
			if (boundsMin.x <= boundsMax.x) {
				proxy.setBoundingInfo(new BoundingInfo(boundsMin.clone(), boundsMax.clone()));
				compound._updateBoundingInfoFromProxies();
			}
		};
		const assertLive = (method) => {
			if (state.removed) throw new Error(`${method}: this streaming part has been removed`);
		};
		const assertLocalRange = (method, offset, count) => {
			if (!Number.isInteger(offset) || !Number.isInteger(count) || offset < 0 || count < 0 || offset + count > state.capacity) throw new Error(`${method}: local range [${offset}, ${offset + count}) is outside the reserved region [0, ${state.capacity})`);
		};
		const handle = {
			proxy,
			capacity,
			get partIndex() {
				return state.partIndex;
			},
			get base() {
				return state.base;
			},
			get centersTexture() {
				return compound.centersTexture;
			},
			get covariancesATexture() {
				return compound.covariancesATexture;
			},
			get covariancesBTexture() {
				return compound.covariancesBTexture;
			},
			get colorsTexture() {
				return compound.colorsTexture;
			},
			get splatPositions() {
				return compound._splatPositions;
			},
			get mrtAtlas() {
				return compound._mrtAtlas;
			},
			get shMrtAtlas() {
				return compound._shMrtAtlas;
			},
			get rotMrtAtlas() {
				return compound._rotMrtAtlas;
			},
			get atlasWidth() {
				return compound._getTextureSize(compound._vertexCount).x;
			},
			get isDepthSortSettled() {
				return compound._isDepthSortSettled;
			},
			setActiveRanges: (localRanges) => {
				assertLive("setActiveRanges");
				if (localRanges) for (const r of localRanges) assertLocalRange("setActiveRanges", r.offset, r.count);
				state.localRanges = localRanges ? localRanges.map((r) => ({
					offset: r.offset,
					count: r.count
				})) : null;
				const globalRanges = localRanges ? localRanges.map((r) => ({
					offset: state.base + r.offset,
					count: r.count
				})) : null;
				compound.setPartSplatRanges(state.partIndex, globalRanges);
			},
			writeSplats: (localOffset, count, splatsData) => {
				assertLive("writeSplats");
				assertLocalRange("writeSplats", localOffset, count);
				compound._writeStreamingSplats(state.base + localOffset, count, splatsData, boundsMin, boundsMax);
				applyBounds();
			},
			postPositionsRange: (localOffset, count) => {
				assertLive("postPositionsRange");
				assertLocalRange("postPositionsRange", localOffset, count);
				compound._postWorkerPositionsRange(state.base + localOffset, count);
			},
			expandBounds: (min, max) => {
				assertLive("expandBounds");
				boundsMin.minimizeInPlace(min);
				boundsMax.maximizeInPlace(max);
				applyBounds();
			},
			notifyDataChanged: () => {
				assertLive("notifyDataChanged");
				compound._notifyWorkerNewData();
			},
			onBeforeAtlasRebuild: (callback) => {
				const observer = compound._onBeforeAtlasRebuildObservable.add(callback);
				return () => compound._onBeforeAtlasRebuildObservable.remove(observer);
			},
			onAfterAtlasRebuild: (callback) => {
				const observer = compound._onAfterAtlasRebuildObservable.add(callback);
				return () => compound._onAfterAtlasRebuildObservable.remove(observer);
			}
		};
		this._hasStreamingPart = true;
		return handle;
	}
	/**
	* Serialize current GaussianSplattingMesh
	* @param serializationObject defines the object which will receive the serialization data
	* @param encoding the encoding of binary data, defaults to base64 for json serialize,
	* kept for future internal use like cloning where base64 encoding wastes cycles and memory
	* @returns the serialized object
	*/
	serialize(serializationObject = {}, encoding = "base64") {
		serializationObject = super.serialize(serializationObject);
		serializationObject.subMeshes = [];
		serializationObject.geometryUniqueId = void 0;
		serializationObject.geometryId = void 0;
		serializationObject.materialUniqueId = void 0;
		serializationObject.materialId = void 0;
		serializationObject.instances = [];
		serializationObject.actions = void 0;
		serializationObject.type = this.getClassName();
		serializationObject.keepInRam = this._keepInRam;
		serializationObject.disableDepthSort = this._disableDepthSort;
		serializationObject.useGpuSort = this.useGpuSort;
		serializationObject.viewUpdateThreshold = this.viewUpdateThreshold;
		serializationObject._flipY = this._flipY;
		serializationObject.pointSplattingScale = this._pointScale;
		serializationObject.pointSplattingRenderScale = this._pointRenderScale;
		serializationObject.pointSplattingOcclusionCulling = this._pointOcclusionCulling;
		serializationObject.pointSplattingRenderMode = this.pointSplattingRenderMode;
		serializationObject.pointSplattingDepthRenderMode = this.pointSplattingDepthRenderMode;
		if (this._splatsData) serializationObject.splatsData = encoding === "base64" ? EncodeArrayBufferToBase64(this._splatsData) : this._splatsData;
		if (this._shData) {
			serializationObject.shData = encoding === "base64" ? this._shData.map(EncodeArrayBufferToBase64) : this._shData;
			serializationObject.shDegree = this._shDegree;
		}
		if (this._partIndices) {
			const compressedIndices = CompressPartIndices(this._partIndices.subarray(0, this._vertexCount));
			serializationObject.partIndices = encoding === "base64" ? EncodeArrayBufferToBase64(compressedIndices) : compressedIndices;
		}
		if (this._partProxies.length) serializationObject.partProxies = this._partProxies.filter((proxy) => !!proxy).map((proxy) => proxy.serialize());
		return serializationObject;
	}
	/**
	* Internal helper to parses a serialized GaussianSplattingMesh or GaussianSplattingCompoundMesh
	* @param parsedMesh the serialized mesh
	* @param scene the scene to create the GaussianSplattingMesh or GaussianSplattingCompoundMesh in
	* @param ctor the constructor of the mesh to create
	* @returns the created GaussianSplattingMesh
	* @internal
	*/
	static _ParseInternal(parsedMesh, scene, ctor) {
		const mesh = new ctor(parsedMesh.name, null, scene, parsedMesh.keepInRam);
		mesh.disableDepthSort = parsedMesh.disableDepthSort ?? false;
		mesh.useGpuSort = parsedMesh.useGpuSort ?? null;
		mesh.viewUpdateThreshold = parsedMesh.viewUpdateThreshold ?? GaussianSplattingMeshBase._DefaultViewUpdateThreshold;
		let splatsData = parsedMesh.splatsData;
		if (typeof splatsData === "string") splatsData = DecodeBase64ToBinary(splatsData);
		const shData = parsedMesh.shData;
		let parsedShData;
		if (Array.isArray(shData) && shData.length) {
			const newData = [];
			for (let i = 0, length = shData.length; i < length; i++) {
				const data = shData[i];
				if (typeof data === "string") newData[i] = new Uint8Array(DecodeBase64ToBinary(data));
				else newData[i] = data;
			}
			parsedShData = newData;
		}
		let partIndices = parsedMesh.partIndices;
		let parsedPartIndices;
		if (typeof partIndices === "string") partIndices = new Uint32Array(DecodeBase64ToBinary(partIndices));
		if (partIndices) parsedPartIndices = ParsePartIndices(partIndices);
		if (splatsData) {
			const flipY = parsedMesh._flipY ?? false;
			mesh.updateData(splatsData, parsedShData, { flipY }, parsedPartIndices, parsedMesh.shDegree);
		}
		if (parsedMesh.pointSplattingScale !== void 0) mesh.pointSplattingScale = parsedMesh.pointSplattingScale;
		if (parsedMesh.pointSplattingRenderScale !== void 0) mesh.pointSplattingRenderScale = parsedMesh.pointSplattingRenderScale;
		if (parsedMesh.pointSplattingOcclusionCulling !== void 0) mesh.pointSplattingOcclusionCulling = parsedMesh.pointSplattingOcclusionCulling;
		if (parsedMesh.pointSplattingRenderMode) mesh.pointSplattingRenderMode = true;
		if (parsedMesh.pointSplattingDepthRenderMode) mesh.pointSplattingDepthRenderMode = true;
		if (parsedMesh.partProxies) for (const serializedPart of parsedMesh.partProxies) {
			const part = Object.assign({}, serializedPart);
			part.compoundSplatMesh = mesh;
			const proxyMesh = Mesh.Parse(part, scene, "");
			const newPartIndex = proxyMesh.partIndex;
			mesh._partProxies[newPartIndex] = proxyMesh;
			mesh.setWorldMatrixForPart(newPartIndex, proxyMesh.getWorldMatrix());
			mesh.setPartVisibility(newPartIndex, proxyMesh.isEnabled() ? proxyMesh.visibility : 0);
		}
		return mesh;
	}
	/**
	* Parses a serialized GaussianSplattingMesh
	* @param parsedMesh the serialized mesh
	* @param scene the scene to create the GaussianSplattingMesh in
	* @returns the created GaussianSplattingMesh
	*/
	static Parse(parsedMesh, scene) {
		return GaussianSplattingMesh._ParseInternal(parsedMesh, scene, GaussianSplattingMesh);
	}
};
var _Registered = false;
/**
* Register side effects for gaussianSplattingMesh.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterGaussianSplattingMesh() {
	if (_Registered) return;
	_Registered = true;
	Mesh._GaussianSplattingMeshParser = GaussianSplattingMesh.Parse;
}
//#endregion
export { AllocateShBuffers as a, ComputeShader as c, GetGaussianSplattingMaxPartCount as d, GetPartIndexVaryingDeclaration as f, RegisterGaussianSplattingPartProxyMesh as i, Scalar as l, RegisterGaussianSplattingMesh as n, RegisterEnginesWebGPUExtensionsEngineComputeShader as o, _SetGaussianPointSplattingControllerFactory as r, StorageBuffer as s, GaussianSplattingMesh as t, GaussianSplattingMaterial as u };
