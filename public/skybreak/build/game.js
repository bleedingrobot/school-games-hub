var e=window.parent===window?null:window.parent;/[?&]debug\b/.test(location.search)&&(window.__sbDebug=!0);var t=1,n=new Map,r={},i=()=>e!==null;function a(t){e&&e.postMessage({skybreak:1,...t},location.origin)}function o(r){if(!e)return Promise.resolve(!1);let i=t++;return new Promise(e=>{n.set(i,e),a({type:`ask`,id:i,kind:r})})}var s={days:0,needs:[]};function c(e){Object.assign(r,e)}window.addEventListener(`message`,t=>{let i=t.data;t.origin===location.origin&&t.source===e&&i&&i.skybreak===1&&(i.type===`answer`&&typeof i.id==`number`?(n.get(i.id)?.(i.right===!0),n.delete(i.id)):i.type===`pause`?r.pause?.(i.on===!0):i.type===`sound`?r.sound?.(i.on===!0):i.type===`days`&&typeof i.days==`number`&&Array.isArray(i.needs)&&(s.days=i.days,s.needs=i.needs,r.days?.()))});var l=0,u=()=>{window.clearTimeout(l),l=window.setTimeout(()=>a({type:`dirty`}),1200)},d=Storage.prototype.setItem,f=Storage.prototype.removeItem;Storage.prototype.setItem=function(e,t){d.call(this,e,t),this===window.localStorage&&String(e).startsWith(`skybreak.`)&&u()},Storage.prototype.removeItem=function(e){f.call(this,e),this===window.localStorage&&String(e).startsWith(`skybreak.`)&&u()};var p=1e3,m=1001,h=1002,g=1003,_=1004,v=1005,y=1006,b=1007,x=1008,S=1009,C=1010,w=1011,T=1012,E=1013,D=1014,O=1015,ee=1016,k=1017,te=1018,ne=1020,A=35902,re=35899,ie=1021,ae=1022,oe=1023,se=1026,ce=1027,le=1028,ue=1029,de=1030,fe=1031,pe=1033,me=33776,he=33777,ge=33778,_e=33779,ve=35840,ye=35841,be=35842,xe=35843,Se=36196,Ce=37492,we=37496,Te=37488,Ee=37489,De=37490,Oe=37491,ke=37808,Ae=37809,je=37810,Me=37811,Ne=37812,Pe=37813,Fe=37814,Ie=37815,Le=37816,j=37817,Re=37818,ze=37819,Be=37820,M=37821,Ve=36492,N=36494,He=36495,Ue=36283,We=36284,Ge=36285,Ke=36286,qe=2300,Je=2301,Ye=2302,Xe=2303,Ze=2400,Qe=2401,$e=2402,et=3200,tt=`srgb`,nt=`srgb-linear`,rt=`linear`,it=`srgb`,at=7680,ot=35044,st=35048,ct=2e3;function lt(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function ut(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function dt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function ft(){let e=dt(`canvas`);return e.style.display=`block`,e}var pt={};function mt(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function ht(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function P(...e){e=ht(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function F(...e){e=ht(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function gt(...e){let t=e.join(` `);t in pt||(pt[t]=!0,P(...e))}function _t(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var vt={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},yt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},bt=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),xt=Math.PI/180,St=180/Math.PI;function Ct(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(bt[e&255]+bt[e>>8&255]+bt[e>>16&255]+bt[e>>24&255]+`-`+bt[t&255]+bt[t>>8&255]+`-`+bt[t>>16&15|64]+bt[t>>24&255]+`-`+bt[n&63|128]+bt[n>>8&255]+`-`+bt[n>>16&255]+bt[n>>24&255]+bt[r&255]+bt[r>>8&255]+bt[r>>16&255]+bt[r>>24&255]).toLowerCase()}function I(e,t,n){return Math.max(t,Math.min(n,e))}function wt(e,t){return(e%t+t)%t}function Tt(e,t,n){return(1-n)*e+n*t}function Et(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function Dt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var Ot=class e{static{e.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=I(this.x,e.x,t.x),this.y=I(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=I(this.x,e,t),this.y=I(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(I(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(I(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},kt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:P(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(I(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class e{static{e.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jt.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jt.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=I(this.x,e.x,t.x),this.y=I(this.y,e.y,t.y),this.z=I(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=I(this.x,e,t),this.y=I(this.y,e,t),this.z=I(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(I(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return At.copy(this).projectOnVector(e),this.sub(At)}reflect(e){return this.sub(At.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(I(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},At=new L,jt=new kt,R=class e{static{e.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return gt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Mt.makeScale(e,t)),this}rotate(e){return gt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Mt.makeRotation(-e)),this}translate(e,t){return gt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Mt.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Mt=new R,Nt=new R().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Pt=new R().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ft(){let e={enabled:!0,workingColorSpace:nt,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Lt(e.r),e.g=Lt(e.g),e.b=Lt(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Rt(e.r),e.g=Rt(e.g),e.b=Rt(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?rt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return gt(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return gt(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[nt]:{primaries:t,whitePoint:r,transfer:rt,toXYZ:Nt,fromXYZ:Pt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:tt},outputColorSpaceConfig:{drawingBufferColorSpace:tt}},[tt]:{primaries:t,whitePoint:r,transfer:it,toXYZ:Nt,fromXYZ:Pt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:tt}}}),e}var It=Ft();function Lt(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Rt(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var zt,Bt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{zt===void 0&&(zt=dt(`canvas`)),zt.width=e.width,zt.height=e.height;let t=zt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=zt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=dt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Lt(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Lt(t[e]/255)*255):t[e]=Lt(t[e]);return{data:t,width:e.width,height:e.height}}return P(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Vt=0,Ht=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Vt++}),this.uuid=Ct(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ut(r[t].image)):e.push(Ut(r[t]))}else e=Ut(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ut(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Bt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(P(`Texture: Unable to serialize Texture.`),{})}var Wt=0,Gt=new L,Kt=class e extends yt{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=m,i=m,a=y,o=x,s=oe,c=S,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Wt++}),this.uuid=Ct(),this.name=``,this.source=new Ht(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new Ot(0,0),this.repeat=new Ot(1,1),this.center=new Ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new R,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Gt).x}get height(){return this.source.getSize(Gt).y}get depth(){return this.source.getSize(Gt).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){P(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?P(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case p:e.x-=Math.floor(e.x);break;case m:e.x=e.x<0?0:1;break;case h:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case p:e.y-=Math.floor(e.y);break;case m:e.y=e.y<0?0:1;break;case h:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Kt.DEFAULT_IMAGE=null,Kt.DEFAULT_MAPPING=300,Kt.DEFAULT_ANISOTROPY=1;var qt=class e{static{e.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=I(this.x,e.x,t.x),this.y=I(this.y,e.y,t.y),this.z=I(this.z,e.z,t.z),this.w=I(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=I(this.x,e,t),this.y=I(this.y,e,t),this.z=I(this.z,e,t),this.w=I(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(I(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Jt=class extends yt{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:y,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new qt(0,0,e,t),this.scissorTest=!1,this.viewport=new qt(0,0,e,t),this.textures=[];let r=new Kt({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:y,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ht(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Yt=class extends Jt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Xt=class extends Kt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=g,this.minFilter=g,this.wrapR=m,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Zt=class extends Kt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=g,this.minFilter=g,this.wrapR=m,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Qt=class e{static{e.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/$t.setFromMatrixColumn(e,0).length(),i=1/$t.setFromMatrixColumn(e,1).length(),a=1/$t.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(tn,e,nn)}lookAt(e,t,n){let r=this.elements;return on.subVectors(e,t),on.lengthSq()===0&&(on.z=1),on.normalize(),rn.crossVectors(n,on),rn.lengthSq()===0&&(Math.abs(n.z)===1?on.x+=1e-4:on.z+=1e-4,on.normalize(),rn.crossVectors(n,on)),rn.normalize(),an.crossVectors(on,rn),r[0]=rn.x,r[4]=an.x,r[8]=on.x,r[1]=rn.y,r[5]=an.y,r[9]=on.y,r[2]=rn.z,r[6]=an.z,r[10]=on.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],ee=r[2],k=r[6],te=r[10],ne=r[14],A=r[3],re=r[7],ie=r[11],ae=r[15];return i[0]=a*x+o*T+s*ee+c*A,i[4]=a*S+o*E+s*k+c*re,i[8]=a*C+o*D+s*te+c*ie,i[12]=a*w+o*O+s*ne+c*ae,i[1]=l*x+u*T+d*ee+f*A,i[5]=l*S+u*E+d*k+f*re,i[9]=l*C+u*D+d*te+f*ie,i[13]=l*w+u*O+d*ne+f*ae,i[2]=p*x+m*T+h*ee+g*A,i[6]=p*S+m*E+h*k+g*re,i[10]=p*C+m*D+h*te+g*ie,i[14]=p*w+m*O+h*ne+g*ae,i[3]=_*x+v*T+y*ee+b*A,i[7]=_*S+v*E+y*k+b*re,i[11]=_*C+v*D+y*te+b*ie,i[15]=_*w+v*O+y*ne+b*ae,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,ee=_*O-v*D+y*E+b*T-x*w+S*C;if(ee===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/ee;return e[0]=(o*O-s*D+c*E)*k,e[1]=(r*D-n*O-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*O-c*w)*k,e[5]=(t*O-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=$t.set(r[0],r[1],r[2]).length(),o=$t.set(r[4],r[5],r[6]).length(),s=$t.set(r[8],r[9],r[10]).length();i<0&&(a=-a),en.copy(this);let c=1/a,l=1/o,u=1/s;return en.elements[0]*=c,en.elements[1]*=c,en.elements[2]*=c,en.elements[4]*=l,en.elements[5]*=l,en.elements[6]*=l,en.elements[8]*=u,en.elements[9]*=u,en.elements[10]*=u,t.setFromRotationMatrix(en),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=ct,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ct,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},$t=new L,en=new Qt,tn=new L(0,0,0),nn=new L(1,1,1),rn=new L,an=new L,on=new L,sn=new Qt,cn=new kt,ln=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(I(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-I(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(I(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-I(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(I(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-I(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:P(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return sn.makeRotationFromQuaternion(e),this.setFromRotationMatrix(sn,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return cn.setFromEuler(this),this.setFromQuaternion(cn,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ln.DEFAULT_ORDER=`XYZ`;var un=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},dn=0,fn=new L,pn=new kt,mn=new Qt,hn=new L,gn=new L,_n=new L,vn=new kt,yn=new L(1,0,0),bn=new L(0,1,0),xn=new L(0,0,1),Sn={type:`added`},Cn={type:`removed`},wn={type:`childadded`,child:null},Tn={type:`childremoved`,child:null},En=class e extends yt{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dn++}),this.uuid=Ct(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new L,n=new ln,r=new kt,i=new L(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Qt},normalMatrix:{value:new R}}),this.matrix=new Qt,this.matrixWorld=new Qt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new un,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return pn.setFromAxisAngle(e,t),this.quaternion.multiply(pn),this}rotateOnWorldAxis(e,t){return pn.setFromAxisAngle(e,t),this.quaternion.premultiply(pn),this}rotateX(e){return this.rotateOnAxis(yn,e)}rotateY(e){return this.rotateOnAxis(bn,e)}rotateZ(e){return this.rotateOnAxis(xn,e)}translateOnAxis(e,t){return fn.copy(e).applyQuaternion(this.quaternion),this.position.add(fn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(yn,e)}translateY(e){return this.translateOnAxis(bn,e)}translateZ(e){return this.translateOnAxis(xn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(mn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?hn.copy(e):hn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),gn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?mn.lookAt(gn,hn,this.up):mn.lookAt(hn,gn,this.up),this.quaternion.setFromRotationMatrix(mn),r&&(mn.extractRotation(r.matrixWorld),pn.setFromRotationMatrix(mn),this.quaternion.premultiply(pn.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(F(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Sn),wn.child=e,this.dispatchEvent(wn),wn.child=null):F(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Cn),Tn.child=e,this.dispatchEvent(Tn),Tn.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),mn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),mn.multiply(e.parent.matrixWorld)),e.applyMatrix4(mn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Sn),wn.child=e,this.dispatchEvent(wn),wn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gn,e,_n),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(gn,vn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};En.DEFAULT_UP=new L(0,1,0),En.DEFAULT_MATRIX_AUTO_UPDATE=!0,En.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Dn=class extends En{constructor(){super(),this.isGroup=!0,this.type=`Group`}},On={type:`move`},kn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Dn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Dn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Dn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(On)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Dn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},An={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},jn={h:0,s:0,l:0},Mn={h:0,s:0,l:0};function Nn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var z=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=tt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,It.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=It.workingColorSpace){return this.r=e,this.g=t,this.b=n,It.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=It.workingColorSpace){if(e=wt(e,1),t=I(t,0,1),n=I(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Nn(i,r,e+1/3),this.g=Nn(i,r,e),this.b=Nn(i,r,e-1/3)}return It.colorSpaceToWorking(this,r),this}setStyle(e,t=tt){function n(t){t!==void 0&&parseFloat(t)<1&&P(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:P(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);P(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=tt){let n=An[e.toLowerCase()];return n===void 0?P(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Lt(e.r),this.g=Lt(e.g),this.b=Lt(e.b),this}copyLinearToSRGB(e){return this.r=Rt(e.r),this.g=Rt(e.g),this.b=Rt(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=tt){return It.workingToColorSpace(Pn.copy(this),e),Math.round(I(Pn.r*255,0,255))*65536+Math.round(I(Pn.g*255,0,255))*256+Math.round(I(Pn.b*255,0,255))}getHexString(e=tt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=It.workingColorSpace){It.workingToColorSpace(Pn.copy(this),t);let n=Pn.r,r=Pn.g,i=Pn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=It.workingColorSpace){return It.workingToColorSpace(Pn.copy(this),t),e.r=Pn.r,e.g=Pn.g,e.b=Pn.b,e}getStyle(e=tt){It.workingToColorSpace(Pn.copy(this),e);let t=Pn.r,n=Pn.g,r=Pn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(jn),this.setHSL(jn.h+e,jn.s+t,jn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(jn),e.getHSL(Mn);let n=Tt(jn.h,Mn.h,t),r=Tt(jn.s,Mn.s,t),i=Tt(jn.l,Mn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pn=new z;z.NAMES=An;var Fn=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new z(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},In=class extends En{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ln,this.environmentIntensity=1,this.environmentRotation=new ln,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Ln=new L,Rn=new L,zn=new L,Bn=new L,Vn=new L,Hn=new L,Un=new L,Wn=new L,Gn=new L,Kn=new L,qn=new qt,Jn=new qt,Yn=new qt,Xn=class e{constructor(e=new L,t=new L,n=new L){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Ln.subVectors(e,t),r.cross(Ln);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Ln.subVectors(r,t),Rn.subVectors(n,t),zn.subVectors(e,t);let a=Ln.dot(Ln),o=Ln.dot(Rn),s=Ln.dot(zn),c=Rn.dot(Rn),l=Rn.dot(zn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Bn)!==null&&Bn.x>=0&&Bn.y>=0&&Bn.x+Bn.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Bn)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Bn.x),s.addScaledVector(a,Bn.y),s.addScaledVector(o,Bn.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return qn.setScalar(0),Jn.setScalar(0),Yn.setScalar(0),qn.fromBufferAttribute(e,t),Jn.fromBufferAttribute(e,n),Yn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(qn,i.x),a.addScaledVector(Jn,i.y),a.addScaledVector(Yn,i.z),a}static isFrontFacing(e,t,n,r){return Ln.subVectors(n,t),Rn.subVectors(e,t),Ln.cross(Rn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Ln.subVectors(this.c,this.b),Rn.subVectors(this.a,this.b),Ln.cross(Rn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Vn.subVectors(r,n),Hn.subVectors(i,n),Wn.subVectors(e,n);let s=Vn.dot(Wn),c=Hn.dot(Wn);if(s<=0&&c<=0)return t.copy(n);Gn.subVectors(e,r);let l=Vn.dot(Gn),u=Hn.dot(Gn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Vn,a);Kn.subVectors(e,i);let f=Vn.dot(Kn),p=Hn.dot(Kn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Hn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Un.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Un,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Vn,a).addScaledVector(Hn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Zn=class{constructor(e=new L(1/0,1/0,1/0),t=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint($n.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint($n.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=$n.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,$n):$n.fromBufferAttribute(r,t),$n.applyMatrix4(e.matrixWorld),this.expandByPoint($n);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),er.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),er.copy(e.boundingBox)),er.applyMatrix4(e.matrixWorld),this.union(er)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,$n),$n.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(sr),cr.subVectors(this.max,sr),tr.subVectors(e.a,sr),nr.subVectors(e.b,sr),rr.subVectors(e.c,sr),ir.subVectors(nr,tr),ar.subVectors(rr,nr),or.subVectors(tr,rr);let t=[0,-ir.z,ir.y,0,-ar.z,ar.y,0,-or.z,or.y,ir.z,0,-ir.x,ar.z,0,-ar.x,or.z,0,-or.x,-ir.y,ir.x,0,-ar.y,ar.x,0,-or.y,or.x,0];return!dr(t,tr,nr,rr,cr)||(t=[1,0,0,0,1,0,0,0,1],!dr(t,tr,nr,rr,cr))?!1:(lr.crossVectors(ir,ar),t=[lr.x,lr.y,lr.z],dr(t,tr,nr,rr,cr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,$n).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize($n).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Qn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Qn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Qn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Qn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Qn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Qn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Qn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Qn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Qn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Qn=[new L,new L,new L,new L,new L,new L,new L,new L],$n=new L,er=new Zn,tr=new L,nr=new L,rr=new L,ir=new L,ar=new L,or=new L,sr=new L,cr=new L,lr=new L,ur=new L;function dr(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ur.fromArray(e,a);let o=i.x*Math.abs(ur.x)+i.y*Math.abs(ur.y)+i.z*Math.abs(ur.z),s=t.dot(ur),c=n.dot(ur),l=r.dot(ur);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var fr=new L,pr=new Ot,mr=0,hr=class extends yt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:mr++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ot,this.updateRanges=[],this.gpuType=O,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)pr.fromBufferAttribute(this,t),pr.applyMatrix3(e),this.setXY(t,pr.x,pr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.applyMatrix3(e),this.setXYZ(t,fr.x,fr.y,fr.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.applyMatrix4(e),this.setXYZ(t,fr.x,fr.y,fr.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.applyNormalMatrix(e),this.setXYZ(t,fr.x,fr.y,fr.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fr.fromBufferAttribute(this,t),fr.transformDirection(e),this.setXYZ(t,fr.x,fr.y,fr.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Et(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Dt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Et(t,this.array)),t}setX(e,t){return this.normalized&&(t=Dt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Et(t,this.array)),t}setY(e,t){return this.normalized&&(t=Dt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Et(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Dt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Et(t,this.array)),t}setW(e,t){return this.normalized&&(t=Dt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Dt(t,this.array),n=Dt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=Dt(t,this.array),n=Dt(n,this.array),r=Dt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=Dt(t,this.array),n=Dt(n,this.array),r=Dt(r,this.array),i=Dt(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},gr=class extends hr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},_r=class extends hr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},vr=class extends hr{constructor(e,t,n){super(new Float32Array(e),t,n)}},yr=new Zn,br=new L,xr=new L,Sr=class{constructor(e=new L,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?yr.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;br.subVectors(e,this.center);let t=br.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(br,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(xr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(br.copy(e.center).add(xr)),this.expandByPoint(br.copy(e.center).sub(xr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Cr=0,wr=new Qt,Tr=new En,Er=new L,Dr=new Zn,Or=new Zn,kr=new L,Ar=class e extends yt{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Cr++}),this.uuid=Ct(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(lt(e)?_r:gr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new R().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wr.makeRotationFromQuaternion(e),this.applyMatrix4(wr),this}rotateX(e){return wr.makeRotationX(e),this.applyMatrix4(wr),this}rotateY(e){return wr.makeRotationY(e),this.applyMatrix4(wr),this}rotateZ(e){return wr.makeRotationZ(e),this.applyMatrix4(wr),this}translate(e,t,n){return wr.makeTranslation(e,t,n),this.applyMatrix4(wr),this}scale(e,t,n){return wr.makeScale(e,t,n),this.applyMatrix4(wr),this}lookAt(e){return Tr.lookAt(e),Tr.updateMatrix(),this.applyMatrix4(Tr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Er).negate(),this.translate(Er.x,Er.y,Er.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new vr(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&P(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)F(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Dr.setFromBufferAttribute(n),this.morphTargetsRelative?(kr.addVectors(this.boundingBox.min,Dr.min),this.boundingBox.expandByPoint(kr),kr.addVectors(this.boundingBox.max,Dr.max),this.boundingBox.expandByPoint(kr)):(this.boundingBox.expandByPoint(Dr.min),this.boundingBox.expandByPoint(Dr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&F(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)F(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new L,1/0);else if(e){let n=this.boundingSphere.center;if(Dr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Or.setFromBufferAttribute(n),this.morphTargetsRelative?(kr.addVectors(Dr.min,Or.min),Dr.expandByPoint(kr),kr.addVectors(Dr.max,Or.max),Dr.expandByPoint(kr)):(Dr.expandByPoint(Or.min),Dr.expandByPoint(Or.max))}Dr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)kr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(kr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)kr.fromBufferAttribute(a,t),o&&(Er.fromBufferAttribute(e,t),kr.add(Er)),r=Math.max(r,n.distanceToSquared(kr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&F(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){F(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new hr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new L,s[e]=new L;let c=new L,l=new L,u=new L,d=new Ot,f=new Ot,p=new Ot,m=new L,h=new L;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new L,y=new L,b=new L,x=new L;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new hr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new L,i=new L,a=new L,o=new L,s=new L,c=new L,l=new L,u=new L;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)kr.fromBufferAttribute(e,t),kr.normalize(),e.setXYZ(t,kr.x,kr.y,kr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new hr(a,r,i)}if(this.index===null)return P(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},jr=new L,Mr=new L,Nr=new R,Pr=class{constructor(e=new L(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=jr.subVectors(n,t).cross(Mr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(jr),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Nr.getNormalMatrix(e),r=this.coplanarPoint(jr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Fr=0,Ir=class extends yt{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Fr++}),this.uuid=Ct(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new z(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=at,this.stencilZFail=at,this.stencilZPass=at,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){P(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?P(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new z().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Pr().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Ot().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ot().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Lr=new L,Rr=new L,zr=new L,Br=new L,Vr=class{constructor(e=new L,t=new L(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Lr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Lr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Lr.copy(this.origin).addScaledVector(this.direction,t),Lr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Rr.copy(e).add(t).multiplyScalar(.5),zr.copy(t).sub(e).normalize(),Br.copy(this.origin).sub(Rr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(zr),o=Br.dot(this.direction),s=-Br.dot(zr),c=Br.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Rr).addScaledVector(zr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Lr.subVectors(e.center,this.origin);let n=Lr.dot(this.direction),r=Lr.dot(Lr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Lr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,ee,k,te,ne,A;if(y>=b&&y>=x?(w=s,D=u,k=p,A=g,s>=0?(S=c,C=l,T=d,E=f,O=m,ee=h,te=_,ne=v):(S=l,C=c,T=f,E=d,O=h,ee=m,te=v,ne=_)):b>=x?(w=c,D=d,k=m,A=_,c>=0?(S=l,C=s,T=f,E=u,O=h,ee=p,te=v,ne=g):(S=s,C=l,T=u,E=f,O=p,ee=h,te=g,ne=v)):(w=l,D=f,k=h,A=v,l>=0?(S=s,C=c,T=u,E=d,O=p,ee=m,te=g,ne=_):(S=c,C=s,T=d,E=u,O=m,ee=p,te=_,ne=g)),w===0)return null;let re=S/w,ie=C/w,ae=1/w,oe=T-re*D,se=E-ie*D,ce=O-re*k,le=ee-ie*k,ue=te-re*A,de=ne-ie*A,fe=ue*le-de*ce,pe=oe*de-se*ue,me=ce*se-le*oe;if(r){if(fe<0||pe<0||me<0)return null}else if((fe<0||pe<0||me<0)&&(fe>0||pe>0||me>0))return null;let he=fe+pe+me;if(he===0)return null;let ge=ae*(fe*D+pe*k+me*A);return(he>0?ge<0:ge>0)?null:this.at(ge/he,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Hr=class extends Ir{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new z(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ln,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ur=new Qt,Wr=new Vr,Gr=new Sr,Kr=new L,qr=new L,Jr=new L,Yr=new L,Xr=new L,Zr=new L,Qr=new L,$r=new L,B=class extends En{constructor(e=new Ar,t=new Hr){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Zr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Xr.fromBufferAttribute(s,e),a?Zr.addScaledVector(Xr,r):Zr.addScaledVector(Xr.sub(t),r))}t.add(Zr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Gr.copy(n.boundingSphere),Gr.applyMatrix4(i),Wr.copy(e.ray).recast(e.near),!(Gr.containsPoint(Wr.origin)===!1&&(Wr.intersectSphere(Gr,Kr)===null||Wr.origin.distanceToSquared(Kr)>(e.far-e.near)**2))&&(Ur.copy(i).invert(),Wr.copy(e.ray).applyMatrix4(Ur),(n.boundingBox===null||Wr.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Wr)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=ti(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=ti(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=ti(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=ti(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ei(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;$r.copy(s),$r.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo($r);return l<n.near||l>n.far?null:{distance:l,point:$r.clone(),object:e}}function ti(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,qr),e.getVertexPosition(c,Jr),e.getVertexPosition(l,Yr);let u=ei(e,t,n,r,qr,Jr,Yr,Qr);if(u){let e=new L;Xn.getBarycoord(Qr,qr,Jr,Yr,e),i&&(u.uv=Xn.getInterpolatedAttribute(i,s,c,l,e,new Ot)),a&&(u.uv1=Xn.getInterpolatedAttribute(a,s,c,l,e,new Ot)),o&&(u.normal=Xn.getInterpolatedAttribute(o,s,c,l,e,new L),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new L,materialIndex:0};Xn.getNormal(qr,Jr,Yr,t.normal),u.face=t,u.barycoord=e}return u}var ni=class extends Kt{constructor(e=null,t=1,n=1,r,i,a,o,s,c=g,l=g,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ri=class extends hr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ii=new Qt,ai=new Qt,oi=[],si=new Zn,ci=new Qt,li=new B,ui=new Sr,di=class extends B{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ri(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,ci)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Zn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ii),si.copy(e.boundingBox).applyMatrix4(ii),this.boundingBox.union(si)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Sr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ii),ui.copy(e.boundingSphere).applyMatrix4(ii),this.boundingSphere.union(ui)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(li.geometry=this.geometry,li.material=this.material,li.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ui.copy(this.boundingSphere),ui.applyMatrix4(n),e.ray.intersectsSphere(ui)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,ii),ai.multiplyMatrices(n,ii),li.matrixWorld=ai,li.raycast(e,oi);for(let e=0,n=oi.length;e<n;e++){let n=oi[e];n.instanceId=i,n.object=this,t.push(n)}oi.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ri(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ni(new Float32Array(r*this.count),r,this.count,le,O));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},fi=new Sr,pi=new Ot(.5,.5),mi=new L,hi=class{constructor(e=new Pr,t=new Pr,n=new Pr,r=new Pr,i=new Pr,a=new Pr){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ct,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),fi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),fi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(fi)}intersectsSprite(e){return fi.center.set(0,0,0),fi.radius=.7071067811865476+pi.distanceTo(e.center),fi.applyMatrix4(e.matrixWorld),this.intersectsSphere(fi)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(mi.x=r.normal.x>0?e.max.x:e.min.x,mi.y=r.normal.y>0?e.max.y:e.min.y,mi.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(mi)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},gi=class extends Ir{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new z(16777215),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},_i=new L,vi=new L,yi=new Qt,bi=new Vr,xi=new Sr,Si=new L,Ci=new L,wi=class extends En{constructor(e=new Ar,t=new gi){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)_i.fromBufferAttribute(t,e-1),vi.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=_i.distanceTo(vi);e.setAttribute(`lineDistance`,new vr(n,1))}else P(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xi.copy(n.boundingSphere),xi.applyMatrix4(r),xi.radius+=i,e.ray.intersectsSphere(xi)===!1)return;yi.copy(r).invert(),bi.copy(e.ray).applyMatrix4(yi);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Ti(this,e,bi,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Ti(this,e,bi,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Ti(this,e,bi,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Ti(this,e,bi,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ti(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(_i.fromBufferAttribute(s,i),vi.fromBufferAttribute(s,a),n.distanceSqToSegment(_i,vi,Si,Ci)>r)return;Si.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Si);if(!(c<t.near||c>t.far))return{distance:c,point:Ci.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Ei=new L,Di=new L,Oi=class extends wi{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Ei.fromBufferAttribute(t,e),Di.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Ei.distanceTo(Di);e.setAttribute(`lineDistance`,new vr(n,1))}else P(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},ki=class extends Ir{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new z(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Ai=new Qt,ji=new Vr,Mi=new Sr,Ni=new L,Pi=class extends En{constructor(e=new Ar,t=new ki){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Mi.copy(n.boundingSphere),Mi.applyMatrix4(r),Mi.radius+=i,e.ray.intersectsSphere(Mi)===!1)return;Ai.copy(r).invert(),ji.copy(e.ray).applyMatrix4(Ai);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Ni.fromBufferAttribute(l,n),Fi(Ni,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Ni.fromBufferAttribute(l,a),Fi(Ni,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Fi(e,t,n,r,i,a,o){let s=ji.distanceSqToPoint(e);if(s<n){let n=new L;ji.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Ii=class extends Kt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Li=class extends Kt{constructor(e,t,n=D,r,i,a,o=g,s=g,c,l=se,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ht(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ri=class extends Li{constructor(e,t=D,n=301,r,i,a=g,o=g,s,c=se){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},zi=class extends Kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Bi=class e extends Ar{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new vr(c,3)),this.setAttribute(`normal`,new vr(l,3)),this.setAttribute(`uv`,new vr(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new L;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Vi=class e extends Ar{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new vr(u,3)),this.setAttribute(`normal`,new vr(d,3)),this.setAttribute(`uv`,new vr(f,2));function _(){let a=new L,_=new L,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new Ot,m=new L,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Hi=class e extends Vi{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ui=class e extends Ar{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new vr(i,3)),this.setAttribute(`normal`,new vr(i.slice(),3)),this.setAttribute(`uv`,new vr(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new L,r=new L,i=new L;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new L;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new L;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new L,t=new L,n=new L,r=new L,o=new Ot,s=new Ot,c=new Ot;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Wi=new L,Gi=new L,Ki=new L,qi=new Xn,Ji=class extends Ar{constructor(e=null,t=1){if(super(),this.type=`EdgesGeometry`,this.parameters={geometry:e,thresholdAngle:t},e!==null){let n=1e4,r=Math.cos(xt*t),i=e.getIndex(),a=e.getAttribute(`position`),o=i?i.count:a.count,s=[0,0,0],c=[`a`,`b`,`c`],l=[,,,],u={},d=[];for(let e=0;e<o;e+=3){i?(s[0]=i.getX(e),s[1]=i.getX(e+1),s[2]=i.getX(e+2)):(s[0]=e,s[1]=e+1,s[2]=e+2);let{a:t,b:o,c:f}=qi;if(t.fromBufferAttribute(a,s[0]),o.fromBufferAttribute(a,s[1]),f.fromBufferAttribute(a,s[2]),qi.getNormal(Ki),l[0]=`${Math.round(t.x*n)},${Math.round(t.y*n)},${Math.round(t.z*n)}`,l[1]=`${Math.round(o.x*n)},${Math.round(o.y*n)},${Math.round(o.z*n)}`,l[2]=`${Math.round(f.x*n)},${Math.round(f.y*n)},${Math.round(f.z*n)}`,l[0]!==l[1]&&l[1]!==l[2]&&l[2]!==l[0])for(let e=0;e<3;e++){let t=(e+1)%3,n=l[e],i=l[t],a=qi[c[e]],o=qi[c[t]],f=`${n}_${i}`,p=`${i}_${n}`;p in u&&u[p]?(Ki.dot(u[p].normal)<=r&&(d.push(a.x,a.y,a.z),d.push(o.x,o.y,o.z)),u[p]=null):f in u||(u[f]={index0:s[e],index1:s[t],normal:Ki.clone()})}}for(let e in u)if(u[e]){let{index0:t,index1:n}=u[e];Wi.fromBufferAttribute(a,t),Gi.fromBufferAttribute(a,n),d.push(Wi.x,Wi.y,Wi.z),d.push(Gi.x,Gi.y,Gi.z)}this.setAttribute(`position`,new vr(d,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},Yi=class e extends Ui{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Xi=class e extends Ar{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new vr(p,3)),this.setAttribute(`normal`,new vr(m,3)),this.setAttribute(`uv`,new vr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Zi=class e extends Ar{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new L,d=new L,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new vr(p,3)),this.setAttribute(`normal`,new vr(m,3)),this.setAttribute(`uv`,new vr(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Qi=class e extends Ar{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new L,f=new L,p=new L;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new vr(c,3)),this.setAttribute(`normal`,new vr(l,3)),this.setAttribute(`uv`,new vr(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function $i(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(ta(i))i.isRenderTargetTexture?(P(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(ta(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ea(e){let t={};for(let n=0;n<e.length;n++){let r=$i(e[n]);for(let e in r)t[e]=r[e]}return t}function ta(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function na(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function ra(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:It.workingColorSpace}var ia={clone:$i,merge:ea},aa=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,oa=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,sa=class extends Ir{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=aa,this.fragmentShader=oa,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=$i(e.uniforms),this.uniformsGroups=na(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new z().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Ot().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new L().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new qt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new R().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Qt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ca=class extends sa{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},la=class extends Ir{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new z(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new z(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ln,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ua=class extends Ir{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=et,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},da=class extends Ir{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function fa(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function pa(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ma=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ha=class extends ma{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ze,endingEnd:Ze}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Qe:i=e,o=2*t-n;break;case $e:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Qe:a=e,s=2*n-t;break;case $e:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ga=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},_a=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},va=class extends ma{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=xa(n,t,g,y,r);i[p]=ya(x,o,_,b,m)}return i}};function ya(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function ba(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function xa(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ya(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=ba(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Sa=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=fa(t,this.TimeBufferType),this.values=fa(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:fa(e.times,Array),values:fa(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),pa(e.settings)&&(n.settings={inTangents:fa(e.settings.inTangents,Array),outTangents:fa(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new _a(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ga(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ha(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new va(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case qe:t=this.InterpolantFactoryMethodDiscrete;break;case Je:t=this.InterpolantFactoryMethodLinear;break;case Ye:t=this.InterpolantFactoryMethodSmooth;break;case Xe:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return P(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return qe;case this.InterpolantFactoryMethodLinear:return Je;case this.InterpolantFactoryMethodSmooth:return Ye;case this.InterpolantFactoryMethodBezier:return Xe}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;pa(this.settings)&&(Ca(this.settings.inTangents,e),Ca(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(F(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(F(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){F(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){F(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ut(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){F(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ye,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,pa(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function Ca(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Sa.prototype.ValueTypeName=``,Sa.prototype.TimeBufferType=Float32Array,Sa.prototype.ValueBufferType=Float32Array,Sa.prototype.DefaultInterpolation=Je;var wa=class extends Sa{constructor(e,t,n){super(e,t,n)}};wa.prototype.ValueTypeName=`bool`,wa.prototype.ValueBufferType=Array,wa.prototype.DefaultInterpolation=qe,wa.prototype.InterpolantFactoryMethodLinear=void 0,wa.prototype.InterpolantFactoryMethodSmooth=void 0;var Ta=class extends Sa{constructor(e,t,n,r){super(e,t,n,r)}};Ta.prototype.ValueTypeName=`color`;var Ea=class extends Sa{constructor(e,t,n,r){super(e,t,n,r)}};Ea.prototype.ValueTypeName=`number`;var Da=class extends ma{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)kt.slerpFlat(i,0,a,c-o,a,c,s);return i}},Oa=class extends Sa{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Da(this.times,this.values,this.getValueSize(),e)}};Oa.prototype.ValueTypeName=`quaternion`,Oa.prototype.InterpolantFactoryMethodSmooth=void 0;var ka=class extends Sa{constructor(e,t,n){super(e,t,n)}};ka.prototype.ValueTypeName=`string`,ka.prototype.ValueBufferType=Array,ka.prototype.DefaultInterpolation=qe,ka.prototype.InterpolantFactoryMethodLinear=void 0,ka.prototype.InterpolantFactoryMethodSmooth=void 0;var Aa=class extends Sa{constructor(e,t,n,r){super(e,t,n,r)}};Aa.prototype.ValueTypeName=`vector`;var ja=class extends En{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new z(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ma=class extends ja{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(En.DEFAULT_UP),this.updateMatrix(),this.groundColor=new z(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Na=new Qt,Pa=new L,Fa=new L,Ia=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ot(512,512),this.mapType=S,this.map=null,this.mapPass=null,this.matrix=new Qt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new hi,this._frameExtents=new Ot(1,1),this._viewportCount=1,this._viewports=[new qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Pa.setFromMatrixPosition(e.matrixWorld),t.position.copy(Pa),Fa.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Fa),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Na.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Na,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Na)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},La=new L,Ra=new kt,za=new L,Ba=class extends En{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Qt,this.projectionMatrix=new Qt,this.projectionMatrixInverse=new Qt,this.coordinateSystem=ct,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(La,Ra,za),za.x===1&&za.y===1&&za.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(La,Ra,za.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(La,Ra,za),za.x===1&&za.y===1&&za.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(La,Ra,za.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Va=new L,Ha=new Ot,Ua=new Ot,Wa=class extends Ba{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=St*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xt*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return St*2*Math.atan(Math.tan(xt*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Va.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Va.x,Va.y).multiplyScalar(-e/Va.z),Va.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Va.x,Va.y).multiplyScalar(-e/Va.z)}getViewSize(e,t){return this.getViewBounds(e,Ha,Ua),t.subVectors(Ua,Ha)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xt*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ga=class extends Ba{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ka=class extends Ia{constructor(){super(new Ga(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},qa=class extends ja{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(En.DEFAULT_UP),this.updateMatrix(),this.target=new En,this.shadow=new Ka}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Ja=-90,Ya=1,Xa=class extends En{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Wa(Ja,Ya,e,t);r.layers=this.layers,this.add(r);let i=new Wa(Ja,Ya,e,t);i.layers=this.layers,this.add(i);let a=new Wa(Ja,Ya,e,t);a.layers=this.layers,this.add(a);let o=new Wa(Ja,Ya,e,t);o.layers=this.layers,this.add(o);let s=new Wa(Ja,Ya,e,t);s.layers=this.layers,this.add(s);let c=new Wa(Ja,Ya,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Za=class extends Wa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Qa=`\\[\\]\\.:\\/`,$a=RegExp(`[\\[\\]\\.:\\/]`,`g`),eo=`[^\\[\\]\\.:\\/]`,to=`[^`+Qa.replace(`\\.`,``)+`]`,no=`((?:WC+[\\/:])*)`.replace(`WC`,eo),ro=`(WCOD+)?`.replace(`WCOD`,to),io=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,eo),ao=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,eo),oo=RegExp(`^`+no+ro+io+ao+`$`),so=[`material`,`materials`,`bones`,`map`],co=class{constructor(e,t,n){let r=n||lo.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},lo=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace($a,``)}static parseTrackName(e){let t=oo.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);so.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){P(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){F(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){F(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){F(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){F(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){F(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){F(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){F(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;F(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){F(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){F(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};lo.Composite=co,lo.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},lo.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},lo.prototype.GetterByBindingType=[lo.prototype._getValue_direct,lo.prototype._getValue_array,lo.prototype._getValue_arrayElement,lo.prototype._getValue_toArray],lo.prototype.SetterByBindingTypeAndVersioning=[[lo.prototype._setValue_direct,lo.prototype._setValue_direct_setNeedsUpdate,lo.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[lo.prototype._setValue_array,lo.prototype._setValue_array_setNeedsUpdate,lo.prototype._setValue_array_setMatrixWorldNeedsUpdate],[lo.prototype._setValue_arrayElement,lo.prototype._setValue_arrayElement_setNeedsUpdate,lo.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[lo.prototype._setValue_fromArray,lo.prototype._setValue_fromArray_setNeedsUpdate,lo.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var uo=new Qt,fo=class{constructor(e,t,n=0,r=1/0){this.ray=new Vr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new un,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):F(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return uo.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(uo),this}intersectObject(e,t=!0,n=[]){return mo(e,this,n,t),n.sort(po),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)mo(e[r],this,n,t);return n.sort(po),n}};function po(e,t){return e.distance-t.distance}function mo(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)mo(r[e],t,n,!0)}}(class e{static{e.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});var ho=class extends Oi{constructor(e=10,t=10,n=4473924,r=8947848){n=new z(n),r=new z(r);let i=t/2,a=e/t,o=e/2,s=[],c=[];for(let e=0,l=0,u=-o;e<=t;e++,u+=a){s.push(-o,0,u,o,0,u),s.push(u,0,-o,u,0,o);let t=e===i?n:r;t.toArray(c,l),l+=3,t.toArray(c,l),l+=3,t.toArray(c,l),l+=3,t.toArray(c,l),l+=3}let l=new Ar;l.setAttribute(`position`,new vr(s,3)),l.setAttribute(`color`,new vr(c,3));let u=new gi({vertexColors:!0,toneMapped:!1});super(l,u),this.type=`GridHelper`}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function go(e,t,n,r){let i=_o(r);switch(n){case ie:return e*t;case le:return e*t/i.components*i.byteLength;case ue:return e*t/i.components*i.byteLength;case de:return e*t*2/i.components*i.byteLength;case fe:return e*t*2/i.components*i.byteLength;case ae:return e*t*3/i.components*i.byteLength;case oe:return e*t*4/i.components*i.byteLength;case pe:return e*t*4/i.components*i.byteLength;case me:case he:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ge:case _e:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ye:case xe:return Math.max(e,16)*Math.max(t,8)/4;case ve:case be:return Math.max(e,8)*Math.max(t,8)/2;case Se:case Ce:case Te:case Ee:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case we:case De:case Oe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ke:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Ae:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case je:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case Me:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case Ne:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case Pe:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case Fe:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ie:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Le:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case j:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Re:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case ze:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Be:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case M:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ve:case N:case He:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Ue:case We:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Ge:case Ke:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function _o(e){switch(e){case S:case C:return{byteLength:1,components:1};case T:case w:case ee:return{byteLength:2,components:1};case k:case te:return{byteLength:2,components:4};case D:case E:case O:return{byteLength:4,components:1};case A:case re:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?P(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function vo(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function yo(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var bo={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureCubeUV( envMap, envMapRotation * retroVec, roughness );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_CUBE_UV
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},V={common:{diffuse:{value:new z(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new R},alphaMap:{value:null},alphaMapTransform:{value:new R},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new R}},envmap:{envMap:{value:null},envMapRotation:{value:new R},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new R}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new R}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new R},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new R},normalScale:{value:new Ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new R},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new R}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new R}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new R}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new z(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new L},probesMax:{value:new L},probesResolution:{value:new L}},points:{diffuse:{value:new z(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new R},alphaTest:{value:0},uvTransform:{value:new R}},sprite:{diffuse:{value:new z(16777215)},opacity:{value:1},center:{value:new Ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new R},alphaMap:{value:null},alphaMapTransform:{value:new R},alphaTest:{value:0}}},xo={basic:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.fog]),vertexShader:bo.meshbasic_vert,fragmentShader:bo.meshbasic_frag},lambert:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new z(0)},envMapIntensity:{value:1}}]),vertexShader:bo.meshlambert_vert,fragmentShader:bo.meshlambert_frag},phong:{uniforms:ea([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new z(0)},specular:{value:new z(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:bo.meshphong_vert,fragmentShader:bo.meshphong_frag},standard:{uniforms:ea([V.common,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.roughnessmap,V.metalnessmap,V.fog,V.lights,{emissive:{value:new z(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:bo.meshphysical_vert,fragmentShader:bo.meshphysical_frag},toon:{uniforms:ea([V.common,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.gradientmap,V.fog,V.lights,{emissive:{value:new z(0)}}]),vertexShader:bo.meshtoon_vert,fragmentShader:bo.meshtoon_frag},matcap:{uniforms:ea([V.common,V.bumpmap,V.normalmap,V.displacementmap,V.fog,{matcap:{value:null}}]),vertexShader:bo.meshmatcap_vert,fragmentShader:bo.meshmatcap_frag},points:{uniforms:ea([V.points,V.fog]),vertexShader:bo.points_vert,fragmentShader:bo.points_frag},dashed:{uniforms:ea([V.common,V.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:bo.linedashed_vert,fragmentShader:bo.linedashed_frag},depth:{uniforms:ea([V.common,V.displacementmap]),vertexShader:bo.depth_vert,fragmentShader:bo.depth_frag},normal:{uniforms:ea([V.common,V.bumpmap,V.normalmap,V.displacementmap,{opacity:{value:1}}]),vertexShader:bo.meshnormal_vert,fragmentShader:bo.meshnormal_frag},sprite:{uniforms:ea([V.sprite,V.fog]),vertexShader:bo.sprite_vert,fragmentShader:bo.sprite_frag},background:{uniforms:{uvTransform:{value:new R},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:bo.background_vert,fragmentShader:bo.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new R}},vertexShader:bo.backgroundCube_vert,fragmentShader:bo.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:bo.cube_vert,fragmentShader:bo.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:bo.equirect_vert,fragmentShader:bo.equirect_frag},distance:{uniforms:ea([V.common,V.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:bo.distance_vert,fragmentShader:bo.distance_frag},shadow:{uniforms:ea([V.lights,V.fog,{color:{value:new z(0)},opacity:{value:1}}]),vertexShader:bo.shadow_vert,fragmentShader:bo.shadow_frag}};xo.physical={uniforms:ea([xo.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new R},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new R},clearcoatNormalScale:{value:new Ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new R},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new R},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new R},sheen:{value:0},sheenColor:{value:new z(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new R},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new R},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new R},transmissionSamplerSize:{value:new Ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new R},attenuationDistance:{value:0},attenuationColor:{value:new z(0)},specularColor:{value:new z(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new R},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new R},anisotropyVector:{value:new Ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new R}}]),vertexShader:bo.meshphysical_vert,fragmentShader:bo.meshphysical_frag};var So={r:0,b:0,g:0},Co=new Qt,wo=new R;wo.set(-1,0,0,0,1,0,0,0,1);function To(e,t,n,r,i,a){let o=new z(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new B(new Bi(1,1,1),new sa({name:`BackgroundCubeMaterial`,uniforms:$i(xo.backgroundCube.uniforms),vertexShader:xo.backgroundCube.vertexShader,fragmentShader:xo.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Co.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(wo),l.material.toneMapped=It.getTransfer(i.colorSpace)!==it,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new B(new Xi(2,2),new sa({name:`BackgroundMaterial`,uniforms:$i(xo.background.uniforms),vertexShader:xo.background.vertexShader,fragmentShader:xo.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=It.getTransfer(i.colorSpace)!==it,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(So,ra(e)),n.buffers.color.setClear(So.r,So.g,So.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function Eo(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Do(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Oo(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(P(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&P(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function ko(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Pr,s=new R,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ao=4,jo=6,Mo=20,No=256,Po=new Ga,Fo=new z,Io=null,Lo=0,Ro=0,zo=!1,Bo=new L,Vo=new L,Ho=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Bo}=i;Io=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),zo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Yo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Io,Lo,Ro),this._renderer.xr.enabled=zo,e.scissorTest=!1,Go(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Io=this._renderer.getRenderTarget(),Lo=this._renderer.getActiveCubeFace(),Ro=this._renderer.getActiveMipmapLevel(),zo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:y,minFilter:y,generateMipmaps:!1,type:ee,format:oe,colorSpace:nt,depthBuffer:!1},r=Wo(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Wo(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Uo(r)),this._blurMaterial=qo(r,e,t),this._ggxMaterial=Ko(r,e,t)}return r}_compileMaterial(e){let t=new B(new Ar,e);this._renderer.compile(t,Po)}_sceneToCubeUV(e,t,n,r,i){let a=new Wa(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(Fo),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new B(new Bi,new Hr({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(Fo),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Go(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Yo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Jo());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Go(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Po)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-Ao?n-d+Ao:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Go(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,Po),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Go(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,Po)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];Go(t,3*l*(r>this._lodMax-Ao?r-this._lodMax+Ao:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,Po)}};function Uo(e){let t=[],n=[],r=e,i=e-Ao+1+jo;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?Vo.set(1,r,n):e===1?Vo.set(-n,1,-r):e===2?Vo.set(-n,r,1):e===3?Vo.set(-1,r,-n):e===4?Vo.set(-n,-1,r):Vo.set(n,r,-1),Vo.toArray(l,(e*6+t)*3)}}let u=new Ar;u.setAttribute(`position`,new hr(c,3)),u.setAttribute(`outputDirection`,new hr(l,3)),n.push(new B(u,null)),r>Ao&&r--}return{lodMeshes:n,sizeLods:t}}function Wo(e,t,n){let r=new Yt(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Go(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Ko(e,t,n){return new sa({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:No,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Xo(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function qo(e,t,n){return new sa({name:`SphericalGaussianBlur`,defines:{SAMPLES:Mo,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Xo(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float sigma;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359
			#define GOLDEN_ANGLE 2.39996322973

			void main() {

				if ( sigma == 0.0 ) {

					gl_FragColor = vec4( bilinearCubeUV( envMap, vOutputDirection, mipInt ), 1.0 );
					return;

				}

				vec3 outputDirection = normalize( vOutputDirection );

				vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, outputDirection ) );
				vec3 bitangent = cross( outputDirection, tangent );

				// Truncate the kernel at three standard deviations or at the antipode.
				float thetaMax = min( 3.0 * sigma, PI );
				float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

				vec3 accumColor = vec3( 0.0 );
				float accumWeight = 0.0;

				for ( int i = 0; i < SAMPLES; i ++ ) {

					// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
					float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
					float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
					float phi = float( i ) * GOLDEN_ANGLE;

					vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
					vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

					// Correct the planar sample density to solid angle.
					float weight = sin( theta ) / theta;

					accumColor += weight * bilinearCubeUV( envMap, sampleDirection, mipInt );
					accumWeight += weight;

				}

				gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Jo(){return new sa({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Xo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Yo(){return new sa({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xo(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Xo(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Zo=class extends Yt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Ii(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Bi(5,5,5),i=new sa({name:`CubemapFromEquirect`,uniforms:$i(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new B(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=y),new Xa(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function Qo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Zo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Ho(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Ho(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function $o(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&gt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function es(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?_r:gr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function ts(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function ns(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:F(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function rs(e,t,n){let r=new WeakMap,i=new qt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Xt(h,p,m,u);g.type=O,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new Ot(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function is(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var as={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function os(e,t,n,r,i,a){let o=new Yt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new Ar;l.setAttribute(`position`,new vr([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new vr([0,2,0,0,2,0],2));let u=new ca({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new B(l,u),f=new Ga(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,v=[],y=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<v.length;n++){let r=v[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){v=e,y=v.length>0&&v[0].isRenderPass===!0;let t=o.width,n=o.height;v.length>0&&s===null&&(s=new Yt(t,n,{type:ee,depthBuffer:!1,stencilBuffer:!1}),c=new Yt(t,n,{type:ee,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<v.length;e++){let r=v[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&v.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return y===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return y},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<v.length;i++){let a=v[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},It.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=as[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var ss=new Kt,cs=new Li(1,1),ls=new Xt,us=new Zt,ds=new Ii,fs=[],ps=[],ms=new Float32Array(16),hs=new Float32Array(9),gs=new Float32Array(4);function _s(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=fs[i];if(a===void 0&&(a=new Float32Array(i),fs[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function vs(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ys(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function bs(e,t){let n=ps[t];n===void 0&&(n=new Int32Array(t),ps[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function xs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Ss(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vs(n,t))return;e.uniform2fv(this.addr,t),ys(n,t)}}function Cs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(vs(n,t))return;e.uniform3fv(this.addr,t),ys(n,t)}}function ws(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vs(n,t))return;e.uniform4fv(this.addr,t),ys(n,t)}}function Ts(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vs(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ys(n,t)}else{if(vs(n,r))return;gs.set(r),e.uniformMatrix2fv(this.addr,!1,gs),ys(n,r)}}function Es(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vs(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ys(n,t)}else{if(vs(n,r))return;hs.set(r),e.uniformMatrix3fv(this.addr,!1,hs),ys(n,r)}}function Ds(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(vs(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ys(n,t)}else{if(vs(n,r))return;ms.set(r),e.uniformMatrix4fv(this.addr,!1,ms),ys(n,r)}}function Os(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ks(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vs(n,t))return;e.uniform2iv(this.addr,t),ys(n,t)}}function As(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(vs(n,t))return;e.uniform3iv(this.addr,t),ys(n,t)}}function js(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vs(n,t))return;e.uniform4iv(this.addr,t),ys(n,t)}}function Ms(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Ns(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(vs(n,t))return;e.uniform2uiv(this.addr,t),ys(n,t)}}function Ps(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(vs(n,t))return;e.uniform3uiv(this.addr,t),ys(n,t)}}function Fs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(vs(n,t))return;e.uniform4uiv(this.addr,t),ys(n,t)}}function Is(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(cs.compareFunction=n.isReversedDepthBuffer()?518:515,a=cs):a=ss,n.setTexture2D(t||a,i)}function Ls(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||us,i)}function Rs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ds,i)}function zs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ls,i)}function Bs(e){switch(e){case 5126:return xs;case 35664:return Ss;case 35665:return Cs;case 35666:return ws;case 35674:return Ts;case 35675:return Es;case 35676:return Ds;case 5124:case 35670:return Os;case 35667:case 35671:return ks;case 35668:case 35672:return As;case 35669:case 35673:return js;case 5125:return Ms;case 36294:return Ns;case 36295:return Ps;case 36296:return Fs;case 35678:case 36198:case 36298:case 36306:case 35682:return Is;case 35679:case 36299:case 36307:return Ls;case 35680:case 36300:case 36308:case 36293:return Rs;case 36289:case 36303:case 36311:case 36292:return zs}}function Vs(e,t){e.uniform1fv(this.addr,t)}function Hs(e,t){let n=_s(t,this.size,2);e.uniform2fv(this.addr,n)}function Us(e,t){let n=_s(t,this.size,3);e.uniform3fv(this.addr,n)}function Ws(e,t){let n=_s(t,this.size,4);e.uniform4fv(this.addr,n)}function Gs(e,t){let n=_s(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ks(e,t){let n=_s(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function qs(e,t){let n=_s(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Js(e,t){e.uniform1iv(this.addr,t)}function Ys(e,t){e.uniform2iv(this.addr,t)}function Xs(e,t){e.uniform3iv(this.addr,t)}function Zs(e,t){e.uniform4iv(this.addr,t)}function Qs(e,t){e.uniform1uiv(this.addr,t)}function $s(e,t){e.uniform2uiv(this.addr,t)}function ec(e,t){e.uniform3uiv(this.addr,t)}function tc(e,t){e.uniform4uiv(this.addr,t)}function nc(e,t,n){let r=this.cache,i=t.length,a=bs(n,i);vs(r,a)||(e.uniform1iv(this.addr,a),ys(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?cs:ss;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function rc(e,t,n){let r=this.cache,i=t.length,a=bs(n,i);vs(r,a)||(e.uniform1iv(this.addr,a),ys(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||us,a[e])}function ic(e,t,n){let r=this.cache,i=t.length,a=bs(n,i);vs(r,a)||(e.uniform1iv(this.addr,a),ys(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ds,a[e])}function ac(e,t,n){let r=this.cache,i=t.length,a=bs(n,i);vs(r,a)||(e.uniform1iv(this.addr,a),ys(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ls,a[e])}function oc(e){switch(e){case 5126:return Vs;case 35664:return Hs;case 35665:return Us;case 35666:return Ws;case 35674:return Gs;case 35675:return Ks;case 35676:return qs;case 5124:case 35670:return Js;case 35667:case 35671:return Ys;case 35668:case 35672:return Xs;case 35669:case 35673:return Zs;case 5125:return Qs;case 36294:return $s;case 36295:return ec;case 36296:return tc;case 35678:case 36198:case 36298:case 36306:case 35682:return nc;case 35679:case 36299:case 36307:return rc;case 35680:case 36300:case 36308:case 36293:return ic;case 36289:case 36303:case 36311:case 36292:return ac}}var sc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Bs(t.type)}},cc=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=oc(t.type)}},lc=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},uc=/(\w+)(\])?(\[|\.)?/g;function dc(e,t){e.seq.push(t),e.map[t.id]=t}function fc(e,t,n){let r=e.name,i=r.length;for(uc.lastIndex=0;;){let a=uc.exec(r),o=uc.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){dc(n,l===void 0?new sc(s,e,t):new cc(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new lc(s),dc(n,e)),n=e}}}var pc=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);fc(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function mc(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var hc=37297,gc=0;function _c(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var vc=new R;function yc(e){It._getMatrix(vc,It.workingColorSpace,e);let t=`mat3( ${vc.elements.map(e=>e.toFixed(4))} )`;switch(It.getTransfer(e)){case rt:return[t,`LinearTransferOETF`];case it:return[t,`sRGBTransferOETF`];default:return P(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function bc(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+_c(e.getShaderSource(t),r)}return i}function xc(e,t){let n=yc(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var Sc={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Cc(e,t){let n=Sc[t];return n===void 0?(P(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var wc=new L;function Tc(){return It.getLuminanceCoefficients(wc),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${wc.x.toFixed(4)}, ${wc.y.toFixed(4)}, ${wc.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Ec(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(kc).join(`
`)}function Dc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Oc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function kc(e){return e!==``}function Ac(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function jc(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mc=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nc(e){return e.replace(Mc,Fc)}var Pc=new Map;function Fc(e,t){let n=bo[t];if(n===void 0){let e=Pc.get(t);if(e!==void 0)n=bo[e],P(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Nc(n)}var Ic=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Lc(e){return e.replace(Ic,Rc)}function Rc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function zc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Bc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Vc(e){return Bc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Hc={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Uc(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Hc[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var Wc={302:`ENVMAP_MODE_REFRACTION`};function Gc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Wc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Kc={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function qc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Kc[e.combine]||`ENVMAP_BLENDING_NONE`}function Jc(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Yc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Vc(n),l=Uc(n),u=Gc(n),d=qc(n),f=Jc(n),p=Ec(n),m=Dc(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(kc).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(kc).join(`
`),_.length>0&&(_+=`
`)):(g=[zc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(kc).join(`
`),_=[zc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:bo.tonemapping_pars_fragment,n.toneMapping===0?``:Cc(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,bo.colorspace_pars_fragment,xc(`linearToOutputTexel`,n.outputColorSpace),Tc(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(kc).join(`
`)),o=Nc(o),o=Ac(o,n),o=jc(o,n),s=Nc(s),s=Ac(s,n),s=jc(s,n),o=Lc(o),s=Lc(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=mc(i,i.VERTEX_SHADER,y),S=mc(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=bc(i,x,`vertex`),n=bc(i,S,`fragment`);F(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):P(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new pc(i,h),T=Oc(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,hc)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=gc++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Xc=0,Zc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Qc(e),t.set(e,n)),n}},Qc=class{constructor(e){this.id=Xc++,this.code=e,this.usedTimes=0}};function $c(e){return e===1030||e===37490||e===36285}function el(e,t,n,r,i,a){let o=new un,s=new Zc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&P(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,ee,k;if(C){let e=xo[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),ee=e.id,k=t.id}let te=e.getRenderTarget(),ne=e.state.buffers.depth.getReversed(),A=h.isInstancedMesh===!0,re=h.isBatchedMesh===!0,ie=!!i.map,ae=!!i.matcap,oe=!!x,se=!!i.aoMap,ce=!!i.lightMap,le=!!i.bumpMap&&i.wireframe===!1,ue=!!i.normalMap,de=!!i.displacementMap,fe=!!i.emissiveMap,pe=!!i.metalnessMap,me=!!i.roughnessMap,he=i.anisotropy>0,ge=i.clearcoat>0,_e=i.dispersion>0,ve=i.retroreflectivity>0,ye=i.iridescence>0,be=i.sheen>0,xe=i.transmission>0,Se=he&&!!i.anisotropyMap,Ce=ge&&!!i.clearcoatMap,we=ge&&!!i.clearcoatNormalMap,Te=ge&&!!i.clearcoatRoughnessMap,Ee=ye&&!!i.iridescenceMap,De=ye&&!!i.iridescenceThicknessMap,Oe=be&&!!i.sheenColorMap,ke=be&&!!i.sheenRoughnessMap,Ae=!!i.specularMap,je=!!i.specularColorMap,Me=!!i.specularIntensityMap,Ne=xe&&!!i.transmissionMap,Pe=xe&&!!i.thicknessMap,Fe=!!i.gradientMap,Ie=!!i.alphaMap,Le=i.alphaTest>0,j=!!i.alphaHash,Re=!!i.extensions,ze=0;i.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(ze=e.toneMapping);let Be={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:ee,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:re,batchingColor:re&&h._colorsTexture!==null,instancing:A,instancingColor:A&&h.instanceColor!==null,instancingMorph:A&&h.morphTexture!==null,outputColorSpace:te===null?e.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:It.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ie,matcap:ae,envMap:oe,envMapMode:oe&&x.mapping,envMapCubeUVHeight:S,aoMap:se,lightMap:ce,bumpMap:le,normalMap:ue,displacementMap:de,emissiveMap:fe,normalMapObjectSpace:ue&&i.normalMapType===1,normalMapTangentSpace:ue&&i.normalMapType===0,packedNormalMap:ue&&i.normalMapType===0&&$c(i.normalMap.format),metalnessMap:pe,roughnessMap:me,anisotropy:he,anisotropyMap:Se,clearcoat:ge,clearcoatMap:Ce,clearcoatNormalMap:we,clearcoatRoughnessMap:Te,dispersion:_e,retroreflection:ve,iridescence:ye,iridescenceMap:Ee,iridescenceThicknessMap:De,sheen:be,sheenColorMap:Oe,sheenRoughnessMap:ke,specularMap:Ae,specularColorMap:je,specularIntensityMap:Me,transmission:xe,transmissionMap:Ne,thicknessMap:Pe,gradientMap:Fe,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ie,alphaTest:Le,alphaHash:j,combine:i.combine,mapUv:ie&&m(i.map.channel),aoMapUv:se&&m(i.aoMap.channel),lightMapUv:ce&&m(i.lightMap.channel),bumpMapUv:le&&m(i.bumpMap.channel),normalMapUv:ue&&m(i.normalMap.channel),displacementMapUv:de&&m(i.displacementMap.channel),emissiveMapUv:fe&&m(i.emissiveMap.channel),metalnessMapUv:pe&&m(i.metalnessMap.channel),roughnessMapUv:me&&m(i.roughnessMap.channel),anisotropyMapUv:Se&&m(i.anisotropyMap.channel),clearcoatMapUv:Ce&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:we&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Te&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:Ee&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:De&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:Oe&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:ke&&m(i.sheenRoughnessMap.channel),specularMapUv:Ae&&m(i.specularMap.channel),specularColorMapUv:je&&m(i.specularColorMap.channel),specularIntensityMapUv:Me&&m(i.specularIntensityMap.channel),transmissionMapUv:Ne&&m(i.transmissionMap.channel),thicknessMapUv:Pe&&m(i.thicknessMap.channel),alphaMapUv:Ie&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ue||he),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(ie||Ie),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ue===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ne,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ze,decodeVideoTexture:ie&&i.map.isVideoTexture===!0&&It.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:fe&&i.emissiveMap.isVideoTexture===!0&&It.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Re&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Re&&i.extensions.multiDraw===!0||re)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Be.vertexUv1s=c.has(1),Be.vertexUv2s=c.has(2),Be.vertexUv3s=c.has(3),c.clear(),Be}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=xo[t];n=ia.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new Yc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function tl(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function nl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function rl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function il(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||nl),r.length>1&&r.sort(t||rl),i.length>1&&i.sort(t||rl)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function al(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new il,e.set(t,[i])):n>=r.length?(i=new il,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function ol(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new L,color:new z};break;case`SpotLight`:n={position:new L,direction:new L,color:new z,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new L,color:new z,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new L,skyColor:new z,groundColor:new z};break;case`RectAreaLight`:n={color:new z,position:new L,halfWidth:new L,halfHeight:new L}}return e[t.id]=n,n}}}function sl(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var cl=0;function ll(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ul(e){let t=new ol,n=sl(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new L);let i=new L,a=new Qt,o=new Qt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(ll);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=V.LTC_FLOAT_1,r.rectAreaLTC2=V.LTC_FLOAT_2):(r.rectAreaLTC1=V.LTC_HALF_1,r.rectAreaLTC2=V.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=cl++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function dl(e){let t=new ul(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function fl(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new dl(e),t.set(n,[a])):r>=i.length?(a=new dl(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var pl=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ml=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hl=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],gl=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],_l=new Qt,vl=new L,yl=new L;function bl(e,t,n){let r=new hi,i=new Ot,a=new Ot,o=new qt,s=new ua,c=new da,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new sa({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ot},radius:{value:4}},vertexShader:pl,fragmentShader:ml}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Ar;m.setAttribute(`position`,new hr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new B(m,f),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,s){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;this.type===2&&(P(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=v!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){P(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){P(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new Yt(i.x,i.y,{format:de,type:ee,minFilter:y,magFilter:y,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new Li(i.x,i.y,O),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=se,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=g,d.map.depthTexture.magFilter=g}else l.isPointLight?(d.map=new Zo(i.x),d.map.depthTexture=new Ri(i.x,D)):(d.map=new Yt(i.x,i.y),d.map.depthTexture=new Li(i.x,i.y,D)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=se,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=y,d.map.depthTexture.magFilter=y):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=g,d.map.depthTexture.magFilter=g);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let _=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);for(let t=0;t<_;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),vl.setFromMatrixPosition(l.matrixWorld),e.position.copy(vl),yl.copy(e.position),yl.add(hl[t]),e.up.copy(gl[t]),e.lookAt(yl),e.updateMatrixWorld(),n.makeTranslation(-vl.x,-vl.y,-vl.z),_l.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(_l,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),S(n,s,i,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&b(d,s),d.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(c,l,d)};function b(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new Yt(i.x,i.y,{format:de,type:ee}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function x(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,C)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function S(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=x(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=x(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)S(c[e],i,a,o,s)}function C(e){e.target.removeEventListener(`dispose`,C);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function xl(e,t){function n(){let t=!1,n=new qt,r=null,i=new qt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?pe(e.DEPTH_TEST):me(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=vt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?pe(e.STENCIL_TEST):me(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new z(0,0,0),T=0,E=!1,D=null,O=null,ee=null,k=null,te=null,ne=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,re=0,ie=e.getParameter(e.VERSION);ie.indexOf(`WebGL`)===-1?ie.indexOf(`OpenGL ES`)!==-1&&(re=parseFloat(/^OpenGL ES (\d)/.exec(ie)[1]),A=re>=2):(re=parseFloat(/^WebGL (\d)/.exec(ie)[1]),A=re>=1);let ae=null,oe={},se=e.getParameter(e.SCISSOR_BOX),ce=e.getParameter(e.VIEWPORT),le=new qt().fromArray(se),ue=new qt().fromArray(ce);function de(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let fe={};fe[e.TEXTURE_2D]=de(e.TEXTURE_2D,e.TEXTURE_2D,1),fe[e.TEXTURE_CUBE_MAP]=de(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[e.TEXTURE_2D_ARRAY]=de(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),fe[e.TEXTURE_3D]=de(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),pe(e.DEPTH_TEST),o.setFunc(3),Se(!1),Ce(1),pe(e.CULL_FACE),be(0);function pe(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function me(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function he(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function ge(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function _e(t){return h!==t&&(e.useProgram(t),h=t,!0)}let ve={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ve[103]=e.MIN,ve[104]=e.MAX;let ye={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function be(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(me(e.BLEND),g=!1);else if(g===!1&&(pe(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:F(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:F(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:F(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:F(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(ve[n],ve[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ye[r],ye[i],ye[o],ye[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function xe(t,n){t.side===2?me(e.CULL_FACE):pe(e.CULL_FACE);let r=t.side===1;n&&(r=!r),Se(r),t.blending===1&&t.transparent===!1?be(0):be(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),Te(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?pe(e.SAMPLE_ALPHA_TO_COVERAGE):me(e.SAMPLE_ALPHA_TO_COVERAGE)}function Se(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function Ce(t){t===0?me(e.CULL_FACE):(pe(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function we(t){t!==ee&&(A&&e.lineWidth(t),ee=t)}function Te(t,n,r){t?(pe(e.POLYGON_OFFSET_FILL),(k!==n||te!==r)&&(k=n,te=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):me(e.POLYGON_OFFSET_FILL)}function Ee(t){t?pe(e.SCISSOR_TEST):me(e.SCISSOR_TEST)}function De(t){t===void 0&&(t=e.TEXTURE0+ne-1),ae!==t&&(e.activeTexture(t),ae=t)}function Oe(t,n,r){r===void 0&&(r=ae===null?e.TEXTURE0+ne-1:ae);let i=oe[r];i===void 0&&(i={type:void 0,texture:void 0},oe[r]=i),(i.type!==t||i.texture!==n)&&(ae!==r&&(e.activeTexture(r),ae=r),e.bindTexture(t,n||fe[t]),i.type=t,i.texture=n)}function ke(){let t=oe[ae];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ae(){try{e.compressedTexImage2D(...arguments)}catch(e){F(`WebGLState:`,e)}}function je(){try{e.compressedTexImage3D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Me(){try{e.texSubImage2D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Ne(){try{e.texSubImage3D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Pe(){try{e.compressedTexSubImage2D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Fe(){try{e.compressedTexSubImage3D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Ie(){try{e.texStorage2D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Le(){try{e.texStorage3D(...arguments)}catch(e){F(`WebGLState:`,e)}}function j(){try{e.texImage2D(...arguments)}catch(e){F(`WebGLState:`,e)}}function Re(){try{e.texImage3D(...arguments)}catch(e){F(`WebGLState:`,e)}}function ze(t){return d[t]===void 0?e.getParameter(t):d[t]}function Be(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function M(t){le.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),le.copy(t))}function Ve(t){ue.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ue.copy(t))}function N(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function He(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Ue(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ae=null,oe={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new z(0,0,0),T=0,E=!1,D=null,O=null,ee=null,k=null,te=null,le.set(0,0,e.canvas.width,e.canvas.height),ue.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:pe,disable:me,bindFramebuffer:he,drawBuffers:ge,useProgram:_e,setBlending:be,setMaterial:xe,setFlipSided:Se,setCullFace:Ce,setLineWidth:we,setPolygonOffset:Te,setScissorTest:Ee,activeTexture:De,bindTexture:Oe,unbindTexture:ke,compressedTexImage2D:Ae,compressedTexImage3D:je,texImage2D:j,texImage3D:Re,pixelStorei:Be,getParameter:ze,updateUBOMapping:N,uniformBlockBinding:He,texStorage2D:Ie,texStorage3D:Le,texSubImage2D:Me,texSubImage3D:Ne,compressedTexSubImage2D:Pe,compressedTexSubImage3D:Fe,scissor:M,viewport:Ve,reset:Ue}}function Sl(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ot,u=new WeakMap,d=new Set,f,S=new WeakMap,C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):dt(`canvas`)}function T(e,t,n){let r=1,i=ze(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=w(n,a));let o=t?w(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),P(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&P(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(t){e.generateMipmap(t)}function O(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function ee(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];P(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||P(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?rt:It.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,P(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function te(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ne(e){let t=e.target;t.removeEventListener(`dispose`,ne),re(t),t.isVideoTexture&&u.delete(t),t.isHTMLTexture&&d.delete(t)}function A(e){let t=e.target;t.removeEventListener(`dispose`,A),ae(t)}function re(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=S.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&ie(e),Object.keys(i).length===0&&S.delete(n)}r.remove(e)}function ie(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=S.get(i);delete a[n.__cacheKey],o.memory.textures--}function ae(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}let oe=0;function se(){oe=0}function le(){return oe}function ue(e){oe=e}function de(){let e=oe;return e>=i.maxTextures&&P(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),oe+=1,e}function fe(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function pe(t,i){let a=r.get(t);if(t.isVideoTexture&&j(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)P(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)P(`WebGLRenderer: Texture marked for update but image is incomplete`);else{we(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function me(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?we(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function he(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?we(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ge(t,i){let a=r.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&a.__version!==t.version?Te(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let _e={[p]:e.REPEAT,[m]:e.CLAMP_TO_EDGE,[h]:e.MIRRORED_REPEAT},ve={[g]:e.NEAREST,[_]:e.NEAREST_MIPMAP_NEAREST,[v]:e.NEAREST_MIPMAP_LINEAR,[y]:e.LINEAR,[b]:e.LINEAR_MIPMAP_NEAREST,[x]:e.LINEAR_MIPMAP_LINEAR},ye={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function be(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&P(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,_e[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,_e[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,_e[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ve[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ve[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ye[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function xe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ne));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let s=fe(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&ie(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function Se(e,t,n){return Math.floor(Math.floor(e/n)/t)}function Ce(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=Se(n.start,r.width,4),c=Se(t.start,r.width,4);n.start<=i+1&&a===c&&Se(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function we(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=xe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=It.getPrimaries(It.workingColorSpace),r=o.colorSpace===``?null:It.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let t=T(o.image,!1,i.maxTextureSize);t=Re(o,t);let r=a.convert(o.format,o.colorSpace),p=a.convert(o.type),m=ee(o.internalFormat,r,p,o.normalized,o.colorSpace,o.isVideoTexture);be(c,o);let h,g=o.mipmaps,_=o.isVideoTexture!==!0,v=f.__version===void 0||l===!0,y=u.dataReady,b=te(o,t);if(o.isDepthTexture)m=k(o.format===ce,o.type),v&&(_?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(o.isDataTexture){if(g.length>0){_&&v&&n.texStorage2D(e.TEXTURE_2D,b,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data);o.generateMipmaps=!1}else _?(v&&n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height),y&&Ce(o,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){_&&v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,b,m,g[0].width,g[0].height,t.depth);for(let i=0,a=g.length;i<a;i++)if(h=g[i],o.format!==1023){if(r!==null){if(_){if(y){if(o.layerUpdates.size>0){let t=go(h.width,h.height,o.format,o.type);for(let a of o.layerUpdates){let o=h.data.subarray(a*t/h.data.BYTES_PER_ELEMENT,(a+1)*t/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,a,h.width,h.height,1,r,o)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,h.data,0,0)}else P(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?y&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,i,0,0,0,h.width,h.height,t.depth,r,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,i,m,h.width,h.height,t.depth,0,r,p,h.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{_&&v&&n.texStorage2D(e.TEXTURE_2D,b,m,g[0].width,g[0].height);for(let t=0,i=g.length;t<i;t++)h=g[t],o.format===1023?_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,r,p,h.data):r===null?P(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?y&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,r,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(o.isDataArrayTexture){if(_){if(v&&n.texStorage3D(e.TEXTURE_2D_ARRAY,b,m,t.width,t.height,t.depth),y){if(o.layerUpdates.size>0){let i=go(t.width,t.height,o.format,o.type);for(let a of o.layerUpdates){let o=t.data.subarray(a*i/t.data.BYTES_PER_ELEMENT,(a+1)*i/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,t.width,t.height,1,r,p,o)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(o.isData3DTexture)_?(v&&n.texStorage3D(e.TEXTURE_3D,b,m,t.width,t.height,t.depth),y&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(o.isFramebufferTexture){if(v){if(_)n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<b;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(o.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),d.add(o),n.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(_&&v){let t=ze(g[0]);n.texStorage2D(e.TEXTURE_2D,b,m,t.width,t.height)}for(let t=0,i=g.length;t<i;t++)h=g[t],_?y&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,h):n.texImage2D(e.TEXTURE_2D,t,m,r,p,h);o.generateMipmaps=!1}else if(_){if(v){let r=ze(t);n.texStorage2D(e.TEXTURE_2D,b,m,r.width,r.height)}y&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);E(o)&&D(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Te(t,o,s){if(o.image.length!==6)return;let c=xe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=It.getPrimaries(It.workingColorSpace),r=o.colorSpace===``?null:It.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=Re(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),v=ee(o.internalFormat,g,_,o.normalized,o.colorSpace),y=o.isVideoTexture!==!0,b=u.__version===void 0||c===!0,x=l.dataReady,S=te(o,h);be(e.TEXTURE_CUBE_MAP,o);let C;if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];o.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?P(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=o.mipmaps,y&&b){C.length>0&&S++;let t=ze(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}E(o)&&D(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function Ee(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=ee(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,Ie(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function De(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ie(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ie(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=ee(o.internalFormat,c,l,o.normalized,o.colorSpace);Le(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Ie(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Ie(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Oe(t,i,o){let c=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let l=r.get(i.depthTexture);if(l.__renderTarget=i,(!l.__webglTexture||i.depthTexture.image.width!==i.width||i.depthTexture.image.height!==i.height)&&(i.depthTexture.image.width=i.width,i.depthTexture.image.height=i.height,i.depthTexture.needsUpdate=!0),c){if(l.__webglInit===void 0&&(l.__webglInit=!0,i.depthTexture.addEventListener(`dispose`,ne)),l.__webglTexture===void 0){l.__webglTexture=e.createTexture(),n.bindTexture(e.TEXTURE_CUBE_MAP,l.__webglTexture),be(e.TEXTURE_CUBE_MAP,i.depthTexture);let t=a.convert(i.depthTexture.format),r=a.convert(i.depthTexture.type),o;i.depthTexture.format===1026?o=e.DEPTH_COMPONENT24:i.depthTexture.format===1027&&(o=e.DEPTH24_STENCIL8);for(let n=0;n<6;n++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0,o,i.width,i.height,0,t,r,null)}}else pe(i.depthTexture,0);let u=l.__webglTexture,d=Ie(i),f=c?e.TEXTURE_CUBE_MAP_POSITIVE_X+o:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Le(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ke(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Oe(i.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?Oe(i.__webglFramebuffer[0],t,0):Oe(i.__webglFramebuffer,t,0)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),De(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),De(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}}n.bindFramebuffer(e.FRAMEBUFFER,null)}function Ae(t,n,i){let a=r.get(t);n!==void 0&&Ee(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ke(t)}function je(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,A);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&Le(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=ee(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=Ie(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),De(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),be(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)Ee(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else Ee(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);E(i)&&D(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),be(c,a),Ee(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),E(a)&&D(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),be(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)Ee(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else Ee(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);E(i)&&D(r),n.unbindTexture()}t.depthBuffer&&ke(t)}function Me(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(E(a)){let t=O(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),D(t),n.unbindTexture()}}}let Ne=[],Pe=[];function Fe(t){if(t.samples>0){if(Le(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer);let f=t.texture.mipmaps;f&&f.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(Ne.length=0,Pe.length=0,Ne.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(Ne.push(l),Pe.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Pe)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Ne))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Ie(e){return Math.min(i.maxSamples,e.samples)}function Le(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function j(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}function Re(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(It.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&P(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):F(`WebGLTextures: Unsupported texture color space:`,n)),t}function ze(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=de,this.resetTextureUnits=se,this.getTextureUnits=le,this.setTextureUnits=ue,this.setTexture2D=pe,this.setTexture2DArray=me,this.setTexture3D=he,this.setTextureCube=ge,this.rebindTextures=Ae,this.setupRenderTarget=je,this.updateRenderTargetMipmap=Me,this.updateMultisampleRenderTarget=Fe,this.setupDepthRenderbuffer=ke,this.setupFrameBufferTexture=Ee,this.useMultisampledRTT=Le,this.isReversedDepthBuffer=function(){return n.buffers.depth.getReversed()}}function Cl(e,t){function n(n,r=``){let i,a=It.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var wl=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Tl=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,El=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new zi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new sa({vertexShader:wl,fragmentShader:Tl,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new B(new Xi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Dl=class extends yt{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new El,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],C=new Ot,w=null,T=null,E=new Wa;E.viewport=new qt;let O=new Wa;O.viewport=new qt;let ee=[E,O],k=new Za,te=null,A=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new kn,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new kn,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new kn,b[e]=t),t.getHandSpace()};function re(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,re),r.removeEventListener(`selectstart`,re),r.removeEventListener(`selectend`,re),r.removeEventListener(`squeeze`,re),r.removeEventListener(`squeezestart`,re),r.removeEventListener(`squeezeend`,re),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,ae);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}te=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ge.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(C.width,C.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&P(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&P(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,re),r.addEventListener(`selectstart`,re),r.addEventListener(`selectend`,re),r.addEventListener(`squeeze`,re),r.addEventListener(`squeezestart`,re),r.addEventListener(`squeezeend`,re),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,ae),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(C),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?ce:se,a=_.stencil?ne:D);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new Yt(d.textureWidth,d.textureHeight,{format:oe,type:S,depthTexture:new Li(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new Yt(f.framebufferWidth,f.framebufferHeight,{format:oe,type:S,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ge.setContext(r),ge.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function ae(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}let le=new L,ue=new L;function de(e,t,n){le.setFromMatrixPosition(t.matrixWorld),ue.setFromMatrixPosition(n.matrixWorld);let r=le.distanceTo(ue),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function fe(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=O.near=E.near=t,k.far=O.far=E.far=n,(te!==k.near||A!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),te=k.near,A=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,O.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;fe(k,i);for(let e=0;e<a.length;e++)fe(a[e],i);a.length===2?de(k,E,O):k.projectionMatrix.copy(E.projectionMatrix),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),pe(e,k,i)};function pe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=St*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let me=null;function he(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=ee[n];o===void 0&&(o=new Wa,o.layers.enable(n),o.viewport=new qt,ee[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new zi,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}me&&me(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}let ge=new vo;ge.setAnimationLoop(he),this.setAnimationLoop=function(e){me=e},this.dispose=function(){}}},Ol=new Qt,kl=new R;kl.set(-1,0,0,0,1,0,0,0,1);function Al(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,ra(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Ol.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(kl),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function jl(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return F(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?P(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):P(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var Ml=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Nl=null;function Pl(){return Nl===null&&(Nl=new ni(Ml,16,16,de,ee),Nl.name=`DFG_LUT`,Nl.minFilter=y,Nl.magFilter=y,Nl.wrapS=m,Nl.wrapT=m,Nl.generateMipmaps=!1,Nl.needsUpdate=!0),Nl}var Fl=class{constructor(e={}){let{canvas:t=ft(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=S}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([pe,fe,ue]),g=new Set([S,D,T,ne,k,te]),_=new Uint32Array(4),v=new Int32Array(4),y=new L,b=null,C=null,w=[],E=[],O=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,re=!1,ie=null,ae=null,oe=null,se=null;this._outputColorSpace=tt;let ce=0,le=0,de=null,me=-1,he=null,ge=new qt,_e=new qt,ve=null,ye=new z(0),be=0,xe=t.width,Se=t.height,Ce=1,we=null,Te=null,Ee=new qt(0,0,xe,Se),De=new qt(0,0,xe,Se),Oe=!1,ke=new hi,Ae=!1,je=!1,Me=new Qt,Ne=new L,Pe=new qt,Fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ie=!1;function Le(){return de===null?Ce:1}let j=n;function Re(e,n){return t.getContext(e,n)}let ze,Be,M,Ve,N,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe,Ze,Qe,$e,et,nt,rt,it,at,ot;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,ut,!1),t.addEventListener(`webglcontextrestored`,dt,!1),t.addEventListener(`webglcontextcreationerror`,pt,!1),j===null){let t=`webgl2`;if(j=Re(t,e),j===null)throw Re(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}st()}catch(e){throw t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,pt,!1),F(`WebGLRenderer: `+e.message),e}function st(){ze=new $o(j),ze.init(),it=new Cl(j,ze),Be=new Oo(j,ze,e,it),M=new xl(j,ze),Be.reversedDepthBuffer&&d&&M.buffers.depth.setReversed(!0),ae=j.createFramebuffer(),oe=j.createFramebuffer(),se=j.createFramebuffer(),Ve=new ns(j),N=new tl,He=new Sl(j,ze,M,N,Be,it,Ve),Ue=new Qo(A),We=new yo(j),at=new Eo(j,We),Ge=new es(j,We,Ve,at),Ke=new is(j,Ge,We,at,Ve),et=new rs(j,Be,He),Ze=new ko(N),qe=new el(A,Ue,ze,Be,at,Ze),Je=new Al(A,N),Ye=new al,Xe=new fl(ze),$e=new To(A,Ue,M,Ke,p,s),Qe=new bl(A,Ke,Be),ot=new jl(j,Ve,Be,M),nt=new Do(j,ze,Ve),rt=new ts(j,ze,Ve),Ve.programs=qe.programs,A.capabilities=Be,A.extensions=ze,A.properties=N,A.renderLists=Ye,A.shadowMap=Qe,A.state=M,A.info=Ve}m!==1009&&(O=new os(m,t.width,t.height,o,r,i));let lt=new Dl(A,j);this.xr=lt,this.getContext=function(){return j},this.getContextAttributes=function(){return j.getContextAttributes()},this.forceContextLoss=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return Ce},this.setPixelRatio=function(e){e!==void 0&&(Ce=e,this.setSize(xe,Se,!1))},this.getSize=function(e){return e.set(xe,Se)},this.setSize=function(e,n,r=!0){lt.isPresenting?P(`WebGLRenderer: Can't change size while VR device is presenting.`):(xe=e,Se=n,t.width=Math.floor(e*Ce),t.height=Math.floor(n*Ce),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(xe*Ce,Se*Ce).floor()},this.setDrawingBufferSize=function(e,n,r){xe=e,Se=n,Ce=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)F(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){P(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}O.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ge)},this.getViewport=function(e){return e.copy(Ee)},this.setViewport=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),M.viewport(ge.copy(Ee).multiplyScalar(Ce).round())},this.getScissor=function(e){return e.copy(De)},this.setScissor=function(e,t,n,r){e.isVector4?De.set(e.x,e.y,e.z,e.w):De.set(e,t,n,r),M.scissor(_e.copy(De).multiplyScalar(Ce).round())},this.getScissorTest=function(){return Oe},this.setScissorTest=function(e){M.setScissorTest(Oe=e)},this.setOpaqueSort=function(e){we=e},this.setTransparentSort=function(e){Te=e},this.getClearColor=function(e){return e.copy($e.getClearColor())},this.setClearColor=function(){$e.setClearColor(...arguments)},this.getClearAlpha=function(){return $e.getClearAlpha()},this.setClearAlpha=function(){$e.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(de!==null){let t=de.texture.format;e=h.has(t)}if(e){let e=de.texture.type,t=g.has(e),n=$e.getClearColor(),r=$e.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,j.clearBufferuiv(j.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,j.clearBufferiv(j.COLOR,0,v))}else r|=j.COLOR_BUFFER_BIT}t&&(r|=j.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=j.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&j.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ie=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,pt,!1),$e.dispose(),Ye.dispose(),Xe.dispose(),N.dispose(),Ue.dispose(),Ke.dispose(),at.dispose(),ot.dispose(),qe.dispose(),lt.dispose(),lt.removeEventListener(`sessionstart`,St),lt.removeEventListener(`sessionend`,Ct),I.stop()};function ut(e){e.preventDefault(),mt(`WebGLRenderer: Context Lost.`),re=!0}function dt(){mt(`WebGLRenderer: Context Restored.`),re=!1;let e=Ve.autoReset,t=Qe.enabled,n=Qe.autoUpdate,r=Qe.needsUpdate,i=Qe.type;st(),Ve.autoReset=e,Qe.enabled=t,Qe.autoUpdate=n,Qe.needsUpdate=r,Qe.type=i}function pt(e){F(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ht(e){let t=e.target;t.removeEventListener(`dispose`,ht),gt(t)}function gt(e){vt(e),N.remove(e)}function vt(e){let t=N.get(e).programs;t!==void 0&&(t.forEach(function(e){qe.releaseProgram(e)}),e.isShaderMaterial&&qe.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Fe);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Mt(e,t,n,r,i);M.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ge.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;at.setup(i,r,s,n,c);let h,g=nt;if(c!==null&&(h=We.get(c),g=rt,g.setIndex(h)),i.isMesh)r.wireframe===!0?(M.setLineWidth(r.wireframeLinewidth*Le()),g.setMode(j.LINES)):g.setMode(j.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),M.setLineWidth(e*Le()),i.isLineSegments?g.setMode(j.LINES):i.isLineLoop?g.setMode(j.LINE_LOOP):g.setMode(j.LINE_STRIP)}else i.isPoints?g.setMode(j.POINTS):i.isSprite&&g.setMode(j.TRIANGLES);if(i.isBatchedMesh){if(ze.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?We.get(c).bytesPerElement:1,o=N.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(j,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function yt(e,t,n,r){ie!==null&&e.isNodeMaterial&&ie.setObject(r,e),Ae===!0&&Ze.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,kt(e,t,r),e.side=0,e.needsUpdate=!0,kt(e,t,r),e.side=2):kt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ie!==null&&ie.renderStart(e,t,n),C=Xe.get(n),C.init(t),E.push(C),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(C.pushLight(e),e.castShadow&&C.pushShadow(e))}),C.setupLights(),ie!==null&&ie.updateLights(C.state.lightsArray),je=this.localClippingEnabled,Ae=Ze.init(this.clippingPlanes,je),Ae===!0&&Ze.setGlobalState(this.clippingPlanes,t),ie!==null&&Qe.render(C.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];yt(o,n,t,e),r.add(o)}else yt(i,n,t,e),r.add(i)}}),C=E.pop(),ie!==null&&ie.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=N.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ze.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let bt=null;function xt(e){bt&&bt(e)}function St(){I.stop()}function Ct(){I.start()}let I=new vo;I.setAnimationLoop(xt),typeof self<`u`&&I.setContext(self),this.setAnimationLoop=function(e){bt=e,lt.setAnimationLoop(e),e===null?I.stop():I.start()},lt.addEventListener(`sessionstart`,St),lt.addEventListener(`sessionend`,Ct),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){F(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;ie!==null&&ie.renderStart(e,t);let n=lt.enabled===!0&&lt.isPresenting===!0,r=O!==null&&(de===null||n)&&O.begin(A,de);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(O===null||O.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(t),t=lt.getCamera()),e.isScene===!0&&e.onBeforeRender(A,e,t,de),C=Xe.get(e,E.length),C.init(t),C.state.textureUnits=He.getTextureUnits(),E.push(C),Me.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ke.setFromProjectionMatrix(Me,ct,t.reversedDepth),je=this.localClippingEnabled,Ae=Ze.init(this.clippingPlanes,je),b=Ye.get(e,w.length),b.init(),w.push(b),lt.enabled===!0&&lt.isPresenting===!0){let e=A.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,A.sortObjects)}wt(e,t,0,A.sortObjects),b.finish(),ie!==null&&ie.updateLights(C.state.lightsArray),A.sortObjects===!0&&b.sort(we,Te),Ie=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,Ie&&$e.addToRenderList(b,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Ae===!0&&Ze.beginShadows();let i=C.state.shadowsArray;if(Qe.render(i,e,t),Ae===!0&&Ze.endShadows(),(r&&O.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(C.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Et(n,r,e,a)}Ie&&$e.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Tt(b,e,n,n.viewport)}}else r.length>0&&Et(n,r,e,t),Ie&&$e.render(e),Tt(b,e,t)}de!==null&&le===0&&(He.updateMultisampleRenderTarget(de),He.updateRenderTargetMipmap(de)),r&&O.end(A),e.isScene===!0&&e.onAfterRender(A,e,t),at.resetDefaultState(),me=-1,he=null,E.pop(),E.length>0?(C=E[E.length-1],He.setTextureUnits(C.state.textureUnits),Ae===!0&&Ze.setGlobalState(A.clippingPlanes,C.state.camera)):C=null,w.pop(),b=w.length>0?w[w.length-1]:null,ie!==null&&ie.renderEnd()};function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)C.pushLightProbeGrid(e);else if(e.isLight)C.pushLight(e),e.castShadow&&C.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(ke)){r&&Pe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Me);let i=Ke.update(e),a=e.material;a.visible&&b.push(e,i,a,n,Pe.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(ke))){let i=Ke.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Pe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Pe.copy(e.boundingSphere.center)),Pe.applyMatrix4(e.matrixWorld).applyMatrix4(Me)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,Pe.z,s,t)}}else a.visible&&b.push(e,i,a,n,Pe.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;C.setupLightsView(n),Ae===!0&&Ze.setGlobalState(A.clippingPlanes,n),r&&M.viewport(ge.copy(r)),i.length>0&&Dt(i,t,n),a.length>0&&Dt(a,t,n),o.length>0&&Dt(o,t,n),M.buffers.depth.setTest(!0),M.buffers.depth.setMask(!0),M.buffers.color.setMask(!0),M.setPolygonOffset(!1)}function Et(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[r.id]===void 0){let e=ze.has(`EXT_color_buffer_half_float`)||ze.has(`EXT_color_buffer_float`);C.state.transmissionRenderTarget[r.id]=new Yt(1,1,{generateMipmaps:!0,type:e?ee:S,minFilter:x,samples:Math.max(4,Be.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:It.workingColorSpace})}let a=C.state.transmissionRenderTarget[r.id],o=r.viewport||ge;a.setSize(o.z*A.transmissionResolutionScale,o.w*A.transmissionResolutionScale);let s=A.getRenderTarget(),c=A.getActiveCubeFace(),l=A.getActiveMipmapLevel();A.setRenderTarget(a),A.getClearColor(ye),be=A.getClearAlpha(),be<1&&A.setClearColor(16777215,.5),A.clear(),Ie&&$e.render(n);let u=A.toneMapping;A.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),C.setupLightsView(r),Ae===!0&&Ze.setGlobalState(A.clippingPlanes,r),Dt(e,n,r),He.updateMultisampleRenderTarget(a),He.updateRenderTargetMipmap(a),ze.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ot(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(He.updateMultisampleRenderTarget(a),He.updateRenderTargetMipmap(a))}A.setRenderTarget(s,c,l),A.setClearColor(ye,be),d!==void 0&&(r.viewport=d),A.toneMapping=u}function Dt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ot(o,t,n,s,l,c)}}function Ot(e,t,n,r,i,a){ie!==null&&i.isNodeMaterial&&ie.setObject(e,i),e.onBeforeRender(A,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(A,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,A.renderBufferDirect(n,t,r,i,e,a),i.side=2):A.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(A,t,n,r,i,a)}function kt(e,t,n){t.isScene!==!0&&(t=Fe);let r=N.get(e),i=C.state.lights,a=C.state.shadowsArray,o=i.state.version,s=qe.getParameters(e,i.state,a,t,n,C.state.lightProbeGridArray),c=qe.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ue.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ht),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return jt(e,s),d}else s.uniforms=qe.getUniforms(e),ie!==null&&e.isNodeMaterial&&ie.build(e,n,s),e.onBeforeCompile(s,A),d=qe.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Ze.uniform),jt(e,s),r.needsLights=Pt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=C.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function At(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=pc.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function jt(e,t){let n=N.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function R(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];y.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(y))return n}return null}function Mt(e,t,n,r,i){t.isScene!==!0&&(t=Fe),He.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=de===null?A.outputColorSpace:de.isXRRenderTarget===!0?de.texture.colorSpace:It.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ue.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(de===null||de.isXRRenderTarget===!0)&&(h=A.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=N.get(r),y=C.state.lights;if(Ae===!0&&(je===!0||e!==he)){let t=e===he&&r.id===me;Ze.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Ze.numPlanes||v.numIntersection!==Ze.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=C.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=kt(r,t,i),ie&&r.isNodeMaterial&&ie.onUpdateProgram(r,x,v));let S=!1,w=!1,T=!1,E=x.getUniforms(),D=v.uniforms;if(M.useProgram(x.program)&&(S=!0,w=!0,T=!0),r.id!==me&&(me=r.id,w=!0),v.needsLights){let e=R(C.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,w=!0)}if(S||he!==e){M.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(j,`projectionMatrix`,e.projectionMatrix),E.setValue(j,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(j,Ne.setFromMatrixPosition(e.matrixWorld)),Be.logarithmicDepthBuffer&&E.setValue(j,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(j,`isOrthographic`,e.isOrthographicCamera===!0),he!==e&&(he=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(j,`sunShadowMap`,y.state.sunShadowMap,He),y.state.directionalShadowMap.length>0&&E.setValue(j,`directionalShadowMap`,y.state.directionalShadowMap,He),y.state.spotShadowMap.length>0&&E.setValue(j,`spotShadowMap`,y.state.spotShadowMap,He),y.state.pointShadowMap.length>0&&E.setValue(j,`pointShadowMap`,y.state.pointShadowMap,He)),i.isSkinnedMesh){E.setOptional(j,i,`bindMatrix`),E.setOptional(j,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(j,`boneTexture`,e.boneTexture,He))}i.isBatchedMesh&&(E.setOptional(j,i,`batchingTexture`),E.setValue(j,`batchingTexture`,i._matricesTexture,He),E.setOptional(j,i,`batchingIdTexture`),E.setValue(j,`batchingIdTexture`,i._indirectTexture,He),E.setOptional(j,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(j,`batchingColorTexture`,i._colorsTexture,He));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&et.update(i,n,x),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(j,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=Pl()),w){if(E.setValue(j,`toneMappingExposure`,A.toneMappingExposure),v.needsLights&&Nt(D,T),a&&r.fog===!0&&Je.refreshFogUniforms(D,a),Je.refreshMaterialUniforms(D,r,Ce,Se,C.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;D.probesSH.value=e.texture,D.probesMin.value.copy(e.boundingBox.min),D.probesMax.value.copy(e.boundingBox.max),D.probesResolution.value.copy(e.resolution)}pc.upload(j,At(v),D,He)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(pc.upload(j,At(v),D,He),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(j,`center`,i.center),E.setValue(j,`modelViewMatrix`,i.modelViewMatrix),E.setValue(j,`normalMatrix`,i.normalMatrix),E.setValue(j,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ot.update(n,x),ot.bind(n,x)}}return x}function Nt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Pt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return de},this.setRenderTargetTextures=function(e,t,n){let r=N.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),N.get(e.texture).__webglTexture=t,N.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=N.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){de=e,ce=t,le=n;let r=null,i=!1,a=!1;if(e){let o=N.get(e);if(o.__useDefaultFramebuffer!==void 0){M.bindFramebuffer(j.FRAMEBUFFER,o.__webglFramebuffer),ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest,M.viewport(ge),M.scissor(_e),M.setScissorTest(ve),me=-1;return}if(o.__webglFramebuffer===void 0)He.setupRenderTarget(e);else if(o.__hasExternalTextures)He.rebindTextures(e,N.get(e.texture).__webglTexture,N.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&N.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);He.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=N.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&He.useMultisampledRTT(e)===!1?N.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ge.copy(e.viewport),_e.copy(e.scissor),ve=e.scissorTest}else ge.copy(Ee).multiplyScalar(Ce).floor(),_e.copy(De).multiplyScalar(Ce).floor(),ve=Oe;if(n!==0&&(r=ae),M.bindFramebuffer(j.FRAMEBUFFER,r)&&M.drawBuffers(e,r),M.viewport(ge),M.scissor(_e),M.setScissorTest(ve),i){let r=N.get(e.texture);j.framebufferTexture2D(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=N.get(e.textures[t]);j.framebufferTextureLayer(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=N.get(e.texture);j.framebufferTexture2D(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_2D,t.__webglTexture,n)}me=-1};function Ft(e){let t=N.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Be.textureFormatReadable(e.format),t.__typeReadable=Be.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){F(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=N.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){M.bindFramebuffer(j.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&j.readBuffer(j.COLOR_ATTACHMENT0+s);let u=Ft(o);if(u.__formatReadable===!1){F(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){F(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&j.readPixels(t,n,r,i,it.convert(c),it.convert(l),a)}finally{let e=de===null?null:N.get(de).__webglFramebuffer;M.bindFramebuffer(j.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=N.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){M.bindFramebuffer(j.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&j.readBuffer(j.COLOR_ATTACHMENT0+s);let d=Ft(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=j.createBuffer();j.bindBuffer(j.PIXEL_PACK_BUFFER,f),j.bufferData(j.PIXEL_PACK_BUFFER,a.byteLength,j.STREAM_READ),j.readPixels(t,n,r,i,it.convert(l),it.convert(u),0),j.bindBuffer(j.PIXEL_PACK_BUFFER,null);let p=de===null?null:N.get(de).__webglFramebuffer;M.bindFramebuffer(j.FRAMEBUFFER,p);let m=j.fenceSync(j.SYNC_GPU_COMMANDS_COMPLETE,0);return j.flush(),await _t(j,m,4),j.bindBuffer(j.PIXEL_PACK_BUFFER,f),j.getBufferSubData(j.PIXEL_PACK_BUFFER,0,a),j.bindBuffer(j.PIXEL_PACK_BUFFER,null),j.deleteBuffer(f),j.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;He.setTexture2D(e,0),j.copyTexSubImage2D(j.TEXTURE_2D,n,0,0,o,s,i,a),M.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=it.convert(t.format),_=it.convert(t.type),v;t.isData3DTexture?(He.setTexture3D(t,0),v=j.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(He.setTexture2DArray(t,0),v=j.TEXTURE_2D_ARRAY):(He.setTexture2D(t,0),v=j.TEXTURE_2D),M.activeTexture(j.TEXTURE0),M.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,t.flipY),M.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),M.pixelStorei(j.UNPACK_ALIGNMENT,t.unpackAlignment);let y=M.getParameter(j.UNPACK_ROW_LENGTH),b=M.getParameter(j.UNPACK_IMAGE_HEIGHT),x=M.getParameter(j.UNPACK_SKIP_PIXELS),S=M.getParameter(j.UNPACK_SKIP_ROWS),C=M.getParameter(j.UNPACK_SKIP_IMAGES);M.pixelStorei(j.UNPACK_ROW_LENGTH,h.width),M.pixelStorei(j.UNPACK_IMAGE_HEIGHT,h.height),M.pixelStorei(j.UNPACK_SKIP_PIXELS,l),M.pixelStorei(j.UNPACK_SKIP_ROWS,u),M.pixelStorei(j.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=N.get(e),r=N.get(t),h=N.get(n.__renderTarget),g=N.get(r.__renderTarget);M.bindFramebuffer(j.READ_FRAMEBUFFER,h.__webglFramebuffer),M.bindFramebuffer(j.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(j.framebufferTextureLayer(j.READ_FRAMEBUFFER,j.COLOR_ATTACHMENT0,N.get(e).__webglTexture,i,d+n),j.framebufferTextureLayer(j.DRAW_FRAMEBUFFER,j.COLOR_ATTACHMENT0,N.get(t).__webglTexture,a,m+n)),j.blitFramebuffer(l,u,o,s,f,p,o,s,j.DEPTH_BUFFER_BIT,j.NEAREST);M.bindFramebuffer(j.READ_FRAMEBUFFER,null),M.bindFramebuffer(j.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||N.has(e)){let n=N.get(e),r=N.get(t);M.bindFramebuffer(j.READ_FRAMEBUFFER,oe),M.bindFramebuffer(j.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?j.framebufferTextureLayer(j.READ_FRAMEBUFFER,j.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):j.framebufferTexture2D(j.READ_FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_2D,n.__webglTexture,i),T?j.framebufferTextureLayer(j.DRAW_FRAMEBUFFER,j.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):j.framebufferTexture2D(j.DRAW_FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_2D,r.__webglTexture,a),i===0?T?j.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):j.copyTexSubImage2D(v,a,f,p,l,u,o,s):j.blitFramebuffer(l,u,o,s,f,p,o,s,j.COLOR_BUFFER_BIT,j.NEAREST);M.bindFramebuffer(j.READ_FRAMEBUFFER,null),M.bindFramebuffer(j.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?j.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?j.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):j.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?j.texSubImage2D(j.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?j.compressedTexSubImage2D(j.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):j.texSubImage2D(j.TEXTURE_2D,a,f,p,o,s,g,_,h);M.pixelStorei(j.UNPACK_ROW_LENGTH,y),M.pixelStorei(j.UNPACK_IMAGE_HEIGHT,b),M.pixelStorei(j.UNPACK_SKIP_PIXELS,x),M.pixelStorei(j.UNPACK_SKIP_ROWS,S),M.pixelStorei(j.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&j.generateMipmap(v),M.unbindTexture()},this.initRenderTarget=function(e){N.get(e).__webglFramebuffer===void 0&&He.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?He.setTextureCube(e,0):e.isData3DTexture?He.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?He.setTexture2DArray(e,0):He.setTexture2D(e,0),M.unbindTexture()},this.resetState=function(){ce=0,le=0,de=null,M.reset(),at.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ct}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=It._getDrawingBufferColorSpace(e),t.unpackColorSpace=It._getUnpackColorSpace()}},H={build:`2026-12-19c`,leaderboard:{url:``},world:{size:1e4,segments:360,ceiling:3600,ceilingSoft:400,maxHeight:420,seaLevel:0,fogNear:900,fogFar:4200,treeCount:900,spawnClearRadius:700},plane:{hp:150,speedMin:90,speedMax:320,speedBase:170,throttleAccel:110,throttleDrag:40,pitchRate:1.6,rollRate:2.2,yawRate:.55,bankTurn:1.9,maxBank:1.31,radius:12,groundClearance:14,respawnInvuln:2,treeDamage:30,treeSlow:.75,ramDamage:14,bossRamDamage:26,ramCooldown:.9},camera:{fov:72,dist:46,height:14,lookAhead:60,lerp:6.5,rollFollow:.35,fovSpeedGain:14},gun:{aimHintFireTime:6,aimHintMaxKills:20,damage:16,speed:900,cooldown:.09,life:2.1,spread:.006,radius:3,assistRange:1700,assistCone:.25,assistTurn:0,assistWindow:.15,hitPad:31},missile:{damage:90,speed:420,turnRate:2.2,life:5,cooldown:.4,lockRange:1400,lockCone:.5,startAmmo:4,maxAmmo:12,reloadPerPylon:11,damagePerWave:.09,bossMul:2,bossScale:!0,radius:6,hitPad:14},enemy:{fighter:{ceiling:2500,hp:40,speed:150,turnRate:1.1,radius:14,gunDamage:7,gunSpeed:430,gunCooldown:1.9,gunRange:1100,leadAccuracy:.6,breakOffDist:260,bladeBreakOff:1,bladeCone:.8,standoffDist:360,score:100},drone:{ceiling:2300,hp:18,speed:235,radius:9,ramDamage:22,blastRadius:45,turnRate:2.6,commitDist:150,commitTurn:.8,score:80,from:3},bomber:{ceiling:1800,hp:170,speed:95,turnRate:.45,radius:30,orbitDist:520,gunDamage:6,gunSpeed:380,gunRange:950,burst:3,burstGap:.18,burstCooldown:2.8,score:300,from:4},ace:{ceiling:2800,hp:60,speed:205,turnRate:1.9,radius:14,slowSpeed:175,fullSpeedWave:15,gunDamage:7,gunSpeed:470,gunCooldown:1.4,gunRange:1200,leadAccuracy:.78,jinkCone:.14,jinkTime:.9,jinkCooldown:5,jinkRange:1e3,jinkStrength:1.1,score:250,from:6},carrier:{ceiling:2e3,hp:90,speed:120,turnRate:.9,radius:16,standoffDist:720,shieldRange:450,shieldFactor:.2,score:200,from:8},boss:{ceiling:2400,hp:1e3,levelHp:.6,levelFire:.15,halfHealthSupply:!0,speed:55,radius:70,hoverHeight:520,standoffDist:700,score:2500,volleyCooldown:2.6,ringCooldown:6,homingCooldown:4.2,bulletDamage:7,bulletSpeed:300}},wave:{baseCount:2,countPerWave:.8,maxCount:12,bossEvery:5,hpScale:.09,spawnDist:1600,breakTime:3,clearHeal:25,maxAttackers:2,attackerEveryWaves:3,maxAttackersCap:4},versus:{killsToWin:5,timeLimit:300,respawnDelay:3,spawnRadius:1100,gunMul:.6,railMul:.8,bladeMul:.6,missileDamage:90,missileTurnMul:.6,ramDamage:30,creditWindow:8,quietAfter:2,awayLimit:30,pauseBudget:60,dropEvery:12,maxDrops:3,dropWeights:{heal:4,missile:2,shield:2,rapid:2,double:2,afterburner:1}},ladder:{killsToWin:3,roundDelay:2.5,roundTime:60,startDist:900,ramDamage:30,skillAt:[[1,0],[5,.4],[10,.7],[15,.84],[20,.92],[25,.97],[30,1]],hp:[117,273],turn:[1,2],gunEvery:[.22,.09],react:[.9,.15],gunDmg:[4,6],speed:[170,215],reloadPerPylon:15,flareBurn:1,missileMul:.8,skillCap:30,hpPerLevel:.08,dmgPerLevel:.04},drop:{chance:.28,life:22,pickupRadius:55,fallSpeed:55,hoverAboveGround:170,magnetRange:420,magnetSpeed:130,weights:{heal:7,missile:2,double:2,rapid:2,shield:2,emp:1,afterburner:1,focus:2,wingman:1,piercing:1},coopLeaveOut:[`wingman`],doubleDuration:12,healAmount:35},atmosphere:{scale:1500,jetLoss:.7,stockCeiling:2500,min:1200,thinFeel:.25},rail:{speed:2400,life:1,damage:110,cooldown:.9,pierce:!0},blade:{damage:130,length:28,pad:8,cooldown:.5},power:{shieldHp:60,shieldTime:10,rapidTime:10,rapidMul:.5,empRadius:700,empDamage:60,empClearRadius:1200,burnTime:8,burnMul:1.3,focusTime:6,focusMul:.7,pierceTime:10,wingmanTime:20,wingman:{slot:[90,-60],range:1400,fireRange:900,fireCone:.12,cooldown:.16,damageMul:.8,turnRate:2,minSpeed:150,maxSpeed:280,fightSpeed:230,minAlt:120}}};function Il(e,t){let n=Math.sin(e*127.1+t*311.7)*43758.5453123;return n-Math.floor(n)}function Ll(e){return e*e*(3-2*e)}function Rl(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=Il(n,r),s=Il(n+1,r),c=Il(n,r+1),l=Il(n+1,r+1),u=Ll(i),d=Ll(a);return o*(1-u)*(1-d)+s*u*(1-d)+c*(1-u)*d+l*u*d}function zl(e,t){let n=0,r=1,i=1,a=0;for(let o=0;o<5;o++)n+=Rl(e*i,t*i)*r,a+=r,r*=.5,i*=2.03;return n/a}function Bl(e,t,n,r,i){let a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=e=>(e%n+n)%n,u=l(a)+r,d=l(a+1)+r,f=l(o)+i,p=l(o+1)+i,m=Il(u,f),h=Il(d,f),g=Il(u,p),_=Il(d,p),v=Ll(s),y=Ll(c);return m*(1-v)*(1-y)+h*v*(1-y)+g*(1-v)*y+_*v*y}function Vl(e,t,n,r=0,i=0){let a=0,o=1,s=n,c=0;for(let n=0;n<5;n++)a+=Bl(e*s,t*s,s,r+n*131,i+n*71)*o,c+=o,o*=.5,s*=2;return a/c}var Hl={forest:{name:`Forest`,sky:9422568,colors:[3104058,7038290,14673647],top:420,trees:{count:900,trunk:4863268,leaf:2059061}},desert:{name:`Desert`,sky:14928792,colors:[14070387,12750677,15258528],top:190,trees:{count:110,trunk:7035450,leaf:8161852}},snow:{name:`Snow Peaks`,sky:13096676,colors:[15134196,9146522,16777215],top:640,trees:{count:420,trunk:3878693,leaf:1785644}},islands:{name:`Islands`,sky:10473710,colors:[12757102,4028990,7038290],top:360,water:2781086,trees:{count:380,trunk:5915440,leaf:3050046}},canyon:{name:`Canyon`,sky:15647642,colors:[10243886,13071679,14854254],top:290,trees:{count:160,trunk:4863268,leaf:5991210}},city:{name:`City`,sky:11124950,colors:[5593439,6975092,8422795],top:40,trees:{count:260,trunk:4863268,leaf:3107642}},volcano:{name:`Volcano`,sky:11832444,colors:[2761762,4865076,9206896],top:640,lava:14831644,trees:{count:220,trunk:2761246,leaf:3813418}},fjord:{name:`Fjord`,sky:11125976,colors:[3496508,7172210,15922680],top:820,water:2051952,trees:{count:520,trunk:3878693,leaf:1919536}}},Ul=[`forest`,`desert`,`snow`,`islands`,`canyon`],Wl=[`forest`,`desert`,`snow`,`islands`,`canyon`,`city`],Gl=e=>!!(Hl[e]&&(Hl[e].water||Hl[e].lava)),Kl=Object.keys(Hl),U={biome:`forest`,seed:0,wrap:!1},ql=[],Jl=0,Yl=0,Xl=()=>!!U.wrap,Zl=e=>{let t=H.world.size;return e-t*Math.round(e/t)},Ql=(e,t)=>U.wrap?t+Zl(e-t):e,$l=(e,t)=>new L(t?Ql(e[0],t.x):e[0],e[1],t?Ql(e[2],t.z):e[2]),eu=null;function tu(){if(eu===null){let e=0;for(let t=-1500;t<=1500;t+=60)for(let n=-1500;n<=1500;n+=60)Math.hypot(t,n)<=1500&&(e=Math.max(e,fu(t,n)));eu=Math.max(340,Math.round(e+90))}return eu}function nu(e){if(!e)return[0,0];let t=Math.sin(e*12.9898)*43758.5453,n=Math.sin(e*78.233)*12345.6789;return[(t-Math.floor(t))*9e4+1e3,(n-Math.floor(n))*9e4+1e3]}function ru(e,t){if(U.wrap)return ou(e,t);let n=55e-5,r=e+Jl,i=t+Yl,a;switch(U.biome){case`desert`:a=zl(r*n*.5,i*n*.5)**1.3*140+(1-Math.abs(Math.sin((r*.9+i*.4)*.012+zl(r*n,i*n)*8)))**2*45;break;case`snow`:a=zl(r*n*.9,i*n*.9)**1.55*640;break;case`islands`:a=zl(r*n*1.2,i*n*1.2)**1.4*560-200;break;case`volcano`:a=zl(r*n*.9,i*n*.9)*300-125;for(let n of ql){let r=Math.hypot(e-n.x,t-n.z);if(r>=n.r)continue;let i=n.h*(1-r/n.r)**1.6,o=r<n.r*.12?(1-r/(n.r*.12))*n.h*.22:0;a=Math.max(a,i-o)}break;case`fjord`:{let e=zl(r*n*.8,i*n*.8)**1.15*900,t=Math.abs(zl(r*n*1.1+57.1,i*n*1.1-23.9)-.5);a=-70+Ll(Math.min(1,Math.max(0,(t-.04)/.08)))*(e+70);break}case`city`:a=6+zl(r*n*.6,i*n*.6)*22;break;case`canyon`:{let e=Math.abs(zl(r*n*1.4+31.7,i*n*1.4-12.3)-.5);a=30+Ll(Math.min(1,Math.max(0,(e-.03)/.06)))*(200+zl(r*n*.7,i*n*.7)*60);break}default:a=zl(r*n,i*n)**1.9,a*=H.world.maxHeight}let o=Math.hypot(e,t),s=H.world.spawnClearRadius;if(o<s){let e=Ll(o/s);a*=e,U.biome===`volcano`&&(a+=(1-e)*45)}return a}var iu=0,au=0;function ou(e,t){let n=H.world.size,r=e/n,i=t/n,a=(e,t=0,n=0)=>Vl(r,i,e,iu+t,au+n),o;switch(U.biome){case`desert`:o=a(3)**1.3*140+(1-Math.abs(Math.sin(2*Math.PI*(17*r+8*i)+a(6)*8)))**2*45;break;case`snow`:o=a(5)**1.55*640;break;case`islands`:o=a(7)**1.4*560-200;break;case`volcano`:o=a(5)*300-125;for(let n of ql){let r=Math.hypot(Zl(e-n.x),Zl(t-n.z));if(r>=n.r)continue;let i=n.h*(1-r/n.r)**1.6,a=r<n.r*.12?(1-r/(n.r*.12))*n.h*.22:0;o=Math.max(o,i-a)}break;case`fjord`:{let e=a(4)**1.15*900,t=Math.abs(a(6,57,23)-.5);o=-70+Ll(Math.min(1,Math.max(0,(t-.04)/.08)))*(e+70);break}case`city`:o=6+a(3)*22;break;case`canyon`:{let e=Math.abs(a(8,31,12)-.5);o=30+Ll(Math.min(1,Math.max(0,(e-.03)/.06)))*(200+a(4)*60);break}default:o=a(6)**1.9*H.world.maxHeight}let s=Math.hypot(Zl(e),Zl(t)),c=H.world.spawnClearRadius;if(s<c){let e=Ll(s/c);o*=e,U.biome===`volcano`&&(o+=(1-e)*45)}return o}var su={block:220,street:70,downtown:[2600,-1800],plaza:900,wrapBlocks:45},cu=()=>U.wrap?H.world.size/su.wrapBlocks:su.block;function lu(e,t){let n=Math.imul(e*73856093^t*19349663^U.seed*83492791,1540483477)>>>0;return n=(n^n>>>13)>>>0,n=Math.imul(n,1540483477)>>>0,n=(n^n>>>15)>>>0,n/4294967296}function uu(e,t){let n=cu(),r=(n-su.street)/2,i=(e+.5)*n,a=(t+.5)*n,o=su.wrapBlocks,s=U.wrap?(e%o+o)%o:e,c=U.wrap?(t%o+o)%o:t,l=U.wrap?Zl(i):i,u=U.wrap?Zl(a):a;if(Math.hypot(l,u)<su.plaza||lu(s,c)<.14)return null;let d=lu(s+9173,c-3311),f=lu(s-777,c+4242),p=U.wrap?Zl(l-su.downtown[0]):l-su.downtown[0],m=U.wrap?Zl(u-su.downtown[1]):u-su.downtown[1],h=Math.max(0,1-Math.hypot(p,m)/3200),g=30+d*80+h*h*(180+f*360),_=r*(.7+f*.3),v=r*(.7+d*.3);return{x0:i-_,x1:i+_,z0:a-v,z1:a+v,top:g,hue:f}}function du(e,t){let n=cu(),r=uu(Math.floor(e/n),Math.floor(t/n));return r&&e>=r.x0&&e<=r.x1&&t>=r.z0&&t<=r.z1?r.top:0}function fu(e,t){let n=ru(e,t);return U.biome===`city`?Math.max(n,du(e,t)):Gl(U.biome)?Math.max(0,n):n}var pu=(e,t)=>U.biome===`city`&&du(e,t)>ru(e,t),mu=null,hu=null;function gu(e,t,n,r){if(U.biome===`volcano`)return t<0?e.copy(r[0]):t<16?e.setHex(5907988).lerp(r[0],t/16):e.copy(r[0]).lerp(t>n.top*.5?r[2]:r[1],Math.min(1,t/(n.top*.5)));if(U.biome===`fjord`)return t<0?e.copy(r[1]).multiplyScalar(.6):t<10?e.copy(r[1]):t>n.top*.62?e.copy(r[2]):e.copy(r[0]).lerp(r[1],Math.min(1,(t-10)/(n.top*.55)));if(U.biome===`islands`)return t<0?e.copy(r[0]).lerp(r[2],Math.min(1,-t/200)*.6):t<14?e.copy(r[0]):e.copy(r[1]).lerp(r[2],Math.min(1,(t-14)/(n.top-14)));let i=Math.max(0,t/n.top);return i<.45?e.copy(r[0]).lerp(r[1],i/.45):e.copy(r[1]).lerp(r[2],Math.min(1,(i-.45)/.55))}var _u=null;function vu(e){let t=H.world.size/2,n=cu(),r=[],i=U.wrap?-Math.floor(su.wrapBlocks/2):Math.floor(-t/n),a=U.wrap?i+su.wrapBlocks:Math.ceil(t/n);for(let e=i;e<a;e++)for(let t=i;t<a;t++){let n=uu(e,t);n&&r.push(n)}_u=new di(new Bi(1,1,1),new la({color:16777215}),r.length);let o=new Qt,s=new kt,c=new L,l=new L,u=new z,d=[9080985,10260352,7307151,11843773,6253171];return r.forEach((e,t)=>{let n=ru((e.x0+e.x1)/2,(e.z0+e.z1)/2)-4;c.set((e.x0+e.x1)/2,(n+e.top)/2,(e.z0+e.z1)/2),l.set(e.x1-e.x0,e.top-n,e.z1-e.z0),o.compose(c,s,l),_u.setMatrixAt(t,o),_u.setColorAt&&_u.setColorAt(t,u.setHex(d[Math.floor(e.hue*d.length)%d.length]))}),_u.instanceMatrix.needsUpdate=!0,_u.instanceColor&&(_u.instanceColor.needsUpdate=!0),e.add(_u),r.length}var yu=.5,bu=4,xu=1.5,Su=12;function Cu(e){if(!Gl(U.biome))return e;let t=e-yu,n=Math.abs(t);if(n>=Su)return e;let r=n<=xu?n*bu:xu*bu+(n-xu)*(Su-xu*bu)/10.5;return yu+Math.sign(t)*r}function wu(e,t){let n=e.attributes&&e.attributes.normal;if(!n||!n.array)return;let r=n.array,i=t+1,a=e=>{let t=0,n=0,i=0;for(let a of e)t+=r[a*3],n+=r[a*3+1],i+=r[a*3+2];let a=Math.hypot(t,n,i)||1;for(let o of e)r[o*3]=t/a,r[o*3+1]=n/a,r[o*3+2]=i/a};for(let e=0;e<=t;e++)a([e*i,e*i+t]),a([e,t*i+e]);a([0,t,t*i,t*i+t]),n.needsUpdate=!0}function Tu(e){let{size:t,segments:n}=H.world,r=Hl[U.biome],i=new Xi(t,t,n,n);i.rotateX(-Math.PI/2);let a=i.attributes.position,o=new Float32Array(a.count*3),s=r.colors.map(e=>new z(e)),c=new z;for(let e=0;e<a.count;e++){let t=ru(a.getX(e),a.getZ(e));a.setY(e,Cu(t)),gu(c,t,r,s),o[e*3]=c.r,o[e*3+1]=c.g,o[e*3+2]=c.b}if(i.setAttribute(`color`,new hr(o,3)),i.computeVertexNormals(),U.wrap&&wu(i,n),mu=new B(i,new la({vertexColors:!0})),mu.receiveShadow=!1,e.add(mu),U.biome===`city`&&vu(e),Du(e,mu),_u&&Du(e,_u),r.water||r.lava){let n=new Xi(t*1.5,t*1.5,32,32);n.rotateX(-Math.PI/2),hu=new B(n,r.lava?new Hr({color:r.lava}):new la({color:r.water,transparent:!0,opacity:.88})),hu.position.y=.5,e.add(hu)}return mu}var Eu=[];function Du(e,t){if(U.wrap)for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++){if(!n&&!r)continue;let i;t.isInstancedMesh?(i=new di(t.geometry,t.material,t.count),i.instanceMatrix=t.instanceMatrix,t.instanceColor&&(i.instanceColor=t.instanceColor),i.count=t.count,i.frustumCulled=!1):i=new B(t.geometry,t.material),i.matrixAutoUpdate=!0,Eu.push({mesh:i,of:t,dx:n,dz:r}),e.add(i)}}function Ou(e){if(!U.wrap||!mu)return;let t=H.world.size,n=e.position.x,r=e.position.z,i=Math.round(n/t),a=Math.round(r/t),o=(H.world.fogFar||4200)+600;for(let e of[mu,_u,...Iu])e&&e.position.set(i*t,0,a*t);for(let e of Eu){let s=(i+e.dx)*t,c=(a+e.dz)*t;e.mesh.position.set(s,0,c),e.of.isInstancedMesh&&(e.mesh.count=e.of.count);let l=Math.max(s-t/2,Math.min(s+t/2,n)),u=Math.max(c-t/2,Math.min(c+t/2,r));e.mesh.visible=Math.hypot(l-n,u-r)<o}hu&&(hu.position.x=Math.round(n/500)*500,hu.position.z=Math.round(r/500)*500)}var ku=(e,t)=>{t&&(e.remove(t),t.geometry&&t.geometry.dispose&&t.geometry.dispose(),t.material&&t.material.dispose&&t.material.dispose())};function Au(e,t){let n={biome:Hl[t.biome]?t.biome:`forest`,seed:t.seed|0,wrap:!!t.wrap};if(mu&&n.biome===U.biome&&n.seed===U.seed&&n.wrap===U.wrap)return!1;for(let t of Eu)e.remove(t.mesh);Eu=[],ku(e,mu),mu=null,ku(e,hu),hu=null;for(let t of Iu)ku(e,t);return Iu=[],ku(e,_u),_u=null,U=n,[Jl,Yl]=nu(n.seed),iu=n.seed?Math.floor(Jl/7):0,au=n.seed?Math.floor(Yl/7):0,ql=n.biome===`volcano`?ju(n.seed):[],eu=null,Tu(e),td(e),!0}function ju(e){let t=ed(e*104729+17),n=t()*Math.PI*2,r=n+Math.PI*(.6+t()*.8),i=2600+t()*900,a=2100+t()*700;return[{x:Math.cos(n)*i,z:Math.sin(n)*i,r:1300,h:700+t()*120},{x:Math.cos(r)*a,z:Math.sin(r)*a,r:900,h:430+t()*100}]}var Mu=240,Nu=new Map,Pu=(e,t)=>e+`,`+t,Fu=[],Iu=[],Lu=null,Ru=[],zu=new Qt,Bu=new kt;new L;var Vu=new L,Hu=new L;function Uu(e){let t=Pu(Math.floor(e.x/Mu),Math.floor(e.z/Mu));Nu.has(t)||Nu.set(t,[]),Nu.get(t).push(e)}var Wu=new L(0,1,0),Gu=(e,t,n)=>new kt().setFromEuler(new ln(e,t,n)),Ku={pine:{r:15,top:50,parts:[{geo:()=>new Vi(3,4.5,26,5),color:`trunk`,at:[0,13,0]},{geo:()=>new Hi(16,46,6),color:`leaf`,at:[0,46,0]}]},snowpine:{r:14,top:52,parts:[{geo:()=>new Vi(3,4.5,22,5),color:`trunk`,at:[0,11,0]},{geo:()=>new Hi(15,40,6),color:`leaf`,at:[0,40,0]},{geo:()=>new Hi(8.5,17,6),color:15660024,at:[0,55,0]}]},cactus:{r:7,top:34,parts:[{geo:()=>new Vi(3.2,3.8,34,6),color:`leaf`,at:[0,17,0]},{geo:()=>new Vi(2.3,2.3,8,6),color:`leaf`,at:[5,13,0],rot:Gu(0,0,Math.PI/2)},{geo:()=>new Vi(2.3,2.5,12,6),color:`leaf`,at:[8.5,18.5,0]},{geo:()=>new Vi(2.1,2.1,7,6),color:`leaf`,at:[-4.6,18,0],rot:Gu(0,0,Math.PI/2)},{geo:()=>new Vi(2.1,2.3,9,6),color:`leaf`,at:[-7.8,22,0]}]},palm:{r:11,top:44,parts:[{geo:()=>new Vi(1.6,2.6,42,6),color:`trunk`,at:[2.5,21,0],rot:Gu(0,0,-.12)},...[0,1,2,3,4,5].map(e=>({geo:()=>new Hi(2.6,22,4),color:`leaf`,at:[5+9*Math.cos(e*Math.PI/3),39,9*Math.sin(e*Math.PI/3)],rot:Gu(0,-e*Math.PI/3,-Math.PI/2-.35)}))]},juniper:{r:13,top:26,parts:[{geo:()=>new Vi(2.4,3.8,15,5),color:`trunk`,at:[0,7,0],rot:Gu(.15,0,.12)},{geo:()=>new Yi(10,1),color:`leaf`,at:[1.5,18,1],scale:[1.5,.65,1.25]},{geo:()=>new Yi(6,1),color:`leaf`,at:[-6,15,-3],scale:[1.3,.7,1.1]}]},deadtree:{r:9,top:34,parts:[{geo:()=>new Vi(1.6,3,34,5),color:`trunk`,at:[0,17,0],rot:Gu(.06,0,.08)},{geo:()=>new Vi(.8,1.3,14,4),color:`trunk`,at:[4.5,24,0],rot:Gu(0,0,-.9)},{geo:()=>new Vi(.7,1.1,11,4),color:`trunk`,at:[-3.5,28,1.5],rot:Gu(.3,0,.8)}]},pole:{r:3,top:44,parts:[{geo:()=>new Vi(.9,1.2,44,6),color:`trunk`,at:[0,22,0]},{geo:()=>new Bi(16,1.1,1.1),color:`trunk`,at:[0,40,0]},{geo:()=>new Bi(10,.9,.9),color:`trunk`,at:[0,35.5,0]}]}},qu={forest:`pine`,snow:`snowpine`,desert:`cactus`,islands:`palm`,canyon:`juniper`,city:`pole`,volcano:`deadtree`,fjord:`snowpine`},Ju=e=>qu[e]||`pine`,Yu=new kt,Xu=new L;function Zu(e,t,n=0,r=0,i=1){let a=e.s*i,o=Ku[Lu];for(let i=0;i<o.parts.length;i++){let s=o.parts[i];Yu.setFromAxisAngle(Wu,e.spin||0),Hu.set(s.at[0]*a,s.at[1]*a,s.at[2]*a).applyQuaternion(Yu).applyQuaternion(t),Vu.set(e.x+n+Hu.x,e.h+Hu.y,e.z+r+Hu.z),s.rot&&Yu.multiply(s.rot),Yu.premultiply(t);let c=s.scale||[1,1,1];Xu.set(a*c[0],a*c[1],a*c[2]),zu.compose(Vu,Yu,Xu),Iu[i].setMatrixAt(e.idx,zu)}}function Qu(){for(let e of Iu)e.instanceMatrix.needsUpdate=!0}var $u={forest:e=>e>4&&e<H.world.maxHeight*.55,desert:e=>e>4,snow:e=>e>4&&e<224,islands:e=>e>14&&e<220,canyon:e=>e>4&&e<70,city:e=>e>0,volcano:e=>e>20&&e<240,fjord:e=>e>12&&e<420};function ed(e){let t=(e|0)+2654435769;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function td(e){Nu.clear(),Fu=[],Ru.length=0;let{size:t}=H.world,n=Hl[U.biome],r=Math.round((U.biome===`forest`?H.world.treeCount:n.trees.count)*(t/6e3)**2),i=$u[U.biome],a=ed(U.seed*7919+Kl.indexOf(U.biome)),o=U.wrap?t/2:t/2-60;Lu=Ju(U.biome);let s=Ku[Lu];Iu=s.parts.map(e=>new di(e.geo(),new la({color:e.color===`trunk`?n.trees.trunk:e.color===`leaf`?n.trees.leaf:e.color}),r));let c=()=>{let e=cu(),t=Math.round((a()*2-1)*o/e),n=a()<.5?-1:1,r=(a()*2-1)*o,i=t*e+n*(su.street/2-7);return a()<.5?[i,r]:[r,i]},l=0,u=0;for(;l<r&&u<r*12;){u++;let e,t;Lu===`pole`?[e,t]=c():(e=(a()*2-1)*o,t=(a()*2-1)*o),U.wrap&&(e=Zl(e),t=Zl(t));let n=ru(e,t);if(!i(n)||pu(e,t)||Lu!==`pole`&&U.biome===`city`&&pu(e+20,t)+pu(e-20,t)+pu(e,t+20)+pu(e,t-20))continue;let r=Lu===`pole`?.9+a()*.25:.8+a()*1.3,d=Lu===`pine`?0:a()*Math.PI*2,f={idx:l,x:e,z:t,h:n,s:r,spin:d,r:s.r*r,top:n+s.top*r,dead:!1};Fu.push(f),Zu(f,Bu.identity()),Uu(f),l++}for(let t of Iu)t.count=l,e.add(t),Du(e,t);return Qu(),{kind:Lu,meshes:Iu,count:l}}function nd(){return Fu}function rd(e,t,n,r){if(U.wrap){let i=H.world.size,a=Zl(e),o=Zl(n),s=[a],c=[o];a>i/2-280?s.push(a-i):a<-i/2+280&&s.push(a+i),o>i/2-280?c.push(o-i):o<-i/2+280&&c.push(o+i);for(let e of s)for(let n of c){let i=id(e,t,n,r);if(i)return i}return null}return id(e,t,n,r)}function id(e,t,n,r){let i=Math.floor(e/Mu),a=Math.floor(n/Mu);for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++){let c=Nu.get(Pu(i+o,a+s));if(c)for(let i of c){if(i.dead||t>i.top)continue;let a=e-i.x,o=n-i.z;if(a*a+o*o<(i.r+r)*(i.r+r))return i}}return null}function ad(e,t,n){if(!e||e.dead)return;e.dead=!0;let r=t.x,i=t.z,a=Math.hypot(r,i)||1;r/=a,i/=a,Ru.push({t:e,age:0,dx:r,dz:i,push:Math.min(n,320)*.45})}var od=.9,sd=.45;function cd(e){if(!Ru.length||!Iu.length)return;let t=new L;for(let n=Ru.length-1;n>=0;n--){let r=Ru[n];r.age+=e;let i=Math.min(1,r.age/od),a=1-(1-i)*(1-i);t.set(r.dz,0,-r.dx),Bu.setFromAxisAngle(t,a*1.65);let o=r.push*a,s=r.age>od?Math.max(0,1-(r.age-od)/sd):1;Zu(r.t,Bu,r.dx*o,r.dz*o,s),s<=0&&Ru.splice(n,1)}Qu()}function ld(){if(Iu.length){Ru.length=0,Bu.identity();for(let e of Fu)e.dead&&(e.dead=!1,Zu(e,Bu));Qu()}}var ud={clear:{name:`Clear`,fog:[900,4200],tint:null,vis:1,wind:0},fog:{name:`Fog`,fog:[220,1500],tint:12109004,vis:.6,wind:0},rain:{name:`Rain`,fog:[600,3e3],tint:8227478,vis:.85,wind:12,dark:.2,particles:{kind:`rain`,count:2500,fall:520,color:11191517}},thunderstorm:{name:`Thunderstorm`,fog:[450,2400],tint:5199972,vis:.75,wind:22,dark:.45,lightning:!0,particles:{kind:`rain`,count:3500,fall:620,color:10466248}},sandstorm:{name:`Sandstorm`,fog:[240,1400],tint:13214826,vis:.6,wind:45,dark:.15,particles:{kind:`sand`,count:3e3,fall:25,color:14267770}},snow:{name:`Snow`,fog:[700,3200],tint:14673646,vis:.9,wind:8,particles:{kind:`snow`,count:2e3,fall:60,color:16777215}},blizzard:{name:`Blizzard`,fog:[300,1600],tint:15265524,vis:.65,wind:38,dark:.1,particles:{kind:`snow`,count:4e3,fall:110,color:16777215}},gusts:{name:`Gusts`,fog:[900,4200],tint:null,vis:1,wind:14,gusts:{every:[4,8],time:1.4,strength:70,turn:.9}},dusk:{name:`Dusk`,fog:[700,3600],tint:15768162,vis:.9,wind:4,dark:.25,sun:{pos:[1300,230,260],color:16753242},hemi:16763296},ash:{name:`Volcanic ash`,fog:[380,2100],tint:9071194,vis:.75,wind:6,dark:.3,particles:{kind:`sand`,count:2600,fall:35,color:7235170}},night:{name:`Night`,fog:[420,2500],tint:660008,vis:.7,wind:0,dark:.6,night:!0,sun:{pos:[-500,900,-650],color:11124735},hemi:9348824}},dd={pos:[600,1200,400],color:16773848},fd=13625599,pd=e=>ud[e]&&ud[e].sun||dd,md=e=>ud[e]&&ud[e].hemi||fd,hd={forest:[[`clear`,.5],[`rain`,.3],[`fog`,.2]],desert:[[`clear`,.4],[`sandstorm`,.6]],snow:[[`snow`,.4],[`blizzard`,.6]],islands:[[`rain`,.4],[`thunderstorm`,.6]],canyon:[[`clear`,.6],[`sandstorm`,.4]],city:[[`clear`,.5],[`rain`,.25],[`fog`,.25]]},gd={forest:[[`clear`,.4],[`rain`,.25],[`fog`,.15],[`dusk`,.1],[`night`,.1]],desert:[[`clear`,.3],[`sandstorm`,.45],[`dusk`,.15],[`gusts`,.1]],snow:[[`snow`,.35],[`blizzard`,.45],[`night`,.2]],islands:[[`rain`,.3],[`thunderstorm`,.45],[`gusts`,.15],[`dusk`,.1]],canyon:[[`clear`,.4],[`sandstorm`,.3],[`gusts`,.2],[`dusk`,.1]],city:[[`clear`,.35],[`rain`,.2],[`fog`,.15],[`night`,.2],[`dusk`,.1]],volcano:[[`ash`,.45],[`clear`,.2],[`dusk`,.15],[`night`,.2]],fjord:[[`clear`,.3],[`rain`,.25],[`fog`,.2],[`gusts`,.15],[`night`,.1]]};function _d(e,t,n=null){let r=n&&n<`2026-12-12`?hd:gd,i=r[e]||r.forest;for(let[e,n]of i){if(t<n)return e;t-=n}return i[i.length-1][0]}var vd={warn:1.3,radius:70,playerDamage:35,enemyDamage:80,every:[5,9],lead:1.4},yd={x:900,y:520,z:900},bd={key:`clear`,vis:1,wind:new L,drift:{x:0,y:0,z:0},t:0,scene:null,bolts:[],nextBolt:6,flash:0,get def(){return ud[this.key]||ud.clear},set(e,t,n=0){this.clear(),this.scene=e,this.key=ud[t]?t:`clear`;let r=this.def;this.vis=r.vis;let i=Math.sin((n+1)*3.17)*1e3%(Math.PI*2);this.windDir=new L(Math.cos(i),0,Math.sin(i)),this.wind.set(0,0,0),this.drift={x:0,y:0,z:0},this.t=0,this.nextBolt=vd.every[0]+1,this.remoteBolts=!1,this.gustT=0,this.gustNext=r.gusts?r.gusts.every[0]:0,this.gustDir=this.windDir.clone(),this.shake=0,r.particles&&this.makeParticles(r.particles)},makeParticles(e){let t=e.count;this.base=new Float32Array(t*3);for(let e=0;e<t*3;e+=3)this.base[e]=Math.random()*yd.x,this.base[e+1]=Math.random()*yd.y,this.base[e+2]=Math.random()*yd.z;let n=e.kind===`rain`,r=new Float32Array(t*3*(n?2:1)),i=new Ar;i.setAttribute(`position`,new hr(r,3)),this.particleGeo=i,this.particles=n?new Oi(i,new gi({color:e.color,transparent:!0,opacity:.55})):new Pi(i,new ki({color:e.color,size:e.kind===`sand`?2.2:2.6,transparent:!0,opacity:e.kind===`sand`?.6:.85,sizeAttenuation:!1})),this.particles.frustumCulled=!1,this.scene.add(this.particles)},clear(){this.scene&&this.particles&&this.scene.remove(this.particles),this.particleGeo&&this.particleGeo.dispose&&this.particleGeo.dispose(),this.particles=null,this.particleGeo=null;for(let e of this.bolts)this.removeBolt(e);this.bolts=[],this.flash=0},update(e,t){let n=this.def;this.t+=e;let r=.8+.15*Math.sin(this.t*.7)+.05*Math.sin(this.t*2.3);if(this.wind.copy(this.windDir||new L(1,0,0)).multiplyScalar(n.wind*r),this.shake=0,n.gusts){let t=n.gusts;if(this.gustNext-=e,this.gustT<=0&&this.gustNext<=0){this.gustT=t.time,this.gustNext=t.time+t.every[0]+Math.random()*(t.every[1]-t.every[0]);let e=(Math.random()*2-1)*t.turn,n=Math.cos(e),r=Math.sin(e),i=this.windDir||new L(1,0,0);this.gustDir=new L(i.x*n-i.z*r,0,i.x*r+i.z*n)}if(this.gustT>0){this.gustT-=e;let n=Math.sin(Math.PI*Math.min(1,Math.max(0,1-this.gustT/t.time)));this.wind.addScaledVector(this.gustDir,t.strength*n),this.shake=n}}if(n.particles){let t=n.particles.kind===`rain`?1:2.5;this.drift.x+=this.wind.x*t*e,this.drift.z+=this.wind.z*t*e,this.drift.y-=n.particles.fall*e}this.particles&&t.camera&&this.moveParticles(t.camera.position,n.particles),n.lightning&&this.updateLightning(e,t),this.flash>0&&(this.flash=Math.max(0,this.flash-e*3))},moveParticles(e,t){let n=this.particleGeo.attributes.position,r=n.array,i=this.base,a=i.length/3,o=t.kind===`rain`,s=this.drift.x,c=this.drift.z,l=this.drift.y,u=t.kind===`snow`?12:0,d=e.x-yd.x/2,f=e.y-yd.y/2,p=e.z-yd.z/2,m=(e,t)=>(e%t+t)%t;for(let e=0;e<a;e++){let t=e*3,n=d+m(i[t]+s+(u?Math.sin(this.t+e)*u:0)-d,yd.x),a=f+m(i[t+1]+l-f,yd.y),h=p+m(i[t+2]+c-p,yd.z);if(o){let e=t*2;r[e]=n,r[e+1]=a,r[e+2]=h,r[e+3]=n-this.wind.x*.04,r[e+4]=a+16,r[e+5]=h-this.wind.z*.04}else r[t]=n,r[t+1]=a,r[t+2]=h}n.needsUpdate=!0},updateLightning(e,t){let n=(t.targets||[t.plane]).filter(e=>e&&e.alive),r=n.length?n[Math.floor(Math.random()*n.length)]:null,i=t.plane;if(this.nextBolt-=e,!this.remoteBolts&&this.nextBolt<=0&&r){let[e,t]=vd.every;this.nextBolt=e+Math.random()*(t-e);let n=r.forward().multiplyScalar(r.speed*vd.lead),i=r.pos.clone().add(n);i.x+=(Math.random()-.5)*160,i.z+=(Math.random()-.5)*160,i.y=fu(i.x,i.z),this.bolts.push(this.makeBolt(i,r.pos.y)),this.onBolt&&this.onBolt(i,r.pos.y)}for(let n=this.bolts.length-1;n>=0;n--){let r=this.bolts[n];if(r.t+=e,!r.struck&&r.t>=vd.warn){r.struck=!0,this.flash=1,r.bolt&&(r.bolt.visible=!0);let e=vd.radius*vd.radius,n=e=>(e.x-r.pos.x)**2+(e.z-r.pos.z)**2;i&&i.alive&&n(i.pos)<e&&t.onPlayerHit&&t.onPlayerHit(vd.playerDamage,`LIGHTNING`);for(let r of t.enemies||[])r.alive&&n(r.pos)<e*1.6&&t.onEnemyHit&&t.onEnemyHit(r,vd.enemyDamage,r.pos)}let a=r.struck?0:.25+.6*(r.t/vd.warn);for(let e of r.marks||[])e.material&&(e.material.opacity=a);r.t>vd.warn+.25&&(this.removeBolt(r),this.bolts.splice(n,1))}},addBolt(e,t){this.bolts.push(this.makeBolt(e,t))},makeBolt(e,t=e.y+400){let n={pos:e,t:0,struck:!1,marks:[]};if(!this.scene)return n;let r=1600,i=()=>new Hr({color:13626111,transparent:!0,opacity:.25,depthWrite:!1}),a=new B(new Vi(4,4,r,8),i());a.position.set(e.x,e.y+r/2,e.z);for(let r of[e.y+3,t]){let t=new B(new Qi(vd.radius,2.5,6,48),i());t.rotation.x=Math.PI/2,t.position.set(e.x,r,e.z),n.marks.push(t)}n.marks.push(a),n.bolt=new B(new Bi(7,r,7),new Hr({color:16777215})),n.bolt.position.copy(a.position),n.bolt.visible=!1;for(let e of[...n.marks,n.bolt])this.scene.add(e);return n},removeBolt(e){if(this.scene)for(let t of[...e.marks||[],e.bolt])t&&(this.scene.remove(t),t.geometry&&t.geometry.dispose&&t.geometry.dispose(),t.material&&t.material.dispose&&t.material.dispose())}};function xd(e){let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0}var Sd=(e=new Date(Date.now()))=>e.toISOString().slice(0,10),Cd=`2026-10-01`,wd=e=>e>=`2026-12-12`?Kl:e>=`2026-10-07`?Wl:Ul;function Td(e){let t=xd(`skybreak:`+e),n=Ul[t%Ul.length];return{biome:n,seed:1+(t>>>4)%99991,weather:_d(n,(t>>>12)%1e3/1e3,e),daily:!0,day:e}}var Ed=e=>new Date(Date.parse(e+`T00:00:00Z`)+864e5).toISOString().slice(0,10),Dd=e=>new Date(Date.parse(e+`T00:00:00Z`)-864e5).toISOString().slice(0,10);function Od(e,t,n){let r=xd(`skybreak:`+e);e>=`2026-10-07`&&(r=(r^r>>>16)>>>0,r=Math.imul(r,73244475)>>>0,r=(r^r>>>16)>>>0,r=Math.imul(r,73244475)>>>0,r=(r^r>>>16)>>>0);let i=wd(e).filter(e=>e!==t.biome&&e!==n.biome),a=i[r%i.length],o=1+(r>>>4)%99991,s=(r>>>12)%1e3/1e3,c=_d(a,s,e);for(let n=1;n<8&&c===t.weather;n++)c=_d(a,(s+n*.37)%1,e);return e>=`2026-12-12`?{biome:a,seed:o,weather:c,daily:!0,day:e,wrap:!0}:{biome:a,seed:o,weather:c,daily:!0,day:e}}var kd=new Map;function Ad(e=Sd()){if(e<`2026-10-01`)return Td(e);if(!kd.has(e)){let t=Cd,n=Td(Dd(Dd(t))),r=Td(Dd(t));for(let i=0;i<2e4&&(kd.has(t)||kd.set(t,Od(t,r,n)),!(t>=e));i++)n=r,r=kd.get(t),t=Ed(t)}return{...kd.get(e)}}function jd(e=null,t=Math.random){let n=e&&Hl[e]?e:Kl[Math.floor(t()*Kl.length)];return{biome:n,seed:1+Math.floor(t()*99991),weather:_d(n,t()),daily:!1,day:null,wrap:!0}}var Md={biome:`forest`,seed:0,weather:`clear`,daily:!1,day:null},Nd=e=>`${Hl[e.biome].name} · ${ud[e.weather].name}`;function Pd(e=10474239,t=2845872){let n=new Dn,r=new la({color:e}),i=new la({color:t}),a=new B(new Vi(3.2,2,26,8),r);a.rotation.x=Math.PI/2,n.add(a);let o=new B(new Hi(3.2,9,8),r);o.rotation.x=-Math.PI/2,o.position.z=-17.5,n.add(o);let s=new B(new Bi(34,1.1,7),i);s.position.z=-1,n.add(s);let c=new B(new Bi(13,1,4),i);c.position.z=11,n.add(c);let l=new B(new Bi(1,7,5),i);l.position.set(0,3.5,11),n.add(l);let u=new B(new Zi(2.6,8,6),new la({color:858922}));return u.position.set(0,2.2,-4),u.scale.set(1,.7,1.8),n.add(u),n}var Fd=new L,Id=class{constructor(e,t=null){this.scene=e,this.P={...H.plane,...t||{}},this.propellers=[],this.mesh=Pd(),e.add(this.mesh),this.reset()}applySpec(e,t=null,n=[]){this.P={...H.plane,...e||{}},t&&(this.scene.remove(this.mesh),this.mesh=t,this.scene.add(this.mesh),this.propellers=n),this.reset()}get maxHp(){return this.P.hp}reset(){let e=this.P;this.pos=new L(0,tu(),0),this.quat=new kt,this.speed=e.speedBase,this.hp=e.hp,this.alive=!0,this.invuln=e.respawnInvuln,this.roll=0,this.doubleT=0,this.rapidT=0,this.pairT=0,this.mRapidT=0,this.burnT=0,this.focusT=0,this.pierceT=0,this.wingmanT=0,this.shieldT=0,this.shieldHp=0,this.missiles=e.missileStart??H.missile.startAmmo,this.reloadT=0,this.gunCd=0,this.railCd=0,this.missCd=0,this.treeHits=0,this.ramCd=0,this.deathCause=``,this.syncMesh()}forward(e=new L){return e.set(0,0,-1).applyQuaternion(this.quat)}up(e=new L){return e.set(0,1,0).applyQuaternion(this.quat)}right(e=new L){return e.set(1,0,0).applyQuaternion(this.quat)}syncMesh(){this.mesh.position.copy(this.pos),this.mesh.quaternion.copy(this.quat),this.mesh.visible=this.alive&&!(this.invuln>0&&Math.floor(this.invuln*4)%2==0)}update(e,t){if(!this.alive)return;let n=this.P;this.invuln>0&&(this.invuln-=e),this.doubleT>0&&(this.doubleT-=e),this.rapidT>0&&(this.rapidT-=e),this.pairT>0&&(this.pairT-=e),this.mRapidT>0&&(this.mRapidT-=e),this.burnT>0&&(this.burnT-=e),this.focusT>0&&(this.focusT-=e),this.pierceT>0&&(this.pierceT-=e),this.wingmanT>0&&(this.wingmanT-=e),this.shieldT>0&&(this.shieldT-=e,this.shieldT<=0&&(this.shieldHp=0));let r=this.burnT>0?H.power.burnMul:1,i=n.speedMax*r,a=n.speedBase*r;this.gunCd>0&&(this.gunCd-=e),this.railCd>0&&(this.railCd-=e),this.missCd>0&&(this.missCd-=e);let o=n.missileMax??H.missile.maxAmmo;n.missileReload>0&&this.missiles<o?(this.reloadT+=e,this.reloadT>=n.missileReload&&(this.reloadT=0,this.missiles++)):this.reloadT=0;let s=this.speed;if(t.throttleUp)s+=n.throttleAccel*e;else if(t.throttleDown)s-=n.throttleAccel*e;else{let t=a-this.speed;s+=Math.sign(t)*Math.min(Math.abs(t),n.throttleDrag*e)}s>i&&(s=Math.max(i,this.speed-2*n.throttleDrag*e)),this.speed=Math.max(n.speedMin,s);let c=(.65+.35*Math.min(1,this.speed/n.speedMax))*r,l=Math.min(n.ceiling||H.world.ceiling,H.world.ceiling),u=H.world.ceilingSoft;this.pos.y>l-u&&(c*=1-H.atmosphere.thinFeel*Math.min(1,(this.pos.y-(l-u))/u));let d=e=>e===!0?1:Math.max(0,Math.min(1,+e||0)),f=d(t.pitchUp)-d(t.pitchDown),p=d(t.rollLeft)-d(t.rollRight),m=d(t.yawLeft)-d(t.yawRight),h=new kt,g=new ln;f!==0&&(g.set(f*n.pitchRate*c*e,0,0,`XYZ`),h.setFromEuler(g),this.quat.multiply(h)),n.pitchDrift&&(g.set(n.pitchDrift*e,0,0,`XYZ`),h.setFromEuler(g),this.quat.multiply(h));{let t=this.right(),i=this.up(),a=Math.atan2(t.y,i.y),o=n.rollBias||0,s=Math.max(-n.maxBank,Math.min(n.maxBank,p*n.maxBank+o))-a,c=Math.sign(s)*Math.min(Math.abs(s),n.rollRate*r*e);Math.abs(c)>1e-6&&(g.set(0,0,c,`XYZ`),h.setFromEuler(g),this.quat.multiply(h))}m!==0&&(g.set(0,m*n.yawRate*e,0,`XYZ`),h.setFromEuler(g),this.quat.multiply(h));let _=this.right(),v=this.up();this.roll=Math.atan2(_.y,v.y);let y=Math.sin(this.roll)*n.bankTurn*c*e;if(Math.abs(y)>1e-6){let e=new kt().setFromAxisAngle(new L(0,1,0),y);this.quat.premultiply(e)}this.quat.normalize();let b=this.forward();this.pos.addScaledVector(b,this.speed*e);let x=H.world.size/2-120;if(!Xl())for(let e of[`x`,`z`])this.pos[e]>x&&(this.pos[e]=x),this.pos[e]<-x&&(this.pos[e]=-x);let S=H.world,C=Math.min(n.ceiling||S.ceiling,S.ceiling),w=C-S.ceilingSoft;this.pos.y>w&&b.y>0&&(this.pos.y-=b.y*this.speed*e*Math.min(1,(this.pos.y-w)/S.ceilingSoft)),this.pos.y>C&&(this.pos.y=Math.max(C,this.pos.y-60*e)),this.pos.y>S.ceiling&&(this.pos.y=S.ceiling);let T=fu(this.pos.x,this.pos.z),E=!1;if(n.tips){for(let e of n.tips)if(Fd.set(e.x,e.y,e.z).applyQuaternion(this.quat).add(this.pos),Fd.y<fu(Fd.x,Fd.z)){E=!0;break}}if(this.pos.y-n.groundClearance<T||E){this.crash(),(pu(this.pos.x,this.pos.z)||E&&pu(Fd.x,Fd.z))&&(this.deathCause=`BUILDING`),this.syncMesh();return}let D=rd(this.pos.x,this.pos.y,this.pos.z,n.radius);if(D&&(ad(D,b,this.speed),this.treeHits++,this.speed=Math.max(n.speedMin,this.speed*n.treeSlow),this.hurt(n.treeDamage,`TREE`),!this.alive))this.syncMesh();else{for(let t of this.propellers)t.rotation.z+=(20+this.speed*.12)*e;this.syncMesh()}}hurt(e,t=`ENEMY FIRE`){if(!this.alive||this.invuln>0)return!1;if(this.shieldT>0&&this.shieldHp>0){let t=Math.min(this.shieldHp,e);if(this.shieldHp-=t,e-=t,e<=0)return!0}return this.hp-=e,this.hp<=0&&(this.hp=0,this.alive=!1,this.deathCause=t),!0}crash(){this.alive&&(this.hp=0,this.alive=!1,this.deathCause=`TERRAIN`)}heal(e){this.hp=Math.min(this.P.hp,this.hp+e)}},Ld=null,Rd=()=>Ld?Ld():Math.random();function zd(e){let t=Ld;return Ld=e||null,t}var Bd=new L,Vd=new L,Hd=new L,Ud=new L(0,0,1);function Wd(e,t,n){Hd.copy(t).sub(e);let r=Hd.lengthSq(),i=r>0?Math.max(0,Math.min(1,Vd.copy(n).sub(e).dot(Hd)/r)):0;return Vd.copy(e).addScaledVector(Hd,i).distanceToSquared(n)}function Gd(e,t,n){let r=H.blade.length;return(e.bladeMounts||[]).map(e=>{let i=new L(e.x,e.y,e.z).applyQuaternion(n).add(t),a=new L(e.dx||0,0,e.dz||0).applyQuaternion(n);return{a:i,b:i.clone().addScaledVector(a,r)}})}function Kd(e,t,n){for(let r of e)if(Wd(r.a,r.b,t)<n*n){Hd.copy(r.b).sub(r.a);let e=Hd.lengthSq(),n=e>0?Math.max(0,Math.min(1,Vd.copy(t).sub(r.a).dot(Hd)/e)):0;return r.a.clone().addScaledVector(Hd,n)}return null}function qd(e,t,n,r){let i=Bd.copy(n).sub(e),a=r.lengthSq()-t*t,o=2*i.dot(r),s=i.lengthSq(),c;if(Math.abs(a)<1e-4)c=s>1e-6?-s/o:0;else{let e=o*o-4*a*s;if(e<0)return null;let t=Math.sqrt(e),n=(-o+t)/(2*a),r=(-o-t)/(2*a);if(c=Math.min(n>0?n:1/0,r>0?r:1/0),!isFinite(c))return null}return c<0?null:new L().copy(r).multiplyScalar(c).add(n)}function Jd(e,t,n,r,i){let a=null,o=1/0;for(let s of n){if(!s.alive)continue;let n=Bd.copy(s.pos).sub(e),c=n.length();if(c>r||c<1)continue;let l=Math.acos(Math.max(-1,Math.min(1,n.dot(t)/c)));if(l>i)continue;let u=l*900+c*.35;u<o&&(o=u,a=s)}return a}function Yd(e){let t=H.missile,n=e.level||1;return t.damage*(t.bossMul??1)*(t.bossScale?1+(n-1)*H.enemy.boss.levelHp:1)}function Xd(e,t,n,r,i,a=[]){let o=new Map;for(let e of a){if(!e.target||!e.target.alive)continue;let t=e.target.type===`boss`?Yd(e.target):e.dmg;o.set(e.target,(o.get(e.target)||0)+t)}return Jd(e,t,n.filter(e=>!((o.get(e)||0)>=e.hp)),r,i)}var Zd=class{constructor(e){this.scene=e,this.bullets=[],this.missiles=[],this.enemyShots=[],this.pvpMissiles=[],this.missileMul=1,this.bladeMul=1,this.shotsFired=0,this.shotsHit=0,this.volleys=0,this.bulletGeo=new Zi(H.gun.radius,6,4),this.bulletMat=new Hr({color:16773258}),this.enemyMat=new Hr({color:16738906}),this.missileGeo=new Hi(2.6,12,6),this.missileMat=new Hr({color:15267071}),this.railGeo=new Bi(1.4,1.4,46),this.railMat=new Hr({color:8386303}),this.bladeCd=new Map}clear(){for(let e of[this.bullets,this.missiles,this.enemyShots,this.pvpMissiles])for(let t of e)this.scene.remove(t.mesh);this.bullets.length=0,this.missiles.length=0,this.enemyShots.length=0,this.pvpMissiles.length=0,this.shotsFired=0,this.shotsHit=0,this.volleys=0,this.bladeCd.clear(),this.missileMul=1,this.bladeMul=1}fireGun(e,t){if(this.fireRail(e),e.gunCd>0)return;e.gunCd=H.gun.cooldown*(e.rapidT>0?H.power.rapidMul:1);let n=e.forward(),r=e.right(),i=e.P&&e.P.cannonMounts?e.P.cannonMounts:[{x:0,y:0,z:-16}];if(!i.length)return;this.volleys++;let a=e.doubleT>0?i.length>1?[-3.5,3.5]:[-7,7]:[0];for(let t of i){let i=new L(t.x,t.y,t.z).applyQuaternion(e.quat).add(e.pos);for(let t of a){let a=n.clone();a.x+=(Rd()-.5)*H.gun.spread,a.y+=(Rd()-.5)*H.gun.spread,a.z+=(Rd()-.5)*H.gun.spread,a.normalize();let o=i.clone().addScaledVector(r,t),s=new B(this.bulletGeo,this.bulletMat);s.position.copy(o),this.scene.add(s);let c=H.gun.damage*(e.P&&e.P.gunDamageMul||1);this.bullets.push(e.pierceT>0?{mesh:s,pos:o,dir:a,life:H.gun.life,dmg:c,pierce:1}:{mesh:s,pos:o,dir:a,life:H.gun.life,dmg:c}),this.shotsFired++}}this.onFire&&this.onFire(e,i)}fireRail(e){let t=e.P&&e.P.railMounts;if(!t||!t.length||e.railCd>0)return;let n=H.rail;e.railCd=n.cooldown*(e.rapidT>0?H.power.rapidMul:1);let r=e.forward(),i=n.damage*(e.P.railDamageMul||1);for(let a of t){let t=new L(a.x,a.y,a.z).applyQuaternion(e.quat).add(e.pos),o={mesh:this.railMesh(t,r),pos:t,dir:r.clone(),life:n.life,dmg:i,rail:!0,spd:n.speed};e.pierceT>0&&(o.pierce=1),this.bullets.push(o)}this.onRail?this.onRail(e,t):this.onFire&&this.onFire(e,t)}railMesh(e,t){let n=new B(this.railGeo,this.railMat);return n.position.copy(e),n.quaternion&&n.quaternion.setFromUnitVectors&&n.quaternion.setFromUnitVectors(Ud,t),this.scene.add(n),n}justCut(e){return this.bladeCd.has(e)}bladeStrike(e,t,n,r){for(let[e,t]of this.bladeCd)t-r<=0||e.alive===!1?this.bladeCd.delete(e):this.bladeCd.set(e,t-r);let i=e.P&&e.P.bladeMounts;if(!e.alive||!i||!i.length)return 0;let a=H.blade,o=Gd(e.P,e.pos,e.quat),s=0;for(let r of t){if(r.alive===!1||this.bladeCd.has(r))continue;let t=Kd(o,r.pos,r.radius+a.pad);t&&(this.bladeCd.set(r,a.cooldown),n(r,a.damage*(e.P.bladeDamageMul||1)*this.bladeMul,t),s++)}return s}addRemoteBullet(e,t,n,r=0,i=0){let a=new L(e[0],e[1],e[2]),o=new L(t[0],t[1],t[2]).normalize(),s;i?s=this.railMesh(a,o):(s=new B(this.bulletGeo,this.bulletMat),s.position.copy(a),this.scene.add(s));let c={mesh:s,pos:a,dir:o,life:i?H.rail.life:H.gun.life,dmg:n,remote:!0};r&&(c.pierce=r),i&&(c.spd=i,c.rail=!0),this.bullets.push(c)}addAllyBullet(e,t,n){let r=new B(this.bulletGeo,this.bulletMat);r.position.copy(e),this.scene.add(r),this.bullets.push({mesh:r,pos:e.clone(),dir:t.clone().normalize(),life:H.gun.life,dmg:n,ally:!0})}addPvpShot(e,t,n,r,i=0){let a=new L(e[0],e[1],e[2]),o=new L(t[0],t[1],t[2]).normalize(),s;i?s=this.railMesh(a,o):(s=new B(this.bulletGeo,this.enemyMat),s.position.copy(a),this.scene.add(s)),this.enemyShots.push({mesh:s,pos:a,dir:o,life:i?H.rail.life:H.gun.life,dmg:n,speed:i||H.gun.speed,owner:r,rail:!!i})}addPvpMissile({pos:e,dir:t,target:n,dmg:r,owner:i,mine:a,vid:o=null}){let s=new B(this.missileGeo,this.enemyMat);s.position.copy(e),this.scene.add(s),this.pvpMissiles.push({mesh:s,pos:e.clone(),dir:t.clone().normalize(),life:H.missile.life,dmg:r,target:n,owner:i,mine:a,vid:o})}fireMissile(e,t,n=!1){if(!n){if(e.missCd>0||e.missiles<=0)return!1;e.missCd=H.missile.cooldown*(e.mRapidT>0?H.power.rapidMul:1),e.missiles--}let r=e.forward(),i=e.pos.clone().addScaledVector(r,14);n&&e.right&&i.addScaledVector(e.right(),8);let a=new B(this.missileGeo,this.missileMat);return a.position.copy(i),this.scene.add(a),this.missiles.push({mesh:a,pos:i,dir:r.clone(),life:H.missile.life,dmg:H.missile.damage*this.missileMul,target:t}),this.onLaunch&&this.onLaunch(i,e),!0}pairDue(e){return e.pairT>0&&(e.pairN=(e.pairN||0)+1,e.pairN%2==0)}fireEnemy(e,t,n,r){this.onEnemyFire&&this.onEnemyFire(e,t,n,r);let i=new B(this.bulletGeo,this.enemyMat);i.scale.setScalar(1.5),i.position.copy(e),this.scene.add(i),this.enemyShots.push({mesh:i,pos:e.clone(),dir:t.clone().normalize(),life:4.5,dmg:r,speed:n})}update(e,t){let{enemies:n,plane:r,onEnemyHit:i,onPlayerHit:a}=t;for(let t=this.bullets.length-1;t>=0;t--){let r=this.bullets[t];r.life-=e;let a=H.gun.life-r.life;if(H.gun.assistTurn>0&&a<H.gun.assistWindow){let t=Jd(r.pos,r.dir,n,H.gun.assistRange,H.gun.assistCone);t&&(Bd.copy(t.pos).sub(r.pos).normalize(),r.dir.lerp(Bd,Math.min(1,H.gun.assistTurn*e)).normalize())}let o=r.rail?r.pos.clone():null;r.pos.addScaledVector(r.dir,(r.spd||H.gun.speed)*e),r.mesh.position.copy(r.pos);let s=r.life<=0;if(!s)for(let e of n){if(!e.alive||r.passed&&r.passed.has(e))continue;let t=e.radius+H.gun.radius+H.gun.hitPad;if((o?Wd(o,r.pos,e.pos):Bd.copy(e.pos).sub(r.pos).lengthSq())<t*t){if(i(e,r.dmg,r.pos,r),!r.remote&&!r.ally&&!r.passed&&!r.rail&&this.shotsHit++,r.pierce>0&&!e.solid){r.pierce--,(r.passed||=new Set).add(e);continue}if(r.rail&&H.rail.pierce&&!e.solid){(r.passed||=new Set).add(e);continue}s=!0;break}}!s&&r.pos.y<fu(r.pos.x,r.pos.z)&&(s=!0),s&&(this.scene.remove(r.mesh),this.bullets.splice(t,1))}for(let t=this.missiles.length-1;t>=0;t--){let r=this.missiles[t];if(r.life-=e,r.target&&r.target.alive){let t=r.target.vel?qd(r.pos,H.missile.speed,r.target.pos,r.target.vel):null;Bd.copy(t||r.target.pos).sub(r.pos).normalize(),r.dir.lerp(Bd,Math.min(1,H.missile.turnRate*e)).normalize()}r.pos.addScaledVector(r.dir,H.missile.speed*e),r.mesh.position.copy(r.pos),r.mesh.quaternion.setFromUnitVectors(new L(0,1,0),r.dir);let a=r.life<=0;if(!a)for(let e of n){if(!e.alive)continue;let t=e.radius+H.missile.radius+H.missile.hitPad;if(Bd.copy(e.pos).sub(r.pos).lengthSq()<t*t){i(e,e.type===`boss`?Yd(e):r.dmg,r.pos),a=!0;break}}!a&&r.pos.y<fu(r.pos.x,r.pos.z)&&(a=!0),a&&(this.scene.remove(r.mesh),this.missiles.splice(t,1))}for(let t=this.enemyShots.length-1;t>=0;t--){let n=this.enemyShots[t];n.life-=e;let i=n.rail?n.pos.clone():null;n.pos.addScaledVector(n.dir,n.speed*e),n.mesh.position.copy(n.pos);let o=n.life<=0;if(!o&&r.alive){let e=(r.P?r.P.radius:H.plane.radius)+8;(i?Wd(i,n.pos,r.pos):Bd.copy(r.pos).sub(n.pos).lengthSq())<e*e&&(a(n.dmg,void 0,n),o=!0)}!o&&n.pos.y<fu(n.pos.x,n.pos.z)&&(o=!0),o&&(this.scene.remove(n.mesh),this.enemyShots.splice(t,1))}for(let t=this.pvpMissiles.length-1;t>=0;t--){let n=this.pvpMissiles[t];n.life-=e;let r=n.target;r&&r.alive&&(Bd.copy(r.pos).sub(n.pos).normalize(),n.dir.lerp(Bd,Math.min(1,H.missile.turnRate*H.versus.missileTurnMul*e)).normalize()),n.pos.addScaledVector(n.dir,H.missile.speed*e),n.mesh.position.copy(n.pos),n.mesh.quaternion.setFromUnitVectors(new L(0,1,0),n.dir);let i=n.life<=0||n.pos.y<fu(n.pos.x,n.pos.z);if(!i&&r&&r.alive){let e=(r.P?r.P.radius:H.plane.radius)+H.missile.radius+4;r.pos.distanceToSquared(n.pos)<e*e&&(n.mine&&a(n.dmg,`MISSILE`,n),i=!0)}i&&(this.scene.remove(n.mesh),this.pvpMissiles.splice(t,1))}}},Qd=()=>H.world.size/2-120;function $d(e,t=H.world.ceiling){let n=Qd();Xl()||(e.x=Math.max(-n,Math.min(n,e.x)),e.z=Math.max(-n,Math.min(n,e.z)));let r=Math.min(t,H.world.ceiling);e.y>r&&(e.y=r)}var ef=new L,tf=new L;function nf(e,t){let n=H.enemy.fighter,r=e.P&&e.P.bladeMounts;if(!r||!r.length||!e.quat)return n.breakOffDist;tf.copy(t).sub(e.pos).normalize();let i=Math.cos(n.bladeCone),a=0;for(let t of r)ef.set(t.dx||0,0,t.dz||0).applyQuaternion(e.quat).dot(tf)<i||(a=Math.max(a,Math.hypot(t.x,t.y,t.z)+H.blade.length));return a?Math.min(n.breakOffDist,a*n.bladeBreakOff):n.breakOffDist}var rf=new L,af=new L(0,1,0),of=new L(0,0,-1),sf={drone:{name:`DIVE DRONES`,tip:`a blinking marker is diving at you: shoot it or break hard`},bomber:{name:`HEAVY BOMBER`,tip:`tough, but always drops a power-up`},ace:{name:`ACE`,tip:`dodges when you aim at it; lead your shots`},carrier:{name:`SHIELD CARRIER`,tip:`shields nearby enemies; knock it out first`}};function cf(){let e=new Dn,t=new la({color:2763312}),n=new Hr({color:16726843}),r=new B(new Hi(3.6,18,6),t);r.rotation.x=-Math.PI/2,e.add(r);let i=new B(new Bi(14,.8,4),t);i.position.z=5,e.add(i);let a=new B(new Zi(2.2,8,6),n);a.position.z=-8,e.add(a);let o=new B(new Zi(1.8,6,5),n);return o.position.z=9,e.add(o),e}function lf(){let e=new Dn,t=new la({color:3885660}),n=new Hr({color:6737151});e.add(new B(new Yi(11),t));let r=new B(new Qi(19,1.8,6,24),n);r.rotation.x=Math.PI/2,r.name=`ring`,e.add(r);let i=new B(new Zi(5,10,8),n);return e.add(i),e}function uf(e){if(e===`drone`)return cf();if(e===`carrier`)return lf();if(e===`ace`)return Pd(2829107,16119285);if(e===`bomber`){let e=Pd(6122314,3095080);return e.scale.setScalar(2.3),e}return Pd(16757671,9187119)}function df(){let e=new Dn,t=new la({color:9081768}),n=new Hr({color:6750156}),r=new B(new Vi(70,46,16,20),t);e.add(r);let i=new B(new Qi(64,5,8,24),t);i.rotation.x=Math.PI/2,e.add(i);let a=new B(new Zi(28,16,10,0,Math.PI*2,0,Math.PI/2),n);a.position.y=8,e.add(a);for(let t=0;t<8;t++){let r=t/8*Math.PI*2,i=new B(new Zi(4,6,5),n);i.position.set(Math.cos(r)*52,-8,Math.sin(r)*52),e.add(i)}return e}var ff=new Map;function pf(e){let t=e.geometry?new B(e.geometry,e.material):new Dn;t.position.copy(e.position),t.scale.copy(e.scale),t.rotation.x=e.rotation.x,t.rotation.y=e.rotation.y,t.rotation.z=e.rotation.z,t.name=e.name||``;for(let n of e.children)t.add(pf(n));return t}function mf(e){ff.has(e)||ff.set(e,e===`boss`?df():uf(e));let t=pf(ff.get(e));return e===`carrier`&&(t.userData.ring=t.children.find(e=>e.name===`ring`)),t}var hf=null,gf=null,_f=class e{constructor(t,n,r,i=1,a=1){if(this.id=++e.nextId,this.type=n,this.alive=!0,this.pos=r.clone(),this.vel=new L,this.quat=new kt,this.shootCd=1+Rd()*1.5,this.t=0,this.canAttack=!0,this.orbitDir=Rd()<.5?1:-1,this.shielded=!1,this.ceiling=H.enemy[n]&&H.enemy[n].ceiling||H.atmosphere.stockCeiling,n===`boss`){let e=H.enemy.boss;this.mesh=mf(`boss`),this.hp=this.maxHp=Math.round(e.hp*i),this.radius=e.radius,this.speed=e.speed,this.score=e.score,this.cdVolley=1.5,this.cdRing=3,this.cdHoming=4,this.fireRate=1+(a-1)*e.levelFire,this.level=a}else{let e=H.enemy[n];this.mesh=mf(n),this.hp=this.maxHp=Math.round(e.hp*i),this.radius=e.radius,this.speed=e.speed,this.score=e.score}this.solid=n===`boss`||n===`bomber`,this.blastRadius=n===`drone`?H.enemy.drone.blastRadius:0,this.ramDamage=n===`drone`?H.enemy.drone.ramDamage:this.solid?H.plane.bossRamDamage:H.plane.ramDamage,this.alwaysDrops=n===`bomber`,this.attacks=n!==`carrier`,this.burstLeft=0,this.burstGapT=0,this.burstCd=1.5,this.jinkT=0,this.jinkCd=0,this.jinkDir=null,this.mesh.position.copy(this.pos),t.add(this.mesh),n!==`boss`&&n!==`carrier`&&(hf||(hf=new Zi(1,14,10),gf=new Hr({color:6737151,transparent:!0,opacity:.28,depthWrite:!1})),this.bubble=new B(hf,gf),this.bubble.scale.setScalar(this.radius*1.8),this.bubble.visible=!1,t.add(this.bubble)),this.scene=t}remove(){this.scene.remove(this.mesh),this.bubble&&this.scene.remove(this.bubble)}hurt(e){return this.alive?(this.shielded&&(e*=H.enemy.carrier.shieldFactor),this.hp-=e,this.hp<=0&&(this.hp=0,this.alive=!1,!0)):!1}update(e,t,n,r=[]){this.alive&&(this.t+=e,this.type===`boss`?this.updateBoss(e,t,n):this.type===`drone`?this.updateDrone(e,t):this.type===`bomber`?this.updateBomber(e,t,n):this.type===`carrier`?this.updateCarrier(e,t,r):this.updateFighter(e,t,n),this.mesh.position.copy(this.pos),this.bubble&&(this.bubble.visible=this.shielded,this.shielded&&this.bubble.position.copy(this.pos)))}orbitDesired(e,t,n=60){let r=this.pos.clone().sub(e.pos);r.y=0;let i=r.length()||1;r.multiplyScalar(1/i);let a=new L(-r.z,0,r.x).multiplyScalar(this.orbitDir),o=(i-t)/t,s=a.addScaledVector(r,-o*1.2).normalize();return s.y=(Math.min(e.pos.y+n,this.ceiling)-this.pos.y)*.004,s}steer(e,t,n,r=this.speed){let i=fu(this.pos.x,this.pos.z);this.pos.y-i<120&&(t.y+=.7),this.pos.y>this.ceiling-40&&(t.y=Math.min(t.y,0));let a=Qd();if(!Xl())for(let e of[`x`,`z`]){let n=Math.abs(this.pos[e])-(a-200);n>0&&(t[e]-=Math.sign(this.pos[e])*n*.01)}t.normalize();let o=rf.set(0,0,-1).applyQuaternion(this.quat);o.lerp(t,Math.min(1,n*e)).normalize(),this.quat.setFromUnitVectors(of,o),this.mesh.quaternion.copy(this.quat),this.vel.copy(o).multiplyScalar(r),this.pos.addScaledVector(this.vel,e);let s=fu(this.pos.x,this.pos.z);this.pos.y<s+60&&(this.pos.y=s+60),$d(this.pos,this.ceiling)}shootAt(e,t,n,r,i,a){let o=e.forward().multiplyScalar(e.speed),s=qd(n,r,e.pos,o),c=(s?s.clone():e.pos.clone()).sub(n).normalize(),l=1-a;c.x+=(Rd()-.5)*l*.5,c.y+=(Rd()-.5)*l*.5,c.z+=(Rd()-.5)*l*.5,t.fireEnemy(n.clone(),c.normalize(),r,i)}updateFighter(e,t,n){let r=H.enemy[this.type],i=t.pos.clone().sub(this.pos),a=i.length(),o;this.canAttack?a<nf(t,this.pos)?(o=this.pos.clone().sub(t.pos).normalize(),o.y+=.25):o=i.clone().normalize():o=this.orbitDesired(t,H.enemy.fighter.standoffDist);let s=this.speed;if(this.type===`ace`){if(this.jinkCd>0&&(this.jinkCd-=e),this.jinkT>0)this.jinkT-=e,o=o.multiplyScalar(.3).add(this.jinkDir),s*=1.15;else if(this.jinkCd<=0&&t.alive&&a<r.jinkRange&&a>1){let e=t.forward();if(-i.dot(e)/a>Math.cos(r.jinkCone)){this.jinkT=r.jinkTime,this.jinkCd=r.jinkCooldown;let t=e.clone().cross(af).normalize().multiplyScalar(Rd()<.5?1:-1);t.y=(Rd()-.3)*.6,this.jinkDir=t.normalize().multiplyScalar(r.jinkStrength)}}}this.steer(e,o,r.turnRate,s),this.shootCd-=e,this.canAttack&&this.shootCd<=0&&a<r.gunRange*bd.vis&&t.alive&&(this.shootCd=r.gunCooldown*(.7+Rd()*.6),this.shootAt(t,n,this.pos,r.gunSpeed,r.gunDamage,r.leadAccuracy))}updateDrone(e,t){let n=H.enemy.drone,r,i=n.turnRate;if(this.canAttack&&t.alive){let e=this.pos.distanceTo(t.pos),a=t.forward().multiplyScalar(t.speed),o=qd(this.pos,this.speed,t.pos,a);r=(o?o.clone():t.pos.clone()).sub(this.pos).normalize(),e<n.commitDist&&(i=n.commitTurn)}else r=this.orbitDesired(t,H.enemy.fighter.standoffDist+120,90);this.steer(e,r,i)}updateBomber(e,t,n){let r=H.enemy.bomber;if(this.steer(e,this.orbitDesired(t,r.orbitDist,120),r.turnRate),!t.alive||!this.canAttack){this.burstLeft=0;return}let i=this.pos.distanceTo(t.pos);if(this.burstLeft>0){if(this.burstGapT-=e,this.burstGapT<=0){let e=this.pos.clone().addScaledVector(this.vel.clone().normalize(),-this.radius*.8);this.shootAt(t,n,e,r.gunSpeed,r.gunDamage,.6),this.burstLeft--,this.burstGapT=r.burstGap}}else this.burstCd-=e,this.burstCd<=0&&i<r.gunRange*bd.vis&&(this.burstLeft=r.burst,this.burstGapT=0,this.burstCd=r.burstCooldown)}updateCarrier(e,t,n){let r=H.enemy.carrier,i=new L,a=0;for(let e of n)e!==this&&e.alive&&e.type!==`carrier`&&e.type!==`boss`&&(i.add(e.pos),a++);let o,s=this.pos.clone().sub(t.pos),c=s.length()||1;if(c<r.standoffDist*.7)o=s.multiplyScalar(1/c),o.y=.1;else if(a){i.multiplyScalar(1/a);let e=i.clone().sub(t.pos);e.y=0;let n=e.length()||1,s=i.clone().addScaledVector(e,200/n);s.y=Math.max(s.y,t.pos.y+80),o=s.sub(this.pos),o.lengthSq()<3600?o=this.orbitDesired(t,r.standoffDist,80):o.normalize()}else o=this.orbitDesired(t,r.standoffDist,80);this.steer(e,o,r.turnRate),this.mesh.userData&&this.mesh.userData.ring&&(this.mesh.userData.ring.rotation.z+=1.5*e)}updateBoss(e,t,n){let r=H.enemy.boss,i=fu(this.pos.x,this.pos.z),a=r.standoffDist,o=rf.copy(this.pos).sub(t.pos);o.y=0;let s=o.length()||1;o.multiplyScalar(1/s);let c=s-a,l=Math.sign(c)*Math.min(Math.abs(c),this.speed*e);this.pos.addScaledVector(o,-l);let u=Math.max(i+300,r.hoverHeight);if(this.pos.y+=Math.sign(u-this.pos.y)*Math.min(Math.abs(u-this.pos.y),this.speed*e),$d(this.pos,this.ceiling),this.mesh.rotation.y+=.6*e,!t.alive)return;let d=()=>rf.copy(t.pos).sub(this.pos).normalize().clone();if(this.cdVolley-=e,this.cdVolley<=0){this.cdVolley=r.volleyCooldown/this.fireRate;let e=d();for(let t=-1;t<=1;t++){let i=e.clone();i.x+=t*.06,i.y+=t*.02,n.fireEnemy(this.pos.clone(),i.normalize(),r.bulletSpeed,r.bulletDamage)}}if(this.cdRing-=e,this.cdRing<=0){this.cdRing=r.ringCooldown/this.fireRate;for(let e=0;e<16;e++){let t=e/16*Math.PI*2,i=new L(Math.cos(t),-.12,Math.sin(t)).normalize();n.fireEnemy(this.pos.clone(),i,r.bulletSpeed*.8,r.bulletDamage)}}if(this.cdHoming-=e,this.cdHoming<=0){this.cdHoming=r.homingCooldown/this.fireRate;let e=t.forward().multiplyScalar(t.speed),i=qd(this.pos,r.bulletSpeed*1.3,t.pos,e),a=(i?i.clone():t.pos.clone()).sub(this.pos).normalize();n.fireEnemy(this.pos.clone(),a,r.bulletSpeed*1.3,r.bulletDamage*1.6)}}};_f.nextId=0;var vf={heal:{name:`REPAIR`,color:8257434,css:`#7dff9a`,tip:`restores hull`},missile:{name:`MISSILES`,color:15922943,css:`#f2f6ff`,tip:`+3 missiles`},double:{name:`TWIN CANNON`,color:16767053,css:`#ffd84d`,tip:`two bullets per shot (missile plane: missile pairs)`},rapid:{name:`RAPID FIRE`,color:16751165,css:`#ff9a3d`,tip:`double fire rate (missile plane: rapid missiles)`},shield:{name:`SHIELD`,color:5089023,css:`#4da6ff`,tip:`absorbs damage`},emp:{name:`EMP`,color:13073919,css:`#c77dff`,tip:`wipes nearby bullets, hurts nearby enemies`},afterburner:{name:`AFTERBURNER`,color:16734810,css:`#ff5a5a`,tip:`faster and more agile`},focus:{name:`FOCUS`,color:10481919,css:`#9ff0ff`,tip:`bullet time: the world slows down around you`},wingman:{name:`WINGMAN`,color:6750156,css:`#66ffcc`,tip:`a friendly plane fights with you`},piercing:{name:`PIERCING`,color:16743129,css:`#ff7ad9`,tip:`bullets go through the first enemy they hit`}};function yf(e=Rd,t=[]){let n=H.drop.weights,r=0;for(let e in n)t.includes(e)||(r+=n[e]);let i=e()*r;for(let e in n)if(!t.includes(e)&&(i-=n[e],i<0))return e;return`heal`}function bf(e,t=Rd){let n=e.P||{},r=!n.cannonMounts||n.cannonMounts.length>0,i=n.missileReload>0;return r&&i?t()<.5?`cannon`:`missile`:r?`cannon`:`missile`}function xf(e,t){let{plane:n}=t,r=H.power;switch(e){case`heal`:{let e=n.hp;return n.heal(H.drop.healAmount),`REPAIR +${Math.round(n.hp-e)}`}case`missile`:return n.missiles=Math.min(n.P.missileMax??H.missile.maxAmmo,n.missiles+3),`MISSILES +3`;case`double`:return bf(n,t.rand)===`missile`?(n.pairT=H.drop.doubleDuration,`MISSILE PAIRS! (every other launch fires two)`):(n.doubleT=H.drop.doubleDuration,`TWIN CANNON!`);case`rapid`:return bf(n,t.rand)===`missile`?(n.mRapidT=r.rapidTime,`RAPID MISSILES!`):(n.rapidT=r.rapidTime,`RAPID FIRE!`);case`shield`:return n.shieldHp=r.shieldHp,n.shieldT=r.shieldTime,`SHIELD! (blocks ${r.shieldHp} damage)`;case`afterburner`:return n.burnT=r.burnTime,`AFTERBURNER!`;case`emp`:return Sf(t);case`focus`:return n.focusT=r.focusTime,t.waves&&(t.waves.focusT=r.focusTime),`FOCUS! (enemies slowed)`;case`piercing`:return n.pierceT=r.pierceTime,`PIERCING ROUNDS!`;case`wingman`:return n.wingmanT=r.wingmanTime,t.wingman&&t.wingman.spawn(n,r.wingmanTime),`WINGMAN! (a friendly plane joins you)`}return``}function Sf({plane:e,weapons:t,enemies:n,onEnemyHit:r,fx:i}){let a=H.power,o=0,s=0;if(t){let n=a.empClearRadius*a.empClearRadius;for(let r=t.enemyShots.length-1;r>=0;r--){let i=t.enemyShots[r];i.pos.distanceToSquared(e.pos)<n&&(t.scene.remove(i.mesh),t.enemyShots.splice(r,1),o++)}}if(n&&r){let t=a.empRadius*a.empRadius;for(let i of n.slice())i.alive&&i.pos.distanceToSquared(e.pos)<t&&(r(i,a.empDamage,i.pos),s++)}return i&&i.pulse(e.pos),`EMP! ${o} bullets wiped, ${s} enemies hit`}function Cf(e){let t=[];return e.shieldT>0&&e.shieldHp>0&&t.push({key:`shield`,label:`SHIELD ${Math.ceil(e.shieldHp)}`}),e.doubleT>0&&t.push({key:`double`,label:`TWIN ${e.doubleT.toFixed(0)}s`}),e.rapidT>0&&t.push({key:`rapid`,label:`RAPID ${e.rapidT.toFixed(0)}s`}),e.pairT>0&&t.push({key:`double`,label:`PAIRS ${e.pairT.toFixed(0)}s`}),e.mRapidT>0&&t.push({key:`rapid`,label:`RAPID M ${e.mRapidT.toFixed(0)}s`}),e.burnT>0&&t.push({key:`afterburner`,label:`BURNER ${e.burnT.toFixed(0)}s`}),e.focusT>0&&t.push({key:`focus`,label:`FOCUS ${e.focusT.toFixed(0)}s`}),e.pierceT>0&&t.push({key:`piercing`,label:`PIERCE ${e.pierceT.toFixed(0)}s`}),e.wingmanT>0&&t.push({key:`wingman`,label:`WINGMAN ${e.wingmanT.toFixed(0)}s`}),t}var wf=class{constructor(e){this.scene=e,this.bubble=new B(new Zi(1,18,12),new Hr({color:vf.shield.color,transparent:!0,opacity:.2,depthWrite:!1})),this.bubble.visible=!1,e.add(this.bubble),this.pulseGeo=new Zi(1,24,16),this.pulses=[]}pulse(e){let t=new B(this.pulseGeo,new Hr({color:vf.emp.color,transparent:!0,opacity:.45,depthWrite:!1,side:2}));t.position.copy(e),this.scene.add(t),this.pulses.push({m:t,t:0})}update(e,t){let n=t.alive&&t.shieldT>0&&t.shieldHp>0;this.bubble.visible=n,n&&(this.bubble.position.copy(t.pos),this.bubble.scale.setScalar((t.P.radius||H.plane.radius)*1.6),this.bubble.material.opacity=.05+.07*(t.shieldHp/H.power.shieldHp));for(let t=this.pulses.length-1;t>=0;t--){let n=this.pulses[t];n.t+=e;let r=Math.min(1,n.t/.6);n.m.scale.setScalar(20+r*H.power.empRadius),n.m.material.opacity=.45*(1-r),r>=1&&(this.scene.remove(n.m),n.m.material.dispose&&n.m.material.dispose(),this.pulses.splice(t,1))}}clear(){for(let e of this.pulses)this.scene.remove(e.m);this.pulses.length=0,this.bubble.visible=!1}},Tf=class{constructor(e){this.scene=e,this.list=[],this.nextId=0,this.geo=new Yi(11),this.mats=new Map,this.leaveOut=[]}mat(e){return this.mats.has(e)||this.mats.set(e,new Hr({color:(vf[e]||vf.heal).color})),this.mats.get(e)}clear(){for(let e of this.list)this.scene.remove(e.mesh);this.list.length=0}spawn(e,t=null,n=!1){if(!t&&!n&&Rd()>H.drop.chance)return;let r=t||yf(void 0,this.leaveOut),i=new B(this.geo,this.mat(r));i.position.copy(e),this.scene.add(i);let a={id:++this.nextId,mesh:i,pos:e.clone(),type:r,life:H.drop.life};return this.list.push(a),a}take(e){let t=this.list.findIndex(t=>t.id===e);if(t<0)return null;let n=this.list[t];return this.scene.remove(n.mesh),this.list.splice(t,1),n.type}update(e,t){let n=[];for(let r=this.list.length-1;r>=0;r--){let i=this.list[r];i.life-=e;let a=H.drop,o=fu(i.pos.x,i.pos.z)+a.hoverAboveGround;if(i.pos.y>o?i.pos.y=Math.max(o,i.pos.y-a.fallSpeed*e):i.pos.y=o+Math.sin(i.life*2.2)*6,t.alive){let n=t.pos.clone().sub(i.pos),r=n.length();if(r<a.magnetRange&&r>1){let t=(1-r/a.magnetRange)*a.magnetSpeed*e;i.pos.addScaledVector(n.multiplyScalar(1/r),t)}}i.mesh.position.copy(i.pos),i.mesh.rotation.y+=2.2*e,i.mesh.rotation.x+=1.1*e;let s=i.life<=0;if(!s&&t.alive){let e=H.drop.pickupRadius;i.pos.distanceToSquared(t.pos)<e*e&&(n.push(i.type),s=!0)}s&&(this.scene.remove(i.mesh),this.list.splice(r,1))}return n}};function Ef(e,t){let n=H.enemy,r=(t,n,r)=>e>=t.from?Math.min(r,1+Math.floor((e-t.from)/n)):0,i={drone:r(n.drone,2,4),bomber:r(n.bomber,6,2),ace:r(n.ace,4,3),carrier:r(n.carrier,6,2)};for(let e of[`drone`,`ace`,`bomber`,`carrier`])for(;i[e]>0&&i.drone+i.bomber+i.ace+i.carrier>t-1;)i[e]--;let a=[];for(let e of[`carrier`,`bomber`,`ace`,`drone`])for(let t=0;t<i[e];t++)a.push(e);for(;a.length<t;)a.push(`fighter`);return a}function Df(e){let t=H.enemy.ace,n=Math.min(1,Math.max(0,(e-t.from)/(t.fullSpeedWave-t.from)));return t.slowSpeed+(t.speed-t.slowSpeed)*n}var Of=class{constructor(e){this.scene=e,this.enemies=[],this.reset()}setTargets(e){this.targets=e}aliveTargets(e){let t=(this.targets||[e]).filter(e=>e&&e.alive);return t.length?t:[e]}nearestTarget(e,t){let n=null,r=1/0;for(let i of this.aliveTargets(t)){let t=i.pos.distanceToSquared(e.pos);t<r&&(r=t,n=i)}return n||t}get players(){return Math.max(1,this.playerCount||1)}reset(){for(let e of this.enemies)e.remove();this.enemies.length=0,this.wave=0,this.breakT=1.2,this.inWave=!1,this.bossWave=!1,this.focusT=0,this.seen=new Set,this.newTypes=[]}get aliveCount(){return this.enemies.filter(e=>e.alive).length}isBossWave(e){return e%H.wave.bossEvery===0}spawnWave(e){this.wave++;let t=H.wave;this.bossWave=this.isBossWave(this.wave);let n=1+(this.wave-1)*t.hpScale;if(this.bossWave){let r=e.forward(),i=e.pos.clone().addScaledVector(r,t.spawnDist);i.y=Math.max(fu(i.x,i.z)+300,H.enemy.boss.hoverHeight);let a=Math.round(this.wave/t.bossEvery);this.enemies.push(new _f(this.scene,`boss`,i,(1+(a-1)*H.enemy.boss.levelHp)*this.players,a));let o=Math.min(4,1+Math.floor(this.wave/t.bossEvery));for(let t=0;t<o;t++)this.spawnFighter(e,n)}else{let r=Math.min(t.maxCount,Math.round(t.baseCount+(this.wave-1)*t.countPerWave)),i=this.aliveTargets(e);for(let e=0;e<this.players;e++)for(let t of Ef(this.wave,r))this.spawnFighter(i[e%i.length],n,t)}this.newTypes=[];for(let e of this.enemies)e.type!==`fighter`&&e.type!==`boss`&&!this.seen.has(e.type)&&(this.seen.add(e.type),this.newTypes.push(e.type));this.inWave=!0}maxAttackers(){let e=H.wave;return Math.min(e.maxAttackersCap,e.maxAttackers+Math.floor((this.wave-1)/e.attackerEveryWaves))*this.players}assignAttackers(e){let t=[];for(let e of this.enemies)e.alive&&(e.type===`boss`?e.canAttack=!0:(e.canAttack=!1,e.attacks&&t.push(e)));if(!t.length)return;let n=t=>t.pos.distanceToSquared(this.nearestTarget(t,e).pos);t.sort((e,t)=>n(e)-n(t));let r=this.maxAttackers();for(let e=0;e<Math.min(r,t.length);e++)t[e].canAttack=!0}assignShields(){let e=this.enemies.filter(e=>e.alive&&e.type===`carrier`),t=H.enemy.carrier.shieldRange**2;for(let n of this.enemies)n.shielded=n.alive&&n.type!==`carrier`&&n.type!==`boss`&&e.some(e=>e.pos.distanceToSquared(n.pos)<t)}spawnFighter(e,t,n=`fighter`){let r=H.wave,i=Rd()*Math.PI*2,a=r.spawnDist*(.7+Rd()*.6),o=new L(e.pos.x+Math.cos(i)*a,0,e.pos.z+Math.sin(i)*a),s=H.world.size/2-200;Xl()||(o.x=Math.max(-s,Math.min(s,o.x)),o.z=Math.max(-s,Math.min(s,o.z))),o.y=Math.max(fu(o.x,o.z)+180,e.pos.y+(Rd()-.3)*200);let c=new _f(this.scene,n,o,t);n===`ace`&&(c.speed=Df(this.wave)),this.enemies.push(c)}update(e,t,n){let r=null;this.assignAttackers(t),this.assignShields();let i=this.focusT>0?e*H.power.focusMul:e;this.focusT>0&&(this.focusT-=e);for(let e of this.enemies)e.update(i,this.targets?this.nearestTarget(e,t):t,n,this.enemies);for(let e=this.enemies.length-1;e>=0;e--)this.enemies[e].alive||(this.enemies[e].remove(),this.enemies.splice(e,1));return this.inWave&&this.enemies.length===0&&(this.inWave=!1,this.breakT=H.wave.breakTime),this.inWave||(this.breakT-=e,this.breakT<=0&&(this.spawnWave(t),r=`wave-start`)),r}};function kf(e,t,n,r,i){return n===90?{x:t,y:r-e}:n===-90?{x:i-t,y:e}:{x:e,y:t}}function Af(e,t,n){return n===90?{x:t,y:-e}:n===-90?{x:-t,y:e}:{x:e,y:t}}function jf(e,t){let n=e*Math.PI/180,r=t*Math.PI/180;return{x:-Math.cos(n)*Math.sin(r),y:Math.sin(n),z:Math.cos(n)*Math.cos(r)}}function Mf(e,t=null){let n=Math.hypot(e.x,e.y);return n<.35||Math.abs(e.x)<.7*n?t:e.x>0?90:-90}var Nf=null;function Pf(){let e={top:0,right:0,bottom:0,left:0};if(typeof document>`u`||typeof getComputedStyle!=`function`||!document.body)return e;Nf||(Nf=document.createElement(`div`),Nf.style.cssText=`position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)`,document.body.appendChild(Nf));let t=getComputedStyle(Nf);for(let n in e)e[n]=parseFloat(t[`padding`+n[0].toUpperCase()+n.slice(1)])||0;return e}function Ff(e,t){return t===90?{left:e.top,right:e.bottom,top:e.right,bottom:e.left}:t===-90?{left:e.bottom,right:e.top,top:e.left,bottom:e.right}:{...e}}var If=null;function Lf(e=globalThis){let t=e.innerWidth,n=e.innerHeight,r=e.document;if(r&&r.body&&typeof r.createElement==`function`){If||(If=r.createElement(`div`),If.style.cssText=`position:fixed;left:0;top:0;right:0;bottom:0;visibility:hidden;pointer-events:none`,r.body.appendChild(If));let e=If.clientWidth,i=If.clientHeight;e>0&&i>0&&(t=Math.max(t,e),n=Math.max(n,i))}return{w:t,h:n}}function Rf(e=globalThis.document){if(!e||!e.addEventListener)return;let t=()=>performance.now(),n=null,r=null,i=e=>{for(let t=e;t&&t.nodeType===1&&t.id!==`app`;t=t.parentNode){let e=getComputedStyle(t);if(/(auto|scroll)/.test(e.overflowY+e.overflowX)&&(t.scrollHeight>t.clientHeight+1||t.scrollWidth>t.clientWidth+1))return t}return null},a=()=>{r&&=(cancelAnimationFrame(r),null)};e.addEventListener(`touchstart`,e=>{if(a(),!W.rot||e.touches.length!==1){n=null;return}let r=i(e.target);if(!r){n=null;return}let o=W.toView(e.touches[0].clientX,e.touches[0].clientY);n={el:r,x:o.x,y:o.y,t:t(),vx:0,vy:0,moved:!1}},{passive:!0}),e.addEventListener(`touchmove`,e=>{if(!n||!W.rot||e.touches.length!==1)return;let r=W.toView(e.touches[0].clientX,e.touches[0].clientY),i=r.x-n.x,a=r.y-n.y,o=t(),s=Math.max(1,o-n.t);!n.moved&&Math.hypot(i,a)<6||(n.moved=!0,n.el.scrollTop-=a,n.el.scrollLeft-=i,n.vx=i/s*.8+.2*n.vx,n.vy=a/s*.8+.2*n.vy,n.x=r.x,n.y=r.y,n.t=o,e.preventDefault())},{passive:!1}),e.addEventListener(`touchend`,()=>{if(!n||!n.moved){n=null;return}let{el:e}=n,{vx:i,vy:a}=n,o=t();n=null;let s=()=>{let n=t(),c=n-o;o=n,e.scrollTop-=a*c,e.scrollLeft-=i*c;let l=.995**c;i*=l,a*=l,r=Math.abs(i)+Math.abs(a)>.02?requestAnimationFrame(s):null};r=requestAnimationFrame(s)})}var W={rot:0,w:0,h:0,side:90,sensor:!1,forcePhone:!1,onChange:null,wantsRotation(e,t=innerWidth,n=innerHeight){return!!e&&n>t&&(Math.min(t,n)<=600||this.forcePhone)},update(e){let{w:t,h:n}=Lf(),r=this.wantsRotation(e,t,n)?this.side:0,i=r!==this.rot||this.w!==(r?n:t)||this.h!==(r?t:n);this.touch=e,this.sw=t,this.sh=n,this.rot=r,this.w=r?n:t,this.h=r?t:n;let a=typeof document<`u`&&document.getElementById(`app`);if(a){let e=a.style;e.width=this.w+`px`,e.height=this.h+`px`,e.transform=r===90?`translateX(${t}px) rotate(90deg)`:r===-90?`translateY(${n}px) rotate(-90deg)`:``,a.classList&&a.classList.toggle(`turned`,!!r);let i=Ff(Pf(),r);if(e.setProperty)for(let t in i)e.setProperty(`--safe-`+t,i[t]+`px`)}return i&&this.onChange&&this.onChange(),i},toView(e,t){return kf(e,t,this.rot,this.sw||innerWidth,this.sh||innerHeight)},check(e=typeof performance<`u`?performance.now():0){if(e-(this.checkedAt||0)<400)return;this.checkedAt=e;let{w:t,h:n}=Lf();(t!==this.sw||n!==this.sh)&&this.update(this.touch)},vec(e,t){return Af(e,t,this.rot)},sensorUp(e,t){this.sensor=!0;let n=Mf(e,this.side);if(n&&n!==this.side){let e=typeof performance<`u`?performance.now():Date.now();if(this.pendingSide!==n){this.pendingSide=n,this.pendingSince=e;return}if(e-this.pendingSince<600)return;this.side=n,this.update(t)}this.pendingSide=null},flip(e){this.side=-this.side,this.update(e)}},zf=new L;function Bf({volleys:e=0,hits:t=0,kills:n=0,ladder:r=0,versus:i=!1,guest:a=!1}={}){let o=H.gun;return!i&&!a&&t===0&&n<o.aimHintMaxKills&&r<1&&e*o.cooldown>=o.aimHintFireTime}var Vf={boss:`#ff6ad5`,fighter:`#ff6a5a`,drone:`#ff3b3b`,bomber:`#ffb35a`,ace:`#f5f5f5`,carrier:`#66ccff`},Hf=class{constructor(){this.$=e=>document.getElementById(e),this.lead=this.$(`lead`),this.aimHintEl=this.$(`aimHint`),this.markers=this.$(`markers`),this.radar=this.$(`radar`),this.rctx=this.radar.getContext(`2d`),this.msgEl=this.$(`msg`),this.horizon=this.$(`horizon`),this.msgT=0,this.pool=[],this.matePool=[]}message(e,t=2,n=``){this.msgEl.innerHTML=n?`${e}<div class="sub">${n}</div>`:e,this.msgEl.style.opacity=`1`,this.msgT=t}update(e,t){let{plane:n,enemies:r,camera:i,target:a,leadPoint:o,score:s,best:c,wave:l,drops:u=[],mates:d=[],foes:f=[],incoming:p=[],aimHint:m=!1}=t;this.$(`hp`).style.width=Math.max(0,n.hp/n.maxHp*100)+`%`,this.$(`hpTxt`).textContent=Math.ceil(n.hp),this.$(`score`).textContent=s,this.$(`best`).textContent=c,this.$(`wave`).textContent=l,this.$(`spd`).textContent=Math.round(n.speed),this.$(`alt`).textContent=Math.round(n.pos.y),this.$(`msl`).textContent=n.missiles;let h=this.$(`tMslN`);h&&(h.textContent=n.missiles);let g=Cf(n).map(e=>`<span class="buff" style="background:${vf[e.key].css}">${e.label}</span>`).join(``);g!==this.buffHtml&&(this.$(`buffs`).innerHTML=g,this.buffHtml=g);let _=n.forward(),v=Math.asin(Math.max(-1,Math.min(1,_.y)));if(this.$(`bank`).textContent=Math.round(-n.roll*57.2958)+`°`,this.horizon&&(this.horizon.style.transform=`rotate(${n.roll*57.2958}deg) translateY(${v*57.2958*1.6}px)`),this.msgT>0&&(this.msgT-=e,this.msgT<=0&&(this.msgEl.style.opacity=`0`)),o&&a){let e=this.project(o,i);e?(this.lead.style.display=`block`,this.lead.style.left=e.x+`px`,this.lead.style.top=e.y+`px`):this.lead.style.display=`none`}else this.lead.style.display=`none`;if(this.aimHintEl){let e=m&&this.lead.style.display===`block`;this.aimHintEl.style.display=e?`block`:`none`,e&&(this.aimHintEl.style.left=this.lead.style.left,this.aimHintEl.style.top=this.lead.style.top)}let y=n.pos.y-fu(n.pos.x,n.pos.z),b=this.$(`pullup`);if(b){let e=e=>{let t=n.pos.x+_.x*n.speed*e,r=n.pos.z+_.z*n.speed*e;return n.pos.y+_.y*n.speed*e-fu(t,r)},t=y<55||Math.min(e(.6),e(1.2),e(1.8),e(2.5))<45;b.style.display=t?`block`:`none`,t&&(b.style.opacity=Math.floor(performance.now()/250)%2?`1`:`0.25`)}this.drawMarkers(r,i,a),this.drawMates(d.length?d:f,i,!d.length),this.drawRadar(n,r,u,d,p),this.drawIncoming(p,n,i)}drawIncoming(e,t,n){let r=this.$(`mslWarn`),i=this.$(`mslArrow`);if(!r||!i)return;let a=null,o=1/0;for(let n of e){let e=n.pos.distanceToSquared(t.pos);e<o&&(o=e,a=n)}if(!a){r.style.display=`none`,i.style.display=`none`;return}r.style.display=`block`,this.$(`mslDist`).textContent=`${Math.round(Math.sqrt(o)/10)*10} m`,zf.copy(a.pos).project(n);let s=zf.x,c=-zf.y;zf.z>1&&(s=-s,c=-c);let l=Math.hypot(s,c*W.h/W.w)||1,u=s/l,d=c*W.h/W.w/l;i.style.display=`block`,i.style.left=W.w/2+u*110+`px`,i.style.top=W.h/2+d*110+`px`,i.style.transform=`rotate(${Math.atan2(d,u)-Math.PI/2}rad)`}drawMates(e,t,n=!1){for(;this.matePool.length<e.length;){let e=document.createElement(`div`);e.className=`mateTag`,this.markers.appendChild(e),this.matePool.push(e)}this.matePool.forEach((r,i)=>{let a=e[i],o=a&&a.alive?this.project(a.pos,t):null;o?(r.style.display=`block`,r.textContent!==a.name&&(r.textContent=a.name),r.classList.toggle(`foe`,n),r.style.left=o.x+`px`,r.style.top=o.y+`px`):r.style.display=`none`})}project(e,t){return zf.copy(e).project(t),zf.z>1?null:{x:(zf.x*.5+.5)*W.w,y:(-zf.y*.5+.5)*W.h,behind:!1}}drawMarkers(e,t,n){let r=e.length;for(;this.pool.length<r;){let e=document.createElement(`div`);e.className=`marker`,this.markers.appendChild(e),this.pool.push(e)}for(let e=r;e<this.pool.length;e++)this.pool[e].style.display=`none`;let i=W.w,a=W.h;for(let o=0;o<r;o++){let r=e[o],s=this.pool[o];zf.copy(r.pos).project(t);let c=zf.z>1,l=(zf.x*.5+.5)*i,u=(-zf.y*.5+.5)*a;c&&(l=i-l,u=a-u);let d=c||l<34||l>i-34||u<34||u>a-34;s.style.display=`block`;let f=r.type===`drone`&&r.canAttack&&r.pos.distanceToSquared(t.position)<121e4;if(s.className=`marker `+r.type+(f?` diving`:``),s.classList.toggle(`locked`,r===n),d){let e=i/2,t=a/2,n=l-e,r=u-t,o=Math.max(Math.abs(n)/(i/2-34),Math.abs(r)/(a/2-34))||1;n/=o,r/=o,s.classList.add(`edge`),s.style.left=e+n+`px`,s.style.top=t+r+`px`,s.style.transform=`translate(-50%,-50%) rotate(${Math.atan2(r,n)}rad)`}else s.classList.remove(`edge`),s.style.left=l+`px`,s.style.top=u+`px`,s.style.transform=`translate(-50%,-50%)`}}drawRadar(e,t,n=[],r=[],i=[]){let a=this.rctx,o=this.radar.width/2,s=2200;a.clearRect(0,0,this.radar.width,this.radar.height),a.strokeStyle=`rgba(120,230,190,.35)`,a.lineWidth=1,a.beginPath(),a.arc(o,o,o-2,0,6.283),a.stroke(),a.beginPath(),a.arc(o,o,(o-2)/2,0,6.283),a.stroke(),a.beginPath(),a.moveTo(o,0),a.lineTo(o,this.radar.height),a.moveTo(0,o),a.lineTo(this.radar.width,o),a.stroke();let c=e.forward(),l=Math.atan2(c.x,-c.z),u=Math.cos(-l),d=Math.sin(-l),f=t=>{let n=t.x-e.pos.x,r=t.z-e.pos.z,i=(n*u-r*d)/s*(o-4),a=(n*d+r*u)/s*(o-4),c=Math.hypot(i,a);return c>o-4&&(i=i/c*(o-4),a=a/c*(o-4)),[o+i,o+a]};for(let e of n){let[t,n]=f(e.pos);a.fillStyle=(vf[e.type]||vf.heal).css,a.fillRect(t-2.5,n-2.5,5,5)}for(let e of t){let[t,n]=f(e.pos);a.fillStyle=Vf[e.type]||`#ff6a5a`,a.beginPath(),a.arc(t,n,e.type===`boss`?5:e.type===`bomber`?4:3,0,6.283),a.fill()}a.fillStyle=`#7dffc8`;for(let e of r){if(!e.alive)continue;let[t,n]=f(e.pos);a.beginPath(),a.moveTo(t,n-4),a.lineTo(t-3.5,n+3.5),a.lineTo(t+3.5,n+3.5),a.closePath(),a.fill()}a.fillStyle=`#9fe8ff`,a.beginPath(),a.moveTo(o,o-6),a.lineTo(o-4,o+5),a.lineTo(o+4,o+5),a.closePath(),a.fill();for(let e of i){let[t,n]=f(e.pos);a.fillStyle=`#ff3030`,a.shadowColor=`rgba(255,40,40,.9)`,a.shadowBlur=8,a.beginPath(),a.arc(t,n,3,0,6.283),a.fill(),a.shadowBlur=0}}},Uf={x:[-6,6],y:[-3,3],z:[-8,8]},Wf={core:{name:`Core`,key:``,desc:`Cockpit and power core. Sets your load budget. Every plane needs exactly one.`,load:0,mass:10,hp:40,drag:1,budget:120,color:16767053},structure:{name:`Frame`,key:`1`,desc:`Light structure. Connects parts together and adds a little hull.`,load:3,mass:4,hp:12,drag:.6,color:12109785},wing:{name:`Wing`,key:`2`,desc:`Adds wing area. More area per weight = tighter turns and a lower stall speed.`,load:4,mass:3,hp:5,drag:.5,area:1,color:4029401},prop:{name:`Propeller`,key:`3`,desc:`Cheap, light thrust. Strong at low speed but runs out of push as you go faster.`,load:8,mass:6,hp:8,drag:.8,thrust:80,engine:`prop`,color:13215850},jet:{name:`Jet Engine`,key:`4`,desc:`Heavy and load-hungry, but keeps pushing at high speed.`,load:16,mass:12,hp:10,drag:.7,thrust:110,engine:`jet`,color:9081768},cannon:{name:`Cannon`,key:`5`,desc:`One more gun barrel. Extra cannons add firepower with diminishing returns (they share one ammo feed).`,load:14,mass:6,hp:6,drag:.4,gun:1,color:4869980},pylon:{name:`Missile Pylon`,key:`6`,desc:`+4 missile capacity, and reloads missiles over time (each pylon: one every 15 s).`,load:8,mass:6,hp:3,drag:.6,missiles:4,color:15267071},armor:{name:`Armor`,key:`7`,desc:`Lots of hull, lots of weight. Heavy planes turn wide and climb slowly.`,load:6,mass:14,hp:40,drag:.8,color:5989490},railgun:{name:`Railgun`,key:`8`,desc:`A slug that flies very fast, hits very hard and goes on through smaller enemies, but reloads slowly. Fires with the cannon button. No tracking: lead your shot.`,load:18,mass:10,hp:6,drag:.5,rail:1,color:3134438},aileron:{name:`Aileron`,key:`9`,desc:`A control flap: faster roll. Works best far out on the wings. Light and cheap, but adds no lift.`,load:3,mass:1,hp:3,drag:.25,aileron:1,color:10145898},blade:{name:`Blade`,key:`0`,desc:`A long sharp edge. Fly an enemy into it: a heavy cut, and flying on through it costs you nothing. Points away from what it hangs on: forward in front of a part, sideways on a wing tip.`,load:6,mass:5,hp:10,drag:.4,blade:1,color:14278374}};function Gf(e,t){let n=(e,n,r)=>t.some(t=>t.x===e&&t.y===n&&t.z===r);return n(e.x,e.y,e.z+1)?{dx:0,dz:-1}:e.x!==0&&n(e.x-Math.sign(e.x),e.y,e.z)?{dx:Math.sign(e.x),dz:0}:{dx:0,dz:-1}}var Kf=[`structure`,`wing`,`prop`,`jet`,`cannon`,`pylon`,`armor`,`railgun`,`aileron`,`blade`],qf={minTWR:.55,maxWingLoading:22,minWings:2,stableBand:[0,.8],lateralDeadzone:.05},Jf=(e,t,n)=>e+`,`+t+`,`+n,Yf={x:[-150,150],y:[-150,150],z:[-150,150]};function Xf(e,t,n,r=!1){let i=r?Yf:Uf;return e>=i.x[0]&&e<=i.x[1]&&t>=i.y[0]&&t<=i.y[1]&&n>=i.z[0]&&n<=i.z[1]}var Zf=e=>e.filter(e=>!Xf(e.x,e.y,e.z)).length,Qf=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];function $f(e){let t=new Map;for(let n of e)t.set(Jf(n.x,n.y,n.z),n);let n=e.find(e=>e.type===`core`),r=new Set;if(!n)return r;let i=[n];for(r.add(Jf(n.x,n.y,n.z));i.length;){let e=i.shift();for(let[n,a,o]of Qf){let s=Jf(e.x+n,e.y+a,e.z+o);!r.has(s)&&t.has(s)&&(r.add(s),i.push(t.get(s)))}}return r}function ep(e){let t=0,n=0,r=0,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=20,m=0,h=[],g=[],_=[],v=[],y=0,b=0,x=0,S=0,C={right:null,left:null,nose:null,tail:null,low:null};for(let w of e){let T=Wf[w.type];T&&(t+=T.mass,n+=T.hp,r+=T.load,i+=T.drag,c+=T.mass*w.x,l+=T.mass*w.y,u+=T.mass*w.z,p+=T.mass*(w.x*w.x+w.y*w.y),m+=w.x*w.x+w.y*w.y+w.z*w.z,T.area&&(a+=T.area,d+=T.area*w.x,f+=T.area*w.z,S++),T.thrust&&(o+=T.thrust,g.push({type:T.engine,thrust:T.thrust})),T.gun&&h.push({x:w.x,y:w.y,z:w.z}),T.rail&&_.push({x:w.x,y:w.y,z:w.z}),T.blade&&v.push({x:w.x,y:w.y,z:w.z,...Gf(w,e)}),T.aileron&&(y+=.06+.015*Math.abs(w.x)),T.missiles&&b++,T.budget&&(s+=T.budget,x++),(!C.right||w.x>C.right.x)&&(C.right=w),(!C.left||w.x<C.left.x)&&(C.left=w),(!C.nose||w.z<C.nose.z)&&(C.nose=w),(!C.tail||w.z>C.tail.z)&&(C.tail=w),(!C.low||w.y<C.low.y)&&(C.low=w))}let w=e.length||1,T=t||1,E={x:c/T,y:l/T,z:u/T},D=a>0?{x:d/a,z:f/a}:null,O=D?D.z-E.z:0;return{count:e.length,mass:t,hp:n,load:r,budget:s,drag:i,wingArea:a,thrust:o,twr:o/T,wingLoading:a>0?T/a:1/0,rollInertia:p,extent:Math.sqrt(m/w),cg:E,col:D,margin:O,cgX:E.x,cannons:h,engines:g,pylons:b,cores:x,wings:S,rails:_,blades:v,aileronBoost:Math.min(.5,y),tips:C.right?[{x:C.right.x+.5,y:C.right.y,z:C.right.z},{x:C.left.x-.5,y:C.left.y,z:C.left.z},{x:C.nose.x,y:C.nose.y,z:C.nose.z-.5},{x:C.tail.x,y:C.tail.y,z:C.tail.z+.5},{x:C.low.x,y:C.low.y-.5,z:C.low.z}]:[]}}function tp(e,t=ep(e),{creative:n=!1}={}){let r=[],i=[];t.cores!==1&&r.push(`Needs exactly one Core.`),!n&&t.load>t.budget&&r.push(`Over load budget: ${t.load} / ${t.budget}. Turn on Creative mode to go past it (Creative board).`);let a=Zf(e);!n&&a&&r.push(`${a} part${a>1?`s are`:` is`} outside the normal build area. Turn on Creative mode to fly it (Creative board).`),n&&e.length>300&&r.push(`Too many parts: ${e.length} (Creative mode allows 300).`),t.engines.length||r.push(`Needs at least one engine (Propeller or Jet).`),t.wings<qf.minWings&&r.push(`Needs at least ${qf.minWings} Wing panels to fly.`);let o=$f(e),s=e.filter(e=>!o.has(Jf(e.x,e.y,e.z))).length;return s&&r.push(`${s} part${s>1?`s are`:` is`} not connected to the Core (shown in red).`),t.engines.length&&t.twr<qf.minTWR&&r.push(`Too heavy for its engines: thrust/weight ${t.twr.toFixed(2)} (needs ${qf.minTWR}+).`),t.wings>=qf.minWings&&t.wingLoading>qf.maxWingLoading&&r.push(`Wings too small for this weight: wing loading ${t.wingLoading.toFixed(1)} (max ${qf.maxWingLoading}).`),!t.cannons.length&&!t.pylons&&!(t.rails||[]).length&&!(t.blades||[]).length&&r.push(`No weapons. Add a Cannon, a Railgun, a Missile Pylon or a Blade.`),t.col&&(t.margin<qf.stableBand[0]?i.push(`Tail-heavy: the nose will keep rising. Move weight forward or add tail wings.`):t.margin>qf.stableBand[1]&&i.push(`Nose-heavy: the nose will keep dropping. Move weight back or add wings further forward.`)),Math.abs(t.cgX)>qf.lateralDeadzone&&i.push(`Lopsided: heavier on the ${t.cgX>0?`right`:`left`}, the plane will drift that way. Try Mirror mode.`),{errors:r,warnings:i,ok:r.length===0}}var G=(e,t,n,r)=>({type:e,x:t,y:n,z:r});function np(e){let t=[];for(let n of e)t.push(n),n.x!==0&&t.push(G(n.type,-n.x,n.y,n.z));return t}var rp={name:`Stock Fighter`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-3),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2),G(`pylon`,2,-1,0)])},ip={name:`Interceptor`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-2),G(`jet`,1,0,1),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,1,0,2)])},ap={name:`Gunship`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-3),G(`cannon`,1,0,-2),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2),G(`armor`,1,0,1)])},op={name:`Prop Trainer`,parts:np([G(`core`,0,0,0),G(`prop`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,1,0,-1),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,4,0,0),G(`wing`,1,0,2)])},sp={name:`Biplane`,parts:np([G(`core`,0,0,0),G(`prop`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,1,0),G(`wing`,2,1,0),G(`wing`,3,1,0),G(`wing`,4,1,0),G(`cannon`,1,1,-1),G(`wing`,1,0,2)])},cp={name:`Missile Boat`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-3),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2),G(`pylon`,1,-1,0),G(`pylon`,3,-1,0)])},lp={name:`Flying Fortress`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-2),G(`prop`,2,0,-1),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,4,0,0),G(`wing`,1,0,2),G(`armor`,1,0,1),G(`armor`,1,0,-1),G(`armor`,0,1,0)])},up={name:`Strike Fighter`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,0,0,-2),G(`cannon`,0,1,-1),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2),G(`jet`,2,-1,0)])},dp={name:`Long-Wing Scout`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`cannon`,1,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`jet`,0,0,3),G(`wing`,1,0,1),G(`wing`,2,0,1),G(`wing`,3,0,1),G(`wing`,4,0,1),G(`wing`,1,0,2),G(`wing`,2,0,2),G(`wing`,3,0,2)])},fp={name:`Delta Dart`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`cannon`,1,0,-1),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,1,0,1),G(`wing`,2,0,1),G(`wing`,1,0,2),G(`wing`,2,0,2),G(`wing`,3,0,2)])},pp={name:`Railhawk`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`railgun`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`aileron`,4,0,0),G(`wing`,1,0,2),G(`pylon`,2,-1,0)])},mp={name:`Razorback`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`blade`,0,0,-2),G(`cannon`,1,0,-1),G(`structure`,0,0,1),G(`jet`,0,0,2),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`blade`,3,0,0),G(`wing`,1,0,1)])},hp={name:`Aerobat`,parts:np([G(`core`,0,0,0),G(`prop`,0,0,-1),G(`cannon`,1,0,-1),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`aileron`,4,0,0),G(`aileron`,3,0,1),G(`wing`,1,0,2)])},gp={name:`Lancer`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`railgun`,0,0,-2),G(`cannon`,1,0,-1),G(`armor`,0,0,1),G(`jet`,0,0,2),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`blade`,3,0,0),G(`wing`,1,0,1),G(`wing`,2,0,1)])},_p={name:`Longbow`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`structure`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`railgun`,1,0,-1),G(`jet`,0,0,3),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2)])},vp={name:`Swordfish`,parts:np([G(`core`,0,0,0),G(`structure`,0,0,-1),G(`blade`,0,0,-2),G(`structure`,0,0,1),G(`structure`,0,0,2),G(`jet`,1,0,1),G(`wing`,1,0,0),G(`wing`,2,0,0),G(`wing`,3,0,0),G(`wing`,1,0,2),G(`blade`,1,0,-1),G(`blade`,2,0,-1)])},yp=[rp,ip,ap,op,sp,cp,lp,up,dp,fp],bp=[...yp,pp,mp,hp,gp,_p,vp],xp=new Set([pp,mp,hp,gp,_p,vp].map(e=>e.name));function Sp(e=null,t=()=>!0){let n=bp.filter(n=>n.name!==e&&t(n));return Cp(n[Math.floor(Math.random()*n.length)])}function Cp(e){return{name:e.name,parts:e.parts.map(e=>({...e}))}}function wp(e,t,n,r){return e.parts.find(e=>e.x===t&&e.y===n&&e.z===r)||null}function Tp(e,t,n,r,i,a=!1,o=!1){if(!Wf[t]||t===`core`)return{ok:!1,reason:`Pick a part first.`};if(!Xf(n,r,i,o))return{ok:!1,reason:o?`Too far out.`:`Outside the build area. Creative mode has no limit.`};if(wp(e,n,r,i))return{ok:!1,reason:`That spot is taken.`};let s=[{x:n,y:r,z:i}];if(a&&n!==0&&Xf(-n,r,i,o)&&!wp(e,-n,r,i)&&s.push({x:-n,y:r,z:i}),o)return e.parts.length+s.length>300?{ok:!1,reason:`Creative mode allows 300 parts.`,cells:s}:{ok:!0,cells:s};let c=ep(e.parts),l=Wf[t].load*s.length;return c.load+l>c.budget?{ok:!1,reason:`Over load budget (${c.load} + ${l} > ${c.budget}).`,cells:s}:{ok:!0,cells:s}}function Ep(e,t,n,r,i,a=!1,o=!1){let s=Tp(e,t,n,r,i,a,o);if(!s.ok)return{bp:e,...s};let c=Cp(e);for(let e of s.cells)c.parts.push(G(t,e.x,e.y,e.z));return c.name=`Custom`,{bp:c,...s}}function Dp(e,t,n,r,i=!1){let a=wp(e,t,n,r);if(!a)return{bp:e,ok:!1,reason:`Nothing there.`};if(a.type===`core`)return{bp:e,ok:!1,reason:`The Core cannot be removed.`};let o=new Set([`${t},${n},${r}`]);if(i&&t!==0){let i=wp(e,-t,n,r);i&&i.type===a.type&&o.add(`${-t},${n},${r}`)}let s=Cp(e);return s.parts=s.parts.filter(e=>!o.has(`${e.x},${e.y},${e.z}`)),s.name=`Custom`,{bp:s,ok:!0,removed:o.size}}function Op(){return{name:`Custom`,parts:[G(`core`,0,0,0)]}}function kp(e){try{let t=JSON.parse(e);if(!t||!Array.isArray(t.parts))throw 0;let n=[],r=new Set;for(let e of t.parts){let[t,i,a,o]=e;if(!Wf[t]||![i,a,o].every(Number.isInteger)||!Xf(i,a,o,!0))continue;let s=Jf(i,a,o);r.has(s)||(r.add(s),n.push(G(t,i,a,o)))}if(n.filter(e=>e.type===`core`).length!==1)throw 0;return{name:typeof t.name==`string`?t.name:`Custom`,parts:n}}catch{return Cp(rp)}}var Ap={core:`c`,structure:`s`,wing:`w`,prop:`p`,jet:`j`,cannon:`k`,pylon:`m`,armor:`a`,railgun:`r`,aileron:`l`,blade:`b`},jp=Object.fromEntries(Object.entries(Ap).map(([e,t])=>[t,e])),Mp=`SKY1.`,Np={enc(e){let t=new TextEncoder().encode(e),n=``;for(let e of t)n+=String.fromCharCode(e);return btoa(n).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)},dec(e){let t=atob(e.replace(/-/g,`+`).replace(/_/g,`/`));return new TextDecoder().decode(Uint8Array.from(t,e=>e.charCodeAt(0)))}};function Pp(e){let t=String(e.name||`Shared plane`).replace(/[|;]/g,` `).slice(0,32),n=e.parts.map(e=>`${Ap[e.type]||`s`}${e.x},${e.y},${e.z}`).join(`;`);return Mp+Np.enc(`${t}|${e.parts.length}|${n}`)}var Fp=/(?<![A-Za-z])([cswpjkmarlb])(-?\d+),\s*(-?\d+),\s*(-?\d+)/gi;function Ip(e,t=`AI plane`){let n=[...String(e||``).matchAll(Fp)];if(!n.length)return null;if(n.length>400)return{ok:!1,reason:`Too many parts (${n.length}; 400 at most)`};let r=[],i=new Set;for(let e of n){let[t,n,a]=[e[2],e[3],e[4]].map(Number),o=`${t},${n},${a}`;if(i.has(o))return{ok:!1,reason:`Two parts in the same cell (${o}). Each cell holds one part.`};i.add(o),r.push([jp[e[1].toLowerCase()],t,n,a])}let a=r.filter(e=>e[0]===`core`).length;if(a!==1)return{ok:!1,reason:a?`The list has ${a} Cores (c). A plane needs exactly one.`:`The list has no Core (c). A plane needs exactly one.`};let o=kp(JSON.stringify({v:1,name:t,parts:r}));return o.parts.length===r.length?{ok:!0,bp:o}:{ok:!1,reason:`Some parts are far outside the build area.`}}function Lp(e){let t=String(e||``).match(/SKY1\.([A-Za-z0-9_-]+)/);if(!t)return Ip(e)||{ok:!1,reason:`That is not a plane code (it starts with SKY1.)`};let n;try{n=Np.dec(t[1])}catch{return{ok:!1,reason:`The plane code is damaged (copy all of it)`}}let r={ok:!1,reason:`The plane code is damaged or cut short (copy all of it)`},i=n.split(`|`);if(i.length!==3||!/^\d+$/.test(i[1]))return r;let a=i[0].trim().slice(0,32)||`Shared plane`,o=i[2].split(`;`).filter(Boolean);if(o.length!==Number(i[1])||o.length>400||!o.every(e=>/^[a-z]-?\d+,-?\d+,-?\d+$/.test(e)))return r;let s=o.map(e=>{let[t,n,r]=e.slice(1).split(`,`).map(Number);return[jp[e[0]],t,n,r]});if(s.some(e=>!e[0]))return{ok:!1,reason:`The plane code has unknown parts`};let c=kp(JSON.stringify({v:1,name:a,parts:s}));return c.parts.length!==s.length||c.name!==a?{ok:!1,reason:`The plane code has broken parts`}:{ok:!0,bp:c}}function Rp(e){return e.map(e=>Array.isArray(e)?`${Ap[e[0]]||`s`}${e[1]},${e[2]},${e[3]}`:`${Ap[e.type]||`s`}${e.x},${e.y},${e.z}`).join(`;`)}function zp(e,t){let n=String(e||``).split(`;`).filter(Boolean);return Mp+Np.enc(`${String(t).replace(/[|;]/g,` `).slice(0,32)}|${n.length}|${n.join(`;`)}`)}function Bp(e,t){return`${t}#plane=${Pp(e)}`}var Vp=e=>Math.round(e*100)/100;function Hp(e){let t=Wf[e],n=[`load ${t.load}`,`mass ${t.mass}`];return t.thrust&&n.push(`thrust ${t.thrust}`),t.area&&n.push(`wing area ${t.area}`),t.budget&&n.push(`gives the ${t.budget} load budget`),`${Ap[e]} = ${t.name} (${n.join(`, `)}). ${t.desc}`}function Up(){let e=Wf.core.budget,t=ep(rp.parts),[n,r]=qf.stableBand;return[`You are designing a plane for Skybreak Protocol, a browser air-combat game where every plane is built from`,`blocks on a grid and flies the way it is built. Design the plane I describe at the very end, and answer with`,`a parts list the game can load.`,``,`GRID`,`- Each part fills one cube cell at whole-number coordinates x,y,z.`,`- x = right (+) / left (-). y = up (+) / down (-). z = back (+) / front (-). The nose points toward -z.`,`- Allowed cells: x from ${Uf.x[0]} to ${Uf.x[1]}, y from ${Uf.y[0]} to ${Uf.y[1]}, z from ${Uf.z[0]} to ${Uf.z[1]}.`,`- Every part must touch another part face to face (touching only at an edge or a corner does not count),`,`  and every part must link back to the Core through those face contacts.`,`- Two parts can never share a cell.`,``,`PARTS (the letter is what you write in the list)`,...[`core`,...Kf].map(Hp),``,`RULES THE PLANE MUST PASS (the game will not let it take off otherwise)`,`1. Exactly one Core (c). Put it at 0,0,0.`,`2. The load of all parts added together is at most ${e}.`,`3. At least one engine (${Ap.prop} or ${Ap.jet}), at least ${qf.minWings} wings (${Ap.wing}), and at least one weapon (${Ap.cannon}, ${Ap.railgun}, ${Ap.pylon} or ${Ap.blade}).`,`4. Thrust-to-weight: total thrust / total mass must be at least ${qf.minTWR}.`,`5. Wing loading: total mass / total wing area must be at most ${qf.maxWingLoading}.`,``,`WHAT MAKES IT FLY WELL (not required, but the game warns about these)`,`- Balance front to back. The center of mass (the mass-weighted average z of all parts) should sit ${n} to ${r}`,`  cells in front of the center of lift (the average z of the wings): center of lift z minus center of mass z`,`  should be between ${n} and ${r}. Too much weight at the back makes the nose keep rising; too much at the front`,`  makes it keep dropping. The heaviest parts move the center of mass the most.`,`- Make it mirror-symmetric: for every part at x, put the same part at -x. A plane heavier on one side drifts.`,`- More thrust per mass = faster. More wing area per mass = tighter turns. Heavy parts far out on the wings`,`  roll slowly. A bigger plane is easier for enemies to hit.`,``,`EXAMPLE: the Stock Fighter (load ${t.load}, mass ${t.mass}, thrust ${t.thrust}, thrust/weight ${Vp(t.twr)},`,`wing loading ${Vp(t.wingLoading)}, center of mass z ${Vp(t.cg.z)}, center of lift z ${Vp(t.col.z)})`,Rp(rp.parts),``,`HOW TO ANSWER`,`- First check the design against every rule above and show the totals: load, mass, thrust, thrust/weight,`,`  wing loading, center of mass z and center of lift z.`,`- Then give the plane as ONE line inside a code block: each part as its letter followed by x,y,z, parts`,`  separated by semicolons, no spaces, the same format as the example. Nothing else inside the code block.`,`- I will paste that line into the game (Hangar > Share / import plane > Load a shared plane). If the game`,`  reports a problem I will paste its message back to you: fix the design and give the whole line again.`,``,`THE PLANE I WANT:`,``].join(`
`)}var Wp=`skybreak.save`,Gp={"ENEMY FIRE":`enemy fire`,TERRAIN:`the ground`,BUILDING:`a building`,TREE:`a tree`,COLLISION:`a collision`,DRONE:`a dive drone`},Kp=e=>e>=60?`${Math.floor(e/60)}m ${String(e%60).padStart(2,`0`)}s`:`${e}s`,qp=()=>({version:1,bestScore:0,bestWave:0,runs:0,totalKills:0,lastPlane:null,planes:[],byPlane:{},tutorialDone:!1,hangarTipsDone:!1,installTipDone:!1,controls:{mode:`stick`,invertY:!1,padInvertY:!1},creative:!1,lb:null,recent:[],ladderLevel:0,aces:[],planeTests:{},quality:`auto`,sound:!0,soundVol:1,qualityAuto:null,theme:null,music:{mode:`shuffle`,vol:.6,playing:!0,had:!1,src:`theme`}}),Jp=40,Yp=/^(F|D|C|B|A|S|SS|SSS)$/,Xp=e=>({name:e.name,parts:e.parts.map(e=>[e.type,e.x,e.y,e.z])}),Zp=e=>kp(JSON.stringify({v:1,name:e&&e.name,parts:e&&e.parts})),Qp=e=>Number.isFinite(e)&&e>=0?Math.floor(e):0,$p=e=>typeof e==`string`?e.slice(0,40):``,em=e=>Number.isInteger(e)?e:0,tm=e=>(Array.isArray(e)?e:[]).filter(e=>Array.isArray(e)&&typeof e[0]==`string`).slice(0,200).map(e=>[e[0].slice(0,12),em(e[1]),em(e[2]),em(e[3])]),nm=e=>{let t=e.dmg&&typeof e.dmg==`object`?e.dmg:{};return{plane:$p(e.plane),map:$p(e.map),parts:tm(e.parts),wave:Qp(e.wave),score:Qp(e.score),build:$p(e.build),time:Qp(e.time),acc:Qp(e.acc),cause:$p(e.cause),dmg:{fire:Qp(t.fire),ram:Qp(t.ram),drone:Qp(t.drone),terrain:Qp(t.terrain)}}};function rm(e){let t=qp();if(!e||typeof e!=`object`)return t;if(t.bestScore=Qp(e.bestScore),t.bestWave=Qp(e.bestWave),t.runs=Qp(e.runs),t.totalKills=Qp(e.totalKills),t.tutorialDone=e.tutorialDone===!0,t.hangarTipsDone=e.hangarTipsDone===!0,t.installTipDone=e.installTipDone===!0,t.creative=e.creative===!0,e.controls&&typeof e.controls==`object`&&(t.controls={mode:e.controls.mode===`tilt`?`tilt`:`stick`,invertY:e.controls.invertY===!0,padInvertY:e.controls.padInvertY===!0}),e.lb&&Number.isInteger(e.lb.id)&&e.lb.id>0&&typeof e.lb.token==`string`&&/^[0-9a-f]{16,100}$/.test(e.lb.token)&&(t.lb={id:e.lb.id,token:e.lb.token,callsign:$p(e.lb.callsign),locked:e.lb.locked===!0}),Array.isArray(e.recent)&&(t.recent=e.recent.filter(e=>e&&typeof e==`object`).map(nm).slice(-5)),e.lastPlane&&Array.isArray(e.lastPlane.parts)&&(t.lastPlane=e.lastPlane),Array.isArray(e.planes)&&(t.planes=e.planes.filter(e=>e&&typeof e.name==`string`&&Array.isArray(e.parts)).slice(0,12)),t.ladderLevel=Qp(e.ladderLevel),Array.isArray(e.aces)&&(t.aces=[...new Set(e.aces.filter(e=>typeof e==`string`).map($p))].slice(0,20)),t.quality=[`high`,`low`].includes(e.quality)?e.quality:`auto`,t.sound=e.sound!==!1,t.soundVol=Number.isFinite(e.soundVol)?Math.max(0,Math.min(1,e.soundVol)):1,t.qualityAuto=e.qualityAuto===`low`?`low`:null,t.theme=e.theme===`light`||e.theme===`dark`?e.theme:null,e.music&&typeof e.music==`object`){let n=e.music,r=Number(n.vol);t.music={mode:[`one`,`order`,`shuffle`].includes(n.mode)?n.mode:`shuffle`,vol:Number.isFinite(r)?Math.max(0,Math.min(1,r)):.6,playing:n.playing===!0,had:n.had===!0,src:n.src===`mine`||n.src===`theme`?n.src:n.had===!0?`mine`:`theme`},!(`src`in n)&&t.music.src===`theme`&&(t.music.playing=!0)}if(e.planeTests&&typeof e.planeTests==`object`)for(let[n,r]of Object.entries(e.planeTests).slice(-40))/^[0-9a-f]{8}$/.test(n)&&r&&Yp.test(r.waveGrade)&&Yp.test(r.duelGrade)&&(t.planeTests[n]={v:Qp(r.v),wave:Number(r.wave)||0,waveGrade:r.waveGrade,share:Number(r.share)||0,duelGrade:r.duelGrade,at:Qp(r.at)});if(e.byPlane&&typeof e.byPlane==`object`)for(let[n,r]of Object.entries(e.byPlane))r&&typeof r==`object`&&(t.byPlane[n]={runs:Qp(r.runs),bestWave:Qp(r.bestWave),bestScore:Qp(r.bestScore)});return t}var K={data:qp(),where:`browser`,_timer:null,async load(){let e=null;try{let t=localStorage.getItem(Wp);t&&(e=JSON.parse(t))}catch{}return this.data=rm(e),this.where=`browser`,this.data},commit(e=300){clearTimeout(this._timer),this._timer=setTimeout(()=>this.write(),e)},async write(){try{localStorage.setItem(Wp,JSON.stringify(this.data))}catch{}return this.where=`browser`,this.onStatus&&this.onStatus(this.where),this.where},setCreative(e){this.data.creative=!!e,this.write()},setLeaderboard(e){this.data.lb=e?{id:e.id,token:e.token,callsign:e.callsign,locked:e.locked===!0}:null,this.write()},setPlaneTest(e,t){this.data.planeTests[e]=t;let n=Object.keys(this.data.planeTests);if(n.length>Jp){n.sort((e,t)=>this.data.planeTests[e].at-this.data.planeTests[t].at);for(let e of n.slice(0,n.length-Jp))delete this.data.planeTests[e]}this.write()},setLadder(e){this.data.ladderLevel=Math.max(0,Math.floor(e)||0),this.write()},setFlag(e){this.data[e]!==!0&&(this.data[e]=!0,this.write())},recordRun({score:e,wave:t,kills:n,plane:r,detail:i={}}){let a=this.data,o=e>a.bestScore;if(a.runs++,a.totalKills+=Qp(n),a.bestScore=Math.max(a.bestScore,Qp(e)),a.bestWave=Math.max(a.bestWave,Qp(t)),r){let n=a.byPlane[r]||(a.byPlane[r]={runs:0,bestWave:0,bestScore:0});n.runs++,n.bestWave=Math.max(n.bestWave,Qp(t)),n.bestScore=Math.max(n.bestScore,Qp(e))}return Array.isArray(a.recent)||(a.recent=[]),Number.isFinite(i.time)&&i.time<30||(a.recent.push(nm({...i,plane:r,wave:t,score:e})),a.recent.length>5&&a.recent.splice(0,a.recent.length-5)),this.write(),{newBest:o}},planeRecord(e){return this.data.byPlane[e]||null},statsData(){let e=this.data,t=[],n=(e.recent||[]).map((e,n)=>{let r=JSON.stringify(e.parts||[]),i=t.findIndex(e=>e.key===r);return i<0&&(t.push({key:r,name:e.plane,parts:e.parts||[]}),i=t.length-1),{...e,n:n+1,layout:i+1}}),r=Object.entries(e.byPlane).map(([e,t])=>({name:e,...t})).sort((e,t)=>t.bestWave-e.bestWave||t.runs-e.runs);return{bestScore:e.bestScore,bestWave:e.bestWave,runs:e.runs,recent:n,planes:r,layouts:t}},statsText(e=``){let t=this.statsData(),n=[];n.push(`Skybreak Protocol stats${e?` · build ${e}`:``}`),n.push(`Best score ${t.bestScore} · best wave ${t.bestWave} · ${t.runs} runs`),n.push(``),n.push(`Recent runs, oldest first (${t.recent.length}; runs under 30 s are left out)`),t.recent.length||n.push(`  none yet`);for(let e of t.recent){let t=e.dmg||{};n.push(`#${e.n} ${e.plane} [P${e.layout}]${e.map?` · ${e.map}`:``} · wave ${e.wave} · ${e.score} pts · ${Kp(e.time)} · accuracy ${e.acc}% · died to ${Gp[e.cause]||`enemy fire`}${e.build?` · ${e.build}`:``}`),n.push(`    damage taken: enemy fire ${t.fire} · collisions ${t.ram} · drones ${t.drone} · terrain ${t.terrain}`)}return n.push(``),n.push(`Per plane: `+(t.planes.map(e=>`${e.name} ${e.runs} run${e.runs===1?``:`s`} (best wave ${e.bestWave})`).join(` · `)||`none`)),t.layouts.length&&(n.push(``),n.push(`Layouts (part x,y,z)`),t.layouts.forEach((e,t)=>n.push(`P${t+1} ${e.name}: `+(e.parts.length?e.parts.map(e=>`${e[0]} ${e[1]},${e[2]},${e[3]}`).join(` · `):`unknown`)))),n.join(`
`)},getLastPlane(){return this.data.lastPlane?Zp(this.data.lastPlane):null},setLastPlane(e){this.data.lastPlane=Xp(e),this.commit()},listPlanes(){return this.data.planes.map(e=>({name:e.name,bp:Zp(e)}))},savePlane(e,t){if(t=String(t||``).trim().slice(0,32),!t)return{ok:!1,reason:`Give your plane a name.`};let n=this.data.planes.findIndex(e=>e.name===t);if(n<0&&this.data.planes.length>=12)return{ok:!1,reason:`You can keep up to 12 planes.`};let r=Xp({...Cp(e),name:t});return n>=0?this.data.planes[n]=r:this.data.planes.push(r),this.write(),{ok:!0,replaced:n>=0}},deletePlane(e){let t=this.data.planes.length;return this.data.planes=this.data.planes.filter(t=>t.name!==e),this.data.planes.length!==t&&this.write(),this.data.planes.length!==t}},im=(e,t,n)=>Math.max(t,Math.min(n,e)),am=108e-6,om=420;function sm(e,t){let n=0;for(let r of e)r.type===`prop`?n+=r.thrust*Math.max(0,1-t/om):n+=r.thrust*(.7+.3*Math.min(1,t/350));return n}function cm(e){if(!e.engines.length)return 0;let t=0,n=1500;for(let r=0;r<60;r++){let r=(t+n)/2;sm(e.engines,r)>am*e.drag*r*r?t=r:n=r}return t}var lm=null;function um(){if(!lm){let e=ep(rp.parts);lm={stats:e,twr:e.twr,wl:e.wingLoading,inertia:e.rollInertia,vTop:cm(e),extent:e.extent}}return lm}function dm(e,t){return Math.exp(-t*e/H.atmosphere.scale)}function fm(e,t,n,r){let i=H.atmosphere;return t*n*dm(e,1)*(r*dm(e,i.jetLoss)+(1-r)*dm(e,1))}var pm=null;function mm(e){let t=H.atmosphere,n=um(),r=e=>e.engines.length?e.engines.filter(e=>e.type===`jet`).reduce((e,t)=>e+t.thrust,0)/e.engines.reduce((e,t)=>e+t.thrust,0):0;pm===null&&(pm=fm(t.stockCeiling,1,1,r(n.stats)));let i=n.wl/e.wingLoading,a=e.twr/n.twr,o=r(e);if(!(i>0)||!(a>0))return t.min;let s=0,c=H.world.ceiling;if(fm(c,i,a,o)>=pm)return H.world.ceiling;for(let e=0;e<40;e++){let e=(s+c)/2;fm(e,i,a,o)>=pm?s=e:c=e}return Math.max(t.min,Math.round(s))}function hm(e){let t=0;if(e.col){let[n,r]=qf.stableBand;e.margin<n?t=im((n-e.margin)*.6,0,.9):e.margin>r&&(t=-im((e.margin-r)*.6,0,.9))}let n=0;return Math.abs(e.cgX)>qf.lateralDeadzone&&(n=im(-e.cgX*.6,-.6,.6)),{pitchDrift:t,rollBias:n}}function gm(e,t=1.25,n=.45){return e<=t?e:t+(e-t)*n}function _m(e){let t=um(),n=H.plane,r=im(n.speedMax*gm(cm(e)/t.vTop),140,560),i=n.speedBase*r/n.speedMax,a=im((t.wl/e.wingLoading)**.55,.45,1.6),o=im((t.inertia/e.rollInertia)**.35*(1+(e.aileronBoost||0)),.5,1.7),s=im(e.twr/t.twr,.4,2.2),c=Math.min(im(n.speedMin*Math.sqrt(e.wingLoading/t.wl),60,190),i*.85),l=im(n.radius*(e.extent/t.extent)**.8,7,32),{pitchDrift:u,rollBias:d}=hm(e),f=4+4*e.pylons,p=(e.rails||[]).length;(e.blades||[]).length;let m=e.cannons.length,h=m?m**.7:0,g=m?h/m:1;return{hp:e.hp,ceiling:mm(e),speedMax:r,speedMin:c,speedBase:i,throttleAccel:n.throttleAccel*s,pitchRate:n.pitchRate*a,bankTurn:n.bankTurn*a,rollRate:n.rollRate*o,radius:l,pitchDrift:u,rollBias:d,cannonMounts:e.cannons.map(e=>({x:e.x*5,y:e.y*5,z:e.z*5-4})),railMounts:(e.rails||[]).map(e=>({x:e.x*5,y:e.y*5,z:e.z*5-5})),railDamageMul:p?p**.7/p:1,bladeMounts:(e.blades||[]).map(e=>{let t=e.dx||0,n=e.dz===void 0?-1:e.dz;return{x:e.x*5+t*5*.5,y:e.y*5,z:e.z*5+n*5*.5,dx:t,dz:n}}),shotSpeed:m||!p?H.gun.speed:H.rail.speed,bladeDamageMul:1,tips:(e.tips||[]).map(e=>({x:e.x*5,y:e.y*5,z:e.z*5})),missileMax:f,missileStart:Math.round(f/3),missileReload:e.pylons?H.missile.reloadPerPylon/e.pylons:0,firepower:h,gunDamageMul:g,jetShare:e.engines.length?e.engines.filter(e=>e.type===`jet`).reduce((e,t)=>e+t.thrust,0)/e.engines.reduce((e,t)=>e+t.thrust,0):0,mul:{speed:r/n.speedMax,turn:a,roll:o,accel:s}}}var vm=5*.92,ym={core:[vm*.5,vm*.5,vm*.5],structure:[vm*.5,vm*.5,vm*.5],armor:[vm*.52,vm*.52,vm*.52],wing:[2.5,vm*.09,2.25],prop:[vm*.4,vm*.4,vm*.5],jet:[vm*.48,vm*.48,vm*.5],cannon:[vm*.275,vm*.275,vm*.35],pylon:[vm*.16,vm*.16,vm*.55],railgun:[vm*.31,vm*.25,vm*.4],aileron:[2.5,vm*.08,2.25],blade:[vm*.25,vm*.25,vm*.25]};5-vm;var bm=[[1,0,0],[0,1,0],[0,0,1]];function xm(e){let t=new Map;for(let n of e)t.set(Jf(n.x,n.y,n.z),n);let n=[];for(let r of e){let e=ym[r.type];if(e)for(let i=0;i<3;i++){let[a,o,s]=bm[i],c=t.get(Jf(r.x+a,r.y+o,r.z+s));if(!c)continue;let l=ym[c.type];if(!l)continue;let u=5-e[i]-l[i];if(u<=.9)continue;let d=r.type===`pylon`||c.type===`pylon`,f=r.type===`wing`&&c.type===`wing`,p=.7,m=.7;d?(p=.45,m=vm*.75):f&&(p=.45,m=.45);let h=[0,0,0];h[i]=u;let g=[0,1,2].filter(e=>e!==i);g.includes(2)?(h[2]=m,h[g.find(e=>e!==2)]=p):(h[g[0]]=p,h[g[1]]=m);let _=[0,0,0];_[i]=e[i]+u/2,n.push({owner:{x:r.x,y:r.y,z:r.z},other:{x:c.x,y:c.y,z:c.z},axis:i,local:_,size:h,gap:u,kind:d?`pylon`:f?`biplane`:`strut`})}}return n}var q=5*.92,Sm=new Map,Cm=new Map;function wm(e,t){return Sm.has(e)||Sm.set(e,t()),Sm.get(e)}function Tm(e,t=!1){let n=e+(t?`b`:`l`);return Cm.has(n)||Cm.set(n,t?new Hr({color:e}):new la({color:e})),Cm.get(n)}var Em=(e,t,n,r=12)=>{let i=new Vi(e,t,n,r);return i.rotateX(Math.PI/2),i};function Dm(e){let t=Wf[e],n=new Dn,r=null;switch(e){case`core`:{n.add(new B(wm(`box`,()=>new Bi(q,q,q)),Tm(t.color)));let e=new B(wm(`canopy`,()=>new Zi(q*.34,12,8)),Tm(858922));e.position.set(0,q*.5,-q*.1),e.scale.set(1,.7,1.4),n.add(e);break}case`structure`:n.add(new B(wm(`box`,()=>new Bi(q,q,q)),Tm(t.color)));break;case`armor`:{n.add(new B(wm(`armorBox`,()=>new Bi(q*1.04,q*1.04,q*1.04)),Tm(t.color)));let e=wm(`rib`,()=>new Bi(q*1.1,q*.16,q*.16));for(let t of[-.28,.28]){let r=new B(e,Tm(3817805));r.position.set(0,q*t,-q*.53),n.add(r)}break}case`wing`:n.add(new B(wm(`wing`,()=>new Bi(5,q*.18,4.5)),Tm(t.color)));break;case`prop`:{n.add(new B(wm(`propHub`,()=>Em(q*.3,q*.4,q*.9)),Tm(t.color)));let e=new B(wm(`spinnerCone`,()=>{let e=new Hi(q*.3,q*.45,12);return e.rotateX(-Math.PI/2),e}),Tm(15262416));e.position.z=-q*.62,n.add(e),r=new Dn,r.position.z=-q*.55;let i=wm(`blade`,()=>new Bi(q*.16,q*1.9,q*.08));for(let e of[0,Math.PI/2]){let t=new B(i,Tm(2763306));t.rotation.z=e,r.add(t)}n.add(r);break}case`jet`:{n.add(new B(wm(`jetBody`,()=>Em(q*.4,q*.48,q)),Tm(t.color)));let e=new B(wm(`jetGlow`,()=>Em(q*.32,q*.32,q*.08)),Tm(16751164,!0));e.position.z=q*.52,n.add(e);let r=new B(wm(`jetIntake`,()=>Em(q*.3,q*.3,q*.06)),Tm(1711912,!0));r.position.z=-q*.51,n.add(r);break}case`cannon`:{n.add(new B(wm(`gunBase`,()=>new Bi(q*.55,q*.55,q*.7)),Tm(t.color)));let e=new B(wm(`barrel`,()=>Em(q*.09,q*.12,q*1.3,8)),Tm(2237740));e.position.z=-q*.8,n.add(e);break}case`pylon`:{let e=new B(wm(`mslBody`,()=>Em(q*.16,q*.16,q*1.05,10)),Tm(t.color));n.add(e);let r=new B(wm(`mslTip`,()=>{let e=new Hi(q*.16,q*.32,10);return e.rotateX(-Math.PI/2),e}),Tm(16738906));r.position.z=-q*.68,n.add(r);break}case`railgun`:{n.add(new B(wm(`railBase`,()=>new Bi(q*.62,q*.5,q*.8)),Tm(3818064)));let e=wm(`railBar`,()=>new Bi(q*.1,q*.14,q*1.7));for(let r of[-.16,.16]){let i=new B(e,Tm(t.color));i.position.set(q*r,0,-q*.95),n.add(i)}let r=new B(wm(`railCoil`,()=>Em(q*.3,q*.3,q*.18,10)),Tm(t.color,!0));r.position.z=-q*.3,n.add(r);break}case`aileron`:{let e=new B(wm(`aileronPlate`,()=>new Bi(5,q*.16,3)),Tm(4029401));e.position.z=-.75,n.add(e);let r=new B(wm(`aileronFlap`,()=>new Bi(4.8,q*.12,1.5)),Tm(t.color));r.position.set(0,-q*.03,1.45),r.rotation.x=.15,n.add(r);break}case`blade`:{let e=H.blade.length,r=3.5,i=2.5;n.add(new B(wm(`bladeMount`,()=>new Bi(q*.5,q*.5,q*.5)),Tm(4869980)));let a=new B(wm(`bladeEdge`+e,()=>new Bi(e-r,q*.06,q*.42)),Tm(t.color));a.position.set(i+(e-r)/2,0,0),n.add(a);let o=new B(wm(`bladeTip`,()=>new Hi(q*.3,r,4)),Tm(t.color));o.position.set(i+e-r/2,0,0),o.rotation.z=-Math.PI/2,o.scale.set(.14,1,1),n.add(o);break}}return{group:n,spinner:r}}var Om={pylon:7041664,strut:5595246,biplane:9071178};function km(e){let t=new Dn,n=[],r=new Map;for(let i of e){let{group:a,spinner:o}=Dm(i.type);if(a.position.set(i.x*5,i.y*5,i.z*5),i.type===`blade`){let t=Gf(i,e);a.rotation.y=t.dz?Math.PI/2:t.dx>0?0:Math.PI}a.userData.cell={x:i.x,y:i.y,z:i.z},t.add(a),r.set(Jf(i.x,i.y,i.z),a),o&&n.push(o)}let i=xm(e);for(let e of i){let t=r.get(Jf(e.owner.x,e.owner.y,e.owner.z));if(!t)continue;let[n,i,a]=e.size,o=new B(wm(`strut:${n.toFixed(2)},${i.toFixed(2)},${a.toFixed(2)}`,()=>new Bi(n,i,a)),Tm(Om[e.kind]));o.position.set(e.local[0],e.local[1],e.local[2]),t.add(o)}return{group:t,propellers:n,struts:i}}function Am(e,t,n,r=5){let i=r/2,a=[e.x,e.y,e.z],o=[t.x,t.y,t.z],s=null;for(let e of n){let t=[e.x*r,e.y*r,e.z*r],n=-1/0,c=1/0,l=-1,u=0,d=!1;for(let e=0;e<3;e++){let r=t[e]-i,s=t[e]+i;if(Math.abs(o[e])<1e-12){if(a[e]<r||a[e]>s){d=!0;break}continue}let f=(r-a[e])/o[e],p=(s-a[e])/o[e],m=Math.min(f,p),h=Math.max(f,p);if(m>n&&(n=m,l=e,u=o[e]>0?-1:1),h<c&&(c=h),n>c){d=!0;break}}if(!(d||c<0||n<0||l<0)&&(!s||n<s.t)){let t={x:0,y:0,z:0};t[[`x`,`y`,`z`][l]]=u,s={cell:e,t:n,normal:t}}}return s}var jm=3e3,Mm=5e3,Nm=45,Pm=.1,Fm=1e3/30,Im={setting(){return[`high`,`low`].includes(K.data.quality)?K.data.quality:`auto`},get level(){let e=this.setting();return e===`auto`?K.data.qualityAuto===`low`?`low`:`high`:e},get high(){return this.level===`high`},label(){let e=this.setting();return e===`auto`?`Auto (${this.level===`high`?`High`:`Low`})`:e===`high`?`High`:`Low`},listeners:[],onChange(e){this.listeners.push(e)},emit(){for(let e of this.listeners)e(this.level)},cycle(){let e={auto:`high`,high:`low`,low:`auto`}[this.setting()],t=this.level;return K.data.quality=e,e===`auto`&&(K.data.qualityAuto=null),K.write(),this.resetSampling(),this.level!==t&&this.emit(),e},frames:[],warm:0,last:null,resetSampling(){this.frames=[],this.warm=0},sample(e){if(!(e>0)||e>=1e3)return;if(this.warm<jm){this.warm+=e;return}this.frames.push(e);let t=0;for(let e of this.frames)t+=e;for(;t>Mm&&this.frames.length>1;)t-=this.frames.shift();if(t<Mm*.95)return;let n=this.frames.filter(e=>e>Fm).length/this.frames.length;this.last={fps:Math.round(1e3*this.frames.length/t),slow:Math.round(n*100)},this.setting()===`auto`&&this.level===`high`&&(this.last.fps<Nm||n>Pm)&&(K.data.qualityAuto=`low`,K.write(),this.resetSampling(),this.emit())},readout(){return`${this.last?`${this.last.fps} fps · ${this.last.slow} % slow frames`:`measuring frame rate...`} · Graphics: ${this.label()}`}},Lm=.55,Rm=null,zm=null,Bm=null,Vm=null,Hm=0,Um={on(){return K.data.sound!==!1},toggle(){return K.data.sound=!this.on(),K.write(),this.applyVol(),this.on()},vol(){let e=K.data.soundVol;return Number.isFinite(e)?e:1},setVol(e){K.data.soundVol=Math.max(0,Math.min(1,Number(e)||0)),K.data.sound=!0,K.commit(),this.applyVol()},level(){return this.on()?Lm*this.vol():0},applyVol(){zm&&zm.gain.setTargetAtTime(this.level(),Rm.currentTime,.02)},unlock(){if(!Rm){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return;try{Rm=new e}catch{Rm=null;return}zm=Rm.createGain(),zm.gain.value=this.level(),zm.connect(Rm.destination),Bm=Rm.createBuffer(1,Rm.sampleRate,Rm.sampleRate);let t=Bm.getChannelData(0);for(let e=0;e<t.length;e++)t[e]=Math.random()*2-1}Rm.state===`suspended`&&Rm.resume().catch(()=>{})},ready(){return!!Rm&&Rm.state===`running`},shot(e=1){if(!this.ready())return;let t=Rm.currentTime,n=Math.min(1.6,.8+e*.2),r=Wm(t,.08),i=Rm.createBiquadFilter();i.type=`bandpass`,i.frequency.value=2600,i.Q.value=.9,r.connect(i).connect(Gm(t,.002,.11*n,.05)),Km(`square`,170,60,t,.04,.05*n)},launch(){if(!this.ready())return;let e=Rm.currentTime,t=Wm(e,.7),n=Rm.createBiquadFilter();n.type=`bandpass`,n.Q.value=1.2,n.frequency.setValueAtTime(500,e),n.frequency.exponentialRampToValueAtTime(2400,e+.45),t.connect(n).connect(Gm(e,.02,.2,.55))},boom(e=1,t=0,n=0){if(!this.ready())return;let r=1/(1+t/450);if(r<.04)return;let i=Rm.currentTime,a=.5+.35*e,o=Wm(i,a+.1),s=Rm.createBiquadFilter();s.type=`lowpass`,s.frequency.setValueAtTime(1800,i),s.frequency.exponentialRampToValueAtTime(140,i+a),o.connect(s).connect(Gm(i,.004,Math.min(.9,.28*e)*r,a,n)),Km(`sine`,85,32,i,.5+.1*e,Math.min(.8,.3*e)*r,n)},hurt(){if(!this.ready())return;let e=Rm.currentTime,t=Wm(e,.15),n=Rm.createBiquadFilter();n.type=`lowpass`,n.frequency.value=900,t.connect(n).connect(Gm(e,.003,.22,.1)),Km(`square`,240,110,e,.1,.06)},pickup(){if(!this.ready())return;let e=Rm.currentTime;Km(`sine`,660,660,e,.09,.12),Km(`sine`,990,990,e+.08,.14,.12)},wave(){if(!this.ready())return;let e=Rm.currentTime;Km(`sine`,523,523,e,.45,.06),Km(`sine`,784,784,e+.05,.45,.05)},warn(e){if(!this.ready())return;let t=Rm.currentTime;t<Hm||(Hm=t+Math.max(.12,Math.min(.5,e/1400*.5)),Km(`square`,1250,1250,t,.06,.05))},engine(e,t=0,n=0,r=0){if(!this.ready())return;let i=Rm.currentTime;if(!Vm){if(!e)return;Vm={},Vm.lp=Rm.createBiquadFilter(),Vm.lp.type=`lowpass`,Vm.lp.frequency.value=700,Vm.out=Rm.createGain(),Vm.out.gain.value=0,Vm.lp.connect(Vm.out).connect(zm),Vm.prop=Rm.createGain(),Vm.prop.connect(Vm.lp),Vm.o1=Rm.createOscillator(),Vm.o1.type=`sawtooth`,Vm.o1.connect(Vm.prop),Vm.o1.start(),Vm.o2=Rm.createOscillator(),Vm.o2.type=`sawtooth`,Vm.o2.connect(Vm.prop),Vm.o2.start(),Vm.jet=Rm.createGain(),Vm.bp=Rm.createBiquadFilter(),Vm.bp.type=`bandpass`,Vm.bp.Q.value=.7,Vm.src=Rm.createBufferSource(),Vm.src.buffer=Bm,Vm.src.loop=!0,Vm.src.connect(Vm.bp).connect(Vm.jet).connect(zm),Vm.src.start()}let a=Math.max(0,t),o=Math.max(0,Math.min(1,.5+n*.5)),s=48+a*.22+o*18;Vm.o1.frequency.setTargetAtTime(s,i,.08),Vm.o2.frequency.setTargetAtTime(s*1.012,i,.08),Vm.bp.frequency.setTargetAtTime(350+a*3.2+o*400,i,.1),Vm.prop.gain.setTargetAtTime(1-r,i,.1),Vm.jet.gain.setTargetAtTime(e?(.02+.03*o)*r:0,i,.08),Vm.out.gain.setTargetAtTime(e?.035+.035*o:0,i,.08)}};function Wm(e,t){let n=Rm.createBufferSource();return n.buffer=Bm,n.loop=!0,n.start(e,Math.random()*.8),n.stop(e+t+.05),n}function Gm(e,t,n,r,i=0){let a=Rm.createGain();if(a.gain.setValueAtTime(1e-4,e),a.gain.exponentialRampToValueAtTime(Math.max(2e-4,n),e+t),a.gain.exponentialRampToValueAtTime(1e-4,e+t+r),i&&Rm.createStereoPanner){let e=Rm.createStereoPanner();e.pan.value=Math.max(-1,Math.min(1,i)),a.connect(e).connect(zm)}else a.connect(zm);return a}function Km(e,t,n,r,i,a,o=0){let s=Rm.createOscillator();s.type=e,s.frequency.setValueAtTime(t,r),n!==t&&s.frequency.exponentialRampToValueAtTime(Math.max(20,n),r+i),s.connect(Gm(r,.004,a,i,o)),s.start(r),s.stop(r+i+.05)}var qm=new Set(bp.map(e=>e.name)),J={url:()=>``,enabled(){return!1},_fetch:()=>Promise.reject(Error(`disabled`)),planeLabel(e){return qm.has(e)?e:`Custom`},async call(e,t){let n=typeof AbortController<`u`?new AbortController:null,r=n?setTimeout(()=>n.abort(),8e3):null;try{let r=await this._fetch(this.url()+e,t===void 0?{cache:`no-store`,signal:n&&n.signal}:{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t),signal:n&&n.signal}),i=await r.json().catch(()=>({}));return r.ok?i:{...i,error:i.error||`HTTP ${r.status}`,status:r.status}}catch{return{error:`offline`}}finally{r&&clearTimeout(r)}},me(){return K.data.lb||null},async ensureId(){if(this.me())return this.me();if(this._registering)return this._registering;this._registering=(async()=>{let e=await this.call(`/register`,{});return e.error?null:(K.setLeaderboard({id:e.id,token:e.token,callsign:e.callsign}),this.me())})();let e=await this._registering;return this._registering=null,e},async submit({score:e,wave:t,time:n,plane:r,day:i,acc:a,ticket:o,parts:s}){if(!this.enabled())return{error:`disabled`};let c=await this.ensureId();if(!c)return{error:`offline`};let l=await this.call(`/score`,{id:c.id,token:c.token,ticket:o,score:e,wave:t,time:Math.round(n),plane:this.planeLabel(r),build:H.build,day:i,acc:Number.isFinite(a)?Math.round(a):void 0,parts:typeof s==`string`?s:void 0});return l.status===401&&K.setLeaderboard(null),l},async flownPlane(e,t=``,n=``){return this.enabled()?this.call(`/plane/flown?id=${encodeURIComponent(e)}${t?`&day=${encodeURIComponent(t)}`:``}${n?`&plane=${encodeURIComponent(n)}`:``}`):{error:`disabled`}},async creativeSubmit({score:e,wave:t,time:n,load:r,day:i,ticket:a,acc:o}){if(!this.enabled())return{error:`disabled`};let s=await this.ensureId();return s?this.call(`/creative/score`,{id:s.id,token:s.token,ticket:a,score:e,wave:t,time:Math.round(n),load:Math.round(r),day:i,acc:Number.isFinite(o)?Math.round(o):void 0}):{error:`offline`}},async ladderClear({level:e,time:t,kills:n,deaths:r,ticket:i,shots:a,acc:o}){if(!this.enabled())return{error:`disabled`};let s=await this.ensureId();return s?this.call(`/ladder/clear`,{id:s.id,token:s.token,ticket:i,level:e,time:Math.round(t),kills:n,deaths:r,build:H.build,shots:Number.isInteger(a)?a:void 0,acc:Number.isFinite(o)?Math.round(o):void 0}):{error:`offline`}},async runStart(){if(!this.enabled())return null;let e=await this.ensureId();if(!e)return null;let t=await this.call(`/run/start`,{id:e.id,token:e.token});return t.status===401&&K.setLeaderboard(null),t.ticket||null},async gradePlane({parts:e,v:t,wave:n,share:r}){let i=this.me();return!this.enabled()||!i||typeof e!=`string`?{error:`disabled`}:this.call(`/plane/grade`,{id:i.id,token:i.token,parts:e,v:t,wave:n,share:r})},async top(e=`daily`,t=`Custom`){if(!this.enabled())return{error:`disabled`};let n=this.me(),r=[`all`,`pvp`,`week`,`month`,`year`,`ladder`,`creative`,`plane`,`designs`].includes(e)?e:`daily`;return this.call(`/top?board=${r}`+(r===`plane`?`&plane=${encodeURIComponent(t)}`:``)+(n?`&id=${n.id}`:``))},async mmFind(){let e=await this.ensureId();return e?this.call(`/mm/find`,{id:e.id,token:e.token}):{error:`offline`}},async mmCancel(){let e=this.me();return!this.enabled()||!e?{ok:!0}:this.call(`/mm/cancel`,{id:e.id,token:e.token})},async rooms(){return this.enabled()?this.call(`/rooms`):{error:`disabled`}},async sharePlane(e){if(!this.enabled())return{error:`disabled`};let t=await this.ensureId();return t?this.call(`/plane/share`,{id:t.id,token:t.token,data:e}):{error:`offline`}},async whoami(e,t){return this.enabled()?this.call(`/whoami`,{id:e,token:t}):{error:`disabled`}},async getPlane(e){return this.enabled()?this.call(`/plane/get?code=${encodeURIComponent(e)}`):{error:`disabled`}},async pvpStart(e){let t=this.me();return!this.enabled()||!t?{error:`disabled`}:this.call(`/pvp/start`,{id:t.id,token:t.token,match:e})},async pvpReport(e,t,n=4e3,r=3,i=void 0){let a=this.me();if(!this.enabled()||!a)return{error:`disabled`};let o;for(let s=0;s<r;s++){if(o=await this.call(`/pvp/report`,{id:a.id,token:a.token,match:e,result:t,dealt:i}),o.error||o.status===`applied`)return o;s<r-1&&await new Promise(e=>setTimeout(e,n))}return o},async reroll(){let e=await this.ensureId();if(!e)return{error:`offline`};if(e.locked)return{error:`callsign locked`};let t=await this.call(`/callsign`,{id:e.id,token:e.token});return t.error||K.setLeaderboard({...e,callsign:t.callsign}),t.error===`callsign locked`&&K.setLeaderboard({...e,locked:!0}),t},async lock(){let e=await this.ensureId();if(!e)return{error:`offline`};let t=await this.call(`/lock`,{id:e.id,token:e.token});return t.error||K.setLeaderboard({...e,callsign:t.callsign,locked:!0}),t}},Jm={pitchUp:0,pitchDown:0,rollLeft:0,rollRight:0,yawLeft:0,yawRight:0,throttleUp:0,throttleDown:0,fire:0,missile:0},Ym=new L,Xm=new L,Zm=new L,Qm=new L,$m=260,eh=450,th=2.2;function nh(e,t){return!e.vel||e.vel.lengthSq()<1?!1:Qm.copy(t).sub(e.pos).normalize().dot(Zm.copy(e.vel).normalize())>.5}var rh={home:!0,alive:!0,radius:0,pos:new L(0,1100,0),vel:new L},ih=class{constructor(e,t=Math.random,{decide:n=.25,aimNoise:r=.15}={}){this.plane=e,this.rand=t,this.decide=n,this.aimNoise=r,this.t=0,this.inp={...Jm},this.target=null}update(e,t){let n=this.plane;if(!n.alive)return{...Jm};let r=t.filter(e=>e.alive),i=n.forward();if(this.t-=e,this.t<=0){this.t=this.decide;let e=n.P||{},t=(e.bladeMounts||[]).length&&!(e.cannonMounts||[]).length&&!(e.railMounts||[]).length,a;if(t){let e=e=>e.pos.distanceTo(n.pos)*(2-Zm.copy(e.pos).sub(n.pos).normalize().dot(i)),t=1/0,o=H.world.size/2-119,s=Math.min(n.P.ceiling||H.world.ceiling,H.world.ceiling)+30,c=e=>(Xl()||Math.abs(e.pos.x)<o&&Math.abs(e.pos.z)<o)&&e.pos.y<s;for(let n of r){if(!c(n))continue;let r=e(n);r<t&&(t=r,a=n)}this.target&&this.target.alive&&!this.target.home&&c(this.target)&&a!==this.target&&e(this.target)<t/.7&&(a=this.target),!a&&r.length&&(a=rh)}else a=Jd(n.pos,i,r,2500,.6);if(!a){let e=1/0;for(let t of r){let r=t.pos.distanceToSquared(n.pos);r<e&&(e=r,a=t)}}this.target=a;let o=this.aimNoise;this.noise=new L((this.rand()-.5)*o,(this.rand()-.5)*o,(this.rand()-.5)*o)}let a={...Jm},o=this.target&&this.target.alive?this.target:null,s=-1,c=1/0,l=0,u=!1;if(o){let t=n.P||{},r=t.shotSpeed||H.gun.speed,d=qd(n.pos,r,o.pos,o.vel||new L)||o.pos,f=Ym.copy(d).sub(n.pos);c=f.length(),f.normalize(),s=f.dot(i),l=o.radius+H.gun.radius+H.gun.hitPad;let p=t.bladeMounts||[],m=(t.cannonMounts||[]).length+(t.railMounts||[]).length,h=n.pos.distanceTo(o.pos);if(p.length&&(!m||h<$m)){u=!0;let t=qd(n.pos,Math.max(n.speed,1),o.pos,o.vel||new L)||o.pos,r=null,a=-2;for(let e of p){let o=Xm.set(e.x+(e.dx||0)*H.blade.length/2,e.y,e.z+(e.dz||0)*H.blade.length/2).applyQuaternion(n.quat);o.addScaledVector(i,-o.dot(i));let s=Zm.copy(t).sub(o).sub(n.pos).normalize(),c=s.dot(i);c>a&&(a=c,r=s.clone())}f.copy(r),this.extendT>0?(this.extendT-=e,f.copy(i).setY(0).normalize()):h<eh&&a<.5&&!nh(o,n.pos)&&(this.extendT=th)}f.add(this.noise||new L).normalize();let g=Math.atan2(-i.x,-i.z),_=Math.atan2(-f.x,-f.z)-g;for(;_>Math.PI;)_-=2*Math.PI;for(;_<-Math.PI;)_+=2*Math.PI;let v=Math.max(-1,Math.min(1,_*2.5));v>0?a.rollLeft=v:a.rollRight=-v;let y=f.dot(n.up())*5+ +(f.dot(i)<0);y>0?a.pitchUp=Math.min(1,y):a.pitchDown=Math.min(1,-y),u||c>800?a.throttleUp=1:c<250&&s>.9&&(a.throttleDown=1)}let d=fu(n.pos.x,n.pos.z),f=fu(n.pos.x+i.x*n.speed*2,n.pos.z+i.z*n.speed*2);return(n.pos.y-d<170||n.pos.y+i.y*n.speed*2-f<120)&&(a.pitchDown=0,a.pitchUp=1,a.rollLeft=0,a.rollRight=0),a.fire=o&&s>0&&c<1100&&c*Math.sqrt(Math.max(0,1-s*s))<l*.8?1:0,a.missile=!!Xd(n.pos,i,r,H.missile.lockRange,H.missile.lockCone,[]),this.aimDot=s,this.dist=c,a}},ah=()=>H.versus;function oh(e){return{type:`plane`,plane:e,get pos(){return e.pos},get vel(){return e.forward().multiplyScalar(e.speed)},get alive(){return e.alive},get radius(){return e.P.radius},get hp(){return e.hp}}}function sh(e,t,n,{side:r=0,rand:i=Math.random,meshes:a=null}={}){let o=new Id(e),s=new Id(e);o.applySpec(t,a&&a.a?a.a.group:null,a&&a.a?a.a.propellers:[]),s.applySpec(n,a&&a.b?a.b.group:null,a&&a.b?a.b.propellers:[]);let c=tu(),l=r?450:-450;o.pos.set(l,c,0),s.pos.set(-l,c,0),o.syncMesh(),s.syncMesh();let u=new Zd(e),d=new Zd(e),f=new ih(o,i),p=new ih(s,i),m=oh(o),h=oh(s),g=e=>(t,n,r,i)=>{if(!e.alive)return;let a=n>=60&&!(i&&i.rail);e.hurt(a?ah().missileDamage:n*(i&&i.rail?ah().railMul:ah().gunMul),a?`MISSILE`:`ENEMY FIRE`)},_=e=>(t,n)=>{e.alive&&e.hurt(n*ah().bladeMul,`BLADE`)},v={winner:null,t:0,a:o,b:s,over:!1},y=1/60,b=(e,t,n,r)=>{let i=r.alive?[r]:[],a=t.update(y,i);if(e.alive&&(e.update(y,a),e.alive&&(a.fire&&n.fireGun(e,i),a.missile))){let t=Xd(e.pos,e.forward(),i,H.missile.lockRange,H.missile.lockCone,n.missiles);t&&n.fireMissile(e,t)}};return v.step=e=>{for(let t=0;t<e;t++){if(v.over)return!0;if(v.t+=y,b(o,f,u,h),b(s,p,d,m),u.update(y,{enemies:h.alive?[h]:[],plane:o,onEnemyHit:g(s),onPlayerHit:()=>{}}),d.update(y,{enemies:m.alive?[m]:[],plane:s,onEnemyHit:g(o),onPlayerHit:()=>{}}),u.bladeStrike(o,h.alive?[h]:[],_(s),y),d.bladeStrike(s,m.alive?[m]:[],_(o),y),o.alive&&s.alive&&o.pos.distanceTo(s.pos)<o.P.radius+s.P.radius&&!(o.ramCd>0)&&(o.hurt(ah().ramDamage,`COLLISION`),s.hurt(ah().ramDamage,`COLLISION`),o.ramCd=s.ramCd=H.plane.ramCooldown),o.ramCd>0&&(o.ramCd-=y),s.ramCd>0&&(s.ramCd-=y),!o.alive||!s.alive||v.t>=120)return v.over=!0,v.winner=o.alive&&!s.alive?`a`:s.alive&&!o.alive?`b`:null,!0}return!1},v.dispose=()=>{u.clear(),d.clear(),e.remove(o.mesh),e.remove(s.mesh)},v}var ch=[`F`,`D`,`C`,`B`,`A`,`S`,`SS`,`SSS`],lh=e=>`${e.type},${e.x},${e.y},${e.z}`,uh=e=>e.slice().sort((e,t)=>lh(e)<lh(t)?-1:+(lh(e)>lh(t)));function dh(e){let t=e.map(lh).sort().join(`;`),n=2166136261;for(let e=0;e<t.length;e++)n^=t.charCodeAt(e),n=Math.imul(n,16777619);return(n>>>0).toString(16).padStart(8,`0`)}var fh={wave:[5,9,13,17,22,27,33],duel:[.1,.25,.45,.6,.75,.88,.97]},ph=(e,t)=>ch[t.filter(t=>e>=t).length],mh=3,hh=900,gh=45,_h=32,vh=60,yh=(e,t)=>e>hh+vh*Math.max(0,t-_h),bh=4;function xh(e){return()=>{e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}async function Sh(e,{onProgress:t=()=>{},seed:n=12345,sliceFrames:r=6e3,waveRuns:i=mh}={}){e=uh(e);let a=_m(ep(e)),o=xh(n),s=new In,c=i+yp.length,l=0,u=Ch(o,r),d=0,f=0;for(let e=0;e<i;e++){ld();let e=Th(s,a,o);await u(t=>e.step(t)),d+=e.wave,f+=e.score,e.dispose(),t(++l/c)}ld();let p=Math.round(d/i*10)/10,m=[];for(let e of yp){let n=await wh(s,a,_m(ep(e.parts)),bh,o,u);m.push({name:e.name,share:n.share}),t(++l/c)}let h=Math.round(m.reduce((e,t)=>e+t.share,0)/m.length*1e3)/1e3;return t(1),{waves:{wave:p,score:Math.round(f/i),grade:ph(p,fh.wave)},duel:{share:h,grade:ph(h,fh.duel),vs:m}}}function Ch(e,t=6e3){return async n=>{for(;;){let r=zd(e),i;try{i=n(t)}finally{zd(r)}if(i)return;await new Promise(e=>setTimeout(e,0))}}}async function wh(e,t,n,r,i,a=Ch(i),o=()=>{}){let s=0,c=0,l=0;for(let u=0;u<r;u++){ld();let d=sh(e,t,n,{side:u%2,rand:i});await a(e=>d.step(e)),d.winner===`a`?s++:d.winner===`b`?l++:c++,d.dispose(),o(u+1,r)}return{wins:s,draws:c,losses:l,share:(s+c/2)/r}}function Th(e,t,n){let r=new Id(e);r.applySpec(t);let i=new Zd(e),a=new Of(e),o=new Tf(e);o.leaveOut=[`wingman`];let s=new ih(r,n),c={wave:0,score:0,t:0},l=(e,t)=>{e.hurt(t)&&(c.score+=e.score,o.spawn(e.pos.clone(),null,e.alwaysDrops))},u=e=>r.hurt(e),d=1/60;return c.step=e=>{for(let t=0;t<e;t++){if(!r.alive||yh(c.t,a.wave)||a.wave>gh)return!0;c.t+=d;let e=r.focusT>0?d*H.power.focusMul:d;a.focusT=0;let t=s.update(e,a.enemies);if(r.update(e,t),!r.alive)return!0;if(t.fire&&i.fireGun(r,a.enemies),t.missile){let e=Xd(r.pos,r.forward(),a.enemies,H.missile.lockRange,H.missile.lockCone,i.missiles);e&&i.fireMissile(r,e)}i.update(e,{enemies:a.enemies,plane:r,onEnemyHit:l,onPlayerHit:u});let n=a.wave,f=a.update(e,r,i);i.missileMul=1+Math.max(0,a.wave-1)*H.missile.damagePerWave,i.bladeMul=i.missileMul,f===`wave-start`&&n>0&&r.heal(H.wave.clearHeal),i.bladeStrike(r,a.enemies,l,e),r.ramCd>0&&(r.ramCd-=e);for(let e of a.enemies){if(!e.alive||!r.alive)continue;let t=Math.max(e.blastRadius||0,e.radius+r.P.radius);if(!(e.pos.distanceToSquared(r.pos)>=t*t)){if(e.solid){let n=r.pos.clone().sub(e.pos).normalize();r.pos.copy(e.pos).addScaledVector(n,t+6),r.ramCd<=0&&!i.justCut(e)&&(u(e.ramDamage),r.ramCd=H.plane.ramCooldown)}else(r.ramCd<=0||e.type===`drone`)&&!i.justCut(e)&&(u(e.ramDamage),r.ramCd=H.plane.ramCooldown),l(e,9999)}}for(let t of o.update(e,r))xf(t,{plane:r,weapons:i,enemies:a.enemies,onEnemyHit:l,waves:a});c.wave=a.wave}return!1},c.dispose=()=>{a.reset(),i.clear(),o.clear(),e.remove(r.mesh)},c}var Eh={v:11,tests:{a10fc9fa:{wave:13,waveGrade:`B`,share:.4,duelGrade:`C`},"1e73fcba":{wave:6.7,waveGrade:`D`,share:.35,duelGrade:`C`},"61ec21a9":{wave:16,waveGrade:`B`,share:.975,duelGrade:`SSS`},c5cd2ee5:{wave:13,waveGrade:`B`,share:.238,duelGrade:`D`},"8a1733c4":{wave:14.3,waveGrade:`B`,share:.413,duelGrade:`C`},86055979:{wave:16.3,waveGrade:`B`,share:.35,duelGrade:`C`},"5993e391":{wave:14.3,waveGrade:`B`,share:.85,duelGrade:`S`},"8867eb7a":{wave:10.7,waveGrade:`C`,share:.763,duelGrade:`S`},bf4764ea:{wave:13.3,waveGrade:`B`,share:.463,duelGrade:`B`},fcd9c4d3:{wave:12,waveGrade:`C`,share:.338,duelGrade:`C`},a96391fc:{wave:11,waveGrade:`C`,share:.675,duelGrade:`A`},fea93ca2:{wave:13.3,waveGrade:`B`,share:.5,duelGrade:`B`},fcf5ecbe:{wave:12.7,waveGrade:`C`,share:.15,duelGrade:`D`},"52a950d5":{wave:14.7,waveGrade:`B`,share:.575,duelGrade:`B`},d3d68f34:{wave:10,waveGrade:`C`,share:.225,duelGrade:`D`},ffbecb70:{wave:12.7,waveGrade:`C`,share:.425,duelGrade:`C`}}},Dh=new URL(new URL(`theme.mp3`,import.meta.url).href,``+import.meta.url).href,Oh=`Skybreak Protocol theme`,kh=[],Ah=null,jh=!1,Mh=!1;function Nh(){return Ah||typeof Audio>`u`||(Ah=new Audio(Dh),Ah.loop=!0,Ah.preload=`auto`,Ah.addEventListener(`play`,Ph),Ah.addEventListener(`pause`,Ph)),Ah}function Ph(){for(let e of kh)try{e()}catch{}}function Fh(){Ah&&(Ah.volume=jh?0:K.data.music.vol)}function Ih(){let e=Nh();e&&!jh&&(Fh(),e.play().then(()=>{Mh=!1}).catch(()=>{Mh=!0}))}var Lh={tracks:[{name:Oh,theme:!0}],list:{current:0},isTheme:!0,state:`ready`,onSkip:null,settings:()=>K.data.music,playing:()=>!!Ah&&!Ah.paused,nowName:()=>Oh,onChange(e){kh.push(e)},init(){K.data.music.playing&&Ih();let e=()=>{Mh&&K.data.music.playing&&Ih()};addEventListener(`pointerdown`,e,!0),addEventListener(`keydown`,e,!0),Ph()},toggle(){K.data.music.playing=!this.playing(),K.write(),K.data.music.playing?Ih():Ah&&Ah.pause(),Ph()},setVol(e){K.data.music.vol=Math.max(0,Math.min(1,e)),K.commit(),Fh()},setHubMute(e){jh=e,Fh(),!e&&K.data.music.playing&&!this.playing()&&Ih()}},Rh=e=>i()&&xp.has(e.name)&&!K.data.aces.includes(e.name),zh=e=>Math.max(0,(s.needs[[...xp].indexOf(e.name)]??0)-s.days),Bh=e=>`${e} more maths day${e===1?``:`s`}`,Vh=e=>`#`+e.toString(16).padStart(6,`0`),Hh=e=>String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),Uh=[[`fire`,`Enemy fire`,`#ff6a5a`],[`ram`,`Collisions`,`#ffb35a`],[`drone`,`Drones`,`#c77dff`],[`terrain`,`Terrain`,`#8bd46a`]];function Wh(e){let t=`<div class="rsCards">
      <div><b>${e.bestScore}</b><span>best score</span></div>
      <div><b>${e.bestWave}</b><span>best wave</span></div>
      <div><b>${e.runs}</b><span>runs</span></div>
    </div>`;if(!e.recent.length)return t+`<div class="rsEmpty">No runs yet. Every run longer than 30 seconds shows up here.</div>`;let n=`<div class="rsLegend">`+Uh.map(([,e,t])=>`<span><i style="background:${t}"></i>${e}</span>`).join(``)+`</div>`;return t+`<table class="rsTable"><thead><tr><th>#</th><th>Plane</th><th>Wave</th><th>Score</th><th>Time</th><th>Acc</th><th>Died to</th><th>Damage taken</th></tr></thead>
    <tbody>${e.recent.slice().reverse().map(e=>{let t=e.dmg||{},n=Uh.reduce((e,[n])=>e+(t[n]||0),0)||1,r=Uh.map(([e,r,i])=>t[e]?`<i style="width:${(t[e]/n*100).toFixed(1)}%;background:${i}" title="${r} ${t[e]}"></i>`:``).join(``);return`<tr><td class="rsN">${e.n}</td><td>${Hh(e.plane)} <span class="rsP">P${e.layout}</span></td><td class="rsNum">${e.wave}</td>
      <td class="rsNum">${e.score}</td><td class="rsNum">${Kp(e.time)}</td><td class="rsNum">${e.acc}%</td>
      <td>${Hh(Gp[e.cause]||`enemy fire`)}</td><td><div class="rsBar">${r}</div></td></tr>`}).join(``)}</tbody></table>${n}<div class="hgHead" style="margin-top:12px">BEST WAVE PER PLANE</div><div class="rsChips">${e.planes.map(e=>`<span class="rsChip">${Hh(e.name)} <b>wave ${e.bestWave}</b> <em>${e.runs} run${e.runs===1?``:`s`}</em></span>`).join(``)}</div>`}var Gh=e=>new Date(e+`T12:00:00Z`).toLocaleDateString(`en-US`,{month:`short`,day:`numeric`}),Kh=e=>{let t=new Date(e),n=t.getFullYear()===new Date().getFullYear();return t.toLocaleDateString(`en-US`,n?{month:`short`,day:`numeric`}:{month:`short`,day:`numeric`,year:`numeric`})},qh=e=>`SKYP-${e.id}-${e.token}`;function Jh(e){if(!e||e.error||!e.me||!e.me.rank||e.me.rank<=1||e.me.score==null)return null;let t=(e.rows||[]).filter(t=>t.id!==e.me.id)[e.me.rank-2];return t?{id:t.id,callsign:t.callsign,gap:Math.max(10,t.score-e.me.score+10)}:null}var Yh=e=>`${e.callsign} #${e.id}`,Xh=e=>`${Hh(e.callsign)} <span class="rsP">#${e.id}</span>`+(e.locked===0?`<span class="rsU" title="This pilot can still change their callsign">not locked</span>`:``),Zh=e=>e.hp?` <button class="rsCopy" data-id="${Number(e.id)}" data-day="${Hh(e.day||``)}" data-plane="${e.src===`plane`?Hh(e.plane):``}" data-who="${Hh(Yh(e))}" title="Load this plane into your hangar">Copy</button>`:``,Qh=(e,t)=>`<tr${t?` class="rsMe"`:``}><td class="rsN">${e.rank}</td><td>${Xh(e)}</td>
  <td class="rsNum">${e.score}</td><td class="rsNum">${e.wave}</td><td class="rsPlane">${Hh(e.plane)}${Zh(e)}</td>
  <td class="rsNum">${Kp(e.time)}</td><td>${e.day?Gh(e.day):Kh(e.at)}</td></tr>`,$h=(e,t)=>{if(!t||!t.rank||t.rank>e.length+1||e.some(e=>e.id===t.id))return e;let n=e.map(e=>e.rank>=t.rank?{...e,rank:e.rank+1}:e);return n.splice(t.rank-1,0,t),n},eg=(e,t)=>`<tr${t?` class="rsMe"`:``}><td class="rsN">${e.rank||`-`}</td><td>${Xh(e)}</td>
  <td class="rsNum">${e.elo}</td><td class="rsNum">${e.games}</td><td class="rsNum">${e.wins}</td></tr>`;function tg(e,t){let n=e.me,r=`<div class="rsYou">Play a rated Versus match (Multiplayer, 2 to 4 pilots) to get a rating. Everyone starts at 1000.</div>`;if(n&&n.games&&(r=`<div class="rsYou">You are <b>${Xh(n)}</b> · rating <b>${n.elo}</b> after ${n.games} match${n.games===1?``:`es`}`+(n.rank?` · rank <b>#${n.rank}</b> of ${e.total}`:` · lock in your callsign to be listed`)+`</div>`),!e.rows.length&&!(n&&n.rank))return r+`<div class="rsEmpty">No rated matches yet.</div>`;let i=$h(e.rows,n).map(e=>eg(e,e.id===t)).join(``);return n&&n.rank&&n.rank>e.rows.length+1&&(i+=`<tr class="rsGap"><td colspan="5">...</td></tr>`+eg(n,!0)),r+`<table class="rsTable"><thead><tr><th>#</th><th>Pilot</th><th>Rating</th><th>Matches</th><th>Wins</th></tr></thead><tbody>${i}</tbody></table>`}var ng=(e,t)=>`<tr${t?` class="rsMe"`:``}><td class="rsN">${e.rank||`-`}</td><td>${Xh(e)}</td>
  <td class="rsNum">${e.score}</td><td class="rsNum">${e.wave}</td><td class="rsNum">${e.load}</td>
  <td class="rsNum">${Kp(e.time)}</td><td>${e.day?Gh(e.day):Kh(e.at)}</td></tr>`;function rg(e,t){let n=e.me,r=`<div class="rsYou">Just for fun: runs on today's map in a Creative plane (over the load budget of 120 or the build area). Load = how much the plane carried.</div>`;if(n&&n.score!==null&&(r=`<div class="rsYou">You are <b>${Xh(n)}</b> · best Creative run <b>${n.score}</b> with load ${n.load}`+(n.rank?` · rank <b>#${n.rank}</b> of ${e.total}`:` · lock in your callsign to be listed`)+`</div>`),!e.rows.length&&!(n&&n.rank))return r+`<div class="rsEmpty">No Creative runs yet.</div>`;let i=$h(e.rows,n).map(e=>ng(e,e.id===t)).join(``);return n&&n.rank&&n.rank>e.rows.length+1&&(i+=`<tr class="rsGap"><td colspan="7">...</td></tr>`+ng(n,!0)),r+`<table class="rsTable"><thead><tr><th>#</th><th>Pilot</th><th>Score</th><th>Wave</th><th>Load</th><th>Survived</th><th>Date</th></tr></thead><tbody>${i}</tbody></table>`}var ig=(e,t)=>`<tr${t?` class="rsMe"`:``}><td class="rsN">${e.rank||`-`}</td><td>${Xh(e)}</td>
  <td class="rsNum">${e.level}</td><td class="rsNum">${Kp(e.time)}</td><td>${Kh(e.at)}</td></tr>`;function ag(e,t){let n=e.me,r=`<div class="rsYou">AI Ladder (button next to Multiplayer): beat an AI pilot that gets better every level. A loss just means trying that level again.</div>`;if(n&&n.level&&(r=`<div class="rsYou">You are <b>${Xh(n)}</b> · cleared level <b>${n.level}</b>`+(n.rank?` · rank <b>#${n.rank}</b> of ${e.total}`:` · lock in your callsign to be listed`)+(n.perDay?` · ${Math.min(n.today||0,n.perDay)} of ${n.perDay} levels counted today`+(n.today>=n.perDay?` (more today are practice, not ranked, until 00:00 UTC)`:``):``)+`</div>`),!e.rows.length&&!(n&&n.rank))return r+`<div class="rsEmpty">Nobody has cleared a level yet.</div>`;let i=$h(e.rows,n).map(e=>ig(e,e.id===t)).join(``);return n&&n.rank&&n.rank>e.rows.length+1&&(i+=`<tr class="rsGap"><td colspan="5">...</td></tr>`+ig(n,!0)),r+`<table class="rsTable"><thead><tr><th>#</th><th>Pilot</th><th>Level</th><th>Last level took</th><th>Date</th></tr></thead><tbody>${i}</tbody></table>`}var og=e=>e.split(`;`).sort().join(`;`),sg=e=>Math.max(0,ch.indexOf(e));function cg(e){let t=new Map;if(Eh.v===e.v)for(let e of bp){let n=Eh.tests[dh(e.parts)];n&&t.set(og(Rp(e.parts)),{sample:e.name,parts:Rp(e.parts),wave:n.wave,share:n.share,waveGrade:n.waveGrade,duelGrade:n.duelGrade,points:sg(n.waveGrade)+sg(n.duelGrade),at:0})}for(let n of[...e.rows||[],...e.mine||[]]){let e=og(n.parts);t.has(e)||t.set(e,n)}return[...t.values()].sort((e,t)=>t.points-e.points||t.wave-e.wave||t.share-e.share||e.at-t.at).slice(0,100).map((e,t)=>({...e,rank:t+1}))}var lg=(e,t)=>`<span class="${e===`S`||e===`SS`||e===`SSS`?`grade g-top`:e===`A`||e===`B`?`grade g-good`:`grade g-low`}">${Hh(e)}</span> <span class="rsP">${t}</span>`,ug=(e,t,n)=>`<tr${n?` class="rsMe"`:``}><td class="rsN">${e.rank}</td>
  <td class="rsPlane">${e.sample?`${Hh(e.sample)} <span class="rsP">sample</span>`:`${Xh(e)}'s plane`} <button class="rsCopy" data-i="${t}" title="Load this plane into your hangar">Copy</button></td>
  <td>${lg(e.waveGrade,`wave ${e.wave}`)}</td><td>${lg(e.duelGrade,`${Math.round(e.share*100)}%`)}</td></tr>`;function dg(e,t){let n=cg(e),r=n.find(e=>!e.sample&&e.id===t),i=`<div class="rsYou">The best planes by their AI Test grades (Waves + Duels). To put yours here: fly it on today's map until it is on the board, and AI test it in the hangar (either order).`+(r?` Your best plane is <b>#${r.rank}</b>.`:``)+`</div>`;return n.length?i+`<table class="rsTable"><thead><tr><th>#</th><th>Plane</th><th>Waves</th><th>Duels</th></tr></thead><tbody>${n.map((e,n)=>ug(e,n,!e.sample&&e.id===t)).join(``)}</tbody></table>`:i+`<div class="rsEmpty">No planes yet.</div>`}function fg(e,t){if(!e||e.error)return`<div class="rsEmpty">Leaderboard offline (${Hh(e?e.error:`no data`)}). Try again later.</div>`;if(e.board===`pvp`)return tg(e,t);if(e.board===`ladder`)return ag(e,t);if(e.board===`creative`)return rg(e,t);if(e.board===`designs`)return dg(e,t);let n=e.me,r=e.board===`daily`,i=e.from?` (${Gh(e.from)} to ${Gh(e.to)})`:``,a=e.plane===`Custom`?`planes of their own (Custom)`:Hh(e.plane||``),o=r?`today's map (${Hh(e.day||``)}, UTC)`:e.board===`plane`?`the board for ${a}`:e.board===`week`?`this week's board${i}`:e.board===`month`?`this month's board${i}`:e.board===`year`?`this year's board${i}`:`the all-time board`,s=`<div class="rsYou">Fly a run of at least 30 seconds on today's map to get your pilot number and a place on the board.</div>`;if(n&&(s=`<div class="rsYou">You are <b>${Xh(n)}</b> · `+(n.rank?`rank <b>#${n.rank}</b> of ${e.total} on ${o} with ${n.score}`:`not on ${o} yet`)+(n.locked===0?`<br><span class="rsU" style="margin:0">Reroll your callsign as often as you like, then lock it in. Once locked it never changes.</span>`:``)+`</div>`),!e.rows.length&&!(n&&n.rank))return s+`<div class="rsEmpty">Nobody on ${o} yet. Be the first!</div>`;let c=t=>r&&e.day?{...t,day:e.day}:t,l=$h(e.rows,n).map(e=>Qh(c(e),e.id===t)).join(``);return n&&n.rank&&n.rank>e.rows.length+1&&(l+=`<tr class="rsGap"><td colspan="7">...</td></tr>`+Qh(c(n),!0)),s+`<table class="rsTable"><thead><tr><th>#</th><th>Pilot</th><th>Score</th><th>Wave</th><th>Plane</th><th>Survived</th><th>Date</th></tr></thead>
    <tbody>${l}</tbody></table>`}var pg=e=>e===`offline`?`Leaderboard offline`:e===`not found`?`The leaderboard server is out of date`:e===`slow down`?`Slow down a little`:e===`callsign locked`?`Your callsign is locked`:`Leaderboard: ${e}`,mg=class{constructor(e,t,n=null,r=null){this.renderer=e,this.canvas=e.domElement,this.onSortie=t,this.onTraining=n,this.onTest=r,this.active=!1,this.scene=new In,this.scene.background=new z(1186340),this.camera=new Wa(48,(W.w||innerWidth)/(W.h||innerHeight),1,3e3),this.scene.add(new Ma(14675967,2633788,1.05));let i=new qa(16777215,1);i.position.set(80,140,60),this.scene.add(i),this.setGrid(!1);let a=new Bi(5,5,5),o=()=>{let e=new Dn;return e.add(new B(a,new Hr({color:6750156,transparent:!0,opacity:.28,depthWrite:!1}))),e.add(new Oi(new Ji(a),new gi({color:6750156}))),e.visible=!1,this.scene.add(e),e};this.ghost=o(),this.ghostMirror=o(),this.hoverBox=new Oi(new Ji(new Bi(5.2,5.2,5.2)),new gi({color:16777215,transparent:!0,opacity:.55})),this.hoverBox.visible=!1,this.scene.add(this.hoverBox),this.cgMarker=new B(new Zi(1.6,16,12),new Hr({color:16767053,depthTest:!1})),this.cgMarker.renderOrder=10,this.colMarker=new B(new Qi(3.2,.45,8,28),new Hr({color:6742271,depthTest:!1})),this.colMarker.rotation.x=Math.PI/2,this.colMarker.renderOrder=10,this.scene.add(this.cgMarker,this.colMarker),this.badGroup=new Dn,this.scene.add(this.badGroup),this.badMat=new Hr({color:16726843,transparent:!0,opacity:.45,depthWrite:!1}),this.badGeo=new Bi(5.4,5.4,5.4),this.orbit={theta:2.35,phi:1,r:115},this.selected=`wing`,this.mirror=!0,this.bp=this.load(),this.buildGroup=null,this.propellers=[],this.hover=null,this.target=null,this.pointer=null,this.down=null,this.raycaster=new fo,this.ndc=new Ot,this.buildDom(),this.bindPointer(),this.rebuild()}load(){return K.getLastPlane()||Cp(rp)}save(){K.setLastPlane(this.bp)}enter(){this.active=!0,this.$(`hangar`).classList.add(`show`),this.resize(),this.refreshUI(),this.refreshBoardCard(),this.refreshMapSel()}exit(){this.active=!1,this.$(`hangar`).classList.remove(`show`),this.ghost.visible=this.ghostMirror.visible=this.hoverBox.visible=!1}resize(){this.camera.aspect=(W.w||innerWidth)/(W.h||innerHeight),this.camera.updateProjectionMatrix()}update(e){let t=this.orbit,n=Math.sin(t.phi);this.camera.position.set(t.r*n*Math.sin(t.theta),t.r*Math.cos(t.phi),t.r*n*Math.cos(t.theta)),this.camera.lookAt(0,0,0);for(let t of this.propellers)t.rotation.z+=6*e}setBP(e){this.bp=e,this.save(),this.rebuild(),this.refreshUI(),this.pointer&&this.updateHover(this.pointer.x,this.pointer.y)}rebuild(){this.buildGroup&&this.scene.remove(this.buildGroup);let{group:e,propellers:t}=km(this.bp.parts);this.buildGroup=e,this.propellers=t,this.scene.add(e),this.badGroup.clear();let n=$f(this.bp.parts);for(let e of this.bp.parts){if(n.has(Jf(e.x,e.y,e.z)))continue;let t=new B(this.badGeo,this.badMat);t.position.set(e.x*5,e.y*5,e.z*5),this.badGroup.add(t)}let r=ep(this.bp.parts);this.cgMarker.position.set(r.cg.x*5,r.cg.y*5,r.cg.z*5),this.colMarker.visible=!!r.col,r.col&&this.colMarker.position.set(r.col.x*5,0,r.col.z*5)}bindPointer(){let e=this.canvas,t=e=>W.toView(e.clientX,e.clientY);e.addEventListener(`contextmenu`,e=>{this.active&&e.preventDefault()}),this.touches=new Map;let n=()=>{let[e,t]=[...this.touches.values()];return Math.hypot(e.x-t.x,e.y-t.y)};e.addEventListener(`pointerdown`,r=>{this.active&&(this.touches.set(r.pointerId,{x:t(r).x,y:t(r).y}),this.touches.size===2?(this.down=null,this.pinch={d:n(),r:this.orbit.r}):(this.down={x:t(r).x,y:t(r).y,lx:t(r).x,ly:t(r).y,button:r.button,moved:!1,touch:r.pointerType===`touch`},e.setPointerCapture&&e.setPointerCapture(r.pointerId)))});let r=e=>{this.touches.delete(e.pointerId),this.touches.size<2&&(this.pinch=null)};e.addEventListener(`pointercancel`,e=>{r(e),this.down=null}),e.addEventListener(`pointermove`,e=>{if(!this.active)return;if(this.touches.has(e.pointerId)&&this.touches.set(e.pointerId,{x:t(e).x,y:t(e).y}),this.pinch&&this.touches.size===2){this.orbit.r=Math.max(40,Math.min(this.maxZoom,this.pinch.r*this.pinch.d/Math.max(1,n())));return}this.pointer={x:t(e).x,y:t(e).y};let r=this.down;r&&(Math.hypot(t(e).x-r.x,t(e).y-r.y)>(r.touch?12:5)&&(r.moved=!0),r.moved)?(this.orbit.theta-=(t(e).x-r.lx)*.008,this.orbit.phi=Math.max(.18,Math.min(Math.PI-.18,this.orbit.phi-(t(e).y-r.ly)*.008)),r.lx=t(e).x,r.ly=t(e).y,this.ghost.visible=this.ghostMirror.visible=this.hoverBox.visible=!1):this.updateHover(t(e).x,t(e).y)}),e.addEventListener(`pointerup`,e=>{if(r(e),!this.active||!this.down)return;let n=this.down;this.down=null,n.moved?this.updateHover(t(e).x,t(e).y):(this.updateHover(t(e).x,t(e).y),n.button===0?this.removeMode?this.doRemove():this.doPlace():n.button===2&&this.doRemove())}),e.addEventListener(`wheel`,e=>{this.active&&(e.preventDefault(),this.orbit.r=Math.max(40,Math.min(this.maxZoom,this.orbit.r*(1+e.deltaY*.001))))},{passive:!1})}modalOpen(){return[`hgRunsBox`,`hgBoardBox`,`hgPilotBox`,`hgCoopBox`,`hgInstallBox`,`hgShareBox`,`hgAiBox`,`hgMusicBox`,`hgDuelBox`,`hgBackupBox`].some(e=>this.$(e).style.display===`block`)}onKey(e){let t=e.key.toLowerCase();for(let e of[`hgRunsBox`,`hgBoardBox`,`hgPilotBox`,`hgCoopBox`,`hgInstallBox`,`hgShareBox`,`hgAiBox`,`hgMusicBox`,`hgDuelBox`,`hgBackupBox`])if(this.$(e).style.display===`block`){t===`escape`&&(this.$(e).style.display=`none`);return}let n=`1234567890`.indexOf(t);n>=0?this.select(Kf[n]):t===`m`?this.toggleMirror():t===`enter`?this.trySortie():t===`t`&&this.tryTest()}updateHover(e,t){let n=W.rot?{left:0,top:0,width:W.w,height:W.h}:this.canvas.getBoundingClientRect();this.ndc.set((e-n.left)/n.width*2-1,-((t-n.top)/n.height)*2+1),this.raycaster.setFromCamera(this.ndc,this.camera);let r=Am(this.raycaster.ray.origin,this.raycaster.ray.direction,this.bp.parts);if(this.hover=r,!r){this.target=null,this.ghost.visible=this.ghostMirror.visible=this.hoverBox.visible=!1;return}this.hoverBox.visible=r.cell.type!==`core`,this.hoverBox.position.set(r.cell.x*5,r.cell.y*5,r.cell.z*5);let i={x:r.cell.x+r.normal.x,y:r.cell.y+r.normal.y,z:r.cell.z+r.normal.z};this.target=i;let a=Tp(this.bp,this.selected,i.x,i.y,i.z,this.mirror,this.creative),o=a.ok?6750156:16734810;for(let e of[this.ghost,this.ghostMirror])e.children[0].material.color.setHex(o),e.children[1].material.color.setHex(o);this.ghost.position.set(i.x*5,i.y*5,i.z*5),this.ghost.visible=!0;let s=a.cells&&a.cells.length>1;this.ghostMirror.visible=!!s,s&&this.ghostMirror.position.set(-i.x*5,i.y*5,i.z*5)}doPlace(){if(!this.target)return;let e=this.target,t=Ep(this.bp,this.selected,e.x,e.y,e.z,this.mirror,this.creative);t.ok?this.setBP(t.bp):this.toast(t.reason)}doRemove(){if(!this.hover)return;let e=this.hover.cell,t=Dp(this.bp,e.x,e.y,e.z,this.mirror);t.ok?this.setBP(t.bp):this.toast(t.reason)}select(e){this.selected=e,this.refreshPalette(),this.pointer&&this.updateHover(this.pointer.x,this.pointer.y)}toggleMirror(){this.mirror=!this.mirror;let e=this.$(`hgMirror`);e.textContent=`Mirror: `+(this.mirror?`ON`:`OFF`),e.classList.toggle(`on`,this.mirror),this.pointer&&this.updateHover(this.pointer.x,this.pointer.y)}toggleRemove(){this.removeMode=!this.removeMode;let e=this.$(`hgRemove`);e.textContent=this.removeMode?`Remove: ON`:`Remove: OFF`,e.classList.toggle(`on`,this.removeMode),this.toast(this.removeMode?`Tap parts to remove them`:`Tap faces to add parts`,!0)}get creative(){return K.data.creative===!0}get maxZoom(){return this.creative?1400:280}toggleCreative(){K.setCreative(!this.creative),this.toast(this.creative?`Creative mode ON: no load limit and no build area limit (up to 300 parts). Planes over ${Wf.core.budget} load or outside the normal area go on the Creative board instead of the normal ones.`:`Creative mode OFF`,!0),this.refreshUI()}trySortie(){let e=tp(this.bp.parts,void 0,{creative:this.creative});e.ok?this.onSortie(Cp(this.bp)):this.toast(e.errors[0])}tryTest(){let e=tp(this.bp.parts,void 0,{creative:this.creative});e.ok?this.onTest&&this.onTest(Cp(this.bp)):this.toast(e.errors[0])}refreshAiTest(){let e=dh(this.bp.parts),t=K.data.planeTests[e],n=Eh.v===11&&Eh.tests[e]?{v:Eh.v,...Eh.tests[e]}:null,r=t&&t.v===11?t:n,i=r&&r.v===11?r:null,a=e=>e===`S`||e===`SS`||e===`SSS`?`grade g-top`:e===`A`||e===`B`?`grade g-good`:e===`-`?`grade`:`grade g-low`;for(let[e,t]of[[`hgGradeW`,i?i.waveGrade:`-`],[`hgGradeD`,i?i.duelGrade:`-`]])this.$(e).textContent=t,this.$(e).className=a(t);let o=this.$(`hgAiTestBtn`),s=tp(this.bp.parts,void 0,{creative:!0}).ok;if(this.testing)return;o.disabled=!s||!!i,o.textContent=i?`Tested`:`AI test`;let c=`The computer pilot flies it: waves, and duels against the sample planes. A few seconds. Once the plane has flown on the boards, its grades go on the Planes board.`,l=i?`Waves: reaches wave ${i.wave} on average · Duels: wins ${Math.round(i.share*100)}% of its duels against the 10 sample planes`:c;o.title=c,this.$(`hgAiGrades`).title=l+` (click to show or hide)`,this.$(`hgAiNote`).textContent=s?this.aiNoteOpen?l:``:`Fix the plane first (it has to be able to fly).`}async runAiTest(){if(this.testing)return;let e=this.bp.parts.map(e=>({...e}));if(!tp(e,void 0,{creative:!0}).ok)return;let t=dh(e),n=this.$(`hgAiTestBtn`);this.testing={key:t},n.disabled=!0,this.prepareTest&&this.prepareTest();try{let r=await Sh(e,{onProgress:e=>{n.textContent=`Testing ${Math.round(e*100)}%`,this.$(`hgAiNote`).textContent=`The computer pilot is flying it...`}});K.setPlaneTest(t,{v:11,wave:r.waves.wave,waveGrade:r.waves.grade,share:r.duel.share,duelGrade:r.duel.grade,at:Date.now()}),this.sendGrade(e)}finally{this.testing=null,this.refreshAiTest()}}openDuel(){this.$(`hgDuelRules`).textContent=`cannon ${Math.round(H.versus.gunMul*100)} %, missiles ${H.versus.missileDamage}`;let e=(e,t)=>{e.innerHTML=``;let n=(t,n)=>{let r=document.createElement(`option`);r.value=t,r.textContent=n,e.appendChild(r)};n(`cur`,`This plane (${this.bp.name||`Custom`})`);for(let e of K.listPlanes())n(`save:`+e.name,`Saved: ${e.name}`);bp.forEach((e,t)=>n(`preset:`+t,`Sample: ${e.name}`)),e.value=t};e(this.$(`hgDuelA`),`cur`),e(this.$(`hgDuelB`),`preset:0`),this.$(`hgDuelOut`).innerHTML=``,this.$(`hgDuelBox`).style.display=`block`}async duelPick(e,t){let n=this.$(t).value.trim();if(n){let e=n,t=(n.match(/#p=([A-Za-z]{6})\b/)||[])[1]||(/^[A-Za-z]{6}$/.test(n)?n:null);if(t&&!/SKY1\./.test(n)){let n=await J.getPlane(t.toUpperCase());if(n.error)return{error:`No plane with the code ${t.toUpperCase()}`};e=n.data}let r=Lp(e);return r.ok?{name:r.bp.name,parts:r.bp.parts}:{error:r.reason}}let r=this.$(e).value;if(r===`cur`)return{name:this.bp.name||`This plane`,parts:this.bp.parts};if(r.startsWith(`save:`)){let e=K.listPlanes().find(e=>e.name===r.slice(5));return e?{name:e.name,parts:e.bp.parts}:{error:`That saved plane is gone`}}let i=bp[Number(r.slice(7))];return{name:i.name,parts:i.parts}}async runDuel(e=20){if(this.dueling)return;let t=this.$(`hgDuelOut`),n=await this.duelPick(`hgDuelA`,`hgDuelCodeA`),r=await this.duelPick(`hgDuelB`,`hgDuelCodeB`);if(n.error||r.error){t.textContent=n.error||r.error;return}for(let e of[n,r])if(!tp(e.parts,void 0,{creative:!0}).ok){t.textContent=`${e.name} can't fly (fix it in the hangar first)`;return}this.dueling=!0;let i=this.$(`hgDuelRun`);i.disabled=!0,this.prepareTest&&this.prepareTest();try{let a=xh(777),o=e=>_m(ep(e)),s=await wh(new In,o(n.parts),o(r.parts),e,a,Ch(a),t=>{i.textContent=`Fighting ${t}/${e}`}),c=t=>Math.round(t/e*100);t.innerHTML=`<div id="hgDuelBar"><i style="width:${c(s.wins)}%;background:var(--accent)"></i><i style="width:${c(s.draws)}%;background:#6b7a8c"></i><i style="width:${c(s.losses)}%;background:#ffb35a"></i></div><b style="color:var(--accent)">A ${Hh(n.name)}</b>: ${s.wins} win${s.wins===1?``:`s`} · ${s.draws} draw${s.draws===1?``:`s`} · <b style="color:#ffb35a">B ${Hh(r.name)}</b>: ${s.losses} win${s.losses===1?``:`s`}<br>`+(s.wins===s.losses?`Even.`:`${s.wins>s.losses?Hh(n.name):Hh(r.name)} is the better design here (${Math.round(Math.max(s.share,1-s.share)*100)}%, a draw counting half).`)}finally{this.dueling=!1,i.disabled=!1,i.textContent=`Fight`}}setGrid(e){this.grid&&(this.scene.remove(this.grid),this.grid.geometry?.dispose?.(),this.grid.material?.dispose?.()),this.grid=new ho(130,26,e?8755115:3820128,e?12109008:2042424),this.grid.position.y=-17.5,this.scene.add(this.grid)}systemLight(){let e=typeof matchMedia==`function`?matchMedia(`(prefers-color-scheme: light)`):null;if(e&&!this.themeMq){this.themeMq=e;let t=()=>{K.data.theme||this.applyTheme()};e.addEventListener?e.addEventListener(`change`,t):e.addListener&&e.addListener(t)}return!!(e&&e.matches)}isLight(){return K.data.theme?K.data.theme===`light`:this.systemLight()}applyTheme(){let e=this.isLight();this.$(`hangar`).classList.toggle(`light`,e);let t=this.$(`app`);t&&t.classList.toggle(`light`,e),this.scene.background=new z(e?14542316:1186340),this.setGrid(e),this.hoverBox.material.color=new z(e?1911608:16777215);let n=this.$(`hgTheme`);n.textContent=e?`☀️`:`🌙`,n.title=(e?`Light theme. Click for dark`:`Dark theme. Click for light`)+(K.data.theme?``:` (now following your system)`)}toggleTheme(){K.data.theme=this.isLight()?`dark`:`light`,K.write(),this.applyTheme()}refreshSound(){let e=this.$(`hgSound`),t=Um.on();e.textContent=t?`🔊`:`🔇`,e.title=t?`Sound effects on. Click to mute`:`Sound effects muted. Click to turn on`}wireMusic(){this.$(`hgMusicBtn`).onclick=()=>Lh.toggle(),Lh.onChange(()=>this.renderMusic())}musicNote(e){this.toast(e,!1,4e3)}renderMusic(){this.$(`hgMusicBtn`).classList.toggle(`on`,Lh.playing()),this.$(`hgMusicBtn`).title=Lh.playing()?`Music on. Click to pause`:`Music off. Click to play`}shareBase(){return typeof location<`u`?location.origin+location.pathname:``}async openShare(){this.$(`hgShareText`).value=Bp(this.bp,this.shareBase()),this.$(`hgShareCode`).textContent=`......`,this.$(`hgShareIn`).value=``,this.shareMsg(``),this.$(`hgShareBox`).style.display=`block`;let e=await J.sharePlane(Pp(this.bp));e.code?(this.$(`hgShareCode`).textContent=e.code,this.$(`hgShareText`).value=`${this.shareBase()}#p=${e.code}`):(this.$(`hgShareCode`).textContent=`-`,this.shareMsg(`No short code right now (offline). The link below still works.`))}shareMsg(e,t=!1,n=`hgShareMsg`){let r=this.$(n);r.textContent=e,r.className=t?`bad`:``}copyShare(e=`link`){let t=this.$(`hgShareCode`).textContent,n=e===`code`&&/^[A-Z]{6}$/.test(t)?t:this.$(`hgShareText`).value,r=typeof navigator<`u`&&navigator.clipboard,i=()=>{let e=this.$(`hgShareText`);e.focus&&(e.focus(),e.select()),this.shareMsg(`Select the link and copy it (Cmd+C / Ctrl+C)`)};r&&r.writeText?r.writeText(n).then(()=>this.shareMsg(`${n.length===6?`Code`:`Link`} copied. Send it to a friend.`),i):i()}openAi(){this.$(`hgAiIn`).value=``,this.shareMsg(``,!1,`hgAiMsg`),this.$(`hgAiBox`).style.display=`block`}copyAiPrompt(){let e=Up(),t=typeof navigator<`u`&&navigator.clipboard,n=()=>{let t=this.$(`hgAiIn`);t.value=e,t.focus&&(t.focus(),t.select()),this.shareMsg(`Copy the selected prompt (Cmd+C / Ctrl+C). Paste the AI's answer over it later.`,!1,`hgAiMsg`)};t&&t.writeText?t.writeText(e).then(()=>this.shareMsg(`AI prompt copied. Paste it into a chat AI and describe your plane at the end.`,!1,`hgAiMsg`),n):n()}async loadShared(e,t=`hgShareMsg`){let n=(e,n=!1)=>this.shareMsg(e,n,t),r=String(e||``),i=(r.match(/#p=([A-Za-z]{6})\b/)||[])[1]||(/^\s*[A-Za-z]{6}\s*$/.test(r)?r.trim():null);if(i&&!/SKY1\./.test(r)){n(`Looking up the code...`);let t=await J.getPlane(i.toUpperCase());if(t.error)return n(t.error===`no plane with that code`?`No plane with that code (it may be an old one).`:`Could not look it up (${t.error}).`,!0),!1;e=t.data}let a=Lp(e);if(!a.ok)return n(a.reason,!0),!1;this.setBP(a.bp);let o=tp(a.bp.parts,void 0,{creative:this.creative}),s=o.ok?``:!this.creative&&tp(a.bp.parts,void 0,{creative:!0}).ok?` It is a Creative plane: turn on Creative mode to fly it (Creative board).`:` It needs fixing first: ${o.errors[0]}`;return n(`Loaded: ${a.bp.name}.${s} Save it with Save as... to keep it.`),this.toast(`Loaded shared plane: ${a.bp.name}.${s} Save as... keeps it.`,!0),!0}openRuns(){this.$(`hgRunsText`).value=K.statsText(H.build),this.$(`hgRunsText`).style.display=`none`,this.$(`hgRunsView`).innerHTML=Wh(K.statsData()),this.$(`hgRunsBox`).style.display=`block`,this.copyRuns()}copyRuns(){let e=this.$(`hgRunsText`).value,t=typeof navigator<`u`&&navigator.clipboard;t&&t.writeText?t.writeText(e).then(()=>this.toast(`Stats copied. Paste them anywhere.`,!0),()=>this.selectRuns()):this.selectRuns()}selectRuns(){let e=this.$(`hgRunsText`);e.style.display=`block`,e.focus&&(e.focus(),e.select()),this.toast(`Select all and copy (Cmd+C / Ctrl+C)`,!0)}refreshMapSel(){let e=this.$(`hgMapSel`);if(this.mapChoice||=`today`,!this.mapTodayOpt){let t=(t,n)=>{let r=document.createElement(`option`);return r.value=t,r.textContent=n,e.appendChild(r),r};this.mapTodayOpt=t(`today`,``),t(`random`,`Random map`);for(let e of Kl)t(e,`${Hl[e].name} (random weather)`)}this.mapTodayOpt.textContent=`Today: ${Nd(Ad(Sd()))}`,e.value=this.mapChoice;let t=this.$(`hgMapNote`),n=this.mapChoice===`today`;t.textContent=n?`ranked`:`just for fun, not ranked`,t.className=n?`ranked`:`fun`}selectedMap(){let e=this.mapChoice||`today`;return e===`today`?Ad(Sd()):jd(e===`random`?null:e)}refreshBoardCard(){let e=J.enabled();if(this.$(`hgBoardCard`).style.display=e?`block`:`none`,!e)return;let t=J.me(),n=this.ranks||{},r=e=>e&&e.rank?`<b>#${e.rank}</b> of ${e.total}`:`-`,i=n.next?`<br><span class="rsNext">${n.next.gap.toLocaleString(`en-US`)} more to pass <b>${Hh(n.next.callsign)} #${n.next.id}</b></span>`:``,a=t&&t.locked&&(n.daily||n.all)?`<br>Today's map: ${r(n.daily)} · All time: ${r(n.all)}`+i:``;this.$(`hgBoardMe`).innerHTML=t?`You are <b>${Hh(t.callsign)} #${t.id}</b>`+a+(t.locked?``:`<br><span style="color:var(--dim)">Callsign not locked in yet: open the leaderboard to change or lock it. Only locked-in pilots are listed.</span>`):`Survive 30 s in a run on today's map to join the board.`}async refreshRanks(){let e=J.me();if(!J.enabled()||!e)return;let[t,n]=await Promise.all([J.top(`daily`),J.top(`all`)]),r=e=>e&&!e.error&&e.me?{rank:e.me.rank,total:e.total}:null;this.ranks={daily:r(t),all:r(n),next:Jh(n)},this.refreshBoardCard()}async openBoard(e=this.boardTab||`daily`){this.boardTab=e,this.$(`hgBoardBox`).style.display=`block`,this.$(`hgBoardDaily`).classList.toggle(`on`,e===`daily`),this.$(`hgBoardAll`).classList.toggle(`on`,e===`all`);for(let[t,n]of[[`hgBoardWeek`,`week`],[`hgBoardMonth`,`month`],[`hgBoardYear`,`year`]])this.$(t).classList.toggle(`on`,e===n);this.$(`hgBoardPvp`).classList.toggle(`on`,e===`pvp`),this.$(`hgBoardLadder`).classList.toggle(`on`,e===`ladder`),this.$(`hgBoardCreative`).classList.toggle(`on`,e===`creative`),this.$(`hgBoardPlane`).classList.toggle(`on`,e===`plane`),this.$(`hgBoardDesigns`).classList.toggle(`on`,e===`designs`);let t=this.$(`hgBoardPlaneSel`);if(!t.children.length)for(let e of bp.map(e=>e.name).concat(`Custom`)){let n=document.createElement(`option`);n.value=e,n.textContent=e===`Custom`?`Planes of their own (Custom)`:e,t.appendChild(n)}this.boardPlane||=bp.some(e=>e.name===this.bp.name)?this.bp.name:`Custom`,t.value=this.boardPlane,this.$(`hgBoardPlaneRow`).style.display=e===`plane`?`block`:`none`,this.$(`hgBoardView`).innerHTML=`<div class="rsEmpty">Loading...</div>`,this.refreshLockButtons();let n=await J.top(e,this.boardPlane);n&&!n.error&&n.me&&(this.ranks=this.ranks||{},this.ranks[e]={rank:n.me.rank,total:n.total});let r=J.me();return r&&n&&n.me&&n.me.callsign&&K.setLeaderboard({...r,callsign:n.me.callsign,locked:n.me.locked===1}),this.refreshLockButtons(),this.$(`hgBoardView`).innerHTML=fg(n,r?r.id:null),this.designList=n&&!n.error&&n.board===`designs`?cg(n):null,this.refreshBoardCard(),n}copyDesign(e){let t=this.designList&&this.designList[e];if(!t)return!1;let n=Lp(zp(t.parts,t.sample||`${Yh(t)}'s plane`));return n.ok?(this.$(`hgBoardBox`).style.display=`none`,this.setBP(n.bp),this.toast(`Copied ${n.bp.name}. Save as... keeps it.`,!0),!0):(this.toast(`That plane could not be loaded.`,!0),!1)}sendGrade(e){e=e.map(e=>Array.isArray(e)?{type:e[0],x:e[1],y:e[2],z:e[3]}:e);let t=dh(e),n=K.data.planeTests[t];return!n||n.v!==11||Eh.tests[t]?null:J.gradePlane({parts:Rp(e),v:11,wave:n.wave,share:n.share}).catch(()=>null)}async copyFlown(e,t,n,r=null,i=``){r&&(r.disabled=!0,r.textContent=`...`);let a=await J.flownPlane(e,t,i);if(a.error||typeof a.parts!=`string`)return r&&(r.disabled=!1,r.textContent=`Copy`),this.toast(a.error===`offline`?`Leaderboard offline: could not copy the plane.`:`That plane is not on file any more.`,!0),!1;let o=Lp(zp(a.parts,`${n}'s plane`));return o.ok?(this.$(`hgBoardBox`).style.display=`none`,this.setBP(o.bp),this.toast(`Copied ${o.bp.name}. Save as... keeps it.`,!0),!0):(r&&(r.disabled=!1,r.textContent=`Copy`),this.toast(`That plane could not be loaded.`,!0),!1)}openBackup(){this.$(`hgBoardBox`).style.display=`none`,this.$(`hgBackupBox`).style.display=`block`,this.$(`hgBackupIn`).value=``,this.backupArmed=null,this.$(`hgBackupRestore`).classList.remove(`armed`),this.$(`hgBackupRestore`).textContent=`Restore`,this.backupMsg(``),this.showBackup()}showBackup(){let e=J.me();this.$(`hgBackupWho`).textContent=e?`This browser's pilot: ${e.callsign} #${e.id}`:`This browser has no pilot yet (fly a run on today's map, or restore one below).`,this.$(`hgBackupCode`).value=e?qh(e):``,this.$(`hgBackupCopy`).disabled=!e}backupMsg(e,t=!1){let n=this.$(`hgBackupMsg`);n.textContent=e,n.className=t?`bad`:``}copyBackup(){let e=this.$(`hgBackupCode`),t=e.value;if(!t)return;let n=typeof navigator<`u`&&navigator.clipboard,r=()=>{e.focus&&(e.focus(),e.select()),this.backupMsg(`Select the code and copy it (Cmd+C / Ctrl+C)`)};n&&n.writeText?n.writeText(t).then(()=>this.backupMsg(`Copied. Keep it somewhere safe and private.`),r):r()}async restoreBackup(e){let t=String(e||``).match(/SKYP-(\d{1,9})-([0-9a-f]{48})/i);if(!t)return this.backupMsg(`That is not a backup code (it starts with SKYP-).`,!0),!1;let n=Number(t[1]),r=t[2].toLowerCase(),i=J.me();if(i&&i.id===n&&i.token===r)return this.backupMsg(`That is already this browser's pilot.`),!1;this.backupMsg(`Checking the code...`);let a=await J.whoami(n,r);return a.error?(this.backupMsg(a.status===401?`That code does not match any pilot (check you copied all of it).`:`Could not check it now (${a.error}). Try again later.`,!0),!1):i&&this.backupArmed!==n?(this.backupArmed=n,this.$(`hgBackupRestore`).classList.add(`armed`),this.$(`hgBackupRestore`).textContent=`Replace?`,this.backupMsg(`This replaces this browser's pilot ${i.callsign} #${i.id} with ${a.callsign} #${a.id}. Copy the code above first if you want to keep ${i.callsign}. Press Replace? to go ahead.`,!0),!1):(K.setLeaderboard({id:a.id,token:r,callsign:a.callsign,locked:a.locked===1}),this.backupArmed=null,this.$(`hgBackupRestore`).classList.remove(`armed`),this.$(`hgBackupRestore`).textContent=`Restore`,this.$(`hgBackupIn`).value=``,this.ranks={},this.showBackup(),this.refreshBoardCard(),this.refreshRanks&&this.refreshRanks(),this.backupMsg(`Welcome back, ${a.callsign} #${a.id}.`),this.toast(`Pilot restored: ${a.callsign} #${a.id}`,!0),!0)}async rerollCallsign(){let e=await J.reroll();return e.error?(this.toast(pg(e.error)),this.refreshLockButtons(),e):(this.toast(`You are now ${e.callsign}`,!0),await this.openBoard(),e)}async maybeAskCallsign(){if(!J.enabled()||this.askedCallsign)return!1;let e=J.me();if(e&&e.locked)return!1;this.askedCallsign=!0;let t=await J.ensureId();return!t||t.locked?!1:(this.showPilot(),this.$(`hgPilotBox`).style.display=`block`,!0)}showPilot(){let e=J.me();e&&(this.$(`hgPilotName`).innerHTML=`${Hh(e.callsign)} <span>#${e.id}</span>`);let t=this.$(`hgPilotLock`);t.textContent=`Lock it in`,t.classList.remove(`armed`),this.lockArmedAt=0}async pilotReroll(){let e=await J.reroll();return e.error&&this.toast(pg(e.error)),this.showPilot(),e}async lockCallsign(e=Date.now(),t=`hgBoardLock`){let n=this.$(t);if(!this.lockArmedAt||e-this.lockArmedAt>5e3)return this.lockArmedAt=e,n.textContent=`Click again to lock it forever`,n.classList.add(`armed`),null;this.lockArmedAt=0;let r=await J.lock();return r.error?(this.toast(pg(r.error)),this.refreshLockButtons(),r):(this.toast(`${r.callsign} is yours for good`,!0),t===`hgPilotLock`?(this.$(`hgPilotBox`).style.display=`none`,this.refreshBoardCard()):await this.openBoard(),r)}refreshLockButtons(){let e=J.me(),t=!!e&&!e.locked;this.$(`hgBoardReroll`).style.display=t?``:`none`;let n=this.$(`hgBoardLock`);n.style.display=t?``:`none`,n.textContent=`Lock in callsign`,n.classList.remove(`armed`),this.lockArmedAt=0,this.refreshBoardCard()}randomSample(){this.setBP(Sp(this.bp.name,e=>!Rh(e))),this.toast(`Loaded: ${this.bp.name}. Modify it or press SORTIE (PLAY).`,!0)}$(e){return document.getElementById(e)}buildDom(){let e=this.$(`hgPresetSel`),t=document.createElement(`option`);t.value=``,t.textContent=`Samples (${bp.length}) ▾`,e.appendChild(t);let n=()=>{for(;e.options.length>1;)e.remove(1);bp.forEach((t,n)=>{let r=document.createElement(`option`);r.value=String(n),r.textContent=Rh(t)?`\ud83d\udd12 ${t.name} (${zh(t)?Bh(zh(t)):`ace`})`:t.name,e.appendChild(r)})};n(),c({days:n}),e.onchange=()=>{let t=Number(e.value);e.value=``;let r=bp[t];r&&(Rh(r)?zh(r)?this.toast(`${r.name} opens after ${Bh(zh(r))}. Finish a maths set to make a day count!`,!1):o(`plane`).then(e=>{e?(K.data.aces.push(r.name),K.write(),n(),this.setBP(Cp(r)),this.toast(`Ace plane unlocked: ${r.name}!`,!0)):this.toast(`${r.name} stays locked. Try again another time!`,!1)}):(this.setBP(Cp(r)),this.toast(`Loaded: ${r.name}`,!0)))},this.$(`hgMirror`).onclick=()=>this.toggleMirror(),this.$(`hgClear`).onclick=()=>this.setBP(Op()),this.$(`hgSortie`).onclick=()=>this.trySortie(),this.$(`hgTest`).onclick=()=>this.tryTest(),this.$(`hgRunsBtn`).onclick=()=>this.openRuns(),this.$(`hgShareBtn`).onclick=()=>this.openShare(),this.$(`hgShareCopy`).onclick=()=>this.copyShare(`link`),this.$(`hgShareCopyCode`).onclick=()=>this.copyShare(`code`),this.$(`hgShareIn`).onkeydown=e=>{e.key===`Enter`&&this.loadShared(this.$(`hgShareIn`).value)},this.$(`hgShareLoad`).onclick=()=>this.loadShared(this.$(`hgShareIn`).value),this.$(`hgShareClose`).onclick=()=>{this.$(`hgShareBox`).style.display=`none`},this.$(`hgAiBtn`).onclick=()=>this.openAi(),this.$(`hgAiPrompt`).onclick=()=>this.copyAiPrompt(),this.$(`hgAiLoad`).onclick=()=>this.loadShared(this.$(`hgAiIn`).value,`hgAiMsg`),this.$(`hgAiClose`).onclick=()=>{this.$(`hgAiBox`).style.display=`none`},this.$(`hgRemove`).onclick=()=>this.toggleRemove(),this.$(`hgCreative`).onclick=()=>this.toggleCreative(),this.$(`hgAiTestBtn`).onclick=()=>this.runAiTest(),this.$(`hgDuelBtn`).onclick=()=>this.openDuel(),this.$(`hgDuelRun`).onclick=()=>this.runDuel(),this.$(`hgDuelClose`).onclick=()=>{this.$(`hgDuelBox`).style.display=`none`},this.$(`hgBoardBtn`).onclick=()=>this.openBoard(),this.$(`hgBoardView`).onclick=e=>{let t=e.target&&e.target.closest?e.target.closest(`.rsCopy`):null;t&&t.dataset.i!==void 0?this.copyDesign(Number(t.dataset.i)):t&&this.copyFlown(Number(t.dataset.id),t.dataset.day||``,t.dataset.who||`Pilot`,t,t.dataset.plane||``)},this.$(`hgAiGrades`).onclick=()=>{this.aiNoteOpen=!this.aiNoteOpen,this.refreshAiTest()},this.$(`hgMapSel`).onchange=()=>{this.mapChoice=this.$(`hgMapSel`).value,this.refreshMapSel()},this.$(`hgBoardClose`).onclick=()=>{this.$(`hgBoardBox`).style.display=`none`},this.$(`hgBoardDaily`).onclick=()=>this.openBoard(`daily`),this.$(`hgBoardPvp`).onclick=()=>this.openBoard(`pvp`),this.$(`hgBoardLadder`).onclick=()=>this.openBoard(`ladder`),this.$(`hgBoardCreative`).onclick=()=>this.openBoard(`creative`),this.$(`hgBoardWeek`).onclick=()=>this.openBoard(`week`),this.$(`hgBoardMonth`).onclick=()=>this.openBoard(`month`),this.$(`hgBoardYear`).onclick=()=>this.openBoard(`year`),this.$(`hgBoardAll`).onclick=()=>this.openBoard(`all`),this.$(`hgBoardPlane`).onclick=()=>this.openBoard(`plane`),this.$(`hgBoardDesigns`).onclick=()=>this.openBoard(`designs`),this.$(`hgBoardPlaneSel`).onchange=()=>{this.boardPlane=this.$(`hgBoardPlaneSel`).value,this.openBoard(`plane`)},this.$(`hgBoardReroll`).onclick=()=>this.rerollCallsign(),this.$(`hgBoardLock`).onclick=()=>this.lockCallsign(),this.$(`hgBoardBackup`).onclick=()=>this.openBackup(),this.refreshSound(),this.$(`hgSound`).onclick=()=>{Um.unlock(),Um.toggle(),this.refreshSound()},this.wireMusic();let r=()=>{let e=Im.setting();this.$(`hgGfx`).textContent=`Graphics: ${e===`auto`?`Auto`:e===`high`?`High`:`Low`}`,this.$(`hgGfx`).title=`Graphics: ${Im.label()}. Auto uses High unless this device measured too slow. Click to switch`};r(),this.$(`hgGfx`).onclick=()=>{Im.cycle(),r()},this.$(`hgTheme`).onclick=()=>this.toggleTheme(),this.applyTheme(),Im.onChange(r),this.$(`hgBackupCopy`).onclick=()=>this.copyBackup(),this.$(`hgBackupRestore`).onclick=()=>this.restoreBackup(this.$(`hgBackupIn`).value),this.$(`hgBackupIn`).onkeydown=e=>{e.key===`Enter`&&this.restoreBackup(this.$(`hgBackupIn`).value)},this.$(`hgBackupClose`).onclick=()=>{this.$(`hgBackupBox`).style.display=`none`},this.$(`hgPilotLock`).onclick=()=>this.lockCallsign(Date.now(),`hgPilotLock`),this.$(`hgPilotReroll`).onclick=()=>this.pilotReroll(),this.$(`hgPilotLater`).onclick=()=>{this.$(`hgPilotBox`).style.display=`none`},this.$(`hgRunsCopy`).onclick=()=>this.copyRuns(),this.$(`hgRunsClose`).onclick=()=>{this.$(`hgRunsBox`).style.display=`none`},this.$(`hgRandom`).onclick=()=>this.randomSample(),this.$(`hgTraining`).onclick=()=>{this.onTraining&&this.onTraining()},this.$(`hgSaveMine`).onclick=()=>{let e=this.bp.name&&this.bp.name!==`Custom`?this.bp.name:`My Plane`,t=typeof prompt==`function`?prompt(`Name this plane:`,e):e;if(t===null)return;let n=K.savePlane(this.bp,t);n.ok?(this.bp={...this.bp,name:String(t).trim().slice(0,32)},this.save(),this.refreshMine(this.bp.name),this.refreshUI(),this.toast(n.replaced?`Updated: ${this.bp.name}`:`Saved: ${this.bp.name}`,!0)):this.toast(n.reason)},this.$(`hgLoadMine`).onclick=()=>{let e=this.$(`hgMineSel`).value,t=K.listPlanes().find(t=>t.name===e);t?(this.setBP(t.bp),this.toast(`Loaded: ${t.name}`,!0)):this.toast(`No saved plane selected.`)},this.$(`hgDelMine`).onclick=()=>{let e=this.$(`hgMineSel`).value;e?(typeof confirm!=`function`||confirm(`Delete "${e}"?`))&&(K.deletePlane(e),this.refreshMine(),this.toast(`Deleted: ${e}`,!0)):this.toast(`No saved plane selected.`)},K.onStatus=()=>this.refreshSaveWhere(),this.refreshMine(),this.refreshSaveWhere();let i=this.$(`hgParts`);this.partEls={},Kf.forEach((e,t)=>{let n=Wf[e],r=document.createElement(`div`);r.className=`hgPart`,r.innerHTML=`<span class="hgKey">${n.key||(t+1)%10}</span>
        <span class="hgSwatch" style="background:${Vh(n.color)}"></span>
        <span class="hgPName">${n.name}</span><span class="hgCost">${n.load}<i> load</i></span>`,r.onclick=()=>this.select(e),i.appendChild(r),this.partEls[e]=r}),this.statKeys=[[`weight`,`WEIGHT`],[`twr`,`THRUST / WEIGHT`],[`wl`,`WING LOADING`],[`speed`,`TOP SPEED`],[`turn`,`TURN`],[`roll`,`ROLL`],[`accel`,`ACCELERATION`],[`ceil`,`CEILING`],[`hull`,`HULL`],[`guns`,`CANNONS`],[`xw`,`RAILGUN / BLADES`],[`msl`,`MISSILES`],[`size`,`HITBOX`],[`bal`,`BALANCE`],[`best`,`YOUR BEST`]];let a=this.$(`hgStatRows`);this.statEls={},this.statRows={};for(let[e,t]of this.statKeys){let n=document.createElement(`div`);n.className=`hgRow`,n.innerHTML=`<span>${t}</span><b></b>`,a.appendChild(n),this.statEls[e]=n.querySelector(`b`),this.statRows[e]=n}let s=this.$(`hgStats`),l=!1,u=()=>{l=!1;let e=s.scrollHeight-s.clientHeight-s.scrollTop>6;s.classList&&s.classList.contains(`more`)!==e&&s.classList.toggle(`more`,e)};if(this.statsMore=()=>{l||(typeof requestAnimationFrame==`function`?(l=!0,requestAnimationFrame(u)):u())},s.addEventListener&&s.addEventListener(`scroll`,this.statsMore,{passive:!0}),typeof window<`u`&&window.addEventListener&&window.addEventListener(`resize`,this.statsMore),typeof ResizeObserver<`u`){let e=new ResizeObserver(this.statsMore);e.observe(s);for(let t of s.children)e.observe(t)}}refreshPalette(){for(let[e,t]of Object.entries(this.partEls))t.classList.toggle(`sel`,e===this.selected);let e=Wf[this.selected],t=[e.area?`+${e.area} wing area`:``,e.thrust?`${e.thrust} thrust`:``,e.gun?`+1 gun`:``,e.missiles?`+${e.missiles} missiles`:``].filter(Boolean).map(e=>`<span style="white-space:nowrap">${e}</span>`).join(` · `);this.$(`hgPartInfo`).innerHTML=`<b>${e.name}</b><br>${e.desc}<br>
       <span style="opacity:.85">Load ${e.load} · Weight ${e.mass} · Hull ${e.hp}${t?` · `+t:``}</span>`}refreshUI(){this.refreshPalette();let e=ep(this.bp.parts),t=tp(this.bp.parts,e,{creative:this.creative}),n=e.engines.length&&e.wings>0&&isFinite(e.wingLoading)?_m(e):null,r=e.budget?e.load/e.budget:0,i=this.$(`hgLoadFill`),a=this.$(`hgCreative`);a.textContent=this.creative?`Creative mode: ON`:`Creative mode: OFF`,a.classList.toggle(`on`,this.creative),this.creative?(this.$(`hgLoad`).innerHTML=e.load<=e.budget?`${e.load} <span class="up">(ranked)</span>`:`${e.load} <span class="down">(Creative board)</span>`,i.style.width=Math.min(100,r*100)+`%`,i.style.background=r>1?`#c77dff`:`var(--accent)`):(this.$(`hgLoad`).textContent=`${e.load} / ${e.budget}`,i.style.width=Math.min(100,r*100)+`%`,i.style.background=r>1?`var(--warn)`:r>.9?`#ffd84d`:`var(--accent)`);let o=e=>{if(e==null)return`<span class="bad">-</span>`;let t=Math.round(e*100);return`<span class="${t>102?`up`:t<98?`down`:``}">${t}%</span>`},s=this.statEls;s.weight.textContent=e.mass,s.twr.innerHTML=e.engines.length?e.twr.toFixed(2):`<span class="bad">no engine</span>`,s.wl.innerHTML=isFinite(e.wingLoading)?e.wingLoading.toFixed(1):`<span class="bad">no wings</span>`,s.speed.innerHTML=n?`${Math.round(n.speedMax)} &nbsp;${o(n.mul.speed)}`:o(null),s.turn.innerHTML=o(n?n.mul.turn:null),s.roll.innerHTML=o(n?n.mul.roll:null),s.accel.innerHTML=o(n?n.mul.accel:null),s.ceil.innerHTML=n&&n.ceiling?`${n.ceiling} m &nbsp;${o(n.ceiling/H.atmosphere.stockCeiling)}`:o(null),s.hull.textContent=e.hp,s.guns.innerHTML=e.cannons.length?`×${e.cannons.length} <span style="opacity:.7">(firepower ×${(e.cannons.length**.7).toFixed(2)})</span>`:e.rails.length||e.blades.length||e.pylons?`<span style="opacity:.6">none</span>`:`<span class="bad">none</span>`,s.xw.textContent=`${e.rails.length} / ${e.blades.length}`,this.statRows.xw.style.display=e.rails.length||e.blades.length?``:`none`,s.msl.textContent=n?`${n.missileStart} / ${n.missileMax}`+(e.pylons?` (+1 / ${(H.missile.reloadPerPylon/e.pylons).toFixed(1)} s)`:``):`-`,s.size.textContent=n?n.radius.toFixed(1):`-`;let c=`<span class="up">Balanced</span>`;t.warnings.some(e=>e.startsWith(`Tail`))?c=`<span class="down">Tail-heavy</span>`:t.warnings.some(e=>e.startsWith(`Nose`))&&(c=`<span class="down">Nose-heavy</span>`),t.warnings.some(e=>e.startsWith(`Lopsided`))&&(c+=` <span class="down">· Lopsided</span>`),s.bal.innerHTML=c;let l=K.planeRecord(this.bp.name);s.best.innerHTML=l?`wave ${l.bestWave} · ${l.bestScore} <span style="opacity:.6">(${l.runs} run${l.runs>1?`s`:``})</span>`:`<span style="opacity:.6">not flown yet</span>`,this.$(`hgIssues`).innerHTML=t.errors.map(e=>`<div class="err">✕ ${e}</div>`).join(``)+t.warnings.map(e=>`<div class="warn">⚠ ${e}</div>`).join(``),this.$(`hgSortie`).disabled=!t.ok,this.refreshAiTest()}refreshMine(e=null){let t=this.$(`hgMineSel`),n=K.listPlanes();if(t.innerHTML=``,!n.length){let e=document.createElement(`option`);e.value=``,e.textContent=`(none saved yet)`,t.appendChild(e)}for(let e of n){let n=document.createElement(`option`);n.value=e.name,n.textContent=e.name,t.appendChild(n)}e&&(t.value=e)}refreshSaveWhere(){let e=typeof location<`u`?location.hostname:``,t=e===`localhost`||e===`127.0.0.1`||e===``;this.$(`hgSaveWhere`).innerHTML=K.where===`file`?`&#128190; Saving to <b>save.txt</b> in the game folder`:t?`&#9888;&#65039; Saving in this browser only (no local server; run start.command to save to save.txt)`:`&#128190; Progress is saved in this browser`}toast(e,t=!1,n=1600){let r=this.$(`hgToast`);r.textContent=e,r.style.background=t?`rgba(102,255,204,.9)`:`rgba(255,106,90,.9)`,r.style.color=t?`#06221a`:`#fff`,r.style.opacity=`1`,clearTimeout(this._toastT),this._toastT=setTimeout(()=>{r.style.opacity=`0`},n)}},hg=new L(0,0,-1),gg=new L,_g=new L,vg=class{constructor(e){this.scene=e,this.t=0,this.mesh=null,this.pos=new L,this.dir=new L(0,0,-1),this.speed=0,this.gunCd=0,this.target=null}get active(){return this.t>0}get alive(){return this.t>0}get name(){return`WINGMAN`}build(){if(this.mesh)return;let{group:e}=km(rp.parts),t=new z(6750156);e.traverse&&e.traverse(e=>{e.isMesh&&e.material&&e.material.color&&(e.material=e.material.clone(),e.material.color.lerp(t,.45))}),e.scale.setScalar(.9),this.mesh=e}spawn(e,t=H.power.wingmanTime){this.build();let n=H.power.wingman;this.t=t;let r=e.forward(),i=e.right();this.dir.copy(r),this.pos.copy(e.pos).addScaledVector(i,n.slot[0]).addScaledVector(r,-n.slot[1]-120),this.speed=Math.max(n.minSpeed,e.speed),this.gunCd=.5,this.mesh.parent||this.scene.add(this.mesh),this.mesh.visible=!0}update(e,t,n,r){if(this.t<=0)return;if(this.t-=e,this.t<=0||!t.alive){this.clear();return}let i=H.power.wingman,a=t.forward(),o=t.right(),s=null,c=i.range*i.range;for(let e of n){if(!e.alive)continue;let n=e.pos.distanceToSquared(t.pos);n<c&&(c=n,s=e)}this.target=s;let l,u;if(s){let e=s.vel?_g.copy(s.vel).multiplyScalar(this.pos.distanceTo(s.pos)/H.gun.speed):_g.set(0,0,0);l=gg.copy(s.pos).add(e).sub(this.pos),u=i.fightSpeed}else{let e=_g.copy(t.pos).addScaledVector(o,i.slot[0]).addScaledVector(a,-i.slot[1]);l=gg.copy(e).addScaledVector(a,80).sub(this.pos);let n=e.distanceTo(this.pos);u=t.speed+Math.min(90,n*.6)*(l.dot(this.dir)>0?1:-.5)}this.speed+=(Math.max(i.minSpeed,Math.min(i.maxSpeed,u))-this.speed)*Math.min(1,2*e);let d=l.lengthSq()>1?l.normalize():this.dir,f=fu(this.pos.x,this.pos.z)+i.minAlt;this.pos.y<f&&(d.y=Math.max(d.y,.5));let p=Math.acos(Math.max(-1,Math.min(1,this.dir.dot(d))));if(p>1e-4&&this.dir.lerp(d,Math.min(1,i.turnRate*e/p)).normalize(),this.pos.addScaledVector(this.dir,this.speed*e),this.pos.y<f-40&&(this.pos.y=f-40),this.mesh.position.copy(this.pos),this.mesh.quaternion.setFromUnitVectors(hg,this.dir),this.gunCd-=e,s&&r&&this.gunCd<=0){let e=_g.copy(s.pos).sub(this.pos),t=e.length();t<i.fireRange&&e.multiplyScalar(1/t).dot(this.dir)>Math.cos(i.fireCone)&&(this.gunCd=i.cooldown,r.addAllyBullet(this.pos.clone().addScaledVector(this.dir,14),this.dir,H.gun.damage*i.damageMul))}}clear(){this.t=0,this.target=null,this.mesh&&this.mesh.parent&&this.scene.remove(this.mesh)}},yg=e=>Math.atan2(e.x,-e.z),bg=e=>Math.atan2(Math.sin(e),Math.cos(e)),xg=[{text:`Hold <b>W</b> to pull the nose up. Climb 150 higher.`,touch:`Push the <b>stick</b> (bottom left) up to pull the nose up. Climb 150 higher.`,pad:`Push the <b>left stick</b> up to pull the nose up. Climb 150 higher. (The pause menu can turn up and down around.)`,setup:e=>{e.s.y0=e.plane.pos.y},progress:e=>(e.plane.pos.y-e.s.y0)/150},{text:`Hold <b>A</b> or <b>D</b> to bank. A banked plane turns by itself. Turn 90&deg; either way.`,touch:`Push the <b>stick</b> left or right to bank. A banked plane turns by itself. Turn 90&deg; either way.`,pad:`Push the <b>left stick</b> left or right to bank. A banked plane turns by itself. Turn 90&deg; either way.`,setup:e=>{e.s.turned=0},progress:e=>Math.abs(e.s.turned)/(Math.PI/2)},{text:`Tight turn: hold <b>A</b> (or <b>D</b>) <i>and</i> <b>W</b> together to pull through it. Turn all the way around (180&deg;).`,touch:`Tight turn: push the stick <b>diagonally up and to the side</b> to bank and pull at once. Turn all the way around (180&deg;).`,pad:`Tight turn: push the left stick <b>sideways and toward climb</b> together to pull through it. Turn all the way around (180&deg;).`,setup:e=>{e.s.turned=0},progress:e=>Math.abs(e.s.turned)/Math.PI},{text:`<b>Shift</b> = throttle up, <b>Ctrl</b> = throttle down. Speed up to 260.`,touch:`Hold <b>FASTER</b> (right side) to throttle up, <b>SLOWER</b> to slow down. Speed up to 260.`,pad:`<b>RB</b> (R1) = throttle up, <b>LB</b> (L1) = throttle down. Speed up to 260.`,progress:e=>(e.plane.speed-e.plane.P.speedBase)/(260-e.plane.P.speedBase)},{touch:`A target drone is circling you. Hold <b>FIRE</b>. Aim at the <b style="color:var(--gold)">gold ring</b> in front of it (where it <i>will</i> be), not at the drone itself.`,pad:`A target drone is circling you. <b>RT</b> (R2) fires the cannon. Aim at the <b style="color:var(--gold)">gold ring</b> in front of it (where it <i>will</i> be), not at the drone itself.`,text:`A target drone is circling you. <b>Space</b> fires the cannon. Aim at the <b style="color:var(--gold)">gold ring</b> in front of it (where it <i>will</i> be), not at the drone itself.`,setup:e=>{e.s.target=e.spawnTarget(700)},progress:e=>e.s.target.alive?1-e.s.target.hp/e.s.target.maxHp:1},{text:`Missiles: point roughly at the new target until its box turns <b style="color:var(--gold)">gold</b> (locked), then press <b>F</b>.`,touch:`Missiles: point roughly at the new target until its box turns <b style="color:var(--gold)">gold</b> (locked), then tap <b>MISSILE</b>.`,pad:`Missiles: point roughly at the new target until its box turns <b style="color:var(--gold)">gold</b> (locked), then press <b>LT</b> (L2).`,setup:e=>{e.plane.missiles=Math.max(e.plane.missiles,2),e.s.target=e.spawnTarget(1100)},progress:e=>(e.plane.missiles===0&&e.weapons.missiles.length===0&&(e.plane.missiles=2),e.s.target.alive?1-e.s.target.hp/e.s.target.maxHp:1)},{text:`Power-ups: fly through the glowing crystal ahead. <b style="color:#7dff9a">Green</b> repairs (the most common); other colors give shields, rapid fire, an EMP and more.`,setup:e=>{let t=e.plane.pos.clone().addScaledVector(e.plane.forward(),500);t.y=Math.max(t.y,400),e.drops.spawn(t,`shield`),e.s.drop=e.drops.list[e.drops.list.length-1]},progress:e=>+!e.drops.list.includes(e.s.drop)},{text:`Last thing: the ground is fatal. When <b style="color:var(--warn)">PULL UP</b> flashes, climb right away. Trees only cost hull. The <b>radar</b> (bottom right) shows enemies and power-ups.`,progress:e=>e.s.time/6}],Sg=class{constructor({plane:e,waves:t,drops:n,weapons:r,scene:i,touch:a=!1,pad:o=()=>!1}){Object.assign(this,{plane:e,waves:t,drops:n,weapons:r,scene:i,touch:a,pad:o}),this.i=-1,this.s={},this.lastHeading=yg(e.forward()),this.doneT=0,this.$=e=>document.getElementById(e),this.$(`tutBox`).style.display=`block`,this.next()}spawnTarget(e){let t=this.plane.pos.clone().addScaledVector(this.plane.forward(),e);t.y=Math.max(t.y,420);let n=new _f(this.scene,`fighter`,t,1);return n.canAttack=!1,n.speed=115,this.waves.enemies.push(n),n}next(){this.i++,this.s={time:0,turned:0};let e=xg[this.i];e?(e.setup&&e.setup(this),this.render(0)):(this.doneT=3,this.render(1,`Training complete! Next: the hangar, where you build your own plane.`))}render(e,t){let n=xg.length;this.$(`tutStep`).textContent=this.i<n?`TRAINING ${this.i+1} / ${n}`:`TRAINING`;let r=this.pad();if(t!==void 0||this.shownStep!==this.i||this.shownPad!==r){let e=xg[this.i];this.$(`tutText`).innerHTML=t===void 0?r&&e.pad||this.touch&&e.touch||e.text:t,this.shownStep=this.i,this.shownPad=r}this.$(`tutFill`).style.width=Math.round(Math.max(0,Math.min(1,e))*100)+`%`}update(e){for(let t of this.waves.enemies)t.canAttack=!1,t.update(e,this.plane,this.weapons,this.waves.enemies);for(let e=this.waves.enemies.length-1;e>=0;e--)this.waves.enemies[e].alive||(this.waves.enemies[e].remove(),this.waves.enemies.splice(e,1));let t=yg(this.plane.forward());if(this.s.turned+=bg(t-this.lastHeading),this.lastHeading=t,this.s.time+=e,this.doneT>0)return this.doneT-=e,this.doneT<=0;let n=xg[this.i].progress(this);return this.render(n),n>=1&&this.next(),!1}respawn(){this.plane.reset(),this.lastHeading=yg(this.plane.forward());let e=xg[this.i];e&&e.setup&&this.i<4&&e.setup(this),this.s.turned=0}close(){this.$(`tutBox`).style.display=`none`;for(let e of this.waves.enemies)e.remove();this.waves.enemies.length=0}},Cg=[`This is the <b>hangar</b>. The plane in the middle is the one you will fly.`,`Pick a part on the left, then <b>tap</b> a face of the plane to attach it. Turn on <b>Remove</b> (top) to tap parts away. <b>Drag</b> to turn the view, <b>pinch</b> to zoom.`,`<b>Flight Data</b> (right) shows how your build flies compared to the Stock Fighter. Every part uses <b>load</b>; the Core gives you 120.`,`Not sure what to build? Load one of the <b>Sample planes</b> or tap <b>&#127922; Random</b>. When you are ready, tap <b>SORTIE (PLAY)</b>.`],wg=[`This is the <b>hangar</b>. The plane on the grid is the one you will fly.`,`Pick a part on the left (or press <b>1</b>-<b>7</b>), then <b>left-click</b> a face of the plane to attach it. <b>Right-click</b> removes a part. <b>Drag</b> to rotate the view.`,`<b>Flight Data</b> (right) shows how your build flies compared to the Stock Fighter. Every part uses <b>load</b>; the Core gives you 120.`,`Not sure what to build? Load one of the <b>Sample planes</b> or hit <b>&#127922; Random</b>. When you are ready, press <b>SORTIE (PLAY)</b>.`],Tg=class{constructor(e,t=!1){this.onDone=e,this.tips=t?Cg:wg,this.i=0,this.$=e=>document.getElementById(e),this.$(`hgTip`).style.display=`block`,this.$(`hgTipNext`).onclick=()=>this.next(),this.$(`hgTipSkip`).onclick=()=>this.finish(),this.show()}show(){this.$(`hgTipText`).innerHTML=this.tips[this.i],this.$(`hgTipCount`).textContent=`${this.i+1} / ${this.tips.length}`,this.$(`hgTipNext`).textContent=this.i===this.tips.length-1?`Got it`:`Next`}next(){this.i++,this.i>=this.tips.length?this.finish():this.show()}finish(){if(this.$(`hgTip`).style.display=`none`,this.onDone){let e=this.onDone;this.onDone=null,e()}}},Eg={fire:128,debris:220,smoke:200},Dg=new Qt,Og=new kt,kg=new L;new L;var Ag=new z,jg=Math.random,Mg=(e,t)=>e+jg()*(t-e);function Ng(e){do e.set(jg()*2-1,jg()*2-1,jg()*2-1);while(e.lengthSq()>1||e.lengthSq()<.01);return e.normalize()}var Pg=class{constructor(e){this.scene=e;let t=(t,n,r)=>{let i=new di(t,n,r);return i.count=0,i.frustumCulled=!1,i.instanceMatrix.setUsage&&i.instanceMatrix.setUsage(st),i.setColorAt&&i.setColorAt(0,Ag.setRGB(1,1,1)),e.add(i),{mesh:i,list:[],cap:r}};this.fire=t(new Yi(1,2),new Hr({color:16777215,transparent:!0,opacity:.85,depthWrite:!1}),Eg.fire),this.debris=t(new Bi(1,1,1),new la({color:16777215}),Eg.debris),this.smoke=t(new Yi(1,2),new Hr({color:16777215,transparent:!0,opacity:.32,depthWrite:!1}),Eg.smoke),this.trailT=new WeakMap}add(e,t){e.list.length>=e.cap&&e.list.shift(),e.list.push(t)}particle(e,t,n,r,i,a,o={}){return{p:e.clone(),v:t.clone(),s0:n,s1:r,life:i,t:0,rgb:a,grav:0,drag:0,spin:0,ax:null,...o}}boom(e,t=1,n=null){let r=Im.high,i=n?n.clone().multiplyScalar(.35):new L,a=new L,o=new L,s=Math.round((r?5:3)+t);for(let n=0;n<s;n++)Ng(o).multiplyScalar(Mg(0,7*t)),Ng(a).multiplyScalar(Mg(8,30)*t).add(i),this.add(this.fire,this.particle(o.add(e),a,Mg(1.5,3)*t,Mg(5,8)*t,Mg(.35,.65),[1,Mg(.55,.75),Mg(.15,.3)],{drag:1.5}));let c=Math.round((r?14:8)*Math.min(t,2.5));for(let n=0;n<c;n++){Ng(a).multiplyScalar(Mg(50,150)*Math.sqrt(t)).add(i);let n=Mg(.16,.34);this.add(this.debris,this.particle(e,a,Mg(1.4,3)*Math.min(t,2),.2,Mg(1.1,2),[n,n*.9,n*.8],{grav:150,drag:.4,spin:Mg(4,12),ax:Ng(new L)}))}if(r)for(let n=0;n<4+2*t;n++){Ng(o).multiplyScalar(Mg(0,6*t)),a.set(Mg(-6,6),Mg(10,24),Mg(-6,6)).add(i.clone().multiplyScalar(.3));let n=Mg(.16,.3);this.add(this.smoke,this.particle(o.add(e),a,Mg(2.5,4)*t,Mg(9,14)*t,Mg(1.6,2.6),[n,n,n],{drag:.6}))}}muzzle(e,t){for(let n of t){let t=new L(n.x,n.y,n.z-4).applyQuaternion(e.quat).add(e.pos);this.add(this.fire,this.particle(t,e.forward().multiplyScalar(e.speed),1.6,2.2,.13,[1,.8,.45],{flash:!0}))}}update(e,t=null){if(t){let n=Im.high?.03:.06,r=Im.high?.9:.55;for(let i of[t.missiles,t.pvpMissiles])for(let t of i){let i=(this.trailT.get(t)||0)+e;if(i<n){this.trailT.set(t,i);continue}this.trailT.set(t,0);let a=t.dir?t.pos.clone().addScaledVector(t.dir,-5):t.pos;this.add(this.smoke,this.particle(a,kg.set(Mg(-3,3),Mg(-1,4),Mg(-3,3)),1.4,5.5,r,[.82,.82,.85],{drag:2}))}}for(let t of[this.fire,this.debris,this.smoke])this.step(t,e)}step(e,t){let n=e.list,r=0;for(let e=0;e<n.length;e++){let i=n[e];i.t+=t,!(i.t>=i.life)&&(i.grav&&(i.v.y-=i.grav*t),i.drag&&i.v.multiplyScalar(Math.max(0,1-i.drag*t)),i.p.addScaledVector(i.v,t),n[r++]=i)}n.length=r;let i=e.mesh,a=e===this.fire;for(let e=0;e<r;e++){let t=n[e],r=t.t/t.life,o=a&&!t.flash?t.s1*Math.sin(Math.PI*Math.min(1,Math.sqrt(r)*.9+.05))+t.s0*(1-r):t.s0+(t.s1-t.s0)*(a?Math.sqrt(r):r);if(t.ax?Og.setFromAxisAngle(t.ax,t.spin*t.t):Og.identity(),Dg.compose(t.p,Og,kg.set(o,o,o)),i.setMatrixAt(e,Dg),i.setColorAt){if(a&&!t.flash){let n=Math.min(1,r*1.3);i.setColorAt(e,Ag.setRGB(t.rgb[0]*(1-.55*n),t.rgb[1]*(1-.85*n),t.rgb[2]*(1-.8*n)))}else i.setColorAt(e,Ag.setRGB(t.rgb[0],t.rgb[1],t.rgb[2]))}}i.count=r,i.instanceMatrix.needsUpdate=!0,i.instanceColor&&(i.instanceColor.needsUpdate=!0)}clear(){for(let e of[this.fire,this.debris,this.smoke])e.list.length=0,e.mesh.count=0}},Fg=70,Ig=5,Lg=6500,Rg=[700,1300],zg=Math.random,Bg=new Qt,Vg=new kt,Hg=new L,Ug=new L,Wg=new z,Gg=class{constructor(e,t){this.scene=e,this.sunLight=t,this.on=!1;let n=new Zi(9e3,32,16);this.domeGeo=n;let r=n.attributes.position.count;n.setAttribute(`color`,new hr(new Float32Array(Math.max(1,r)*3),3)),this.dome=new B(n,new Hr({vertexColors:!0,side:1,fog:!1,depthWrite:!1})),this.dome.renderOrder=-1,this.sun=new B(new Zi(160,16,8),new Hr({color:16774358,fog:!1})),this.glow=new B(new Zi(520,16,8),new Hr({color:16771512,transparent:!0,opacity:.22,fog:!1,depthWrite:!1})),this.cloudMat=new la({color:16777215,emissive:9279395}),this.clouds=new di(new Yi(1,2),this.cloudMat,350),this.clouds.frustumCulled=!1,this.puffs=[];for(let e=0;e<Fg;e++){let e=(zg()*2-1)*Lg,t=(zg()*2-1)*Lg,n=Rg[0]+zg()*(Rg[1]-Rg[0]),r=60+zg()*90;for(let i=0;i<Ig;i++)this.puffs.push({x:e+(zg()-.5)*r*2.2,y:n+(zg()-.5)*r*.3,z:t+(zg()-.5)*r*1.2,s:r*(.55+zg()*.6)})}this.drift=0;let i=new Float32Array(2100);for(let e=0;e<700;e++){let t=zg()*Math.PI*2,n=.08+zg()*.92,r=8600,a=Math.sqrt(1-n*n);i[e*3]=Math.cos(t)*a*r,i[e*3+1]=n*r,i[e*3+2]=Math.sin(t)*a*r}let a=new Ar;a.setAttribute(`position`,new hr(i,3)),this.stars=new Pi(a,new ki({color:15265535,size:1.6,sizeAttenuation:!1,fog:!1,transparent:!0,opacity:.85,depthWrite:!1})),this.stars.renderOrder=-1;for(let t of[this.dome,this.sun,this.glow,this.clouds,this.stars])t.visible=!1,e.add(t)}setLook(e,t=`clear`){let n=new z(e),r={rain:.25,thunderstorm:.5,fog:0,sandstorm:.1,night:.6}[t]||0,i={clear:[3108800,.55],gusts:[3108800,.55],dusk:[2895730,.75],night:[198159,.8]}[t]||[5662074,.35],a=new z(e).lerp(new z(i[0]),i[1]),o=this.domeGeo.attributes.position,s=this.domeGeo.attributes.color;if(o&&s&&s.array){for(let e=0;e<o.count;e++){let t=Math.max(0,o.getY?o.getY(e)/9e3:0);Wg.copy(n).lerp(a,t**.6),s.array[e*3]=Wg.r,s.array[e*3+1]=Wg.g,s.array[e*3+2]=Wg.b}s.needsUpdate=!0}let c=t===`night`;this.cloudMat.color&&this.cloudMat.color.setHex&&this.cloudMat.color.setHex(c?2896965:r>.4?7107712:r>0?11844806:16777215),this.cloudMat.emissive&&this.cloudMat.emissive.setHex&&this.cloudMat.emissive.setHex(c?1382948:r>.4?3817544:r>0?7107710:9279395),this.sunVisible=t===`clear`||t===`gusts`||t===`dusk`||t===`night`;let l={dusk:[16756838,16747068,.35,1.3],night:[15002623,11124735,.08,.55]}[t]||[16774358,16771512,.22,1];this.sun.material.color&&this.sun.material.color.setHex&&this.sun.material.color.setHex(l[0]),this.glow.material.color&&this.glow.material.color.setHex&&this.glow.material.color.setHex(l[1]),this.glow.material.opacity=l[2],this.sun.scale&&this.sun.scale.setScalar&&(this.sun.scale.setScalar(l[3]),this.glow.scale.setScalar(l[3])),this.starsVisible=t===`night`,this.weather=t,this.apply()}setEnabled(e){this.on=e,this.apply()}apply(){this.dome.visible=this.on,this.clouds.visible=this.on&&this.weather!==`fog`,this.sun.visible=this.glow.visible=this.on&&!!this.sunVisible,this.stars.visible=this.on&&!!this.starsVisible}update(e,t){if(!this.on)return;this.dome.position.copy(t.position),this.stars.visible&&this.stars.position.copy(t.position);let n=Ug.copy(this.sunLight.position).normalize();if(this.sun.position.copy(t.position).addScaledVector(n,8e3),this.glow.position.copy(this.sun.position),this.clouds.visible){this.drift+=e*(this.weather===`thunderstorm`?18:8);for(let e=0;e<this.puffs.length;e++){let t=this.puffs[e],n=t.x+this.drift;n=((n+Lg)%(2*Lg)+2*Lg)%(2*Lg)-Lg,Bg.compose(Ug.set(n,t.y,t.z),Vg,Hg.set(t.s,t.s*.45,t.s*.7)),this.clouds.setMatrixAt(e,Bg)}this.clouds.instanceMatrix.needsUpdate=!0}}};function Kg(){return typeof window>`u`?!1:window.__forceTouch?!0:!!(typeof matchMedia==`function`&&matchMedia(`(pointer: coarse)`).matches)||typeof navigator<`u`&&navigator.maxTouchPoints>0&&`ontouchstart`in window}function qg(e,t,n,r=.15){let i=e/n,a=-t/n,o=Math.hypot(i,a);o>1&&(i/=o,a/=o);let s=Math.min(1,o);if(s<r)return{x:0,y:0};let c=(s-r)/(1-r)/(s||1);return{x:i*c,y:a*c}}var Jg={steerRange:25,pitchRange:20,dead:3},Yg=180/Math.PI;function Xg(e,t){let n=t===-90?-1:1,r=n*e.x,i=-n*e.y;return{roll:Math.atan2(-i,r)*Yg,pitch:Math.asin(Math.max(-1,Math.min(1,e.z)))*Yg}}function Zg(e,t,n){let r=Xg(e,t),i=(r.roll-n.roll+540)%360-180,a=n.pitch-r.pitch,o=(e,t)=>{let n=Math.sign(e),r=Math.abs(e);return r<Jg.dead?0:n*Math.min(1,(r-Jg.dead)/(t-Jg.dead))};return{x:o(i,Jg.steerRange),y:o(a,Jg.pitchRange)}}function Qg({x:e,y:t},n=!1){let r=n?-t:t;return{pitchUp:Math.max(0,r),pitchDown:Math.max(0,-r),rollLeft:Math.max(0,-e),rollRight:Math.max(0,e)}}var $g=class{constructor(){this.$=e=>document.getElementById(e),this.axes={x:0,y:0},this.btn={fire:!1,missile:!1,thrUp:!1,thrDown:!1},this.up=null,this.rest=null,this.stickId=null,this.bind()}get settings(){let e=K.data.controls||{};return{mode:e.mode===`tilt`?`tilt`:`stick`,invertY:e.invertY===!0}}show(e){this.$(`touchUI`).style.display=e?`block`:`none`,e||this.release(),this.refresh()}release(){this.axes={x:0,y:0};for(let e in this.btn)this.btn[e]=!1;this.stickId=null,this.moveKnob(0,0)}side(){if(W.rot)return W.rot;let e=typeof screen<`u`&&screen.orientation?screen.orientation.angle:typeof window<`u`?window.orientation:void 0;return e===90?90:e===270||e===-90?-90:this.up&&Mf(this.up,null)||90}input(){let e=this.axes;if(this.settings.mode===`tilt`&&this.up){let t=this.side();(!this.rest||this.rest.side!==t)&&this.calibrate(),e=Zg(this.up,t,this.rest)}return{...Qg(e,this.settings.invertY),fire:this.btn.fire,missile:this.btn.missile,throttleUp:this.btn.thrUp,throttleDown:this.btn.thrDown}}moveKnob(e,t){let n=this.$(`tKnob`);n&&(n.style.transform=`translate(${e}px, ${t}px)`)}bind(){let e=this.$(`tStick`),t=()=>{let t=e.getBoundingClientRect();return{x:t.left+t.width/2,y:t.top+t.height/2}},n=(e,n)=>{let r=t(),i=W.vec(e-r.x,n-r.y),a=i.x,o=i.y,s=Math.hypot(a,o);s>55&&(a*=55/s,o*=55/s),this.moveKnob(a,o),this.axes=qg(a,o,55)};e.addEventListener(`pointerdown`,t=>{t.preventDefault(),this.stickId=t.pointerId,e.setPointerCapture&&e.setPointerCapture(t.pointerId),n(t.clientX,t.clientY)}),e.addEventListener(`pointermove`,e=>{e.pointerId===this.stickId&&n(e.clientX,e.clientY)});let r=e=>{e.pointerId===this.stickId&&(this.stickId=null,this.axes={x:0,y:0},this.moveKnob(0,0))};e.addEventListener(`pointerup`,r),e.addEventListener(`pointercancel`,r);let i=(e,t)=>{let n=this.$(e),r=e=>{e.preventDefault(),this.btn[t]=!0,n.setPointerCapture&&n.setPointerCapture(e.pointerId),n.classList.add(`down`)},i=()=>{this.btn[t]=!1,n.classList.remove(`down`)};n.addEventListener(`pointerdown`,r),n.addEventListener(`pointerup`,i),n.addEventListener(`pointercancel`,i)};i(`tFire`,`fire`),i(`tMissile`,`missile`),i(`tThrUp`,`thrUp`),i(`tThrDown`,`thrDown`),this.$(`tMode`).onclick=()=>this.toggleTilt(),this.$(`tRecenter`).onclick=()=>{this.calibrate(),this.flash(`Level`)},this.$(`tInvert`).onclick=()=>this.toggleInvert(),this.$(`tFlip`).onclick=()=>this.flipScreen(),typeof window<`u`&&window.addEventListener&&window.addEventListener(`deviceorientation`,e=>this.sense(e))}sense(e){e.beta!=null&&e.gamma!=null&&(this.up=jf(e.beta,e.gamma),W.sensorUp(this.up,!0),!this.rest&&this.settings.mode===`tilt`&&this.calibrate())}calibrate(){if(!this.up)return;let e=this.side();this.rest={...Xg(this.up,e),side:e}}async toggleTilt(){let e=K.data.controls||(K.data.controls={});if(this.settings.mode===`tilt`)e.mode=`stick`;else{let t=typeof DeviceOrientationEvent<`u`?DeviceOrientationEvent:null;if(t&&typeof t.requestPermission==`function`)try{if(await t.requestPermission()!==`granted`){this.flash(`Tilt needs motion access`);return}}catch{this.flash(`Tilt needs motion access`);return}e.mode=`tilt`,this.rest=null,this.calibrate(),this.flash(`Tilt: turn like a wheel to steer, top toward you to climb. Recenter = level`)}K.write(),this.axes={x:0,y:0},this.refresh()}toggleInvert(){let e=K.data.controls||(K.data.controls={});e.invertY=!e.invertY,K.write(),this.refresh()}async flipScreen(){W.flip(!0);let e=typeof DeviceOrientationEvent<`u`?DeviceOrientationEvent:null;if(e&&typeof e.requestPermission==`function`&&!this.askedMotion){this.askedMotion=!0;try{await e.requestPermission()}catch{}}this.refresh()}flash(e){this.onMessage&&this.onMessage(e)}refresh(){let e=this.settings.mode===`tilt`;this.$(`tStick`).style.display=e?`none`:``,this.$(`tTiltBox`).style.display=e?`flex`:`none`,this.$(`tFlip`).style.display=W.rot&&!W.sensor?``:`none`,this.$(`tMode`).textContent=e?`Tilt: ON`:`Tilt: OFF`;let t=this.$(`tInvert`);t.textContent=this.settings.invertY?`Climb: push away`:`Climb: pull back`}},e_={A:0,B:1,X:2,LB:4,RB:5,LT:6,RT:7,START:9,UP:12,DOWN:13,LEFT:14,RIGHT:15},t_=.18,n_=.3,r_=.6,i_=.35,a_=e=>!!e&&(e.pressed===!0||e.value>n_),o_=e=>Number.isFinite(e)?e:0,s_=class{constructor(e=()=>typeof navigator<`u`&&navigator.getGamepads?navigator.getGamepads():[]){this.read=e,this.index=-1,this.down=new Set,this.edge=new Set,this.ignore=new Set,this.held=new Map,this.axes=[],this.standard=!0,this.nav=0,this.side=!1,this.navHeld=!1,this.lost=!1}get active(){return this.index>=0}poll(){this.edge.clear(),this.nav=0,this.lost=!1;let e=[];try{e=[...this.read()||[]].filter(e=>e&&e.connected!==!1)}catch{}let t=new Set(this.down),n=!1;for(let t of e){let e=new Set;t.buttons.forEach((t,n)=>{a_(t)&&e.add(n)});let r=this.held.get(t.index)||new Set,i=[...e].some(e=>!r.has(e));this.held.set(t.index,e);let a=t.mapping===`standard`&&Math.hypot(o_(t.axes[0]),o_(t.axes[1]))>.5;t.index!==this.index&&(i||a&&!this.active)&&(this.index=t.index,n=!0)}for(let t of[...this.held.keys()])e.some(e=>e.index===t)||this.held.delete(t);let r=e.find(e=>e.index===this.index);if(!r){this.lost=this.active,this.index=-1,this.down=new Set,this.ignore.clear(),this.axes=[],this.navHeld=!1;return}this.standard=r.mapping===`standard`,this.axes=[...r.axes].map(o_),this.down=new Set(this.held.get(r.index));for(let e of this.down)(n||!t.has(e))&&this.edge.add(e);for(let e of[...this.ignore])this.down.has(e)||this.ignore.delete(e);let[i=0,a=0]=this.axes,o=Math.abs(i)>Math.abs(a)?i:a;this.navHeld?Math.abs(o)<i_&&(this.navHeld=!1):Math.abs(o)>r_&&(this.navHeld=!0,this.nav=Math.sign(o),this.side=o===i),(this.hit(e_.UP)||this.hit(e_.LEFT))&&(this.nav=-1,this.side=this.hit(e_.LEFT)),(this.hit(e_.DOWN)||this.hit(e_.RIGHT))&&(this.nav=1,this.side=this.hit(e_.RIGHT))}hit(e){return this.edge.has(e)}on(e){return this.down.has(e)&&!this.ignore.has(e)}swallow(){for(let e of this.down)this.ignore.add(e)}input(e=!1){if(!this.active)return{};let t=qg(this.axes[0]||0,this.axes[1]||0,1,t_);this.on(e_.LEFT)&&(t.x=-1),this.on(e_.RIGHT)&&(t.x=1),this.on(e_.UP)&&(t.y=1),this.on(e_.DOWN)&&(t.y=-1);let n=this.standard?qg(this.axes[2]||0,0,1,t_).x:0;return{...Qg(t,e),yawLeft:Math.max(0,-n),yawRight:Math.max(0,n),throttleUp:this.on(e_.RB),throttleDown:this.on(e_.LB),fire:this.on(e_.RT)||this.on(e_.A),missile:this.on(e_.LT)||this.on(e_.X)}}},c_=[],l_=900,u_=()=>typeof location<`u`&&/[?&]relay=1\b/.test(location.search||``);function d_(e,t=5e3){return e.iceGatheringState===`complete`?Promise.resolve():new Promise(n=>{let r=()=>{clearTimeout(i),n()},i=setTimeout(r,t);e.addEventListener(`icegatheringstatechange`,()=>{e.iceGatheringState===`complete`&&r()})})}var f_=class{constructor({base:e=null,RTC:t=null,fetchFn:n=null}={}){this.base=()=>``,this.RTC=null,this.fetch=()=>Promise.reject(Error(`disabled`)),this.me=null,this.links=new Map,this.onMessage=null,this.onPeer=null,this.polling=!1,this.iceServers=null,this.relay=!1}get isHost(){return!!this.me&&this.me.peer===`h`}get code(){return this.me?this.me.code:null}get available(){return!!this.RTC&&!!this.base()}openPeers(){return[...this.links.entries()].filter(([,e])=>e.open).map(([e])=>e)}async call(e,t){let n=await this.fetch(this.base()+e,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(t)}),r=await n.json().catch(()=>({}));if(!n.ok)throw Error(r.error||`HTTP ${n.status}`);return r}async host(e=null){return this.me=e||await this.call(`/room/create`,{}),await this.getIce(),this.startPolling(),this.me.code}async join(e,t=2e4,n=null){this.me=n||await this.call(`/room/join`,{code:e}),await this.getIce();let r=this.makeLink(`h`);return r.fast=this.wire(`h`,r.pc.createDataChannel(`fast`,{ordered:!1,maxRetransmits:0})),r.safe=this.wire(`h`,r.pc.createDataChannel(`safe`,{ordered:!0})),await r.pc.setLocalDescription(await r.pc.createOffer()),await d_(r.pc),await this.call(`/room/send`,{...this.auth(),to:`h`,data:JSON.stringify(r.pc.localDescription)}),this.startPolling(),await new Promise((e,n)=>{let i=setTimeout(()=>n(Error(`could not connect to the host`)),t);r.onOpen=()=>{clearTimeout(i),e()}}),this.polling=!1,this.me.peer}auth(){return{code:this.me.code,peer:this.me.peer,key:this.me.key}}async getIce(){try{let e=await this.call(`/room/ice`,this.auth());this.iceServers=Array.isArray(e.iceServers)&&e.iceServers.length?e.iceServers:c_,this.relay=e.relay===!0,this.relayWhy=e.why||``}catch{this.iceServers=c_,this.relay=!1,this.relayWhy=`this server has no relay`}if(u_()&&!this.relay)throw Error(`relay test: no relay. ${this.relayWhy}`)}makeLink(e){let t=new this.RTC({iceServers:this.iceServers||c_,...u_()&&this.relay?{iceTransportPolicy:`relay`}:{}}),n={pc:t,fast:null,safe:null,open:!1};return this.links.set(e,n),t.addEventListener(`connectionstatechange`,()=>{[`failed`,`closed`,`disconnected`].includes(t.connectionState)&&this.drop(e)}),t.addEventListener(`datachannel`,t=>{t.channel.label===`fast`?n.fast=this.wire(e,t.channel):n.safe=this.wire(e,t.channel)}),n}checkOpen(e){let t=this.links.get(e);t&&!t.open&&t.fast&&t.safe&&t.fast.readyState===`open`&&t.safe.readyState===`open`&&(t.open=!0,t.onOpen&&t.onOpen(),this.onPeer&&this.onPeer(e,`open`))}wire(e,t){return t.addEventListener(`open`,()=>this.checkOpen(e)),t.readyState===`open`&&setTimeout(()=>this.checkOpen(e),0),t.addEventListener(`message`,t=>{let n;try{n=JSON.parse(t.data)}catch{return}this.onMessage&&this.onMessage(e,n)}),t.addEventListener(`close`,()=>this.drop(e)),t}drop(e){let t=this.links.get(e);if(t){this.links.delete(e);try{t.pc.close()}catch{}t.open&&this.onPeer&&this.onPeer(e,`closed`)}}startPolling(){if(this.polling)return;this.polling=!0;let e=async()=>{if(this.polling&&this.me){try{let{messages:e}=await this.call(`/room/recv`,this.auth());for(let t of e)await this.onSignal(t.from,JSON.parse(t.data))}catch{}this.polling&&setTimeout(e,l_)}};e()}stopPolling(){this.polling=!1}async onSignal(e,t){if(t.type===`offer`&&this.isHost){let n=this.makeLink(e);await n.pc.setRemoteDescription(t),await n.pc.setLocalDescription(await n.pc.createAnswer()),await d_(n.pc),await this.call(`/room/send`,{...this.auth(),to:e,data:JSON.stringify(n.pc.localDescription)})}else if(t.type===`answer`){let n=this.links.get(e);n&&!n.pc.remoteDescription&&await n.pc.setRemoteDescription(t)}}send(e,t,n=!1){let r=this.links.get(e);if(!r||!r.open)return!1;let i=n?r.safe:r.fast;return i.readyState===`open`&&(i.send(JSON.stringify(t)),!0)}broadcast(e,t=!1,n=null){for(let r of this.openPeers())r!==n&&this.send(r,e,t)}close(){this.polling=!1;for(let e of[...this.links.keys()])this.drop(e);this.me=null}},p_=H.versus,m_=e=>Math.round(e*10)/10,h_=e=>Math.round(e*1e3)/1e3,g_=new L(0,1,0);function __(){let e=new Uint8Array(8);if(globalThis.crypto&&crypto.getRandomValues)crypto.getRandomValues(e);else for(let t=0;t<8;t++)e[t]=Math.floor(Math.random()*256);return[...e].map(e=>e.toString(16).padStart(2,`0`)).join(``)}function v_(e){let t=e=>+!!e.left,n=[...e].sort((e,n)=>t(e)-t(n)||n.kills-e.kills||e.deaths-n.deaths);return n.forEach((e,r)=>{let i=n[r-1];e.place=i&&t(i)===t(e)&&i.kills===e.kills&&i.deaths===e.deaths?i.place:r+1}),n}function y_(e,t,n=p_.spawnRadius){let r=e/Math.max(1,t)*Math.PI*2,i=Math.sin(r)*n,a=Math.cos(r)*n;return{x:i,z:a,yaw:Math.atan2(i,a)}}function b_(e,t=p_.spawnRadius){let n=y_(0,8,t),r=-1;for(let i=0;i<8;i++){let a=y_(i,8,t),o=1/0;for(let t of e)o=Math.min(o,Math.hypot(t.pos.x-a.x,t.pos.z-a.z));o>r&&(r=o,n=a)}return n}function x_(e,t=Math.random){let n=Object.entries(e),r=t()*n.reduce((e,[,t])=>e+t,0);for(let[e,t]of n)if(r-=t,r<=0)return e;return n[0][0]}var S_=class{constructor(e){this.c=e,this.g=e.g,this.rows=[],this.over=null}get me(){return this.c.isHost?`h`:this.c.net.me&&this.c.net.me.peer}row(e){return this.rows.find(t=>t.peer===e)}name(e){let t=this.row(e);return t?t.name:`Someone`}begin(e,t={}){this.paused=null,this.pauseUsed=new Map,this.rows=e.map(e=>({peer:e.peer,name:e.name,lbId:Number.isInteger(e.lbId)?e.lbId:null,kills:0,deaths:0})),this.match=t.match||__(),this.ranked=!!t.ranked,this.why=t.why||``,this.timeLeft=p_.timeLimit,this.over=null,this.clock=0,this.deadSent=!1,this.respawnT=0,this.lastHit=null,this.killedBy=null,this.watch=null,this.dropT=p_.dropEvery/2,this.feed=null,this.dealt=new Map,this.onBegin&&this.onBegin()}placeAt(e){let t=this.g.plane;t.pos.set(e.x,tu(),e.z),t.quat.setFromAxisAngle(g_,e.yaw),t.syncMesh()}spawnSlot(e,t){this.placeAt(y_(e,t))}respawn(){this.g.plane.reset(),this.placeAt(b_(this.c.teammates().filter(e=>e.alive))),this.deadSent=!1,this.lastHit=null,this.watch=null,this.killedBy=null,this.onRespawn&&this.onRespawn()}onHit(e){e&&e.owner&&e.owner!==this.me&&(this.lastHit={peer:e.owner,t:this.clock}),e&&e.vid&&this.send({t:`vmx`,id:e.vid})}landed(e,t){if(!e||!e.peer||this.over)return;let n=t>=60?p_.missileDamage:t*p_.gunMul;this.dealt.set(e.peer,(this.dealt.get(e.peer)||0)+n)}dealtTable(){let e={};for(let t of this.rows)t.lbId&&t.peer!==this.me&&this.dealt.has(t.peer)&&(e[t.lbId]=Math.round(this.dealt.get(t.peer)));return e}send(e){this.c.isHost?this.c.net.broadcast(e,!0):this.c.net.send(`h`,e,!0)}missileFired(e){let t=this.g.weapons.missiles[this.g.weapons.missiles.length-1];t&&e&&e.peer&&(t.vid=`${this.me}:${this.missileN=(this.missileN||0)+1}`,this.send({t:`vms`,id:t.vid,o:this.me,tg:e.peer,p:[m_(t.pos.x),m_(t.pos.y),m_(t.pos.z)],d:[h_(t.dir.x),h_(t.dir.y),h_(t.dir.z)]}))}tick(e,t){let n=this.g,r=n.plane;if(this.clock+=e,this.over)return;let i=n.weapons.bullets.slice(t);if(i.length&&this.send({t:`vsh`,o:this.me,b:i.map(e=>{let t=[[m_(e.pos.x),m_(e.pos.y),m_(e.pos.z)],[h_(e.dir.x),h_(e.dir.y),h_(e.dir.z)],m_(e.dmg*(e.spd?p_.railMul:p_.gunMul))];return e.spd&&t.push(e.spd),t})}),r.alive){r.ramCd>0&&(r.ramCd-=e);for(let e of this.c.teammates()){if(!e.alive)continue;let t=e.P.radius+r.P.radius;if(e.pos.distanceToSquared(r.pos)>=t*t)continue;let i=r.pos.clone().sub(e.pos);i.lengthSq()<1e-6&&i.set(0,1,0),r.pos.copy(e.pos).addScaledVector(i.normalize(),t+6),r.ramCd<=0&&(n.onPlayerHit(p_.ramDamage,`COLLISION`,{owner:e.peer}),r.ramCd=H.plane.ramCooldown)}}if(r.alive){let t=this.bladeCd||=new Map;for(let[n,r]of t)r-e<=0?t.delete(n):t.set(n,r-e);for(let e of this.c.teammates())if(e.alive&&e.P.bladeMounts&&e.P.bladeMounts.length&&!t.has(e.peer)&&Kd(Gd(e.P,e.pos,e.quat),r.pos,r.P.radius+H.blade.pad)&&(t.set(e.peer,H.blade.cooldown),n.onPlayerHit(H.blade.damage*(e.P.bladeDamageMul||1)*p_.bladeMul,`BLADE`,{owner:e.peer}),!r.alive))break}if(r.alive||(this.deadSent?(this.respawnT-=e,this.respawnT<=0&&!this.over&&this.respawn()):this.reportDeath()),this.timeLeft=Math.max(0,this.timeLeft-e),this.c.isHost){if(this.timeLeft<=0){this.finish(`time`);return}this.dropT-=e,this.dropT<=0&&(this.dropT=p_.dropEvery,this.spawnDrop())}}reportDeath(){let e=this.g.plane;this.deadSent=!0,this.respawnT=p_.respawnDelay;let t=this.lastHit&&this.clock-this.lastHit.t<=p_.creditWindow?this.lastHit.peer:null;this.killedBy=t,this.watch=t&&this.c.remotes.get(t)||null,this.c.isHost?this.onDeath(`h`,t,e.deathCause):this.send({t:`vdead`,k:t,c:e.deathCause||``})}setPaused(e){let t=!!this.paused;this.paused=e,!!e!==t&&this.onPause&&this.onPause(e)}spawnDrop(e=Math.random){let t=this.g;if(t.drops.list.length>=p_.maxDrops)return null;let n=[t.plane,...this.c.teammates()].filter(e=>e.alive);if(!n.length)return null;let r=new L;for(let e of n)r.add(e.pos);return r.multiplyScalar(1/n.length),r.x+=(e()-.5)*800,r.z+=(e()-.5)*800,r.y=Math.max(r.y,tu()-60),t.drops.spawn(r,x_(p_.dropWeights,e))}onDeath(e,t,n){if(this.over)return;let r=this.row(e);if(!r)return;r.deaths++;let i=t&&t!==e?this.row(t):null;i&&i.kills++;let a=i?`${i.name} shot down ${r.name}`:`${r.name} ${n===`TERRAIN`||n===`TREE`?`crashed`:`went down`}`,o={t:`vscore`,rows:this.rows.map(e=>({...e})),tl:m_(this.timeLeft),f:a,v:e,k:i?i.peer:null};this.c.net.broadcast(o,!0),this.applyScore(o),i&&i.kills>=p_.killsToWin&&this.finish(`kills`)}applyScore(e){this.rows=e.rows.map(e=>({...e})),typeof e.tl==`number`&&(this.timeLeft=e.tl),this.feed={text:e.f,t:this.clock},this.onScore&&this.onScore(e);let t=this.row(this.me);t&&t.left&&!this.over&&!this.c.isHost&&this.applyOver({t:`vover`,rows:v_(this.rows.map(e=>({...e}))),match:this.match,ranked:this.ranked,why:this.why,reason:`away`})}finish(e){if(this.over)return;let t={t:`vover`,rows:v_(this.rows.map(e=>({...e}))),match:this.match,ranked:this.ranked,why:this.why,reason:e};this.c.net.broadcast(t,!0),this.applyOver(t)}applyOver(e){this.over=e,this.rows=e.rows.map(e=>({...e})),this.onOver&&this.onOver(e)}result(){return!this.over||this.rows.some(e=>!e.lbId)?null:this.rows.map(e=>({id:e.lbId,kills:e.kills,deaths:e.deaths,left:!!e.left}))}get leavingLoses(){return this.ranked&&!this.over&&this.c.active&&this.c.versus}playerLeft(e,t=`left`){if(this.over)return;let n=this.row(e);if(!n||n.left)return;n.left=!0;let r=this.rows.filter(e=>!e.left);if(this.c.isHost){let e=t===`away`?`${n.name} stopped responding (counts as a loss)`:`${n.name} left (counts as a loss)`,i={t:`vscore`,rows:this.rows.map(e=>({...e})),tl:m_(this.timeLeft),f:e,v:null,k:null};this.c.net.broadcast(i,!0),this.applyScore(i),r.length<=1&&this.finish(`left`)}else this.feed={text:`${n.name} left (counts as a loss)`,t:this.clock},this.applyOver({t:`vover`,rows:v_(this.rows.map(e=>({...e}))),match:this.match,ranked:this.ranked,why:this.why,reason:`left`})}onMessage(e,t){let n=this.g,r=this.c.isHost,i=()=>{r&&e!==`h`&&this.c.net.broadcast(t,!0,e)};switch(t.t){case`vsh`:if(i(),t.o===this.me||!Array.isArray(t.b))return;{let e=this.c.remotes.get(t.o);for(let r of t.b.slice(0,64)){let i=$l(r[0],e?e.pos:n.plane.pos);n.weapons.addPvpShot([i.x,i.y,i.z],r[1],Math.min(r[2],r[3]?H.rail.damage*p_.railMul:H.gun.damage*3),t.o,Math.min(r[3]||0,H.rail.speed))}}return;case`vms`:{if(i(),t.o===this.me)return;let e=t.tg===this.me,r=e?n.plane:this.c.remotes.get(t.tg);if(!r)return;let a=this.c.remotes.get(t.o);n.weapons.addPvpMissile({pos:$l(t.p,a?a.pos:n.plane.pos),dir:new L(...t.d),target:r,dmg:p_.missileDamage,owner:t.o,mine:e,vid:t.id});return}case`vmx`:{i();let e=n.weapons;for(let n of[e.pvpMissiles,e.missiles])for(let r=n.length-1;r>=0;r--)n[r].vid===t.id&&(e.scene.remove(n[r].mesh),n.splice(r,1));return}case`vpause`:!r&&!this.over&&this.setPaused({peer:t.peer,name:t.name,left:t.left});return;case`vresume`:r||this.setPaused(null);return;case`vdead`:r&&this.onDeath(e,t.k,t.c);return;case`vscore`:r||this.applyScore(t);return;case`vover`:r||this.applyOver(t);return}}},C_=()=>(H.world.size/2)**2,w_=15,T_=20,E_=e=>Math.round(e*10)/10,D_=e=>Math.round(e*1e3)/1e3,O_=new L,k_=class{constructor(e,t,n,r,i=null){if(this.scene=e,this.peer=t,this.name=n||`Pilot`,this.near=i,this.pos=new L(0,340,0),this.target=this.pos.clone(),this.vel=new L,this.quat=new kt,this.qTarget=new kt,this.alive=!0,this.hp=1,this.maxHp=1,this.speed=170,this.P={radius:H.plane.radius},this.type=`player`,this.parts=r||[],this.parts.length)try{let e=_m(ep(this.parts.map(([e,t,n,r])=>({type:e,x:t,y:n,z:r}))));this.P.radius=e.radius,this.P.bladeMounts=e.bladeMounts,this.P.bladeDamageMul=e.bladeDamageMul}catch{}this.radius=this.P.radius;let a=this.parts.length?km(this.parts.map(([e,t,n,r])=>({type:e,x:t,y:n,z:r}))):null;this.mesh=a?a.group:new Dn,e.add(this.mesh)}forward(e=new L){return e.set(0,0,-1).applyQuaternion(this.quat)}up(e=new L){return e.set(0,1,0).applyQuaternion(this.quat)}apply(e){this.stale=0,this.target.copy($l(e,this.near&&this.near())),this.target.distanceToSquared(this.pos)>C_()&&this.pos.copy(this.target),this.qTarget.set(e[3],e[4],e[5],e[6]),this.vel.set(e[7],e[8],e[9]),this.speed=this.vel.length();let t=this.alive;this.alive=!!e[10],this.hp=e[11],this.maxHp=e[12],this.alive&&!t&&this.pos.copy(this.target)}update(e){this.stale=(this.stale||0)+e,this.stale<.6&&this.target.addScaledVector(this.vel,e),this.pos.lerp(this.target,Math.min(1,10*e)),this.quat.slerp(this.qTarget,Math.min(1,10*e)),this.mesh.position.copy(this.pos),this.mesh.quaternion.copy(this.quat),this.mesh.visible=this.alive}remove(){this.scene.remove(this.mesh)}},A_=e=>{let t=e.forward();return[E_(e.pos.x),E_(e.pos.y),E_(e.pos.z),D_(e.quat.x),D_(e.quat.y),D_(e.quat.z),D_(e.quat.w),E_(t.x*e.speed),E_(t.y*e.speed),E_(t.z*e.speed),+!!e.alive,Math.round(e.hp),Math.round(e.maxHp)]},j_=class{constructor(e){this.g=e,this.role=null,this.remotes=new Map,this.lobby=new Map,this.ghosts=new Map,this.dropViews=new Map,this.pendingPick=new Set,this.score=0,this.wave=0,this.snapT=0,this.stateT=0,this.started=!1,this.spectate=null,this.mode=`team`,this.clock=0,this.seen=new Map,this.vs=new S_(this),e.net.onMessage=(e,t)=>this.onMessage(e,t),e.net.onPeer=(e,t)=>this.onPeer(e,t)}get net(){return this.g.net}get active(){return this.started&&!!this.role}get versus(){return this.mode===`versus`}get isHost(){return this.role===`host`}get isGuest(){return this.role===`guest`}players(){return 1+this.remotes.size}teammates(){return[...this.remotes.values()]}async hostRoom(e,t=`team`,n={}){this.role=`host`,this.mode=t===`versus`?`versus`:`team`,this.me=e,this.isPublic=!!n.isPublic,this.quick=!!n.quick;let r=await this.g.net.host(n.assigned||null);return this.publish(),r}async joinRoom(e,t,n=null){this.role=`guest`,this.me=t,this.quick=!!n,await this.g.net.join(e,2e4,n),this.g.net.send(`h`,{t:`hello`,name:t.name,parts:t.parts,lbId:t.lbId,rankOk:t.rankOk},!0)}lobbyList(){let e=[{peer:this.isHost?`h`:`me`,name:this.me?this.me.name:`You`,you:!0}];for(let[t,n]of this.lobby)e.push({peer:t,name:n.name});return e}start(e){if(!this.isHost)return;this.g.net.stopPolling();let t=[{peer:`h`,name:this.me.name,parts:this.me.parts,lbId:this.me.lbId}];for(let[e,n]of this.lobby)t.push({peer:e,name:n.name,parts:n.parts,lbId:n.lbId});let n=this.versus?{match:__(),...this.rankInfo()}:null;this.g.net.broadcast({t:`start`,map:e,players:t,mode:this.mode,vs:n},!0),this.publish(!0),this.begin(e,t,this.mode,n)}publish(e=this.started){if(!this.isHost||!this.g.net.me||typeof this.g.net.call!=`function`)return;let t=this.versus?this.rankInfo():{ranked:!1};this.g.net.call(`/room/info`,{...this.g.net.auth(),mode:this.mode,name:this.me.name,public:this.isPublic&&!this.quick,started:e,players:1+this.lobby.size,rated:t.ranked}).catch(()=>{})}rankInfo(){let e=[{name:this.me.name,lbId:this.me.lbId,rankOk:this.me.rankOk},...this.lobby.values()];if(e.length<2)return{ranked:!1,why:`waiting for players`};let t=e.find(e=>!Number.isInteger(e.lbId));if(t)return{ranked:!1,why:`${t.name} has no pilot number (leaderboard offline?)`};let n=e.find(e=>!e.rankOk);return n?{ranked:!1,why:`${n.name} is flying a Creative plane`}:{ranked:!0,why:``}}begin(e,t,n=this.mode,r=null){this.mode=n===`versus`?`versus`:`team`,this.clearWorld();let i=this.isHost?`h`:this.g.net.me.peer;for(let e of t)e.peer!==i&&this.remotes.set(e.peer,new k_(this.g.scene,e.peer,e.name,e.parts,()=>this.g.plane.pos));this.started=!0,this.score=0,this.wave=0;let a=this.g.waves,o=this.g.Weather;this.isHost&&(a.setTargets([this.g.plane,...this.teammates()]),a.playerCount=this.players(),this.g.weapons.onEnemyFire=(e,t,n,r)=>this.g.net.broadcast({t:`es`,p:[E_(e.x),E_(e.y),E_(e.z)],d:[D_(t.x),D_(t.y),D_(t.z)],s:n,g:r},!0),o.onBolt=(e,t)=>this.g.net.broadcast({t:`bolt`,p:[E_(e.x),E_(e.y),E_(e.z)],a:E_(t)},!0)),this.teamOver=null,this.slot=Math.max(0,t.findIndex(e=>e.peer===i));for(let e of t)this.seen.set(e.peer,this.clock);this.versus&&this.vs.begin(t,r||{}),this.g.launch(e,this.slot,t.length),this.versus&&this.vs.spawnSlot(this.slot,t.length),this.isGuest&&(o.remoteBolts=!0)}clearWorld(){for(let e of this.remotes.values())e.remove();this.remotes.clear();for(let e of this.ghosts.values())e.remove();this.ghosts.clear();for(let e of this.dropViews.values())this.g.scene.remove(e.mesh);this.dropViews.clear(),this.pendingPick.clear()}end(){this.role=null,this.started=!1,this.lobby.clear(),this.lobbyFromHost=null,this.teamOver=null,this.mode=`team`,this.vs.over=null,this.rankFromHost=null,this.quick=!1,this.isPublic=!1,this.clearWorld();let e=this.g.waves;e.setTargets(null),e.playerCount=1,this.g.weapons.onEnemyFire=null,this.g.Weather.onBolt=null,this.g.Weather.remoteBolts=!1,this.g.net.close()}onPeer(e,t){if(this.role&&t===`closed`){let t=this.remotes.get(e),n=t&&t.name||(this.lobby.get(e)||{}).name||`A teammate`;if(t&&(t.remove(),this.remotes.delete(e)),this.lobby.delete(e),this.isGuest&&e===`h`){if(this.started&&this.versus){this.vs.over||(this.vs.playerLeft(`h`),this.g.toast(`The host left`));return}this.g.toast(`The host left the game`),this.g.leave();return}this.isHost&&(this.g.waves.setTargets([this.g.plane,...this.teammates()]),this.g.net.broadcast({t:`left`,peer:e,name:n},!0),this.g.net.broadcast(this.lobbyMsg(),!0),this.started||this.publish(),this.started&&this.checkTeamOver(),this.started&&this.versus&&this.vs.playerLeft(e)),this.g.toast(`${n} left`),this.onLobby&&this.onLobby()}}onMessage(e,t){let n=this.g;switch((t.t===`st`||t.t===`snap`)&&this.seen.set(e,this.clock),t.t){case`hello`:if(!this.isHost)return;this.lobby.set(e,{name:String(t.name||`Pilot`).slice(0,30),parts:Array.isArray(t.parts)?t.parts.slice(0,300):[],lbId:Number.isInteger(t.lbId)?t.lbId:null,rankOk:t.rankOk===!0}),n.net.broadcast(this.lobbyMsg(),!0),this.publish(),this.onLobby&&this.onLobby();return;case`st`:{let n=this.remotes.get(e);n&&n.apply(t.s);return}case`sh`:if(this.isHost){let r=this.remotes.get(e);for(let e of t.b||[]){let t=$l(e[0],r&&r.pos);n.weapons.addRemoteBullet([t.x,t.y,t.z],e[1],e[2],e[3]||0,Math.min(e[4]||0,H.rail.speed))}}return;case`ms`:{if(!this.isHost)return;let r=n.waves.enemies.find(e=>e.id===t.id&&e.alive),i=this.remotes.get(e);r&&i&&n.weapons.fireMissile({missCd:0,missiles:1,pos:i.pos.clone(),forward:()=>i.forward()},r);return}case`bl`:{if(!this.isHost)return;let e=n.waves.enemies.find(e=>e.id===t.id&&e.alive);e&&n.onEnemyHit(e,Math.min(Number(t.d)||0,H.blade.damage)*n.weapons.bladeMul,e.pos);return}case`ram`:{if(!this.isHost)return;let e=n.waves.enemies.find(e=>e.id===t.id&&e.alive);e&&!e.solid&&n.onEnemyHit(e,9999,e.pos);return}case`pick`:{if(!this.isHost)return;let r=n.drops.take(t.id);if(!r)return;n.net.send(e,{t:`got`,id:t.id,type:r},!0);let i=this.remotes.get(e);r===`focus`&&(n.waves.focusT=H.power.focusTime),r===`emp`&&i&&(n.applyPowerup(`emp`,{plane:i,weapons:n.weapons,enemies:n.waves.enemies,onEnemyHit:n.onEnemyHit,fx:n.fx}),n.net.broadcast({t:`emp`,p:[E_(i.pos.x),E_(i.pos.y),E_(i.pos.z)]},!0));return}case`lobby`:this.lobbyFromHost=t.list,t.mode&&(this.mode=t.mode),this.rankFromHost=t.rank||null,this.onLobby&&this.onLobby();return;case`start`:this.begin(t.map,t.players,t.mode,t.vs);return;case`snap`:this.applySnap(t);return;case`es`:n.weapons.fireEnemy($l(t.p,n.plane.pos),new L(...t.d),t.s,t.g);return;case`bolt`:n.Weather.addBolt($l(t.p,n.plane.pos),t.a);return;case`msg`:n.hud.message(t.text,t.secs||2,t.sub||``);return;case`wave`:this.onWave(t);return;case`got`:{if(this.pendingPick.delete(t.id),!n.plane.alive)return;let e=n.applyPowerup(t.type,{plane:n.plane,weapons:n.weapons,enemies:[],onEnemyHit:()=>{},fx:n.fx});n.hud.message(e,1.6);return}case`emp`:{let e=$l(t.p,n.plane.pos),r=H.power.empClearRadius**2,i=n.weapons;for(let t=i.enemyShots.length-1;t>=0;t--)i.enemyShots[t].pos.distanceToSquared(e)<r&&(i.scene.remove(i.enemyShots[t].mesh),i.enemyShots.splice(t,1));n.fx.pulse(e);return}case`left`:{let e=this.remotes.get(t.peer);e&&(e.remove(),this.remotes.delete(t.peer)),n.toast(`${t.name} left`);return}case`dead`:return;case`over`:this.onTeamOver(t);return;default:typeof t.t==`string`&&t.t[0]===`v`&&this.vs.onMessage(e,t)}}lobbyMsg(){return{t:`lobby`,list:this.lobbyForGuests(),mode:this.mode,rank:this.versus?this.rankInfo():null}}lobbyForGuests(){return[{peer:`h`,name:this.me.name},...[...this.lobby].map(([e,t])=>({peer:e,name:t.name}))]}tickClock(e){let t=typeof performance<`u`?performance.now():0,n=this.lastTick===void 0?e:(t-this.lastTick)/1e3;this.lastTick=t,this.clock+=Math.max(e,Math.min(.25,n))}hostTick(e){this.tickClock(e);for(let t of this.remotes.values())t.update(e);if(this.versus&&this.started&&!this.vs.over&&this.checkQuiet(e,[...this.remotes.keys()],e=>this.dropAway(e)),this.snapT-=e,this.snapT<=0){this.snapT=1/w_;let e=this.g;e.net.broadcast({t:`snap`,w:e.waves.wave,sc:e.score(),tl:this.versus?E_(this.vs.timeLeft):void 0,en:e.waves.enemies.filter(e=>e.alive).map(e=>[e.id,e.type,E_(e.pos.x),E_(e.pos.y),E_(e.pos.z),D_(e.quat.x),D_(e.quat.y),D_(e.quat.z),D_(e.quat.w),E_(e.vel.x),E_(e.vel.y),E_(e.vel.z),Math.round(e.hp),Math.round(e.maxHp),+!!e.shielded,+!!e.canAttack]),dr:e.drops.list.map(e=>[e.id,e.type,E_(e.pos.x),E_(e.pos.y),E_(e.pos.z)]),pl:[[`h`,...A_(e.plane)],...this.teammates().map(e=>[e.peer,...A_(e)])]})}}checkQuiet(e,t,n){let r=H.versus,i=this.vs,a=null,o=0;for(let e of t){let t=this.clock-(this.seen.get(e)??this.clock);t>r.quietAfter&&t>o&&(a=e,o=t)}let s=!i.paused||t.includes(i.paused.peer);if(!a){i.paused&&s&&(i.setPaused(null),this.isHost&&this.g.net.broadcast({t:`vresume`},!0));return}let c=(i.pauseUsed.get(a)||0)+e;i.pauseUsed.set(a,c);let l=Math.max(0,Math.min(r.awayLimit-o,r.pauseBudget-c)),u=i.name(a);i.setPaused({peer:a,name:u,left:l}),this.isHost&&(this.pauseSendT=(this.pauseSendT||0)-e,this.pauseSendT<=0&&(this.pauseSendT=.5,this.g.net.broadcast({t:`vpause`,peer:a,name:u,left:Math.ceil(l)},!0))),l<=0&&(i.setPaused(null),this.isHost&&this.g.net.broadcast({t:`vresume`},!0),n(a))}dropAway(e){let t=this.remotes.get(e);this.vs.playerLeft(e,`away`),t&&(t.remove(),this.remotes.delete(e)),this.g.toast(`${t&&t.name||`A player`} stopped responding`);let n=this.g.net;typeof n.drop==`function`&&setTimeout(()=>n.drop(e),1500)}checkTeamOver(){if(!this.isHost||this.versus||this.g.plane.alive||this.teammates().some(e=>e.alive))return!1;let e={t:`over`,score:this.g.score(),wave:this.g.waves.wave};return this.g.net.broadcast(e,!0),this.onTeamOver(e),!0}onTeamOver(e){this.teamOver=e,this.onOver&&this.onOver(e)}hostWave(e,t,n){this.g.net.broadcast({t:`wave`,wave:e,text:t,sub:n},!0)}onWave(e){this.wave=e.wave;let t=this.g;if(!t.plane.alive)t.respawn(),t.hud.message(`BACK IN THE FIGHT`,2);else if(e.wave>1){let e=t.plane.hp;t.plane.heal(H.wave.clearHeal),t.plane.hp>e&&t.hud.message(`WAVE CLEAR  +${Math.round(t.plane.hp-e)} HP`,1.6)}e.text&&t.hud.message(e.text,3.5,e.sub||``)}guestTick(e,t){let n=this.g;this.tickClock(e),this.versus&&this.started&&!this.vs.over&&this.checkQuiet(e,[`h`],()=>{this.vs.playerLeft(`h`),this.g.toast(`The host did not come back`)});for(let t of this.ghosts.values())t.target.addScaledVector(t.vel,e),t.pos.lerp(t.target,Math.min(1,10*e)),t.quat.slerp(t.qTarget,Math.min(1,10*e)),t.mesh.position.copy(t.pos),t.mesh.quaternion.copy(t.quat),t.bubble&&(t.bubble.visible=t.shielded,t.shielded&&t.bubble.position.copy(t.pos));for(let t of this.remotes.values())t.update(e);for(let t of this.dropViews.values())t.mesh.position.copy(t.pos),t.mesh.rotation.y+=2.2*e;let r=this.versus?[]:n.weapons.bullets.slice(t);r.length&&n.net.send(`h`,{t:`sh`,b:r.map(e=>{let t=[[E_(e.pos.x),E_(e.pos.y),E_(e.pos.z)],[D_(e.dir.x),D_(e.dir.y),D_(e.dir.z)],e.dmg];return(e.pierce||e.spd)&&t.push(e.pierce||0),e.spd&&t.push(e.spd),t})},!0);let i=n.plane;if(i.alive){i.ramCd>0&&(i.ramCd-=e),n.weapons.bladeStrike(i,[...this.ghosts.values()],(e,t)=>n.net.send(`h`,{t:`bl`,id:e.id,d:t},!0),e);for(let e of this.ghosts.values()){let t=Math.max(e.blastRadius||0,e.radius+i.P.radius);e.pos.distanceToSquared(i.pos)>=t*t||(e.solid?(O_.copy(i.pos).sub(e.pos).normalize(),i.pos.copy(e.pos).addScaledVector(O_,t+6),i.ramCd<=0&&!n.weapons.justCut(e)&&(n.onPlayerHit(e.ramDamage,`COLLISION`),i.ramCd=H.plane.ramCooldown)):!e.rammed&&(i.ramCd<=0||e.type===`drone`)&&!n.weapons.justCut(e)&&(e.rammed=!0,n.onPlayerHit(e.ramDamage,e.type===`drone`?`DRONE`:`COLLISION`),i.ramCd=H.plane.ramCooldown,n.net.send(`h`,{t:`ram`,id:e.id},!0)))}for(let e of this.dropViews.values()){let t=H.drop.pickupRadius;!this.pendingPick.has(e.id)&&e.pos.distanceToSquared(i.pos)<t*t&&(this.pendingPick.add(e.id),n.net.send(`h`,{t:`pick`,id:e.id},!0))}}this.stateT-=e,this.stateT<=0&&(this.stateT=1/T_,n.net.send(`h`,{t:`st`,s:A_(i)}))}applySnap(e){let t=this.g;this.score=e.sc,this.wave=e.w,this.versus&&typeof e.tl==`number`&&(this.vs.timeLeft=e.tl);let n=new Set;for(let r of e.en){let[e,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v]=r;n.add(e);let y=this.ghosts.get(e),b=$l([a,o,s],t.plane.pos);y||(y=new _f(t.scene,i,b),y.id=e,y.target=y.pos.clone(),y.qTarget=new kt(c,l,u,d),y.quat.copy(y.qTarget),this.ghosts.set(e,y)),y.target.copy(b),y.target.distanceToSquared(y.pos)>C_()&&y.pos.copy(y.target),y.qTarget.set(c,l,u,d),y.vel.set(f,p,m),y.hp=h,y.maxHp=g,y.shielded=!!_,y.canAttack=!!v,y.alive=!0}for(let[e,t]of this.ghosts)n.has(e)||(t.alive=!1,t.remove(),this.ghosts.delete(e));let r=new Set;for(let[n,i,a,o,s]of e.dr){r.add(n);let e=this.dropViews.get(n);if(!e){let r=new B(t.drops.geo,t.drops.mat(i));t.scene.add(r),e={id:n,type:i,pos:new L,mesh:r},this.dropViews.set(n,e)}e.pos.copy($l([a,o,s],t.plane.pos))}for(let[e,n]of this.dropViews)r.has(e)||(t.scene.remove(n.mesh),this.dropViews.delete(e),this.pendingPick.delete(e));let i=t.net.me&&t.net.me.peer;for(let t of e.pl){let[e,...n]=t;if(e===i)continue;let r=this.remotes.get(e);r&&r.apply(n)}}enemyList(){return this.isGuest?[...this.ghosts.values()]:this.g.waves.enemies}dropList(){return this.isGuest?[...this.dropViews.values()]:this.g.drops.list}spectateTarget(){if(this.versus)return this.vs.watch&&this.vs.watch.alive?this.vs.watch:null;for(let e of this.remotes.values())if(e.alive)return e;return null}},M_=e=>String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),N_=/[^ABCDEFGHJKMNPQRSTUVWXYZ]/g,P_=e=>String(e||``).toUpperCase().replace(N_,``).slice(0,4);function F_(e){let t=String(e&&e.message||e||``);return t===`no such room`?`No room with that code. Check the letters, or the room has closed.`:t===`room is full`?`That room is full (4 players).`:t===`not found`?`The multiplayer server is not set up yet.`:t===`server error`?`The multiplayer server had a problem. Try again in a minute.`:t.startsWith(`relay test:`)?t.replace(`relay test:`,`Relay test (?relay=1):`):t.includes(`could not connect`)?`Could not reach the host. The game may have started already, or this network blocks direct connections (some school and phone networks do).`:t.includes(`fetch`)||t===`offline`||t.includes(`NetworkError`)?`Offline: the multiplayer server could not be reached.`:t||`Something went wrong.`}var I_=2e3,L_=3e3,R_=25e3,z_=e=>`${Math.floor(e/6e4)}:${String(Math.floor(e/1e3)%60).padStart(2,`0`)}`,B_=class{constructor(e,t,n){this.hangar=e,this.coop=t,this.getMap=n,this.$=e=>document.getElementById(e),this.busy=!1,this.searching=null,this.rooms=[],t.onLobby=()=>{this.render(),this.quickStart()},this.$(`coopQuick`).onclick=()=>this.quick(),this.$(`coopRooms`).onclick=e=>{let t=e.target&&e.target.dataset&&e.target.dataset.code;t&&(this.$(`coopCode`).value=t,this.join())},this.$(`hgCoop`).onclick=()=>this.open(),this.$(`coopCreate`).onclick=()=>this.create(`team`),this.$(`coopCreateVs`).onclick=()=>this.create(`versus`),this.$(`coopJoin`).onclick=()=>this.join(),this.$(`coopCode`).oninput=()=>{let e=this.$(`coopCode`);e.value=P_(e.value)},this.$(`coopClose`).onclick=()=>this.leaveOrClose(),this.$(`coopStart`).onclick=()=>this.start()}me(){let e=J.me(),t=this.hangar.bp,n=ep(t.parts);return{name:e?e.callsign:`Pilot`,parts:t.parts.map(e=>[e.type,e.x,e.y,e.z]),plane:t.name||`Custom`,lbId:e?e.id:null,rankOk:n.load<=n.budget&&Zf(t.parts)===0}}async identity(){J.enabled()&&!J.me()&&(this.status(`Getting your pilot number...`),await J.ensureId())}planeOk(){let e=tp(this.hangar.bp.parts,void 0,{creative:this.hangar.creative});return e.ok?!0:(this.status(`Fix your plane first: ${e.errors[0]}`),!1)}get isOpen(){return this.$(`hgCoopBox`).style.display===`block`}open(){this.$(`hgCoopBox`).style.display=`block`,this.coop.net.available?!this.coop.role&&!this.searching&&this.status(`Everyone flies the plane in their own hangar. Co-op runs are not ranked; versus matches are rated.`):this.status(`Multiplayer needs a browser with WebRTC and the online server.`),this.render(),this.refreshRooms()}close(){this.searching&&this.cancelSearch(),this.$(`hgCoopBox`).style.display=`none`}async refreshRooms(){if(clearTimeout(this.roomsTimer),!this.isOpen||this.coop.role||this.searching)return;let e=await J.rooms();if(e.error)this.$(`coopOnline`).textContent=``,this.$(`coopRooms`).innerHTML=`<div class="coopNone">Room list unavailable (offline, or the server is not updated yet).</div>`;else{this.rooms=e.rooms||[];let t=this.rooms.length;this.$(`coopOnline`).textContent=`${e.searching} pilot${e.searching===1?``:`s`} looking for a quick match · ${t} open room${t===1?``:`s`}`,this.$(`coopRooms`).innerHTML=t?this.rooms.map(e=>`<div class="coopRm"><b>${e.mode===`versus`?`Versus`:`Team`}</b>${e.rated?`<i>rated</i>`:``}<span>${M_(e.host)} · ${e.players}/4</span><button class="hgBtn" data-code="${M_(e.code)}">Join</button></div>`).join(``):`<div class="coopNone">No open rooms right now. Create one, or try Quick match.</div>`}this.roomsTimer=setTimeout(()=>this.refreshRooms(),L_)}async quick(){this.busy||this.searching||!this.planeOk()||(this.me().rankOk?(await this.identity(),J.me()?(this.searching={since:Date.now()},this.render(),this.poll()):this.status(`Quick match needs the online server (offline right now).`)):this.status(`Quick match is rated: fly a normal plane (Creative planes over the limits can play in a room instead).`))}async poll(){let e=this.searching;if(!e)return;if(!this.isOpen){this.cancelSearch();return}let t=await J.mmFind();this.searching===e&&(t.error?(this.searching=null,this.status(`Quick match: ${F_(t.error)}`),this.render()):t.status===`matched`?(this.searching=null,this.connect(t)):(this.$(`coopSearchText`).innerHTML=`Looking for an opponent... <b>${z_(Date.now()-e.since)}</b><br><span style="color:var(--dim);font-size:12.5px">${t.searching} searching now. Close ratings first; after 30 s anyone.</span>`,e.timer=setTimeout(()=>this.poll(),I_)))}cancelSearch(){this.searching&&(clearTimeout(this.searching.timer),this.searching=null,J.mmCancel(),this.render(),this.refreshRooms())}async connect(e){let t=`${e.opponent.callsign} (${e.opponent.elo})`;this.busy=!0,this.render(),this.status(`Found ${t}. Connecting...`);let n={code:e.code,peer:e.peer,key:e.key},r=e=>{this.coop.end(),this.busy=!1,this.status(`${e} Searching again...`),this.quick()};try{if(e.peer===`h`){await this.coop.hostRoom(this.me(),`versus`,{assigned:n,quick:!0}),this.busy=!1,this.render(),this.status(`Found ${t}. Waiting for them to connect...`);let i=e.code;setTimeout(()=>{this.coop.isHost&&this.coop.net.code===i&&!this.coop.started&&this.coop.lobby.size===0&&r(`Could not connect to ${t}.`)},R_)}else await this.coop.joinRoom(e.code,this.me(),n),this.busy=!1,this.render(),this.status(`Connected to ${t}. Starting...`)}catch(e){r(`Could not connect to ${t} (${F_(e)})`)}}quickStart(){let e=this.coop;e.quick&&e.isHost&&!e.started&&e.lobby.size>=1&&!this.quickStarting&&(this.quickStarting=!0,setTimeout(()=>{this.quickStarting=!1,e.quick&&e.isHost&&!e.started&&e.lobby.size>=1&&this.start()},600))}status(e){this.$(`coopStatus`).textContent=e}async create(e=`team`){if(!this.busy&&this.planeOk()){this.busy=!0,await this.identity(),this.status(`Creating a room...`);try{let t=this.$(`coopPublic`).checked,n=await this.coop.hostRoom(this.me(),e,{isPublic:t});this.status(`${t?`Listed in Open rooms. `:``}Friends can also join with the code ${n}. Keep this tab in front while you play: the game runs on your computer.`)}catch(e){this.coop.end(),this.status(`Could not create a room. ${F_(e)}`)}this.busy=!1,this.render()}}async join(){let e=P_(this.$(`coopCode`).value);if(e.length!==4)this.status(`Room codes are 4 letters.`);else if(!this.busy&&this.planeOk()){this.busy=!0,await this.identity(),this.status(`Joining ${e}...`);try{await this.coop.joinRoom(e,this.me()),this.status(`Connected. Waiting for the host to start.`)}catch(e){this.coop.end(),this.status(`Could not join. ${F_(e)}`)}this.busy=!1,this.render()}}start(){let e=this.coop;!e.isHost||e.lobby.size<1||(e.me=this.me(),e.start(this.getMap()))}leaveOrClose(){this.searching?(this.cancelSearch(),this.status(`Search cancelled.`)):this.coop.role?(this.coop.end(),this.status(`You left the room.`),this.render(),this.refreshRooms()):this.close()}render(){let e=this.coop,t=!!e.role&&!this.busy&&!!e.net.code;this.$(`coopMenu`).style.display=t||this.busy||this.searching?`none`:``,this.$(`coopSearch`).style.display=this.searching?``:`none`,this.$(`coopRoom`).style.display=t?``:`none`,this.$(`coopClose`).textContent=this.searching?`Cancel`:e.role?`Leave room`:`Close`;let n=this.$(`coopStart`);if(n.style.display=t&&e.isHost?``:`none`,n.disabled=!(e.isHost&&e.lobby.size>=1),n.textContent=e.isHost&&e.lobby.size>=1?`Start (${1+e.lobby.size} players) ▶`:`Waiting for players...`,!t)return;this.$(`coopCodeShow`).textContent=e.net.code;let r=e.isHost?e.versus?e.rankInfo():null:e.rankFromHost;this.$(`coopMode`).textContent=e.versus?`Mode: Versus, every pilot for themselves · `+(r&&r.ranked?`rated (Elo)`:`not rated${r&&r.why?`: `+r.why:``}`):`Mode: Team (co-op against the waves)`;let i=e.isHost?e.lobbyForGuests():e.lobbyFromHost||[{peer:`h`,name:`Host`}],a=e.isHost?`h`:e.net.me&&e.net.me.peer;this.$(`coopList`).innerHTML=i.map((e,t)=>`<div class="coopP${e.peer===a?` me`:``}">${t+1}. ${M_(e.name)}${e.peer===`h`?` <span>host</span>`:``}${e.peer===a?` <span>you</span>`:``}</div>`).join(``)}},V_=()=>H.ladder,H_=(e,t,n)=>e+(t-e)*n,U_=new L(0,1,0),W_=[[`Rookie`,`Prop Trainer`],[`Cadet`,`Biplane`],[`Wingman`,`Stock Fighter`],[`Pilot`,`Gunship`],[`Veteran`,`Interceptor`],[`Ace`,`Long-Wing Scout`],[`Top Gun`,`Missile Boat`],[`Elite`,`Strike Fighter`],[`Legend`,`Flying Fortress`],[`Phantom`,`Delta Dart`]];function G_(e){let t=V_().skillAt;if(e>=t[t.length-1][0])return 1;for(let n=1;n<t.length;n++){let[r,i]=t[n];if(e<=r){let[a,o]=t[n-1];return o+(i-o)*(e-a)/(r-a)}}return 1}function K_(e){let t=V_(),n=Math.max(1,Math.floor(e)),r=G_(n),i=Math.max(0,n-t.skillCap),a=Math.min(1,Math.max(0,(n-3)/22)),[o,s]=W_[Math.min(W_.length-1,Math.floor((n-1)/3))];return{level:n,rank:o,plane:s,hp:Math.round(H_(t.hp[0],t.hp[1],r)*(1+i*t.hpPerLevel)),speed:H_(t.speed[0],t.speed[1],r),turn:H_(t.turn[0],t.turn[1],r),react:H_(t.react[0],t.react[1],r),tail:r,defend:H_(.25,1,r),breakDist:220,fireCone:H_(.1,.22,r),accuracy:H_(.35,.95,r),circleAim:H_(.4,1,r),weaveAim:H_(.2,.8,r),gunEvery:H_(t.gunEvery[0],t.gunEvery[1],r),gunDmg:H_(t.gunDmg[0],t.gunDmg[1],r)*(1+i*t.dmgPerLevel),gunSpeed:H_(600,850,r),range:H_(900,1300,r),jink:n>=4?{cone:H_(.12,.2,r),cd:H_(6,2,r),time:H_(.7,1,r),strength:H_(.8,1.4,r)}:null,flare:n>=3?H_(.25,.6,a):0,flareCd:H_(5,4,a),missile:n>=7?{cd:H_(14,7,r),dmg:H_(30,45,r)}:null}}function q_(e){let t=Math.max(1,Math.floor(e));return{biome:Wl[(t-1)%Wl.length],seed:7e3+t,weather:`clear`,daily:!1,day:null,ladder:t}}var J_=null,Y_=null,X_=700,Z_=class extends _f{constructor(e,t,n){super(e,`ace`,n),e.remove(this.mesh),this.bubble&&=(e.remove(this.bubble),null);let r=this.skill=K_(t),i=bp.find(e=>e.name===r.plane)||bp[0];this.mesh=km(i.parts).group,this.ceiling=_m(ep(i.parts)).ceiling,this.mesh.position.copy(this.pos),e.add(this.mesh),this.type=`duelist`,this.hp=this.maxHp=r.hp,this.radius=16,this.speed=r.speed,this.score=0,this.ramDamage=V_().ramDamage,this.want=new L(0,0,1),this.breakT=0,this.breakDir=null,this.gunT=1,this.missCd=r.missile?r.missile.cd*.6:0,this.flareCd=0,this.flares=[],this.onFlare=null}face(e){this.want.copy(e).normalize(),this.mesh.position.copy(this.pos),this.quat.setFromUnitVectors(new L(0,0,-1),this.want),this.mesh.quaternion.copy(this.quat),this.vel.copy(this.want).multiplyScalar(this.speed)}remove(){super.remove();for(let e of this.flares)this.scene.remove(e.m);this.flares.length=0}update(e,t,n){if(this.updateFlares(e),!this.alive)return;this.t+=e;let r=this.skill,i=t.pos.clone().sub(this.pos),a=i.length()||1;t.forward().multiplyScalar(t.speed);let o=this.leadPoint(t,e),s=t.alive&&this.circling(),c=t.forward(),l=this.vel.lengthSq()>1?this.vel.clone().normalize():this.want.clone(),u=t.alive&&a<1e3&&-i.dot(c)/a>Math.cos(.45),d=u&&l.dot(i)/a>.5,f;if(!t.alive)f=this.orbitDesired(t,600,120);else if(this.breakT>0)this.breakT-=e,f=this.breakDir.clone();else if(u&&!d){let e=t.right(),n=Math.sign(this.pos.clone().sub(t.pos).dot(e))||1,i=e.multiplyScalar(n).addScaledVector(c,-.6).add(new L(0,.15,0)).normalize();f=o.clone().sub(this.pos).normalize().lerp(i,r.defend).normalize()}else if(d&&a<r.breakDist){this.breakT=1.2;let e=i.clone().cross(U_).normalize().multiplyScalar(Math.random()<.5?1:-1);this.breakDir=i.clone().multiplyScalar(-1/a).add(e).add(new L(0,.45,0)).normalize(),f=this.breakDir.clone()}else{let e=t.pos.clone().addScaledVector(t.forward(),-320),n=t.pos.clone().lerp(e,r.tail),i=s?0:Math.min(1,Math.max(0,(a-500)/600));f=o.clone().lerp(n,i).sub(this.pos).normalize()}let p=this.speed,m=this.vel.lengthSq()>1&&i.dot(this.vel)/(a*this.vel.length())>.7;if(t.alive&&m&&a<900&&this.breakT<=0&&(p=Math.max(this.speed*.6,Math.min(this.speed,t.speed+(a-350)*.6))),r.jink&&t.alive){if(this.jinkCd>0&&(this.jinkCd-=e),this.jinkT>0)this.jinkT-=e,f=f.multiplyScalar(.3).add(this.jinkDir).normalize(),p*=1.12;else if(this.jinkCd<=0&&a<1e3){let e=t.forward();if(-i.dot(e)/a>Math.cos(r.jink.cone)){this.jinkT=r.jink.time,this.jinkCd=r.jink.cd;let t=e.clone().cross(U_).normalize().multiplyScalar(Math.random()<.5?1:-1);t.y=(Math.random()-.3)*.6,this.jinkDir=t.normalize().multiplyScalar(r.jink.strength)}}}this.want.lerp(f,Math.min(1,e/r.react)).normalize(),this.steer(e,this.want.clone(),r.turn,p),this.mesh.position.copy(this.pos);let h=new L(0,0,-1).applyQuaternion(this.quat),g=o.clone().sub(this.pos).normalize(),_=h.dot(g)>Math.cos(r.fireCone+(s?.7*r.circleAim:0));if(this.gunT>0&&(this.gunT-=e),this.gunT<=0&&t.alive&&_&&a<r.range*bd.vis&&(this.gunT=r.gunEvery,this.shootAt(t,n,this.pos.clone().addScaledVector(h,18),r.gunSpeed,r.gunDmg,r.accuracy)),r.missile&&(this.missCd>0&&(this.missCd-=e),this.missCd<=0&&t.alive&&a<H.missile.lockRange*bd.vis&&h.dot(i)/a>Math.cos(H.missile.lockCone)&&(this.missCd=r.missile.cd,n.addPvpMissile({pos:this.pos.clone().addScaledVector(h,20),dir:h,target:t,dmg:r.missile.dmg,owner:`ai`,mine:!0}))),this.flareCd>0&&(this.flareCd-=e),this.flareT>0){this.flareT-=e;for(let e of n.missiles)e.target===this&&e.pos.distanceToSquared(this.pos)<X_*X_&&(e.target=null)}if(r.flare>0&&this.flareCd<=0){for(let e of n.missiles)if(!(e.target!==this||e.flareRolled)&&!(e.pos.distanceToSquared(this.pos)>144400)&&(e.flareRolled=!0,!(Math.random()>=r.flare))){for(let e of n.missiles)e.target===this&&e.pos.distanceToSquared(this.pos)<X_*X_&&(e.target=null);this.flareCd=r.flareCd,this.flareT=V_().flareBurn,this.dropFlare();break}}}leadPoint(e,t){let n=this.skill,r=e.speed,i=e.forward();if(this.prevPF&&t>0){let e=this.prevPF.clone().cross(i),n=Math.min(1,e.length()),r=Math.asin(n)/t;this.turnW=(this.turnW||0)+(r-(this.turnW||0))*Math.min(1,t*4),n>1e-5&&(this.turnAxis=e.multiplyScalar(1/n)),this.circleT=r>.8&&Math.abs(r-this.turnW)<.4?(this.circleT||0)+t:0}this.prevPF=i.clone();let a=i.clone().multiplyScalar(r);this.vAvg=this.vAvg?this.vAvg.lerp(a,Math.min(1,t/1.2)):a.clone();let o=a.clone().lerp(this.vAvg,n.weaveAim),s=qd(this.pos,n.gunSpeed,e.pos,o)||e.pos.clone(),c=this.turnW||0;if(!this.circling()||!this.turnAxis||!(n.circleAim>0))return s;let l=this.turnAxis.clone().cross(i),u=t=>e.pos.clone().addScaledVector(i,r/c*Math.sin(c*t)).addScaledVector(l,r/c*(1-Math.cos(c*t))),d=e.pos.distanceTo(this.pos)/n.gunSpeed,f=u(d);for(let e=0;e<3;e++)d=f.distanceTo(this.pos)/n.gunSpeed,f=u(d);return s.lerp(f,n.circleAim)}circling(){return(this.circleT||0)>3}dropFlare(){for(let e=0;e<4;e++){J_||(J_=new Zi(3,6,4),Y_=new Hr({color:16765562}));let e=new B(J_,Y_);e.position.copy(this.pos),this.scene.add(e);let t=this.vel.clone().multiplyScalar(-.2).add(new L((Math.random()-.5)*60,-40-Math.random()*30,(Math.random()-.5)*60));this.flares.push({m:e,v:t,t:1.6})}this.onFlare&&this.onFlare()}updateFlares(e){for(let t=this.flares.length-1;t>=0;t--){let n=this.flares[t];n.t-=e,n.m.position.addScaledVector(n.v,e),n.t<=0&&(this.scene.remove(n.m),this.flares.splice(t,1))}}},Q_=class{constructor(){this.level=0,this.active=!1}begin(e){this.level=Math.max(1,Math.floor(e)),this.skill=K_(this.level),this.me=0,this.ai=0,this.result=null,this.roundT=0,this.round=1,this.clock=0,this.active=!0}end(){this.active=!1}aiDown(){return this.point(`me`)}playerDown(){return this.point(`ai`)}timeLeft(){return Math.max(0,V_().roundTime-this.clock)}point(e){return this.result||this.roundT>0||(this[e]++,this.lastPoint=e,this[e]>=V_().killsToWin?this.result=e===`me`?`won`:`lost`:this.roundT=V_().roundDelay),this.result}tick(e,t=1,n=1){return this.result?null:this.roundT<=0?(this.clock+=e,this.clock<V_().roundTime?null:(this.timeWin=null,this.lastPoint=null,this.draws=(this.draws||0)+1,this.roundT=V_().roundDelay,`time`)):(this.roundT-=e,this.roundT<=0?(this.roundT=0,this.round++,this.clock=0,this.timeWin=null,`round`):null)}aiStart(e){let t=this.round%2?1:-1;return new L(e.x+t*V_().startDist,Math.max(e.y,tu())+40,e.z-150)}aiFacing(){return new L(0,0,-1)}tag(){let e=this.skill;return`AI LADDER · LEVEL ${this.level} · ${e.rank.toUpperCase()} (${e.plane.toUpperCase()}) · YOU ${this.me} - ${this.ai} AI · FIRST TO ${V_().killsToWin}`}};await K.load();var $_=new In;$_.background=new z(9422568),$_.fog=new Fn(9422568,H.world.fogNear,H.world.fogFar);var ev=Kg();W.update(ev),ev&&Rf();var tv=new Wa(H.camera.fov,W.w/W.h,1,12e3),nv=new Fl({antialias:!0,canvas:document.getElementById(`gl`)});ev&&document.body.classList.add(`touch`),nv.setPixelRatio(Math.min(devicePixelRatio,ev?1.5:2)),nv.setSize(W.w,W.h);var rv=new Ma(13625599,3820083,.95);$_.add(rv);var iv=new qa(16773848,1.15);iv.position.set(600,1200,400),$_.add(iv);var av=new Gg($_,iv);av.setEnabled(Im.high),Im.onChange(()=>av.setEnabled(Im.high));var ov=(e,t,n)=>{let r=(e,t)=>e>>t&255,i=i=>Math.round(r(e,i)+(r(t,i)-r(e,i))*n)<<i;return i(16)|i(8)|i(0)},sv=e=>(e.length?Math.max(...e.map(e=>Math.hypot(e.x,e.y,e.z))):0)*5+5,cv=e=>Math.max(H.camera.dist,sv(e)*1.25+10)/H.camera.dist,lv=1,uv=()=>(lv-1)*H.camera.dist,dv=Md,fv=document.getElementById(`flash`);function pv(e){Au($_,e),bd.set($_,e.weather,e.seed);let t=ud[e.weather]||ud.clear,n=Hl[e.biome]||Hl.forest,r=t.tint==null?n.sky:ov(n.sky,t.tint,.7);$_.background=new z(r),$_.fog=new Fn(r,t.fog[0]+uv(),t.fog[1]+uv()),av.setLook(r,e.weather);let i=1-(t.dark||0);rv.intensity=.95*i,iv.intensity=1.15*i;let a=pd(e.weather);iv.position.set(...a.pos),iv.color&&iv.color.setHex(a.color),rv.color&&rv.color.setHex(md(e.weather)),dv=e,document.getElementById(`mapName`).textContent=Nd(e)}pv(Md);var Y=new Id($_),X=new Zd($_),mv=new Of($_),hv=new Tf($_),gv=new wf($_),_v=new vg($_),vv=new Pg($_);X.onFire=(e,t)=>{Um.shot(t.length),vv.muzzle(e,t)},X.onLaunch=()=>Um.launch();function yv(e,t=1,n=null){vv.boom(e,t,n);let r=e.distanceTo(tv.position),i=e.clone().sub(tv.position),a=new L(1,0,0).applyQuaternion(tv.quaternion);Um.boom(t,r,r>1?i.dot(a)/r:0),r<150*t&&(Ev=Math.max(Ev,.06*t))}for(let e of[`pointerdown`,`keydown`,`touchend`])addEventListener(e,()=>Um.unlock(),{capture:!0,passive:!0});var bv=new Hf,xv=0,Sv=K.data.bestScore,Cv=0,wv=`Stock Fighter`,Tv=!1,Ev=0,Dv=`hangar`,Ov=!0,kv=null,Av=null,jv=!1,Mv=[],Nv=!1,Pv=0,Z={bullet:0,ram:0,drone:0,terrain:0,t:0};function Fv(){Z.bullet=0,Z.ram=0,Z.drone=0,Z.terrain=0,Z.t=0}var Iv=Object.create(null);addEventListener(`keydown`,e=>{let t=e.key.toLowerCase();if(!(Jb||Yb)){if(Dv===`hangar`)Pb.onKey(e);else if(t!==`1`&&t!==`2`||!rx(t)){if(Iy)(t===`escape`||t===`p`)&&Wy();else if((t===`escape`||t===`p`)&&Ry())Vy();else{if($.active){if(t===`escape`||t===`h`&&Tv){wy(t===`h`);return}if(t===`r`&&Tv&&$.isHost){$.start(dv);return}if(t===`r`||t===`n`||t===`h`){Iv[t]=!0;return}}jv&&t===`h`?Ny():Q.active&&Tv&&(t===`r`||t===`n`)?t===`r`&&ob():(Iv[t]=!0,[` `,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`].includes(t)&&e.preventDefault(),t===`r`&&Tv&&py(),t===`h`&&Tv&&Ny(),t===`n`&&Tv&&hy(Sp(wv,Qb)))}}}}),addEventListener(`keyup`,e=>{Iv[e.key.toLowerCase()]=!1});function Lv(){tv.aspect=W.w/W.h,tv.updateProjectionMatrix(),nv.setSize(W.w,W.h),Rv&&(Pb.resize(),document.getElementById(`hgFlip`).style.display=W.rot&&!W.sensor?``:`none`,Bb&&Bb.refresh())}var Rv=!1;W.onChange=Lv,addEventListener(`resize`,()=>{W.update(ev)||Lv()}),typeof document.addEventListener==`function`&&document.addEventListener(`gesturestart`,e=>e.preventDefault());function zv(){let e={pitchUp:Iv.w||Iv.arrowup,pitchDown:Iv.s||Iv.arrowdown,rollLeft:Iv.a||Iv.arrowleft,rollRight:Iv.d||Iv.arrowright,yawLeft:Iv.q,yawRight:Iv.e,throttleUp:Iv.shift,throttleDown:Iv.control||Iv.ctrl,fire:Iv[` `],missile:Iv.f},t=[];if(Bb&&t.push(Bb.input()),Bv.active&&t.push(Bv.input(K.data.controls.padInvertY)),!t.length)return e;let n=e=>e===!0?1:+e||0,r={};for(let i in e)r[i]=Math.max(n(e[i]),...t.map(e=>n(e[i])));return r}var Bv=new s_,Vv=[`pauseResume`,`pauseRestart`,`pauseEnd`,`pauseHangar`,`pauseSound`,`pausePad`,`pauseSfx`,`pmVol`,`pmPlay`],Hv=[`pauseSfx`,`pmVol`],Uv=[`overR`,`overN`,`overH`],Wv=null,Gv=0,Kv=0,qv=!1,Jv=-1e9;function Yv(){Bv.poll(),Bv.active&&(Bv.down.size||Bv.axes.slice(0,2).some(e=>Math.abs(e)>.3))&&(Jv=performance.now()),Bv.active!==qv&&(qv=Bv.active,document.body.classList.toggle(`pad`,Bv.active),Bv.active&&Dv===`hangar`?Pb.toast(`Controller connected. START: sortie (building needs the mouse)`,!0):Bv.active&&bv.message(`CONTROLLER CONNECTED`,1.5),Iy&&Iy.count===null&&Xv()),Bv.lost&&performance.now()-Jv<1e4&&Vy();let e=e=>document.getElementById(e),t=Dv===`hangar`?null:Iy?Iy.count===null?Vv:null:Tv?Uv:null;if(t!==Wv){if(Wv)for(let t of Wv)e(t).classList.remove(`padPick`);Wv=t,Gv=0,Kv=performance.now()}if(!Bv.active){if(t)for(let n of t)e(n).classList.remove(`padPick`);return}if(Dv===`hangar`){Pb.modalOpen()?Bv.hit(e_.B)&&Pb.onKey({key:`Escape`}):Bv.hit(e_.START)&&(Bv.swallow(),Pb.trySortie());return}if(!t){Bv.hit(e_.START)&&!Iy&&(Ry()?Vy():$.active&&wy());return}let n=t.filter(t=>e(t).style.display!==`none`&&(!t.startsWith(`pm`)||e(`pauseMusic`).classList.contains(`show`)));if(!n.length)return;let r=Hv.includes(n[Gv])?e(n[Gv]):null;r&&Bv.nav&&Bv.side&&(r.value=Math.max(0,Math.min(100,+r.value+Bv.nav*10)),r.oninput(),r.onchange&&r.onchange(),Bv.nav=0),Gv=((Gv+Bv.nav)%n.length+n.length)%n.length;for(let r of t)e(r).classList.toggle(`padPick`,r===n[Gv]);if(Iy&&(Bv.hit(e_.B)||Bv.hit(e_.START)))Bv.swallow(),Wy();else if(Bv.hit(e_.A)&&(Iy||performance.now()-Kv>800)){Bv.swallow();let t=e(n[Gv]);t.onclick&&t.onclick()}}function Xv(){let e=document.getElementById(`pausePad`);e.style.display=Bv.active?``:`none`,e.textContent=`Controller: stick ${K.data.controls.padInvertY?`back (down)`:`up`} = climb`}var Zv=(e,t)=>(Um.pickup(),xf(e,t));function Qv(e,t,n){let r=e.hurt(t);e.type===`boss`&&e.alive&&!e.halfSupply&&H.enemy.boss.halfHealthSupply&&e.hp<=e.maxHp*.5&&(e.halfSupply=!0,hv.spawn(e.pos.clone().add(new L(60,-40,0)),`heal`),hv.spawn(e.pos.clone().add(new L(-60,-40,0)),`missile`),bv.message(`BOSS AT 50% · SUPPLY DROP`,2.2)),r&&yv(e.pos,e.type===`boss`?3:e.type===`bomber`?2:1,e.vel),r&&!kv&&(xv+=e.score,Cv++,xv>Sv&&!Nv&&(Sv=xv),hv.spawn(e.pos.clone(),null,e.alwaysDrops),e.type===`boss`&&(bv.message(`BOSS DOWN!`,2.5),Ev=.6))}function $v(e,t=`ENEMY FIRE`,n=null){$.active&&$.versus&&$.vs.onHit(n);let r=Y.hp;if(Y.hurt(e,t)){Um.hurt();let e=r-Y.hp;t===`COLLISION`?Z.ram+=e:t===`DRONE`?Z.drone+=e:t===`LIGHTNING`?Z.terrain+=e:Z.bullet+=e,Ev=.25,Y.alive||ey()}}function ey(){Q.active?lb(Q.playerDown(),`ai`):$.active?Ev=.5:ry()}var ty=null;function ny(){let e=$.active&&!Y.alive&&!Tv,t=document.getElementById(`coopDown`);if(!e){ty!==null&&(t.style.display=`none`,ty=null);return}if(performance.now()-Ty>3e3&&(document.getElementById(`coopDownLeave`).textContent=$.versus?`Leave`:`Leave co-op`),$.versus){let e=$.vs,n=Math.max(1,Math.ceil(e.respawnT)),r=e.killedBy?`SHOT DOWN BY ${e.name(e.killedBy).toUpperCase()}`:`YOU WENT DOWN`,i=r+`|Back in the air in ${n} s.`;i!==ty&&(document.getElementById(`coopDownT`).textContent=r,document.getElementById(`coopDownSub`).textContent=`Back in the air in ${n} s.`,ty=i),t.style.display=`block`;return}document.getElementById(`coopDownT`).textContent=`YOU ARE DOWN`;let n=$.spectateTarget(),r=$.enemyList().filter(e=>e.alive).length,i=`Back in the fight when the next wave starts${r?` (${r} enem${r===1?`y`:`ies`} left in this one)`:``}.`+(n?` Watching ${n.name}.`:``);i!==ty&&(document.getElementById(`coopDownSub`).textContent=i,ty=i),t.style.display=`block`}function ry(){jv?(Y.reset(),Ov=!0,bv.message(`CRASHED · TRY AGAIN`,1.6)):kv?(kv.respawn(),Ov=!0,bv.message(`CRASHED · TRY AGAIN`,2)):Tv||(Tv=!0,ex(),a({type:`phase`,playing:!1}),i()&&xv>0&&!Q.active&&!$.active?(Jb=!0,o(`bonus`).then(e=>{Jb=!1,e&&(xv=Math.round(xv*(1+Ub/100))),iy(),e&&(document.getElementById(`finalScore`).textContent=`${xv} (+${Ub}% mission bonus)`)})):iy())}function iy(){let e=ay(),t=e=>document.getElementById(e);t(`finalPlane`).textContent=wv;let n=K.planeRecord(wv);t(`finalPlaneBest`).textContent=n?`(best with it: wave ${n.bestWave})`:``,Nv?dy(t(`finalRank`)):fy(t(`finalRank`)),oy(e)}function ay(){let e=X.shotsFired?X.shotsHit/X.shotsFired*100:0;return Nv||K.recordRun({score:xv,wave:mv.wave,kills:Cv,plane:wv,detail:{parts:Mv,map:Nd(dv),build:H.build,time:Math.round(Z.t),acc:Math.round(e),cause:Y.deathCause||`ENEMY FIRE`,dmg:{fire:Math.round(Z.bullet),ram:Math.round(Z.ram),drone:Math.round(Z.drone),terrain:Math.round(Z.terrain)}}}),Sv=K.data.bestScore,e}function oy(e){let t=e=>document.getElementById(e);t(`over`).style.display=`flex`,t(`finalScore`).textContent=xv,t(`finalWave`).textContent=mv.wave,t(`finalBest`).textContent=Sv;let n={BLADE:`CUT DOWN BY A BLADE`,ENDED:`YOU ENDED THE RUN`,TERRAIN:`CRASHED INTO THE GROUND`,BUILDING:`FLEW INTO A BUILDING`,TREE:`FLEW INTO A TREE`,COLLISION:`MID-AIR COLLISION`,DRONE:`HIT BY A DIVE DRONE`,LIGHTNING:`STRUCK BY LIGHTNING`};t(`finalCause`).textContent=n[Y.deathCause]||`SHOT DOWN BY ENEMY FIRE`;let r=Z.bullet+Z.ram+Z.drone+Z.terrain||1,i=e=>Math.round(e/r*100)+`%`;t(`dmgBullet`).textContent=i(Z.bullet),t(`dmgRam`).textContent=i(Z.ram),t(`dmgDrone`).textContent=i(Z.drone),t(`dmgTerrain`).textContent=i(Z.terrain),t(`finalCrashes`).textContent=Y.treeHits||0,t(`finalTime`).textContent=Z.t.toFixed(0)+`s`,t(`finalAcc`).textContent=e.toFixed(0)+`%`}var sy=null,cy=0,ly=null;function uy(){let e=++cy;sy=null,Promise.resolve().then(async()=>{if(e!==cy||jv||kv||$.role||!(dv.daily||Q.active)||!J.enabled())return;ly&&await ly.catch(()=>{});let t=await J.runStart();e===cy&&(sy=t)})}function dy(e){if(e.textContent=`Creative plane: not on the normal boards, not saved`,!J.enabled()||Z.t<30||xv<=0)return null;if(!dv.daily)return e.textContent=`Creative plane: only today's map counts for the Creative board`,null;let t=sy;if(sy=null,!t)return e.textContent=`Creative board: the game was offline at take-off, so this run is not on it`,null;e.textContent=`Creative board: sending...`;let n=X.shotsFired?X.shotsHit/X.shotsFired*100:void 0;return ly=J.creativeSubmit({score:xv,wave:mv.wave,time:Z.t,load:Pv,day:dv.day,ticket:t,acc:n}).then(t=>(e.textContent=t.error?`Creative board: ${t.error===`offline`?`offline`:t.error}`:t.rank?`Creative board (load ${Pv}): ${t.newBest?`new best! `:``}#${t.rank} of ${t.total}`:`Creative board: run saved. Lock in your callsign to be listed`,t))}function fy(e){if(e.textContent=``,!J.enabled()||Z.t<30||xv<=0)return null;if(!dv.daily)return e.textContent=`Only today's map counts for the leaderboard`,null;let t=sy;if(sy=null,!t)return e.textContent=`Leaderboard: the game was offline at take-off, so this run is not ranked`,null;e.textContent=`Leaderboard: sending...`;let n=X.shotsFired?X.shotsHit/X.shotsFired*100:void 0,r={score:xv,wave:mv.wave,time:Z.t,plane:wv,day:dv.day,acc:n,ticket:t,parts:Rp(Mv)};return ly=J.submit(r).then(t=>{if(t.error)return e.textContent=t.error===`offline`?`Leaderboard offline`:`Leaderboard: ${t.error}`,t;if(t.held)return e.textContent=`This run looked too good to be true, so it was kept off the board. If it was real, ask the admin.`,t;if(Pb.sendGrade(Mv),Pb.ranks={all:{rank:t.rank,total:t.total},daily:t.daily?{rank:t.daily.rank,total:t.daily.total}:null},t.rank===null)return e.textContent=`Run saved. Lock in your callsign in the hangar to appear on the leaderboard`,t;let n=t.daily,r=n?`Today's map: ${n.newBest?`new best! `:``}rank #${n.rank} of ${n.total}`:``,i=`all time #${t.rank} of ${t.total}`;return e.textContent=r?`${r} · ${i}`:`Leaderboard: ${i}`,t})}function py(){Uy(),Tv=!1,document.getElementById(`over`).style.display=`none`,xv=0,Cv=0,Fv(),Y.reset(),X.clear(),hv.clear(),gv.clear(),_v.clear(),mv.reset(),ld(),uy(),Ov=!0,qb.power=qb.heal=!1,ex(),a({type:`phase`,playing:!0}),bv.message(`${wv.toUpperCase()} · TAKE OFF`,1.8)}function my(){return!$.role||$.started?!1:(Pb.toast(`You are in a multiplayer room: start it or leave it first`),Ib.open(),!0)}function hy(e){Dv===`hangar`&&my()||($.role&&Dy(!1),Pb.bp=e,Pb.save(),gy(e,Pb.selectedMap()))}function gy(e,t=dv){ib(),lv=cv(e.parts),pv(t),wv=e.name||`Custom`,Mv=e.parts.map(e=>[e.type,e.x,e.y,e.z]),jv=!1;let n=ep(e.parts);Nv=n.load>n.budget||Zf(e.parts)>0,Pv=Math.round(n.load),ky(Nv?dv.daily?`CREATIVE PLANE &nbsp;·&nbsp; CREATIVE BOARD`:`CREATIVE PLANE &nbsp;·&nbsp; JUST FOR FUN (CREATIVE BOARD: TODAY'S MAP ONLY)`:``),Av&&=(document.getElementById(`hgTip`).style.display=`none`,null),document.getElementById(`planeName`).textContent=wv;let r=_m(ep(e.parts)),{group:i,propellers:a}=km(e.parts);Y.applySpec(r,i,a),Pb.exit(),Dv=`flight`;for(let e in Iv)Iv[e]=!1;document.getElementById(`hud`).style.display=``,Bb&&(Bb.show(!0),document.getElementById(`tExit`).style.display=`none`,document.getElementById(`tPause`).style.display=``),by(),py()}function _y(e,t,n){if(Ib.close(),gy(Cp(Pb.bp),e),Nv=!0,document.body.classList.toggle(`vs`,$.versus),$.versus){let e=H.versus;if(ky(ev?``:`VERSUS &nbsp;·&nbsp; FIRST TO ${e.killsToWin} &nbsp;·&nbsp; ESC TWICE: LEAVE`),Bb){let e=document.getElementById(`tExit`);e.textContent=`Leave`,e.style.display=``,document.getElementById(`tPause`).style.display=`none`}Sb=null,bv.message(`VERSUS · ${n} PILOTS`,3,`First to ${e.killsToWin} kills, or the most kills in ${Math.round(e.timeLimit/60)} minutes. `+($.vs.ranked?`Rated match (Elo).`:`Not rated: ${$.vs.why}.`))}else{if(ky(`CO-OP &nbsp;·&nbsp; ${n} PLAYERS &nbsp;·&nbsp; `+(ev?`NOT RANKED`:`ESC TWICE: LEAVE`)),Bb){let e=document.getElementById(`tExit`);e.textContent=`Leave`,e.style.display=``,document.getElementById(`tPause`).style.display=`none`}Y.pos.x+=(t-(n-1)/2)*90,Y.syncMesh(),bv.message(`CO-OP · ${n} PLAYERS`,2.5,`Enemies scale with the team. If you go down, you are back next wave.`)}}function vy(){let e=$.spectateTarget();Y.reset(),e&&(Y.pos.copy(e.pos).add(new L(0,40,0)).addScaledVector(e.up().cross(e.forward()),70),Y.pos.y=Math.max(Y.pos.y,fu(Y.pos.x,Y.pos.z)+200),Y.quat.copy(e.quat),Y.syncMesh()),Ov=!0}function yy(e){Tv=!0;let t=e=>document.getElementById(e);t(`over`).style.display=`flex`,t(`finalCause`).textContent=`THE WHOLE TEAM IS DOWN`,t(`finalScore`).textContent=e.score,t(`finalWave`).textContent=e.wave,t(`finalBest`).textContent=Sv,t(`finalPlane`).textContent=wv,t(`finalPlaneBest`).textContent=``,t(`finalRank`).textContent=$.isHost?`Co-op runs are not ranked`:`Co-op runs are not ranked · waiting for the host to start again`,by();let n=Z.bullet+Z.ram+Z.drone+Z.terrain||1,r=e=>Math.round(e/n*100)+`%`;t(`dmgBullet`).textContent=r(Z.bullet),t(`dmgRam`).textContent=r(Z.ram),t(`dmgDrone`).textContent=r(Z.drone),t(`dmgTerrain`).textContent=r(Z.terrain),t(`finalCrashes`).textContent=Y.treeHits||0,t(`finalTime`).textContent=Z.t.toFixed(0)+`s`;let i=X.shotsFired?X.shotsHit/X.shotsFired*100:0;t(`finalAcc`).textContent=i.toFixed(0)+`%`}function by(){let e=e=>document.getElementById(e),t=$.active,n=t&&$.versus;if(e(`overR`).textContent=n?`Rematch`:t?`Play again (same team)`:`Fly again`,e(`overR`).style.display=t&&!$.isHost?`none`:``,e(`overN`).style.display=t?`none`:``,e(`overH`).textContent=n?`Leave`:t?`Leave co-op`:`Hangar`,e(`overKeys`).innerHTML=t?$.isHost?`<b>R</b> ${n?`rematch`:`play again with the same team`} &nbsp;·&nbsp; <b>H</b> leave`:`<b>H</b> leave`:xy,n||(e(`over`).classList.remove(`vs`),e(`overTitle`).textContent=`SHOT DOWN`,e(`overTitle`).style.color=``),Q.active){let t=Q.result===`won`;e(`overR`).textContent=t?`Level ${Q.level+1}`:`Try again`,e(`overN`).style.display=`none`,e(`overH`).textContent=`Hangar`,e(`overKeys`).innerHTML=`<b>R</b> ${t?`next level`:`try this level again`} &nbsp;·&nbsp; <b>H</b> hangar`}}var xy=document.getElementById(`overKeys`).innerHTML,Sy=0,Cy=()=>Bv.active?`Start`:`Esc`;function wy(e=!1){e||Tv||performance.now()-Sy<2500?Dy():(Sy=performance.now(),$.versus&&$.vs.leavingLoses?bv.message(`LEAVING NOW COUNTS AS A LOSS`,2.5,`You would be placed last and lose rating. Press ${Cy()} again to leave anyway.`):bv.message($.versus?`PRESS ${Cy().toUpperCase()} AGAIN TO LEAVE THE MATCH`:`PRESS ${Cy().toUpperCase()} AGAIN TO LEAVE CO-OP`,2.5))}var Ty=0;function Ey(){let e=document.getElementById(`coopDownLeave`);$.versus&&$.vs.leavingLoses&&performance.now()-Ty>3e3?(Ty=performance.now(),e.textContent=`Tap again: counts as a loss`):Dy()}function Dy(e=!0){$.end(),document.body.classList.remove(`vs`),Bb&&(document.getElementById(`tExit`).textContent=`Hangar`),e&&Ny()}function Oy(e){Dv===`hangar`?(Pb.toast(e,!0),Ib.render()):bv.message(e.toUpperCase(),2.5)}function ky(e){let t=document.getElementById(`testTag`);t.innerHTML=e,t.style.display=e?`block`:`none`}function Ay(e){my()||(gy(e,Pb.selectedMap()),jv=!0,ky(ev?`TEST FLIGHT &nbsp;·&nbsp; NO ENEMIES`:`TEST FLIGHT &nbsp;·&nbsp; NO ENEMIES &nbsp;·&nbsp; H: HANGAR &nbsp;·&nbsp; ESC: MENU`),Bb&&(document.getElementById(`tExit`).style.display=``),bv.message(`TEST FLIGHT`,2,`No enemies · crashing is free · H: back to the hangar · Esc: menu`))}function jy(){$.role&&my()||(gy(Cp(rp),Md),kv=new Sg({plane:Y,waves:mv,drops:hv,weapons:X,scene:$_,touch:ev,pad:()=>Bv.active}),bv.message(`TRAINING`,2))}function My(){kv&&(kv.close(),kv=null,K.setFlag(`tutorialDone`),Ny())}function Ny(){Uy(),ex(),a({type:`phase`,playing:!1}),ib(),Dv=`hangar`,jv=!1,ky(``),Tv=!1,document.getElementById(`over`).style.display=`none`,document.getElementById(`hud`).style.display=`none`,Bb&&Bb.show(!1),X.clear(),hv.clear(),gv.clear(),_v.clear(),vv.clear(),mv.reset(),Pb.enter(),!K.data.hangarTipsDone&&!Av&&(Av=new Tg(()=>{Av=null,K.setFlag(`hangarTipsDone`)},ev)),Pb.refreshRanks()}function Py(){document.getElementById(`hgInstallBox`).style.display=`block`}var Fy=typeof matchMedia==`function`&&(matchMedia(`(display-mode: standalone)`).matches||matchMedia(`(display-mode: fullscreen)`).matches)||typeof navigator<`u`&&navigator.standalone===!0,Iy=null,Ly=3,Ry=()=>Dv===`flight`&&!Tv&&!$.active,zy=()=>!jv&&!kv,By={};function Vy(){if(Ry()){Iy||={count:null},Iy.count=null;for(let e in Iv)Iv[e]=!1;Bb&&Bb.release(),Hy()}}function Hy(){let e=e=>document.getElementById(e);e(`pauseBox`).style.display=`flex`,e(`pauseMenu`).style.display=``,e(`pauseCount`).style.display=`none`;let t=zy();for(let n of[`pauseRestart`,`pauseEnd`])e(n).style.display=t?``:`none`,Ky(n);e(`pauseHangar`).style.display=t?`none`:``,e(`pauseHangar`).textContent=kv?`Skip training`:`Back to the hangar`,e(`pauseInfo`).textContent=Q.active?`AI Ladder · level ${Q.level} · you ${Q.me} - ${Q.ai} AI`:t?`Wave ${mv.wave} · score ${xv}`+(dv.daily&&!Nv?` · today's map (ranked)`:``):jv?`Test flight`:`Training`,e(`pausePerf`).textContent=Im.readout(),e(`pauseSound`).textContent=`Sound: ${Um.on()?`ON`:`OFF`}`,e(`pauseSfx`).value=Math.round((Um.on()?Um.vol():0)*100),Hb(),Xv(),e(`pauseNote`).textContent=Q.active?`Restart starts this level over. End run goes back to the hangar (your ladder progress is kept).`:t?`Restart and End run need two clicks. Both count like being shot down: this run's score is saved.`:``}function Uy(){Iy=null,document.getElementById(`pauseBox`).style.display=`none`}function Wy(){Iy&&Iy.count===null&&(zy()?(Iy.count=Ly,document.getElementById(`pauseMenu`).style.display=`none`,document.getElementById(`pauseCount`).style.display=``):Uy())}var Gy={pauseRestart:`Restart`,pauseEnd:`End run`};function Ky(e){By[e]=0,document.getElementById(e).textContent=Gy[e],document.getElementById(e).classList.remove(`armed`)}function qy(e,t){let n=performance.now();if(By[e]&&n-By[e]<3e3){Ky(e),t();return}By[e]=n;let r=document.getElementById(e);r.textContent=e===`pauseRestart`?`Click again to restart`:`Click again to end the run`,r.classList.add(`armed`)}function Jy(){if(Uy(),Q.active){rb(Q.level);return}Nv?dy({textContent:``}):(ay(),fy({textContent:``}));let e=xv;py(),e>0&&!Nv&&bv.message(`LAST RUN SAVED · ${e}`,1.8,`${wv.toUpperCase()} · TAKE OFF`)}function Yy(){Uy(),Q.active?Ny():(Y.deathCause=`ENDED`,ry())}typeof document.addEventListener==`function`&&document.addEventListener(`visibilitychange`,()=>{document.hidden&&Vy()});var Q=new Q_,Xy=null,Zy=0,Qy=0,$y={n:0,perDay:15,level:0},eb=()=>$y.n>=$y.perDay;function tb(){if(!Xy)return;Xy.remove();let e=mv.enemies.indexOf(Xy);e>=0&&mv.enemies.splice(e,1),Xy=null}function nb(){tb(),Xy=new Z_($_,Q.level,Q.aiStart(Y.pos)),Xy.face(Q.aiFacing()),Xy.onFlare=()=>bv.message(`FLARES · YOUR MISSILE WAS DECOYED`,1.2),mv.enemies.push(Xy)}function rb(e){if(Dv===`hangar`&&my())return;$.role&&Dy(!1);let t=Cp(Pb.bp),n=ep(t.parts);if(n.load>n.budget||Zf(t.parts)>0){Dv!==`hangar`&&Ny(),Pb.toast(`A Creative plane over the load budget or the build area cannot fly the AI Ladder`);return}gy(t,q_(e)),Y.P.missileReload>0&&(Y.P.missileReload*=H.ladder.reloadPerPylon/H.missile.reloadPerPylon),Q.begin(e),Zy=0,Qy=0,X.missileMul=H.ladder.missileMul,nb(),document.body.classList.add(`vs`);let r=Q.skill;bv.message(`AI LADDER · LEVEL ${Q.level}`,3,eb()?`PRACTICE: ${$y.perDay} levels already counted today, this one is not ranked (counts again from 00:00 UTC)`:`${r.rank} in a ${r.plane} · first to ${H.ladder.killsToWin} knock-outs`)}function ib(){Q.active&&(Q.end(),tb(),document.body.classList.toggle(`vs`,!!($.active&&$.versus)))}async function ab(){if(my())return;let e=K.data.ladderLevel||0;if(J.enabled()&&J.me()){let t=await J.top(`ladder`);t&&!t.error&&t.me&&Number.isInteger(t.me.level)&&(e=t.me.level,K.setLadder(e),$y={n:t.me.today||0,perDay:t.me.perDay||15,level:t.me.level})}Dv===`hangar`&&rb(e+1)}function ob(){rb(Q.result===`won`?Q.level+1:Q.level)}function sb(e){let t=zv();gb(e,t),cd(e);let n=mv.enemies;if(_b(n),Y.alive&&t.fire&&X.fireGun(Y,n),Y.alive&&t.missile&&hb&&vb(n,hb),X.update(e,{enemies:n,plane:Y,onEnemyHit:cb,onPlayerHit:$v}),Xy&&Xy.update(e,Y,X),X.bladeStrike(Y,Xy&&Xy.alive?[Xy]:[],cb,e),Y.ramCd>0&&(Y.ramCd-=e),Xy&&Xy.alive&&Y.alive&&Y.ramCd<=0&&!X.justCut(Xy)){let e=Xy.radius+Y.P.radius;Xy.pos.distanceToSquared(Y.pos)<e*e&&(Y.ramCd=H.plane.ramCooldown,Ev=.3,cb(Xy,H.ladder.ramDamage),$v(H.ladder.ramDamage,`COLLISION`))}if(Tv)return;let r=Q.tick(e,Y.alive?Y.hp/Y.P.hp:0,Xy&&Xy.alive?Xy.hp/Xy.maxHp:0);r===`time`&&(bv.message(`TIME · DRAW`,2.2,`Only a knock-out wins a round: this one is flown again`),Q.result)?db():(r===`round`&&ub(),gv.update(e,Y),bd.update(e,{plane:Y,camera:tv,enemies:n,onPlayerHit:$v,onEnemyHit:cb}),Z.t+=e)}function cb(e,t){e===Xy&&e.hurt(t)&&(e.mesh.visible=!1,yv(e.pos,2,e.vel),bv.message(`AI SHOT DOWN`,1.8),lb(Q.aiDown(),`me`))}function lb(e,t){t===`ai`&&(bv.message(`SHOT DOWN`,1.8,e?``:`Next round in a moment`),Ev=.5),e&&!Tv&&db()}function ub(){let e=Q.lastPoint===`me`?Y.missiles:null;Y.reset(),e!==null&&(Y.missiles=e),Zy+=X.shotsFired,Qy+=X.shotsHit,X.clear(),X.missileMul=H.ladder.missileMul,Ov=!0,nb(),bv.message(`ROUND ${Q.round}`,1.5,`You ${Q.me} - ${Q.ai} AI`)}function db(){Tv=!0;let e=e=>document.getElementById(e),t=Q.result===`won`,n=Q.level,r=Q.skill;by(),e(`over`).classList.add(`vs`),e(`over`).style.display=`flex`,e(`overTitle`).textContent=t?`LEVEL ${n} CLEARED`:`LEVEL ${n} LOST`,e(`overTitle`).style.color=t?`var(--gold)`:``,e(`finalCause`).textContent=`AI Ladder · ${r.rank} in a ${r.plane}`,e(`vsTable`).innerHTML=`<tr><th>Pilot</th><th>Knock-outs</th></tr><tr class="me"><td>You</td><td>${Q.me}</td></tr><tr><td>AI ${wb(r.rank)}</td><td>${Q.ai}</td></tr>`,e(`vsWait`).textContent=t?``:`Your progress is kept: try this level as often as you like.`;let i=e(`vsElo`);if(i.textContent=``,!t)return;n>(K.data.ladderLevel||0)&&K.setLadder(n);let a=sy;if(sy=null,!J.enabled()){i.textContent=`Level ${n+1} unlocked`;return}if(!a){i.textContent=`Level ${n+1} unlocked on this device (the game was offline at take-off, so the AI Ladder board did not get it)`;return}i.textContent=`Level ${n+1} unlocked · AI Ladder board: sending...`;let o=Zy+X.shotsFired,s=Qy+X.shotsHit;ly=J.ladderClear({level:n,time:Z.t,kills:Q.me,deaths:Q.ai,ticket:a,shots:o,acc:o?s/o*100:void 0}).then(e=>(e.capped?($y={...$y,n:$y.perDay,level:e.level},i.textContent=`Practice, not ranked: ${$y.perDay} levels already counted today. From 00:00 UTC the AI Ladder board goes on from level ${e.level+1}.`):e.status===409&&Number.isInteger(e.level)?i.textContent=`Practice, not ranked: the AI Ladder board has you at level ${e.level}, so it goes on from level ${e.level+1}.`:e.error?i.textContent=`Level ${n+1} unlocked · AI Ladder board: ${e.error===`offline`?`offline`:e.error}`:($y={...$y,n:$y.n+1,level:e.level},K.setLadder(Math.max(e.level,K.data.ladderLevel||0)),i.textContent=`Level ${n+1} unlocked · `+(e.rank?`AI Ladder #${e.rank} of ${e.total}`:`lock in your callsign to be listed on the AI Ladder board`)),e))}function fb(e){let t=Q.skill,n=Math.ceil(Q.timeLeft()),r=Xy&&Xy.alive?Math.round(Xy.hp/Xy.maxHp*100):0,i=`<div class="vsTime">${eb()?`PRACTICE · `:``}LEVEL ${Q.level} · ROUND ${Q.round} · ${Math.floor(n/60)}:${String(n%60).padStart(2,`0`)} · first to ${H.ladder.killsToWin}</div><div class="vsRow me"><span></span>You<b>${Q.me}</b></div><div class="vsRow"><span></span>AI ${wb(t.rank)} (${wb(t.plane)})<b>${Q.ai}</b></div><div class="vsFeed">AI hull ${r}%</div>`;e.style.display=`block`,i!==Sb&&(e.innerHTML=i,Sb=i)}var pb=null,mb=null,hb=null;function gb(e,t){if(!Y.alive)return!1;let n=Y.hp,r=Y.treeHits;return Y.update(e,t),Y.alive&&Y.pos.addScaledVector(bd.wind,e),(Y.treeHits>r||Y.deathCause===`TERRAIN`||Y.deathCause===`BUILDING`)&&(Z.terrain+=n-Y.hp),Y.alive?!0:(ey(),!1)}function _b(e){if(pb=Y.alive?Jd(Y.pos,Y.forward(),e,H.missile.lockRange*bd.vis,H.missile.lockCone):null,hb=Y.alive?Xd(Y.pos,Y.forward(),e,H.missile.lockRange*bd.vis,H.missile.lockCone,X.missiles):null,mb=null,pb){let e=pb.vel?pb.vel.clone():new L;mb=qd(Y.pos,Y.P.shotSpeed||H.gun.speed,pb.pos,e)}}function vb(e,t,n=null){if(!X.fireMissile(Y,t)||(n&&n(t),!X.pairDue(Y)))return;let r=Xd(Y.pos,Y.forward(),e,H.missile.lockRange*bd.vis,H.missile.lockCone,X.missiles)||t;X.fireMissile(Y,r,!0),n&&n(r)}function yb(e){if(Tv)return;if(Q.active){sb(e);return}if($.active&&$.versus){bb(e);return}if($.active&&$.isGuest){Db(e);return}$.active||(Y.focusT>0&&(e*=H.power.focusMul),mv.focusT=0);let t=zv(),n=gb(e,t);if(cd(e),!n&&!$.active)return;_b(mv.enemies),Y.alive&&t.fire&&X.fireGun(Y,mv.enemies),Y.alive&&t.missile&&hb&&vb(mv.enemies,hb),X.update(e,{enemies:mv.enemies,plane:Y,onEnemyHit:Qv,onPlayerHit:$v});let r=mv.wave,i=null;if(kv){if(kv.update(e)){My();return}}else jv||(hv.leaveOut=$.active?H.drop.coopLeaveOut:[],i=mv.update(e,Y,X),_v.update(e,Y,mv.enemies,X),X.missileMul=1+Math.max(0,mv.wave-1)*H.missile.damagePerWave,X.bladeMul=X.missileMul);if(i===`wave-start`&&$.active&&!Y.alive)vy(),bv.message(`BACK IN THE FIGHT`,2);else if(i===`wave-start`&&r>0){let e=Y.hp;Y.heal(H.wave.clearHeal),Y.hp>e&&bv.message(`WAVE CLEAR  +${Math.round(Y.hp-e)} HP`,1.6)}if(i===`wave-start`){Um.wave();let e=mv.newTypes.map(e=>sf[e]).filter(Boolean),t,n=``;e.length?(t=`WAVE ${mv.wave} · NEW: ${e.map(e=>e.name).join(` + `)}`,n=e.map(e=>e.tip[0].toUpperCase()+e.tip.slice(1)).join(` · `),bv.message(t,4.5,n)):(t=mv.bossWave?`WAVE ${mv.wave} · BOSS INCOMING`:`WAVE ${mv.wave}`,bv.message(t,2.2)),$.active&&$.hostWave(mv.wave,t,n)}X.bladeStrike(Y,mv.enemies,Qv,e),Y.ramCd>0&&(Y.ramCd-=e);for(let e of mv.enemies){if(!e.alive||!Y.alive)continue;let t=Math.max(e.blastRadius||0,e.radius+Y.P.radius);if(!(e.pos.distanceToSquared(Y.pos)>=t*t)){if(e.solid){let n=Y.pos.clone().sub(e.pos);n.lengthSq()<1e-6&&n.set(0,1,0),n.normalize(),Y.pos.copy(e.pos).addScaledVector(n,t+6),Y.ramCd<=0&&!X.justCut(e)&&($v(e.ramDamage,`COLLISION`),Y.ramCd=H.plane.ramCooldown,Ev=.3)}else(Y.ramCd<=0||e.type===`drone`)&&!X.justCut(e)&&($v(e.ramDamage,e.type===`drone`?`DRONE`:`COLLISION`),Y.ramCd=H.plane.ramCooldown,e.type===`drone`&&(Ev=.35)),Qv(e,9999,e.pos)}}for(let t of hv.update(e,Y)){let e=Zv(t,{plane:Y,weapons:X,enemies:mv.enemies,onEnemyHit:Qv,fx:gv,waves:mv,wingman:$.active?null:_v});bv.message(e,1.6),t===`emp`&&$.active&&Fb.broadcast({t:`emp`,p:[Y.pos.x,Y.pos.y,Y.pos.z]},!0)}gv.update(e,Y);let a=$.active?[Y,...$.teammates()]:null;bd.update(e,{plane:Y,camera:tv,enemies:mv.enemies,onPlayerHit:$v,onEnemyHit:Qv,targets:a}),!Y.alive&&!$.active?ry():$.active&&($.hostTick(e),$.checkTeamOver())||(Z.t+=e)}function bb(e){if($.vs.paused){if($.isHost?$.hostTick(e):$.guestTick(e,X.bullets.length),!$.vs.paused)return;xb();return}xb();let t=zv();gb(e,t),cd(e);let n=$.teammates().filter(e=>e.alive);_b(n);let r=X.bullets.length;if(Y.alive&&t.fire&&X.fireGun(Y,n),Y.alive&&t.missile&&pb&&vb(n,pb,e=>$.vs.missileFired(e)),$.vs.tick(e,r),X.update(e,{enemies:n,plane:Y,onEnemyHit:(e,t)=>$.vs.landed(e,t),onPlayerHit:$v}),$.isHost){for(let t of hv.update(e,Y))bv.message(Zv(t,{plane:Y,weapons:X,enemies:[],onEnemyHit:()=>{},fx:gv}),1.6);$.hostTick(e)}else $.guestTick(e,X.bullets.length);gv.update(e,Y),bd.update(e,{plane:Y,camera:tv,enemies:[],onPlayerHit:$v,onEnemyHit:()=>{},targets:$.isHost?[Y,...$.teammates()]:null}),Z.t+=e}function xb(){let e=$.active&&$.versus?$.vs.paused:null,t=document.getElementById(`vsPause`);e?(t.style.display=`block`,t.innerHTML=`<b>PAUSED</b><div>${e.peer===$.vs.me?`Your game`:`${wb(e.name)}'s game`} is in the background.</div><div>${Math.ceil(e.left)} s to come back, or it counts as leaving (a loss).</div>`):t.style.display=`none`}var Sb=null;function Cb(){let e=document.getElementById(`vsBoard`);if(Q.active){fb(e);return}let t=$.active&&$.versus;if(e.style.display=t?`block`:`none`,!t)return;let n=$.vs,r=Math.ceil(n.timeLeft),i=n.me,a=v_(n.rows.map(e=>({...e}))),o=n.feed&&n.clock-n.feed.t<4?`<div class="vsFeed">${wb(n.feed.text)}</div>`:``,s=`<div class="vsTime">${Math.floor(r/60)}:${String(r%60).padStart(2,`0`)} &nbsp;·&nbsp; first to ${H.versus.killsToWin}</div>`+a.map(e=>`<div class="vsRow${e.peer===i?` me`:``}"><span>${e.place}</span>${wb(e.name)}${e.left?` <span class="vsLeft">left</span>`:``}<b>${e.kills}</b><i>${e.deaths}</i></div>`).join(``)+o;s!==Sb&&(e.innerHTML=s,Sb=s)}var wb=e=>String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]);function Tb(e){let t=$.vs.me;e.k===t&&bv.message(`YOU SHOT DOWN ${$.vs.name(e.v).toUpperCase()}`,2.2)}function Eb(e){Tv=!0;let t=e=>document.getElementById(e),n=$.vs.me,r=e.rows.find(e=>e.peer===n);t(`over`).classList.add(`vs`),t(`over`).style.display=`flex`;let i=r&&r.place===1;t(`overTitle`).textContent=i?`VICTORY`:`MATCH OVER`,t(`overTitle`).style.color=i?`var(--gold)`:``;let a=e.rows.filter(e=>e.left&&e.peer!==n).map(e=>e.name);r&&r.left&&(e={...e,reason:`away`});let o={kills:`${e.rows[0].name} reached ${H.versus.killsToWin} kills`,time:`Time is up`,left:a.length?`${a.join(` and `)} left the match (counts as a loss)`:`Everyone else left`,away:`Your game was in the background for over ${H.versus.awayLimit} s: that counts as leaving (a loss)`}[e.reason]||``;t(`finalCause`).textContent=o,t(`vsTable`).innerHTML=`<tr><th>#</th><th>Pilot</th><th>Knock-outs</th><th>Deaths</th></tr>`+e.rows.map(e=>`<tr class="${e.peer===n?`me`:``}"><td>${e.place}</td><td>${wb(e.name)}${e.left?` <span class="vsLeft">left</span>`:``}</td><td>${e.kills}</td><td>${e.deaths}</td></tr>`).join(``);let s=t(`vsElo`),c=$.vs.result();e.ranked?!c||!J.me()?s.textContent=`Not rated: missing pilot number`:(s.textContent=`Rating: sending the result...`,J.pvpReport(e.match,c,void 0,void 0,$.vs.dealtTable()).then(e=>{e.error?s.textContent=e.error===`offline`?`Rating: leaderboard offline`:`Rating: ${e.error}`:e.status===`applied`&&e.suspect?s.textContent=`Not rated: a pilot took far more hits than a plane can survive`:e.status===`applied`&&e.capped?s.textContent=`Not rated: this group already played 10 rated matches today`:e.status===`applied`?s.textContent=`Rating ${e.rating} (${e.delta>=0?`+`:``}${Math.round(e.delta)}) · ${e.wins} win${e.wins===1?``:`s`} in ${e.games} match${e.games===1?``:`es`}`:s.textContent=`Rating: waiting for another pilot's game to confirm the result (it counts once two agree)`})):s.textContent=`Not rated: ${e.why||`unrated match`}`,t(`vsWait`).textContent=$.isHost?``:`Waiting for the host to start a rematch`,by()}function Db(e){let t=zv();gb(e,t),cd(e);let n=$.enemyList();_b(n);let r=X.bullets.length;Y.alive&&t.fire&&X.fireGun(Y,n),Y.alive&&t.missile&&hb&&vb(n,hb,e=>Fb.send(`h`,{t:`ms`,id:e.id},!0)),$.guestTick(e,r),X.update(e,{enemies:n,plane:Y,onEnemyHit:()=>{},onPlayerHit:$v}),gv.update(e,Y),bd.update(e,{plane:Y,camera:tv,enemies:n,onPlayerHit:$v,onEnemyHit:()=>{}}),Z.t+=e}function Ob(e){let t=H.camera;fv.style.opacity=String(bd.flash*.3);let n=!Y.alive&&$.active&&$.spectateTarget()||Y,r=n.forward(),i=n.up(),a=new L(0,1,0).lerp(i,t.rollFollow).normalize(),o=n.pos.clone().addScaledVector(r,-t.dist*lv).addScaledVector(a,t.height*lv);Ov?(tv.position.copy(o),Ov=!1):tv.position.lerp(o,Math.min(1,t.lerp*e));let s=n.pos.clone().addScaledVector(r,t.lookAhead*lv);if(tv.up.copy(a),tv.lookAt(s),Ev>0){let t=Ev*6;tv.position.x+=(Math.random()-.5)*t,tv.position.y+=(Math.random()-.5)*t,Ev=Math.max(0,Ev-e)}let c=(n.speed-Y.P.speedMin)/Math.max(1,Y.P.speedMax-Y.P.speedMin);tv.fov+=(t.fov+c*t.fovSpeedGain-tv.fov)*Math.min(1,4*e),tv.updateProjectionMatrix(),av.update(e,tv),Ou(tv),bd.shake>.25&&(Ev=Math.max(Ev,.08*bd.shake)),nv.render($_,tv)}var kb=performance.now(),Ab=!1,jb=new Map;function Mb(){if(Ab&&!Y.alive&&Y.deathCause!==`ENDED`&&(yv(Y.pos,1.5,Y.forward().multiplyScalar(Y.speed)),Y.mesh.visible=!1),Ab=Y.alive,!$.active)jb.clear();else for(let e of $.teammates())jb.get(e)&&!e.alive&&e.pos&&yv(e.pos,2),jb.set(e,!!e.alive)}function Nb(e){W.check(),Dv===`flight`&&!Iy&&document.visibilityState!==`hidden`&&Im.sample(e-kb);let t=Math.min((e-kb)/1e3,.05);if(kb=e,Yv(),Dv===`hangar`)Um.engine(!1),Pb.update(t),Pb.modalOpen()||nv.render(Pb.scene,Pb.camera);else{Jb||Yb||(Iy?Iy.count!==null&&(Iy.count-=t,document.getElementById(`pauseCount`).textContent=Math.max(1,Math.ceil(Iy.count/(Ly/3))),Iy.count<=0&&Uy()):yb(t));let e=$.active&&$.isGuest,n=$.active&&$.versus,r=n?$.teammates().filter(e=>e.alive):null,i=n?X.pvpMissiles.filter(e=>e.mine&&e.target===Y&&e.owner!==`ai`):Rb;!Iy&&!Jb&&!Yb&&(tx(),vv.update(t,X),Mb(),i.length&&Um.warn(Math.min(...i.map(e=>e.pos.distanceTo(Y.pos)))));let a=Y.P||{};Um.engine(!Iy&&!Jb&&!Yb&&Y.alive&&!Tv,Y.speed,a.speedMax>a.speedMin?(Y.speed-a.speedMin)/(a.speedMax-a.speedMin)*2-1:0,a.jetShare||0),bv.update(t,{plane:Y,enemies:n?r:$.active?$.enemyList():mv.enemies,camera:tv,target:hb||pb,leadPoint:mb,score:n?($.vs.row($.vs.me)||{kills:0}).kills:e?$.score:xv,best:Sv,wave:n||Q.active?`-`:e?$.wave:mv.wave,drops:$.active?$.dropList():hv.list,mates:$.active&&!n?$.teammates():_v.active?[_v]:[],foes:r||[],incoming:i,aimHint:Bf({volleys:X.volleys,hits:X.shotsHit,kills:K.data.totalKills,ladder:K.data.ladderLevel||0,versus:!!n,guest:!!e})}),ny(),Cb(),Ob(t)}requestAnimationFrame(Nb)}var Pb=new mg(nv,hy,jy,Ay);Pb.prepareTest=()=>pv(Md);var Fb=new f_,$=new j_({scene:$_,plane:Y,weapons:X,waves:mv,drops:hv,fx:gv,hud:bv,net:Fb,Weather:bd,onEnemyHit:Qv,onPlayerHit:$v,applyPowerup:(e,t)=>t.plane===Y?Zv(e,t):xf(e,t),launch:_y,leave:()=>Dy(),toast:Oy,score:()=>xv,respawn:vy});$.onOver=yy;var Ib=new B_(Pb,$,()=>Pb.selectedMap());$.vs.onScore=Tb,$.vs.onOver=Eb,$.vs.onBegin=()=>{$.vs.ranked&&J.me()&&J.pvpStart($.vs.match)},$.vs.onRespawn=()=>{Ov=!0,bv.message(`BACK IN THE AIR`,1.5)},window.__BUILD=H.build;var Lb=window.__sbDebug===!0,Rb=[];Lb||zb(H);function zb(e){for(let t of Object.values(e))t&&typeof t==`object`&&!Object.isFrozen(t)&&zb(t);return Object.freeze(e)}Lb&&(window.__sb={get mode(){return Dv},get gameOver(){return Tv},get score(){return xv},get planeName(){return wv},save:K,plane:Y,waves:mv,weapons:X,hangar:Pb,drops:hv,fx:gv,wingman:_v,get training(){return kv},get testFlight(){return jv},get touch(){return Bb},get camScale(){return lv},get fogNear(){return $_.fog&&$_.fog.near},pad:Bv,Music:Lh,readInput:zv,get map(){return dv},applyMap:pv,get tips(){return Av},get paused(){return Iy},View:W,coop:$,net:Fb,lobby:Ib,ladder:Q,startLadder:rb,ladderHit:cb,openLadder:ab,get glInfo(){return nv.info},debugIncoming:Rb,camera:tv,Quality:Im,Sound:Um,effects:vv,getTrees:nd,get duelist(){return Xy},get moment(){return Xb},get hubHold(){return Jb||Yb},addFlightTime(e){Z.t+=e},addScore(e){xv+=e},forceDeath(){Y.hp=0,Y.alive=!1,ry()},hit:(e,t)=>$v(e,t)});var Bb=ev?new $g:null;Bb&&(Bb.onMessage=e=>bv.message(e,2.5),document.getElementById(`tExit`).onclick=()=>{kv?My():jv?Ny():$.active&&wy()}),document.getElementById(`hgInstall`).style.display=ev&&!Fy?``:`none`,document.getElementById(`hgInstall`).onclick=Py,document.getElementById(`hgInstallClose`).onclick=()=>{document.getElementById(`hgInstallBox`).style.display=`none`,K.data.installTipDone||(K.setFlag(`installTipDone`),Pb.maybeAskCallsign())},document.getElementById(`coopDownLeave`).onclick=()=>{$.active&&Ey()},addEventListener(`beforeunload`,e=>{$.active&&$.versus&&$.vs.leavingLoses&&(e.preventDefault(),e.returnValue=``)}),document.getElementById(`hgFlip`).onclick=()=>{Bb?Bb.flipScreen():W.flip(ev)},Rv=!0,Lv(),document.getElementById(`pauseResume`).onclick=()=>Wy(),document.getElementById(`pausePad`).onclick=()=>{K.data.controls.padInvertY=!K.data.controls.padInvertY,K.write(),Xv()};function Vb(){document.getElementById(`pauseSound`).textContent=`Sound: ${Um.on()?`ON`:`OFF`}`,Pb.refreshSound()}document.getElementById(`pauseSound`).onclick=()=>{Um.toggle(),document.getElementById(`pauseSfx`).value=Math.round((Um.on()?Um.vol():0)*100),Vb()},document.getElementById(`pauseSfx`).oninput=()=>{Um.setVol(document.getElementById(`pauseSfx`).value/100),Vb()},document.getElementById(`pauseSfx`).onchange=()=>Um.shot(),document.getElementById(`pmVol`).oninput=()=>Lh.setVol(document.getElementById(`pmVol`).value/100);function Hb(){let e=e=>document.getElementById(e);e(`pauseMusic`).classList.add(`show`),e(`pmVolRow`).style.display=``,e(`pmVol`).value=Math.round(Lh.settings().vol*100),e(`pmName`).textContent=`♪ `+Lh.nowName(),e(`pmPlay`).textContent=Lh.playing()?`⏸`:`▶`,e(`pmPrev`).style.display=e(`pmNext`).style.display=e(`pmSource`).style.display=`none`}if(document.getElementById(`pmPlay`).onclick=()=>Lh.toggle(),Lh.onChange(Hb),Lh.init(),document.getElementById(`pauseRestart`).onclick=()=>qy(`pauseRestart`,Jy),document.getElementById(`pauseEnd`).onclick=()=>qy(`pauseEnd`,Yy),document.getElementById(`pauseHangar`).onclick=()=>{Uy(),kv?My():Ny()},document.getElementById(`tPause`).onclick=()=>Vy(),document.getElementById(`overR`).onclick=()=>{Tv&&(Q.active?ob():$.active?$.isHost&&$.start(dv):py())},document.getElementById(`overN`).onclick=()=>{Tv&&!$.active&&!Q.active&&hy(Sp(wv,Qb))},document.getElementById(`hgLadder`).onclick=()=>ab(),document.getElementById(`overH`).onclick=()=>{Tv&&($.active?Dy():Ny())},document.getElementById(`tutSkip`).onclick=()=>My(),typeof location<`u`&&/#(plane|p)=/.test(location.hash||``)){let e=decodeURIComponent(location.hash);try{history.replaceState(null,``,location.pathname+location.search)}catch{}Pb.loadShared(e).then(e=>{e||Pb.toast(document.getElementById(`hgShareMsg`).textContent)})}var Ub=20,Wb=20,Gb=.35,Kb=[`shield`,`rapid`,`double`,`afterburner`,`missile`,`focus`,`piercing`,`wingman`],qb={power:!1,heal:!1},Jb=!1,Yb=!1,Xb=null,Zb=document.getElementById(`hubMoment`);function Qb(e){return!i()||!xp.has(e.name)||K.data.aces.includes(e.name)}function $b(){return i()&&Dv===`flight`&&!jv&&!kv&&!Q.active&&!$.active&&!Tv&&!Iy&&Y.alive}function ex(){Xb=null,Zb.style.display=`none`}function tx(){let e=null;$b()&&(!qb.heal&&Y.hp<Y.maxHp*Gb?e=`heal`:!qb.power&&Z.t>=Wb&&(e=`power`)),e!==Xb&&(Xb=e,Zb.style.display=e?``:`none`,e===`heal`&&(Zb.innerHTML=`🔧 Patch up! <small>2</small>`),e===`power`&&(Zb.innerHTML=`⚡ Power up! <small>1</small>`))}function nx(e){if(!(Xb!==e||Jb)){qb[e]=!0,ex();for(let e in Iv)Iv[e]=!1;Jb=!0,o(e).then(t=>{if(Jb=!1,kb=performance.now(),t&&Y.alive&&!Tv){if(e===`heal`){let e=Y.hp;Y.heal(Y.maxHp*.5),bv.message(`PATCHED UP +${Math.round(Y.hp-e)}`,2)}else{let e=Kb[Math.floor(Math.random()*Kb.length)];bv.message(Zv(e,{plane:Y,weapons:X,enemies:mv.enemies,onEnemyHit:Qv,fx:gv,waves:mv,wingman:_v}),2)}}})}}function rx(e){let t=e===`1`?`power`:`heal`;return Xb===t&&(nx(t),!0)}Zb.onclick=()=>{Xb&&nx(Xb)},c({pause:e=>{Yb=e,e||(kb=performance.now())},sound:e=>{Um.on()!==e&&Um.toggle(),Lh.setHubMute(!e),Vb()}});{let e=Um.toggle.bind(Um);Um.toggle=()=>{let t=e();return a({type:`sound`,on:t}),t}}if(i())for(let[e,t]of[[`hgHub`,`home`],[`hgGoals`,`goals`]]){let n=document.getElementById(e);n.style.display=``,n.onclick=()=>a({type:t})}document.getElementById(`loading`).style.display=`none`,a({type:`ready`}),!K.data.tutorialDone&&K.data.runs===0?jy():Ny(),requestAnimationFrame(Nb);