import { o as Vector3 } from "./math.vector.pure-DS8aX5Sb.js";
import { t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { n as Texture } from "./texture.pure-DP8fIk2b.js";
import { t as Light } from "./light-B0wfD6-M.js";
import { n as SpotLight } from "./spotLight.pure-CgRET6d8.js";
import { ArrayItem, GLTFLoader } from "./glTFLoader.pure-xre6irC6.js";
//#region node_modules/@babylonjs/loaders/glTF/2.0/Extensions/EXT_lights_ies.pure.js
var NAME = "EXT_lights_ies";
/**
* [Specification](https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Vendor/EXT_lights_ies)
*/
var EXT_lights_ies = class {
	/**
	* @internal
	*/
	constructor(loader) {
		/**
		* The name of this extension.
		*/
		this.name = NAME;
		this._loader = loader;
		this.enabled = this._loader.isExtensionUsed(NAME);
	}
	/** @internal */
	dispose() {
		this._loader = null;
		delete this._lights;
	}
	/** @internal */
	onLoading() {
		const extensions = this._loader.gltf.extensions;
		if (extensions && extensions[this.name]) {
			const extension = extensions[this.name];
			this._lights = extension.lights;
			ArrayItem.Assign(this._lights);
		}
	}
	/**
	* @internal
	*/
	loadNodeAsync(context, node, assign) {
		return GLTFLoader.LoadExtensionAsync(context, node, this.name, async (extensionContext, extension) => {
			this._loader._allMaterialsDirtyRequired = true;
			let babylonSpotLight;
			let light;
			const transformNode = await this._loader.loadNodeAsync(context, node, (babylonMesh) => {
				light = ArrayItem.Get(extensionContext, this._lights, extension.light);
				const name = light.name || babylonMesh.name;
				babylonSpotLight = this._loader.babylonScene._executeWithBlockedEntityCollection(!!this._loader._assetContainer, () => new SpotLight(name, Vector3.Zero(), Vector3.Backward(), 0, 1, this._loader.babylonScene));
				babylonSpotLight.angle = Math.PI / 2;
				babylonSpotLight.innerAngle = 0;
				babylonSpotLight._parentContainer = this._loader._assetContainer;
				light._babylonLight = babylonSpotLight;
				babylonSpotLight.falloffType = Light.FALLOFF_GLTF;
				babylonSpotLight.diffuse = extension.color ? Color3.FromArray(extension.color) : Color3.White();
				babylonSpotLight.intensity = extension.multiplier || 1;
				babylonSpotLight.range = Number.MAX_VALUE;
				babylonSpotLight.parent = babylonMesh;
				this._loader._babylonLights.push(babylonSpotLight);
				GLTFLoader.AddPointerMetadata(babylonSpotLight, extensionContext);
				assign(babylonMesh);
			});
			let bufferData;
			if (light.uri) bufferData = await this._loader.loadUriAsync(context, light, light.uri);
			else {
				const bufferView = ArrayItem.Get(`${context}/bufferView`, this._loader.gltf.bufferViews, light.bufferView);
				bufferData = await this._loader.loadBufferViewAsync(`/bufferViews/${bufferView.index}`, bufferView);
			}
			babylonSpotLight.iesProfileTexture = new Texture(babylonSpotLight.name + "_iesProfile", this._loader.babylonScene, true, false, void 0, null, null, bufferData, true, void 0, void 0, void 0, void 0, ".ies");
			return transformNode;
		});
	}
};
//#endregion
export { EXT_lights_ies };
