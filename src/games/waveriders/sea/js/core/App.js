import * as THREE from 'three';
import { U, updateFrameUniforms } from './SharedUniforms.js';
import { Quality } from './Quality.js';
import { makeRT, FullScreenPass, PingPong } from '../gfx/FullScreenPass.js';
import { bakeProceduralTextures } from '../gfx/ProceduralTextures.js';
import { OceanFFT } from '../ocean/OceanFFT.js';
import { OceanMesh } from '../ocean/OceanMesh.js';
import { Atmosphere } from '../sky/Atmosphere.js';
import { SkyRenderer } from '../sky/SkyRenderer.js';
import { Clouds } from '../sky/Clouds.js';
import { Lightning } from '../weather/Lightning.js';
import { Waterspout } from '../weather/Waterspout.js';
import { Rain, Spray } from '../weather/Precipitation.js';
import { OCEAN_SAMPLE_GLSL } from '../ocean/OceanSampleGLSL.js';
import { PostFX } from '../post/PostFX.js';

export class App {
  constructor(canvas, onProgress = () => {}, opts = {}) {
    this.canvas = canvas;
    // Game mode: no underwater world is built or rendered. The sea surface,
    // sky, weather and post stack are unchanged; the camera stays above the
    // waves so the submerged view is never needed.
    this.surfaceOnly = !!opts.surfaceOnly;
    this.presetOverride = opts.preset || 'game';
    this.onProgress = onProgress;
    this.time = 0;
    this.frame = 0;
    this.running = false;
    this.paused = false;
    this._lastT = 0;
    this._projNoJitter = new THREE.Matrix4();
  }

  async init() {
    const canvas = this.canvas;
    const renderer = new THREE.WebGLRenderer({
      canvas, antialias: false, alpha: false, stencil: false, depth: true,
      powerPreference: 'high-performance', preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: false,
    });
    renderer.autoClear = false;
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.debug.checkShaderErrors = true;
    this.renderer = renderer;

    const gl = renderer.getContext();
    if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 is required for this demo.');
    const extFloat = gl.getExtension('EXT_color_buffer_float');
    if (!extFloat) throw new Error('EXT_color_buffer_float is required (float render targets).');
    gl.getExtension('OES_texture_float_linear');
    gl.getExtension('EXT_float_blend');

    this.caps = {
      maxTexture: renderer.capabilities.maxTextureSize,
      anisotropy: renderer.capabilities.getMaxAnisotropy(),
      drawBuffers: gl.getParameter(gl.MAX_DRAW_BUFFERS),
      renderer: (() => {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
      })(),
      webgpu: typeof navigator !== 'undefined' && !!navigator.gpu,
    };

    this.quality = new Quality(this.presetOverride);
    this.quality.onDowngrade = (name, scale) => this.setQualityPreset(name, scale);

    this.onProgress('baking procedural textures', 0.08);
    // 4x anisotropy is indistinguishable at gameplay range and measurably cheaper on iGPUs.
    this.textures = await bakeProceduralTextures(renderer, (m) => this.onProgress(m, 0.1), this.surfaceOnly ? 4 : 16);
    U.uFoamTex.value = this.textures.foam;
    U.uRippleTex.value = this.textures.ripple;
    U.uCurlTex.value = this.textures.curl;

    this.onProgress('solving wave spectrum', 0.42);
    this.ocean = new OceanFFT(renderer, { size: this.quality.fftSize });

    this.onProgress('integrating atmosphere', 0.55);
    this.atmosphere = new Atmosphere(renderer);
    this.atmosphere.buildStaticLUTs(true);

    this.onProgress('building sky', 0.62);
    this.sky = new SkyRenderer(renderer, this.atmosphere);

    this.onProgress('seeding cloud volume', 0.66);
    this.clouds = new Clouds(renderer, this.atmosphere, this.textures, this.quality);

    this.onProgress('tessellating ocean', 0.7);
    // Game mode draws the sea as a radial world-space grid (no horizon holes in
    // big seas); ?radial=0 falls back to the projected grid for comparison.
    this.oceanMesh = new OceanMesh(this.ocean, this.atmosphere, this.quality, this.clouds.shared,
      { lite: this.surfaceOnly, radial: true });

    this.lightning = new Lightning();
    this.waterspout = new Waterspout();
    this.waterspout.setLUTs(this.atmosphere);
    this.waterspout.setQuality(this.quality);
    this.onProgress('seeding spray', 0.76);
    this.rain = new Rain(this.quality);
    this.spray = new Spray(this.renderer, this.ocean, this.quality,
      FullScreenPass, makeRT, PingPong, OCEAN_SAMPLE_GLSL);

    this.scene = new THREE.Scene();
    this.scene.add(this.sky.mesh);
    this.scene.add(this.oceanMesh.mesh);
    this.scene.add(this.waterspout.mesh);
    this.scene.add(this.spray.mesh);
    this.scene.add(this.rain.mesh);
    this.scene.add(this.lightning.mesh);

    this.onProgress('setting up camera', 0.8);
    this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.25, 100000);
    this.camera.position.set(0, 14, 60);
    this.focusDistance = 60;

    this.onProgress('compiling post stack', 0.86);
    this._resize(true);
    window.addEventListener('resize', () => this._resize());


    this.onProgress('warming shaders', 0.94);
    this.ocean.update(1 / 60);
    this.atmosphere.update(this.camera, this.camera.position);
    this.sky.renderEnv();
    renderer.compile(this.scene, this.camera);

    this.onProgress('ready', 1.0);
  }

  /**
   * The one way a preset changes, whether the adaptive loop asked or the user
   * clicked. Every subsystem that caches something derived from the preset has
   * to be told, and the HUD used to carry its own copy of this list that had
   * already drifted — rain, spray and the waterspout kept their old step counts
   * when a preset was picked by hand.
   */
  setQualityPreset(name, scale = 1.0) {
    this.quality.setPreset(name, scale);
    this.oceanMesh?.setResolution(this.quality.oceanGridX, this.quality.oceanGridY,
      this.quality.oceanRings, this.quality.oceanAngles);
    this.clouds?.setQuality(this.quality);
    this.rain?.setQuality(this.quality);
    this.spray?.setQuality(this.quality);
    this.waterspout?.setQuality(this.quality);
    this._resize(true);
    this.onQualityChange?.(this.quality.presetName);
  }

  _resize(force = false) {
    const dpr = Math.min(window.devicePixelRatio || 1, this.quality.maxPixelRatio);
    const cssW = window.innerWidth, cssH = window.innerHeight;
    const w = Math.max(2, Math.floor(cssW * dpr * this.quality.effectiveScale));
    const h = Math.max(2, Math.floor(cssH * dpr * this.quality.effectiveScale));
    if (!force && this.renderWidth === w && this.renderHeight === h) return;
    this.renderWidth = w; this.renderHeight = h;

    this.renderer.setPixelRatio(1);
    this.renderer.setSize(cssW, cssH, true);

    if (this.hdrRT) this.hdrRT.dispose();
    this.hdrRT = makeRT(w, h, {
      type: THREE.HalfFloatType, count: 2, depthBuffer: true,
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, name: 'hdrMRT',
    });

    if (!this.post) this.post = new PostFX(this.renderer, w, h, { lite: this.surfaceOnly });
    else this.post.setSize(w, h);
    this.clouds?.setSize(w, h);

    this.camera.aspect = cssW / cssH;
    this.camera.updateProjectionMatrix();
    U.uResolution.value.set(w, h);
    U.uInvResolution.value.set(1 / w, 1 / h);
  }

  /** One frame: the caller has already moved the game (and set the camera). `surfaceY`: the sea under the lens. */
  render(dt, frameMs) {
    this.time += dt;
    this.frame++;
    if (frameMs && this.quality.tick(frameMs)) this._resize();

    this.cameraFrame?.(dt);
    this.ocean.update(dt);
    // The sky-view and aerial tables change slowly (sun, camera height): every other frame is plenty.
    if ((this.frame & 1) === 0 || this.frame < 10) this.atmosphere.update(this.camera, this.camera.position);
    this.atmosphere.syncUniforms(U);
    U.uAmbientColor.value.set(this.atmosphere.ambientColor.r, this.atmosphere.ambientColor.g, this.atmosphere.ambientColor.b);
    this.sky.update(this.time);
    this.lightning.update(dt, this.time, this.weather?.state);
    this.waterspout.update(dt, this.weather?.state?.cloudBottom);
    const camPos = this.camera.position;
    this.oceanMesh.material.uniforms.uGridPlane.value = Math.min(this.director?.eventHeight(camPos.x, camPos.z) || 0, camPos.y - U.uSeaLevel.value - 0.5);

    // ---- TAA jitter
    this.camera.updateProjectionMatrix();
    this._projNoJitter.copy(this.camera.projectionMatrix);
    if (this.post.settings.taa) {
      const [jx, jy] = this.post.getJitter(this.frame);
      this.camera.projectionMatrix.elements[8] += jx;
      this.camera.projectionMatrix.elements[9] += jy;
      this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
      U.uJitter.value.set(jx, jy);
    }

    updateFrameUniforms(this.camera, this._projNoJitter, dt, this.time, this.frame);
    this.oceanMesh.update(camPos, this.surfaceAt ? this.surfaceAt(camPos.x, camPos.z) : U.uSeaLevel.value);
    this.rain.update(this.camera, U.uRain.value, this.hdrRT.height);
    this.spray.update(dt, U.uSprayAmount.value);
    // Clouds march against the unjittered matrices set just above.
    this.clouds.update(this.time, dt);
    this.sky.setCloudTextures(this.clouds.screenTexture, this.clouds.envTexture);
    this.sky.renderEnv();

    const r = this.renderer;
    U.uBottomVisible.value = 0;
    this.oceanMesh.uniforms.uOceanTurb2.value = this.ocean.cascades[2].turbulence;
    r.setRenderTarget(this.hdrRT);
    r.setClearColor(0x000000, 1);
    r.clear(true, true, false);
    r.render(this.scene, this.camera);
    r.setRenderTarget(null);
    this.post.settings.focusDistance = this.focusDistance;
    this.post.render(this.hdrRT.textures[0], this.hdrRT.textures[1], null);
  }
}
