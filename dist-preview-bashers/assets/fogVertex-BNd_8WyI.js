import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
//#region node_modules/@babylonjs/core/ShadersWGSL/ShadersInclude/fogVertexDeclaration.js
var name$1 = "fogVertexDeclaration";
var shader$1 = `#ifdef FOG
varying vFogDistance: vec3f;
#endif
`;
if (!ShaderStore.IncludesShadersStoreWGSL[name$1]) ShaderStore.IncludesShadersStoreWGSL[name$1] = shader$1;
/** @internal */
var fogVertexDeclarationWGSL = {
	name: name$1,
	shader: shader$1
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/ShadersInclude/fogVertex.js
var name = "fogVertex";
var shader = `#ifdef FOG
#ifdef SCENE_UBO
vertexOutputs.vFogDistance=(scene.view*worldPos).xyz;
#else
vertexOutputs.vFogDistance=(uniforms.view*worldPos).xyz;
#endif
#endif
`;
if (!ShaderStore.IncludesShadersStoreWGSL[name]) ShaderStore.IncludesShadersStoreWGSL[name] = shader;
/** @internal */
var fogVertexWGSL = {
	name,
	shader
};
//#endregion
export { fogVertexDeclarationWGSL as n, fogVertexWGSL as t };
