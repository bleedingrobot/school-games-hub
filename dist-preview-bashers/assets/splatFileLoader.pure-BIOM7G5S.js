import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { a as Vector2, n as Quaternion, o as Vector3, s as Vector4, t as Matrix } from "./math.vector.pure-DS8aX5Sb.js";
import { n as Color4, t as Color3 } from "./math.color.pure-qvkFKpFQ.js";
import { b as __esDecorate, i as serialize, x as __runInitializers } from "./decorators-Dnd3Vmqw.js";
import { t as Logger } from "./logger-BcrUU1RW.js";
import { r as Tools } from "./tools.pure-BYA49613.js";
import { r as ToHalfFloat } from "./halfFloat-ZPnvq6QW.js";
import { n as Scene } from "./scene.pure-DeIhBLAQ.js";
import { n as UniformBuffer } from "./lightConstants-D7RlOZVD.js";
import { t as ShaderStore } from "./shaderStore-CeBEoMrR.js";
import { r as VertexBuffer } from "./buffer.pure-CSTEGYmM.js";
import { t as Frustum } from "./math.frustum-VqsSN9M-.js";
import { t as Plane } from "./math.plane-BRqcnV-S.js";
import { L as BoundingInfo, t as Material } from "./material.pure-Drxifhni.js";
import { o as MaterialDefines } from "./pushMaterial-C0BFCzLv.js";
import { t as MultiRenderTarget } from "./multiRenderTarget.pure-BgeDM4fJ.js";
import { n as MaterialPluginBase } from "./material.detailMapConfiguration-nyiwXAWO.js";
import { n as StandardMaterial } from "./standardMaterial.pure-DFWYKAN1.js";
import { c as Camera, l as RegisterCamera, m as VertexData, r as _CreationDataStorage, t as Mesh } from "./mesh.pure-C34y_Lqc.js";
import { t as gaussianSplattingSharedWGSL } from "./gaussianSplattingShared-kyAqtk5O.js";
import { t as gaussianPointSplattingWGSL } from "./gaussianPointSplatting-B7G7osDQ.js";
import { t as gaussianPointSplattingScanWGSL } from "./gaussianPointSplattingScan-BGRCnidu.js";
import { n as AssetContainer } from "./assetContainer-CQrUr395.js";
import "./tools-BhncRQif.js";
import { n as ShaderMaterial } from "./shaderMaterial.pure-CP_uqZPM.js";
import { t as LinesMesh } from "./linesMesh.pure-8TUXHe-m.js";
import { a as AllocateShBuffers, c as ComputeShader, d as GetGaussianSplattingMaxPartCount, f as GetPartIndexVaryingDeclaration, i as RegisterGaussianSplattingPartProxyMesh, l as Scalar, n as RegisterGaussianSplattingMesh, o as RegisterEnginesWebGPUExtensionsEngineComputeShader, r as _SetGaussianPointSplattingControllerFactory, s as StorageBuffer, t as GaussianSplattingMesh, u as GaussianSplattingMaterial } from "./gaussianSplattingMesh.pure-BEl38Aiy.js";
import { i as ParseSpz, n as DefaultSpzLibraryUrl, r as GetSpzModule, t as ConvertSpzToSplatAsync } from "./spz-zmjtrQjr.js";
import { C as RegisterSceneLoaderPlugin, b as RawTexture, m as Constants, p as SPLATFileLoaderMetadata } from "./start-CnEkkjqC.js";
//#region node_modules/@babylonjs/core/ShadersWGSL/gaussianPointSplattingBlit.fragment.js
var name$10 = "gaussianPointSplattingBlitPixelShader";
var shader$10 = `uniform resolution: vec2f;uniform projZ: vec4f;uniform inverseProjection: mat4x4f;uniform useInverseProjection: f32;uniform logarithmicDepthConstant: f32;varying vScreenUv: vec2f;var<storage,read> accumBuffer : array<vec4f>;var<storage,read> accumDepth : array<f32>;
#define CUSTOM_FRAGMENT_DEFINITIONS
@fragment
fn main(input: FragmentInputs)->FragmentOutputs {
#define CUSTOM_FRAGMENT_MAIN_BEGIN
let res=uniforms.resolution;let uv=clamp(fragmentInputs.vScreenUv,vec2f(0.0,0.0),vec2f(0.99999,0.99999));let pixel=vec2u(uv*res);let idx=pixel.y*u32(res.x)+pixel.x;let accumulated=accumBuffer[idx];if (accumulated.w<0.0015) {discard;}
fragmentOutputs.color=vec4f(accumulated.rgb,accumulated.w);var depth=accumDepth[idx];if (uniforms.logarithmicDepthConstant>0.0) {var clipW : f32;if (uniforms.useInverseProjection>0.5) {let ndcXY=(vec2f(pixel)+0.5)/res*2.0-1.0;let unprojected=uniforms.inverseProjection*vec4f(ndcXY,depth,1.0);clipW=1.0/unprojected.w;} else {let vz=(depth*uniforms.projZ.w-uniforms.projZ.z)/(uniforms.projZ.x-depth*uniforms.projZ.y);clipW=uniforms.projZ.y*vz+uniforms.projZ.w;}
depth=log2(max(0.000001,1.0+clipW))*uniforms.logarithmicDepthConstant*0.5;}
fragmentOutputs.fragDepth=depth;
#define CUSTOM_FRAGMENT_MAIN_END
}
`;
if (!ShaderStore.ShadersStoreWGSL[name$10]) ShaderStore.ShadersStoreWGSL[name$10] = shader$10;
/** @internal */
var gaussianPointSplattingBlitPixelShaderWGSL = {
	name: name$10,
	shader: shader$10
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gaussianPointSplattingBlit.vertex.js
var name$9 = "gaussianPointSplattingBlitVertexShader";
var shader$9 = `attribute position: vec3f;varying vScreenUv: vec2f;
#define CUSTOM_VERTEX_DEFINITIONS
@vertex
fn main(input : VertexInputs)->FragmentInputs {
#define CUSTOM_VERTEX_MAIN_BEGIN
vertexOutputs.position=vec4f(vertexInputs.position.xy,0.0,1.0);vertexOutputs.vScreenUv=vertexInputs.position.xy*0.5+vec2f(0.5,0.5);
#define CUSTOM_VERTEX_MAIN_END
}
`;
if (!ShaderStore.ShadersStoreWGSL[name$9]) ShaderStore.ShadersStoreWGSL[name$9] = shader$9;
/** @internal */
var gaussianPointSplattingBlitVertexShaderWGSL = {
	name: name$9,
	shader: shader$9
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gaussianPointSplattingDepthBlit.fragment.js
var name$8 = "gaussianPointSplattingDepthBlitPixelShader";
var shader$8 = `uniform resolution: vec2f;uniform depthValues: vec2f;uniform projZ: vec4f;uniform inverseProjection: mat4x4f;uniform useInverseProjection: f32;uniform reverseDepth: f32;varying vScreenUv: vec2f;var<storage,read> accumBuffer : array<vec4f>;var<storage,read> accumDepth : array<f32>;
#define CUSTOM_FRAGMENT_DEFINITIONS
@fragment
fn main(input: FragmentInputs)->FragmentOutputs {
#define CUSTOM_FRAGMENT_MAIN_BEGIN
let res=uniforms.resolution;let uv=clamp(fragmentInputs.vScreenUv,vec2f(0.0,0.0),vec2f(0.99999,0.99999));let pixel=vec2u(uv*res);let idx=pixel.y*u32(res.x)+pixel.x;if (accumBuffer[idx].w<0.0015) {discard;}
let ndc=accumDepth[idx];var clipZ : f32;if (uniforms.useInverseProjection>0.5) {let ndcXY=(vec2f(pixel)+0.5)/res*2.0-1.0;let unprojected=uniforms.inverseProjection*vec4f(ndcXY,ndc,1.0);clipZ=ndc/unprojected.w;} else {let denom=uniforms.projZ.x-ndc*uniforms.projZ.y;let vz=(ndc*uniforms.projZ.w-uniforms.projZ.z)/denom;clipZ=uniforms.projZ.x*vz+uniforms.projZ.z;}
let signedClipZ=select(clipZ,-clipZ,uniforms.reverseDepth>0.5);let metric=(signedClipZ+uniforms.depthValues.x)/uniforms.depthValues.y;fragmentOutputs.color=vec4f(metric,0.0,0.0,1.0);fragmentOutputs.fragDepth=ndc;
#define CUSTOM_FRAGMENT_MAIN_END
}
`;
if (!ShaderStore.ShadersStoreWGSL[name$8]) ShaderStore.ShadersStoreWGSL[name$8] = shader$8;
/** @internal */
var gaussianPointSplattingDepthBlitPixelShaderWGSL = {
	name: name$8,
	shader: shader$8
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsHiZBuild.compute.js
var name$7 = "gpsHiZBuildComputeShader";
var shader$7 = `struct GpsHiZParams {src : vec4u,
dst : vec4u,};@group(0) @binding(0) var<storage,read_write> hiZ : array<f32>;@group(0) @binding(1) var<uniform> params : GpsHiZParams;@compute @workgroup_size(8,8,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let dstW=params.dst.y;let dstH=params.dst.z;if (gid.x>=dstW || gid.y>=dstH) {return;}
let srcW=params.src.y;let srcH=params.src.z;let sx=gid.x*2u;let sy=gid.y*2u;let sxEnd=select(min(sx+1u,srcW-1u),srcW-1u,gid.x==dstW-1u);let syEnd=select(min(sy+1u,srcH-1u),srcH-1u,gid.y==dstH-1u);let base=params.src.x;var m=0.0;for (var y=sy; y<=syEnd; y=y+1u) {let row=base+y*srcW;for (var x=sx; x<=sxEnd; x=x+1u) {m=max(m,hiZ[row+x]);}}
hiZ[params.dst.x+gid.y*dstW+gid.x]=m;}
`;
if (!ShaderStore.ShadersStoreWGSL[name$7]) ShaderStore.ShadersStoreWGSL[name$7] = shader$7;
/** @internal */
var gpsHiZBuildComputeShaderWGSL = {
	name: name$7,
	shader: shader$7
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsPartition.compute.js
var name$6 = "gpsPartitionComputeShader";
var shader$6 = `#include<gaussianPointSplatting>
@group(0) @binding(0) var<storage,read> cdf : array<u32>;@group(0) @binding(1) var<storage,read> pointCount : array<u32>;@group(0) @binding(2) var<storage,read_write> partTable : array<u32>;fn gpsFindGaussian(p : u32,count : u32)->u32 {var lo=0u;var hi=count;loop {if (lo+1u>=hi) {break;}
let mid=(lo+hi)>>1u;if (cdf[mid]<=p) {lo=mid;} else {hi=mid;}}
return lo;}
@compute @workgroup_size(256,1,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let k=gid.x;if (k>GPS_PARTITION_BUCKETS) {return;}
let total=pointCount[0];let count=arrayLength(&cdf);if (total==0u || count==0u) {partTable[k]=0u;return;}
var pk=u32(f32(k)/f32(GPS_PARTITION_BUCKETS)*f32(total));if (pk>total-1u) {pk=total-1u;}
partTable[k]=gpsFindGaussian(pk,count);}
`;
if (!ShaderStore.ShadersStoreWGSL[name$6]) ShaderStore.ShadersStoreWGSL[name$6] = shader$6;
var includes$6 = [gaussianPointSplattingWGSL];
for (const inc of includes$6) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsPartitionComputeShaderWGSL = {
	name: name$6,
	shader: shader$6
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsPreprocess.compute.js
var name$5 = "gpsPreprocessComputeShader";
var shader$5 = `#include<gaussianPointSplatting>
#include<gaussianSplattingShared>
@group(0) @binding(0) var<storage,read> means : array<vec4f>;@group(0) @binding(1) var<storage,read> colorOpacity : array<u32>;@group(0) @binding(2) var<storage,read_write> weights : array<u32>;@group(0) @binding(3) var<storage,read_write> gsData : array<GpsScreen>;@group(0) @binding(4) var<uniform> uniforms : GpsUniforms;@group(0) @binding(5) var<storage,read> cov3d : array<u32>; 
@group(0) @binding(6) var<storage,read> sh : array<u32>; 
@group(0) @binding(7) var<storage,read> parts : array<GpsPart>; 
@group(0) @binding(8) var<storage,read> hiZ : array<f32>; 
fn gpsHiZLevelOffset(l : u32,baseW : u32,baseH : u32)->u32 {var off=0u;for (var i=0u; i<l; i=i+1u) {off+=max(1u,baseW>>i)*max(1u,baseH>>i);}
return off;}
fn gpsHiZOccluded(center : vec2f,footR : f32,viewDepth : f32)->bool {let baseW=u32(uniforms.hiZInfo.x);let baseH=u32(uniforms.hiZInfo.y);let numLevels=u32(uniforms.hiZInfo.z);let minx=i32(floor(center.x-footR));let maxx=i32(ceil(center.x+footR));let miny=i32(floor(center.y-footR));let maxy=i32(ceil(center.y+footR));let d=f32(max(maxx-minx,maxy-miny)+1);var lod=i32(ceil(log2(max(d,1.0)*0.5)));lod=clamp(lod,0,i32(numLevels)-1);let L=u32(lod);let lw=max(1u,baseW>>L);let lh=max(1u,baseH>>L);let tile=1u<<L;let off=gpsHiZLevelOffset(L,baseW,baseH);let tx0=min(u32(max(minx,0))/tile,lw-1u);let tx1=min(u32(max(maxx,0))/tile,lw-1u);let ty0=min(u32(max(miny,0))/tile,lh-1u);let ty1=min(u32(max(maxy,0))/tile,lh-1u);var zMax=0.0;for (var ty=ty0; ty<=ty1; ty=ty+1u) {let row=off+ty*lw;for (var tx=tx0; tx<=tx1; tx=tx+1u) {zMax=max(zMax,hiZ[row+tx]);}}
return zMax<viewDepth;}
#if SH_DEGREE>0
#if SH_DEGREE==1
const GPS_SH_WORDS : u32=3u; 
#elif SH_DEGREE==2
const GPS_SH_WORDS : u32=6u; 
#elif SH_DEGREE==3
const GPS_SH_WORDS : u32=12u; 
#else
const GPS_SH_WORDS : u32=18u; 
#endif
fn gpsShByte(baseWord : u32,s : u32)->f32 {let w=sh[baseWord+(s>>2u)];let b=(w>>(8u*(s & 3u))) & 0xFFu;return f32(b)*(2.0/255.0)-1.0;}
fn gpsShCoeff(baseWord : u32,j : u32)->vec3f {let s=j*3u;return vec3f(gpsShByte(baseWord,s),gpsShByte(baseWord,s+1u),gpsShByte(baseWord,s+2u));}
#if SH_DEGREE==1
const GPS_SH_DIM : u32=3u;
#elif SH_DEGREE==2
const GPS_SH_DIM : u32=8u;
#elif SH_DEGREE==3
const GPS_SH_DIM : u32=15u;
#else
const GPS_SH_DIM : u32=24u;
#endif
fn gpsEvalShDelta(g : u32,dir : vec3f,so1 : f32,so2 : f32,so3 : f32,so4 : f32)->vec3f {let base=g*GPS_SH_WORDS;var coeffs : array<vec3<f32>,25>;for (var j=0u; j<GPS_SH_DIM; j=j+1u) {coeffs[1u+j]=gpsShCoeff(base,j);}
return computeColorFromSHDegree(dir,coeffs,so1,so2,so3,so4);}
#endif
@compute @workgroup_size(256,1,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let g=gid.y*65535u*256u+gid.x;let count=u32(uniforms.params0.x);if (g>=count) {return;}
weights[g]=0u;let mean=means[g].xyz;let partIndex=u32(means[g].w);let pdata=parts[partIndex];let partWorld=pdata.world;let near=uniforms.resNearFar.z;let far=uniforms.resNearFar.w;let worldPos=(partWorld*vec4f(mean,1.0)).xyz;let camspace=uniforms.view*vec4f(worldPos,1.0);let clip=uniforms.viewProjection*vec4f(worldPos,1.0);if (clip.w<=0.0) {return;}
let viewDepth=select(camspace.z,-camspace.z,uniforms.focal.z>0.5);let projectedDepth=(u32(uniforms.misc.w) & 2u) != 0u;if (!projectedDepth && (viewDepth<=near || (far>0.0 && viewDepth>=far))) {return;}
let ndc=clip.xyz/clip.w;if (ndc.x<-1.3 || ndc.x>1.3 || ndc.y<-1.3 || ndc.y>1.3) {return;}
let px=(ndc.x*0.5+0.5)*uniforms.pixelMap.x+uniforms.pixelMap.z;let py=(ndc.y*0.5+0.5)*uniforms.pixelMap.y+uniforms.pixelMap.w;let covFactor=bitcast<f32>(cov3d[4u*g+3u]);let p0=unpack2x16float(cov3d[4u*g+0u])*covFactor; 
let p1=unpack2x16float(cov3d[4u*g+1u])*covFactor; 
let p2=unpack2x16float(cov3d[4u*g+2u])*covFactor; 
let covA=vec3f(p0.x,p0.y,p1.x); 
let covB=vec3f(p1.y,p2.x,p2.y); 
let isOrtho=uniforms.focal.w>0.5;let modelView=uniforms.view*partWorld;var cov2d : mat3x3f;if ((u32(uniforms.misc.w) & 1u) != 0u) {cov2d=gpsCov2D(covA,covB,modelView,uniforms.projection,clip,uniforms.pixelMap.xy);} else {cov2d=computeCov2D(covA,covB,modelView,camspace.xyz,uniforms.focal.xy,isOrtho);}
cov2d=cov2d*0.25;let detOrig=cov2d[0][0]*cov2d[1][1]-cov2d[0][1]*cov2d[0][1];let kernelSize=uniforms.params0.y;cov2d[0][0]+=kernelSize;cov2d[1][1]+=kernelSize;let a=cov2d[0][0];let b=cov2d[0][1];let cc=cov2d[1][1];let det=a*cc-b*b;if (det<=0.0) {return;}
let lambda1=(a+cc)*0.5+length(vec2f((a-cc)*0.5,b));let minPixelSize=uniforms.misc.y;if (minPixelSize>0.0 && 4.0*uniforms.misc.x*sqrt(2.0*lambda1)<minPixelSize) {return;}
if (uniforms.hiZInfo.w>0.5) {let footR=3.0*sqrt(max(lambda1,0.0)); 
var nearestDepth=viewDepth;if (projectedDepth) {let low=((vec2f(px,py)-footR-uniforms.pixelMap.zw)/uniforms.pixelMap.xy)*2.0-1.0;let high=((vec2f(px,py)+footR-uniforms.pixelMap.zw)/uniforms.pixelMap.xy)*2.0-1.0;var depths=vec4f(
gpsProjectedDepth(uniforms.inverseProjection,low,camspace.z).x,
gpsProjectedDepth(uniforms.inverseProjection,high,camspace.z).x,
gpsProjectedDepth(uniforms.inverseProjection,vec2f(low.x,high.y),camspace.z).x,
gpsProjectedDepth(uniforms.inverseProjection,vec2f(high.x,low.y),camspace.z).x);if ((u32(uniforms.misc.w) & 4u) != 0u) {depths=vec4f(1.0)-depths;}
nearestDepth=min(min(depths.x,depths.y),min(depths.z,depths.w));}
if (gpsHiZOccluded(vec2f(px,py),footR,nearestDepth)) {return;}}
let compensation=select(1.0,sqrt(max(0.0,detOrig/det)),uniforms.depthNorm.w>0.5);let invDet=1.0/det;let conic=vec3f(cc*invDet,-b*invDet,a*invDet);let chol0=sqrt(a);let chol1=b/chol0;let chol2=sqrt(max(0.0,cc-chol1*chol1));let rgba=colorOpacity[g];let baseColor=vec3f(f32(rgba & 0xFFu),f32((rgba>>8u) & 0xFFu),f32((rgba>>16u) & 0xFFu))/255.0;let baseOpacity=f32((rgba>>24u) & 0xFFu)/255.0;if (baseOpacity==0.0) {return;}
if (uniforms.depthNorm.z>0.5) {let clipMin=pdata.dbg0.xyz;let clipMax=vec3f(pdata.dbg0.w,pdata.dbg1.x,pdata.dbg1.y);if (any(worldPos<clipMin) || any(worldPos>clipMax)) {return;}
if (baseOpacity<pdata.dbg1.z || baseOpacity>pdata.dbg1.w) {return;}
let det3d=p0.x*(p1.y*p2.y-p2.x*p2.x)-p0.y*(p0.y*p2.y-p2.x*p1.x)+p1.x*(p0.y*p2.x-p1.y*p1.x);let splatSize=pow(abs(det3d),1.0/6.0);if (splatSize<pdata.dbg2.x || splatSize>pdata.dbg2.y) {return;}}
var color=baseColor*pdata.dbg3.x;var opacity=clamp(baseOpacity*pdata.vis.x*pdata.dbg2.z*compensation,0.0,1.0);let saturate=pdata.dbg2.w>0.5;
#if SH_DEGREE>0
{let worldRot=mat3x3f(partWorld[0].xyz,partWorld[1].xyz,partWorld[2].xyz);let dir=normalize(gpsInverseMat3(worldRot)*(worldPos-uniforms.camPosDeg.xyz));color+=gpsEvalShDelta(g,dir,pdata.dbg3.y,pdata.dbg3.z,pdata.dbg3.w,pdata.dbg4.x);}
#endif
let lambdaMax=gpsPointIntensity(opacity);var importance : f32;if (saturate) {importance=4.0*GPS_TWO_PI*sqrt(det)*lambdaMax*uniforms.params0.z;} else {importance=GPS_TWO_PI*sqrt(det)*gpsDilog(opacity)*uniforms.params0.z;}
let res=uniforms.resNearFar.xy;let halfExtent=sqrt(8.0*vec2f(a,cc));let rectMin=clamp(floor(vec2f(px,py)-halfExtent),vec2f(0.0),res);let rectMax=clamp(ceil(vec2f(px,py)+halfExtent),vec2f(0.0),res);let rectSize=rectMax-rectMin;let rectImportance=lambdaMax*rectSize.x*rectSize.y*uniforms.params0.z;let useRect=rectImportance<importance;let chosen=select(importance,rectImportance,useRect);if (chosen<1e-4) {return;}
let seed=gpsHash2(g,u32(uniforms.params0.w));let numPoints=gpsPoisson(gpsPcg(seed),chosen);if (numPoints==0u) {return;}
var s : GpsScreen;s.pmConicXY=vec4f(px,py,conic.x,conic.y);s.conicZChol=vec4f(conic.z,chol0,chol1,chol2);s.colorOp=vec4f(color,opacity);let dmin=uniforms.depthNorm.x;let dmax=uniforms.depthNorm.y;let dord=clamp((viewDepth-dmin)/max(dmax-dmin,1e-6),0.0,1.0);let flags=select(0u,GPS_FLAG_SATURATE,saturate) | select(0u,GPS_FLAG_SCREEN_RECT,useRect);let rmin=vec2u(rectMin);let rmax=vec2u(rectMax);let depthKey=select(u32(dord*f32(GPS_DEPTH_MAX_CODE)),bitcast<u32>(camspace.z),projectedDepth);s.depth=vec4u(depthKey,flags,rmin.x | (rmin.y<<16u),rmax.x | (rmax.y<<16u));gsData[g]=s;weights[g]=numPoints;}
`;
if (!ShaderStore.ShadersStoreWGSL[name$5]) ShaderStore.ShadersStoreWGSL[name$5] = shader$5;
var includes$5 = [gaussianPointSplattingWGSL, gaussianSplattingSharedWGSL];
for (const inc of includes$5) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsPreprocessComputeShaderWGSL = {
	name: name$5,
	shader: shader$5
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsResolve.compute.js
var name$4 = "gpsResolveComputeShader";
var shader$4 = `#include<gaussianPointSplatting>
struct GpsResolveParams {resolution : vec2f, 
outResolution : vec2f,
depthNorm : vec2f, 
colorMask : vec2f, 
upsample : vec4f, 
misc2 : vec4f, 
projZ : vec4f, 
inverseProjection : mat4x4f,
occlusion : vec4f, };@group(0) @binding(0) var<storage,read_write> accumBuffer : array<vec4f>;@group(0) @binding(1) var<uniform> params : GpsResolveParams;@group(0) @binding(2) var<storage,read_write> imageBuffer : array<atomic<u32>>;@group(0) @binding(3) var<storage,read_write> accumDepth : array<f32>;@group(0) @binding(4) var<storage,read_write> hiZ : array<f32>; 
@group(0) @binding(5) var<storage,read_write> accumCount : array<u32>; 
const GPS_HIZ_FAR : f32=1e30; 
@compute @workgroup_size(8,8,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let res=vec2u(params.resolution); 
if (gid.x>=res.x || gid.y>=res.y) {return;}
let idx=gid.y*res.x+gid.x; 
let raw=atomicLoad(&imageBuffer[idx]);var hitColor=vec3f(0.0,0.0,0.0);var hit=0.0;var depth=1.0;var occlVz=GPS_HIZ_FAR;var viewZ=0.0;if (raw != GPS_DEPTH_CLEAR) {hitColor=gpsKeyColor(raw,u32(params.colorMask.x))*params.colorMask.y;hit=1.0;let dq=f32(raw>>16u)/f32(GPS_DEPTH_MAX_CODE);let vz=params.depthNorm.x+dq*(params.depthNorm.y-params.depthNorm.x);occlVz=vz+(params.depthNorm.y-params.depthNorm.x)/f32(GPS_DEPTH_MAX_CODE);depth=(params.projZ.x*vz+params.projZ.z)/(params.projZ.y*vz+params.projZ.w);if (params.misc2.w>0.5) {depth=select(vz,1.0-vz,params.misc2.z>0.5);let outputPixel=vec2f(gid.xy)*params.upsample.x+params.upsample.yz+0.5;let ndcXY=outputPixel/params.outResolution*2.0-1.0;let unprojected=params.inverseProjection*vec4f(ndcXY,depth,1.0);viewZ=unprojected.z/unprojected.w;}}
if (params.occlusion.x>0.5) {hiZ[idx]=occlVz;}
atomicStore(&imageBuffer[idx],GPS_DEPTH_CLEAR);let n=u32(params.upsample.x);let outRes=vec2u(params.outResolution);let gen=u32(params.upsample.w);let premult=hitColor*hit;if (params.misc2.y>0.5) {for (var dy=0u; dy<n; dy=dy+1u) {for (var dx=0u; dx<n; dx=dx+1u) {let ox2=gid.x*n+dx;let oy2=gid.y*n+dy;if (ox2<outRes.x && oy2<outRes.y) {let oi=oy2*outRes.x+ox2;var outputDepth=depth;var outputHit=hit;if (params.misc2.w>0.5 && hit>0.5) {let ndcXY=(vec2f(f32(ox2),f32(oy2))+0.5)/params.outResolution*2.0-1.0;let projected=gpsProjectedDepth(params.inverseProjection,ndcXY,viewZ);outputDepth=projected.x;outputHit=select(0.0,hit,projected.x>=0.0 && projected.x<=1.0 && projected.y>0.0);}
accumBuffer[oi]=vec4f(hitColor*outputHit,outputHit);accumCount[oi]=(gen<<16u) | 1u;accumDepth[oi]=select(1.0,outputDepth,outputHit>0.5);}}}
return;}
let ox=select(0u,u32(params.upsample.y),n>1u);let oy=select(0u,u32(params.upsample.z),n>1u);let outX=gid.x*n+ox;let outY=gid.y*n+oy;if (outX>=outRes.x || outY>=outRes.y) {return;}
let outIdx=outY*outRes.x+outX;let packed=accumCount[outIdx];let count=select(0u,packed & 0xFFFFu,(packed>>16u)==gen);let t=select(1.0/(f32(count)+1.0),1.0,count==0u);let prev=accumBuffer[outIdx];let newRgb=mix(prev.rgb,premult,t);let newCov=mix(prev.w,hit,t);accumBuffer[outIdx]=vec4f(newRgb,newCov);accumCount[outIdx]=(gen<<16u) | min(count+1u,u32(params.misc2.x));if (hit>0.5) {accumDepth[outIdx]=depth;} else if (count==0u) {accumDepth[outIdx]=1.0;}}
`;
if (!ShaderStore.ShadersStoreWGSL[name$4]) ShaderStore.ShadersStoreWGSL[name$4] = shader$4;
var includes$4 = [gaussianPointSplattingWGSL];
for (const inc of includes$4) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsResolveComputeShaderWGSL = {
	name: name$4,
	shader: shader$4
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsScanAdd.compute.js
var name$3 = "gpsScanAddComputeShader";
var shader$3 = `#include<gaussianPointSplattingScan>
@group(0) @binding(0) var<storage,read_write> cdf : array<u32>;@group(0) @binding(1) var<storage,read> blockSums : array<u32>;@compute @workgroup_size(256,1,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let i=gid.y*65535u*256u+gid.x;if (i>=arrayLength(&cdf)) {return;}
cdf[i]=gpsSaturatingAdd(cdf[i],blockSums[i/512u]);}
`;
if (!ShaderStore.ShadersStoreWGSL[name$3]) ShaderStore.ShadersStoreWGSL[name$3] = shader$3;
var includes$3 = [gaussianPointSplattingScanWGSL];
for (const inc of includes$3) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsScanAddComputeShaderWGSL = {
	name: name$3,
	shader: shader$3
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsScanBlocks.compute.js
var name$2 = "gpsScanBlocksComputeShader";
var shader$2 = `#include<gaussianPointSplattingScan>
@group(0) @binding(0) var<storage,read> weights : array<u32>;@group(0) @binding(1) var<storage,read_write> cdf : array<u32>;@group(0) @binding(2) var<storage,read_write> blockSums : array<u32>;@compute @workgroup_size(256,1,1)
fn main(@builtin(local_invocation_id) lid : vec3u,@builtin(workgroup_id) wid : vec3u) {let t=lid.x;let block=wid.y*65535u+wid.x;let base=block*512u;let n=arrayLength(&weights);let i0=base+2u*t;let i1=base+2u*t+1u;gpsScanTemp[2u*t]=select(0u,weights[i0],i0<n);gpsScanTemp[2u*t+1u]=select(0u,weights[i1],i1<n);let total=gpsScanExclusive512(t);if (t==0u) {blockSums[block]=total;}
if (i0<n) {cdf[i0]=gpsScanTemp[2u*t];}
if (i1<n) {cdf[i1]=gpsScanTemp[2u*t+1u];}}
`;
if (!ShaderStore.ShadersStoreWGSL[name$2]) ShaderStore.ShadersStoreWGSL[name$2] = shader$2;
var includes$2 = [gaussianPointSplattingScanWGSL];
for (const inc of includes$2) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsScanBlocksComputeShaderWGSL = {
	name: name$2,
	shader: shader$2
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsScanSums.compute.js
var name$1 = "gpsScanSumsComputeShader";
var shader$1 = `#include<gaussianPointSplattingScan>
@group(0) @binding(0) var<storage,read_write> blockSums : array<u32>;@group(0) @binding(1) var<storage,read_write> pointCount : array<u32>;@group(0) @binding(2) var<storage,read_write> indirectArgs : array<u32>;var<workgroup> wgCarry : u32;var<workgroup> wgChunkTotal : u32;@compute @workgroup_size(256,1,1)
fn main(@builtin(local_invocation_id) lid : vec3u) {let t=lid.x;let n=arrayLength(&blockSums);if (t==0u) {wgCarry=0u;}
workgroupBarrier();var chunk=0u;loop {if (chunk>=n) {break;}
let i0=chunk+2u*t;let i1=chunk+2u*t+1u;gpsScanTemp[2u*t]=select(0u,blockSums[i0],i0<n);gpsScanTemp[2u*t+1u]=select(0u,blockSums[i1],i1<n);let total=gpsScanExclusive512(t);if (t==0u) {wgChunkTotal=total;}
workgroupBarrier();if (i0<n) {blockSums[i0]=gpsSaturatingAdd(gpsScanTemp[2u*t],wgCarry);}
if (i1<n) {blockSums[i1]=gpsSaturatingAdd(gpsScanTemp[2u*t+1u],wgCarry);}
workgroupBarrier();if (t==0u) {wgCarry=gpsSaturatingAdd(wgCarry,wgChunkTotal);}
workgroupBarrier();chunk=chunk+512u;}
if (t==0u) {let totalGroups=wgCarry/256u+select(0u,1u,(wgCarry % 256u) != 0u);let gx=min(totalGroups,65535u);let gy=totalGroups/65535u+select(0u,1u,(totalGroups % 65535u) != 0u);pointCount[0]=wgCarry; 
pointCount[1]=totalGroups; 
indirectArgs[0]=gx;indirectArgs[1]=gy;indirectArgs[2]=1u;}}
`;
if (!ShaderStore.ShadersStoreWGSL[name$1]) ShaderStore.ShadersStoreWGSL[name$1] = shader$1;
var includes$1 = [gaussianPointSplattingScanWGSL];
for (const inc of includes$1) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsScanSumsComputeShaderWGSL = {
	name: name$1,
	shader: shader$1
};
//#endregion
//#region node_modules/@babylonjs/core/ShadersWGSL/gpsSplat.compute.js
var name = "gpsSplatComputeShader";
var shader = `#include<gaussianPointSplatting>
@group(0) @binding(0) var<storage,read> cdf : array<u32>;@group(0) @binding(1) var<storage,read> gsData : array<GpsScreen>;@group(0) @binding(2) var<storage,read_write> imageBuffer : array<atomic<u32>>;@group(0) @binding(3) var<uniform> uniforms : GpsUniforms;@group(0) @binding(4) var<storage,read> pointCount : array<u32>;@group(0) @binding(5) var<storage,read> partTable : array<u32>; 
fn gpsFindGaussian(p : u32,loInit : u32,hiInit : u32)->u32 {var lo=loInit;var hi=hiInit;loop {if (lo+1u>=hi) {break;}
let mid=(lo+hi)>>1u;if (cdf[mid]<=p) {lo=mid;} else {hi=mid;}}
return lo;}
@compute @workgroup_size(256,1,1)
fn main(@builtin(global_invocation_id) gid : vec3u) {let p=gid.y*65535u*256u+gid.x;let total=pointCount[0];if (p>=total) {return;}
let count=u32(uniforms.params0.x);let bucket=min(u32(max(f32(p)/f32(total)*f32(GPS_PARTITION_BUCKETS),0.0)),GPS_PARTITION_BUCKETS-1u);let loB=select(bucket-1u,0u,bucket==0u);let hiB=min(bucket+2u,GPS_PARTITION_BUCKETS);let g=gpsFindGaussian(p,partTable[loB],min(partTable[hiB]+1u,count));let s=gsData[g];let pixelMean=gpsGetPixelMean(s);let conic=gpsGetConic(s);let chol=gpsGetChol(s);let opacity=s.colorOp.w;let saturate=(s.depth.y & GPS_FLAG_SATURATE) != 0u;var st=gpsHash2(p,u32(uniforms.params0.w));st=gpsPcg(st);let u1=gpsUnit(st);st=gpsPcg(st);let u2=gpsUnit(st);var offset : vec2f;if ((s.depth.y & GPS_FLAG_SCREEN_RECT) != 0u) {let rectMin=vec2f(f32(s.depth.z & 0xFFFFu),f32(s.depth.z>>16u));let rectMax=vec2f(f32(s.depth.w & 0xFFFFu),f32(s.depth.w>>16u));offset=mix(rectMin,rectMax,vec2f(u1,u2))-pixelMean;} else {var z : vec2f;if (saturate) {let r=sqrt(u1)*2.8284271; 
let ang=GPS_TWO_PI*u2;z=vec2f(r*cos(ang),r*sin(ang));} else {z=gpsCorrectedBoxMuller(u1,u2,opacity);}
offset=vec2f(chol.x*z.x,chol.y*z.x+chol.z*z.y);}
let mahalanobis2=conic.x*offset.x*offset.x+2.0*conic.y*offset.x*offset.y+conic.z*offset.y*offset.y;if (mahalanobis2>8.0) {return;}
let pixel=floor(pixelMean+offset);let x=i32(pixel.x);let y=i32(pixel.y);let res=vec2i(vec2u(uniforms.resNearFar.xy));if (x<0 || y<0 || x>=res.x || y>=res.y) {return;}
let alpha=select(opacity*exp(-0.5*mahalanobis2),opacity,saturate);if (alpha<0.00392) { 
return;}
if ((s.depth.y & GPS_FLAG_SCREEN_RECT) != 0u) {st=gpsPcg(st);if (gpsUnit(st)*gpsPointIntensity(opacity)>=gpsPointIntensity(alpha)) {return;}}
st=gpsPcg(st);let dr=gpsUnit(st)-0.5;st=gpsPcg(st);let dg=gpsUnit(st)-0.5;st=gpsPcg(st);let db=gpsUnit(st)-0.5;let dithered=s.colorOp.rgb/uniforms.projectedDepth.z+vec3f(dr/31.0,dg/63.0,db/31.0);var depthKey=s.depth.x;if ((u32(uniforms.misc.w) & 2u) != 0u) {let ndcXY=((pixel+0.5-uniforms.pixelMap.zw)/uniforms.pixelMap.xy)*2.0-1.0;let projected=gpsProjectedDepth(uniforms.inverseProjection,ndcXY,bitcast<f32>(s.depth.x));if (!(projected.x>=0.0 && projected.x<=1.0 && projected.y>0.0)) {return;}
let ordered=select(projected.x,1.0-projected.x,(u32(uniforms.misc.w) & 4u) != 0u);let normalized=clamp((ordered-uniforms.projectedDepth.x)/max(uniforms.projectedDepth.y-uniforms.projectedDepth.x,1e-6),0.0,1.0);depthKey=u32(normalized*f32(GPS_DEPTH_MAX_CODE));}
let key=gpsPackKey(depthKey,gpsPackRGB565(dithered) ^ u32(uniforms.misc.z));let idx=u32(y)*u32(res.x)+u32(x);if (atomicLoad(&imageBuffer[idx])<=key) {return;}
atomicMin(&imageBuffer[idx],key);}
`;
if (!ShaderStore.ShadersStoreWGSL[name]) ShaderStore.ShadersStoreWGSL[name] = shader;
var includes = [gaussianPointSplattingWGSL];
for (const inc of includes) if (!ShaderStore.IncludesShadersStoreWGSL[inc.name]) ShaderStore.IncludesShadersStoreWGSL[inc.name] = inc.shader;
/** @internal */
var gpsSplatComputeShaderWGSL = {
	name,
	shader
};
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingPartProxyMesh.js
RegisterGaussianSplattingPartProxyMesh();
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianPointSplattingRenderer.pure.js
/** This file must only contain pure code and pure imports */
var WorkgroupSize = 256;
var ScanBlockSize = 512;
var MaxDispatchGroupsPerDimension = 65535;
var DepthClearSentinel = 4294967295;
/**
* Whether projected depth depends on view-space x/y.
* @param projection the camera projection
* @returns whether depth must be evaluated separately at each sampled pixel
* @internal
*/
function _HasGaussianPointSplattingProjectedDepth(projection) {
	const m = projection.m;
	return m[2] !== 0 || m[6] !== 0 || m[3] !== 0 || m[7] !== 0;
}
/**
* Bytes per Gaussian of the u32-packed 8-bit SH coefficients for an SH degree.
* @param shDegree spherical-harmonics degree (0-4)
* @returns packed SH bytes per Gaussian (0 at degree 0)
* @internal
*/
function _GetPackedShBytesPerSplat(shDegree) {
	if (shDegree < 1) return 0;
	return Math.ceil((shDegree === 1 ? 3 : shDegree === 2 ? 8 : shDegree === 3 ? 15 : 24) * 3 / 4) * 4;
}
/**
* Owns the WebGPU compute pipeline and GPU buffers for Gaussian Point Splatting (the stochastic,
* sort-free point-splatting technique). Engine-focused: it knows nothing about the scene graph
* beyond the camera matrices and viewport size handed to it.
*
* Per-frame pipeline (dispatched before the render pass):
*   preprocess (1 thread/Gaussian: transform, cull, cache screen state, emit a point weight)
*   scan (Blelloch prefix sum of the weights into a CDF + GPU-written indirect dispatch args)
*   partition (bucketed point-to-Gaussian table that narrows the splat search)
*   splat (indirect, 1 thread/point: find its Gaussian in the CDF, atomicMin its sample)
*   resolve (accumulate the packed image buffer into the full-float buffer, reset it)
*   hi-Z build (max-reduce this frame's depth into next frame's occlusion pyramid)
*
*/
var GaussianPointSplattingRenderer = class {
	/**
	* Largest storage buffer this device can allocate and bind, in bytes. Both the per-Gaussian screen
	* data and the accumulation buffers scale linearly with the workload and can exceed it.
	* @returns the effective storage buffer size limit in bytes
	*/
	_getMaxStorageBufferSize() {
		const defaultLimit = 134217728;
		const limits = this._engine.currentLimits;
		if (!limits) return defaultLimit;
		return Math.min(limits.maxStorageBufferBindingSize || defaultLimit, limits.maxBufferSize || defaultLimit);
	}
	/**
	* True when the storage buffers required by the given workload fit in the device limits. Callers must
	* fall back to another renderer when it is false, otherwise buffer creation raises a validation error.
	* @param gaussianCount number of Gaussians to render
	* @param shDegree spherical-harmonics degree of the data (0-4)
	* @param outWidth output (full) width in pixels
	* @param outHeight output (full) height in pixels
	* @returns whether the workload can be allocated on this device
	*/
	supportsWorkload(gaussianCount, shDegree, outWidth, outHeight) {
		const limit = this._getMaxStorageBufferSize();
		return gaussianCount * Math.max(64, _GetPackedShBytesPerSplat(shDegree)) <= limit && outWidth * outHeight * 4 * Float32Array.BYTES_PER_ELEMENT <= limit;
	}
	/**
	* Creates a new Gaussian Point Splatting renderer.
	* @param engine the (WebGPU) engine to allocate compute resources on
	*/
	constructor(engine) {
		this._preprocessShDegree = -1;
		this._means = null;
		this._colorOpacity = null;
		this._cov3d = null;
		this._sh = null;
		this._shDegree = 0;
		this._weights = null;
		this._gsData = null;
		this._cdf = null;
		this._blockSums = null;
		this._gaussianCount = 0;
		this._numBlocks = 0;
		/** Sample-density multiplier on the (importance-calibrated) point count. Keep at 1 for exact
		* coverage = opacity*gaussian; other values trade noise for cost but bias the alpha. */
		this.pointScale = 1;
		/** Low-pass antialiasing dilation, in the classic material's `kernelSize` units. */
		this.kernelSize = .3;
		/** Classic material's `minPixelSize`: splats whose projected diameter is below this many output pixels are skipped (0 = off). */
		this.minPixelSize = 0;
		/** Whether view-space forward is negative (right-handed scenes). */
		this.rightHandedSystem = false;
		/** 1 when any per-part debug knob is active (drives the preprocess debug branch); 0 otherwise. */
		this.debugActive = 0;
		/** Whether the active camera is orthographic (selects the ortho Jacobian in computeCov2D). */
		this.isOrthographic = false;
		/** Whether the source material enables antialiasing opacity compensation (classic COMPENSATION). */
		this.compensation = false;
		/**
		* Hi-Z occlusion culling: skip Gaussians fully behind the previous frame's nearest samples. Off by default
		* because those stochastic samples may be semi-transparent, so culling biases the converged image.
		* The depth pyramid is allocated only while enabled.
		*/
		this.occlusionCulling = false;
		this._imageBuffer = null;
		this._accumBuffer = null;
		this._accumDepth = null;
		this._accumCount = null;
		this._hiZ = null;
		this._hiZLevels = [];
		this._hiZBuildParams = [];
		this._boundHiZParams = null;
		this._width = 0;
		this._height = 0;
		this._outWidth = 0;
		this._outHeight = 0;
		this._upsampleN = 1;
		this._jitterX = 0;
		this._jitterY = 0;
		this._view = null;
		this._viewProjection = null;
		this._projection = null;
		this._inverseProjection = null;
		this._projectedDepth = false;
		this._reverseDepth = false;
		this._projectedDepthSpan = new Float32Array([0, 1]);
		this._near = .1;
		this._far = 1e3;
		this._focalX = 1e3;
		this._focalY = 1e3;
		this._camX = 0;
		this._camY = 0;
		this._camZ = 0;
		this._viewZMin = .1;
		this._viewZMax = 1e3;
		this._projZ = new Float32Array([
			0,
			1,
			0,
			0
		]);
		this._frameIndex = 0;
		this._parts = null;
		this._partBuffers = [];
		this._partUseFrames = [];
		this._partSlot = 0;
		this._partCount = 0;
		this._prevPartData = /* @__PURE__ */ new Float32Array(0);
		this._accumGeneration = 0;
		this._lastRenderedGeneration = -1;
		this._prevVp = /* @__PURE__ */ new Float32Array(16);
		this._hasPrevVp = false;
		/** Cap on each output pixel's accumulated sample count (clamped to 1..65535). Past the cap later
		* samples blend in at 1/(cap+1), so the image keeps refreshing instead of freezing. */
		this.maxAccumFrames = 255;
		this._engine = engine;
		this._preprocessBindings = {
			means: {
				group: 0,
				binding: 0
			},
			colorOpacity: {
				group: 0,
				binding: 1
			},
			weights: {
				group: 0,
				binding: 2
			},
			gsData: {
				group: 0,
				binding: 3
			},
			uniforms: {
				group: 0,
				binding: 4
			},
			cov3d: {
				group: 0,
				binding: 5
			},
			sh: {
				group: 0,
				binding: 6
			},
			parts: {
				group: 0,
				binding: 7
			},
			hiZ: {
				group: 0,
				binding: 8
			}
		};
		this._scanBlocksCs = new ComputeShader("gpsScanBlocks", engine, "gpsScanBlocks", { bindingsMapping: {
			weights: {
				group: 0,
				binding: 0
			},
			cdf: {
				group: 0,
				binding: 1
			},
			blockSums: {
				group: 0,
				binding: 2
			}
		} });
		this._scanSumsCs = new ComputeShader("gpsScanSums", engine, "gpsScanSums", { bindingsMapping: {
			blockSums: {
				group: 0,
				binding: 0
			},
			pointCount: {
				group: 0,
				binding: 1
			},
			indirectArgs: {
				group: 0,
				binding: 2
			}
		} });
		this._scanAddCs = new ComputeShader("gpsScanAdd", engine, "gpsScanAdd", { bindingsMapping: {
			cdf: {
				group: 0,
				binding: 0
			},
			blockSums: {
				group: 0,
				binding: 1
			}
		} });
		this._partitionCs = new ComputeShader("gpsPartition", engine, "gpsPartition", { bindingsMapping: {
			cdf: {
				group: 0,
				binding: 0
			},
			pointCount: {
				group: 0,
				binding: 1
			},
			partTable: {
				group: 0,
				binding: 2
			}
		} });
		this._hiZBuildCs = new ComputeShader("gpsHiZBuild", engine, "gpsHiZBuild", { bindingsMapping: {
			hiZ: {
				group: 0,
				binding: 0
			},
			params: {
				group: 0,
				binding: 1
			}
		} });
		const splatBindings = {
			cdf: {
				group: 0,
				binding: 0
			},
			gsData: {
				group: 0,
				binding: 1
			},
			imageBuffer: {
				group: 0,
				binding: 2
			},
			uniforms: {
				group: 0,
				binding: 3
			},
			pointCount: {
				group: 0,
				binding: 4
			},
			partTable: {
				group: 0,
				binding: 5
			}
		};
		this._splatCs = new ComputeShader("gpsSplat", engine, "gpsSplat", { bindingsMapping: splatBindings });
		const resolveBindings = {
			accumBuffer: {
				group: 0,
				binding: 0
			},
			params: {
				group: 0,
				binding: 1
			},
			imageBuffer: {
				group: 0,
				binding: 2
			},
			accumDepth: {
				group: 0,
				binding: 3
			},
			hiZ: {
				group: 0,
				binding: 4
			},
			accumCount: {
				group: 0,
				binding: 5
			}
		};
		this._resolveCs = new ComputeShader("gpsResolve", engine, "gpsResolve", { bindingsMapping: resolveBindings });
		this._uniforms = new UniformBuffer(engine);
		this._uniforms.addUniform("view", 16);
		this._uniforms.addUniform("viewProjection", 16);
		this._uniforms.addUniform("resNearFar", 4);
		this._uniforms.addUniform("params0", 4);
		this._uniforms.addUniform("focal", 4);
		this._uniforms.addUniform("camPosDeg", 4);
		this._uniforms.addUniform("depthNorm", 4);
		this._uniforms.addUniform("hiZInfo", 4);
		this._uniforms.addUniform("misc", 4);
		this._uniforms.addUniform("pixelMap", 4);
		this._uniforms.addUniform("projection", 16);
		this._uniforms.addUniform("inverseProjection", 16);
		this._uniforms.addUniform("projectedDepth", 4);
		this._resolveParams = new UniformBuffer(engine);
		this._resolveParams.addUniform("resolution", 2);
		this._resolveParams.addUniform("outResolution", 2);
		this._resolveParams.addUniform("depthNorm", 2);
		this._resolveParams.addUniform("colorMask", 2);
		this._resolveParams.addUniform("upsample", 4);
		this._resolveParams.addUniform("misc2", 4);
		this._resolveParams.addUniform("projZ", 4);
		this._resolveParams.addUniform("inverseProjection", 16);
		this._resolveParams.addUniform("occlusion", 4);
		this._pointCount = new StorageBuffer(engine, 4 * Uint32Array.BYTES_PER_ELEMENT);
		this._indirectArgs = new StorageBuffer(engine, 3 * Uint32Array.BYTES_PER_ELEMENT, 98);
		this._partition = new StorageBuffer(engine, 65537 * Uint32Array.BYTES_PER_ELEMENT);
		this._createPreprocessCs(0);
		this._splatCs.setUniformBuffer("uniforms", this._uniforms);
		this._resolveCs.setUniformBuffer("params", this._resolveParams);
		this._scanSumsCs.setStorageBuffer("pointCount", this._pointCount);
		this._scanSumsCs.setStorageBuffer("indirectArgs", this._indirectArgs);
		this._partitionCs.setStorageBuffer("pointCount", this._pointCount);
		this._partitionCs.setStorageBuffer("partTable", this._partition);
		this._splatCs.setStorageBuffer("pointCount", this._pointCount);
		this._splatCs.setStorageBuffer("partTable", this._partition);
	}
	/**
	* (Re)creates the preprocess shader so only the asset's SH bands are compiled.
	* @param shDegree the asset's SH degree
	*/
	_createPreprocessCs(shDegree) {
		this._preprocessShDegree = shDegree;
		const bindings = { ...this._preprocessBindings };
		if (shDegree <= 0) delete bindings.sh;
		this._preprocessCs = new ComputeShader("gpsPreprocess", this._engine, "gpsPreprocess", {
			bindingsMapping: bindings,
			defines: ["#define SH_DEGREE " + shDegree]
		});
		this._preprocessCs.setUniformBuffer("uniforms", this._uniforms);
		if (this._parts) this._preprocessCs.setStorageBuffer("parts", this._parts);
		if (this._hiZ) this._preprocessCs.setStorageBuffer("hiZ", this._hiZ);
	}
	/**
	* The resolved, full-float accumulation buffer (`array<vec4f>`, row-major, y * width + x). Bound
	* read-only by the blit material's fragment shader. Null until the first render.
	*/
	get accumBuffer() {
		return this._accumBuffer;
	}
	/**
	* Per-pixel resolved surface depth (NDC z in the scene's convention), bound read-only by the blit
	* material to write fragDepth for compositing. Null until the first render.
	*/
	get accumDepthBuffer() {
		return this._accumDepth;
	}
	/**
	* Number of compute frames successfully dispatched since this renderer was created.
	* This does not reset when accumulated samples are invalidated.
	* @returns the lifetime successful-dispatch count
	*/
	get renderedFrameCount() {
		return this._frameIndex;
	}
	/**
	* Changes whenever accumulated samples are invalidated (camera, parts, data, density or output size).
	* A change of the upscale factor alone does not bump it; callers must reset accumulation. Wraps at 65536.
	* @returns the current accumulation generation
	*/
	get accumulationVersion() {
		return this._accumGeneration;
	}
	/**
	* Number of frames required to visit every output pixel once at the current render scale.
	* @returns the current jitter-cycle length, `N * N`
	*/
	get pixelCycleLength() {
		return this._upsampleN * this._upsampleN;
	}
	/**
	* Reads back the total emitted point count from the last dispatched frame (async GPU readback). Used by
	* the budget-driven auto render-scale controller.
	* @returns the emitted point count (0 if never dispatched)
	*/
	async readPointCountAsync() {
		const data = await this._pointCount.read(0, Uint32Array.BYTES_PER_ELEMENT);
		return new Uint32Array(data.buffer, data.byteOffset, 1)[0];
	}
	/** Current internal render width, in pixels. */
	get width() {
		return this._width;
	}
	/** Current internal render height, in pixels. */
	get height() {
		return this._height;
	}
	/** Output (full) width the accumulation buffer is sized to (what the blit samples). */
	get outputWidth() {
		return this._outWidth;
	}
	/** Output (full) height the accumulation buffer is sized to. */
	get outputHeight() {
		return this._outHeight;
	}
	/** Number of Gaussians currently loaded. */
	get gaussianCount() {
		return this._gaussianCount;
	}
	/**
	* Whether the whole compute pipeline is compiled and ready to dispatch.
	* @returns true once every compute shader is ready
	*/
	isReady() {
		return this._preprocessCs.isReady() && this._scanBlocksCs.isReady() && this._scanSumsCs.isReady() && this._scanAddCs.isReady() && this._partitionCs.isReady() && this._splatCs.isReady() && this._resolveCs.isReady() && (!this.occlusionCulling || this._hiZBuildCs.isReady());
	}
	/**
	* Uploads decoded splat data into per-Gaussian GPU buffers, replacing any previous data.
	* @param means packed positions, 4 floats per Gaussian (x, y, z, unused)
	* @param cov3d packed 3D covariance, 4 u32 per Gaussian (3 f16 pairs of Sigma/factor + f32 factor)
	* @param colorOpacity packed RGBA8 base color + opacity, 1 u32 per Gaussian
	* @param sh 8-bit-quantized SH coefficients packed 4 bytes/u32 (GPS_SH_WORDS per Gaussian), or null
	* @param shDegree spherical-harmonics degree (0 = view-independent color)
	* @param count number of Gaussians
	*/
	updateSplats(means, cov3d, colorOpacity, sh, shDegree, count) {
		this._disposeGaussianBuffers();
		this._gaussianCount = count;
		this._shDegree = sh ? shDegree : 0;
		if (this._shDegree !== this._preprocessShDegree) this._createPreprocessCs(this._shDegree);
		if (count === 0) return;
		this._numBlocks = Math.ceil(count / ScanBlockSize);
		const engine = this._engine;
		this._means = new StorageBuffer(engine, count * 4 * Float32Array.BYTES_PER_ELEMENT);
		this._means.update(means);
		this._cov3d = new StorageBuffer(engine, count * 4 * Uint32Array.BYTES_PER_ELEMENT);
		this._cov3d.update(cov3d);
		if (sh && this._shDegree > 0) {
			this._sh = new StorageBuffer(engine, sh.byteLength);
			this._sh.update(sh);
		} else this._sh = new StorageBuffer(engine, Float32Array.BYTES_PER_ELEMENT);
		this._colorOpacity = new StorageBuffer(engine, count * Uint32Array.BYTES_PER_ELEMENT);
		this._colorOpacity.update(colorOpacity);
		this._weights = new StorageBuffer(engine, count * Uint32Array.BYTES_PER_ELEMENT);
		this._cdf = new StorageBuffer(engine, count * Uint32Array.BYTES_PER_ELEMENT);
		this._blockSums = new StorageBuffer(engine, this._numBlocks * Uint32Array.BYTES_PER_ELEMENT);
		this._gsData = new StorageBuffer(engine, count * 64);
		this._preprocessCs.setStorageBuffer("means", this._means);
		this._preprocessCs.setStorageBuffer("colorOpacity", this._colorOpacity);
		this._preprocessCs.setStorageBuffer("weights", this._weights);
		this._preprocessCs.setStorageBuffer("gsData", this._gsData);
		this._preprocessCs.setStorageBuffer("cov3d", this._cov3d);
		if (this._shDegree > 0) this._preprocessCs.setStorageBuffer("sh", this._sh);
		this._scanBlocksCs.setStorageBuffer("weights", this._weights);
		this._scanBlocksCs.setStorageBuffer("cdf", this._cdf);
		this._scanBlocksCs.setStorageBuffer("blockSums", this._blockSums);
		this._scanSumsCs.setStorageBuffer("blockSums", this._blockSums);
		this._scanAddCs.setStorageBuffer("cdf", this._cdf);
		this._scanAddCs.setStorageBuffer("blockSums", this._blockSums);
		this._partitionCs.setStorageBuffer("cdf", this._cdf);
		this._splatCs.setStorageBuffer("cdf", this._cdf);
		this._splatCs.setStorageBuffer("gsData", this._gsData);
		this.resetAccumulation();
	}
	/** Restarts progressive accumulation; each output pixel is overwritten on its next visit. The cached
	* view-projection is kept, otherwise the next {@link renderToBuffer} would detect a move and reset again. */
	resetAccumulation() {
		this._accumGeneration = this._accumGeneration + 1 & 65535;
	}
	/**
	* Sets the camera state used to project Gaussians on the next render.
	* @param view world-to-view matrix
	* @param viewProjection world-to-clip matrix
	* @param near near plane distance
	* @param far far plane distance
	* @param focalX horizontal focal length in pixels
	* @param focalY vertical focal length in pixels
	* @param camX camera world position x
	* @param camY camera world position y
	* @param camZ camera world position z
	* @param viewZMin the model's minimum view-space depth this frame (depth-key normalization range)
	* @param viewZMax the model's maximum view-space depth this frame
	*/
	setCamera(view, viewProjection, near, far, focalX, focalY, camX, camY, camZ, viewZMin, viewZMax) {
		this._view = view;
		this._viewProjection = viewProjection;
		this._near = near;
		this._far = far;
		this._focalX = focalX;
		this._focalY = focalY;
		this._camX = camX;
		this._camY = camY;
		this._camZ = camZ;
		this._viewZMin = viewZMin;
		this._viewZMax = viewZMax;
	}
	/**
	* Sets the projection matrix's z-row (column-major m10, m11, m14, m15), used by resolve to map the
	* view-z depth key back to ndc.z for fragDepth (it encodes the reverse-Z / half-Z convention).
	* @param m10 projection.m[10]
	* @param m11 projection.m[11]
	* @param m14 projection.m[14]
	* @param m15 projection.m[15]
	*/
	setProjectionZ(m10, m11, m14, m15) {
		this._projZ[0] = m10;
		this._projZ[1] = m11;
		this._projZ[2] = m14;
		this._projZ[3] = m15;
		this._projection = null;
		this._inverseProjection = null;
		this._projectedDepth = false;
	}
	/**
	* Sets the full projection for covariance, per-pixel depth and oblique clipping.
	* @param projection camera projection matrix
	* @param inverseProjection inverse of the projection matrix
	* @param reverseDepth whether larger NDC depth values are nearer
	*/
	setProjectionMatrix(projection, inverseProjection, reverseDepth = false) {
		const m = projection.m;
		this.setProjectionZ(m[10], m[11], m[14], m[15]);
		this._projection = projection;
		this._inverseProjection = inverseProjection;
		this._projectedDepth = _HasGaussianPointSplattingProjectedDepth(projection);
		this._reverseDepth = reverseDepth;
	}
	/** Bounds projected depth over the model's view-z interval and padded jitter grid, reusing the result.
	* @param maxX maximum NDC x covered by the grid
	* @param maxY maximum NDC y covered by the grid
	* @returns the nearest-first projected depth range for quantization
	*/
	_getProjectedDepthSpan(maxX = 1, maxY = 1) {
		const m = this._inverseProjection.m;
		const sign = this.rightHandedSystem ? -1 : 1;
		const z0 = sign * this._viewZMin;
		const z1 = sign * this._viewZMax;
		if ((m[10] - z0 * m[11]) * (m[10] - z1 * m[11]) <= 0) {
			this._projectedDepthSpan[0] = 0;
			this._projectedDepthSpan[1] = 1;
			return this._projectedDepthSpan;
		}
		let min = 1;
		let max = 0;
		for (let corner = 0; corner < 8; corner++) {
			const x = corner & 1 ? maxX : -1;
			const y = corner & 2 ? maxY : -1;
			const z = corner & 4 ? z1 : z0;
			const depth = (z * (m[3] * x + m[7] * y + m[15]) - (m[2] * x + m[6] * y + m[14])) / (m[10] - z * m[11]);
			const ordered = Math.max(0, Math.min(1, this._reverseDepth ? 1 - depth : depth));
			min = Math.min(min, ordered);
			max = Math.max(max, ordered);
		}
		this._projectedDepthSpan[0] = min;
		this._projectedDepthSpan[1] = Math.max(min + 1e-6, max);
		return this._projectedDepthSpan;
	}
	/**
	* Checks part inputs without changing the current accumulation or dispatch buffers.
	* @param packed packed part records
	* @param count number of parts
	* @returns whether these inputs match the current renderer state
	* @internal
	*/
	_matchesPartData(packed, count) {
		const floats = count * 40;
		if (!this._parts || this._partCount !== count || this._prevPartData.length !== floats) return false;
		for (let i = 0; i < floats; i++) if (this._prevPartData[i] !== packed[i]) return false;
		return true;
	}
	/**
	* Uploads the per-part records (see GpsPart) and restarts accumulation when they changed.
	* @param packed part records, `count * 40` floats (world matrix + visibility + 5 debug rows per part)
	* @param count number of parts (at least 1)
	*/
	setPartData(packed, count) {
		const engine = this._engine;
		const floats = count * 40;
		const changed = !this._matchesPartData(packed, count);
		if (this._partCount !== count) {
			this._disposePartBuffers();
			this._partCount = count;
		}
		const frameId = engine.frameId;
		if (!changed) {
			if (this._parts) this._partUseFrames[this._partSlot] = frameId;
			return;
		}
		if (this._prevPartData.length !== floats) this._prevPartData = new Float32Array(floats);
		this._prevPartData.set(packed);
		this.resetAccumulation();
		if (!this._parts || this._partUseFrames[this._partSlot] === frameId) {
			let slot = 0;
			while (slot < this._partBuffers.length && this._partUseFrames[slot] === frameId) slot++;
			if (slot === this._partBuffers.length) {
				this._partBuffers.push(new StorageBuffer(engine, floats * Float32Array.BYTES_PER_ELEMENT));
				this._partUseFrames.push(-1);
			}
			this._partSlot = slot;
			this._parts = this._partBuffers[slot];
			this._preprocessCs.setStorageBuffer("parts", this._parts);
		}
		this._partUseFrames[this._partSlot] = frameId;
		this._parts.update(packed);
	}
	_disposePartBuffers() {
		for (const buffer of this._partBuffers) buffer.dispose();
		this._partBuffers.length = 0;
		this._partUseFrames.length = 0;
		this._partSlot = 0;
		this._parts = null;
	}
	_ensurePixelBuffers(width, height, outWidth, outHeight) {
		const engine = this._engine;
		const renderChanged = width !== this._width || height !== this._height || !this._imageBuffer;
		const outChanged = outWidth !== this._outWidth || outHeight !== this._outHeight || !this._accumBuffer;
		if (renderChanged) {
			this._width = width;
			this._height = height;
			const pixelCount = width * height;
			this._imageBuffer?.dispose();
			this._imageBuffer = new StorageBuffer(engine, pixelCount * Uint32Array.BYTES_PER_ELEMENT);
			const seed = new Uint32Array(pixelCount);
			seed.fill(DepthClearSentinel);
			this._imageBuffer.update(seed);
			this._splatCs.setStorageBuffer("imageBuffer", this._imageBuffer);
			this._resolveCs.setStorageBuffer("imageBuffer", this._imageBuffer);
		}
		if (!this._hiZ || this.occlusionCulling !== this._hiZLevels.length > 0 || this.occlusionCulling && renderChanged) {
			this._hiZLevels = [];
			let hiZOffset = 1;
			if (this.occlusionCulling) {
				hiZOffset = 0;
				const numLevels = Math.floor(Math.log2(Math.max(width, height))) + 1;
				for (let l = 0; l < numLevels; l++) {
					const lw = Math.max(1, width >> l);
					const lh = Math.max(1, height >> l);
					this._hiZLevels.push({
						offset: hiZOffset,
						w: lw,
						h: lh
					});
					hiZOffset += lw * lh;
				}
			}
			this._hiZ?.dispose();
			this._hiZ = new StorageBuffer(engine, hiZOffset * Float32Array.BYTES_PER_ELEMENT);
			this._hiZ.update(new Float32Array(hiZOffset).fill(1e30));
			this._preprocessCs.setStorageBuffer("hiZ", this._hiZ);
			this._resolveCs.setStorageBuffer("hiZ", this._hiZ);
			this._hiZBuildCs.setStorageBuffer("hiZ", this._hiZ);
			for (const ub of this._hiZBuildParams) ub.dispose();
			this._hiZBuildParams = [];
			this._boundHiZParams = null;
			for (let l = 1; l < this._hiZLevels.length; l++) {
				const src = this._hiZLevels[l - 1];
				const dst = this._hiZLevels[l];
				const ub = new UniformBuffer(engine);
				ub.addUniform("src", 4);
				ub.addUniform("dst", 4);
				ub.updateUInt4("src", src.offset, src.w, src.h, 0);
				ub.updateUInt4("dst", dst.offset, dst.w, dst.h, 0);
				ub.update();
				this._hiZBuildParams.push(ub);
			}
		}
		if (outChanged) {
			this._outWidth = outWidth;
			this._outHeight = outHeight;
			const outCount = outWidth * outHeight;
			this._accumBuffer?.dispose();
			this._accumBuffer = new StorageBuffer(engine, outCount * 4 * Float32Array.BYTES_PER_ELEMENT);
			this._accumDepth?.dispose();
			this._accumDepth = new StorageBuffer(engine, outCount * Float32Array.BYTES_PER_ELEMENT);
			this._accumCount?.dispose();
			this._accumCount = new StorageBuffer(engine, outCount * Uint32Array.BYTES_PER_ELEMENT);
			this._resolveCs.setStorageBuffer("accumBuffer", this._accumBuffer);
			this._resolveCs.setStorageBuffer("accumDepth", this._accumDepth);
			this._resolveCs.setStorageBuffer("accumCount", this._accumCount);
			this.resetAccumulation();
		}
	}
	/**
	* Runs the per-frame GPS compute pipeline for the given viewport, leaving the result in
	* {@link accumBuffer}. Allocates/resizes buffers on demand.
	* @param width internal render (low) width in pixels; must be `ceil(outWidth / upsampleN)`
	* @param height internal render (low) height in pixels; must be `ceil(outHeight / upsampleN)`
	* @param outWidth output (full) width the accumulation is reconstructed at
	* @param outHeight output (full) height
	* @param upsampleN integer upscale factor; 1 = no upsampling
	* @param jitterX this frame's sub-cell offset x in [0, N)
	* @param jitterY this frame's sub-cell offset y in [0, N)
	* @returns true if the pipeline dispatched, false if it was not ready / had nothing to draw
	*/
	renderToBuffer(width, height, outWidth = width, outHeight = height, upsampleN = 1, jitterX = 0, jitterY = 0) {
		if (width <= 0 || height <= 0 || outWidth <= 0 || outHeight <= 0) return false;
		this._upsampleN = Math.max(1, Math.round(upsampleN));
		this._jitterX = jitterX;
		this._jitterY = jitterY;
		this._ensurePixelBuffers(width, height, outWidth, outHeight);
		if (this._gaussianCount === 0 || !this._parts || !this._view || !this._viewProjection || !this.isReady()) return false;
		const vp = this._viewProjection.m;
		let moved = !this._hasPrevVp;
		for (let k = 0; k < 16; k++) if (Math.abs(vp[k] - this._prevVp[k]) > 1e-5) {
			moved = true;
			break;
		}
		if (moved) {
			this.resetAccumulation();
			this._prevVp.set(vp);
			this._hasPrevVp = true;
		}
		const moving = this._accumGeneration !== this._lastRenderedGeneration;
		this._lastRenderedGeneration = this._accumGeneration;
		const n = this._upsampleN;
		const pixelOffsetX = (n / 2 - this._jitterX - .5) / n;
		const pixelOffsetY = (n / 2 - this._jitterY - .5) / n;
		const colorMask = Math.imul(this._frameIndex + 1, 2654435761) >>> 16 & 65535;
		const colorRange = this._shDegree > 0 ? 8 : 1;
		this._uniforms.updateMatrix("view", this._view);
		this._uniforms.updateMatrix("viewProjection", this._viewProjection);
		this._uniforms.updateFloat4("resNearFar", width, height, this._near, this._far);
		this._uniforms.updateFloat4("params0", this._gaussianCount, this.kernelSize * .25 / (n * n), this.pointScale, this._frameIndex % 65536);
		this._uniforms.updateFloat4("focal", this._focalX, this._focalY, this.rightHandedSystem ? 1 : 0, this.isOrthographic ? 1 : 0);
		this._uniforms.updateFloat4("camPosDeg", this._camX, this._camY, this._camZ, this._shDegree);
		this._uniforms.updateFloat4("depthNorm", this._viewZMin, this._viewZMax, this.debugActive, this.compensation ? 1 : 0);
		this._uniforms.updateFloat4("hiZInfo", width, height, this._hiZLevels.length, this.occlusionCulling && !moving ? 1 : 0);
		const projectionMode = (this._projection ? 1 : 0) | (this._projectedDepth ? 2 : 0) | (this._reverseDepth ? 4 : 0);
		const depthSpan = this._projectedDepth ? this._getProjectedDepthSpan(Math.max(1, 2 * width * n / this._outWidth - 1), Math.max(1, 2 * height * n / this._outHeight - 1)) : null;
		this._uniforms.updateFloat4("misc", n, this.minPixelSize, colorMask, projectionMode);
		this._uniforms.updateFloat4("pixelMap", this._outWidth / n, this._outHeight / n, pixelOffsetX, pixelOffsetY);
		if (this._projection && this._inverseProjection) {
			this._uniforms.updateMatrix("projection", this._projection);
			this._uniforms.updateMatrix("inverseProjection", this._inverseProjection);
		}
		this._uniforms.updateFloat4("projectedDepth", depthSpan?.[0] ?? 0, depthSpan?.[1] ?? 1, colorRange, 0);
		this._uniforms.update();
		this._resolveParams.updateFloat2("resolution", width, height);
		this._resolveParams.updateFloat2("outResolution", this._outWidth, this._outHeight);
		this._resolveParams.updateFloat2("depthNorm", depthSpan?.[0] ?? this._viewZMin, depthSpan?.[1] ?? this._viewZMax);
		this._resolveParams.updateFloat2("colorMask", colorMask, colorRange);
		this._resolveParams.updateFloat4("upsample", n, this._jitterX, this._jitterY, this._accumGeneration);
		this._resolveParams.updateFloat4("misc2", Math.max(1, Math.min(65535, Math.floor(this.maxAccumFrames))), moving ? 1 : 0, this._reverseDepth ? 1 : 0, this._projectedDepth ? 1 : 0);
		const zSign = this.rightHandedSystem ? -1 : 1;
		this._resolveParams.updateFloat4("projZ", this._projZ[0] * zSign, this._projZ[1] * zSign, this._projZ[2], this._projZ[3]);
		if (this._inverseProjection) this._resolveParams.updateMatrix("inverseProjection", this._inverseProjection);
		this._resolveParams.updateFloat4("occlusion", this.occlusionCulling ? 1 : 0, 0, 0, 0);
		this._resolveParams.update();
		const groupsG = Math.ceil(this._gaussianCount / WorkgroupSize);
		this._partUseFrames[this._partSlot] = this._engine.frameId;
		this._preprocessCs.dispatch(Math.min(groupsG, MaxDispatchGroupsPerDimension), Math.ceil(groupsG / MaxDispatchGroupsPerDimension), 1);
		this._scanBlocksCs.dispatch(Math.min(this._numBlocks, MaxDispatchGroupsPerDimension), Math.ceil(this._numBlocks / MaxDispatchGroupsPerDimension), 1);
		this._scanSumsCs.dispatch(1, 1, 1);
		this._scanAddCs.dispatch(Math.min(groupsG, MaxDispatchGroupsPerDimension), Math.ceil(groupsG / MaxDispatchGroupsPerDimension), 1);
		this._partitionCs.dispatch(Math.ceil(65537 / WorkgroupSize), 1, 1);
		this._splatCs.dispatchIndirect(this._indirectArgs);
		this._resolveCs.dispatch(Math.ceil(width / 8), Math.ceil(height / 8), 1);
		if (this.occlusionCulling) for (let l = 1; l < this._hiZLevels.length; l++) {
			const dst = this._hiZLevels[l];
			const params = this._hiZBuildParams[l - 1];
			if (params !== this._boundHiZParams) {
				this._hiZBuildCs.setUniformBuffer("params", params);
				this._boundHiZParams = params;
			}
			this._hiZBuildCs.dispatch(Math.ceil(dst.w / 8), Math.ceil(dst.h / 8), 1);
		}
		this._frameIndex++;
		return true;
	}
	_disposeGaussianBuffers() {
		this._means?.dispose();
		this._colorOpacity?.dispose();
		this._cov3d?.dispose();
		this._sh?.dispose();
		this._weights?.dispose();
		this._gsData?.dispose();
		this._cdf?.dispose();
		this._blockSums?.dispose();
		this._means = null;
		this._colorOpacity = null;
		this._cov3d = null;
		this._sh = null;
		this._weights = null;
		this._gsData = null;
		this._cdf = null;
		this._blockSums = null;
		this._gaussianCount = 0;
		this._numBlocks = 0;
	}
	/** Releases all GPU resources owned by the renderer. */
	dispose() {
		this._disposeGaussianBuffers();
		this._imageBuffer?.dispose();
		this._accumBuffer?.dispose();
		this._accumDepth?.dispose();
		this._accumCount?.dispose();
		this._accumDepth = null;
		this._imageBuffer = null;
		this._accumBuffer = null;
		this._accumCount = null;
		this._hiZ?.dispose();
		this._hiZ = null;
		this._hiZLevels = [];
		for (const ub of this._hiZBuildParams) ub.dispose();
		this._hiZBuildParams = [];
		this._boundHiZParams = null;
		this._disposePartBuffers();
		this._partCount = 0;
		this._pointCount.dispose();
		this._indirectArgs.dispose();
		this._partition.dispose();
		this._uniforms.dispose();
		this._resolveParams.dispose();
		this._width = 0;
		this._height = 0;
		this._outWidth = 0;
		this._outHeight = 0;
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianPointSplattingBlitMaterial.pure.js
/** This file must only contain pure code and pure imports */
/**
* Composites the resolved Gaussian Point Splatting color over the scene with a fullscreen triangle.
* The result depth-tests against the scene without writing depth. WebGPU only.
*/
var GaussianPointSplattingBlitMaterial = class extends ShaderMaterial {
	/**
	* Creates a new blit material.
	* @param name material name
	* @param scene hosting scene
	*/
	constructor(name, scene) {
		super(name, scene, {
			vertex: "gaussianPointSplattingBlit",
			fragment: "gaussianPointSplattingBlit"
		}, {
			attributes: ["position"],
			uniforms: [
				"resolution",
				"projZ",
				"inverseProjection",
				"useInverseProjection",
				"logarithmicDepthConstant"
			],
			storageBuffers: ["accumBuffer", "accumDepth"],
			shaderLanguage: 1,
			needAlphaBlending: true
		});
		this._resolution = new Vector2();
		this._projZ = new Vector4();
		this.backFaceCulling = false;
		this.alphaMode = 7;
		this.setFloat("logarithmicDepthConstant", 0);
		this.setFloat("useInverseProjection", 0);
	}
	/**
	* Binds the resolved accumulation buffer (premultiplied color + coverage) to sample from.
	* @param buffer the renderer's accumulation buffer
	*/
	setAccumBuffer(buffer) {
		this.setStorageBuffer("accumBuffer", buffer);
	}
	/**
	* Binds the resolved per-pixel surface depth buffer used for fragDepth compositing.
	* @param buffer the renderer's accumulation depth buffer
	*/
	setAccumDepthBuffer(buffer) {
		this.setStorageBuffer("accumDepth", buffer);
	}
	/**
	* Sets the render resolution used to index the accumulation buffer.
	* @param width render width in pixels
	* @param height render height in pixels
	*/
	setResolution(width, height) {
		this.setVector2("resolution", this._resolution.set(width, height));
	}
	/**
	* Sets the active camera's projection matrix z-row, used to recover clip-space w for logarithmic depth.
	* @param m10 projection matrix element [10]
	* @param m11 projection matrix element [11]
	* @param m14 projection matrix element [14]
	* @param m15 projection matrix element [15]
	*/
	setProjectionZ(m10, m11, m14, m15) {
		this.setVector4("projZ", this._projZ.set(m10, m11, m14, m15));
		this.setFloat("useInverseProjection", 0);
	}
	/**
	* Sets the inverse full projection to recover clip-space w for logarithmic depth.
	* @param inverseProjection inverse camera projection matrix
	*/
	setInverseProjection(inverseProjection) {
		this.setMatrix("inverseProjection", inverseProjection);
		this.setFloat("useInverseProjection", 1);
	}
	/**
	* Sets the logarithmic depth constant (2 / log2(camera.maxZ + 1)) so the composite depth-tests against
	* scenes rendered with logarithmic depth. 0 keeps the regular NDC depth.
	* @param constant the logarithmic depth constant, or 0 to disable
	*/
	setLogarithmicDepthConstant(constant) {
		this.setFloat("logarithmicDepthConstant", constant);
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianPointSplattingDepthBlitMaterial.pure.js
/** This file must only contain pure code and pure imports */
/**
* Writes resolved Gaussian Point Splatting depth into a DepthRenderer map with a fullscreen triangle.
* The depth is opaque nearest-surface depth, not the coverage-weighted `alphaBlendedDepth`. WebGPU only.
*/
var GaussianPointSplattingDepthBlitMaterial = class extends ShaderMaterial {
	/**
	* Creates a new depth blit material.
	* @param name material name
	* @param scene hosting scene
	*/
	constructor(name, scene) {
		super(name, scene, {
			vertex: "gaussianPointSplattingBlit",
			fragment: "gaussianPointSplattingDepthBlit"
		}, {
			attributes: ["position"],
			uniforms: [
				"resolution",
				"depthValues",
				"projZ",
				"inverseProjection",
				"useInverseProjection",
				"reverseDepth"
			],
			storageBuffers: ["accumBuffer", "accumDepth"],
			shaderLanguage: 1,
			needAlphaBlending: false
		});
		this._resolution = new Vector2();
		this._projZ = new Vector4();
		this._depthValues = new Vector2();
		this.backFaceCulling = false;
		this.alphaMode = 0;
		this.forceDepthWrite = true;
		this.setFloat("useInverseProjection", 0);
	}
	/**
	* Binds the resolved accumulation buffer; only its coverage channel is read, to reject empty pixels.
	* @param buffer the renderer's accumulation buffer
	*/
	setAccumBuffer(buffer) {
		this.setStorageBuffer("accumBuffer", buffer);
	}
	/**
	* Binds the resolved per-pixel surface depth buffer (NDC z).
	* @param buffer the renderer's accumulation depth buffer
	*/
	setAccumDepthBuffer(buffer) {
		this.setStorageBuffer("accumDepth", buffer);
	}
	/**
	* Sets the render resolution used to index the accumulation buffers.
	* @param width render width in pixels
	* @param height render height in pixels
	*/
	setResolution(width, height) {
		this.setVector2("resolution", this._resolution.set(width, height));
	}
	/**
	* Sets the active camera's projection matrix z-row, used to recover clip-space z from the stored NDC z.
	* @param m10 projection matrix element [10]
	* @param m11 projection matrix element [11]
	* @param m14 projection matrix element [14]
	* @param m15 projection matrix element [15]
	*/
	setProjectionZ(m10, m11, m14, m15) {
		this.setVector4("projZ", this._projZ.set(m10, m11, m14, m15));
		this.setFloat("useInverseProjection", 0);
	}
	/**
	* Sets the inverse full projection to recover clip-space z for the depth metric.
	* @param inverseProjection inverse camera projection matrix
	*/
	setInverseProjection(inverseProjection) {
		this.setMatrix("inverseProjection", inverseProjection);
		this.setFloat("useInverseProjection", 1);
	}
	/**
	* Sets the depth renderer's (minZ, minZ + maxZ) normalization pair.
	* @param minZ the depth metric offset
	* @param minZPlusMaxZ the depth metric divisor
	*/
	setDepthValues(minZ, minZPlusMaxZ) {
		this.setVector2("depthValues", this._depthValues.set(minZ, minZPlusMaxZ));
	}
	/**
	* Sets whether the engine uses a reverse depth buffer (negates clip-space z in the metric).
	* @param reverse true when the engine uses a reverse depth buffer
	*/
	setReverseDepth(reverse) {
		this.setFloat("reverseDepth", reverse ? 1 : 0);
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianSplattingDebugMaterialPlugin.pure.js
/** This file must only contain pure code and pure imports */
/** @internal */
var GaussianSplattingDebugDefines = class extends MaterialDefines {
	constructor() {
		super(...arguments);
		/** Defines whether any debug feature is active */
		this.GS_DBG_ENABLED = false;
		/** Defines whether world-space clipping box is enabled (0: off, 1: on) */
		this.GS_DBG_CLIP = 0;
		/** Defines whether opacity culling is enabled (0: off, 1: on) */
		this.GS_DBG_CULL_OPACITY = 0;
		/** Defines whether size culling is enabled (0: off, 1: on) */
		this.GS_DBG_CULL_SIZE = 0;
		/** Defines whether per-splat opacity scaling is enabled (0: off, 1: on) */
		this.GS_DBG_OPACITY_SCALE = 0;
		/** Defines whether opacity saturation (flat disk) is enabled (0: off, 1: on) */
		this.GS_DBG_OPACITY_SATURATE = 0;
		/** Defines whether the DC (base) SH color is included (0: off, 1: on) */
		this.GS_DBG_SH_DC = 1;
		/** Defines whether SH band 1 contribution is included (0: off, 1: on) */
		this.GS_DBG_SH_ORDER1 = 1;
		/** Defines whether SH band 2 contribution is included (0: off, 1: on) */
		this.GS_DBG_SH_ORDER2 = 1;
		/** Defines whether SH band 3 contribution is included (0: off, 1: on) */
		this.GS_DBG_SH_ORDER3 = 1;
		/** Defines whether SH band 4 contribution is included (0: off, 1: on) */
		this.GS_DBG_SH_ORDER4 = 1;
	}
};
var _MutableValuesPerSlot = 10;
/**
* Debug plugin for GaussianSplattingMaterial.
* Provides runtime controls for clipping, opacity/size culling, opacity scaling,
* opacity saturation, and per-SH-order toggling. All features are gated behind
* the GS_DBG_ENABLED shader define — when every option is at its default value
* the define is absent and the shader compiles to identical code as without the plugin.
*
* In compound mode (partCount \> 0), per-part overrides can be set via setPartOptions().
* Global settings act as defaults; per-part settings override them for that part index.
*/
var GaussianSplattingDebugMaterialPlugin = class extends MaterialPluginBase {
	/**
	* Creates a new GaussianSplattingDebugMaterialPlugin.
	* @param material The GaussianSplattingMaterial to attach the plugin to.
	*/
	constructor(material) {
		super(material, "GaussianSplattingDebug", 200, new GaussianSplattingDebugDefines(), true, true);
		this._clippingBox = null;
		this._opacityCulling = null;
		this._sizeCulling = null;
		this._opacityScale = 1;
		this._opacitySaturate = false;
		this._shDc = true;
		this._shOrder1 = true;
		this._shOrder2 = true;
		this._shOrder3 = true;
		this._shOrder4 = true;
		this._partCount = 0;
		this._partClippingBoxes = [];
		this._partOpacityCullings = [];
		this._partSizeCullings = [];
		this._partOpacityScales = [];
		this._partOpacitySaturates = [];
		this._partShDcs = [];
		this._partShOrder1s = [];
		this._partShOrder2s = [];
		this._partShOrder3s = [];
		this._partShOrder4s = [];
		this._dbgPartDataTexture = null;
		this._textureDirty = false;
		this._maxPartCount = 0;
		this._resolvedPartData = null;
		this._mutableValuesSnapshot = null;
		this._partArrays = [
			this._partClippingBoxes,
			this._partOpacityCullings,
			this._partSizeCullings,
			this._partOpacityScales,
			this._partOpacitySaturates,
			this._partShDcs,
			this._partShOrder1s,
			this._partShOrder2s,
			this._partShOrder3s,
			this._partShOrder4s
		];
	}
	/**
	* True when any global or per-part debug feature is active.
	* @returns true when debug work is needed
	*/
	get isDebugActive() {
		return this._isAnyFeatureActive();
	}
	/**
	* Returns resolved per-part debug data in the classic `dbgPartData` layout (5 RGBA rows per part).
	* @param partCount current mesh part count
	* @param engine engine used to size the LUT if needed
	* @returns the resolved LUT floats and its per-row part-count stride
	*/
	getResolvedPartData(partCount, engine) {
		if (!this._maxPartCount) this._maxPartCount = GetGaussianSplattingMaxPartCount(engine);
		const mutated = this._refreshMutableValuesSnapshot(partCount);
		if (!this._resolvedPartData || this._resolvedPartData.partCount !== partCount || mutated) this._resolvedPartData = {
			partCount,
			data: this._buildTextureData(partCount),
			maxPartCount: this._maxPartCount
		};
		return this._resolvedPartData;
	}
	/**
	* Stores the current values of every externally mutable debug setting and reports whether any changed.
	* @param partCount current mesh part count
	* @returns true when at least one value differs from the previous call
	*/
	_refreshMutableValuesSnapshot(partCount) {
		const slotCount = partCount + 1;
		let snapshot = this._mutableValuesSnapshot;
		let changed = false;
		if (!snapshot || snapshot.length !== slotCount * _MutableValuesPerSlot) {
			snapshot = new Float64Array(slotCount * _MutableValuesPerSlot);
			this._mutableValuesSnapshot = snapshot;
			changed = true;
		}
		for (let i = 0; i < slotCount; i++) {
			const offset = i * _MutableValuesPerSlot;
			const box = i < partCount ? this._partClippingBoxes[i] ?? this._clippingBox : this._clippingBox;
			if (this._diffMutableValue(snapshot, offset, box ? box.min.x : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 1, box ? box.min.y : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 2, box ? box.min.z : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 3, box ? box.max.x : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 4, box ? box.max.y : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 5, box ? box.max.z : 0)) changed = true;
			const opacityCulling = i < partCount ? this._partOpacityCullings[i] ?? this._opacityCulling : this._opacityCulling;
			if (this._diffMutableValue(snapshot, offset + 6, opacityCulling ? opacityCulling.min : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 7, opacityCulling ? opacityCulling.max : 0)) changed = true;
			const sizeCulling = i < partCount ? this._partSizeCullings[i] ?? this._sizeCulling : this._sizeCulling;
			if (this._diffMutableValue(snapshot, offset + 8, sizeCulling ? sizeCulling.min : 0)) changed = true;
			if (this._diffMutableValue(snapshot, offset + 9, sizeCulling ? sizeCulling.max : 0)) changed = true;
		}
		return changed;
	}
	/**
	* Writes a value into the snapshot and reports whether it replaced a different one.
	* @param snapshot the snapshot buffer
	* @param index the slot index to write
	* @param value the current value
	* @returns true when the stored value changed
	*/
	_diffMutableValue(snapshot, index, value) {
		if (snapshot[index] === value) return false;
		snapshot[index] = value;
		return true;
	}
	_isAnyFeatureActive() {
		return this._clippingBox !== null || this._opacityCulling !== null || this._sizeCulling !== null || this._opacityScale !== 1 || this._opacitySaturate || !this._shDc || !this._shOrder1 || !this._shOrder2 || !this._shOrder3 || !this._shOrder4 || this._partClippingBoxes.some((b) => b !== null) || this._partOpacityCullings.some((b) => b !== null) || this._partSizeCullings.some((b) => b !== null) || this._partOpacityScales.some((s) => s !== null) || this._partOpacitySaturates.some((s) => s !== null) || this._partShDcs.some((s) => s !== null) || this._partShOrder1s.some((s) => s !== null) || this._partShOrder2s.some((s) => s !== null) || this._partShOrder3s.some((s) => s !== null) || this._partShOrder4s.some((s) => s !== null);
	}
	_markDirty() {
		this.markAllDefinesAsDirty();
		this._textureDirty = true;
		this._resolvedPartData = null;
	}
	/**
	* Number of parts in compound mode. Set automatically by GaussianSplattingDebugger.addMesh().
	* When 0 (non-compound), setPartOptions() logs an error.
	* @returns the part count
	*/
	get partCount() {
		return this._partCount;
	}
	set partCount(count) {
		if (this._partCount !== count) {
			this._partCount = count;
			this._markDirty();
		}
	}
	/**
	* Sets per-part debug overrides for the given part index.
	* Only valid on compound meshes (partCount \> 0); logs an error otherwise.
	* @param partIndex The zero-based part index.
	* @param options Partial set of debug options to override for this part.
	*/
	setPartOptions(partIndex, options) {
		if (this._partCount === 0) {
			Logger.Error("GaussianSplattingDebugMaterialPlugin.setPartOptions: called on a non-compound mesh. partCount is 0.");
			return;
		}
		if (options.clippingBox !== void 0) this._partClippingBoxes[partIndex] = options.clippingBox;
		if (options.opacityCulling !== void 0) this._partOpacityCullings[partIndex] = options.opacityCulling;
		if (options.sizeCulling !== void 0) this._partSizeCullings[partIndex] = options.sizeCulling;
		if (options.opacityScale !== void 0) this._partOpacityScales[partIndex] = options.opacityScale;
		if (options.opacitySaturate !== void 0) this._partOpacitySaturates[partIndex] = options.opacitySaturate;
		if (options.shDc !== void 0) this._partShDcs[partIndex] = options.shDc;
		if (options.shOrder1 !== void 0) this._partShOrder1s[partIndex] = options.shOrder1;
		if (options.shOrder2 !== void 0) this._partShOrder2s[partIndex] = options.shOrder2;
		if (options.shOrder3 !== void 0) this._partShOrder3s[partIndex] = options.shOrder3;
		if (options.shOrder4 !== void 0) this._partShOrder4s[partIndex] = options.shOrder4;
		this._markDirty();
	}
	/**
	* Clears all per-part debug overrides for the given part index,
	* falling back to global settings.
	* @param partIndex The zero-based part index.
	*/
	clearPartOptions(partIndex) {
		this._partClippingBoxes[partIndex] = null;
		this._partOpacityCullings[partIndex] = null;
		this._partSizeCullings[partIndex] = null;
		this._partOpacityScales[partIndex] = null;
		this._partOpacitySaturates[partIndex] = null;
		this._partShDcs[partIndex] = null;
		this._partShOrder1s[partIndex] = null;
		this._partShOrder2s[partIndex] = null;
		this._partShOrder3s[partIndex] = null;
		this._partShOrder4s[partIndex] = null;
		this._markDirty();
	}
	/**
	* Removes the per-part override slot at `removedIndex` and shifts all higher-indexed
	* slots down by one, keeping the arrays aligned with the compound mesh's new part layout.
	* @param removedIndex The original (pre-removal) part index.
	* @internal
	*/
	shiftPartOptions(removedIndex) {
		for (const arr of this._partArrays) if (removedIndex < arr.length) arr.splice(removedIndex, 1);
		this._markDirty();
	}
	/**
	* World-space axis-aligned clipping box. Splats outside are not rendered.
	* Set to null to disable clipping.
	* Example: `{ min: new Vector3(-2,-2,-2), max: new Vector3(2,2,2) }`
	*/
	get clippingBox() {
		return this._clippingBox;
	}
	set clippingBox(value) {
		this._clippingBox = value;
		this._markDirty();
	}
	/**
	* Opacity culling range [0..1]. Splats whose stored opacity falls outside this
	* range are not rendered. Set to null to disable.
	*/
	get opacityCulling() {
		return this._opacityCulling;
	}
	set opacityCulling(value) {
		this._opacityCulling = value;
		this._markDirty();
	}
	/**
	* Size culling range. Size is pow(|det(Σ)|, 1/6) of the 3D covariance matrix,
	* equal to the geometric mean of the principal radii. Use GaussianSplattingMeshBase.splatSizeRange
	* to find the asset's range. Set to null to disable.
	*/
	get sizeCulling() {
		return this._sizeCulling;
	}
	set sizeCulling(value) {
		this._sizeCulling = value;
		this._markDirty();
	}
	/**
	* Scalar multiplier applied to every splat's opacity after all other modifiers.
	* 1.0 (default) = no change.
	*/
	get opacityScale() {
		return this._opacityScale;
	}
	set opacityScale(value) {
		this._opacityScale = value;
		this._markDirty();
	}
	/**
	* When true, replaces the Gaussian spatial falloff with a flat uniform opacity,
	* making each splat appear as a solid disk with its raw alpha value.
	*/
	get opacitySaturate() {
		return this._opacitySaturate;
	}
	set opacitySaturate(value) {
		this._opacitySaturate = value;
		this._markDirty();
	}
	/** Include the DC (base) color from colorsTexture. Default: true. */
	get shDc() {
		return this._shDc;
	}
	set shDc(value) {
		this._shDc = value;
		this._markDirty();
	}
	/** Include SH band 1 contribution. Default: true. */
	get shOrder1() {
		return this._shOrder1;
	}
	set shOrder1(value) {
		this._shOrder1 = value;
		this._markDirty();
	}
	/** Include SH band 2 contribution. Default: true. */
	get shOrder2() {
		return this._shOrder2;
	}
	set shOrder2(value) {
		this._shOrder2 = value;
		this._markDirty();
	}
	/** Include SH band 3 contribution. Default: true. */
	get shOrder3() {
		return this._shOrder3;
	}
	set shOrder3(value) {
		this._shOrder3 = value;
		this._markDirty();
	}
	/** Include SH band 4 contribution. Default: true. */
	get shOrder4() {
		return this._shOrder4;
	}
	set shOrder4(value) {
		this._shOrder4 = value;
		this._markDirty();
	}
	/**
	* Adds the per-part debug data texture name to the sampler list so the effect can bind it.
	* @param samplers the sampler list to populate
	*/
	getSamplers(samplers) {
		samplers.push("dbgPartData");
	}
	/** @returns the class name of this plugin */
	getClassName() {
		return "GaussianSplattingDebugMaterialPlugin";
	}
	/**
	* @param shaderLanguage the shader language to check
	* @returns true for GLSL and WGSL
	*/
	isCompatible(shaderLanguage) {
		switch (shaderLanguage) {
			case 0:
			case 1: return true;
			default: return false;
		}
	}
	/**
	* Always ready — no async resources.
	* @param _defines unused
	* @param _scene unused
	* @param _engine unused
	* @param _subMesh unused
	* @returns true
	*/
	isReadyForSubMesh(_defines, _scene, _engine, _subMesh) {
		return true;
	}
	/**
	* Sets shader defines from current property state. GS_DBG_ENABLED is set to true
	* only when at least one feature is non-default, ensuring zero overhead otherwise.
	* Sub-flags also check per-part arrays so compound-only overrides activate the correct
	* code paths even when the global setting is at its default.
	* @param defines the defines object
	*/
	prepareDefines(defines) {
		defines.GS_DBG_ENABLED = this._isAnyFeatureActive();
		defines.GS_DBG_CLIP = this._clippingBox !== null || this._partClippingBoxes.some((b) => b !== null) ? 1 : 0;
		defines.GS_DBG_CULL_OPACITY = this._opacityCulling !== null || this._partOpacityCullings.some((b) => b !== null) ? 1 : 0;
		defines.GS_DBG_CULL_SIZE = this._sizeCulling !== null || this._partSizeCullings.some((b) => b !== null) ? 1 : 0;
		defines.GS_DBG_OPACITY_SCALE = this._opacityScale !== 1 || this._partOpacityScales.some((s) => s !== null) ? 1 : 0;
		defines.GS_DBG_OPACITY_SATURATE = this._opacitySaturate || this._partOpacitySaturates.some((s) => s !== null) ? 1 : 0;
		defines.GS_DBG_SH_DC = !this._shDc || this._partShDcs.some((s) => s !== null) ? 0 : 1;
		defines.GS_DBG_SH_ORDER1 = !this._shOrder1 || this._partShOrder1s.some((s) => s !== null) ? 0 : 1;
		defines.GS_DBG_SH_ORDER2 = !this._shOrder2 || this._partShOrder2s.some((s) => s !== null) ? 0 : 1;
		defines.GS_DBG_SH_ORDER3 = !this._shOrder3 || this._partShOrder3s.some((s) => s !== null) ? 0 : 1;
		defines.GS_DBG_SH_ORDER4 = !this._shOrder4 || this._partShOrder4s.some((s) => s !== null) ? 0 : 1;
	}
	/**
	* Returns shader code injections for the debug features.
	* @param shaderType "vertex" or "fragment"
	* @param shaderLanguage GLSL or WGSL
	* @returns map of injection-point name to injected code, or null
	*/
	getCustomCode(shaderType, shaderLanguage = 0) {
		if (shaderLanguage === 1) return this._getCustomCodeWGSL(shaderType);
		return this._getCustomCodeGLSL(shaderType);
	}
	_getCustomCodeGLSL(shaderType) {
		if (shaderType === "vertex") return {
			CUSTOM_VERTEX_DEFINITIONS: `
#if defined(GS_DBG_ENABLED) && GS_DBG_CLIP == 1 && !defined(IS_COMPOUND)
uniform vec3 dbgClipMin;
uniform vec3 dbgClipMax;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_OPACITY == 1 && !defined(IS_COMPOUND)
uniform float dbgMinOpacity;
uniform float dbgMaxOpacity;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_SIZE == 1 && !defined(IS_COMPOUND)
uniform float dbgMinSize;
uniform float dbgMaxSize;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SCALE == 1 && !defined(IS_COMPOUND)
uniform float dbgOpacityScale;
#endif
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
uniform sampler2D dbgPartData;
${GetPartIndexVaryingDeclaration(0)}
#endif
`,
			CUSTOM_VERTEX_UPDATE: `
#if defined(GS_DBG_ENABLED) && GS_DBG_CLIP == 1 && !defined(IS_COMPOUND)
    if (worldPos.x < dbgClipMin.x || worldPos.x > dbgClipMax.x ||
        worldPos.y < dbgClipMin.y || worldPos.y > dbgClipMax.y ||
        worldPos.z < dbgClipMin.z || worldPos.z > dbgClipMax.z) {
        scale = vec2(0.0);
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_OPACITY == 1 && !defined(IS_COMPOUND)
    if (splat.color.w < dbgMinOpacity || splat.color.w > dbgMaxOpacity) {
        scale = vec2(0.0);
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_SIZE == 1 && !defined(IS_COMPOUND)
    {
        float _d0 = splat.covA.x; float _d1 = splat.covA.y; float _d2 = splat.covA.z;
        float _d3 = splat.covA.w; float _d4 = splat.covB.x; float _d5 = splat.covB.y;
        float _det = _d0*(_d3*_d5 - _d4*_d4) - _d1*(_d1*_d5 - _d4*_d2) + _d2*(_d1*_d4 - _d3*_d2);
        float _sz = pow(abs(_det), 1.0/6.0);
        if (_sz < dbgMinSize || _sz > dbgMaxSize) {
            scale = vec2(0.0);
        }
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SCALE == 1 && !defined(IS_COMPOUND)
    vColor.w *= dbgOpacityScale;
#endif
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
    {
        int _pIdx = int(splat.partIndex);
        vPartIndex = float(splat.partIndex);
        vec4 _row0 = texelFetch(dbgPartData, ivec2(_pIdx, 0), 0);
        vec4 _row1 = texelFetch(dbgPartData, ivec2(_pIdx, 1), 0);
        vec4 _row2 = texelFetch(dbgPartData, ivec2(_pIdx, 2), 0);
        vec3 _clipMin = _row0.xyz;
        vec3 _clipMax = vec3(_row0.w, _row1.xy);
        float _minOp = _row1.z;
        float _maxOp = _row1.w;
        float _minSz = _row2.x;
        float _maxSz = _row2.y;
        float _opSc  = _row2.z;
        #if GS_DBG_CLIP == 1
        if (worldPos.x < _clipMin.x || worldPos.x > _clipMax.x ||
            worldPos.y < _clipMin.y || worldPos.y > _clipMax.y ||
            worldPos.z < _clipMin.z || worldPos.z > _clipMax.z) {
            scale = vec2(0.0);
        }
        #endif
        #if GS_DBG_CULL_OPACITY == 1
        if (splat.color.w < _minOp || splat.color.w > _maxOp) {
            scale = vec2(0.0);
        }
        #endif
        #if GS_DBG_CULL_SIZE == 1
        {
            float _d0 = splat.covA.x; float _d1 = splat.covA.y; float _d2 = splat.covA.z;
            float _d3 = splat.covA.w; float _d4 = splat.covB.x; float _d5 = splat.covB.y;
            float _det = _d0*(_d3*_d5 - _d4*_d4) - _d1*(_d1*_d5 - _d4*_d2) + _d2*(_d1*_d4 - _d3*_d2);
            float _sz = pow(abs(_det), 1.0/6.0);
            if (_sz < _minSz || _sz > _maxSz) {
                scale = vec2(0.0);
            }
        }
        #endif
        #if GS_DBG_OPACITY_SCALE == 1
        vColor.w *= _opSc;
        #endif
    }
#endif
`
		};
		else if (shaderType === "fragment") return {
			CUSTOM_FRAGMENT_DEFINITIONS: `
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
uniform sampler2D dbgPartData;
${GetPartIndexVaryingDeclaration(0)}
#endif
`,
			CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
    if (texelFetch(dbgPartData, ivec2(int(vPartIndex + 0.5), 2), 0).w > 0.5) { finalColor.a = vColor.a; }
#elif defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SATURATE == 1
    finalColor.a = vColor.a;
#endif
`
		};
		return null;
	}
	_getCustomCodeWGSL(shaderType) {
		if (shaderType === "vertex") return {
			CUSTOM_VERTEX_DEFINITIONS: `
#if defined(GS_DBG_ENABLED) && GS_DBG_CLIP == 1 && !defined(IS_COMPOUND)
uniform dbgClipMin: vec3f;
uniform dbgClipMax: vec3f;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_OPACITY == 1 && !defined(IS_COMPOUND)
uniform dbgMinOpacity: f32;
uniform dbgMaxOpacity: f32;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_SIZE == 1 && !defined(IS_COMPOUND)
uniform dbgMinSize: f32;
uniform dbgMaxSize: f32;
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SCALE == 1 && !defined(IS_COMPOUND)
uniform dbgOpacityScale: f32;
#endif
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
var dbgPartData: texture_2d<f32>;
${GetPartIndexVaryingDeclaration(1)}
#endif
`,
			CUSTOM_VERTEX_UPDATE: `
#if defined(GS_DBG_ENABLED) && GS_DBG_CLIP == 1 && !defined(IS_COMPOUND)
    if (worldPos.x < uniforms.dbgClipMin.x || worldPos.x > uniforms.dbgClipMax.x ||
        worldPos.y < uniforms.dbgClipMin.y || worldPos.y > uniforms.dbgClipMax.y ||
        worldPos.z < uniforms.dbgClipMin.z || worldPos.z > uniforms.dbgClipMax.z) {
        scale = vec2f(0.0);
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_OPACITY == 1 && !defined(IS_COMPOUND)
    if (splat.color.w < uniforms.dbgMinOpacity || splat.color.w > uniforms.dbgMaxOpacity) {
        scale = vec2f(0.0);
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_CULL_SIZE == 1 && !defined(IS_COMPOUND)
    {
        let _d0 = splat.covA.x; let _d1 = splat.covA.y; let _d2 = splat.covA.z;
        let _d3 = splat.covA.w; let _d4 = splat.covB.x; let _d5 = splat.covB.y;
        let _det = _d0*(_d3*_d5 - _d4*_d4) - _d1*(_d1*_d5 - _d4*_d2) + _d2*(_d1*_d4 - _d3*_d2);
        let _sz = pow(abs(_det), 1.0/6.0);
        if (_sz < uniforms.dbgMinSize || _sz > uniforms.dbgMaxSize) {
            scale = vec2f(0.0);
        }
    }
#endif
#if defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SCALE == 1 && !defined(IS_COMPOUND)
    vertexOutputs.vColor.w *= uniforms.dbgOpacityScale;
#endif
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
    {
        let _pIdx = i32(splat.partIndex);
        vertexOutputs.vPartIndex = f32(splat.partIndex);
        let _row0 = textureLoad(dbgPartData, vec2i(_pIdx, 0), 0);
        let _row1 = textureLoad(dbgPartData, vec2i(_pIdx, 1), 0);
        let _row2 = textureLoad(dbgPartData, vec2i(_pIdx, 2), 0);
        let _clipMin = _row0.xyz;
        let _clipMax = vec3f(_row0.w, _row1.xy);
        let _minOp = _row1.z;
        let _maxOp = _row1.w;
        let _minSz = _row2.x;
        let _maxSz = _row2.y;
        let _opSc  = _row2.z;
        #if GS_DBG_CLIP == 1
        if (worldPos.x < _clipMin.x || worldPos.x > _clipMax.x ||
            worldPos.y < _clipMin.y || worldPos.y > _clipMax.y ||
            worldPos.z < _clipMin.z || worldPos.z > _clipMax.z) {
            scale = vec2f(0.0);
        }
        #endif
        #if GS_DBG_CULL_OPACITY == 1
        if (splat.color.w < _minOp || splat.color.w > _maxOp) {
            scale = vec2f(0.0);
        }
        #endif
        #if GS_DBG_CULL_SIZE == 1
        {
            let _d0 = splat.covA.x; let _d1 = splat.covA.y; let _d2 = splat.covA.z;
            let _d3 = splat.covA.w; let _d4 = splat.covB.x; let _d5 = splat.covB.y;
            let _det = _d0*(_d3*_d5 - _d4*_d4) - _d1*(_d1*_d5 - _d4*_d2) + _d2*(_d1*_d4 - _d3*_d2);
            let _sz = pow(abs(_det), 1.0/6.0);
            if (_sz < _minSz || _sz > _maxSz) {
                scale = vec2f(0.0);
            }
        }
        #endif
        #if GS_DBG_OPACITY_SCALE == 1
        vertexOutputs.vColor.w *= _opSc;
        #endif
    }
#endif
`
		};
		else if (shaderType === "fragment") return {
			CUSTOM_FRAGMENT_DEFINITIONS: `
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
var dbgPartData: texture_2d<f32>;
${GetPartIndexVaryingDeclaration(1)}
#endif
`,
			CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
#if defined(GS_DBG_ENABLED) && IS_COMPOUND
    if (textureLoad(dbgPartData, vec2i(i32(fragmentInputs.vPartIndex + 0.5), 2), 0).w > 0.5) {
        let _gsdbgA: f32 = -dot(fragmentInputs.vPosition, fragmentInputs.vPosition);
        if (_gsdbgA > -4.0) { finalColor.a = fragmentInputs.vColor.a; }
    }
#elif defined(GS_DBG_ENABLED) && GS_DBG_OPACITY_SATURATE == 1
    {
        let _gsdbgA: f32 = -dot(fragmentInputs.vPosition, fragmentInputs.vPosition);
        if (_gsdbgA > -4.0) {
            finalColor.a = fragmentInputs.vColor.a;
        }
    }
#endif
`
		};
		return null;
	}
	/**
	* Declares the non-compound scalar debug uniform names as external so the Effect can
	* resolve their locations. WGSL uniforms are declared inline in getCustomCode() injections.
	* @returns uniform descriptor with externalUniforms list
	*/
	getUniforms() {
		return { externalUniforms: [
			"dbgClipMin",
			"dbgClipMax",
			"dbgMinOpacity",
			"dbgMaxOpacity",
			"dbgMinSize",
			"dbgMaxSize",
			"dbgOpacityScale"
		] };
	}
	_buildTextureData(partCount) {
		const maxPartCount = this._maxPartCount;
		const data = new Float32Array(maxPartCount * 5 * 4);
		for (let i = 0; i < maxPartCount; i++) {
			const r0 = i * 4;
			const r1 = (maxPartCount + i) * 4;
			const r2 = (maxPartCount * 2 + i) * 4;
			const r3 = (maxPartCount * 3 + i) * 4;
			const r4 = (maxPartCount * 4 + i) * 4;
			const box = i < partCount ? this._partClippingBoxes[i] ?? this._clippingBox : this._clippingBox;
			if (box) {
				data[r0] = box.min.x;
				data[r0 + 1] = box.min.y;
				data[r0 + 2] = box.min.z;
				data[r0 + 3] = box.max.x;
				data[r1] = box.max.y;
				data[r1 + 1] = box.max.z;
			} else {
				data[r0] = -1e9;
				data[r0 + 1] = -1e9;
				data[r0 + 2] = -1e9;
				data[r0 + 3] = 1e9;
				data[r1] = 1e9;
				data[r1 + 1] = 1e9;
			}
			const opCull = i < partCount ? this._partOpacityCullings[i] ?? this._opacityCulling : this._opacityCulling;
			data[r1 + 2] = opCull ? opCull.min : 0;
			data[r1 + 3] = opCull ? opCull.max : 1;
			const szCull = i < partCount ? this._partSizeCullings[i] ?? this._sizeCulling : this._sizeCulling;
			data[r2] = szCull ? szCull.min : 0;
			data[r2 + 1] = szCull ? szCull.max : 1e9;
			data[r2 + 2] = i < partCount ? this._partOpacityScales[i] ?? this._opacityScale : this._opacityScale;
			const sat = i < partCount ? this._partOpacitySaturates[i] ?? this._opacitySaturate : this._opacitySaturate;
			data[r2 + 3] = sat ? 1 : 0;
			data[r3] = (i < partCount ? this._partShDcs[i] ?? this._shDc : this._shDc) ? 1 : 0;
			data[r3 + 1] = (i < partCount ? this._partShOrder1s[i] ?? this._shOrder1 : this._shOrder1) ? 1 : 0;
			data[r3 + 2] = (i < partCount ? this._partShOrder2s[i] ?? this._shOrder2 : this._shOrder2) ? 1 : 0;
			data[r3 + 3] = (i < partCount ? this._partShOrder3s[i] ?? this._shOrder3 : this._shOrder3) ? 1 : 0;
			data[r4] = (i < partCount ? this._partShOrder4s[i] ?? this._shOrder4 : this._shOrder4) ? 1 : 0;
		}
		return data;
	}
	_updateOrCreateTexture(scene) {
		if (!this._maxPartCount) this._maxPartCount = GetGaussianSplattingMaxPartCount(scene.getEngine());
		const data = this._buildTextureData(this._partCount);
		if (!this._dbgPartDataTexture) this._dbgPartDataTexture = RawTexture.CreateRGBATexture(data, this._maxPartCount, 5, scene, false, false, 1, 1);
		else this._dbgPartDataTexture.update(data);
		this._textureDirty = false;
	}
	/**
	* Binds uniform values each frame. Scalar uniforms are uploaded for non-compound mode;
	* the per-part data texture is updated and bound for compound mode.
	* @param _uniformBuffer unused
	* @param _scene the current scene
	* @param _engine unused
	* @param subMesh the submesh being rendered
	*/
	bindForSubMesh(_uniformBuffer, _scene, _engine, subMesh) {
		const effect = subMesh.effect;
		if (!effect) return;
		if (this._partCount > 0 && this._isAnyFeatureActive()) {
			if (this._textureDirty || !this._dbgPartDataTexture) this._updateOrCreateTexture(_scene);
			if (this._dbgPartDataTexture) effect.setTexture("dbgPartData", this._dbgPartDataTexture);
		} else if (this._partCount === 0) {
			if (this._clippingBox) {
				effect.setVector3("dbgClipMin", this._clippingBox.min);
				effect.setVector3("dbgClipMax", this._clippingBox.max);
			}
			if (this._opacityCulling) {
				effect.setFloat("dbgMinOpacity", this._opacityCulling.min);
				effect.setFloat("dbgMaxOpacity", this._opacityCulling.max);
			}
			if (this._sizeCulling) {
				effect.setFloat("dbgMinSize", this._sizeCulling.min);
				effect.setFloat("dbgMaxSize", this._sizeCulling.max);
			}
			if (this._opacityScale !== 1) effect.setFloat("dbgOpacityScale", this._opacityScale);
		}
	}
	/**
	* Disposes the per-part data texture.
	* @param _forceDisposeTextures unused; the LUT texture is always disposed as it is owned by this plugin
	*/
	dispose(_forceDisposeTextures) {
		this._dbgPartDataTexture?.dispose();
		this._dbgPartDataTexture = null;
	}
};
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianSplattingSolidColorMaterialPlugin.pure.js
/** This file must only contain pure code and pure imports */
/**
* Plugin for GaussianSplattingMaterial that replaces per-splat colors with a
* solid color per compound-mesh part. Each part index maps to a single Color3
* value, which is looked up in a uniform array in the fragment shader.
*/
var GaussianSplattingSolidColorMaterialPlugin = (() => {
	var _a;
	let _classSuper = MaterialPluginBase;
	let _instanceExtraInitializers = [];
	let _get_isEnabled_decorators;
	return _a = class GaussianSplattingSolidColorMaterialPlugin extends _classSuper {
		/**
		* Whether the solid-color override is active. When false, splats
		* render with their original per-splat colors.
		* Toggled via a shader uniform so no recompilation is required.
		*/
		get isEnabled() {
			return this._isEnabled;
		}
		set isEnabled(value) {
			if (this._isEnabled === value) return;
			this._isEnabled = value;
			this._onIsEnabledChanged();
		}
		/** @internal */
		_onIsEnabledChanged() {}
		/**
		* Creates a new GaussianSplatSolidColorPlugin.
		* @param material The GaussianSplattingMaterial to attach the plugin to.
		* @param partColors A map from part index to the solid Color3 for that part.
		* @param maxPartCount The maximum number of parts supported. This determines the size of the uniform array.
		*/
		constructor(material, partColors, maxPartCount) {
			super(material, "GaussianSplatSolidColor", 200);
			this._partColors = __runInitializers(this, _instanceExtraInitializers);
			this._isEnabled = true;
			this._partColorArray = [];
			this._partColors = partColors;
			this._maxPartCount = maxPartCount ?? GetGaussianSplattingMaxPartCount(material.getScene().getEngine());
			this._enable(true);
		}
		/**
		* Updates the part colors dynamically.
		* @param partColors A map from part index to the solid Color3 for that part.
		*/
		updatePartColors(partColors) {
			this._partColors = partColors;
		}
		/**
		* @returns the class name
		*/
		getClassName() {
			return "GaussianSplattingSolidColorMaterialPlugin";
		}
		/**
		* Indicates this plugin supports both GLSL and WGSL.
		* @param shaderLanguage the shader language to check
		* @returns true for GLSL and WGSL
		*/
		isCompatible(shaderLanguage) {
			switch (shaderLanguage) {
				case 0:
				case 1: return true;
				default: return false;
			}
		}
		/**
		* Always ready — no textures or async resources to wait on.
		* @param _defines the defines
		* @param _scene the scene
		* @param _engine the engine
		* @param _subMesh the submesh
		* @returns true
		*/
		isReadyForSubMesh(_defines, _scene, _engine, _subMesh) {
			return true;
		}
		/**
		* Returns custom shader code fragments to inject solid-color rendering.
		*
		* @param shaderType "vertex" or "fragment"
		* @param shaderLanguage the shader language to use (default: GLSL)
		* @returns null or a map of injection point names to code strings
		*/
		getCustomCode(shaderType, shaderLanguage = 0) {
			const maxPartCount = this._maxPartCount;
			if (shaderLanguage === 1) return this._getCustomCodeWGSL(shaderType, maxPartCount);
			return this._getCustomCodeGLSL(shaderType, maxPartCount);
		}
		_getCustomCodeGLSL(shaderType, maxPartCount) {
			if (shaderType === "vertex") return {
				CUSTOM_VERTEX_DEFINITIONS: GetPartIndexVaryingDeclaration(0),
				CUSTOM_VERTEX_UPDATE: `
#if IS_COMPOUND
    vPartIndex = float(splat.partIndex);
#else
    vPartIndex = 0.0;
#endif
                `
			};
			else if (shaderType === "fragment") return {
				CUSTOM_FRAGMENT_DEFINITIONS: `
${GetPartIndexVaryingDeclaration(0)}
uniform float solidColorEnabled;
uniform vec3 partColors[${maxPartCount}];
                `,
				CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
if (solidColorEnabled > 0.5) {
    int partIdx = int(vPartIndex + 0.5);
    finalColor = vec4(partColors[partIdx], finalColor.w);
}
                `
			};
			return null;
		}
		_getCustomCodeWGSL(shaderType, maxPartCount) {
			if (shaderType === "vertex") return {
				CUSTOM_VERTEX_DEFINITIONS: GetPartIndexVaryingDeclaration(1),
				CUSTOM_VERTEX_UPDATE: `
#if IS_COMPOUND
    vertexOutputs.vPartIndex = f32(splat.partIndex);
#else
    vertexOutputs.vPartIndex = 0.0;
#endif
                `
			};
			else if (shaderType === "fragment") return {
				CUSTOM_FRAGMENT_DEFINITIONS: `
${GetPartIndexVaryingDeclaration(1)}
uniform solidColorEnabled: f32;
uniform partColors: array<vec3f, ${maxPartCount}>;
                `,
				CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: `
if (uniforms.solidColorEnabled > 0.5) {
    var partIdx: i32 = i32(fragmentInputs.vPartIndex + 0.5);
    finalColor = vec4f(uniforms.partColors[partIdx], finalColor.w);
}
                `
			};
			return null;
		}
		/**
		* Registers the plugin uniforms with the engine so that
		* the Effect can resolve their locations.
		* @returns uniform descriptions
		*/
		getUniforms() {
			return { externalUniforms: ["partColors", "solidColorEnabled"] };
		}
		/**
		* Binds the plugin uniforms each frame.
		* @param _uniformBuffer the uniform buffer (unused — we bind directly on the effect)
		* @param _scene the current scene
		* @param _engine the current engine
		* @param subMesh the submesh being rendered
		*/
		bindForSubMesh(_uniformBuffer, _scene, _engine, subMesh) {
			const effect = subMesh.effect;
			if (!effect) return;
			effect.setFloat("solidColorEnabled", this._isEnabled ? 1 : 0);
			const colorArray = this._partColorArray;
			colorArray.length = 0;
			for (let i = 0; i < this._maxPartCount; i++) {
				const color = this._partColors[i];
				if (color) colorArray.push(color.r, color.g, color.b);
				else colorArray.push(0, 0, 0);
			}
			effect.setArray3("partColors", colorArray);
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
		_get_isEnabled_decorators = [serialize()];
		__esDecorate(_a, null, _get_isEnabled_decorators, {
			kind: "getter",
			name: "isEnabled",
			static: false,
			private: false,
			access: {
				has: (obj) => "isEnabled" in obj,
				get: (obj) => obj.isEnabled
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianSplattingSizeMaterialPlugin.pure.js
/** This file must only contain pure code and pure imports */
/**
* Visualizes the longest projected Gaussian ellipse diameter in render-target pixels.
* Smaller splats are whiter: brightness = sizeScale / (sizeScale + diameter).
* See https://playground.babylonjs.com/#8FOB3C#0
*/
var GaussianSplattingSizeMaterialPlugin = (() => {
	var _a;
	let _classSuper = MaterialPluginBase;
	let _instanceExtraInitializers = [];
	let _get_isEnabled_decorators;
	let _get_sizeScale_decorators;
	return _a = class GaussianSplattingSizeMaterialPlugin extends _classSuper {
		/**
		* Whether this plugin replaces the splat's RGB color. Disabling it restores normal color without removing the plugin.
		*/
		get isEnabled() {
			return this._isEnabled;
		}
		set isEnabled(value) {
			this._isEnabled = value;
		}
		/**
		* Positive half-brightness diameter, measured in render-target pixels. Defaults to 16.
		*/
		get sizeScale() {
			return this._sizeScale;
		}
		set sizeScale(value) {
			if (!Number.isFinite(value) || value <= 0) throw new RangeError("sizeScale must be a positive finite number of pixels.");
			this._sizeScale = value;
		}
		/**
		* Attaches the projected-size visualization to a Gaussian splat material.
		* @param material The material to visualize
		*/
		constructor(material) {
			super(material, "GaussianSplattingSize", 210);
			this._isEnabled = (__runInitializers(this, _instanceExtraInitializers), true);
			this._sizeScale = 16;
			this._enable(true);
		}
		/** @returns The registered plugin class name */
		getClassName() {
			return "GaussianSplattingSizeMaterialPlugin";
		}
		/**
		* @param shaderLanguage Shader language to test
		* @returns Whether the shader language is supported
		*/
		isCompatible(shaderLanguage) {
			return shaderLanguage === 0 || shaderLanguage === 1;
		}
		/**
		* @param shaderType Vertex or fragment
		* @param shaderLanguage GLSL or WGSL
		* @returns Code inserted into the Gaussian shader, or null
		*/
		getCustomCode(shaderType, shaderLanguage = 0) {
			const wgsl = shaderLanguage === 1;
			if (shaderType === "vertex") return {
				CUSTOM_VERTEX_DEFINITIONS: wgsl ? "varying vSplatSizeBrightness: f32;\nuniform splatSizeScale: f32;" : "varying float vSplatSizeBrightness;\nuniform float splatSizeScale;",
				CUSTOM_VERTEX_UPDATE: wgsl ? "vertexOutputs.vSplatSizeBrightness = 0.0;" : "vSplatSizeBrightness = 0.0;",
				CUSTOM_GAUSSIAN_SPLAT_PROJECTED_SIZE: wgsl ? "vertexOutputs.vSplatSizeBrightness = uniforms.splatSizeScale / (uniforms.splatSizeScale + 2.0 * max(length(majorAxis * scale), length(minorAxis * scale)));" : "vSplatSizeBrightness = splatSizeScale / (splatSizeScale + 2.0 * max(length(majorAxis * scale), length(minorAxis * scale)));"
			};
			if (shaderType === "fragment") return {
				CUSTOM_FRAGMENT_DEFINITIONS: wgsl ? "varying vSplatSizeBrightness: f32;\nuniform splatSizeEnabled: f32;" : "varying float vSplatSizeBrightness;\nuniform float splatSizeEnabled;",
				CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: wgsl ? "if (uniforms.splatSizeEnabled > 0.5) { finalColor = vec4f(vec3f(fragmentInputs.vSplatSizeBrightness), finalColor.a); }" : "if (splatSizeEnabled > 0.5) { finalColor = vec4(vec3(vSplatSizeBrightness), finalColor.a); }"
			};
			return null;
		}
		/** @returns Shader uniforms for both languages */
		getUniforms() {
			return { externalUniforms: ["splatSizeScale", "splatSizeEnabled"] };
		}
		/**
		* Binds the projected-size visualization uniforms for the rendered submesh.
		* @param _uniformBuffer Unused
		* @param _scene Current scene
		* @param _engine Current engine
		* @param subMesh Rendered submesh
		*/
		bindForSubMesh(_uniformBuffer, _scene, _engine, subMesh) {
			subMesh.effect?.setFloat("splatSizeScale", this._sizeScale);
			subMesh.effect?.setFloat("splatSizeEnabled", this._isEnabled ? 1 : 0);
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
		_get_isEnabled_decorators = [serialize()];
		_get_sizeScale_decorators = [serialize()];
		__esDecorate(_a, null, _get_isEnabled_decorators, {
			kind: "getter",
			name: "isEnabled",
			static: false,
			private: false,
			access: {
				has: (obj) => "isEnabled" in obj,
				get: (obj) => obj.isEnabled
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _get_sizeScale_decorators, {
			kind: "getter",
			name: "sizeScale",
			static: false,
			private: false,
			access: {
				has: (obj) => "sizeScale" in obj,
				get: (obj) => obj.sizeScale
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
//#region node_modules/@babylonjs/core/Materials/GaussianSplatting/gaussianSplattingOverdrawMaterialPlugin.pure.js
/** This file must only contain pure code and pure imports */
/**
* Displays equal-contribution Gaussian fragment overdraw, independently of color and Gaussian opacity.
* Uses additive ONE+ONE RGB blending and disables depth writes while active; keeps depth testing.
* Restores the material's prior blending/depth settings on disable or disposal.
* See https://playground.babylonjs.com/#D4U720#1
*/
var GaussianSplattingOverdrawMaterialPlugin = (() => {
	var _a;
	let _classSuper = MaterialPluginBase;
	let _instanceExtraInitializers = [];
	let _get_isEnabled_decorators;
	let _get_intensity_decorators;
	return _a = class GaussianSplattingOverdrawMaterialPlugin extends _classSuper {
		/**
		* Whether equal-contribution additive rendering is active. Defaults to true.
		*/
		get isEnabled() {
			return this._isEnabled;
		}
		set isEnabled(value) {
			if (value === this._isEnabled) return;
			this._isEnabled = value;
			if (value) {
				this._originalAlphaMode = this._material.alphaMode;
				this._originalDisableDepthWrite = this._material.disableDepthWrite;
				this._originalForceDepthWrite = this._material.forceDepthWrite;
			}
			this._applyBlendState();
		}
		/**
		* Equal RGB contribution per surviving fragment. Defaults to 1/256 (256 overlaps reach white).
		*/
		get intensity() {
			return this._intensity;
		}
		set intensity(value) {
			if (!Number.isFinite(value) || value <= 0) throw new RangeError("intensity must be a positive finite number.");
			this._intensity = value;
		}
		/**
		* Attaches the additive overdraw visualization to a Gaussian splat material.
		* @param material The material to visualize
		*/
		constructor(material) {
			super(material, "GaussianSplattingOverdraw", 220);
			this._isEnabled = (__runInitializers(this, _instanceExtraInitializers), true);
			this._intensity = 1 / 256;
			this._originalAlphaMode = material.alphaMode;
			this._originalDisableDepthWrite = material.disableDepthWrite;
			this._originalForceDepthWrite = material.forceDepthWrite;
			this._applyBlendState();
			this._enable(true);
		}
		_applyBlendState() {
			if (this._isEnabled) {
				this._material.alphaMode = 6;
				this._material.disableDepthWrite = true;
				this._material.forceDepthWrite = false;
			} else {
				if (this._material.alphaMode === 6) this._material.alphaMode = this._originalAlphaMode;
				if (this._material.disableDepthWrite) this._material.disableDepthWrite = this._originalDisableDepthWrite;
				if (!this._material.forceDepthWrite) this._material.forceDepthWrite = this._originalForceDepthWrite;
			}
		}
		/** @returns The registered plugin class name */
		getClassName() {
			return "GaussianSplattingOverdrawMaterialPlugin";
		}
		/**
		* @param shaderLanguage Shader language to test
		* @returns Whether the shader language is supported
		*/
		isCompatible(shaderLanguage) {
			return shaderLanguage === 0 || shaderLanguage === 1;
		}
		/**
		* @param shaderType Vertex or fragment
		* @param shaderLanguage GLSL or WGSL
		* @returns Code inserted into the Gaussian shader, or null
		*/
		getCustomCode(shaderType, shaderLanguage = 0) {
			if (shaderType !== "fragment") return null;
			const wgsl = shaderLanguage === 1;
			return {
				CUSTOM_FRAGMENT_DEFINITIONS: wgsl ? "uniform splatOverdrawEnabled: f32;\nuniform splatOverdrawIntensity: f32;" : "uniform float splatOverdrawEnabled;\nuniform float splatOverdrawIntensity;",
				CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR: wgsl ? "if (uniforms.splatOverdrawEnabled > 0.5) { if (finalColor.a <= 0.0) { discard; } finalColor = vec4f(vec3f(uniforms.splatOverdrawIntensity), 1.0); }" : "if (splatOverdrawEnabled > 0.5) { if (finalColor.a <= 0.0) discard; finalColor = vec4(vec3(splatOverdrawIntensity), 1.0); }"
			};
		}
		/** @returns Shader uniforms for both languages */
		getUniforms() {
			return { externalUniforms: ["splatOverdrawEnabled", "splatOverdrawIntensity"] };
		}
		/**
		* Binds the overdraw visualization uniforms for the rendered submesh.
		* @param _uniformBuffer Unused
		* @param _scene Current scene
		* @param _engine Current engine
		* @param subMesh Rendered submesh
		*/
		bindForSubMesh(_uniformBuffer, _scene, _engine, subMesh) {
			subMesh.effect?.setFloat("splatOverdrawEnabled", this._isEnabled ? 1 : 0);
			subMesh.effect?.setFloat("splatOverdrawIntensity", this._intensity);
		}
		/** Restores blend/depth settings owned by this plugin. */
		dispose() {
			this.isEnabled = false;
		}
		/** @returns Serialized settings, including the pre-plugin blend/depth state */
		serialize() {
			return {
				...super.serialize(),
				originalAlphaMode: this._originalAlphaMode,
				originalDisableDepthWrite: this._originalDisableDepthWrite,
				originalForceDepthWrite: this._originalForceDepthWrite
			};
		}
		/**
		* Restores original blend settings after material parsing.
		* @param source Serialized plugin
		* @param scene Scene containing the material
		* @param rootUrl Asset root URL
		*/
		parse(source, scene, rootUrl) {
			super.parse(source, scene, rootUrl);
			if (!this._isEnabled) return;
			this._originalAlphaMode = source.originalAlphaMode ?? this._originalAlphaMode;
			this._originalDisableDepthWrite = source.originalDisableDepthWrite ?? this._originalDisableDepthWrite;
			this._originalForceDepthWrite = source.originalForceDepthWrite ?? this._originalForceDepthWrite;
			this._applyBlendState();
		}
		/**
		* Copies the original blend state as well as the public settings.
		* @param plugin Destination plugin
		*/
		copyTo(plugin) {
			const target = plugin;
			super.copyTo(plugin);
			if (!target._isEnabled) return;
			target._originalAlphaMode = this._originalAlphaMode;
			target._originalDisableDepthWrite = this._originalDisableDepthWrite;
			target._originalForceDepthWrite = this._originalForceDepthWrite;
			target._applyBlendState();
		}
	}, (() => {
		const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
		_get_isEnabled_decorators = [serialize()];
		_get_intensity_decorators = [serialize()];
		__esDecorate(_a, null, _get_isEnabled_decorators, {
			kind: "getter",
			name: "isEnabled",
			static: false,
			private: false,
			access: {
				has: (obj) => "isEnabled" in obj,
				get: (obj) => obj.isEnabled
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		__esDecorate(_a, null, _get_intensity_decorators, {
			kind: "getter",
			name: "intensity",
			static: false,
			private: false,
			access: {
				has: (obj) => "intensity" in obj,
				get: (obj) => obj.intensity
			},
			metadata: _metadata
		}, null, _instanceExtraInitializers);
		if (_metadata) Object.defineProperty(_a, Symbol.metadata, {
			enumerable: true,
			configurable: true,
			writable: true,
			value: _metadata
		});
	})(), _a;
})();
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianPointSplattingController.pure.js
/** This file must only contain pure code and pure imports */
var _BytesPerSplat = 32;
var _DependenciesReady = false;
var _DependenciesPromise = null;
var _DependenciesFailed = false;
async function _LoadDependenciesAsync() {
	try {
		await Promise.all([
			__vitePreload(() => import("./gpsPreprocess.compute-BF8-XAYc.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsScanBlocks.compute-B8YAxTgf.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsScanSums.compute-CCuR5-R8.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsScanAdd.compute-Duyqzj8F.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsPartition.compute-BBh1kb1V.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsSplat.compute-B6sfqP6x.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsResolve.compute-DoQwP5J8.js"), [], import.meta.url),
			__vitePreload(() => import("./gpsHiZBuild.compute-Umm2t9A3.js"), [], import.meta.url),
			__vitePreload(() => import("./gaussianPointSplattingBlit.vertex-D3QQnoA6.js"), [], import.meta.url),
			__vitePreload(() => import("./gaussianPointSplattingBlit.fragment-D4-0xwim.js"), [], import.meta.url),
			__vitePreload(() => import("./gaussianPointSplattingDepthBlit.fragment-Cbd8WXer.js"), [], import.meta.url)
		]);
		_DependenciesReady = true;
	} catch (error) {
		_DependenciesFailed = true;
		_DependenciesPromise = null;
		Logger.Error(`GaussianSplattingMesh: failed to load point-splatting shaders: ${String(error)}`);
	}
}
function _LoadDependencies() {
	if (!_DependenciesReady && !_DependenciesPromise) {
		_DependenciesFailed = false;
		_DependenciesPromise = _LoadDependenciesAsync();
	}
}
var _F32Scratch = /*#__PURE__*/ new Float32Array(1);
var _U32Scratch = /*#__PURE__*/ new Uint32Array(_F32Scratch.buffer);
/**
* Packs two floats as half-floats into one u32 (a in the low 16 bits).
* @param a value for the low 16 bits
* @param b value for the high 16 bits
* @returns the packed u32
*/
function _Pack2HalfFloat(a, b) {
	return (ToHalfFloat(a) | ToHalfFloat(b) << 16) >>> 0;
}
/**
* Owns the WebGPU compute point-splatting path of one {@link GaussianSplattingMesh}: decode, dispatch,
* auto render scale, and the compositors that blit the result into the scene.
*
* The mesh never imports this module, so bundles without point splatting do not include it. It is enabled
* by {@link RegisterGaussianPointSplattingController}, which the side-effect wrapper calls.
*/
var GaussianPointSplattingController = class {
	/**
	* Creates a point-splatting controller for a Gaussian Splatting mesh.
	* @param mesh the mesh whose splat data this controller renders
	*/
	constructor(mesh) {
		this._colorMode = false;
		this._depthMode = false;
		this._projectionClipRange = /* @__PURE__ */ new Float64Array(2);
		this._scale = 1;
		this._renderScale = "auto";
		this._occlusionCulling = false;
		this._autoN = 2;
		this._autoMeasuredGeneration = -1;
		this._lastRenderedGeneration = -1;
		this._autoRequestId = 0;
		this._budgetReadPending = false;
		this._resultReady = false;
		this._colorHistoryReady = false;
		this._colorUsesCameraTransform = false;
		this._cameraFrameId = -1;
		this._cameraId = -1;
		/** Whether the latest compute run succeeded; unlike `_resultReady`, not cleared at frame start. */
		this._progressReady = false;
		this._computedWidth = 0;
		this._computedHeight = 0;
		this._progressFrameCount = 0;
		this._progressGeneration = -1;
		this._progressCycleLength = 0;
		this._streamingWarned = false;
		this._sourceWarned = false;
		this._workloadWarned = false;
		this._invalidProjectionWarned = false;
		this._renderer = null;
		this._blit = null;
		this._blitMesh = null;
		this._depthBlit = null;
		this._depthBlitMesh = null;
		this._computeObserver = null;
		this._cameraObserver = null;
		this._restoreObserver = null;
		this._splatCount = 0;
		this._partCount = 1;
		this._decodedPartCount = 0;
		this._decodedRevision = -1;
		this._decodedShDegree = -1;
		this._partLocalMin = /* @__PURE__ */ new Float32Array(3);
		this._partLocalMax = /* @__PURE__ */ new Float32Array(3);
		this._partScratch = /* @__PURE__ */ new Float32Array(40);
		this._decodedSplatsData = null;
		this._vpMatrix = new Matrix();
		this._cameraVpMatrix = new Matrix();
		this._inverseProjection = new Matrix();
		this._outputSize = {
			width: 1,
			height: 1
		};
		this._depthSpan = [0, 0];
		this._mesh = mesh;
		this._scene = mesh.getScene();
	}
	/** {@inheritDoc IGaussianPointSplattingController.colorRenderMode} */
	get colorRenderMode() {
		return this._colorMode;
	}
	set colorRenderMode(value) {
		if (value === this._colorMode) return;
		if (value && !this._scene.getEngine().isWebGPU) {
			Logger.Warn("GaussianSplattingMesh: point-splatting render mode requires a WebGPU engine; ignoring.");
			return;
		}
		this._colorMode = value;
		if (!value) this._colorHistoryReady = false;
		if (value) {
			this._ensureCompute();
			this._enableColorBlit();
		} else {
			this._blitMesh?.setEnabled(false);
			this._releaseComputeIfIdle();
		}
	}
	/** {@inheritDoc IGaussianPointSplattingController.depthRenderMode} */
	get depthRenderMode() {
		return this._depthMode;
	}
	set depthRenderMode(value) {
		if (value === this._depthMode) return;
		if (value && !this._scene.getEngine().isWebGPU) {
			Logger.Warn("GaussianSplattingMesh: point-splatting depth render mode requires a WebGPU engine; ignoring.");
			return;
		}
		this._depthMode = value;
		if (value) {
			this._ensureCompute();
			this._enableDepthBlit();
		} else {
			this._depthBlitMesh?.setEnabled(false);
			this._releaseComputeIfIdle();
		}
	}
	/** {@inheritDoc IGaussianPointSplattingController.progress} */
	get progress() {
		if (!this._computeActive || !this._progressReady || !this._renderer) return null;
		return {
			renderedFrameCount: this._progressFrameCount,
			accumulationVersion: this._progressGeneration,
			pixelCycleLength: this._progressCycleLength
		};
	}
	/** True while either point-splatting mode is on, i.e. while the shared compute must run. */
	get _computeActive() {
		return (this._colorMode || this._depthMode) && !_DependenciesFailed && !this._mesh._pointStreamingUnsupported && !this._hasUnsupportedSource;
	}
	/** GPU-only SOG and standalone streams have no retained splats for the compute decoder. */
	get _hasUnsupportedSource() {
		return this._mesh.useSog || !this._mesh._splatsData && this._mesh.getTotalVertices() > 0;
	}
	/** {@inheritDoc IGaussianPointSplattingController.pointScale} */
	get pointScale() {
		return this._scale;
	}
	set pointScale(value) {
		if (value === this._scale) return;
		this._scale = value;
		if (this._renderer) {
			this._renderer.pointScale = value;
			this._renderer.resetAccumulation();
		}
	}
	/** {@inheritDoc IGaussianPointSplattingController.occlusionCulling} */
	get occlusionCulling() {
		return this._occlusionCulling;
	}
	set occlusionCulling(value) {
		if (value === this._occlusionCulling) return;
		this._occlusionCulling = value;
		if (this._renderer) {
			this._renderer.occlusionCulling = value;
			this._renderer.resetAccumulation();
		}
	}
	/** Lazily builds the compute shared by the color and depth modes. Idempotent. */
	_ensureCompute() {
		const engine = this._scene.getEngine();
		_LoadDependencies();
		if (!this._renderer) {
			RegisterEnginesWebGPUExtensionsEngineComputeShader();
			this._renderer = new GaussianPointSplattingRenderer(engine);
			this._renderer.pointScale = this._scale;
			this._renderer.occlusionCulling = this._occlusionCulling;
			this._decodedSplatsData = null;
		}
		if (!this._mesh._pointStreamingUnsupported && !this._hasUnsupportedSource && this._isWorkloadSupported()) this._syncData();
		if (!this._computeObserver) this._computeObserver = this._scene.onBeforeRenderObservable.add(() => {
			this._resultReady = false;
		});
		if (!this._cameraObserver) this._cameraObserver = this._scene.onBeforeCameraRenderObservable.add((camera) => {
			this._cameraFrameId = this._scene.getFrameId();
			this._cameraId = camera.uniqueId;
			this._cameraVpMatrix.copyFrom(this._scene.getTransformMatrix());
		});
		if (!this._restoreObserver) this._restoreObserver = engine.onContextRestoredObservable.add(() => {
			this._releaseComputeResources();
			this._releaseBlitResources();
			this._ensureCompute();
			if (this._colorMode) this._enableColorBlit();
			if (this._depthMode) this._enableDepthBlit();
		});
	}
	/** Tears down the shared compute once neither point-splatting mode needs it anymore. */
	_releaseComputeIfIdle() {
		if (this._colorMode || this._depthMode) return;
		if (this._computeObserver) {
			this._scene.onBeforeRenderObservable.remove(this._computeObserver);
			this._computeObserver = null;
		}
		if (this._cameraObserver) {
			this._scene.onBeforeCameraRenderObservable.remove(this._cameraObserver);
			this._cameraObserver = null;
		}
		if (this._restoreObserver) {
			this._scene.getEngine().onContextRestoredObservable.remove(this._restoreObserver);
			this._restoreObserver = null;
		}
		this._releaseComputeResources();
	}
	_releaseComputeResources() {
		this._autoRequestId++;
		this._renderer?.dispose();
		this._renderer = null;
		this._decodedSplatsData = null;
		this._resultReady = false;
		this._colorHistoryReady = false;
		this._cameraFrameId = -1;
		this._progressReady = false;
		this._budgetReadPending = false;
		this._autoN = 2;
		this._autoMeasuredGeneration = -1;
		this._lastRenderedGeneration = -1;
	}
	_releaseBlitResources() {
		this._blit?.dispose();
		this._blitMesh?.dispose();
		this._depthBlit?.dispose();
		this._depthBlitMesh?.dispose();
		this._blit = null;
		this._blitMesh = null;
		this._depthBlit = null;
		this._depthBlitMesh = null;
	}
	/** Builds a fullscreen compositor triangle. It is disabled and drawn manually, so its clip-space
	* geometry never leaks into other geometry passes.
	* @param name the compositor mesh name
	* @param material the blit material to render it with
	* @returns the created compositor mesh
	*/
	_createBlitMesh(name, material) {
		const blitMesh = new Mesh(name, this._scene);
		const vd = new VertexData();
		vd.positions = [
			-1,
			-1,
			0,
			3,
			-1,
			0,
			-1,
			3,
			0
		];
		vd.indices = [
			0,
			1,
			2
		];
		vd.applyToMesh(blitMesh);
		blitMesh.material = material;
		blitMesh.doNotSerialize = true;
		blitMesh.isPickable = false;
		blitMesh.doNotSyncBoundingInfo = true;
		blitMesh.setEnabled(false);
		blitMesh.reservedDataStore = { hidden: true };
		blitMesh.computeWorldMatrix(true);
		return blitMesh;
	}
	/** Lazily builds the color compositor. */
	_enableColorBlit() {
		if (!this._blit) {
			this._blit = new GaussianPointSplattingBlitMaterial(this._mesh.name + "_blit", this._scene);
			this._blit.doNotSerialize = true;
		}
		if (!this._blitMesh) this._blitMesh = this._createBlitMesh(this._mesh.name + "_blitMesh", this._blit);
	}
	/** Lazily builds the depth compositor. */
	_enableDepthBlit() {
		if (!this._depthBlit) {
			this._depthBlit = new GaussianPointSplattingDepthBlitMaterial(this._mesh.name + "_depthBlit", this._scene);
			this._depthBlit.doNotSerialize = true;
		}
		if (!this._depthBlitMesh) this._depthBlitMesh = this._createBlitMesh(this._mesh.name + "_depthBlitMesh", this._depthBlit);
	}
	/**
	* Checks the mesh's current data and output size against the device buffer limits, before anything is
	* decoded or allocated. Warns once when they do not fit.
	* @returns whether the workload fits
	*/
	_isWorkloadSupported() {
		const data = this._mesh._splatsData;
		const count = data ? data.byteLength / _BytesPerSplat | 0 : 0;
		const shDegree = this._mesh._shData?.length ? this._mesh._shDegree : 0;
		const { width, height } = this._getOutputSize();
		if (this._renderer.supportsWorkload(count, shDegree, width, height)) return true;
		if (!this._workloadWarned) {
			this._workloadWarned = true;
			Logger.Warn(`GaussianSplattingMesh: point splatting needs storage buffers larger than this device allows (${count} splats at ${width}x${height}); falling back to the classic renderer.`);
		}
		return false;
	}
	/** Re-decodes the splat data if it changed since the last decode. */
	_syncData() {
		if (this._mesh._splatDataPending) return;
		const data = this._mesh._splatsData;
		const vc = data ? data.byteLength / _BytesPerSplat | 0 : 0;
		const pc = this._mesh.isCompound ? this._mesh.partCount : 1;
		const revision = this._mesh._splatDataRevision;
		const shDegree = this._mesh._shDegree;
		if (data === this._decodedSplatsData && vc === this._splatCount && pc === this._decodedPartCount && revision === this._decodedRevision && shDegree === this._decodedShDegree) return;
		this._decodedSplatsData = data;
		this._decodedPartCount = pc;
		this._decodedRevision = revision;
		this._decodedShDegree = shDegree;
		if (!data || vc === 0) {
			this._splatCount = 0;
			return;
		}
		this._decode(data);
	}
	/**
	* Decodes raw `.splat` bytes into local-space per-Gaussian buffers. Mirrors the classic `_makeSplat`,
	* including the `* 2` on the scale, which `gpsPreprocess` cancels on the projected covariance.
	* @param splatsData raw `.splat` bytes for this mesh's splats
	*/
	_decode(splatsData) {
		const bytes = new Uint8Array(splatsData);
		const floats = new Float32Array(splatsData);
		const count = bytes.length / _BytesPerSplat | 0;
		const inputs = this._mesh._getPointDecodeInputs();
		const positions = inputs.positions;
		const flipY = inputs.flipY ? -1 : 1;
		const partIndices = this._mesh.isCompound ? inputs.partIndices : null;
		let partCount = this._mesh.isCompound ? this._mesh.partCount : 1;
		if (partIndices) {
			for (let i = 0; i < count; i++) if (partIndices[i] + 1 > partCount) partCount = partIndices[i] + 1;
		}
		const means = new Float32Array(count * 4);
		const cov3d = new Uint32Array(count * 4);
		const colorOpacity = new Uint32Array(count);
		const sh = this._packSh(this._mesh._shData ?? void 0, this._mesh._shDegree, count);
		const quaternion = new Quaternion();
		const rotation = new Matrix();
		const scale = new Matrix();
		const rs = new Matrix();
		const pMin = new Float32Array(partCount * 3).fill(Infinity);
		const pMax = new Float32Array(partCount * 3).fill(-Infinity);
		const activeRanges = inputs.activeRanges;
		const activeMask = activeRanges ? new Uint8Array(count) : null;
		if (activeRanges && activeMask) for (let r = 0; r < activeRanges.length; r += 2) activeMask.fill(1, activeRanges[r], Math.min(count, activeRanges[r] + activeRanges[r + 1]));
		for (let i = 0; i < count; i++) {
			const active = !activeMask || activeMask[i] !== 0;
			const mx = positions ? positions[4 * i] : floats[8 * i];
			const my = positions ? positions[4 * i + 1] : floats[8 * i + 1] * flipY;
			const mz = positions ? positions[4 * i + 2] : floats[8 * i + 2];
			const qb = _BytesPerSplat * i + 28;
			quaternion.set((bytes[qb + 1] - 127.5) / 127.5, (bytes[qb + 2] - 127.5) / 127.5, (bytes[qb + 3] - 127.5) / 127.5, -(bytes[qb + 0] - 127.5) / 127.5);
			quaternion.normalize();
			quaternion.toRotationMatrix(rotation);
			Matrix.ScalingToRef(floats[8 * i + 3] * 2, floats[8 * i + 4] * 2, floats[8 * i + 5] * 2, scale);
			rotation.multiplyToRef(scale, rs);
			const m = rs.m;
			const part = partIndices ? partIndices[i] : 0;
			means[4 * i + 0] = mx;
			means[4 * i + 1] = my;
			means[4 * i + 2] = mz;
			means[4 * i + 3] = part;
			const b = part * 3;
			if (active && mx < pMin[b]) pMin[b] = mx;
			if (active && my < pMin[b + 1]) pMin[b + 1] = my;
			if (active && mz < pMin[b + 2]) pMin[b + 2] = mz;
			if (active && mx > pMax[b]) pMax[b] = mx;
			if (active && my > pMax[b + 1]) pMax[b + 1] = my;
			if (active && mz > pMax[b + 2]) pMax[b + 2] = mz;
			const s00 = m[0] * m[0] + m[1] * m[1] + m[2] * m[2];
			const s01 = m[0] * m[4] + m[1] * m[5] + m[2] * m[6];
			const s02 = m[0] * m[8] + m[1] * m[9] + m[2] * m[10];
			const s11 = m[4] * m[4] + m[5] * m[5] + m[6] * m[6];
			const s12 = m[4] * m[8] + m[5] * m[9] + m[6] * m[10];
			const s22 = m[8] * m[8] + m[9] * m[9] + m[10] * m[10];
			let factor = Math.max(Math.abs(s00), Math.abs(s01), Math.abs(s02), Math.abs(s11), Math.abs(s12), Math.abs(s22));
			if (!(factor > 0)) factor = 1;
			const inv = 1 / factor;
			cov3d[4 * i + 0] = _Pack2HalfFloat(s00 * inv, s01 * inv);
			cov3d[4 * i + 1] = _Pack2HalfFloat(s02 * inv, s11 * inv);
			cov3d[4 * i + 2] = _Pack2HalfFloat(s12 * inv, s22 * inv);
			_F32Scratch[0] = factor;
			cov3d[4 * i + 3] = _U32Scratch[0];
			const cb = _BytesPerSplat * i + 24;
			colorOpacity[i] = bytes[cb] | bytes[cb + 1] << 8 | bytes[cb + 2] << 16 | (active ? bytes[cb + 3] : 0) << 24;
		}
		this._splatCount = count;
		this._partCount = partCount;
		this._partLocalMin = pMin;
		this._partLocalMax = pMax;
		if (this._partScratch.length !== partCount * 40) this._partScratch = new Float32Array(partCount * 40);
		this._renderer.updateSplats(means, cov3d, colorOpacity, sh, this._mesh._shDegree, count);
	}
	/**
	* Packs the loader's 8-bit SH bytes into u32 words per splat.
	* @param shData packed per-splat SH textures, one per 16 scalar components, or undefined
	* @param shDegree spherical-harmonics degree (0-4)
	* @param count number of splats
	* @returns u32-packed SH bytes, or null when SH is absent
	*/
	_packSh(shData, shDegree, count) {
		if (!shData || shData.length === 0 || shDegree < 1) return null;
		const stride = _GetPackedShBytesPerSplat(shDegree);
		const scalars = (shDegree === 1 ? 3 : shDegree === 2 ? 8 : shDegree === 3 ? 15 : 24) * 3;
		const bytes = new Uint8Array(count * stride);
		for (let i = 0; i < count; i++) {
			const dst = i * stride;
			for (let k = 0; k < scalars; k++) {
				const tex = shData[k / 16 | 0];
				bytes[dst + k] = tex[i * 16 + k % 16];
			}
		}
		return new Uint32Array(bytes.buffer);
	}
	/** Uploads this frame's per-part world matrix, visibility and debug-plugin rows. */
	_uploadParts() {
		this._renderer.debugActive = this._packParts() ? 1 : 0;
		this._renderer.setPartData(this._partScratch, this._partCount);
	}
	/**
	* Packs current part inputs without changing the renderer's accumulation or dispatch buffers.
	* @returns whether the debug plugin is active
	*/
	_packParts() {
		const count = this._partCount;
		if (this._partScratch.length !== count * 40) this._partScratch = new Float32Array(count * 40);
		const scratch = this._partScratch;
		const compound = this._mesh.isCompound;
		const meshWorld = this._mesh.computeWorldMatrix(true);
		if (compound) this._mesh._syncPartProxyWorldMatrices();
		const alpha = this._mesh.material?.alpha ?? 1;
		const plugin = this._mesh.material?.pluginManager?.getPlugin("GaussianSplattingDebug");
		const pluginType = plugin?.constructor;
		const debugActive = plugin instanceof GaussianSplattingDebugMaterialPlugin && pluginType === GaussianSplattingDebugMaterialPlugin && plugin.isDebugActive;
		let lut = null;
		let lutStride = 0;
		if (plugin && debugActive) {
			const resolved = plugin.getResolvedPartData(count, this._scene.getEngine());
			lut = resolved.data;
			lutStride = resolved.maxPartCount;
		}
		for (let i = 0; i < count; i++) {
			const worldM = (compound ? this._mesh.getWorldMatrixForPart(i) : meshWorld).m;
			const vis = compound ? this._mesh.getPartVisibility(i) : this._mesh.visibility;
			const o = i * 40;
			scratch.set(worldM, o);
			scratch[o + 16] = vis * alpha;
			scratch[o + 17] = 0;
			scratch[o + 18] = 0;
			scratch[o + 19] = 0;
			if (lut) for (let r = 0; r < 5; r++) {
				const src = (lutStride * r + i) * 4;
				const dst = o + 20 + r * 4;
				scratch[dst] = lut[src];
				scratch[dst + 1] = lut[src + 1];
				scratch[dst + 2] = lut[src + 2];
				scratch[dst + 3] = lut[src + 3];
			}
			else {
				scratch[o + 20] = -1e9;
				scratch[o + 21] = -1e9;
				scratch[o + 22] = -1e9;
				scratch[o + 23] = 1e9;
				scratch[o + 24] = 1e9;
				scratch[o + 25] = 1e9;
				scratch[o + 26] = 0;
				scratch[o + 27] = 1;
				scratch[o + 28] = 0;
				scratch[o + 29] = 1e9;
				scratch[o + 30] = 1;
				scratch[o + 31] = 0;
				scratch[o + 32] = 1;
				scratch[o + 33] = 1;
				scratch[o + 34] = 1;
				scratch[o + 35] = 1;
				scratch[o + 36] = 1;
				scratch[o + 37] = 0;
				scratch[o + 38] = 0;
				scratch[o + 39] = 0;
			}
		}
		return debugActive;
	}
	/**
	* Protects point-color history from pass-specific inputs while allowing shared camera motion.
	* @returns whether depth can share the current color inputs without a pass-specific accumulation reset
	*/
	_depthInputsMatchColorHistory() {
		const renderer = this._renderer;
		if (!this._colorHistoryReady || !renderer) return true;
		const material = this._mesh.material;
		const colorTransform = this._colorUsesCameraTransform ? this._getCameraTransform() : this._vpMatrix;
		if (this._decodedSplatsData !== this._mesh._splatsData || this._decodedRevision !== this._mesh._splatDataRevision || this._decodedShDegree !== this._mesh._shDegree || !colorTransform?.equalsWithEpsilon(this._scene.getTransformMatrix(), 1e-5) || renderer.kernelSize !== (material.kernelSize || GaussianSplattingMaterial.KernelSize) || renderer.minPixelSize !== material.minPixelSize || renderer.compensation !== material.compensation) return false;
		const debugActive = this._packParts() ? 1 : 0;
		return renderer.debugActive === debugActive && renderer._matchesPartData(this._partScratch, this._partCount);
	}
	/**
	* Uses the scene's main camera matrix before render targets can refresh the camera's projection cache.
	* @returns the current camera transform, or null if a different camera owns the render target
	*/
	_getCameraTransform() {
		if (this._cameraFrameId === this._scene.getFrameId()) return this._cameraId === this._scene.activeCamera?.uniqueId ? this._cameraVpMatrix : null;
		return this._scene.activeCamera?.getTransformationMatrix() ?? null;
	}
	/**
	* Reads the forward clipping interval of a projection whose depth is independent of x/y.
	* @param projection the supplied projection matrix
	* @returns the reused near/far interval (zero far means infinite), or null for unsupported intervals
	*/
	_getProjectionClipRange(projection) {
		const engine = this._scene.getEngine();
		const m = projection.m;
		const nearDepth = engine.useReverseDepthBuffer ? 1 : engine.isNDCHalfZRange ? 0 : -1;
		const farDepth = engine.useReverseDepthBuffer ? engine.isNDCHalfZRange ? 0 : -1 : 1;
		const sign = this._scene.useRightHandedSystem ? -1 : 1;
		const near = sign * (m[14] - nearDepth * m[15]) / (nearDepth * m[11] - m[10]);
		const farDenominator = farDepth * m[11] - m[10];
		const far = farDenominator === 0 ? Infinity : sign * (m[14] - farDepth * m[15]) / farDenominator;
		if (!Number.isFinite(near) || !(far > near) || !(far > 0)) return null;
		this._projectionClipRange[0] = near;
		this._projectionClipRange[1] = far === Infinity ? 0 : far;
		return this._projectionClipRange;
	}
	/**
	* Computes the model's view-depth span from its part AABB corners.
	* @param viewM column-major view matrix
	* @param near camera near plane
	* @param far camera far plane; 0 means infinite
	* @param clampToCamera whether to clamp the interval to the standard camera near/far planes
	* @returns the model's [viewZMin, viewZMax] this frame
	*/
	_viewZSpan(viewM, near, far, clampToCamera = true) {
		let vzMin = Infinity;
		let vzMax = -Infinity;
		const scratch = this._partScratch;
		for (let p = 0; p < this._partCount; p++) {
			const wb = p * 40;
			const lb = p * 3;
			const minx = this._partLocalMin[lb];
			if (!isFinite(minx)) continue;
			const miny = this._partLocalMin[lb + 1];
			const minz = this._partLocalMin[lb + 2];
			const maxx = this._partLocalMax[lb];
			const maxy = this._partLocalMax[lb + 1];
			const maxz = this._partLocalMax[lb + 2];
			for (let c = 0; c < 8; c++) {
				const lx = c & 1 ? maxx : minx;
				const ly = c & 2 ? maxy : miny;
				const lz = c & 4 ? maxz : minz;
				const wx = scratch[wb + 0] * lx + scratch[wb + 4] * ly + scratch[wb + 8] * lz + scratch[wb + 12];
				const wy = scratch[wb + 1] * lx + scratch[wb + 5] * ly + scratch[wb + 9] * lz + scratch[wb + 13];
				const wz = scratch[wb + 2] * lx + scratch[wb + 6] * ly + scratch[wb + 10] * lz + scratch[wb + 14];
				const viewZ = viewM[2] * wx + viewM[6] * wy + viewM[10] * wz + viewM[14];
				const vz = this._scene.useRightHandedSystem ? -viewZ : viewZ;
				if (vz < vzMin) vzMin = vz;
				if (vz > vzMax) vzMax = vz;
			}
		}
		const minClip = clampToCamera ? near : -Infinity;
		const maxClip = clampToCamera && far > 0 ? far : Infinity;
		vzMin = Math.max(minClip, vzMin);
		vzMax = Math.min(maxClip, vzMax);
		if (!isFinite(vzMin) || vzMax < vzMin) {
			this._depthSpan[0] = near;
			this._depthSpan[1] = far > near ? far : near + 1;
		} else if (vzMax === vzMin) {
			const epsilon = Math.max(Math.abs(vzMin) * .001, 1e-4);
			this._depthSpan[0] = Math.max(minClip, vzMin - epsilon);
			this._depthSpan[1] = vzMax + epsilon;
		} else {
			this._depthSpan[0] = vzMin;
			this._depthSpan[1] = vzMax;
		}
		return this._depthSpan;
	}
	/**
	* Returns a stride coprime to `total` near the golden ratio, so `i*stride % total` is a decorrelated permutation.
	* @param total the cycle length (number of sub-cells, N*N)
	* @returns a stride coprime to total
	*/
	_coprimeStride(total) {
		if (total <= 2) return 1;
		let s = Math.max(1, Math.round(total * .6180339887));
		let a = s;
		let b = total;
		while (b !== 0) {
			const remainder = a % b;
			a = b;
			b = remainder;
		}
		while (a !== 1) {
			s++;
			a = s;
			b = total;
			while (b !== 0) {
				const remainder = a % b;
				a = b;
				b = remainder;
			}
		}
		return s;
	}
	/** Per-frame point target for the `"auto"` render scale: desktop 15M, iOS 9M, other mobile 6M.
	* @returns the target emitted-point count per frame */
	_budget() {
		if (!!!this._scene.getEngine().hostInformation?.isMobile) return 15e6;
		if (typeof navigator !== "undefined" && navigator.userAgent && /iPad|iPhone|iPod/.test(navigator.userAgent)) return 9e6;
		return 6e6;
	}
	/**
	* Reads back the point count and derives the auto render factor N from the device budget.
	* @param currentN the render factor N used for the frame being measured
	* @param generation the accumulation generation the measured frame belongs to
	* @param freeze whether the measured frame had occlusion culling active, so N may be fixed for `generation`
	*/
	_updateAutoScale(currentN, generation, freeze) {
		if (this._budgetReadPending || !this._renderer) return;
		this._budgetReadPending = true;
		this._convergeAutoScaleAsync(currentN, generation, freeze, this._autoRequestId);
	}
	async _convergeAutoScaleAsync(currentN, generation, freeze, requestId) {
		const renderer = this._renderer;
		if (!renderer) return;
		try {
			const total = await renderer.readPointCountAsync();
			if (renderer !== this._renderer || !this._computeActive || requestId !== this._autoRequestId || this._renderScale !== "auto") return;
			if (total > 0) {
				const fullPoints = total * currentN * currentN;
				const target = Math.max(1, Math.min(8, Math.ceil(Math.sqrt(fullPoints / this._budget()))));
				const stale = !freeze || renderer.accumulationVersion !== generation;
				const factorChanged = target !== this._autoN;
				this._autoN = target;
				if (factorChanged) renderer.resetAccumulation();
				if (stale) return;
				this._autoMeasuredGeneration = renderer.accumulationVersion;
			}
		} catch (error) {
			if (renderer === this._renderer && this._computeActive) Logger.Error(`GaussianSplattingMesh: point-splatting budget readback failed: ${String(error)}`);
		} finally {
			if (renderer === this._renderer) this._budgetReadPending = false;
		}
	}
	/** Returns the current depth map's size, or the camera's color target size for other passes.
	* The returned object is reused between calls.
	* @param colorTarget whether to return color dimensions regardless of the current pass
	* @returns The current target dimensions in pixels.
	*/
	_getOutputSize(colorTarget = false) {
		const engine = this._scene.getEngine();
		const camera = this._scene.activeCamera;
		const postProcess = this._scene.postProcessesEnabled ? camera?._getFirstPostProcess() : null;
		const outputRenderTarget = camera?.outputRenderTarget;
		let width;
		let height;
		const depthMap = this._depthMode && !colorTarget ? this._getCurrentDepthRenderer()?.getDepthMap() : null;
		if (depthMap) {
			width = depthMap.getRenderWidth();
			height = depthMap.getRenderHeight();
		} else if (postProcess && postProcess.width > 0 && postProcess.height > 0) {
			width = postProcess.width;
			height = postProcess.height;
		} else if (outputRenderTarget) {
			width = outputRenderTarget.getRenderWidth();
			height = outputRenderTarget.getRenderHeight();
		} else {
			width = engine.getRenderWidth(true);
			height = engine.getRenderHeight(true);
		}
		this._outputSize.width = Math.max(1, width);
		this._outputSize.height = Math.max(1, height);
		return this._outputSize;
	}
	/** Refreshes inputs baked into the point result, including changes made by per-pass mesh callbacks. */
	_syncRenderInputs() {
		this._syncData();
		if (this._splatCount === 0) return;
		const material = this._mesh.material;
		const kernelSize = material?.kernelSize || GaussianSplattingMaterial.KernelSize;
		const minPixelSize = material ? material.minPixelSize : GaussianSplattingMaterial.MinPixelSize;
		const compensation = material?.compensation ?? GaussianSplattingMaterial.Compensation;
		const renderer = this._renderer;
		if (renderer.kernelSize !== kernelSize || renderer.minPixelSize !== minPixelSize || renderer.compensation !== compensation) {
			renderer.kernelSize = kernelSize;
			renderer.minPixelSize = minPixelSize;
			renderer.compensation = compensation;
			renderer.resetAccumulation();
		}
		this._uploadParts();
	}
	/** Runs compute immediately before a point compositor and binds the result to both blit materials. */
	_runCompute() {
		this._resultReady = false;
		this._progressReady = false;
		if ((this._colorMode || this._depthMode) && this._mesh._pointStreamingUnsupported && !this._streamingWarned) {
			this._streamingWarned = true;
			Logger.Warn("GaussianSplattingMesh: point splatting does not support streamed parts (their splats are GPU-decoded and never reach the retained CPU splat data); falling back to the classic renderer.");
		}
		if ((this._colorMode || this._depthMode) && this._hasUnsupportedSource && !this._sourceWarned) {
			this._sourceWarned = true;
			Logger.Warn("GaussianSplattingMesh: point splatting requires retained CPU splat data; GPU-only SOG textures and streams use the classic renderer.");
		}
		if (!this._computeActive || !this._mesh.isEnabled() || !this._renderer || !_DependenciesReady || this._hasUnsupportedView()) return;
		if (!this._isWorkloadSupported()) return;
		this._syncRenderInputs();
		if (this._splatCount === 0) return;
		const camera = this._scene.activeCamera;
		const engine = this._scene.getEngine();
		const { width: fullW, height: fullH } = this._getOutputSize();
		const scaleOpt = this._renderScale;
		const upsampleN = scaleOpt === "auto" ? this._autoN : Math.max(1, Math.min(8, Math.round(1 / Math.max(scaleOpt, .001))));
		const width = Math.max(1, Math.ceil(fullW / upsampleN));
		const height = Math.max(1, Math.ceil(fullH / upsampleN));
		const total = upsampleN * upsampleN;
		const j = this._renderer.renderedFrameCount % total * this._coprimeStride(total) % total;
		const jitterX = j % upsampleN;
		const jitterY = Math.floor(j / upsampleN);
		const view = this._scene.getViewMatrix();
		const projection = this._scene.getProjectionMatrix();
		const determinant = projection.determinant();
		if (!Number.isFinite(determinant) || determinant === 0) {
			if (!this._invalidProjectionWarned) {
				this._invalidProjectionWarned = true;
				Logger.Error("GaussianSplattingMesh: the camera projection matrix is not finite and invertible; point splatting skips the mesh.");
			}
			return;
		}
		this._invalidProjectionWarned = false;
		projection.invertToRef(this._inverseProjection);
		this._vpMatrix.copyFrom(this._scene.getTransformMatrix());
		const focalX = fullW * projection.m[0] / (2 * upsampleN);
		const focalY = fullH * projection.m[5] / (2 * upsampleN);
		const camPos = camera.globalPosition;
		this._renderer.rightHandedSystem = this._scene.useRightHandedSystem;
		this._renderer.isOrthographic = Math.abs(projection.m[15] - 1) < .001;
		const gsMaterial = this._mesh.material;
		const projectedDepth = _HasGaussianPointSplattingProjectedDepth(projection);
		const clipRange = projectedDepth ? null : this._getProjectionClipRange(projection);
		const nearZ = clipRange?.[0] ?? camera.minZ;
		const farZ = clipRange?.[1] ?? (camera.ignoreCameraMaxZ ? 0 : camera.maxZ);
		const [vzMin, vzMax] = this._viewZSpan(view.m, nearZ, farZ, !projectedDepth);
		this._renderer.setCamera(view, this._vpMatrix, nearZ, farZ, focalX, focalY, camPos.x, camPos.y, camPos.z, vzMin, vzMax);
		this._renderer.setProjectionMatrix(projection, this._inverseProjection, engine.useReverseDepthBuffer);
		if (!this._renderer.renderToBuffer(width, height, fullW, fullH, upsampleN, jitterX, jitterY)) return;
		this._resultReady = true;
		this._progressReady = true;
		this._computedWidth = fullW;
		this._computedHeight = fullH;
		this._progressFrameCount = this._renderer.renderedFrameCount;
		this._progressGeneration = this._renderer.accumulationVersion;
		this._progressCycleLength = this._renderer.pixelCycleLength;
		const generation = this._renderer.accumulationVersion;
		const wasMoving = generation !== this._lastRenderedGeneration;
		this._lastRenderedGeneration = generation;
		if (scaleOpt === "auto" && this._autoMeasuredGeneration !== generation) this._updateAutoScale(upsampleN, generation, !wasMoving);
		const accum = this._renderer.accumBuffer;
		const accumDepth = this._renderer.accumDepthBuffer;
		if (accum && accumDepth) {
			if (this._colorMode && this._blit) {
				this._blit.setAccumBuffer(accum);
				this._blit.setAccumDepthBuffer(accumDepth);
				this._blit.setResolution(this._renderer.outputWidth, this._renderer.outputHeight);
				this._blit.setInverseProjection(this._inverseProjection);
				this._blit.setLogarithmicDepthConstant(gsMaterial?.useLogarithmicDepth ? 2 / (Math.log(camera.maxZ + 1) / Math.LN2) : 0);
			}
			if (this._depthMode && this._depthBlit) {
				this._depthBlit.setAccumBuffer(accum);
				this._depthBlit.setAccumDepthBuffer(accumDepth);
				this._depthBlit.setResolution(this._renderer.outputWidth, this._renderer.outputHeight);
				this._depthBlit.setInverseProjection(this._inverseProjection);
				let minZ, maxZ;
				if (camera.mode === 1) {
					minZ = !engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : 1;
					maxZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : 1;
				} else {
					minZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? camera.minZ : engine.isNDCHalfZRange ? 0 : camera.minZ;
					maxZ = engine.useReverseDepthBuffer && engine.isNDCHalfZRange ? 0 : camera.maxZ;
				}
				this._depthBlit.setDepthValues(minZ, minZ + maxZ);
				this._depthBlit.setReverseDepth(engine.useReverseDepthBuffer);
			}
		}
	}
	/**
	* True when the frame renders a view the point path cannot reproduce: several active cameras, rig
	* cameras (stereo, XR, multiview), floating origin, unsupported projection clipping intervals, or scene/material clip planes.
	* The classic path renders those instead.
	* @returns whether point splatting must fall back to the classic path this frame
	*/
	_hasUnsupportedView() {
		const scene = this._scene;
		const camera = scene.activeCamera;
		if (!camera || scene.floatingOriginMode) return true;
		const projection = camera.getProjectionMatrix();
		if (!_HasGaussianPointSplattingProjectedDepth(projection) && !this._getProjectionClipRange(projection)) return true;
		const material = this._mesh.material;
		return (scene.activeCameras?.length ?? 0) > 1 || camera._rigCameras.length > 0 || !!(material?.clipPlane || material?.clipPlane2 || material?.clipPlane3 || material?.clipPlane4 || material?.clipPlane5 || material?.clipPlane6) || !!(scene.clipPlane || scene.clipPlane2 || scene.clipPlane3 || scene.clipPlane4 || scene.clipPlane5 || scene.clipPlane6);
	}
	/**
	* True only for the camera's main forward color pass.
	* @returns whether the current render pass is the camera's main forward color pass
	*/
	_isMainColorPass() {
		const engine = this._scene.getEngine();
		const cam = this._scene.activeCamera;
		const mainId = cam?.outputRenderTarget?.renderPassId ?? cam?.renderPassId ?? 0;
		return engine.currentRenderPassId === mainId && !this._mesh.getMaterialForRenderPass(engine.currentRenderPassId);
	}
	/**
	* The active camera's scene depth renderer while it is rendering; other depth passes use the classic path.
	* @returns the depth renderer owning the current render pass, or null
	*/
	_getCurrentDepthRenderer() {
		const depthRenderers = this._scene._depthRenderer;
		const camera = this._scene.activeCamera;
		if (!depthRenderers || !camera) return null;
		const renderer = depthRenderers[camera.uniqueId];
		if (!renderer || !renderer.enabled) return null;
		return renderer.getDepthMap().renderPassIds.indexOf(this._scene.getEngine().currentRenderPassId) !== -1 ? renderer : null;
	}
	/**
	* True only while rendering the active camera's scene depth renderer.
	* @returns whether the current render pass is the active camera's depth renderer pass
	*/
	_isDepthPass() {
		return !!this._getCurrentDepthRenderer();
	}
	/** {@inheritDoc IGaussianPointSplattingController.dispose} */
	dispose() {
		if (this._computeObserver) {
			this._scene.onBeforeRenderObservable.remove(this._computeObserver);
			this._computeObserver = null;
		}
		if (this._cameraObserver) {
			this._scene.onBeforeCameraRenderObservable.remove(this._cameraObserver);
			this._cameraObserver = null;
		}
		if (this._restoreObserver) {
			this._scene.getEngine().onContextRestoredObservable.remove(this._restoreObserver);
			this._restoreObserver = null;
		}
		this._releaseComputeResources();
		this._releaseBlitResources();
		this._colorMode = false;
		this._depthMode = false;
	}
	/** {@inheritDoc IGaussianPointSplattingController.renderScale} */
	get renderScale() {
		return this._renderScale;
	}
	set renderScale(value) {
		if (value === this._renderScale) return;
		this._renderScale = value;
		this._autoRequestId++;
		this._autoMeasuredGeneration = -1;
		this._renderer?.resetAccumulation();
	}
	/** {@inheritDoc IGaussianPointSplattingController.invalidateDecodedSplats} */
	invalidateDecodedSplats() {
		this._decodedSplatsData = null;
		this._renderer?.resetAccumulation();
	}
	/**
	* Checks only plugin implementations whose enabled behavior is reproduced, or whose disabled behavior is neutral.
	* @returns whether the source material's plugins are compatible with point color
	*/
	_supportsSourceMaterialPlugins() {
		const plugins = this._mesh.material?.pluginManager?._plugins;
		if (!plugins) return true;
		for (const plugin of plugins) {
			const pluginType = plugin.constructor;
			if (pluginType === GaussianSplattingDebugMaterialPlugin && plugin instanceof GaussianSplattingDebugMaterialPlugin || pluginType === GaussianSplattingSolidColorMaterialPlugin && plugin instanceof GaussianSplattingSolidColorMaterialPlugin && !plugin.isEnabled || pluginType === GaussianSplattingSizeMaterialPlugin && plugin instanceof GaussianSplattingSizeMaterialPlugin && !plugin.isEnabled || pluginType === GaussianSplattingOverdrawMaterialPlugin && plugin instanceof GaussianSplattingOverdrawMaterialPlugin && !plugin.isEnabled) continue;
			return false;
		}
		return true;
	}
	/** {@inheritDoc IGaussianPointSplattingController.handlesCurrentPass} */
	get handlesCurrentPass() {
		const passMaterial = this._mesh.getMaterialForRenderPass(this._scene.getEngine().currentRenderPassId);
		const depthRenderer = this._depthMode ? this._getCurrentDepthRenderer() : null;
		const viewport = this._scene.activeCamera?.viewport;
		const fullViewport = !!viewport && viewport.x === 0 && viewport.y === 0 && viewport.width === 1 && viewport.height === 1;
		let depthPass = !!depthRenderer && (fullViewport || depthRenderer.getDepthMap().ignoreCameraViewport) && !this._scene.forceWireframe && !this._scene.forcePointsCloud;
		if (passMaterial && !depthRenderer?._isGaussianSplattingDepthMaterial(passMaterial)) return false;
		const fog = this._scene.fogEnabled && this._scene.fogMode !== Scene.FOGMODE_NONE && this._mesh.applyFog && !!this._mesh.material?.fogEnabled;
		const colorSupported = this._colorMode && fullViewport && this._mesh.material?.alphaMode === 2 && this._mesh.material.needAlphaBlendingForMesh(this._mesh) && !this._mesh.material.needAlphaTestingForMesh(this._mesh) && this._mesh._getRenderingFillMode(this._mesh.material.fillMode) === Material.TriangleFillMode && this._mesh.material.constructor === GaussianSplattingMaterial && this._supportsSourceMaterialPlugins() && !fog;
		if (depthPass && depthRenderer && colorSupported) {
			const depthMap = depthRenderer.getDepthMap();
			const colorSize = this._getOutputSize(true);
			depthPass = depthMap.getRenderWidth() === colorSize.width && depthMap.getRenderHeight() === colorSize.height && this._depthInputsMatchColorHistory();
		}
		return (colorSupported && this._isMainColorPass() || depthPass) && this._computeActive && !this._hasUnsupportedView() && (!this._renderer || this._isWorkloadSupported());
	}
	/**
	* Composites supported camera color or depth passes from the point-splatting result.
	* The pass waits without drawing classic splats while compute or compositor shaders are compiling.
	* @param enableAlphaMode whether the color compositor should enable alpha blending
	* @returns whether the point path handled the current pass, including waiting for shader readiness
	*/
	drawColorPass(enableAlphaMode) {
		if (!this.handlesCurrentPass) {
			if (!this._computeActive) this._runCompute();
			return false;
		}
		const colorPass = this._colorMode && this._isMainColorPass();
		const depthPass = this._depthMode && this._isDepthPass();
		const { width, height } = this._getOutputSize();
		if (this._resultReady && this._renderer) {
			this._syncRenderInputs();
			if (this._renderer.accumulationVersion !== this._progressGeneration) this._resultReady = false;
		}
		if (!this._resultReady || !this._vpMatrix.equalsWithEpsilon(this._scene.getTransformMatrix(), 1e-5) || this._computedWidth !== width || this._computedHeight !== height) this._runCompute();
		if (!this._resultReady) return true;
		if (colorPass) {
			this._colorHistoryReady = true;
			this._colorUsesCameraTransform = this._getCameraTransform()?.equalsWithEpsilon(this._vpMatrix, 1e-5) ?? false;
		}
		if (colorPass && this._blitMesh && this._blitMesh.subMeshes.length > 0 && this._blit?.isReady(this._blitMesh, false, this._blitMesh.subMeshes[0])) {
			const blitMesh = this._blitMesh;
			const material = this._mesh.material;
			if (material) {
				this._blit.disableColorWrite = material.disableColorWrite;
				this._blit.disableDepthWrite = material.disableDepthWrite;
				this._blit.forceDepthWrite = material.forceDepthWrite;
				this._blit.depthFunction = material.depthFunction;
				this._blit.zOffset = material.zOffset;
				this._blit.zOffsetUnits = material.zOffsetUnits;
				const source = material.stencil;
				const stencil = this._blit.stencil;
				stencil.enabled = source.enabled;
				stencil.mask = source.mask;
				stencil.func = source.func;
				stencil.funcRef = source.funcRef;
				stencil.funcMask = source.funcMask;
				stencil.opStencilFail = source.opStencilFail;
				stencil.opDepthFail = source.opDepthFail;
				stencil.opStencilDepthPass = source.opStencilDepthPass;
				stencil.backFunc = source.backFunc;
				stencil.backOpStencilFail = source.backOpStencilFail;
				stencil.backOpDepthFail = source.backOpDepthFail;
				stencil.backOpStencilDepthPass = source.backOpStencilDepthPass;
			}
			blitMesh.render(blitMesh.subMeshes[0], enableAlphaMode, blitMesh);
			return true;
		}
		if (depthPass && this._depthBlitMesh) {
			const depthBlitMesh = this._depthBlitMesh;
			if (depthBlitMesh.subMeshes.length > 0 && this._depthBlit?.isReady(depthBlitMesh, false, depthBlitMesh.subMeshes[0])) {
				this._scene.getEngine().setAlphaMode(0);
				depthBlitMesh.render(depthBlitMesh.subMeshes[0], false, depthBlitMesh);
				return true;
			}
		}
		return true;
	}
};
var _Registered$2 = false;
/**
* Enables the point-splatting properties of {@link GaussianSplattingMesh}. Idempotent.
*/
function RegisterGaussianPointSplattingController() {
	if (_Registered$2) return;
	_Registered$2 = true;
	_SetGaussianPointSplattingControllerFactory((mesh) => new GaussianPointSplattingController(mesh));
}
//#endregion
//#region node_modules/@babylonjs/core/Engines/WebGPU/Extensions/engine.computeShader.js
RegisterEnginesWebGPUExtensionsEngineComputeShader();
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianPointSplattingController.js
RegisterGaussianPointSplattingController();
//#endregion
//#region node_modules/@babylonjs/core/Meshes/GaussianSplatting/gaussianSplattingMesh.js
RegisterGaussianSplattingMesh();
//#endregion
//#region node_modules/@babylonjs/core/Cameras/camera.js
RegisterCamera();
//#endregion
//#region node_modules/@babylonjs/core/Meshes/Builders/linesBuilder.pure.js
/** This file must only contain pure code and pure imports */
/**
* Creates the VertexData of the LineSystem
* @param options an object used to set the following optional parameters for the LineSystem, required but can be empty
*  - lines an array of lines, each line being an array of successive Vector3
*  - colors an array of line colors, each of the line colors being an array of successive Color4, one per line point
* @returns the VertexData of the LineSystem
*/
function CreateLineSystemVertexData(options) {
	const indices = [];
	const positions = [];
	const lines = options.lines;
	const colors = options.colors;
	const vertexColors = [];
	let idx = 0;
	for (let l = 0; l < lines.length; l++) {
		const points = lines[l];
		for (let index = 0; index < points.length; index++) {
			const { x, y, z } = points[index];
			positions.push(x, y, z);
			if (colors) {
				const { r, g, b, a } = colors[l][index];
				vertexColors.push(r, g, b, a);
			}
			if (index > 0) {
				indices.push(idx - 1);
				indices.push(idx);
			}
			idx++;
		}
	}
	const vertexData = new VertexData();
	vertexData.indices = indices;
	vertexData.positions = positions;
	if (colors) vertexData.colors = vertexColors;
	return vertexData;
}
/**
* Create the VertexData for a DashedLines
* @param options an object used to set the following optional parameters for the DashedLines, required but can be empty
*  - points an array successive Vector3
*  - dashSize the size of the dashes relative to the dash number, optional, default 3
*  - gapSize the size of the gap between two successive dashes relative to the dash number, optional, default 1
*  - dashNb the intended total number of dashes, optional, default 200
* @returns the VertexData for the DashedLines
*/
function CreateDashedLinesVertexData(options) {
	const dashSize = options.dashSize || 3;
	const gapSize = options.gapSize || 1;
	const dashNb = options.dashNb || 200;
	const points = options.points;
	const positions = [];
	const indices = [];
	const curvect = Vector3.Zero();
	let lg = 0;
	let nb;
	let curshft;
	let idx = 0;
	let i = 0;
	for (; i < points.length - 1; i++) {
		points[i + 1].subtractToRef(points[i], curvect);
		lg += curvect.length();
	}
	const shft = lg / dashNb;
	const dashshft = dashSize * shft / (dashSize + gapSize);
	for (i = 0; i < points.length - 1; i++) {
		points[i + 1].subtractToRef(points[i], curvect);
		nb = Math.floor(curvect.length() / shft);
		curvect.normalize();
		for (let j = 0; j < nb; j++) {
			curshft = shft * j;
			positions.push(points[i].x + curshft * curvect.x, points[i].y + curshft * curvect.y, points[i].z + curshft * curvect.z);
			positions.push(points[i].x + (curshft + dashshft) * curvect.x, points[i].y + (curshft + dashshft) * curvect.y, points[i].z + (curshft + dashshft) * curvect.z);
			indices.push(idx, idx + 1);
			idx += 2;
		}
	}
	const vertexData = new VertexData();
	vertexData.positions = positions;
	vertexData.indices = indices;
	return vertexData;
}
/**
* Creates a line system mesh. A line system is a pool of many lines gathered in a single mesh
* * A line system mesh is considered as a parametric shape since it has no predefined original shape. Its shape is determined by the passed array of lines as an input parameter
* * Like every other parametric shape, it is dynamically updatable by passing an existing instance of LineSystem to this static function
* * The parameter `lines` is an array of lines, each line being an array of successive Vector3
* * The optional parameter `instance` is an instance of an existing LineSystem object to be updated with the passed `lines` parameter
* * The optional parameter `colors` is an array of line colors, each line colors being an array of successive Color4, one per line point
* * The optional parameter `useVertexAlpha` is to be set to `false` (default `true`) when you don't need the alpha blending (faster)
* * The optional parameter `material` is the material to use to draw the lines if provided. If not, a default material will be created
* * Updating a simple Line mesh, you just need to update every line in the `lines` array : https://doc.babylonjs.com/features/featuresDeepDive/mesh/dynamicMeshMorph#lines-and-dashedlines
* * When updating an instance, remember that only line point positions can change, not the number of points, neither the number of lines
* * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/param#line-system
* @param name defines the name of the new line system
* @param options defines the options used to create the line system
* @param scene defines the hosting scene
* @returns a new line system mesh
*/
function CreateLineSystem(name, options, scene = null) {
	const instance = options.instance;
	const lines = options.lines;
	const colors = options.colors;
	if (instance) {
		const positions = instance.getVerticesData(VertexBuffer.PositionKind);
		let vertexColor;
		let lineColors;
		if (colors) vertexColor = instance.getVerticesData(VertexBuffer.ColorKind);
		let i = 0;
		let c = 0;
		for (let l = 0; l < lines.length; l++) {
			const points = lines[l];
			for (let p = 0; p < points.length; p++) {
				positions[i] = points[p].x;
				positions[i + 1] = points[p].y;
				positions[i + 2] = points[p].z;
				if (colors && vertexColor) {
					lineColors = colors[l];
					vertexColor[c] = lineColors[p].r;
					vertexColor[c + 1] = lineColors[p].g;
					vertexColor[c + 2] = lineColors[p].b;
					vertexColor[c + 3] = lineColors[p].a;
					c += 4;
				}
				i += 3;
			}
		}
		instance.updateVerticesData(VertexBuffer.PositionKind, positions, false, false);
		if (colors && vertexColor) instance.updateVerticesData(VertexBuffer.ColorKind, vertexColor, false, false);
		instance.refreshBoundingInfo();
		return instance;
	}
	const lineSystem = new LinesMesh(name, scene, null, void 0, void 0, colors ? true : false, options.useVertexAlpha, options.material);
	CreateLineSystemVertexData(options).applyToMesh(lineSystem, options.updatable);
	return lineSystem;
}
/**
* Creates a line mesh
* A line mesh is considered as a parametric shape since it has no predefined original shape. Its shape is determined by the passed array of points as an input parameter
* * Like every other parametric shape, it is dynamically updatable by passing an existing instance of LineMesh to this static function
* * The parameter `points` is an array successive Vector3
* * The optional parameter `instance` is an instance of an existing LineMesh object to be updated with the passed `points` parameter : https://doc.babylonjs.com/features/featuresDeepDive/mesh/dynamicMeshMorph#lines-and-dashedlines
* * The optional parameter `colors` is an array of successive Color4, one per line point
* * The optional parameter `useVertexAlpha` is to be set to `false` (default `true`) when you don't need alpha blending (faster)
* * The optional parameter `material` is the material to use to draw the lines if provided. If not, a default material will be created
* * When updating an instance, remember that only point positions can change, not the number of points
* * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/param#lines
* @param name defines the name of the new line system
* @param options defines the options used to create the line system
* @param scene defines the hosting scene
* @returns a new line mesh
*/
function CreateLines(name, options, scene = null) {
	const colors = options.colors ? [options.colors] : null;
	return CreateLineSystem(name, {
		lines: [options.points],
		updatable: options.updatable,
		instance: options.instance,
		colors,
		useVertexAlpha: options.useVertexAlpha,
		material: options.material
	}, scene);
}
/**
* Creates a dashed line mesh
* * A dashed line mesh is considered as a parametric shape since it has no predefined original shape. Its shape is determined by the passed array of points as an input parameter
* * Like every other parametric shape, it is dynamically updatable by passing an existing instance of LineMesh to this static function
* * The parameter `points` is an array successive Vector3
* * The parameter `dashNb` is the intended total number of dashes (positive integer, default 200)
* * The parameter `dashSize` is the size of the dashes relatively the dash number (positive float, default 3)
* * The parameter `gapSize` is the size of the gap between two successive dashes relatively the dash number (positive float, default 1)
* * The optional parameter `instance` is an instance of an existing LineMesh object to be updated with the passed `points` parameter : https://doc.babylonjs.com/features/featuresDeepDive/mesh/dynamicMeshMorph#lines-and-dashedlines
* * The optional parameter `useVertexAlpha` is to be set to `false` (default `true`) when you don't need the alpha blending (faster)
* * The optional parameter `material` is the material to use to draw the lines if provided. If not, a default material will be created
* * When updating an instance, remember that only point positions can change, not the number of points
* * The mesh can be set to updatable with the boolean parameter `updatable` (default false) if its internal geometry is supposed to change once created
* @param name defines the name of the mesh
* @param options defines the options used to create the mesh
* @param scene defines the hosting scene
* @returns the dashed line mesh
* @see https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/param#dashed-lines
*/
function CreateDashedLines(name, options, scene = null) {
	const points = options.points;
	const instance = options.instance;
	const gapSize = options.gapSize || 1;
	const dashSize = options.dashSize || 3;
	if (instance) {
		const positionFunction = (positions) => {
			const curvect = Vector3.Zero();
			const nbSeg = positions.length / 6;
			let lg = 0;
			let nb;
			let curshft;
			let p = 0;
			let i;
			let j;
			for (i = 0; i < points.length - 1; i++) {
				points[i + 1].subtractToRef(points[i], curvect);
				lg += curvect.length();
			}
			const shft = lg / nbSeg;
			const dashSize = instance._creationDataStorage.dashSize;
			const gapSize = instance._creationDataStorage.gapSize;
			const dashshft = dashSize * shft / (dashSize + gapSize);
			for (i = 0; i < points.length - 1; i++) {
				points[i + 1].subtractToRef(points[i], curvect);
				nb = Math.floor(curvect.length() / shft);
				curvect.normalize();
				j = 0;
				while (j < nb && p < positions.length) {
					curshft = shft * j;
					positions[p] = points[i].x + curshft * curvect.x;
					positions[p + 1] = points[i].y + curshft * curvect.y;
					positions[p + 2] = points[i].z + curshft * curvect.z;
					positions[p + 3] = points[i].x + (curshft + dashshft) * curvect.x;
					positions[p + 4] = points[i].y + (curshft + dashshft) * curvect.y;
					positions[p + 5] = points[i].z + (curshft + dashshft) * curvect.z;
					p += 6;
					j++;
				}
			}
			while (p < positions.length) {
				positions[p] = points[i].x;
				positions[p + 1] = points[i].y;
				positions[p + 2] = points[i].z;
				p += 3;
			}
		};
		if (options.dashNb || options.dashSize || options.gapSize || options.useVertexAlpha || options.material) Logger.Warn("You have used an option other than points with the instance option. Please be aware that these other options will be ignored.");
		instance.updateMeshPositions(positionFunction, false);
		return instance;
	}
	const dashedLines = new LinesMesh(name, scene, null, void 0, void 0, void 0, options.useVertexAlpha, options.material);
	CreateDashedLinesVertexData(options).applyToMesh(dashedLines, options.updatable);
	dashedLines._creationDataStorage = new _CreationDataStorage();
	dashedLines._creationDataStorage.dashSize = dashSize;
	dashedLines._creationDataStorage.gapSize = gapSize;
	return dashedLines;
}
var _Registered$1 = false;
/**
* Register side effects for linesBuilder.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterLinesBuilder() {
	if (_Registered$1) return;
	_Registered$1 = true;
	VertexData.CreateLineSystem = CreateLineSystemVertexData;
	VertexData.CreateDashedLines = CreateDashedLinesVertexData;
	Mesh.CreateLines = (name, points, scene = null, updatable = false, instance = null) => {
		return CreateLines(name, {
			points,
			updatable,
			instance
		}, scene);
	};
	Mesh.CreateDashedLines = (name, points, dashSize, gapSize, dashNb, scene = null, updatable, instance) => {
		return CreateDashedLines(name, {
			points,
			dashSize,
			gapSize,
			dashNb,
			updatable,
			instance
		}, scene);
	};
}
//#endregion
//#region node_modules/@babylonjs/core/Meshes/Builders/linesBuilder.js
RegisterLinesBuilder();
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/sog.pure.js
var SH_C0 = .28209479177387814;
async function LoadWebpImageData(rootUrlOrData, filename, engine) {
	return await new Promise((resolve, reject) => {
		const image = engine.createCanvasImage();
		if (!image) throw new Error("Failed to create ImageBitmap");
		image.onload = () => {
			try {
				const canvas = engine.createCanvas(image.width, image.height);
				if (!canvas) throw new Error("Failed to create canvas");
				const ctx = canvas.getContext("2d");
				if (!ctx) throw new Error("Failed to get 2D context");
				ctx.drawImage(image, 0, 0);
				const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
				resolve({
					bits: new Uint8Array(imageData.data.buffer),
					width: imageData.width,
					height: imageData.height
				});
			} catch (error) {
				reject(`Error loading image ${image.src} with exception: ${error}`);
			}
		};
		image.onerror = (error) => {
			reject(`Error loading image ${image.src} with exception: ${error}`);
		};
		image.crossOrigin = "anonymous";
		let objectUrl;
		if (typeof rootUrlOrData === "string") {
			if (!filename) throw new Error("filename is required when using a URL");
			image.src = rootUrlOrData + filename;
		} else {
			const blob = new Blob([rootUrlOrData], { type: "image/webp" });
			objectUrl = URL.createObjectURL(blob);
			image.src = objectUrl;
		}
	});
}
async function ParseSogDatas(data, imageDataArrays, scene) {
	const splatCount = data.count ? data.count : data.means.shape[0];
	const buffer = /* @__PURE__ */ new ArrayBuffer(32 * splatCount);
	const position = new Float32Array(buffer);
	const scale = new Float32Array(buffer);
	const rgba = new Uint8ClampedArray(buffer);
	const rot = new Uint8ClampedArray(buffer);
	const unlog = (n) => Math.sign(n) * (Math.exp(Math.abs(n)) - 1);
	const meansl = imageDataArrays[0].bits;
	const meansu = imageDataArrays[1].bits;
	if (!Array.isArray(data.means.mins) || !Array.isArray(data.means.maxs)) throw new Error("Missing arrays in SOG data.");
	for (let i = 0; i < splatCount; i++) {
		const index = i * 4;
		for (let j = 0; j < 3; j++) {
			const meansMin = data.means.mins[j];
			const meansMax = data.means.maxs[j];
			const meansup = meansu[index + j];
			const meanslow = meansl[index + j];
			const q = meansup << 8 | meanslow;
			const n = Scalar.Lerp(meansMin, meansMax, q / 65535);
			position[i * 8 + j] = unlog(n);
		}
	}
	const scales = imageDataArrays[2].bits;
	if (data.version === 2) {
		if (!data.scales.codebook) throw new Error("Missing codebook in SOG version 2 scales data.");
		for (let i = 0; i < splatCount; i++) {
			const index = i * 4;
			for (let j = 0; j < 3; j++) {
				const sc = data.scales.codebook[scales[index + j]];
				const sce = Math.exp(sc);
				scale[i * 8 + 3 + j] = sce;
			}
		}
	} else {
		if (!Array.isArray(data.scales.mins) || !Array.isArray(data.scales.maxs)) throw new Error("Missing arrays in SOG scales data.");
		for (let i = 0; i < splatCount; i++) {
			const index = i * 4;
			for (let j = 0; j < 3; j++) {
				const sc = scales[index + j];
				const lsc = Scalar.Lerp(data.scales.mins[j], data.scales.maxs[j], sc / 255);
				const lsce = Math.exp(lsc);
				scale[i * 8 + 3 + j] = lsce;
			}
		}
	}
	const colors = imageDataArrays[4].bits;
	if (data.version === 2) {
		if (!data.sh0.codebook) throw new Error("Missing codebook in SOG version 2 sh0 data.");
		for (let i = 0; i < splatCount; i++) {
			const index = i * 4;
			for (let j = 0; j < 3; j++) {
				const component = .5 + data.sh0.codebook[colors[index + j]] * SH_C0;
				rgba[i * 32 + 24 + j] = Math.max(0, Math.min(255, Math.round(255 * component)));
			}
			rgba[i * 32 + 24 + 3] = colors[index + 3];
		}
	} else {
		if (!Array.isArray(data.sh0.mins) || !Array.isArray(data.sh0.maxs)) throw new Error("Missing arrays in SOG sh0 data.");
		for (let i = 0; i < splatCount; i++) {
			const index = i * 4;
			for (let j = 0; j < 4; j++) {
				const colorsMin = data.sh0.mins[j];
				const colorsMax = data.sh0.maxs[j];
				const colort = colors[index + j];
				const c = Scalar.Lerp(colorsMin, colorsMax, colort / 255);
				let csh;
				if (j < 3) csh = .5 + c * SH_C0;
				else csh = 1 / (1 + Math.exp(-c));
				rgba[i * 32 + 24 + j] = Math.max(0, Math.min(255, Math.round(255 * csh)));
			}
		}
	}
	const toComp = (c) => (c / 255 - .5) * 2 / Math.SQRT2;
	const quatArray = imageDataArrays[3].bits;
	for (let i = 0; i < splatCount; i++) {
		const quatsr = quatArray[i * 4 + 0];
		const quatsg = quatArray[i * 4 + 1];
		const quatsb = quatArray[i * 4 + 2];
		const quatsa = quatArray[i * 4 + 3];
		const a = toComp(quatsr);
		const b = toComp(quatsg);
		const c = toComp(quatsb);
		const mode = quatsa - 252;
		const t = a * a + b * b + c * c;
		const d = Math.sqrt(Math.max(0, 1 - t));
		let q;
		switch (mode) {
			case 0:
				q = [
					d,
					a,
					b,
					c
				];
				break;
			case 1:
				q = [
					a,
					d,
					b,
					c
				];
				break;
			case 2:
				q = [
					a,
					b,
					d,
					c
				];
				break;
			case 3:
				q = [
					a,
					b,
					c,
					d
				];
				break;
			default: throw new Error("Invalid quaternion mode");
		}
		rot[i * 32 + 28 + 0] = q[0] * 127.5 + 127.5;
		rot[i * 32 + 28 + 1] = q[1] * 127.5 + 127.5;
		rot[i * 32 + 28 + 2] = q[2] * 127.5 + 127.5;
		rot[i * 32 + 28 + 3] = q[3] * 127.5 + 127.5;
	}
	if (data.shN) {
		const coeffs = data.shN.bands ? (data.shN.bands + 1) ** 2 - 1 : data.shN.shape[1] / 3;
		const shDegree = data.shN.bands !== void 0 && data.shN.bands !== null ? data.shN.bands : Math.round(Math.sqrt(coeffs + 1) - 1);
		const shCentroids = imageDataArrays[5].bits;
		const shLabelsData = imageDataArrays[6].bits;
		const shCentroidsWidth = imageDataArrays[5].width;
		const shComponentCount = coeffs * 3;
		const textureCount = Math.ceil(shComponentCount / 16);
		const width = scene.getEngine().getCaps().maxTextureSize;
		const height = Math.ceil(splatCount / width);
		const sh = AllocateShBuffers(textureCount, height * width * 4 * 4);
		if (data.version === 2) {
			if (!data.shN.codebook) throw new Error("Missing codebook in SOG version 2 shN data.");
			for (let i = 0; i < splatCount; i++) {
				const n = shLabelsData[i * 4 + 0] + (shLabelsData[i * 4 + 1] << 8);
				const u = n % 64 * coeffs;
				const v = Math.floor(n / 64);
				for (let k = 0; k < coeffs; k++) for (let j = 0; j < 3; j++) {
					const shIndexWrite = k * 3 + j;
					const shArray = sh[Math.floor(shIndexWrite / 16)];
					const byteIndexInTexture = shIndexWrite % 16;
					const offsetPerSplat = i * 16;
					const shValue = data.shN.codebook[shCentroids[(u + k) * 4 + j + v * shCentroidsWidth * 4]] * 127.5 + 127.5;
					shArray[byteIndexInTexture + offsetPerSplat] = Math.max(0, Math.min(255, shValue));
				}
			}
		} else for (let i = 0; i < splatCount; i++) {
			const n = shLabelsData[i * 4 + 0] + (shLabelsData[i * 4 + 1] << 8);
			const u = n % 64 * coeffs;
			const v = Math.floor(n / 64);
			const shMin = data.shN.mins;
			const shMax = data.shN.maxs;
			for (let j = 0; j < 3; j++) for (let k = 0; k < coeffs / 3; k++) {
				const shIndexWrite = k * 3 + j;
				const shArray = sh[Math.floor(shIndexWrite / 16)];
				const byteIndexInTexture = shIndexWrite % 16;
				const offsetPerSplat = i * 16;
				const shValue = Scalar.Lerp(shMin, shMax, shCentroids[(u + k) * 4 + j + v * shCentroidsWidth * 4] / 255) * 127.5 + 127.5;
				shArray[byteIndexInTexture + offsetPerSplat] = Math.max(0, Math.min(255, shValue));
			}
		}
		return await new Promise((resolve) => {
			resolve({
				mode: 0,
				data: buffer,
				hasVertexColors: false,
				sh,
				shDegree
			});
		});
	}
	return await new Promise((resolve) => {
		resolve({
			mode: 0,
			data: buffer,
			hasVertexColors: false
		});
	});
}
/**
* Parse SOG data from either a SOGRootData object (with webp files loaded from rootUrl) or from a Map of filenames to Uint8Array file data (including meta.json)
* @param dataOrFiles Either the SOGRootData or a Map of filenames to Uint8Array file data (including meta.json)
* @param rootUrl Base URL to load webp files from (if dataOrFiles is SOGRootData)
* @param scene The Babylon.js scene
* @returns Parsed data
*/
async function ParseSogMeta(dataOrFiles, rootUrl, scene) {
	let data;
	let files;
	if (dataOrFiles instanceof Map) {
		files = dataOrFiles;
		const metaFile = files.get("meta.json");
		if (!metaFile) throw new Error("meta.json not found in files Map");
		data = JSON.parse(new TextDecoder().decode(metaFile));
	} else data = dataOrFiles;
	const urls = [
		...data.means.files,
		...data.scales.files,
		...data.quats.files,
		...data.sh0.files
	];
	if (data.shN) urls.push(...data.shN.files);
	const imageDataArrays = await Promise.all(urls.map(async (fileName) => {
		if (files && files.has(fileName)) return await LoadWebpImageData(files.get(fileName), fileName, scene.getEngine());
		else return await LoadWebpImageData(rootUrl, fileName, scene.getEngine());
	}));
	return await ParseSogDatas(data, imageDataArrays, scene);
}
function CreateSogTexture(scene, bits, width, height) {
	const tex = new RawTexture(bits, width, height, Constants.TEXTUREFORMAT_RGBA, scene, false, false, Constants.TEXTURE_NEAREST_SAMPLINGMODE, Constants.TEXTURETYPE_UNSIGNED_BYTE, Constants.TEXTURE_CREATIONFLAG_SAMPLED_DATA_ONLY);
	tex.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
	tex.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
	return tex;
}
function CreateSogTextureFromImage(scene, image) {
	return CreateSogTexture(scene, image.bits, image.width, image.height);
}
/**
* Loads a SOG attribute image straight onto a GPU texture using `createImageBitmap` (decoded off the main
* thread, with `premultiplyAlpha`/`colorSpaceConversion` set to "none" so the raw data bytes are preserved)
* and a direct `texImage2D` upload — avoiding the `<img>` + 2D-canvas `getImageData` readback that stalls the
* frame. Falls back to the canvas path when `createImageBitmap` is unavailable or fails. Use only for textures
* whose pixels are never read back on the CPU (scales, quats, sh0, shN); means_l/means_u still go through the
* readback path because their bytes are needed to decode positions for the sort worker.
* @param rootUrlOrData base URL (string) or the raw file bytes (Uint8Array)
* @param filename file name (used only with a URL)
* @param scene hosting scene
* @returns a GPU texture holding the raw image bytes
*/
async function LoadSogTextureDirectAsync(rootUrlOrData, filename, scene) {
	const engine = scene.getEngine();
	if (typeof createImageBitmap === "function") try {
		const mimeType = filename.toLowerCase().endsWith(".png") ? "image/png" : "image/webp";
		let blob;
		if (typeof rootUrlOrData === "string") {
			const buffer = await Tools.LoadFileAsync(rootUrlOrData + filename, true);
			blob = new Blob([buffer], { type: mimeType });
		} else blob = new Blob([rootUrlOrData], { type: mimeType });
		const bitmap = await createImageBitmap(blob, {
			premultiplyAlpha: "none",
			colorSpaceConversion: "none"
		});
		try {
			const tex = new RawTexture(null, bitmap.width, bitmap.height, Constants.TEXTUREFORMAT_RGBA, scene, false, false, Constants.TEXTURE_NEAREST_SAMPLINGMODE, Constants.TEXTURETYPE_UNSIGNED_BYTE);
			tex.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
			tex.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
			const internal = tex.getInternalTexture();
			if (internal) engine.updateDynamicTexture(internal, bitmap, false, false);
			return tex;
		} finally {
			bitmap.close();
		}
	} catch {}
	return CreateSogTextureFromImage(scene, await LoadWebpImageData(rootUrlOrData, filename, engine));
}
function DecodeSogPositions(data, meansl, meansu, splatCount) {
	const unlog = (n) => Math.sign(n) * (Math.exp(Math.abs(n)) - 1);
	if (!Array.isArray(data.means.mins) || !Array.isArray(data.means.maxs)) throw new Error("Missing arrays in SOG data.");
	const positions = new Float32Array(splatCount * 4);
	for (let i = 0; i < splatCount; i++) {
		const index = i * 4;
		for (let j = 0; j < 3; j++) {
			const q = meansu[index + j] << 8 | meansl[index + j];
			const n = Scalar.Lerp(data.means.mins[j], data.means.maxs[j], q / 65535);
			positions[i * 4 + j] = unlog(n);
		}
		positions[i * 4 + 3] = 1;
	}
	return positions;
}
/**
* Parse SOG data and produce a set of GPU textures + dequantization parameters.
* The shader will sample these raw RGBA8 textures and reconstruct positions/scales/rotations/colors/SH on the GPU.
* @param dataOrFiles Either the SOGRootData or a Map of filenames to Uint8Array file data (including meta.json)
* @param rootUrl Base URL to load webp files from (if dataOrFiles is SOGRootData)
* @param scene The Babylon.js scene
* @param computeCpuPositions When true (default), means_l/means_u are read back on the CPU and `pack.positions`
*   is decoded for the sort worker / bounding box. Pass false when the caller will instead read the decoded
*   centers back from the GPU work buffer — then every attribute (including means) uses the fast direct
*   ImageBitmap upload (no `getImageData` readback) and `pack.positions` is left empty.
* @param downloadManager Optional download manager that throttles and retries the per-file image downloads
*   (used by the LOD streamer). When omitted, files are fetched directly. Only applies when loading from a URL.
* @param downloadGroupId Optional group tag passed to the download manager so this file's image downloads can
*   be cancelled together if the streamer no longer needs them.
* @returns Parsed splat info with `sogTextures` populated.
*/
async function ParseSogMetaAsTextures(dataOrFiles, rootUrl, scene, computeCpuPositions = true, downloadManager, downloadGroupId) {
	let data;
	let files;
	if (dataOrFiles instanceof Map) {
		files = dataOrFiles;
		const metaFile = files.get("meta.json");
		if (!metaFile) throw new Error("meta.json not found in files Map");
		data = JSON.parse(new TextDecoder().decode(metaFile));
	} else data = dataOrFiles;
	const loadMeansImageAsync = async (fileName) => {
		if (files && files.has(fileName)) return await LoadWebpImageData(files.get(fileName), fileName, scene.getEngine());
		if (downloadManager) return await LoadWebpImageData(new Uint8Array(await downloadManager.loadFileAsync(rootUrl + fileName, downloadGroupId)), fileName, scene.getEngine());
		return await LoadWebpImageData(rootUrl, fileName, scene.getEngine());
	};
	const loadGpuTextureAsync = async (fileName) => {
		if (files && files.has(fileName)) return await LoadSogTextureDirectAsync(files.get(fileName), fileName, scene);
		if (downloadManager) return await LoadSogTextureDirectAsync(new Uint8Array(await downloadManager.loadFileAsync(rootUrl + fileName, downloadGroupId)), fileName, scene);
		return await LoadSogTextureDirectAsync(rootUrl, fileName, scene);
	};
	const gpuFiles = [
		...data.scales.files,
		...data.quats.files,
		...data.sh0.files,
		...data.shN?.files ?? []
	];
	let meansL;
	let meansU;
	let meansWidth;
	let meansHeight;
	let meansImages = null;
	let gpuTextures;
	if (computeCpuPositions) {
		const [images, gpu] = await Promise.all([Promise.all(data.means.files.map(loadMeansImageAsync)), Promise.all(gpuFiles.map(loadGpuTextureAsync))]);
		meansImages = [images[0], images[1]];
		gpuTextures = gpu;
		meansL = CreateSogTextureFromImage(scene, images[0]);
		meansU = CreateSogTextureFromImage(scene, images[1]);
		meansWidth = images[0].width;
		meansHeight = images[0].height;
	} else {
		const [meansTex, gpu] = await Promise.all([Promise.all(data.means.files.map(loadGpuTextureAsync)), Promise.all(gpuFiles.map(loadGpuTextureAsync))]);
		gpuTextures = gpu;
		meansL = meansTex[0];
		meansU = meansTex[1];
		const size = meansL.getSize();
		meansWidth = size.width;
		meansHeight = size.height;
	}
	const splatCount = data.count ?? data.means.shape[0];
	const splatTexelCount = meansWidth * meansHeight;
	if (splatTexelCount < splatCount) throw new Error(`SOG texture contains ${splatTexelCount} texels, but metadata references ${splatCount} splats.`);
	const scales = gpuTextures[0];
	const quats = gpuTextures[1];
	const sh0 = gpuTextures[2];
	let shCentroids;
	let shLabels;
	let shCoeffCount = 0;
	let shDegree = 0;
	if (data.shN && gpuTextures.length >= 5) {
		shCentroids = gpuTextures[3];
		shLabels = gpuTextures[4];
		shCoeffCount = data.shN.bands ? (data.shN.bands + 1) ** 2 - 1 : data.shN.shape[1] / 3;
		shDegree = data.shN.bands ?? Math.round(Math.sqrt(shCoeffCount + 1) - 1);
	}
	let codebookTexture;
	if (data.version === 2) {
		const codebookSize = 256;
		const packed = new Float32Array(codebookSize * 3);
		if (data.scales.codebook) packed.set(data.scales.codebook.slice(0, codebookSize), 0);
		if (data.sh0.codebook) packed.set(data.sh0.codebook.slice(0, codebookSize), codebookSize);
		if (data.shN?.codebook) packed.set(data.shN.codebook.slice(0, codebookSize), codebookSize * 2);
		codebookTexture = new RawTexture(packed, codebookSize * 3, 1, Constants.TEXTUREFORMAT_R, scene, false, false, Constants.TEXTURE_NEAREST_SAMPLINGMODE, Constants.TEXTURETYPE_FLOAT, Constants.TEXTURE_CREATIONFLAG_SAMPLED_DATA_ONLY);
		codebookTexture.wrapU = Constants.TEXTURE_CLAMP_ADDRESSMODE;
		codebookTexture.wrapV = Constants.TEXTURE_CLAMP_ADDRESSMODE;
	}
	const meansMins = data.means.mins;
	const meansMaxs = data.means.maxs;
	const pack = {
		version: data.version === 2 ? 2 : 1,
		splatCount,
		shDegree,
		meansTextureL: meansL,
		meansTextureU: meansU,
		scalesTexture: scales,
		quatsTexture: quats,
		sh0Texture: sh0,
		shCentroidsTexture: shCentroids,
		shLabelsTexture: shLabels,
		codebookTexture,
		meansMin: [
			meansMins[0],
			meansMins[1],
			meansMins[2]
		],
		meansMax: [
			meansMaxs[0],
			meansMaxs[1],
			meansMaxs[2]
		],
		scalesMin: Array.isArray(data.scales.mins) ? [
			data.scales.mins[0],
			data.scales.mins[1],
			data.scales.mins[2]
		] : void 0,
		scalesMax: Array.isArray(data.scales.maxs) ? [
			data.scales.maxs[0],
			data.scales.maxs[1],
			data.scales.maxs[2]
		] : void 0,
		sh0Min: Array.isArray(data.sh0.mins) ? [
			data.sh0.mins[0],
			data.sh0.mins[1],
			data.sh0.mins[2],
			data.sh0.mins[3]
		] : void 0,
		sh0Max: Array.isArray(data.sh0.maxs) ? [
			data.sh0.maxs[0],
			data.sh0.maxs[1],
			data.sh0.maxs[2],
			data.sh0.maxs[3]
		] : void 0,
		shnMin: typeof data.shN?.mins === "number" ? data.shN.mins : void 0,
		shnMax: typeof data.shN?.maxs === "number" ? data.shN.maxs : void 0,
		shCoeffCount,
		positions: meansImages ? DecodeSogPositions(data, meansImages[0].bits, meansImages[1].bits, splatCount) : /* @__PURE__ */ new Float32Array(0)
	};
	return {
		mode: 0,
		data: /* @__PURE__ */ new ArrayBuffer(0),
		hasVertexColors: false,
		shDegree,
		sogTextures: pack
	};
}
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingWorkBufferShaders.js
/**
* Pass-through vertex shader (GLSL): the geometry is a fullscreen triangle already in NDC.
*/
var GaussianSplattingWorkBufferVertexShaderGLSL = `precision highp float;
attribute vec3 position;
void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
/**
* Fragment shader (GLSL/WebGL2): decodes one SOG source file into the decoded GS work-buffer layout,
* writing each splat into its allocated pixel. Mirrors the USE_SOG decode in ShadersInclude/gaussianSplatting.fx
* but outputs the decoded MRT (center, covA, covB, color) consumed by the standard (non-SOG) draw path.
*
* MRT layout: 0 = center (x,y,z,1), 1 = covA (Sigma00,01,02,11), 2 = covB (Sigma12,22,0,0), 3 = color (rgba).
*/
var GaussianSplattingWorkBufferFragmentShaderGLSL = `precision highp float;
precision highp int;

uniform sampler2D sogMeansLTex;
uniform sampler2D sogMeansUTex;
uniform sampler2D sogScalesTex;
uniform sampler2D sogQuatsTex;
uniform sampler2D sogSh0Tex;
uniform sampler2D sogCodebookTex;

uniform vec3 sogMeansMin;
uniform vec3 sogMeansMax;
uniform vec3 sogScalesMin;
uniform vec3 sogScalesMax;
uniform vec4 sogSh0Min;
uniform vec4 sogSh0Max;
uniform int uVersion;
uniform int uOffset;
uniform int uSourceOffset;
uniform int uCount;
uniform int uDestWidth;
uniform int uSrcWidth;

layout(location = 0) out vec4 glFragData[4];

mat3 transposeM(mat3 m) {
    return mat3(m[0][0], m[1][0], m[2][0], m[0][1], m[1][1], m[2][1], m[0][2], m[1][2], m[2][2]);
}

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int global = p.y * uDestWidth + p.x;
    if (global < uOffset || global >= uOffset + uCount) {
        discard;
    }
    int k = global - uOffset + uSourceOffset;
    ivec2 src = ivec2(k - (k / uSrcWidth) * uSrcWidth, k / uSrcWidth);

    vec3 mL = texelFetch(sogMeansLTex, src, 0).xyz;
    vec3 mU = texelFetch(sogMeansUTex, src, 0).xyz;
    vec3 sRaw = texelFetch(sogScalesTex, src, 0).xyz;
    vec4 qRaw = texelFetch(sogQuatsTex, src, 0);
    vec4 c0 = texelFetch(sogSh0Tex, src, 0);

    // Position: q16 = (u<<8)|l normalized; n = lerp(min,max,q16); pos = sign(n)*(exp(|n|)-1)
    vec3 q16 = (mU * 256.0 + mL) * (255.0 / 65535.0);
    vec3 nPos = mix(sogMeansMin, sogMeansMax, q16);
    vec3 center = sign(nPos) * (exp(abs(nPos)) - vec3(1.0));

    // Scale (v1: lerp+exp ; v2: codebook lookup)
    vec3 splatScale;
    if (uVersion == 2) {
        vec3 sIdx = floor(sRaw * 255.0 + 0.5);
        splatScale.x = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.x), 0), 0).r);
        splatScale.y = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.y), 0), 0).r);
        splatScale.z = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.z), 0), 0).r);
    } else {
        splatScale = exp(mix(sogScalesMin, sogScalesMax, sRaw));
    }

    // Quaternion (largest-omitted, mode in alpha as 252 + omitted-index)
    const float invSqrt2 = 0.70710678118;
    vec3 qabc = (qRaw.xyz - vec3(0.5)) * 2.0 * invSqrt2;
    int qMode = int(qRaw.w * 255.0 + 0.5) - 252;
    float qd = sqrt(max(0.0, 1.0 - dot(qabc, qabc)));
    vec4 quat;
    if (qMode == 0) {
        quat = vec4(qd, qabc.x, qabc.y, qabc.z);
    } else if (qMode == 1) {
        quat = vec4(qabc.x, qd, qabc.y, qabc.z);
    } else if (qMode == 2) {
        quat = vec4(qabc.x, qabc.y, qd, qabc.z);
    } else {
        quat = vec4(qabc.x, qabc.y, qabc.z, qd);
    }

    float qw = quat.x, qx = quat.y, qy = quat.z, qz = quat.w;
    mat3 R = mat3(
        1.0 - 2.0 * (qy * qy + qz * qz), 2.0 * (qx * qy + qw * qz), 2.0 * (qx * qz - qw * qy),
        2.0 * (qx * qy - qw * qz), 1.0 - 2.0 * (qx * qx + qz * qz), 2.0 * (qy * qz + qw * qx),
        2.0 * (qx * qz + qw * qy), 2.0 * (qy * qz - qw * qx), 1.0 - 2.0 * (qx * qx + qy * qy)
    );
    mat3 S2 = mat3(
        4.0 * splatScale.x * splatScale.x, 0.0, 0.0,
        0.0, 4.0 * splatScale.y * splatScale.y, 0.0,
        0.0, 0.0, 4.0 * splatScale.z * splatScale.z
    );
    mat3 Sigma = R * S2 * transposeM(R);

    // Color (sh0)
    const float SH_C0 = 0.28209479177387814;
    vec3 colRgb;
    float colA;
    if (uVersion == 2) {
        vec3 c3;
        c3.x = texelFetch(sogCodebookTex, ivec2(256 + int(c0.x * 255.0 + 0.5), 0), 0).r;
        c3.y = texelFetch(sogCodebookTex, ivec2(256 + int(c0.y * 255.0 + 0.5), 0), 0).r;
        c3.z = texelFetch(sogCodebookTex, ivec2(256 + int(c0.z * 255.0 + 0.5), 0), 0).r;
        colRgb = vec3(0.5) + c3 * SH_C0;
        colA = c0.w;
    } else {
        vec4 cLerp = mix(sogSh0Min, sogSh0Max, c0);
        colRgb = vec3(0.5) + cLerp.xyz * SH_C0;
        colA = 1.0 / (1.0 + exp(-cLerp.w));
    }

    glFragData[0] = vec4(center, 1.0);
    glFragData[1] = vec4(Sigma[0][0], Sigma[0][1], Sigma[0][2], Sigma[1][1]);
    glFragData[2] = vec4(Sigma[1][2], Sigma[2][2], 0.0, 0.0);
    glFragData[3] = vec4(colRgb, colA);
}
`;
/**
* Pass-through vertex shader (WGSL).
*/
var GaussianSplattingWorkBufferVertexShaderWGSL = `
attribute position : vec3<f32>;
@vertex
fn main(input : VertexInputs) -> FragmentInputs {
    vertexOutputs.position = vec4<f32>(input.position.xy, 0.0, 1.0);
}
`;
/**
* Fragment shader (WGSL/WebGPU) — same decode as the GLSL variant, writing 4 MRT attachments.
*/
var GaussianSplattingWorkBufferFragmentShaderWGSL = `
var sogMeansLTexSampler : sampler;
var sogMeansLTex : texture_2d<f32>;
var sogMeansUTexSampler : sampler;
var sogMeansUTex : texture_2d<f32>;
var sogScalesTexSampler : sampler;
var sogScalesTex : texture_2d<f32>;
var sogQuatsTexSampler : sampler;
var sogQuatsTex : texture_2d<f32>;
var sogSh0TexSampler : sampler;
var sogSh0Tex : texture_2d<f32>;
var sogCodebookTexSampler : sampler;
var sogCodebookTex : texture_2d<f32>;

uniform sogMeansMin : vec3<f32>;
uniform sogMeansMax : vec3<f32>;
uniform sogScalesMin : vec3<f32>;
uniform sogScalesMax : vec3<f32>;
uniform sogSh0Min : vec4<f32>;
uniform sogSh0Max : vec4<f32>;
uniform uVersion : i32;
uniform uOffset : i32;
uniform uSourceOffset : i32;
uniform uCount : i32;
uniform uDestWidth : i32;
uniform uSrcWidth : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    let global : i32 = p.y * uniforms.uDestWidth + p.x;
    if (global < uniforms.uOffset || global >= uniforms.uOffset + uniforms.uCount) {
        discard;
    }
    let k : i32 = global - uniforms.uOffset + uniforms.uSourceOffset;
    let src : vec2<i32> = vec2<i32>(k - (k / uniforms.uSrcWidth) * uniforms.uSrcWidth, k / uniforms.uSrcWidth);

    let mL : vec3<f32> = textureLoad(sogMeansLTex, src, 0).xyz;
    let mU : vec3<f32> = textureLoad(sogMeansUTex, src, 0).xyz;
    let sRaw : vec3<f32> = textureLoad(sogScalesTex, src, 0).xyz;
    let qRaw : vec4<f32> = textureLoad(sogQuatsTex, src, 0);
    let c0 : vec4<f32> = textureLoad(sogSh0Tex, src, 0);

    let q16 : vec3<f32> = (mU * 256.0 + mL) * (255.0 / 65535.0);
    let nPos : vec3<f32> = mix(uniforms.sogMeansMin, uniforms.sogMeansMax, q16);
    let center : vec3<f32> = sign(nPos) * (exp(abs(nPos)) - vec3<f32>(1.0));

    var splatScale : vec3<f32>;
    if (uniforms.uVersion == 2) {
        let sIdx : vec3<f32> = floor(sRaw * 255.0 + 0.5);
        splatScale.x = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.x), 0), 0).r);
        splatScale.y = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.y), 0), 0).r);
        splatScale.z = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.z), 0), 0).r);
    } else {
        splatScale = exp(mix(uniforms.sogScalesMin, uniforms.sogScalesMax, sRaw));
    }

    let invSqrt2 : f32 = 0.70710678118;
    let qabc : vec3<f32> = (qRaw.xyz - vec3<f32>(0.5)) * 2.0 * invSqrt2;
    let qMode : i32 = i32(qRaw.w * 255.0 + 0.5) - 252;
    let qd : f32 = sqrt(max(0.0, 1.0 - dot(qabc, qabc)));
    var quat : vec4<f32>;
    if (qMode == 0) {
        quat = vec4<f32>(qd, qabc.x, qabc.y, qabc.z);
    } else if (qMode == 1) {
        quat = vec4<f32>(qabc.x, qd, qabc.y, qabc.z);
    } else if (qMode == 2) {
        quat = vec4<f32>(qabc.x, qabc.y, qd, qabc.z);
    } else {
        quat = vec4<f32>(qabc.x, qabc.y, qabc.z, qd);
    }

    let qw : f32 = quat.x;
    let qx : f32 = quat.y;
    let qy : f32 = quat.z;
    let qz : f32 = quat.w;
    let R : mat3x3<f32> = mat3x3<f32>(
        1.0 - 2.0 * (qy * qy + qz * qz), 2.0 * (qx * qy + qw * qz), 2.0 * (qx * qz - qw * qy),
        2.0 * (qx * qy - qw * qz), 1.0 - 2.0 * (qx * qx + qz * qz), 2.0 * (qy * qz + qw * qx),
        2.0 * (qx * qz + qw * qy), 2.0 * (qy * qz - qw * qx), 1.0 - 2.0 * (qx * qx + qy * qy)
    );
    let S2 : mat3x3<f32> = mat3x3<f32>(
        4.0 * splatScale.x * splatScale.x, 0.0, 0.0,
        0.0, 4.0 * splatScale.y * splatScale.y, 0.0,
        0.0, 0.0, 4.0 * splatScale.z * splatScale.z
    );
    let Sigma : mat3x3<f32> = R * S2 * transpose(R);

    let SH_C0 : f32 = 0.28209479177387814;
    var colRgb : vec3<f32>;
    var colA : f32;
    if (uniforms.uVersion == 2) {
        var c3 : vec3<f32>;
        c3.x = textureLoad(sogCodebookTex, vec2<i32>(256 + i32(c0.x * 255.0 + 0.5), 0), 0).r;
        c3.y = textureLoad(sogCodebookTex, vec2<i32>(256 + i32(c0.y * 255.0 + 0.5), 0), 0).r;
        c3.z = textureLoad(sogCodebookTex, vec2<i32>(256 + i32(c0.z * 255.0 + 0.5), 0), 0).r;
        colRgb = vec3<f32>(0.5) + c3 * SH_C0;
        colA = c0.w;
    } else {
        let cLerp : vec4<f32> = mix(uniforms.sogSh0Min, uniforms.sogSh0Max, c0);
        colRgb = vec3<f32>(0.5) + cLerp.xyz * SH_C0;
        colA = 1.0 / (1.0 + exp(-cLerp.w));
    }

    fragmentOutputs.fragData0 = vec4<f32>(center, 1.0);
    fragmentOutputs.fragData1 = vec4<f32>(Sigma[0][0], Sigma[0][1], Sigma[0][2], Sigma[1][1]);
    fragmentOutputs.fragData2 = vec4<f32>(Sigma[1][2], Sigma[2][2], 0.0, 0.0);
    fragmentOutputs.fragData3 = vec4<f32>(colRgb, colA);
}
`;
/**
* Shader name for the rotation/scale decode pass (the three half-float textures voxel-IBL shadowing consumes).
*/
var GaussianSplattingWorkBufferRotationDecodeShaderName = "gsSogRotDecodeToWorkBuffer";
/**
* Rotation/scale decode fragment shader (GLSL/WebGL2). Reconstructs each splat's rotation matrix R and scale and
* writes the three half-float textures the voxel shader samples (rotationsATexture/B/Scale). The layout lets the
* voxel shader reconstruct the same R and scale, so streamed splats get the same ellipsoid the draw path renders:
*   rotA     = (R col0.xyz, R col1.x)
*   rotB     = (R col1.yz, R col2.xy)
*   rotScale = (R col2.z, 2*scale.x, 2*scale.y, 2*scale.z)
*/
var GaussianSplattingWorkBufferRotationDecodeFragmentShaderGLSL = `precision highp float;
precision highp int;

uniform sampler2D sogScalesTex;
uniform sampler2D sogQuatsTex;
uniform sampler2D sogCodebookTex;

uniform vec3 sogScalesMin;
uniform vec3 sogScalesMax;
uniform int uVersion;
uniform int uOffset;
uniform int uSourceOffset;
uniform int uCount;
uniform int uDestWidth;
uniform int uSrcWidth;

layout(location = 0) out vec4 glFragData[3];

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int global = p.y * uDestWidth + p.x;
    if (global < uOffset || global >= uOffset + uCount) {
        discard;
    }
    int k = global - uOffset + uSourceOffset;
    ivec2 src = ivec2(k - (k / uSrcWidth) * uSrcWidth, k / uSrcWidth);

    vec3 sRaw = texelFetch(sogScalesTex, src, 0).xyz;
    vec4 qRaw = texelFetch(sogQuatsTex, src, 0);

    vec3 splatScale;
    if (uVersion == 2) {
        vec3 sIdx = floor(sRaw * 255.0 + 0.5);
        splatScale.x = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.x), 0), 0).r);
        splatScale.y = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.y), 0), 0).r);
        splatScale.z = exp(texelFetch(sogCodebookTex, ivec2(int(sIdx.z), 0), 0).r);
    } else {
        splatScale = exp(mix(sogScalesMin, sogScalesMax, sRaw));
    }

    const float invSqrt2 = 0.70710678118;
    vec3 qabc = (qRaw.xyz - vec3(0.5)) * 2.0 * invSqrt2;
    int qMode = int(qRaw.w * 255.0 + 0.5) - 252;
    float qd = sqrt(max(0.0, 1.0 - dot(qabc, qabc)));
    vec4 quat;
    if (qMode == 0) {
        quat = vec4(qd, qabc.x, qabc.y, qabc.z);
    } else if (qMode == 1) {
        quat = vec4(qabc.x, qd, qabc.y, qabc.z);
    } else if (qMode == 2) {
        quat = vec4(qabc.x, qabc.y, qd, qabc.z);
    } else {
        quat = vec4(qabc.x, qabc.y, qabc.z, qd);
    }

    float qw = quat.x, qx = quat.y, qy = quat.z, qz = quat.w;
    mat3 R = mat3(
        1.0 - 2.0 * (qy * qy + qz * qz), 2.0 * (qx * qy + qw * qz), 2.0 * (qx * qz - qw * qy),
        2.0 * (qx * qy - qw * qz), 1.0 - 2.0 * (qx * qx + qz * qz), 2.0 * (qy * qz + qw * qx),
        2.0 * (qx * qz + qw * qy), 2.0 * (qy * qz - qw * qx), 1.0 - 2.0 * (qx * qx + qy * qy)
    );

    glFragData[0] = vec4(R[0], R[1].x);
    glFragData[1] = vec4(R[1].y, R[1].z, R[2].x, R[2].y);
    glFragData[2] = vec4(R[2].z, 2.0 * splatScale.x, 2.0 * splatScale.y, 2.0 * splatScale.z);
}
`;
/**
* Rotation/scale decode fragment shader (WGSL/WebGPU) — same decode as the GLSL variant, writing 3 half-float MRT
* attachments.
*/
var GaussianSplattingWorkBufferRotationDecodeFragmentShaderWGSL = `
var sogScalesTexSampler : sampler;
var sogScalesTex : texture_2d<f32>;
var sogQuatsTexSampler : sampler;
var sogQuatsTex : texture_2d<f32>;
var sogCodebookTexSampler : sampler;
var sogCodebookTex : texture_2d<f32>;

uniform sogScalesMin : vec3<f32>;
uniform sogScalesMax : vec3<f32>;
uniform uVersion : i32;
uniform uOffset : i32;
uniform uSourceOffset : i32;
uniform uCount : i32;
uniform uDestWidth : i32;
uniform uSrcWidth : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    let global : i32 = p.y * uniforms.uDestWidth + p.x;
    if (global < uniforms.uOffset || global >= uniforms.uOffset + uniforms.uCount) {
        discard;
    }
    let k : i32 = global - uniforms.uOffset + uniforms.uSourceOffset;
    let src : vec2<i32> = vec2<i32>(k - (k / uniforms.uSrcWidth) * uniforms.uSrcWidth, k / uniforms.uSrcWidth);

    let sRaw : vec3<f32> = textureLoad(sogScalesTex, src, 0).xyz;
    let qRaw : vec4<f32> = textureLoad(sogQuatsTex, src, 0);

    var splatScale : vec3<f32>;
    if (uniforms.uVersion == 2) {
        let sIdx : vec3<f32> = floor(sRaw * 255.0 + 0.5);
        splatScale.x = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.x), 0), 0).r);
        splatScale.y = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.y), 0), 0).r);
        splatScale.z = exp(textureLoad(sogCodebookTex, vec2<i32>(i32(sIdx.z), 0), 0).r);
    } else {
        splatScale = exp(mix(uniforms.sogScalesMin, uniforms.sogScalesMax, sRaw));
    }

    let invSqrt2 : f32 = 0.70710678118;
    let qabc : vec3<f32> = (qRaw.xyz - vec3<f32>(0.5)) * 2.0 * invSqrt2;
    let qMode : i32 = i32(qRaw.w * 255.0 + 0.5) - 252;
    let qd : f32 = sqrt(max(0.0, 1.0 - dot(qabc, qabc)));
    var quat : vec4<f32>;
    if (qMode == 0) {
        quat = vec4<f32>(qd, qabc.x, qabc.y, qabc.z);
    } else if (qMode == 1) {
        quat = vec4<f32>(qabc.x, qd, qabc.y, qabc.z);
    } else if (qMode == 2) {
        quat = vec4<f32>(qabc.x, qabc.y, qd, qabc.z);
    } else {
        quat = vec4<f32>(qabc.x, qabc.y, qabc.z, qd);
    }

    let qw : f32 = quat.x;
    let qx : f32 = quat.y;
    let qy : f32 = quat.z;
    let qz : f32 = quat.w;
    let R : mat3x3<f32> = mat3x3<f32>(
        1.0 - 2.0 * (qy * qy + qz * qz), 2.0 * (qx * qy + qw * qz), 2.0 * (qx * qz - qw * qy),
        2.0 * (qx * qy - qw * qz), 1.0 - 2.0 * (qx * qx + qz * qz), 2.0 * (qy * qz + qw * qx),
        2.0 * (qx * qz + qw * qy), 2.0 * (qy * qz - qw * qx), 1.0 - 2.0 * (qx * qx + qy * qy)
    );

    fragmentOutputs.fragData0 = vec4<f32>(R[0], R[1].x);
    fragmentOutputs.fragData1 = vec4<f32>(R[1].y, R[1].z, R[2].x, R[2].y);
    fragmentOutputs.fragData2 = vec4<f32>(R[2].z, 2.0 * splatScale.x, 2.0 * splatScale.y, 2.0 * splatScale.z);
}
`;
/**
* Shader name for the SOG higher-order SH decode pass (bakes one packed-u32 SH texture per pass).
*/
var GaussianSplattingWorkBufferShDecodeShaderName = "gsSogShDecodeToWorkBuffer";
/**
* SH decode fragment shader (GLSL/WebGL2). Decodes one SOG file's higher-order spherical-harmonics into one
* packed-u32 SH texture at the region offset, in the layout the draw path's `computeSHWeighted`/`decompose`
* expects (16 SH scalar-bytes per RGBA-u32 texel, little-endian; one texel per splat). Run once per SH texture
* (`uShTextureIndex` selects the 16 scalars written this pass). Coefficients this file lacks are written neutral
* (128 == 0 after `decompose`), so a lower-band file mixes correctly with higher-band ones.
*/
var GaussianSplattingWorkBufferShDecodeFragmentShaderGLSL = `precision highp float;
precision highp int;

uniform sampler2D sogShLabelsTex;
uniform sampler2D sogShCentroidsTex;
uniform sampler2D sogCodebookTex;
uniform float sogShnMin;
uniform float sogShnMax;
uniform int uVersion;
uniform int uOffset;
uniform int uSourceOffset;
uniform int uCount;
uniform int uDestWidth;
uniform int uSrcWidth;
uniform int uCoeffs;
uniform int uShTextureIndex;

layout(location = 0) out uvec4 outSh;

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int global = p.y * uDestWidth + p.x;
    if (global < uOffset || global >= uOffset + uCount) {
        discard;
    }
    int kLocal = global - uOffset + uSourceOffset;

    // 16-bit label for this source splat (LSB in r, MSB in g), indexed over the labels texture's own width.
    ivec2 lsz = textureSize(sogShLabelsTex, 0);
    ivec2 lsrc = ivec2(kLocal - (kLocal / lsz.x) * lsz.x, kLocal / lsz.x);
    vec4 labelRaw = texelFetch(sogShLabelsTex, lsrc, 0);
    int n = int(labelRaw.r * 255.0 + 0.5) + int(labelRaw.g * 255.0 + 0.5) * 256;
    int u = (n - (n / 64) * 64) * uCoeffs;
    int v = n / 64;

    uint packed0 = 0u;
    uint packed1 = 0u;
    uint packed2 = 0u;
    uint packed3 = 0u;

    for (int b = 0; b < 16; b++) {
        int s = uShTextureIndex * 16 + b; // flat SH scalar index
        int kc = s / 3;                    // higher-order coefficient (0-based)
        int j = s - kc * 3;                // channel (0=r,1=g,2=b)
        float byteVal = 128.0;             // neutral (decompose(128) ~= 0)
        if (kc < uCoeffs) {
            vec4 centroidRaw = texelFetch(sogShCentroidsTex, ivec2(u + kc, v), 0);
            float ch = (j == 0) ? centroidRaw.r : ((j == 1) ? centroidRaw.g : centroidRaw.b);
            float coeff;
            if (uVersion == 2) {
                int cidx = int(ch * 255.0 + 0.5);
                coeff = texelFetch(sogCodebookTex, ivec2(512 + cidx, 0), 0).r;
            } else {
                coeff = mix(sogShnMin, sogShnMax, ch);
            }
            byteVal = clamp(coeff * 127.5 + 127.5, 0.0, 255.0);
        }
        uint bv = uint(byteVal + 0.5);
        int comp = b / 4;
        uint contrib = bv << uint((b - comp * 4) * 8);
        if (comp == 0) { packed0 |= contrib; }
        else if (comp == 1) { packed1 |= contrib; }
        else if (comp == 2) { packed2 |= contrib; }
        else { packed3 |= contrib; }
    }
    outSh = uvec4(packed0, packed1, packed2, packed3);
}
`;
/**
* SH decode fragment shader (WGSL/WebGPU) — same as the GLSL variant. The integer output (`vec4<u32>` fragData)
* requires the WGSL processor's integer-fragData support.
*/
var GaussianSplattingWorkBufferShDecodeFragmentShaderWGSL = `
var sogShLabelsTexSampler : sampler;
var sogShLabelsTex : texture_2d<f32>;
var sogShCentroidsTexSampler : sampler;
var sogShCentroidsTex : texture_2d<f32>;
var sogCodebookTexSampler : sampler;
var sogCodebookTex : texture_2d<f32>;

uniform sogShnMin : f32;
uniform sogShnMax : f32;
uniform uVersion : i32;
uniform uOffset : i32;
uniform uSourceOffset : i32;
uniform uCount : i32;
uniform uDestWidth : i32;
uniform uSrcWidth : i32;
uniform uCoeffs : i32;
uniform uShTextureIndex : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    let global : i32 = p.y * uniforms.uDestWidth + p.x;
    if (global < uniforms.uOffset || global >= uniforms.uOffset + uniforms.uCount) {
        discard;
    }
    let kLocal : i32 = global - uniforms.uOffset + uniforms.uSourceOffset;

    let lsz : vec2<i32> = vec2<i32>(textureDimensions(sogShLabelsTex, 0));
    let lsrc : vec2<i32> = vec2<i32>(kLocal - (kLocal / lsz.x) * lsz.x, kLocal / lsz.x);
    let labelRaw : vec4<f32> = textureLoad(sogShLabelsTex, lsrc, 0);
    let n : i32 = i32(labelRaw.r * 255.0 + 0.5) + i32(labelRaw.g * 255.0 + 0.5) * 256;
    let u : i32 = (n - (n / 64) * 64) * uniforms.uCoeffs;
    let v : i32 = n / 64;

    var packed : array<u32, 4> = array<u32, 4>(0u, 0u, 0u, 0u);

    for (var b : i32 = 0; b < 16; b = b + 1) {
        let s : i32 = uniforms.uShTextureIndex * 16 + b;
        let kc : i32 = s / 3;
        let j : i32 = s - kc * 3;
        var byteVal : f32 = 128.0;
        if (kc < uniforms.uCoeffs) {
            let centroidRaw : vec4<f32> = textureLoad(sogShCentroidsTex, vec2<i32>(u + kc, v), 0);
            var ch : f32 = centroidRaw.b;
            if (j == 0) { ch = centroidRaw.r; } else if (j == 1) { ch = centroidRaw.g; }
            var coeff : f32;
            if (uniforms.uVersion == 2) {
                let cidx : i32 = i32(ch * 255.0 + 0.5);
                coeff = textureLoad(sogCodebookTex, vec2<i32>(512 + cidx, 0), 0).r;
            } else {
                coeff = mix(uniforms.sogShnMin, uniforms.sogShnMax, ch);
            }
            byteVal = clamp(coeff * 127.5 + 127.5, 0.0, 255.0);
        }
        let bv : u32 = u32(byteVal + 0.5);
        let comp : i32 = b / 4;
        packed[comp] = packed[comp] | (bv << u32((b - comp * 4) * 8));
    }
    fragmentOutputs.fragData0 = vec4<u32>(packed[0], packed[1], packed[2], packed[3]);
}
`;
/**
* Shader name for the work-buffer relayout (defrag/compaction) copy pass.
*/
var GaussianSplattingWorkBufferRelayoutShaderName = "gsWorkBufferRelayout";
/**
* Relayout copy fragment shader (GLSL/WebGL2). Copies the four decoded work-buffer textures from a source
* layout to a destination layout, one output texel per draw. In map mode (`uUseMap == 1`) each destination
* texel reads its source splat index from `uMapTex` (R32F; a negative value marks a gap and is discarded so
* the cleared destination stays zero). In identity mode the source texel equals the destination texel.
*/
var GaussianSplattingWorkBufferRelayoutFragmentShaderGLSL = `precision highp float;
precision highp int;

uniform sampler2D uMapTex;
uniform sampler2D uSrc0;
uniform sampler2D uSrc1;
uniform sampler2D uSrc2;
uniform sampler2D uSrc3;
uniform int uDstWidth;
uniform int uSrcWidth;
uniform int uUseMap;
// Region-scoped relayout (hosted compound atlas), both default 0 (standalone square path unchanged):
//   uSrcBaseOffset — added to the map's (region-local) source index so pass 1 reads the correct GLOBAL atlas texel.
//   uDstBaseRow    — subtracted from the atlas destination row so pass 2's identity copy reads the region-local temp.
uniform int uSrcBaseOffset;
uniform int uDstBaseRow;

layout(location = 0) out vec4 glFragData[4];

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int srcIdx;
    if (uUseMap == 1) {
        float m = texelFetch(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uSrcBaseOffset + int(m + 0.5);
    } else {
        srcIdx = (p.y - uDstBaseRow) * uDstWidth + p.x;
    }
    ivec2 s = ivec2(srcIdx - (srcIdx / uSrcWidth) * uSrcWidth, srcIdx / uSrcWidth);
    glFragData[0] = texelFetch(uSrc0, s, 0);
    glFragData[1] = texelFetch(uSrc1, s, 0);
    glFragData[2] = texelFetch(uSrc2, s, 0);
    glFragData[3] = texelFetch(uSrc3, s, 0);
}
`;
/**
* Shader name for the INTEGER (packed-u32 SH) relayout/backup copy pass. Same index/map/base math as the float
* relayout shader, but samples ONE integer SH source texture (`usampler2D`) and writes ONE integer attachment,
* so it moves one baked SH texture per pass (parallel to the four-out float copy).
*/
var GaussianSplattingWorkBufferShCopyShaderName = "gsWorkBufferShCopy";
/**
* Integer SH relayout/backup copy fragment shader (GLSL/WebGL2). Copies one packed-u32 SH texture from a source
* layout to a destination layout, one output texel per draw. Map mode (`uUseMap == 1`) reads each destination
* texel's source splat index from `uMapTex` (R32F; negative = gap, discarded); identity mode copies texel-for-texel
* (region backup/restore). `uSrcBaseOffset`/`uDstBaseRow` scope the copy to a hosted region's atlas rows (default 0).
*/
var GaussianSplattingWorkBufferShCopyFragmentShaderGLSL = `precision highp float;
precision highp int;
precision highp usampler2D;

uniform sampler2D uMapTex;
uniform usampler2D uSrcSh;
uniform int uDstWidth;
uniform int uSrcWidth;
uniform int uUseMap;
uniform int uSrcBaseOffset;
uniform int uDstBaseRow;

layout(location = 0) out uvec4 outSh;

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int srcIdx;
    if (uUseMap == 1) {
        float m = texelFetch(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uSrcBaseOffset + int(m + 0.5);
    } else {
        srcIdx = (p.y - uDstBaseRow) * uDstWidth + p.x;
    }
    ivec2 s = ivec2(srcIdx - (srcIdx / uSrcWidth) * uSrcWidth, srcIdx / uSrcWidth);
    outSh = texelFetch(uSrcSh, s, 0);
}
`;
/**
* Integer SH relayout/backup copy fragment shader (WGSL/WebGPU) — same copy as the GLSL variant. The integer output
* (`vec4<u32>` fragData) requires the WGSL processor's integer-fragData support.
*/
var GaussianSplattingWorkBufferShCopyFragmentShaderWGSL = `
var uMapTexSampler : sampler;
var uMapTex : texture_2d<f32>;
// Integer source sampled via textureLoad only — NO paired sampler (a sampler on a Uint texture fails WebGPU
// validation: "None of the supported sample types (Uint)"). Mirrors the draw shader's shTexture0 declaration.
var uSrcSh : texture_2d<u32>;

uniform uDstWidth : i32;
uniform uSrcWidth : i32;
uniform uUseMap : i32;
uniform uSrcBaseOffset : i32;
uniform uDstBaseRow : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    var srcIdx : i32;
    if (uniforms.uUseMap == 1) {
        let m : f32 = textureLoad(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uniforms.uSrcBaseOffset + i32(m + 0.5);
    } else {
        srcIdx = (p.y - uniforms.uDstBaseRow) * uniforms.uDstWidth + p.x;
    }
    let s : vec2<i32> = vec2<i32>(srcIdx - (srcIdx / uniforms.uSrcWidth) * uniforms.uSrcWidth, srcIdx / uniforms.uSrcWidth);
    // Wrap in an explicit vec4<u32> so the WGSL processor emits an integer fragData location (its detection keys
    // off a literal vec4<u32>/vec4u in the assignment; a bare textureLoad(...) would default to vec4<f32>).
    fragmentOutputs.fragData0 = vec4<u32>(textureLoad(uSrcSh, s, 0));
}
`;
/**
* Shader name for the rotation/scale relayout/backup copy pass. Same index/map/base math as the four-out float
* relayout shader, but moves the THREE half-float rotation/scale textures in one pass (their own separate atlas).
*/
var GaussianSplattingWorkBufferRotCopyShaderName = "gsWorkBufferRotCopy";
/**
* Rotation/scale relayout/backup copy fragment shader (GLSL/WebGL2). Copies the three half-float rotation/scale
* textures from a source layout to a destination layout, one output texel per draw. Identical to the four-out
* float relayout shader but with three attachments (the rotation atlas has no fourth texture).
*/
var GaussianSplattingWorkBufferRotCopyFragmentShaderGLSL = `precision highp float;
precision highp int;

uniform sampler2D uMapTex;
uniform sampler2D uSrc0;
uniform sampler2D uSrc1;
uniform sampler2D uSrc2;
uniform int uDstWidth;
uniform int uSrcWidth;
uniform int uUseMap;
uniform int uSrcBaseOffset;
uniform int uDstBaseRow;

layout(location = 0) out vec4 glFragData[3];

void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    int srcIdx;
    if (uUseMap == 1) {
        float m = texelFetch(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uSrcBaseOffset + int(m + 0.5);
    } else {
        srcIdx = (p.y - uDstBaseRow) * uDstWidth + p.x;
    }
    ivec2 s = ivec2(srcIdx - (srcIdx / uSrcWidth) * uSrcWidth, srcIdx / uSrcWidth);
    glFragData[0] = texelFetch(uSrc0, s, 0);
    glFragData[1] = texelFetch(uSrc1, s, 0);
    glFragData[2] = texelFetch(uSrc2, s, 0);
}
`;
/**
* Rotation/scale relayout/backup copy fragment shader (WGSL/WebGPU) — same copy as the GLSL variant, 3 attachments.
*/
var GaussianSplattingWorkBufferRotCopyFragmentShaderWGSL = `
var uMapTexSampler : sampler;
var uMapTex : texture_2d<f32>;
var uSrc0Sampler : sampler;
var uSrc0 : texture_2d<f32>;
var uSrc1Sampler : sampler;
var uSrc1 : texture_2d<f32>;
var uSrc2Sampler : sampler;
var uSrc2 : texture_2d<f32>;

uniform uDstWidth : i32;
uniform uSrcWidth : i32;
uniform uUseMap : i32;
uniform uSrcBaseOffset : i32;
uniform uDstBaseRow : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    var srcIdx : i32;
    if (uniforms.uUseMap == 1) {
        let m : f32 = textureLoad(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uniforms.uSrcBaseOffset + i32(m + 0.5);
    } else {
        srcIdx = (p.y - uniforms.uDstBaseRow) * uniforms.uDstWidth + p.x;
    }
    let s : vec2<i32> = vec2<i32>(srcIdx - (srcIdx / uniforms.uSrcWidth) * uniforms.uSrcWidth, srcIdx / uniforms.uSrcWidth);
    fragmentOutputs.fragData0 = textureLoad(uSrc0, s, 0);
    fragmentOutputs.fragData1 = textureLoad(uSrc1, s, 0);
    fragmentOutputs.fragData2 = textureLoad(uSrc2, s, 0);
}
`;
/**
* Relayout copy fragment shader (WGSL/WebGPU) — same copy as the GLSL variant.
*/
var GaussianSplattingWorkBufferRelayoutFragmentShaderWGSL = `
var uMapTexSampler : sampler;
var uMapTex : texture_2d<f32>;
var uSrc0Sampler : sampler;
var uSrc0 : texture_2d<f32>;
var uSrc1Sampler : sampler;
var uSrc1 : texture_2d<f32>;
var uSrc2Sampler : sampler;
var uSrc2 : texture_2d<f32>;
var uSrc3Sampler : sampler;
var uSrc3 : texture_2d<f32>;

uniform uDstWidth : i32;
uniform uSrcWidth : i32;
uniform uUseMap : i32;
// Region-scoped relayout (hosted compound atlas), both default 0 (standalone square path unchanged).
uniform uSrcBaseOffset : i32;
uniform uDstBaseRow : i32;

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let p : vec2<i32> = vec2<i32>(i32(fragmentInputs.position.x), i32(fragmentInputs.position.y));
    var srcIdx : i32;
    if (uniforms.uUseMap == 1) {
        let m : f32 = textureLoad(uMapTex, p, 0).r;
        if (m < 0.0) {
            discard;
        }
        srcIdx = uniforms.uSrcBaseOffset + i32(m + 0.5);
    } else {
        srcIdx = (p.y - uniforms.uDstBaseRow) * uniforms.uDstWidth + p.x;
    }
    let s : vec2<i32> = vec2<i32>(srcIdx - (srcIdx / uniforms.uSrcWidth) * uniforms.uSrcWidth, srcIdx / uniforms.uSrcWidth);
    fragmentOutputs.fragData0 = textureLoad(uSrc0, s, 0);
    fragmentOutputs.fragData1 = textureLoad(uSrc1, s, 0);
    fragmentOutputs.fragData2 = textureLoad(uSrc2, s, 0);
    fragmentOutputs.fragData3 = textureLoad(uSrc3, s, 0);
}
`;
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingWorkBuffer.js
/**
* A unified, GPU-decoded Gaussian Splatting work buffer.
*
* Holds a square MRT texture set (centers / covA / covB / colors) sized to a fixed splat capacity
* (`ceil(sqrt(capacity))`). Each streamed SOG file is decoded directly on the GPU
* (no CPU readback) into its allocated pixel range. The decoded textures are consumed unchanged by the
* standard (non-SOG) Gaussian Splatting draw path.
*
* @experimental
*/
var GaussianSplattingWorkBuffer = class {
	/**
	* True when the engine supports the non-blocking GPU readback used by {@link readCentersRangeAsync}:
	* WebGL2 (PBO + fence) or WebGPU (copyTextureToBuffer + mapAsync). When false (e.g. WebGL1), callers must
	* decode positions on the CPU instead.
	*/
	get supportsAsyncCentersReadback() {
		const engine = this._scene.getEngine();
		if (engine.isWebGPU) return true;
		const glEngine = engine;
		return !!glEngine._gl && typeof glEngine._readPixelsAsync === "function" && (glEngine.webGLVersion ?? 0) >= 2;
	}
	/**
	* Square edge length (in pixels) of the work-buffer textures.
	*/
	get textureSize() {
		return this._textureSize;
	}
	/**
	* The decoded work-buffer textures: [centers, covA, covB, colors].
	*/
	get textures() {
		return this._mrt.textures;
	}
	/**
	* The baked higher-order SH textures (packed-u32, one per `ceil(coeffs*3/16)`), consumed by the draw path's
	* `computeSHWeighted`/`decompose` as `shTexture0..N`. Empty when SH decoding is not enabled.
	*/
	get shTextures() {
		return this._shMrts.map((m) => m.textures[0]);
	}
	/**
	* The decoded rotation/scale textures ([rotationsA, rotationsB, rotationScale], half-float), consumed by the
	* voxel-IBL path as `rotationsATexture`/`rotationsBTexture`/`rotationScaleTexture`. Empty when rotation decode
	* is not enabled.
	*/
	get rotationTextures() {
		return this._rotMrt ? this._rotMrt.textures : [];
	}
	/**
	* Creates a work buffer sized to hold `capacity` splats.
	*
	* Standalone (default): the work buffer creates and owns a square MRT sized `ceil(sqrt(capacity))`, with
	* decodes addressed from splat 0.
	*
	* Hosted (`externalAtlas` provided): the work buffer decodes/reads back into an externally-owned MRT (a
	* compound mesh's shared atlas) instead of creating its own. Decodes are placed at `externalAtlas.baseOffset`
	* (the reserved region's first splat) and addressed over `externalAtlas.width` (the wide atlas width), so the
	* streamed splats land in the compound's atlas and sort/draw together with the static parts.
	* @param scene hosting scene
	* @param capacity total number of splats the work buffer must address
	* @param externalAtlas optional external atlas to decode into instead of creating an owned square MRT
	* @param sh optional higher-order SH decode configuration. `textureCount = ceil(coeffs*3/16)` for the max SH
	*   degree across the streamed files. Standalone: the work buffer creates that many owned single-attachment
	*   integer render targets. Hosted: `externalMrts` are the compound's shared SH atlas targets (borrowed).
	* @param rotationScale optional rotation/scale decode configuration (for voxel-IBL shadows). When present the
	*   work buffer decodes each splat's rotation matrix + scale into a 3-attachment half-float target. Standalone:
	*   the work buffer creates and owns that target. Hosted: `externalMrt` is the compound's shared rotation atlas.
	*/
	constructor(scene, capacity, externalAtlas, sh, rotationScale) {
		this._copyMaterial = null;
		this._relayoutMapData = null;
		this._relayoutMapTexture = null;
		this._backupMrt = null;
		this._disposed = false;
		this._readFbo = null;
		this._shMrts = [];
		this._ownsShMrts = false;
		this._shMaterial = null;
		this._shCopyMaterial = null;
		this._backupShMrts = null;
		this._rotMrt = null;
		this._ownsRotMrt = false;
		this._rotMaterial = null;
		this._rotCopyMaterial = null;
		this._backupRotMrt = null;
		this._scene = scene;
		this._shaderLanguage = scene.getEngine().isWebGPU ? 1 : 0;
		this._capacity = Math.max(1, capacity);
		if (externalAtlas) {
			this._mrt = externalAtlas.mrt;
			this._textureSize = externalAtlas.width;
			this._baseOffset = externalAtlas.baseOffset;
			this._ownsMrt = false;
		} else {
			this._textureSize = Math.max(1, Math.ceil(Math.sqrt(Math.max(1, capacity))));
			this._baseOffset = 0;
			this._ownsMrt = true;
			this._mrt = this._createMrt("gsWorkBuffer", true);
		}
		if (sh && sh.textureCount > 0) {
			if (sh.externalMrts) {
				this._shMrts = sh.externalMrts.slice(0, sh.textureCount);
				this._ownsShMrts = false;
			} else {
				for (let k = 0; k < sh.textureCount; k++) this._shMrts.push(this._createShMrt(`gsWorkBufferSh${k}`, true));
				this._ownsShMrts = true;
			}
			this._shMaterial = this._createShMaterial();
		}
		if (rotationScale) {
			if (rotationScale.externalMrt) {
				this._rotMrt = rotationScale.externalMrt;
				this._ownsRotMrt = false;
			} else {
				this._rotMrt = this._createRotMrt("gsWorkBufferRot", true);
				this._ownsRotMrt = true;
			}
			this._rotMaterial = this._createRotMaterial();
		}
		this._material = this._createMaterial();
		this._quad = this._createQuad();
		this._quad.material = this._material;
		if (!this._ownsMrt) this.isRelayoutReady();
	}
	/**
	* Rebinds a hosted work buffer to a new atlas MRT (after the compound recreated it on a grow). No-op for a
	* standalone work buffer, which owns its MRT.
	* @param mrt the compound's new shared atlas
	*/
	rebindAtlas(mrt) {
		if (!this._ownsMrt) this._mrt = mrt;
	}
	/**
	* Rebinds a hosted work buffer to the compound's NEW shared SH atlas (after the compound recreated it on a
	* grow/compaction). No-op when SH isn't in use or the work buffer owns its SH targets (standalone).
	* @param shMrts the compound's new shared SH render targets (one per packed-u32 SH texture)
	*/
	rebindShAtlas(shMrts) {
		if (!this._ownsShMrts && shMrts && this._shMrts.length) this._shMrts = shMrts.slice(0, this._shMrts.length);
	}
	/**
	* Rebinds a hosted work buffer to the compound's NEW shared rotation atlas (after the compound recreated it on a
	* grow/compaction). No-op when rotation isn't in use or the work buffer owns its rotation target (standalone).
	* @param rotMrt the compound's new shared rotation atlas
	*/
	rebindRotAtlas(rotMrt) {
		if (!this._ownsRotMrt && rotMrt && this._rotMrt) this._rotMrt = rotMrt;
	}
	/**
	* Relocates this hosted region to a new base splat offset in the shared atlas (used when the compound
	* compacts its atlas and this region's rows move). Subsequent decode/render/readback and
	* {@link restoreRegion} all address from the new base. Call between {@link backupRegion} (which read from
	* the old base) and {@link restoreRegion} (which will write to the new base). No-op for a standalone
	* work buffer, which owns its square MRT at base 0.
	* @param baseOffset the region's new first splat index in the atlas
	*/
	setBaseOffset(baseOffset) {
		if (!this._ownsMrt) this._baseOffset = baseOffset;
	}
	/**
	* True once the backup/restore/relayout copy shaders are compiled, so {@link backupRegion} can preserve the
	* region across an atlas rebuild. Callers that decode into a hosted region should await this before writing
	* data, so a later grow/compaction can never race shader compilation and drop the region.
	*/
	get canBackup() {
		return this._disposed || this._ownsMrt ? false : this.isRelayoutReady();
	}
	/**
	* Copies this hosted region's four decoded textures out of the shared atlas into an internal backup MRT so
	* they survive the compound recreating the atlas on a grow. Call immediately before the atlas is recreated,
	* then {@link rebindAtlas} + {@link restoreRegion} after.
	*/
	backupRegion() {
		if (this._disposed || this._ownsMrt) return;
		if (!this.isRelayoutReady()) {
			Logger.Warn("GaussianSplattingWorkBuffer: backup skipped because the copy shaders are not ready; streamed region data may be lost on the atlas rebuild.");
			return;
		}
		const width = this._textureSize;
		const regionRows = Math.max(1, Math.floor(this._capacity / width));
		const baseRow = Math.floor(this._baseOffset / width);
		if (!this._backupMrt) this._backupMrt = this._createMrt("gsAtlasBackup", false, width, regionRows);
		this._renderRelayoutPass(this._backupMrt, this._mrt.textures, this._mrt.textures[0], 0, width, width, 0, -baseRow);
		if (this._shMrts.length && this._shCopyMaterial) {
			if (!this._backupShMrts) this._backupShMrts = this._shMrts.map((_, k) => this._createShMrt(`gsShAtlasBackup${k}`, false, width, regionRows));
			for (let k = 0; k < this._shMrts.length; k++) this._renderShCopyPass(this._backupShMrts[k], this._shMrts[k].textures[0], this._mrt.textures[0], 0, width, width, 0, -baseRow);
		}
		if (this._rotMrt && this._rotCopyMaterial) {
			if (!this._backupRotMrt) this._backupRotMrt = this._createRotMrt("gsRotAtlasBackup", false, width, regionRows);
			this._renderRotCopyPass(this._backupRotMrt, this._rotMrt.textures, this._mrt.textures[0], 0, width, width, 0, -baseRow);
		}
		this._quad.material = this._material;
	}
	/**
	* Restores the backed-up region into the (new) atlas, confined by a scissor to the region's rows so no other
	* part is touched. Call {@link rebindAtlas} to the new atlas first. Frees the backup afterwards.
	*/
	restoreRegion() {
		if (this._disposed || this._ownsMrt || !this._backupMrt || !this._copyMaterial) return;
		const width = this._textureSize;
		const regionRows = Math.max(1, Math.floor(this._capacity / width));
		const baseRow = Math.floor(this._baseOffset / width);
		const engine = this._scene.getEngine();
		engine.enableScissor(0, baseRow, width, regionRows);
		try {
			this._renderRelayoutPass(this._mrt, this._backupMrt.textures, this._backupMrt.textures[0], 0, width, width, 0, baseRow);
			if (this._backupShMrts && this._shMrts.length && this._shCopyMaterial) for (let k = 0; k < this._shMrts.length && k < this._backupShMrts.length; k++) this._renderShCopyPass(this._shMrts[k], this._backupShMrts[k].textures[0], this._mrt.textures[0], 0, width, width, 0, baseRow);
			if (this._backupRotMrt && this._rotMrt && this._rotCopyMaterial) this._renderRotCopyPass(this._rotMrt, this._backupRotMrt.textures, this._mrt.textures[0], 0, width, width, 0, baseRow);
		} finally {
			engine.disableScissor();
			this._quad.material = this._material;
		}
		this._backupMrt.dispose();
		this._backupMrt = null;
		if (this._backupShMrts) {
			for (const mrt of this._backupShMrts) mrt.dispose();
			this._backupShMrts = null;
		}
		this._backupRotMrt?.dispose();
		this._backupRotMrt = null;
	}
	/**
	* Creates a 4-attachment MRT (centers F32 / covA / covB / colors U8) sized to the work buffer. covA/covB
	* use HALF_FLOAT when the engine can render to it, matching the precision the non-streamed
	* GaussianSplattingMesh path already uses for these same two textures (see
	* `gaussianSplattingMeshBase.pure.ts`'s `createTextureFromDataF16` covA/covB textures); centers stays F32
	* and colors stays U8 in both paths.
	* @param name MRT and attachment base name
	* @param disableClear when true, clearing is suppressed so renders accumulate (the decode buffer); when
	*   false the MRT clears to zero on each render (the temporary relayout buffer, so gaps stay zeroed)
	* @param width texture width (defaults to the work-buffer size; the region row width for a scoped relayout)
	* @param height texture height (defaults to the work-buffer size; the region row count for a scoped relayout)
	* @returns the created MRT
	*/
	_createMrt(name, disableClear, width = this._textureSize, height = this._textureSize) {
		const covType = this._scene.getEngine()._caps.textureHalfFloatRender ? Constants.TEXTURETYPE_HALF_FLOAT : Constants.TEXTURETYPE_FLOAT;
		const mrt = new MultiRenderTarget(name, {
			width,
			height
		}, 4, this._scene, {
			types: [
				Constants.TEXTURETYPE_FLOAT,
				covType,
				covType,
				Constants.TEXTURETYPE_UNSIGNED_BYTE
			],
			samplingModes: [
				Constants.TEXTURE_NEAREST_SAMPLINGMODE,
				Constants.TEXTURE_NEAREST_SAMPLINGMODE,
				Constants.TEXTURE_NEAREST_SAMPLINGMODE,
				Constants.TEXTURE_NEAREST_SAMPLINGMODE
			],
			formats: [
				Constants.TEXTUREFORMAT_RGBA,
				Constants.TEXTUREFORMAT_RGBA,
				Constants.TEXTUREFORMAT_RGBA,
				Constants.TEXTUREFORMAT_RGBA
			],
			generateDepthBuffer: false,
			generateDepthTexture: false,
			generateMipMaps: false
		}, [
			`${name}Centers`,
			`${name}CovA`,
			`${name}CovB`,
			`${name}Colors`
		]);
		mrt.clearColor = new Color4(0, 0, 0, 0);
		mrt.renderList = [];
		if (disableClear) mrt.onClearObservable.add(() => {});
		return mrt;
	}
	/**
	* Creates a single-attachment integer render target (RGBA_INTEGER / UNSIGNED_INTEGER) that holds one packed-u32
	* baked-SH texture. One attachment per pass keeps within WebGPU's per-sample color-attachment byte budget and
	* matches the format/type of the draw path's `shTexture0..N` samplers (`_GaussianSplattingBytesPerShTexel`).
	* @param name attachment name
	* @param disableClear when true, clearing is suppressed so SH decodes accumulate across files
	* @param width texture width (defaults to the work-buffer size)
	* @param height texture height (defaults to the work-buffer size)
	* @returns the created single-attachment integer MRT
	*/
	_createShMrt(name, disableClear, width = this._textureSize, height = this._textureSize) {
		const mrt = new MultiRenderTarget(name, {
			width,
			height
		}, 1, this._scene, {
			types: [Constants.TEXTURETYPE_UNSIGNED_INTEGER],
			formats: [Constants.TEXTUREFORMAT_RGBA_INTEGER],
			samplingModes: [Constants.TEXTURE_NEAREST_SAMPLINGMODE],
			generateDepthBuffer: false,
			generateDepthTexture: false,
			generateMipMaps: false
		}, [name]);
		mrt.clearColor = new Color4(0, 0, 0, 0);
		mrt.renderList = [];
		if (disableClear) mrt.onClearObservable.add(() => {});
		return mrt;
	}
	/**
	* Creates a 3-attachment half-float MRT ([rotA, rotB, rotScale]) holding the per-splat rotation matrix + scale
	* consumed by voxel-IBL shadowing. RGBA half-float when the engine can render to it (matching the covariance
	* precision), else full float. 3 attachments = 24 B/sample, within WebGPU's per-sample budget (its own pass).
	* @param name MRT and attachment base name
	* @param disableClear when true, clearing is suppressed so decodes accumulate (the decode buffer)
	* @param width texture width (defaults to the work-buffer size; the region row width for a scoped relayout)
	* @param height texture height (defaults to the work-buffer size; the region row count for a scoped relayout)
	* @returns the created MRT
	*/
	_createRotMrt(name, disableClear, width = this._textureSize, height = this._textureSize) {
		const rotType = this._scene.getEngine()._caps.textureHalfFloatRender ? Constants.TEXTURETYPE_HALF_FLOAT : Constants.TEXTURETYPE_FLOAT;
		const mrt = new MultiRenderTarget(name, {
			width,
			height
		}, 3, this._scene, {
			types: [
				rotType,
				rotType,
				rotType
			],
			formats: [
				Constants.TEXTUREFORMAT_RGBA,
				Constants.TEXTUREFORMAT_RGBA,
				Constants.TEXTUREFORMAT_RGBA
			],
			samplingModes: [
				Constants.TEXTURE_NEAREST_SAMPLINGMODE,
				Constants.TEXTURE_NEAREST_SAMPLINGMODE,
				Constants.TEXTURE_NEAREST_SAMPLINGMODE
			],
			generateDepthBuffer: false,
			generateDepthTexture: false,
			generateMipMaps: false
		}, [
			`${name}A`,
			`${name}B`,
			`${name}Scale`
		]);
		mrt.clearColor = new Color4(0, 0, 0, 0);
		mrt.renderList = [];
		if (disableClear) mrt.onClearObservable.add(() => {});
		return mrt;
	}
	/**
	* Decodes one SOG file into the work buffer at the given splat offset (accumulating; previously
	* decoded files are preserved). Resolves once the GPU decode has been issued. The caller may
	* dispose the source pack textures after this resolves.
	* @param pack the SOG texture pack (GPU source textures + per-file decode parameters)
	* @param offset first splat index (pixel offset) for this file in the work buffer
	* @param sourceOffset first splat of the pack to decode, defaults to 0
	* @param count number of splats to decode, defaults to the rest of the pack
	*/
	async decodeAsync(pack, offset, sourceOffset, count) {
		if (this._disposed) return;
		const first = sourceOffset ?? 0;
		const n = count ?? pack.splatCount - first;
		if (sourceOffset !== void 0 || count !== void 0) {
			if (!Number.isSafeInteger(pack.splatCount) || pack.splatCount < 0 || !Number.isSafeInteger(first) || first < 0 || !Number.isSafeInteger(n) || n < 0 || first + n > pack.splatCount || !Number.isSafeInteger(offset) || offset < 0 || offset + n > this._capacity) throw new RangeError("GaussianSplattingWorkBuffer: invalid source or destination decode range.");
			if (n === 0) return;
		}
		this._applyPack(pack, first, n);
		const decodeSh = this._shMaterial !== null && this._shMrts.length > 0;
		if (decodeSh) this._applyShPack(pack, first, n);
		const decodeRot = this._rotMaterial !== null && this._rotMrt !== null;
		if (decodeRot) this._applyRotPack(pack, first, n);
		await new Promise((resolve) => {
			const attempt = () => {
				if (this._disposed) {
					resolve();
					return;
				}
				if (!this._material.isReady(this._quad) || decodeSh && !this._shMaterial.isReady(this._quad) || decodeRot && !this._rotMaterial.isReady(this._quad)) {
					this._scene.onBeforeRenderObservable.addOnce(attempt);
					return;
				}
				const width = this._textureSize;
				const globalOffset = this._baseOffset + offset;
				this._material.setInt("uOffset", globalOffset);
				if (decodeSh) this._shMaterial.setInt("uOffset", globalOffset);
				if (decodeRot) this._rotMaterial.setInt("uOffset", globalOffset);
				const firstRow = Math.floor(globalOffset / width);
				const rowCount = Math.max(1, Math.ceil((globalOffset + n) / width) - firstRow);
				const engine = this._scene.getEngine();
				engine.enableScissor(0, firstRow, width, rowCount);
				try {
					this._quad.material = this._material;
					this._mrt.renderList = [this._quad];
					this._mrt.render();
					if (decodeSh) {
						for (let k = 0; k < this._shMrts.length; k++) {
							this._shMaterial.setInt("uShTextureIndex", k);
							this._quad.material = this._shMaterial;
							this._shMrts[k].renderList = [this._quad];
							this._shMrts[k].render();
						}
						this._quad.material = this._material;
					}
					if (decodeRot) {
						this._quad.material = this._rotMaterial;
						this._rotMrt.renderList = [this._quad];
						this._rotMrt.render();
						this._quad.material = this._material;
					}
				} finally {
					engine.disableScissor();
				}
				resolve();
			};
			this._scene.onBeforeRenderObservable.addOnce(attempt);
		});
	}
	/**
	* Whether the relayout copy shader is compiled and ready. Lazily creates the copy material on first call.
	* Callers should poll this before {@link relayoutSync} (which must only run when ready).
	* @returns true when {@link relayoutSync} can run this frame
	*/
	isRelayoutReady() {
		if (this._disposed) return false;
		if (!this._copyMaterial) this._copyMaterial = this._createCopyMaterial();
		if (this._shMrts.length && !this._shCopyMaterial) this._shCopyMaterial = this._createShCopyMaterial();
		if (this._rotMrt && !this._rotCopyMaterial) this._rotCopyMaterial = this._createRotCopyMaterial();
		this._bindCopyMaterialsToAtlas();
		const shReady = this._shMrts.length === 0 || this._shCopyMaterial !== null && this._shCopyMaterial.isReady(this._quad);
		const rotReady = !this._rotMrt || this._rotCopyMaterial !== null && this._rotCopyMaterial.isReady(this._quad);
		return this._copyMaterial.isReady(this._quad) && shReady && rotReady;
	}
	/**
	* Re-points the relayout/backup copy materials' samplers at the live atlas textures (valid, never freed), so a
	* later {@link isRelayoutReady} check isn't tripped by a stale binding to a disposed temp/backup MRT.
	*/
	_bindCopyMaterialsToAtlas() {
		const t = this._mrt.textures;
		if (this._copyMaterial) {
			this._copyMaterial.setTexture("uMapTex", t[0]);
			this._copyMaterial.setTexture("uSrc0", t[0]);
			this._copyMaterial.setTexture("uSrc1", t[1]);
			this._copyMaterial.setTexture("uSrc2", t[2]);
			this._copyMaterial.setTexture("uSrc3", t[3]);
		}
		if (this._shCopyMaterial && this._shMrts.length) {
			this._shCopyMaterial.setTexture("uMapTex", t[0]);
			this._shCopyMaterial.setTexture("uSrcSh", this._shMrts[0].textures[0]);
		}
		if (this._rotCopyMaterial && this._rotMrt) {
			const r = this._rotMrt.textures;
			this._rotCopyMaterial.setTexture("uMapTex", t[0]);
			this._rotCopyMaterial.setTexture("uSrc0", r[0]);
			this._rotCopyMaterial.setTexture("uSrc1", r[1]);
			this._rotCopyMaterial.setTexture("uSrc2", r[2]);
		}
	}
	/**
	* Relayouts the decoded work-buffer textures to a new (defragmented) splat layout, keeping the same
	* texture instances so the consuming mesh does not need to re-bind. `srcIndexByDst[d]` is the source splat
	* index whose decoded data should end up at destination index `d`, or a negative value for a gap (left
	* zeroed). Uses a temporary MRT ping-pong (old -> temp via the map, then temp -> old identity) so
	* overlapping moves stay correct. Must be called at a frame-safe point (inside `onBeforeRender`) and only
	* when {@link isRelayoutReady} returns true.
	* @param srcIndexByDst per-destination source splat index (negative = gap)
	*/
	relayoutSync(srcIndexByDst) {
		if (this._disposed || !this._copyMaterial) return;
		const width = this._textureSize;
		const mapW = width;
		const mapH = this._ownsMrt ? width : Math.max(1, Math.floor(this._capacity / width));
		if (!this._relayoutMapData) this._relayoutMapData = new Float32Array(mapW * mapH);
		const mapData = this._relayoutMapData;
		mapData.fill(-1);
		mapData.set(srcIndexByDst.subarray(0, Math.min(srcIndexByDst.length, mapData.length)));
		if (!this._relayoutMapTexture) this._relayoutMapTexture = new RawTexture(mapData, mapW, mapH, Constants.TEXTUREFORMAT_R, this._scene, false, false, Constants.TEXTURE_NEAREST_SAMPLINGMODE, Constants.TEXTURETYPE_FLOAT, Constants.TEXTURE_CREATIONFLAG_SAMPLED_DATA_ONLY);
		else this._relayoutMapTexture.update(mapData);
		const mapTexture = this._relayoutMapTexture;
		if (this._ownsMrt) {
			const temp = this._createMrt("gsRelayoutTemp", false);
			try {
				this._renderRelayoutPass(temp, this._mrt.textures, mapTexture, 1);
				this._renderRelayoutPass(this._mrt, temp.textures, mapTexture, 0);
			} finally {
				temp.dispose();
			}
			if (this._shMrts.length && this._shCopyMaterial) for (let k = 0; k < this._shMrts.length; k++) {
				const shTemp = this._createShMrt("gsShRelayoutTemp", false);
				try {
					this._renderShCopyPass(shTemp, this._shMrts[k].textures[0], mapTexture, 1);
					this._renderShCopyPass(this._shMrts[k], shTemp.textures[0], mapTexture, 0);
				} finally {
					shTemp.dispose();
				}
			}
			if (this._rotMrt && this._rotCopyMaterial) {
				const rotTemp = this._createRotMrt("gsRotRelayoutTemp", false);
				try {
					this._renderRotCopyPass(rotTemp, this._rotMrt.textures, mapTexture, 1);
					this._renderRotCopyPass(this._rotMrt, rotTemp.textures, mapTexture, 0);
				} finally {
					rotTemp.dispose();
				}
			}
			this._quad.material = this._material;
			return;
		}
		const baseRow = Math.floor(this._baseOffset / width);
		const regionRows = mapH;
		const engine = this._scene.getEngine();
		const temp = this._createMrt("gsRelayoutTemp", false, width, regionRows);
		const shTemps = this._shMrts.length && this._shCopyMaterial ? this._shMrts.map((_, k) => this._createShMrt(`gsShRelayoutTemp${k}`, false, width, regionRows)) : [];
		const rotTemp = this._rotMrt && this._rotCopyMaterial ? this._createRotMrt("gsRotRelayoutTemp", false, width, regionRows) : null;
		try {
			this._renderRelayoutPass(temp, this._mrt.textures, mapTexture, 1, width, width, this._baseOffset, 0);
			for (let k = 0; k < shTemps.length; k++) this._renderShCopyPass(shTemps[k], this._shMrts[k].textures[0], mapTexture, 1, width, width, this._baseOffset, 0);
			if (rotTemp) this._renderRotCopyPass(rotTemp, this._rotMrt.textures, mapTexture, 1, width, width, this._baseOffset, 0);
			engine.enableScissor(0, baseRow, width, regionRows);
			try {
				this._renderRelayoutPass(this._mrt, temp.textures, mapTexture, 0, width, width, 0, baseRow);
				for (let k = 0; k < shTemps.length; k++) this._renderShCopyPass(this._shMrts[k], shTemps[k].textures[0], mapTexture, 0, width, width, 0, baseRow);
				if (rotTemp) this._renderRotCopyPass(this._rotMrt, rotTemp.textures, mapTexture, 0, width, width, 0, baseRow);
			} finally {
				engine.disableScissor();
			}
		} finally {
			temp.dispose();
			for (const t of shTemps) t.dispose();
			rotTemp?.dispose();
			this._quad.material = this._material;
		}
	}
	/**
	* Renders one relayout copy pass into the target MRT, sampling the given source textures.
	* @param target destination MRT
	* @param sources the four source work-buffer textures
	* @param mapTexture the R32F destination-to-source index map (only sampled when `useMap` is 1; any bound texture otherwise)
	* @param useMap 1 to read source indices from the map (gaps discarded), 0 for an identity copy
	* @param dstWidth destination width used to linearize the destination texel (defaults to the work-buffer size)
	* @param srcWidth source width used to convert a linear source index to a texel (defaults to the work-buffer size)
	* @param srcBaseOffset added to each mapped source index so a region-local map reads the correct global atlas texel (hosted relayout)
	* @param dstBaseRow subtracted from the destination row so an identity copy reads the region-local temp (hosted relayout)
	*/
	_renderRelayoutPass(target, sources, mapTexture, useMap, dstWidth = this._textureSize, srcWidth = this._textureSize, srcBaseOffset = 0, dstBaseRow = 0) {
		const material = this._copyMaterial;
		material.setTexture("uMapTex", mapTexture);
		material.setTexture("uSrc0", sources[0]);
		material.setTexture("uSrc1", sources[1]);
		material.setTexture("uSrc2", sources[2]);
		material.setTexture("uSrc3", sources[3]);
		material.setInt("uDstWidth", dstWidth);
		material.setInt("uSrcWidth", srcWidth);
		material.setInt("uUseMap", useMap);
		material.setInt("uSrcBaseOffset", srcBaseOffset);
		material.setInt("uDstBaseRow", dstBaseRow);
		this._quad.material = material;
		target.renderList = [this._quad];
		target.render();
	}
	_createCopyMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial(GaussianSplattingWorkBufferRelayoutShaderName, this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferRelayoutFragmentShaderWGSL : GaussianSplattingWorkBufferRelayoutFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"uDstWidth",
				"uSrcWidth",
				"uUseMap",
				"uSrcBaseOffset",
				"uDstBaseRow"
			],
			samplers: [
				"uMapTex",
				"uSrc0",
				"uSrc1",
				"uSrc2",
				"uSrc3"
			],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	/**
	* Renders one INTEGER SH copy pass (one packed-u32 SH texture) into the target, sampling one integer source.
	* Same index/map/base math as {@link _renderRelayoutPass} but for the integer SH format.
	* @param target destination single-attachment integer MRT
	* @param srcSh the integer SH source texture
	* @param mapTexture the R32F destination-to-source index map (sampled only when `useMap` is 1)
	* @param useMap 1 to read source indices from the map (gaps discarded), 0 for an identity copy
	* @param dstWidth destination width used to linearize the destination texel
	* @param srcWidth source width used to convert a linear source index to a texel
	* @param srcBaseOffset added to each mapped source index (region-local map -> global atlas texel)
	* @param dstBaseRow subtracted from the destination row for an identity copy of a region-local temp
	*/
	_renderShCopyPass(target, srcSh, mapTexture, useMap, dstWidth = this._textureSize, srcWidth = this._textureSize, srcBaseOffset = 0, dstBaseRow = 0) {
		const material = this._shCopyMaterial;
		material.setTexture("uMapTex", mapTexture);
		material.setTexture("uSrcSh", srcSh);
		material.setInt("uDstWidth", dstWidth);
		material.setInt("uSrcWidth", srcWidth);
		material.setInt("uUseMap", useMap);
		material.setInt("uSrcBaseOffset", srcBaseOffset);
		material.setInt("uDstBaseRow", dstBaseRow);
		this._quad.material = material;
		target.renderList = [this._quad];
		target.render();
	}
	_createShCopyMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial(GaussianSplattingWorkBufferShCopyShaderName, this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferShCopyFragmentShaderWGSL : GaussianSplattingWorkBufferShCopyFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"uDstWidth",
				"uSrcWidth",
				"uUseMap",
				"uSrcBaseOffset",
				"uDstBaseRow"
			],
			samplers: ["uMapTex", "uSrcSh"],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	/**
	* Renders one rotation/scale copy pass (the three half-float rotation textures) into the target. Same
	* index/map/base math as {@link _renderRelayoutPass} but with three attachments.
	* @param target destination 3-attachment MRT
	* @param sources the three source rotation textures ([rotA, rotB, rotScale])
	* @param mapTexture the R32F destination-to-source index map (sampled only when `useMap` is 1)
	* @param useMap 1 to read source indices from the map (gaps discarded), 0 for an identity copy
	* @param dstWidth destination width used to linearize the destination texel
	* @param srcWidth source width used to convert a linear source index to a texel
	* @param srcBaseOffset added to each mapped source index (region-local map -> global atlas texel)
	* @param dstBaseRow subtracted from the destination row for an identity copy of a region-local temp
	*/
	_renderRotCopyPass(target, sources, mapTexture, useMap, dstWidth = this._textureSize, srcWidth = this._textureSize, srcBaseOffset = 0, dstBaseRow = 0) {
		const material = this._rotCopyMaterial;
		material.setTexture("uMapTex", mapTexture);
		material.setTexture("uSrc0", sources[0]);
		material.setTexture("uSrc1", sources[1]);
		material.setTexture("uSrc2", sources[2]);
		material.setInt("uDstWidth", dstWidth);
		material.setInt("uSrcWidth", srcWidth);
		material.setInt("uUseMap", useMap);
		material.setInt("uSrcBaseOffset", srcBaseOffset);
		material.setInt("uDstBaseRow", dstBaseRow);
		this._quad.material = material;
		target.renderList = [this._quad];
		target.render();
	}
	_createRotCopyMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial(GaussianSplattingWorkBufferRotCopyShaderName, this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferRotCopyFragmentShaderWGSL : GaussianSplattingWorkBufferRotCopyFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"uDstWidth",
				"uSrcWidth",
				"uUseMap",
				"uSrcBaseOffset",
				"uDstBaseRow"
			],
			samplers: [
				"uMapTex",
				"uSrc0",
				"uSrc1",
				"uSrc2"
			],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	/**
	* Asynchronously reads back the decoded splat centers (stride-4 xyzw, w=1) for a contiguous splat range
	* from the work buffer's centers texture, using a non-blocking GPU readback (WebGL2 PBO + fence, or WebGPU
	* copyTextureToBuffer + mapAsync) so it never stalls the frame the way a CPU image decode does. The centers
	* texture already holds the GPU-decoded positions (identical to the CPU decode), so this replaces decoding
	* positions on the CPU from the means images. Returns null when async readback is unsupported (caller should
	* fall back to CPU decoding).
	* @param splatOffset first splat index of the range
	* @param splatCount number of splats in the range
	* @returns a stride-4 Float32Array of length `splatCount * 4`, or null when unsupported/failed
	*/
	async readCentersRangeAsync(splatOffset, splatCount) {
		if (this._disposed || splatCount <= 0 || !this.supportsAsyncCentersReadback) return null;
		const width = this._textureSize;
		const globalOffset = this._baseOffset + splatOffset;
		const rowStart = Math.floor(globalOffset / width);
		const rowCount = Math.ceil((globalOffset + splatCount) / width) - rowStart;
		const startInBuffer = (globalOffset - rowStart * width) * 4;
		const sliceEnd = startInBuffer + splatCount * 4;
		const centers = this._mrt.textures[0];
		const engine = this._scene.getEngine();
		if (engine.isWebGPU) {
			const result = await centers.readPixels(0, 0, null, true, true, 0, rowStart, width, rowCount);
			if (this._disposed || !result) return null;
			const floats = result instanceof Float32Array ? result : new Float32Array(result.buffer, result.byteOffset, result.byteLength / 4);
			return floats.length >= sliceEnd ? floats.subarray(startInBuffer, sliceEnd) : null;
		}
		const glEngine = engine;
		const gl = glEngine._gl;
		const hardware = centers.getInternalTexture()?._hardwareTexture?.underlyingResource;
		if (!hardware) return null;
		const buffer = new Float32Array(width * rowCount * 4);
		if (!this._readFbo) this._readFbo = gl.createFramebuffer();
		const previousFbo = glEngine._currentFramebuffer;
		gl.bindFramebuffer(gl.FRAMEBUFFER, this._readFbo);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, hardware, 0);
		gl.readBuffer(gl.COLOR_ATTACHMENT0);
		const promise = glEngine._readPixelsAsync(0, rowStart, width, rowCount, gl.RGBA, gl.FLOAT, buffer);
		gl.bindFramebuffer(gl.FRAMEBUFFER, previousFbo);
		if (!previousFbo) gl.readBuffer(gl.BACK);
		if (!promise) return null;
		await promise;
		if (this._disposed || buffer.length < sliceEnd) return null;
		return buffer.subarray(startInBuffer, sliceEnd);
	}
	/**
	* Disposes the work buffer and its decode resources.
	*/
	dispose() {
		this._disposed = true;
		if (this._readFbo) {
			this._scene.getEngine()._gl?.deleteFramebuffer(this._readFbo);
			this._readFbo = null;
		}
		this._quad.dispose();
		this._material.dispose(true, false);
		this._shMaterial?.dispose(true, false);
		this._rotMaterial?.dispose(true, false);
		this._copyMaterial?.dispose(true, false);
		this._shCopyMaterial?.dispose(true, false);
		this._rotCopyMaterial?.dispose(true, false);
		this._relayoutMapTexture?.dispose();
		this._backupMrt?.dispose();
		this._backupMrt = null;
		if (this._backupShMrts) {
			for (const mrt of this._backupShMrts) mrt.dispose();
			this._backupShMrts = null;
		}
		this._backupRotMrt?.dispose();
		this._backupRotMrt = null;
		if (this._ownsMrt) this._mrt.dispose();
		if (this._ownsShMrts) for (const mrt of this._shMrts) mrt.dispose();
		this._shMrts = [];
		if (this._ownsRotMrt) this._rotMrt?.dispose();
		this._rotMrt = null;
	}
	_createQuad() {
		const quad = new Mesh("gsWorkBufferQuad", this._scene);
		const vertexData = new VertexData();
		vertexData.positions = [
			-1,
			-1,
			0,
			3,
			-1,
			0,
			-1,
			3,
			0
		];
		vertexData.indices = [
			0,
			1,
			2
		];
		vertexData.applyToMesh(quad);
		this._scene.removeMesh(quad);
		return quad;
	}
	_createMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial("gsSogDecode", this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferFragmentShaderWGSL : GaussianSplattingWorkBufferFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"sogMeansMin",
				"sogMeansMax",
				"sogScalesMin",
				"sogScalesMax",
				"sogSh0Min",
				"sogSh0Max",
				"uVersion",
				"uOffset",
				"uSourceOffset",
				"uCount",
				"uDestWidth",
				"uSrcWidth"
			],
			samplers: [
				"sogMeansLTex",
				"sogMeansUTex",
				"sogScalesTex",
				"sogQuatsTex",
				"sogSh0Tex",
				"sogCodebookTex"
			],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	_applyPack(pack, sourceOffset, count) {
		const material = this._material;
		const srcWidth = pack.meansTextureL.getSize().width;
		material.setTexture("sogMeansLTex", pack.meansTextureL);
		material.setTexture("sogMeansUTex", pack.meansTextureU);
		material.setTexture("sogScalesTex", pack.scalesTexture);
		material.setTexture("sogQuatsTex", pack.quatsTexture);
		material.setTexture("sogSh0Tex", pack.sh0Texture);
		material.setTexture("sogCodebookTex", pack.codebookTexture ?? pack.sh0Texture);
		material.setVector3("sogMeansMin", new Vector3(pack.meansMin[0], pack.meansMin[1], pack.meansMin[2]));
		material.setVector3("sogMeansMax", new Vector3(pack.meansMax[0], pack.meansMax[1], pack.meansMax[2]));
		const sMin = pack.scalesMin ?? [
			0,
			0,
			0
		];
		const sMax = pack.scalesMax ?? [
			0,
			0,
			0
		];
		material.setVector3("sogScalesMin", new Vector3(sMin[0], sMin[1], sMin[2]));
		material.setVector3("sogScalesMax", new Vector3(sMax[0], sMax[1], sMax[2]));
		const c0Min = pack.sh0Min ?? [
			0,
			0,
			0,
			0
		];
		const c0Max = pack.sh0Max ?? [
			0,
			0,
			0,
			0
		];
		material.setVector4("sogSh0Min", new Vector4(c0Min[0], c0Min[1], c0Min[2], c0Min[3]));
		material.setVector4("sogSh0Max", new Vector4(c0Max[0], c0Max[1], c0Max[2], c0Max[3]));
		material.setInt("uVersion", pack.version);
		material.setInt("uSourceOffset", sourceOffset);
		material.setInt("uCount", count);
		material.setInt("uDestWidth", this._textureSize);
		material.setInt("uSrcWidth", srcWidth);
	}
	_createShMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial(GaussianSplattingWorkBufferShDecodeShaderName, this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferShDecodeFragmentShaderWGSL : GaussianSplattingWorkBufferShDecodeFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"sogShnMin",
				"sogShnMax",
				"uVersion",
				"uOffset",
				"uSourceOffset",
				"uCount",
				"uDestWidth",
				"uSrcWidth",
				"uCoeffs",
				"uShTextureIndex"
			],
			samplers: [
				"sogShLabelsTex",
				"sogShCentroidsTex",
				"sogCodebookTex"
			],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	_applyShPack(pack, sourceOffset, count) {
		const material = this._shMaterial;
		const hasSh = !!pack.shLabelsTexture && !!pack.shCentroidsTexture;
		const labels = pack.shLabelsTexture ?? pack.sh0Texture;
		const centroids = pack.shCentroidsTexture ?? pack.sh0Texture;
		material.setTexture("sogShLabelsTex", labels);
		material.setTexture("sogShCentroidsTex", centroids);
		material.setTexture("sogCodebookTex", pack.codebookTexture ?? labels);
		material.setFloat("sogShnMin", pack.shnMin ?? 0);
		material.setFloat("sogShnMax", pack.shnMax ?? 0);
		material.setInt("uVersion", pack.version);
		material.setInt("uSourceOffset", sourceOffset);
		material.setInt("uCount", count);
		material.setInt("uDestWidth", this._textureSize);
		material.setInt("uSrcWidth", labels.getSize().width);
		material.setInt("uCoeffs", hasSh ? pack.shCoeffCount : 0);
	}
	_createRotMaterial() {
		const isWGSL = this._shaderLanguage === 1;
		const material = new ShaderMaterial(GaussianSplattingWorkBufferRotationDecodeShaderName, this._scene, {
			vertexSource: isWGSL ? GaussianSplattingWorkBufferVertexShaderWGSL : GaussianSplattingWorkBufferVertexShaderGLSL,
			fragmentSource: isWGSL ? GaussianSplattingWorkBufferRotationDecodeFragmentShaderWGSL : GaussianSplattingWorkBufferRotationDecodeFragmentShaderGLSL
		}, {
			attributes: ["position"],
			uniforms: [
				"sogScalesMin",
				"sogScalesMax",
				"uVersion",
				"uOffset",
				"uSourceOffset",
				"uCount",
				"uDestWidth",
				"uSrcWidth"
			],
			samplers: [
				"sogScalesTex",
				"sogQuatsTex",
				"sogCodebookTex"
			],
			shaderLanguage: this._shaderLanguage
		});
		material.backFaceCulling = false;
		material.disableDepthWrite = true;
		return material;
	}
	_applyRotPack(pack, sourceOffset, count) {
		const material = this._rotMaterial;
		const srcWidth = pack.scalesTexture.getSize().width;
		material.setTexture("sogScalesTex", pack.scalesTexture);
		material.setTexture("sogQuatsTex", pack.quatsTexture);
		material.setTexture("sogCodebookTex", pack.codebookTexture ?? pack.scalesTexture);
		const sMin = pack.scalesMin ?? [
			0,
			0,
			0
		];
		const sMax = pack.scalesMax ?? [
			0,
			0,
			0
		];
		material.setVector3("sogScalesMin", new Vector3(sMin[0], sMin[1], sMin[2]));
		material.setVector3("sogScalesMax", new Vector3(sMax[0], sMax[1], sMax[2]));
		material.setInt("uVersion", pack.version);
		material.setInt("uSourceOffset", sourceOffset);
		material.setInt("uCount", count);
		material.setInt("uDestWidth", this._textureSize);
		material.setInt("uSrcWidth", srcWidth);
	}
};
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingDownloadManager.js
/**
* Throttles the file downloads issued while streaming a Gaussian Splatting LOD scene.
*
* Mirrors the PlayCanvas gsplat asset loader: at most {@link maxConcurrent} downloads run at once, the
* rest wait in a FIFO queue, each failed download is retried up to {@link maxRetries} times, and requests
* are idempotent — concurrent (queued or in-flight) requests for the same URL share a single download.
*
* Downloads can be tagged with a group id and cancelled together via {@link cancelGroup}: when a node's
* target LOD changes before its file finishes loading, the streamer cancels that file's now-unneeded
* downloads. A shared URL keeps downloading for consumers in other groups; its underlying HTTP request
* is aborted (or its queued task dropped) only when no consumers remain.
*
* Without this throttling, every on-demand LOD decode fans out into many parallel image fetches, so the
* browser opens dozens of simultaneous connections that compete for bandwidth and delay the splats the
* camera actually needs.
* @experimental
*/
var GaussianSplattingDownloadManager = class {
	/**
	* Creates a download manager.
	* @param options concurrency and retry limits
	*/
	constructor(options) {
		this._activeCount = 0;
		this._queue = [];
		this._pending = /* @__PURE__ */ new Map();
		this._groups = /* @__PURE__ */ new Map();
		this._disposed = false;
		this.maxConcurrent = Math.max(1, options?.maxConcurrent ?? 2);
		this.maxRetries = Math.max(0, options?.maxRetries ?? 2);
	}
	/**
	* Whether there are no downloads queued or in flight.
	*/
	get isIdle() {
		return this._pending.size === 0;
	}
	/**
	* Downloads a file as an `ArrayBuffer`, queued behind the concurrency cap and retried on failure.
	* Concurrent requests for the same URL resolve from a single shared download.
	* @param url the file URL to download
	* @param groupId optional group tag so related downloads can be cancelled together via {@link cancelGroup}
	* @returns a promise resolving with the downloaded bytes
	*/
	async loadFileAsync(url, groupId) {
		if (this._disposed) throw new Error("GaussianSplattingDownloadManager has been disposed.");
		let task = this._pending.get(url);
		const newTask = !task;
		if (!task) {
			task = {
				url,
				consumers: /* @__PURE__ */ new Set(),
				settled: false,
				cancelled: false,
				started: false,
				slotReleased: false
			};
			this._pending.set(url, task);
			this._queue.push(task);
		}
		const consumer = {
			task,
			groupId
		};
		consumer.promise = new Promise((resolve, reject) => {
			consumer.resolve = resolve;
			consumer.reject = reject;
		});
		task.consumers.add(consumer);
		if (groupId !== void 0) {
			let consumers = this._groups.get(groupId);
			if (!consumers) {
				consumers = /* @__PURE__ */ new Set();
				this._groups.set(groupId, consumers);
			}
			consumers.add(consumer);
		}
		if (newTask) this._pump();
		return await consumer.promise;
	}
	/**
	* Cancels a single pending download by URL. A queued download is dropped before it starts; an in-flight
	* download has its underlying HTTP request aborted and its concurrency slot freed. No-op if the URL is
	* not currently pending.
	* @param url the URL to cancel
	*/
	cancel(url) {
		const task = this._pending.get(url);
		if (!task) return;
		this._abort(task, /* @__PURE__ */ new Error(`GaussianSplattingDownloadManager: download cancelled (${url}).`));
	}
	/**
	* Cancels callers in the given group. A shared URL continues for callers in other groups or with no group.
	* @param groupId the group whose callers should be cancelled
	*/
	cancelGroup(groupId) {
		const consumers = this._groups.get(groupId);
		if (!consumers) return;
		for (const consumer of Array.from(consumers)) this._cancelConsumer(consumer, /* @__PURE__ */ new Error(`GaussianSplattingDownloadManager: download cancelled (${consumer.task.url}).`));
	}
	/**
	* Cancels every queued download and aborts every in-flight download, preventing new downloads from
	* starting.
	*/
	dispose() {
		if (this._disposed) return;
		this._disposed = true;
		this._queue.length = 0;
		for (const task of Array.from(this._pending.values())) this._abort(task, /* @__PURE__ */ new Error("GaussianSplattingDownloadManager has been disposed."));
	}
	/**
	* Aborts a task: drops it from the queue (if not started), aborts its in-flight HTTP request (if started),
	* unwinds its current attempt, settles all remaining callers, and frees its concurrency slot.
	* @param task the task to abort
	* @param reason the rejection reason
	*/
	_abort(task, reason) {
		if (task.settled) return;
		task.cancelled = true;
		const queueIndex = this._queue.indexOf(task);
		if (queueIndex !== -1) this._queue.splice(queueIndex, 1);
		task.request?.abort();
		task.cancelAttempt?.(reason);
		this._settle(task, (consumer) => consumer.reject(reason));
		if (task.started) this._releaseSlot(task);
	}
	_cancelConsumer(consumer, reason) {
		const task = consumer.task;
		if (!task.consumers.has(consumer)) return;
		this._removeConsumer(consumer);
		consumer.reject(reason);
		if (task.consumers.size === 0) this._abort(task, reason);
	}
	_removeConsumer(consumer) {
		consumer.task.consumers.delete(consumer);
		if (consumer.groupId !== void 0) {
			const members = this._groups.get(consumer.groupId);
			members?.delete(consumer);
			if (members?.size === 0) this._groups.delete(consumer.groupId);
		}
	}
	/**
	* Settles a task exactly once, removing it from the pending map and all consumer groups.
	* @param task the task to settle
	* @param settleFn resolves or rejects each outstanding caller
	*/
	_settle(task, settleFn) {
		if (task.settled) return;
		task.settled = true;
		if (this._pending.get(task.url) === task) this._pending.delete(task.url);
		for (const consumer of task.consumers) {
			this._removeConsumer(consumer);
			settleFn(consumer);
		}
	}
	/**
	* Releases a task's concurrency slot exactly once and pumps the queue.
	* @param task the task whose slot to release
	*/
	_releaseSlot(task) {
		if (task.slotReleased) return;
		task.slotReleased = true;
		this._activeCount--;
		this._pump();
	}
	/**
	* Starts as many queued downloads as the concurrency cap allows.
	*/
	_pump() {
		while (!this._disposed && this._activeCount < this.maxConcurrent && this._queue.length > 0) {
			const task = this._queue.shift();
			if (task.settled) continue;
			task.started = true;
			this._activeCount++;
			this._runTaskAsync(task).finally(() => {
				this._releaseSlot(task);
			});
		}
	}
	/**
	* Runs a single download with retries, settling each outstanding consumer. The idempotency entry is
	* removed the moment the task settles so a later request for the same URL starts a fresh download.
	* @param task the queued download to run
	*/
	async _runTaskAsync(task) {
		let lastError;
		for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
			if (this._disposed || task.cancelled) return;
			try {
				const buffer = await this._downloadAttemptAsync(task);
				this._settle(task, (consumer) => consumer.resolve(buffer));
				return;
			} catch (e) {
				task.cancelAttempt = void 0;
				if (this._disposed || task.cancelled) return;
				lastError = e;
			}
		}
		this._settle(task, (consumer) => consumer.reject(lastError));
	}
	/**
	* Performs one download attempt, exposing the request handle (for abort) and an attempt-rejecter on the
	* task so cancellation can both abort the HTTP request and unwind this awaited attempt.
	* @param task the download task
	* @returns a promise resolving with the downloaded bytes
	*/
	async _downloadAttemptAsync(task) {
		return await new Promise((resolve, reject) => {
			task.cancelAttempt = reject;
			task.request = Tools.LoadFile(task.url, (data) => resolve(data), void 0, void 0, true, (_request, exception) => reject(exception instanceof Error ? exception : /* @__PURE__ */ new Error(`GaussianSplattingDownloadManager: failed to load ${task.url}.`)));
		});
	}
};
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingBlockAllocator.js
/**
* A node in the {@link GaussianSplattingBlockAllocator}'s linked list, representing either an allocated
* block or a free region. Callers receive {@link GaussianSplattingMemBlock} instances as handles from
* {@link GaussianSplattingBlockAllocator.allocate} and must treat their {@link offset}/{@link size} as
* read-only.
*
* Ported from the PlayCanvas engine (`src/core/block-allocator.js`).
* @experimental
*/
var GaussianSplattingMemBlock = class {
	constructor() {
		/** @internal Position in the address space. */
		this._offset = 0;
		/** @internal Size of this block. */
		this._size = 0;
		/** @internal True if this is a free region, false if allocated. */
		this._free = true;
		/** @internal Previous node in the main (all-nodes, offset-ordered) list. */
		this._prev = null;
		/** @internal Next node in the main (all-nodes, offset-ordered) list. */
		this._next = null;
		/** @internal Previous node in the bucket free-list. */
		this._prevFree = null;
		/** @internal Next node in the bucket free-list. */
		this._nextFree = null;
		/** @internal Index of the size bucket this free block belongs to, or -1 if not in any bucket. */
		this._bucket = -1;
	}
	/**
	* The offset of this block in the address space.
	*/
	get offset() {
		return this._offset;
	}
	/**
	* The size of this block.
	*/
	get size() {
		return this._size;
	}
};
/**
* A general-purpose 1D block allocator backed by a doubly-linked list with segregated free-list buckets.
* Manages a linear address space where contiguous blocks can be allocated and freed.
*
* Free blocks are organized into power-of-2 size buckets for best-fit allocation, which reduces
* fragmentation compared to a single first-fit free list. Supports incremental defragmentation and
* automatic growth. Used to place streamed Gaussian Splatting LOD files into the unified GPU work buffer.
*
* Ported from the PlayCanvas engine (`src/core/block-allocator.js`).
* @experimental
*/
var GaussianSplattingBlockAllocator = class {
	/**
	* Creates a new block allocator.
	* @param capacity initial address space capacity (defaults to 0)
	* @param growMultiplier multiplicative growth factor for auto-grow in {@link updateAllocation} (defaults to 1.1)
	*/
	constructor(capacity = 0, growMultiplier = 1.1) {
		this._headAll = null;
		this._tailAll = null;
		this._freeBucketHeads = [];
		this._pool = [];
		this._capacity = 0;
		this._usedSize = 0;
		this._freeSize = 0;
		this._freeRegionCount = 0;
		this._growMultiplier = growMultiplier;
		if (capacity > 0) {
			this._capacity = capacity;
			this._freeSize = capacity;
			const block = this._obtain(0, capacity, true);
			this._headAll = block;
			this._tailAll = block;
			this._addToBucket(block);
		}
	}
	/**
	* Total address space capacity.
	*/
	get capacity() {
		return this._capacity;
	}
	/**
	* Total size of all allocated blocks.
	*/
	get usedSize() {
		return this._usedSize;
	}
	/**
	* Total size of all free regions.
	*/
	get freeSize() {
		return this._freeSize;
	}
	/**
	* Fragmentation ratio in the range [0, 1]. Returns 0 when all free space is one contiguous block
	* (ideal), and approaches 1 when free space is split into many pieces. Computed O(1).
	*/
	get fragmentation() {
		return this._freeSize > 0 ? 1 - 1 / this._freeRegionCount : 0;
	}
	/**
	* Allocates a contiguous block of the given size.
	* @param size the number of units to allocate (must be \> 0)
	* @returns a block handle, or null if no space is available
	*/
	allocate(size) {
		if (size <= 0) return null;
		const gap = this._findFreeBlock(size);
		if (!gap) return null;
		this._usedSize += size;
		this._freeSize -= size;
		if (gap._size === size) {
			gap._free = false;
			this._removeFromBucket(gap);
			return gap;
		}
		const alloc = this._obtain(gap._offset, size, false);
		gap._offset += size;
		gap._size -= size;
		this._rebucket(gap);
		this._insertAfterInMainList(alloc, gap._prev);
		return alloc;
	}
	/**
	* Frees a previously allocated block. Adjacent free regions are merged automatically.
	* @param block the block to free (must have been returned by {@link allocate})
	*/
	free(block) {
		if (!block || block._free) return;
		block._free = true;
		this._usedSize -= block._size;
		this._freeSize += block._size;
		const prev = block._prev;
		const next = block._next;
		const prevFree = prev && prev._free;
		const nextFree = next && next._free;
		if (prevFree && nextFree) {
			prev._size += block._size + next._size;
			this._removeFromMainList(block);
			this._removeFromMainList(next);
			this._removeFromBucket(next);
			this._release(block);
			this._release(next);
			this._rebucket(prev);
		} else if (prevFree) {
			prev._size += block._size;
			this._removeFromMainList(block);
			this._release(block);
			this._rebucket(prev);
		} else if (nextFree) {
			block._size += next._size;
			this._removeFromMainList(next);
			this._removeFromBucket(next);
			this._release(next);
			this._addToBucket(block);
		} else this._addToBucket(block);
	}
	/**
	* Grows the address space. Only increases capacity, never decreases.
	* @param newCapacity the new capacity (must be \> current capacity)
	*/
	grow(newCapacity) {
		if (newCapacity <= this._capacity) return;
		const added = newCapacity - this._capacity;
		this._capacity = newCapacity;
		this._freeSize += added;
		if (this._tailAll && this._tailAll._free) {
			this._tailAll._size += added;
			this._rebucket(this._tailAll);
		} else {
			const block = this._obtain(this._capacity - added, added, true);
			this._insertAfterInMainList(block, this._tailAll);
			this._addToBucket(block);
		}
	}
	/**
	* Defragments the allocator by moving allocated blocks to reduce fragmentation.
	*
	* When maxMoves is 0, performs a full compaction in a single O(n) pass: all allocated blocks are packed
	* contiguously from offset 0 and a single free block is placed at the end. When maxMoves \> 0, performs
	* incremental defragmentation (relocate the last block into the first fitting gap, then slide blocks left).
	*
	* Moved blocks have their {@link GaussianSplattingMemBlock.offset} updated in place (handles stay valid),
	* so callers must relocate the corresponding GPU data for every block in the returned set.
	* @param maxMoves maximum number of block moves (0 = full compaction, the default)
	* @param result optional set to receive the moved blocks (defaults to a new set)
	* @returns the set of blocks that were moved
	*/
	defrag(maxMoves = 0, result = /* @__PURE__ */ new Set()) {
		result.clear();
		if (this._freeRegionCount === 0) return result;
		if (maxMoves === 0) this._defragFull(result);
		else this._defragIncremental(maxMoves, result);
		return result;
	}
	/**
	* Batch update: frees a set of blocks and allocates new ones. Handles growth and compaction internally
	* when allocations cannot be satisfied. The `toAllocate` array is modified in place: each numeric size
	* entry is replaced with the allocated block.
	* @param toFree blocks to release
	* @param toAllocate sizes to allocate; modified in place (numbers are replaced with block handles)
	* @returns true if a full defrag was performed (all existing blocks have new offsets and must be re-rendered)
	*/
	updateAllocation(toFree, toAllocate) {
		for (let i = 0; i < toFree.length; i++) this.free(toFree[i]);
		for (let i = 0; i < toAllocate.length; i++) {
			const size = toAllocate[i];
			const block = this.allocate(size);
			if (block) toAllocate[i] = block;
			else {
				let totalRemaining = size;
				for (let j = i + 1; j < toAllocate.length; j++) totalRemaining += toAllocate[j];
				const neededCapacity = this._usedSize + totalRemaining;
				const headroomCapacity = Math.ceil(neededCapacity * this._growMultiplier);
				if (headroomCapacity > this._capacity) this.grow(headroomCapacity);
				this.defrag(0);
				for (let j = i; j < toAllocate.length; j++) toAllocate[j] = this.allocate(toAllocate[j]);
				return true;
			}
		}
		return false;
	}
	/**
	* Computes the bucket index for a given block size (= floor(log2(size))).
	* @param size block size (must be \> 0)
	* @returns the bucket index
	*/
	_bucketFor(size) {
		return 31 - Math.clz32(size);
	}
	_addToBucket(block) {
		const b = this._bucketFor(block._size);
		block._bucket = b;
		while (b >= this._freeBucketHeads.length) this._freeBucketHeads.push(null);
		block._prevFree = null;
		block._nextFree = this._freeBucketHeads[b];
		if (this._freeBucketHeads[b]) this._freeBucketHeads[b]._prevFree = block;
		this._freeBucketHeads[b] = block;
		this._freeRegionCount++;
	}
	_removeFromBucket(block) {
		const b = block._bucket;
		if (block._prevFree) block._prevFree._nextFree = block._nextFree;
		else this._freeBucketHeads[b] = block._nextFree;
		if (block._nextFree) block._nextFree._prevFree = block._prevFree;
		block._prevFree = null;
		block._nextFree = null;
		block._bucket = -1;
		this._freeRegionCount--;
	}
	_rebucket(block) {
		if (this._bucketFor(block._size) !== block._bucket) {
			this._removeFromBucket(block);
			this._addToBucket(block);
		}
	}
	_obtain(offset, size, free) {
		const block = this._pool.length > 0 ? this._pool.pop() : new GaussianSplattingMemBlock();
		block._offset = offset;
		block._size = size;
		block._free = free;
		block._prev = null;
		block._next = null;
		block._prevFree = null;
		block._nextFree = null;
		block._bucket = -1;
		return block;
	}
	_release(block) {
		block._prev = null;
		block._next = null;
		block._prevFree = null;
		block._nextFree = null;
		block._bucket = -1;
		this._pool.push(block);
	}
	_insertAfterInMainList(block, after) {
		if (after === null) {
			block._prev = null;
			block._next = this._headAll;
			if (this._headAll) this._headAll._prev = block;
			this._headAll = block;
			if (!this._tailAll) this._tailAll = block;
		} else {
			block._prev = after;
			block._next = after._next;
			if (after._next) after._next._prev = block;
			after._next = block;
			if (this._tailAll === after) this._tailAll = block;
		}
	}
	_removeFromMainList(block) {
		if (block._prev) block._prev._next = block._next;
		else this._headAll = block._next;
		if (block._next) block._next._prev = block._prev;
		else this._tailAll = block._prev;
		block._prev = null;
		block._next = null;
	}
	_findFreeBlock(size) {
		const startBucket = this._bucketFor(size);
		const len = this._freeBucketHeads.length;
		if (startBucket < len) {
			let best = null;
			let node = this._freeBucketHeads[startBucket];
			while (node) {
				if (node._size >= size) {
					if (!best || node._size < best._size) {
						best = node;
						if (node._size === size) break;
					}
				}
				node = node._nextFree;
			}
			if (best) return best;
		}
		for (let b = startBucket + 1; b < len; b++) if (this._freeBucketHeads[b]) return this._freeBucketHeads[b];
		return null;
	}
	_defragFull(result) {
		for (let b = 0; b < this._freeBucketHeads.length; b++) {
			let node = this._freeBucketHeads[b];
			while (node) {
				const nextFree = node._nextFree;
				this._removeFromMainList(node);
				node._prevFree = null;
				node._nextFree = null;
				node._bucket = -1;
				this._pool.push(node);
				node = nextFree;
			}
			this._freeBucketHeads[b] = null;
		}
		this._freeRegionCount = 0;
		let offset = 0;
		let block = this._headAll;
		while (block) {
			if (block._offset !== offset) {
				block._offset = offset;
				result.add(block);
			}
			offset += block._size;
			block = block._next;
		}
		const remaining = this._capacity - offset;
		if (remaining > 0) {
			const freeBlock = this._obtain(offset, remaining, true);
			this._insertAfterInMainList(freeBlock, this._tailAll);
			this._addToBucket(freeBlock);
		}
	}
	_defragIncremental(maxMoves, result) {
		const phase1Moves = Math.ceil(maxMoves / 2);
		const phase2Moves = maxMoves - phase1Moves;
		for (let i = 0; i < phase1Moves; i++) {
			let lastAlloc = this._tailAll;
			while (lastAlloc && lastAlloc._free) lastAlloc = lastAlloc._prev;
			if (!lastAlloc) break;
			const gap = this._findFreeBlock(lastAlloc._size);
			if (!gap || gap._offset >= lastAlloc._offset) break;
			this._moveBlock(lastAlloc, gap);
			result.add(lastAlloc);
		}
		let block = this._headAll;
		for (let i = 0; i < phase2Moves && block;) {
			const next = block._next;
			if (block._free && next && !next._free) {
				const allocBlock = next;
				const freeBlock = block;
				allocBlock._offset = freeBlock._offset;
				freeBlock._offset = allocBlock._offset + allocBlock._size;
				const a = freeBlock._prev;
				const b = allocBlock._next;
				allocBlock._prev = a;
				allocBlock._next = freeBlock;
				freeBlock._prev = allocBlock;
				freeBlock._next = b;
				if (a) a._next = allocBlock;
				else this._headAll = allocBlock;
				if (b) b._prev = freeBlock;
				else this._tailAll = freeBlock;
				if (freeBlock._next && freeBlock._next._free) {
					const right = freeBlock._next;
					freeBlock._size += right._size;
					this._removeFromMainList(right);
					this._removeFromBucket(right);
					this._release(right);
					this._rebucket(freeBlock);
				}
				result.add(allocBlock);
				i++;
				block = freeBlock._next;
			} else block = next;
		}
	}
	_moveBlock(block, gap) {
		const blockSize = block._size;
		const newOffset = gap._offset;
		const prev = block._prev;
		this._removeFromMainList(block);
		const freed = this._obtain(block._offset, blockSize, true);
		this._insertAfterInMainList(freed, prev);
		this._addToBucket(freed);
		if (freed._next && freed._next._free) {
			const right = freed._next;
			freed._size += right._size;
			this._removeFromMainList(right);
			this._removeFromBucket(right);
			this._release(right);
			this._rebucket(freed);
		}
		if (freed._prev && freed._prev._free) {
			const left = freed._prev;
			left._size += freed._size;
			this._removeFromMainList(freed);
			this._removeFromBucket(freed);
			this._release(freed);
			this._rebucket(left);
		}
		block._offset = newOffset;
		if (gap._size === blockSize) {
			const gapPrev = gap._prev;
			this._removeFromMainList(gap);
			this._removeFromBucket(gap);
			this._release(gap);
			this._insertAfterInMainList(block, gapPrev);
		} else {
			gap._offset += blockSize;
			gap._size -= blockSize;
			this._rebucket(gap);
			this._insertAfterInMainList(block, gap._prev);
		}
	}
};
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingResidencyController.js
/**
* Tracks which streamed Gaussian Splatting files are resident in the GPU work buffer and where, evicting
* unreferenced files after a cooldown to keep the resident set within a fixed budget.
*
* Built on {@link GaussianSplattingBlockAllocator}: each resident file owns a contiguous block of the work
* buffer's splat-index address space. A file with no remaining references is scheduled for eviction; after
* `cooldownFrames` ticks (or sooner, if the space is needed by a new allocation — "evict-to-fit") its block
* is freed and reused. Pinned files (e.g. the always-rendered environment and the padding splat) are never
* evicted. The {@link onEvict} callback fires for every file the controller evicts so the owner can drop its
* own bookkeeping (e.g. mark it no longer decoded).
*
* This controller owns only memory/residency bookkeeping — it has no knowledge of the scene, GPU, downloads,
* or reference counting (the caller decides when a file's reference count reaches zero and calls
* {@link scheduleEviction}).
* @experimental
*/
var GaussianSplattingResidencyController = class {
	/**
	* Creates a residency controller.
	* @param capacity total splat-index capacity of the work buffer
	* @param cooldownFrames number of ticks an unreferenced file stays resident before being evicted
	* @param onEvict called with the file index whenever the controller evicts a file (via tick or evict-to-fit)
	*/
	constructor(capacity, cooldownFrames, onEvict) {
		this._blocks = /* @__PURE__ */ new Map();
		this._cooldown = /* @__PURE__ */ new Map();
		this._pinned = /* @__PURE__ */ new Set();
		this._allocator = new GaussianSplattingBlockAllocator(capacity);
		this._cooldownFrames = Math.max(0, cooldownFrames);
		this._onEvict = onEvict;
	}
	/**
	* Total splat-index capacity.
	*/
	get capacity() {
		return this._allocator.capacity;
	}
	/**
	* Number of files currently resident.
	*/
	get residentCount() {
		return this._blocks.size;
	}
	/**
	* Total free splat capacity (sum of all gaps, which may be fragmented). After {@link compact} an
	* allocation of up to this size is guaranteed to fit.
	*/
	get freeSize() {
		return this._allocator.freeSize;
	}
	/**
	* Whether the given file currently has a block in the work buffer.
	* @param file file index
	* @returns true if resident
	*/
	has(file) {
		return this._blocks.has(file);
	}
	/**
	* The work-buffer splat offset of a resident file, or undefined if not resident.
	* @param file file index
	* @returns the splat offset, or undefined
	*/
	offset(file) {
		return this._blocks.get(file)?.offset;
	}
	/**
	* Allocates a contiguous block for a file about to be decoded. If there is no room, evicts files whose
	* eviction cooldown is pending (they are unreferenced) and retries once. Returns the splat offset, or null
	* if it still does not fit (the caller should refuse the decode and keep the node's current LOD).
	* @param file file index
	* @param count number of splats the file needs
	* @returns the allocated splat offset, or null if it cannot fit
	*/
	allocate(file, count) {
		const existing = this._blocks.get(file);
		if (existing) return existing.offset;
		let block = this._allocator.allocate(count);
		if (!block) {
			this._evictAllCooled();
			block = this._allocator.allocate(count);
			if (!block) return null;
		}
		this._blocks.set(file, block);
		return block.offset;
	}
	/**
	* Allocates a block for a file that must never be evicted (e.g. the environment or padding splat).
	* @param file file index (use a sentinel that cannot collide with real file indices)
	* @param count number of splats
	* @returns the allocated splat offset, or null if it cannot fit
	*/
	pin(file, count) {
		const offset = this.allocate(file, count);
		if (offset !== null) this._pinned.add(file);
		return offset;
	}
	/**
	* Frees a file's block immediately (e.g. when a decode was cancelled before completing). Does not fire
	* {@link onEvict}. No-op for pinned or non-resident files.
	* @param file file index
	*/
	free(file) {
		if (this._pinned.has(file)) return;
		const block = this._blocks.get(file);
		if (!block) return;
		this._allocator.free(block);
		this._blocks.delete(file);
		this._cooldown.delete(file);
	}
	/**
	* Compacts the resident blocks to defragment free space (capacity is unchanged), returning every block
	* that moved so the caller can relocate the corresponding GPU/CPU splat data. Call when an allocation
	* fails despite sufficient total free space ({@link freeSize}); afterwards that allocation will fit.
	* @returns the relocations to apply (empty when nothing moved)
	*/
	compact() {
		const before = /* @__PURE__ */ new Map();
		for (const [file, block] of Array.from(this._blocks)) before.set(file, block.offset);
		this._allocator.defrag(0);
		const moves = [];
		for (const [file, block] of Array.from(this._blocks)) {
			const oldOffset = before.get(file);
			if (oldOffset !== block.offset) moves.push({
				file,
				oldOffset,
				newOffset: block.offset,
				count: block.size
			});
		}
		return moves;
	}
	/**
	* Returns the current resident blocks (file index, splat offset, splat count). Used to relocate GPU/CPU
	* data after {@link compact}.
	* @returns one entry per resident file
	*/
	getResidentBlocks() {
		const result = [];
		for (const [file, block] of Array.from(this._blocks)) result.push({
			file,
			offset: block.offset,
			count: block.size
		});
		return result;
	}
	/**
	* Schedules an unreferenced resident file for eviction after the cooldown. No-op for pinned or
	* non-resident files.
	* @param file file index
	*/
	scheduleEviction(file) {
		if (this._pinned.has(file) || !this._blocks.has(file)) return;
		this._cooldown.set(file, this._cooldownFrames);
	}
	/**
	* Cancels a pending eviction because the file was referenced again.
	* @param file file index
	*/
	cancelEviction(file) {
		this._cooldown.delete(file);
	}
	/**
	* Advances all eviction cooldowns by one frame, evicting any that expire. Each evicted file fires
	* {@link onEvict}.
	* @returns the file indices evicted this tick
	*/
	tick() {
		if (this._cooldown.size === 0) return [];
		const evicted = [];
		for (const [file, frames] of Array.from(this._cooldown)) if (frames <= 1) evicted.push(file);
		else this._cooldown.set(file, frames - 1);
		for (const file of evicted) this._evict(file);
		return evicted;
	}
	/**
	* Releases all bookkeeping. The allocator and maps are cleared.
	*/
	dispose() {
		this._blocks.clear();
		this._cooldown.clear();
		this._pinned.clear();
	}
	_evictAllCooled() {
		const files = Array.from(this._cooldown.keys());
		for (const file of files) this._evict(file);
	}
	_evict(file) {
		const block = this._blocks.get(file);
		if (block) {
			this._allocator.free(block);
			this._blocks.delete(file);
		}
		this._cooldown.delete(file);
		this._onEvict(file);
	}
};
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingResidencyPages.js
/**
* Groups overlapping intervals, but not adjacent ones, into independently resident pages.
* Does not mutate entries; callers publish the mapping once the pages are returned.
* Pinned source files remain whole so the permanent fallback cannot be partially evicted.
* A source file with no known size, or with at least one invalid interval, produces no pages and stays whole.
* @param entries LOD entries referenced by leaves
* @param counts splat count of every source file whose metadata is available
* @param pinned source files that must stay whole
* @param sourceFileCount number of source files; valid source IDs are in [0, sourceFileCount)
* @param firstId first unused allocation ID, at least sourceFileCount
* @returns the pages plus the source files left whole because of invalid intervals
* @internal
*/
function BuildSplatResidencyPages(entries, counts, pinned, sourceFileCount, firstId) {
	if (!Number.isSafeInteger(sourceFileCount) || sourceFileCount < 0 || !Number.isSafeInteger(firstId) || firstId < sourceFileCount) throw new RangeError("Invalid residency page ID range.");
	const byFile = /* @__PURE__ */ new Map();
	const invalid = /* @__PURE__ */ new Set();
	const invalidFiles = [];
	const seen = /* @__PURE__ */ new Set();
	for (const entry of entries) {
		if (seen.has(entry)) continue;
		seen.add(entry);
		const file = entry.file;
		if (!Number.isSafeInteger(file) || file < 0 || file >= sourceFileCount) {
			if (!invalid.has(file)) {
				invalid.add(file);
				invalidFiles.push(file);
			}
			continue;
		}
		if (pinned.has(file)) continue;
		const size = counts.get(file);
		if (size === void 0) continue;
		if (!Number.isSafeInteger(size) || size < 0 || !Number.isSafeInteger(entry.offset) || entry.offset < 0 || !Number.isSafeInteger(entry.count) || entry.count < 0 || entry.offset + entry.count > size) {
			if (!invalid.has(file)) {
				invalid.add(file);
				invalidFiles.push(file);
			}
			continue;
		}
		if (entry.count === 0) continue;
		let ranges = byFile.get(file);
		if (!ranges) {
			ranges = [];
			byFile.set(file, ranges);
		}
		ranges.push(entry);
	}
	const pages = [];
	for (const [file, ranges] of byFile) {
		if (invalid.has(file)) continue;
		ranges.sort((a, b) => a.offset - b.offset || a.count - b.count);
		let page;
		for (const entry of ranges) if (page && entry.offset < page.source.offset + page.source.count) {
			page.source = {
				file,
				offset: page.source.offset,
				count: Math.max(page.source.offset + page.source.count, entry.offset + entry.count) - page.source.offset
			};
			page.entries.push(entry);
		} else {
			const id = firstId + pages.length;
			if (!Number.isSafeInteger(id)) throw new RangeError("Residency page ID overflow.");
			page = {
				id,
				source: {
					file,
					offset: entry.offset,
					count: entry.count
				},
				entries: [entry]
			};
			pages.push(page);
		}
	}
	return {
		pages,
		invalidFiles
	};
}
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/gaussianSplattingStream.js
var RefTanHalfFov = Math.tan(22.5 * Math.PI / 180);
var PaddingFileId = -2;
var EnvironmentFileId = -1;
var BytesPerResidentSplat = 84;
var MaxSupportedShDegree = 4;
var MaxSupportedShTextureCount = 5;
var ProgressiveMetadataFileThreshold = 32;
var DesktopAutomaticResidentMemoryMb = 512;
var MobileAutomaticResidentMemoryMb = 256;
var TmpInvWorld = new Matrix();
var TmpLocalCamera = new Vector3();
var TmpLocalForward = new Vector3();
var TmpWorldForward = new Vector3();
var LocalForwardAxis = new Vector3(0, 0, 1);
var BoxEdges = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 0],
	[4, 5],
	[5, 6],
	[6, 7],
	[7, 4],
	[0, 4],
	[1, 5],
	[2, 6],
	[3, 7]
];
var VerticesPerBox = BoxEdges.length * 2;
/**
* Wireframe colors per LOD level (cycled by `node.activeLod`).
*/
var GsLodDebugColors = [
	new Color4(1, .2, .2, 1),
	new Color4(1, .6, .1, 1),
	new Color4(1, 1, .2, 1),
	new Color4(.3, 1, .3, 1),
	new Color4(.2, 1, 1, 1),
	new Color4(.4, .5, 1, 1),
	new Color4(.9, .4, 1, 1),
	new Color4(1, 1, 1, 1)
];
/**
* Streams a PlayCanvas-style SOG LOD scene (`lod-meta.json`) into a single Gaussian Splatting mesh.
*
* Each selected SOG file (plus the environment) is loaded directly as GPU textures and decoded on the
* GPU into one unified, PlayCanvas-style square work buffer (no CPU splat decode or `updateData`). Only
* the splats of each node's currently-selected LOD are rendered/sorted via the mesh's interval filter.
*
* The coarsest (least-detail) LOD of every node is streamed first as a permanent base layer so the whole
* scene is visible quickly with no holes. A distance-based "optimal" LOD is then computed per node (see
* {@link evaluateOptimalLods}); finer LOD source files are streamed on demand and a node only switches to
* a finer LOD once that file is decoded, so transitions never flash or leave gaps.
*
* @experimental
*/
var GaussianSplattingStream = class GaussianSplattingStream extends GaussianSplattingMesh {
	/**
	* Returns true when the parsed JSON looks like a PlayCanvas-style `lod-meta.json` payload.
	* @param data parsed JSON
	* @returns whether the data is SOG LOD metadata
	*/
	static IsLODMetadata(data) {
		if (typeof data !== "object" || data === null) return false;
		const meta = data;
		return typeof meta.lodLevels === "number" && Array.isArray(meta.filenames) && typeof meta.tree === "object" && meta.tree !== null;
	}
	/**
	* Creates a new SOG LOD streaming mesh and immediately starts streaming (non-blocking).
	* @param name mesh name
	* @param metadata parsed `lod-meta.json`
	* @param rootUrl base URL the metadata's relative paths resolve against
	* @param scene hosting scene
	* @param options streaming options
	*/
	constructor(name, metadata, rootUrl, scene, options = {}) {
		const maxResidentSplats = GaussianSplattingStream._NormalizeResidentLimit(options.maxResidentSplats ?? 0, "maxResidentSplats", true);
		const memoryBudgetMb = GaussianSplattingStream._NormalizeResidentLimit(options.memoryBudgetMb ?? 0, "memoryBudgetMb", false);
		if (options.rangePack && !options.rangeResidency) throw new Error("GaussianSplattingStream: rangePack requires rangeResidency.");
		super(name, null, scene, false);
		this._leafNodes = [];
		this._lod0SplatCount = Object.freeze({ status: "pending" });
		this._lodBaseDistance = 5;
		this._lodMultiplier = 3;
		this._lodBehindPenalty = 1;
		this._lodRangeMin = 0;
		this._maxDecodesPerFrame = 1;
		this._lodCooldownFrames = 10;
		this._lodUpdateInterval = 4;
		this._lodUpdateDistance = .5;
		this._maxDetailLod = 0;
		this._lodPixelThreshold = 1;
		this._hostBudgetAllocation = null;
		this._frustumCulling = true;
		this._frustumPlanes = [
			new Plane(0, 0, 0, 0),
			new Plane(0, 0, 0, 0),
			new Plane(0, 0, 0, 0),
			new Plane(0, 0, 0, 0),
			new Plane(0, 0, 0, 0),
			new Plane(0, 0, 0, 0)
		];
		this._cullCameraViewProj = new Matrix();
		this._cullViewProj = new Matrix();
		this._frustumScratch = [];
		this._workBuffer = null;
		this._streamShDegree = 0;
		this._shTextureCount = 0;
		this._needsRotationScale = false;
		this._useGpuPositionReadback = false;
		this._readbackCandidate = false;
		this._readbackProbed = false;
		this._residency = null;
		this._fileCounts = /* @__PURE__ */ new Map();
		this._fileMeta = /* @__PURE__ */ new Map();
		this._residencyPages = /* @__PURE__ */ new Map();
		this._splitPacks = /* @__PURE__ */ new Map();
		this._nextPageId = 0;
		this._rangeSourcePack = null;
		this._activeRangeSource = null;
		this._rangeSourcePackLoads = 0;
		this._rangeSourcePackReuses = 0;
		this._rangeSplitPackLoads = 0;
		this._baseFileIds = /* @__PURE__ */ new Set();
		this._decodedFiles = /* @__PURE__ */ new Set();
		this._loadingFiles = /* @__PURE__ */ new Set();
		this._decodeQueue = [];
		this._fileRefs = /* @__PURE__ */ new Map();
		this._cancelledDecodes = /* @__PURE__ */ new Set();
		this._evictionEnabled = false;
		this._residentBudget = 0;
		this._minimumResidentSplats = 0;
		this._maxResidentSplats = 0;
		this._memoryBudgetMb = 0;
		this._evictionCooldownFrames = 100;
		this._decodeGate = Promise.resolve();
		this._relayoutOldOffsets = /* @__PURE__ */ new Map();
		this._relayoutSrcIndex = null;
		this._environmentRange = null;
		this._environmentFiles = null;
		this._lodObserver = null;
		this._baseLayerReady = false;
		this._metadataReady = false;
		this._framesSinceLodUpdate = 0;
		this._lastLodCamPositions = [];
		this._lastLodSignature = "";
		this._forceLodUpdate = false;
		this._boundsMin = new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
		this._boundsMax = new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
		this._debugDisplay = false;
		this._debugLodSource = "optimal";
		this._debugMesh = null;
		this._debugObserver = null;
		this._debugColorData = null;
		this._debugSignature = 0;
		this._disposed = false;
		this._hostCompound = null;
		this._host = null;
		this._positionBase = 0;
		this._unsubBeforeRebuild = null;
		this._unsubAfterRebuild = null;
		this._hostUnsubRemove = null;
		this._hostUnsubDispose = null;
		this._partReleasedByHost = false;
		this._positionSnapshot = null;
		this._partReadyPromise = null;
		this._partReadyResolve = null;
		this._partReadyReject = null;
		this._partReadySettled = false;
		this._metadata = options.rangeResidency ? GaussianSplattingStream._CloneLodMetadata(metadata) : metadata;
		this._nextPageId = metadata.filenames.length;
		this._rootUrl = rootUrl;
		this._streamOptions = options;
		this._hostCompound = options.hostCompound ?? null;
		this._decodeSh = options.decodeSh ?? true;
		this._needsRotationScale = options.needsRotationScale ?? false;
		const maxLod = Math.max(0, metadata.lodLevels - 1);
		this._lodRangeMax = maxLod;
		if (options.lodBaseDistance !== void 0) this._lodBaseDistance = Math.max(.1, options.lodBaseDistance);
		if (options.lodMultiplier !== void 0) this._lodMultiplier = Math.max(1.2, options.lodMultiplier);
		if (options.lodBehindPenalty !== void 0) this._lodBehindPenalty = Math.max(1, options.lodBehindPenalty);
		if (options.lodRangeMin !== void 0) this._lodRangeMin = Math.max(0, Math.min(options.lodRangeMin, maxLod));
		if (options.lodRangeMax !== void 0) this._lodRangeMax = Math.max(this._lodRangeMin, Math.min(options.lodRangeMax, maxLod));
		if (options.maxDecodesPerFrame !== void 0) this._maxDecodesPerFrame = Math.max(1, options.maxDecodesPerFrame);
		if (options.lodCooldownFrames !== void 0) this._lodCooldownFrames = Math.max(0, options.lodCooldownFrames);
		if (options.lodUpdateInterval !== void 0) this._lodUpdateInterval = Math.max(1, options.lodUpdateInterval);
		if (options.lodUpdateDistance !== void 0) this._lodUpdateDistance = Math.max(0, options.lodUpdateDistance);
		if (options.maxDetailLod !== void 0) this._maxDetailLod = Math.max(0, Math.floor(options.maxDetailLod));
		this._splatBudget = this._resolveSplatBudget(options.splatBudget);
		if (options.frustumCulling !== void 0) this._frustumCulling = options.frustumCulling;
		if (options.debugLodSource) this._debugLodSource = options.debugLodSource;
		if (options.evictionCooldownFrames !== void 0) this._evictionCooldownFrames = Math.max(0, Math.floor(options.evictionCooldownFrames));
		this._maxResidentSplats = maxResidentSplats;
		this._memoryBudgetMb = memoryBudgetMb;
		this._downloadManager = new GaussianSplattingDownloadManager({
			maxConcurrent: options.maxConcurrentDownloads,
			maxRetries: options.maxDownloadRetries
		});
		if (!this._hostCompound) {
			this.scaling.y *= -1;
			this.rotation.x = -Math.PI / 2;
		} else {
			this.setEnabled(false);
			this.isPickable = false;
			this.doNotSerialize = true;
			this._partReadyPromise = new Promise((resolve, reject) => {
				this._partReadyResolve = resolve;
				this._partReadyReject = reject;
			});
			this._partReadyPromise.catch(() => {});
			const disposeObserver = this._hostCompound.onDisposeObservable.add(() => {
				if (!this._disposed) {
					this._partReleasedByHost = true;
					this.dispose();
				}
			});
			this._hostUnsubDispose = () => this._hostCompound.onDisposeObservable.remove(disposeObserver);
		}
		this._collectLodEntries(this._metadata.tree);
		if (options.debugDisplay) this.debugDisplay = true;
		this._streamAllAsync().then(() => {
			const becameReady = this._partReadySettled;
			this._rejectPartReady("GaussianSplattingStream: stream produced no splats.");
			if (!becameReady && this._hostCompound && !this._disposed) this._disposeAndReclaim();
		}, (e) => {
			this._lod0SplatCount = Object.freeze({ status: "unavailable" });
			Logger.Error("GaussianSplattingStream: streaming failed: " + (e?.message ?? e));
			this._rejectPartReady("GaussianSplattingStream: streaming failed: " + (e?.message ?? e));
			if (!this._disposed) this._disposeAndReclaim();
		});
	}
	getClassName() {
		return "GaussianSplattingStream";
	}
	/**
	* When `_hostCompound` is set (i.e. this stream was created via {@link AddGaussianSplattingStreamPart}
	* to drive a reserved region of another compound mesh, rather than rendering itself), this instance is
	* disabled and never drawn — so it never runs its own depth-sort worker and the base class's readiness
	* check (which waits for one) would never pass. Report ready unconditionally in that case; the host
	* compound is the one actually rendering, and its own `isReady()` already covers real sort completion.
	* @param completeCheck defines if a complete check (including materials and lights) has to be done (false by default)
	* @returns true when ready
	*/
	isReady(completeCheck = false) {
		if (this._hostCompound) return true;
		return super.isReady(completeCheck);
	}
	/**
	* Hosted mode only: the compound part proxy this stream drives (world transform + visibility of the
	* reserved region), or null before the part has been reserved (or when running standalone).
	*/
	get streamingPartProxy() {
		return this._host?.proxy ?? null;
	}
	/**
	* Hosted mode only: resolves once the reserved part exists and its base layer has decoded (so the proxy's
	* bounds are real and the part is ready to be placed/framed), or rejects if streaming fails/disposes first.
	* Resolves immediately for a standalone stream. Used by {@link AddGaussianSplattingStreamPartAsync}.
	* @returns a promise that settles when the hosted part is ready to use
	*/
	async whenPartReadyAsync() {
		await (this._partReadyPromise ?? Promise.resolve());
	}
	/** Resolves the part-ready deferred (hosted mode); no-op if already settled or standalone. */
	_resolvePartReady() {
		if (this._partReadySettled) return;
		this._partReadySettled = true;
		this._partReadyResolve?.();
	}
	/**
	* Rejects the part-ready deferred (hosted mode); no-op if already settled or standalone.
	* @param message failure reason surfaced to the awaiter
	*/
	_rejectPartReady(message) {
		if (this._partReadySettled) return;
		this._partReadySettled = true;
		this._partReadyReject?.(new Error(message));
	}
	/**
	* Resolves once the scene is fully streamed and displayed for the current camera: a LOD re-evaluation has
	* run for the current point of view, every reachable LOD file has finished downloading and decoding (no
	* downloads, decodes, or queued work remain), and the depth sort for the resulting splats has been applied
	* and rendered. Intended for deterministic automated testing and screenshot/image comparison.
	*
	* Streaming and settling require rendered frames. If an external render loop is already running, this waits
	* on it passively; otherwise (e.g. when awaited inside an async `createScene` before the host starts its
	* render loop) it drives `scene.render()` itself until settled, so it never deadlocks.
	*
	* Note: the promise only resolves while the camera is still — if the camera keeps moving, the target LODs
	* (and the depth sort) keep changing and the stream never settles. Position the camera, then await this.
	* @param stableFrames number of consecutive settled frames to require before resolving (defaults to 3), so
	*   the final sorted frame is actually on screen
	* @returns a promise that resolves when loading and rendering are complete for the current view
	*/
	async whenSettledAsync(stableFrames = 3) {
		if (this._disposed) return;
		this._forceLodUpdate = true;
		const required = Math.max(1, stableFrames);
		const scene = this._scene;
		let stable = 0;
		const isSettled = () => {
			if (this._isLoadingIdle() && this._sinkIsDepthSortSettled) return ++stable >= required;
			stable = 0;
			return false;
		};
		if (scene.getEngine().activeRenderLoops.length > 0) {
			await new Promise((resolve) => {
				let observer = null;
				observer = scene.onAfterRenderObservable.add(() => {
					if (this._disposed || isSettled()) {
						if (observer) {
							scene.onAfterRenderObservable.remove(observer);
							observer = null;
						}
						resolve();
					}
				});
			});
			return;
		}
		const engine = scene.getEngine();
		const requestFrame = globalThis.requestAnimationFrame;
		while (!this._disposed) {
			engine.beginFrame();
			scene.render();
			engine.endFrame();
			if (isSettled()) return;
			await new Promise((resolve) => {
				if (typeof requestFrame === "function") requestFrame(() => resolve());
				else setTimeout(resolve, 16);
			});
		}
	}
	/**
	* Whether the base layer is ready and there is no streaming work in flight (nothing queued for decode, no
	* decode running, and no downloads pending).
	* @returns true when no loading work remains
	*/
	_isLoadingIdle() {
		return this._baseLayerReady && this._metadataReady && this._decodeQueue.length === 0 && this._loadingFiles.size === 0 && this._downloadManager.isIdle;
	}
	/**
	* Finest (most detailed) LOD level any node is allowed to render. `0` allows full detail (level 0);
	* `1` caps detail at the next-coarser level, and so on. Nodes already coarser than this cap (by
	* distance) are unaffected. Changes take effect in real time.
	*/
	get maxDetailLod() {
		return this._maxDetailLod;
	}
	set maxDetailLod(value) {
		const level = Math.max(0, Math.floor(value));
		if (this._maxDetailLod === level) return;
		this._maxDetailLod = level;
		this._forceLodUpdate = true;
	}
	/**
	* This stream's own budget-driven LOD cap in splats (see {@link IGaussianSplattingStreamOptions.splatBudget}).
	* `0` disables the budget (pure distance LOD). Setting it caps the rendered splat count, taking effect on the
	* next frame. When this stream is hosted in a compound whose own budget is set, that shared budget overrides
	* this value — read the actual runtime cap from {@link effectiveSplatBudget}, not this getter (which always
	* reports the configured own cap).
	* @experimental
	*/
	get splatBudget() {
		return this._splatBudget;
	}
	set splatBudget(value) {
		const budget = value > 0 ? Math.floor(value) : 0;
		if (budget === this._splatBudget) return;
		this._splatBudget = budget;
		this._forceLodUpdate = true;
	}
	/**
	* The splat cap actually in force this frame: a hosting compound's apportioned allocation when this stream is
	* coordinated, otherwise this stream's own {@link splatBudget}, clamped to what can be kept resident. `0` means
	* no cap (pure distance LOD). Unlike {@link splatBudget}, this reflects the compound override, so it is the value
	* to display or reason about at runtime.
	* @experimental
	*/
	get effectiveSplatBudget() {
		return this._effectiveSplatBudget();
	}
	/**
	* The resolved maximum number of splats kept resident in the work buffer. This combines
	* {@link IGaussianSplattingStreamOptions.maxResidentSplats} and {@link IGaussianSplattingStreamOptions.memoryBudgetMb},
	* taking the smaller positive limit and raising it to {@link minimumResidentSplats}. With neither limit set,
	* the complete source size is retained when known; otherwise a bounded device-tiered default is used.
	* The fixed capacity is capped at the device texture limit. `0` means initial capacity has not been resolved.
	* @experimental
	*/
	get residentSplatBudget() {
		return this._residentBudget;
	}
	/**
	* Minimum fixed work-buffer capacity required for the complete coarse representation: one invisible padding
	* splat, the included environment, and every unique whole coarse source file. It is `0` until the required
	* coarse metadata has resolved. Initial residency options below this value are raised to it.
	* @experimental
	*/
	get minimumResidentSplats() {
		return this._minimumResidentSplats;
	}
	/**
	* The total number of splats represented by valid level-0 leaf entries. This remains pending while source
	* metadata is loading and is unavailable when no applicable level-0 entries exist or required metadata fails.
	* @experimental
	*/
	get lod0SplatCount() {
		return this._lod0SplatCount;
	}
	/**
	* The source interval represented by a residency page allocation.
	* @param fileId allocation ID as used for LOD entries (a source file index or a page ID)
	* @returns the page's source interval, or null when the ID is a whole source file or range residency is off
	* @experimental
	*/
	getSourceRange(fileId) {
		return this._residencyPages.get(fileId) ?? null;
	}
	/**
	* Whether a residency page loads from its own split pack, see {@link IGaussianSplattingStreamOptions.rangePack}.
	* @param fileId allocation ID
	* @returns true when the page downloads only its own textures
	* @experimental
	*/
	isSplitPage(fileId) {
		return this._splitPacks.has(fileId);
	}
	/**
	* Cancels in-flight residency page loads, e.g. pages that lost priority. Only pages currently loading are affected,
	* queued pages are untouched. A split page's own downloads are aborted. A shared source download is aborted only
	* when no other non-cancelled, non-split loading page of that source and no entry of `keepSources` still needs it.
	* Cancelled pages that are still referenced by a node are re-queued at the end of the decode queue.
	* @param files allocation IDs to cancel; whole-file IDs and IDs that are not loading are ignored
	* @param keepSources source file indices whose download must be kept (e.g. needed by queued pages), defaults to none
	* @experimental
	*/
	cancelRangeLoads(files, keepSources = []) {
		const sources = /* @__PURE__ */ new Set();
		for (const file of files) {
			const source = this._residencyPages.get(file);
			if (!source || !this._loadingFiles.has(file)) continue;
			this._cancelledDecodes.add(file);
			if (this._splitPacks.has(file)) this._downloadManager.cancelGroup(file);
			else sources.add(source.file);
		}
		if (sources.size === 0) return;
		for (const keep of keepSources) sources.delete(keep);
		for (const loading of this._loadingFiles) {
			if (this._cancelledDecodes.has(loading) || this._splitPacks.has(loading)) continue;
			const source = this._residencyPages.get(loading);
			if (source) sources.delete(source.file);
		}
		for (const source of sources) this._downloadManager.cancelGroup(source);
	}
	/**
	* Range residency counters for diagnostics. A new object is created on each call, so avoid reading it every frame.
	* @experimental
	*/
	get rangeResidencyStats() {
		return {
			enabled: this._streamOptions.rangeResidency === true,
			pages: this._residencyPages.size,
			sourcePackLoads: this._rangeSourcePackLoads,
			sourcePackReuses: this._rangeSourcePackReuses,
			splitPackLoads: this._rangeSplitPackLoads,
			cachedSourceSplats: this._rangeSourcePack?.pack.splatCount ?? 0
		};
	}
	/**
	* Resolves the raw {@link splatBudget} option to a concrete cap: `undefined` ⇒ 0 (disabled), `"auto"` ⇒ a
	* device-tiered default, a positive number ⇒ itself (floored).
	* @param option the raw option value
	* @returns the resolved splat cap (0 = disabled)
	*/
	_resolveSplatBudget(option) {
		if (option === void 0) return 0;
		if (option === "auto") return this._computeDefaultSplatBudget();
		return option > 0 ? Math.floor(option) : 0;
	}
	/**
	* Device-tiered default splat budget for {@link splatBudget} `"auto"`: desktop 2.5M, iOS 1.5M, other mobile
	* (incl. Android/XR) 1M. XR is folded into the mobile tier (no reliable at-construction detection).
	* @returns the default splat cap for this device
	*/
	_computeDefaultSplatBudget() {
		if (!!!this._scene.getEngine().hostInformation?.isMobile) return 25e5;
		if (typeof navigator !== "undefined" && navigator.userAgent && /iPad|iPhone|iPod/.test(navigator.userAgent)) return 15e5;
		return 1e6;
	}
	/**
	* The splat budget this stream converges against this frame: the compound's apportioned allocation when hosted
	* and coordinated, else this stream's own resolved budget. Clamped to the resident budget so the stream never
	* targets more splats than can be kept resident. `0` means the budget is disabled.
	* @returns the effective splat cap (0 = disabled)
	*/
	_effectiveSplatBudget() {
		if (this._hostBudgetAllocation !== null) {
			const alloc = Math.max(1, this._hostBudgetAllocation);
			return this._residentBudget > 0 ? Math.min(alloc, this._residentBudget) : alloc;
		}
		if (this._splatBudget <= 0) return 0;
		return this._residentBudget > 0 ? Math.min(this._splatBudget, this._residentBudget) : this._splatBudget;
	}
	/**
	* Whether budget-driven LOD is active this frame.
	* @returns true when a positive effective budget is in force
	*/
	_splatBudgetEnabled() {
		return this._effectiveSplatBudget() > 0;
	}
	/**
	* {@link IGaussianSplattingLodBudgetParticipant}: the splats this stream would render at full (distance-optimal)
	* detail — its demand on a host compound's shared budget. Computed from the current per-node distance-optimal
	* levels (no pixel threshold), so it does not depend on the allocation it is helping to compute.
	* @returns the full-detail rendered splat count (0 before the base layer is ready)
	*/
	getBudgetDemand() {
		if (!this._baseLayerReady) return 0;
		let sum = this._environmentSplatCount();
		for (const node of this._leafNodes) {
			const desired = node.optimalLod ?? node.baseLod;
			sum += this._countAtLevel(node, this._cappedLevelForNode(node, desired));
		}
		return sum;
	}
	/**
	* {@link IGaussianSplattingLodBudgetParticipant}: sets the compound's apportioned share of the shared budget.
	* `null` releases coordination (revert to this stream's own {@link splatBudget}); a number (incl. 0, meaning
	* "coordinated at the coarsest level") drives the pixel-threshold convergence. Any change to the (already integer)
	* allocation forces a next-frame re-eval: a decrease may put the current selection over the new cap, and even a
	* small increase can unlock a finer level that a stationary camera would otherwise never re-evaluate to. The
	* apportioned demand is allocation-independent, so this settles in one step and does not churn frame to frame.
	* @param splats the apportioned allocation, or null to release coordination
	*/
	setBudgetAllocation(splats) {
		if (splats === null) {
			if (this._hostBudgetAllocation !== null) {
				this._hostBudgetAllocation = null;
				this._forceLodUpdate = true;
			}
			return;
		}
		const prev = this._hostBudgetAllocation;
		this._hostBudgetAllocation = splats;
		if (prev === null || splats !== prev) this._forceLodUpdate = true;
	}
	/**
	* Coarsest LOD level index in the scene (number of LOD levels minus one). Useful as the upper bound
	* for {@link maxDetailLod}.
	*/
	get maxLodLevel() {
		return Math.max(0, this._metadata.lodLevels - 1);
	}
	/**
	* When true (default), nodes whose bounding box is outside the camera frustum are biased to the coarsest
	* LOD instead of being hidden. They stay in the sort/render set (their off-screen splats are clipped), so
	* turning the camera toward them shows low detail immediately with no invisible frames, then refines.
	* Changes take effect in real time.
	*/
	get frustumCulling() {
		return this._frustumCulling;
	}
	set frustumCulling(value) {
		if (this._frustumCulling === value) return;
		this._frustumCulling = value;
		this._forceLodUpdate = true;
	}
	/**
	* When true, renders a wireframe box per LOD node, colored by the LOD level selected by {@link debugLodSource}.
	*/
	get debugDisplay() {
		return this._debugDisplay;
	}
	set debugDisplay(value) {
		if (this._debugDisplay === value) return;
		this._debugDisplay = value;
		if (value) this._refreshDebugDisplay();
		else this._clearDebugDisplay();
	}
	/**
	* Selects which LOD value drives the debug wireframe colors: the distance-based `"optimal"` LOD
	* (default, recomputed as the camera moves) or the `"current"` streamed/rendered LOD.
	*/
	get debugLodSource() {
		return this._debugLodSource;
	}
	set debugLodSource(value) {
		if (this._debugLodSource === value) return;
		this._debugLodSource = value;
		if (this._debugDisplay) this._refreshDebugDisplay();
	}
	dispose(doNotRecurse) {
		if (this._disposed) return;
		this._disposed = true;
		this._rejectPartReady("GaussianSplattingStream: disposed before the part was ready.");
		this._unsubBeforeRebuild?.();
		this._unsubAfterRebuild?.();
		this._unsubBeforeRebuild = null;
		this._unsubAfterRebuild = null;
		this._hostUnsubRemove?.();
		this._hostUnsubDispose?.();
		this._hostUnsubRemove = null;
		this._hostUnsubDispose = null;
		if (this._hostCompound && !this._hostCompound.isDisposed()) this._hostCompound.unregisterLodBudgetParticipant(this);
		if (this._host && this._hostCompound && !this._partReleasedByHost && !this._hostCompound.isDisposed()) this._hostCompound.removePart(this._host.partIndex);
		this._host = null;
		if (this._lodObserver) {
			this._scene.onBeforeRenderObservable.remove(this._lodObserver);
			this._lodObserver = null;
		}
		this._clearDebugDisplay();
		this._downloadManager.dispose();
		this._disposeRangeSourcePack();
		this._splitPacks.clear();
		this._residencyPages.clear();
		this._residency?.dispose();
		this._residency = null;
		this._workBuffer?.dispose();
		this._workBuffer = null;
		super.dispose(doNotRecurse);
	}
	/**
	* Disposes this stream and, when hosted, compacts the host once to reclaim its tombstoned region's reserved
	* rows. Used on a definitive load failure / empty result — a discrete, one-off reclaim, versus a bare
	* {@link dispose} that only tombstones so tearing down several parts doesn't rebuild the atlas repeatedly.
	*/
	_disposeAndReclaim() {
		const compound = this._hostCompound;
		const hadPart = !!this._host && !this._partReleasedByHost;
		this.dispose();
		if (hadPart && compound && !compound.isDisposed()) compound.compactAtlas();
	}
	/**
	* The world matrix that actually places this stream's splats, used to map the camera into the space the
	* node bounds live in (for LOD distance) and to build camera-local frusta (for frustum culling). Standalone:
	* this controller mesh carries the transform. Hosted: this controller is a hidden, unplaced node — the splats
	* are placed by the reserved part's proxy (SOG up-axis basis composed with the host's placement), so LOD and
	* culling MUST use the proxy's world matrix or they compute distances/frustum tests in the wrong space
	* (producing wrong per-chunk LODs, i.e. holes, whenever the host applies a non-identity transform).
	* @param force when true, forces a full world-matrix recompute (else uses the renderId/sync fast-path)
	* @returns the effective world matrix for LOD/culling
	*/
	_getEffectiveWorldMatrix(force) {
		if (this._host) return this._host.proxy.computeWorldMatrix(force);
		return this.computeWorldMatrix(force);
	}
	/**
	* The cameras the LOD should serve: `scene.activeCameras` when set (split-view / multi-view), else the single
	* `scene.activeCamera`. Mirrors the sort path's multi-camera handling.
	* @returns the non-null active cameras (may be empty)
	*/
	_getActiveLodCameras() {
		return (this._scene.activeCameras?.length ? this._scene.activeCameras : this._scene.activeCamera ? [this._scene.activeCamera] : []).filter((camera) => !!camera);
	}
	/**
	* Re-evaluates the optimal LOD for every node from the active cameras. Each node takes the finest level and the
	* largest projected pixel size any active camera demands (so every pane of a split view is served), and the
	* frustum bias uses the union of the frusta. Selection is view-direction-independent, so single- and multi-camera
	* rendering are consistent. The results are stored in each node's `optimalLod` / `pixelSize`.
	* @param camera when provided, evaluate against just this camera; otherwise use the active-camera set
	*/
	evaluateOptimalLods(camera = null) {
		const cameras = camera ? [camera] : this._getActiveLodCameras();
		if (cameras.length === 0 || this._leafNodes.length === 0) return;
		const maxLod = Math.max(0, this._metadata.lodLevels - 1);
		const base = this._lodBaseDistance;
		const mult = this._lodMultiplier;
		const behindPenalty = this._lodBehindPenalty;
		const rangeMin = this._lodRangeMin;
		const rangeMax = this._lodRangeMax;
		const budgetEnabled = this._splatBudgetEnabled();
		const renderHeight = this._scene.getEngine().getRenderHeight() || 1;
		const engine = this._scene.getEngine();
		this._getEffectiveWorldMatrix(false).invertToRef(TmpInvWorld);
		const camInfos = cameras.map((cam) => {
			const aspect = engine.getAspectRatio(cam) || 1;
			let tanHalfV = Math.tan(cam.fov * .5);
			if (cam.fovMode === Camera.FOVMODE_HORIZONTAL_FIXED) tanHalfV /= aspect;
			const tanHalfH = tanHalfV * aspect;
			const fovScale = Math.min(tanHalfV, tanHalfH) / RefTanHalfFov;
			const pixelHeight = renderHeight * (cam.viewport ? cam.viewport.height : 1);
			const localCamera = Vector3.TransformCoordinatesToRef(cam.globalPosition, TmpInvWorld, TmpLocalCamera);
			const info = {
				px: localCamera.x,
				py: localCamera.y,
				pz: localCamera.z,
				fwx: 0,
				fwy: 0,
				fwz: 0,
				fovScale,
				tanHalfV,
				pixelHeight
			};
			if (behindPenalty > 1) {
				cam.getDirectionToRef(LocalForwardAxis, TmpWorldForward);
				const localForward = Vector3.TransformNormalToRef(TmpWorldForward, TmpInvWorld, TmpLocalForward);
				localForward.normalize();
				info.fwx = localForward.x;
				info.fwy = localForward.y;
				info.fwz = localForward.z;
			}
			return info;
		});
		for (const node of this._leafNodes) {
			const mn = node.bound.min;
			const mx = node.bound.max;
			const cx = (mn[0] + mx[0]) * .5;
			const cy = (mn[1] + mx[1]) * .5;
			const cz = (mn[2] + mx[2]) * .5;
			const hx = mx[0] - mn[0];
			const hy = mx[1] - mn[1];
			const hz = mx[2] - mn[2];
			const radius = .5 * Math.sqrt(hx * hx + hy * hy + hz * hz);
			let optimalLod = Number.POSITIVE_INFINITY;
			let pixelSize = 0;
			for (const cam of camInfos) {
				const qx = cam.px < mn[0] ? mn[0] : cam.px > mx[0] ? mx[0] : cam.px;
				const qy = cam.py < mn[1] ? mn[1] : cam.py > mx[1] ? mx[1] : cam.py;
				const qz = cam.pz < mn[2] ? mn[2] : cam.pz > mx[2] ? mx[2] : cam.pz;
				const dx = qx - cam.px;
				const dy = qy - cam.py;
				const dz = qz - cam.pz;
				const actualDistance = Math.sqrt(dx * dx + dy * dy + dz * dz);
				let penalizedDistance = actualDistance;
				if (behindPenalty > 1 && actualDistance > .01) {
					const dotOverDistance = (cam.fwx * dx + cam.fwy * dy + cam.fwz * dz) / actualDistance;
					if (dotOverDistance < 0) penalizedDistance = actualDistance * (1 + -dotOverDistance * (behindPenalty - 1));
				}
				const fovAdjustedDistance = penalizedDistance * cam.fovScale;
				let lod;
				if (maxLod === 0 || fovAdjustedDistance < base) lod = 0;
				else {
					lod = maxLod;
					while (lod > 1 && fovAdjustedDistance < base * Math.pow(mult, lod - 1)) lod--;
				}
				if (lod < optimalLod) optimalLod = lod;
				if (budgetEnabled) {
					const rdx = cx - cam.px;
					const rdy = cy - cam.py;
					const rdz = cz - cam.pz;
					const centerDist = Math.sqrt(rdx * rdx + rdy * rdy + rdz * rdz);
					const pixels = radius * cam.pixelHeight / (Math.max(centerDist, 1e-4) * cam.tanHalfV);
					if (pixels > pixelSize) pixelSize = pixels;
				}
			}
			if (optimalLod < rangeMin) optimalLod = rangeMin;
			else if (optimalLod > rangeMax) optimalLod = rangeMax;
			if (this._frustumCulling && node.inFrustum === false) optimalLod = rangeMax;
			node.optimalLod = optimalLod;
			if (budgetEnabled) node.pixelSize = pixelSize;
		}
	}
	/**
	* The LOD level used to color a node's debug box, per {@link debugLodSource}.
	* @param node leaf node
	* @returns the displayed LOD level
	*/
	_displayedLodLevel(node) {
		if (this._debugLodSource === "optimal") return node.optimalLod ?? node.activeLod ?? 0;
		return node.activeLod ?? 0;
	}
	/**
	* Rebuilds the debug wireframe (evaluating the optimal LOD first when needed) and wires up the per-frame
	* recolor observer. The observer runs for both LOD sources: "optimal" colors track the camera, and
	* "current" colors track LOD levels as they stream in/out.
	*/
	_refreshDebugDisplay() {
		if (this._debugLodSource === "optimal") this.evaluateOptimalLods();
		this._buildDebugMesh();
		const needsObserver = this._debugDisplay;
		if (needsObserver && !this._debugObserver) this._debugObserver = this._scene.onBeforeRenderObservable.add(() => this._onDebugFrame());
		else if (!needsObserver && this._debugObserver) {
			this._scene.onBeforeRenderObservable.remove(this._debugObserver);
			this._debugObserver = null;
		}
	}
	/**
	* Per-frame debug update: recolors the existing wireframe in place whenever the displayed LOD levels
	* change. For the "optimal" source the optimal LOD is recomputed first (it tracks the camera); for the
	* "current" source the levels are driven by the streaming loop, so no recomputation is needed here. The
	* geometry is never rebuilt, which avoids the dispose/recreate flicker while the camera moves.
	*/
	_onDebugFrame() {
		if (this._debugLodSource === "optimal") this.evaluateOptimalLods();
		if (this._computeDebugSignature() !== this._debugSignature) this._updateDebugColors();
	}
	/**
	* Builds the LOD-node wireframe boxes once (one box per leaf node), colored by the displayed LOD level.
	* The color vertex buffer is created updatable so subsequent recolors can happen in place.
	*/
	_buildDebugMesh() {
		if (this._debugMesh) {
			this._debugMesh.dispose();
			this._debugMesh = null;
		}
		this._debugColorData = null;
		const lines = [];
		const colors = [];
		for (const node of this._leafNodes) {
			const color = GsLodDebugColors[this._displayedLodLevel(node) % GsLodDebugColors.length];
			const mn = node.bound.min;
			const mx = node.bound.max;
			const corners = [
				new Vector3(mn[0], mn[1], mn[2]),
				new Vector3(mx[0], mn[1], mn[2]),
				new Vector3(mx[0], mx[1], mn[2]),
				new Vector3(mn[0], mx[1], mn[2]),
				new Vector3(mn[0], mn[1], mx[2]),
				new Vector3(mx[0], mn[1], mx[2]),
				new Vector3(mx[0], mx[1], mx[2]),
				new Vector3(mn[0], mx[1], mx[2])
			];
			for (const edge of BoxEdges) {
				lines.push([corners[edge[0]], corners[edge[1]]]);
				colors.push([color, color]);
			}
		}
		this._debugSignature = this._computeDebugSignature();
		if (lines.length === 0) return;
		const mesh = CreateLineSystem(this.name + "_lodDebug", {
			lines,
			colors,
			updatable: true,
			useVertexAlpha: false
		}, this._scene);
		mesh.parent = this;
		mesh.isPickable = false;
		mesh.doNotSerialize = true;
		mesh.reservedDataStore = { hidden: true };
		this._debugMesh = mesh;
		this._debugColorData = new Float32Array(this._leafNodes.length * VerticesPerBox * 4);
	}
	/**
	* Recolors the existing wireframe in place from the current displayed LOD levels, without rebuilding geometry.
	*/
	_updateDebugColors() {
		if (!this._debugMesh || !this._debugColorData) return;
		const data = this._debugColorData;
		let offset = 0;
		for (const node of this._leafNodes) {
			const color = GsLodDebugColors[this._displayedLodLevel(node) % GsLodDebugColors.length];
			for (let v = 0; v < VerticesPerBox; v++) {
				data[offset++] = color.r;
				data[offset++] = color.g;
				data[offset++] = color.b;
				data[offset++] = color.a;
			}
		}
		this._debugMesh.updateVerticesData(VertexBuffer.ColorKind, data);
		this._debugSignature = this._computeDebugSignature();
	}
	/**
	* Computes a cheap 32-bit rolling hash of every leaf's displayed LOD level, used to detect when the
	* debug wireframe needs recoloring. Avoids per-frame string allocation in the render loop.
	* @returns a numeric signature of the current displayed LOD levels
	*/
	_computeDebugSignature() {
		let hash = 0;
		for (const node of this._leafNodes) hash = hash * 31 + this._displayedLodLevel(node) | 0;
		return hash;
	}
	/**
	* Disposes the LOD-node wireframe boxes and stops live debug updates.
	*/
	_clearDebugDisplay() {
		if (this._debugObserver) {
			this._scene.onBeforeRenderObservable.remove(this._debugObserver);
			this._debugObserver = null;
		}
		if (this._debugMesh) {
			this._debugMesh.dispose();
			this._debugMesh = null;
		}
		this._debugColorData = null;
		this._debugSignature = 0;
	}
	/**
	* Walks the LOD tree and records every leaf that carries renderable LOD entries, capturing the set of
	* available levels and the coarsest (base) level for each.
	* @param node current tree node
	*/
	_collectLodEntries(node) {
		if (node.children) {
			for (const child of node.children) this._collectLodEntries(child);
			return;
		}
		if (!node.lods) return;
		const bmin = node.bound?.min;
		const bmax = node.bound?.max;
		if (!bmin || !bmax || bmin.length < 3 || bmax.length < 3 || !bmin.every((v) => Number.isFinite(v)) || !bmax.every((v) => Number.isFinite(v))) return;
		const spanX = bmax[0] - bmin[0];
		const spanY = bmax[1] - bmin[1];
		const spanZ = bmax[2] - bmin[2];
		const diagonal = Math.sqrt(spanX * spanX + spanY * spanY + spanZ * spanZ);
		if (!Number.isFinite(diagonal) || diagonal <= 0) return;
		const declaredLevels = Math.floor(Number(this._metadata.lodLevels));
		const maxLevel = Number.isFinite(declaredLevels) && declaredLevels > 0 ? declaredLevels - 1 : 0;
		const levels = [];
		for (const key of Object.keys(node.lods)) {
			const level = Number(key);
			const entry = node.lods[key];
			const count = entry ? Math.floor(Number(entry.count)) : NaN;
			if (Number.isInteger(level) && String(level) === key && level >= 0 && level <= maxLevel && entry && Number.isFinite(count) && count > 0) {
				if (this._streamOptions.rangeResidency && (!Number.isSafeInteger(entry.file) || entry.file < 0 || entry.file >= this._metadata.filenames.length)) {
					Logger.Warn(`GaussianSplattingStream: invalid LOD file index ${entry.file}; skipping level ${level}.`);
					continue;
				}
				entry.count = count;
				levels.push(level);
			}
		}
		if (levels.length === 0) return;
		levels.sort((a, b) => a - b);
		const usable = [];
		let minCount = Infinity;
		for (const level of levels) {
			const count = node.lods[String(level)].count;
			if (count <= minCount) {
				usable.push(level);
				minCount = count;
			}
		}
		node.availableLevels = usable;
		node.baseLod = usable[usable.length - 1];
		node.activeLod = void 0;
		node.lodCooldown = 0;
		node.inFrustum = true;
		node.cullBounds = new BoundingInfo(Vector3.FromArray(bmin), Vector3.FromArray(bmax));
		this._leafNodes.push(node);
	}
	/**
	* Streams the scene. Large streams fetch only required coarse metadata before allocating and decoding the
	* complete coarse layer; finer metadata starts afterwards so it cannot occupy the download queue ahead of
	* visible geometry. Small streams and streams containing only coarse files retain an exact all-file capacity upper bound.
	*/
	async _streamAllAsync() {
		const fileIds = this._collectAllFileIds();
		const baseFileIds = this._collectBaseFileIds();
		this._baseFileIds.clear();
		for (const fileId of baseFileIds) this._baseFileIds.add(fileId);
		if (this._leafNodes.length > 0 && baseFileIds.length === 0) throw new Error("GaussianSplattingStream: no valid coarse source files were referenced.");
		const progressiveMetadata = fileIds.length > ProgressiveMetadataFileThreshold && baseFileIds.length < fileIds.length;
		if (progressiveMetadata && this._decodeSh) {
			this._streamShDegree = MaxSupportedShDegree;
			this._shTextureCount = MaxSupportedShTextureCount;
		}
		const initialFileIds = progressiveMetadata ? baseFileIds : fileIds;
		const envCount = await this._gatherCountsAsync(initialFileIds);
		if (this._disposed) return;
		for (const fileId of baseFileIds) {
			const count = this._fileCounts.get(fileId);
			if (!this._fileMeta.has(fileId) || count === void 0 || count <= 0) throw new Error(`GaussianSplattingStream: required coarse metadata for file ${fileId} is unavailable or invalid.`);
		}
		this._resolveMinimumResidentSplats(baseFileIds, envCount);
		if (!progressiveMetadata) {
			this._resolveLod0SplatCount();
			this._metadataReady = true;
		}
		let fullCapacity = null;
		if (!progressiveMetadata) {
			fullCapacity = 1 + envCount;
			for (const fileId of fileIds) {
				const count = this._fileCounts.get(fileId);
				if (count !== void 0 && count > 0) fullCapacity = GaussianSplattingStream._SafeAddCounts(fullCapacity, count, "stream capacity");
			}
		}
		if (this._minimumResidentSplats <= 1) throw new Error("GaussianSplattingStream: stream produced no splats.");
		let largestBaseFileCount = 0;
		for (const fileId of baseFileIds) largestBaseFileCount = Math.max(largestBaseFileCount, this._fileCounts.get(fileId));
		const capacity = this._resolveResidentBudget(fullCapacity, largestBaseFileCount);
		this._evictionEnabled = progressiveMetadata || fullCapacity !== null && capacity < fullCapacity;
		this._residency = new GaussianSplattingResidencyController(capacity, this._evictionCooldownFrames, (file) => this._onFileEvicted(file));
		this._residency.pin(PaddingFileId, 1);
		if (envCount > 0) {
			const envOffset = this._residency.allocate(EnvironmentFileId, envCount);
			if (envOffset !== null) this._environmentRange = {
				offset: envOffset,
				count: envCount
			};
			else {
				Logger.Warn("GaussianSplattingStream: environment does not fit the memory budget; skipping it.");
				this._environmentFiles = null;
			}
		}
		if (this._hostCompound) {
			const sogWorld = Matrix.Compose(new Vector3(1, -1, 1), Quaternion.RotationYawPitchRoll(0, -Math.PI / 2, 0), Vector3.ZeroReadOnly);
			const host = this._hostCompound.reserveStreamingPart(capacity, sogWorld, this.name + "_part", this._shTextureCount, this._streamShDegree, this._needsRotationScale);
			this._host = host;
			this._positionBase = host.base;
			this._hostCompound.registerLodBudgetParticipant(this);
			const compound = this._hostCompound;
			const removeObserver = compound.onPartRemovedObservable.add((removedIndex) => {
				if (!this._disposed && this._host && removedIndex === this._host.partIndex) {
					this._partReleasedByHost = true;
					this.dispose();
				}
			});
			this._hostUnsubRemove = () => compound.onPartRemovedObservable.remove(removeObserver);
			const shExternal = this._shTextureCount > 0 && host.shMrtAtlas ? {
				textureCount: this._shTextureCount,
				externalMrts: host.shMrtAtlas
			} : void 0;
			const rotExternal = this._needsRotationScale && host.rotMrtAtlas ? { externalMrt: host.rotMrtAtlas } : void 0;
			this._workBuffer = new GaussianSplattingWorkBuffer(this._scene, host.capacity, {
				mrt: host.mrtAtlas,
				width: host.atlasWidth,
				baseOffset: host.base
			}, shExternal, rotExternal);
			this._readbackCandidate = this._workBuffer.supportsAsyncCentersReadback;
			this._splatPositions = host.splatPositions;
			this._vertexCount = capacity;
			const wb = this._workBuffer;
			this._unsubBeforeRebuild = host.onBeforeAtlasRebuild(() => {
				wb.backupRegion();
				this._positionSnapshot = this._splatPositions ? this._splatPositions.slice(this._positionBase * 4, (this._positionBase + this._vertexCount) * 4) : null;
			});
			this._unsubAfterRebuild = host.onAfterAtlasRebuild(() => {
				if (host.mrtAtlas) wb.rebindAtlas(host.mrtAtlas);
				wb.rebindShAtlas(host.shMrtAtlas);
				wb.rebindRotAtlas(host.rotMrtAtlas);
				this._positionBase = host.base;
				wb.setBaseOffset(host.base);
				wb.restoreRegion();
				this._splatPositions = host.splatPositions;
				if (this._positionSnapshot && this._splatPositions) {
					this._splatPositions.set(this._positionSnapshot, this._positionBase * 4);
					this._positionSnapshot = null;
				}
			});
			host.setActiveRanges([]);
		} else {
			const sh = this._shTextureCount > 0 ? { textureCount: this._shTextureCount } : void 0;
			const rot = this._needsRotationScale ? {} : void 0;
			this._workBuffer = new GaussianSplattingWorkBuffer(this._scene, capacity, void 0, sh, rot);
			this._readbackCandidate = this._workBuffer.supportsAsyncCentersReadback;
			const splatPositions = new Float32Array(capacity * 4);
			const textures = this._workBuffer.textures;
			const shTextures = sh ? this._workBuffer.shTextures : void 0;
			const rotTextures = rot ? this._workBuffer.rotationTextures : void 0;
			this._setExternalWorkBuffer(textures[0], textures[1], textures[2], textures[3], splatPositions, capacity, shTextures, this._streamShDegree, rotTextures);
			this.setSplatIndexRanges([]);
			this.setEnabled(true);
		}
		if (this._host && this._workBuffer) {
			await this._waitForCanBackupAsync(this._workBuffer);
			if (this._disposed) return;
		}
		if (this._environmentRange && this._environmentFiles) await this._decodeEnvironmentAsync();
		this._environmentFiles = null;
		for (const fileId of baseFileIds) {
			if (this._disposed) return;
			if (!await this._decodeFileAsync(fileId)) throw new Error(`GaussianSplattingStream: required coarse file ${fileId} failed to decode.`);
		}
		if (this._disposed) return;
		for (const node of this._leafNodes) if (node.activeLod !== node.baseLod || node.activeFile === void 0) throw new Error("GaussianSplattingStream: the complete coarse layer could not be activated.");
		this._baseLayerReady = true;
		this._resolvePartReady();
		if (progressiveMetadata) {
			const fineFileIds = fileIds.filter((fileId) => !this._baseFileIds.has(fileId));
			await this._gatherCountsAsync(fineFileIds, false);
			this._resolveLod0SplatCount();
			this._metadataReady = true;
			if (this._disposed) return;
		}
		if (!this._lodObserver) this._lodObserver = this._scene.onBeforeRenderObservable.add(() => this._onLodFrame());
	}
	/**
	* Waits (up to a frame cap) until the work buffer's backup/restore copy shaders are compiled, so a later
	* grow/compaction can preserve this hosted region (see {@link GaussianSplattingWorkBuffer.backupRegion}).
	* Polls per rendered frame: shader readiness here depends on the render loop (and the shared atlas can be
	* rebuilt concurrently), so this stays synchronized with the render-driven decode and always makes progress.
	* On timeout it proceeds best-effort — a subsequent grow/compaction then warns rather than blocking decode.
	* @param wb the hosted work buffer to wait on
	*/
	async _waitForCanBackupAsync(wb) {
		for (let frame = 0; frame < 600 && !this._disposed; frame++) {
			if (wb.canBackup) return;
			await new Promise((resolve) => this._scene.onBeforeRenderObservable.addOnce(() => resolve()));
		}
		if (!this._disposed && !wb.canBackup) Logger.Warn("GaussianSplattingStream: backup/restore copy shaders did not compile in time; a grow/compaction before they are ready may drop streamed data.");
	}
	/**
	* Resolves the fixed initial work-buffer capacity. Explicit count/MB limits are combined by taking the smaller
	* and then raised to the complete coarse minimum. Without an explicit limit, a known complete source retains
	* legacy full residency. When finer metadata is deferred and the complete size is unknown, the device-tiered
	* memory estimate is given at least one largest-coarse-file of headroom so one replacement file can refine
	* while all coarse fallback files remain pinned.
	* @param fullCapacity exact complete source capacity, or null when unavailable
	* @param largestBaseFileCount largest whole coarse source file, used as modest replacement headroom
	* @returns the fixed initial work-buffer capacity
	*/
	_resolveResidentBudget(fullCapacity = null, largestBaseFileCount = 0) {
		const hasExplicitLimit = this._maxResidentSplats > 0 || this._memoryBudgetMb > 0;
		let budget = this._maxResidentSplats > 0 ? this._maxResidentSplats : Number.POSITIVE_INFINITY;
		const bytesPerSplat = this._bytesPerResidentSplat();
		if (this._memoryBudgetMb > 0) {
			const fromMB = Math.floor(this._memoryBudgetMb * 1024 * 1024 / bytesPerSplat);
			budget = Math.min(budget, fromMB);
		}
		if (!hasExplicitLimit && fullCapacity !== null) budget = fullCapacity;
		else if (!hasExplicitLimit) {
			const automaticMb = this._scene.getEngine().hostInformation?.isMobile ? MobileAutomaticResidentMemoryMb : DesktopAutomaticResidentMemoryMb;
			const automaticCount = Math.floor(automaticMb * 1024 * 1024 / bytesPerSplat);
			const refinementHeadroom = Math.max(0, Math.floor(largestBaseFileCount));
			const coarseWithHeadroom = GaussianSplattingStream._SafeAddCounts(this._minimumResidentSplats, refinementHeadroom, "automatic resident capacity");
			budget = Math.max(automaticCount, coarseWithHeadroom);
		} else if (budget < this._minimumResidentSplats) Logger.Warn(`GaussianSplattingStream: the requested initial residency (${budget} splats) is below the complete coarse minimum (${this._minimumResidentSplats}); using the minimum.`);
		budget = Math.max(this._minimumResidentSplats, Math.floor(budget));
		if (fullCapacity !== null) budget = Math.min(budget, fullCapacity);
		if (fullCapacity !== null || this._minimumResidentSplats > 0) {
			const maxTextureSize = Math.floor(this._scene.getEngine().getCaps().maxTextureSize);
			const maxCapacity = maxTextureSize * maxTextureSize;
			if (!Number.isSafeInteger(maxCapacity) || this._minimumResidentSplats > maxCapacity) throw new Error(`GaussianSplattingStream: minimum resident splat count ${this._minimumResidentSplats} exceeds the device texture capacity ${maxCapacity}.`);
			if (budget > maxCapacity) budget = maxCapacity;
			if (budget < this._minimumResidentSplats) throw new Error(`GaussianSplattingStream: minimum resident splat count ${this._minimumResidentSplats} exceeds the device texture capacity ${maxCapacity}.`);
		}
		if (!Number.isSafeInteger(budget) || budget < this._minimumResidentSplats || budget < 1) throw new Error("GaussianSplattingStream: resolved resident capacity is invalid.");
		this._residentBudget = budget;
		return budget;
	}
	/**
	* Returns the estimated combined GPU/CPU bytes occupied by one resident splat.
	* @returns estimated bytes per resident splat
	*/
	_bytesPerResidentSplat() {
		const rotBytes = this._scene.getEngine().getCaps().textureHalfFloatRender ? 24 : 48;
		return BytesPerResidentSplat + this._shTextureCount * 16 + (this._needsRotationScale ? rotBytes : 0);
	}
	/**
	* Collects sorted allocation IDs referenced by leaf LODs: source file IDs before range remapping, and
	* source file or residency page IDs afterwards.
	* @returns sorted unique allocation IDs
	*/
	_collectAllFileIds() {
		const ids = /* @__PURE__ */ new Set();
		for (const node of this._leafNodes) for (const level of node.availableLevels) {
			const entry = node.lods[String(level)];
			if (entry) ids.add(entry.file);
		}
		return Array.from(ids).sort((a, b) => a - b);
	}
	/**
	* Collects unique whole source files required by the coarsest entry of every valid leaf.
	* @returns sorted unique coarse file indices
	*/
	_collectBaseFileIds() {
		const ids = /* @__PURE__ */ new Set();
		for (const node of this._leafNodes) {
			const entry = node.lods?.[String(node.baseLod)];
			if (entry) ids.add(entry.file);
		}
		return Array.from(ids).sort((a, b) => a - b);
	}
	/**
	* Resolves the immutable minimum initial capacity from padding, environment, and unique whole coarse files.
	* @param baseFileIds unique coarse source file indices
	* @param environmentCount included environment splat count
	*/
	_resolveMinimumResidentSplats(baseFileIds, environmentCount) {
		let minimum = GaussianSplattingStream._SafeAddCounts(1, Math.max(0, Math.floor(environmentCount)), "minimum resident splats");
		for (const fileId of baseFileIds) {
			const count = this._fileCounts.get(fileId);
			if (count === void 0 || !Number.isSafeInteger(count) || count <= 0) throw new Error(`GaussianSplattingStream: required coarse metadata for file ${fileId} is unavailable or invalid.`);
			minimum = GaussianSplattingStream._SafeAddCounts(minimum, count, "minimum resident splats");
		}
		this._minimumResidentSplats = minimum;
	}
	/**
	* Settles the level-0 diagnostic from normalized renderable leaf entries after their source metadata resolves.
	* A file may back several leaf ranges, so its source count is deliberately not used in the total.
	*/
	_resolveLod0SplatCount() {
		let total = 0;
		let hasLod0Entry = false;
		for (const node of this._leafNodes) {
			if (node.availableLevels?.[0] !== 0) continue;
			const entry = node.lods?.["0"];
			if (!entry) {
				this._lod0SplatCount = Object.freeze({ status: "unavailable" });
				return;
			}
			hasLod0Entry = true;
			if (!this._fileCounts.has(entry.file) || !this._fileMeta.has(entry.file)) {
				this._lod0SplatCount = Object.freeze({ status: "unavailable" });
				return;
			}
			total += entry.count;
			if (!Number.isSafeInteger(total)) {
				this._lod0SplatCount = Object.freeze({ status: "unavailable" });
				return;
			}
		}
		this._lod0SplatCount = hasLod0Entry ? Object.freeze({
			status: "available",
			count: total
		}) : Object.freeze({ status: "unavailable" });
	}
	/**
	* Fetches the environment bundle and the supplied referenced files' metadata to learn splat counts, caching
	* each file's parsed metadata for the later on-demand decode. File metadata fetches run in parallel.
	* @param fileIds file indices to fetch metadata for
	* @param includeEnvironment whether to fetch the optional environment bundle in this phase
	* @returns the environment splat count (0 when there is no environment)
	*/
	async _gatherCountsAsync(fileIds, includeEnvironment = true) {
		let envCount = 0;
		let maxShDegree = 0;
		let maxCoeffs = 0;
		const foldSh = (data) => {
			const info = GaussianSplattingStream._GetShInfo(data);
			if (info.degree > maxShDegree) maxShDegree = info.degree;
			if (info.coeffs > maxCoeffs) maxCoeffs = info.coeffs;
		};
		if (includeEnvironment && this._metadata.environment) try {
			const url = this._rootUrl + this._metadata.environment;
			const buffer = await this._downloadManager.loadFileAsync(url);
			const files = await this._unzipAsync(new Uint8Array(buffer));
			const metaBytes = files.get("meta.json");
			if (metaBytes) {
				const meta = JSON.parse(new TextDecoder().decode(metaBytes));
				envCount = GaussianSplattingStream._GetSplatCount(meta);
				foldSh(meta);
				this._environmentFiles = files;
			}
		} catch (e) {
			Logger.Warn("GaussianSplattingStream: failed to load environment: " + (e?.message ?? e));
		}
		await Promise.all(fileIds.map(async (fileId) => {
			const relativePath = this._metadata.filenames[fileId];
			if (!relativePath) {
				Logger.Warn(`GaussianSplattingStream: missing filename for file index ${fileId}.`);
				return;
			}
			try {
				const metaUrl = this._rootUrl + relativePath;
				const subRootUrl = metaUrl.substring(0, metaUrl.lastIndexOf("/") + 1);
				const metaBuffer = await this._downloadManager.loadFileAsync(metaUrl);
				const sogData = JSON.parse(new TextDecoder().decode(new Uint8Array(metaBuffer)));
				this._fileCounts.set(fileId, GaussianSplattingStream._GetSplatCount(sogData));
				this._fileMeta.set(fileId, {
					sogData,
					subRootUrl
				});
			} catch (e) {
				Logger.Warn(`GaussianSplattingStream: failed to load metadata for ${relativePath}: ${e?.message ?? e}`);
			}
		}));
		for (const { sogData } of this._fileMeta.values()) foldSh(sogData);
		if (this._decodeSh && maxShDegree > 0 && maxCoeffs > 0) {
			this._streamShDegree = Math.max(this._streamShDegree, maxShDegree);
			this._shTextureCount = Math.max(this._shTextureCount, Math.ceil(maxCoeffs * 3 / 16));
		}
		if (this._streamOptions.rangeResidency) this._initializeResidencyPages(fileIds);
		return envCount;
	}
	/**
	* Splits the gathered source files into residency pages sized to the LOD leaf intervals they serve, and rewrites
	* those leaf entries to point at the pages. Pinned coarse files, files without metadata and files with invalid
	* intervals stay whole.
	* @param fileIds source file indices whose metadata was just gathered
	*/
	_initializeResidencyPages(fileIds) {
		const sources = new Set(fileIds);
		const entries = [];
		for (const node of this._leafNodes) for (const level of node.availableLevels) {
			const entry = node.lods[String(level)];
			if (sources.has(entry.file)) entries.push(entry);
		}
		const { pages, invalidFiles } = BuildSplatResidencyPages(entries, this._fileCounts, this._baseFileIds, this._metadata.filenames.length, this._nextPageId);
		for (const file of invalidFiles) Logger.Warn(`GaussianSplattingStream: invalid LOD interval in file ${file}; keeping it as one resident file.`);
		for (const page of pages) {
			const meta = this._fileMeta.get(page.source.file);
			this._fileMeta.set(page.id, meta);
			this._fileCounts.set(page.id, page.source.count);
			const source = Object.freeze({ ...page.source });
			this._residencyPages.set(page.id, source);
			const split = this._resolveSplitPack(page.id, source, meta.sogData);
			if (split) this._splitPacks.set(page.id, split);
			for (const entry of page.entries) {
				entry.file = page.id;
				entry.offset -= page.source.offset;
			}
		}
		this._nextPageId += pages.length;
		if (pages.length) this._forceLodUpdate = true;
	}
	/**
	* Asks the {@link IGaussianSplattingStreamOptions.rangePack} resolver for the split pack of one page.
	* @param pageId page allocation ID
	* @param source the page's source interval
	* @param sourceData SOG metadata of the page's source file
	* @returns the split pack, or null when the page decodes from its source pack
	*/
	_resolveSplitPack(pageId, source, sourceData) {
		const resolve = this._streamOptions.rangePack;
		if (!resolve) return null;
		try {
			const split = resolve(source, sourceData);
			if (!split) return null;
			if (GaussianSplattingStream._GetSplatCount(split.sogData) !== source.count) {
				Logger.Warn(`GaussianSplattingStream: split pack for page ${pageId} does not hold ${source.count} splats; using the source pack.`);
				return null;
			}
			return split;
		} catch (e) {
			Logger.Warn(`GaussianSplattingStream: rangePack failed for page ${pageId}: ${e?.message ?? e}; using the source pack.`);
			return null;
		}
	}
	/**
	* Downloads every image of a pack through the download manager, then creates its textures. The cancellable
	* network phase completes before any GPU texture exists, so a cancelled or failed download cannot leave textures
	* allocated by sibling image promises behind.
	* @param meta SOG metadata and image URL prefix of the pack
	* @param groupId download group, so the downloads can be cancelled together
	* @returns the texture pack, or null when the stream was disposed meanwhile
	*/
	async _loadPrefetchedPackAsync(meta, groupId) {
		const data = meta.sogData;
		const names = /* @__PURE__ */ new Set([
			...data.means?.files ?? [],
			...data.scales?.files ?? [],
			...data.quats?.files ?? [],
			...data.sh0?.files ?? [],
			...data.shN?.files ?? []
		]);
		const files = /* @__PURE__ */ new Map();
		await Promise.all(Array.from(names, async (name) => {
			files.set(name, new Uint8Array(await this._downloadManager.loadFileAsync(meta.subRootUrl + name, groupId)));
		}));
		if (this._disposed) return null;
		files.set("meta.json", new TextEncoder().encode(JSON.stringify(data)));
		const pack = (await ParseSogMetaAsTextures(files, "", this._scene, !this._useGpuPositionReadback)).sogTextures;
		if (!pack) return null;
		if (this._disposed) {
			GaussianSplattingStream._DisposePack(pack);
			return null;
		}
		return pack;
	}
	/**
	* Returns the cached source pack of a file, loading it (and dropping any other cached source pack) when needed.
	* @param file source file index
	* @param meta SOG metadata and image URL prefix of the source file
	* @returns the shared source pack, which the caller must not dispose
	*/
	async _getRangeSourcePackAsync(file, meta) {
		if (this._rangeSourcePack?.file === file) {
			this._rangeSourcePackReuses++;
			return this._rangeSourcePack.pack;
		}
		this._disposeRangeSourcePack();
		const pack = await this._loadPrefetchedPackAsync(meta, file);
		if (!pack) return null;
		if (this._disposed) {
			GaussianSplattingStream._DisposePack(pack);
			return null;
		}
		this._rangeSourcePackLoads++;
		this._rangeSourcePack = {
			file,
			pack
		};
		return pack;
	}
	_disposeRangeSourcePack() {
		if (this._rangeSourcePack) {
			GaussianSplattingStream._DisposePack(this._rangeSourcePack.pack);
			this._rangeSourcePack = null;
		}
	}
	/**
	* Copies the parts of the LOD metadata a stream mutates (tree nodes and LOD entries), so a range-residency stream
	* can rewrite entries without affecting the caller's object or another stream built from it.
	* @param metadata caller metadata
	* @returns metadata sharing every field except a freshly copied tree
	*/
	static _CloneLodMetadata(metadata) {
		return {
			...metadata,
			tree: GaussianSplattingStream._CloneLodNode(metadata.tree)
		};
	}
	static _CloneLodNode(node) {
		const copy = {};
		if (node.bound) copy.bound = {
			min: Array.isArray(node.bound.min) ? node.bound.min.slice() : node.bound.min,
			max: Array.isArray(node.bound.max) ? node.bound.max.slice() : node.bound.max
		};
		if (Array.isArray(node.children)) copy.children = node.children.map((child) => GaussianSplattingStream._CloneLodNode(child));
		if (node.lods) {
			copy.lods = {};
			for (const key of Object.keys(node.lods)) {
				const entry = node.lods[key];
				copy.lods[key] = entry && typeof entry === "object" ? { ...entry } : entry;
			}
		}
		return copy;
	}
	/**
	* Queues a file for on-demand decode if it isn't already decoded, in flight, or already queued.
	* @param fileId file index to decode
	*/
	_enqueueDecode(fileId) {
		if (this._decodedFiles.has(fileId) || this._loadingFiles.has(fileId) || !this._fileMeta.has(fileId)) return;
		if (this._decodeQueue.indexOf(fileId) === -1) this._decodeQueue.push(fileId);
	}
	/**
	* Starts up to {@link _maxDecodesPerFrame} queued decodes for this frame. Decodes run asynchronously
	* and promote any waiting nodes once they complete.
	*/
	_pumpDecodeQueue() {
		let started = 0;
		while (this._decodeQueue.length > 0 && started < this._maxDecodesPerFrame) {
			const fileId = this._decodeQueue.shift();
			if (this._decodedFiles.has(fileId) || this._loadingFiles.has(fileId)) continue;
			started++;
			this._decodeFileAsync(fileId).catch((e) => {
				Logger.Warn("GaussianSplattingStream: decode failed: " + (e?.message ?? e));
			});
		}
	}
	/**
	* Writes a decoded splat range's positions into the shared buffer, expands the bounds, and incrementally
	* patches the sort worker.
	* @param positions stride-4 positions for the range
	* @param base first splat index of the range in the work buffer
	* @param count number of splats in the range
	*/
	_applyPositions(positions, base, count) {
		this._splatPositions.set(positions, (this._positionBase + base) * 4);
		this._updateBounds(positions, count);
		this._sinkPostPositionsRange(base, count);
	}
	/**
	* Sets the active source ranges (local to the stream's buffer) on the render sink.
	* @param localRanges active ranges in the stream's local index space
	*/
	_sinkSetActiveRanges(localRanges) {
		if (this._host) this._host.setActiveRanges(localRanges);
		else this.setSplatIndexRanges(localRanges);
	}
	/**
	* Patches a decoded position range (local offset) into the render sink's sort worker.
	* @param base first splat index of the range, local to the stream's buffer
	* @param count number of splats in the range
	*/
	_sinkPostPositionsRange(base, count) {
		if (this._host) this._host.postPositionsRange(base, count);
		else this._postWorkerPositionsRange(base, count);
	}
	/** Re-posts the full position/part set to the render sink's worker (after a relayout moved the region). */
	_sinkNotifyDataChanged() {
		if (this._host) this._host.notifyDataChanged();
		else this._notifyWorkerNewData();
	}
	/** Whether the render sink's depth sort is settled. */
	get _sinkIsDepthSortSettled() {
		return this._host ? this._host.isDepthSortSettled : this._isDepthSortSettled;
	}
	/**
	* One-time validation of GPU position readback: reads a sample of the just-decoded range back from the work
	* buffer and compares it to the CPU-decoded positions. Enables {@link _useGpuPositionReadback} only on an
	* exact (within float tolerance) match, so an unsupported or incorrect readback (e.g. a backend without the
	* required texture usage, or an orientation mismatch) safely keeps the CPU decode path.
	* @param base first splat index of the validated range
	* @param count number of splats in the range
	* @param cpuPositions the CPU-decoded stride-4 positions for the range (ground truth)
	*/
	async _probeReadbackAsync(base, count, cpuPositions) {
		this._readbackProbed = true;
		if (!this._workBuffer) return;
		const sampleCount = Math.min(count, 1024);
		let ok = false;
		try {
			const gpu = await this._workBuffer.readCentersRangeAsync(base, sampleCount);
			if (this._disposed) return;
			if (gpu && gpu.length >= sampleCount * 4) {
				ok = true;
				for (let i = 0; i < sampleCount && ok; i++) for (let j = 0; j < 3; j++) {
					const a = gpu[i * 4 + j];
					const b = cpuPositions[i * 4 + j];
					if (Math.abs(a - b) > .01 * (1 + Math.abs(b))) {
						ok = false;
						break;
					}
				}
			}
		} catch {
			ok = false;
		}
		this._useGpuPositionReadback = ok;
		Logger.Log(ok ? "GaussianSplattingStream: GPU position readback validated; streamed LOD positions are read back from the GPU." : "GaussianSplattingStream: GPU position readback unavailable; decoding LOD positions on the CPU.");
	}
	/**
	* Resolves the decoded positions for a splat range and applies them. Once GPU readback has been validated,
	* positions are read back from the work buffer (non-blocking) and `pack.positions` is empty; otherwise the
	* CPU-decoded `pack.positions` are used, and — on the first such decode — the GPU readback is validated
	* against them so subsequent decodes can use the fast path.
	* @param pack the parsed SOG pack (its `positions` is populated only on the CPU path)
	* @param base first splat index of the range in the work buffer
	* @param count number of splats in the range
	* @param sourceOffset first splat of the range inside the pack, defaults to 0
	* @returns whether positions were applied
	*/
	async _applyDecodedPositionsAsync(pack, base, count, sourceOffset = 0) {
		if (this._useGpuPositionReadback && this._workBuffer) {
			const positions = await this._workBuffer.readCentersRangeAsync(base, count);
			if (this._disposed) return false;
			if (positions && this._splatPositions) {
				this._applyPositions(positions, base, count);
				return true;
			}
		}
		const cpu = pack.positions.length >= (sourceOffset + count) * 4 ? pack.positions.subarray(sourceOffset * 4, (sourceOffset + count) * 4) : null;
		if (!cpu || !this._splatPositions) return false;
		this._applyPositions(cpu, base, count);
		if (!this._readbackProbed && this._readbackCandidate) await this._probeReadbackAsync(base, count, cpu);
		return true;
	}
	/**
	* Decodes the always-on environment bundle into its work-buffer block and activates its range.
	*/
	async _decodeEnvironmentAsync() {
		if (!this._environmentRange || !this._environmentFiles || !this._workBuffer) return;
		const range = this._environmentRange;
		let decoded = false;
		try {
			const pack = (await ParseSogMetaAsTextures(this._environmentFiles, "", this._scene, !this._useGpuPositionReadback, this._downloadManager)).sogTextures;
			if (!pack) {
				Logger.Warn("GaussianSplattingStream: environment decoding produced no texture data.");
				return;
			}
			try {
				if (this._disposed || !this._workBuffer) return;
				await this._workBuffer.decodeAsync(pack, range.offset);
				if (this._disposed) return;
				const positionsApplied = await this._applyDecodedPositionsAsync(pack, range.offset, range.count);
				if (this._disposed) return;
				if (!positionsApplied) {
					Logger.Warn("GaussianSplattingStream: decoded positions could not be applied for the environment.");
					return;
				}
				if (this._residency?.pin(EnvironmentFileId, range.count) !== range.offset) throw new Error("GaussianSplattingStream: decoded environment could not be pinned.");
				decoded = true;
				this._refreshActiveRanges();
			} finally {
				GaussianSplattingStream._DisposePack(pack);
			}
		} catch (e) {
			Logger.Warn("GaussianSplattingStream: failed to decode environment: " + (e?.message ?? e));
		} finally {
			if (!decoded) {
				this._residency?.free(EnvironmentFileId);
				this._environmentRange = null;
			}
		}
	}
	/**
	* Loads one LOD source file or residency page, decodes it into its work-buffer block, records CPU
	* centers for sorting, then promotes waiting nodes. Whole-file and split-page textures are freed
	* after decoding; unsplit pages can reuse a cached source pack until no page needs it.
	* Concurrent or repeat requests for the same allocation are ignored. If it is cancelled mid-flight
	* (because every node that wanted it retargeted), the decode bails cooperatively at the next checkpoint.
	* @param fileId source file or residency page allocation ID to decode
	* @returns whether the allocation was decoded and published successfully
	*/
	async _decodeFileAsync(fileId) {
		if (this._decodedFiles.has(fileId)) return true;
		if (this._loadingFiles.has(fileId) || !this._residency) return false;
		const meta = this._fileMeta.get(fileId);
		const count = this._fileCounts.get(fileId);
		if (!meta || count === void 0) return false;
		this._loadingFiles.add(fileId);
		this._cancelledDecodes.delete(fileId);
		let allocated = false;
		const source = this._residencyPages.get(fileId);
		const split = this._splitPacks.get(fileId);
		let releaseGate = null;
		try {
			let pack;
			let ownsPack = true;
			if (split) pack = await this._loadPrefetchedPackAsync(split, fileId);
			else if (source) {
				releaseGate = await this._acquireDecodeGateAsync();
				if (this._disposed || this._cancelledDecodes.has(fileId)) return false;
				pack = await this._getRangeSourcePackAsync(source.file, meta);
				ownsPack = false;
				if (pack) this._activeRangeSource = source.file;
			} else pack = (await ParseSogMetaAsTextures(meta.sogData, meta.subRootUrl, this._scene, !this._useGpuPositionReadback, this._downloadManager, fileId)).sogTextures ?? null;
			if (!pack) return false;
			if (split) this._rangeSplitPackLoads++;
			const sourceOffset = source && !split ? source.offset : 0;
			releaseGate ?? (releaseGate = await this._acquireDecodeGateAsync());
			try {
				if (this._disposed || !this._workBuffer || this._cancelledDecodes.has(fileId)) return false;
				const residency = this._residency;
				if (!residency) return false;
				let base = residency.allocate(fileId, count);
				if (base === null) base = await this._relayoutAndAllocateAsync(fileId, count);
				if (base === null) {
					if (!this._cancelledDecodes.has(fileId)) Logger.Warn(`GaussianSplattingStream: resident memory budget full; skipping LOD file ${fileId}.`);
					return false;
				}
				allocated = true;
				if (this._disposed || !this._workBuffer || this._cancelledDecodes.has(fileId)) return false;
				if (source) await this._workBuffer.decodeAsync(pack, base, sourceOffset, count);
				else await this._workBuffer.decodeAsync(pack, base);
				if (this._disposed || this._cancelledDecodes.has(fileId)) return false;
				const positionsApplied = await this._applyDecodedPositionsAsync(pack, base, count, sourceOffset);
				if (this._disposed || this._cancelledDecodes.has(fileId)) return false;
				if (!positionsApplied) {
					Logger.Warn(`GaussianSplattingStream: decoded positions could not be applied for LOD file ${fileId}.`);
					return false;
				}
				if (this._baseFileIds.has(fileId)) {
					if (residency.pin(fileId, count) !== base) throw new Error(`GaussianSplattingStream: required coarse file ${fileId} could not be pinned.`);
				}
				this._decodedFiles.add(fileId);
				if (this._applyDesiredLods()) this._refreshActiveRanges();
				return true;
			} finally {
				if (ownsPack) GaussianSplattingStream._DisposePack(pack);
			}
		} catch (e) {
			if (!this._cancelledDecodes.has(fileId)) throw e;
			return false;
		} finally {
			if (source && !split && releaseGate) this._activeRangeSource = null;
			releaseGate?.();
			if (allocated && !this._decodedFiles.has(fileId)) this._residency?.free(fileId);
			const wasCancelled = this._cancelledDecodes.has(fileId);
			this._loadingFiles.delete(fileId);
			this._cancelledDecodes.delete(fileId);
			if (wasCancelled && !this._disposed && (this._fileRefs.get(fileId) ?? 0) > 0) this._enqueueDecode(fileId);
		}
	}
	/**
	* Acquires the decode gate (a simple async mutex). Resolves once any prior holder releases, returning a
	* release function the caller must invoke in a `finally`.
	* @returns the release function
	*/
	async _acquireDecodeGateAsync() {
		const previous = this._decodeGate;
		let release;
		this._decodeGate = new Promise((resolve) => {
			release = resolve;
		});
		await previous;
		return release;
	}
	/**
	* Defragments the work buffer to make room for a file that did not fit, then allocates its slot. Runs the
	* compaction + GPU relayout atomically inside a single `onBeforeRender` so no inconsistent CPU/GPU layout
	* is ever rendered. Returns the new slot offset, or null if even compaction cannot free enough contiguous
	* space (the caller refuses the upgrade).
	* @param fileId file to allocate after compaction
	* @param count splats the file needs
	* @returns the allocated offset, or null
	*/
	async _relayoutAndAllocateAsync(fileId, count) {
		if (!this._residency || !this._workBuffer) return null;
		if (this._residency.freeSize < count) return null;
		return await new Promise((resolve) => {
			const attempt = () => {
				if (this._disposed || !this._residency || !this._workBuffer || this._cancelledDecodes.has(fileId)) {
					resolve(null);
					return;
				}
				if (!this._workBuffer.isRelayoutReady()) {
					this._scene.onBeforeRenderObservable.addOnce(attempt);
					return;
				}
				this._performRelayout();
				resolve(this._residency.allocate(fileId, count));
			};
			this._scene.onBeforeRenderObservable.addOnce(attempt);
		});
	}
	/**
	* Compacts the resident set and relocates the corresponding GPU textures and CPU positions to the new
	* layout. Must run at a frame-safe point with the work buffer's relayout shader ready.
	*/
	_performRelayout() {
		if (!this._residency || !this._workBuffer || !this._splatPositions) return;
		const oldOffsets = this._relayoutOldOffsets;
		oldOffsets.clear();
		for (const block of this._residency.getResidentBlocks()) oldOffsets.set(block.file, block.offset);
		if (this._residency.compact().length === 0) return;
		const capacity = this._residency.capacity;
		if (!this._relayoutSrcIndex || this._relayoutSrcIndex.length !== capacity) this._relayoutSrcIndex = new Float32Array(capacity);
		const srcIndexByDst = this._relayoutSrcIndex;
		srcIndexByDst.fill(-1);
		const resident = this._residency.getResidentBlocks();
		for (const block of resident) {
			const oldOffset = oldOffsets.get(block.file);
			for (let k = 0; k < block.count; k++) srcIndexByDst[block.offset + k] = oldOffset + k;
		}
		this._workBuffer.relayoutSync(srcIndexByDst);
		const positions = this._splatPositions;
		const base = this._positionBase;
		resident.sort((a, b) => a.offset - b.offset);
		for (const block of resident) {
			const oldOffset = oldOffsets.get(block.file);
			if (oldOffset !== block.offset) positions.copyWithin((base + block.offset) * 4, (base + oldOffset) * 4, (base + oldOffset + block.count) * 4);
		}
		if (this._environmentRange) {
			const envOffset = this._residency.offset(EnvironmentFileId);
			if (envOffset !== void 0) this._environmentRange.offset = envOffset;
		}
		this._sinkNotifyDataChanged();
		this._refreshActiveRanges();
	}
	/**
	* Drops a file evicted by the residency controller from the decoded set so it will be re-decoded on demand.
	* The file had no remaining references, so no node was rendering or downloading it.
	* @param fileId evicted file index
	*/
	_onFileEvicted(fileId) {
		this._decodedFiles.delete(fileId);
	}
	/**
	* Snaps a desired LOD level to the nearest level the node provides, while never selecting a level finer
	* than {@link maxDetailLod} (i.e. with an index below the cap). Ties prefer the finer allowed level. If
	* the node has no level at or coarser than the cap, its coarsest available level is used.
	* @param node leaf node
	* @param desired desired LOD level
	* @returns the chosen available level
	*/
	_cappedLevelForNode(node, desired) {
		const levels = node.availableLevels;
		const floor = this._maxDetailLod;
		let best = -1;
		let bestDiff = Number.POSITIVE_INFINITY;
		for (const level of levels) {
			if (level < floor) continue;
			const diff = Math.abs(level - desired);
			if (diff < bestDiff) {
				best = level;
				bestDiff = diff;
			}
		}
		return best < 0 ? node.baseLod : best;
	}
	/**
	* Computes each node's {@link ISOGLODNode.targetLevel}. With the splat budget disabled this is the
	* distance-optimal level snapped to an available level (capped by {@link maxDetailLod}) — unchanged prior
	* behavior. With the budget enabled it converges a global pixel-size threshold to the budget and coarsens each
	* node from its distance-optimal ceiling by how far its projected size falls below that threshold.
	*/
	_computeTargetLevels() {
		const budget = this._effectiveSplatBudget();
		if (budget <= 0) {
			for (const node of this._leafNodes) {
				const desired = node.optimalLod ?? node.baseLod;
				node.targetLevel = this._cappedLevelForNode(node, desired);
			}
			return;
		}
		const leafBudget = Math.max(0, budget - this._environmentSplatCount());
		this._convergePixelThreshold(leafBudget);
		const t = this._lodPixelThreshold;
		for (const node of this._leafNodes) node.targetLevel = this._budgetedLevel(node, t);
	}
	/**
	* Splat count of the always-rendered environment layer (0 when none), coerced to a finite non-negative integer.
	* Counted as a fixed cost in both the budget demand and the leaf convergence so it is never over-drawn.
	* @returns the environment's rendered splat count
	*/
	_environmentSplatCount() {
		const count = this._environmentRange ? Math.floor(Number(this._environmentRange.count)) : 0;
		return Number.isFinite(count) && count > 0 ? count : 0;
	}
	/**
	* The level a node renders at for a given pixel-size threshold `t`: its distance-optimal ceiling, coarsened by
	* `round(log_mult(t / pixelSize))` geometric steps when its projected size is below `t`. Snapped to
	* an available level honoring {@link maxDetailLod}.
	* @param node leaf node
	* @param t pixel-size threshold (pixels)
	* @returns the chosen available LOD level
	*/
	_budgetedLevel(node, t) {
		const ceiling = node.optimalLod ?? node.baseLod;
		const ps = node.pixelSize ?? 0;
		let steps = 0;
		if (ps > 0 && t > ps) steps = Math.max(0, Math.round(Math.log(t / ps) / Math.log(this._lodMultiplier)));
		return this._cappedLevelForNode(node, ceiling + steps);
	}
	/**
	* Splat count of a node's file at a given (already snapped) available level.
	* @param node leaf node
	* @param level available LOD level
	* @returns the level's splat count (0 if absent)
	*/
	_countAtLevel(node, level) {
		const entry = node.lods[String(level)];
		return entry ? entry.count : 0;
	}
	/**
	* Sum of every leaf's rendered splat count at pixel-size threshold `t`.
	* @param t pixel-size threshold (pixels)
	* @returns total rendered splats
	*/
	_totalSplatsAtThreshold(t) {
		let sum = 0;
		for (const node of this._leafNodes) sum += this._countAtLevel(node, this._budgetedLevel(node, t));
		return sum;
	}
	/**
	* Converges the global pixel-size threshold {@link _lodPixelThreshold} to the largest detail whose total rendered
	* splats is still within `budget` (the pixel-scale cut, floored at the true sub-pixel limit of 1 px). The
	* total is monotonically non-increasing in the threshold, so a bisection on `[floorT, ceilT]` — where `ceilT`
	* coarsens every node to its coarsest available level — gives a GUARANTEED result at or under the cap. When even
	* that coarsest state exceeds the budget (the budget is below the pinned minimum detail), the threshold is set to
	* `ceilT` so every node renders at minimum detail — the best achievable; the cap is then unavoidable. O(leaves)
	* per iteration; no decode.
	* @param budget target maximum rendered splat count
	*/
	_convergePixelThreshold(budget) {
		const floorT = 1;
		if (this._totalSplatsAtThreshold(floorT) <= budget) {
			this._lodPixelThreshold = floorT;
			return;
		}
		let maxPixelSize = floorT;
		for (const node of this._leafNodes) if (node.pixelSize && node.pixelSize > maxPixelSize) maxPixelSize = node.pixelSize;
		const lodLevels = Math.min(32, Math.max(1, this._metadata.lodLevels));
		const ceilT = maxPixelSize * Math.pow(this._lodMultiplier, lodLevels + 1);
		if (this._totalSplatsAtThreshold(ceilT) > budget) {
			this._lodPixelThreshold = ceilT;
			return;
		}
		let lo = floorT;
		let hi = ceilT;
		for (let i = 0; i < 40 && hi - lo > .001 * hi; i++) {
			const mid = .5 * (lo + hi);
			if (this._totalSplatsAtThreshold(mid) <= budget) hi = mid;
			else lo = mid;
		}
		this._lodPixelThreshold = hi;
	}
	/**
	* The finest already-decoded level of a node that is at least as coarse as `level` (index >= level). Used to
	* enforce the budget cap immediately without waiting for a download. Returns `null` when no such level is resident
	* — including when eviction has freed the base layer — so the caller keeps the currently-visible (resident) file
	* rather than switching to a non-resident one, which would render a hole.
	* @param node leaf node
	* @param level the minimum coarseness (level index) required
	* @returns a resident level index >= level, or null when none is resident
	*/
	_residentLevelAtLeast(node, level) {
		for (const lvl of node.availableLevels) if (lvl >= level && this._decodedFiles.has(node.lods[String(lvl)].file)) return lvl;
		return null;
	}
	/**
	* Applies each node's {@link ISOGLODNode.targetLevel}: switches a node to its target level when that
	* level's file is already decoded, otherwise records a pending download request for the file and leaves
	* the node on its current LOD (so nothing ever disappears). Nodes within their post-switch cooldown are
	* left untouched to damp oscillation (and keep their existing pending request).
	*
	* Each node tracks the single file it currently needs but lacks ({@link ISOGLODNode.pendingFile}). When a
	* node's target changes before that file finished downloading, the old file's reference is released; if no
	* other node still needs it, its queued/in-flight download is cancelled (see {@link _releaseFileRef}).
	* @returns true when at least one node changed LOD (callers should refresh the active ranges)
	*/
	_applyDesiredLods() {
		let dirty = false;
		for (const node of this._leafNodes) {
			const desired = node.targetLevel ?? node.baseLod;
			if (this._splatBudgetEnabled() && node.activeLod !== void 0 && node.activeLod < desired) {
				const coarse = this._residentLevelAtLeast(node, desired);
				if (coarse !== null && coarse !== node.activeLod) {
					this._switchActiveFile(node, node.lods[String(coarse)].file);
					node.activeLod = coarse;
					node.lodCooldown = this._lodCooldownFrames;
					dirty = true;
				}
			}
			if (node.lodCooldown && node.lodCooldown > 0) continue;
			let newPending;
			if (desired !== node.activeLod) {
				const entry = node.lods[String(desired)];
				if (entry) {
					if (this._decodedFiles.has(entry.file)) {
						this._switchActiveFile(node, entry.file);
						node.activeLod = desired;
						node.lodCooldown = this._lodCooldownFrames;
						dirty = true;
					} else newPending = entry.file;
				}
			}
			if (node.pendingFile !== newPending) {
				if (node.pendingFile !== void 0) this._releaseFileRef(node.pendingFile);
				if (newPending !== void 0) this._acquirePendingFile(newPending);
				node.pendingFile = newPending;
			}
		}
		return dirty;
	}
	/**
	* Moves a node's resident reference from its previous active file to the one it now renders, so the file
	* count that keeps a block in the work buffer stays accurate (and cancels any pending eviction of the new
	* file). The new file is already decoded.
	* @param node leaf node switching its rendered file
	* @param file the file the node now renders from
	*/
	_switchActiveFile(node, file) {
		if (node.activeFile === file) return;
		if (node.activeFile !== void 0) this._releaseFileRef(node.activeFile);
		this._acquireFileRef(file);
		node.activeFile = file;
	}
	/**
	* Adds a reference to a file (active render or pending download), cancelling any scheduled eviction.
	* @param fileId file index
	*/
	_acquireFileRef(fileId) {
		const refs = (this._fileRefs.get(fileId) ?? 0) + 1;
		this._fileRefs.set(fileId, refs);
		if (refs === 1) this._residency?.cancelEviction(fileId);
	}
	/**
	* Records that a node needs a not-yet-decoded file, bumping its reference count and queueing the decode.
	* @param fileId source file or residency page allocation ID the node now targets
	*/
	_acquirePendingFile(fileId) {
		this._acquireFileRef(fileId);
		this._enqueueDecode(fileId);
	}
	/**
	* Releases a node's reference to a file. When the last reference is dropped: a decoded file is scheduled
	* for eviction (when streaming under a budget), and a still-downloading file has its queued decode dropped
	* and any in-flight download cancelled.
	* @param fileId source file or residency page allocation ID the node no longer references
	*/
	_releaseFileRef(fileId) {
		const refs = (this._fileRefs.get(fileId) ?? 0) - 1;
		if (refs > 0) {
			this._fileRefs.set(fileId, refs);
			return;
		}
		this._fileRefs.delete(fileId);
		if (this._decodedFiles.has(fileId)) {
			if (this._evictionEnabled) this._residency?.scheduleEviction(fileId);
			return;
		}
		const queueIndex = this._decodeQueue.indexOf(fileId);
		if (queueIndex !== -1) this._decodeQueue.splice(queueIndex, 1);
		if (this._loadingFiles.has(fileId)) {
			const source = this._residencyPages.get(fileId);
			if (source) {
				let hasQueuedSibling = false;
				for (const queued of this._decodeQueue) if (!this._splitPacks.has(queued) && this._residencyPages.get(queued)?.file === source.file) {
					hasQueuedSibling = true;
					break;
				}
				this.cancelRangeLoads([fileId], hasQueuedSibling ? [source.file] : []);
			} else {
				this._cancelledDecodes.add(fileId);
				this._downloadManager.cancelGroup(fileId);
			}
		} else if (queueIndex !== -1) {
			const source = this._residencyPages.get(fileId);
			if (source && !this._splitPacks.has(fileId)) {
				let hasLiveConsumer = false;
				let hasCancelledLoader = false;
				for (const loading of this._loadingFiles) {
					if (this._splitPacks.has(loading) || this._residencyPages.get(loading)?.file !== source.file) continue;
					if (this._cancelledDecodes.has(loading)) hasCancelledLoader = true;
					else {
						hasLiveConsumer = true;
						break;
					}
				}
				if (hasCancelledLoader && !hasLiveConsumer) {
					for (const queued of this._decodeQueue) if (!this._splitPacks.has(queued) && this._residencyPages.get(queued)?.file === source.file) {
						hasLiveConsumer = true;
						break;
					}
					if (!hasLiveConsumer) this._downloadManager.cancelGroup(source.file);
				}
			}
		}
	}
	/**
	* Per-frame LOD streaming loop. Ticks cooldowns and pumps the decode queue every frame, and runs the
	* cheap per-node frustum test every frame so the off-screen LOD bias tracks camera rotation. The LOD
	* re-evaluation is throttled to at most every {@link _lodUpdateInterval} frames once the camera has
	* translated far enough, but also runs immediately whenever a node enters/leaves the frustum (so its
	* detail upgrades/downgrades promptly), a node whose cooldown just expired still needs to switch LOD,
	* or a cap change forces it. Active ranges rebuild on any LOD change.
	*
	* The cooldown-expiry trigger lets a node reach its already-computed target level as soon as its
	* cooldown clears, rather than waiting for the camera to move. This matters right from load: a
	* node's base-layer decode is itself applied as a switch (from no active level to the base one), so
	* it starts the same cooldown a later switch would — this trigger is what lets the node progress past
	* that base level promptly once it expires, even at a fixed camera pose.
	*/
	_onLodFrame() {
		if (this._disposed || !this._baseLayerReady) return;
		if (this._rangeSourcePack) {
			const sourceFile = this._rangeSourcePack.file;
			let needed = this._activeRangeSource === sourceFile;
			if (!needed) {
				for (const file of this._loadingFiles) if (!this._cancelledDecodes.has(file) && !this._splitPacks.has(file) && this._residencyPages.get(file)?.file === sourceFile) {
					needed = true;
					break;
				}
			}
			if (!needed) {
				for (const file of this._decodeQueue) if (!this._splitPacks.has(file) && this._residencyPages.get(file)?.file === sourceFile) {
					needed = true;
					break;
				}
			}
			if (!needed) this._disposeRangeSourcePack();
		}
		let cooldownExpiredWithPendingSwitch = false;
		for (const node of this._leafNodes) if (node.lodCooldown && node.lodCooldown > 0) {
			node.lodCooldown--;
			if (node.lodCooldown === 0 && node.targetLevel !== void 0 && node.targetLevel !== node.activeLod) cooldownExpiredWithPendingSwitch = true;
		}
		if (this._evictionEnabled) this._residency?.tick();
		this._pumpDecodeQueue();
		const frustumChanged = this._updateNodeFrustum();
		let runLodEval = this._forceLodUpdate || frustumChanged || cooldownExpiredWithPendingSwitch;
		if (!runLodEval && ++this._framesSinceLodUpdate >= this._lodUpdateInterval) {
			const cameras = this._getActiveLodCameras();
			const threshold = this._lodUpdateDistance;
			if (cameras.length !== this._lastLodCamPositions.length || this._computeLodSignature(cameras) !== this._lastLodSignature) runLodEval = true;
			else for (let i = 0; i < cameras.length; i++) if (Vector3.DistanceSquared(cameras[i].globalPosition, this._lastLodCamPositions[i]) >= threshold * threshold) {
				runLodEval = true;
				break;
			}
		}
		if (runLodEval) {
			this._forceLodUpdate = false;
			this._framesSinceLodUpdate = 0;
			const cameras = this._getActiveLodCameras();
			this._lastLodCamPositions.length = 0;
			for (const cam of cameras) this._lastLodCamPositions.push(cam.globalPosition.clone());
			this._lastLodSignature = this._computeLodSignature(cameras);
			this.evaluateOptimalLods();
			this._computeTargetLevels();
			if (this._applyDesiredLods()) this._refreshActiveRanges();
		}
	}
	/**
	* A cheap signature of the discrete inputs (besides camera translation, tracked separately) that affect projected
	* pixel size: each camera's identity, FOV, FOV mode and viewport, plus the engine render size and the effective
	* world matrix revision. A change invalidates the throttled budget LOD so a colocated camera swap / viewport
	* resize / FOV change — or the stream (or its hosted proxy) being moved or scaled while still in frustum, which
	* shifts every node's distance and projected size — can't leave it stale.
	* @param cameras the active cameras
	* @returns the signature string
	*/
	_computeLodSignature(cameras) {
		const engine = this._scene.getEngine();
		let sig = `${engine.getRenderWidth()}x${engine.getRenderHeight()}#${this._getEffectiveWorldMatrix(false).updateFlag}`;
		for (const cam of cameras) {
			const vp = cam.viewport;
			sig += `|${cam.uniqueId}:${cam.fov}:${cam.fovMode}:${vp.x},${vp.y},${vp.width},${vp.height}`;
		}
		return sig;
	}
	/**
	* Updates each leaf node's {@link ISOGLODNode.inFrustum} flag: a node is in-frustum if it is inside ANY
	* active camera's frustum (the union). When {@link frustumCulling} is disabled (or there are no cameras)
	* every node is marked in-frustum. Bounds are static (from the LOD tree), so flags are valid for all nodes
	* regardless of decode state. Returns true when any node's in-frustum state changed (so the LOD bias must be re-applied).
	* @returns whether any node's in-frustum state changed
	*/
	_updateNodeFrustum() {
		const cameras = this._getActiveLodCameras();
		let changed = false;
		if (!this._frustumCulling || cameras.length === 0) {
			for (const node of this._leafNodes) if (node.inFrustum === false) {
				node.inFrustum = true;
				changed = true;
			}
			return changed;
		}
		const nodes = this._leafNodes;
		const inAny = this._frustumScratch;
		const world = this._getEffectiveWorldMatrix(false);
		for (let i = 0; i < nodes.length; i++) inAny[i] = false;
		for (const cam of cameras) {
			cam.getViewMatrix().multiplyToRef(cam.getProjectionMatrix(), this._cullCameraViewProj);
			world.multiplyToRef(this._cullCameraViewProj, this._cullViewProj);
			Frustum.GetPlanesToRef(this._cullViewProj, this._frustumPlanes);
			let validFrustum = true;
			for (const plane of this._frustumPlanes) if (!Number.isFinite(plane.normal.x) || !Number.isFinite(plane.normal.y) || !Number.isFinite(plane.normal.z) || !Number.isFinite(plane.d) || plane.normal.lengthSquared() === 0) {
				validFrustum = false;
				break;
			}
			if (!validFrustum) {
				for (let i = 0; i < nodes.length; i++) inAny[i] = true;
				continue;
			}
			for (let i = 0; i < nodes.length; i++) if (!inAny[i] && nodes[i].cullBounds.isInFrustum(this._frustumPlanes)) inAny[i] = true;
		}
		for (let i = 0; i < nodes.length; i++) if (inAny[i] !== nodes[i].inFrustum) {
			nodes[i].inFrustum = inAny[i];
			changed = true;
		}
		return changed;
	}
	/**
	* Normalizes an initial residency option, preserving finite non-positive values as an unset limit.
	* @param value option value
	* @param name option name used in errors
	* @param integer whether the normalized value must be an integer splat count
	* @returns normalized value
	*/
	static _NormalizeResidentLimit(value, name, integer) {
		if (!Number.isFinite(value)) throw new RangeError(`GaussianSplattingStream: ${name} must be finite.`);
		if (value <= 0) return 0;
		const normalized = integer ? Math.max(1, Math.floor(value)) : value;
		if (normalized > Number.MAX_SAFE_INTEGER) throw new RangeError(`GaussianSplattingStream: ${name} is outside the supported range.`);
		return normalized;
	}
	/**
	* Adds trusted non-negative integer counts without allowing unsafe capacity arithmetic.
	* @param left first count
	* @param right second count
	* @param label capacity name used in errors
	* @returns the safe integer sum
	*/
	static _SafeAddCounts(left, right, label) {
		const sum = left + right;
		if (!Number.isSafeInteger(left) || left < 0 || !Number.isSafeInteger(right) || right < 0 || !Number.isSafeInteger(sum)) throw new Error(`GaussianSplattingStream: ${label} exceeds the supported integer range.`);
		return sum;
	}
	/**
	* Reads the splat count from SOG metadata, coerced to a finite non-negative integer (metadata is untrusted, so
	* `count` / `shape[0]` may be a string or malformed — a non-numeric value must not leak into count arithmetic).
	* @param data SOG metadata
	* @returns the splat count (0 when absent/invalid)
	*/
	static _GetSplatCount(data) {
		const raw = data.count ?? (Array.isArray(data.means.shape) ? data.means.shape[0] : 0);
		const count = Math.floor(Number(raw));
		return Number.isFinite(count) && count > 0 ? count : 0;
	}
	/**
	* Reads a SOG file's higher-order SH degree and coefficient count from its metadata, mirroring
	* {@link ParseSogDatas}'s `coeffs`/`shDegree` derivation. Returns zeros when the file carries no `shN`.
	* @param data parsed SOG root metadata
	* @returns the SH degree and higher-order coefficient count (excludes the DC/SH0 term)
	*/
	static _GetShInfo(data) {
		if (!data.shN) return {
			degree: 0,
			coeffs: 0
		};
		let degree = 0;
		const bands = data.shN.bands;
		if (typeof bands === "number" && Number.isFinite(bands) && bands > 0) degree = Math.floor(bands);
		else if (Array.isArray(data.shN.shape) && Number.isFinite(data.shN.shape[1]) && data.shN.shape[1] > 0) {
			const shapeCoeffs = Math.floor(data.shN.shape[1] / 3);
			degree = shapeCoeffs > 0 ? Math.round(Math.sqrt(shapeCoeffs + 1) - 1) : 0;
		}
		if (!(degree > 0)) return {
			degree: 0,
			coeffs: 0
		};
		if (degree > MaxSupportedShDegree) {
			Logger.Warn(`GaussianSplattingStream: SH degree ${degree} exceeds the maximum supported (${MaxSupportedShDegree}); clamping.`);
			degree = MaxSupportedShDegree;
		}
		return {
			degree,
			coeffs: (degree + 1) ** 2 - 1
		};
	}
	/**
	* Disposes all GPU source textures of a SOG pack (they are only needed for the one decode pass).
	* @param pack the SOG texture pack
	*/
	static _DisposePack(pack) {
		pack.meansTextureL.dispose();
		pack.meansTextureU.dispose();
		pack.scalesTexture.dispose();
		pack.quatsTexture.dispose();
		pack.sh0Texture.dispose();
		pack.shCentroidsTexture?.dispose();
		pack.shLabelsTexture?.dispose();
		pack.codebookTexture?.dispose();
	}
	/**
	* Expands the running splat-center bounds with a newly decoded file's centers and updates the
	* mesh bounding info so the GS is correctly frustum-culled and pickable.
	* @param positions stride-4 splat centers for the new file
	* @param count number of splats
	*/
	_updateBounds(positions, count) {
		const min = this._boundsMin;
		const max = this._boundsMax;
		for (let i = 0; i < count; i++) {
			const x = positions[i * 4 + 0];
			const y = positions[i * 4 + 1];
			const z = positions[i * 4 + 2];
			min.minimizeInPlaceFromFloats(x, y, z);
			max.maximizeInPlaceFromFloats(x, y, z);
		}
		if (this._host) this._host.expandBounds(min, max);
		else this.setBoundingInfo(new BoundingInfo(min, max));
	}
	/**
	* Rebuilds the active interval set from the environment plus each node's currently-selected LOD entry,
	* coalesces adjacent ranges, and pushes the result to the sort worker.
	*/
	_refreshActiveRanges() {
		const ranges = [];
		if (this._environmentRange) ranges.push({
			offset: this._environmentRange.offset,
			count: this._environmentRange.count
		});
		for (const node of this._leafNodes) {
			if (node.activeLod === void 0) continue;
			const entry = node.lods[String(node.activeLod)];
			if (!entry) continue;
			const base = this._residency?.offset(entry.file);
			if (base === void 0) continue;
			ranges.push({
				offset: base + entry.offset,
				count: entry.count
			});
		}
		this._sinkSetActiveRanges(GaussianSplattingStream._CoalesceRanges(ranges));
	}
	/**
	* Sorts and merges adjacent/overlapping ranges to keep the interval list compact.
	* @param ranges raw ranges
	* @returns coalesced ranges
	*/
	static _CoalesceRanges(ranges) {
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
	/**
	* Unzips a `.sog` bundle into a name -> bytes map, loading fflate on demand.
	* @param data zipped bytes
	* @returns map of entry name to bytes
	*/
	async _unzipAsync(data) {
		let fflateModule = this._streamOptions.fflate;
		if (!fflateModule) {
			if (typeof window.fflate === "undefined") await Tools.LoadScriptAsync(this._streamOptions.deflateURL ?? "https://unpkg.com/fflate/umd/index.js");
			fflateModule = window.fflate;
		}
		const unzipped = fflateModule.unzipSync(data);
		const files = /* @__PURE__ */ new Map();
		for (const [name, content] of Object.entries(unzipped)) files.set(name, content);
		return files;
	}
};
//#endregion
//#region node_modules/@babylonjs/loaders/SPLAT/splatFileLoader.pure.js
/**
* @experimental
* SPLAT file type loader.
* This is a babylon scene loader plugin.
*/
var SPLATFileLoader = class SPLATFileLoader {
	/**
	* Creates loader for gaussian splatting files
	* @param loadingOptions options for loading and parsing splat and PLY files.
	*/
	constructor(loadingOptions = {}) {
		/**
		* Defines the name of the plugin.
		*/
		this.name = SPLATFileLoaderMetadata.name;
		this._assetContainer = null;
		/**
		* Defines the extensions the splat loader is able to load.
		* force data to come in as an ArrayBuffer
		*/
		this.extensions = SPLATFileLoaderMetadata.extensions;
		this._loadingOptions = {
			...SPLATFileLoader._DefaultLoadingOptions,
			...loadingOptions
		};
	}
	/** @internal */
	createPlugin(options) {
		return new SPLATFileLoader(options[SPLATFileLoaderMetadata.name]);
	}
	/**
	* Imports  from the loaded gaussian splatting data and adds them to the scene
	* @param meshesNames a string or array of strings of the mesh names that should be loaded from the file
	* @param scene the scene the meshes should be added to
	* @param data the gaussian splatting data to load
	* @param rootUrl root url to load from
	* @param _onProgress callback called while file is loading
	* @param _fileName Defines the name of the file to load
	* @returns a promise containing the loaded meshes, particles, skeletons and animations
	*/
	async importMeshAsync(meshesNames, scene, data, rootUrl, _onProgress, _fileName) {
		const lodStream = this._tryCreateLODStream(scene, data, rootUrl);
		if (lodStream) return {
			meshes: [lodStream],
			particleSystems: [],
			skeletons: [],
			animationGroups: [],
			transformNodes: [],
			geometries: [],
			lights: [],
			spriteManagers: []
		};
		return await this._parseAsync(meshesNames, scene, data, rootUrl).then((meshes) => {
			return {
				meshes,
				particleSystems: [],
				skeletons: [],
				animationGroups: [],
				transformNodes: [],
				geometries: [],
				lights: [],
				spriteManagers: []
			};
		});
	}
	/**
	* Detects a PlayCanvas-style `lod-meta.json` payload and, if found, creates a streaming mesh for it.
	* @param scene hosting scene
	* @param data loaded file data
	* @param rootUrl root url the metadata's relative paths resolve against
	* @returns the streaming mesh, or null when the data is not SOG LOD metadata
	*/
	_tryCreateLODStream(scene, data, rootUrl) {
		if (typeof data !== "string") return null;
		let parsed;
		try {
			parsed = JSON.parse(data);
		} catch {
			return null;
		}
		if (!GaussianSplattingStream.IsLODMetadata(parsed)) return null;
		return scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
			const stream = new GaussianSplattingStream("GaussianSplattingStream", parsed, rootUrl, scene, {
				deflateURL: this._loadingOptions.deflateURL,
				fflate: this._loadingOptions.fflate
			});
			stream._parentContainer = this._assetContainer;
			return stream;
		});
	}
	static _BuildPointCloud(scene, data, assetContainer) {
		if (!data.byteLength) return null;
		return scene._executeWithBlockedEntityCollection(!!assetContainer, () => {
			const uBuffer = new Uint8Array(data);
			const fBuffer = new Float32Array(data);
			const rowLength = 32;
			const vertexCount = uBuffer.length / rowLength;
			const positions = new Float32Array(vertexCount * 3);
			const colors = new Float32Array(vertexCount * 4);
			for (let i = 0; i < vertexCount; i++) {
				positions[i * 3 + 0] = fBuffer[8 * i + 0];
				positions[i * 3 + 1] = fBuffer[8 * i + 1];
				positions[i * 3 + 2] = fBuffer[8 * i + 2];
				colors[i * 4 + 0] = uBuffer[rowLength * i + 24 + 0] / 255;
				colors[i * 4 + 1] = uBuffer[rowLength * i + 24 + 1] / 255;
				colors[i * 4 + 2] = uBuffer[rowLength * i + 24 + 2] / 255;
				colors[i * 4 + 3] = 1;
			}
			const mesh = new Mesh("PointCloud", scene);
			mesh._parentContainer = assetContainer;
			const vertexData = new VertexData();
			vertexData.positions = positions;
			vertexData.colors = colors;
			vertexData.applyToMesh(mesh);
			mesh.geometry._parentContainer = assetContainer;
			assetContainer?.geometries.push(mesh.geometry);
			const material = new StandardMaterial("point cloud material", scene);
			material.emissiveColor = Color3.White();
			material.disableLighting = true;
			material.pointsCloud = true;
			material.pointSize = 1;
			material._parentContainer = assetContainer;
			assetContainer?.materials.push(material);
			mesh.material = material;
			return mesh;
		});
	}
	static _BuildMesh(scene, parsedPLY) {
		const mesh = new Mesh("PLYMesh", scene);
		const uBuffer = new Uint8Array(parsedPLY.data);
		const fBuffer = new Float32Array(parsedPLY.data);
		const rowLength = 32;
		const vertexCount = uBuffer.length / rowLength;
		const positions = [];
		const vertexData = new VertexData();
		for (let i = 0; i < vertexCount; i++) {
			const x = fBuffer[8 * i + 0];
			const y = fBuffer[8 * i + 1];
			const z = fBuffer[8 * i + 2];
			positions.push(x, y, z);
		}
		if (parsedPLY.hasVertexColors) {
			const colors = new Float32Array(vertexCount * 4);
			for (let i = 0; i < vertexCount; i++) {
				const r = uBuffer[rowLength * i + 24 + 0] / 255;
				const g = uBuffer[rowLength * i + 24 + 1] / 255;
				const b = uBuffer[rowLength * i + 24 + 2] / 255;
				colors[i * 4 + 0] = r;
				colors[i * 4 + 1] = g;
				colors[i * 4 + 2] = b;
				colors[i * 4 + 3] = 1;
			}
			vertexData.colors = colors;
		}
		vertexData.positions = positions;
		vertexData.indices = parsedPLY.faces;
		vertexData.applyToMesh(mesh);
		return mesh;
	}
	async _unzipWithFFlateAsync(data) {
		let fflate = this._loadingOptions.fflate;
		if (!fflate) {
			if (typeof window.fflate === "undefined") await Tools.LoadScriptAsync(this._loadingOptions.deflateURL ?? "https://unpkg.com/fflate/umd/index.js");
			fflate = window.fflate;
		}
		const { unzipSync } = fflate;
		const unzipped = unzipSync(data);
		const files = /* @__PURE__ */ new Map();
		for (const [name, content] of Object.entries(unzipped)) files.set(name, content);
		return files;
	}
	_parseAsync(meshesNames, scene, data, rootUrl) {
		const babylonMeshesArray = [];
		const makeGSFromParsedSOG = (parsedSOG) => {
			scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
				const gaussianSplatting = this._loadingOptions.gaussianSplattingMesh ?? new GaussianSplattingMesh("GaussianSplatting", null, scene, this._loadingOptions.keepInRam, this._loadingOptions.needsRotationScaleTextures);
				gaussianSplatting._parentContainer = this._assetContainer;
				babylonMeshesArray.push(gaussianSplatting);
				if (parsedSOG.sogTextures) gaussianSplatting.setSogTextureData(parsedSOG.sogTextures);
				else gaussianSplatting.updateData(parsedSOG.data, parsedSOG.sh, { flipY: false }, void 0, parsedSOG.shDegree);
				gaussianSplatting.scaling.y *= -1;
				gaussianSplatting.computeWorldMatrix(true);
				gaussianSplatting.safeOrbitCameraLimits = SPLATFileLoader._ExtractSafeOrbitLimits(parsedSOG);
			});
		};
		const engine = scene.getEngine();
		let useSogTextures = this._loadingOptions.useSogTextures;
		if (useSogTextures && !engine.isWebGPU && engine.version < 2) {
			Logger.Warn("SPLATFileLoader: useSogTextures requires WebGL2 or WebGPU. Falling back to CPU path.");
			useSogTextures = false;
		}
		const sogParser = useSogTextures ? ParseSogMetaAsTextures : ParseSogMeta;
		if (typeof data === "string") {
			const dataSOG = JSON.parse(data);
			if (dataSOG && dataSOG.means && dataSOG.scales && dataSOG.quats && dataSOG.sh0) return new Promise((resolve, reject) => {
				sogParser(dataSOG, rootUrl, scene).then((parsedSOG) => {
					makeGSFromParsedSOG(parsedSOG);
					resolve(babylonMeshesArray);
				}).catch((e) => {
					reject(new Error("Failed to parse SOG data.", { cause: e }));
				});
			});
		}
		const u8 = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
		if (u8[0] === 80 && u8[1] === 75) return new Promise((resolve, reject) => {
			this._unzipWithFFlateAsync(u8).then((files) => {
				sogParser(files, rootUrl, scene).then((parsedSOG) => {
					makeGSFromParsedSOG(parsedSOG);
					resolve(babylonMeshesArray);
				}).catch((e) => {
					reject(new Error("Failed to parse SOG zip data.", { cause: e }));
				});
			});
		});
		const handlePLY = (resolve) => {
			SPLATFileLoader._ConvertPLYToSplat(data).then((parsedPLY) => {
				switch (parsedPLY.mode) {
					case 0:
						scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
							const gaussianSplatting = this._loadingOptions.gaussianSplattingMesh ?? new GaussianSplattingMesh("GaussianSplatting", null, scene, this._loadingOptions.keepInRam, this._loadingOptions.needsRotationScaleTextures);
							gaussianSplatting._parentContainer = this._assetContainer;
							babylonMeshesArray.push(gaussianSplatting);
							gaussianSplatting.updateData(parsedPLY.data, parsedPLY.sh, { flipY: false }, void 0, parsedPLY.shDegree);
							gaussianSplatting.scaling.y *= -1;
							if (parsedPLY.chirality === "RightHanded") gaussianSplatting.scaling.y *= -1;
							switch (parsedPLY.upAxis) {
								case "X":
									gaussianSplatting.rotation = new Vector3(0, 0, Math.PI / 2);
									break;
								case "Y":
									gaussianSplatting.rotation = new Vector3(0, 0, Math.PI);
									break;
								case "Z": gaussianSplatting.rotation = new Vector3(-Math.PI / 2, Math.PI, 0);
							}
							gaussianSplatting.computeWorldMatrix(true);
							gaussianSplatting.safeOrbitCameraLimits = SPLATFileLoader._ExtractSafeOrbitLimits(parsedPLY);
						});
						break;
					case 1: {
						const pointCloud = SPLATFileLoader._BuildPointCloud(scene, parsedPLY.data, this._assetContainer);
						if (pointCloud) babylonMeshesArray.push(pointCloud);
						break;
					}
					case 2:
						scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
							if (parsedPLY.faces) babylonMeshesArray.push(SPLATFileLoader._BuildMesh(scene, parsedPLY));
							else throw new Error("PLY mesh doesn't contain face informations.");
						});
						break;
					default: throw new Error("Unsupported Splat mode");
				}
				this.applyAutoCameraLimits(SPLATFileLoader._ExtractSafeOrbitLimits(parsedPLY), scene);
				resolve(babylonMeshesArray);
			});
		};
		const isGZipped = u8[0] === 31 && u8[1] === 139;
		const isNGSP = u8[0] === 78 && u8[1] === 71 && u8[2] === 83 && u8[3] === 80;
		if (!isGZipped && !isNGSP) return new Promise((resolve) => {
			handlePLY(resolve);
		});
		const applyParsedSPZ = (parsedSPZ, resolve) => {
			scene._executeWithBlockedEntityCollection(!!this._assetContainer, () => {
				const gaussianSplatting = this._loadingOptions.gaussianSplattingMesh ?? new GaussianSplattingMesh("GaussianSplatting", null, scene, this._loadingOptions.keepInRam, this._loadingOptions.needsRotationScaleTextures);
				if (parsedSPZ.trainedWithAntialiasing) {
					const gsMaterial = gaussianSplatting.material;
					gsMaterial.kernelSize = .1;
					gsMaterial.compensation = true;
				}
				gaussianSplatting._parentContainer = this._assetContainer;
				babylonMeshesArray.push(gaussianSplatting);
				gaussianSplatting.updateData(parsedSPZ.data, parsedSPZ.sh, { flipY: false }, void 0, parsedSPZ.shDegree);
				if (!this._loadingOptions.flipY) {
					gaussianSplatting.scaling.y *= -1;
					gaussianSplatting.computeWorldMatrix(true);
				}
				const safeOrbitLimits = SPLATFileLoader._ExtractSafeOrbitLimits(parsedSPZ);
				gaussianSplatting.safeOrbitCameraLimits = safeOrbitLimits;
				this.applyAutoCameraLimits(safeOrbitLimits, scene);
			});
			resolve(babylonMeshesArray);
		};
		if (this._loadingOptions.spzLibraryUrl) return GetSpzModule(this._loadingOptions.spzLibraryUrl).then((spz) => {
			const cloud = spz.loadSpzFromBuffer(new Uint8Array(data), { to: spz.CoordinateSystem.RUB });
			return ConvertSpzToSplatAsync(cloud, scene).then((parsedSPZ) => {
				return new Promise((resolve) => {
					applyParsedSPZ(parsedSPZ, resolve);
				});
			});
		});
		if (isNGSP) return Promise.reject(/* @__PURE__ */ new Error("SPZ V4+ files (NGSP format) are not supported by the native fallback loader. Please provide a valid 'spzLibraryUrl' in the loading options to use the WASM-based SPZ library, or ensure WebAssembly is available in your environment."));
		const readableStream = new ReadableStream({ start(controller) {
			controller.enqueue(new Uint8Array(data));
			controller.close();
		} });
		const decompressionStream = new DecompressionStream("gzip");
		const decompressedStream = readableStream.pipeThrough(decompressionStream);
		return new Promise((resolve) => {
			new Response(decompressedStream).arrayBuffer().then((buffer) => {
				ParseSpz(buffer, scene, this._loadingOptions).then((parsedSPZ) => {
					applyParsedSPZ(parsedSPZ, resolve);
				});
			}).catch(() => {
				handlePLY(resolve);
			});
		});
	}
	/**
	* Extracts the safe-orbit camera limits from parsed splat metadata, or null when the file
	* carries none. Exposed on the loaded mesh (GaussianSplattingMeshBase.safeOrbitCameraLimits)
	* so consumers can apply/track them regardless of the active camera type.
	* @param meta parsed splat meta data
	* @returns the parsed safe-orbit limits, or null
	*/
	static _ExtractSafeOrbitLimits(meta) {
		if (meta.safeOrbitCameraRadiusMin === void 0 && meta.safeOrbitCameraElevationMinMax === void 0) return null;
		return {
			radiusMin: meta.safeOrbitCameraRadiusMin,
			elevationMinMax: meta.safeOrbitCameraElevationMinMax
		};
	}
	/**
	* Applies safe-orbit camera limits parsed from the file metadata to the scene's active
	* ArcRotateCamera. No-op when no limits are present, `disableAutoCameraLimits` is set, or the
	* active camera is not an ArcRotateCamera — in which case consumers can still read the limits
	* from the loaded mesh's `safeOrbitCameraLimits` and apply them themselves.
	* @param limits parsed safe-orbit limits (see _ExtractSafeOrbitLimits)
	* @param scene
	*/
	applyAutoCameraLimits(limits, scene) {
		if (this._loadingOptions.disableAutoCameraLimits || !limits) return;
		if (scene.activeCamera?.getClassName() === "ArcRotateCamera") {
			const arcCam = scene.activeCamera;
			if (limits.elevationMinMax) {
				arcCam.lowerBetaLimit = Math.PI * .5 - limits.elevationMinMax[1];
				arcCam.upperBetaLimit = Math.PI * .5 - limits.elevationMinMax[0];
			}
			if (limits.radiusMin) arcCam.lowerRadiusLimit = limits.radiusMin;
		}
	}
	/**
	* Load into an asset container.
	* @param scene The scene to load into
	* @param data The data to import
	* @param rootUrl The root url for scene and resources
	* @returns The loaded asset container
	*/
	loadAssetContainerAsync(scene, data, rootUrl) {
		const container = new AssetContainer(scene);
		this._assetContainer = container;
		return this.importMeshAsync(null, scene, data, rootUrl).then((result) => {
			for (const mesh of result.meshes) container.meshes.push(mesh);
			this._assetContainer = null;
			return container;
		}).catch((ex) => {
			this._assetContainer = null;
			throw ex;
		});
	}
	/**
	* Imports all objects from the loaded OBJ data and adds them to the scene
	* @param scene the scene the objects should be added to
	* @param data the OBJ data to load
	* @param rootUrl root url to load from
	* @returns a promise which completes when objects have been loaded to the scene
	*/
	loadAsync(scene, data, rootUrl) {
		return this.importMeshAsync(null, scene, data, rootUrl).then(() => {});
	}
	/**
	* Code from https://github.com/dylanebert/gsplat.js/blob/main/src/loaders/PLYLoader.ts Under MIT license
	* Converts a .ply data array buffer to splat
	* if data array buffer is not ply, returns the original buffer
	* @param data the .ply data to load
	* @returns the loaded splat buffer
	*/
	static _ConvertPLYToSplat(data) {
		const ubuf = new Uint8Array(data);
		const header = new TextDecoder().decode(ubuf.slice(0, 10240));
		const headerEndIndex = header.indexOf("end_header\n");
		if (headerEndIndex < 0 || !header) return new Promise((resolve) => {
			resolve({
				mode: 0,
				data,
				rawSplat: true
			});
		});
		const vertexCount = parseInt(/element vertex (\d+)\n/.exec(header)[1]);
		const faceElement = /element face (\d+)\n/.exec(header);
		let faceCount = 0;
		if (faceElement) faceCount = parseInt(faceElement[1]);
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
		const ElementMode = {
			Vertex: 0,
			Chunk: 1,
			SH: 2,
			Float_Tuple: 3,
			Float: 4,
			Uchar: 5
		};
		let chunkMode = ElementMode.Chunk;
		const vertexProperties = [];
		const chunkProperties = [];
		const filtered = header.slice(0, headerEndIndex).split("\n");
		const metaData = {};
		for (const prop of filtered) if (prop.startsWith("property ")) {
			const [, type, name] = prop.split(" ");
			if (chunkMode == ElementMode.Chunk) {
				chunkProperties.push({
					name,
					type,
					offset: rowChunkOffset
				});
				rowChunkOffset += offsets[type];
			} else if (chunkMode == ElementMode.Vertex) {
				vertexProperties.push({
					name,
					type,
					offset: rowVertexOffset
				});
				rowVertexOffset += offsets[type];
			} else if (chunkMode == ElementMode.SH) vertexProperties.push({
				name,
				type,
				offset: rowVertexOffset
			});
			else if (chunkMode == ElementMode.Float_Tuple) {
				const view = new DataView(data, rowChunkOffset, offsets.float * 2);
				metaData.safeOrbitCameraElevationMinMax = [view.getFloat32(0, true), view.getFloat32(4, true)];
			} else if (chunkMode == ElementMode.Float) metaData.safeOrbitCameraRadiusMin = new DataView(data, rowChunkOffset, offsets.float).getFloat32(0, true);
			else if (chunkMode == ElementMode.Uchar) {
				const view = new DataView(data, rowChunkOffset, offsets.uchar);
				if (name == "up_axis") metaData.upAxis = view.getUint8(0) == 0 ? "X" : view.getUint8(0) == 1 ? "Y" : "Z";
				else if (name == "chirality") metaData.chirality = view.getUint8(0) == 0 ? "LeftHanded" : "RightHanded";
			}
			if (!offsets[type]) Logger.Warn(`Unsupported property type: ${type}.`);
		} else if (prop.startsWith("element ")) {
			const [, type] = prop.split(" ");
			if (type == "chunk") chunkMode = ElementMode.Chunk;
			else if (type == "vertex") chunkMode = ElementMode.Vertex;
			else if (type == "sh") chunkMode = ElementMode.SH;
			else if (type == "safe_orbit_camera_elevation_min_max_radians") chunkMode = ElementMode.Float_Tuple;
			else if (type == "safe_orbit_camera_radius_min") chunkMode = ElementMode.Float;
			else if (type == "up_axis" || type == "chirality") chunkMode = ElementMode.Uchar;
		}
		const rowVertexLength = rowVertexOffset;
		const rowChunkLength = rowChunkOffset;
		return GaussianSplattingMesh.ConvertPLYWithSHToSplatAsync(data).then(async (splatsData) => {
			const dataView = new DataView(data, headerEndIndex + 11);
			let offset = rowChunkLength * chunkCount + rowVertexLength * vertexCount;
			const faces = [];
			if (faceCount) for (let i = 0; i < faceCount; i++) {
				const faceVertexCount = dataView.getUint8(offset);
				if (faceVertexCount != 3) continue;
				offset += 1;
				for (let j = 0; j < faceVertexCount; j++) {
					const vertexIndex = dataView.getUint32(offset + (2 - j) * 4, true);
					faces.push(vertexIndex);
				}
				offset += 12;
			}
			if (chunkCount) return await new Promise((resolve) => {
				resolve({
					mode: 0,
					data: splatsData.buffer,
					sh: splatsData.sh,
					shDegree: splatsData.shDegree,
					faces,
					hasVertexColors: false,
					compressed: true,
					rawSplat: false
				});
			});
			let propertyCount = 0;
			let propertyColorCount = 0;
			const splatProperties = [
				"x",
				"y",
				"z",
				"scale_0",
				"scale_1",
				"scale_2",
				"opacity",
				"rot_0",
				"rot_1",
				"rot_2",
				"rot_3"
			];
			const splatColorProperties = [
				"red",
				"green",
				"blue",
				"f_dc_0",
				"f_dc_1",
				"f_dc_2"
			];
			for (let propertyIndex = 0; propertyIndex < vertexProperties.length; propertyIndex++) {
				const property = vertexProperties[propertyIndex];
				if (splatProperties.includes(property.name)) propertyCount++;
				if (splatColorProperties.includes(property.name)) propertyColorCount++;
			}
			const hasMandatoryProperties = propertyCount == splatProperties.length && propertyColorCount >= 3;
			const currentMode = faceCount ? 2 : hasMandatoryProperties ? 0 : 1;
			return await new Promise((resolve) => {
				resolve({
					...metaData,
					mode: currentMode,
					data: splatsData.buffer,
					sh: splatsData.sh,
					shDegree: splatsData.shDegree,
					faces,
					hasVertexColors: !!propertyColorCount,
					compressed: false,
					rawSplat: false
				});
			});
		});
	}
};
SPLATFileLoader._DefaultLoadingOptions = {
	keepInRam: false,
	flipY: false,
	needsRotationScaleTextures: false,
	spzLibraryUrl: typeof WebAssembly === "object" ? DefaultSpzLibraryUrl : void 0
};
var _Registered = false;
/**
* Registers the SPLATFileLoader scene loader plugin.
* Safe to call multiple times; only the first call has an effect.
*/
function RegisterSPLATFileLoader() {
	if (_Registered) return;
	_Registered = true;
	RegisterSceneLoaderPlugin(new SPLATFileLoader());
}
//#endregion
export { RegisterSPLATFileLoader, SPLATFileLoader, gpsResolveComputeShaderWGSL as a, gpsHiZBuildComputeShaderWGSL as c, gaussianPointSplattingBlitPixelShaderWGSL as d, gpsScanAddComputeShaderWGSL as i, gaussianPointSplattingDepthBlitPixelShaderWGSL as l, gpsScanSumsComputeShaderWGSL as n, gpsPreprocessComputeShaderWGSL as o, gpsScanBlocksComputeShaderWGSL as r, gpsPartitionComputeShaderWGSL as s, gpsSplatComputeShaderWGSL as t, gaussianPointSplattingBlitVertexShaderWGSL as u };
