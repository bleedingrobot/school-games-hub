// Small helpers so each weather shader is one GLSL string with its uniforms declared from one list (WebGL2 only: Games Hub).
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { ShaderStore } from "@babylonjs/core/Engines/shaderStore";
import type { Scene } from "@babylonjs/core/scene";

export interface ShaderSource {
  vertex: { glsl: string };
  fragment: { glsl: string };
}

export interface ShaderOptions {
  attributes?: string[];
  uniforms: string[];
  samplers?: string[];
  blend?: boolean;
}

export function shaderMaterial(scene: Scene, name: string, source: ShaderSource, options: ShaderOptions) {
  ShaderStore.ShadersStore[`${name}VertexShader`] = source.vertex.glsl;
  ShaderStore.ShadersStore[`${name}FragmentShader`] = source.fragment.glsl;
  return new ShaderMaterial(name, scene, { vertex: name, fragment: name }, {
    attributes: options.attributes ?? ["position"],
    uniforms: options.uniforms,
    samplers: options.samplers ?? [],
    needAlphaBlending: options.blend ?? false,
  });
}

/** Uniform declarations from one list: `["time: f", "tw0: v4"]`. */
export function declare(list: string[]) {
  const glsl: Record<string, string> = { f: "float", v2: "vec2", v3: "vec3", v4: "vec4", m4: "mat4" };
  const parts = list.map((entry) => entry.split(":").map((s) => s.trim()) as [string, string]);
  return {
    names: parts.map(([name]) => name),
    glsl: parts.map(([name, type]) => `uniform ${glsl[type]} ${name};`).join("\n"),
  };
}

export const textures = (names: string[]) => ({ glsl: names.map((n) => `uniform sampler2D ${n};`).join("\n") });
