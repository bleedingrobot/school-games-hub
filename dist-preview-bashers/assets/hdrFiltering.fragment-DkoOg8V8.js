import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { t as helperFunctions } from "./helperFunctions-Bojo2sy1.js";
import { t as pbrBRDFFunctions } from "./pbrBRDFFunctions-ORIauv0c.js";
import { n as importanceSampling, t as hdrFilteringFunctions } from "./hdrFilteringFunctions-B7mEQi01.js";
//#region node_modules/@babylonjs/core/Shaders/hdrFiltering.fragment.js
var name = "hdrFilteringPixelShader";
var shader = `#include<helperFunctions>
#include<importanceSampling>
#include<pbrBRDFFunctions>
#include<hdrFilteringFunctions>
uniform float alphaG;uniform samplerCube inputTexture;uniform vec2 vFilteringInfo;uniform float hdrScale;varying vec3 direction;void main() {vec3 color=radiance(alphaG,inputTexture,direction,vFilteringInfo);gl_FragColor=vec4(color*hdrScale,1.0);}`;
if (!ShaderStore.ShadersStore[name]) ShaderStore.ShadersStore[name] = shader;
var includes = [
	helperFunctions,
	importanceSampling,
	pbrBRDFFunctions,
	hdrFilteringFunctions
];
for (const inc of includes) if (!ShaderStore.IncludesShadersStore[inc.name]) ShaderStore.IncludesShadersStore[inc.name] = inc.shader;
/** @internal */
var hdrFilteringPixelShader = {
	name,
	shader
};
//#endregion
export { hdrFilteringPixelShader };
