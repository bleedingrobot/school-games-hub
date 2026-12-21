import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { t as helperFunctionsWGSL } from "./helperFunctions-BLDBxCr9.js";
import { t as pbrBRDFFunctionsWGSL } from "./pbrBRDFFunctions-DbcETpY_.js";
import { n as importanceSamplingWGSL, t as hdrFilteringFunctionsWGSL } from "./hdrFilteringFunctions-B1rn0k8x.js";
//#region node_modules/@babylonjs/core/ShadersWGSL/hdrFiltering.fragment.js
var name = "hdrFilteringPixelShader";
var shader = `#include<helperFunctions>
#include<importanceSampling>
#include<pbrBRDFFunctions>
#include<hdrFilteringFunctions>
uniform alphaG: f32;var inputTextureSampler: sampler;var inputTexture: texture_cube<f32>;uniform vFilteringInfo: vec2f;uniform hdrScale: f32;varying direction: vec3f;@fragment
fn main(input: FragmentInputs)->FragmentOutputs {var color: vec3f=radiance(uniforms.alphaG,inputTexture,inputTextureSampler,input.direction,uniforms.vFilteringInfo);fragmentOutputs.color= vec4f(color*uniforms.hdrScale,1.0);}`;
if (!ShaderStore.ShadersStoreWGSL[name]) ShaderStore.ShadersStoreWGSL[name] = shader;
var includes = [
	helperFunctionsWGSL,
	importanceSamplingWGSL,
	pbrBRDFFunctionsWGSL,
	hdrFilteringFunctionsWGSL
];
for (const inc of includes) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var hdrFilteringPixelShaderWGSL = {
	name,
	shader
};
//#endregion
export { hdrFilteringPixelShaderWGSL };
