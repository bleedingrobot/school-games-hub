import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { t as helperFunctions } from "./helperFunctions-Bojo2sy1.js";
//#region node_modules/@babylonjs/core/Shaders/rgbdEncode.fragment.js
var name = "rgbdEncodePixelShader";
var shader = `varying vec2 vUV;uniform sampler2D textureSampler;
#include<helperFunctions>
#define CUSTOM_FRAGMENT_DEFINITIONS
void main(void) 
{gl_FragColor=toRGBD(texture2D(textureSampler,vUV).rgb);}`;
if (!ShaderStore.ShadersStore[name]) ShaderStore.ShadersStore[name] = shader;
var includes = [helperFunctions];
for (const inc of includes) if (!ShaderStore.IncludesShadersStore[inc.name]) ShaderStore.IncludesShadersStore[inc.name] = inc.shader;
/** @internal */
var rgbdEncodePixelShader = {
	name,
	shader
};
//#endregion
export { rgbdEncodePixelShader };
