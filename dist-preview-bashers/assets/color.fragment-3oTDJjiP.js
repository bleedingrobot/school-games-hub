import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { n as clipPlaneFragmentDeclaration, t as clipPlaneFragment } from "./clipPlaneFragment-DhYf7ov_.js";
import { n as fogFragmentDeclaration, t as fogFragment } from "./fogFragment-DDa2lH32.js";
//#region node_modules/@babylonjs/core/Shaders/color.fragment.js
var name = "colorPixelShader";
var shader = `#if defined(VERTEXCOLOR) || defined(INSTANCESCOLOR) && defined(INSTANCES)
#define VERTEXCOLOR
varying vec4 vColor;
#else
uniform vec4 color;
#endif
#include<clipPlaneFragmentDeclaration>
#include<fogFragmentDeclaration>
#define CUSTOM_FRAGMENT_DEFINITIONS
void main(void) {
#define CUSTOM_FRAGMENT_MAIN_BEGIN
#include<clipPlaneFragment>
#if defined(VERTEXCOLOR) || defined(INSTANCESCOLOR) && defined(INSTANCES)
gl_FragColor=vColor;
#else
gl_FragColor=color;
#endif
#include<fogFragment>(color,gl_FragColor)
#define CUSTOM_FRAGMENT_MAIN_END
}`;
if (!ShaderStore.ShadersStore[name]) ShaderStore.ShadersStore[name] = shader;
var includes = [
	clipPlaneFragmentDeclaration,
	fogFragmentDeclaration,
	clipPlaneFragment,
	fogFragment
];
for (const inc of includes) if (!ShaderStore.IncludesShadersStore[inc.name]) ShaderStore.IncludesShadersStore[inc.name] = inc.shader;
/** @internal */
var colorPixelShader = {
	name,
	shader
};
//#endregion
export { colorPixelShader };
