import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
//#region node_modules/@babylonjs/core/ShadersWGSL/ShadersInclude/shadowMapFragmentSoftTransparentShadow.js
var name = "shadowMapFragmentSoftTransparentShadow";
var shader = `#if SM_SOFTTRANSPARENTSHADOW==1
if ((bayerDither8(floor(((fragmentInputs.position.xy)%(8.0)))))/64.0>=uniforms.softTransparentShadowSM.x*alpha) {discard;}
#endif
`;
if (!ShaderStore.IncludesShadersStoreWGSL[name]) ShaderStore.IncludesShadersStoreWGSL[name] = shader;
/** @internal */
var shadowMapFragmentSoftTransparentShadowWGSL = {
	name,
	shader
};
//#endregion
export { shadowMapFragmentSoftTransparentShadowWGSL };
