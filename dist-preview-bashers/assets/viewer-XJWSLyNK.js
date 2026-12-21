import { An as Vector3, Cn as TorusGeometry, Dt as Matrix4, E as ConeGeometry, En as UnsignedByteType, Et as MathUtils, Fn as WireframeGeometry, Gt as PointLight, H as Float32BufferAttribute, Ht as PerspectiveCamera, Kt as Points, Nn as WebGLRenderTarget, Nt as MeshStandardMaterial, Ot as Mesh, Q as IcosahedronGeometry, S as ClampToEdgeWrapping, U as FloatType, Vt as OrthographicCamera, Wt as PlaneGeometry, X as HalfFloatType, Y as Group, Yt as Quaternion, Zt as RGBAFormat, _ as BufferGeometry, _t as LinearFilter, an as SRGBColorSpace, cn as ShaderMaterial, d as AmbientLight, et as InstancedBufferAttribute, g as BufferAttribute, gt as LineSegments, h as BoxGeometry, hn as Spherical, in as RingGeometry, j as DataTexture, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, lt as LatheGeometry, mn as SphereGeometry, mt as LineBasicMaterial, n as mergeGeometries, pt as Line, qt as PointsMaterial, rn as RepeatWrapping, rt as InstancedMesh, sn as Scene, tn as Raycaster, tt as InstancedBufferGeometry, v as CanvasTexture, vt as LinearMipmapLinearFilter, w as Color, x as CircleGeometry, xn as TextureLoader, z as Euler, zt as Object3D } from "./index-BBKM3kX_.js";
import { a as ShaderPass, i as EffectComposer, n as RenderPass, r as OutputPass, t as UnrealBloomPass } from "./UnrealBloomPass-BAW3Do3N.js";
import { t as OrbitControls } from "./OrbitControls-CFPM4CLB.js";
import { t as RoundedBoxGeometry } from "./RoundedBoxGeometry-BZNFwg6l.js";
import { H as pieceName, O as SUNS, f as SUN_LOOK, l as PLANET_LOOK } from "./trader-CAKcSDRJ.js";
import { a as ringArt, i as planetArt, n as cloudArt, o as skyArt, r as moonArt, s as sunArt } from "./art-CN5FPfFT.js";
//#region src/games/trader/forge/viewer/glsl.ts
/** GLSL pieces shared by the viewer's shaders. */
/** 3D simplex noise (Ian McEwan, Ashima Arts, MIT licence), fbm, ridged noise, cell noise and hashes. */
var NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm(vec3 p,int oct){
  float a=0.5,s=0.0;
  for(int i=0;i<10;i++){ if(i>=oct) break; s+=a*snoise(p); p=p*2.03+vec3(1.7,9.2,3.1); a*=0.5; }
  return s;
}
float ridged(vec3 p,int oct){
  float a=0.5,s=0.0;
  for(int i=0;i<10;i++){ if(i>=oct) break; float n=1.0-abs(snoise(p)); s+=a*n*n; p=p*2.07+vec3(3.1,1.3,7.7); a*=0.5; }
  return s;
}
float hash13(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec3 hash33(vec3 p){ p=fract(p*vec3(0.1031,0.1030,0.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
// x: distance to the nearest cell point, y: to the second nearest, z: the nearest cell's id (0..1)
vec3 worley(vec3 p){
  vec3 i=floor(p); vec3 f=fract(p); float d1=8.0,d2=8.0,id=0.0;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
    vec3 g=vec3(float(x),float(y),float(z));
    vec3 r=g+hash33(i+g)-f; float d=dot(r,r);
    if(d<d1){ d2=d1; d1=d; id=hash13(i+g); } else if(d<d2){ d2=d; }
  }
  return vec3(sqrt(d1),sqrt(d2),id);
}
`;
/** Turns a colour round the grey axis (a hue shift that keeps brightness). */
var HUE = `
vec3 hueShift(vec3 c,float a){ const vec3 k=vec3(0.57735); float ca=cos(a); return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-ca); }
`;
/** A direction to equirectangular map coordinates (three.js sphere layout), without a seam where u wraps. */
var DIR_UV = `
vec2 dirToUv(vec3 d){
  float u=atan(d.z,-d.x+1e-7)*0.15915494;
  float v=1.0-acos(clamp(d.y,-1.0,1.0))*0.31830989;
  float u1=fract(u); float u2=fract(u+0.5)-0.5;
  return vec2(fwidth(u1)<=fwidth(u2)+1e-6?u1:u2,v);
}
vec3 uvToDir(vec2 uv){
  float ph=uv.x*6.2831853; float th=(1.0-uv.y)*3.14159265;
  return vec3(-cos(ph)*sin(th),cos(th),sin(ph)*sin(th));
}
`;
/** Bends a normal by a height value's screen-space slope (bump mapping without tangents, as three.js does). */
var BUMP = `
vec3 bumpNormal(vec3 pos,vec3 n,float h,float scale){
  vec2 dh=vec2(dFdx(h),dFdy(h))*scale;
  vec3 sx=dFdx(pos); vec3 sy=dFdy(pos);
  vec3 r1=cross(sy,n); vec3 r2=cross(n,sx);
  float det=dot(sx,r1);
  if(abs(det)<1e-14) return n;
  vec3 grad=sign(det)*(dh.x*r1+dh.y*r2);
  vec3 b=abs(det)*n-grad;
  return dot(b,b)>1e-30?normalize(b):n;
}
`;
/** The suns' light, shared by every lit shader: up to two stars, plus the pulsar's sweeping beams. */
var LIGHTS = `
uniform vec3 uLightPos[2];
uniform vec3 uLightCol[2];
uniform int uLightCount;
uniform vec3 uBeamDir;
uniform float uBeamOn;
uniform vec3 uAmbient;
uniform float uTime;
vec3 lightAt(int i,vec3 p){
  vec3 c=uLightCol[i];
  if(uBeamOn>0.5){ float b=abs(dot(normalize(p-uLightPos[i]),uBeamDir)); c*=0.55+4.0*pow(b,300.0); }
  return c;
}
`;
/** Ends a fragment shader: tone mapping and colour space when drawing straight to the screen (Simple level). */
var FINISH$1 = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
`;
//#endregion
//#region src/games/trader/forge/viewer/bakeShaders.ts
/**
* The shaders that draw the stand-in pictures (planet surfaces, night lights, clouds, skies) into textures on the GPU,
* so the viewer looks finished with no paintings. Output is stored as sRGB-ish values in 8-bit textures.
*
* Planet output 0: rgb colour, a shine (water/ice/crystal). Output 1: rgb glow (night lights, lava), a height.
* Output 2: rgb cloud colour, a cloud cover.
*/
var KIND_ID = {
	rocky: 0,
	desert: 1,
	ice: 2,
	ocean: 3,
	lava: 4,
	jungle: 5,
	gas: 6,
	icegiant: 7,
	crystal: 8,
	toxic: 9,
	eyeball: 10,
	shattered: 11,
	cube: 12,
	donut: 13,
	ringworld: 14,
	moon: 15,
	pizza: 16,
	hive: 17
};
var LIFE_ID = {
	none: 0,
	microbes: 1,
	plants: 2,
	sea: 3,
	animals: 4,
	floaters: 5,
	crystalfolk: 6,
	robots: 7,
	cities: 8
};
var CLOUD_ID = {
	none: 0,
	thin: 1,
	thick: 2,
	storms: 3,
	spot: 4
};
var BAKE_VERT = `
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }
`;
var PLANET_BAKE_FRAG = `
precision highp float;
varying vec2 vUv;
uniform int uKind; uniform vec3 uSeed; uniform float uVar; uniform float uTint; uniform vec3 uPlants;
uniform int uLife; uniform float uLifeAmt; uniform float uVolcano; uniform float uTerra; uniform int uOut; uniform int uCloud;
uniform int uOct; uniform float uSpot;
${NOISE}
${HUE}
${DIR_UV}
#define PI 3.14159265
vec3 srgb(float r,float g,float b){ return vec3(r,g,b)/255.0; }

vec3 swirl(vec3 d,vec3 c,float strength,float radius){
  float r=acos(clamp(dot(d,c),-1.0,1.0));
  float a=strength*exp(-r/radius);
  float ca=cos(a),sa=sin(a);
  return d*ca+cross(c,d)*sa+c*dot(c,d)*(1.0-ca);
}
vec2 localXY(vec3 d,vec3 c){
  vec3 e1=normalize(cross(c,vec3(0.0,1.0,0.0)+vec3(0.001,0.0,0.0)));
  vec3 e2=cross(c,e1);
  return vec2(dot(d,e1),dot(d,e2));
}
float craters(vec3 p,float amt){
  float h=0.0,a=1.0;
  for(int k=0;k<4;k++){
    vec3 w=worley(p*(2.2+float(k)*2.6)+float(k)*7.3);
    if(w.z>0.25){
      float rad=mix(0.18,0.42,fract(w.z*13.7));
      float r=w.x/rad;
      float bowl=r<1.0?(r*r-1.0)*0.55:0.0;
      float rim=exp(-(r-1.0)*(r-1.0)*12.25)*0.3;
      h+=(bowl+rim)*a*amt;
    }
    a*=0.55;
  }
  return h;
}

// Earth-like land and sea. Returns colour; sets shine, height and land (0 sea .. 1 land).
vec3 earthy(vec3 d,vec3 p,float sea,out float spec,out float h,out float land){
  float n=fbm(p*1.7,uOct)+0.35*ridged(p*3.2+4.0,5)-0.17;
  float e=n-sea;
  vec3 col;
  vec3 deep=srgb(8.0,30.0,78.0), shallow=srgb(22.0,98.0,150.0);
  if(uVar>2.5){ deep=srgb(10.0,40.0,60.0); shallow=srgb(30.0,130.0,140.0); }
  if(e<0.0){
    float dep=clamp(-e*3.0,0.0,1.0);
    col=mix(shallow,deep,sqrt(dep));
    spec=1.0; h=0.45-dep*0.05; land=0.0;
  } else {
    float t=clamp(e*2.2,0.0,1.0);
    vec3 low=mix(srgb(150.0,130.0,90.0),srgb(120.0,105.0,72.0),fbm(p*9.0,3)*0.5+0.5);
    if(uVar>0.5&&uVar<1.5) low=srgb(170.0,120.0,80.0);
    vec3 mid=srgb(110.0,92.0,74.0), high=srgb(140.0,135.0,130.0);
    col=mix(low,mid,smoothstep(0.15,0.5,t));
    col=mix(col,high,smoothstep(0.5,0.85,t));
    col=mix(srgb(200.0,190.0,150.0),col,smoothstep(0.0,0.03,e));
    col=mix(col,vec3(0.95),smoothstep(0.82,0.95,t));
    spec=0.0; h=0.5+t*0.5; land=1.0;
  }
  float cap=smoothstep(0.8,0.9,abs(d.y)+fbm(p*4.0,4)*0.08);
  col=mix(col,vec3(0.93,0.96,1.0),cap); spec*=1.0-cap; land*=1.0-cap; h=mix(h,0.55,cap);
  return col;
}

void main(){
  vec3 d=uvToDir(vUv);
  vec3 p=d+uSeed;

  if(uOut==2){
    // ---- clouds
    float a=0.0; vec3 cc=vec3(1.0);
    vec3 q=d;
    if(uKind==6||uKind==7){
      float y=d.y+fbm(p*vec3(2.0,9.0,2.0),4)*0.05;
      float streak=fbm(vec3(d.x*3.0,y*26.0,d.z*3.0)+uSeed,4);
      a=smoothstep(0.1,0.6,streak)*(uCloud>=2?0.45:0.25);
      cc=uKind==6?srgb(250.0,240.0,225.0):srgb(225.0,245.0,255.0);
    } else {
      if(uCloud>=3){
        for(int i=0;i<4;i++){
          vec3 c=normalize(hash33(uSeed*7.0+float(i)*3.1)*2.0-1.0);
          c.y*=0.7; c=normalize(c);
          q=swirl(q,c,uCloud==4&&i==0?9.0:5.0,uCloud==4&&i==0?0.22:0.12);
        }
      }
      vec3 z=vec3(q.x,q.y*1.5,q.z)*2.2+uSeed*2.0;
      float w=fbm(z*1.3,4);
      float n=fbm(z+w*0.9,uOct)+0.25*fbm(z*5.0,4);
      if(uCloud==1) a=smoothstep(0.12,0.55,n)*0.6;
      else if(uCloud==2) a=smoothstep(-0.25,0.3,n)*0.95;
      else a=smoothstep(-0.05,0.4,n)*0.9;
      if(uCloud==4){
        vec3 c=normalize(hash33(uSeed*7.0)*2.0-1.0); c.y*=0.7; c=normalize(c);
        float r=acos(clamp(dot(d,c),-1.0,1.0));
        vec2 xy=localXY(d,c);
        float ang=atan(xy.y,xy.x);
        float arms=0.5+0.5*sin(ang*2.0+log(r+0.001)*9.0);
        float storm=smoothstep(0.38,0.05,r)*(0.55+0.45*arms)*smoothstep(0.012,0.04,r);
        a=max(a*0.7,storm);
      }
      a*=1.0-smoothstep(0.92,1.0,abs(d.y))*0.5;
      if(uKind==9) cc=srgb(235.0,225.0,170.0);
      if(uKind==4) cc=srgb(120.0,110.0,100.0);
    }
    gl_FragColor=vec4(cc,clamp(a,0.0,1.0));
    return;
  }

  vec3 col=vec3(0.5); float spec=0.0; vec3 emis=vec3(0.0); float h=0.5; float land=1.0; float vegOk=1.0;
  float moist=fbm(d*2.4+uSeed*1.7+5.0,4)*0.5+0.5;

  if(uKind==0||uKind==11||uKind==15){
    // rocky, shattered, moons: dust, maria and craters
    float n=fbm(p*2.0,uOct);
    vec3 a=srgb(128.0,120.0,112.0), b=srgb(70.0,66.0,62.0);
    float v=uKind==15?uVar:uVar;
    if(v>0.5&&v<1.5){ a=srgb(150.0,110.0,80.0); b=srgb(90.0,60.0,45.0); }
    if(v>1.5&&v<2.5){ a=srgb(170.0,150.0,120.0); b=srgb(110.0,80.0,60.0); }
    if(v>2.5&&v<3.5){ a=srgb(80.0,78.0,82.0); b=srgb(40.0,38.0,44.0); }
    if(uKind==15){
      if(v>3.5&&v<4.5){ a=srgb(225.0,232.0,240.0); b=srgb(150.0,170.0,190.0); }
      if(v>4.5&&v<5.5){ a=srgb(230.0,200.0,90.0); b=srgb(160.0,90.0,40.0); }
      if(v>5.5&&v<6.5){ a=srgb(140.0,160.0,190.0); b=srgb(70.0,80.0,110.0); }
      if(v>6.5&&v<7.5){ a=srgb(235.0,200.0,120.0); b=srgb(170.0,120.0,60.0); }
      if(v>7.5&&v<8.5){ a=srgb(250.0,215.0,80.0); b=srgb(235.0,185.0,50.0); }
      if(v>8.5){ a=srgb(215.0,170.0,245.0); b=srgb(120.0,210.0,220.0); }
    }
    float maria=smoothstep(0.0,0.25,fbm(p*0.9+3.0,4));
    col=mix(a,b,maria*0.8);
    col*=0.85+0.3*n;
    float cr=craters(p*1.3,1.0);
    h=0.55+cr*0.6+n*0.15;
    col*=1.0+cr*0.5;
    vec3 w=worley(p*3.0);
    float ray=smoothstep(0.08,0.0,w.x)*step(0.85,w.z);
    col=mix(col,col*1.3+0.08,ray*0.5);
    if(uKind==11){
      float r=ridged(p*3.0,5);
      float glow=smoothstep(0.62,0.85,r);
      emis=mix(vec3(0.0),srgb(255.0,120.0,30.0),glow);
      col=mix(col,srgb(60.0,30.0,20.0),glow*0.5);
    }
    if(uKind==15&&v>4.5&&v<5.5){
      float vol=smoothstep(0.1,0.0,worley(p*4.0).x);
      col=mix(col,srgb(60.0,30.0,10.0),vol); emis+=srgb(255.0,110.0,20.0)*vol*0.8;
    }
    if(uKind==15&&v>8.5){
      // the Glim moon (Alien Forge pack): pastel swirls dotted with glowing bubbles
      float sw=fbm(p*2.0+vec3(fbm(p*1.5,3)*2.0),4);
      col=mix(a,b,smoothstep(-0.3,0.3,sw));
      vec3 bw=worley(p*3.4);
      float bub=smoothstep(0.16,0.1,bw.x);
      col=mix(col,srgb(255.0,230.0,255.0),bub*0.6); emis+=srgb(220.0,140.0,255.0)*bub*0.7;
      h=0.55+bub*0.2;
    }
    if(uKind==15&&v>7.5&&v<8.5){
      // the cheese moon (silly pack): smooth yellow with round holes
      vec3 hw=worley(p*2.6);
      float hole=smoothstep(0.2,0.12,hw.x);
      col=mix(a,b,fbm(p*3.0,3)*0.5+0.5);
      col=mix(col,srgb(190.0,140.0,30.0),hole);
      h=0.6-hole*0.5;
    }
    if(uKind==15&&v>3.5&&v<4.5){ float l=pow(1.0-abs(snoise(p*3.0)),14.0); col=mix(col,srgb(150.0,80.0,50.0),l*0.7); spec=0.2; }
    land=uKind==15?0.0:1.0;
  } else if(uKind==1){
    // desert: sand seas, dunes, canyons
    vec3 s1=srgb(210.0,140.0,80.0), s2=srgb(160.0,80.0,45.0);
    if(uVar>0.5&&uVar<1.5){ s1=srgb(225.0,195.0,140.0); s2=srgb(180.0,140.0,90.0); }
    if(uVar>1.5&&uVar<2.5){ s1=srgb(235.0,225.0,205.0); s2=srgb(190.0,170.0,150.0); }
    if(uVar>2.5){ s1=srgb(120.0,90.0,80.0); s2=srgb(70.0,50.0,45.0); }
    float n=fbm(p*1.6,uOct);
    col=mix(s1,s2,smoothstep(-0.4,0.5,n));
    float duneZone=smoothstep(0.0,-0.3,n);
    float dunes=sin(dot(d,normalize(vec3(1.0,0.2,0.4)))*140.0+fbm(p*4.0,4)*10.0);
    dunes=pow(dunes*0.5+0.5,3.0);
    col*=1.0+duneZone*(dunes-0.4)*0.18;
    vec3 wp=p*2.2+vec3(fbm(p*2.0,4),fbm(p*2.0+7.0,4),0.0)*0.5;
    float canyon=pow(1.0-abs(snoise(wp)),12.0)*smoothstep(-0.1,0.3,n);
    col=mix(col,s2*0.55,canyon*0.85);
    float cr=craters(p,0.4);
    h=0.5+n*0.25+duneZone*dunes*0.06-canyon*0.35+cr*0.3;
    float cap=smoothstep(0.9,0.96,abs(d.y)+fbm(p*5.0,3)*0.05);
    col=mix(col,vec3(0.95),cap);
    land=1.0;
  } else if(uKind==2){
    // ice: cracked shell
    vec3 b1=srgb(230.0,238.0,245.0), b2=srgb(175.0,200.0,220.0);
    vec3 crk=srgb(150.0,85.0,55.0);
    if(uVar>0.5&&uVar<1.5){ crk=srgb(60.0,110.0,170.0); }
    if(uVar>1.5&&uVar<2.5){ b1=srgb(240.0,235.0,225.0); b2=srgb(205.0,190.0,175.0); crk=srgb(170.0,90.0,90.0); }
    if(uVar>2.5){ b1=srgb(205.0,230.0,240.0); b2=srgb(130.0,180.0,205.0); crk=srgb(40.0,70.0,110.0); }
    float n=fbm(p*1.8,uOct);
    col=mix(b1,b2,smoothstep(-0.5,0.6,n));
    vec3 wp=p*1.5+fbm(p*1.5,4)*0.6;
    float lines=0.0;
    lines=max(lines,pow(1.0-abs(snoise(wp*2.0)),24.0));
    lines=max(lines,pow(1.0-abs(snoise(wp*4.3+3.0)),30.0)*0.8);
    lines=max(lines,pow(1.0-abs(snoise(wp*9.0+9.0)),36.0)*0.5);
    col=mix(col,crk,lines*0.85);
    col=mix(col,crk*0.9+0.1,smoothstep(0.3,0.6,fbm(p*0.8+2.0,4))*0.35);
    h=0.55+n*0.1-lines*0.25;
    spec=0.35*(1.0-lines);
    land=0.0; vegOk=0.0;
  } else if(uKind==3){
    col=earthy(d,p,0.28+uVar*0.02,spec,h,land);
  } else if(uKind==4){
    // lava: dark crust, glowing cracks and lakes
    float n=fbm(p*2.0,uOct);
    float r=ridged(p*3.2+fbm(p*1.8,4)*0.7,6);
    vec3 crust=mix(srgb(18.0,14.0,12.0),srgb(70.0,52.0,40.0),n*0.5+0.5);
    if(uVar>0.5&&uVar<1.5) crust=mix(srgb(30.0,20.0,25.0),srgb(80.0,50.0,60.0),n*0.5+0.5);
    if(uVar>1.5&&uVar<2.5) crust=mix(srgb(40.0,38.0,30.0),srgb(110.0,100.0,60.0),n*0.5+0.5);
    float cracks=smoothstep(0.58,0.86,r);
    float lakes=smoothstep(0.22,0.38,-n);
    float glow=max(cracks,lakes);
    vec3 hot=uVar>2.5?srgb(90.0,190.0,255.0):srgb(255.0,85.0,12.0);
    col=mix(crust,hot*0.6,glow*0.7);
    emis=hot*glow*0.8+vec3(1.0,0.75,0.4)*pow(glow,4.0)*0.25;
    h=0.55+n*0.3-glow*0.25;
    land=0.0; vegOk=0.0;
  } else if(uKind==5){
    col=earthy(d,p,0.0+uVar*0.03,spec,h,land);
    // rivers
    float riv=pow(1.0-abs(snoise(p*3.0+fbm(p*2.0,3)*0.6)),40.0)*land;
    col=mix(col,srgb(30.0,90.0,120.0),riv*0.8); spec=max(spec,riv);
  } else if(uKind==6||uKind==7){
    // gas and ice giants: bands and a storm spot
    vec3 c1,c2,c3;
    if(uKind==6){
      c1=srgb(232.0,214.0,180.0); c2=srgb(180.0,120.0,80.0); c3=srgb(140.0,80.0,55.0);
      if(uVar>0.5&&uVar<1.5){ c1=srgb(240.0,222.0,170.0); c2=srgb(205.0,170.0,110.0); c3=srgb(170.0,140.0,90.0); }
      if(uVar>1.5&&uVar<2.5){ c1=srgb(225.0,200.0,240.0); c2=srgb(150.0,100.0,190.0); c3=srgb(90.0,60.0,140.0); }
      if(uVar>2.5){ c1=srgb(200.0,240.0,225.0); c2=srgb(90.0,170.0,160.0); c3=srgb(40.0,110.0,120.0); }
    } else {
      c1=srgb(170.0,225.0,235.0); c2=srgb(120.0,190.0,215.0); c3=srgb(60.0,110.0,190.0);
      if(uVar>0.5&&uVar<1.5){ c1=srgb(120.0,160.0,240.0); c2=srgb(70.0,110.0,215.0); c3=srgb(30.0,50.0,140.0); }
      if(uVar>1.5&&uVar<2.5){ c1=srgb(190.0,240.0,220.0); c2=srgb(140.0,210.0,200.0); c3=srgb(80.0,150.0,160.0); }
      if(uVar>2.5){ c1=srgb(210.0,220.0,245.0); c2=srgb(160.0,175.0,225.0); c3=srgb(100.0,110.0,190.0); }
    }
    vec3 sc=normalize(vec3(0.6,-0.32,0.7)+hash33(uSeed)*0.3);
    float spotAmt=uKind==6?max(uSpot,0.55):uSpot;
    vec3 q=swirl(d,sc,5.0*spotAmt,0.09);
    float y=q.y+fbm(q*vec3(2.0,7.0,2.0)+uSeed,5)*0.05+fbm(q*vec3(5.0,26.0,5.0)+uSeed,4)*0.012;
    float freq=uKind==6?7.0+uVar:4.0+uVar*0.5;
    float band=sin(y*PI*freq+fbm(q*vec3(1.5,4.0,1.5),3)*1.2);
    float band2=sin(y*PI*freq*2.7+1.3);
    float contrast=uKind==6?1.0:0.35;
    col=mix(c1,c2,smoothstep(-0.6,0.6,band)*contrast);
    col=mix(col,c3,smoothstep(0.55,0.95,band2)*0.35*contrast);
    float turb=fbm(vec3(q.x*4.0,y*40.0,q.z*4.0)+uSeed,uOct);
    col*=0.93+0.14*turb;
    // the spot
    vec2 xy=localXY(d,sc);
    float e=length(vec2(xy.x/0.17,xy.y/0.095))/max(spotAmt,0.3);
    vec3 spotCol=uKind==6?srgb(200.0,95.0,60.0):srgb(25.0,40.0,110.0);
    float inside=smoothstep(1.0,0.75,e);
    col=mix(col,spotCol*(0.85+0.15*sin(e*14.0)),inside*(uKind==6?0.9:0.8)*step(0.01,spotAmt));
    col=mix(col,vec3(1.0),smoothstep(1.05,0.95,e)*smoothstep(0.85,0.95,e)*0.25*step(0.01,spotAmt));
    h=0.5; land=0.0; vegOk=0.0;
    // gas giant poles a little darker
    col*=1.0-smoothstep(0.75,1.0,abs(d.y))*0.25;
  } else if(uKind==8){
    // crystal: facets and glowing veins
    vec3 w=worley(p*4.0);
    vec3 w2=worley(p*11.0+5.0);
    vec3 ca=srgb(170.0,120.0,235.0), cb=srgb(90.0,230.0,240.0);
    if(uVar>0.5&&uVar<1.5){ ca=srgb(240.0,120.0,190.0); cb=srgb(255.0,210.0,240.0); }
    if(uVar>1.5&&uVar<2.5){ ca=srgb(230.0,240.0,255.0); cb=srgb(150.0,200.0,255.0); }
    if(uVar>2.5){ ca=srgb(120.0,240.0,150.0); cb=srgb(230.0,255.0,140.0); }
    col=mix(ca,cb,w.z);
    col*=0.55+0.5*fract(w2.z*7.0);
    float edge=smoothstep(0.0,0.06,w.y-w.x);
    float edge2=smoothstep(0.0,0.04,w2.y-w2.x);
    col*=0.55+0.45*edge;
    h=0.25+0.55*w.z+0.15*w2.z-(1.0-edge)*0.2-(1.0-edge2)*0.05;
    emis=mix(cb,vec3(1.0),0.3)*(1.0-edge)*0.35;
    spec=0.85*edge;
    land=0.0; vegOk=0.0;
  } else if(uKind==9){
    // toxic swamp
    float n=fbm(p*2.2,uOct);
    vec3 l1=srgb(110.0,100.0,40.0), l2=srgb(60.0,60.0,30.0), wat=srgb(90.0,120.0,40.0);
    if(uVar>0.5&&uVar<1.5){ l1=srgb(120.0,80.0,110.0); l2=srgb(70.0,40.0,70.0); wat=srgb(150.0,60.0,140.0); }
    if(uVar>1.5&&uVar<2.5){ l1=srgb(150.0,130.0,60.0); l2=srgb(100.0,80.0,40.0); wat=srgb(200.0,180.0,40.0); }
    if(uVar>2.5){ l1=srgb(60.0,90.0,70.0); l2=srgb(30.0,50.0,40.0); wat=srgb(60.0,200.0,120.0); }
    float sw=smoothstep(0.02,-0.08,n+fbm(p*8.0,3)*0.08);
    col=mix(l1,l2,smoothstep(-0.2,0.5,fbm(p*5.0,4)));
    float streak=pow(1.0-abs(snoise(p*6.0)),8.0);
    col=mix(col,srgb(190.0,180.0,60.0),streak*0.25);
    col=mix(col,wat,sw);
    spec=sw*0.7;
    emis=wat*sw*smoothstep(0.4,0.8,fbm(p*12.0,3)+0.5)*0.4;
    h=0.5+n*0.25-sw*0.1;
    land=1.0-sw;
  } else if(uKind==10){
    // eyeball: hot side faces the sun (direction -x), ice at night, life in the ring between
    vec3 D0=vec3(-1.0,0.0,0.0);
    float c=dot(d,D0)+fbm(p*3.0,4)*0.12;
    float s; float hh; float ll;
    vec3 ring=earthy(d,p,0.05,s,hh,ll);
    vec3 hot=mix(srgb(230.0,170.0,90.0),srgb(170.0,90.0,50.0),fbm(p*3.0,uOct)*0.5+0.5);
    if(uVar>1.5) hot=mix(srgb(20.0,70.0,120.0),srgb(10.0,40.0,80.0),fbm(p*3.0,4)*0.5+0.5);
    vec3 ice=mix(srgb(230.0,240.0,250.0),srgb(180.0,200.0,225.0),fbm(p*4.0,4)*0.5+0.5);
    float wHot=smoothstep(0.25,0.55,c), wIce=smoothstep(-0.25,-0.55,c);
    col=mix(ring,hot,wHot); col=mix(col,ice,wIce);
    spec=mix(s,uVar>1.5?1.0:0.0,wHot)*(1.0-wIce)+wIce*0.25;
    h=mix(hh,0.5+fbm(p*4.0,4)*0.2,max(wHot,wIce));
    land=ll*(1.0-wHot)*(1.0-wIce);
    float ringGlow=smoothstep(0.35,0.0,abs(c+0.05));
    col=mix(col,col*1.08,ringGlow);
  } else if(uKind==16){
    // pizza planet (silly pack): melted cheese, tomato sauce showing through, pepperoni and basil
    float n=fbm(p*3.0,uOct);
    col=mix(srgb(250.0,205.0,90.0),srgb(235.0,165.0,55.0),n*0.5+0.5);
    float sauce=smoothstep(0.15,0.35,fbm(p*1.6+7.0,4));
    col=mix(col,srgb(200.0,55.0,30.0),sauce*0.8);
    vec3 pw=worley(p*2.2);
    float pep=smoothstep(0.24,0.2,pw.x);
    col=mix(col,srgb(165.0,35.0,30.0)*(0.85+0.2*fbm(p*12.0,2)),pep);
    vec3 bw=worley(p*5.0+11.0);
    float basil=smoothstep(0.1,0.07,bw.x)*step(0.7,bw.z);
    col=mix(col,srgb(40.0,120.0,40.0),basil);
    spec=0.35*(1.0-sauce); h=0.5+pep*0.15+n*0.1; land=1.0; vegOk=0.0;
  } else if(uKind==17){
    // Hive planet (Alien Forge pack): dark purple six-sided cells with glowing veins between them
    vec3 cw=worley(p*3.2);
    float edge=smoothstep(0.06,0.0,cw.y-cw.x);
    float n=fbm(p*2.5,uOct);
    col=mix(srgb(70.0,25.0,95.0),srgb(120.0,50.0,150.0),n*0.5+0.5);
    col=mix(col,srgb(40.0,10.0,55.0),smoothstep(0.0,0.4,cw.x));
    col=mix(col,srgb(200.0,110.0,255.0),edge);
    emis+=srgb(190.0,80.0,255.0)*edge*0.9;
    spec=0.4; h=0.55-edge*0.2+n*0.1; land=1.0; vegOk=0.0;
  } else {
    // cube, donut, ring world: a friendly green-and-blue world
    float sea=uKind==14?0.05:-0.05;
    col=earthy(d,p,sea+uVar*0.05,spec,h,land);
    if(uKind==13&&uVar>2.5){ col=mix(col,srgb(250.0,170.0,200.0),land*0.5); }
  }

  // the tint: a colour shift of the painting (not the plants, they follow the sun)
  col=clamp(hueShift(col,uTint),0.0,1.0);
  emis=clamp(hueShift(emis,uKind==4?0.0:uTint*0.5),0.0,1.0);

  // life and effects
  float detail=fbm(p*14.0,3)*0.5+0.5;
  float vegAmt=uKind==5?0.95:uKind==10?0.0:0.0;
  if(uLife==2||uLife==4) vegAmt=max(vegAmt,0.8*uLifeAmt);
  if(uLife==8||uLife==7) vegAmt=max(vegAmt,0.45*uLifeAmt);
  if(uKind==10&&(uLife==2||uLife==4||uLife==8)) vegAmt=0.9*uLifeAmt;
  vegAmt=max(vegAmt,uTerra*0.7);
  if(uKind==14) vegAmt=max(vegAmt,0.85);
  float veg=land*vegOk*smoothstep(0.32,0.6,moist+(1.0-abs(d.y))*0.15)*(1.0-smoothstep(0.75,0.95,h));
  vec3 plant=uPlants*(0.75+0.5*detail);
  col=mix(col,plant,veg*vegAmt);
  if(uLife==1){
    float m=smoothstep(0.55,0.75,fbm(p*6.0+11.0,4)+0.5)*uLifeAmt;
    col=mix(col,mix(srgb(60.0,200.0,170.0),srgb(220.0,110.0,160.0),moist),m*0.35*(1.0-land*0.6));
    emis+=srgb(60.0,220.0,180.0)*m*0.15*spec;
  }
  if(uLife==3){
    float pat=pow(0.5+0.5*sin(dot(d,vec3(30.0,4.0,20.0))+fbm(p*5.0,4)*6.0),6.0);
    col=mix(col,col+srgb(20.0,60.0,60.0),pat*spec*0.6*uLifeAmt);
    emis+=srgb(40.0,200.0,220.0)*pat*spec*0.3*uLifeAmt;
  }
  if(uLife==5){
    vec3 cell=floor(d*90.0);
    float sp=step(0.985,hash13(cell+uSeed))*uLifeAmt;
    col=mix(col,srgb(255.0,170.0,220.0),sp*0.7);
    emis+=srgb(255.0,120.0,210.0)*sp*0.8;
  }
  if(uLife==6){ emis*=1.0+2.5*uLifeAmt; }
  if(uLife==7){
    float lon=atan(d.z,-d.x)*8.0, lt=asin(d.y)*8.0;
    vec2 g=abs(fract(vec2(lon,lt)*6.0)-0.5);
    float grid=(1.0-smoothstep(0.0,0.04,min(g.x,g.y)))*smoothstep(0.1,0.35,fbm(p*3.0,4))*max(land,0.2);
    emis+=srgb(120.0,220.0,255.0)*grid*0.8*uLifeAmt;
    vec2 f=fract(vec2(lon,lt)*3.0);
    float panel=step(0.6,hash13(floor(vec3(lon,lt,0.0)*3.0)))*step(0.1,f.x)*step(0.1,f.y)*land*smoothstep(0.0,0.3,fbm(p*3.0,4));
    col=mix(col,srgb(30.0,40.0,90.0),panel*0.6*uLifeAmt);
  }
  if(uLife==8){
    float coast=1.0-smoothstep(0.0,0.6,h-0.5);
    float town=smoothstep(0.15,0.55,fbm(p*7.0,4)+coast*0.3)*land;
    float dots=smoothstep(0.55,0.95,hash13(floor(d*420.0)))*0.6+smoothstep(0.2,0.7,fbm(p*40.0,3)+0.3)*0.6;
    float lights=town*dots;
    float roads=pow(1.0-abs(snoise(p*9.0)),26.0)*town;
    emis+=srgb(255.0,190.0,110.0)*(lights+roads*0.7)*1.0*uLifeAmt;
    col=mix(col,srgb(120.0,115.0,110.0),town*0.25*uLifeAmt);
  }
  if(uVolcano>0.0){
    vec3 w=worley(p*3.2+2.0);
    float cone=smoothstep(0.22,0.0,w.x)*step(0.55,w.z);
    float vent=smoothstep(0.06,0.0,w.x)*step(0.55,w.z);
    col=mix(col,srgb(40.0,30.0,25.0),cone*0.7);
    float flow=pow(1.0-abs(snoise(p*7.0)),10.0)*cone;
    emis+=srgb(255.0,100.0,20.0)*(vent+flow*0.7)*uVolcano;
    h+=cone*0.25-vent*0.2;
  }

  if(uOut==0) gl_FragColor=vec4(col,clamp(spec,0.0,1.0));
  else gl_FragColor=vec4(clamp(emis,0.0,1.0),clamp(h,0.0,1.0));
}
`;
/** The sky panorama: nebulae, the Milky Way, a close galaxy and faint stars, by background number. */
var SKY_BAKE_FRAG = `
precision highp float;
varying vec2 vUv;
uniform int uBg; uniform vec3 uSeed; uniform int uOct;
${NOISE}
${DIR_UV}
vec3 srgb(float r,float g,float b){ return vec3(r,g,b)/255.0; }
vec3 nebula(vec3 d,vec3 c1,vec3 c2,vec3 c3,float amt,float scale){
  vec3 p=d*scale+uSeed;
  vec3 w=vec3(fbm(p,4),fbm(p+5.2,4),fbm(p+9.1,4));
  float n=fbm(p+w*1.4,uOct);
  float n2=fbm(p*2.0-w,uOct);
  float dens=smoothstep(-0.1,0.7,n)*amt;
  vec3 col=mix(c1,c2,smoothstep(-0.3,0.5,n2));
  col=mix(col,c3,smoothstep(0.35,0.8,n)*0.7);
  float dust=smoothstep(0.1,0.5,fbm(p*3.0+w,5));
  return col*dens*(1.0-dust*0.6);
}
void main(){
  vec3 d=uvToDir(vUv);
  vec3 col=srgb(2.0,3.0,8.0);
  // faint background stars
  for(int k=0;k<3;k++){
    float sc=180.0+float(k)*190.0;
    vec3 cell=floor(d*sc);
    float hsh=hash13(cell+uSeed+float(k)*17.0);
    vec3 off=hash33(cell+uSeed)-0.5;
    float dist=length(fract(d*sc)-0.5-off*0.6);
    float star=step(0.992-float(k)*0.002,hsh)*smoothstep(0.35,0.0,dist);
    vec3 tint=mix(vec3(0.7,0.8,1.0),vec3(1.0,0.85,0.7),fract(hsh*31.0));
    col+=tint*star*(0.5-float(k)*0.12);
  }
  if(uBg==0){
    col+=nebula(d,srgb(70.0,20.0,110.0),srgb(160.0,40.0,140.0),srgb(60.0,110.0,220.0),0.55,1.4);
  } else if(uBg==1||uBg==2){
    vec3 nrm=normalize(vec3(0.3,1.0,0.25));
    float b=dot(d,nrm);
    float band=exp(-b*b*(uBg==1?22.0:40.0));
    vec3 p=d*3.0+uSeed;
    float clumps=fbm(p,uOct)*0.5+0.5;
    float lanes=smoothstep(0.3,0.7,fbm(p*1.7+3.0,5)+0.5)*exp(-b*b*80.0);
    vec3 mw=mix(srgb(90.0,95.0,130.0),srgb(210.0,180.0,140.0),clumps)*band*(0.35+0.5*clumps);
    mw*=1.0-lanes*0.8;
    vec3 core=normalize(vec3(0.8,-0.25,0.5));
    mw+=srgb(255.0,200.0,140.0)*pow(max(dot(d,core),1e-6),40.0)*0.5*band;
    col+=mw*(uBg==1?1.0:0.45);
    float sp=smoothstep(0.9965,1.0,hash13(floor(d*600.0)+uSeed))*band;
    col+=vec3(0.8)*sp;
    if(uBg==2){
      vec3 gc=normalize(vec3(-0.5,0.35,-0.8));
      vec3 e1=normalize(cross(gc,vec3(0.2,1.0,0.1))); vec3 e2=cross(gc,e1);
      vec2 xy=vec2(dot(d,e1),dot(d,e2));
      xy=vec2(xy.x*cos(0.5)-xy.y*sin(0.5),xy.x*sin(0.5)+xy.y*cos(0.5));
      xy.y*=2.2;
      float r=length(xy); float a=atan(xy.y,xy.x);
      float arms=pow(0.5+0.5*cos(2.0*a-log(r+0.001)*5.0),2.0);
      float disc=exp(-r/0.09)*step(0.0,dot(d,gc));
      float n=fbm(vec3(xy*20.0,1.0),4)*0.5+0.5;
      vec3 g=mix(srgb(120.0,150.0,255.0),srgb(255.0,210.0,170.0),exp(-r/0.03));
      col+=g*disc*(0.25+0.9*arms*n)+srgb(255.0,230.0,190.0)*exp(-r/0.012)*1.4*step(0.0,dot(d,gc));
    }
  } else if(uBg==3){
    col*=0.6;
    col+=nebula(d,srgb(10.0,14.0,40.0),srgb(25.0,20.0,50.0),srgb(40.0,50.0,90.0),0.25,1.0);
  } else if(uBg==4){
    col+=nebula(d,srgb(10.0,60.0,120.0),srgb(30.0,160.0,180.0),srgb(160.0,230.0,255.0),0.55,1.3);
  } else if(uBg==5){
    col+=nebula(d,srgb(130.0,25.0,25.0),srgb(220.0,90.0,40.0),srgb(255.0,190.0,120.0),0.55,1.2);
    col+=nebula(d.zxy,srgb(20.0,30.0,80.0),srgb(40.0,60.0,140.0),srgb(80.0,120.0,200.0),0.18,2.0);
  } else if(uBg==6){
    col+=nebula(d,srgb(20.0,90.0,60.0),srgb(120.0,180.0,60.0),srgb(240.0,210.0,110.0),0.5,1.4);
  } else {
    vec3 a=nebula(d,srgb(200.0,60.0,140.0),srgb(60.0,120.0,230.0),srgb(120.0,240.0,200.0),0.45,1.2);
    vec3 b=nebula(d.yzx,srgb(240.0,160.0,60.0),srgb(150.0,60.0,220.0),srgb(255.0,255.0,255.0),0.3,1.8);
    col+=a+b;
  }
  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}
`;
//#endregion
//#region src/games/trader/forge/viewer/bake.ts
/**
* Draws the stand-in pictures on the GPU into render targets, a few each frame, and keeps them by what they show so a
* changed planet doesn't redraw the others (and switching back is instant).
*/
var KEEP_UNUSED = 10;
var Baker = class {
	renderer;
	scene = new Scene();
	camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
	quad;
	planetMat;
	skyMat;
	entries = /* @__PURE__ */ new Map();
	queue = [];
	unused = [];
	size;
	octaves;
	anisotropy;
	constructor(renderer, size, octaves, anisotropy) {
		this.renderer = renderer;
		this.size = size;
		this.octaves = octaves;
		this.anisotropy = anisotropy;
		this.planetMat = new ShaderMaterial({
			vertexShader: BAKE_VERT,
			fragmentShader: PLANET_BAKE_FRAG,
			uniforms: {
				uKind: { value: 0 },
				uSeed: { value: new Vector3() },
				uVar: { value: 0 },
				uTint: { value: 0 },
				uPlants: { value: new Color() },
				uLife: { value: 0 },
				uLifeAmt: { value: 1 },
				uVolcano: { value: 0 },
				uTerra: { value: 0 },
				uOut: { value: 0 },
				uCloud: { value: 0 },
				uOct: { value: octaves },
				uSpot: { value: 0 }
			},
			depthTest: false,
			depthWrite: false
		});
		this.skyMat = new ShaderMaterial({
			vertexShader: BAKE_VERT,
			fragmentShader: SKY_BAKE_FRAG,
			uniforms: {
				uBg: { value: 0 },
				uSeed: { value: new Vector3() },
				uOct: { value: octaves }
			},
			depthTest: false,
			depthWrite: false
		});
		this.quad = new Mesh(new PlaneGeometry(2, 2), this.planetMat);
		this.quad.frustumCulled = false;
		this.scene.add(this.quad);
	}
	target(w, h) {
		const rt = new WebGLRenderTarget(w, h, {
			type: UnsignedByteType,
			format: RGBAFormat,
			depthBuffer: false,
			generateMipmaps: true,
			minFilter: LinearMipmapLinearFilter,
			magFilter: LinearFilter,
			wrapS: RepeatWrapping,
			wrapT: ClampToEdgeWrapping,
			anisotropy: this.anisotropy
		});
		rt.texture.colorSpace = "";
		return rt;
	}
	draw(mat, rt) {
		this.quad.material = mat;
		const prev = this.renderer.getRenderTarget();
		this.renderer.setRenderTarget(rt);
		this.renderer.render(this.scene, this.camera);
		this.renderer.setRenderTarget(prev);
	}
	/** The maps for a planet (or moon): drawn now if `now`, else soon. Call `release` with the same spec when done. */
	planet(spec, now = false) {
		const key = `p|${JSON.stringify(spec)}|${this.size}`;
		let e = this.entries.get(key);
		if (!e) {
			const w = spec.kind === "moon" ? Math.max(256, this.size / 2) : this.size;
			const rts = [this.target(w, w / 2), this.target(w, w / 2)];
			const hasClouds = spec.clouds !== "none" && spec.kind !== "moon";
			if (hasClouds) rts.push(this.target(w / 2, w / 4));
			const maps = {
				albedo: rts[0].texture,
				extra: rts[1].texture,
				clouds: hasClouds ? rts[2].texture : null,
				ready: false
			};
			const entry = {
				key,
				rts,
				maps,
				refs: 0,
				job: null
			};
			entry.job = () => {
				const u = this.planetMat.uniforms;
				u.uKind.value = KIND_ID[spec.kind] ?? 0;
				const s = spec.seed;
				u.uSeed.value.set(s * 12.9898 % 19 + 3, s * 78.233 % 23 + 5, s * 37.719 % 17 + 7);
				u.uVar.value = spec.surface;
				u.uTint.value = spec.tint / 8 * Math.PI * 2;
				u.uPlants.value.setHex(spec.plants, "");
				u.uLife.value = LIFE_ID[spec.life] ?? 0;
				u.uLifeAmt.value = spec.lifeAmt;
				u.uVolcano.value = spec.volcano;
				u.uTerra.value = spec.terraformer;
				u.uCloud.value = CLOUD_ID[spec.clouds] ?? 0;
				u.uSpot.value = spec.clouds === "spot" ? 1 : spec.clouds === "storms" ? .6 : 0;
				u.uOct.value = this.octaves;
				for (let i = 0; i < rts.length; i++) {
					u.uOut.value = i;
					this.draw(this.planetMat, rts[i]);
				}
				maps.ready = true;
				entry.job = null;
			};
			this.entries.set(key, entry);
			this.queue.push(entry);
			e = entry;
		}
		e.refs++;
		this.unused = this.unused.filter((k) => k !== key);
		if (now && e.job) {
			e.job();
			this.queue = this.queue.filter((x) => x !== e);
		}
		return e.maps;
	}
	release(maps) {
		for (const e of this.entries.values()) {
			if (e.maps !== maps) continue;
			e.refs = Math.max(0, e.refs - 1);
			if (e.refs === 0) {
				this.unused.push(e.key);
				while (this.unused.length > KEEP_UNUSED) this.drop(this.unused.shift());
			}
			return;
		}
	}
	drop(key) {
		const e = this.entries.get(key);
		if (!e || e.refs > 0) return;
		for (const rt of e.rts) rt.dispose();
		this.entries.delete(key);
		this.queue = this.queue.filter((x) => x !== e);
	}
	/** A sky panorama (drawn at once: there is only one). The caller owns it. */
	sky(background, width) {
		const rt = this.target(width, width / 2);
		this.skyMat.uniforms.uBg.value = background;
		this.skyMat.uniforms.uSeed.value.set(background * 3.7 + 1, background * 1.3 + 2, background * 5.1 + 3);
		this.draw(this.skyMat, rt);
		return rt;
	}
	/** Something is still waiting to be drawn. */
	get busy() {
		return this.queue.length > 0;
	}
	/** Draws waiting pictures: all of them, or until `ms` have passed (at least one). */
	run(ms = Infinity) {
		const start = performance.now();
		while (this.queue.length) {
			this.queue.shift().job?.();
			if (performance.now() - start > ms) break;
		}
	}
	dispose() {
		for (const e of this.entries.values()) for (const rt of e.rts) rt.dispose();
		this.entries.clear();
		this.queue = [];
		this.planetMat.dispose();
		this.skyMat.dispose();
		this.quad.geometry.dispose();
	}
};
//#endregion
//#region src/games/trader/forge/viewer/camera.ts
/** The camera: drag, zoom and keys (OrbitControls), smooth flights to a planet that then follow it, and the cinematic tour. */
var ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
var pose = () => ({
	pos: new Vector3(),
	target: new Vector3()
});
var CameraRig = class {
	camera;
	controls;
	/** Gives the followed thing's position now (a planet as it goes round). */
	follow = null;
	lastFollow = new Vector3();
	flight = null;
	shots = [];
	shotIdx = 0;
	shotT = 0;
	blendFrom = null;
	touring = false;
	/** Called when the pupil takes over (drags), so the tour can say it stopped. */
	onTakeOver = null;
	tmp = pose();
	constructor(camera, dom, interactive) {
		this.camera = camera;
		this.controls = new OrbitControls(camera, dom);
		this.controls.enableDamping = true;
		this.controls.dampingFactor = .08;
		this.controls.enablePan = false;
		this.controls.rotateSpeed = .6;
		this.controls.zoomSpeed = .9;
		this.controls.enabled = interactive;
		this.controls.addEventListener("start", () => {
			this.flight = null;
			if (this.touring) {
				this.touring = false;
				this.follow = null;
				this.onTakeOver?.();
			}
		});
	}
	/** Fly (or jump, with `instant`) to a pose given live, then keep following `follow` if given. */
	flyTo(to, follow, dur, minDist) {
		this.touring = false;
		this.follow = null;
		this.controls.minDistance = minDist;
		const from = {
			pos: this.camera.position.clone(),
			target: this.controls.target.clone()
		};
		if (dur <= 0) {
			to(this.tmp);
			this.camera.position.copy(this.tmp.pos);
			this.controls.target.copy(this.tmp.target);
			this.startFollow(follow);
			return;
		}
		this.flight = {
			from,
			to,
			t: 0,
			dur
		};
		this.pendingFollow = follow;
	}
	pendingFollow = null;
	startFollow(f) {
		this.follow = f;
		if (f) this.lastFollow.copy(f());
	}
	startTour(shots) {
		if (!shots.length) return;
		this.shots = shots;
		this.shotIdx = 0;
		this.shotT = 0;
		this.flight = null;
		this.follow = null;
		this.blendFrom = {
			pos: this.camera.position.clone(),
			target: this.controls.target.clone()
		};
		this.touring = true;
		this.controls.minDistance = .5;
	}
	stopTour() {
		if (!this.touring) return;
		this.touring = false;
	}
	/** Turn round the target (radians) and zoom (factor), for the keys. */
	nudge(dTheta, dPhi, zoom) {
		this.flight = null;
		if (this.touring) {
			this.touring = false;
			this.onTakeOver?.();
		}
		const off = this.camera.position.clone().sub(this.controls.target);
		const sph = new Spherical().setFromVector3(off);
		sph.theta += dTheta;
		sph.phi = MathUtils.clamp(sph.phi + dPhi, .05, Math.PI - .05);
		sph.radius = MathUtils.clamp(sph.radius * zoom, this.controls.minDistance, this.controls.maxDistance);
		off.setFromSpherical(sph);
		this.camera.position.copy(this.controls.target).add(off);
	}
	update(dt) {
		if (this.touring && this.shots.length) {
			let shot = this.shots[this.shotIdx];
			this.shotT += dt;
			if (this.shotT > shot.dur) {
				this.blendFrom = {
					pos: this.camera.position.clone(),
					target: this.controls.target.clone()
				};
				this.shotT = 0;
				this.shotIdx = (this.shotIdx + 1) % this.shots.length;
				shot = this.shots[this.shotIdx];
			}
			shot.at(this.shotT / shot.dur, this.tmp);
			if (this.blendFrom) {
				const b = ease(Math.min(1, this.shotT / 3));
				this.tmp.pos.lerpVectors(this.blendFrom.pos, this.tmp.pos, b);
				this.tmp.target.lerpVectors(this.blendFrom.target, this.tmp.target, b);
			}
			this.camera.position.copy(this.tmp.pos);
			this.controls.target.copy(this.tmp.target);
			this.camera.lookAt(this.tmp.target);
			return;
		}
		if (this.flight) {
			const f = this.flight;
			f.t += dt;
			const k = ease(Math.min(1, f.t / f.dur));
			f.to(this.tmp);
			const lift = Math.sin(k * Math.PI) * f.from.pos.distanceTo(this.tmp.pos) * .15;
			this.camera.position.lerpVectors(f.from.pos, this.tmp.pos, k);
			this.camera.position.y += lift;
			this.controls.target.lerpVectors(f.from.target, this.tmp.target, Math.min(1, k * 1.3));
			if (f.t >= f.dur) {
				this.flight = null;
				this.startFollow(this.pendingFollow);
			}
			this.camera.lookAt(this.controls.target);
			return;
		}
		if (this.follow) {
			const now = this.follow();
			const d = now.clone().sub(this.lastFollow);
			this.camera.position.add(d);
			this.controls.target.add(d);
			this.lastFollow.copy(now);
		}
		this.controls.update();
	}
	dispose() {
		this.controls.dispose();
	}
};
//#endregion
//#region src/games/trader/forge/viewer/materials.ts
/** The viewer's shader materials: planet surfaces, clouds, sky glow, rings, holograms, glows and the sky. */
var makeShared = () => ({
	uLightPos: { value: [new Vector3(), new Vector3()] },
	uLightCol: { value: [new Color(1, 1, 1), new Color(0, 0, 0)] },
	uLightCount: { value: 1 },
	uBeamDir: { value: new Vector3(1, 0, 0) },
	uBeamOn: { value: 0 },
	uAmbient: { value: new Color(.012, .014, .022) },
	uTime: { value: 0 }
});
var WORLD_VERT$1 = `
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){
  vObj=position; vUv=uv;
  vec4 w=modelMatrix*vec4(position,1.0);
  vWorld=w.xyz;
  vNrm=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}
`;
var RING_SHADOW = `
uniform float uHasRing; uniform vec3 uRingN; uniform vec2 uRingRange; uniform sampler2D uRingTex;
float ringShadow(vec3 p,vec3 L){
  if(uHasRing<0.5) return 1.0;
  float dn=dot(L,uRingN); if(abs(dn)<1e-4) return 1.0;
  float t=dot(uCenter-p,uRingN)/dn; if(t<=0.0) return 1.0;
  float r=length(p+L*t-uCenter);
  float x=(r-uRingRange.x)/(uRingRange.y-uRingRange.x);
  if(x<0.0||x>1.0) return 1.0;
  return 1.0-texture2D(uRingTex,vec2(x,0.5)).a*0.8;
}
`;
var SURFACE_FRAG = `
uniform sampler2D uAlbedo; uniform sampler2D uExtra; uniform sampler2D uClouds;
uniform vec3 uCenter; uniform float uRadius; uniform float uBump; uniform float uMapMode; uniform vec2 uRepeat;
uniform float uPainted; uniform float uTintA; uniform float uCloudShadow; uniform float uCloudShift;
uniform vec3 uSky; uniform float uAtmo; uniform float uEmisDay; uniform float uEmisGain; uniform float uGlowSeas; uniform float uPulse;
uniform float uReady; uniform float uNightSquares; uniform vec3 uBase;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${LIGHTS}
${NOISE}
${HUE}
${DIR_UV}
${BUMP}
${RING_SHADOW}
void main(){
  vec2 uv=uMapMode<0.5?dirToUv(normalize(vObj)):vec2(vUv.x*uRepeat.x,0.32+vUv.y*0.36);
  vec4 A=texture2D(uAlbedo,uv); vec4 E=texture2D(uExtra,uv);
  if(uPainted>0.5){ A.rgb=clamp(hueShift(A.rgb,uTintA),0.0,1.0); E.a=dot(A.rgb,vec3(0.3,0.5,0.2)); }
  vec3 alb=pow(A.rgb,vec3(2.2));
  // paintings are darker than the drawn maps and have no water mask: lift them a little, and only blue water shines
  if(uPainted>0.5){ alb=min(alb*1.7,vec3(1.0)); A.a=clamp((A.b-max(A.r,A.g*0.85))*5.0,0.0,1.0); }
  alb=mix(uBase,alb,uReady);
  float shine=A.a*uReady; float h=E.a; vec3 emis=pow(E.rgb,vec3(2.2))*uEmisGain*uReady;
  vec3 Ng=normalize(vNrm);
  // the ring world's land is the inside of the band: it always faces the sun's axis (three.js flips the winding for
  // BackSide, so gl_FrontFacing can't be trusted to say which face this is)
  if(uMapMode>0.5) Ng=normalize(vec3(-vWorld.x,0.0,-vWorld.z));
  vec3 N=uBump>0.0?bumpNormal(vWorld,Ng,h,uBump):Ng;
  vec3 V=normalize(cameraPosition-vWorld);
  float cs=1.0;
  if(uCloudShadow>0.0){ cs=1.0-texture2D(uClouds,uv+vec2(uCloudShift,0.0)).a*0.45*uCloudShadow; }
  vec3 col=vec3(0.0); float day=-1.0; vec3 lsum=vec3(0.0);
  for(int i=0;i<2;i++){
    if(i>=uLightCount) break;
    vec3 L=normalize(uLightPos[i]-vWorld);
    vec3 lc=lightAt(i,vWorld);
    float ng=dot(Ng,L);
    float nl=max(dot(N,L),0.0)*smoothstep(-0.08,0.12,ng);
    float sh=ringShadow(vWorld,L)*cs;
    col+=alb*lc*nl*sh;
    vec3 H=normalize(L+V);
    vec3 Nw=Ng;
    if(shine>0.02&&i==0) Nw=normalize(Ng+0.04*vec3(snoise(vObj*40.0+uTime*0.3),snoise(vObj*40.0+7.0),snoise(vObj*40.0+3.0-uTime*0.3))*shine);
    float sp=pow(max(dot(Nw,H),1e-6),90.0)*0.9+pow(max(dot(Nw,H),1e-6),14.0)*0.04;
    col+=lc*sp*shine*sh*smoothstep(0.0,0.15,ng);
    day=max(day,ng); lsum+=lc;
  }
  float nightF=1.0-smoothstep(-0.12,0.18,day);
  if(uNightSquares>0.5){
    float a=atan(vWorld.z,vWorld.x);
    float sq=smoothstep(-0.75,-0.45,sin(a*6.0-uTime*0.05));
    col*=mix(0.12,1.0,sq); nightF=max(nightF,1.0-sq);
  }
  col+=emis*mix(nightF,1.0,uEmisDay)*(1.0+uPulse*0.6*sin(uTime*2.0+vObj.x*6.0));
  if(uGlowSeas>0.0){
    float g=0.5+0.5*sin(uTime*1.3+snoise(vObj*6.0+uTime*0.1)*4.0);
    col+=vec3(0.05,0.85,0.7)*shine*nightF*uGlowSeas*(0.35+0.65*g)*1.4;
  }
  float ndv=max(dot(Ng,V),0.0);
  float rim=pow(1.0-ndv,3.0);
  vec3 sunset=vec3(1.0,0.45,0.2);
  vec3 sky=mix(sunset,uSky,smoothstep(0.0,0.35,day));
  col+=sky*rim*uAtmo*smoothstep(-0.25,0.25,day)*(lsum*0.6+0.1);
  col=mix(col,col*(1.0-0.35*uAtmo)+uSky*0.08*uAtmo*lsum,(1.0-ndv)*smoothstep(-0.1,0.4,day)*0.6);
  col+=alb*uAmbient;
  gl_FragColor=vec4(col,1.0);
  ${FINISH$1}
}
`;
function surfaceMaterial(shared, ringTex, o) {
	return new ShaderMaterial({
		vertexShader: WORLD_VERT$1,
		fragmentShader: SURFACE_FRAG,
		side: o.mapMode === 1 ? 2 : 0,
		uniforms: {
			...shared,
			uAlbedo: { value: o.albedo },
			uExtra: { value: o.extra },
			uClouds: { value: o.clouds ?? o.albedo },
			uCenter: { value: new Vector3() },
			uRadius: { value: o.radius },
			uBump: { value: o.bump },
			uMapMode: { value: o.mapMode ?? 0 },
			uRepeat: { value: new Vector2(o.repeat ?? 1, 1) },
			uPainted: { value: 0 },
			uTintA: { value: 0 },
			uCloudShadow: { value: 0 },
			uCloudShift: { value: 0 },
			uSky: { value: o.sky },
			uAtmo: { value: o.atmo },
			uEmisDay: { value: o.emisDay },
			uEmisGain: { value: o.emisGain ?? 2.2 },
			uGlowSeas: { value: 0 },
			uPulse: { value: 0 },
			uReady: { value: 0 },
			uNightSquares: { value: 0 },
			uBase: { value: o.base ?? new Color(.2, .2, .22) },
			uHasRing: { value: 0 },
			uRingN: { value: new Vector3(0, 1, 0) },
			uRingRange: { value: new Vector2(1, 2) },
			uRingTex: { value: ringTex }
		}
	});
}
var CLOUD_FRAG = `
uniform sampler2D uClouds; uniform vec3 uCenter; uniform float uOpacity; uniform float uLightning; uniform float uReady; uniform float uPainted;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${LIGHTS}
${DIR_UV}
${RING_SHADOW}
float h11(float n){ return fract(sin(n)*43758.5453); }
void main(){
  vec2 uv=dirToUv(normalize(vObj));
  vec4 c=texture2D(uClouds,uv);
  // a painted cloud map is white on black with no see-through part: its brightness is the cloud
  if(uPainted>0.5){ c.a=dot(c.rgb,vec3(0.3,0.5,0.2)); c.rgb=mix(vec3(0.85),vec3(1.0),c.a); }
  float a=c.a*uOpacity*uReady;
  vec3 N=normalize(vNrm); vec3 V=normalize(cameraPosition-vWorld);
  vec3 col=vec3(0.0); float day=-1.0;
  vec3 alb=pow(c.rgb,vec3(2.2));
  for(int i=0;i<2;i++){
    if(i>=uLightCount) break;
    vec3 L=normalize(uLightPos[i]-vWorld);
    float nl=dot(N,L);
    float lit=smoothstep(-0.15,0.6,nl)*0.85+max(nl,0.0)*0.25;
    col+=alb*0.82*lightAt(i,vWorld)*lit*ringShadow(vWorld,L);
    day=max(day,nl);
  }
  float rim=pow(1.0-max(dot(N,V),0.0),2.0);
  a*=1.0-rim*0.5;
  if(uLightning>0.0){
    vec2 cell=floor(uv*vec2(36.0,18.0));
    float slot=floor(uTime*7.0);
    float seed=cell.x*13.1+cell.y*71.7;
    float flash=step(0.993,h11(seed+slot*3.7))*(0.5+0.5*h11(seed+slot));
    vec2 f=fract(uv*vec2(36.0,18.0))-0.5;
    float blob=smoothstep(0.5,0.0,length(f));
    float night=1.0-smoothstep(-0.2,0.2,day);
    col+=vec3(0.7,0.8,1.0)*flash*blob*c.a*uLightning*(0.4+night*2.6)*3.0;
    a=max(a,flash*blob*0.6*uLightning*c.a);
  }
  col+=alb*uAmbient;
  gl_FragColor=vec4(col,a);
  ${FINISH$1}
}
`;
function cloudMaterial(shared, ringTex, clouds, opacity) {
	return new ShaderMaterial({
		vertexShader: WORLD_VERT$1,
		fragmentShader: CLOUD_FRAG,
		transparent: true,
		depthWrite: false,
		uniforms: {
			...shared,
			uClouds: { value: clouds },
			uCenter: { value: new Vector3() },
			uOpacity: { value: opacity },
			uLightning: { value: 0 },
			uReady: { value: 0 },
			uPainted: { value: 0 },
			uHasRing: { value: 0 },
			uRingN: { value: new Vector3(0, 1, 0) },
			uRingRange: { value: new Vector2(1, 2) },
			uRingTex: { value: ringTex }
		}
	});
}
var ATMO_FRAG = `
uniform vec3 uSky; uniform float uStrength; uniform float uEdge; uniform vec3 uCenter;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${LIGHTS}
void main(){
  vec3 N=normalize(vNrm); vec3 V=normalize(cameraPosition-vWorld);
  float f=clamp(dot(-N,V)/uEdge,0.0,1.0);
  float glow=pow(f,2.2)*(1.0-smoothstep(0.92,1.0,f)*0.0);
  vec3 col=vec3(0.0);
  for(int i=0;i<2;i++){
    if(i>=uLightCount) break;
    vec3 L=normalize(uLightPos[i]-uCenter);
    float nl=dot(normalize(vWorld-uCenter),L);
    float dayF=smoothstep(-0.35,0.45,nl);
    vec3 sky=mix(vec3(1.0,0.4,0.15),uSky,smoothstep(-0.05,0.4,nl));
    float back=pow(max(dot(-V,L),1e-6),6.0)*1.5;
    col+=sky*lightAt(i,vWorld)*(dayF+back*smoothstep(-0.6,0.1,nl));
  }
  gl_FragColor=vec4(col*glow*uStrength,1.0);
  ${FINISH$1}
}
`;
/** The glow round a planet's edge: a slightly bigger copy of its shape, drawn from the inside. */
function atmosphereMaterial(shared, sky, strength, scale) {
	return new ShaderMaterial({
		vertexShader: WORLD_VERT$1,
		fragmentShader: ATMO_FRAG,
		side: 1,
		transparent: true,
		depthWrite: false,
		blending: 2,
		uniforms: {
			...shared,
			uSky: { value: sky },
			uStrength: { value: strength },
			uEdge: { value: Math.sqrt(1 - 1 / (scale * scale)) },
			uCenter: { value: new Vector3() }
		}
	});
}
var RING_VERT = `
varying vec3 vLocal; varying vec3 vWorld;
void main(){ vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }
`;
var RING_FRAG = `
uniform sampler2D uRingTex; uniform vec2 uRange; uniform vec3 uCenter; uniform float uPlanetR; uniform vec3 uNormal; uniform float uShadow; uniform float uSparkle;
varying vec3 vLocal; varying vec3 vWorld;
${LIGHTS}
float h31(vec3 p){ p=fract(p*0.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
void main(){
  float r=length(vLocal.xy);
  float x=(r-uRange.x)/(uRange.y-uRange.x);
  if(x<0.0||x>1.0) discard;
  vec4 t=texture2D(uRingTex,vec2(x,0.5));
  if(t.a<0.01) discard;
  vec3 alb=pow(t.rgb,vec3(2.2));
  vec3 V=normalize(cameraPosition-vWorld);
  vec3 col=vec3(0.0);
  for(int i=0;i<2;i++){
    if(i>=uLightCount) break;
    vec3 L=normalize(uLightPos[i]-vWorld);
    float lit=0.25+0.75*abs(dot(uNormal,L));
    float sameSide=step(0.0,dot(uNormal,L)*dot(uNormal,V));
    float through=(1.0-sameSide)*(1.0-t.a)*1.2+pow(max(dot(-V,L),1e-6),10.0)*0.8;
    float sh=1.0;
    if(uShadow>0.5){
      vec3 oc=vWorld-uCenter; float b=dot(oc,L);
      if(b<0.0){ float dd=sqrt(max(dot(oc,oc)-b*b,0.0)); sh=smoothstep(uPlanetR*0.96,uPlanetR*1.04,dd); }
    }
    col+=alb*lightAt(i,vWorld)*(lit*mix(0.55,1.0,sameSide)+through)*sh;
  }
  if(uSparkle>0.0){
    vec3 cell=floor(vLocal*vec3(60.0,60.0,1.0));
    float s=step(0.985,h31(cell+floor(uTime*2.0)));
    col+=vec3(0.8,0.9,1.0)*s*uSparkle*2.0;
  }
  col+=alb*uAmbient;
  gl_FragColor=vec4(col,t.a);
  ${FINISH$1}
}
`;
function ringMaterial(shared, tex, inner, outer, planetR, shadow, sparkle) {
	return new ShaderMaterial({
		vertexShader: RING_VERT,
		fragmentShader: RING_FRAG,
		side: 2,
		transparent: true,
		depthWrite: false,
		uniforms: {
			...shared,
			uRingTex: { value: tex },
			uRange: { value: new Vector2(inner, outer) },
			uCenter: { value: new Vector3() },
			uPlanetR: { value: planetR },
			uNormal: { value: new Vector3(0, 1, 0) },
			uShadow: { value: shadow ? 1 : 0 },
			uSparkle: { value: sparkle }
		}
	});
}
var HOLO_FRAG = `
uniform vec3 uColor; uniform float uGrid; uniform float uOpacity; uniform float uTime;
uniform float uOwn; uniform sampler2D uMap; uniform float uPainted; uniform vec3 uLook;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){
  vec3 N=normalize(vNrm); vec3 V=normalize(cameraPosition-vWorld);
  float fres=pow(1.0-abs(dot(N,V)),2.0);
  vec3 g=abs(fract(vObj*uGrid)-0.5);
  vec3 w=fwidth(vObj*uGrid);
  vec3 line=1.0-smoothstep(vec3(0.0),w*1.5,g-0.5+w*1.2);
  float grid=max(max(line.x,line.y),line.z);
  float scan=pow(0.5+0.5*sin(vWorld.y*6.0-uTime*3.0),12.0);
  float flick=0.9+0.1*sin(uTime*23.0+vWorld.x);
  if(uOwn>0.5){
    // a plan that still shows its own look (painted map, or its colour), faded, with a light blue scan over it
    vec3 own=uPainted>0.5 ? pow(texture2D(uMap,vUv).rgb,vec3(2.2)) : uLook;
    vec3 col=own*(0.75+0.25*(1.0-fres))+uColor*(grid*0.12+scan*0.12+fres*0.3)*0.5;
    float a=clamp(0.55+fres*0.25+grid*0.1,0.0,0.85)*flick*uOpacity;
    gl_FragColor=vec4(col,a);
  } else {
    float a=(0.05+fres*0.55+grid*0.35+scan*0.25)*flick*uOpacity;
    gl_FragColor=vec4(uColor*(1.2+scan),a);
  }
  ${FINISH$1}
}
`;
/**
* A plan not built yet: see-through blue, scan lines and a wire glow. Given `own` (the piece's colour), it shows the piece's
* own look instead, faded with a light blue scan, so planned pieces don't all look the same; set uMap + uPainted = 1 to
* show its painted map.
*/
function hologramMaterial(time, grid = 6, own) {
	return new ShaderMaterial({
		vertexShader: WORLD_VERT$1,
		fragmentShader: HOLO_FRAG,
		transparent: true,
		depthWrite: false,
		side: own ? 0 : 2,
		blending: own ? 1 : 2,
		uniforms: {
			uColor: { value: new Color(.25, .65, 1.4) },
			uGrid: { value: grid },
			uOpacity: { value: 1 },
			uTime: time,
			uOwn: { value: own ? 1 : 0 },
			uMap: { value: null },
			uPainted: { value: 0 },
			uLook: { value: own ?? new Color() }
		}
	});
}
var BILLBOARD_VERT$1 = `
varying vec2 vUv;
void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;
/** A soft round glow on a camera-facing square (add the mesh to a group and call faceCamera each frame). */
function glowMaterial(color, intensity, power = 2, time, streak = 0) {
	return new ShaderMaterial({
		vertexShader: BILLBOARD_VERT$1,
		fragmentShader: `
uniform vec3 uColor; uniform float uIntensity; uniform float uPower; uniform float uTime; uniform float uStreak;
varying vec2 vUv;
void main(){
  float r=length(vUv);
  if(r>1.0) discard;
  float g=pow(max(1.0-r,1e-6),uPower)+0.15*exp(-r*12.0);
  float s=uStreak*exp(-abs(vUv.y)*90.0)*pow(max(1.0-abs(vUv.x),1e-6),2.0);
  gl_FragColor=vec4(uColor*(g+s)*uIntensity,1.0);
  ${FINISH$1}
}`,
		transparent: true,
		depthWrite: false,
		blending: 2,
		uniforms: {
			uColor: { value: color },
			uIntensity: { value: intensity },
			uPower: { value: power },
			uTime: time ?? { value: 0 },
			uStreak: { value: streak }
		}
	});
}
var SKY_FRAG = `
uniform sampler2D uMap; uniform float uBright;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${DIR_UV}
void main(){
  vec3 c=texture2D(uMap,dirToUv(normalize(vObj))).rgb;
  gl_FragColor=vec4(pow(c,vec3(2.2))*uBright,1.0);
  ${FINISH$1}
}
`;
function skyMaterial(map, bright) {
	return new ShaderMaterial({
		vertexShader: WORLD_VERT$1,
		fragmentShader: SKY_FRAG,
		side: 1,
		depthWrite: false,
		uniforms: {
			uMap: { value: map },
			uBright: { value: bright }
		}
	});
}
/** Points that twinkle (stars, sparkles): attribute `size` (px) and `color`; `uScale` is the pixel ratio. */
function twinkleMaterial(time, scale, additive = true) {
	return new ShaderMaterial({
		vertexShader: `
attribute float size; attribute vec3 color; uniform float uTime; uniform float uScale;
varying vec3 vCol; varying float vTw;
void main(){
  vCol=color;
  float ph=fract(sin(dot(position,vec3(12.9,78.2,37.7)))*43758.5)*6.28;
  vTw=0.75+0.25*sin(uTime*(1.5+ph*0.4)+ph);
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_PointSize=size*uScale;
  gl_Position=projectionMatrix*mv;
}`,
		fragmentShader: `
varying vec3 vCol; varying float vTw;
void main(){
  vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c);
  if(r>1.0) discard;
  float g=exp(-r*5.0)+0.25*max(0.0,1.0-abs(c.x)*12.0)*exp(-abs(c.y)*3.0)*step(1.8,vCol.r+vCol.g)+0.25*max(0.0,1.0-abs(c.y)*12.0)*exp(-abs(c.x)*3.0)*step(1.8,vCol.r+vCol.g);
  gl_FragColor=vec4(vCol*g*vTw,1.0);
  ${FINISH$1}
}`,
		transparent: true,
		depthWrite: false,
		blending: additive ? 2 : 1,
		uniforms: {
			uTime: time,
			uScale: { value: scale }
		}
	});
}
/** Round 1D textures for rings: across is inside edge to outside edge, rgb colour and a cover. Drawn on the CPU. */
function ringStrip(kind, seed) {
	const W = 512;
	const data = new Uint8Array(W * 4);
	let s = (seed * 9301 + 49297) % 233280;
	const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
	const noise = [];
	for (let i = 0; i < 64; i++) noise.push(rnd());
	const fine = [];
	for (let i = 0; i < 256; i++) fine.push(rnd());
	const at = (arr, x) => {
		const f = x * (arr.length - 1);
		const i = Math.floor(f);
		const t = f - i;
		return arr[i] * (1 - t) + arr[Math.min(arr.length - 1, i + 1)] * t;
	};
	for (let i = 0; i < W; i++) {
		const x = i / 511;
		const n = at(noise, x) * .6 + at(fine, x) * .4;
		let a = .25 + .75 * n;
		let r = .8, g = .75, b = .7;
		const edge = Math.min(1, x / .05, (1 - x) / .05);
		if (kind === "dusty") {
			r = .62 + .15 * n;
			g = .5 + .12 * n;
			b = .38 + .08 * n;
			a *= .7;
		} else if (kind === "icy") {
			r = .88 + .1 * n;
			g = .9 + .08 * n;
			b = .95;
			if (x > .58 && x < .64) a *= .08;
			a = Math.min(1, a * 1.15);
		} else if (kind === "crystal") {
			r = .6 + .3 * n;
			g = .75 + .2 * at(fine, 1 - x);
			b = 1;
			a *= .8;
		} else if (kind === "rainbow") {
			const hue = x * .85;
			const c = new Color().setHSL(hue, .85, .62);
			r = c.r;
			g = c.g;
			b = c.b;
			a = .55 + .4 * n;
		} else if (kind === "partyhat") {
			const band = Math.floor(x * 9);
			const c = new Color().setHSL([
				.95,
				.13,
				.55,
				.3,
				.75,
				.05,
				.45,
				.6,
				.85
			][band], .9, .6);
			const sprinkle = at(fine, x * 7.3 % 1) > .8 ? .4 : 0;
			r = c.r + sprinkle;
			g = c.g + sprinkle;
			b = c.b + sprinkle;
			a = .7 + .3 * n;
		} else if (kind === "double") {
			r = .85 + .1 * n;
			g = .8 + .08 * n;
			b = .72;
			if (x > .42 && x < .58) a = 0;
		}
		a *= Math.max(0, edge);
		data[i * 4] = Math.round(Math.min(1, r) * 255);
		data[i * 4 + 1] = Math.round(Math.min(1, g) * 255);
		data[i * 4 + 2] = Math.round(Math.min(1, b) * 255);
		data[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
	}
	const tex = new DataTexture(data, W, 1, RGBAFormat);
	tex.magFilter = LinearFilter;
	tex.minFilter = LinearFilter;
	tex.needsUpdate = true;
	return tex;
}
var PLAN_TAIL = `
  { float planScan=pow(0.5+0.5*sin(gl_FragCoord.y*0.35-uPlanT*4.0),10.0);
    float planLit=min(max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b),1.0);
    gl_FragColor.rgb=gl_FragColor.rgb*uPlanLift+vec3(0.12,0.32,0.7)*(0.2+0.6*planScan)*planLit;
    gl_FragColor.a*=0.55; }
`;
var planned = /* @__PURE__ */ new WeakSet();
/** Adds the plan tail to a fragment shader: a uniform at the top, the tail as the last thing in main(). */
var planShader = (frag) => {
	const end = frag.lastIndexOf("}");
	return "uniform float uPlanT; uniform float uPlanLift;\n" + frag.slice(0, end) + PLAN_TAIL + frag.slice(end);
};
/**
* Turns one material into its plan look, in place (a material is only changed once). `lift` brightens (or dims) the
* piece's own colours: 0.6 by default; a thin see-through ring needs more to read at all.
*/
function asPlanMaterial(mat, time, lift = .6) {
	if (planned.has(mat)) return;
	planned.add(mat);
	mat.transparent = true;
	mat.depthWrite = false;
	if (mat.isShaderMaterial) {
		const sm = mat;
		sm.uniforms.uPlanT = time;
		sm.uniforms.uPlanLift = { value: lift };
		sm.fragmentShader = planShader(sm.fragmentShader);
	} else {
		const before = mat.onBeforeCompile;
		mat.onBeforeCompile = (shader, r) => {
			before?.call(mat, shader, r);
			shader.uniforms.uPlanT = time;
			shader.uniforms.uPlanLift = { value: lift };
			shader.fragmentShader = planShader(shader.fragmentShader);
		};
		const key = mat.customProgramCacheKey.bind(mat);
		mat.customProgramCacheKey = () => key() + "|plan";
	}
	mat.needsUpdate = true;
}
/** Gives every mesh, line and point cloud in an object its own look as a plan (see asPlanMaterial). */
function asPlan(o, time) {
	o.traverse((x) => {
		const mat = x.material;
		if (!mat) return;
		for (const m of Array.isArray(mat) ? mat : [mat]) asPlanMaterial(m, time);
	});
}
//#endregion
//#region src/games/trader/forge/viewer/orbits.ts
/** Radius of the glowing ball, and how far its look reaches (corona, disc, partner star) for spacing the orbits. */
var SUN_SIZE = {
	yellow: {
		radius: 4,
		extent: 6
	},
	red: {
		radius: 2.8,
		extent: 4.5
	},
	blue: {
		radius: 7,
		extent: 10
	},
	white: {
		radius: .9,
		extent: 9
	},
	pulsar: {
		radius: .8,
		extent: 5
	},
	binary: {
		radius: 2.6,
		extent: 8
	},
	blackhole: {
		radius: 2.2,
		extent: 11
	},
	baby: {
		radius: 3.4,
		extent: 7
	},
	shades: {
		radius: 4,
		extent: 6
	}
};
/** Suns are drawn this much bigger than SUN_SIZE says (the sun's own pieces are made at SUN_SIZE and scaled up). */
var SUN_SCALE = 2.6;
var sunExtent = (kind) => (kind ? SUN_SIZE[kind].extent : 5) * SUN_SCALE;
/** The first orbit's radius when there are no planets yet: the reference for orbit speeds. */
var orbitBase = (kind) => sunExtent(kind) * 1.15 + 8;
/** Clear space between one planet's reach and the next. */
var GAP = 2;
/** Half the asteroid belt's width. */
var BELT_HALF = 4;
/** A planet's reach when there is no planet in that slot (for the zone past the last planet). */
var EMPTY_REACH = 4.2;
/** Moon sizes and distances, scaled with the planet so they read at every planet size. */
var moonSize = (R, look, yours = false) => R * (.13 + .035 * (look % 3) + (yours ? .02 : 0));
var moonDist = (R, i, ringOuter) => (ringOuter ? ringOuter + R * .35 : R * 1.75) + i * R * .42;
var ringOuterOf = (R, kind) => kind ? R * (kind === "double" ? 2.6 : 2.3) : 0;
/** How far a planet's pieces reach from its middle, for spacing orbits. Moons count for less: they are small and rarely pass a neighbour. */
function planetReach(p) {
	if (p.kind === "ringworld") return 9;
	const R = planetRadius(p.kind, p.size);
	const ro = ringOuterOf(R, p.ring?.kind);
	const n = p.moons.length;
	const mo = n ? moonDist(R, n - 1, ro) + moonSize(R, 2) : 0;
	return Math.max(R * 1.1, ro, mo * .62);
}
var layoutCache = /* @__PURE__ */ new WeakMap();
/** Orbit radii for every planet, spaced by what each one carries (rings, moons) and leaving room for the belt. */
function layout(d) {
	const hit = layoutCache.get(d);
	if (hit) return hit;
	const sun = d.sun?.kind;
	const reach = d.planets.map(planetReach);
	const radii = [];
	let belt = null;
	let edge = sunExtent(sun) * 1.15 + 4;
	for (let i = 0; i <= reach.length; i++) {
		if (d.belt && d.beltAfter === i) {
			belt = [edge + BELT_HALF + GAP, BELT_HALF];
			edge += 12;
		}
		if (i === reach.length) break;
		radii.push(edge + reach[i]);
		edge += reach[i] * 2 + GAP;
	}
	const out = {
		radii,
		reach,
		belt
	};
	layoutCache.set(d, out);
	return out;
}
/** Orbit radius of a slot (0 = nearest); slots past the last planet carry on as if a middling planet were there. */
function orbitRadius(slot, d) {
	const { radii, reach } = layout(d);
	if (slot < radii.length) return radii[slot];
	const n = radii.length;
	return (n ? radii[n - 1] + reach[n - 1] + GAP : sunExtent(d.sun?.kind) * 1.15 + 4) + EMPTY_REACH + (slot - n) * 10.4;
}
/** Seconds for one trip round at speed 1, for the first orbit. */
var BASE_PERIOD = 22;
/**
* Angular speed (radians a second at speed 1) at this radius, by Kepler's third law (period² ∝ radius³), so inner
* planets zip round and outer ones crawl.
*/
function orbitSpeed(radius, sun) {
	const r0 = orbitBase(sun);
	return 2 * Math.PI / BASE_PERIOD * Math.pow(radius / r0, -1.5);
}
/** Planet radii by size (Small to Huge): big enough to read as balls from the whole-system view. */
var SIZE_RADIUS = [
	5.6,
	6.3,
	7.1,
	8
];
var KIND_SCALE = {
	gas: 1.1,
	icegiant: 1.05
};
var planetRadius = (kind, size) => (SIZE_RADIUS[size] ?? 1) * (KIND_SCALE[kind] ?? 1);
/** A starting angle on the orbit, spread by the golden angle so planets don't line up. */
var startAngle = (id) => (id * 2.39996 + .7) % (Math.PI * 2);
/** The asteroid belt's middle radius. */
function beltRadius(d) {
	const b = layout(d).belt;
	if (b) return b[0];
	return (d.beltAfter <= 0 ? sunExtent(d.sun?.kind) * 1.15 + 4 : orbitRadius(d.beltAfter - 1, d) + (layout(d).reach[d.beltAfter - 1] ?? EMPTY_REACH)) + GAP + BELT_HALF;
}
/** Half the belt's width. */
var beltWidth = (_d) => BELT_HALF;
/** The Goldilocks zone as [inner, outer] radii on the orbit plane, or null when the sun has none. */
function zoneBand(d) {
	const sun = d.sun?.kind;
	const z = sun ? SUNS[sun].zone : null;
	if (!z) return null;
	const mid = (i) => i <= 0 ? (sunExtent(sun) * 1.15 + orbitRadius(0, d)) / 2 : (orbitRadius(i - 1, d) + orbitRadius(i, d)) / 2;
	return [mid(z[0]), mid(z[1] + 1)];
}
/** How far out the system reaches (for the wide shot and zoom limit). */
function systemRadius(d) {
	const { radii, reach, belt } = layout(d);
	let r = sunExtent(d.sun?.kind) * 1.3 + 10;
	d.planets.forEach((p, i) => {
		const R = planetRadius(p.kind, p.size);
		const ro = ringOuterOf(R, p.ring?.kind);
		const mo = p.moons.length ? moonDist(R, p.moons.length - 1, ro) + R * .2 : 0;
		r = Math.max(r, radii[i] + Math.max(reach[i], mo) + 3);
	});
	if (belt) r = Math.max(r, belt[0] + belt[1] + 3);
	return r;
}
//#endregion
//#region src/games/trader/forge/viewer/parts.ts
/** Planet effects and technology for the viewer: auroras, geysers, meteors, islands, dust tails, satellites, stations… */
/** A tiny seeded random number source. */
function rng(seed) {
	let s = Math.abs(Math.floor(seed * 7919)) % 2147483646 + 1;
	return () => (s = s * 16807 % 2147483647) / 2147483647;
}
var disposeAll = (o) => o.traverse((x) => {
	const m = x;
	if (m.geometry) m.geometry.dispose();
	const mat = m.material;
	if (Array.isArray(mat)) mat.forEach((y) => y.dispose());
	else mat?.dispose();
});
var metal = (color = 13818082) => new MeshStandardMaterial({
	color,
	metalness: .65,
	roughness: .35
});
var lamp = (r, g, b) => new MeshBasicMaterial({
	color: new Color(r, g, b),
	toneMapped: true
});
function aurora(shared, R, amount) {
	const lat = MathUtils.degToRad(68);
	const r0 = R * Math.cos(lat) * .99, y0 = R * Math.sin(lat) * .99;
	const hgt = R * .32;
	const geo = new CylinderGeometry(r0 * 1.22, r0, hgt, 128, 1, true);
	geo.translate(0, y0 + hgt / 2, 0);
	const mat = new ShaderMaterial({
		vertexShader: `varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
		fragmentShader: `uniform float uAmt; uniform vec3 uCenter; varying vec2 vUv; varying vec3 vWorld;
${LIGHTS}
${NOISE}
void main(){
  float u=vUv.x*6.2831853;
  float c=clamp(snoise(vec3(cos(u)*3.0,sin(u)*3.0,uTime*0.15))*0.5+0.5,0.0,1.0);
  float c2=clamp(snoise(vec3(cos(u)*9.0,sin(u)*9.0,uTime*0.4))*0.5+0.5,0.0,1.0);
  float curtain=c*c*(0.6+0.8*c2);
  float y=clamp(vUv.y,0.0,1.0);
  float fade=smoothstep(0.0,0.25,y)*(1.0-smoothstep(0.45,1.0,y));
  vec3 col=mix(vec3(0.1,1.0,0.45),vec3(1.0,0.25,0.7),smoothstep(0.35,1.0,y+c2*0.2));
  // bright on the night side, only a whisper in daylight
  float night=1.0;
  for(int i=0;i<2;i++){ if(i>=uLightCount) break; night=min(night,1.0-0.88*smoothstep(-0.25,0.35,dot(normalize(vWorld-uCenter),normalize(uLightPos[i]-uCenter)))); }
  float face=gl_FrontFacing?1.0:0.7;
  gl_FragColor=vec4(max(col*curtain*fade*uAmt*2.0*night*face,vec3(0.0)),1.0);
  ${FINISH$1}
}`,
		uniforms: {
			...shared,
			uAmt: { value: amount },
			uCenter: { value: new Vector3() }
		},
		transparent: true,
		depthWrite: false,
		side: 2,
		blending: 2
	});
	const g = new Group();
	const north = new Mesh(geo, mat);
	const south = new Mesh(geo, mat);
	south.rotation.x = Math.PI;
	g.add(north, south);
	const wp = new Vector3();
	return {
		obj: g,
		update() {
			g.parent?.getWorldPosition(wp);
			mat.uniforms.uCenter.value.copy(wp);
		},
		dispose: () => {
			geo.dispose();
			mat.dispose();
		}
	};
}
/** Points whose positions are worked out on the GPU from a start, a direction and a phase (geysers, tails). */
function fountain(count, opts) {
	const geo = new BufferGeometry();
	geo.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
	for (const [k, [arr, n]] of Object.entries(opts.attrs)) geo.setAttribute(k, new BufferAttribute(arr, n));
	const mat = new ShaderMaterial({
		vertexShader: opts.vert,
		fragmentShader: opts.frag ?? `uniform vec3 uColor; varying float vA;
void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard; gl_FragColor=vec4(uColor*exp(-r*3.0)*vA,1.0); 
#include <tonemapping_fragment>
#include <colorspace_fragment>
 }`,
		uniforms: {
			uColor: { value: opts.color },
			uSize: { value: opts.size },
			...opts.uniforms
		},
		transparent: true,
		depthWrite: false,
		blending: opts.additive === false ? 1 : 2
	});
	const pts = new Points(geo, mat);
	pts.frustumCulled = false;
	return {
		pts,
		geo,
		mat
	};
}
function geysers(time, R, n, pixelRatio, amount) {
	const seed = new Float32Array(n * 4);
	const r = rng(R * 13);
	for (let i = 0; i < n; i++) seed.set([
		r(),
		r() * Math.PI * 2,
		.6 + r() * .6,
		Math.floor(r() * 4)
	], i * 4);
	const f = fountain(n, {
		color: new Color(.75, .9, 1.2).multiplyScalar(amount),
		size: 3,
		attrs: { aSeed: [seed, 4] },
		uniforms: {
			uTime: time,
			uR: { value: R },
			uScale: { value: pixelRatio }
		},
		vert: `attribute vec4 aSeed; uniform float uTime; uniform float uR; uniform float uSize; uniform float uScale; varying float vA;
void main(){
  float t=fract(uTime*0.22*aSeed.z+aSeed.x);
  float jet=aSeed.w*1.5708+0.4;
  vec3 base=normalize(vec3(cos(jet)*0.25,-1.0,sin(jet)*0.25))*uR;
  vec3 dir=normalize(base)+vec3(cos(aSeed.y),0.0,sin(aSeed.y))*0.12*t;
  vec3 p=base+dir*t*uR*1.1-vec3(0.0,-1.0,0.0)*t*t*uR*0.3;
  vA=(1.0-t)*smoothstep(0.0,0.05,t);
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  gl_PointSize=clamp(uSize*uScale*(30.0/-mv.z)*(0.6+t),1.0,24.0);
  gl_Position=projectionMatrix*mv;
}`
	});
	return {
		obj: f.pts,
		dispose: () => {
			f.geo.dispose();
			f.mat.dispose();
		}
	};
}
function meteors(time, R, n) {
	const start = new Float32Array(n * 2 * 3), end = new Float32Array(n * 2 * 3), info = new Float32Array(n * 2 * 2);
	const r = rng(R * 31 + 5);
	const v = new Vector3(), t = new Vector3();
	for (let i = 0; i < n; i++) {
		v.set(r() - .5, r() - .5, r() - .5).normalize();
		t.set(r() - .5, r() - .5, r() - .5).cross(v).normalize();
		const e = v.clone().multiplyScalar(R * 1.01);
		const s = v.clone().multiplyScalar(R * 1.25).addScaledVector(t, R * .7);
		const phase = r();
		for (let k = 0; k < 2; k++) {
			start.set([
				s.x,
				s.y,
				s.z
			], (i * 2 + k) * 3);
			end.set([
				e.x,
				e.y,
				e.z
			], (i * 2 + k) * 3);
			info.set([phase, k], (i * 2 + k) * 2);
		}
	}
	const geo = new BufferGeometry();
	geo.setAttribute("position", new BufferAttribute(start.slice(), 3));
	geo.setAttribute("aStart", new BufferAttribute(start, 3));
	geo.setAttribute("aEnd", new BufferAttribute(end, 3));
	geo.setAttribute("aInfo", new BufferAttribute(info, 2));
	const mat = new ShaderMaterial({
		vertexShader: `attribute vec3 aStart; attribute vec3 aEnd; attribute vec2 aInfo; uniform float uTime; varying float vA;
void main(){
  float p=fract(uTime*0.35+aInfo.x)*2.5;
  float head=clamp(p,0.0,1.0); float tail=clamp(p-0.25,0.0,1.0);
  float k=aInfo.y>0.5?head:tail;
  vec3 pos=mix(aStart,aEnd,k);
  vA=aInfo.y>0.5?1.0:0.0; vA*=step(p,1.0);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.0);
}`,
		fragmentShader: `varying float vA; void main(){ gl_FragColor=vec4(vec3(2.4,1.6,0.8)*vA,1.0); ${FINISH$1} }`,
		uniforms: { uTime: time },
		transparent: true,
		depthWrite: false,
		blending: 2
	});
	const lines = new LineSegments(geo, mat);
	lines.frustumCulled = false;
	return {
		obj: lines,
		dispose: () => {
			geo.dispose();
			mat.dispose();
		}
	};
}
function islands(R, count) {
	const r = rng(R * 7 + 3);
	const rock = new IcosahedronGeometry(1, 1);
	const pos = rock.attributes.position;
	const colors = new Float32Array(pos.count * 3);
	for (let i = 0; i < pos.count; i++) {
		const y = pos.getY(i);
		if (y < 0) pos.setY(i, y * 2.2 - .2 * Math.abs(pos.getX(i)));
		else pos.setY(i, y * .35);
		const c = y > .1 ? [
			.25,
			.6,
			.25
		] : [
			.45,
			.35,
			.28
		];
		colors.set(c, i * 3);
	}
	rock.setAttribute("color", new BufferAttribute(colors, 3));
	rock.computeVertexNormals();
	const mat = new MeshStandardMaterial({
		vertexColors: true,
		roughness: .9,
		flatShading: true
	});
	const mesh = new InstancedMesh(rock, mat, count);
	const homes = [];
	for (let i = 0; i < count; i++) homes.push({
		dir: new Vector3(r() - .5, (r() - .5) * 1.2, r() - .5).normalize(),
		h: 1.12 + r() * .18,
		s: R * (.05 + r() * .05),
		ph: r() * 6
	});
	const m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), p = new Vector3(), sc = new Vector3();
	mesh.frustumCulled = false;
	return {
		obj: mesh,
		update(t) {
			for (let i = 0; i < count; i++) {
				const h = homes[i];
				q.setFromUnitVectors(up, h.dir);
				p.copy(h.dir).multiplyScalar(R * (h.h + .02 * Math.sin(t * .8 + h.ph)));
				sc.setScalar(h.s);
				m.compose(p, q, sc);
				mesh.setMatrixAt(i, m);
			}
			mesh.instanceMatrix.needsUpdate = true;
		},
		dispose: () => {
			rock.dispose();
			mat.dispose();
			mesh.dispose();
		}
	};
}
function dustTail(time, R, n, pixelRatio, amount) {
	const seed = new Float32Array(n * 4);
	const r = rng(R * 3 + 11);
	for (let i = 0; i < n; i++) seed.set([
		r(),
		r() * Math.PI * 2,
		Math.sqrt(r()),
		r()
	], i * 4);
	const away = new Vector3(1, 0, 0), back = new Vector3(0, 0, 1);
	const f = fountain(n, {
		color: new Color(1, .85, .6).multiplyScalar(.55 * amount),
		size: 3,
		attrs: { aSeed: [seed, 4] },
		uniforms: {
			uTime: time,
			uR: { value: R },
			uAway: { value: away },
			uBack: { value: back },
			uScale: { value: pixelRatio }
		},
		vert: `attribute vec4 aSeed; uniform float uTime; uniform float uR; uniform vec3 uAway; uniform vec3 uBack; uniform float uSize; uniform float uScale; varying float vA;
void main(){
  float t=fract(uTime*0.05+aSeed.x);
  vec3 side=normalize(cross(uAway,vec3(0.0,1.0,0.0)));
  vec3 up=cross(side,uAway);
  float spread=aSeed.z*uR*(0.5+t*2.2);
  vec3 p=uAway*(uR*0.9+t*uR*14.0)+(side*cos(aSeed.y)+up*sin(aSeed.y))*spread+uBack*t*t*uR*4.0;
  vA=(1.0-t)*(1.0-t)*smoothstep(0.0,0.08,t)*(0.5+aSeed.w*0.5);
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  gl_PointSize=clamp(uSize*uScale*(40.0/-mv.z)*(1.0+t*2.0),1.0,30.0);
  gl_Position=projectionMatrix*mv;
}`
	});
	return {
		obj: f.pts,
		away,
		back,
		dispose: () => {
			f.geo.dispose();
			f.mat.dispose();
		}
	};
}
/** Little lights going round (satellites, miners): attribute aOrbit = radius, tilt, phase, speed; aNode = turn. */
function orbiters(time, orbits, color, size, pixelRatio) {
	const n = orbits.length;
	const a = new Float32Array(n * 4), node = new Float32Array(n);
	orbits.forEach((o, i) => {
		a.set(o.slice(0, 4), i * 4);
		node[i] = o[4] ?? 0;
	});
	const f = fountain(n, {
		color,
		size,
		attrs: {
			aOrbit: [a, 4],
			aNode: [node, 1]
		},
		uniforms: {
			uTime: time,
			uScale: { value: pixelRatio }
		},
		vert: `attribute vec4 aOrbit; attribute float aNode; uniform float uTime; uniform float uSize; uniform float uScale; varying float vA;
void main(){
  float an=aOrbit.z+uTime*aOrbit.w;
  vec3 p=vec3(cos(an),0.0,sin(an))*aOrbit.x;
  float ci=cos(aOrbit.y),si=sin(aOrbit.y);
  p=vec3(p.x,-p.z*si,p.z*ci);
  float cn=cos(aNode),sn=sin(aNode);
  p=vec3(p.x*cn+p.z*sn,p.y,-p.x*sn+p.z*cn);
  float blink=step(0.9,fract(uTime*0.6+aOrbit.z*3.0));
  vA=0.8+blink*1.5;
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  gl_PointSize=clamp(uSize*uScale*(25.0/-mv.z),1.5,uSize*uScale*1.6)*(1.0+blink*0.5);
  gl_Position=projectionMatrix*mv;
}`
	});
	return {
		obj: f.pts,
		dispose: () => {
			f.geo.dispose();
			f.mat.dispose();
		}
	};
}
function station(R) {
	const g = new Group();
	const s = Math.max(.22, R * .16);
	const body = new Group();
	const m = metal();
	const ring = new Mesh(new TorusGeometry(s, s * .12, 10, 48), m);
	const hub = new Mesh(new CylinderGeometry(s * .18, s * .18, s * .9, 16), m);
	hub.rotation.x = Math.PI / 2;
	const spokes = new Mesh(mergeGeometries([
		0,
		1,
		2,
		3
	].map((i) => {
		const c = new CylinderGeometry(s * .035, s * .035, s * 2, 6);
		c.rotateZ(i * Math.PI / 4 + Math.PI / 4);
		return c;
	})), m);
	const lights = new Mesh(new TorusGeometry(s * 1.01, s * .03, 6, 48), lamp(2.5, 2.2, 1.4));
	const panels = new Mesh(new BoxGeometry(s * 2.6, s * .02, s * .5), new MeshStandardMaterial({
		color: 2243194,
		metalness: .4,
		roughness: .3,
		emissive: 660528
	}));
	panels.position.z = s * .5;
	body.add(ring, hub, spokes, lights, panels);
	g.add(body);
	return {
		obj: g,
		update: (t) => body.rotation.z = t * .3,
		dispose: () => disposeAll(g)
	};
}
function telescope(R) {
	const g = new Group();
	const s = Math.max(.35, R * .25);
	const pts = [];
	for (let i = 0; i <= 12; i++) {
		const x = i / 12 * s;
		pts.push(new Vector2(x, x * x / s * .5));
	}
	const dish = new Mesh(new LatheGeometry(pts, 32), new MeshStandardMaterial({
		color: 15922424,
		metalness: .8,
		roughness: .15,
		side: 2
	}));
	const arm = new Mesh(new CylinderGeometry(s * .03, s * .03, s * .8, 6), metal());
	arm.position.y = s * .4;
	const eye = new Mesh(new SphereGeometry(s * .07, 10, 8), lamp(.6, 1.4, 2.5));
	eye.position.y = s * .8;
	const back = new Mesh(new BoxGeometry(s * .4, s * .2, s * .4), metal(10134448));
	back.position.y = -s * .1;
	g.add(dish, arm, eye, back);
	return {
		obj: g,
		dispose: () => disposeAll(g)
	};
}
/** A thread from the equator up to a counterweight station, with climbers going up and down. */
function elevator(R) {
	const g = new Group();
	const len = R * 2.4;
	const thread = new Mesh(new CylinderGeometry(R * .008, R * .008, len, 6), lamp(.6, 1.6, 2.2));
	thread.rotation.z = Math.PI / 2;
	thread.position.x = R + len / 2;
	const top = new Mesh(new BoxGeometry(R * .12, R * .12, R * .12), metal());
	top.position.x = R + len;
	const base = new Mesh(new CylinderGeometry(R * .04, R * .07, R * .05, 12), metal());
	base.rotation.z = -Math.PI / 2;
	base.position.x = R;
	g.add(thread, top, base);
	const climbers = [];
	const cm = lamp(2.4, 2, 1.2);
	for (let i = 0; i < 3; i++) {
		const c = new Mesh(new SphereGeometry(R * .02, 6, 4), cm);
		g.add(c);
		climbers.push(c);
	}
	return {
		obj: g,
		update(t) {
			climbers.forEach((c, i) => {
				const f = (Math.sin(t * .2 + i * 2.1) + 1) / 2;
				c.position.x = R + f * len;
			});
		},
		dispose: () => disposeAll(g)
	};
}
function domes(R, seed) {
	const r = rng(seed);
	const geos = [];
	const up = new Vector3(0, 1, 0);
	for (let i = 0; i < 7; i++) {
		const dir = new Vector3(r() - .5, (r() - .5) * 1.2, r() - .5).normalize();
		const hs = R * (.04 + r() * .04);
		const h = new SphereGeometry(hs, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
		h.applyQuaternion(new Quaternion().setFromUnitVectors(up, dir));
		h.translate(dir.x * R * .995, dir.y * R * .995, dir.z * R * .995);
		geos.push(h);
	}
	const geo = mergeGeometries(geos);
	geos.forEach((x) => x.dispose());
	const mesh = new Mesh(geo, new MeshStandardMaterial({
		color: 12577023,
		metalness: .1,
		roughness: .05,
		emissive: new Color(.9, .7, .35),
		emissiveIntensity: .8,
		transparent: true,
		opacity: .85
	}));
	return {
		obj: mesh,
		dispose: () => disposeAll(mesh)
	};
}
/** Crystal spires (Alien Forge pack, B.5): glowing purple crystals growing out of the ground. */
function spires(R, seed) {
	const r = rng(seed);
	const geos = [];
	const up = new Vector3(0, 1, 0);
	for (let i = 0; i < 14; i++) {
		const dir = new Vector3(r() - .5, (r() - .5) * 1.4, r() - .5).normalize();
		const h = R * (.08 + r() * .14);
		const c = new ConeGeometry(R * (.015 + r() * .02), h, 5);
		c.translate(0, h / 2, 0);
		c.rotateX((r() - .5) * .5);
		c.applyQuaternion(new Quaternion().setFromUnitVectors(up, dir));
		c.translate(dir.x * R * .99, dir.y * R * .99, dir.z * R * .99);
		geos.push(c.toNonIndexed());
	}
	const geo = mergeGeometries(geos);
	geos.forEach((x) => x.dispose());
	const mesh = new Mesh(geo, new MeshStandardMaterial({
		color: 13672703,
		metalness: .2,
		roughness: .1,
		emissive: new Color(.6, .25, 1),
		emissiveIntensity: 1.1,
		flatShading: true
	}));
	return {
		obj: mesh,
		dispose: () => disposeAll(mesh)
	};
}
function terraformer(R, time) {
	const g = new Group();
	const tower = new Mesh(new CylinderGeometry(R * .015, R * .04, R * .14, 8), metal(12108976));
	tower.position.y = R * 1.05;
	const beamMat = glowMaterial(new Color(.3, 1, .45), 1, 1.4, time);
	const beam = new Mesh(new CylinderGeometry(R * .012, R * .03, R * .5, 8, 1, true), new MeshBasicMaterial({
		color: new Color(.4, 2, .6),
		transparent: true,
		opacity: .5,
		blending: 2,
		depthWrite: false
	}));
	beam.position.y = R * 1.35;
	beamMat.dispose();
	g.add(tower, beam);
	g.rotation.z = .7;
	g.rotation.x = .4;
	const bm = beam.material;
	return {
		obj: g,
		update: (t) => bm.opacity = .35 + .3 * Math.sin(t * 2.5),
		dispose: () => disposeAll(g)
	};
}
function orbitalRing(R, time) {
	const g = new Group();
	const band = new Mesh(new TorusGeometry(R * 1.28, R * .025, 8, 160), metal(13160408));
	band.rotation.x = Math.PI / 2;
	const lightsMat = new ShaderMaterial({
		vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
		fragmentShader: `uniform float uTime; varying vec2 vUv; void main(){ float d=step(0.6,fract(vUv.x*120.0-uTime*0.5)); gl_FragColor=vec4(vec3(1.6,1.9,2.4)*d,1.0); ${FINISH$1} }`,
		uniforms: { uTime: time }
	});
	const lights = new Mesh(new TorusGeometry(R * 1.28, R * .028, 4, 320), lightsMat);
	lights.rotation.x = Math.PI / 2;
	lights.scale.set(1, 1, .3);
	const spokes = new Mesh(mergeGeometries([
		0,
		1,
		2,
		3
	].map((i) => {
		const c = new CylinderGeometry(R * .006, R * .006, R * .28, 4);
		c.rotateZ(Math.PI / 2);
		c.translate(R * 1.14, 0, 0);
		c.rotateY(i * Math.PI / 2);
		return c;
	})), metal());
	g.add(band, lights, spokes);
	return {
		obj: g,
		update: (t) => g.rotation.y = t * .05,
		dispose: () => disposeAll(g)
	};
}
function engine(R, time) {
	const g = new Group();
	const nozzle = new Mesh(new CylinderGeometry(R * .16, R * .3, R * .28, 24, 1, true), new MeshStandardMaterial({
		color: 9081244,
		metalness: .8,
		roughness: .35,
		side: 2
	}));
	nozzle.position.y = -R * 1.05;
	const collar = new Mesh(new TorusGeometry(R * .22, R * .04, 8, 32), metal(7107712));
	collar.rotation.x = Math.PI / 2;
	collar.position.y = -R * .93;
	const flameGeo = new ConeGeometry(R * .26, R * 3.2, 32, 8, true);
	flameGeo.translate(0, -R * 1.6, 0);
	flameGeo.rotateX(Math.PI);
	const flameMat = new ShaderMaterial({
		vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
		fragmentShader: `uniform float uTime; uniform float uLen; varying vec3 vP; varying vec3 vN; varying vec3 vW;
${NOISE}
void main(){
  float along=clamp(-vP.y/uLen,0.0,1.0);
  vec3 V=normalize(cameraPosition-vW);
  float core=pow(abs(dot(normalize(vN),V)),1.5);
  float n=snoise(vec3(vP.x*3.0,vP.y*1.2+uTime*6.0,vP.z*3.0))*0.5+0.5;
  float g=core*pow(1.0-along,1.3)*(0.6+0.6*n);
  vec3 col=mix(vec3(1.6,1.9,2.6),vec3(0.2,0.5,2.2),smoothstep(0.0,0.5,along));
  gl_FragColor=vec4(col*g*1.6,1.0);
  ${FINISH$1}
}`,
		uniforms: {
			uTime: time,
			uLen: { value: R * 3.2 }
		},
		transparent: true,
		depthWrite: false,
		side: 2,
		blending: 2
	});
	const flame = new Mesh(flameGeo, flameMat);
	flame.position.y = -R * 1.15;
	const glow = new Mesh(new PlaneGeometry(2, 2), glowMaterial(new Color(.4, .6, 1.4), 1.2, 2.5));
	glow.scale.setScalar(R * .7);
	glow.position.y = -R * 1.2;
	g.add(nozzle, collar, flame, glow);
	return {
		obj: g,
		update: (_t, cam) => glow.quaternion.copy(cam.quaternion).premultiply(g.getWorldQuaternion(new Quaternion()).invert()),
		dispose: () => disposeAll(g)
	};
}
/** Warm lights in a cluster on a moon (the moon base). */
function baseLights(time, r, pixelRatio) {
	const n = 14;
	const pos = /* @__PURE__ */ new Float32Array(42), col = /* @__PURE__ */ new Float32Array(42), size = new Float32Array(n);
	const rr = rng(r * 99);
	const c = new Vector3(1, .3, .2).normalize();
	for (let i = 0; i < n; i++) {
		const d = c.clone().add(new Vector3(rr() - .5, rr() - .5, rr() - .5).multiplyScalar(.5)).normalize().multiplyScalar(r * 1.01);
		pos.set([
			d.x,
			d.y,
			d.z
		], i * 3);
		col.set([
			2.4,
			1.7,
			.9
		], i * 3);
		size[i] = 1.5 + rr() * 1.5;
	}
	const geo = new BufferGeometry();
	geo.setAttribute("position", new BufferAttribute(pos, 3));
	geo.setAttribute("color", new BufferAttribute(col, 3));
	geo.setAttribute("size", new BufferAttribute(size, 1));
	const mat = new ShaderMaterial({
		vertexShader: `attribute float size; attribute vec3 color; uniform float uScale; varying vec3 vC;
void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*uScale; gl_Position=projectionMatrix*mv; }`,
		fragmentShader: `varying vec3 vC; void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard; gl_FragColor=vec4(vC*exp(-r*3.0),1.0); ${FINISH$1} }`,
		uniforms: {
			uScale: { value: pixelRatio },
			uTime: time
		},
		transparent: true,
		depthWrite: false,
		blending: 2
	});
	return {
		obj: new Points(geo, mat),
		dispose: () => {
			geo.dispose();
			mat.dispose();
		}
	};
}
//#endregion
//#region src/games/trader/forge/viewer/extras.ts
/** The whole-system pieces: sky, stars, asteroid belt, comets, trade lanes and other big technology, the Goldilocks zone. */
var SKY_R = 9e3;
var dot = null;
/** A soft round dot for little lights drawn as points. */
function dotTexture() {
	if (dot) return dot;
	const c = document.createElement("canvas");
	c.width = c.height = 32;
	const g = c.getContext("2d");
	const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
	grad.addColorStop(0, "#fff");
	grad.addColorStop(.35, "rgba(255,255,255,0.6)");
	grad.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = grad;
	g.fillRect(0, 0, 32, 32);
	dot = new CanvasTexture(c);
	return dot;
}
function sky(map, s, time, background) {
	const g = new Group();
	const geo = new SphereGeometry(SKY_R, 64, 32);
	const mat = skyMaterial(map, 1);
	const mesh = new Mesh(geo, mat);
	mesh.renderOrder = -10;
	mesh.frustumCulled = false;
	g.add(mesh);
	const n = s.stars;
	const r = rng(background * 17 + 3);
	const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
	const c = new Color();
	for (let i = 0; i < n; i++) {
		const u = r() * 2 - 1, th = r() * Math.PI * 2, rad = Math.sqrt(1 - u * u);
		pos.set([
			Math.cos(th) * rad * SKY_R * .9,
			u * SKY_R * .9,
			Math.sin(th) * rad * SKY_R * .9
		], i * 3);
		const bright = Math.pow(r(), 6);
		c.setHSL(r() < .5 ? .6 : .08, .2 + r() * .5, .75).multiplyScalar(.35 + bright * 2.4);
		col.set([
			c.r,
			c.g,
			c.b
		], i * 3);
		size[i] = 1.2 + bright * 4.5;
	}
	const sg = new BufferGeometry();
	sg.setAttribute("position", new BufferAttribute(pos, 3));
	sg.setAttribute("color", new BufferAttribute(col, 3));
	sg.setAttribute("size", new BufferAttribute(size, 1));
	const sm = twinkleMaterial(time, s.pixelRatio);
	const stars = new Points(sg, sm);
	stars.frustumCulled = false;
	stars.renderOrder = -9;
	g.add(stars);
	return {
		obj: g,
		update: (_t, cam) => g.position.copy(cam.position),
		dispose: () => {
			geo.dispose();
			mat.dispose();
			sg.dispose();
			sm.dispose();
		}
	};
}
var BELT_COL = {
	rocky: [new Color(.42, .36, .3), new Color(.25, .22, .2)],
	icy: [new Color(.85, .92, 1), new Color(.5, .62, .75)],
	golden: [new Color(1, .75, .3), new Color(.55, .4, .2)],
	ducks: [new Color(1, .85, .15), new Color(1, .7, .1)]
};
/** A rubber duck for the silly belt: a round body, a head on top at the front and a little beak, as one shape. */
function duckGeometry() {
	const parts = [
		new SphereGeometry(1, 8, 6).scale(1.25, .8, .95),
		new SphereGeometry(.55, 8, 6).translate(.75, .85, 0),
		new ConeGeometry(.22, .45, 6).rotateZ(-Math.PI / 2).translate(1.4, .8, 0),
		new ConeGeometry(.35, .5, 6).rotateZ(Math.PI / 2.6).translate(-1.25, .45, 0)
	].map((g) => g.toNonIndexed());
	const pos = parts.flatMap((g) => Array.from(g.attributes.position.array));
	const out = new BufferGeometry();
	out.setAttribute("position", new Float32BufferAttribute(pos, 3));
	parts.forEach((g) => g.dispose());
	return out;
}
/** Thousands of tumbling rocks in one draw: each rock's orbit and spin worked out on the GPU. */
function belt(shared, d, s, planned) {
	const kind = d.belt.kind;
	const R = beltRadius(d);
	const W = beltWidth(d);
	const ducks = kind === "ducks";
	const n = ducks ? Math.ceil(s.asteroids / 8) : s.asteroids;
	const geo = ducks ? duckGeometry() : new IcosahedronGeometry(1, s.level === "incredible" ? 1 : 0);
	const p = geo.attributes.position;
	const v = new Vector3();
	for (let i = 0; i < (ducks ? 0 : p.count); i++) {
		v.fromBufferAttribute(p, i);
		v.multiplyScalar(.75 + .5 * Math.abs(Math.sin(v.x * 5.1 + v.y * 3.7) * Math.cos(v.z * 4.3)));
		p.setXYZ(i, v.x, v.y * .75, v.z);
	}
	geo.computeVertexNormals();
	const inst = new InstancedBufferGeometry();
	inst.index = geo.index;
	inst.setAttribute("position", geo.attributes.position);
	inst.setAttribute("normal", geo.attributes.normal);
	const orbit = new Float32Array(n * 4), spinA = new Float32Array(n * 4);
	const r = rng(R * 3 + 7);
	for (let i = 0; i < n; i++) {
		const g = (r() + r() + r()) / 3 - .5;
		const rad = R + g * W * 2;
		const big = Math.pow(r(), 9);
		orbit.set([
			rad,
			r() * Math.PI * 2,
			(r() - .5) * 2.2 * (1 - Math.abs(g)),
			(.022 + big * .28 + r() * .035) * (ducks ? 5 : 1)
		], i * 4);
		spinA.set([
			r() - .5,
			r() - .5,
			r() - .5,
			.3 + r() * 1.5
		], i * 4);
	}
	inst.setAttribute("aOrbit", new InstancedBufferAttribute(orbit, 4));
	inst.setAttribute("aSpin", new InstancedBufferAttribute(spinA, 4));
	inst.instanceCount = n;
	const [c1, c2] = BELT_COL[kind];
	const mat = new ShaderMaterial({
		vertexShader: `attribute vec4 aOrbit; attribute vec4 aSpin; uniform float uTime; uniform float uW;
varying vec3 vN; varying vec3 vW; varying float vShade;
mat3 rotA(vec3 ax,float a){ ax=normalize(ax); float c=cos(a),s=sin(a),t=1.0-c;
  return mat3(t*ax.x*ax.x+c,t*ax.x*ax.y+s*ax.z,t*ax.x*ax.z-s*ax.y, t*ax.x*ax.y-s*ax.z,t*ax.y*ax.y+c,t*ax.y*ax.z+s*ax.x, t*ax.x*ax.z+s*ax.y,t*ax.y*ax.z-s*ax.x,t*ax.z*ax.z+c); }
void main(){
  mat3 m=rotA(aSpin.xyz+0.01,uTime*aSpin.w);
  float an=aOrbit.y+uTime*uW*pow(aOrbit.x/60.0,-1.5);
  vec3 c=vec3(cos(an)*aOrbit.x,aOrbit.z,sin(an)*aOrbit.x);
  vec3 p=m*position*aOrbit.w+c;
  vN=normalize(m*normal); vW=p; vShade=fract(aSpin.w*7.3);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0);
}`,
		fragmentShader: `uniform vec3 uC1; uniform vec3 uC2; uniform float uGlint; varying vec3 vN; varying vec3 vW; varying float vShade;
${LIGHTS}
void main(){
  vec3 alb=mix(uC2,uC1,vShade);
  vec3 col=alb*uAmbient*3.0;
  vec3 V=normalize(cameraPosition-vW);
  for(int i=0;i<2;i++){ if(i>=uLightCount) break; vec3 L=normalize(uLightPos[i]-vW);
    col+=alb*lightAt(i,vW)*max(dot(vN,L),0.0);
    col+=lightAt(i,vW)*pow(max(dot(normalize(L+V),vN),1e-6),40.0)*uGlint; }
  gl_FragColor=vec4(col,1.0);
  ${FINISH$1}
}`,
		uniforms: {
			...shared,
			uC1: { value: c1 },
			uC2: { value: c2 },
			uW: { value: .12 },
			uGlint: { value: kind === "golden" ? 1.6 : kind === "icy" ? .8 : ducks ? .6 : .1 }
		}
	});
	if (planned) inst.instanceCount = Math.min(n, 1500);
	const mesh = new Mesh(inst, mat);
	mesh.frustumCulled = false;
	const g = new Group();
	g.add(mesh);
	const dustGeo = new RingGeometry(R - W * 1.6, R + W * 1.6, 256, 1);
	dustGeo.rotateX(-Math.PI / 2);
	const dustMat = new ShaderMaterial({
		vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
		fragmentShader: `uniform vec3 uC; uniform float uR; uniform float uW; varying vec3 vP;
${NOISE}
void main(){ float r=length(vP.xz); float x=(r-uR)/uW; float f=exp(-x*x*3.0); float a=atan(vP.z,vP.x+1e-6);
  float n=snoise(vec3(cos(a)*8.0,sin(a)*8.0,r*0.15))*0.5+0.5;
  gl_FragColor=vec4(uC*f*(0.4+0.6*n)*0.05,1.0); ${FINISH$1} }`,
		uniforms: {
			uC: { value: c1.clone() },
			uR: { value: R },
			uW: { value: W }
		},
		transparent: true,
		depthWrite: false,
		side: 2,
		blending: 2
	});
	const dust = new Mesh(dustGeo, dustMat);
	g.add(dust);
	if (planned) asPlan(g, shared.uTime);
	return {
		obj: g,
		radius: R,
		dispose: () => {
			geo.dispose();
			inst.dispose();
			mat.dispose();
			dustGeo.dispose();
			dustMat.dispose();
		}
	};
}
/** Comets on long loops, each with a dust tail and a blue gas tail pointing away from the sun. */
function comets(shared, d, s, planned, golden = false) {
	const g = new Group();
	const count = golden ? 1 : d.comets.count;
	const sys = systemRadius(d);
	const list = [];
	const disposables = [];
	const headGeo = new SphereGeometry(.35, 12, 8);
	const headMat = new MeshBasicMaterial({ color: golden ? new Color(3.2, 2.4, .7) : new Color(2.5, 2.6, 2.8) });
	disposables.push(headGeo, headMat);
	const per = Math.round(1400 * s.particles);
	for (let i = 0; i < count; i++) {
		const seed = new Float32Array(per * 4);
		const r = rng(i * 13 + 2);
		for (let k = 0; k < per; k++) seed.set([
			r(),
			r() * Math.PI * 2,
			Math.sqrt(r()),
			k % 3 === 0 ? 1 : 0
		], k * 4);
		const geo = new BufferGeometry();
		geo.setAttribute("position", new BufferAttribute(new Float32Array(per * 3), 3));
		geo.setAttribute("aSeed", new BufferAttribute(seed, 4));
		const away = new Vector3(1, 0, 0);
		const mat = new ShaderMaterial({
			vertexShader: `attribute vec4 aSeed; uniform float uTime; uniform vec3 uAway; uniform float uLen; uniform float uScale; varying float vA; varying float vIon;
void main(){
  float t=fract(uTime*0.12+aSeed.x);
  vec3 side=normalize(cross(uAway,vec3(0.0,1.0,0.0)));
  vec3 up=cross(side,uAway);
  float ion=aSeed.w;
  float spread=aSeed.z*(ion>0.5?0.15+t*0.5:0.3+t*2.4);
  vec3 bend=ion>0.5?vec3(0.0):side*t*t*uLen*0.25;
  vec3 p=uAway*t*uLen*(ion>0.5?1.3:1.0)+(side*cos(aSeed.y)+up*sin(aSeed.y))*spread+bend;
  vA=pow(1.0-t,1.5)*smoothstep(0.0,0.03,t); vIon=ion;
  vec4 mv=modelViewMatrix*vec4(p,1.0);
  gl_PointSize=clamp(3.0*uScale*(40.0/-mv.z)*(1.0+t),1.0,28.0);
  gl_Position=projectionMatrix*mv;
}`,
			fragmentShader: `varying float vA; varying float vIon;
void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard;
  vec3 col=vIon>0.5?${golden ? "vec3(0.3,1.5,1.3)" : "vec3(0.35,0.65,1.6)"}:${golden ? "vec3(1.8,1.3,0.35)" : "vec3(1.3,1.15,0.9)"}; gl_FragColor=vec4(col*exp(-r*3.0)*vA*${golden ? "0.8" : "0.6"},1.0); ${FINISH$1} }`,
			uniforms: {
				uTime: shared.uTime,
				uAway: { value: away },
				uLen: { value: 18 },
				uScale: { value: s.pixelRatio }
			},
			transparent: true,
			depthWrite: false,
			blending: 2
		});
		disposables.push(geo, mat);
		const tails = new Points(geo, mat);
		tails.frustumCulled = false;
		const head = new Mesh(headGeo, headMat);
		head.add(tails);
		g.add(head);
		const k = golden ? 3 : i;
		list.push({
			head,
			tails,
			a: sys * (.55 + k * .12),
			e: .75 - k * .08,
			w: .05 / (1 + k * .4),
			ph: k * 2.1 + (golden ? 1 : 0),
			incl: .25 + k * .3,
			node: k * 1.9,
			away
		});
	}
	if (planned) asPlan(g, shared.uTime);
	const sun = new Vector3();
	return {
		obj: g,
		update(t) {
			sun.copy(shared.uLightPos.value[0]);
			for (const c of list) {
				const M = c.ph + t * c.w;
				let E = M;
				for (let k = 0; k < 5; k++) E = M + c.e * Math.sin(E);
				const x = c.a * (Math.cos(E) - c.e), z = c.a * Math.sqrt(1 - c.e * c.e) * Math.sin(E);
				const y = z * Math.sin(c.incl);
				const zz = z * Math.cos(c.incl);
				const cn = Math.cos(c.node), sn = Math.sin(c.node);
				c.head.position.set(x * cn + zz * sn, y, -x * sn + zz * cn);
				c.away.copy(c.head.position).sub(sun);
				const dist = c.away.length();
				c.away.normalize();
				c.tails.material.uniforms.uLen.value = MathUtils.clamp(900 / dist, 4, 40);
			}
		},
		dispose: () => disposables.forEach((x) => x.dispose())
	};
}
/**
* The Rainbow Ring (all twenty Star Trader quests, docs/plans/trader-quests-4/PLAN.md section 5): a glowing ring round the
* sun, gold on the inside through to violet on the outside, slightly tilted and shimmering slowly. It can't be bought.
*/
function rainbowRing(shared, d) {
	const inner = sunExtent(d.sun?.kind) * 1.2 + 1.5;
	const width = 4.5;
	const geo = new RingGeometry(inner, inner + width, 256, 1);
	geo.rotateX(-Math.PI / 2);
	const mat = new ShaderMaterial({
		vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
		fragmentShader: `uniform vec2 uR; uniform float uTime; varying vec3 vP;
vec3 hue(float h){ return clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0); }
void main(){ float r=length(vP.xz); float x=(r-uR.x)/(uR.y-uR.x); float a=atan(vP.z,vP.x+1e-6);
  float edge=smoothstep(0.0,0.12,x)*smoothstep(1.0,0.88,x);
  float shimmer=0.75+0.25*sin(a*24.0-uTime*0.8+x*6.0);
  vec3 col=hue(0.13+x*0.67)*1.6;
  gl_FragColor=vec4(col*edge*shimmer*0.55,1.0); ${FINISH$1} }`,
		uniforms: {
			uR: { value: new Vector2(inner, inner + width) },
			uTime: shared.uTime
		},
		transparent: true,
		depthWrite: false,
		side: 2,
		blending: 2
	});
	const mesh = new Mesh(geo, mat);
	mesh.rotation.z = .18;
	return {
		obj: mesh,
		dispose: () => {
			geo.dispose();
			mat.dispose();
		}
	};
}
/** Star whale colours (the Forge's whale pod, A.8): body and belly. Same order as WHALE_COLOURS in shared/trader/system.ts. */
var WHALE_TONES = [
	[3829712, 12574975],
	[3125408, 13172720],
	[9067224, 15784191],
	[14708890, 16769260],
	[14721072, 16773312],
	[4870246, 15265528]
];
/** One star whale: a long round body, a tail with two flukes and two flippers, as one shape (nose along +x). */
function whaleGeometry() {
	return [
		new SphereGeometry(1, 16, 10).scale(2.2, .8, .9),
		new ConeGeometry(.45, 1.6, 8).rotateZ(Math.PI / 2).translate(-2.7, .1, 0),
		new SphereGeometry(1, 8, 4).scale(.45, .08, .9).translate(-3.4, .15, 0),
		new SphereGeometry(1, 8, 4).scale(.5, .06, 1.5).rotateY(.5).translate(.6, -.4, 0),
		new SphereGeometry(1, 16, 10, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45).scale(2.15, .78, .87).translate(0, -.03, 0)
	];
}
/** A pod of three star whales swimming slowly round the system above the planets, bobbing and beating their tails. */
function whales(d, colour, planned) {
	const [bodyCol, bellyCol] = WHALE_TONES[colour] ?? WHALE_TONES[0];
	const geos = whaleGeometry();
	const skin = new MeshStandardMaterial({
		color: bodyCol,
		roughness: .55,
		metalness: .05,
		emissive: new Color(bodyCol).multiplyScalar(.25),
		transparent: planned,
		opacity: planned ? .45 : 1
	});
	const under = new MeshStandardMaterial({
		color: bellyCol,
		roughness: .6,
		emissive: new Color(bellyCol).multiplyScalar(.2),
		transparent: planned,
		opacity: planned ? .45 : 1
	});
	const R = Math.max(systemRadius(d) * .62, sunExtent(d.sun?.kind) * 2 + 10);
	const g = new Group();
	const pod = [];
	for (let k = 0; k < 3; k++) {
		const w = new Group();
		const tail = new Group();
		w.add(new Mesh(geos[0], skin), new Mesh(geos[3], skin), new Mesh(geos[4], under));
		tail.add(new Mesh(geos[1], skin), new Mesh(geos[2], skin));
		w.add(tail);
		w.scale.setScalar(k === 0 ? 2.2 : 1.6 - k * .15);
		g.add(w);
		pod.push({
			w,
			tail,
			k
		});
	}
	return {
		obj: g,
		update: (t) => {
			for (const { w, tail, k } of pod) {
				const a = t * .035 + k * .16;
				const r = R + (k === 1 ? 5 : k === 2 ? -4 : 0);
				const y = R * .18 + Math.sin(t * .4 + k) * 1.2 + k * 2.5;
				w.position.set(Math.cos(a) * r, y, -Math.sin(a) * r);
				w.rotation.set(0, a + Math.PI / 2, Math.sin(t * .4 + k + 1.2) * .12);
				tail.rotation.z = Math.sin(t * 1.6 + k) * .25;
			}
		},
		dispose: () => {
			geos.forEach((x) => x.dispose());
			skin.dispose();
			under.dispose();
		}
	};
}
/** The soft green "just right" band on the orbit plane (Forge view only). */
function zone(d) {
	const z = zoneBand(d);
	if (!z) return null;
	const geo = new RingGeometry(z[0], z[1], 256, 1);
	geo.rotateX(-Math.PI / 2);
	const mat = new ShaderMaterial({
		vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
		fragmentShader: `uniform vec2 uR; varying vec3 vP; void main(){ float r=length(vP.xz); float x=(r-uR.x)/(uR.y-uR.x);
  float f=smoothstep(0.0,0.25,x)*smoothstep(1.0,0.75,x); float edge=exp(-(x-0.02)*(x-0.02)*1600.0)+exp(-(x-0.98)*(x-0.98)*1600.0);
  gl_FragColor=vec4(vec3(0.2,0.9,0.45)*(f*0.05+edge*0.12),1.0); ${FINISH$1} }`,
		uniforms: { uR: { value: new Vector2(z[0], z[1]) } },
		transparent: true,
		depthWrite: false,
		side: 2,
		blending: 2
	});
	return {
		obj: new Mesh(geo, mat),
		dispose: () => {
			geo.dispose();
			mat.dispose();
		}
	};
}
/** Faint circles where each planet goes round. */
function orbitLines(d, plans) {
	const g = new Group();
	const mats = [];
	const geos = [];
	d.planets.forEach((p, slot) => {
		if (p.kind === "ringworld" || !p.built && !plans) return;
		const r = orbitRadius(slot, d);
		const pts = [];
		for (let i = 0; i <= 256; i++) {
			const a = i / 256 * Math.PI * 2;
			pts.push(new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
		}
		const geo = new BufferGeometry().setFromPoints(pts);
		const mat = new LineBasicMaterial({
			color: p.built ? new Color(.35, .45, .7) : new Color(.25, .6, 1),
			transparent: true,
			opacity: plans ? .28 : .12,
			depthWrite: false,
			blending: 2
		});
		geos.push(geo);
		mats.push(mat);
		g.add(new Line(geo, mat));
	});
	return {
		obj: g,
		dispose: () => {
			geos.forEach((x) => x.dispose());
			mats.forEach((x) => x.dispose());
		}
	};
}
/** System technology: trade lanes, solar sails, miners, the star gate and the Dyson ring. */
function systemTech(shared, d, s, plans, planets) {
	const g = new Group();
	const parts = [];
	const time = shared.uTime;
	const show = (k) => d.tech.find((t) => t.kind === k && (t.built || plans));
	const planned = (k) => !d.tech.find((t) => t.kind === k)?.built;
	const holo = (o, k) => {
		if (!planned(k)) return;
		asPlan(o, time);
	};
	const sunR = sunExtent(d.sun?.kind);
	if (show("lanes")) {
		const SEG = 48;
		const maxLanes = 8;
		const pos = /* @__PURE__ */ new Float32Array(2304);
		const lineGeo = new BufferGeometry();
		lineGeo.setAttribute("position", new BufferAttribute(pos, 3));
		const lineMat = new LineBasicMaterial({
			color: new Color(.4, 1.2, 1.6),
			transparent: true,
			opacity: .45,
			blending: 2,
			depthWrite: false
		});
		const lines = new LineSegments(lineGeo, lineMat);
		lines.frustumCulled = false;
		const SHIPS = 3;
		const shipPos = /* @__PURE__ */ new Float32Array(72);
		const shipGeo = new BufferGeometry();
		shipGeo.setAttribute("position", new BufferAttribute(shipPos, 3));
		const shipMat = new PointsMaterial({
			map: dotTexture(),
			color: new Color(2.2, 2, 1.4),
			size: 4 * s.pixelRatio,
			sizeAttenuation: false,
			transparent: true,
			blending: 2,
			depthWrite: false
		});
		const ships = new Points(shipGeo, shipMat);
		ships.frustumCulled = false;
		g.add(lines, ships);
		holo(lines, "lanes");
		holo(ships, "lanes");
		const a = new Vector3(), b = new Vector3(), c = new Vector3(), q = new Vector3();
		const bez = (t, out) => out.copy(a).multiplyScalar((1 - t) * (1 - t)).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(b, t * t);
		parts.push({
			obj: new Object3D(),
			update(t) {
				const ps = planets().filter((p) => !p.band);
				let li = 0;
				for (; li < Math.min(maxLanes, ps.length - 1); li++) {
					a.copy(ps[li].pos);
					b.copy(ps[li + 1].pos);
					c.copy(a).add(b).multiplyScalar(.5);
					c.y += a.distanceTo(b) * .18;
					for (let k = 0; k < SEG; k++) {
						bez(k / SEG, q);
						pos.set([
							q.x,
							q.y,
							q.z
						], (li * SEG * 2 + k * 2) * 3);
						bez((k + 1) / SEG, q);
						pos.set([
							q.x,
							q.y,
							q.z
						], (li * SEG * 2 + k * 2 + 1) * 3);
					}
					for (let k = 0; k < SHIPS; k++) {
						const f = (t * .06 + k / SHIPS + li * .13) % 1;
						bez(k % 2 ? f : 1 - f, q);
						shipPos.set([
							q.x,
							q.y,
							q.z
						], (li * SHIPS + k) * 3);
					}
				}
				lineGeo.setDrawRange(0, li * SEG * 2);
				shipGeo.setDrawRange(0, li * SHIPS);
				lineGeo.attributes.position.needsUpdate = true;
				shipGeo.attributes.position.needsUpdate = true;
			},
			dispose: () => {
				lineGeo.dispose();
				lineMat.dispose();
				shipGeo.dispose();
				shipMat.dispose();
			}
		});
	}
	if (show("sails")) {
		const sail = new Group();
		const geo = new PlaneGeometry(1.6, 1.6);
		const mat = new MeshStandardMaterial({
			color: 16769696,
			metalness: .95,
			roughness: .12,
			side: 2,
			emissive: 2759173
		});
		const mesh = new InstancedMesh(geo, mat, 6);
		mesh.frustumCulled = false;
		sail.add(mesh);
		if (planned("sails")) holo(sail, "sails");
		g.add(sail);
		const r0 = orbitRadius(1, d) + 4;
		const m = new Matrix4(), qq = new Quaternion(), p = new Vector3(), sc = new Vector3(1, 1, 1), e = new Euler();
		parts.push({
			obj: new Object3D(),
			update(t) {
				for (let i = 0; i < 6; i++) {
					const an = i * 1.05 + t * .03 * (1 + i * .1);
					const rr = r0 + i * 9;
					p.set(Math.cos(an) * rr, Math.sin(i * 2.3) * 3, Math.sin(an) * rr);
					e.set(.6, -an, .785);
					qq.setFromEuler(e);
					m.compose(p, qq, sc);
					mesh.setMatrixAt(i, m);
				}
				mesh.instanceMatrix.needsUpdate = true;
			},
			dispose: () => {
				geo.dispose();
				mat.dispose();
				mesh.dispose();
			}
		});
	}
	if (show("miners") && d.belt) {
		const R = beltRadius(d);
		const r = rng(5);
		const orbits = [];
		for (let i = 0; i < 40; i++) orbits.push([
			R + (r() - .5) * beltWidth(d) * 2,
			(r() - .5) * .08,
			r() * 6.28,
			.02 + r() * .03,
			0
		]);
		const part = orbiters(time, orbits, new Color(2.4, 1.4, .5), 3.5, s.pixelRatio);
		holo(part.obj, "miners");
		g.add(part.obj);
		parts.push(part);
	}
	if (show("gate")) {
		const gate = new Group();
		const ring = new Mesh(new TorusGeometry(7, .7, 16, 96), metal(11186880));
		const lights = new Mesh(new TorusGeometry(7.05, .25, 8, 96), new MeshBasicMaterial({ color: new Color(.6, 1.4, 2.6) }));
		lights.scale.set(1, 1, 3.2);
		const chev = [];
		for (let i = 0; i < 9; i++) {
			const b = new BoxGeometry(.7, 1.6, 1.6);
			b.translate(0, 7.3, 0);
			b.rotateZ(i / 9 * Math.PI * 2);
			chev.push(b);
		}
		const chevrons = new Mesh(chev.reduce((acc, x) => {
			acc.push(x);
			return acc;
		}, [])[0], metal(8028816));
		chev.slice(1).forEach((x) => {
			const m = new Mesh(x, chevrons.material);
			gate.add(m);
		});
		const portalMat = new ShaderMaterial({
			vertexShader: `varying vec2 vUv; void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
			fragmentShader: `uniform float uTime; varying vec2 vUv;
${NOISE}
void main(){ float r=length(vUv); if(r>1.0) discard; float a=atan(vUv.y,vUv.x+1e-6);
  float sw=a+3.0/(r+0.25)-uTime*1.2;
  float n=snoise(vec3(cos(sw)*2.0*r,sin(sw)*2.0*r,uTime*0.2+r*2.0))*0.5+0.5;
  float n2=snoise(vec3(cos(sw*2.0)*3.0,sin(sw*2.0)*3.0,uTime*0.3))*0.5+0.5;
  vec3 col=mix(vec3(0.1,0.3,1.2),vec3(0.6,1.4,2.4),n)+vec3(1.4,0.6,2.0)*pow(max(n2,1e-6),4.0);
  float f=smoothstep(1.0,0.75,r)*0.9+0.6*exp(-r*4.0);
  gl_FragColor=vec4(col*f*(0.6+n*0.8),1.0); ${FINISH$1} }`,
			uniforms: { uTime: time },
			transparent: true,
			depthWrite: false,
			side: 2,
			blending: 2
		});
		const portal = new Mesh(new CircleGeometry(6.6, 96), portalMat);
		gate.add(ring, lights, chevrons, portal);
		if (planned("gate")) holo(gate, "gate");
		const far = systemRadius(d) + 14;
		gate.position.set(Math.cos(2.2) * far, 6, Math.sin(2.2) * far);
		gate.lookAt(0, 0, 0);
		g.add(gate);
		parts.push({
			obj: new Object3D(),
			update: (t) => ring.rotation.z = t * .05,
			dispose: () => gate.traverse((x) => {
				const m = x;
				m.geometry?.dispose();
				m.material?.dispose?.();
			})
		});
	}
	if (show("dyson")) {
		const ring = new Group();
		const R = sunR * 1.9 + 3;
		const n = s.level === "simple" ? 48 : 120;
		const geo = new BoxGeometry(1, 1, .08);
		const mat = new MeshStandardMaterial({
			color: 1714773,
			metalness: .7,
			roughness: .25,
			emissive: new Color(.25, .35, .9),
			emissiveIntensity: .25
		});
		const mesh = new InstancedMesh(geo, mat, n);
		const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), sc = new Vector3();
		const circ = 2 * Math.PI * R / n;
		for (let i = 0; i < n; i++) {
			const a = i / n * Math.PI * 2;
			p.set(Math.cos(a) * R, 0, Math.sin(a) * R);
			q.setFromEuler(new Euler(0, -a + Math.PI / 2, 0));
			sc.set(circ * .92, 2.6, 1);
			m.compose(p, q, sc);
			mesh.setMatrixAt(i, m);
		}
		mesh.frustumCulled = false;
		const frame = new Mesh(new TorusGeometry(R, .08, 6, 256), new MeshBasicMaterial({ color: new Color(1.6, 1.2, .6) }));
		frame.rotation.x = Math.PI / 2;
		const frame2 = frame.clone();
		frame.position.y = 1.4;
		frame2.position.y = -1.4;
		ring.add(mesh, frame, frame2);
		ring.rotation.x = .12;
		if (planned("dyson")) holo(ring, "dyson");
		g.add(ring);
		parts.push({
			obj: new Object3D(),
			update: (t) => ring.rotation.y = t * .03,
			dispose: () => {
				geo.dispose();
				mat.dispose();
				mesh.dispose();
				frame.geometry.dispose();
				frame.material.dispose();
			}
		});
	}
	if (show("sungrid")) {
		const R = sunR * 1.45 + 1.5;
		const cage = new LineSegments(new WireframeGeometry(new IcosahedronGeometry(R, 1)), new LineBasicMaterial({
			color: new Color(.4, 1.6, 2),
			transparent: true,
			opacity: .55,
			blending: 2,
			depthWrite: false
		}));
		const nodes = new Points(new IcosahedronGeometry(R, 1), new PointsMaterial({
			color: new Color(1.2, 2, 2.4),
			size: .9,
			sizeAttenuation: true,
			transparent: true,
			blending: 2,
			depthWrite: false
		}));
		const grid = new Group();
		grid.add(cage, nodes);
		if (planned("sungrid")) holo(grid, "sungrid");
		g.add(grid);
		parts.push({
			obj: new Object3D(),
			update: (t) => {
				grid.rotation.y = t * .08;
				grid.rotation.x = Math.sin(t * .2) * .1;
				cage.material.opacity = .4 + .2 * Math.sin(t * 2);
			},
			dispose: () => {
				cage.geometry.dispose();
				cage.material.dispose();
				nodes.geometry.dispose();
				nodes.material.dispose();
			}
		});
	}
	if (show("mothership")) {
		const ship = new Group();
		const hullMat = new MeshStandardMaterial({
			color: 3807829,
			metalness: .6,
			roughness: .35,
			emissive: new Color(.25, .05, .4),
			emissiveIntensity: .6
		});
		const hull = new Mesh(new SphereGeometry(3.2, 32, 16), hullMat);
		hull.scale.set(1, .32, 1);
		const domeMat = new MeshStandardMaterial({
			color: 13148415,
			metalness: .1,
			roughness: .1,
			emissive: new Color(.7, .3, 1),
			emissiveIntensity: .9,
			transparent: true,
			opacity: .85
		});
		const dome = new Mesh(new SphereGeometry(1.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
		dome.position.y = .6;
		const ringMat = new MeshBasicMaterial({ color: new Color(1.6, .6, 2.2) });
		const ring = new Mesh(new TorusGeometry(3.25, .12, 6, 64), ringMat);
		ring.rotation.x = Math.PI / 2;
		ship.add(hull, dome, ring);
		ship.scale.setScalar(1.6);
		if (planned("mothership")) holo(ship, "mothership");
		const pivot = new Group();
		const far = systemRadius(d) + 6;
		ship.position.set(far, 4, 0);
		pivot.add(ship);
		g.add(pivot);
		parts.push({
			obj: new Object3D(),
			update: (t) => {
				pivot.rotation.y = t * .02 + 1.1;
				ship.rotation.y = t * .4;
				ship.position.y = 4 + Math.sin(t * .7) * .5;
			},
			dispose: () => ship.traverse((x) => {
				const m = x;
				m.geometry?.dispose();
				m.material?.dispose?.();
			})
		});
	}
	return {
		obj: g,
		update: (t, cam) => parts.forEach((p) => p.update?.(t, cam)),
		dispose: () => parts.forEach((p) => p.dispose())
	};
}
//#endregion
//#region src/games/trader/forge/viewer/levels.ts
var LEVELS = [
	"incredible",
	"normal",
	"simple"
];
function levelSettings(level, dpr) {
	if (level === "incredible") return {
		level,
		pixelRatio: Math.min(dpr, 2),
		texSize: 2048,
		skySize: 4096,
		post: "full",
		msaa: dpr >= 1.75 ? 0 : 4,
		ringShadows: true,
		cloudShadows: true,
		asteroids: 2e4,
		stars: 7e3,
		segments: 128,
		fpsCap: 0,
		octaves: 8,
		particles: 1,
		anisotropy: 8
	};
	if (level === "normal") return {
		level,
		pixelRatio: Math.min(dpr, 1.5),
		texSize: 1024,
		skySize: 2048,
		post: "half",
		msaa: 0,
		ringShadows: true,
		cloudShadows: false,
		asteroids: 3e3,
		stars: 3e3,
		segments: 64,
		fpsCap: 30,
		octaves: 6,
		particles: .5,
		anisotropy: 4
	};
	return {
		level,
		pixelRatio: 1,
		texSize: 512,
		skySize: 1024,
		post: "none",
		msaa: 0,
		ringShadows: false,
		cloudShadows: false,
		asteroids: 500,
		stars: 1200,
		segments: 40,
		fpsCap: 30,
		octaves: 5,
		particles: .25,
		anisotropy: 1
	};
}
var lowerLevel = (level) => level === "incredible" ? "normal" : "simple";
/** The longest a frame may take (ms, median) for a level to be kept. */
var BUDGET = {
	incredible: 24,
	normal: 45,
	simple: Infinity
};
var median = (xs) => {
	const s = [...xs].sort((a, b) => a - b);
	return s.length ? s[Math.floor(s.length / 2)] : 0;
};
/**
* Given the gaps between frames (ms) drawn at `level`, the level to use: the same, or lower when it's too slow. Far too
* slow (over twice the budget) on Incredible drops straight to Simple.
*/
function judgeFrames(level, gaps) {
	if (gaps.length < 10) return level;
	const m = median(gaps);
	if (m <= BUDGET[level]) return level;
	if (level === "incredible" && m > BUDGET.incredible * 2.5 && m > BUDGET.normal) return "simple";
	return lowerLevel(level);
}
/** Where 'auto' starts before it has timed anything: lower on small or obviously modest devices. */
function startLevel(nav, dpr) {
	const ua = nav?.userAgent ?? "";
	const cores = nav?.hardwareConcurrency ?? 4;
	if (/CrOS|Android|iPhone|iPad/.test(ua) || cores <= 4) return "normal";
	return dpr > 2.5 && cores < 8 ? "normal" : "incredible";
}
//#endregion
//#region src/games/trader/forge/viewer/planet.ts
/** One planet in the viewer: its surface, clouds, sky glow, rings, moons, effects and technology, or a hologram plan. */
var SKIES = [
	7320319,
	16754784,
	16744392,
	8257440,
	11832575,
	6287590,
	16767082,
	15397631
];
var ATMO = {
	rocky: .12,
	desert: .45,
	ice: .3,
	ocean: 1,
	lava: .55,
	jungle: 1,
	gas: .85,
	icegiant: .9,
	crystal: .35,
	toxic: 1.3,
	eyeball: .8,
	shattered: 0,
	cube: .7,
	donut: .7,
	ringworld: 0,
	pizza: .2,
	hive: .6
};
var TILTS = [
	.06,
	.2,
	.42,
	.65,
	.95
];
var KIND_BASE = {
	gas: 13150338,
	icegiant: 9226464,
	ocean: 2116224,
	lava: 3151888,
	ice: 14214384,
	crystal: 9071304,
	toxic: 7368752
};
var shown = (x, planned, plans) => !!x && (plans || !planned && !!x.built);
var isPlan = (x, planned) => planned || !x?.built;
/** Bumpy rock lumps that make up a shattered world, in the planet's own space (unit radius). */
function shards(seed, count) {
	const r = rng(seed);
	const out = [];
	for (let i = 0; i < count; i++) {
		const y = 1 - (i + .5) / count * 2;
		const rad = Math.sqrt(1 - y * y);
		const th = i * 2.39996;
		const dir = new Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad).normalize();
		const size = .3 + r() * .12;
		const geo = new IcosahedronGeometry(size, 2);
		const pos = geo.attributes.position;
		const k = [
			r() * 9,
			r() * 9,
			r() * 9
		];
		const v = new Vector3();
		for (let j = 0; j < pos.count; j++) {
			v.fromBufferAttribute(pos, j);
			const n = Math.sin(v.x * 7 + k[0]) * Math.sin(v.y * 6 + k[1]) * Math.sin(v.z * 8 + k[2]);
			const flat = v.dot(dir) < -size * .3 ? .6 : 1;
			v.multiplyScalar((1 + .22 * n) * flat);
			v.addScaledVector(dir, .66);
			pos.setXYZ(j, v.x, v.y, v.z);
		}
		geo.computeVertexNormals();
		out.push({
			geo,
			dir
		});
	}
	return out;
}
function buildPlanet(p, slot, ctx) {
	const { shared, s, baker } = ctx;
	const time = shared.uTime;
	const planned = !p.built;
	const plans = ctx.showPlans;
	const R = planetRadius(p.kind, p.size);
	const orbitR = orbitRadius(slot, ctx.design);
	const speed = orbitSpeed(orbitR, ctx.sun);
	const a0 = startAngle(p.id);
	const band = p.kind === "ringworld";
	const root = new Group();
	const tilt = new Group();
	const spin = new Group();
	root.add(tilt);
	tilt.add(spin);
	tilt.rotation.z = p.kind === "eyeball" ? 0 : TILTS[p.ring?.tilt ?? p.id % 3];
	const parts = [];
	const disposables = [];
	const mats = [];
	let maps = null;
	const loaded = [];
	const has = (list, k) => {
		const x = list.find((e) => e.kind === k);
		return shown(x, planned, plans) ? isPlan(x, planned) ? .5 : 1 : 0;
	};
	const effect = (k) => has(p.effects, k);
	const tech = (k) => has(p.tech, k);
	const techPlan = (k) => isPlan(p.tech.find((t) => t.kind === k), planned);
	const lightning = effect("lightning");
	const clouds = p.clouds === "none" && lightning ? "thin" : p.clouds;
	const life = shown(p.life, planned, plans) ? p.life : null;
	const spec = {
		kind: p.kind,
		surface: p.surface,
		tint: p.tint,
		plants: ctx.sun ? SUNS[ctx.sun].plants : 4165434,
		life: life?.kind ?? "none",
		lifeAmt: life ? isPlan(life, planned) ? .5 : 1 : 0,
		volcano: effect("volcano"),
		terraformer: tech("terraformer"),
		clouds: band ? "none" : clouds,
		seed: (KIND_ID[p.kind] ?? 0) * 7 + p.surface * 3 + 1
	};
	const sky = new Color(SKIES[p.sky] ?? SKIES[0]);
	const atmo = ATMO[p.kind] ?? .5;
	const pos = new Vector3();
	let pick;
	let surfaceMat = null;
	let cloudMesh = null;
	let cloudMat = null;
	let ringMesh = null;
	let ringMat = null;
	let ringOuter = 0;
	const ringTex = ringStrip(p.ring?.kind ?? "dusty", p.id + 1);
	disposables.push(ringTex);
	const usePaint = (url, apply) => {
		if (!url) return;
		ctx.load(url).then((t) => {
			if (!t) return;
			loaded.push(t);
			apply(t);
		});
	};
	if (band) {
		const W = 13;
		const segs = s.level === "simple" ? 128 : 360;
		const land = new CylinderGeometry(orbitR, orbitR, W, segs, 1, true);
		disposables.push(land);
		let landMesh;
		{
			maps = baker.planet(spec);
			surfaceMat = surfaceMaterial(shared, ringTex, {
				albedo: maps.albedo,
				extra: maps.extra,
				clouds: null,
				radius: 2,
				bump: .04,
				mapMode: 1,
				repeat: 14,
				sky,
				atmo: 0,
				emisDay: 0
			});
			surfaceMat.side = 1;
			surfaceMat.uniforms.uNightSquares.value = 1;
			disposables.push(surfaceMat);
			const sm = surfaceMat;
			usePaint(planetArt(p.kind, p.surface, s.level), (t) => {
				t.wrapS = t.wrapT = RepeatWrapping;
				sm.uniforms.uAlbedo.value = t;
				sm.uniforms.uPainted.value = 1;
				sm.uniforms.uTintA.value = p.tint / 8 * Math.PI * 2;
			});
			landMesh = new Mesh(land, surfaceMat);
			const hull = new Mesh(new CylinderGeometry(orbitR + .25, orbitR + .25, 13.4, segs, 1, true), new MeshStandardMaterial({
				color: 5922928,
				metalness: .7,
				roughness: .5,
				emissive: 329484
			}));
			disposables.push(hull.geometry, hull.material);
			root.add(hull);
			const wallGeo = new RingGeometry(orbitR - .7, orbitR + .25, segs, 1);
			wallGeo.rotateX(-Math.PI / 2);
			const wallMat = new MeshStandardMaterial({
				color: 10133676,
				metalness: .6,
				roughness: .4,
				side: 2
			});
			disposables.push(wallGeo, wallMat);
			for (const y of [W / 2, -13 / 2]) {
				const w = new Mesh(wallGeo, wallMat);
				w.position.y = y;
				root.add(w);
			}
		}
		root.add(landMesh);
		if (planned) asPlan(root, time);
		pick = landMesh;
		landMesh.userData.pick = p.id;
		root.rotation.x = .06;
		return {
			id: p.id,
			root,
			radius: W,
			band: true,
			orbitR,
			pick,
			pos,
			hasRing: false,
			ringOuter: 0,
			update(sim, fx) {
				root.rotation.y = -sim * speed * .15;
				pos.set(Math.cos(sim * speed * .15) * orbitR, W * .5, Math.sin(sim * speed * .15) * orbitR);
				if (surfaceMat && maps) surfaceMat.uniforms.uReady.value = maps.ready ? 1 : 0;
			},
			dispose() {
				disposables.forEach((d) => d.dispose());
				if (maps) baker.release(maps);
			}
		};
	}
	let geo = ctx.sphere;
	let shapeScale = R;
	if (p.kind === "cube") {
		geo = new RoundedBoxGeometry(1.6, 1.6, 1.6, 6, .28);
		disposables.push(geo);
	} else if (p.kind === "donut") {
		geo = new TorusGeometry(.72, .36, s.segments / 3, s.segments);
		geo.rotateX(Math.PI / 2);
		disposables.push(geo);
		shapeScale = R * 1.15;
	}
	const bodies = [];
	const shardDirs = [];
	if (planned) {
		const holo = hologramMaterial(time, 5, new Color(PLANET_LOOK[p.kind].colour));
		disposables.push(holo);
		usePaint(planetArt(p.kind, p.surface, s.level), (t) => {
			holo.uniforms.uMap.value = t;
			holo.uniforms.uPainted.value = 1;
		});
		const m = new Mesh(geo, holo);
		m.scale.setScalar(shapeScale);
		spin.add(m);
		bodies.push(m);
	} else {
		maps = baker.planet(spec);
		surfaceMat = surfaceMaterial(shared, ringTex, {
			albedo: maps.albedo,
			extra: maps.extra,
			clouds: maps.clouds,
			radius: R,
			bump: p.kind === "gas" || p.kind === "icegiant" ? 0 : R * (p.kind === "crystal" ? .035 : .022),
			sky,
			atmo,
			emisDay: p.kind === "lava" ? .55 : p.kind === "crystal" ? .25 : p.kind === "shattered" ? .4 : .03,
			base: new Color(KIND_BASE[p.kind] ?? 6973024),
			emisGain: p.kind === "lava" ? 1.5 : 2.2
		});
		surfaceMat.uniforms.uGlowSeas.value = effect("glowseas");
		surfaceMat.uniforms.uPulse.value = life?.kind === "crystalfolk" || p.kind === "crystal" ? 1 : 0;
		surfaceMat.uniforms.uCloudShadow.value = s.cloudShadows && maps.clouds ? 1 : 0;
		disposables.push(surfaceMat);
		mats.push(surfaceMat);
		const sm = surfaceMat;
		usePaint(planetArt(p.kind, p.surface, s.level), (t) => {
			sm.uniforms.uAlbedo.value = t;
			sm.uniforms.uPainted.value = 1;
			sm.uniforms.uTintA.value = p.tint / 8 * Math.PI * 2;
		});
		if (p.kind === "shattered") {
			const n = s.level === "simple" ? 6 : 9;
			for (const sh of shards(p.id + 3, n)) {
				disposables.push(sh.geo);
				const m = new Mesh(sh.geo, surfaceMat);
				m.scale.setScalar(R);
				spin.add(m);
				bodies.push(m);
				shardDirs.push(sh.dir);
			}
			const core = new Mesh(ctx.sphere, new MeshBasicMaterial({ color: new Color(3, .9, .2) }));
			disposables.push(core.material);
			core.scale.setScalar(R * .38);
			spin.add(core);
		} else {
			const m = new Mesh(geo, surfaceMat);
			m.scale.setScalar(shapeScale);
			spin.add(m);
			bodies.push(m);
		}
		if (atmo > 0 && p.kind !== "shattered" && p.kind !== "cube") {
			const scale = 1.035 + .045 * atmo;
			const am = atmosphereMaterial(shared, sky, .9 + atmo * .5, scale);
			disposables.push(am);
			mats.push(am);
			const shell = new Mesh(geo, am);
			shell.scale.setScalar(shapeScale * scale);
			tilt.add(shell);
		}
		if (maps.clouds) {
			cloudMat = cloudMaterial(shared, ringTex, maps.clouds, p.kind === "gas" || p.kind === "icegiant" ? .7 : 1);
			cloudMat.uniforms.uLightning.value = lightning;
			disposables.push(cloudMat);
			mats.push(cloudMat);
			const cm = cloudMat;
			usePaint(cloudArt(p.clouds, s.level), (t) => {
				cm.uniforms.uClouds.value = t;
				cm.uniforms.uPainted.value = 1;
			});
			cloudMesh = new Mesh(geo, cloudMat);
			cloudMesh.scale.setScalar(shapeScale * (p.kind === "gas" ? 1.006 : 1.014));
			tilt.add(cloudMesh);
		}
	}
	if (p.ring && shown(p.ring, planned, plans)) {
		const inner = R * 1.35, outer = ringOuterOf(R, p.ring.kind);
		ringOuter = outer;
		const rg = new RingGeometry(inner, outer, s.level === "simple" ? 64 : 160, 1);
		rg.rotateX(-Math.PI / 2);
		disposables.push(rg);
		const ringPlan = isPlan(p.ring, planned);
		{
			ringMat = ringMaterial(shared, ringTex, inner, outer, R, s.ringShadows && !ringPlan, p.ring.kind === "crystal" ? 1 : p.ring.kind === "icy" ? .3 : 0);
			ringMat.vertexShader = ringMat.vertexShader.replace("vLocal=position;", "vLocal=vec3(position.x,position.z,0.0);");
			disposables.push(ringMat);
			ringMesh = new Mesh(rg, ringMat);
			const rm = ringMat;
			usePaint(ringArt(p.ring.kind), (t) => rm.uniforms.uRingTex.value = t);
			if (ringPlan) asPlanMaterial(ringMat, time, 2.2);
			else if (s.ringShadows) for (const m of mats) {
				if (!m.uniforms.uHasRing) continue;
				m.uniforms.uHasRing.value = 1;
				m.uniforms.uRingRange.value.set(inner, outer);
			}
		}
		tilt.add(ringMesh);
		if (p.ring.kind === "partyhat") {
			const hatGeo = new ConeGeometry(R * .45, R * 1.1, 24, 1, true);
			const hatMat = new MeshBasicMaterial({
				color: new Color(1, .35, .6),
				side: 2
			});
			const pomGeo = new SphereGeometry(R * .14, 12, 8);
			const pomMat = new MeshBasicMaterial({ color: new Color(1, .95, .4) });
			disposables.push(hatGeo, hatMat, pomGeo, pomMat);
			const hat = new Mesh(hatGeo, hatMat);
			hat.position.y = R * 1.4;
			const pom = new Mesh(pomGeo, pomMat);
			pom.position.y = R * .58;
			hat.add(pom);
			tilt.add(hat);
		}
	}
	const moons = [];
	p.moons.filter((m) => shown(m, planned, plans)).forEach((m, i) => {
		const mr = moonSize(R, m.look, m.yours);
		const dist = moonDist(R, i, ringOuter);
		const pivot = new Group();
		pivot.rotation.x = .12 * (i - 1);
		pivot.rotation.z = .08 * i;
		let mesh;
		let mm;
		let mmaps;
		if (isPlan(m, planned)) {
			const holo = hologramMaterial(time, 4, new Color("#9a968f"));
			disposables.push(holo);
			usePaint(moonArt(m.look), (t) => {
				holo.uniforms.uMap.value = t;
				holo.uniforms.uPainted.value = 1;
			});
			mesh = new Mesh(ctx.sphere, holo);
		} else {
			mmaps = baker.planet({
				kind: "moon",
				surface: m.look,
				tint: 0,
				plants: 0,
				life: "none",
				lifeAmt: 0,
				volcano: 0,
				terraformer: 0,
				clouds: "none",
				seed: m.look * 5 + 2
			});
			mm = surfaceMaterial(shared, ringTex, {
				albedo: mmaps.albedo,
				extra: mmaps.extra,
				clouds: null,
				radius: mr,
				bump: mr * .03,
				sky,
				atmo: 0,
				emisDay: .2
			});
			disposables.push(mm);
			const mmat = mm;
			usePaint(moonArt(m.look), (t) => {
				mmat.uniforms.uAlbedo.value = t;
				mmat.uniforms.uPainted.value = 1;
			});
			mesh = new Mesh(ctx.sphere, mm);
		}
		mesh.scale.setScalar(mr);
		pivot.add(mesh);
		tilt.add(pivot);
		if (i === 0 && tech("moonbase")) {
			const bl = baseLights(time, 1, s.pixelRatio);
			mesh.add(bl.obj);
			parts.push(bl);
		}
		moons.push({
			pivot,
			mesh,
			r: dist,
			w: .9 / Math.sqrt(i + 1),
			ph: m.id * 1.7,
			mat: mm,
			maps: mmaps
		});
	});
	const add = (part, parent, hologram = false) => {
		if (hologram) asPlan(part.obj, time);
		parent.add(part.obj);
		parts.push(part);
	};
	const aur = effect("aurora");
	if (aur) add(aurora(shared, R, aur), tilt);
	const gey = effect("geysers");
	if (gey) add(geysers(time, R, Math.round(500 * s.particles), s.pixelRatio, gey), tilt);
	if (effect("meteors")) add(meteors(time, R, Math.round(28 * Math.max(.5, s.particles))), tilt);
	if (effect("islands")) add(islands(R, s.level === "simple" ? 4 : 8), spin);
	const tailAmt = effect("tail");
	let tail = null;
	if (tailAmt) {
		tail = dustTail(time, R, Math.round(1600 * s.particles), s.pixelRatio, tailAmt);
		root.add(tail.obj);
		parts.push(tail);
	}
	if (tech("satellites")) {
		const r = rng(p.id * 3 + 1);
		const orbits = [];
		for (let i = 0; i < 18; i++) orbits.push([
			R * (1.25 + r() * .5),
			(r() - .5) * 2.4,
			r() * 6.28,
			.6 + r() * .8,
			r() * 6.28
		]);
		add(orbiters(time, orbits, new Color(1.8, 1.7, 1.4), 3, s.pixelRatio), tilt);
	}
	const orbitPart = (part, dist, w, k, incl) => {
		const piv = new Group();
		piv.rotation.x = incl;
		part.obj.position.x = dist;
		piv.add(part.obj);
		add({
			obj: piv,
			update: (t, c) => {
				piv.rotation.y = t * w;
				part.update?.(t, c);
			},
			dispose: () => part.dispose()
		}, tilt, techPlan(k));
	};
	if (tech("station")) orbitPart(station(R), R * (ringOuter ? 2.9 : 1.55) + .4, .35, "station", .35);
	if (tech("telescope")) orbitPart(telescope(R), R * (ringOuter ? 3.2 : 2.1) + .6, -.22, "telescope", -.5);
	if (tech("elevator")) add(elevator(R), spin, techPlan("elevator"));
	if (tech("domes")) add(domes(R, p.id + 9), spin, techPlan("domes"));
	if (tech("terraformer")) add(terraformer(R, time), spin, techPlan("terraformer"));
	if (tech("orbitalring")) add(orbitalRing(R, time), tilt, techPlan("orbitalring"));
	if (tech("engine")) add(engine(R, time), tilt, techPlan("engine"));
	if (tech("spires")) add(spires(R, p.id + 21), spin, techPlan("spires"));
	const pickMat = new MeshBasicMaterial({ visible: false });
	disposables.push(pickMat);
	pick = new Mesh(ctx.sphere, pickMat);
	pick.scale.setScalar(Math.max(R * 1.4, 1.6));
	pick.userData.pick = p.id;
	root.add(pick);
	const spinRate = p.kind === "gas" || p.kind === "icegiant" ? .32 : .16;
	const center = new Vector3();
	const ringN = new Vector3();
	const tmp = new Vector3();
	return {
		id: p.id,
		root,
		radius: R,
		band: false,
		orbitR,
		pick,
		pos,
		hasRing: !!ringMesh,
		ringOuter,
		update(sim, fx, cam) {
			const a = a0 + sim * speed;
			root.position.set(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR);
			pos.copy(root.position);
			spin.rotation.y = p.kind === "eyeball" ? -a : sim * spinRate + p.id;
			if (cloudMesh) {
				cloudMesh.rotation.y = spin.rotation.y + sim * spinRate * .35 + fx * .004;
				if (surfaceMat) surfaceMat.uniforms.uCloudShift.value = (spin.rotation.y - cloudMesh.rotation.y) / (Math.PI * 2);
			}
			for (let i = 0; i < shardDirs.length; i++) {
				const drift = .32 + .07 * Math.sin(fx * .25 + i * 1.7);
				bodies[i].position.copy(shardDirs[i]).multiplyScalar(R * drift);
				bodies[i].rotation.set(Math.sin(fx * .05 + i) * .04, 0, Math.cos(fx * .04 + i) * .04);
			}
			for (const m of moons) {
				m.pivot.rotation.y = sim * m.w + m.ph;
				m.mesh.position.set(m.r, 0, 0);
				m.mesh.rotation.y = -m.pivot.rotation.y;
				if (m.mat && m.maps) m.mat.uniforms.uReady.value = m.maps.ready ? 1 : 0;
			}
			root.updateMatrixWorld();
			center.copy(pos);
			ringN.set(0, 1, 0).applyQuaternion(tilt.quaternion);
			for (const m of mats) {
				m.uniforms.uCenter?.value.copy(center);
				m.uniforms.uRingN?.value.copy(ringN);
			}
			if (ringMat) {
				ringMat.uniforms.uCenter.value.copy(center);
				ringMat.uniforms.uNormal.value.copy(ringN);
			}
			if (surfaceMat && maps) {
				const ready = maps.ready ? 1 : 0;
				surfaceMat.uniforms.uReady.value = ready;
				if (cloudMat) cloudMat.uniforms.uReady.value = ready;
			}
			if (tail) {
				tmp.copy(shared.uLightPos.value[0]);
				tail.away.copy(pos).sub(tmp).normalize();
				tail.back.set(Math.sin(a), 0, -Math.cos(a));
			}
			for (const part of parts) part.update?.(fx, cam);
		},
		dispose() {
			for (const part of parts) part.dispose();
			disposables.forEach((d) => d.dispose());
			loaded.forEach((t) => t.dispose());
			if (maps) baker.release(maps);
			for (const m of moons) if (m.maps) baker.release(m.maps);
		}
	};
}
//#endregion
//#region src/games/trader/forge/viewer/post.ts
/** The finish: black-hole light bending, bloom, film-style colour (ACES), vignette and grain. None on Simple. */
var LENS = {
	uniforms: {
		tDiffuse: { value: null },
		uCenter: { value: new Vector2(.5, .5) },
		uHorizon: { value: .05 },
		uAspect: { value: 1 },
		uOn: { value: 0 }
	},
	vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
	fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uCenter; uniform float uHorizon; uniform float uAspect; uniform float uOn; varying vec2 vUv;
// A pixel that is not a number (a shader dividing by zero somewhere) would spread over the whole screen in the bloom.
vec4 clean(vec4 c){ if(any(isnan(c))||any(isinf(c))) return vec4(0.0,0.0,0.0,1.0); return vec4(clamp(c.rgb,0.0,60000.0),1.0); }
void main(){
  if(uOn<0.5){ gl_FragColor=clean(texture2D(tDiffuse,vUv)); return; }
  vec2 d=vUv-uCenter; d.x*=uAspect;
  float r=length(d);
  float rE=uHorizon*2.1;
  float fade=1.0-smoothstep(rE*5.0,rE*11.0,r);
  float defl=rE*rE/max(r,1e-4)*fade;
  vec2 src=uCenter+(d/max(r,1e-4))*(r-defl)/vec2(uAspect,1.0);
  vec4 c=clean(texture2D(tDiffuse,src));
  float shadow=smoothstep(uHorizon*0.92,uHorizon*1.04,r);
  float ring=exp(-((r-rE)*(r-rE))/(uHorizon*uHorizon*0.0036))*0.8;
  gl_FragColor=vec4(c.rgb*shadow+vec3(1.0,0.75,0.45)*ring*shadow*0.0,1.0);
}`
};
var FINISH = {
	uniforms: {
		tDiffuse: { value: null },
		uTime: { value: 0 },
		uGrain: { value: .035 },
		uVignette: { value: .35 }
	},
	vertexShader: LENS.vertexShader,
	fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; uniform float uVignette; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uTime*7.13)*43758.5453); }
void main(){
  vec4 c=texture2D(tDiffuse,vUv);
  vec2 q=vUv-0.5;
  float v=1.0-uVignette*smoothstep(0.25,0.85,length(q*vec2(1.1,1.0))*1.25);
  c.rgb*=v;
  c.rgb+=(h(vUv*1000.0)-0.5)*uGrain;
  gl_FragColor=c;
}`
};
/** Bloom drawn at half size again on Normal (UnrealBloomPass already halves), lighter. */
var HalfBloom = class extends UnrealBloomPass {
	setSize(w, h) {
		super.setSize(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)));
	}
};
function makePost(renderer, scene, camera, s, w, h) {
	if (s.post === "none") return {
		render: () => renderer.render(scene, camera),
		setSize() {},
		setLens() {},
		tick() {},
		dispose() {}
	};
	const rt = new WebGLRenderTarget(w * s.pixelRatio, h * s.pixelRatio, {
		type: HalfFloatType,
		samples: s.msaa
	});
	const composer = new EffectComposer(renderer, rt);
	composer.setPixelRatio(s.pixelRatio);
	composer.setSize(w, h);
	composer.addPass(new RenderPass(scene, camera));
	const lens = new ShaderPass(LENS);
	composer.addPass(lens);
	const full = s.post === "full";
	const bloom = full ? new UnrealBloomPass(new Vector2(w, h), .7, .5, .95) : new HalfBloom(new Vector2(w, h), .55, .4, .95);
	composer.addPass(bloom);
	composer.addPass(new OutputPass());
	let finish = null;
	if (full) {
		finish = new ShaderPass(FINISH);
		composer.addPass(finish);
	}
	return {
		render: () => composer.render(),
		setSize(width, height, pr) {
			composer.setPixelRatio(pr);
			composer.setSize(width, height);
		},
		setLens(center, radius, aspect) {
			lens.uniforms.uOn.value = center ? 1 : 0;
			if (center) {
				lens.uniforms.uCenter.value.copy(center);
				lens.uniforms.uHorizon.value = radius;
				lens.uniforms.uAspect.value = aspect;
			}
		},
		tick(t) {
			if (finish) finish.uniforms.uTime.value = t % 100;
		},
		dispose() {
			composer.passes.forEach((p) => p.dispose?.());
			composer.dispose();
			rt.dispose();
		}
	};
}
//#endregion
//#region src/games/trader/forge/viewer/sun.ts
/** The sun at the middle, by kind: boiling surface, corona and glare, and each kind's special look. */
var WORLD_VERT = `
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){ vObj=position; vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; vNrm=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }
`;
var SUN_FRAG = `
uniform vec3 uCol1; uniform vec3 uCol2; uniform vec3 uCol3; uniform float uIntensity; uniform float uSpots; uniform float uTime; uniform int uOct;
uniform sampler2D uMap; uniform float uPainted;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${NOISE}
void main(){
  vec3 d=normalize(vObj);
  float t=uTime*0.035;
  vec3 q=d*2.4;
  float w=fbm(q+vec3(t,-t,t*0.6),3);
  float n=fbm(q*2.1+w*1.6+vec3(0.0,t*2.0,0.0),uOct);
  float gran=snoise(d*30.0+vec3(uTime*0.15,0.0,-uTime*0.1))*0.5+0.5;
  float heat=0.5+0.4*n+0.18*gran;
  float s=smoothstep(0.32,0.5,fbm(d*1.6+11.0+vec3(t*0.3),3))*uSpots;
  heat*=1.0-s*0.8;
  vec3 col=mix(uCol2,uCol1,clamp(heat,0.0,1.0))+uCol3*pow(clamp(heat,0.0,1.0),5.0)*0.8;
  if(uPainted>0.5){
    vec2 uv=vUv+vec2(w*0.01,n*0.01);
    col=pow(texture2D(uMap,uv).rgb,vec3(2.2))*(0.8+0.4*heat);
  }
  vec3 N=normalize(vNrm); vec3 V=normalize(cameraPosition-vWorld);
  float mu=max(dot(N,V),0.0);
  col*=0.4+0.6*pow(max(mu,1e-4),0.45);
  col=mix(uCol2*0.9,col,smoothstep(0.0,0.35,mu));
  gl_FragColor=vec4(col*uIntensity,1.0);
  ${FINISH$1}
}
`;
var CORONA_FRAG = `
uniform vec3 uColor; uniform float uIntensity; uniform float uTime; uniform float uDisc; uniform float uRays; uniform float uFlare; uniform float uStreak;
varying vec2 vUv;
${NOISE}
void main(){
  float r=length(vUv);
  if(r>1.0) discard;
  float a=atan(vUv.y,vUv.x+1e-6);
  vec2 c=vec2(cos(a),sin(a));
  float rays=snoise(vec3(c*3.0,uTime*0.05))*0.5+0.5;
  rays=rays*0.6+0.4*(snoise(vec3(c*9.0,uTime*0.09+r*1.5))*0.5+0.5);
  float x=max(r-uDisc,0.0)/(1.0-uDisc);
  float fall=pow(uDisc/max(r,uDisc),2.6);
  float burst=pow(max(sin(uTime*0.21+snoise(vec3(c*2.0,floor(uTime*0.07)))*3.0),1e-6),40.0)*uFlare;
  float streamer=pow(max(rays,1e-6),3.0)*uRays*exp(-x*2.5);
  float g=fall*(0.7+0.6*rays)+streamer*0.8+burst*exp(-x*6.0)*rays;
  g*=1.0-smoothstep(0.6,1.0,r);
  float s=uStreak*exp(-abs(vUv.y)*70.0)*pow(max(1.0-abs(vUv.x),1e-6),3.0);
  gl_FragColor=vec4(uColor*(g+s)*uIntensity,1.0);
  ${FINISH$1}
}
`;
var BILLBOARD_VERT = `
varying vec2 vUv;
void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;
var LOOKS = {
	yellow: {
		c1: [
			1,
			.82,
			.48
		],
		c2: [
			1,
			.42,
			.08
		],
		c3: [
			1,
			1,
			.9
		],
		intensity: 3.2,
		spots: .25,
		corona: 6,
		rays: .6,
		flare: .6,
		glow: [
			1,
			.7,
			.35
		]
	},
	red: {
		c1: [
			1,
			.42,
			.15
		],
		c2: [
			.55,
			.06,
			.02
		],
		c3: [
			1,
			.7,
			.4
		],
		intensity: 2.4,
		spots: 1,
		corona: 4.5,
		rays: .25,
		flare: 1,
		glow: [
			1,
			.3,
			.1
		]
	},
	blue: {
		c1: [
			.72,
			.84,
			1
		],
		c2: [
			.3,
			.45,
			1
		],
		c3: [
			1,
			1,
			1
		],
		intensity: 4.2,
		spots: 0,
		corona: 7.5,
		rays: 1.4,
		flare: .4,
		glow: [
			.45,
			.6,
			1
		]
	},
	white: {
		c1: [
			.95,
			.97,
			1
		],
		c2: [
			.65,
			.78,
			1
		],
		c3: [
			1,
			1,
			1
		],
		intensity: 7,
		spots: 0,
		corona: 9,
		rays: .4,
		flare: .2,
		glow: [
			.75,
			.85,
			1
		]
	},
	pulsar: {
		c1: [
			.8,
			.9,
			1
		],
		c2: [
			.4,
			.6,
			1
		],
		c3: [
			1,
			1,
			1
		],
		intensity: 8,
		spots: 0,
		corona: 8,
		rays: .2,
		flare: 0,
		glow: [
			.5,
			.7,
			1
		]
	},
	binaryA: {
		c1: [
			1,
			.8,
			.45
		],
		c2: [
			1,
			.38,
			.06
		],
		c3: [
			1,
			1,
			.9
		],
		intensity: 3.2,
		spots: .3,
		corona: 5.5,
		rays: .6,
		flare: .6,
		glow: [
			1,
			.65,
			.3
		]
	},
	binaryB: {
		c1: [
			.85,
			.9,
			1
		],
		c2: [
			.55,
			.65,
			1
		],
		c3: [
			1,
			1,
			1
		],
		intensity: 4,
		spots: 0,
		corona: 5.5,
		rays: .6,
		flare: .3,
		glow: [
			.6,
			.75,
			1
		]
	},
	baby: {
		c1: [
			1,
			.76,
			.45
		],
		c2: [
			.95,
			.35,
			.08
		],
		c3: [
			1,
			.95,
			.8
		],
		intensity: 3,
		spots: .15,
		corona: 6,
		rays: .9,
		flare: .8,
		glow: [
			1,
			.55,
			.3
		]
	}
};
var v3 = (a) => new Vector3(...a);
function buildSun(kind, built, s, time, sphere, paint) {
	const group = new Group();
	const disposables = [];
	const quad = new PlaneGeometry(2, 2);
	disposables.push(quad);
	const billboards = [];
	const updaters = [];
	const lightCol = new Color(kind ? SUNS[kind].light : 16777215);
	const lights = [{
		pos: new Vector3(),
		col: lightCol.clone()
	}];
	let hole = null;
	let beam = null;
	const radius = kind ? SUN_SIZE[kind].radius : 3;
	const star = (lookName, r) => {
		const look = LOOKS[lookName];
		const g = new Group();
		const mat = new ShaderMaterial({
			vertexShader: WORLD_VERT,
			fragmentShader: SUN_FRAG,
			uniforms: {
				uCol1: { value: v3(look.c1) },
				uCol2: { value: v3(look.c2) },
				uCol3: { value: v3(look.c3) },
				uIntensity: { value: look.intensity },
				uSpots: { value: look.spots },
				uTime: time,
				uOct: { value: s.level === "simple" ? 3 : 5 },
				uMap: { value: paint },
				uPainted: { value: paint ? 1 : 0 }
			}
		});
		disposables.push(mat);
		const ball = new Mesh(sphere, mat);
		ball.scale.setScalar(r);
		g.add(ball);
		const glowCol = new Color(...look.glow);
		const corona = new Mesh(quad, new ShaderMaterial({
			vertexShader: BILLBOARD_VERT,
			fragmentShader: CORONA_FRAG,
			transparent: true,
			depthWrite: false,
			blending: 2,
			uniforms: {
				uColor: { value: glowCol },
				uIntensity: { value: 1.15 },
				uTime: time,
				uDisc: { value: 1 / (look.corona * .48) },
				uRays: { value: look.rays },
				uFlare: { value: look.flare },
				uStreak: { value: s.level === "incredible" ? .5 : .25 }
			}
		}));
		disposables.push(corona.material);
		corona.scale.setScalar(r * look.corona * .48);
		g.add(corona);
		billboards.push(corona);
		const halo = new Mesh(quad, glowMaterial(glowCol.clone().multiplyScalar(.6), .32, 3.5));
		disposables.push(halo.material);
		halo.scale.setScalar(r * look.corona * .85);
		g.add(halo);
		billboards.push(halo);
		const wp = new Vector3();
		const cu = corona.material, hu = halo.material;
		updaters.push((_t, cam) => {
			g.getWorldPosition(wp);
			const near = MathUtils.smoothstep(cam.position.distanceTo(wp) / (r * SUN_SCALE), 3, 16);
			mat.uniforms.uIntensity.value = look.intensity * (.2 + .8 * near);
			cu.uniforms.uIntensity.value = 1.15 * (.22 + .78 * near);
			hu.uniforms.uIntensity.value = .32 * (.06 + .94 * near);
		});
		return g;
	};
	if (!kind) {
		const m = new Mesh(quad, glowMaterial(new Color(.4, .6, 1), .4, 3));
		disposables.push(m.material);
		m.scale.setScalar(6);
		group.add(m);
		billboards.push(m);
		lights[0].col.setRGB(.6, .65, .75);
	} else if (!built) {
		const holo = new Mesh(sphere, hologramMaterial(time, 3, new Color(SUN_LOOK[kind].colour)));
		disposables.push(holo.material);
		holo.scale.setScalar(radius);
		group.add(holo);
		const halo = new Mesh(quad, glowMaterial(new Color(SUN_LOOK[kind].colour), .35, 3));
		disposables.push(halo.material);
		halo.scale.setScalar(radius * 3);
		group.add(halo);
		billboards.push(halo);
		lights[0].col.multiplyScalar(.6);
	} else if (kind === "binary") {
		const a = star("binaryA", radius);
		const b = star("binaryB", radius * .7);
		group.add(a, b);
		lights[0].col.copy(new Color(16767400)).multiplyScalar(.75);
		lights.push({
			pos: new Vector3(),
			col: new Color(14214399).multiplyScalar(.55)
		});
		updaters.push((t) => {
			const ang = t * .35;
			const sep = radius * 1.9;
			a.position.set(Math.cos(ang) * sep * .42, 0, Math.sin(ang) * sep * .42);
			b.position.set(-Math.cos(ang) * sep * .6, 0, -Math.sin(ang) * sep * .6);
			lights[0].pos.copy(a.position);
			lights[1].pos.copy(b.position);
		});
	} else if (kind === "blackhole") {
		const horizon = new Mesh(sphere, new MeshBasicMaterial({ color: 0 }));
		disposables.push(horizon.material);
		horizon.scale.setScalar(radius);
		group.add(horizon);
		const inner = radius * 1.35, outer = radius * 6;
		const discGeo = new RingGeometry(inner, outer, s.level === "simple" ? 96 : 256, 1);
		disposables.push(discGeo);
		const discMat = new ShaderMaterial({
			vertexShader: `
varying vec3 vLocal; varying vec3 vWorld; varying vec3 vTan;
void main(){ vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz;
  vec2 t=normalize(vec2(-position.y,position.x)); vTan=normalize(mat3(modelMatrix)*vec3(t,0.0));
  gl_Position=projectionMatrix*viewMatrix*w; }`,
			fragmentShader: `
uniform float uTime; uniform vec2 uRange;
varying vec3 vLocal; varying vec3 vWorld; varying vec3 vTan;
${NOISE}
void main(){
  float r=length(vLocal.xy); float a=atan(vLocal.y,vLocal.x+1e-6);
  float x=(r-uRange.x)/(uRange.y-uRange.x);
  float sp=1.6/pow(r/uRange.x,1.5);
  float ang=a+uTime*sp;
  vec3 q=vec3(cos(ang)*r*0.6,sin(ang)*r*0.6,r*0.9);
  float n=fbm(q,4)*0.5+0.5;
  float streaks=snoise(vec3(cos(ang)*2.0,sin(ang)*2.0,r*3.0))*0.5+0.5;
  // spiral arms winding in, so it reads as swirling even from far away
  float arms=0.55+0.45*sin(a*3.0+log(max(r/uRange.x,1e-3))*7.0-uTime*sp*2.0);
  float temp=pow(1.0-clamp(x,0.0,1.0),1.6);
  vec3 col=mix(vec3(0.7,0.12,0.02),vec3(1.0,0.5,0.12),smoothstep(0.0,0.5,temp));
  col=mix(col,vec3(1.0,0.92,0.8),smoothstep(0.55,1.0,temp));
  vec3 V=normalize(cameraPosition-vWorld);
  float dop=1.0+0.8*dot(vTan,V);
  float bright=(0.35+0.9*n*streaks+0.4*n)*(0.4+0.8*arms)*temp*2.3*dop*dop;
  float edge=smoothstep(0.0,0.04,x)*(1.0-smoothstep(0.6,1.0,x));
  gl_FragColor=vec4(col*bright*edge,1.0);
  ${FINISH$1}
}`,
			uniforms: {
				uTime: time,
				uRange: { value: new Vector2(inner, outer) }
			},
			transparent: true,
			depthWrite: false,
			side: 2,
			blending: 2
		});
		disposables.push(discMat);
		const disc = new Mesh(discGeo, discMat);
		disc.rotation.x = -Math.PI / 2 + .22;
		disc.rotation.z = .15;
		group.add(disc);
		const ringMat = new ShaderMaterial({
			vertexShader: BILLBOARD_VERT,
			fragmentShader: `
uniform float uR0; varying vec2 vUv;
void main(){ float r=length(vUv); float g=exp(-(r-uR0)*(r-uR0)*2500.0)*2.5+exp(-(r-uR0)*(r-uR0)*123.0)*0.35; if(r<uR0*0.98) g*=0.0; gl_FragColor=vec4(vec3(1.0,0.75,0.45)*g,1.0); ${FINISH$1} }`,
			uniforms: { uR0: { value: .5 } },
			transparent: true,
			depthWrite: false,
			blending: 2
		});
		disposables.push(ringMat);
		const photon = new Mesh(quad, ringMat);
		photon.scale.setScalar(radius * 2.1);
		photon.renderOrder = 2;
		group.add(photon);
		billboards.push(photon);
		const lensedMat = new ShaderMaterial({
			vertexShader: BILLBOARD_VERT,
			fragmentShader: `
uniform float uTime; uniform float uIn; uniform float uOut; varying vec2 vUv;
${NOISE}
void main(){
  float r=length(vUv); if(r>1.0) discard;
  float x=(r-uIn)/(uOut-uIn); if(x<0.0||x>1.0) discard;
  float a=atan(vUv.y,vUv.x+1e-6);
  float prof=smoothstep(0.0,0.08,x)*(1.0-x)*(1.0-x);
  float ang=a-uTime*0.3;
  float n=snoise(vec3(cos(ang)*3.0,sin(ang)*3.0,x*5.0+uTime*0.08))*0.5+0.5;
  float arc=0.25+0.75*pow(abs(sin(a)),1.4);
  vec3 col=mix(vec3(1.0,0.42,0.08),vec3(1.0,0.9,0.75),(1.0-x)*(1.0-x)*(1.0-x));
  gl_FragColor=vec4(col*prof*(0.45+0.9*n)*arc*1.4,1.0);
  ${FINISH$1}
}`,
			uniforms: {
				uTime: time,
				uIn: { value: 1.12 / 3.6 },
				uOut: { value: 1 }
			},
			transparent: true,
			depthWrite: false,
			blending: 2
		});
		disposables.push(lensedMat);
		const lensed = new Mesh(quad, lensedMat);
		lensed.scale.setScalar(radius * 3.6);
		lensed.renderOrder = 1;
		group.add(lensed);
		billboards.push(lensed);
		const glow = new Mesh(quad, glowMaterial(new Color(1, .5, .2), .1, 3));
		disposables.push(glow.material);
		glow.scale.setScalar(outer * 2.2);
		group.add(glow);
		billboards.push(glow);
		hole = {
			pos: new Vector3(),
			radius
		};
	} else {
		group.add(star(kind === "red" || kind === "blue" || kind === "white" || kind === "pulsar" || kind === "baby" ? kind : "yellow", radius));
		if (kind === "pulsar") {
			const pivot = new Group();
			pivot.rotation.z = .6;
			const spinner = new Group();
			pivot.add(spinner);
			const coneGeo = new ConeGeometry(4, 90, 32, 1, true);
			coneGeo.translate(0, -45, 0);
			disposables.push(coneGeo);
			const beamMat = new ShaderMaterial({
				vertexShader: WORLD_VERT,
				fragmentShader: `
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){ vec3 V=normalize(cameraPosition-vWorld); float f=pow(abs(dot(normalize(vNrm),V)),3.0);
  float along=clamp(-vObj.y/90.0,0.0,1.0); float g=f*pow(1.0-along,1.6)*(0.4+0.6*smoothstep(0.0,0.05,along));
  gl_FragColor=vec4(vec3(0.55,0.75,1.0)*g*2.2,1.0); ${FINISH$1} }`,
				transparent: true,
				depthWrite: false,
				side: 2,
				blending: 2
			});
			disposables.push(beamMat);
			const up = new Mesh(coneGeo, beamMat);
			up.rotation.x = Math.PI;
			const down = new Mesh(coneGeo, beamMat);
			spinner.add(up, down);
			group.add(pivot);
			beam = new Vector3();
			const tmp = new Vector3();
			updaters.push((t) => {
				pivot.rotation.y = t * 1.1;
				tmp.set(0, 1, 0).applyQuaternion(pivot.getWorldQuaternion(new Quaternion()));
				beam.copy(tmp);
			});
			const ring = new Mesh(new TorusGeometry(radius * 3, .06, 8, 96), new MeshBasicMaterial({
				color: new Color(.4, .6, 1.6),
				transparent: true,
				opacity: .6,
				blending: 2,
				depthWrite: false
			}));
			disposables.push(ring.geometry, ring.material);
			ring.rotation.x = Math.PI / 2;
			pivot.add(ring);
		}
		if (kind === "white") {
			const shellMat = new ShaderMaterial({
				vertexShader: WORLD_VERT,
				fragmentShader: `
uniform float uTime; varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${NOISE}
void main(){
  vec3 V=normalize(cameraPosition-vWorld); vec3 N=normalize(vNrm);
  float fres=1.0-abs(dot(N,V));
  vec3 d=normalize(vObj);
  float fil=fbm(d*3.0+vec3(uTime*0.004),5)*0.5+0.5;
  float knots=pow(max(snoise(d*9.0)*0.5+0.5,1e-6),4.0);
  float shell=pow(fres,2.5)*(0.5+fil)+knots*0.15*fres;
  vec3 col=mix(vec3(0.15,0.75,0.85),vec3(1.0,0.25,0.35),smoothstep(0.55,0.95,fres+fil*0.2));
  gl_FragColor=vec4(col*shell*0.55,1.0);
  ${FINISH$1}
}`,
				uniforms: { uTime: time },
				transparent: true,
				depthWrite: false,
				side: 2,
				blending: 2
			});
			disposables.push(shellMat);
			const shell = new Mesh(sphere, shellMat);
			shell.scale.set(12, 10, 11);
			shell.rotation.set(.4, .2, .3);
			group.add(shell);
		}
		if (kind === "shades") {
			const shadesMat = new ShaderMaterial({
				vertexShader: BILLBOARD_VERT,
				fragmentShader: `
varying vec2 vUv;
float lens(vec2 p){ p.x=abs(p.x)-0.42; p.y+=0.02; return length(p*vec2(1.0,1.25))-0.34; }
void main(){
  vec2 p=vUv;
  float l=lens(p);
  float bridge=max(abs(p.x)-0.1,abs(p.y-0.12+p.x*p.x*0.6)-0.035);
  float arms=max(abs(abs(p.x)-0.86)-0.1,abs(p.y-0.16)-0.03);
  float frame=min(abs(l)-0.035,min(bridge,arms));
  if(l>0.0&&frame>0.0) discard;
  vec3 c=vec3(0.02,0.02,0.05);
  if(l<0.0) c=mix(vec3(0.05,0.05,0.12),vec3(0.35,0.3,0.6),smoothstep(-0.05,-0.3,l)*smoothstep(0.1,-0.25,p.y-p.x*0.4)*0.6);
  float shine=step(abs(l+0.17),0.03)*step(0.15,p.y-0.0)*step(abs(p.x)-0.42,0.0);
  c+=vec3(0.7)*shine;
  gl_FragColor=vec4(c,1.0);
  ${FINISH$1}
}`
			});
			disposables.push(shadesMat);
			const shades = new Mesh(quad, shadesMat);
			shades.scale.setScalar(radius * 1.15);
			shades.renderOrder = 2;
			group.add(shades);
			billboards.push(shades);
			const toCam = new Vector3();
			updaters.push((_t, cam) => {
				group.getWorldPosition(toCam);
				toCam.subVectors(cam.position, toCam).normalize();
				shades.position.copy(toCam).multiplyScalar(radius * 1.08);
			});
		}
		if (kind === "baby") {
			const cloudMat = (tint, seed, dark) => new ShaderMaterial({
				vertexShader: BILLBOARD_VERT,
				fragmentShader: `
uniform vec3 uTint; uniform float uSeed; uniform float uTime; uniform float uDark; varying vec2 vUv;
${NOISE}
void main(){
  float r=length(vUv); if(r>1.0) discard;
  vec3 p=vec3(vUv*2.2,uSeed)+vec3(0.0,0.0,uTime*0.01);
  float w=fbm(p,4);
  float n=fbm(p*1.6+w*1.3,5)*0.5+0.5;
  float fall=pow(1.0-r,1.6);
  float a=smoothstep(0.35,0.85,n)*fall;
  if(uDark>0.5) gl_FragColor=vec4(vec3(0.02,0.01,0.01),a*0.55);
  else gl_FragColor=vec4(uTint*a*0.7,1.0);
  ${FINISH$1}
}`,
				uniforms: {
					uTint: { value: tint },
					uSeed: { value: seed },
					uTime: time,
					uDark: { value: dark ? 1 : 0 }
				},
				transparent: true,
				depthWrite: false,
				blending: dark ? 1 : 2
			});
			const layers = s.level === "incredible" ? 5 : s.level === "normal" ? 3 : 2;
			const tints = [
				new Color(1, .45, .25),
				new Color(.9, .3, .55),
				new Color(1, .7, .4),
				new Color(.6, .35, .8),
				new Color(1, .5, .3)
			];
			for (let i = 0; i < layers; i++) {
				const m = new Mesh(quad, cloudMat(tints[i], i * 3.7 + 1, false));
				disposables.push(m.material);
				m.scale.setScalar(40 + i * 22);
				m.position.set(Math.sin(i * 2.1) * 6, Math.cos(i * 1.3) * 3, Math.cos(i * 2.1) * 6);
				group.add(m);
				billboards.push(m);
			}
			if (s.level !== "simple") {
				const dark = new Mesh(quad, cloudMat(new Color(0, 0, 0), 9.1, true));
				disposables.push(dark.material);
				dark.scale.setScalar(55);
				dark.position.set(4, 1, 3);
				group.add(dark);
				billboards.push(dark);
			}
			const n = Math.round(500 * s.particles);
			const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
			for (let i = 0; i < n; i++) {
				const r = 8 + Math.pow(Math.random(), .7) * 50, a = Math.random() * Math.PI * 2;
				pos.set([
					Math.cos(a) * r,
					(Math.random() - .5) * 8 * (r / 50),
					Math.sin(a) * r
				], i * 3);
				const c = new Color().setHSL(.06 + Math.random() * .08, .8, .6 + Math.random() * .3).multiplyScalar(1.4);
				col.set([
					c.r,
					c.g,
					c.b
				], i * 3);
				size[i] = 1.5 + Math.random() * 2.5;
			}
			const geo = new BufferGeometry();
			geo.setAttribute("position", new BufferAttribute(pos, 3));
			geo.setAttribute("color", new BufferAttribute(col, 3));
			geo.setAttribute("size", new BufferAttribute(size, 1));
			const mat = twinkleMaterial(time, s.pixelRatio);
			disposables.push(geo, mat);
			const pts = new Points(geo, mat);
			pts.frustumCulled = false;
			group.add(pts);
			updaters.push((t) => pts.rotation.y = t * .02);
		}
	}
	const pick = new Mesh(sphere, new MeshBasicMaterial({ visible: false }));
	disposables.push(pick.material);
	pick.scale.setScalar(Math.max(radius * 1.3, 3));
	pick.userData.pick = "sun";
	group.add(pick);
	group.scale.setScalar(SUN_SCALE);
	if (hole) hole.radius *= SUN_SCALE;
	return {
		group,
		lights,
		radius: radius * SUN_SCALE,
		pick,
		hole,
		beam,
		update(t, cam) {
			for (const u of updaters) u(t, cam);
			for (const l of lights) l.pos.multiplyScalar(SUN_SCALE);
			for (const b of billboards) b.quaternion.copy(cam.quaternion);
		},
		dispose() {
			for (const d of disposables) d.dispose();
		}
	};
}
//#endregion
//#region src/games/trader/forge/viewer/index.ts
/**
* The Star Forge's full-screen 3D solar system (docs/TRADER-SYSTEM-PLAN.md, section 5): three.js, loaded only when a
* Forge screen opens. Everything is drawn in code (./bake.ts) unless a painting is there (../art.ts).
*/
/** Painted skies are photos of the Milky Way; dimmed so the planets stand out against them. */
var PAINTED_SKY_BRIGHT = .45;
var LIGHT_GAIN = {
	yellow: 1,
	red: .95,
	blue: 1.2,
	white: 1.05,
	pulsar: .9,
	binary: 1.05,
	blackhole: 1,
	baby: .95,
	shades: 1
};
var createSystemViewer = async (container, first, options = {}) => {
	const opts = {
		showPlans: false,
		labels: false,
		reducedMotion: false,
		interactive: true,
		...options
	};
	const dpr = window.devicePixelRatio || 1;
	const auto = (opts.level ?? "auto") === "auto";
	let level = auto ? startLevel(navigator, dpr) : opts.level;
	let s = levelSettings(level, dpr);
	if (getComputedStyle(container).position === "static") container.style.position = "relative";
	const renderer = new WebGLRenderer({
		antialias: false,
		powerPreference: "high-performance",
		alpha: false,
		preserveDrawingBuffer: false
	});
	renderer.toneMapping = 4;
	renderer.toneMappingExposure = 1;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.setClearColor(0, 1);
	renderer.info.autoReset = false;
	const canvas = renderer.domElement;
	Object.assign(canvas.style, {
		display: "block",
		width: "100%",
		height: "100%",
		touchAction: "none",
		outline: "none"
	});
	canvas.tabIndex = 0;
	canvas.setAttribute("aria-hidden", "true");
	container.appendChild(canvas);
	const labelLayer = document.createElement("div");
	Object.assign(labelLayer.style, {
		position: "absolute",
		inset: "0",
		pointerEvents: "none",
		overflow: "hidden"
	});
	container.appendChild(labelLayer);
	const scene = new Scene();
	const camera = new PerspectiveCamera(45, 1, .1, SKY_R * 1.3);
	const rig = new CameraRig(camera, canvas, opts.interactive);
	const shared = makeShared();
	const pointLights = [new PointLight(16777215, 2.5, 0, 0), new PointLight(16777215, 0, 0, 0)];
	scene.add(...pointLights, new AmbientLight(4212824, .25));
	let design = first;
	let showPlans = opts.showPlans;
	let labelsOn = opts.labels;
	let speed = opts.reducedMotion ? 0 : 1;
	let width = 1, height = 1;
	let baker;
	let post;
	let sphere;
	let sunP = null;
	let skyP = null;
	let skyRT = null;
	const planets = /* @__PURE__ */ new Map();
	const extras = /* @__PURE__ */ new Map();
	const textures = /* @__PURE__ */ new Map();
	const loader = new TextureLoader();
	const load = (url) => {
		if (!url) return Promise.resolve(null);
		let p = textures.get(url);
		if (!p) {
			p = loader.loadAsync(url).then((t) => {
				t.colorSpace = "";
				t.wrapS = RepeatWrapping;
				t.anisotropy = s.anisotropy;
				return t;
			}).catch(() => null);
			textures.set(url, p);
		}
		return p.then((t) => t ? t.clone() : null);
	};
	function setupLevel() {
		s = levelSettings(level, dpr);
		renderer.setPixelRatio(s.pixelRatio);
		baker = new Baker(renderer, s.texSize, s.octaves, s.anisotropy);
		sphere = new SphereGeometry(1, s.segments, s.segments / 2);
		post = makePost(renderer, scene, camera, s, width, height);
	}
	function clearScene() {
		if (sunP) {
			scene.remove(sunP.obj.group);
			sunP.obj.dispose();
			sunP = null;
		}
		if (skyP) {
			scene.remove(skyP.obj.obj);
			skyP.obj.dispose();
			skyP = null;
		}
		skyRT?.dispose();
		skyRT = null;
		for (const p of planets.values()) {
			scene.remove(p.obj.root);
			p.obj.dispose();
		}
		planets.clear();
		for (const e of extras.values()) {
			scene.remove(e.obj.obj);
			e.obj.dispose();
		}
		extras.clear();
		for (const el of labels.values()) el.remove();
		labels.clear();
	}
	const shownPlanets = () => [...planets.values()].map((p) => p.obj);
	/** Rebuilds only the pieces whose part of the design changed. */
	function apply(d) {
		design = d;
		const sunKind = d.sun && (d.sun.built || showPlans) ? d.sun.kind : void 0;
		const skyKey = `${d.background}`;
		if (skyP?.key !== skyKey) {
			if (skyP) {
				scene.remove(skyP.obj.obj);
				skyP.obj.dispose();
			}
			skyRT?.dispose();
			skyRT = baker.sky(d.background, s.skySize);
			const part = sky(skyRT.texture, s, shared.uTime, d.background);
			skyP = {
				key: skyKey,
				obj: part
			};
			scene.add(part.obj);
			load(skyArt(d.background, s.level)).then((t) => {
				if (!t || skyP?.obj !== part) return;
				const u = part.obj.children[0].material.uniforms;
				u.uMap.value = t;
				u.uBright.value = PAINTED_SKY_BRIGHT;
			});
		}
		const sunShown = d.sun && (d.sun.built || showPlans) ? d.sun : null;
		const sunKey = JSON.stringify([sunShown?.kind, sunShown?.built]);
		if (sunP?.key !== sunKey) {
			if (sunP) {
				scene.remove(sunP.obj.group);
				sunP.obj.dispose();
			}
			const obj = buildSun(sunShown?.kind ?? null, !!sunShown?.built, s, shared.uTime, sphere, null);
			sunP = {
				key: sunKey,
				obj
			};
			scene.add(obj.group);
			if (sunShown) load(sunArt(sunShown.kind)).then((t) => {
				if (!t || sunP?.obj !== obj) return;
				obj.group.traverse((o) => {
					const m = o.material;
					if (m?.uniforms?.uPainted) {
						m.uniforms.uMap.value = t;
						m.uniforms.uPainted.value = 1;
					}
				});
			});
		}
		const keep = /* @__PURE__ */ new Set();
		d.planets.forEach((p, slot) => {
			if (!p.built && !showPlans) return;
			keep.add(p.id);
			const key = JSON.stringify([
				p,
				slot,
				sunKind,
				d.sun?.kind,
				orbitRadius(slot, d)
			]);
			const old = planets.get(p.id);
			if (old?.key === key) return;
			if (old) {
				scene.remove(old.obj.root);
				old.obj.dispose();
			}
			const obj = buildPlanet(p, slot, {
				shared,
				s,
				baker,
				sphere,
				sun: sunKind,
				design: d,
				showPlans,
				load
			});
			planets.set(p.id, {
				key,
				obj
			});
			scene.add(obj.root);
		});
		for (const [id, p] of planets) if (!keep.has(id)) {
			scene.remove(p.obj.root);
			p.obj.dispose();
			planets.delete(id);
		}
		const extra = (name, key, make) => {
			const old = extras.get(name);
			if (old?.key === key) return;
			if (old) {
				scene.remove(old.obj.obj);
				old.obj.dispose();
				extras.delete(name);
			}
			const part = make();
			if (part) {
				extras.set(name, {
					key,
					obj: part
				});
				scene.add(part.obj);
			}
		};
		const lay = layout(d).radii.map((r) => r.toFixed(2)).join(",");
		const beltShown = d.belt && (d.belt.built || showPlans) ? d.belt : null;
		extra("belt", JSON.stringify([
			beltShown,
			d.beltAfter,
			d.sun?.kind,
			lay
		]), () => beltShown ? belt(shared, d, s, !beltShown.built) : null);
		const cometsShown = d.comets && (d.comets.built || showPlans) ? d.comets : null;
		extra("comets", JSON.stringify([
			cometsShown,
			d.planets.length,
			d.belt,
			d.sun?.kind,
			lay
		]), () => cometsShown ? comets(shared, d, s, !cometsShown.built) : null);
		extra("golden", JSON.stringify([
			!!d.golden,
			d.planets.length,
			d.belt,
			d.sun?.kind,
			lay
		]), () => d.golden ? comets(shared, d, s, false, true) : null);
		extra("rainbow", JSON.stringify([
			!!d.rainbow,
			d.sun?.kind,
			lay
		]), () => d.rainbow ? rainbowRing(shared, d) : null);
		const whalesShown = d.whales && (d.whales.built || showPlans) ? d.whales : null;
		extra("whales", JSON.stringify([
			whalesShown,
			d.sun?.kind,
			lay
		]), () => whalesShown ? whales(d, whalesShown.colour, !whalesShown.built) : null);
		extra("tech", JSON.stringify([
			d.tech,
			d.belt,
			d.beltAfter,
			d.sun?.kind,
			d.planets.length,
			showPlans,
			lay
		]), () => d.tech.length ? systemTech(shared, d, s, showPlans, shownPlanets) : null);
		extra("zone", JSON.stringify([
			showPlans,
			d.sun?.kind,
			lay
		]), () => showPlans && d.sun ? zone(d) : null);
		extra("orbits", JSON.stringify([
			d.planets.map((p) => [p.kind, p.built]),
			d.sun?.kind,
			lay
		]), () => orbitLines(d, showPlans));
		syncLabels();
		rig.controls.maxDistance = systemRadius(d) * 4;
	}
	const labels = /* @__PURE__ */ new Map();
	function syncLabels() {
		const want = /* @__PURE__ */ new Map();
		if (labelsOn) {
			if (design.sun && sunP) want.set("sun", {
				text: pieceName(design.sun),
				plan: !design.sun.built
			});
			for (const p of design.planets) if (planets.has(p.id)) want.set(`p${p.id}`, {
				text: pieceName(p),
				plan: !p.built
			});
		}
		for (const [k, el] of labels) if (!want.has(k)) {
			el.remove();
			labels.delete(k);
		}
		for (const [k, w] of want) {
			let el = labels.get(k);
			if (!el) {
				el = document.createElement("div");
				Object.assign(el.style, {
					position: "absolute",
					left: "0",
					top: "0",
					whiteSpace: "nowrap",
					font: "600 13px system-ui, sans-serif",
					letterSpacing: "0.02em",
					padding: "2px 8px",
					borderRadius: "999px",
					background: "rgba(6,10,24,0.55)",
					border: "1px solid rgba(160,190,255,0.25)",
					textShadow: "0 1px 3px #000",
					willChange: "transform",
					display: "none"
				});
				labelLayer.appendChild(el);
				labels.set(k, el);
			}
			el.textContent = w.plan ? `${w.text} (plan)` : w.text;
			el.style.color = w.plan ? "#9fd2ff" : "#eef3ff";
		}
	}
	const proj = new Vector3();
	const placed = [];
	function placeLabels() {
		placed.length = 0;
		for (const [k, el] of labels) {
			let y = 0;
			if (k === "sun") {
				proj.set(0, 0, 0);
				y = sunP ? sunP.obj.radius * 1.6 + 1 : 2;
			} else {
				const p = planets.get(Number(k.slice(1)))?.obj;
				if (!p) continue;
				proj.copy(p.pos);
				y = p.band ? 3 : p.radius * 1.35 + .4;
			}
			proj.y += y;
			proj.project(camera);
			if (!(proj.z < 1 && Math.abs(proj.x) < 1.1 && Math.abs(proj.y) < 1.1)) {
				el.style.display = "none";
				continue;
			}
			placed.push({
				x: (proj.x + 1) / 2 * width,
				y: (1 - proj.y) / 2 * height,
				w: el.offsetWidth || el.textContent.length * 8 + 16,
				z: proj.z,
				el
			});
		}
		placed.sort((a, b) => a.z - b.z);
		for (let i = 0; i < placed.length; i++) {
			const a = placed[i];
			const hit = !a.el.textContent?.trim() || placed.slice(0, i).some((b) => b.el.style.display !== "none" && Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 22);
			a.el.style.display = hit ? "none" : "block";
			if (!hit) a.el.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, -100%)`;
		}
	}
	/**
	* The wide shot that fits the circle of radius r round the sun on screen, looking down at `elev`: how far back the
	* camera stands, and how far towards the camera it aims (the near side of the circle looks bigger, so aiming a little
	* towards it centres the system and lets the camera come closer).
	*/
	const fitCam = new PerspectiveCamera();
	const fitPt = new Vector3();
	const fitWide = (r, elev) => {
		fitCam.fov = camera.fov;
		fitCam.aspect = camera.aspect;
		fitCam.near = .5;
		fitCam.far = 1e6;
		fitCam.updateProjectionMatrix();
		let yMin = 0, yMax = 0;
		const fits = (dist, shift) => {
			fitCam.position.set(shift + dist * Math.cos(elev), dist * Math.sin(elev), 0);
			fitCam.lookAt(shift, 0, 0);
			fitCam.updateMatrixWorld();
			yMin = 1;
			yMax = -1;
			for (let i = 0; i < 48; i++) {
				const a = i / 48 * Math.PI * 2;
				fitPt.set(Math.cos(a) * r, 0, Math.sin(a) * r).project(fitCam);
				if (fitPt.z > 1 || Math.abs(fitPt.x) > .95 || Math.abs(fitPt.y) > .9) return false;
				yMin = Math.min(yMin, fitPt.y);
				yMax = Math.max(yMax, fitPt.y);
			}
			return true;
		};
		let shift = 0, dist = r * 3;
		for (let round = 0; round < 4; round++) {
			let lo = r * .3, hi = r * 8;
			for (let i = 0; i < 20; i++) {
				const mid = (lo + hi) / 2;
				if (fits(mid, shift)) hi = mid;
				else lo = mid;
			}
			dist = hi;
			fits(dist, shift);
			shift -= (yMin + yMax) / 2 * r * .5;
		}
		return {
			dist,
			shift
		};
	};
	const WIDE_ELEV = .52;
	const wide = (out, az) => {
		const r = systemRadius(design);
		const a = az ?? Math.atan2(camera.position.z, camera.position.x);
		const { dist, shift } = fitWide(r, WIDE_ELEV);
		out.target.set(Math.cos(a) * shift, 0, Math.sin(a) * shift);
		out.pos.set(Math.cos(a) * (shift + dist * Math.cos(WIDE_ELEV)), dist * Math.sin(WIDE_ELEV), Math.sin(a) * (shift + dist * Math.cos(WIDE_ELEV)));
	};
	const viewOf = (p, out, angle = .65, distK = 1, up = .28) => {
		out.target.copy(p.pos);
		if (p.band) {
			const R = p.orbitR, a = Math.atan2(p.pos.z, p.pos.x) + 1.9;
			out.pos.set(Math.cos(a) * R * .8, p.pos.y + R * .22, Math.sin(a) * R * .8);
			return;
		}
		const dist = (p.hasRing ? p.ringOuter * 2.1 : p.radius * 4.2) * distK + 1;
		const toSun = p.pos.clone().negate().setY(0).normalize();
		toSun.applyAxisAngle(new Vector3(0, 1, 0), angle);
		toSun.y = up;
		out.pos.copy(p.pos).addScaledVector(toSun.normalize(), dist);
	};
	function focus(target) {
		const dur = opts.reducedMotion ? 0 : 2.4;
		if (target === null) return rig.flyTo((o) => wide(o, Math.atan2(camera.position.z, camera.position.x)), null, dur, 2);
		if (target === "sun") {
			const r = sunExtent(design.sun?.kind);
			return rig.flyTo((o) => {
				o.target.set(0, 0, 0);
				o.pos.set(r * 2.6, r * .9, r * 2.6);
			}, null, dur, (sunP?.obj.radius ?? 2) * 1.3);
		}
		const p = planets.get(target)?.obj;
		if (!p) return;
		rig.flyTo((o) => viewOf(p, o), () => p.pos, dur, p.band ? 2 : p.radius * 1.4);
	}
	function tourShots() {
		const shots = [];
		const r = systemRadius(design);
		const az = Math.atan2(camera.position.z, camera.position.x);
		const fd = fitWide(r, WIDE_ELEV).dist;
		shots.push({
			dur: 13,
			at: (u, o) => {
				o.target.set(0, 0, 0);
				const a = az + u * .7;
				const e = .67 - u * .3, dd = fd * (1.05 - u * .2);
				o.pos.set(Math.cos(a) * dd * Math.cos(e), dd * Math.sin(e), Math.sin(a) * dd * Math.cos(e));
			}
		});
		const ps = shownPlanets().filter((p) => !p.band).slice(0, 6);
		for (const p of ps) shots.push({
			dur: 9,
			at: (u, o) => {
				if (p.hasRing) viewOf(p, o, -.9 + u * 1.8, 1.25 - u * .55, .45 - u * .75);
				else viewOf(p, o, -.9 + u * 1.8, 1.35 - u * .5, .35 - u * .2);
			}
		});
		const ring = shownPlanets().find((p) => p.band);
		if (ring) shots.push({
			dur: 9,
			at: (u, o) => {
				const a = -1 + u * 1.2;
				o.pos.set(Math.cos(a) * ring.orbitR * .8, 5, Math.sin(a) * ring.orbitR * .8);
				o.target.set(Math.cos(a + .5) * ring.orbitR, 0, Math.sin(a + .5) * ring.orbitR);
			}
		});
		if (extras.has("belt")) {
			const br = beltRadius(design);
			shots.push({
				dur: 10,
				at: (u, o) => {
					const a = az + 1 + u * .5;
					o.pos.set(Math.cos(a) * (br - 3), 2.5, Math.sin(a) * (br - 3));
					const b = a + .25;
					o.target.set(Math.cos(b) * br, 0, Math.sin(b) * br);
				}
			});
		}
		const se = sunExtent(design.sun?.kind);
		shots.push({
			dur: 10,
			at: (u, o) => {
				o.target.set(0, 0, 0);
				const a = az + 2 + u * .6;
				const d = se * (5 - u * 2.2);
				o.pos.set(Math.cos(a) * d, se * (1.6 - u * .9), Math.sin(a) * d);
			}
		});
		return shots;
	}
	const ray = new Raycaster();
	let down = null;
	const onDown = (e) => {
		down = {
			x: e.clientX,
			y: e.clientY,
			t: performance.now()
		};
		canvas.focus({ preventScroll: true });
	};
	const onUp = (e) => {
		if (!down || !opts.interactive) return;
		const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
		const quick = performance.now() - down.t < 500;
		down = null;
		if (moved > 6 || !quick) return;
		const rect = canvas.getBoundingClientRect();
		ray.setFromCamera(new Vector2((e.clientX - rect.left) / rect.width * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
		const targets = shownPlanets().map((p) => p.pick);
		if (sunP) targets.push(sunP.obj.pick);
		const id = ray.intersectObjects(targets, false)[0]?.object.userData.pick;
		if (typeof id === "number") {
			focus(id);
			opts.onPick?.(id);
		} else if (id === "sun") {
			focus("sun");
			opts.onPick?.(null);
		} else opts.onPick?.(null);
	};
	canvas.addEventListener("pointerdown", onDown);
	canvas.addEventListener("pointerup", onUp);
	const onKey = (e) => {
		if (!opts.interactive || !container.isConnected) return;
		const t = e.target;
		if (t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
		const act = document.activeElement;
		if (act && act !== document.body && !container.contains(act) && !document.fullscreenElement?.contains(container)) return;
		const k = e.key;
		if (k === "ArrowLeft") rig.nudge(-.12, 0, 1);
		else if (k === "ArrowRight") rig.nudge(.12, 0, 1);
		else if (k === "ArrowUp") rig.nudge(0, -.08, 1);
		else if (k === "ArrowDown") rig.nudge(0, .08, 1);
		else if (k === "+" || k === "=") rig.nudge(0, 0, .85);
		else if (k === "-" || k === "_") rig.nudge(0, 0, 1.18);
		else if (k === "Escape") {
			focus(null);
			return;
		} else return;
		e.preventDefault();
	};
	window.addEventListener("keydown", onKey);
	function resize() {
		const r = container.getBoundingClientRect();
		width = Math.max(1, Math.round(r.width));
		height = Math.max(1, Math.round(r.height));
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		post.setSize(width, height, s.pixelRatio);
	}
	const ro = new ResizeObserver(() => resize());
	ro.observe(container);
	const tmpV = new Vector3();
	const lens = new Vector2();
	let sim = 0, fx = 0;
	function step(dt) {
		sim += dt * speed;
		if (!opts.reducedMotion || speed > 0) fx += dt;
		shared.uTime.value = fx;
		const sun = sunP?.obj;
		sun?.update(fx, camera);
		const gain = LIGHT_GAIN[design.sun?.kind ?? "yellow"] ?? 1;
		const lights = sun?.lights ?? [{
			pos: new Vector3(),
			col: new Color(.6, .65, .75)
		}];
		shared.uLightCount.value = lights.length;
		lights.forEach((l, i) => {
			shared.uLightPos.value[i].copy(l.pos);
			shared.uLightCol.value[i].copy(l.col).multiplyScalar(gain);
			pointLights[i].position.copy(l.pos);
			pointLights[i].color.copy(l.col);
			pointLights[i].intensity = 2.6 * gain;
		});
		if (lights.length < 2) pointLights[1].intensity = 0;
		shared.uBeamOn.value = sun?.beam ? 1 : 0;
		if (sun?.beam) shared.uBeamDir.value.copy(sun.beam);
		for (const p of planets.values()) p.obj.update(sim, fx, camera);
		for (const e of extras.values()) e.obj.update?.(fx, camera);
		rig.update(dt);
		skyP?.obj.update?.(fx, camera);
		let near = 1e9;
		for (const p of planets.values()) near = Math.min(near, camera.position.distanceTo(p.obj.pos) - (p.obj.band ? p.obj.orbitR + 4 : Math.max(p.obj.ringOuter, p.obj.radius * 1.6) + 2));
		if (sun) near = Math.min(near, camera.position.length() - sunExtent(design.sun?.kind) * 3);
		camera.near = MathUtils.clamp(near * .35, .02, 25);
		camera.updateProjectionMatrix();
		if (sun?.hole) {
			tmpV.set(0, 0, 0).project(camera);
			const dist = camera.position.length();
			const rad = Math.atan(sun.hole.radius / dist) / MathUtils.degToRad(camera.fov / 2) / 2;
			const inFront = tmpV.z < 1 && Math.abs(tmpV.x) < 1.6 && Math.abs(tmpV.y) < 1.6;
			post.setLens(inFront ? lens.set((tmpV.x + 1) / 2, (tmpV.y + 1) / 2) : null, rad, width / height);
		} else post.setLens(null, 0, 1);
		post.tick(fx);
	}
	let raf = 0;
	let last = performance.now();
	let lastDraw = 0;
	let frames = 0;
	let calibrating = auto;
	let gaps = [];
	let disposed = false;
	let frameMs = 0;
	function frame(now) {
		raf = requestAnimationFrame(frame);
		const cap = calibrating ? 0 : s.fpsCap;
		if (cap && now - lastDraw < 1e3 / cap - 3) return;
		const gap = now - lastDraw;
		lastDraw = now;
		const dt = Math.min(.1, (now - last) / 1e3);
		last = now;
		const busy = baker.busy;
		if (busy) baker.run(level === "simple" ? 8 : 4);
		step(dt);
		renderer.info.reset();
		post.render();
		if (labelsOn) placeLabels();
		frames++;
		frameMs = frameMs * .95 + gap * .05;
		if (auto && !busy && frames > 15 && gap < 400) {
			gaps.push(gap);
			if (calibrating && gaps.length >= 60) {
				calibrating = false;
				const next = judgeFrames(level, gaps);
				gaps = [];
				if (next !== level) changeLevel(next);
			} else if (!calibrating && gaps.length >= 150) {
				const next = level === "simple" ? level : judgeFrames(level, gaps.map((g) => g / 1.3));
				gaps = [];
				if (next !== level) changeLevel(next);
			}
		}
	}
	function start() {
		if (disposed || raf) return;
		last = performance.now();
		lastDraw = 0;
		raf = requestAnimationFrame(frame);
	}
	function stop() {
		cancelAnimationFrame(raf);
		raf = 0;
	}
	const onVis = () => {
		if (document.hidden) stop();
		else {
			gaps = [];
			frames = 0;
			start();
		}
	};
	document.addEventListener("visibilitychange", onVis);
	function changeLevel(next) {
		if (next === level && post) return;
		level = next;
		clearScene();
		post.dispose();
		baker.dispose();
		sphere.dispose();
		setupLevel();
		resize();
		apply(design);
		baker.run();
		frames = 0;
		gaps = [];
		opts.onLevel?.(level);
	}
	setupLevel();
	resize();
	apply(first);
	baker.run();
	wide({
		pos: camera.position,
		target: rig.controls.target
	}, .9);
	camera.lookAt(0, 0, 0);
	rig.controls.update();
	rig.onTakeOver = () => {};
	step(0);
	post.render();
	start();
	opts.onLevel?.(level);
	/** Debug: counts pixels that are not finite numbers in a float render, so a broken shader can be found. */
	function probe() {
		const w = 256, h = 192;
		const rt = new WebGLRenderTarget(w, h, { type: FloatType });
		renderer.setRenderTarget(rt);
		renderer.render(scene, camera);
		renderer.setRenderTarget(null);
		const buf = new Float32Array(w * h * 4);
		renderer.readRenderTargetPixels(rt, 0, 0, w, h, buf);
		rt.dispose();
		let bad = 0, max = 0, over = 0;
		for (let i = 0; i < buf.length; i += 4) {
			const v = Math.max(buf[i], buf[i + 1], buf[i + 2]);
			if (!Number.isFinite(buf[i] + buf[i + 1] + buf[i + 2])) bad++;
			else {
				max = Math.max(max, v);
				if (v > 6e4) over++;
			}
		}
		return {
			bad,
			max,
			over
		};
	}
	/** Debug: how long one whole frame takes to draw, waiting for the GPU to finish (ms, median of 9). */
	function timeFrame() {
		const gl = renderer.getContext();
		const px = /* @__PURE__ */ new Uint8Array(4);
		const t = [];
		for (let i = 0; i < 9; i++) {
			const t0 = performance.now();
			step(0);
			post.render();
			gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
			t.push(performance.now() - t0);
		}
		return t.sort((a, b) => a - b)[4];
	}
	return {
		setDesign(d) {
			apply(d);
		},
		async ready() {
			for (let n = 0; n < 3; n++) await Promise.allSettled([...textures.values()]);
			await new Promise((r) => setTimeout(r, 50));
		},
		focus,
		tour(on) {
			if (on && !opts.reducedMotion) rig.startTour(tourShots());
			else rig.stopTour();
		},
		setSpeed(n) {
			speed = Math.max(0, n);
		},
		setLabels(on) {
			labelsOn = on;
			syncLabels();
			if (on) placeLabels();
		},
		setLevel(l) {
			if (!LEVELS.includes(l)) return;
			calibrating = false;
			if (l !== level) changeLevel(l);
		},
		get level() {
			return level;
		},
		snapshot(w, h) {
			const max = renderer.capabilities.maxTextureSize;
			const sw = Math.max(16, Math.min(max, Math.round(w))), sh = Math.max(16, Math.min(max, Math.round(h)));
			baker.run();
			renderer.setPixelRatio(1);
			renderer.setSize(sw, sh, false);
			camera.aspect = sw / sh;
			camera.updateProjectionMatrix();
			post.setSize(sw, sh, 1);
			step(0);
			post.render();
			const done = new Promise((resolve, reject) => canvas.toBlob((b) => b ? resolve(b) : reject(/* @__PURE__ */ new Error("No picture")), "image/webp", .92));
			renderer.setPixelRatio(s.pixelRatio);
			resize();
			step(0);
			post.render();
			return done;
		},
		dispose() {
			disposed = true;
			stop();
			ro.disconnect();
			document.removeEventListener("visibilitychange", onVis);
			window.removeEventListener("keydown", onKey);
			canvas.removeEventListener("pointerdown", onDown);
			canvas.removeEventListener("pointerup", onUp);
			clearScene();
			post.dispose();
			baker.dispose();
			sphere.dispose();
			rig.dispose();
			for (const p of textures.values()) p.then((t) => t?.dispose());
			renderer.dispose();
			renderer.forceContextLoss();
			canvas.remove();
			labelLayer.remove();
		},
		/** For the preview page: frame time and draw calls. */
		debug: () => ({
			level,
			fps: frameMs ? 1e3 / frameMs : 0,
			calls: renderer.info.render.calls,
			triangles: renderer.info.render.triangles,
			busy: baker.busy,
			scene,
			renderer,
			camera,
			rig,
			planets,
			step,
			probe,
			timeFrame
		})
	};
};
//#endregion
export { createSystemViewer };
