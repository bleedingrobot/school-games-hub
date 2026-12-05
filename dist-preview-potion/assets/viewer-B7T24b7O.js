import{$ as e,A as t,At as n,B as r,Ct as i,D as a,F as o,H as s,I as c,L as l,M as u,N as d,O as f,Ot as p,P as m,Q as h,R as g,Tt as _,U as v,V as y,W as b,Y as x,Z as S,_ as C,_t as w,a as T,at as E,ct as ee,d as D,dt as te,et as O,f as k,g as A,gt as ne,h as j,i as M,it as N,j as P,jt as re,kt as F,lt as ie,m as I,mt as L,n as ae,nt as R,o as z,pt as B,q as V,r as oe,rt as se,s as ce,st as H,tt as le,u as ue,ut as U,w as de,x as fe,xt as W,z as G}from"./three.module-CwGjF5NW.js";import{a as pe,i as me,n as K,r as he,t as ge}from"./UnrealBloomPass-DuAF6Gk4.js";import{t as _e}from"./BufferGeometryUtils-CzEXiojw.js";import{O as ve,R as ye,f as be,l as xe}from"./trader-RsAd0aUJ.js";import{a as Se,i as Ce,n as we,o as Te,r as Ee,s as De}from"./art-hu9i04QI.js";var q=`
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
`,Oe=`
vec3 hueShift(vec3 c,float a){ const vec3 k=vec3(0.57735); float ca=cos(a); return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-ca); }
`,ke=`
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
`,Ae=`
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
`,J=`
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
`,Y=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,je={rocky:0,desert:1,ice:2,ocean:3,lava:4,jungle:5,gas:6,icegiant:7,crystal:8,toxic:9,eyeball:10,shattered:11,cube:12,donut:13,ringworld:14,moon:15},Me={none:0,microbes:1,plants:2,sea:3,animals:4,floaters:5,crystalfolk:6,robots:7,cities:8},Ne={none:0,thin:1,thick:2,storms:3,spot:4},Pe=`
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }
`,Fe=`
precision highp float;
varying vec2 vUv;
uniform int uKind; uniform vec3 uSeed; uniform float uVar; uniform float uTint; uniform vec3 uPlants;
uniform int uLife; uniform float uLifeAmt; uniform float uVolcano; uniform float uTerra; uniform int uOut; uniform int uCloud;
uniform int uOct; uniform float uSpot;
${q}
${Oe}
${ke}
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
      if(v>6.5){ a=srgb(235.0,200.0,120.0); b=srgb(170.0,120.0,60.0); }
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
`,Ie=`
precision highp float;
varying vec2 vUv;
uniform int uBg; uniform vec3 uSeed; uniform int uOct;
${q}
${ke}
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
`,Le=10,Re=class{renderer;scene=new B;camera=new S(-1,1,1,-1,0,1);quad;planetMat;skyMat;entries=new Map;queue=[];unused=[];size;octaves;anisotropy;constructor(e,t,r,i){this.renderer=e,this.size=t,this.octaves=r,this.anisotropy=i,this.planetMat=new L({vertexShader:Pe,fragmentShader:Fe,uniforms:{uKind:{value:0},uSeed:{value:new n},uVar:{value:0},uTint:{value:0},uPlants:{value:new k},uLife:{value:0},uLifeAmt:{value:1},uVolcano:{value:0},uTerra:{value:0},uOut:{value:0},uCloud:{value:0},uOct:{value:r},uSpot:{value:0}},depthTest:!1,depthWrite:!1}),this.skyMat=new L({vertexShader:Pe,fragmentShader:Ie,uniforms:{uBg:{value:0},uSeed:{value:new n},uOct:{value:r}},depthTest:!1,depthWrite:!1}),this.quad=new v(new O(2,2),this.planetMat),this.quad.frustumCulled=!1,this.scene.add(this.quad)}target(e,t){let n=new re(e,t,{type:p,format:E,depthBuffer:!1,generateMipmaps:!0,minFilter:G,magFilter:g,wrapS:ie,wrapT:D,anisotropy:this.anisotropy});return n.texture.colorSpace=``,n}draw(e,t){this.quad.material=e;let n=this.renderer.getRenderTarget();this.renderer.setRenderTarget(t),this.renderer.render(this.scene,this.camera),this.renderer.setRenderTarget(n)}planet(e,t=!1){let n=`p|${JSON.stringify(e)}|${this.size}`,r=this.entries.get(n);if(!r){let t=e.kind===`moon`?Math.max(256,this.size/2):this.size,i=[this.target(t,t/2),this.target(t,t/2)],a=e.clouds!==`none`&&e.kind!==`moon`;a&&i.push(this.target(t/2,t/4));let o={albedo:i[0].texture,extra:i[1].texture,clouds:a?i[2].texture:null,ready:!1},s={key:n,rts:i,maps:o,refs:0,job:null};s.job=()=>{let t=this.planetMat.uniforms;t.uKind.value=je[e.kind]??0;let n=e.seed;t.uSeed.value.set(n*12.9898%19+3,n*78.233%23+5,n*37.719%17+7),t.uVar.value=e.surface,t.uTint.value=e.tint/8*Math.PI*2,t.uPlants.value.setHex(e.plants,``),t.uLife.value=Me[e.life]??0,t.uLifeAmt.value=e.lifeAmt,t.uVolcano.value=e.volcano,t.uTerra.value=e.terraformer,t.uCloud.value=Ne[e.clouds]??0,t.uSpot.value=e.clouds===`spot`?1:e.clouds===`storms`?.6:0,t.uOct.value=this.octaves;for(let e=0;e<i.length;e++)t.uOut.value=e,this.draw(this.planetMat,i[e]);o.ready=!0,s.job=null},this.entries.set(n,s),this.queue.push(s),r=s}return r.refs++,this.unused=this.unused.filter(e=>e!==n),t&&r.job&&(r.job(),this.queue=this.queue.filter(e=>e!==r)),r.maps}release(e){for(let t of this.entries.values())if(t.maps===e){if(t.refs=Math.max(0,t.refs-1),t.refs===0)for(this.unused.push(t.key);this.unused.length>Le;)this.drop(this.unused.shift());return}}drop(e){let t=this.entries.get(e);if(!(!t||t.refs>0)){for(let e of t.rts)e.dispose();this.entries.delete(e),this.queue=this.queue.filter(e=>e!==t)}}sky(e,t){let n=this.target(t,t/2);return this.skyMat.uniforms.uBg.value=e,this.skyMat.uniforms.uSeed.value.set(e*3.7+1,e*1.3+2,e*5.1+3),this.draw(this.skyMat,n),n}get busy(){return this.queue.length>0}run(e=1/0){let t=performance.now();for(;this.queue.length&&(this.queue.shift().job?.(),!(performance.now()-t>e)););}dispose(){for(let e of this.entries.values())for(let t of e.rts)t.dispose();this.entries.clear(),this.queue=[],this.planetMat.dispose(),this.skyMat.dispose(),this.quad.geometry.dispose()}},ze={type:`change`},Be={type:`start`},Ve={type:`end`},He=new H,Ue=new e,We=Math.cos(70*y.DEG2RAD),X=new n,Z=2*Math.PI,Q={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ge=1e-6,Ke=class extends j{constructor(e,t=null){super(e,t),this.state=Q.NONE,this.target=new n,this.cursor=new n,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:r.ROTATE,MIDDLE:r.DOLLY,RIGHT:r.PAN},this.touches={ONE:W.ROTATE,TWO:W.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle=`auto`,this._domElementKeyEvents=null,this._lastPosition=new n,this._lastQuaternion=new N,this._lastTargetPosition=new n,this._quat=new N().setFromUnitVectors(e.up,new n(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new w,this._sphericalDelta=new w,this._scale=1,this._panOffset=new n,this._rotateStart=new F,this._rotateEnd=new F,this._rotateDelta=new F,this._panStart=new F,this._panEnd=new F,this._panDelta=new F,this._dollyStart=new F,this._dollyEnd=new F,this._dollyDelta=new F,this._dollyDirection=new n,this._mouse=new F,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Je.bind(this),this._onPointerDown=qe.bind(this),this._onPointerUp=Ye.bind(this),this._onContextMenu=nt.bind(this),this._onMouseWheel=Qe.bind(this),this._onKeyDown=$e.bind(this),this._onTouchStart=et.bind(this),this._onTouchMove=tt.bind(this),this._onMouseDown=Xe.bind(this),this._onMouseMove=Ze.bind(this),this._interceptControlDown=rt.bind(this),this._interceptControlUp=it.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e===`grab`?this.domElement.style.cursor=`grab`:this.domElement.style.cursor=`auto`}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.state=Q.NONE,this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents();let e=this.domElement.getRootNode();e.removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),e.removeEventListener(`keyup`,this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction=``,this.domElement.style.cursor=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ze),this.update(),this.state=Q.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;X.copy(t).sub(this.target),X.applyQuaternion(this._quat),this._spherical.setFromVector3(X),this.autoRotate&&this.state===Q.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let r=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(r)&&isFinite(i)&&(r<-Math.PI?r+=Z:r>Math.PI&&(r-=Z),i<-Math.PI?i+=Z:i>Math.PI&&(i-=Z),r<=i?this._spherical.theta=Math.max(r,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(r+i)/2?Math.max(r,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let a=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),a=e!=this._spherical.radius}if(X.setFromSpherical(this._spherical),X.applyQuaternion(this._quatInverse),t.copy(this.target).add(X),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=X.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),a=!!n}else if(this.object.isOrthographicCamera){let t=new n(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),a=r!==this.object.zoom;let i=new n(this._mouse.x,this._mouse.y,0);i.unproject(this.object),this.object.position.sub(i).add(t),this.object.updateMatrixWorld(),e=X.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(He.origin.copy(this.object.position),He.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(He.direction))<We?this.object.lookAt(this.target):(Ue.setFromNormalAndCoplanarPoint(this.object.up,this.target),He.intersectPlane(Ue,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),a=!0)}return this._scale=1,this._performCursorZoom=!1,a||this._lastPosition.distanceToSquared(this.object.position)>Ge||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ge||this._lastTargetPosition.distanceToSquared(this.target)>Ge?(this.dispatchEvent(ze),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?Z/60/60*this.autoRotateSpeed:Z/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){X.setFromMatrixColumn(t,0),X.multiplyScalar(-e),this._panOffset.add(X)}_panUp(e,t){this.screenSpacePanning===!0?X.setFromMatrixColumn(t,1):(X.setFromMatrixColumn(t,0),X.crossVectors(this.object.up,X)),X.multiplyScalar(e),this._panOffset.add(X)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;X.copy(r).sub(this.target);let i=X.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Z*this._rotateDelta.x/t.clientHeight),this._rotateUp(Z*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Z*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Z*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Z*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Z*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Z*this._rotateDelta.x/t.clientHeight),this._rotateUp(Z*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new F,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function qe(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.ownerDocument.addEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.addEventListener(`pointerup`,this._onPointerUp)),!this._isTrackingPointer(e)&&(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e),this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grabbing`)))}function Je(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function Ye(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.ownerDocument.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.ownerDocument.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(Ve),this.state=Q.NONE,this._cursorStyle===`grab`&&(this.domElement.style.cursor=`grab`);break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function Xe(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case r.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=Q.DOLLY;break;case r.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=Q.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=Q.ROTATE}break;case r.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=Q.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=Q.PAN}break;default:this.state=Q.NONE}this.state!==Q.NONE&&this.dispatchEvent(Be)}function Ze(e){switch(this.state){case Q.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case Q.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case Q.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function Qe(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===Q.NONE&&(e.preventDefault(),this.dispatchEvent(Be),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(Ve))}function $e(e){this.enabled!==!1&&this._handleKeyDown(e)}function et(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case W.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=Q.TOUCH_ROTATE;break;case W.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=Q.TOUCH_PAN;break;default:this.state=Q.NONE}break;case 2:switch(this.touches.TWO){case W.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=Q.TOUCH_DOLLY_PAN;break;case W.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=Q.TOUCH_DOLLY_ROTATE;break;default:this.state=Q.NONE}break;default:this.state=Q.NONE}this.state!==Q.NONE&&this.dispatchEvent(Be)}function tt(e){switch(this._trackPointer(e),this.state){case Q.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case Q.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case Q.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case Q.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=Q.NONE}}function nt(e){this.enabled!==!1&&e.preventDefault()}function rt(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function it(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var at=e=>e<.5?4*e*e*e:1-(-2*e+2)**3/2,ot=()=>({pos:new n,target:new n}),st=class{camera;controls;follow=null;lastFollow=new n;flight=null;shots=[];shotIdx=0;shotT=0;blendFrom=null;touring=!1;onTakeOver=null;tmp=ot();constructor(e,t,n){this.camera=e,this.controls=new Ke(e,t),this.controls.enableDamping=!0,this.controls.dampingFactor=.08,this.controls.enablePan=!1,this.controls.rotateSpeed=.6,this.controls.zoomSpeed=.9,this.controls.enabled=n,this.controls.addEventListener(`start`,()=>{this.flight=null,this.touring&&(this.touring=!1,this.follow=null,this.onTakeOver?.())})}flyTo(e,t,n,r){this.touring=!1,this.follow=null,this.controls.minDistance=r;let i={pos:this.camera.position.clone(),target:this.controls.target.clone()};n<=0?(e(this.tmp),this.camera.position.copy(this.tmp.pos),this.controls.target.copy(this.tmp.target),this.startFollow(t)):(this.flight={from:i,to:e,t:0,dur:n},this.pendingFollow=t)}pendingFollow=null;startFollow(e){this.follow=e,e&&this.lastFollow.copy(e())}startTour(e){e.length&&(this.shots=e,this.shotIdx=0,this.shotT=0,this.flight=null,this.follow=null,this.blendFrom={pos:this.camera.position.clone(),target:this.controls.target.clone()},this.touring=!0,this.controls.minDistance=.5)}stopTour(){this.touring&&=!1}nudge(e,t,n){this.flight=null,this.touring&&(this.touring=!1,this.onTakeOver?.());let r=this.camera.position.clone().sub(this.controls.target),i=new w().setFromVector3(r);i.theta+=e,i.phi=y.clamp(i.phi+t,.05,Math.PI-.05),i.radius=y.clamp(i.radius*n,this.controls.minDistance,this.controls.maxDistance),r.setFromSpherical(i),this.camera.position.copy(this.controls.target).add(r)}update(e){if(this.touring&&this.shots.length){let t=this.shots[this.shotIdx];if(this.shotT+=e,this.shotT>t.dur&&(this.blendFrom={pos:this.camera.position.clone(),target:this.controls.target.clone()},this.shotT=0,this.shotIdx=(this.shotIdx+1)%this.shots.length,t=this.shots[this.shotIdx]),t.at(this.shotT/t.dur,this.tmp),this.blendFrom){let e=at(Math.min(1,this.shotT/3));this.tmp.pos.lerpVectors(this.blendFrom.pos,this.tmp.pos,e),this.tmp.target.lerpVectors(this.blendFrom.target,this.tmp.target,e)}this.camera.position.copy(this.tmp.pos),this.controls.target.copy(this.tmp.target),this.camera.lookAt(this.tmp.target)}else if(this.flight){let t=this.flight;t.t+=e;let n=at(Math.min(1,t.t/t.dur));t.to(this.tmp);let r=Math.sin(n*Math.PI)*t.from.pos.distanceTo(this.tmp.pos)*.15;this.camera.position.lerpVectors(t.from.pos,this.tmp.pos,n),this.camera.position.y+=r,this.controls.target.lerpVectors(t.from.target,this.tmp.target,Math.min(1,n*1.3)),t.t>=t.dur&&(this.flight=null,this.startFollow(this.pendingFollow)),this.camera.lookAt(this.controls.target)}else{if(this.follow){let e=this.follow(),t=e.clone().sub(this.lastFollow);this.camera.position.add(t),this.controls.target.add(t),this.lastFollow.copy(e)}this.controls.update()}}dispose(){this.controls.dispose()}},ct=()=>({uLightPos:{value:[new n,new n]},uLightCol:{value:[new k(1,1,1),new k(0,0,0)]},uLightCount:{value:1},uBeamDir:{value:new n(1,0,0)},uBeamOn:{value:0},uAmbient:{value:new k(.012,.014,.022)},uTime:{value:0}}),lt=`
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){
  vObj=position; vUv=uv;
  vec4 w=modelMatrix*vec4(position,1.0);
  vWorld=w.xyz;
  vNrm=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*w;
}
`,ut=`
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
`,dt=`
uniform sampler2D uAlbedo; uniform sampler2D uExtra; uniform sampler2D uClouds;
uniform vec3 uCenter; uniform float uRadius; uniform float uBump; uniform float uMapMode; uniform vec2 uRepeat;
uniform float uPainted; uniform float uTintA; uniform float uCloudShadow; uniform float uCloudShift;
uniform vec3 uSky; uniform float uAtmo; uniform float uEmisDay; uniform float uEmisGain; uniform float uGlowSeas; uniform float uPulse;
uniform float uReady; uniform float uNightSquares; uniform vec3 uBase;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${J}
${q}
${Oe}
${ke}
${Ae}
${ut}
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
  ${Y}
}
`;function ft(e,t,r){return new L({vertexShader:lt,fragmentShader:dt,side:r.mapMode===1?2:0,uniforms:{...e,uAlbedo:{value:r.albedo},uExtra:{value:r.extra},uClouds:{value:r.clouds??r.albedo},uCenter:{value:new n},uRadius:{value:r.radius},uBump:{value:r.bump},uMapMode:{value:r.mapMode??0},uRepeat:{value:new F(r.repeat??1,1)},uPainted:{value:0},uTintA:{value:0},uCloudShadow:{value:0},uCloudShift:{value:0},uSky:{value:r.sky},uAtmo:{value:r.atmo},uEmisDay:{value:r.emisDay},uEmisGain:{value:r.emisGain??2.2},uGlowSeas:{value:0},uPulse:{value:0},uReady:{value:0},uNightSquares:{value:0},uBase:{value:r.base??new k(.2,.2,.22)},uHasRing:{value:0},uRingN:{value:new n(0,1,0)},uRingRange:{value:new F(1,2)},uRingTex:{value:t}}})}var pt=`
uniform sampler2D uClouds; uniform vec3 uCenter; uniform float uOpacity; uniform float uLightning; uniform float uReady; uniform float uPainted;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${J}
${ke}
${ut}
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
  ${Y}
}
`;function mt(e,t,r,i){return new L({vertexShader:lt,fragmentShader:pt,transparent:!0,depthWrite:!1,uniforms:{...e,uClouds:{value:r},uCenter:{value:new n},uOpacity:{value:i},uLightning:{value:0},uReady:{value:0},uPainted:{value:0},uHasRing:{value:0},uRingN:{value:new n(0,1,0)},uRingRange:{value:new F(1,2)},uRingTex:{value:t}}})}var ht=`
uniform vec3 uSky; uniform float uStrength; uniform float uEdge; uniform vec3 uCenter;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${J}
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
  ${Y}
}
`;function gt(e,t,r,i){return new L({vertexShader:lt,fragmentShader:ht,side:1,transparent:!0,depthWrite:!1,blending:2,uniforms:{...e,uSky:{value:t},uStrength:{value:r},uEdge:{value:Math.sqrt(1-1/(i*i))},uCenter:{value:new n}}})}var _t=`
varying vec3 vLocal; varying vec3 vWorld;
void main(){ vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }
`,vt=`
uniform sampler2D uRingTex; uniform vec2 uRange; uniform vec3 uCenter; uniform float uPlanetR; uniform vec3 uNormal; uniform float uShadow; uniform float uSparkle;
varying vec3 vLocal; varying vec3 vWorld;
${J}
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
  ${Y}
}
`;function yt(e,t,r,i,a,o,s){return new L({vertexShader:_t,fragmentShader:vt,side:2,transparent:!0,depthWrite:!1,uniforms:{...e,uRingTex:{value:t},uRange:{value:new F(r,i)},uCenter:{value:new n},uPlanetR:{value:a},uNormal:{value:new n(0,1,0)},uShadow:{value:+!!o},uSparkle:{value:s}}})}var bt=`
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
  ${Y}
}
`;function xt(e,t=6,n){return new L({vertexShader:lt,fragmentShader:bt,transparent:!0,depthWrite:!1,side:n?0:2,blending:n?1:2,uniforms:{uColor:{value:new k(.25,.65,1.4)},uGrid:{value:t},uOpacity:{value:1},uTime:e,uOwn:{value:+!!n},uMap:{value:null},uPainted:{value:0},uLook:{value:n??new k}}})}var St=`
varying vec2 vUv;
void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`;function Ct(e,t,n=2,r,i=0){return new L({vertexShader:St,fragmentShader:`
uniform vec3 uColor; uniform float uIntensity; uniform float uPower; uniform float uTime; uniform float uStreak;
varying vec2 vUv;
void main(){
  float r=length(vUv);
  if(r>1.0) discard;
  float g=pow(max(1.0-r,1e-6),uPower)+0.15*exp(-r*12.0);
  float s=uStreak*exp(-abs(vUv.y)*90.0)*pow(max(1.0-abs(vUv.x),1e-6),2.0);
  gl_FragColor=vec4(uColor*(g+s)*uIntensity,1.0);
  ${Y}
}`,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:e},uIntensity:{value:t},uPower:{value:n},uTime:r??{value:0},uStreak:{value:i}}})}var wt=`
uniform sampler2D uMap; uniform float uBright;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${ke}
void main(){
  vec3 c=texture2D(uMap,dirToUv(normalize(vObj))).rgb;
  gl_FragColor=vec4(pow(c,vec3(2.2))*uBright,1.0);
  ${Y}
}
`;function Tt(e,t){return new L({vertexShader:lt,fragmentShader:wt,side:1,depthWrite:!1,uniforms:{uMap:{value:e},uBright:{value:t}}})}function Et(e,t,n=!0){return new L({vertexShader:`
attribute float size; attribute vec3 color; uniform float uTime; uniform float uScale;
varying vec3 vCol; varying float vTw;
void main(){
  vCol=color;
  float ph=fract(sin(dot(position,vec3(12.9,78.2,37.7)))*43758.5)*6.28;
  vTw=0.75+0.25*sin(uTime*(1.5+ph*0.4)+ph);
  vec4 mv=modelViewMatrix*vec4(position,1.0);
  gl_PointSize=size*uScale;
  gl_Position=projectionMatrix*mv;
}`,fragmentShader:`
varying vec3 vCol; varying float vTw;
void main(){
  vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c);
  if(r>1.0) discard;
  float g=exp(-r*5.0)+0.25*max(0.0,1.0-abs(c.x)*12.0)*exp(-abs(c.y)*3.0)*step(1.8,vCol.r+vCol.g)+0.25*max(0.0,1.0-abs(c.y)*12.0)*exp(-abs(c.x)*3.0)*step(1.8,vCol.r+vCol.g);
  gl_FragColor=vec4(vCol*g*vTw,1.0);
  ${Y}
}`,transparent:!0,depthWrite:!1,blending:n?2:1,uniforms:{uTime:e,uScale:{value:t}}})}function Dt(e,t){let n=new Uint8Array(2048),r=(t*9301+49297)%233280,i=()=>(r=(r*9301+49297)%233280)/233280,a=[];for(let e=0;e<64;e++)a.push(i());let o=[];for(let e=0;e<256;e++)o.push(i());let s=(e,t)=>{let n=t*(e.length-1),r=Math.floor(n),i=n-r;return e[r]*(1-i)+e[Math.min(e.length-1,r+1)]*i};for(let t=0;t<512;t++){let r=t/511,i=s(a,r)*.6+s(o,r)*.4,c=.25+.75*i,l=.8,u=.75,d=.7,f=Math.min(1,r/.05,(1-r)/.05);if(e===`dusty`)l=.62+.15*i,u=.5+.12*i,d=.38+.08*i,c*=.7;else if(e===`icy`)l=.88+.1*i,u=.9+.08*i,d=.95,r>.58&&r<.64&&(c*=.08),c=Math.min(1,c*1.15);else if(e===`crystal`)l=.6+.3*i,u=.75+.2*s(o,1-r),d=1,c*=.8;else if(e===`rainbow`){let e=r*.85,t=new k().setHSL(e,.85,.62);l=t.r,u=t.g,d=t.b,c=.55+.4*i}else e===`double`&&(l=.85+.1*i,u=.8+.08*i,d=.72,r>.42&&r<.58&&(c=0));c*=Math.max(0,f),n[t*4]=Math.round(Math.min(1,l)*255),n[t*4+1]=Math.round(Math.min(1,u)*255),n[t*4+2]=Math.round(Math.min(1,d)*255),n[t*4+3]=Math.round(Math.max(0,Math.min(1,c))*255)}let c=new C(n,512,1,E);return c.magFilter=g,c.minFilter=g,c.needsUpdate=!0,c}var Ot=`
  { float planScan=pow(0.5+0.5*sin(gl_FragCoord.y*0.35-uPlanT*4.0),10.0);
    float planLit=min(max(max(gl_FragColor.r,gl_FragColor.g),gl_FragColor.b),1.0);
    gl_FragColor.rgb=gl_FragColor.rgb*uPlanLift+vec3(0.12,0.32,0.7)*(0.2+0.6*planScan)*planLit;
    gl_FragColor.a*=0.55; }
`,kt=new WeakSet,At=e=>{let t=e.lastIndexOf(`}`);return`uniform float uPlanT; uniform float uPlanLift;
`+e.slice(0,t)+Ot+e.slice(t)};function jt(e,t,n=.6){if(!kt.has(e)){if(kt.add(e),e.transparent=!0,e.depthWrite=!1,e.isShaderMaterial){let r=e;r.uniforms.uPlanT=t,r.uniforms.uPlanLift={value:n},r.fragmentShader=At(r.fragmentShader)}else{let r=e.onBeforeCompile;e.onBeforeCompile=(i,a)=>{r?.call(e,i,a),i.uniforms.uPlanT=t,i.uniforms.uPlanLift={value:n},i.fragmentShader=At(i.fragmentShader)};let i=e.customProgramCacheKey.bind(e);e.customProgramCacheKey=()=>i()+`|plan`}e.needsUpdate=!0}}function Mt(e,t){e.traverse(e=>{let n=e.material;if(n)for(let e of Array.isArray(n)?n:[n])jt(e,t)})}var Nt={yellow:{radius:4,extent:6},red:{radius:2.8,extent:4.5},blue:{radius:7,extent:10},white:{radius:.9,extent:9},pulsar:{radius:.8,extent:5},binary:{radius:2.6,extent:8},blackhole:{radius:2.2,extent:11},baby:{radius:3.4,extent:7}},Pt=2.6,Ft=e=>(e?Nt[e].extent:5)*Pt,It=e=>Ft(e)*1.15+8,Lt=2,Rt=4,zt=4.2,Bt=(e,t,n=!1)=>e*(.13+t%3*.035+(n?.02:0)),Vt=(e,t,n)=>(n?n+e*.35:e*1.75)+t*e*.42,Ht=(e,t)=>t?e*(t===`double`?2.6:2.3):0;function Ut(e){if(e.kind===`ringworld`)return 9;let t=Zt(e.kind,e.size),n=Ht(t,e.ring?.kind),r=e.moons.length,i=r?Vt(t,r-1,n)+Bt(t,2):0;return Math.max(t*1.1,n,i*.62)}var Wt=new WeakMap;function Gt(e){let t=Wt.get(e);if(t)return t;let n=e.sun?.kind,r=e.planets.map(Ut),i=[],a=null,o=Ft(n)*1.15+4;for(let t=0;t<=r.length&&(e.belt&&e.beltAfter===t&&(a=[o+Rt+Lt,Rt],o+=12),t!==r.length);t++)i.push(o+r[t]),o+=r[t]*2+Lt;let s={radii:i,reach:r,belt:a};return Wt.set(e,s),s}function Kt(e,t){let{radii:n,reach:r}=Gt(t);if(e<n.length)return n[e];let i=n.length;return(i?n[i-1]+r[i-1]+Lt:Ft(t.sun?.kind)*1.15+4)+zt+(e-i)*10.4}var qt=22;function Jt(e,t){let n=It(t);return 2*Math.PI/qt*(e/n)**-1.5}var Yt=[5.6,6.3,7.1,8],Xt={gas:1.1,icegiant:1.05},Zt=(e,t)=>(Yt[t]??1)*(Xt[e]??1),Qt=e=>(e*2.39996+.7)%(Math.PI*2);function $t(e){let t=Gt(e).belt;return t?t[0]:(e.beltAfter<=0?Ft(e.sun?.kind)*1.15+4:Kt(e.beltAfter-1,e)+(Gt(e).reach[e.beltAfter-1]??zt))+Lt+Rt}var en=e=>Rt;function tn(e){let t=e.sun?.kind,n=t?ve[t].zone:null;if(!n)return null;let r=n=>n<=0?(Ft(t)*1.15+Kt(0,e))/2:(Kt(n-1,e)+Kt(n,e))/2;return[r(n[0]),r(n[1]+1)]}function nn(e){let{radii:t,reach:n,belt:r}=Gt(e),i=Ft(e.sun?.kind)*1.3+10;return e.planets.forEach((e,r)=>{let a=Zt(e.kind,e.size),o=Ht(a,e.ring?.kind),s=e.moons.length?Vt(a,e.moons.length-1,o)+a*.2:0;i=Math.max(i,t[r]+Math.max(n[r],s)+3)}),r&&(i=Math.max(i,r[0]+r[1]+3)),i}function $(e){let t=Math.abs(Math.floor(e*7919))%2147483646+1;return()=>(t=t*16807%2147483647)/2147483647}var rn=e=>e.traverse(e=>{let t=e;t.geometry&&t.geometry.dispose();let n=t.material;Array.isArray(n)?n.forEach(e=>e.dispose()):n?.dispose()}),an=(e=13818082)=>new V({color:e,metalness:.65,roughness:.35}),on=(e,t,n)=>new b({color:new k(e,t,n),toneMapped:!0});function sn(e,t,r){let i=y.degToRad(68),o=t*Math.cos(i)*.99,s=t*Math.sin(i)*.99,c=t*.32,l=new A(o*1.22,o,c,128,1,!0);l.translate(0,s+c/2,0);let u=new L({vertexShader:`varying vec2 vUv; varying vec3 vWorld;
void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`uniform float uAmt; uniform vec3 uCenter; varying vec2 vUv; varying vec3 vWorld;
${J}
${q}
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
  ${Y}
}`,uniforms:{...e,uAmt:{value:r},uCenter:{value:new n}},transparent:!0,depthWrite:!1,side:2,blending:2}),d=new a,f=new v(l,u),p=new v(l,u);p.rotation.x=Math.PI,d.add(f,p);let m=new n;return{obj:d,update(){d.parent?.getWorldPosition(m),u.uniforms.uCenter.value.copy(m)},dispose:()=>{l.dispose(),u.dispose()}}}function cn(e,t){let n=new z;n.setAttribute(`position`,new T(new Float32Array(e*3),3));for(let[e,[r,i]]of Object.entries(t.attrs))n.setAttribute(e,new T(r,i));let r=new L({vertexShader:t.vert,fragmentShader:t.frag??`uniform vec3 uColor; varying float vA;
void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard; gl_FragColor=vec4(uColor*exp(-r*3.0)*vA,1.0); 
#include <tonemapping_fragment>
#include <colorspace_fragment>
 }`,uniforms:{uColor:{value:t.color},uSize:{value:t.size},...t.uniforms},transparent:!0,depthWrite:!1,blending:t.additive===!1?1:2}),i=new R(n,r);return i.frustumCulled=!1,{pts:i,geo:n,mat:r}}function ln(e,t,n,r,i){let a=new Float32Array(n*4),o=$(t*13);for(let e=0;e<n;e++)a.set([o(),o()*Math.PI*2,.6+o()*.6,Math.floor(o()*4)],e*4);let s=cn(n,{color:new k(.75,.9,1.2).multiplyScalar(i),size:3,attrs:{aSeed:[a,4]},uniforms:{uTime:e,uR:{value:t},uScale:{value:r}},vert:`attribute vec4 aSeed; uniform float uTime; uniform float uR; uniform float uSize; uniform float uScale; varying float vA;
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
}`});return{obj:s.pts,dispose:()=>{s.geo.dispose(),s.mat.dispose()}}}function un(e,t,r){let i=new Float32Array(r*2*3),a=new Float32Array(r*2*3),o=new Float32Array(r*2*2),s=$(t*31+5),c=new n,u=new n;for(let e=0;e<r;e++){c.set(s()-.5,s()-.5,s()-.5).normalize(),u.set(s()-.5,s()-.5,s()-.5).cross(c).normalize();let n=c.clone().multiplyScalar(t*1.01),r=c.clone().multiplyScalar(t*1.25).addScaledVector(u,t*.7),l=s();for(let t=0;t<2;t++)i.set([r.x,r.y,r.z],(e*2+t)*3),a.set([n.x,n.y,n.z],(e*2+t)*3),o.set([l,t],(e*2+t)*2)}let d=new z;d.setAttribute(`position`,new T(i.slice(),3)),d.setAttribute(`aStart`,new T(i,3)),d.setAttribute(`aEnd`,new T(a,3)),d.setAttribute(`aInfo`,new T(o,2));let f=new L({vertexShader:`attribute vec3 aStart; attribute vec3 aEnd; attribute vec2 aInfo; uniform float uTime; varying float vA;
void main(){
  float p=fract(uTime*0.35+aInfo.x)*2.5;
  float head=clamp(p,0.0,1.0); float tail=clamp(p-0.25,0.0,1.0);
  float k=aInfo.y>0.5?head:tail;
  vec3 pos=mix(aStart,aEnd,k);
  vA=aInfo.y>0.5?1.0:0.0; vA*=step(p,1.0);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.0);
}`,fragmentShader:`varying float vA; void main(){ gl_FragColor=vec4(vec3(2.4,1.6,0.8)*vA,1.0); ${Y} }`,uniforms:{uTime:e},transparent:!0,depthWrite:!1,blending:2}),p=new l(d,f);return p.frustumCulled=!1,{obj:p,dispose:()=>{d.dispose(),f.dispose()}}}function dn(e,r){let i=$(e*7+3),a=new t(1,1),o=a.attributes.position,c=new Float32Array(o.count*3);for(let e=0;e<o.count;e++){let t=o.getY(e);t<0?o.setY(e,t*2.2-.2*Math.abs(o.getX(e))):o.setY(e,t*.35);let n=t>.1?[.25,.6,.25]:[.45,.35,.28];c.set(n,e*3)}a.setAttribute(`color`,new T(c,3)),a.computeVertexNormals();let l=new V({vertexColors:!0,roughness:.9,flatShading:!0}),u=new d(a,l,r),f=[];for(let t=0;t<r;t++)f.push({dir:new n(i()-.5,(i()-.5)*1.2,i()-.5).normalize(),h:1.12+i()*.18,s:e*(.05+i()*.05),ph:i()*6});let p=new s,m=new N,h=new n(0,1,0),g=new n,_=new n;return u.frustumCulled=!1,{obj:u,update(t){for(let n=0;n<r;n++){let r=f[n];m.setFromUnitVectors(h,r.dir),g.copy(r.dir).multiplyScalar(e*(r.h+.02*Math.sin(t*.8+r.ph))),_.setScalar(r.s),p.compose(g,m,_),u.setMatrixAt(n,p)}u.instanceMatrix.needsUpdate=!0},dispose:()=>{a.dispose(),l.dispose(),u.dispose()}}}function fn(e,t,r,i,a){let o=new Float32Array(r*4),s=$(t*3+11);for(let e=0;e<r;e++)o.set([s(),s()*Math.PI*2,Math.sqrt(s()),s()],e*4);let c=new n(1,0,0),l=new n(0,0,1),u=cn(r,{color:new k(1,.85,.6).multiplyScalar(.55*a),size:3,attrs:{aSeed:[o,4]},uniforms:{uTime:e,uR:{value:t},uAway:{value:c},uBack:{value:l},uScale:{value:i}},vert:`attribute vec4 aSeed; uniform float uTime; uniform float uR; uniform vec3 uAway; uniform vec3 uBack; uniform float uSize; uniform float uScale; varying float vA;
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
}`});return{obj:u.pts,away:c,back:l,dispose:()=>{u.geo.dispose(),u.mat.dispose()}}}function pn(e,t,n,r,i){let a=t.length,o=new Float32Array(a*4),s=new Float32Array(a);t.forEach((e,t)=>{o.set(e.slice(0,4),t*4),s[t]=e[4]??0});let c=cn(a,{color:n,size:r,attrs:{aOrbit:[o,4],aNode:[s,1]},uniforms:{uTime:e,uScale:{value:i}},vert:`attribute vec4 aOrbit; attribute float aNode; uniform float uTime; uniform float uSize; uniform float uScale; varying float vA;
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
}`});return{obj:c.pts,dispose:()=>{c.geo.dispose(),c.mat.dispose()}}}function mn(e){let t=new a,n=Math.max(.22,e*.16),r=new a,i=an(),o=new v(new _(n,n*.12,10,48),i),s=new v(new A(n*.18,n*.18,n*.9,16),i);s.rotation.x=Math.PI/2;let c=new v(_e([0,1,2,3].map(e=>{let t=new A(n*.035,n*.035,n*2,6);return t.rotateZ(e*Math.PI/4+Math.PI/4),t})),i),l=new v(new _(n*1.01,n*.03,6,48),on(2.5,2.2,1.4)),u=new v(new M(n*2.6,n*.02,n*.5),new V({color:2243194,metalness:.4,roughness:.3,emissive:660528}));return u.position.z=n*.5,r.add(o,s,c,l,u),t.add(r),{obj:t,update:e=>r.rotation.z=e*.3,dispose:()=>rn(t)}}function hn(e){let t=new a,n=Math.max(.35,e*.25),r=[];for(let e=0;e<=12;e++){let t=e/12*n;r.push(new F(t,t*t/n*.5))}let i=new v(new m(r,32),new V({color:15922424,metalness:.8,roughness:.15,side:2})),o=new v(new A(n*.03,n*.03,n*.8,6),an());o.position.y=n*.4;let s=new v(new ne(n*.07,10,8),on(.6,1.4,2.5));s.position.y=n*.8;let c=new v(new M(n*.4,n*.2,n*.4),an(10134448));return c.position.y=-n*.1,t.add(i,o,s,c),{obj:t,dispose:()=>rn(t)}}function gn(e){let t=new a,n=e*2.4,r=new v(new A(e*.008,e*.008,n,6),on(.6,1.6,2.2));r.rotation.z=Math.PI/2,r.position.x=e+n/2;let i=new v(new M(e*.12,e*.12,e*.12),an());i.position.x=e+n;let o=new v(new A(e*.04,e*.07,e*.05,12),an());o.rotation.z=-Math.PI/2,o.position.x=e,t.add(r,i,o);let s=[],c=on(2.4,2,1.2);for(let n=0;n<3;n++){let n=new v(new ne(e*.02,6,4),c);t.add(n),s.push(n)}return{obj:t,update(t){s.forEach((r,i)=>{let a=(Math.sin(t*.2+i*2.1)+1)/2;r.position.x=e+a*n})},dispose:()=>rn(t)}}function _n(e,t){let r=$(t),i=[],a=new n(0,1,0);for(let t=0;t<7;t++){let t=new n(r()-.5,(r()-.5)*1.2,r()-.5).normalize(),o=e*(.04+r()*.04),s=new ne(o,16,8,0,Math.PI*2,0,Math.PI/2);s.applyQuaternion(new N().setFromUnitVectors(a,t)),s.translate(t.x*e*.995,t.y*e*.995,t.z*e*.995),i.push(s)}let o=_e(i);i.forEach(e=>e.dispose());let s=new v(o,new V({color:12577023,metalness:.1,roughness:.05,emissive:new k(.9,.7,.35),emissiveIntensity:.8,transparent:!0,opacity:.85}));return{obj:s,dispose:()=>rn(s)}}function vn(e,t){let n=new a,r=new v(new A(e*.015,e*.04,e*.14,8),an(12108976));r.position.y=e*1.05;let i=Ct(new k(.3,1,.45),1,1.4,t),o=new v(new A(e*.012,e*.03,e*.5,8,1,!0),new b({color:new k(.4,2,.6),transparent:!0,opacity:.5,blending:2,depthWrite:!1}));o.position.y=e*1.35,i.dispose(),n.add(r,o),n.rotation.z=.7,n.rotation.x=.4;let s=o.material;return{obj:n,update:e=>s.opacity=.35+.3*Math.sin(e*2.5),dispose:()=>rn(n)}}function yn(e,t){let n=new a,r=new v(new _(e*1.28,e*.025,8,160),an(13160408));r.rotation.x=Math.PI/2;let i=new L({vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,fragmentShader:`uniform float uTime; varying vec2 vUv; void main(){ float d=step(0.6,fract(vUv.x*120.0-uTime*0.5)); gl_FragColor=vec4(vec3(1.6,1.9,2.4)*d,1.0); ${Y} }`,uniforms:{uTime:t}}),o=new v(new _(e*1.28,e*.028,4,320),i);o.rotation.x=Math.PI/2,o.scale.set(1,1,.3);let s=new v(_e([0,1,2,3].map(t=>{let n=new A(e*.006,e*.006,e*.28,4);return n.rotateZ(Math.PI/2),n.translate(e*1.14,0,0),n.rotateY(t*Math.PI/2),n})),an());return n.add(r,o,s),{obj:n,update:e=>n.rotation.y=e*.05,dispose:()=>rn(n)}}function bn(e,t){let n=new a,r=new v(new A(e*.16,e*.3,e*.28,24,1,!0),new V({color:9081244,metalness:.8,roughness:.35,side:2}));r.position.y=-e*1.05;let i=new v(new _(e*.22,e*.04,8,32),an(7107712));i.rotation.x=Math.PI/2,i.position.y=-e*.93;let o=new I(e*.26,e*3.2,32,8,!0);o.translate(0,-e*1.6,0),o.rotateX(Math.PI);let s=new L({vertexShader:`varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`uniform float uTime; uniform float uLen; varying vec3 vP; varying vec3 vN; varying vec3 vW;
${q}
void main(){
  float along=clamp(-vP.y/uLen,0.0,1.0);
  vec3 V=normalize(cameraPosition-vW);
  float core=pow(abs(dot(normalize(vN),V)),1.5);
  float n=snoise(vec3(vP.x*3.0,vP.y*1.2+uTime*6.0,vP.z*3.0))*0.5+0.5;
  float g=core*pow(1.0-along,1.3)*(0.6+0.6*n);
  vec3 col=mix(vec3(1.6,1.9,2.6),vec3(0.2,0.5,2.2),smoothstep(0.0,0.5,along));
  gl_FragColor=vec4(col*g*1.6,1.0);
  ${Y}
}`,uniforms:{uTime:t,uLen:{value:e*3.2}},transparent:!0,depthWrite:!1,side:2,blending:2}),c=new v(o,s);c.position.y=-e*1.15;let l=new v(new O(2,2),Ct(new k(.4,.6,1.4),1.2,2.5));return l.scale.setScalar(e*.7),l.position.y=-e*1.2,n.add(r,i,c,l),{obj:n,update:(e,t)=>l.quaternion.copy(t.quaternion).premultiply(n.getWorldQuaternion(new N).invert()),dispose:()=>rn(n)}}function xn(e,t,r){let i=new Float32Array(42),a=new Float32Array(42),o=new Float32Array(14),s=$(t*99),c=new n(1,.3,.2).normalize();for(let e=0;e<14;e++){let r=c.clone().add(new n(s()-.5,s()-.5,s()-.5).multiplyScalar(.5)).normalize().multiplyScalar(t*1.01);i.set([r.x,r.y,r.z],e*3),a.set([2.4,1.7,.9],e*3),o[e]=1.5+s()*1.5}let l=new z;l.setAttribute(`position`,new T(i,3)),l.setAttribute(`color`,new T(a,3)),l.setAttribute(`size`,new T(o,1));let u=new L({vertexShader:`attribute float size; attribute vec3 color; uniform float uScale; varying vec3 vC;
void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*uScale; gl_Position=projectionMatrix*mv; }`,fragmentShader:`varying vec3 vC; void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard; gl_FragColor=vec4(vC*exp(-r*3.0),1.0); ${Y} }`,uniforms:{uScale:{value:r},uTime:e},transparent:!0,depthWrite:!1,blending:2});return{obj:new R(l,u),dispose:()=>{l.dispose(),u.dispose()}}}var Sn=9e3,Cn=null;function wn(){if(Cn)return Cn;let e=document.createElement(`canvas`);e.width=e.height=32;let t=e.getContext(`2d`),n=t.createRadialGradient(16,16,0,16,16,16);return n.addColorStop(0,`#fff`),n.addColorStop(.35,`rgba(255,255,255,0.6)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,32,32),Cn=new ce(e),Cn}function Tn(e,t,n,r){let i=new a,o=new ne(Sn,64,32),s=Tt(e,1),c=new v(o,s);c.renderOrder=-10,c.frustumCulled=!1,i.add(c);let l=t.stars,u=$(r*17+3),d=new Float32Array(l*3),f=new Float32Array(l*3),p=new Float32Array(l),m=new k;for(let e=0;e<l;e++){let t=u()*2-1,n=u()*Math.PI*2,r=Math.sqrt(1-t*t);d.set([Math.cos(n)*r*Sn*.9,t*Sn*.9,Math.sin(n)*r*Sn*.9],e*3);let i=u()**6;m.setHSL(u()<.5?.6:.08,.2+u()*.5,.75).multiplyScalar(.35+i*2.4),f.set([m.r,m.g,m.b],e*3),p[e]=1.2+i*4.5}let h=new z;h.setAttribute(`position`,new T(d,3)),h.setAttribute(`color`,new T(f,3)),h.setAttribute(`size`,new T(p,1));let g=Et(n,t.pixelRatio),_=new R(h,g);return _.frustumCulled=!1,_.renderOrder=-9,i.add(_),{obj:i,update:(e,t)=>i.position.copy(t.position),dispose:()=>{o.dispose(),s.dispose(),h.dispose(),g.dispose()}}}var En={rocky:[new k(.42,.36,.3),new k(.25,.22,.2)],icy:[new k(.85,.92,1),new k(.5,.62,.75)],golden:[new k(1,.75,.3),new k(.55,.4,.2)]};function Dn(e,r,i,o){let s=r.belt.kind,c=$t(r),l=en(r),d=i.asteroids,f=new t(1,+(i.level===`incredible`)),p=f.attributes.position,m=new n;for(let e=0;e<p.count;e++)m.fromBufferAttribute(p,e),m.multiplyScalar(.75+.5*Math.abs(Math.sin(m.x*5.1+m.y*3.7)*Math.cos(m.z*4.3))),p.setXYZ(e,m.x,m.y*.75,m.z);f.computeVertexNormals();let h=new u;h.index=f.index,h.setAttribute(`position`,f.attributes.position),h.setAttribute(`normal`,f.attributes.normal);let g=new Float32Array(d*4),_=new Float32Array(d*4),y=$(c*3+7);for(let e=0;e<d;e++){let t=(y()+y()+y())/3-.5,n=c+t*l*2,r=y()**9;g.set([n,y()*Math.PI*2,(y()-.5)*2.2*(1-Math.abs(t)),.022+r*.28+y()*.035],e*4),_.set([y()-.5,y()-.5,y()-.5,.3+y()*1.5],e*4)}h.setAttribute(`aOrbit`,new P(g,4)),h.setAttribute(`aSpin`,new P(_,4)),h.instanceCount=d;let[b,x]=En[s],S=new L({vertexShader:`attribute vec4 aOrbit; attribute vec4 aSpin; uniform float uTime; uniform float uW;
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
}`,fragmentShader:`uniform vec3 uC1; uniform vec3 uC2; uniform float uGlint; varying vec3 vN; varying vec3 vW; varying float vShade;
${J}
void main(){
  vec3 alb=mix(uC2,uC1,vShade);
  vec3 col=alb*uAmbient*3.0;
  vec3 V=normalize(cameraPosition-vW);
  for(int i=0;i<2;i++){ if(i>=uLightCount) break; vec3 L=normalize(uLightPos[i]-vW);
    col+=alb*lightAt(i,vW)*max(dot(vN,L),0.0);
    col+=lightAt(i,vW)*pow(max(dot(normalize(L+V),vN),1e-6),40.0)*uGlint; }
  gl_FragColor=vec4(col,1.0);
  ${Y}
}`,uniforms:{...e,uC1:{value:b},uC2:{value:x},uW:{value:.12},uGlint:{value:s===`golden`?1.6:s===`icy`?.8:.1}}});o&&(h.instanceCount=Math.min(d,1500));let C=new v(h,S);C.frustumCulled=!1;let w=new a;w.add(C);let T=new U(c-l*1.6,c+l*1.6,256,1);T.rotateX(-Math.PI/2);let E=new L({vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,fragmentShader:`uniform vec3 uC; uniform float uR; uniform float uW; varying vec3 vP;
${q}
void main(){ float r=length(vP.xz); float x=(r-uR)/uW; float f=exp(-x*x*3.0); float a=atan(vP.z,vP.x+1e-6);
  float n=snoise(vec3(cos(a)*8.0,sin(a)*8.0,r*0.15))*0.5+0.5;
  gl_FragColor=vec4(uC*f*(0.4+0.6*n)*0.05,1.0); ${Y} }`,uniforms:{uC:{value:b.clone()},uR:{value:c},uW:{value:l}},transparent:!0,depthWrite:!1,side:2,blending:2}),ee=new v(T,E);return w.add(ee),o&&Mt(w,e.uTime),{obj:w,radius:c,dispose:()=>{f.dispose(),h.dispose(),S.dispose(),T.dispose(),E.dispose()}}}function On(e,t,r,i,o=!1){let s=new a,c=o?1:t.comets.count,l=nn(t),u=[],d=[],f=new ne(.35,12,8),p=new b({color:o?new k(3.2,2.4,.7):new k(2.5,2.6,2.8)});d.push(f,p);let m=Math.round(1400*r.particles);for(let t=0;t<c;t++){let i=new Float32Array(m*4),a=$(t*13+2);for(let e=0;e<m;e++)i.set([a(),a()*Math.PI*2,Math.sqrt(a()),+(e%3==0)],e*4);let c=new z;c.setAttribute(`position`,new T(new Float32Array(m*3),3)),c.setAttribute(`aSeed`,new T(i,4));let h=new n(1,0,0),g=new L({vertexShader:`attribute vec4 aSeed; uniform float uTime; uniform vec3 uAway; uniform float uLen; uniform float uScale; varying float vA; varying float vIon;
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
}`,fragmentShader:`varying float vA; varying float vIon;
void main(){ vec2 c=gl_PointCoord*2.0-1.0; float r=dot(c,c); if(r>1.0) discard;
  vec3 col=vIon>0.5?${o?`vec3(0.3,1.5,1.3)`:`vec3(0.35,0.65,1.6)`}:${o?`vec3(1.8,1.3,0.35)`:`vec3(1.3,1.15,0.9)`}; gl_FragColor=vec4(col*exp(-r*3.0)*vA*${o?`0.8`:`0.6`},1.0); ${Y} }`,uniforms:{uTime:e.uTime,uAway:{value:h},uLen:{value:18},uScale:{value:r.pixelRatio}},transparent:!0,depthWrite:!1,blending:2});d.push(c,g);let _=new R(c,g);_.frustumCulled=!1;let y=new v(f,p);y.add(_),s.add(y);let b=o?3:t;u.push({head:y,tails:_,a:l*(.55+b*.12),e:.75-b*.08,w:.05/(1+b*.4),ph:b*2.1+ +!!o,incl:.25+b*.3,node:b*1.9,away:h})}i&&Mt(s,e.uTime);let h=new n;return{obj:s,update(t){h.copy(e.uLightPos.value[0]);for(let e of u){let n=e.ph+t*e.w,r=n;for(let t=0;t<5;t++)r=n+e.e*Math.sin(r);let i=e.a*(Math.cos(r)-e.e),a=e.a*Math.sqrt(1-e.e*e.e)*Math.sin(r),o=a*Math.sin(e.incl),s=a*Math.cos(e.incl),c=Math.cos(e.node),l=Math.sin(e.node);e.head.position.set(i*c+s*l,o,-i*l+s*c),e.away.copy(e.head.position).sub(h);let u=e.away.length();e.away.normalize(),e.tails.material.uniforms.uLen.value=y.clamp(900/u,4,40)}},dispose:()=>d.forEach(e=>e.dispose())}}function kn(e){let t=tn(e);if(!t)return null;let n=new U(t[0],t[1],256,1);n.rotateX(-Math.PI/2);let r=new L({vertexShader:`varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,fragmentShader:`uniform vec2 uR; varying vec3 vP; void main(){ float r=length(vP.xz); float x=(r-uR.x)/(uR.y-uR.x);
  float f=smoothstep(0.0,0.25,x)*smoothstep(1.0,0.75,x); float edge=exp(-(x-0.02)*(x-0.02)*1600.0)+exp(-(x-0.98)*(x-0.98)*1600.0);
  gl_FragColor=vec4(vec3(0.2,0.9,0.45)*(f*0.05+edge*0.12),1.0); ${Y} }`,uniforms:{uR:{value:new F(t[0],t[1])}},transparent:!0,depthWrite:!1,side:2,blending:2});return{obj:new v(n,r),dispose:()=>{n.dispose(),r.dispose()}}}function An(e,t){let r=new a,i=[],s=[];return e.planets.forEach((a,l)=>{if(a.kind===`ringworld`||!a.built&&!t)return;let u=Kt(l,e),d=[];for(let e=0;e<=256;e++){let t=e/256*Math.PI*2;d.push(new n(Math.cos(t)*u,0,Math.sin(t)*u))}let f=new z().setFromPoints(d),p=new c({color:a.built?new k(.35,.45,.7):new k(.25,.6,1),transparent:!0,opacity:t?.28:.12,depthWrite:!1,blending:2});s.push(f),i.push(p),r.add(new o(f,p))}),{obj:r,dispose:()=>{s.forEach(e=>e.dispose()),i.forEach(e=>e.dispose())}}}function jn(e,t,r,i,o){let u=new a,f=[],p=e.uTime,m=e=>t.tech.find(t=>t.kind===e&&(t.built||i)),h=e=>!t.tech.find(t=>t.kind===e)?.built,g=(e,t)=>{h(t)&&Mt(e,p)},y=Ft(t.sun?.kind);if(m(`lanes`)){let e=new Float32Array(2304),t=new z;t.setAttribute(`position`,new T(e,3));let i=new c({color:new k(.4,1.2,1.6),transparent:!0,opacity:.45,blending:2,depthWrite:!1}),a=new l(t,i);a.frustumCulled=!1;let s=new Float32Array(72),d=new z;d.setAttribute(`position`,new T(s,3));let p=new se({map:wn(),color:new k(2.2,2,1.4),size:4*r.pixelRatio,sizeAttenuation:!1,transparent:!0,blending:2,depthWrite:!1}),m=new R(d,p);m.frustumCulled=!1,u.add(a,m),g(a,`lanes`),g(m,`lanes`);let h=new n,_=new n,v=new n,y=new n,b=(e,t)=>t.copy(h).multiplyScalar((1-e)*(1-e)).addScaledVector(v,2*e*(1-e)).addScaledVector(_,e*e);f.push({obj:new x,update(n){let r=o().filter(e=>!e.band),i=0;for(;i<Math.min(8,r.length-1);i++){h.copy(r[i].pos),_.copy(r[i+1].pos),v.copy(h).add(_).multiplyScalar(.5),v.y+=h.distanceTo(_)*.18;for(let t=0;t<48;t++)b(t/48,y),e.set([y.x,y.y,y.z],(i*48*2+t*2)*3),b((t+1)/48,y),e.set([y.x,y.y,y.z],(i*48*2+t*2+1)*3);for(let e=0;e<3;e++){let t=(n*.06+e/3+i*.13)%1;b(e%2?t:1-t,y),s.set([y.x,y.y,y.z],(i*3+e)*3)}}t.setDrawRange(0,i*48*2),d.setDrawRange(0,i*3),t.attributes.position.needsUpdate=!0,d.attributes.position.needsUpdate=!0},dispose:()=>{t.dispose(),i.dispose(),d.dispose(),p.dispose()}})}if(m(`sails`)){let e=new a,r=new O(1.6,1.6),i=new V({color:16769696,metalness:.95,roughness:.12,side:2,emissive:2759173}),o=new d(r,i,6);o.frustumCulled=!1,e.add(o),h(`sails`)&&g(e,`sails`),u.add(e);let c=Kt(1,t)+4,l=new s,p=new N,m=new n,_=new n(1,1,1),v=new fe;f.push({obj:new x,update(e){for(let t=0;t<6;t++){let n=t*1.05+e*.03*(1+t*.1),r=c+t*9;m.set(Math.cos(n)*r,Math.sin(t*2.3)*3,Math.sin(n)*r),v.set(.6,-n,.785),p.setFromEuler(v),l.compose(m,p,_),o.setMatrixAt(t,l)}o.instanceMatrix.needsUpdate=!0},dispose:()=>{r.dispose(),i.dispose(),o.dispose()}})}if(m(`miners`)&&t.belt){let e=$t(t),n=$(5),i=[];for(let r=0;r<40;r++)i.push([e+(n()-.5)*en(t)*2,(n()-.5)*.08,n()*6.28,.02+n()*.03,0]);let a=pn(p,i,new k(2.4,1.4,.5),3.5,r.pixelRatio);g(a.obj,`miners`),u.add(a.obj),f.push(a)}if(m(`gate`)){let e=new a,n=new v(new _(7,.7,16,96),an(11186880)),r=new v(new _(7.05,.25,8,96),new b({color:new k(.6,1.4,2.6)}));r.scale.set(1,1,3.2);let i=[];for(let e=0;e<9;e++){let t=new M(.7,1.6,1.6);t.translate(0,7.3,0),t.rotateZ(e/9*Math.PI*2),i.push(t)}let o=new v(i.reduce((e,t)=>(e.push(t),e),[])[0],an(8028816));i.slice(1).forEach(t=>{let n=new v(t,o.material);e.add(n)});let s=new L({vertexShader:`varying vec2 vUv; void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,fragmentShader:`uniform float uTime; varying vec2 vUv;
${q}
void main(){ float r=length(vUv); if(r>1.0) discard; float a=atan(vUv.y,vUv.x+1e-6);
  float sw=a+3.0/(r+0.25)-uTime*1.2;
  float n=snoise(vec3(cos(sw)*2.0*r,sin(sw)*2.0*r,uTime*0.2+r*2.0))*0.5+0.5;
  float n2=snoise(vec3(cos(sw*2.0)*3.0,sin(sw*2.0)*3.0,uTime*0.3))*0.5+0.5;
  vec3 col=mix(vec3(0.1,0.3,1.2),vec3(0.6,1.4,2.4),n)+vec3(1.4,0.6,2.0)*pow(max(n2,1e-6),4.0);
  float f=smoothstep(1.0,0.75,r)*0.9+0.6*exp(-r*4.0);
  gl_FragColor=vec4(col*f*(0.6+n*0.8),1.0); ${Y} }`,uniforms:{uTime:p},transparent:!0,depthWrite:!1,side:2,blending:2}),c=new v(new ue(6.6,96),s);e.add(n,r,o,c),h(`gate`)&&g(e,`gate`);let l=nn(t)+14;e.position.set(Math.cos(2.2)*l,6,Math.sin(2.2)*l),e.lookAt(0,0,0),u.add(e),f.push({obj:new x,update:e=>n.rotation.z=e*.05,dispose:()=>e.traverse(e=>{let t=e;t.geometry?.dispose(),t.material?.dispose?.()})})}if(m(`dyson`)){let e=new a,t=y*1.9+3,i=r.level===`simple`?48:120,o=new M(1,1,.08),c=new V({color:1714773,metalness:.7,roughness:.25,emissive:new k(.25,.35,.9),emissiveIntensity:.25}),l=new d(o,c,i),p=new s,m=new N,S=new n,C=new n,w=2*Math.PI*t/i;for(let e=0;e<i;e++){let n=e/i*Math.PI*2;S.set(Math.cos(n)*t,0,Math.sin(n)*t),m.setFromEuler(new fe(0,-n+Math.PI/2,0)),C.set(w*.92,2.6,1),p.compose(S,m,C),l.setMatrixAt(e,p)}l.frustumCulled=!1;let T=new v(new _(t,.08,6,256),new b({color:new k(1.6,1.2,.6)}));T.rotation.x=Math.PI/2;let E=T.clone();T.position.y=1.4,E.position.y=-1.4,e.add(l,T,E),e.rotation.x=.12,h(`dyson`)&&g(e,`dyson`),u.add(e),f.push({obj:new x,update:t=>e.rotation.y=t*.03,dispose:()=>{o.dispose(),c.dispose(),l.dispose(),T.geometry.dispose(),T.material.dispose()}})}return{obj:u,update:(e,t)=>f.forEach(n=>n.update?.(e,t)),dispose:()=>f.forEach(e=>e.dispose())}}var Mn=[`incredible`,`normal`,`simple`];function Nn(e,t){return e===`incredible`?{level:e,pixelRatio:Math.min(t,2),texSize:2048,skySize:4096,post:`full`,msaa:t>=1.75?0:4,ringShadows:!0,cloudShadows:!0,asteroids:2e4,stars:7e3,segments:128,fpsCap:0,octaves:8,particles:1,anisotropy:8}:e===`normal`?{level:e,pixelRatio:Math.min(t,1.5),texSize:1024,skySize:2048,post:`half`,msaa:0,ringShadows:!0,cloudShadows:!1,asteroids:3e3,stars:3e3,segments:64,fpsCap:30,octaves:6,particles:.5,anisotropy:4}:{level:e,pixelRatio:1,texSize:512,skySize:1024,post:`none`,msaa:0,ringShadows:!1,cloudShadows:!1,asteroids:500,stars:1200,segments:40,fpsCap:30,octaves:5,particles:.25,anisotropy:1}}var Pn=e=>e===`incredible`?`normal`:`simple`,Fn={incredible:24,normal:45,simple:1/0},In=e=>{let t=[...e].sort((e,t)=>e-t);return t.length?t[Math.floor(t.length/2)]:0};function Ln(e,t){if(t.length<10)return e;let n=In(t);return n<=Fn[e]?e:e===`incredible`&&n>Fn.incredible*2.5&&n>Fn.normal?`simple`:Pn(e)}function Rn(e,t){let n=e?.userAgent??``,r=e?.hardwareConcurrency??4;return/CrOS|Android|iPhone|iPad/.test(n)||r<=4||t>2.5&&r<8?`normal`:`incredible`}var zn=new n;function Bn(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;zn.copy(t),zn[r]=0,zn.normalize();let l=.5*o/(o+s),u=1-zn.angleTo(e)/c;return Math.sign(zn[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Vn=class e extends M{constructor(e=1,t=1,r=1,i=2,a=.1){let o=i*2+1;if(a=Math.min(e/2,t/2,r/2,a),super(1,1,1,o,o,o),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:r,segments:i,radius:a},o===1)return;let s=this.toNonIndexed();this.index=null,this.attributes.position=s.attributes.position,this.attributes.normal=s.attributes.normal,this.attributes.uv=s.attributes.uv;let c=new n,l=new n,u=new n(e,t,r).divideScalar(2).subScalar(a),d=this.attributes.position.array,f=this.attributes.normal.array,p=this.attributes.uv.array,m=d.length/6,h=new n,g=.5/o;for(let n=0,i=0;n<d.length;n+=3,i+=2)switch(c.fromArray(d,n),l.copy(c),l.x-=Math.sign(l.x)*g,l.y-=Math.sign(l.y)*g,l.z-=Math.sign(l.z)*g,l.normalize(),d[n+0]=u.x*Math.sign(c.x)+l.x*a,d[n+1]=u.y*Math.sign(c.y)+l.y*a,d[n+2]=u.z*Math.sign(c.z)+l.z*a,f[n+0]=l.x,f[n+1]=l.y,f[n+2]=l.z,Math.floor(n/m)){case 0:h.set(1,0,0),p[i+0]=Bn(h,l,`z`,`y`,a,r),p[i+1]=1-Bn(h,l,`y`,`z`,a,t);break;case 1:h.set(-1,0,0),p[i+0]=1-Bn(h,l,`z`,`y`,a,r),p[i+1]=1-Bn(h,l,`y`,`z`,a,t);break;case 2:h.set(0,1,0),p[i+0]=1-Bn(h,l,`x`,`z`,a,e),p[i+1]=Bn(h,l,`z`,`x`,a,r);break;case 3:h.set(0,-1,0),p[i+0]=1-Bn(h,l,`x`,`z`,a,e),p[i+1]=1-Bn(h,l,`z`,`x`,a,r);break;case 4:h.set(0,0,1),p[i+0]=1-Bn(h,l,`x`,`y`,a,e),p[i+1]=1-Bn(h,l,`y`,`x`,a,t);break;case 5:h.set(0,0,-1),p[i+0]=Bn(h,l,`x`,`y`,a,e),p[i+1]=1-Bn(h,l,`y`,`x`,a,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},Hn=[7320319,16754784,16744392,8257440,11832575,6287590,16767082,15397631],Un={rocky:.12,desert:.45,ice:.3,ocean:1,lava:.55,jungle:1,gas:.85,icegiant:.9,crystal:.35,toxic:1.3,eyeball:.8,shattered:0,cube:.7,donut:.7,ringworld:0},Wn=[.06,.2,.42,.65,.95],Gn={gas:13150338,icegiant:9226464,ocean:2116224,lava:3151888,ice:14214384,crystal:9071304,toxic:7368752},Kn=(e,t,n)=>!!e&&(n||!t&&!!e.built),qn=(e,t)=>t||!e?.built;function Jn(e,r){let i=$(e),a=[];for(let e=0;e<r;e++){let o=1-(e+.5)/r*2,s=Math.sqrt(1-o*o),c=e*2.39996,l=new n(Math.cos(c)*s,o,Math.sin(c)*s).normalize(),u=.3+i()*.12,d=new t(u,2),f=d.attributes.position,p=[i()*9,i()*9,i()*9],m=new n;for(let e=0;e<f.count;e++){m.fromBufferAttribute(f,e);let t=Math.sin(m.x*7+p[0])*Math.sin(m.y*6+p[1])*Math.sin(m.z*8+p[2]),n=m.dot(l)<-u*.3?.6:1;m.multiplyScalar((1+.22*t)*n),m.addScaledVector(l,.66),f.setXYZ(e,m.x,m.y,m.z)}d.computeVertexNormals(),a.push({geo:d,dir:l})}return a}function Yn(e,t,r){let{shared:i,s:o,baker:s}=r,c=i.uTime,l=!e.built,u=r.showPlans,d=Zt(e.kind,e.size),f=Kt(t,r.design),p=Jt(f,r.sun),m=Qt(e.id),h=e.kind===`ringworld`,g=new a,y=new a,x=new a;g.add(y),y.add(x),y.rotation.z=e.kind===`eyeball`?0:Wn[e.ring?.tilt??e.id%3];let S=[],C=[],w=[],T=null,E=[],ee=(e,t)=>{let n=e.find(e=>e.kind===t);return Kn(n,l,u)?qn(n,l)?.5:1:0},D=t=>ee(e.effects,t),te=t=>ee(e.tech,t),O=t=>qn(e.tech.find(e=>e.kind===t),l),ne=D(`lightning`),j=e.clouds===`none`&&ne?`thin`:e.clouds,M=Kn(e.life,l,u)?e.life:null,N={kind:e.kind,surface:e.surface,tint:e.tint,plants:r.sun?ve[r.sun].plants:4165434,life:M?.kind??`none`,lifeAmt:M?qn(M,l)?.5:1:0,volcano:D(`volcano`),terraformer:te(`terraformer`),clouds:h?`none`:j,seed:(je[e.kind]??0)*7+e.surface*3+1},P=new k(Hn[e.sky]??Hn[0]),re=Un[e.kind]??.5,F=new n,I,L=null,ae=null,R=null,z=null,B=null,oe=0,se=Dt(e.ring?.kind??`dusty`,e.id+1);C.push(se);let ce=(e,t)=>{e&&r.load(e).then(e=>{e&&(E.push(e),t(e))})};if(h){let t=o.level===`simple`?128:360,n=new A(f,f,13,t,1,!0);C.push(n);let r;{T=s.planet(N),L=ft(i,se,{albedo:T.albedo,extra:T.extra,clouds:null,radius:2,bump:.04,mapMode:1,repeat:14,sky:P,atmo:0,emisDay:0}),L.side=1,L.uniforms.uNightSquares.value=1,C.push(L);let a=L;ce(Ce(e.kind,e.surface,o.level),t=>{t.wrapS=t.wrapT=ie,a.uniforms.uAlbedo.value=t,a.uniforms.uPainted.value=1,a.uniforms.uTintA.value=e.tint/8*Math.PI*2}),r=new v(n,L);let c=new v(new A(f+.25,f+.25,13.4,t,1,!0),new V({color:5922928,metalness:.7,roughness:.5,emissive:329484}));C.push(c.geometry,c.material),g.add(c);let l=new U(f-.7,f+.25,t,1);l.rotateX(-Math.PI/2);let u=new V({color:10133676,metalness:.6,roughness:.4,side:2});C.push(l,u);for(let e of[13/2,-13/2]){let t=new v(l,u);t.position.y=e,g.add(t)}}return g.add(r),l&&Mt(g,c),I=r,r.userData.pick=e.id,g.rotation.x=.06,{id:e.id,root:g,radius:13,band:!0,orbitR:f,pick:I,pos:F,hasRing:!1,ringOuter:0,update(e,t){g.rotation.y=-e*p*.15,F.set(Math.cos(e*p*.15)*f,6.5,Math.sin(e*p*.15)*f),L&&T&&(L.uniforms.uReady.value=+!!T.ready)},dispose(){C.forEach(e=>e.dispose()),T&&s.release(T)}}}let H=r.sphere,le=d;e.kind===`cube`?(H=new Vn(1.6,1.6,1.6,6,.28),C.push(H)):e.kind===`donut`&&(H=new _(.72,.36,o.segments/3,o.segments),H.rotateX(Math.PI/2),C.push(H),le=d*1.15);let ue=[],de=[];if(l){let t=xt(c,5,new k(xe[e.kind].colour));C.push(t),ce(Ce(e.kind,e.surface,o.level),e=>{t.uniforms.uMap.value=e,t.uniforms.uPainted.value=1});let n=new v(H,t);n.scale.setScalar(le),x.add(n),ue.push(n)}else{T=s.planet(N),L=ft(i,se,{albedo:T.albedo,extra:T.extra,clouds:T.clouds,radius:d,bump:e.kind===`gas`||e.kind===`icegiant`?0:d*(e.kind===`crystal`?.035:.022),sky:P,atmo:re,emisDay:e.kind===`lava`?.55:e.kind===`crystal`?.25:e.kind===`shattered`?.4:.03,base:new k(Gn[e.kind]??6973024),emisGain:e.kind===`lava`?1.5:2.2}),L.uniforms.uGlowSeas.value=D(`glowseas`),L.uniforms.uPulse.value=+(M?.kind===`crystalfolk`||e.kind===`crystal`),L.uniforms.uCloudShadow.value=o.cloudShadows&&T.clouds?1:0,C.push(L),w.push(L);let t=L;if(ce(Ce(e.kind,e.surface,o.level),n=>{t.uniforms.uAlbedo.value=n,t.uniforms.uPainted.value=1,t.uniforms.uTintA.value=e.tint/8*Math.PI*2}),e.kind===`shattered`){let t=o.level===`simple`?6:9;for(let n of Jn(e.id+3,t)){C.push(n.geo);let e=new v(n.geo,L);e.scale.setScalar(d),x.add(e),ue.push(e),de.push(n.dir)}let n=new v(r.sphere,new b({color:new k(3,.9,.2)}));C.push(n.material),n.scale.setScalar(d*.38),x.add(n)}else{let e=new v(H,L);e.scale.setScalar(le),x.add(e),ue.push(e)}if(re>0&&e.kind!==`shattered`&&e.kind!==`cube`){let e=1.035+.045*re,t=gt(i,P,.9+re*.5,e);C.push(t),w.push(t);let n=new v(H,t);n.scale.setScalar(le*e),y.add(n)}if(T.clouds){R=mt(i,se,T.clouds,e.kind===`gas`||e.kind===`icegiant`?.7:1),R.uniforms.uLightning.value=ne,C.push(R),w.push(R);let t=R;ce(we(e.clouds,o.level),e=>{t.uniforms.uClouds.value=e,t.uniforms.uPainted.value=1}),ae=new v(H,R),ae.scale.setScalar(le*(e.kind===`gas`?1.006:1.014)),y.add(ae)}}if(e.ring&&Kn(e.ring,l,u)){let t=d*1.35,n=Ht(d,e.ring.kind);oe=n;let r=new U(t,n,o.level===`simple`?64:160,1);r.rotateX(-Math.PI/2),C.push(r);let a=qn(e.ring,l);{B=yt(i,se,t,n,d,o.ringShadows&&!a,e.ring.kind===`crystal`?1:e.ring.kind===`icy`?.3:0),B.vertexShader=B.vertexShader.replace(`vLocal=position;`,`vLocal=vec3(position.x,position.z,0.0);`),C.push(B),z=new v(r,B);let s=B;if(ce(Se(e.ring.kind),e=>s.uniforms.uRingTex.value=e),a)jt(B,c,2.2);else if(o.ringShadows)for(let e of w)e.uniforms.uHasRing&&(e.uniforms.uHasRing.value=1,e.uniforms.uRingRange.value.set(t,n))}y.add(z)}let fe=[];e.moons.filter(e=>Kn(e,l,u)).forEach((e,t)=>{let n=Bt(d,e.look,e.yours),u=Vt(d,t,oe),f=new a;f.rotation.x=.12*(t-1),f.rotation.z=.08*t;let p,m,h;if(qn(e,l)){let t=xt(c,4,new k(`#9a968f`));C.push(t),ce(Ee(e.look),e=>{t.uniforms.uMap.value=e,t.uniforms.uPainted.value=1}),p=new v(r.sphere,t)}else{h=s.planet({kind:`moon`,surface:e.look,tint:0,plants:0,life:`none`,lifeAmt:0,volcano:0,terraformer:0,clouds:`none`,seed:e.look*5+2}),m=ft(i,se,{albedo:h.albedo,extra:h.extra,clouds:null,radius:n,bump:n*.03,sky:P,atmo:0,emisDay:.2}),C.push(m);let t=m;ce(Ee(e.look),e=>{t.uniforms.uAlbedo.value=e,t.uniforms.uPainted.value=1}),p=new v(r.sphere,m)}if(p.scale.setScalar(n),f.add(p),y.add(f),t===0&&te(`moonbase`)){let e=xn(c,1,o.pixelRatio);p.add(e.obj),S.push(e)}fe.push({pivot:f,mesh:p,r:u,w:.9/Math.sqrt(t+1),ph:e.id*1.7,mat:m,maps:h})});let W=(e,t,n=!1)=>{n&&Mt(e.obj,c),t.add(e.obj),S.push(e)},G=D(`aurora`);G&&W(sn(i,d,G),y);let pe=D(`geysers`);pe&&W(ln(c,d,Math.round(500*o.particles),o.pixelRatio,pe),y),D(`meteors`)&&W(un(c,d,Math.round(28*Math.max(.5,o.particles))),y),D(`islands`)&&W(dn(d,o.level===`simple`?4:8),x);let me=D(`tail`),K=null;if(me&&(K=fn(c,d,Math.round(1600*o.particles),o.pixelRatio,me),g.add(K.obj),S.push(K)),te(`satellites`)){let t=$(e.id*3+1),n=[];for(let e=0;e<18;e++)n.push([d*(1.25+t()*.5),(t()-.5)*2.4,t()*6.28,.6+t()*.8,t()*6.28]);W(pn(c,n,new k(1.8,1.7,1.4),3,o.pixelRatio),y)}let he=(e,t,n,r,i)=>{let o=new a;o.rotation.x=i,e.obj.position.x=t,o.add(e.obj),W({obj:o,update:(t,r)=>{o.rotation.y=t*n,e.update?.(t,r)},dispose:()=>e.dispose()},y,O(r))};te(`station`)&&he(mn(d),d*(oe?2.9:1.55)+.4,.35,`station`,.35),te(`telescope`)&&he(hn(d),d*(oe?3.2:2.1)+.6,-.22,`telescope`,-.5),te(`elevator`)&&W(gn(d),x,O(`elevator`)),te(`domes`)&&W(_n(d,e.id+9),x,O(`domes`)),te(`terraformer`)&&W(vn(d,c),x,O(`terraformer`)),te(`orbitalring`)&&W(yn(d,c),y,O(`orbitalring`)),te(`engine`)&&W(bn(d,c),y,O(`engine`));let ge=new b({visible:!1});C.push(ge),I=new v(r.sphere,ge),I.scale.setScalar(Math.max(d*1.4,1.6)),I.userData.pick=e.id,g.add(I);let _e=e.kind===`gas`||e.kind===`icegiant`?.32:.16,ye=new n,be=new n,Te=new n;return{id:e.id,root:g,radius:d,band:!1,orbitR:f,pick:I,pos:F,hasRing:!!z,ringOuter:oe,update(t,n,r){let a=m+t*p;g.position.set(Math.cos(a)*f,0,Math.sin(a)*f),F.copy(g.position),x.rotation.y=e.kind===`eyeball`?-a:t*_e+e.id,ae&&(ae.rotation.y=x.rotation.y+t*_e*.35+n*.004,L&&(L.uniforms.uCloudShift.value=(x.rotation.y-ae.rotation.y)/(Math.PI*2)));for(let e=0;e<de.length;e++){let t=.32+.07*Math.sin(n*.25+e*1.7);ue[e].position.copy(de[e]).multiplyScalar(d*t),ue[e].rotation.set(Math.sin(n*.05+e)*.04,0,Math.cos(n*.04+e)*.04)}for(let e of fe)e.pivot.rotation.y=t*e.w+e.ph,e.mesh.position.set(e.r,0,0),e.mesh.rotation.y=-e.pivot.rotation.y,e.mat&&e.maps&&(e.mat.uniforms.uReady.value=+!!e.maps.ready);g.updateMatrixWorld(),ye.copy(F),be.set(0,1,0).applyQuaternion(y.quaternion);for(let e of w)e.uniforms.uCenter?.value.copy(ye),e.uniforms.uRingN?.value.copy(be);if(B&&(B.uniforms.uCenter.value.copy(ye),B.uniforms.uNormal.value.copy(be)),L&&T){let e=+!!T.ready;L.uniforms.uReady.value=e,R&&(R.uniforms.uReady.value=e)}K&&(Te.copy(i.uLightPos.value[0]),K.away.copy(F).sub(Te).normalize(),K.back.set(Math.sin(a),0,-Math.cos(a)));for(let e of S)e.update?.(n,r)},dispose(){for(let e of S)e.dispose();C.forEach(e=>e.dispose()),E.forEach(e=>e.dispose()),T&&s.release(T);for(let e of fe)e.maps&&s.release(e.maps)}}}var Xn={uniforms:{tDiffuse:{value:null},uCenter:{value:new F(.5,.5)},uHorizon:{value:.05},uAspect:{value:1},uOn:{value:0}},vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,fragmentShader:`uniform sampler2D tDiffuse; uniform vec2 uCenter; uniform float uHorizon; uniform float uAspect; uniform float uOn; varying vec2 vUv;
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
}`},Zn={uniforms:{tDiffuse:{value:null},uTime:{value:0},uGrain:{value:.035},uVignette:{value:.35}},vertexShader:Xn.vertexShader,fragmentShader:`uniform sampler2D tDiffuse; uniform float uTime; uniform float uGrain; uniform float uVignette; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+uTime*7.13)*43758.5453); }
void main(){
  vec4 c=texture2D(tDiffuse,vUv);
  vec2 q=vUv-0.5;
  float v=1.0-uVignette*smoothstep(0.25,0.85,length(q*vec2(1.1,1.0))*1.25);
  c.rgb*=v;
  c.rgb+=(h(vUv*1000.0)-0.5)*uGrain;
  gl_FragColor=c;
}`},Qn=class extends ge{setSize(e,t){super.setSize(Math.max(1,Math.round(e/2)),Math.max(1,Math.round(t/2)))}};function $n(e,t,n,r,i,a){if(r.post===`none`)return{render:()=>e.render(t,n),setSize(){},setLens(){},tick(){},dispose(){}};let o=new re(i*r.pixelRatio,a*r.pixelRatio,{type:f,samples:r.msaa}),s=new me(e,o);s.setPixelRatio(r.pixelRatio),s.setSize(i,a),s.addPass(new K(t,n));let c=new pe(Xn);s.addPass(c);let l=r.post===`full`,u=l?new ge(new F(i,a),.7,.5,.95):new Qn(new F(i,a),.55,.4,.95);s.addPass(u),s.addPass(new he);let d=null;return l&&(d=new pe(Zn),s.addPass(d)),{render:()=>s.render(),setSize(e,t,n){s.setPixelRatio(n),s.setSize(e,t)},setLens(e,t,n){c.uniforms.uOn.value=+!!e,e&&(c.uniforms.uCenter.value.copy(e),c.uniforms.uHorizon.value=t,c.uniforms.uAspect.value=n)},tick(e){d&&(d.uniforms.uTime.value=e%100)},dispose(){s.passes.forEach(e=>e.dispose?.()),s.dispose(),o.dispose()}}}var er=`
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){ vObj=position; vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; vNrm=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }
`,tr=`
uniform vec3 uCol1; uniform vec3 uCol2; uniform vec3 uCol3; uniform float uIntensity; uniform float uSpots; uniform float uTime; uniform int uOct;
uniform sampler2D uMap; uniform float uPainted;
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${q}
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
  ${Y}
}
`,nr=`
uniform vec3 uColor; uniform float uIntensity; uniform float uTime; uniform float uDisc; uniform float uRays; uniform float uFlare; uniform float uStreak;
varying vec2 vUv;
${q}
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
  ${Y}
}
`,rr=`
varying vec2 vUv;
void main(){ vUv=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }
`,ir={yellow:{c1:[1,.82,.48],c2:[1,.42,.08],c3:[1,1,.9],intensity:3.2,spots:.25,corona:6,rays:.6,flare:.6,glow:[1,.7,.35]},red:{c1:[1,.42,.15],c2:[.55,.06,.02],c3:[1,.7,.4],intensity:2.4,spots:1,corona:4.5,rays:.25,flare:1,glow:[1,.3,.1]},blue:{c1:[.72,.84,1],c2:[.3,.45,1],c3:[1,1,1],intensity:4.2,spots:0,corona:7.5,rays:1.4,flare:.4,glow:[.45,.6,1]},white:{c1:[.95,.97,1],c2:[.65,.78,1],c3:[1,1,1],intensity:7,spots:0,corona:9,rays:.4,flare:.2,glow:[.75,.85,1]},pulsar:{c1:[.8,.9,1],c2:[.4,.6,1],c3:[1,1,1],intensity:8,spots:0,corona:8,rays:.2,flare:0,glow:[.5,.7,1]},binaryA:{c1:[1,.8,.45],c2:[1,.38,.06],c3:[1,1,.9],intensity:3.2,spots:.3,corona:5.5,rays:.6,flare:.6,glow:[1,.65,.3]},binaryB:{c1:[.85,.9,1],c2:[.55,.65,1],c3:[1,1,1],intensity:4,spots:0,corona:5.5,rays:.6,flare:.3,glow:[.6,.75,1]},baby:{c1:[1,.76,.45],c2:[.95,.35,.08],c3:[1,.95,.8],intensity:3,spots:.15,corona:6,rays:.9,flare:.8,glow:[1,.55,.3]}},ar=e=>new n(...e);function or(e,t,r,i,o,s){let c=new a,l=[],u=new O(2,2);l.push(u);let d=[],f=[],p=new k(e?ve[e].light:16777215),m=[{pos:new n,col:p.clone()}],h=null,g=null,x=e?Nt[e].radius:3,S=(e,t)=>{let c=ir[e],p=new a,m=new L({vertexShader:er,fragmentShader:tr,uniforms:{uCol1:{value:ar(c.c1)},uCol2:{value:ar(c.c2)},uCol3:{value:ar(c.c3)},uIntensity:{value:c.intensity},uSpots:{value:c.spots},uTime:i,uOct:{value:r.level===`simple`?3:5},uMap:{value:s},uPainted:{value:+!!s}}});l.push(m);let h=new v(o,m);h.scale.setScalar(t),p.add(h);let g=new k(...c.glow),_=new v(u,new L({vertexShader:rr,fragmentShader:nr,transparent:!0,depthWrite:!1,blending:2,uniforms:{uColor:{value:g},uIntensity:{value:1.15},uTime:i,uDisc:{value:1/(c.corona*.48)},uRays:{value:c.rays},uFlare:{value:c.flare},uStreak:{value:r.level===`incredible`?.5:.25}}}));l.push(_.material),_.scale.setScalar(t*c.corona*.48),p.add(_),d.push(_);let b=new v(u,Ct(g.clone().multiplyScalar(.6),.32,3.5));l.push(b.material),b.scale.setScalar(t*c.corona*.85),p.add(b),d.push(b);let x=new n,S=_.material,C=b.material;return f.push((e,n)=>{p.getWorldPosition(x);let r=y.smoothstep(n.position.distanceTo(x)/(t*Pt),3,16);m.uniforms.uIntensity.value=c.intensity*(.2+.8*r),S.uniforms.uIntensity.value=1.15*(.22+.78*r),C.uniforms.uIntensity.value=.32*(.06+.94*r)}),p};if(!e){let e=new v(u,Ct(new k(.4,.6,1),.4,3));l.push(e.material),e.scale.setScalar(6),c.add(e),d.push(e),m[0].col.setRGB(.6,.65,.75)}else if(!t){let t=new v(o,xt(i,3,new k(be[e].colour)));l.push(t.material),t.scale.setScalar(x),c.add(t);let n=new v(u,Ct(new k(be[e].colour),.35,3));l.push(n.material),n.scale.setScalar(x*3),c.add(n),d.push(n),m[0].col.multiplyScalar(.6)}else if(e===`binary`){let e=S(`binaryA`,x),t=S(`binaryB`,x*.7);c.add(e,t),m[0].col.copy(new k(16767400)).multiplyScalar(.75),m.push({pos:new n,col:new k(14214399).multiplyScalar(.55)}),f.push(n=>{let r=n*.35,i=x*1.9;e.position.set(Math.cos(r)*i*.42,0,Math.sin(r)*i*.42),t.position.set(-Math.cos(r)*i*.6,0,-Math.sin(r)*i*.6),m[0].pos.copy(e.position),m[1].pos.copy(t.position)})}else if(e===`blackhole`){let e=new v(o,new b({color:0}));l.push(e.material),e.scale.setScalar(x),c.add(e);let t=x*1.35,a=x*6,s=new U(t,a,r.level===`simple`?96:256,1);l.push(s);let f=new L({vertexShader:`
varying vec3 vLocal; varying vec3 vWorld; varying vec3 vTan;
void main(){ vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz;
  vec2 t=normalize(vec2(-position.y,position.x)); vTan=normalize(mat3(modelMatrix)*vec3(t,0.0));
  gl_Position=projectionMatrix*viewMatrix*w; }`,fragmentShader:`
uniform float uTime; uniform vec2 uRange;
varying vec3 vLocal; varying vec3 vWorld; varying vec3 vTan;
${q}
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
  ${Y}
}`,uniforms:{uTime:i,uRange:{value:new F(t,a)}},transparent:!0,depthWrite:!1,side:2,blending:2});l.push(f);let p=new v(s,f);p.rotation.x=-Math.PI/2+.22,p.rotation.z=.15,c.add(p);let m=new L({vertexShader:rr,fragmentShader:`
uniform float uR0; varying vec2 vUv;
void main(){ float r=length(vUv); float g=exp(-(r-uR0)*(r-uR0)*2500.0)*2.5+exp(-(r-uR0)*(r-uR0)*123.0)*0.35; if(r<uR0*0.98) g*=0.0; gl_FragColor=vec4(vec3(1.0,0.75,0.45)*g,1.0); ${Y} }`,uniforms:{uR0:{value:.5}},transparent:!0,depthWrite:!1,blending:2});l.push(m);let g=new v(u,m);g.scale.setScalar(x*2.1),g.renderOrder=2,c.add(g),d.push(g);let _=new L({vertexShader:rr,fragmentShader:`
uniform float uTime; uniform float uIn; uniform float uOut; varying vec2 vUv;
${q}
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
  ${Y}
}`,uniforms:{uTime:i,uIn:{value:1.12/3.6},uOut:{value:1}},transparent:!0,depthWrite:!1,blending:2});l.push(_);let y=new v(u,_);y.scale.setScalar(x*3.6),y.renderOrder=1,c.add(y),d.push(y);let S=new v(u,Ct(new k(1,.5,.2),.1,3));l.push(S.material),S.scale.setScalar(a*2.2),c.add(S),d.push(S),h={pos:new n,radius:x}}else{if(c.add(S(e===`red`||e===`blue`||e===`white`||e===`pulsar`||e===`baby`?e:`yellow`,x)),e===`pulsar`){let e=new a;e.rotation.z=.6;let t=new a;e.add(t);let r=new I(4,90,32,1,!0);r.translate(0,-45,0),l.push(r);let i=new L({vertexShader:er,fragmentShader:`
varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
void main(){ vec3 V=normalize(cameraPosition-vWorld); float f=pow(abs(dot(normalize(vNrm),V)),3.0);
  float along=clamp(-vObj.y/90.0,0.0,1.0); float g=f*pow(1.0-along,1.6)*(0.4+0.6*smoothstep(0.0,0.05,along));
  gl_FragColor=vec4(vec3(0.55,0.75,1.0)*g*2.2,1.0); ${Y} }`,transparent:!0,depthWrite:!1,side:2,blending:2});l.push(i);let o=new v(r,i);o.rotation.x=Math.PI;let s=new v(r,i);t.add(o,s),c.add(e),g=new n;let u=new n;f.push(t=>{e.rotation.y=t*1.1,u.set(0,1,0).applyQuaternion(e.getWorldQuaternion(new N)),g.copy(u)});let d=new v(new _(x*3,.06,8,96),new b({color:new k(.4,.6,1.6),transparent:!0,opacity:.6,blending:2,depthWrite:!1}));l.push(d.geometry,d.material),d.rotation.x=Math.PI/2,e.add(d)}if(e===`white`){let e=new L({vertexShader:er,fragmentShader:`
uniform float uTime; varying vec3 vObj; varying vec3 vWorld; varying vec3 vNrm; varying vec2 vUv;
${q}
void main(){
  vec3 V=normalize(cameraPosition-vWorld); vec3 N=normalize(vNrm);
  float fres=1.0-abs(dot(N,V));
  vec3 d=normalize(vObj);
  float fil=fbm(d*3.0+vec3(uTime*0.004),5)*0.5+0.5;
  float knots=pow(max(snoise(d*9.0)*0.5+0.5,1e-6),4.0);
  float shell=pow(fres,2.5)*(0.5+fil)+knots*0.15*fres;
  vec3 col=mix(vec3(0.15,0.75,0.85),vec3(1.0,0.25,0.35),smoothstep(0.55,0.95,fres+fil*0.2));
  gl_FragColor=vec4(col*shell*0.55,1.0);
  ${Y}
}`,uniforms:{uTime:i},transparent:!0,depthWrite:!1,side:2,blending:2});l.push(e);let t=new v(o,e);t.scale.set(12,10,11),t.rotation.set(.4,.2,.3),c.add(t)}if(e===`baby`){let e=(e,t,n)=>new L({vertexShader:rr,fragmentShader:`
uniform vec3 uTint; uniform float uSeed; uniform float uTime; uniform float uDark; varying vec2 vUv;
${q}
void main(){
  float r=length(vUv); if(r>1.0) discard;
  vec3 p=vec3(vUv*2.2,uSeed)+vec3(0.0,0.0,uTime*0.01);
  float w=fbm(p,4);
  float n=fbm(p*1.6+w*1.3,5)*0.5+0.5;
  float fall=pow(1.0-r,1.6);
  float a=smoothstep(0.35,0.85,n)*fall;
  if(uDark>0.5) gl_FragColor=vec4(vec3(0.02,0.01,0.01),a*0.55);
  else gl_FragColor=vec4(uTint*a*0.7,1.0);
  ${Y}
}`,uniforms:{uTint:{value:e},uSeed:{value:t},uTime:i,uDark:{value:+!!n}},transparent:!0,depthWrite:!1,blending:n?1:2}),t=r.level===`incredible`?5:r.level===`normal`?3:2,n=[new k(1,.45,.25),new k(.9,.3,.55),new k(1,.7,.4),new k(.6,.35,.8),new k(1,.5,.3)];for(let r=0;r<t;r++){let t=new v(u,e(n[r],r*3.7+1,!1));l.push(t.material),t.scale.setScalar(40+r*22),t.position.set(Math.sin(r*2.1)*6,Math.cos(r*1.3)*3,Math.cos(r*2.1)*6),c.add(t),d.push(t)}if(r.level!==`simple`){let t=new v(u,e(new k(0,0,0),9.1,!0));l.push(t.material),t.scale.setScalar(55),t.position.set(4,1,3),c.add(t),d.push(t)}let a=Math.round(500*r.particles),o=new Float32Array(a*3),s=new Float32Array(a*3),p=new Float32Array(a);for(let e=0;e<a;e++){let t=8+Math.random()**.7*50,n=Math.random()*Math.PI*2;o.set([Math.cos(n)*t,(Math.random()-.5)*8*(t/50),Math.sin(n)*t],e*3);let r=new k().setHSL(.06+Math.random()*.08,.8,.6+Math.random()*.3).multiplyScalar(1.4);s.set([r.r,r.g,r.b],e*3),p[e]=1.5+Math.random()*2.5}let m=new z;m.setAttribute(`position`,new T(o,3)),m.setAttribute(`color`,new T(s,3)),m.setAttribute(`size`,new T(p,1));let h=Et(i,r.pixelRatio);l.push(m,h);let g=new R(m,h);g.frustumCulled=!1,c.add(g),f.push(e=>g.rotation.y=e*.02)}}let C=new v(o,new b({visible:!1}));return l.push(C.material),C.scale.setScalar(Math.max(x*1.3,3)),C.userData.pick=`sun`,c.add(C),c.scale.setScalar(Pt),h&&(h.radius*=Pt),{group:c,lights:m,radius:x*Pt,pick:C,hole:h,beam:g,update(e,t){for(let n of f)n(e,t);for(let e of m)e.pos.multiplyScalar(Pt);for(let e of d)e.quaternion.copy(t.quaternion)},dispose(){for(let e of l)e.dispose()}}}var sr=.45,cr={yellow:1,red:.95,blue:1.2,white:1.05,pulsar:.9,binary:1.05,blackhole:1,baby:.95},lr=async(e,t,r={})=>{let a={showPlans:!1,labels:!1,reducedMotion:!1,interactive:!0,...r},o=window.devicePixelRatio||1,s=(a.level??`auto`)===`auto`,c=s?Rn(navigator,o):a.level,l=Nn(c,o);getComputedStyle(e).position===`static`&&(e.style.position=`relative`);let u=new ae({antialias:!1,powerPreference:`high-performance`,alpha:!1,preserveDrawingBuffer:!1});u.toneMapping=4,u.toneMappingExposure=1,u.outputColorSpace=te,u.setClearColor(0,1),u.info.autoReset=!1;let d=u.domElement;Object.assign(d.style,{display:`block`,width:`100%`,height:`100%`,touchAction:`none`,outline:`none`}),d.tabIndex=0,d.setAttribute(`aria-hidden`,`true`),e.appendChild(d);let f=document.createElement(`div`);Object.assign(f.style,{position:`absolute`,inset:`0`,pointerEvents:`none`,overflow:`hidden`}),e.appendChild(f);let p=new B,m=new h(45,1,.1,Sn*1.3),g=new st(m,d,a.interactive),_=ct(),v=[new le(16777215,2.5,0,0),new le(16777215,0,0,0)];p.add(...v,new oe(4212824,.25));let b=t,x=a.showPlans,S=a.labels,C=+!a.reducedMotion,w=1,T=1,E,D,O,A=null,j=null,M=null,N=new Map,P=new Map,I=new Map,L=new i,R=e=>{if(!e)return Promise.resolve(null);let t=I.get(e);return t||(t=L.loadAsync(e).then(e=>(e.colorSpace=``,e.wrapS=ie,e.anisotropy=l.anisotropy,e)).catch(()=>null),I.set(e,t)),t.then(e=>e?e.clone():null)};function z(){l=Nn(c,o),u.setPixelRatio(l.pixelRatio),E=new Re(u,l.texSize,l.octaves,l.anisotropy),O=new ne(1,l.segments,l.segments/2),D=$n(u,p,m,l,w,T)}function V(){A&&=(p.remove(A.obj.group),A.obj.dispose(),null),j&&=(p.remove(j.obj.obj),j.obj.dispose(),null),M?.dispose(),M=null;for(let e of N.values())p.remove(e.obj.root),e.obj.dispose();N.clear();for(let e of P.values())p.remove(e.obj.obj),e.obj.dispose();P.clear();for(let e of H.values())e.remove();H.clear()}let se=()=>[...N.values()].map(e=>e.obj);function ce(e){b=e;let t=e.sun&&(e.sun.built||x)?e.sun.kind:void 0,n=`${e.background}`;if(j?.key!==n){j&&(p.remove(j.obj.obj),j.obj.dispose()),M?.dispose(),M=E.sky(e.background,l.skySize);let t=Tn(M.texture,l,_.uTime,e.background);j={key:n,obj:t},p.add(t.obj),R(Te(e.background,l.level)).then(e=>{if(!e||j?.obj!==t)return;let n=t.obj.children[0].material.uniforms;n.uMap.value=e,n.uBright.value=sr})}let r=e.sun&&(e.sun.built||x)?e.sun:null,i=JSON.stringify([r?.kind,r?.built]);if(A?.key!==i){A&&(p.remove(A.obj.group),A.obj.dispose());let e=or(r?.kind??null,!!r?.built,l,_.uTime,O,null);A={key:i,obj:e},p.add(e.group),r&&R(De(r.kind)).then(t=>{t&&A?.obj===e&&e.group.traverse(e=>{let n=e.material;n?.uniforms?.uPainted&&(n.uniforms.uMap.value=t,n.uniforms.uPainted.value=1)})})}let a=new Set;e.planets.forEach((n,r)=>{if(!n.built&&!x)return;a.add(n.id);let i=JSON.stringify([n,r,t,e.sun?.kind,Kt(r,e)]),o=N.get(n.id);if(o?.key===i)return;o&&(p.remove(o.obj.root),o.obj.dispose());let s=Yn(n,r,{shared:_,s:l,baker:E,sphere:O,sun:t,design:e,showPlans:x,load:R});N.set(n.id,{key:i,obj:s}),p.add(s.root)});for(let[e,t]of N)a.has(e)||(p.remove(t.obj.root),t.obj.dispose(),N.delete(e));let o=(e,t,n)=>{let r=P.get(e);if(r?.key===t)return;r&&(p.remove(r.obj.obj),r.obj.dispose(),P.delete(e));let i=n();i&&(P.set(e,{key:t,obj:i}),p.add(i.obj))},s=Gt(e).radii.map(e=>e.toFixed(2)).join(`,`),c=e.belt&&(e.belt.built||x)?e.belt:null;o(`belt`,JSON.stringify([c,e.beltAfter,e.sun?.kind,s]),()=>c?Dn(_,e,l,!c.built):null);let u=e.comets&&(e.comets.built||x)?e.comets:null;o(`comets`,JSON.stringify([u,e.planets.length,e.belt,e.sun?.kind,s]),()=>u?On(_,e,l,!u.built):null),o(`golden`,JSON.stringify([!!e.golden,e.planets.length,e.belt,e.sun?.kind,s]),()=>e.golden?On(_,e,l,!1,!0):null),o(`tech`,JSON.stringify([e.tech,e.belt,e.beltAfter,e.sun?.kind,e.planets.length,x,s]),()=>e.tech.length?jn(_,e,l,x,se):null),o(`zone`,JSON.stringify([x,e.sun?.kind,s]),()=>x&&e.sun?kn(e):null),o(`orbits`,JSON.stringify([e.planets.map(e=>[e.kind,e.built]),e.sun?.kind,s]),()=>An(e,x)),ue(),g.controls.maxDistance=nn(e)*4}let H=new Map;function ue(){let e=new Map;if(S){b.sun&&A&&e.set(`sun`,{text:ye(b.sun),plan:!b.sun.built});for(let t of b.planets)N.has(t.id)&&e.set(`p${t.id}`,{text:ye(t),plan:!t.built})}for(let[t,n]of H)e.has(t)||(n.remove(),H.delete(t));for(let[t,n]of e){let e=H.get(t);e||(e=document.createElement(`div`),Object.assign(e.style,{position:`absolute`,left:`0`,top:`0`,whiteSpace:`nowrap`,font:`600 13px system-ui, sans-serif`,letterSpacing:`0.02em`,padding:`2px 8px`,borderRadius:`999px`,background:`rgba(6,10,24,0.55)`,border:`1px solid rgba(160,190,255,0.25)`,textShadow:`0 1px 3px #000`,willChange:`transform`,display:`none`}),f.appendChild(e),H.set(t,e)),e.textContent=n.plan?`${n.text} (plan)`:n.text,e.style.color=n.plan?`#9fd2ff`:`#eef3ff`}}let U=new n,fe=[];function W(){fe.length=0;for(let[e,t]of H){let n=0;if(e===`sun`)U.set(0,0,0),n=A?A.obj.radius*1.6+1:2;else{let t=N.get(Number(e.slice(1)))?.obj;if(!t)continue;U.copy(t.pos),n=t.band?3:t.radius*1.35+.4}U.y+=n,U.project(m),U.z<1&&Math.abs(U.x)<1.1&&Math.abs(U.y)<1.1?fe.push({x:(U.x+1)/2*w,y:(1-U.y)/2*T,w:t.offsetWidth||t.textContent.length*8+16,z:U.z,el:t}):t.style.display=`none`}fe.sort((e,t)=>e.z-t.z);for(let e=0;e<fe.length;e++){let t=fe[e],n=!t.el.textContent?.trim()||fe.slice(0,e).some(e=>e.el.style.display!==`none`&&Math.abs(t.x-e.x)<(t.w+e.w)/2&&Math.abs(t.y-e.y)<22);t.el.style.display=n?`none`:`block`,n||(t.el.style.transform=`translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`)}}let G=new h,pe=new n,me=(e,t)=>{G.fov=m.fov,G.aspect=m.aspect,G.near=.5,G.far=1e6,G.updateProjectionMatrix();let n=0,r=0,i=(i,a)=>{G.position.set(a+i*Math.cos(t),i*Math.sin(t),0),G.lookAt(a,0,0),G.updateMatrixWorld(),n=1,r=-1;for(let t=0;t<48;t++){let i=t/48*Math.PI*2;if(pe.set(Math.cos(i)*e,0,Math.sin(i)*e).project(G),pe.z>1||Math.abs(pe.x)>.95||Math.abs(pe.y)>.9)return!1;n=Math.min(n,pe.y),r=Math.max(r,pe.y)}return!0},a=0,o=e*3;for(let t=0;t<4;t++){let t=e*.3,s=e*8;for(let e=0;e<20;e++){let e=(t+s)/2;i(e,a)?s=e:t=e}o=s,i(o,a),a-=(n+r)/2*e*.5}return{dist:o,shift:a}},K=.52,he=(e,t)=>{let n=nn(b),r=t??Math.atan2(m.position.z,m.position.x),{dist:i,shift:a}=me(n,K);e.target.set(Math.cos(r)*a,0,Math.sin(r)*a),e.pos.set(Math.cos(r)*(a+i*Math.cos(K)),i*Math.sin(K),Math.sin(r)*(a+i*Math.cos(K)))},ge=(e,t,r=.65,i=1,a=.28)=>{if(t.target.copy(e.pos),e.band){let n=e.orbitR,r=Math.atan2(e.pos.z,e.pos.x)+1.9;t.pos.set(Math.cos(r)*n*.8,e.pos.y+n*.22,Math.sin(r)*n*.8);return}let o=(e.hasRing?e.ringOuter*2.1:e.radius*4.2)*i+1,s=e.pos.clone().negate().setY(0).normalize();s.applyAxisAngle(new n(0,1,0),r),s.y=a,t.pos.copy(e.pos).addScaledVector(s.normalize(),o)};function _e(e){let t=a.reducedMotion?0:2.4;if(e===null)return g.flyTo(e=>he(e,Math.atan2(m.position.z,m.position.x)),null,t,2);if(e===`sun`){let e=Ft(b.sun?.kind);return g.flyTo(t=>{t.target.set(0,0,0),t.pos.set(e*2.6,e*.9,e*2.6)},null,t,(A?.obj.radius??2)*1.3)}let n=N.get(e)?.obj;n&&g.flyTo(e=>ge(n,e),()=>n.pos,t,n.band?2:n.radius*1.4)}function ve(){let e=[],t=nn(b),n=Math.atan2(m.position.z,m.position.x),r=me(t,K).dist;e.push({dur:13,at:(e,t)=>{t.target.set(0,0,0);let i=n+e*.7,a=.67-e*.3,o=r*(1.05-e*.2);t.pos.set(Math.cos(i)*o*Math.cos(a),o*Math.sin(a),Math.sin(i)*o*Math.cos(a))}});let i=se().filter(e=>!e.band).slice(0,6);for(let t of i)e.push({dur:9,at:(e,n)=>{t.hasRing?ge(t,n,-.9+e*1.8,1.25-e*.55,.45-e*.75):ge(t,n,-.9+e*1.8,1.35-e*.5,.35-e*.2)}});let a=se().find(e=>e.band);if(a&&e.push({dur:9,at:(e,t)=>{let n=-1+e*1.2;t.pos.set(Math.cos(n)*a.orbitR*.8,5,Math.sin(n)*a.orbitR*.8),t.target.set(Math.cos(n+.5)*a.orbitR,0,Math.sin(n+.5)*a.orbitR)}}),P.has(`belt`)){let t=$t(b);e.push({dur:10,at:(e,r)=>{let i=n+1+e*.5;r.pos.set(Math.cos(i)*(t-3),2.5,Math.sin(i)*(t-3));let a=i+.25;r.target.set(Math.cos(a)*t,0,Math.sin(a)*t)}})}let o=Ft(b.sun?.kind);return e.push({dur:10,at:(e,t)=>{t.target.set(0,0,0);let r=n+2+e*.6,i=o*(5-e*2.2);t.pos.set(Math.cos(r)*i,o*(1.6-e*.9),Math.sin(r)*i)}}),e}let be=new ee,xe=null,Se=e=>{xe={x:e.clientX,y:e.clientY,t:performance.now()},d.focus({preventScroll:!0})},Ce=e=>{if(!xe||!a.interactive)return;let t=Math.hypot(e.clientX-xe.x,e.clientY-xe.y),n=performance.now()-xe.t<500;if(xe=null,t>6||!n)return;let r=d.getBoundingClientRect();be.setFromCamera(new F((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),m);let i=se().map(e=>e.pick);A&&i.push(A.obj.pick);let o=be.intersectObjects(i,!1)[0]?.object.userData.pick;typeof o==`number`?(_e(o),a.onPick?.(o)):(o===`sun`&&_e(`sun`),a.onPick?.(null))};d.addEventListener(`pointerdown`,Se),d.addEventListener(`pointerup`,Ce);let we=t=>{if(!a.interactive||!e.isConnected)return;let n=t.target;if(n&&/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName))return;let r=document.activeElement;if(r&&r!==document.body&&!e.contains(r)&&!document.fullscreenElement?.contains(e))return;let i=t.key;if(i===`ArrowLeft`)g.nudge(-.12,0,1);else if(i===`ArrowRight`)g.nudge(.12,0,1);else if(i===`ArrowUp`)g.nudge(0,-.08,1);else if(i===`ArrowDown`)g.nudge(0,.08,1);else if(i===`+`||i===`=`)g.nudge(0,0,.85);else if(i===`-`||i===`_`)g.nudge(0,0,1.18);else if(i===`Escape`){_e(null);return}else return;t.preventDefault()};window.addEventListener(`keydown`,we);function Ee(){let t=e.getBoundingClientRect();w=Math.max(1,Math.round(t.width)),T=Math.max(1,Math.round(t.height)),u.setSize(w,T,!1),m.aspect=w/T,m.updateProjectionMatrix(),D.setSize(w,T,l.pixelRatio)}let q=new ResizeObserver(()=>Ee());q.observe(e);let Oe=new n,ke=new F,Ae=0,J=0;function Y(e){Ae+=e*C,(!a.reducedMotion||C>0)&&(J+=e),_.uTime.value=J;let t=A?.obj;t?.update(J,m);let r=cr[b.sun?.kind??`yellow`]??1,i=t?.lights??[{pos:new n,col:new k(.6,.65,.75)}];_.uLightCount.value=i.length,i.forEach((e,t)=>{_.uLightPos.value[t].copy(e.pos),_.uLightCol.value[t].copy(e.col).multiplyScalar(r),v[t].position.copy(e.pos),v[t].color.copy(e.col),v[t].intensity=2.6*r}),i.length<2&&(v[1].intensity=0),_.uBeamOn.value=+!!t?.beam,t?.beam&&_.uBeamDir.value.copy(t.beam);for(let e of N.values())e.obj.update(Ae,J,m);for(let e of P.values())e.obj.update?.(J,m);g.update(e),j?.obj.update?.(J,m);let o=1e9;for(let e of N.values())o=Math.min(o,m.position.distanceTo(e.obj.pos)-(e.obj.band?e.obj.orbitR+4:Math.max(e.obj.ringOuter,e.obj.radius*1.6)+2));if(t&&(o=Math.min(o,m.position.length()-Ft(b.sun?.kind)*3)),m.near=y.clamp(o*.35,.02,25),m.updateProjectionMatrix(),t?.hole){Oe.set(0,0,0).project(m);let e=m.position.length(),n=Math.atan(t.hole.radius/e)/y.degToRad(m.fov/2)/2,r=Oe.z<1&&Math.abs(Oe.x)<1.6&&Math.abs(Oe.y)<1.6;D.setLens(r?ke.set((Oe.x+1)/2,(Oe.y+1)/2):null,n,w/T)}else D.setLens(null,0,1);D.tick(J)}let je=0,Me=performance.now(),Ne=0,Pe=0,Fe=s,Ie=[],Le=!1,ze=0;function Be(e){je=requestAnimationFrame(Be);let t=Fe?0:l.fpsCap;if(t&&e-Ne<1e3/t-3)return;let n=e-Ne;Ne=e;let r=Math.min(.1,(e-Me)/1e3);Me=e;let i=E.busy;if(i&&E.run(c===`simple`?8:4),Y(r),u.info.reset(),D.render(),S&&W(),Pe++,ze=ze*.95+n*.05,s&&!i&&Pe>15&&n<400){if(Ie.push(n),Fe&&Ie.length>=60){Fe=!1;let e=Ln(c,Ie);Ie=[],e!==c&&We(e)}else if(!Fe&&Ie.length>=150){let e=c===`simple`?c:Ln(c,Ie.map(e=>e/1.3));Ie=[],e!==c&&We(e)}}}function Ve(){Le||je||(Me=performance.now(),Ne=0,je=requestAnimationFrame(Be))}function He(){cancelAnimationFrame(je),je=0}let Ue=()=>{document.hidden?He():(Ie=[],Pe=0,Ve())};document.addEventListener(`visibilitychange`,Ue);function We(e){e===c&&D||(c=e,V(),D.dispose(),E.dispose(),O.dispose(),z(),Ee(),ce(b),E.run(),Pe=0,Ie=[],a.onLevel?.(c))}z(),Ee(),ce(t),E.run(),he({pos:m.position,target:g.controls.target},.9),m.lookAt(0,0,0),g.controls.update(),g.onTakeOver=()=>{},Y(0),D.render(),Ve(),a.onLevel?.(c);function X(){let e=new re(256,192,{type:de});u.setRenderTarget(e),u.render(p,m),u.setRenderTarget(null);let t=new Float32Array(196608);u.readRenderTargetPixels(e,0,0,256,192,t),e.dispose();let n=0,r=0,i=0;for(let e=0;e<t.length;e+=4){let a=Math.max(t[e],t[e+1],t[e+2]);Number.isFinite(t[e]+t[e+1]+t[e+2])?(r=Math.max(r,a),a>6e4&&i++):n++}return{bad:n,max:r,over:i}}function Z(){let e=u.getContext(),t=new Uint8Array(4),n=[];for(let r=0;r<9;r++){let r=performance.now();Y(0),D.render(),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,t),n.push(performance.now()-r)}return n.sort((e,t)=>e-t)[4]}return{setDesign(e){ce(e)},async ready(){for(let e=0;e<3;e++)await Promise.allSettled([...I.values()]);await new Promise(e=>setTimeout(e,50))},focus:_e,tour(e){e&&!a.reducedMotion?g.startTour(ve()):g.stopTour()},setSpeed(e){C=Math.max(0,e)},setLabels(e){S=e,ue(),e&&W()},setLevel(e){Mn.includes(e)&&(Fe=!1,e!==c&&We(e))},get level(){return c},snapshot(e,t){let n=u.capabilities.maxTextureSize,r=Math.max(16,Math.min(n,Math.round(e))),i=Math.max(16,Math.min(n,Math.round(t)));E.run(),u.setPixelRatio(1),u.setSize(r,i,!1),m.aspect=r/i,m.updateProjectionMatrix(),D.setSize(r,i,1),Y(0),D.render();let a=new Promise((e,t)=>d.toBlob(n=>n?e(n):t(Error(`No picture`)),`image/webp`,.92));return u.setPixelRatio(l.pixelRatio),Ee(),Y(0),D.render(),a},dispose(){Le=!0,He(),q.disconnect(),document.removeEventListener(`visibilitychange`,Ue),window.removeEventListener(`keydown`,we),d.removeEventListener(`pointerdown`,Se),d.removeEventListener(`pointerup`,Ce),V(),D.dispose(),E.dispose(),O.dispose(),g.dispose();for(let e of I.values())e.then(e=>e?.dispose());u.dispose(),u.forceContextLoss(),d.remove(),f.remove()},debug:()=>({level:c,fps:ze?1e3/ze:0,calls:u.info.render.calls,triangles:u.info.render.triangles,busy:E.busy,scene:p,renderer:u,camera:m,rig:g,planets:N,step:Y,probe:X,timeFrame:Z})}};export{lr as createSystemViewer};