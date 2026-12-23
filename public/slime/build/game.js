var e=Object.defineProperty,t=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r},n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1010,p=1011,m=1012,h=1013,g=1014,_=1015,v=1016,y=1017,b=1018,x=1020,S=35902,C=35899,w=1021,T=1022,E=1023,D=1026,O=1027,k=1028,A=1029,ee=1030,te=1031,j=1033,M=33776,ne=33777,N=33778,re=33779,ie=35840,ae=35841,oe=35842,se=35843,ce=36196,le=37492,P=37496,ue=37488,de=37489,fe=37490,pe=37491,me=37808,he=37809,ge=37810,_e=37811,ve=37812,ye=37813,be=37814,xe=37815,Se=37816,Ce=37817,we=37818,Te=37819,Ee=37820,De=37821,Oe=36492,ke=36494,Ae=36495,je=36283,Me=36284,Ne=36285,F=36286,Pe=2300,Fe=2301,Ie=2302,I=2303,Le=2400,Re=2401,ze=2402,Be=3200,Ve=`srgb`,He=`srgb-linear`,Ue=`linear`,We=`srgb`,Ge=7680,Ke=35044,qe=2e3;function Je(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function Ye(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Xe(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Ze(){let e=Xe(`canvas`);return e.style.display=`block`,e}var Qe={};function $e(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function et(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function L(...e){e=et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function R(...e){e=et(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function tt(...e){let t=e.join(` `);t in Qe||(Qe[t]=!0,L(...e))}function nt(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var rt={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3},it=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},at=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ot=Math.PI/180,st=180/Math.PI;function ct(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(at[e&255]+at[e>>8&255]+at[e>>16&255]+at[e>>24&255]+`-`+at[t&255]+at[t>>8&255]+`-`+at[t>>16&15|64]+at[t>>24&255]+`-`+at[n&63|128]+at[n>>8&255]+`-`+at[n>>16&255]+at[n>>24&255]+at[r&255]+at[r>>8&255]+at[r>>16&255]+at[r>>24&255]).toLowerCase()}function z(e,t,n){return Math.max(t,Math.min(n,e))}function lt(e,t){return(e%t+t)%t}function ut(e,t,n){return(1-n)*e+n*t}function dt(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}function ft(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`THREE.MathUtils: Invalid component type.`)}}var B=class e{static{e.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},pt=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:L(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(z(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},V=class e{static{e.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(ht.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ht.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return mt.copy(this).projectOnVector(e),this.sub(mt)}reflect(e){return this.sub(mt.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(z(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},mt=new V,ht=new pt,gt=class e{static{e.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return tt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(_t.makeScale(e,t)),this}rotate(e){return tt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(_t.makeRotation(-e)),this}translate(e,t){return tt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(_t.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},_t=new gt,vt=new gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),yt=new gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function bt(){let e={enabled:!0,workingColorSpace:He,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=St(e.r),e.g=St(e.g),e.b=St(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Ct(e.r),e.g=Ct(e.g),e.b=Ct(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?Ue:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(t,n){return tt(`ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace().`),e.workingToColorSpace(t,n)},toWorkingColorSpace:function(t,n){return tt(`ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking().`),e.colorSpaceToWorking(t,n)}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[He]:{primaries:t,whitePoint:r,transfer:Ue,toXYZ:vt,fromXYZ:yt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:Ve},outputColorSpaceConfig:{drawingBufferColorSpace:Ve}},[Ve]:{primaries:t,whitePoint:r,transfer:We,toXYZ:vt,fromXYZ:yt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:Ve}}}),e}var xt=bt();function St(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ct(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var wt,Tt=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{wt===void 0&&(wt=Xe(`canvas`)),wt.width=e.width,wt.height=e.height;let t=wt.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=wt}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=Xe(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=St(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(St(t[e]/255)*255):t[e]=St(t[e]);return{data:t,width:e.width,height:e.height}}return L(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Et=0,Dt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Et++}),this.uuid=ct(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width,t.height,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ot(r[t].image)):e.push(Ot(r[t]))}else e=Ot(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ot(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Tt.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(L(`Texture: Unable to serialize Texture.`),{})}var kt=0,At=new V,jt=class e extends it{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=E,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kt++}),this.uuid=ct(),this.name=``,this.source=new Dt(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new B(0,0),this.repeat=new B(1,1),this.center=new B(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=m,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(At).x}get height(){return this.source.getSize(At).y}get depth(){return this.source.getSize(At).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){L(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};jt.DEFAULT_IMAGE=null,jt.DEFAULT_MAPPING=300,jt.DEFAULT_ANISOTROPY=1;var Mt=class e{static{e.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=z(this.x,e.x,t.x),this.y=z(this.y,e.y,t.y),this.z=z(this.z,e.z,t.z),this.w=z(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=z(this.x,e,t),this.y=z(this.y,e,t),this.z=z(this.z,e,t),this.w=z(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(z(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Nt=class extends it{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Mt(0,0,e,t),this.scissorTest=!1,this.viewport=new Mt(0,0,e,t),this.textures=[];let r=new jt({width:e,height:t,depth:n.depth}),i=n.count;for(let e=0;e<i;e++)this.textures[e]=r.clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:c,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Dt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Pt=class extends Nt{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ft=class extends jt{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},It=class extends jt{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},Lt=class e{static{e.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/Rt.setFromMatrixColumn(e,0).length(),i=1/Rt.setFromMatrixColumn(e,1).length(),a=1/Rt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Bt,e,Vt)}lookAt(e,t,n){let r=this.elements;return Wt.subVectors(e,t),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),Ht.crossVectors(n,Wt),Ht.lengthSq()===0&&(Math.abs(n.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),Ht.crossVectors(n,Wt)),Ht.normalize(),Ut.crossVectors(Wt,Ht),r[0]=Ht.x,r[4]=Ut.x,r[8]=Wt.x,r[1]=Ht.y,r[5]=Ut.y,r[9]=Wt.y,r[2]=Ht.z,r[6]=Ut.z,r[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],ee=r[10],te=r[14],j=r[3],M=r[7],ne=r[11],N=r[15];return i[0]=a*x+o*T+s*k+c*j,i[4]=a*S+o*E+s*A+c*M,i[8]=a*C+o*D+s*ee+c*ne,i[12]=a*w+o*O+s*te+c*N,i[1]=l*x+u*T+d*k+f*j,i[5]=l*S+u*E+d*A+f*M,i[9]=l*C+u*D+d*ee+f*ne,i[13]=l*w+u*O+d*te+f*N,i[2]=p*x+m*T+h*k+g*j,i[6]=p*S+m*E+h*A+g*M,i[10]=p*C+m*D+h*ee+g*ne,i[14]=p*w+m*O+h*te+g*N,i[3]=_*x+v*T+y*k+b*j,i[7]=_*S+v*E+y*A+b*M,i[11]=_*C+v*D+y*ee+b*ne,i[15]=_*w+v*O+y*te+b*N,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=Rt.set(r[0],r[1],r[2]).length(),o=Rt.set(r[4],r[5],r[6]).length(),s=Rt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),zt.copy(this);let c=1/a,l=1/o,u=1/s;return zt.elements[0]*=c,zt.elements[1]*=c,zt.elements[2]*=c,zt.elements[4]*=l,zt.elements[5]*=l,zt.elements[6]*=l,zt.elements[8]*=u,zt.elements[9]*=u,zt.elements[10]*=u,t.setFromRotationMatrix(zt),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=qe,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=qe,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Rt=new V,zt=new Lt,Bt=new V(0,0,0),Vt=new V(1,1,1),Ht=new V,Ut=new V,Wt=new V,Gt=new Lt,Kt=new pt,qt=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(z(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-z(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(z(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-z(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(z(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-z(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:L(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Gt.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Gt,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Kt.setFromEuler(this),this.setFromQuaternion(Kt,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};qt.DEFAULT_ORDER=`XYZ`;var Jt=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Yt=0,Xt=new V,Zt=new pt,Qt=new Lt,$t=new V,en=new V,tn=new V,nn=new pt,rn=new V(1,0,0),an=new V(0,1,0),on=new V(0,0,1),sn={type:`added`},cn={type:`removed`},ln={type:`childadded`,child:null},un={type:`childremoved`,child:null},dn=class e extends it{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Yt++}),this.uuid=ct(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new V,n=new qt,r=new pt,i=new V(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Lt},normalMatrix:{value:new gt}}),this.matrix=new Lt,this.matrixWorld=new Lt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Jt,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Zt.setFromAxisAngle(e,t),this.quaternion.multiply(Zt),this}rotateOnWorldAxis(e,t){return Zt.setFromAxisAngle(e,t),this.quaternion.premultiply(Zt),this}rotateX(e){return this.rotateOnAxis(rn,e)}rotateY(e){return this.rotateOnAxis(an,e)}rotateZ(e){return this.rotateOnAxis(on,e)}translateOnAxis(e,t){return Xt.copy(e).applyQuaternion(this.quaternion),this.position.add(Xt.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(rn,e)}translateY(e){return this.translateOnAxis(an,e)}translateZ(e){return this.translateOnAxis(on,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Qt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?$t.copy(e):$t.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),en.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Qt.lookAt(en,$t,this.up):Qt.lookAt($t,en,this.up),this.quaternion.setFromRotationMatrix(Qt),r&&(Qt.extractRotation(r.matrixWorld),Zt.setFromRotationMatrix(Qt),this.quaternion.premultiply(Zt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(R(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(sn),ln.child=e,this.dispatchEvent(ln),ln.child=null):R(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(cn),un.child=e,this.dispatchEvent(un),un.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Qt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Qt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Qt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(sn),ln.child=e,this.dispatchEvent(ln),ln.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(en,e,tn),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(en,nn,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};dn.DEFAULT_UP=new V(0,1,0),dn.DEFAULT_MATRIX_AUTO_UPDATE=!0,dn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var fn=class extends dn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},pn={type:`move`},mn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new V,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new V),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new V,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new V,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(pn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new fn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},hn={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},gn={h:0,s:0,l:0},_n={h:0,s:0,l:0};function vn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var yn=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Ve){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,xt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=xt.workingColorSpace){return this.r=e,this.g=t,this.b=n,xt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=xt.workingColorSpace){if(e=lt(e,1),t=z(t,0,1),n=z(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=vn(i,r,e+1/3),this.g=vn(i,r,e),this.b=vn(i,r,e-1/3)}return xt.colorSpaceToWorking(this,r),this}setStyle(e,t=Ve){function n(t){t!==void 0&&parseFloat(t)<1&&L(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:L(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);L(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Ve){let n=hn[e.toLowerCase()];return n===void 0?L(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=St(e.r),this.g=St(e.g),this.b=St(e.b),this}copyLinearToSRGB(e){return this.r=Ct(e.r),this.g=Ct(e.g),this.b=Ct(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ve){return xt.workingToColorSpace(bn.copy(this),e),Math.round(z(bn.r*255,0,255))*65536+Math.round(z(bn.g*255,0,255))*256+Math.round(z(bn.b*255,0,255))}getHexString(e=Ve){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=xt.workingColorSpace){xt.workingToColorSpace(bn.copy(this),t);let n=bn.r,r=bn.g,i=bn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=xt.workingColorSpace){return xt.workingToColorSpace(bn.copy(this),t),e.r=bn.r,e.g=bn.g,e.b=bn.b,e}getStyle(e=Ve){xt.workingToColorSpace(bn.copy(this),e);let t=bn.r,n=bn.g,r=bn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(gn),this.setHSL(gn.h+e,gn.s+t,gn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(gn),e.getHSL(_n);let n=ut(gn.h,_n.h,t),r=ut(gn.s,_n.s,t),i=ut(gn.l,_n.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},bn=new yn;yn.NAMES=hn;var xn=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new yn(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Sn=class extends dn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new qt,this.environmentIntensity=1,this.environmentRotation=new qt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Cn=new V,wn=new V,Tn=new V,En=new V,Dn=new V,On=new V,kn=new V,An=new V,jn=new V,Mn=new V,Nn=new Mt,Pn=new Mt,Fn=new Mt,In=class e{constructor(e=new V,t=new V,n=new V){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Cn.subVectors(e,t),r.cross(Cn);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Cn.subVectors(r,t),wn.subVectors(n,t),Tn.subVectors(e,t);let a=Cn.dot(Cn),o=Cn.dot(wn),s=Cn.dot(Tn),c=wn.dot(wn),l=wn.dot(Tn),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,En)!==null&&En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,En)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,En.x),s.addScaledVector(a,En.y),s.addScaledVector(o,En.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Nn.setScalar(0),Pn.setScalar(0),Fn.setScalar(0),Nn.fromBufferAttribute(e,t),Pn.fromBufferAttribute(e,n),Fn.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Nn,i.x),a.addScaledVector(Pn,i.y),a.addScaledVector(Fn,i.z),a}static isFrontFacing(e,t,n,r){return Cn.subVectors(n,t),wn.subVectors(e,t),Cn.cross(wn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Cn.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),Cn.cross(wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Dn.subVectors(r,n),On.subVectors(i,n),An.subVectors(e,n);let s=Dn.dot(An),c=On.dot(An);if(s<=0&&c<=0)return t.copy(n);jn.subVectors(e,r);let l=Dn.dot(jn),u=On.dot(jn);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(Dn,a);Mn.subVectors(e,i);let f=Dn.dot(Mn),p=On.dot(Mn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(On,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return kn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(kn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Dn,a).addScaledVector(On,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ln=class{constructor(e=new V(1/0,1/0,1/0),t=new V(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(zn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(zn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=zn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,zn):zn.fromBufferAttribute(r,t),zn.applyMatrix4(e.matrixWorld),this.expandByPoint(zn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),Bn.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),Bn.copy(e.boundingBox)),Bn.applyMatrix4(e.matrixWorld),this.union(Bn)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,zn),zn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(qn),Jn.subVectors(this.max,qn),Vn.subVectors(e.a,qn),Hn.subVectors(e.b,qn),Un.subVectors(e.c,qn),Wn.subVectors(Hn,Vn),Gn.subVectors(Un,Hn),Kn.subVectors(Vn,Un);let t=[0,-Wn.z,Wn.y,0,-Gn.z,Gn.y,0,-Kn.z,Kn.y,Wn.z,0,-Wn.x,Gn.z,0,-Gn.x,Kn.z,0,-Kn.x,-Wn.y,Wn.x,0,-Gn.y,Gn.x,0,-Kn.y,Kn.x,0];return!Zn(t,Vn,Hn,Un,Jn)||(t=[1,0,0,0,1,0,0,0,1],!Zn(t,Vn,Hn,Un,Jn))?!1:(Yn.crossVectors(Wn,Gn),t=[Yn.x,Yn.y,Yn.z],Zn(t,Vn,Hn,Un,Jn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,zn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(zn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Rn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Rn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Rn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Rn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Rn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Rn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Rn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Rn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Rn)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Rn=[new V,new V,new V,new V,new V,new V,new V,new V],zn=new V,Bn=new Ln,Vn=new V,Hn=new V,Un=new V,Wn=new V,Gn=new V,Kn=new V,qn=new V,Jn=new V,Yn=new V,Xn=new V;function Zn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){Xn.fromArray(e,a);let o=i.x*Math.abs(Xn.x)+i.y*Math.abs(Xn.y)+i.z*Math.abs(Xn.z),s=t.dot(Xn),c=n.dot(Xn),l=r.dot(Xn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Qn=new V,$n=new B,er=0,tr=class extends it{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:er++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=Ke,this.updateRanges=[],this.gpuType=_,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)$n.fromBufferAttribute(this,t),$n.applyMatrix3(e),this.setXY(t,$n.x,$n.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Qn.fromBufferAttribute(this,t),Qn.applyMatrix3(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Qn.fromBufferAttribute(this,t),Qn.applyMatrix4(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Qn.fromBufferAttribute(this,t),Qn.applyNormalMatrix(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Qn.fromBufferAttribute(this,t),Qn.transformDirection(e),this.setXYZ(t,Qn.x,Qn.y,Qn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=dt(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ft(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=dt(t,this.array)),t}setX(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=dt(t,this.array)),t}setY(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=dt(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=dt(t,this.array)),t}setW(e,t){return this.normalized&&(t=ft(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),r=ft(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=ft(t,this.array),n=ft(n,this.array),r=ft(r,this.array),i=ft(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}},nr=class extends tr{constructor(e,t,n){super(new Uint16Array(e),t,n)}},rr=class extends tr{constructor(e,t,n){super(new Uint32Array(e),t,n)}},ir=class extends tr{constructor(e,t,n){super(new Float32Array(e),t,n)}},ar=new Ln,or=new V,sr=new V,cr=class{constructor(e=new V,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?ar.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;or.subVectors(e,this.center);let t=or.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(or,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(sr.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(or.copy(e.center).add(sr)),this.expandByPoint(or.copy(e.center).sub(sr))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},lr=0,ur=new Lt,dr=new dn,fr=new V,pr=new Ln,mr=new Ln,hr=new V,gr=class e extends it{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:lr++}),this.uuid=ct(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Je(e)?rr:nr)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new gt().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ur.makeRotationFromQuaternion(e),this.applyMatrix4(ur),this}rotateX(e){return ur.makeRotationX(e),this.applyMatrix4(ur),this}rotateY(e){return ur.makeRotationY(e),this.applyMatrix4(ur),this}rotateZ(e){return ur.makeRotationZ(e),this.applyMatrix4(ur),this}translate(e,t,n){return ur.makeTranslation(e,t,n),this.applyMatrix4(ur),this}scale(e,t,n){return ur.makeScale(e,t,n),this.applyMatrix4(ur),this}lookAt(e){return dr.lookAt(e),dr.updateMatrix(),this.applyMatrix4(dr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(fr).negate(),this.translate(fr.x,fr.y,fr.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new ir(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&L(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ln);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new V(-1/0,-1/0,-1/0),new V(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];pr.setFromBufferAttribute(n),this.morphTargetsRelative?(hr.addVectors(this.boundingBox.min,pr.min),this.boundingBox.expandByPoint(hr),hr.addVectors(this.boundingBox.max,pr.max),this.boundingBox.expandByPoint(hr)):(this.boundingBox.expandByPoint(pr.min),this.boundingBox.expandByPoint(pr.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&R(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new cr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)R(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new V,1/0);else if(e){let n=this.boundingSphere.center;if(pr.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];mr.setFromBufferAttribute(n),this.morphTargetsRelative?(hr.addVectors(pr.min,mr.min),pr.expandByPoint(hr),hr.addVectors(pr.max,mr.max),pr.expandByPoint(hr)):(pr.expandByPoint(mr.min),pr.expandByPoint(mr.max))}pr.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)hr.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(hr));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)hr.fromBufferAttribute(a,t),o&&(fr.fromBufferAttribute(e,t),hr.add(fr)),r=Math.max(r,n.distanceToSquared(hr))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&R(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){R(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new tr(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new V,s[e]=new V;let c=new V,l=new V,u=new V,d=new B,f=new B,p=new B,m=new V,h=new V;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new V,y=new V,b=new V,x=new V;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new tr(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new V,i=new V,a=new V,o=new V,s=new V,c=new V,l=new V,u=new V;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)hr.fromBufferAttribute(e,t),hr.normalize(),e.setXYZ(t,hr.x,hr.y,hr.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new tr(a,r,i)}if(this.index===null)return L(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},_r=new V,vr=new V,yr=new gt,br=class{constructor(e=new V(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=_r.subVectors(n,t).cross(vr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(_r),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||yr.getNormalMatrix(e),r=this.coplanarPoint(_r).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},xr=0,Sr=class extends it{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:xr++}),this.uuid=ct(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new yn(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ge,this.stencilZFail=Ge,this.stencilZPass=Ge,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){L(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?L(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new yn().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new br().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new B().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new B().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Cr=new V,wr=new V,Tr=new V,Er=new V,Dr=class{constructor(e=new V,t=new V(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Cr)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Cr.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Cr.copy(this.origin).addScaledVector(this.direction,t),Cr.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){wr.copy(e).add(t).multiplyScalar(.5),Tr.copy(t).sub(e).normalize(),Er.copy(this.origin).sub(wr);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Tr),o=Er.dot(this.direction),s=-Er.dot(Tr),c=Er.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(wr).addScaledVector(Tr,d),f}intersectSphere(e,t){if(e.radius<0)return null;Cr.subVectors(e.center,this.origin);let n=Cr.dot(this.direction),r=Cr.dot(Cr)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Cr)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,ee,te,j;if(y>=b&&y>=x?(w=s,D=u,A=p,j=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,ee=_,te=v):(S=l,C=c,T=f,E=d,O=h,k=m,ee=v,te=_)):b>=x?(w=c,D=d,A=m,j=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,ee=v,te=g):(S=s,C=l,T=u,E=f,O=p,k=h,ee=g,te=v)):(w=l,D=f,A=h,j=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,ee=g,te=_):(S=c,C=s,T=d,E=u,O=m,k=p,ee=_,te=g)),w===0)return null;let M=S/w,ne=C/w,N=1/w,re=T-M*D,ie=E-ne*D,ae=O-M*A,oe=k-ne*A,se=ee-M*j,ce=te-ne*j,le=se*oe-ce*ae,P=re*ce-ie*se,ue=ae*ie-oe*re;if(r){if(le<0||P<0||ue<0)return null}else if((le<0||P<0||ue<0)&&(le>0||P>0||ue>0))return null;let de=le+P+ue;if(de===0)return null;let fe=N*(le*D+P*A+ue*j);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Or=class extends Sr{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new yn(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new qt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},kr=new Lt,Ar=new Dr,jr=new cr,Mr=new V,Nr=new V,Pr=new V,Fr=new V,Ir=new V,Lr=new V,Rr=new V,zr=new V,Br=class extends dn{constructor(e=new gr,t=new Or){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Lr.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Ir.fromBufferAttribute(s,e),a?Lr.addScaledVector(Ir,r):Lr.addScaledVector(Ir.sub(t),r))}t.add(Lr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),jr.copy(n.boundingSphere),jr.applyMatrix4(i),Ar.copy(e.ray).recast(e.near),!(jr.containsPoint(Ar.origin)===!1&&(Ar.intersectSphere(jr,Mr)===null||Ar.origin.distanceToSquared(Mr)>(e.far-e.near)**2))&&(kr.copy(i).invert(),Ar.copy(e.ray).applyMatrix4(kr),(n.boundingBox===null||Ar.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Ar)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Hr(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Hr(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Hr(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Hr(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Vr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;zr.copy(s),zr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(zr);return l<n.near||l>n.far?null:{distance:l,point:zr.clone(),object:e}}function Hr(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Nr),e.getVertexPosition(c,Pr),e.getVertexPosition(l,Fr);let u=Vr(e,t,n,r,Nr,Pr,Fr,Rr);if(u){let e=new V;In.getBarycoord(Rr,Nr,Pr,Fr,e),i&&(u.uv=In.getInterpolatedAttribute(i,s,c,l,e,new B)),a&&(u.uv1=In.getInterpolatedAttribute(a,s,c,l,e,new B)),o&&(u.normal=In.getInterpolatedAttribute(o,s,c,l,e,new V),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new V,materialIndex:0};In.getNormal(Nr,Pr,Fr,t.normal),u.face=t,u.barycoord=e}return u}var Ur=class extends jt{constructor(e=null,t=1,n=1,r,i,o,s,c,l=a,u=a,d,f){super(null,o,s,c,l,u,r,i,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Wr=class extends tr{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Gr=new Lt,Kr=new Lt,qr=[],Jr=new Ln,Yr=new Lt,Xr=new Br,Zr=new cr,Qr=class extends Br{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Wr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,Yr)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Ln),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),Jr.copy(e.boundingBox).applyMatrix4(Gr),this.boundingBox.union(Jr)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new cr),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),Zr.copy(e.boundingSphere).applyMatrix4(Gr),this.boundingSphere.union(Zr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Xr.geometry=this.geometry,Xr.material=this.material,Xr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Zr.copy(this.boundingSphere),Zr.applyMatrix4(n),e.ray.intersectsSphere(Zr)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,Gr),Kr.multiplyMatrices(n,Gr),Xr.matrixWorld=Kr,Xr.raycast(e,qr);for(let e=0,n=qr.length;e<n;e++){let n=qr[e];n.instanceId=i,n.object=this,t.push(n)}qr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Wr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ur(new Float32Array(r*this.count),r,this.count,k,_));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},$r=new cr,ei=new B(.5,.5),ti=new V,ni=class{constructor(e=new br,t=new br,n=new br,r=new br,i=new br,a=new br){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=qe,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),$r.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),$r.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($r)}intersectsSprite(e){return $r.center.set(0,0,0),$r.radius=.7071067811865476+ei.distanceTo(e.center),$r.applyMatrix4(e.matrixWorld),this.intersectsSphere($r)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(ti.x=r.normal.x>0?e.max.x:e.min.x,ti.y=r.normal.y>0?e.max.y:e.min.y,ti.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(ti)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ri=class extends Sr{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new yn(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ii=new Lt,ai=new Dr,oi=new cr,si=new V,ci=class extends dn{constructor(e=new gr,t=new ri){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),oi.copy(n.boundingSphere),oi.applyMatrix4(r),oi.radius+=i,e.ray.intersectsSphere(oi)===!1)return;ii.copy(r).invert(),ai.copy(e.ray).applyMatrix4(ii);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);si.fromBufferAttribute(l,n),li(si,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)si.fromBufferAttribute(l,a),li(si,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function li(e,t,n,r,i,a,o){let s=ai.distanceSqToPoint(e);if(s<n){let n=new V;ai.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var ui=class extends jt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},di=class extends jt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},fi=class extends jt{constructor(e,t,n=g,r,i,o,s=a,c=a,l,u=D,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Dt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},pi=class extends fi{constructor(e,t=g,n=301,r,i,o=a,s=a,c,l=D){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,i,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},mi=class extends jt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},hi=class e extends gr{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ir(c,3)),this.setAttribute(`normal`,new ir(l,3)),this.setAttribute(`uv`,new ir(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new V;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},gi=class e extends gr{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new V,g=new V;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=.5/r:_===p&&(C=-.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new ir(o,3)),this.setAttribute(`normal`,new ir(s,3)),this.setAttribute(`uv`,new ir(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},_i=class e extends gr{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new V,l=new B;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new ir(a,3)),this.setAttribute(`normal`,new ir(o,3)),this.setAttribute(`uv`,new ir(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},vi=class e extends gr{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new ir(u,3)),this.setAttribute(`normal`,new ir(d,3)),this.setAttribute(`uv`,new ir(f,2));function _(){let a=new V,_=new V,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new B,m=new V,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},yi=class e extends vi{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},bi=class e extends gr{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new ir(i,3)),this.setAttribute(`normal`,new ir(i.slice(),3)),this.setAttribute(`uv`,new ir(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new V,r=new V,i=new V;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new V;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new V;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new V,t=new V,n=new V,r=new V,o=new B,s=new B,c=new B;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},xi=class e extends bi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Si=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){L(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new B:new V);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new V,r=[],i=[],a=[],o=new V,s=new Lt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new V)}i[0]=new V,a[0]=new V;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(z(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(z(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ci=class extends Si{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new B){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},wi=class extends Ci{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Ti(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Ei=new V,Di=new V,Oi=new Ti,ki=new Ti,Ai=new Ti,ji=class extends Si{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new V){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Di.subVectors(r[0],r[1]).add(r[0]),c=Di);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Ei.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Ei),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Oi.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),ki.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Ai.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Oi.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),ki.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Ai.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Oi.calc(s),ki.calc(s),Ai.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Mi(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Ni(e,t){let n=1-e;return n*n*t}function Pi(e,t){return 2*(1-e)*e*t}function Fi(e,t){return e*e*t}function Ii(e,t,n,r){return Ni(e,t)+Pi(e,n)+Fi(e,r)}function Li(e,t){let n=1-e;return n*n*n*t}function Ri(e,t){let n=1-e;return 3*n*n*e*t}function zi(e,t){return 3*(1-e)*e*e*t}function Bi(e,t){return e*e*e*t}function Vi(e,t,n,r,i){return Li(e,t)+Ri(e,n)+zi(e,r)+Bi(e,i)}var Hi=class extends Si{constructor(e=new B,t=new B,n=new B,r=new B){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Vi(e,r.x,i.x,a.x,o.x),Vi(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Ui=class extends Si{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Vi(e,r.x,i.x,a.x,o.x),Vi(e,r.y,i.y,a.y,o.y),Vi(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Wi=class extends Si{constructor(e=new B,t=new B){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new B){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new B){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Gi=class extends Si{constructor(e=new V,t=new V){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new V){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ki=class extends Si{constructor(e=new B,t=new B,n=new B){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new B){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Ii(e,r.x,i.x,a.x),Ii(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},qi=class extends Si{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Ii(e,r.x,i.x,a.x),Ii(e,r.y,i.y,a.y),Ii(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ji=class extends Si{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new B){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Mi(o,s.x,c.x,l.x,u.x),Mi(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new B().fromArray(n))}return this}},Yi=Object.freeze({__proto__:null,ArcCurve:wi,CatmullRomCurve3:ji,CubicBezierCurve:Hi,CubicBezierCurve3:Ui,EllipseCurve:Ci,LineCurve:Wi,LineCurve3:Gi,QuadraticBezierCurve:Ki,QuadraticBezierCurve3:qi,SplineCurve:Ji}),Xi=class extends Si{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Yi[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Yi[n.type]().fromJSON(n))}return this}},Zi=class extends Xi{constructor(e){super(),this.type=`Path`,this.currentPoint=new B,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Wi(this.currentPoint.clone(),new B(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Ki(this.currentPoint.clone(),new B(e,t),new B(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new Hi(this.currentPoint.clone(),new B(e,t),new B(n,r),new B(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Ji([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Ci(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Qi=class extends Zi{constructor(e){super(e),this.uuid=ct(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new Zi().fromJSON(n))}return this}};function $i(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ea(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l;if(r&&(a=sa(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return na(a,o,n,s,c,l,0),o}function ea(e,t,n,r,i){let a;if(i===ja(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Oa(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Oa(i/r|0,e[i],e[i+1],a);return a&&ba(a,a.next)&&(ka(a),a=a.next),a}function ta(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(ba(n,n.next)||ya(n.prev,n,n.next)===0)){if(ka(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function na(e,t,n,r,i,a,o){if(!e)return;!o&&a&&fa(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?ia(e,r,i,a):ra(e))t.push(c.i,e.i,l.i),ka(e),e=l.next,s=l.next;else if(e=l,e===s){o?o===1?(e=aa(ta(e),t),na(e,t,n,r,i,a,2)):o===2&&oa(e,t,n,r,i,a):na(ta(e),t,n,r,i,a,1);break}}}function ra(e){let t=e.prev,n=e,r=e.next;if(ya(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&_a(i,s,a,c,o,l,m.x,m.y)&&ya(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function ia(e,t,n,r){let i=e.prev,a=e,o=e.next;if(ya(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=ma(p,m,t,n,r),v=ma(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&_a(s,u,c,d,l,f,y.x,y.y)&&ya(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&_a(s,u,c,d,l,f,b.x,b.y)&&ya(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&_a(s,u,c,d,l,f,y.x,y.y)&&ya(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&_a(s,u,c,d,l,f,b.x,b.y)&&ya(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function aa(e,t){let n=e;do{let r=n.prev,i=n.next.next;!ba(r,i)&&xa(r,n,n.next,i)&&Ta(r,i)&&Ta(i,r)&&(t.push(r.i,n.i,i.i),ka(n),ka(n.next),n=e=i),n=n.next}while(n!==e);return ta(n)}function oa(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&va(o,e)){let s=Da(o,e);o=ta(o,o.next),s=ta(s,s.next),na(o,t,n,r,i,a,0),na(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function sa(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ea(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(ha(o))}i.sort(ca);for(let e=0;e<i.length;e++)n=la(i[e],n);return n}function ca(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y,n===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x))),n}function la(e,t){let n=ua(e,t);if(!n)return t;let r=Da(n,e);return ta(r,r.next),ta(n,n.next)}function ua(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(ba(e,n))return n;do{if(ba(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&ga(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);Ta(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&da(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}function da(e,t){return ya(e.prev,e,t.prev)<0&&ya(t.next,e,e.next)<0}function fa(e,t,n,r){let i=e;do i.z===0&&(i.z=ma(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,pa(i)}function pa(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ,o);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}function ma(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function ha(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function ga(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function _a(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&ga(e,t,n,r,i,a,o,s)}function va(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!wa(e,t)&&(Ta(e,t)&&Ta(t,e)&&Ea(e,t)&&(ya(e.prev,e,t.prev)||ya(e,t.prev,t))||ba(e,t)&&ya(e.prev,e,e.next)>0&&ya(t.prev,t,t.next)>0)}function ya(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function ba(e,t){return e.x===t.x&&e.y===t.y}function xa(e,t,n,r){let i=Ca(ya(e,t,n)),a=Ca(ya(e,t,r)),o=Ca(ya(n,r,e)),s=Ca(ya(n,r,t));return!!(i!==a&&o!==s||i===0&&Sa(e,n,t)||a===0&&Sa(e,r,t)||o===0&&Sa(n,e,r)||s===0&&Sa(n,t,r))}function Sa(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Ca(e){return e>0?1:e<0?-1:0}function wa(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&xa(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Ta(e,t){return ya(e.prev,e,e.next)<0?ya(e,t,e.next)>=0&&ya(e,e.prev,t)>=0:ya(e,t,e.prev)<0||ya(e,e.next,t)<0}function Ea(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Da(e,t){let n=Aa(e.i,e.x,e.y),r=Aa(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Oa(e,t,n,r){let i=Aa(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function ka(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function Aa(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function ja(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Ma=class{static triangulate(e,t,n=2){return $i(e,t,n)}},Na=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];Pa(e),Fa(n,e);let a=e.length;t.forEach(Pa);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,Fa(n,t[e]);let o=Ma.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function Pa(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function Fa(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var Ia=class e extends gr{constructor(e=new Qi([new B(.5,.5),new B(-.5,.5),new B(-.5,-.5),new B(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++){let n=e[t];a(n)}this.setAttribute(`position`,new ir(r,3)),this.setAttribute(`uv`,new ir(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?La:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new V,b=new V,x=new V}l||(p=0,u=0,d=0,f=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;if(!Na.isClockWise(C)){C=C.reverse();for(let e=0,t=w.length;e<t;e++){let t=w[e];Na.isClockWise(t)&&(w[e]=t.reverse())}}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||R(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new B(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new B(r/a,i/a)}let ee=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),ee[e]=A(D[e],D[n],D[r]);let te=[],j,M=ee.concat();for(let e=0,t=E;e<t;e++){let t=w[e];j=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),j[e]=A(t[e],t[r],t[i]);te.push(j),M=M.concat(j)}let ne;if(p===0)ne=Na.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],ee[t],a);se(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];j=te[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],j[e],a);se(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}ne=Na.triangulateShape(e,t)}let N=ne.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],M[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),se(x.x,x.y,x.z)):se(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],M[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),se(x.x,x.y,x.z)):se(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],ee[e],r);se(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];j=te[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],j[e],r);_?se(i.x,i.y+g[s-1].y,g[s-1].x+n):se(i.x,i.y,c+n)}}}ie(),ae();function ie(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<N;e++){let n=ne[e];ce(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<N;e++){let n=ne[e];ce(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<N;e++){let t=ne[e];ce(t[2],t[1],t[0])}for(let e=0;e<N;e++){let t=ne[e];ce(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)}function ae(){let e=r.length/3,t=0;oe(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];oe(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}function oe(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);le(t+r+n,t+i+n,t+i+a,t+r+a)}}}function se(e,t,n){a.push(e),a.push(t),a.push(n)}function ce(e,t,i){P(e),P(t),P(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);ue(o[0]),ue(o[1]),ue(o[2])}function le(e,t,i,a){P(e),P(t),P(a),P(t),P(i),P(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);ue(s[0]),ue(s[1]),ue(s[3]),ue(s[1]),ue(s[2]),ue(s[3])}function P(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function ue(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Ra(t,n,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Yi[i.type]().fromJSON(i)),new e(r,t.options)}},La={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new B(a,o),new B(s,c),new B(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new B(o,1-c),new B(l,1-d),new B(f,1-m),new B(h,1-_)]:[new B(s,1-c),new B(u,1-d),new B(p,1-m),new B(g,1-_)]}};function Ra(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}var za=class e extends bi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ba=class e extends gr{constructor(e=[new B(0,-.5),new B(.5,0),new B(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=z(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new V,d=new B,f=new V,p=new V,m=new V,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=g*1,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new ir(a,3)),this.setAttribute(`uv`,new ir(o,2)),this.setAttribute(`normal`,new ir(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Va=class e extends bi{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ha=class e extends gr{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ir(p,3)),this.setAttribute(`normal`,new ir(m,3)),this.setAttribute(`uv`,new ir(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Ua=class e extends gr{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new V,p=new B;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new ir(s,3)),this.setAttribute(`normal`,new ir(c,3)),this.setAttribute(`uv`,new ir(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Wa=class e extends gr{constructor(e=new Qi([new B(0,.5),new B(-.5,-.5),new B(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new ir(r,3)),this.setAttribute(`normal`,new ir(i,3)),this.setAttribute(`uv`,new ir(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;Na.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];Na.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=Na.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Ga(t,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function Ga(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var Ka=class e extends gr{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new V,d=new V,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new ir(p,3)),this.setAttribute(`normal`,new ir(m,3)),this.setAttribute(`uv`,new ir(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},qa=class e extends gr{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new V,f=new V,p=new V;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new ir(c,3)),this.setAttribute(`normal`,new ir(l,3)),this.setAttribute(`uv`,new ir(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Ja(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Xa(i))i.isRenderTargetTexture?(L(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Xa(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Ya(e){let t={};for(let n=0;n<e.length;n++){let r=Ja(e[n]);for(let e in r)t[e]=r[e]}return t}function Xa(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Za(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Qa(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:xt.workingColorSpace}var $a={clone:Ja,merge:Ya},eo=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,to=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,no=class extends Sr{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=eo,this.fragmentShader=to,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ja(e.uniforms),this.uniformsGroups=Za(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new yn().setHex(r.value);break;case`v2`:this.uniforms[n].value=new B().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Mt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new gt().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new Lt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ro=class extends no{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},io=class extends Sr{constructor(e){super(),this.isMeshToonMaterial=!0,this.defines={TOON:``},this.type=`MeshToonMaterial`,this.color=new yn(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new yn(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new B(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.gradientMap=e.gradientMap,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.alphaMap=e.alphaMap,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ao=class extends Sr{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=Be,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},oo=class extends Sr{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function so(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function co(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var lo=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},uo=class extends lo{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Le,endingEnd:Le}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case Re:i=e,o=2*t-n;break;case ze:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case Re:a=e,s=2*n-t;break;case ze:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},fo=class extends lo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},po=class extends lo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},mo=class extends lo{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=_o(n,t,g,y,r);i[p]=ho(x,o,_,b,m)}return i}};function ho(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function go(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function _o(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=ho(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=go(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var vo=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=so(t,this.TimeBufferType),this.values=so(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:so(e.times,Array),values:so(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),co(e.settings)&&(n.settings={inTangents:so(e.settings.inTangents,Array),outTangents:so(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new po(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new fo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new uo(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new mo(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Pe:t=this.InterpolantFactoryMethodDiscrete;break;case Fe:t=this.InterpolantFactoryMethodLinear;break;case Ie:t=this.InterpolantFactoryMethodSmooth;break;case I:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return L(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Pe;case this.InterpolantFactoryMethodLinear:return Fe;case this.InterpolantFactoryMethodSmooth:return Ie;case this.InterpolantFactoryMethodBezier:return I}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;co(this.settings)&&(yo(this.settings.inTangents,e),yo(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(R(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(R(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){R(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){R(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&Ye(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){R(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===Ie,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,co(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function yo(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}vo.prototype.ValueTypeName=``,vo.prototype.TimeBufferType=Float32Array,vo.prototype.ValueBufferType=Float32Array,vo.prototype.DefaultInterpolation=Fe;var bo=class extends vo{constructor(e,t,n){super(e,t,n)}};bo.prototype.ValueTypeName=`bool`,bo.prototype.ValueBufferType=Array,bo.prototype.DefaultInterpolation=Pe,bo.prototype.InterpolantFactoryMethodLinear=void 0,bo.prototype.InterpolantFactoryMethodSmooth=void 0;var xo=class extends vo{constructor(e,t,n,r){super(e,t,n,r)}};xo.prototype.ValueTypeName=`color`;var So=class extends vo{constructor(e,t,n,r){super(e,t,n,r)}};So.prototype.ValueTypeName=`number`;var Co=class extends lo{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)pt.slerpFlat(i,0,a,c-o,a,c,s);return i}},wo=class extends vo{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Co(this.times,this.values,this.getValueSize(),e)}};wo.prototype.ValueTypeName=`quaternion`,wo.prototype.InterpolantFactoryMethodSmooth=void 0;var To=class extends vo{constructor(e,t,n){super(e,t,n)}};To.prototype.ValueTypeName=`string`,To.prototype.ValueBufferType=Array,To.prototype.DefaultInterpolation=Pe,To.prototype.InterpolantFactoryMethodLinear=void 0,To.prototype.InterpolantFactoryMethodSmooth=void 0;var Eo=class extends vo{constructor(e,t,n,r){super(e,t,n,r)}};Eo.prototype.ValueTypeName=`vector`;var Do=class extends dn{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new yn(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Oo=class extends Do{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(dn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new yn(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},ko=new Lt,Ao=new V,jo=new V,Mo=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new B(512,512),this.mapType=d,this.map=null,this.mapPass=null,this.matrix=new Lt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ni,this._frameExtents=new B(1,1),this._viewportCount=1,this._viewports=[new Mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Ao.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ao),jo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(jo),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){ko.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ko,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(ko)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},No=new V,Po=new pt,Fo=new V,Io=class extends dn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Lt,this.projectionMatrix=new Lt,this.projectionMatrixInverse=new Lt,this.coordinateSystem=qe,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(No,Po,Fo),Fo.x===1&&Fo.y===1&&Fo.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(No,Po,Fo.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(No,Po,Fo),Fo.x===1&&Fo.y===1&&Fo.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(No,Po,Fo.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Lo=new V,Ro=new B,zo=new B,Bo=class extends Io{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=st*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ot*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return st*2*Math.atan(Math.tan(ot*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Lo.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Lo.x,Lo.y).multiplyScalar(-e/Lo.z),Lo.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Lo.x,Lo.y).multiplyScalar(-e/Lo.z)}getViewSize(e,t){return this.getViewBounds(e,Ro,zo),t.subVectors(zo,Ro)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ot*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Vo=class extends Io{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Ho=class extends Mo{constructor(){super(new Vo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Uo=class extends Do{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(dn.DEFAULT_UP),this.updateMatrix(),this.target=new dn,this.shadow=new Ho}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Wo=class extends Do{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},Go=-90,Ko=1,qo=class extends dn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Bo(Go,Ko,e,t);r.layers=this.layers,this.add(r);let i=new Bo(Go,Ko,e,t);i.layers=this.layers,this.add(i);let a=new Bo(Go,Ko,e,t);a.layers=this.layers,this.add(a);let o=new Bo(Go,Ko,e,t);o.layers=this.layers,this.add(o);let s=new Bo(Go,Ko,e,t);s.layers=this.layers,this.add(s);let c=new Bo(Go,Ko,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Jo=class extends Bo{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Yo=`\\[\\]\\.:\\/`,Xo=RegExp(`[\\[\\]\\.:\\/]`,`g`),Zo=`[^\\[\\]\\.:\\/]`,Qo=`[^`+Yo.replace(`\\.`,``)+`]`,$o=`((?:WC+[\\/:])*)`.replace(`WC`,Zo),es=`(WCOD+)?`.replace(`WCOD`,Qo),ts=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Zo),ns=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Zo),rs=RegExp(`^`+$o+es+ts+ns+`$`),is=[`material`,`materials`,`bones`,`map`],as=class{constructor(e,t,n){let r=n||os.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},os=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Xo,``)}static parseTrackName(e){let t=rs.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);is.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){L(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){R(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){R(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){R(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){R(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){R(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){R(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;R(`PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){R(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};os.Composite=as,os.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},os.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},os.prototype.GetterByBindingType=[os.prototype._getValue_direct,os.prototype._getValue_array,os.prototype._getValue_arrayElement,os.prototype._getValue_toArray],os.prototype.SetterByBindingTypeAndVersioning=[[os.prototype._setValue_direct,os.prototype._setValue_direct_setNeedsUpdate,os.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[os.prototype._setValue_array,os.prototype._setValue_array_setNeedsUpdate,os.prototype._setValue_array_setMatrixWorldNeedsUpdate],[os.prototype._setValue_arrayElement,os.prototype._setValue_arrayElement_setNeedsUpdate,os.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[os.prototype._setValue_fromArray,os.prototype._setValue_fromArray_setNeedsUpdate,os.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ss=new Lt,cs=class{constructor(e,t,n=0,r=1/0){this.ray=new Dr(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Jt,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):R(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return ss.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(ss),this}intersectObject(e,t=!0,n=[]){return us(e,this,n,t),n.sort(ls),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)us(e[r],this,n,t);return n.sort(ls),n}};function ls(e,t){return e.distance-t.distance}function us(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)us(r[e],t,n,!0)}}(class e{static{e.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}});function ds(e,t,n,r){let i=fs(r);switch(n){case w:return e*t;case k:return e*t/i.components*i.byteLength;case A:return e*t/i.components*i.byteLength;case ee:return e*t*2/i.components*i.byteLength;case te:return e*t*2/i.components*i.byteLength;case T:return e*t*3/i.components*i.byteLength;case E:return e*t*4/i.components*i.byteLength;case j:return e*t*4/i.components*i.byteLength;case M:case ne:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case N:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ae:case se:return Math.max(e,16)*Math.max(t,8)/4;case ie:case oe:return Math.max(e,8)*Math.max(t,8)/2;case ce:case le:case ue:case de:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case P:case fe:case pe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case he:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ge:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case _e:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case be:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case xe:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case we:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Te:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case Ee:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case De:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Oe:case ke:case Ae:return Math.ceil(e/4)*Math.ceil(t/4)*16;case je:case Me:return Math.ceil(e/4)*Math.ceil(t/4)*8;case Ne:case F:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function fs(e){switch(e){case d:case f:return{byteLength:1,components:1};case m:case p:case v:return{byteLength:2,components:1};case y:case b:return{byteLength:2,components:4};case g:case h:case _:return{byteLength:4,components:1};case S:case C:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`186`}})),typeof window<`u`&&(window.__THREE__?L(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`186`);function ps(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function ms(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var hs={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},H={common:{diffuse:{value:new yn(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new gt}},envmap:{envMap:{value:null},envMapRotation:{value:new gt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new gt},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new yn(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new V},probesMax:{value:new V},probesResolution:{value:new V}},points:{diffuse:{value:new yn(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0},uvTransform:{value:new gt}},sprite:{diffuse:{value:new yn(16777215)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}}},gs={basic:{uniforms:Ya([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.fog]),vertexShader:hs.meshbasic_vert,fragmentShader:hs.meshbasic_frag},lambert:{uniforms:Ya([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new yn(0)},envMapIntensity:{value:1}}]),vertexShader:hs.meshlambert_vert,fragmentShader:hs.meshlambert_frag},phong:{uniforms:Ya([H.common,H.specularmap,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.fog,H.lights,{emissive:{value:new yn(0)},specular:{value:new yn(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:hs.meshphong_vert,fragmentShader:hs.meshphong_frag},standard:{uniforms:Ya([H.common,H.envmap,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.roughnessmap,H.metalnessmap,H.fog,H.lights,{emissive:{value:new yn(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:hs.meshphysical_vert,fragmentShader:hs.meshphysical_frag},toon:{uniforms:Ya([H.common,H.aomap,H.lightmap,H.emissivemap,H.bumpmap,H.normalmap,H.displacementmap,H.gradientmap,H.fog,H.lights,{emissive:{value:new yn(0)}}]),vertexShader:hs.meshtoon_vert,fragmentShader:hs.meshtoon_frag},matcap:{uniforms:Ya([H.common,H.bumpmap,H.normalmap,H.displacementmap,H.fog,{matcap:{value:null}}]),vertexShader:hs.meshmatcap_vert,fragmentShader:hs.meshmatcap_frag},points:{uniforms:Ya([H.points,H.fog]),vertexShader:hs.points_vert,fragmentShader:hs.points_frag},dashed:{uniforms:Ya([H.common,H.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:hs.linedashed_vert,fragmentShader:hs.linedashed_frag},depth:{uniforms:Ya([H.common,H.displacementmap]),vertexShader:hs.depth_vert,fragmentShader:hs.depth_frag},normal:{uniforms:Ya([H.common,H.bumpmap,H.normalmap,H.displacementmap,{opacity:{value:1}}]),vertexShader:hs.meshnormal_vert,fragmentShader:hs.meshnormal_frag},sprite:{uniforms:Ya([H.sprite,H.fog]),vertexShader:hs.sprite_vert,fragmentShader:hs.sprite_frag},background:{uniforms:{uvTransform:{value:new gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:hs.background_vert,fragmentShader:hs.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new gt}},vertexShader:hs.backgroundCube_vert,fragmentShader:hs.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:hs.cube_vert,fragmentShader:hs.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:hs.equirect_vert,fragmentShader:hs.equirect_frag},distance:{uniforms:Ya([H.common,H.displacementmap,{referencePosition:{value:new V},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:hs.distance_vert,fragmentShader:hs.distance_frag},shadow:{uniforms:Ya([H.lights,H.fog,{color:{value:new yn(0)},opacity:{value:1}}]),vertexShader:hs.shadow_vert,fragmentShader:hs.shadow_frag}};gs.physical={uniforms:Ya([gs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new gt},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new gt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new gt},sheen:{value:0},sheenColor:{value:new yn(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new gt},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new gt},attenuationDistance:{value:0},attenuationColor:{value:new yn(0)},specularColor:{value:new yn(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new gt},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new gt}}]),vertexShader:hs.meshphysical_vert,fragmentShader:hs.meshphysical_frag};var _s={r:0,b:0,g:0},vs=new Lt,ys=new gt;ys.set(-1,0,0,0,1,0,0,0,1);function bs(e,t,n,r,i,a){let o=new yn(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&(i.isCubeTexture||i.mapping===306)?(l===void 0&&(l=new Br(new hi(1,1,1),new no({name:`BackgroundCubeMaterial`,uniforms:Ja(gs.backgroundCube.uniforms),vertexShader:gs.backgroundCube.vertexShader,fragmentShader:gs.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(vs.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isCubeTexture&&i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ys),l.material.toneMapped=xt.getTransfer(i.colorSpace)!==We,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Br(new Ha(2,2),new no({name:`BackgroundMaterial`,uniforms:Ja(gs.background.uniforms),vertexShader:gs.background.vertexShader,fragmentShader:gs.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=xt.getTransfer(i.colorSpace)!==We,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(_s,Qa(e)),n.buffers.color.setClear(_s.r,_s.g,_s.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function xs(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,p=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Ss(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function Cs(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(L(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.logarithmicDepthBuffer===!0,f=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`);n.reversedDepthBuffer===!0&&f===!1&&L(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:d,reversedDepthBuffer:f,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function ws(e){let t=this,n=null,r=0,i=!1,a=!1,o=new br,s=new gt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Ts=4,Es=6,Ds=20,Os=256,ks=new Vo,As=new yn,js=null,Ms=0,Ns=0,Ps=!1,Fs=new V,Is=new V,Ls=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Fs}=i;js=this._renderer.getRenderTarget(),Ms=this._renderer.getActiveCubeFace(),Ns=this._renderer.getActiveMipmapLevel(),Ps=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s,o),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Ws(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Us(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(js,Ms,Ns),this._renderer.xr.enabled=Ps,e.scissorTest=!1,Bs(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),js=this._renderer.getRenderTarget(),Ms=this._renderer.getActiveCubeFace(),Ns=this._renderer.getActiveMipmapLevel(),Ps=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:c,minFilter:c,generateMipmaps:!1,type:v,format:E,colorSpace:He,depthBuffer:!1},r=zs(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=zs(e,t,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods}=Rs(r)),this._blurMaterial=Hs(r,e,t),this._ggxMaterial=Vs(r,e,t)}return r}_compileMaterial(e){let t=new Br(new gr,e);this._renderer.compile(t,ks)}_sceneToCubeUV(e,t,n,r,i){let a=new Bo(90,1,t,n),o=[1,-1,1,1,1,1],s=[1,1,1,-1,-1,-1],c=this._renderer,l=c.autoClear,u=c.toneMapping;c.getClearColor(As),c.toneMapping=0,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(r),c.clearDepth(),c.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Br(new hi,new Or({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,f=d.material,p=!1,m=e.background;m?m.isColor&&(f.color.copy(m),e.background=null,p=!0):(f.color.copy(As),p=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x+s[t],i.y,i.z)):n===1?(a.up.set(0,0,o[t]),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y+s[t],i.z)):(a.up.set(0,o[t],0),a.position.set(i.x,i.y,i.z),a.lookAt(i.x,i.y,i.z+s[t]));let l=this._cubeSize;Bs(r,n*l,t>2?l:0,l,l),c.setRenderTarget(r),p&&c.render(d,a),c.render(e,a)}c.toneMapping=u,c.autoClear=l,e.background=m}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Ws()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Us());let i=r?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=i;let o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Bs(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,ks)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodMeshes.length;for(let t=1;t<r;t++)this._applyGGXFilter(e,t-1,t);t.autoClear=n}_applyGGXFilter(e,t,n){let r=this._renderer,i=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let s=a.uniforms,c=n/(this._lodMeshes.length-1),l=t/(this._lodMeshes.length-1),u=Math.sqrt(c*c-l*l)*(c*1.25),{_lodMax:d}=this,f=this._sizeLods[n],p=3*f*(n>d-Ts?n-d+Ts:0),m=4*(this._cubeSize-f);s.envMap.value=e.texture,s.roughness.value=u,s.mipInt.value=d-t,Bs(i,p,m,3*f,2*f),r.setRenderTarget(i),r.render(o,ks),s.envMap.value=i.texture,s.roughness.value=0,s.mipInt.value=d-n,Bs(e,p,m,3*f,2*f),r.setRenderTarget(e),r.render(o,ks)}_blur(e,t,n,r){let i=this._pingPongRenderTarget,a=Math.min(r,Math.PI)/Math.SQRT2;this._blurPass(e,i,t,n,a),this._blurPass(i,e,n,n,a)}_blurPass(e,t,n,r,i){let a=this._renderer,o=this._blurMaterial,s=this._lodMeshes[r];s.material=o;let c=o.uniforms;c.envMap.value=e.texture,c.sigma.value=i,c.mipInt.value=this._lodMax-n;let l=this._sizeLods[r];Bs(t,3*l*(r>this._lodMax-Ts?r-this._lodMax+Ts:0),4*(this._cubeSize-l),3*l,2*l),a.setRenderTarget(t),a.render(s,ks)}};function Rs(e){let t=[],n=[],r=e,i=e-Ts+1+Es;for(let e=0;e<i;e++){let e=2**r;t.push(e);let i=1/(e-2),a=-i,o=1+i,s=[a,a,o,a,o,o,a,a,o,o,a,o],c=new Float32Array(108),l=new Float32Array(108);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];c.set(r,18*e);for(let t=0;t<6;t++){let n=s[t*2]*2-1,r=s[t*2+1]*2-1;e===0?Is.set(1,r,n):e===1?Is.set(-n,1,-r):e===2?Is.set(-n,r,1):e===3?Is.set(-1,r,-n):e===4?Is.set(-n,-1,r):Is.set(n,r,-1),Is.toArray(l,(e*6+t)*3)}}let u=new gr;u.setAttribute(`position`,new tr(c,3)),u.setAttribute(`outputDirection`,new tr(l,3)),n.push(new Br(u,null)),r>Ts&&r--}return{lodMeshes:n,sizeLods:t}}function zs(e,t,n){let r=new Pt(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Bs(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Vs(e,t,n){return new no({name:`PMREMGGXConvolution`,defines:{GGX_SAMPLES:Os,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Gs(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Hs(e,t,n){return new no({name:`SphericalGaussianBlur`,defines:{SAMPLES:Ds,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},sigma:{value:0},mipInt:{value:0}},vertexShader:Gs(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Us(){return new no({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Gs(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ws(){return new no({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gs(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Gs(){return`

		precision mediump float;
		precision mediump int;

		attribute vec3 outputDirection;

		varying vec3 vOutputDirection;

		void main() {

			vOutputDirection = outputDirection;
			gl_Position = vec4( position, 1.0 );

		}
	`}var Ks=class extends Pt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ui(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new hi(5,5,5),i=new no({name:`CubemapFromEquirect`,uniforms:Ja(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Br(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new qo(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}};function qs(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Ks(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Ls(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Ls(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Js(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&tt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Ys(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(i===void 0)return;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else{let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}let s=new(i.count>=65535?rr:nr)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function Xs(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Zs(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:R(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function Qs(e,t,n){let r=new WeakMap,i=new Mt;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Ft(h,p,m,u);g.type=_,g.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new B(p,m)},r.set(o,d);function y(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function $s(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var ec={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function tc(e,t,n,r,i,a){let o=new Pt(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=new gr;l.setAttribute(`position`,new ir([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute(`uv`,new ir([0,2,0,0,2,0],2));let u=new ro({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Br(l,u),f=new Vo(-1,1,1,-1,0,1),p=null,m=null,h=!1,g,_=null,y=[],b=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new Pt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}),c=new Pt(t,n,{type:v,depthBuffer:!1,stencilBuffer:!1}));for(let e=0;e<y.length;e++){let r=y[e];r.setSize&&r.setSize(t,n)}},this.begin=function(e,t){if(h||e.toneMapping===0&&y.length===0)return!1;if(_=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),g=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e,t){e.toneMapping=g,h=!0;let n=o,r=s;for(let i=0;i<y.length;i++){let a=y[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(p!==e.outputColorSpace||m!==e.toneMapping){p=e.outputColorSpace,m=e.toneMapping,u.defines={},xt.getTransfer(p)===`srgb`&&(u.defines.SRGB_TRANSFER=``);let t=ec[m];t&&(u.defines[t]=``),u.needsUpdate=!0}u.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(_),e.render(d,f),_=null,h=!1},this.isCompositing=function(){return h},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l.dispose(),u.dispose()}}var nc=new jt,rc=new fi(1,1),ic=new Ft,ac=new It,oc=new ui,sc=[],cc=[],lc=new Float32Array(16),uc=new Float32Array(9),dc=new Float32Array(4);function fc(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=sc[i];if(a===void 0&&(a=new Float32Array(i),sc[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function pc(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function mc(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function hc(e,t){let n=cc[t];n===void 0&&(n=new Int32Array(t),cc[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function gc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function _c(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pc(n,t))return;e.uniform2fv(this.addr,t),mc(n,t)}}function vc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(pc(n,t))return;e.uniform3fv(this.addr,t),mc(n,t)}}function yc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pc(n,t))return;e.uniform4fv(this.addr,t),mc(n,t)}}function bc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pc(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),mc(n,t)}else{if(pc(n,r))return;dc.set(r),e.uniformMatrix2fv(this.addr,!1,dc),mc(n,r)}}function xc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pc(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),mc(n,t)}else{if(pc(n,r))return;uc.set(r),e.uniformMatrix3fv(this.addr,!1,uc),mc(n,r)}}function Sc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(pc(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),mc(n,t)}else{if(pc(n,r))return;lc.set(r),e.uniformMatrix4fv(this.addr,!1,lc),mc(n,r)}}function Cc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function wc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pc(n,t))return;e.uniform2iv(this.addr,t),mc(n,t)}}function Tc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(pc(n,t))return;e.uniform3iv(this.addr,t),mc(n,t)}}function Ec(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pc(n,t))return;e.uniform4iv(this.addr,t),mc(n,t)}}function Dc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Oc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(pc(n,t))return;e.uniform2uiv(this.addr,t),mc(n,t)}}function kc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(pc(n,t))return;e.uniform3uiv(this.addr,t),mc(n,t)}}function Ac(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(pc(n,t))return;e.uniform4uiv(this.addr,t),mc(n,t)}}function jc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;this.type===e.SAMPLER_2D_SHADOW?(rc.compareFunction=n.isReversedDepthBuffer()?518:515,a=rc):a=nc,n.setTexture2D(t||a,i)}function Mc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ac,i)}function Nc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||oc,i)}function Pc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ic,i)}function Fc(e){switch(e){case 5126:return gc;case 35664:return _c;case 35665:return vc;case 35666:return yc;case 35674:return bc;case 35675:return xc;case 35676:return Sc;case 5124:case 35670:return Cc;case 35667:case 35671:return wc;case 35668:case 35672:return Tc;case 35669:case 35673:return Ec;case 5125:return Dc;case 36294:return Oc;case 36295:return kc;case 36296:return Ac;case 35678:case 36198:case 36298:case 36306:case 35682:return jc;case 35679:case 36299:case 36307:return Mc;case 35680:case 36300:case 36308:case 36293:return Nc;case 36289:case 36303:case 36311:case 36292:return Pc}}function Ic(e,t){e.uniform1fv(this.addr,t)}function Lc(e,t){let n=fc(t,this.size,2);e.uniform2fv(this.addr,n)}function Rc(e,t){let n=fc(t,this.size,3);e.uniform3fv(this.addr,n)}function zc(e,t){let n=fc(t,this.size,4);e.uniform4fv(this.addr,n)}function Bc(e,t){let n=fc(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Vc(e,t){let n=fc(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Hc(e,t){let n=fc(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Uc(e,t){e.uniform1iv(this.addr,t)}function Wc(e,t){e.uniform2iv(this.addr,t)}function Gc(e,t){e.uniform3iv(this.addr,t)}function Kc(e,t){e.uniform4iv(this.addr,t)}function qc(e,t){e.uniform1uiv(this.addr,t)}function Jc(e,t){e.uniform2uiv(this.addr,t)}function Yc(e,t){e.uniform3uiv(this.addr,t)}function Xc(e,t){e.uniform4uiv(this.addr,t)}function Zc(e,t,n){let r=this.cache,i=t.length,a=hc(n,i);pc(r,a)||(e.uniform1iv(this.addr,a),mc(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?rc:nc;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Qc(e,t,n){let r=this.cache,i=t.length,a=hc(n,i);pc(r,a)||(e.uniform1iv(this.addr,a),mc(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ac,a[e])}function $c(e,t,n){let r=this.cache,i=t.length,a=hc(n,i);pc(r,a)||(e.uniform1iv(this.addr,a),mc(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||oc,a[e])}function el(e,t,n){let r=this.cache,i=t.length,a=hc(n,i);pc(r,a)||(e.uniform1iv(this.addr,a),mc(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ic,a[e])}function tl(e){switch(e){case 5126:return Ic;case 35664:return Lc;case 35665:return Rc;case 35666:return zc;case 35674:return Bc;case 35675:return Vc;case 35676:return Hc;case 5124:case 35670:return Uc;case 35667:case 35671:return Wc;case 35668:case 35672:return Gc;case 35669:case 35673:return Kc;case 5125:return qc;case 36294:return Jc;case 36295:return Yc;case 36296:return Xc;case 35678:case 36198:case 36298:case 36306:case 35682:return Zc;case 35679:case 36299:case 36307:return Qc;case 35680:case 36300:case 36308:case 36293:return $c;case 36289:case 36303:case 36311:case 36292:return el}}var nl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Fc(t.type)}},rl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=tl(t.type)}},il=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},al=/(\w+)(\])?(\[|\.)?/g;function ol(e,t){e.seq.push(t),e.map[t.id]=t}function sl(e,t,n){let r=e.name,i=r.length;for(al.lastIndex=0;;){let a=al.exec(r),o=al.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){ol(n,l===void 0?new nl(s,e,t):new rl(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new il(s),ol(n,e)),n=e}}}var cl=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);sl(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ll(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ul=37297,dl=0;function fl(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var pl=new gt;function ml(e){xt._getMatrix(pl,xt.workingColorSpace,e);let t=`mat3( ${pl.elements.map(e=>e.toFixed(4))} )`;switch(xt.getTransfer(e)){case Ue:return[t,`LinearTransferOETF`];case We:return[t,`sRGBTransferOETF`];default:return L(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function hl(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+fl(e.getShaderSource(t),r)}return i}function gl(e,t){let n=ml(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}var _l={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function vl(e,t){let n=_l[t];return n===void 0?(L(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var yl=new V;function bl(){return xt.getLuminanceCoefficients(yl),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${yl.x.toFixed(4)}, ${yl.y.toFixed(4)}, ${yl.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function xl(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(wl).join(`
`)}function Sl(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Cl(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function wl(e){return e!==``}function Tl(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function El(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Dl=/^[ \t]*#include +<([\w\d./]+)>/gm;function Ol(e){return e.replace(Dl,Al)}var kl=new Map;function Al(e,t){let n=hs[t];if(n===void 0){let e=kl.get(t);if(e!==void 0)n=hs[e],L(`WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`)}return Ol(n)}var jl=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ml(e){return e.replace(jl,Nl)}function Nl(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function Pl(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Fl={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Il(e){return Fl[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Ll={301:`ENVMAP_TYPE_CUBE`,302:`ENVMAP_TYPE_CUBE`,306:`ENVMAP_TYPE_CUBE_UV`};function Rl(e){return e.envMap===!1?`ENVMAP_TYPE_CUBE`:Ll[e.envMapMode]||`ENVMAP_TYPE_CUBE`}var zl={302:`ENVMAP_MODE_REFRACTION`};function Bl(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:zl[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Vl={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Hl(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Vl[e.combine]||`ENVMAP_BLENDING_NONE`}function Ul(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Wl(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Il(n),l=Rl(n),u=Bl(n),d=Hl(n),f=Ul(n),p=xl(n),m=Sl(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(wl).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(wl).join(`
`),_.length>0&&(_+=`
`)):(g=[Pl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(wl).join(`
`),_=[Pl(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.numLightProbeGrids>0?`#define USE_LIGHT_PROBES_GRID`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:hs.tonemapping_pars_fragment,n.toneMapping===0?``:vl(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,hs.colorspace_pars_fragment,gl(`linearToOutputTexel`,n.outputColorSpace),bl(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(wl).join(`
`)),o=Ol(o),o=Tl(o,n),o=El(o,n),s=Ol(s),s=Tl(s,n),s=El(s,n),o=Ml(o),s=Ml(s),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=ll(i,i.VERTEX_SHADER,y),S=ll(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=hl(i,x,`vertex`),n=hl(i,S,`fragment`);R(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):L(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new cl(i,h),T=Cl(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,ul)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=dl++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Gl=0,Kl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new ql(e),t.set(e,n)),n}},ql=class{constructor(e){this.id=Gl++,this.code=e,this.usedTimes=0}};function Jl(e){return e===1030||e===37490||e===36285}function Yl(e,t,n,r,i,a){let o=new Jt,s=new Kl,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f=r.precision,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return c.add(e),e===0?`uv`:`uv${e}`}function h(i,o,l,u,h,g){let _=u.fog,v=h.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=x&&x.mapping===306?x.image.height:null,C=p[i.type];i.precision!==null&&(f=r.getMaxPrecision(i.precision),f!==i.precision&&L(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,f,`instead.`));let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0;v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3);let D,O,k,A;if(C){let e=gs[C];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let ee=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),j=h.isInstancedMesh===!0,M=h.isBatchedMesh===!0,ne=!!i.map,N=!!i.matcap,re=!!x,ie=!!i.aoMap,ae=!!i.lightMap,oe=!!i.bumpMap&&i.wireframe===!1,se=!!i.normalMap,ce=!!i.displacementMap,le=!!i.emissiveMap,P=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.dispersion>0,me=i.retroreflectivity>0,he=i.iridescence>0,ge=i.sheen>0,_e=i.transmission>0,ve=de&&!!i.anisotropyMap,ye=fe&&!!i.clearcoatMap,be=fe&&!!i.clearcoatNormalMap,xe=fe&&!!i.clearcoatRoughnessMap,Se=he&&!!i.iridescenceMap,Ce=he&&!!i.iridescenceThicknessMap,we=ge&&!!i.sheenColorMap,Te=ge&&!!i.sheenRoughnessMap,Ee=!!i.specularMap,De=!!i.specularColorMap,Oe=!!i.specularIntensityMap,ke=_e&&!!i.transmissionMap,Ae=_e&&!!i.thicknessMap,je=!!i.gradientMap,Me=!!i.alphaMap,Ne=i.alphaTest>0,F=!!i.alphaHash,Pe=!!i.extensions,Fe=0;i.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(Fe=e.toneMapping);let Ie={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:f,batching:M,batchingColor:M&&h._colorsTexture!==null,instancing:j,instancingColor:j&&h.instanceColor!==null,instancingMorph:j&&h.morphTexture!==null,outputColorSpace:ee===null?e.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:xt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:N,envMap:re,envMapMode:re&&x.mapping,envMapCubeUVHeight:S,aoMap:ie,lightMap:ae,bumpMap:oe,normalMap:se,displacementMap:ce,emissiveMap:le,normalMapObjectSpace:se&&i.normalMapType===1,normalMapTangentSpace:se&&i.normalMapType===0,packedNormalMap:se&&i.normalMapType===0&&Jl(i.normalMap.format),metalnessMap:P,roughnessMap:ue,anisotropy:de,anisotropyMap:ve,clearcoat:fe,clearcoatMap:ye,clearcoatNormalMap:be,clearcoatRoughnessMap:xe,dispersion:pe,retroreflection:me,iridescence:he,iridescenceMap:Se,iridescenceThicknessMap:Ce,sheen:ge,sheenColorMap:we,sheenRoughnessMap:Te,specularMap:Ee,specularColorMap:De,specularIntensityMap:Oe,transmission:_e,transmissionMap:ke,thicknessMap:Ae,gradientMap:je,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Me,alphaTest:Ne,alphaHash:F,combine:i.combine,mapUv:ne&&m(i.map.channel),aoMapUv:ie&&m(i.aoMap.channel),lightMapUv:ae&&m(i.lightMap.channel),bumpMapUv:oe&&m(i.bumpMap.channel),normalMapUv:se&&m(i.normalMap.channel),displacementMapUv:ce&&m(i.displacementMap.channel),emissiveMapUv:le&&m(i.emissiveMap.channel),metalnessMapUv:P&&m(i.metalnessMap.channel),roughnessMapUv:ue&&m(i.roughnessMap.channel),anisotropyMapUv:ve&&m(i.anisotropyMap.channel),clearcoatMapUv:ye&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:be&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:xe&&m(i.clearcoatRoughnessMap.channel),iridescenceMapUv:Se&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:we&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:Te&&m(i.sheenRoughnessMap.channel),specularMapUv:Ee&&m(i.specularMap.channel),specularColorMapUv:De&&m(i.specularColorMap.channel),specularIntensityMapUv:Oe&&m(i.specularIntensityMap.channel),transmissionMapUv:ke&&m(i.transmissionMap.channel),thicknessMapUv:Ae&&m(i.thicknessMap.channel),alphaMapUv:Me&&m(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(se||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!v.attributes.uv&&(ne||Me),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&se===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:te,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:g.length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Fe,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&xt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&xt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Pe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Pe&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ie.vertexUv1s=c.has(1),Ie.vertexUv2s=c.has(2),Ie.vertexUv3s=c.has(3),c.clear(),Ie}function g(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(_(n,t),v(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function _(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function v(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function y(e){let t=p[e.type],n;if(t){let e=gs[t];n=$a.clone(e.uniforms)}else n=e.uniforms;return n}function b(t,n){let r=u.get(n);return r===void 0?(r=new Wl(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:h,getProgramCacheKey:g,getUniforms:y,acquireProgram:b,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Xl(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Zl(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ql(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function $l(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Zl),r.length>1&&r.sort(t||Ql),i.length>1&&i.sort(t||Ql)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function eu(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new $l,e.set(t,[i])):n>=r.length?(i=new $l,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function tu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new V,color:new yn};break;case`SpotLight`:n={position:new V,direction:new V,color:new yn,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new V,color:new yn,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new V,skyColor:new yn,groundColor:new yn};break;case`RectAreaLight`:n={color:new yn,position:new V,halfWidth:new V,halfHeight:new V}}return e[t.id]=n,n}}}function nu(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ru=0;function iu(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function au(e){let t=new tu,n=nu(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new V);let i=new V,a=new Lt,o=new Lt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(iu);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=H.LTC_FLOAT_1,r.rectAreaLTC2=H.LTC_FLOAT_2):(r.rectAreaLTC1=H.LTC_HALF_1,r.rectAreaLTC2=H.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ru++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function ou(e){let t=new au(e),n=[],r=[],i=[];function a(e){d.camera=e,n.length=0,r.length=0,i.length=0}function o(e){n.push(e)}function s(e){r.push(e)}function c(e){i.push(e)}function l(){t.setup(n)}function u(e){t.setupView(n,e)}let d={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:d,setupLights:l,setupLightsView:u,pushLight:o,pushShadow:s,pushLightProbeGrid:c}}function su(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new ou(e),t.set(n,[a])):r>=i.length?(a=new ou(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var cu=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lu=`uniform sampler2D shadow_pass;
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
}`,uu=[new V(1,0,0),new V(-1,0,0),new V(0,1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1)],du=[new V(0,-1,0),new V(0,-1,0),new V(0,0,1),new V(0,0,-1),new V(0,-1,0),new V(0,-1,0)],fu=new Lt,pu=new V,mu=new V;function hu(e,t,n){let r=new ni,i=new B,o=new B,s=new Mt,l=new ao,u=new oo,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new no({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:cu,fragmentShader:lu}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let y=new gr;y.setAttribute(`position`,new tr(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Br(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(L(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let h=S!==this.type;h&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){L(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;i.copy(p.mapSize);let y=p.getFrameExtents();i.multiply(y),o.copy(p.mapSize),(i.x>f||i.y>f)&&(i.x>f&&(o.x=Math.floor(f/y.x),i.x=o.x*y.x,p.mapSize.x=o.x),i.y>f&&(o.y=Math.floor(f/y.y),i.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||h===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){L(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new Pt(i.x,i.y,{format:ee,type:v,minFilter:c,magFilter:c,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new fi(i.x,i.y,_),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=D,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a}else d.isPointLight?(p.map=new Ks(i.x),p.map.depthTexture=new pi(i.x,g)):(p.map=new Pt(i.x,i.y),p.map.depthTexture=new fi(i.x,i.y,g)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=D,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=c,p.map.depthTexture.magFilter=c):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=a,p.map.depthTexture.magFilter=a);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==i.x||p.map.height!==i.y)&&p.map.setSize(i.x,i.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),pu.setFromMatrixPosition(d.matrixWorld),e.position.copy(pu),mu.copy(e.position),mu.add(uu[t]),e.up.copy(du[t]),e.lookAt(mu),e.updateMatrixWorld(),n.makeTranslation(-pu.x,-pu.y,-pu.z),fu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(fu,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(s)}r=p.getFrustum(t),T(n,l,i,d,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let a=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new Pt(i.x,i.y,{format:ee,type:v}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,b,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,E)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=w(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)T(c[e],i,a,o,s)}function E(e){e.target.removeEventListener(`dispose`,E);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function gu(e,t){function n(){let t=!1,n=new Mt,r=null,i=new Mt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?P(e.DEPTH_TEST):ue(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=rt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?P(e.STENCIL_TEST):ue(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c=new WeakMap,l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new yn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,te=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,M=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(M=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),j=M>=2):(M=parseFloat(/^WebGL (\d)/.exec(ne)[1]),j=M>=1);let N=null,re={},ie=e.getParameter(e.SCISSOR_BOX),ae=e.getParameter(e.VIEWPORT),oe=new Mt().fromArray(ie),se=new Mt().fromArray(ae);function ce(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let le={};le[e.TEXTURE_2D]=ce(e.TEXTURE_2D,e.TEXTURE_2D,1),le[e.TEXTURE_CUBE_MAP]=ce(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),le[e.TEXTURE_2D_ARRAY]=ce(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),le[e.TEXTURE_3D]=ce(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),P(e.DEPTH_TEST),o.setFunc(3),ve(!1),ye(1),P(e.CULL_FACE),ge(0);function P(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ue(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function de(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function fe(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function pe(t){return h!==t&&(e.useProgram(t),h=t,!0)}let me={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};me[103]=e.MIN,me[104]=e.MAX;let he={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ge(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ue(e.BLEND),g=!1);else if(g===!1&&(P(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:R(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:R(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:R(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:R(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(me[n],me[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(he[r],he[i],he[o],he[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function _e(t,n){t.side===2?ue(e.CULL_FACE):P(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ve(r),t.blending===1&&t.transparent===!1?ge(0):ge(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),xe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?P(e.SAMPLE_ALPHA_TO_COVERAGE):ue(e.SAMPLE_ALPHA_TO_COVERAGE)}function ve(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function ye(t){t===0?ue(e.CULL_FACE):(P(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function be(t){t!==k&&(j&&e.lineWidth(t),k=t)}function xe(t,n,r){t?(P(e.POLYGON_OFFSET_FILL),(A!==n||ee!==r)&&(A=n,ee=r,o.getReversed()&&(n=-n),e.polygonOffset(n,r))):ue(e.POLYGON_OFFSET_FILL)}function Se(t){t?P(e.SCISSOR_TEST):ue(e.SCISSOR_TEST)}function Ce(t){t===void 0&&(t=e.TEXTURE0+te-1),N!==t&&(e.activeTexture(t),N=t)}function we(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+te-1:N);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||le[t]),i.type=t,i.texture=n)}function Te(){let t=re[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ee(){try{e.compressedTexImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function De(){try{e.compressedTexImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Oe(){try{e.texSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function ke(){try{e.texSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Ae(){try{e.compressedTexSubImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function je(){try{e.compressedTexSubImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Me(){try{e.texStorage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Ne(){try{e.texStorage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function F(){try{e.texImage2D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Pe(){try{e.texImage3D(...arguments)}catch(e){R(`WebGLState:`,e)}}function Fe(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ie(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function I(t){oe.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),oe.copy(t))}function Le(t){se.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),se.copy(t))}function Re(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function ze(t,n){let r=l.get(n).get(t);c.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),c.set(n,r))}function Be(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},N=null,re={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new yn(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,ee=null,oe.set(0,0,e.canvas.width,e.canvas.height),se.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:P,disable:ue,bindFramebuffer:de,drawBuffers:fe,useProgram:pe,setBlending:ge,setMaterial:_e,setFlipSided:ve,setCullFace:ye,setLineWidth:be,setPolygonOffset:xe,setScissorTest:Se,activeTexture:Ce,bindTexture:we,unbindTexture:Te,compressedTexImage2D:Ee,compressedTexImage3D:De,texImage2D:F,texImage3D:Pe,pixelStorei:Ie,getParameter:Fe,updateUBOMapping:Re,uniformBlockBinding:ze,texStorage2D:Me,texStorage3D:Ne,texSubImage2D:Oe,texSubImage3D:ke,compressedTexSubImage2D:Ae,compressedTexSubImage3D:je,scissor:I,viewport:Le,reset:Be}}function _u(e,t,d,f,p,m,h){let g=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,_=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),v=new B,y=new WeakMap,b=new Set,x,S=new WeakMap,C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):Xe(`canvas`)}function T(e,t,n){let r=1,i=Fe(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);x===void 0&&(x=w(n,a));let o=t?w(n,a):x;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),L(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&L(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(t){e.generateMipmap(t)}function k(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function A(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];L(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||L(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?Ue:xt.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function ee(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,L(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function te(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function j(e){let t=e.target;t.removeEventListener(`dispose`,j),ne(t),t.isVideoTexture&&y.delete(t),t.isHTMLTexture&&b.delete(t)}function M(e){let t=e.target;t.removeEventListener(`dispose`,M),re(t)}function ne(e){let t=f.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=S.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&N(e),Object.keys(r).length===0&&S.delete(n)}f.remove(e)}function N(t){let n=f.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=S.get(r);delete i[n.__cacheKey],h.memory.textures--}function re(t){let n=f.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),f.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let r=t.textures;for(let t=0,n=r.length;t<n;t++){let n=f.get(r[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),h.memory.textures--),f.remove(r[t])}f.remove(t)}let ie=0;function ae(){ie=0}function oe(){return ie}function se(e){ie=e}function ce(){let e=ie;return e>=p.maxTextures&&L(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+p.maxTextures),ie+=1,e}function le(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function P(t,n){let r=f.get(t);if(t.isVideoTexture&&F(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)L(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)L(`WebGLRenderer: Texture marked for update but image is incomplete`);else{be(r,t,n);return}}else t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null);d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}function ue(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?be(r,t,n):(t.isExternalTexture&&(r.__webglTexture=t.sourceTexture?t.sourceTexture:null),d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n))}function de(t,n){let r=f.get(t);t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version?be(r,t,n):d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)}function fe(t,n){let r=f.get(t);t.isCubeDepthTexture!==!0&&t.version>0&&r.__version!==t.version?xe(r,t,n):d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)}let pe={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},me={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},he={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ge(n,r){if(r.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(r.magFilter===1006||r.magFilter===1007||r.magFilter===1005||r.magFilter===1008||r.minFilter===1006||r.minFilter===1007||r.minFilter===1005||r.minFilter===1008)&&L(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,pe[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,pe[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,pe[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,me[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,me[r.minFilter]),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,he[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(r.anisotropy>1||f.get(r).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,p.getMaxAnisotropy())),f.get(r).__currentAnisotropy=r.anisotropy}}}function _e(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,j));let i=n.source,a=S.get(i);a===void 0&&(a={},S.set(i,a));let o=le(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},h.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&N(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function ve(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ye(t,n,r,i){let a=t.updateRanges;if(a.length===0)d.texSubImage2D(e.TEXTURE_2D,0,0,0,n.width,n.height,r,i,n.data);else{a.sort((e,t)=>e.start-t.start);let o=0;for(let e=1;e<a.length;e++){let t=a[o],r=a[e],i=t.start+t.count,s=ve(r.start,n.width,4),c=ve(t.start,n.width,4);r.start<=i+1&&s===c&&ve(r.start+r.count-1,n.width,4)===s?t.count=Math.max(t.count,r.start+r.count-t.start):(++o,a[o]=r)}a.length=o+1;let s=d.getParameter(e.UNPACK_ROW_LENGTH),c=d.getParameter(e.UNPACK_SKIP_PIXELS),l=d.getParameter(e.UNPACK_SKIP_ROWS);d.pixelStorei(e.UNPACK_ROW_LENGTH,n.width);for(let t=0,o=a.length;t<o;t++){let o=a[t],s=Math.floor(o.start/4),c=Math.ceil(o.count/4),l=s%n.width,u=Math.floor(s/n.width),f=c;d.pixelStorei(e.UNPACK_SKIP_PIXELS,l),d.pixelStorei(e.UNPACK_SKIP_ROWS,u),d.texSubImage2D(e.TEXTURE_2D,0,l,u,f,1,r,i,n.data)}t.clearUpdateRanges(),d.pixelStorei(e.UNPACK_ROW_LENGTH,s),d.pixelStorei(e.UNPACK_SKIP_PIXELS,c),d.pixelStorei(e.UNPACK_SKIP_ROWS,l)}}function be(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=_e(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=f.get(o);if(o.version!==s.__version||a===!0){if(d.activeTexture(e.TEXTURE0+r),!(typeof ImageBitmap<`u`&&n.image instanceof ImageBitmap)){let t=xt.getPrimaries(xt.workingColorSpace),r=n.colorSpace===``?null:xt.getPrimaries(n.colorSpace),i=n.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment);let t=T(n.image,!1,p.maxTextureSize);t=Pe(n,t);let c=m.convert(n.format,n.colorSpace),l=m.convert(n.type),u=A(n.internalFormat,c,l,n.normalized,n.colorSpace,n.isVideoTexture);ge(i,n);let f,h=n.mipmaps,g=n.isVideoTexture!==!0,_=s.__version===void 0||a===!0,v=o.dataReady,y=te(n,t);if(n.isDepthTexture)u=ee(n.format===O,n.type),_&&(g?d.texStorage2D(e.TEXTURE_2D,1,u,t.width,t.height):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,null));else if(n.isDataTexture){if(h.length>0){g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data);n.generateMipmaps=!1}else g?(_&&d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height),v&&ye(n,t,c,l)):d.texImage2D(e.TEXTURE_2D,0,u,t.width,t.height,0,c,l,t.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){g&&_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,h[0].width,h[0].height,t.depth);for(let r=0,i=h.length;r<i;r++)if(f=h[r],n.format!==1023){if(c!==null){if(g){if(v){if(n.layerUpdates.size>0){let t=ds(f.width,f.height,n.format,n.type);for(let i of n.layerUpdates){let n=f.data.subarray(i*t/f.data.BYTES_PER_ELEMENT,(i+1)*t/f.data.BYTES_PER_ELEMENT);d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,i,f.width,f.height,1,c,n)}}else d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,f.data)}}else d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,f.data,0,0)}else L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else g?v&&d.texSubImage3D(e.TEXTURE_2D_ARRAY,r,0,0,0,f.width,f.height,t.depth,c,l,f.data):d.texImage3D(e.TEXTURE_2D_ARRAY,r,u,f.width,f.height,t.depth,0,c,l,f.data);n.layerUpdates.size>0&&n.clearLayerUpdates()}else{g&&_&&d.texStorage2D(e.TEXTURE_2D,y,u,h[0].width,h[0].height);for(let t=0,r=h.length;t<r;t++)f=h[t],n.format===1023?g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,l,f.data):d.texImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,c,l,f.data):c===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):g?v&&d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,f.width,f.height,c,f.data):d.compressedTexImage2D(e.TEXTURE_2D,t,u,f.width,f.height,0,f.data)}}else if(n.isDataArrayTexture){if(g){if(_&&d.texStorage3D(e.TEXTURE_2D_ARRAY,y,u,t.width,t.height,t.depth),v){if(n.layerUpdates.size>0){let r=ds(t.width,t.height,n.format,n.type);for(let i of n.layerUpdates){let n=t.data.subarray(i*r/t.data.BYTES_PER_ELEMENT,(i+1)*r/t.data.BYTES_PER_ELEMENT);d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,t.width,t.height,1,c,l,n)}n.clearLayerUpdates()}else d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)}}else d.texImage3D(e.TEXTURE_2D_ARRAY,0,u,t.width,t.height,t.depth,0,c,l,t.data)}else if(n.isData3DTexture)g?(_&&d.texStorage3D(e.TEXTURE_3D,y,u,t.width,t.height,t.depth),v&&d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,c,l,t.data)):d.texImage3D(e.TEXTURE_3D,0,u,t.width,t.height,t.depth,0,c,l,t.data);else if(n.isFramebufferTexture){if(_){if(g)d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height);else{let n=t.width,r=t.height;for(let t=0;t<y;t++)d.texImage2D(e.TEXTURE_2D,t,u,n,r,0,c,l,null),n>>=1,r>>=1}}}else if(n.isHTMLTexture){if(`texElementImage2D`in e){let r=e.canvas;if(r.hasAttribute(`layoutsubtree`)||r.setAttribute(`layoutsubtree`,`true`),t.parentNode!==r){r.appendChild(t),b.add(n),r.onpaint=e=>{let t=e.changedElements;for(let e of b)t.includes(e.image)&&(e.needsUpdate=!0)},r.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(h.length>0){if(g&&_){let t=Fe(h[0]);d.texStorage2D(e.TEXTURE_2D,y,u,t.width,t.height)}for(let t=0,n=h.length;t<n;t++)f=h[t],g?v&&d.texSubImage2D(e.TEXTURE_2D,t,0,0,c,l,f):d.texImage2D(e.TEXTURE_2D,t,u,c,l,f);n.generateMipmaps=!1}else if(g){if(_){let n=Fe(t);d.texStorage2D(e.TEXTURE_2D,y,u,n.width,n.height)}v&&d.texSubImage2D(e.TEXTURE_2D,0,0,0,c,l,t)}else d.texImage2D(e.TEXTURE_2D,0,u,c,l,t);E(n)&&D(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function xe(t,n,r){if(n.image.length!==6)return;let i=_e(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=f.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=xt.getPrimaries(xt.workingColorSpace),s=n.colorSpace===``?null:xt.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;d.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),d.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),d.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),d.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=T(n.image[e],!0,p.maxCubemapSize):f[e]=u?n.image[e].image:n.image[e],f[e]=Pe(n,f[e]);let h=f[0],g=m.convert(n.format,n.colorSpace),_=m.convert(n.type),v=A(n.internalFormat,g,_,n.normalized,n.colorSpace),y=n.isVideoTexture!==!0,b=o.__version===void 0||i===!0,x=a.dataReady,S=te(n,h);ge(e.TEXTURE_CUBE_MAP,n);let C;if(l){y&&b&&d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=f[t].mipmaps;for(let r=0;r<C.length;r++){let i=C[r];n.format===1023?y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,g,_,i.data):g===null?L(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,i.width,i.height,0,i.data)}}}else{if(C=n.mipmaps,y&&b){C.length>0&&S++;let t=Fe(f[0]);d.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(u){y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,g,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,f[t].width,f[t].height,0,g,_,f[t].data);for(let n=0;n<C.length;n++){let r=C[n].image[t].image;y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,g,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,r.width,r.height,0,g,_,r.data)}}else{y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,f[t]);for(let n=0;n<C.length;n++){let r=C[n];y?x&&d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,g,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,v,g,_,r.image[t])}}}E(n)&&D(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function Se(t,n,r,i,a,o){let s=m.convert(r.format,r.colorSpace),c=m.convert(r.type),l=A(r.internalFormat,s,c,r.normalized,r.colorSpace),u=f.get(n),p=f.get(r);if(p.__renderTarget=n,!u.__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),Ne(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.__webglTexture,0,Me(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function Ce(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=ee(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Ne(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=m.convert(a.format,a.colorSpace),s=m.convert(a.type),c=A(a.internalFormat,o,s,a.normalized,a.colorSpace);Ne(n)?g.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,Me(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,Me(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function we(t,n,r){let i=n.isWebGLCubeRenderTarget===!0;if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let a=f.get(n.depthTexture);if(a.__renderTarget=n,(!a.__webglTexture||n.depthTexture.image.width!==n.width||n.depthTexture.image.height!==n.height)&&(n.depthTexture.image.width=n.width,n.depthTexture.image.height=n.height,n.depthTexture.needsUpdate=!0),i){if(a.__webglInit===void 0&&(a.__webglInit=!0,n.depthTexture.addEventListener(`dispose`,j)),a.__webglTexture===void 0){a.__webglTexture=e.createTexture(),d.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture),ge(e.TEXTURE_CUBE_MAP,n.depthTexture);let t=m.convert(n.depthTexture.format),r=m.convert(n.depthTexture.type),i;n.depthTexture.format===1026?i=e.DEPTH_COMPONENT24:n.depthTexture.format===1027&&(i=e.DEPTH24_STENCIL8);for(let a=0;a<6;a++)e.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+a,0,i,n.width,n.height,0,t,r,null)}}else P(n.depthTexture,0);let o=a.__webglTexture,s=Me(n),c=i?e.TEXTURE_CUBE_MAP_POSITIVE_X+r:e.TEXTURE_2D,l=n.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(n.depthTexture.format===1026)Ne(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,l,c,o,0,s):e.framebufferTexture2D(e.FRAMEBUFFER,l,c,o,0);else if(n.depthTexture.format===1027)Ne(n)?g.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,l,c,o,0,s):e.framebufferTexture2D(e.FRAMEBUFFER,l,c,o,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Te(t){let n=f.get(t),r=t.isWebGLCubeRenderTarget===!0;if(n.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(n.__depthDisposeCallback&&n.__depthDisposeCallback(),e){let t=()=>{delete n.__boundDepthTexture,delete n.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),n.__depthDisposeCallback=t}n.__boundDepthTexture=e}if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)for(let e=0;e<6;e++)we(n.__webglFramebuffer[e],t,e);else{let e=t.texture.mipmaps;e&&e.length>0?we(n.__webglFramebuffer[0],t,0):we(n.__webglFramebuffer,t,0)}}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]===void 0)n.__webglDepthbuffer[r]=e.createRenderbuffer(),Ce(n.__webglDepthbuffer[r],t,!1);else{let i=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=n.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,i,e.RENDERBUFFER,a)}}else{let r=t.texture.mipmaps;if(r&&r.length>0?d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[0]):d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer===void 0)n.__webglDepthbuffer=e.createRenderbuffer(),Ce(n.__webglDepthbuffer,t,!1);else{let r=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,i=n.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,i),e.framebufferRenderbuffer(e.FRAMEBUFFER,r,e.RENDERBUFFER,i)}}d.bindFramebuffer(e.FRAMEBUFFER,null)}function Ee(t,n,r){let i=f.get(t);n!==void 0&&Se(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&Te(t)}function De(t){let n=t.texture,r=f.get(t),i=f.get(n);t.addEventListener(`dispose`,M);let a=t.textures,o=t.isWebGLCubeRenderTarget===!0,s=a.length>1;if(s||(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,h.memory.textures++),o){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(s)for(let t=0,n=a.length;t<n;t++){let n=f.get(a[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),h.memory.textures++)}if(t.samples>0&&Ne(t)===!1){r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<a.length;n++){let i=a[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=m.convert(i.format,i.colorSpace),s=m.convert(i.type),c=A(i.internalFormat,o,s,i.normalized,i.colorSpace,t.isXRRenderTarget===!0),l=Me(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),Ce(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(o){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),ge(e.TEXTURE_CUBE_MAP,n);for(let i=0;i<6;i++)if(n.mipmaps&&n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)Se(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else Se(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);E(n)&&D(e.TEXTURE_CUBE_MAP),d.unbindTexture()}else if(s){for(let n=0,i=a.length;n<i;n++){let i=a[n],o=f.get(i),s=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(s=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(s,o.__webglTexture),ge(s,i),Se(r.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0+n,s,0),E(i)&&D(s)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),d.bindTexture(a,i.__webglTexture),ge(a,n),n.mipmaps&&n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)Se(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else Se(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);E(n)&&D(a),d.unbindTexture()}t.depthBuffer&&Te(t)}function Oe(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)){let t=k(e),n=f.get(r).__webglTexture;d.bindTexture(t,n),D(t),d.unbindTexture()}}}let ke=[],Ae=[];function je(t){if(t.samples>0){if(Ne(t)===!1){let n=t.textures,r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,s=f.get(t),c=n.length>1;if(c)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer);let l=t.texture.mipmaps;l&&l.length>0?d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let l=0;l<n.length;l++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),c){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,s.__webglColorRenderbuffer[l]);let t=f.get(n[l]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),_===!0&&(ke.length=0,Ae.length=0,ke.push(e.COLOR_ATTACHMENT0+l),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&(ke.push(o),Ae.push(o),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,Ae)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,ke))}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),c)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,s.__webglColorRenderbuffer[t]);let r=f.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,s.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function Me(e){return Math.min(p.maxSamples,e.samples)}function Ne(e){let n=f.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function F(e){let t=h.render.frame;y.get(e)!==t&&(y.set(e,t),e.update())}function Pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(xt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&L(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):R(`WebGLTextures: Unsupported texture color space:`,n)),t}function Fe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(v.width=e.naturalWidth||e.width,v.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(v.width=e.displayWidth,v.height=e.displayHeight):(v.width=e.width,v.height=e.height),v}this.allocateTextureUnit=ce,this.resetTextureUnits=ae,this.getTextureUnits=oe,this.setTextureUnits=se,this.setTexture2D=P,this.setTexture2DArray=ue,this.setTexture3D=de,this.setTextureCube=fe,this.rebindTextures=Ee,this.setupRenderTarget=De,this.updateRenderTargetMipmap=Oe,this.updateMultisampleRenderTarget=je,this.setupDepthRenderbuffer=Te,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=Ne,this.isReversedDepthBuffer=function(){return d.buffers.depth.getReversed()}}function vu(e,t){function n(n,r=``){let i,a=xt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var yu=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,bu=`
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

}`,xu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new mi(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new no({vertexShader:yu,fragmentShader:bu,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Br(new Ha(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Su=class extends it{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,f=null,p=null,m=null,h=typeof XRWebGLBinding<`u`,_=new xu,v={},y=t.getContextAttributes(),b=null,S=null,C=[],w=[],T=new B,k=null,A=null,ee=new Bo;ee.viewport=new Mt;let te=new Bo;te.viewport=new Mt;let j=[ee,te],M=new Jo,ne=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new mn,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new mn,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new mn,C[e]=t),t.getHandSpace()};function re(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,re),r.removeEventListener(`selectstart`,re),r.removeEventListener(`selectend`,re),r.removeEventListener(`squeeze`,re),r.removeEventListener(`squeezestart`,re),r.removeEventListener(`squeezeend`,re),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,ae);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ne=null,N=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(b),p=null,f=null,u=null,r=null,S=null,fe.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(T.width,T.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&L(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return u===null&&h&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(b=e.getRenderTarget(),r.addEventListener(`select`,re),r.addEventListener(`selectstart`,re),r.addEventListener(`selectend`,re),r.addEventListener(`squeeze`,re),r.addEventListener(`squeezestart`,re),r.addEventListener(`squeezeend`,re),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,ae),y.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(T),h&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?O:D,a=y.stencil?x:g);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),f=u.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new Pt(f.textureWidth,f.textureHeight,{format:E,type:d,depthTexture:new fi(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new Pt(p.framebufferWidth,p.framebufferHeight,{format:E,type:d,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),fe.setContext(r),fe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function ae(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let oe=new V,se=new V;function ce(e,t,n){oe.setFromMatrixPosition(t.matrixWorld),se.setFromMatrixPosition(n.matrixWorld);let r=oe.distanceTo(se),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}function le(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),M.near=te.near=ee.near=t,M.far=te.far=ee.far=n,(ne!==M.near||N!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),ne=M.near,N=M.far),M.layers.mask=e.layers.mask|6,ee.layers.mask=M.layers.mask&-5,te.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;le(M,i);for(let e=0;e<a.length;e++)le(a[e],i);a.length===2?ce(M,ee,te):M.projectionMatrix.copy(ee.projectionMatrix),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),P(e,M,i)};function P(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=st*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)},this.getCameraTexture=function(e){return v[e]};let ue=null;function de(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=u.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=j[n];o===void 0&&(o=new Bo,o.layers.enable(n),o.viewport=new Mt,j[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&h){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&h){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new mi,v[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ue&&ue(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}let fe=new ps;fe.setAnimationLoop(de),this.setAnimationLoop=function(e){ue=e},this.dispose=function(){}}},Cu=new Lt,wu=new gt;wu.set(-1,0,0,0,1,0,0,0,1);function Tu(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Qa(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Cu.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(wu),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Eu(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(g(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,v));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return R(`WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)p(t[n],e,n,a);else p(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(t,n,r,i){if(h(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=_(i);m(i,t.__data,e),typeof i!=`number`&&typeof i!=`boolean`&&!i.isMatrix3&&!ArrayBuffer.isView(i)&&(e+=a.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function m(e,t,n){typeof e==`number`||typeof e==`boolean`?t[0]=e:e.isMatrix3?(t[0]=e.elements[0],t[1]=e.elements[1],t[2]=e.elements[2],t[3]=0,t[4]=e.elements[3],t[5]=e.elements[4],t[6]=e.elements[5],t[7]=0,t[8]=e.elements[6],t[9]=e.elements[7],t[10]=e.elements[8],t[11]=0):ArrayBuffer.isView(e)?t.set(new e.constructor(e.buffer,e.byteOffset,t.length)):e.toArray(t,n)}function h(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:ArrayBuffer.isView(i)?i.slice():i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(ArrayBuffer.isView(i))return!0;else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function g(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=i[e],a=_(r),o=n%16,s=o%a.boundary,c=o+s;n+=s,c!==0&&16-c<a.storage&&(n+=16-c),t.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=a.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function _(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?L(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(t.boundary=16,t.storage=e.byteLength):L(`WebGLRenderer: Unsupported uniform value type.`,e),t}function v(t){let n=t.target;n.removeEventListener(`dispose`,v);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function y(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:y}}var Du=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ou=null;function ku(){return Ou===null&&(Ou=new Ur(Du,16,16,ee,v),Ou.name=`DFG_LUT`,Ou.minFilter=c,Ou.magFilter=c,Ou.wrapS=r,Ou.wrapT=r,Ou.generateMipmaps=!1,Ou.needsUpdate=!0),Ou}var Au=class{constructor(e={}){let{canvas:t=Ze(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:h=d}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);_=n.getContextAttributes().alpha}else _=a;let S=h,C=new Set([j,te,A]),w=new Set([d,g,m,x,y,b]),T=new Uint32Array(4),E=new Int32Array(4),D=new V,O=null,k=null,ee=[],M=[],ne=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let N=this,re=!1,ie=null,ae=null,oe=null,se=null;this._outputColorSpace=Ve;let ce=0,le=0,P=null,ue=-1,de=null,fe=new Mt,pe=new Mt,me=null,he=new yn(0),ge=0,_e=t.width,ve=t.height,ye=1,be=null,xe=null,Se=new Mt(0,0,_e,ve),Ce=new Mt(0,0,_e,ve),we=!1,Te=new ni,Ee=!1,De=!1,Oe=new Lt,ke=new V,Ae=new Mt,je={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Me=!1;function Ne(){return P===null?ye:1}let F=n;function Pe(e,n){return t.getContext(e,n)}let Fe,Ie,I,Le,Re,ze,Be,He,Ue,We,Ge,Ke,Je,Ye,Xe,Qe,et,tt,rt,it,at,ot,st;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r186`),t.addEventListener(`webglcontextlost`,lt,!1),t.addEventListener(`webglcontextrestored`,ut,!1),t.addEventListener(`webglcontextcreationerror`,dt,!1),F===null){let t=`webgl2`;if(F=Pe(t,e),F===null)throw Pe(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ct()}catch(e){throw t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),R(`WebGLRenderer: `+e.message),e}function ct(){Fe=new Js(F),Fe.init(),at=new vu(F,Fe),Ie=new Cs(F,Fe,e,at),I=new gu(F,Fe),Ie.reversedDepthBuffer&&p&&I.buffers.depth.setReversed(!0),ae=F.createFramebuffer(),oe=F.createFramebuffer(),se=F.createFramebuffer(),Le=new Zs(F),Re=new Xl,ze=new _u(F,Fe,I,Re,Ie,at,Le),Be=new qs(N),He=new ms(F),ot=new xs(F,He),Ue=new Ys(F,He,Le,ot),We=new $s(F,Ue,He,ot,Le),tt=new Qs(F,Ie,ze),Xe=new ws(Re),Ge=new Yl(N,Be,Fe,Ie,ot,Xe),Ke=new Tu(N,Re),Je=new eu,Ye=new su(Fe),et=new bs(N,Be,I,We,_,s),Qe=new hu(N,We,Ie),st=new Eu(F,Le,Ie,I),rt=new Ss(F,Fe,Le),it=new Xs(F,Fe,Le),Le.programs=Ge.programs,N.capabilities=Ie,N.extensions=Fe,N.properties=Re,N.renderLists=Je,N.shadowMap=Qe,N.state=I,N.info=Le}S!==1009&&(ne=new tc(S,t.width,t.height,o,r,i));let z=new Su(N,F);this.xr=z,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=Fe.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Fe.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ye},this.setPixelRatio=function(e){e!==void 0&&(ye=e,this.setSize(_e,ve,!1))},this.getSize=function(e){return e.set(_e,ve)},this.setSize=function(e,n,r=!0){z.isPresenting?L(`WebGLRenderer: Can't change size while VR device is presenting.`):(_e=e,ve=n,t.width=Math.floor(e*ye),t.height=Math.floor(n*ye),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ne!==null&&ne.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(_e*ye,ve*ye).floor()},this.setDrawingBufferSize=function(e,n,r){_e=e,ve=n,ye=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(S===1009)R(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){L(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ne.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(Se)},this.setViewport=function(e,t,n,r){e.isVector4?Se.set(e.x,e.y,e.z,e.w):Se.set(e,t,n,r),I.viewport(fe.copy(Se).multiplyScalar(ye).round())},this.getScissor=function(e){return e.copy(Ce)},this.setScissor=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),I.scissor(pe.copy(Ce).multiplyScalar(ye).round())},this.getScissorTest=function(){return we},this.setScissorTest=function(e){I.setScissorTest(we=e)},this.setOpaqueSort=function(e){be=e},this.setTransparentSort=function(e){xe=e},this.getClearColor=function(e){return e.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor(...arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(P!==null){let t=P.texture.format;e=C.has(t)}if(e){let e=P.texture.type,t=w.has(e),n=et.getClearColor(),r=et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(T[0]=i,T[1]=a,T[2]=o,T[3]=r,F.clearBufferuiv(F.COLOR,0,T)):(E[0]=i,E[1]=a,E[2]=o,E[3]=r,F.clearBufferiv(F.COLOR,0,E))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),ie=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,lt,!1),t.removeEventListener(`webglcontextrestored`,ut,!1),t.removeEventListener(`webglcontextcreationerror`,dt,!1),et.dispose(),Je.dispose(),Ye.dispose(),Re.dispose(),Be.dispose(),We.dispose(),ot.dispose(),st.dispose(),Ge.dispose(),z.dispose(),z.removeEventListener(`sessionstart`,_t),z.removeEventListener(`sessionend`,vt),yt.stop()};function lt(e){e.preventDefault(),$e(`WebGLRenderer: Context Lost.`),re=!0}function ut(){$e(`WebGLRenderer: Context Restored.`),re=!1;let e=Le.autoReset,t=Qe.enabled,n=Qe.autoUpdate,r=Qe.needsUpdate,i=Qe.type;ct(),Le.autoReset=e,Qe.enabled=t,Qe.autoUpdate=n,Qe.needsUpdate=r,Qe.type=i}function dt(e){R(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ft(e){let t=e.target;t.removeEventListener(`dispose`,ft),B(t)}function B(e){pt(e),Re.remove(e)}function pt(e){let t=Re.get(e).programs;t!==void 0&&(t.forEach(function(e){Ge.releaseProgram(e)}),e.isShaderMaterial&&Ge.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=je);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=At(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ue.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ot.setup(i,r,s,n,c);let h,g=rt;if(c!==null&&(h=He.get(c),g=it,g.setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*Ne()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*Ne()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(Fe.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?He.get(c).bytesPerElement:1,o=Re.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function mt(e,t,n,r){ie!==null&&e.isNodeMaterial&&ie.setObject(r,e),Ee===!0&&Xe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Et(e,t,r),e.side=0,e.needsUpdate=!0,Et(e,t,r),e.side=2):Et(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),ie!==null&&ie.renderStart(e,t,n),k=Ye.get(n),k.init(t),M.push(k),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(k.pushLight(e),e.castShadow&&k.pushShadow(e))}),k.setupLights(),ie!==null&&ie.updateLights(k.state.lightsArray),De=this.localClippingEnabled,Ee=Xe.init(this.clippingPlanes,De),Ee===!0&&Xe.setGlobalState(this.clippingPlanes,t),ie!==null&&Qe.render(k.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];mt(o,n,t,e),r.add(o)}else mt(i,n,t,e),r.add(i)}}),k=M.pop(),ie!==null&&ie.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Re.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Fe.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ht=null;function gt(e){ht&&ht(e)}function _t(){yt.stop()}function vt(){yt.start()}let yt=new ps;yt.setAnimationLoop(gt),typeof self<`u`&&yt.setContext(self),this.setAnimationLoop=function(e){ht=e,z.setAnimationLoop(e),e===null?yt.stop():yt.start()},z.addEventListener(`sessionstart`,_t),z.addEventListener(`sessionend`,vt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){R(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(re===!0)return;ie!==null&&ie.renderStart(e,t);let n=z.enabled===!0&&z.isPresenting===!0,r=ne!==null&&(P===null||n)&&ne.begin(N,P);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),z.enabled===!0&&z.isPresenting===!0&&(ne===null||ne.isCompositing()===!1)&&(z.cameraAutoUpdate===!0&&z.updateCamera(t),t=z.getCamera()),e.isScene===!0&&e.onBeforeRender(N,e,t,P),k=Ye.get(e,M.length),k.init(t),k.state.textureUnits=ze.getTextureUnits(),M.push(k),Oe.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),Te.setFromProjectionMatrix(Oe,qe,t.reversedDepth),De=this.localClippingEnabled,Ee=Xe.init(this.clippingPlanes,De),O=Je.get(e,ee.length),O.init(),ee.push(O),z.enabled===!0&&z.isPresenting===!0){let e=N.xr.getDepthSensingMesh();e!==null&&bt(e,t,-1/0,N.sortObjects)}bt(e,t,0,N.sortObjects),O.finish(),ie!==null&&ie.updateLights(k.state.lightsArray),N.sortObjects===!0&&O.sort(be,xe),Me=z.enabled===!1||z.isPresenting===!1||z.hasDepthSensing()===!1,Me&&et.addToRenderList(O,e),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),Ee===!0&&Xe.beginShadows();let i=k.state.shadowsArray;if(Qe.render(i,e,t),Ee===!0&&Xe.endShadows(),(r&&ne.hasRenderPass())===!1){let n=O.opaque,r=O.transmissive;if(k.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];Ct(n,r,e,a)}Me&&et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];St(O,e,n,n.viewport)}}else r.length>0&&Ct(n,r,e,t),Me&&et.render(e),St(O,e,t)}P!==null&&le===0&&(ze.updateMultisampleRenderTarget(P),ze.updateRenderTargetMipmap(P)),r&&ne.end(N),e.isScene===!0&&e.onAfterRender(N,e,t),ot.resetDefaultState(),ue=-1,de=null,M.pop(),M.length>0?(k=M[M.length-1],ze.setTextureUnits(k.state.textureUnits),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,k.state.camera)):k=null,ee.pop(),O=ee.length>0?ee[ee.length-1]:null,ie!==null&&ie.renderEnd()};function bt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLightProbeGrid)k.pushLightProbeGrid(e);else if(e.isLight)k.pushLight(e),e.castShadow&&k.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||e.intersectsFrustum(Te)){r&&Ae.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Oe);let i=We.update(e),a=e.material;a.visible&&O.push(e,i,a,n,Ae.z,null,t)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||e.intersectsFrustum(Te))){let i=We.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Ae.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Ae.copy(e.boundingSphere.center)),Ae.applyMatrix4(e.matrixWorld).applyMatrix4(Oe)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&O.push(e,i,c,n,Ae.z,s,t)}}else a.visible&&O.push(e,i,a,n,Ae.z,null,t)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)bt(i[e],t,n,r)}function St(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;k.setupLightsView(n),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,n),r&&I.viewport(fe.copy(r)),i.length>0&&wt(i,t,n),a.length>0&&wt(a,t,n),o.length>0&&wt(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function Ct(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(k.state.transmissionRenderTarget[r.id]===void 0){let e=Fe.has(`EXT_color_buffer_half_float`)||Fe.has(`EXT_color_buffer_float`);k.state.transmissionRenderTarget[r.id]=new Pt(1,1,{generateMipmaps:!0,type:e?v:d,minFilter:u,samples:Math.max(4,Ie.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:xt.workingColorSpace})}let a=k.state.transmissionRenderTarget[r.id],o=r.viewport||fe;a.setSize(o.z*N.transmissionResolutionScale,o.w*N.transmissionResolutionScale);let s=N.getRenderTarget(),c=N.getActiveCubeFace(),l=N.getActiveMipmapLevel();N.setRenderTarget(a),N.getClearColor(he),ge=N.getClearAlpha(),ge<1&&N.setClearColor(16777215,.5),N.clear(),Me&&et.render(n);let f=N.toneMapping;N.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),k.setupLightsView(r),Ee===!0&&Xe.setGlobalState(N.clippingPlanes,r),wt(e,n,r),ze.updateMultisampleRenderTarget(a),ze.updateRenderTargetMipmap(a),Fe.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Tt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(ze.updateMultisampleRenderTarget(a),ze.updateRenderTargetMipmap(a))}N.setRenderTarget(s,c,l),N.setClearColor(he,ge),p!==void 0&&(r.viewport=p),N.toneMapping=f}function wt(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Tt(o,t,n,s,l,c)}}function Tt(e,t,n,r,i,a){ie!==null&&i.isNodeMaterial&&ie.setObject(e,i),e.onBeforeRender(N,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(N,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,N.renderBufferDirect(n,t,r,i,e,a),i.side=2):N.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(N,t,n,r,i,a)}function Et(e,t,n){t.isScene!==!0&&(t=je);let r=Re.get(e),i=k.state.lights,a=k.state.shadowsArray,o=i.state.version,s=Ge.getParameters(e,i.state,a,t,n,k.state.lightProbeGridArray),c=Ge.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Be.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ft),l=new Map,r.programs=l);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=Ge.getUniforms(e),ie!==null&&e.isNodeMaterial&&ie.build(e,n,s),e.onBeforeCompile(s,N),d=Ge.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Xe.uniform),Ot(e,s),r.needsLights=Nt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.lightProbeGrid=k.state.lightProbeGridArray.length>0,r.currentProgram=d,r.uniformsList=null,d}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=cl.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=Re.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function kt(e,t){if(e.length===0)return null;if(e.length===1)return e[0].texture===null?null:e[0];D.setFromMatrixPosition(t.matrixWorld);for(let t=0,n=e.length;t<n;t++){let n=e[t];if(n.texture!==null&&n.boundingBox.containsPoint(D))return n}return null}function At(e,t,n,r,i){t.isScene!==!0&&(t=je),ze.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=P===null?N.outputColorSpace:P.isXRRenderTarget===!0?P.texture.colorSpace:xt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Be.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(P===null||P.isXRRenderTarget===!0)&&(h=N.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Re.get(r),y=k.state.lights;if(Ee===!0&&(De===!0||e!==de)){let t=e===de&&r.id===ue;Xe.setState(r,e,t)}let b=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version?b=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Xe.numPlanes||v.numIntersection!==Xe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.toneMapping===h&&v.morphTargetsCount===_?!!v.lightProbeGrid!=k.state.lightProbeGridArray.length>0&&(b=!0):b=!0:b=!0:b=!0:(b=!0,v.__version=r.version);let x=v.currentProgram;b===!0&&(x=Et(r,t,i),ie&&r.isNodeMaterial&&ie.onUpdateProgram(r,x,v));let S=!1,C=!1,w=!1,T=x.getUniforms(),E=v.uniforms;if(I.useProgram(x.program)&&(S=!0,C=!0,w=!0),r.id!==ue&&(ue=r.id,C=!0),v.needsLights){let e=kt(k.state.lightProbeGridArray,i);v.lightProbeGrid!==e&&(v.lightProbeGrid=e,C=!0)}if(S||de!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),T.setValue(F,`projectionMatrix`,e.projectionMatrix),T.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=T.map.cameraPosition;t!==void 0&&t.setValue(F,ke.setFromMatrixPosition(e.matrixWorld)),Ie.logarithmicDepthBuffer&&T.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&T.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),de!==e&&(de=e,C=!0,w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&T.setValue(F,`sunShadowMap`,y.state.sunShadowMap,ze),y.state.directionalShadowMap.length>0&&T.setValue(F,`directionalShadowMap`,y.state.directionalShadowMap,ze),y.state.spotShadowMap.length>0&&T.setValue(F,`spotShadowMap`,y.state.spotShadowMap,ze),y.state.pointShadowMap.length>0&&T.setValue(F,`pointShadowMap`,y.state.pointShadowMap,ze)),i.isSkinnedMesh){T.setOptional(F,i,`bindMatrix`),T.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),T.setValue(F,`boneTexture`,e.boneTexture,ze))}i.isBatchedMesh&&(T.setOptional(F,i,`batchingTexture`),T.setValue(F,`batchingTexture`,i._matricesTexture,ze),T.setOptional(F,i,`batchingIdTexture`),T.setValue(F,`batchingIdTexture`,i._indirectTexture,ze),T.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&T.setValue(F,`batchingColorTexture`,i._colorsTexture,ze));let D=n.morphAttributes;if((D.position!==void 0||D.normal!==void 0||D.color!==void 0)&&tt.update(i,n,x),(C||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,T.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(E.envMapIntensity.value=t.environmentIntensity),E.dfgLUT!==void 0&&(E.dfgLUT.value=ku()),C){if(T.setValue(F,`toneMappingExposure`,N.toneMappingExposure),v.needsLights&&jt(E,w),a&&r.fog===!0&&Ke.refreshFogUniforms(E,a),Ke.refreshMaterialUniforms(E,r,ye,ve,k.state.transmissionRenderTarget[e.id]),v.needsLights&&v.lightProbeGrid){let e=v.lightProbeGrid;E.probesSH.value=e.texture,E.probesMin.value.copy(e.boundingBox.min),E.probesMax.value.copy(e.boundingBox.max),E.probesResolution.value.copy(e.resolution)}cl.upload(F,Dt(v),E,ze)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(cl.upload(F,Dt(v),E,ze),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&T.setValue(F,`center`,i.center),T.setValue(F,`modelViewMatrix`,i.modelViewMatrix),T.setValue(F,`normalMatrix`,i.normalMatrix),T.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];st.update(n,x),st.bind(n,x)}}return x}function jt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function Nt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return P},this.setRenderTargetTextures=function(e,t,n){let r=Re.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Re.get(e.texture).__webglTexture=t,Re.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Re.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){P=e,ce=t,le=n;let r=null,i=!1,a=!1;if(e){let o=Re.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest,I.viewport(fe),I.scissor(pe),I.setScissorTest(me),ue=-1;return}if(o.__webglFramebuffer===void 0)ze.setupRenderTarget(e);else if(o.__hasExternalTextures)ze.rebindTextures(e,Re.get(e.texture).__webglTexture,Re.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Re.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);ze.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Re.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&ze.useMultisampledRTT(e)===!1?Re.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),pe.copy(e.scissor),me=e.scissorTest}else fe.copy(Se).multiplyScalar(ye).floor(),pe.copy(Ce).multiplyScalar(ye).floor(),me=we;if(n!==0&&(r=ae),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(fe),I.scissor(pe),I.setScissorTest(me),i){let r=Re.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Re.get(e.textures[t]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Re.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function Ft(e){let t=Re.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ie.textureFormatReadable(e.format),t.__typeReadable=Ie.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Re.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){I.bindFramebuffer(F.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=Ft(o);if(u.__formatReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){R(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,at.convert(c),at.convert(l),a)}finally{let e=P===null?null:Re.get(P).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Re.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){I.bindFramebuffer(F.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let d=Ft(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,at.convert(l),at.convert(u),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null);let p=P===null?null:Re.get(P).__webglFramebuffer;I.bindFramebuffer(F.FRAMEBUFFER,p);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await nt(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,f),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(f),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;ze.setTexture2D(e,0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=at.convert(t.format),_=at.convert(t.type),v;t.isData3DTexture?(ze.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(ze.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(ze.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Re.get(e),r=Re.get(t),h=Re.get(n.__renderTarget),g=Re.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Re.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Re.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,o,s,f,p,o,s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Re.has(e)){let n=Re.get(e),r=Re.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,oe),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,o,s,f,p,o,s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){Re.get(e).__webglFramebuffer===void 0&&ze.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?ze.setTextureCube(e,0):e.isData3DTexture?ze.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?ze.setTexture2DArray(e,0):ze.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){ce=0,le=0,P=null,I.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return qe}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=xt._getDrawingBufferColorSpace(e),t.unpackColorSpace=xt._getUnpackColorSpace()}},ju=new V;function Mu(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;ju.copy(t),ju[r]=0,ju.normalize();let l=.5*o/(o+s),u=1-ju.angleTo(e)/c;return Math.sign(ju[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Nu=class e extends hi{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new V,c=new V,l=new V(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new V,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Mu(m,c,`z`,`y`,i,n),f[a+1]=1-Mu(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Mu(m,c,`z`,`y`,i,n),f[a+1]=1-Mu(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Mu(m,c,`x`,`z`,i,e),f[a+1]=Mu(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Mu(m,c,`x`,`z`,i,e),f[a+1]=1-Mu(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Mu(m,c,`x`,`y`,i,e),f[a+1]=1-Mu(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Mu(m,c,`x`,`y`,i,e),f[a+1]=1-Mu(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function Pu(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new gr,l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let e in d.morphAttributes){if(!i.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;o[e]===void 0&&(o[e]=[]),o[e].push(d.morphAttributes[e])}if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Fu(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Fu(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Fu(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new tr(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}function Iu(e,t=1e-4){t=Math.max(t,2**-52);let n={},r=e.getIndex(),i=e.getAttribute(`position`),a=r?r.count:i.count,o=0,s=Object.keys(e.attributes),c={},l={},u=[],d=[`getX`,`getY`,`getZ`,`getW`],f=[`setX`,`setY`,`setZ`,`setW`];for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.attributes[n];c[n]=new r.constructor(new r.array.constructor(r.count*r.itemSize),r.itemSize,r.normalized);let i=e.morphAttributes[n];i&&(l[n]||(l[n]=[]),i.forEach((e,t)=>{let r=new e.array.constructor(e.count*e.itemSize);l[n][t]=new e.constructor(r,e.itemSize,e.normalized)}))}let p=t*.5,m=10**Math.log10(1/t),h=p*m;for(let t=0;t<a;t++){let i=r?r.getX(t):t,a=``;for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),o=r.itemSize;for(let e=0;e<o;e++)a+=`${Math.trunc(r[d[e]](i)*m+h)},`}if(a in n)u.push(n[a]);else{for(let t=0,n=s.length;t<n;t++){let n=s[t],r=e.getAttribute(n),a=e.morphAttributes[n],u=r.itemSize,p=c[n],m=l[n];for(let e=0;e<u;e++){let t=d[e],n=f[e];if(p[n](o,r[t](i)),a)for(let e=0,r=a.length;e<r;e++)m[e][n](o,a[e][t](i))}}n[a]=o,u.push(o),o++}}let g=e.clone();for(let t in e.attributes){let e=c[t];if(g.setAttribute(t,new e.constructor(e.array.slice(0,o*e.itemSize),e.itemSize,e.normalized)),t in l)for(let e=0;e<l[t].length;e++){let n=l[t][e];g.morphAttributes[t][e]=new n.constructor(n.array.slice(0,o*n.itemSize),n.itemSize,n.normalized)}}return g.setIndex(u),g}var Lu=(()=>{let e=new Ur(new Uint8Array([95,95,95,255,178,178,178,255,255,255,255,255]),3,1);return e.minFilter=e.magFilter=a,e.needsUpdate=!0,e})(),Ru=new Map,zu=e=>(Ru.has(e)||Ru.set(e,new io({color:e,gradientMap:Lu})),Ru.get(e)),Bu=e=>{let t=`flat`+e;return Ru.has(t)||Ru.set(t,new Or({color:e})),Ru.get(t)},Vu=`#141414`;function Hu(e){let t=`ol`+e;if(Ru.has(t))return Ru.get(t);let n=new Or({color:Vu,side:1});return n.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace(`#include <project_vertex>`,`vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );\n mvPosition.xyz += normalize( normalMatrix * normal ) * ${e.toFixed(4)};\n gl_Position = projectionMatrix * mvPosition;`)},Ru.set(t,n),n}function Uu(e,t=.026){let n=new Br(e.geometry,Hu(t));return n.raycast=()=>{},e.add(n),n}var Wu={ball:new Ka(1,40,28),ballLo:new Ka(1,16,12),cyl:new vi(1,1,1,24),cone:new yi(1,1,24),cap:new gi(.5,1,8,16)};function Gu(e,t=8){return new ji(e.map(([e,t])=>new V(e,t,0)),!0).getPoints(e.length*t).map(e=>[e.x,e.y])}function Ku(e,t,n,{rate:r=1.6,height:i=.45,squash:a=.18}={}){if(n){let n=t*r%1,o=Math.sin(n*Math.PI),s=n<.12?1-n/.12:n>.9?(n-.9)/.1:0;return e.position.y=o*i,e.scale.set(1+a*s-.05*o,1-a*1.2*s+.1*o,1+a*s-.05*o),o}let o=Math.sin(t*2.4)*.025;return e.position.y=0,e.scale.set(1+o,1-o,1+o),0}function qu(e,t,n,{rate:r=2.2,roll:i=.12,bob:a=.06}={}){let o=n?t*Math.PI*r:0;e.rotation.z=n?Math.sin(o)*i:Math.sin(t*1.5)*.02,e.position.y=n?Math.abs(Math.sin(o))*a:0}var Ju={value:0};function Yu(){let e=[];for(let t=0;t<5;t++){let n=new yi(.05,.42+t%3*.1,3);n.translate(0,.21,0),n.rotateZ((t-2)*.22),n.rotateY(t*1.3),n.translate(Math.sin(t*2.1)*.09,0,Math.cos(t*2.1)*.09),e.push(n)}return Pu(e)}var U={rbox:new Nu(1,1,1,2,.16),box:new hi(1,1,1),slab:new Nu(1,1,1,2,.35),puff:new za(1,1),rock:new xi(1,0),cone:new yi(1,1,8),cone4:new yi(1,1,4),cyl:new vi(1,1,1,10),ball:new Ka(1,10,8),oct:new Va(1,0),torus:new qa(1,.28,8,24),disc:new vi(1,1,1,20),tuft:Yu()},Xu=zu(`#ffffff`),Zu=new Map;function Qu(e){if(Zu.has(e))return Zu.get(e);let t=new Or({color:`#141414`,side:1});return t.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace(`#include <project_vertex>`,`
      vec4 mvPosition = vec4( transformed, 1.0 );
      vec3 nn = normal;
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
        nn = mat3( instanceMatrix ) * nn;
      #endif
      mvPosition = modelViewMatrix * mvPosition;
      mvPosition.xyz += normalize( normalMatrix * nn ) * ${e.toFixed(4)};
      gl_Position = projectionMatrix * mvPosition;`)},Zu.set(e,t),t}var $u=null;function ed(){return $u||($u=zu(`#ffffff`).clone(),$u.onBeforeCompile=e=>{e.uniforms.uTime=Ju,e.vertexShader=`uniform float uTime;
`+e.vertexShader.replace(`#include <begin_vertex>`,`
      vec3 transformed = vec3( position );
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45;
      #else
        float ph = 0.0;
      #endif
      transformed.x += sin( uTime * 2.2 + ph ) * 0.12 * max( position.y, 0.0 );
      transformed.z += cos( uTime * 1.7 + ph ) * 0.06 * max( position.y, 0.0 );`)},$u)}var td=new Map;function nd(e){return td.has(e)||td.set(e,new Or({color:e})),td.get(e)}var rd=new Lt,id=new pt,ad=new qt,od=new V,sd=new V,cd=new yn,ld=class{constructor(e){this.parent=e,this.sets=new Map,this.meshes=[]}add(e,t,n,r=1,i=0,a={}){let o=a.ol??.03,s=a.mat||Xu,c=e.uuid+`|`+o+`|`+ +!!a.cast+(a.recv===!1?0:1)+`|`+s.uuid,l=this.sets.get(c);l||this.sets.set(c,l={geo:e,ol:o,mat:s,cast:!!a.cast,recv:a.recv!==!1,items:[]}),l.items.push([n,r,i,t])}build(){for(let e of this.sets.values()){let t=e.items.length;if(!t)continue;let n=new Qr(e.geo,e.mat,t);if(e.items.forEach(([e,t,r,i],a)=>{od.set(e[0],e[1],e[2]),Array.isArray(t)?sd.set(t[0],t[1],t[2]):sd.setScalar(t),Array.isArray(r)?ad.set(r[0],r[1],r[2]):ad.set(0,r,0),rd.compose(od,id.setFromEuler(ad),sd),n.setMatrixAt(a,rd),n.setColorAt(a,cd.set(i))}),n.castShadow=e.cast,n.receiveShadow=e.recv,n.frustumCulled=!1,this.parent.add(n),this.meshes.push(n),e.ol){let r=new Qr(e.geo,Qu(e.ol),t);r.instanceMatrix=n.instanceMatrix,r.frustumCulled=!1,r.raycast=()=>{},this.parent.add(r),this.meshes.push(r)}}return this.sets.clear(),this}dispose(){for(let e of this.meshes)e.parent&&e.parent.remove(e),e.dispose();this.meshes=[]}},ud=(e,t)=>t[Math.floor(e()*t.length)];function dd(e,t){return`#`+cd.set(e).offsetHSL(0,0,t).getHexString()}function fd(e,t,n){return`#`+cd.set(e).lerp(new yn(t),n).getHexString()}var pd={tree(e,t,n,r,i,a=ud(i,[`#5ab85a`,`#4aa85a`,`#6ac86a`])){e.add(U.cyl,`#8a5a3a`,[t,.55*r,n],[.16*r,1.1*r,.16*r],0,{cast:!0}),e.add(U.puff,a,[t,1.5*r,n],[.85*r,.75*r,.85*r],i()*6,{cast:!0}),e.add(U.puff,dd(a,.06),[t+.35*r,1.85*r,n+.1*r],.5*r,i()*6,{cast:!0}),e.add(U.puff,dd(a,-.04),[t-.4*r,1.35*r,n-.15*r],.55*r,i()*6,{cast:!0})},pine(e,t,n,r,i,a=ud(i,[`#3a8a5a`,`#2f7a4f`])){e.add(U.cyl,`#7a4a2a`,[t,.3*r,n],[.14*r,.6*r,.14*r],0,{cast:!0});for(let o=0;o<3;o++)e.add(U.cone,dd(a,o*.04),[t,(.9+o*.55)*r,n],[(.8-o*.2)*r,.9*r,(.8-o*.2)*r],i()*6,{cast:!0})},bush(e,t,n,r,i,a=ud(i,[`#5ab85a`,`#4aa04a`])){e.add(U.puff,a,[t,.3*r,n],[.55*r,.45*r,.55*r],i()*6,{cast:!0}),e.add(U.puff,dd(a,.05),[t+.35*r,.25*r,n+.1*r],.35*r,0,{cast:!0}),i()<.5&&e.add(U.ball,ud(i,[`#ff7ab0`,`#ffe04a`,`#ffffff`]),[t+.1*r,.68*r,n+.2*r],.08*r,0,{ol:.015})},flowers(e,t,n,r,i){for(let r=0;r<4;r++){let r=t+(i()-.5)*.9,a=n+(i()-.5)*.9,o=.3+i()*.25;e.add(U.cyl,`#4a9a3a`,[r,o/2,a],[.025,o,.025],0,{ol:0,mat:ed()}),e.add(U.ball,ud(i,[`#ff7ab0`,`#ffe04a`,`#ffffff`,`#b07aff`,`#ff9a5a`]),[r,o,a],[.11,.07,.11],0,{ol:.012})}},tufts(e,t,n,r,i,a=`#6ac850`){for(let r=0;r<2;r++)e.add(U.tuft,dd(a,(i()-.5)*.08),[t+(i()-.5)*1.2,0,n+(i()-.5)*1.2],.8+i()*.6,i()*6,{ol:0,mat:ed()})},rock(e,t,n,r,i,a=`#a8a8b0`){e.add(U.rock,a,[t,.25*r,n],[.55*r,.4*r,.5*r],[i(),i()*6,i()],{cast:!0}),i()<.6&&e.add(U.rock,dd(a,.05),[t+.45*r,.12*r,n+.2*r],.25*r,[i(),i()*6,i()],{cast:!0})},lolli(e,t,n,r,i){e.add(U.cyl,`#ffffff`,[t,.7*r,n],[.06*r,1.4*r,.06*r],0,{cast:!0});let a=ud(i,[`#ff6aa0`,`#6ad8ff`,`#ffd84a`,`#b07aff`]);e.add(U.disc,a,[t,1.55*r,n],[.55*r,.16*r,.55*r],[Math.PI/2,i()*6,0],{cast:!0}),e.add(U.torus,`#ffffff`,[t,1.55*r,n],[.32*r,.32*r,.5*r],[0,i()*6,0],{ol:0})},cane(e,t,n,r,i){for(let i=0;i<5;i++)e.add(U.cyl,i%2?`#ffffff`:`#ff4a6a`,[t,(.15+i*.25)*r,n],[.09*r,.25*r,.09*r],0,{ol:i?0:.02,cast:!0});e.add(U.torus,`#ff4a6a`,[t+.22*r,1.3*r,n],[.22*r,.22*r,.3*r],[0,0,0],{cast:!0})},cupcake(e,t,n,r,i){e.add(U.cyl,`#e8a86a`,[t,.25*r,n],[.42*r,.5*r,.42*r],0,{cast:!0}),e.add(U.puff,ud(i,[`#ffb8d8`,`#fff0f8`,`#c8f0ff`]),[t,.6*r,n],[.5*r,.35*r,.5*r],0,{cast:!0}),e.add(U.ball,`#ff3a5a`,[t,.95*r,n],.11*r,0,{ol:.015})},palm(e,t,n,r,i){for(let i=0;i<5;i++)e.add(U.cyl,`#c89a5a`,[t+i*.06*r,(.25+i*.4)*r,n],[.14*r,.42*r,.14*r],[0,0,-.08],{cast:!0,ol:i?0:.02});for(let a=0;a<6;a++){let o=a/6*Math.PI*2;e.add(U.slab,ud(i,[`#4ab85a`,`#3aa84a`]),[t+.3*r+Math.cos(o)*.55*r,2.05*r,n+Math.sin(o)*.55*r],[1.1*r,.08*r,.3*r],[0,-o,-.35],{cast:!0,mat:ed()})}},shellBig(e,t,n,r,i){e.add(U.cone,ud(i,[`#ffd8e8`,`#fff4d8`,`#ffe0c0`]),[t,.3*r,n],[.35*r,.6*r,.35*r],[.3,i()*6,0],{cast:!0})},crystal(e,t,n,r,i,a=ud(i,[`#bfe8ff`,`#e0c0ff`,`#fff0a0`])){for(let o=0;o<3;o++)e.add(U.oct,dd(a,o*.04),[t+(i()-.5)*.6*r,(.4+i()*.3)*r,n+(i()-.5)*.6*r],[.22*r,(.55+i()*.4)*r,.22*r],[(i()-.5)*.5,i()*6,(i()-.5)*.5],{cast:!0})},glowcrystal(e,t,n,r,i,a=ud(i,[`#ffe680`,`#a8f0ff`,`#ff9ae0`])){for(let o=0;o<3;o++)e.add(U.oct,a,[t+(i()-.5)*.6*r,(.35+i()*.3)*r,n+(i()-.5)*.6*r],[.18*r,(.5+i()*.4)*r,.18*r],[(i()-.5)*.5,i()*6,(i()-.5)*.5],{mat:nd(a),ol:.02})},lantern(e,t,n,r,i,a=`#ffe680`){e.add(U.cyl,`#4a3a5a`,[t,.7*r,n],[.06*r,1.4*r,.06*r],0,{cast:!0}),e.add(U.ball,a,[t,1.5*r,n],.2*r,0,{mat:nd(a),ol:.02}),e.add(U.cone4,`#4a3a5a`,[t,1.75*r,n],[.25*r,.2*r,.25*r],Math.PI/4)},mushroomBig(e,t,n,r,i,a=ud(i,[`#c84a4a`,`#8a6ac8`,`#a8c84a`])){e.add(U.cyl,`#f0e8d0`,[t,.45*r,n],[.16*r,.9*r,.16*r],0,{cast:!0}),e.add(U.ball,a,[t,.95*r,n],[.6*r,.32*r,.6*r],0,{cast:!0});for(let i=0;i<3;i++)e.add(U.ball,`#fff8e8`,[t+Math.cos(i*2.2)*.35*r,1.12*r,n+Math.sin(i*2.2)*.35*r],.07*r,0,{ol:0})},reeds(e,t,n,r,i){for(let a=0;a<4;a++){let a=t+(i()-.5)*.8,o=n+(i()-.5)*.8,s=(.8+i()*.6)*r;e.add(U.cyl,`#6a8a3a`,[a,s/2,o],[.03,s,.03],0,{ol:0,mat:ed()}),e.add(U.cyl,`#7a4a2a`,[a,s,o],[.06,.25,.06],0,{ol:.012,mat:ed()})}},stump(e,t,n,r,i){e.add(U.cyl,`#6a4a2a`,[t,.3*r,n],[.45*r,.6*r,.45*r],0,{cast:!0}),e.add(U.cyl,`#c8a878`,[t,.61*r,n],[.4*r,.03,.4*r],0,{ol:0}),e.add(U.puff,`#7a9a3a`,[t+.3*r,.55*r,n],[.25*r,.15*r,.3*r],0,{ol:.015})},spool(e,t,n,r,i){let a=ud(i,[`#e85a7a`,`#5a9ae8`,`#e8c84a`,`#7ac85a`]);e.add(U.cyl,`#c8a070`,[t,.08*r,n],[.5*r,.16*r,.5*r],0,{cast:!0}),e.add(U.cyl,a,[t,.5*r,n],[.4*r,.7*r,.4*r],0,{cast:!0}),e.add(U.cyl,`#c8a070`,[t,.92*r,n],[.5*r,.16*r,.5*r],0,{cast:!0})},button(e,t,n,r,i){let a=ud(i,[`#e85a7a`,`#5a9ae8`,`#f4f0e8`,`#e8c84a`]);e.add(U.cyl,a,[t,.08*r,n],[.55*r,.16*r,.55*r],0,{cast:!0});for(let i=0;i<4;i++)e.add(U.cyl,dd(a,-.25),[t+(i%2-.5)*.25*r,.17*r,n+((i>>1)-.5)*.25*r],[.06*r,.02,.06*r],0,{ol:0})},needle(e,t,n,r,i){e.add(U.cyl,`#c8c8d8`,[t,.9*r,n],[.05*r,1.8*r,.05*r],[.25,i()*6,.2],{cast:!0})},stalag(e,t,n,r,i,a=`#5a5664`){e.add(U.cone,a,[t,.7*r,n],[.4*r,1.4*r,.4*r],i()*6,{cast:!0}),i()<.6&&e.add(U.cone,dd(a,.05),[t+.4*r,.4*r,n+.2*r],[.22*r,.8*r,.22*r],i()*6,{cast:!0})},bones(e,t,n,r,i){let a=i()*6;e.add(U.cyl,`#f0e8d0`,[t,.08,n],[.06,.7*r,.06],[0,a,Math.PI/2],{ol:.015}),e.add(U.ball,`#f0e8d0`,[t+Math.cos(a)*.35*r,.08,n-Math.sin(a)*.35*r],.1,0,{ol:.015}),e.add(U.ball,`#f0e8d0`,[t-Math.cos(a)*.35*r,.08,n+Math.sin(a)*.35*r],.1,0,{ol:.015})},bellpost(e,t,n,r,i){e.add(U.cyl,`#4a4048`,[t,.8*r,n],[.07*r,1.6*r,.07*r],0,{cast:!0}),e.add(U.cyl,`#4a4048`,[t+.25*r,1.6*r,n],[.04,.5*r,.04],[0,0,Math.PI/2],{ol:.012}),e.add(U.cone,`#e8c84a`,[t+.45*r,1.42*r,n],[.2*r,.3*r,.2*r],0,{cast:!0})},tower(e,t,n,r,i,a=`#4a4a6a`,o=`#8a6ad8`){e.add(U.cyl,a,[t,1.2*r,n],[.7*r,2.4*r,.7*r],0,{cast:!0}),e.add(U.cone,o,[t,2.95*r,n],[.85*r,1.1*r,.85*r],0,{cast:!0}),e.add(U.rbox,`#ffe680`,[t,1.7*r,n+.66*r],[.18*r,.32*r,.06],0,{mat:nd(`#ffe680`),ol:.012})},candles(e,t,n,r,i){for(let r=0;r<3;r++){let r=t+(i()-.5)*.6,a=n+(i()-.5)*.6,o=.3+i()*.4;e.add(U.cyl,`#f4ecd8`,[r,o/2,a],[.08,o,.08],0,{ol:.015}),e.add(U.ball,`#ffb84a`,[r,o+.08,a],[.05,.09,.05],0,{mat:nd(`#ffb84a`),ol:0})}},icespike(e,t,n,r,i){for(let a=0;a<3;a++)e.add(U.cone4,ud(i,[`#d8f0ff`,`#bfe0f8`,`#ffffff`]),[t+(i()-.5)*.7,(.5+i()*.4)*r,n+(i()-.5)*.7],[.25*r,(1+i()*.8)*r,.25*r],[(i()-.5)*.4,i()*6,(i()-.5)*.4],{cast:!0})},floatrock(e,t,n,r,i){let a=.6+i()*1.5;e.add(U.rock,`#3a2a4a`,[t,a*r,n],[.6*r,.4*r,.6*r],[i(),i()*6,i()],{cast:!0}),e.add(U.oct,`#ff6ac8`,[t,(a+.45)*r,n],[.12*r,.3*r,.12*r],i()*6,{mat:nd(`#ff6ac8`),ol:.015})}},md={0:{wall:`hedge`,ground:`#8fd46a`,out:[[`tree`,3],[`bush`,2],[`flowers`,2],[`pine`,1]],tufts:`#6ac850`,motes:`petals`,clouds:!0},1:{wall:`hedge`,ground:`#8fd46a`,out:[[`tree`,3],[`bush`,2],[`flowers`,3]],tufts:`#6ac850`,floorTufts:!0,motes:`petals`,clouds:!0,hills:[`#7ac85a`,`#6ab84a`,`#8ad46a`]},2:{wall:`cake`,ground:`#ffd0e4`,out:[[`lolli`,3],[`cane`,2],[`cupcake`,2]],motes:`sprinkles`,clouds:!0,hills:[`#ffc0dc`,`#ffb0d0`,`#f4d0ff`]},3:{wall:`rock`,wallColor:`#b4aa9a`,topColor:`#ffffff`,shore:`#f4e4b4`,ground:`#f4e4b4`,water:`#4ac0e8`,out:[[`palm`,2],[`shellBig`,2],[`rock`,1]],motes:`bubbles`,clouds:!0,hills:[`#8ad8f0`,`#a0e4f8`]},4:{wall:`starhedge`,ground:`#3a3a7a`,out:[[`glowcrystal`,2],[`lantern`,1],[`bush`,2]],bushColor:`#4a4a9a`,motes:`stars`,hills:[`#2a2a6a`,`#3a3a7a`]},5:{wall:`log`,wallColor:`#6a4a2a`,shore:`#5a6a3a`,ground:`#4a5a32`,water:`#4a5a3a`,out:[[`mushroomBig`,2],[`reeds`,3],[`stump`,1]],motes:`fireflies`,hills:[`#4a5a3a`,`#3a4a2a`]},6:{wall:`cushion`,ground:`#6a5050`,out:[[`spool`,2],[`button`,2],[`needle`,1]],motes:`fluff`,hills:[`#5a4050`,`#6a4a5a`]},7:{wall:`cave`,ground:`#2e2c36`,out:[[`stalag`,3],[`bones`,2],[`bellpost`,1]],motes:`dust`,hills:[`#2a2834`,`#3a3644`]},8:{wall:`castle`,ground:`#2a2a48`,out:[[`tower`,1],[`candles`,2],[`rock`,1]],rockColor:`#4a4a6a`,motes:`embers`,hills:[`#1a1a40`,`#2a2050`]},9:{wall:`ice`,ground:`#c8dcec`,out:[[`icespike`,3],[`crystal`,2]],motes:`snow`,hills:[`#a8c0d8`,`#c0d4e8`]},10:{wall:`void`,ground:`#140c20`,out:[[`floatrock`,3],[`glowcrystal`,1]],crystalColor:`#ff6ac8`,motes:`motes`,hills:[`#1a0a2a`,`#2a1038`]}};function hd(e,t,n,r,i,a,o,s={}){let c=s.topColor||i.wallTop,l=s.wallColor||i.wall;switch(s.shore&&e.add(U.slab,s.shore,[n,-.1,r],[2.5,.22,2.5],a()*.3,{ol:0}),t){case`hedge`:e.add(U.rbox,dd(c,-.06),[n,.5,r],[2.02,1,2.02],0,{cast:!0});for(let t=0;t<3;t++)e.add(U.puff,dd(c,(a()-.3)*.1),[n+(a()-.5)*1.3,1+a()*.12,r+(a()-.5)*1.3],[.55+a()*.2,.32,.55+a()*.2],a()*6,{cast:!0,ol:.022});a()<.25&&e.add(U.ball,ud(a,[`#ff7ab0`,`#ffe04a`,`#ffffff`]),[n+(a()-.5)*1.2,1.3,r+(a()-.5)*1.2],.1,0,{ol:.012});break;case`starhedge`:e.add(U.rbox,l,[n,.5,r],[2.02,1,2.02],0,{cast:!0});for(let t=0;t<2;t++)e.add(U.puff,dd(l,.06),[n+(a()-.5)*1.2,1,r+(a()-.5)*1.2],[.6,.3,.6],a()*6,{cast:!0,ol:.022});a()<.45&&e.add(U.oct,c,[n+(a()-.5)*1.2,1.35,r+(a()-.5)*1.2],[.14,.2,.14],a()*6,{mat:nd(c),ol:.012});break;case`cake`:e.add(U.rbox,l,[n,.42,r],[2,.84,2],0,{cast:!0}),e.add(U.slab,c,[n,.92,r],[2.1,.22,2.1],0,{cast:!0,ol:.022}),o.forEach((t,i)=>{if(!t)return;let[o,s]=[[0,-1],[1,0],[0,1],[-1,0]][i];for(let t=0;t<2;t++){let t=(a()-.5)*1.4;e.add(U.ball,c,[n+o*1+(s?t:0),.72-a()*.15,r+s*1+(o?t:0)],[.14,.22,.14],0,{ol:.015})}});for(let t=0;t<4;t++)e.add(U.cyl,ud(a,[`#ffffff`,`#ffe04a`,`#6ad8ff`,`#7ae08a`]),[n+(a()-.5)*1.6,1.04,r+(a()-.5)*1.6],[.035,.14,.035],[Math.PI/2,a()*6,0],{ol:0});break;case`rock`:e.add(U.rock,l,[n,.5,r],[1.15,.85,1.15],[a()*.3,a()*6,a()*.3],{cast:!0}),e.add(U.rock,dd(l,.08),[n+(a()-.5)*.9,.35,r+(a()-.5)*.9],[.65,.55,.65],[a(),a()*6,a()],{cast:!0}),e.add(U.puff,c,[n+(a()-.5)*.6,1.05,r+(a()-.5)*.6],[.4,.12,.4],0,{ol:.012});break;case`log`:{let t=a()<.5;e.add(U.cyl,l,[n,.5,r],[.55,2,.55],t?[0,0,Math.PI/2]:[Math.PI/2,0,0],{cast:!0}),e.add(U.cyl,dd(l,-.03),[n,.5,r+(t?.75:0)],[.5,2,.5],t?[0,0,Math.PI/2]:[Math.PI/2,0,0],{cast:!0,ol:.02}),e.add(U.puff,c,[n+(a()-.5)*.8,1,r+(a()-.5)*.8],[.6,.2,.5],a()*6,{ol:.015}),a()<.3&&pd.mushroomBig(e,n+(a()-.5)*.8,r+(a()-.5)*.8,.5,a);break}case`cushion`:{let t=ud(a,[l,c,`#8a5a6a`,`#6a5a8a`,`#a87a5a`]);e.add(U.slab,t,[n,.45,r],[1.96,.9,1.96],0,{cast:!0});for(let t=-2;t<=2;t++)e.add(U.box,`#f4ecd8`,[n+t*.32,.91,r],[.16,.03,.05],0,{ol:0});a()<.4&&e.add(U.cyl,ud(a,[`#e8c84a`,`#f4f0e8`,`#5a9ae8`]),[n+(a()-.5)*1,.92,r+(a()-.5)*1],[.2,.06,.2],0,{ol:.012});break}case`cave`:e.add(U.rock,l,[n,.55,r],[1.2,1,1.2],[a()*.3,a()*6,a()*.3],{cast:!0}),a()<.6&&e.add(U.cone,dd(l,.06),[n+(a()-.5)*.8,1.2,r+(a()-.5)*.8],[.25,.8,.25],a()*6,{cast:!0}),a()<.2&&e.add(U.torus,c,[n,.9,r],[.5,.5,.5],[a(),a()*6,0],{ol:.015});break;case`castle`:e.add(U.rbox,l,[n,.55,r],[2,1.1,2],0,{cast:!0}),o.forEach((t,i)=>{if(!t)return;let[a,o]=[[0,-1],[1,0],[0,1],[-1,0]][i];for(let t of[-.55,.55])e.add(U.box,dd(l,.05),[n+a*.75+(o?t:0),1.25,r+o*.75+(a?t:0)],[.42,.3,.42],0,{ol:.02})});for(let t=0;t<3;t++)e.add(U.box,dd(l,.08),[n+(a()-.5)*1.5,.25+a()*.6,r+(o[2]?1:o[1]?(a()-.5)*1.5:-1)],[.45,.2,.06],0,{ol:0});a()<.12&&pd.candles(e,n+(a()-.5)*.8,r+(a()-.5)*.8,1,a);break;case`ice`:e.add(U.rbox,l,[n,.5,r],[2,1,2],0,{cast:!0}),e.add(U.slab,c,[n,1.02,r],[1.9,.12,1.9],0,{ol:.015}),a()<.5&&e.add(U.cone4,c,[n+(a()-.5)*1.2,1.4,r+(a()-.5)*1.2],[.2,.8,.2],a()*6,{cast:!0});break;case`void`:e.add(U.rbox,l,[n,.5,r],[2,1,2],0,{cast:!0}),a()<.5&&e.add(U.oct,c,[n+(a()-.5)*1.3,1.15,r+(a()-.5)*1.3],[.12,.35,.12],a()*6,{mat:nd(c),ol:.012})}}function gd(){let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.45,`rgba(255,255,255,0.85)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64);let r=new di(e);return r.colorSpace=Ve,r}var _d=null,vd={petals:{n:50,colors:[`#ffb8d8`,`#ffffff`,`#ffe8a0`],size:.16,v:[.5,-.25,.2],wob:.6,glow:!1},sprinkles:{n:60,colors:[`#ff6aa0`,`#6ad8ff`,`#ffe04a`,`#ffffff`],size:.12,v:[0,-.5,0],wob:.3,glow:!1},bubbles:{n:60,colors:[`#e8fbff`,`#bff0ff`],size:.2,v:[0,.6,0],wob:.4,glow:!1},stars:{n:90,colors:[`#ffe680`,`#ffffff`,`#c8b0ff`],size:.18,v:[0,.08,0],wob:.2,glow:!0,twinkle:!0},fireflies:{n:60,colors:[`#d8ff6a`,`#ffe680`],size:.2,v:[0,.05,0],wob:.8,glow:!0,twinkle:!0},fluff:{n:50,colors:[`#f4ecd8`,`#ffd8e0`],size:.18,v:[.2,.05,.1],wob:.5,glow:!1},dust:{n:70,colors:[`#c8c0b0`,`#e8e0c8`],size:.1,v:[.05,.02,0],wob:.2,glow:!0},embers:{n:60,colors:[`#ffb84a`,`#ff7a4a`,`#c0a8ff`],size:.13,v:[0,.45,0],wob:.4,glow:!0,twinkle:!0},snow:{n:110,colors:[`#ffffff`,`#e8f4ff`],size:.15,v:[.15,-.7,.05],wob:.5,glow:!1},motes:{n:80,colors:[`#ff6ac8`,`#c86aff`,`#ffffff`],size:.14,v:[0,.35,0],wob:.5,glow:!0,twinkle:!0}};function yd(e,t,n,r=[14,5,11]){let i=vd[t];if(!i)return null;_d||=gd();let a=i.n,o=new Float32Array(a*3),s=new Float32Array(a*3),c=new Float32Array(a);for(let e=0;e<a;e++)o[e*3]=(n()-.5)*2*r[0],o[e*3+1]=n()*r[1]*2,o[e*3+2]=(n()-.5)*2*r[2],cd.set(ud(n,i.colors)),s[e*3]=cd.r,s[e*3+1]=cd.g,s[e*3+2]=cd.b,c[e]=n()*10;let l=new gr;l.setAttribute(`position`,new tr(o,3)),l.setAttribute(`color`,new tr(s,3));let u=s.slice(),d=new ri({size:i.size,map:_d,vertexColors:!0,transparent:!0,depthWrite:!1,blending:i.glow?2:1,opacity:.9}),f=new ci(l,d);f.frustumCulled=!1,e.add(f);let p=0,m=0;return{points:f,update(e,t,n=0,d=0){p=n,m=d;for(let n=0;n<a;n++){let a=o[n*3]+(i.v[0]+Math.sin(t*.9+c[n])*i.wob*.5)*e,l=o[n*3+1]+(i.v[1]+Math.cos(t*1.3+c[n])*i.wob*.3)*e,d=o[n*3+2]+(i.v[2]+Math.cos(t*.7+c[n])*i.wob*.5)*e,f=a-p,h=d-m;if(f>r[0]?a-=r[0]*2:f<-r[0]&&(a+=r[0]*2),h>r[2]?d-=r[2]*2:h<-r[2]&&(d+=r[2]*2),l>r[1]*2?l=0:l<0&&(l=r[1]*2),o[n*3]=a,o[n*3+1]=l,o[n*3+2]=d,i.twinkle){let e=.45+.55*Math.abs(Math.sin(t*2+c[n]*3));s[n*3]=u[n*3]*e,s[n*3+1]=u[n*3+1]*e,s[n*3+2]=u[n*3+2]*e}}l.attributes.position.needsUpdate=!0,i.twinkle&&(l.attributes.color.needsUpdate=!0)},dispose(){e.remove(f),l.dispose(),d.dispose()}}}function bd(e,t){let n=zu(e).clone();n.onBeforeCompile=e=>{e.uniforms.uTime=Ju,e.vertexShader=`varying vec3 vWp;
`+e.vertexShader.replace(`#include <worldpos_vertex>`,`#include <worldpos_vertex>
 vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;`),e.fragmentShader=`uniform float uTime;
varying vec3 vWp;
`+e.fragmentShader.replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
      float w = sin(vWp.x * 0.9 + uTime * 1.2) + sin(vWp.z * 1.3 - uTime * 0.9) + sin((vWp.x + vWp.z) * 0.5 + uTime * 0.6);
      gl_FragColor.rgb += step(1.9, w) * 0.22;`)};let r=new Br(new Ha(t,t,1,1),n);return r.rotation.x=-Math.PI/2,r.receiveShadow=!0,r.userData.dispose=()=>{r.geometry.dispose(),n.dispose()},r}function xd(e,t,{n=7,y:r=9,spread:i=40,z:a=-26}={}){let o=[];for(let s=0;s<n;s++){let n=new fn;n.position.set((t()-.5)*i*2,r+t()*4,a-t()*10),e.add(n);let s=new ld(n);for(let e=0;e<4;e++)s.add(U.puff,`#ffffff`,[e*1.1-1.6,e%2*.4,0],1+e%3*.35,0,{ol:.04,recv:!1});s.build(),o.push({g:n,CB:s,v:.4+t()*.5})}return{update(e){for(let t of o)t.g.position.x+=t.v*e,t.g.position.x>i&&(t.g.position.x=-i)},dispose(){for(let t of o)t.CB.dispose(),e.remove(t.g)}}}function Sd(e,t,n,{radius:r=34,n:i=9,from:a=Math.PI*1.05,to:o=Math.PI*1.95,y:s=-1.5}={}){let c=new ld(e);for(let e=0;e<i;e++){let l=a+(o-a)*(e/(i-1))+(n()-.5)*.1,u=r+n()*8,d=7+n()*6;c.add(U.ball,ud(n,t),[Math.cos(l)*u,s,Math.sin(l)*u],[d*1.4,d*.55,d],0,{ol:.06,recv:!1})}return c.build()}function Cd(e,t=16,n=2048){e.castShadow=!0;let r=e.shadow.camera;r.left=-t,r.right=t,r.top=t,r.bottom=-t,r.near=1,r.far=80;let i=Math.min(screen.width,screen.height)<700;return e.shadow.mapSize.set(i?n/2:n,i?n/2:n),e.shadow.bias=-8e-4,e.shadow.normalBias=.03,r.updateProjectionMatrix(),(t,n)=>{e.position.set(t-10,24,n+14),e.target.position.set(t,0,n),e.target.updateMatrixWorld()}}var W={renderer:null,canvas:null,scene:null,camera:null,update:null,time:0,frameMs:16,slow:0,pr:1,stage:null,onResize:null,paused:!1};function wd(e){W.canvas=e;let t=new Au({canvas:e,antialias:!0,powerPreference:`high-performance`,preserveDrawingBuffer:!0});t.outputColorSpace=Ve,t.shadowMap.enabled=!0,t.shadowMap.type=2,W.renderer=t,W.pr=Math.min(1.75,window.devicePixelRatio||1),t.setPixelRatio(W.pr),t.autoClear=!1,Dd(),addEventListener(`resize`,Dd),window.visualViewport&&visualViewport.addEventListener(`resize`,Dd);let n=performance.now(),r=e=>{let t=Math.min(.1,Math.max(0,(e-n)/1e3));if(n=e,W.paused)requestAnimationFrame(r);else{W.time+=t,Ju.value=W.time,W.frameMs=W.frameMs*.95+t*1e3*.05,Ed();try{W.update&&W.update(t,W.time),W.stage&&W.stage.update&&W.stage.update(t,W.time),Td()}catch(e){console.error(e),W.update=null}requestAnimationFrame(r)}};requestAnimationFrame(r)}function Td(){let e=W.renderer,t=W.canvas,n=t.clientWidth,r=t.clientHeight;e.setScissorTest(!1),e.setViewport(0,0,n,r),e.setClearColor(0,0),e.clear(),W.scene&&W.camera&&e.render(W.scene,W.camera),W.stage&&W.stage.render&&W.stage.render()}function Ed(){W.frameMs>34?W.slow++:W.slow=Math.max(0,W.slow-1),W.slow>120&&W.pr>.8?(W.pr=Math.max(.75,W.pr*.8),W.renderer.setPixelRatio(W.pr),W.slow=0,Dd()):W.slow>120&&W.renderer.shadowMap.enabled&&(W.renderer.shadowMap.enabled=!1,W.slow=0,W.scene&&W.scene.traverse(e=>{if(e.material)for(let t of[].concat(e.material))t.needsUpdate=!0}))}function Dd(){if(!W.renderer)return;let e=W.canvas,t=Math.max(1,e.clientWidth),n=Math.max(1,e.clientHeight);W.renderer.setSize(t,n,!1),W.camera&&(W.camera.aspect=t/n,W.camera.updateProjectionMatrix()),W.onResize&&W.onResize(t,n)}function Od(e,t,n){W.scene=e,W.camera=t,W.update=n,Dd()}function kd({amb:e=1.2,sun:t=2,hemi:n=[`#ffffff`,`#88aa77`,.4]}={}){let r=new Sn;r.add(new Wo(`#ffffff`,e)),r.add(new Oo(n[0],n[1],n[2]));let i=new Uo(`#ffffff`,t);return i.position.set(-5,10,8),r.add(i),r.userData.sun=i,r}function Ad(e,t){document.documentElement.style.setProperty(`--sky1`,e),document.documentElement.style.setProperty(`--sky2`,t)}var jd={title:`Slime Tamer`,subtitle:`The Wobble Gates`,play:`Play`,carryOn:`Carry on`,sound:`Sound`,home:`Back to the hub`,chooseStarter:`Choose your first slime`,choose:`This one!`,starterNote:`Any of them can go all the way with you.`,next:`Next`,back:`Back`,ok:`OK`,cancel:`No, wait`,skip:`Skip`,yes:`Yes`,hear:`Hear it`,town:`Wobbleton`,b_gate:`Gates`,b_party:`My team`,b_ranch:`Ranch`,b_shop:`Shop`,b_fuse:`Fuse`,b_dex:`Slime Book`,b_story:`Story`,b_goals:`Goals`,gold:`Coins`,hp:`Health`,mp:`Magic`,atk:`Attack`,def:`Guard`,agi:`Speed`,wis:`Brains`,skills:`Moves`,cap:`Top level`,toNext:`Next level in`,max:`Top level!`,power:`Strength {0}`,weak:`ouch!`,strong:`tough`,toParty:`Add to my team`,toRanch:`Send to the ranch`,releaseIt:`Let it go`,releaseQ:`Let {0} go back to the wild? It won’t come back.`,partyFull:`Your team is full. Who swaps out?`,ranchEmpty:`Nobody here yet. Make some friends in the gates!`,ranchFull:`Your ranch is full ({0} slimes). Fuse some or let some go to make room.`,tactic:`Plan`,t_wise:`Be clever`,t_charge:`All out`,t_heal:`Heal first`,t_save:`Save magic`,noGold:`Not enough coins.`,shopText:`Bobo’s Shop: everything a tamer needs.`,buy:`Buy`,have:`You have`,starJelly:`★ Star Jelly: {0} 🪙`,starDone:`{0} got a star! It’s stronger now.`,upgradeMaths:`Each upgrade: one maths question`,fuseText:`Two slimes at level 10 or more can fuse into one new slime. It starts at level 1 but it can grow much stronger!`,slimeN:`Slime {0}`,pickSlime:`Pick a slime`,newSlime:`Your new slime`,inherit:`Moves to pass on (up to 2)`,fuseNeed:`Needs level {0}`,fuseSpecial:`Secret recipe!`,fuseConfirm:`{0} and {1} will turn into {2}. Ready?`,fuseGo:`Just fuse`,fuseGold:`✨ PERFECT FUSION!`,fuseGoldNote:`Answer right for +{0} extra strength stars`,fuseDone:`{0} is here!`,fuseNoPair:`You need two slimes at level 10 or more.`,perfect:`Perfect fusion! +{0} extra stars`,dexTitle:`Slime Book`,seen:`Met`,owned:`Friends`,unknown:`???`,foundIn:`Lives in`,fusionOnly:`You can only get this one by fusing.`,recipe:`Recipe`,notSeen:`You haven’t met this slime yet.`,filterAll:`All`,filterCute:`Cute`,filterSpooky:`Spooky`,camp_cute:`Cute`,camp_spooky:`Spooky`,gateHall:`The Wobble Gates`,locked:`Locked`,cleared:`Shard found!`,recLv:`Good at level {0}`,lockedNote:`Clear the gate before it first`,tomorrow:`Opens tomorrow`,floor:`Floor {0}`,bossFloor:`Guardian`,newFloors:`New floors today: {0}`,newFloorsAny:`Open as many new floors as you like today!`,noNew:`No new floors left today. You can still visit any floor you’ve been to.`,returnQ:`Go home to Wobbleton? You can come straight back to this floor.`,returnYes:`Go home`,stay:`Stay here`,gotGold:`You found {0} coins!`,gotItem:`You found {0} ×{1}!`,floorDone:`Floor done! ⭐`,dayDone:`That’s all the new floors for today!`,dayDoneText:`The next floor opens tomorrow. You can still visit old floors, make friends and fuse slimes.`,toTown:`Back to Wobbleton`,notSaved:`That floor wasn’t saved`,notSavedText:`The hub couldn’t be reached. Check the internet, then finish this floor again.`,goldChest:`Golden chest!`,goldChestText:`Answer right to get DOUBLE treasure: {0}!`,treasure:`Guardian’s treasure!`,doubleIt:`🎁 DOUBLE IT!`,justOpen:`Just open it`,fight:`Fight!`,orders:`Pick moves`,scoutCmd:`Befriend`,run:`Run`,tactics:`Plans`,fast:`Fast`,slow:`Normal speed`,attack:`Bump`,defend:`Guard`,item:`Snack`,skill:`Moves`,target:`Who?`,orderFor:`What will {0} do?`,noItems:`No snacks to use.`,noSkills:`No moves yet.`,power_btn:`💪 WOBBLE POWER!`,power_note:`Answer right: much stronger for {0} rounds`,e_power:`WOBBLE POWER! Your team is super strong!`,e_powerOff:`Wobble Power has worn off.`,treat_btn:`🧁 FRIEND TREAT!`,treat_note:`Answer right: they’re much more likely to say yes`,e_treat:`Yum! They love it. Who will you ask?`,rescue_btn:`💖 RESCUE!`,rescue_note:`Answer right and your whole team bounces back up`,e_rescue:`Boing! Everyone is back up!`,goHome:`Go home for a rest`,appear:`{0} appeared!`,appearMany:`A group of slimes appeared!`,bossAppear:`The guardian {0} blocks the way!`,e_attack:`{0} bumps!`,e_skill:`{0} uses {1}!`,e_defend:`{0} is on guard.`,e_item:`{0} uses {1}.`,e_dmg:`{0} loses {1} health!`,e_crit:`Super hit!`,e_weak:`That works really well!`,e_resist:`That doesn’t do much…`,e_miss:`Missed!`,e_heal:`{0} gets {1} health back.`,e_mp:`{0} gets {1} magic back.`,e_revive:`{0} bounces back up!`,e_faint:`{0} is worn out.`,e_nomp:`Not enough magic!`,e_sleep:`{0} fell asleep.`,e_sleeping:`{0} is fast asleep.`,e_wake:`{0} woke up!`,e_poison:`{0} is all stinky!`,e_poisonOff:`{0} smells fine again.`,e_cure:`{0} feels fine again.`,e_poisonDmg:`Pong! {0} loses {1} health.`,e_up:`{0}’s {1} went up!`,e_down:`{0}’s {1} went down!`,e_recoil:`{0} bonked itself: {1}!`,e_scoutShow:`Your team shows {0} what they can do!`,e_scoutOk:`{0} wants to be your friend!`,e_scoutNo:`{0} isn’t sure yet…`,e_enrage:`{0} is grumpy now!`,e_runOk:`You got away!`,e_runNo:`You couldn’t get away!`,chance:`{0}% chance`,cantScout:`can’t be asked`,win:`You did it!`,lose:`Your team is worn out…`,loseText:`They floated home for a nap and dropped {0} coins.`,gainXp:`+{0} XP and {1} coins`,levelUp:`{0} is now level {1}!`,learned:`{0} learned {1}!`,joined:`{0} is your friend now!`,toRanchNote:`It’s waiting at the ranch.`,continueBtn:`Carry on`,gateClear:`{0} is happy again!`,shard:`You found a Heart Shard!`,ownedCount:`{0}/200`,shards:`{0}/9`,help:`Tap the ground to walk, or use the arrow keys. Bump into a slime to battle it. Find the swirly stairs. A guardian waits at the bottom!`,theEnd:`The End`,postUnlock:`A new gate has opened: the Wobble Abyss!`,storyBook:`Story Book`,chapterLocked:`(not open yet)`,chapter:`Chapter {0}: {1}`,epilogue:`The Wobble Abyss`,all:`everyone`,self:`itself`,wildGate:`gate {0}, {1}`};function G(e,...t){let n=jd[e]??e;return t.forEach((e,t)=>{n=n.split(`{`+t+`}`).join(e)}),n}var Md=e=>typeof e==`string`?e:e?e.en:``;function K(e,t,n){let r=document.createElement(e);return t&&(r.className=t),n!=null&&(r.textContent=n),r}function Nd(e,t,n){let r=K(`button`,`btn `+(t||``),e);return r.type=`button`,r.addEventListener(`click`,e=>{e.stopPropagation(),r.disabled||n&&n(e)}),r}var Pd=(e,t=document)=>t.querySelector(e);function Fd(e){for(;e.firstChild;)e.removeChild(e.firstChild);return e}function Id(e,t){let n=K(`div`,`bar `+(t||``)),r=K(`i`);return r.style.width=Math.max(0,Math.min(100,e*100))+`%`,n.appendChild(r),n}var Ld=null;function Rd(e,t=2e3){let n=Pd(`#toast`);n||(n=K(`div`,``,``),n.id=`toast`,document.body.appendChild(n)),n.textContent=e,n.classList.add(`show`),clearTimeout(Ld),Ld=setTimeout(()=>n.classList.remove(`show`),t)}var zd=e=>new Promise(t=>setTimeout(t,e));function Bd({title:e,text:t=``,gold:n,goldNote:r,ok:i,no:a,picture:o}){return new Promise(s=>{let c=K(`div`,`askwrap`),l=K(`div`,`askbox`);l.setAttribute(`role`,`dialog`),l.setAttribute(`aria-modal`,`true`);let u=e=>{removeEventListener(`keydown`,d,!0),c.remove(),s(e)},d=e=>{e.key===`Escape`&&a&&(e.stopPropagation(),u(null))};o&&l.appendChild(o),l.appendChild(K(`h2`,``,e)),t&&l.appendChild(K(`p`,``,t)),n&&l.appendChild(Vd(n,r,()=>u(`gold`)));let f=K(`div`,`askrow`);i&&f.appendChild(Nd(i,n?`small ghost`:`primary big`,()=>u(`ok`))),a&&f.appendChild(Nd(a,n?`small ghost`:`big ghost`,()=>u(null))),f.children.length&&l.appendChild(f),c.appendChild(l),(document.getElementById(`ui`)||document.body).appendChild(c),addEventListener(`keydown`,d,!0),l.querySelector(`button`)?.focus()})}function Vd(e,t,n){let r=Nd(``,`goldoffer`,n);return r.append(K(`b`,``,e)),t&&r.append(K(`span`,``,t)),r}var Hd=new URL(`battle.mp3`,import.meta.url).href,Ud=new URL(`boss.mp3`,import.meta.url).href,Wd=new URL(`gate.mp3`,import.meta.url).href,Gd=new URL(`spooky.mp3`,import.meta.url).href,Kd=new URL(`town.mp3`,import.meta.url).href,qd=null,Jd=null,Yd=!1,Xd=()=>Yd;function Zd(){if(qd)return qd;let e=window.AudioContext||window.webkitAudioContext;return e?(qd=new e,Jd=qd.createGain(),Jd.gain.value=Yd?0:.5,Jd.connect(qd.destination),qd):null}function Qd(){let e=Zd();e&&e.state===`suspended`&&e.resume(),uf=!0,lf&&lf.paused&&pf()}function $d(e){Yd=e,Jd&&Jd.gain.setTargetAtTime(e?0:.5,qd.currentTime,.05),pf()}function ef(e,t,{type:n=`square`,v:r=.2,at:i=0,slide:a=0,out:o=Jd,attack:s=.005}={}){if(!qd||!o)return;let c=qd.currentTime+i,l=qd.createOscillator(),u=qd.createGain();l.type=n,l.frequency.setValueAtTime(e,c),a&&l.frequency.exponentialRampToValueAtTime(Math.max(20,e*a),c+t),u.gain.setValueAtTime(1e-4,c),u.gain.exponentialRampToValueAtTime(r,c+s),u.gain.exponentialRampToValueAtTime(1e-4,c+t),l.connect(u),u.connect(o),l.start(c),l.stop(c+t+.02)}function tf(e,{v:t=.2,at:n=0,hp:r=800}={}){if(!qd)return;let i=qd.currentTime+n,a=Math.floor(qd.sampleRate*e),o=qd.createBuffer(1,a,qd.sampleRate),s=o.getChannelData(0);for(let e=0;e<a;e++)s[e]=(Math.random()*2-1)*(1-e/a);let c=qd.createBufferSource(),l=qd.createBiquadFilter(),u=qd.createGain();l.type=`highpass`,l.frequency.value=r,u.gain.value=t,c.buffer=o,c.connect(l),l.connect(u),u.connect(Jd),c.start(i)}var nf=e=>440*2**((e-69)/12);function rf(e){if(Zd()&&!Yd)switch(e){case`click`:ef(880,.05,{type:`triangle`,v:.12});break;case`step`:ef(180,.05,{type:`sine`,v:.06,slide:.6});break;case`hit`:tf(.12,{v:.25,hp:1200}),ef(220,.12,{v:.15,slide:.5});break;case`crit`:tf(.2,{v:.35,hp:600}),ef(330,.2,{v:.2,slide:.4}),ef(660,.1,{at:.05,v:.12});break;case`magic`:[0,4,7,12].forEach((e,t)=>ef(nf(72+e),.18,{type:`sine`,v:.12,at:t*.04}));break;case`heal`:[0,4,7,12,16].forEach((e,t)=>ef(nf(79+e),.2,{type:`sine`,v:.1,at:t*.05}));break;case`boing`:ef(260,.22,{type:`sine`,v:.22,slide:2.2});break;case`faint`:ef(400,.5,{type:`triangle`,v:.18,slide:.25});break;case`miss`:ef(600,.1,{type:`sine`,v:.08,slide:1.5});break;case`buff`:[0,7,12].forEach((e,t)=>ef(nf(67+e),.12,{type:`square`,v:.07,at:t*.06}));break;case`debuff`:[12,7,0].forEach((e,t)=>ef(nf(60+e),.12,{type:`square`,v:.07,at:t*.06}));break;case`scout`:[0,2,4,7].forEach((e,t)=>ef(nf(72+e),.12,{type:`triangle`,v:.12,at:t*.09}));break;case`join`:[0,4,7,12,7,12,16].forEach((e,t)=>ef(nf(72+e),.16,{type:`square`,v:.09,at:t*.09}));break;case`fail`:ef(300,.25,{type:`sawtooth`,v:.08,slide:.6}),ef(220,.3,{type:`sawtooth`,v:.08,at:.15,slide:.6});break;case`levelup`:[0,4,7,12,16,19,24].forEach((e,t)=>ef(nf(67+e),.12,{type:`square`,v:.08,at:t*.06}));break;case`chest`:[0,7,12,19].forEach((e,t)=>ef(nf(76+e),.15,{type:`triangle`,v:.12,at:t*.07}));break;case`stairs`:[12,7,4,0,-5].forEach((e,t)=>ef(nf(72+e),.1,{type:`triangle`,v:.12,at:t*.07}));break;case`encounter`:tf(.08,{v:.15}),[0,1,0,1].forEach((e,t)=>ef(nf(64+e*6),.08,{type:`square`,v:.1,at:t*.06}));break;case`fuse`:for(let e=0;e<14;e++)ef(nf(60+e*2),.2,{type:`sine`,v:.08,at:e*.05});[0,4,7,12].forEach(e=>ef(nf(72+e),1,{type:`triangle`,v:.06,at:.75}));break;case`win`:[0,4,7,12,11,12].forEach((e,t)=>ef(nf(72+e),t===5?.5:.13,{type:`square`,v:.09,at:t*.11}));break;case`lose`:[7,5,3,0].forEach((e,t)=>ef(nf(60+e),.3,{type:`triangle`,v:.12,at:t*.22}))}}var af=Object.assign({"../music/battle.mp3":Hd,"../music/boss.mp3":Ud,"../music/gate.mp3":Wd,"../music/spooky.mp3":Gd,"../music/town.mp3":Kd}),of={title:`town`,town:`town`,gate0:`gate`,gate1:`gate`,gate2:`spooky`,gate3:`spooky`,battle:`battle`,boss:`boss`},sf=.28,cf=new Map,lf=null,uf=!1,df=!1;function ff(e){let t=af[`../music/${of[e]}.mp3`],n=null;if(t){if(!cf.has(t)){let e=new Audio;e.src=t,e.loop=!0,e.volume=sf,e.preload=`none`,cf.set(t,e)}n=cf.get(t)}n!==lf&&(lf&&lf.pause(),lf=n,n&&(n.currentTime=0)),pf()}function pf(){lf&&(Yd||df||!uf?lf.pause():lf.play().catch(()=>{}))}document.addEventListener(`visibilitychange`,()=>{df=document.hidden,pf()});var mf=window.parent===window?null:window.parent,hf=new Map,gf=1,_f=e=>{mf&&mf.postMessage({slime:1,...e},location.origin)},vf=e=>new Promise(t=>{let n=gf++;hf.set(n,t),_f({...e,id:n})}),yf={alone:!mf,on:{},send:_f,maths:e=>mf?vf({type:`ask`,kind:e}):Promise.resolve(!0),finish:e=>mf?vf({type:`finish`,level:e}):Promise.resolve(null)};window.addEventListener(`message`,e=>{let t=e.data;if(e.origin===location.origin&&e.source===mf&&t&&t.slime===1){if(t.type===`answer`||t.type===`finished`){let e=hf.get(t.id);hf.delete(t.id),e&&e(t.type===`answer`?t.right===!0:t)}else yf.on[t.type]&&yf.on[t.type](t)}});var bf=[{id:`cute_001_dewdrop`,en:`Dewdrop`,about:`A morning dewdrop that woke up; tiny bubbles keep rising inside it.`,shape:`mound`,c:`#7fd8f0`,glass:.55,inside:`bubbles`,eyes:`sparkle`,eyeC:`#4a9cff`,mouth:`smile`,cheeks:!0,add:[`sprout`],move:`hop`},{id:`cute_002_berrybun`,en:`Berrybun`,about:`Grew up in a strawberry patch; its seeds are the freckles it is proudest of.`,shape:`egg`,c:`#ff5a6e`,add:[`seeds`,`strawberry`],eyes:`dot`,mouth:`cat`,cheeks:`#ffb3c0`,move:`bounce`},{id:`cute_003_puddi`,en:`Puddi`,about:`A pudding in a caramel cap that giggles whenever it wobbles.`,shape:`pudding`,c:`#ffd36a`,pat:`cap`,c2:`#9a5424`,stand:`plate`,eyes:`happy`,mouth:`open`,cheeks:!0,add:[`cherry`],move:`jiggle`},{id:`cute_004_cottontail`,en:`Cottontail`,about:`A mochi-soft white bunny slime whose ears flop with its mood.`,shape:`mochi`,c:`#fff4f8`,add:[[`bunnyears`,{c2:`#ffb3c8`}]],eyes:`bead`,mouth:`tiny`,cheeks:!0,move:`bounce`},{id:`cute_005_scoopsy`,en:`Scoopsy`,about:`A strawberry scoop on a cone, dipped in chocolate and showered with sprinkles.`,shape:`scoop`,c:`#ffb3d1`,pat:`cap`,c2:`#7a4428`,stand:`cone`,add:[`sprinkles`],eyes:`sparkle`,eyeC:`#ff6aa0`,mouth:`tongue`,move:`sway`},{id:`cute_006_ribbit`,en:`Ribbit Jelly`,about:`A jelly that wants to be a frog and practises hopping on lily pads.`,shape:`twin`,c:`#8fdc5a`,pat:`belly`,c2:`#e8ffc8`,eyes:`white`,eyeX:1.35,fy:.62,mouth:`wide`,cheeks:!0,stand:`lily`,move:`hop`},{id:`cute_007_snoozle`,en:`Snoozle`,about:`Sleeps twenty hours a day and yawns through the other four.`,shape:`dome`,c:`#b9a8ff`,eyes:`closed`,mouth:`tiny`,cheeks:!0,add:[`nightcap`],fx:`zzz`,move:`sway`},{id:`cute_008_twinkle`,en:`Twinkle`,about:`A crumb that fell off a shooting star; all five points still glow.`,shape:`star`,c:`#ffe066`,pat:`tips`,c2:`#ffb84a`,eyes:`star`,mouth:`smile`,cheeks:!0,fx:`sparkles`,move:`jiggle`},{id:`cute_009_drizzle`,en:`Drizzle`,about:`A soft puff of cloud with a little rain cloud for a pet.`,shape:`cluster`,c:`#e8f4ff`,c2:`#f4f9ff`,eyes:`dot`,mouth:`smile`,cheeks:`#ffc4d6`,fx:`rain`,move:`sway`},{id:`cute_010_matcha`,en:`Matcha Cup`,about:`A matcha jelly living in a teacup, bathing until it bubbles.`,shape:`egg`,c:`#a8d88a`,stand:`cup`,eyes:`happy`,mouth:`cat`,cheeks:!0,fx:`bubbles`,move:`jiggle`},{id:`cute_011_sprinklering`,en:`Sprinkle Ring`,about:`A fresh donut with pink icing and a shower of rainbow sprinkles.`,shape:`ring`,c:`#f2c48a`,pat:`cap`,c2:`#ff9cc8`,n:9,add:[[`sprinkles`,{yMin:.2,n:18}]],eyes:`sparkle`,eyeC:`#ff7ab0`,mouth:`open`,cheeks:!0,move:`roll`},{id:`cute_012_snowpal`,en:`Snowpal`,about:`Two snowballs stacked up and came alive; spring is its only fear.`,shape:`stack`,c:`#f4fbff`,eyes:`bead`,mouth:`smile`,cheeks:`#ffc8d8`,add:[[`nose`,{c:`#ff8a3a`}],[`beanie`,{c:`#5a9cff`}]],fx:`snow`,move:`waddle`},{id:`cute_013_boba`,en:`Boba`,about:`Milk-tea coloured, with brown-sugar pearls rolling around inside.`,shape:`egg`,c:`#e8c8a0`,glass:.4,inner:`#f4e2c8`,inside:[`bubbles`,{c:`#3a2418`,n:7,s:.055,sink:!0}],eyes:`dot`,mouth:`tongue`,cheeks:!0,move:`jiggle`},{id:`cute_014_princess`,en:`Princess Puff`,about:`A strawberry princess in a little crown who needs to be told she is cute every day.`,shape:`dome`,c:`#ffb8d8`,eyes:`sparkle`,eyeC:`#ff5aa8`,mouth:`smile`,cheeks:!0,add:[`crown`],fx:`hearts`,move:`bounce`},{id:`cute_015_angelpuff`,en:`Angel Puff`,about:`A little angel who fell off a cloud; its wings are still too small to fly high.`,shape:`ball`,c:`#fffbe8`,eyes:`happy`,mouth:`tiny`,cheeks:!0,add:[`halo`,`wings`],move:`float`},{id:`cute_016_witchling`,en:`Witchling`,about:`Borrowed grandma's witch hat; its only spell turns things into candy.`,shape:`pear`,c:`#b48cff`,eyes:`sparkle`,eyeC:`#3ac46a`,mouth:`fang`,cheeks:!0,add:[[`witch`,{c:`#3a2a5a`}]],fx:`stars`,move:`hop`},{id:`cute_017_dj`,en:`DJ Bloop`,about:`Once the headphones go on it cannot stop bouncing to the beat.`,shape:`cube`,c:`#5ac8fa`,pat:`sole`,c2:`#3a8ad8`,eyes:`squint`,mouth:`open`,add:[`headphones`],fx:`notes`,move:`bounce`},{id:`cute_018_lemony`,en:`Lemony`,about:`A sweet-and-sour lemon slime; kiss it and it scrunches up.`,shape:`lean`,c:`#fff06a`,eyes:`happy`,mouth:`smile`,cheeks:`lines`,add:[`stem`],move:`jiggle`},{id:`cute_019_pengoo`,en:`Pengoo`,about:`A penguin jelly in a tuxedo that waddles everywhere.`,shape:`egg`,c:`#3a4a6a`,pat:`belly`,c2:`#ffffff`,eyes:`white`,mouth:`none`,add:[[`nose`,{c:`#ffa03a`}],[`feet`,{c:`#ffa03a`}]],move:`waddle`},{id:`cute_020_prism`,en:`Prism`,about:`Only comes out after the rain, wearing all seven colours.`,shape:`mound`,pat:`rainbow`,c:`#ffffff`,eyes:`sparkle`,eyeC:`#7a5cff`,mouth:`wide`,cheeks:!0,add:[`cloud`],move:`hop`},{id:`cute_021_peachy`,en:`Peachy`,about:`A perfectly ripe peach with a rosy face and a sweet smell.`,shape:`ball`,c:`#ffc8a8`,pat:`grad`,c2:`#ff8a8a`,eyes:`sparkle`,eyeC:`#ff7a5a`,mouth:`cat`,cheeks:`#ff8aa0`,add:[`stem`],move:`bounce`},{id:`cute_022_chocoblock`,en:`Choco Block`,about:`A square chocolate jelly with white-chocolate drizzle and a tiny sidekick riding on top.`,shape:`cube`,c:`#7a4a2a`,pat:`cap`,c2:`#fff4e8`,n:6,eyes:`happy`,mouth:`open`,add:[[`mini`,{c:`#ffc8e0`}]],move:`hop`},{id:`cute_023_pupjelly`,en:`Pupjelly`,about:`Wags its tail at everyone and never quite gets its tongue back in.`,shape:`mochi`,c:`#e8b878`,pat:`face`,c2:`#fff0dc`,eyes:`dot`,mouth:`tongue`,add:[[`nose`,{c:`#3a2a20`}],`dogears`,[`tail`,{c:`#c8925a`}]],move:`hop`},{id:`cute_024_kitty`,en:`Kitty Jelly`,about:`An orange tabby jelly that loves curling up in a sunny window.`,shape:`mound`,c:`#ffcf8a`,pat:`tiger`,c2:`#f09a48`,n:6,eyes:`sparkle`,eyeC:`#3ac46a`,mouth:`cat`,cheeks:!0,add:[`catears`,`whiskers`,[`tail`,{c:`#f0a050`}]],move:`waddle`},{id:`cute_025_bubbly`,en:`Bubbly`,about:`A soap bubble that became a slime; poke it and it goes "pop".`,shape:`ball`,c:`#bfe8ff`,glass:.32,inner:`#e8f8ff`,inside:`star`,eyes:`dot`,mouth:`o`,cheeks:!0,shine:`streak`,fx:`bubbles`,move:`float`},{id:`cute_026_mushie`,en:`Mushie`,about:`Wears a big red toadstool and uses it as an umbrella on rainy days.`,shape:`dome`,c:`#fff0dc`,eyes:`bead`,mouth:`smile`,cheeks:!0,add:[[`mushroom`,{s:2.8}]],move:`waddle`},{id:`cute_027_buzzy`,en:`Buzzy`,about:`A little bee jelly that wants to help gather honey; its wings beat faster than anyone's.`,shape:`egg`,c:`#ffd23a`,pat:`stripes`,c2:`#4a3020`,n:2.5,eyes:`sparkle`,eyeC:`#ff9a2a`,mouth:`smile`,cheeks:!0,add:[[`antenna`,{n:2,c:`#4a3020`}],`wings`],move:`float`},{id:`cute_028_sakura`,en:`Sakura`,about:`Only appears in spring, leaving a trail of cherry petals behind.`,shape:`mound`,c:`#ffd6e4`,eyes:`happy`,mouth:`tiny`,cheeks:!0,add:[[`flower`,{c:`#ff9cc0`,s:1.3}]],fx:`petals`,move:`sway`},{id:`cute_029_robogoo`,en:`Robo-goo`,about:`Thinks it is a robot and says "beep boop" when it talks.`,shape:`cube`,c:`#c8d4e0`,pat:`band`,c2:`#5ac8fa`,eyes:`glow`,eyeC:`#5af0ff`,mouth:`grimace`,add:[[`antenna`,{c:`#ff4a5a`,glow:!0}]],move:`stretch`},{id:`cute_030_cupcake`,en:`Cupcake`,about:`A birthday cupcake; the candle on top is for making a wish.`,shape:`lumpy`,c:`#fff0f6`,stand:`pot`,standC:`#ff9ac0`,add:[`candle`,[`sprinkles`,{yMin:.3}]],eyes:`sparkle`,eyeC:`#ff5a9a`,mouth:`open`,cheeks:!0,move:`bounce`},{id:`cute_031_sirwobble`,en:`Sir Wobble`,about:`Top hat and moustache; it bows to everyone it meets.`,shape:`mound`,c:`#8ad0c8`,eyes:`dot`,mouth:`smile`,add:[`tophat`,`mustache`],move:`waddle`},{id:`cute_032_partypop`,en:`Party Pop`,about:`Bounces off to wherever the party is, always shedding confetti.`,shape:`bean`,c:`#ff9a5a`,eyes:`happy`,mouth:`open`,cheeks:!0,add:[[`party`,{c:`#7a5cff`,c2:`#ffe14a`}]],fx:`confetti`,move:`bighop`},{id:`cute_033_chefjello`,en:`Chef Jello`,about:`Dreams of opening a pudding shop and waves its little hands at every customer.`,shape:`mochi`,c:`#fff4d6`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[`chef`,`arms`],move:`jiggle`},{id:`cute_034_fishbowl`,en:`Fishbowl`,about:`Keeps a little goldfish in its tummy; they are best friends.`,shape:`ball`,c:`#9fe0ff`,glass:.32,inner:`#d8f4ff`,inside:`fish`,eyes:`dot`,mouth:`o`,cheeks:!0,shine:`streak`,move:`sway`},{id:`cute_035_piggybank`,en:`Piggy Bank`,about:`Swallows every coin it finds and saves it in its tummy.`,shape:`egg`,c:`#ffb8c8`,glass:.5,inner:`#ffd8e0`,inside:`coin`,eyes:`bead`,mouth:`smile`,cheeks:!0,add:[`snout`,[`bearears`,{c2:`#ff8aa8`}]],move:`waddle`},{id:`cute_036_lovey`,en:`Lovey`,about:`Heart-shaped, and its eyes turn into hearts whenever it sees something it likes.`,shape:`twin`,c:`#ff6a9a`,eyes:`heart`,eyeC:`#ffffff`,mouth:`open`,add:[[`heartspots`,{c:`#ffc0d8`}]],move:`bounce`},{id:`cute_037_bookworm`,en:`Bookworm`,about:`Grew up in a library; big glasses, knows a little about everything.`,shape:`dome`,c:`#a8d8a8`,eyes:`dot`,eyeR:1.2,mouth:`buck`,add:[`glasses`,`freckles`],move:`hop`},{id:`cute_038_sunny`,en:`Sunny`,about:`A slime planted in a flowerpot; the flower on its head always faces the sun.`,shape:`mound`,c:`#ffd84a`,stand:`pot`,eyes:`happy`,mouth:`wide`,cheeks:!0,add:[[`flower`,{c:`#ffb81a`,cc:`#7a4a2a`,s:1.8}]],move:`sway`},{id:`cute_039_stardust`,en:`Stardust`,about:`Holds a tiny universe inside, complete with a spinning planet.`,shape:`dome`,c:`#3a3a8a`,glass:.5,inner:`#5a4ab0`,inside:`planet`,eyes:`sparkle`,eyeC:`#ffe14a`,mouth:`smile`,add:[[`starspots`,{n:12}]],move:`float`},{id:`cute_040_gumgum`,en:`Gumgum`,about:`Always blowing bubble gum; the big ones pop all over its face.`,shape:`mochi`,c:`#ff9ad8`,eyes:`dot`,eyeLay:`close`,mouth:`tiny`,cheeks:!0,add:[`gum`],move:`bounce`},{id:`cute_041_frosty`,en:`Frosty`,about:`Hates the cold but loves snow; always has a snowcap on its head and will not take off its scarf.`,shape:`dome`,c:`#d8f0ff`,eyes:`sparkle`,eyeC:`#6ab8ff`,mouth:`cat`,cheeks:!0,add:[`snowcap`,[`scarf`,{c:`#ff6a8a`}]],move:`shiver`},{id:`cute_042_koko`,en:`Koko`,about:`Dozes off hugging a leaf; easy to spot by its big nose.`,shape:`mochi`,c:`#b8b8c8`,eyes:`bead`,mouth:`tiny`,add:[[`bearears`,{c2:`#f0e0e8`}],[`nose`,{c:`#3a3a48`}],`leaf`],move:`sway`},{id:`cute_043_shelly`,en:`Shelly`,about:`Carries its little house on its back, with eyes on the ends of its feelers.`,shape:`slug`,c:`#c8e88a`,eyes:`dot`,eyeLay:`stalks`,mouth:`smile`,cheeks:!0,add:[`shell`],move:`slither`},{id:`cute_044_floaty`,en:`Floaty`,about:`Thought holding a balloon would let it fly, and then it actually floated.`,shape:`ball`,c:`#ffd0e8`,eyes:`happy`,mouth:`smile`,cheeks:!0,add:[[`balloon`,{c:`#ff4a6a`}]],move:`float`},{id:`cute_045_dripdrop`,en:`Drip-drop`,about:`Happiest on rainy days, splashing in puddles under its little yellow umbrella.`,shape:`egg`,c:`#9ab8ff`,pat:`grad`,c2:`#c8d8ff`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[[`umbrella`,{c:`#ffd23a`}]],move:`hop`},{id:`cute_046_glowy`,en:`Glowy`,about:`A little light glows inside it, and at night it shows the fireflies the way.`,shape:`dome`,c:`#fff2b0`,glass:.4,inner:`#fff0a0`,inside:`core`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[`lantern`],fx:`fireflies`,move:`sway`},{id:`cute_047_explorer`,en:`Explorer`,about:`Heads into the jungle in a straw hat and always comes back with stories.`,shape:`mound`,c:`#d8b878`,eyes:`white`,mouth:`smile`,add:[`strawhat`,`feet`],move:`waddle`},{id:`cute_048_copter`,en:`Copter`,about:`Spin the propeller on its head and it flies right up to the rooftop.`,shape:`bean`,c:`#8ae0b8`,eyes:`sparkle`,eyeC:`#2a9a6a`,mouth:`open`,add:[`propeller`],move:`float`},{id:`cute_049_sniffles`,en:`Sniffles`,about:`Cries over the smallest thing, then is smiling again a moment later.`,shape:`mound`,c:`#bfd8ff`,eyes:`sparkle`,eyeR:1.3,eyeC:`#4a8cff`,mouth:`o`,add:[`tears`],move:`shiver`},{id:`cute_050_moonbun`,en:`Moonbun`,about:`A rabbit from the moon, with one ear up and one ear flopped.`,shape:`ball`,c:`#fff8d8`,eyes:`line`,mouth:`cat`,cheeks:!0,add:[[`bunnyears`,{flop:!0,c2:`#ffd0a8`}]],fx:`stars`,move:`hop`},{id:`cute_051_melonball`,en:`Melonball`,about:`The most popular jelly of summer, famous for its stripes.`,shape:`mound`,c:`#4aa83a`,pat:`melon`,c2:`#2a7a2a`,n:9,eyes:`dot`,mouth:`open`,cheeks:`#ff8a9a`,move:`hop`},{id:`cute_052_candyfloss`,en:`Candyfloss`,about:`A puff of candyfloss that drifted out of the fairground, pink swirled with blue.`,shape:`cluster`,c:`#ffc0e0`,c2:`#c0e0ff`,eyes:`happy`,mouth:`tiny`,cheeks:!0,move:`float`},{id:`cute_053_blueberry`,en:`Blueberry`,about:`A small sweet-sour blueberry wearing a little leafy crown.`,shape:`ball`,c:`#5a6ad8`,pat:`grad`,c2:`#3a3a9a`,eyes:`sparkle`,eyeC:`#9ac8ff`,mouth:`cat`,cheeks:`#ff9ad0`,add:[[`strawberry`,{}]],move:`bounce`},{id:`cute_054_ducky`,en:`Ducky`,about:`A duckling that has just learned to walk, waddling along after everyone.`,shape:`egg`,c:`#ffe14a`,eyes:`dot`,cheeks:!0,mouth:`none`,add:[[`nose`,{c:`#ff9a2a`}],[`feet`,{c:`#ff9a2a`}],[`wings`,{c:`#ffd23a`,s:.6}]],move:`waddle`},{id:`cute_055_jellybean`,en:`Jellybean`,about:`Half cherry, half lemon; you can never guess which side it feels like today.`,shape:`bean`,c:`#ff5a6a`,pat:`half`,c2:`#ffe14a`,eyes:`happy`,mouth:`tongue`,move:`bounce`},{id:`cute_056_bathtime`,en:`Bathtime`,about:`Loves a good soak, with a little rubber duck always bobbing in its tummy.`,shape:`mound`,c:`#a8e8ff`,glass:.35,inner:`#e0f8ff`,inside:`duck`,eyes:`closed`,mouth:`smile`,cheeks:!0,fx:`bubbles`,move:`jiggle`},{id:`cute_057_macaron`,en:`Macaron`,about:`A mint macaron with a cream filling; take a bite and it giggles.`,shape:`pudding`,c:`#a8e8c8`,pat:`band`,c2:`#fff8f0`,eyes:`bead`,mouth:`smile`,cheeks:!0,move:`jiggle`},{id:`cute_058_onigiri`,en:`Onigiri`,about:`A rice ball wrapped in seaweed, with a pickled plum hidden inside.`,shape:`cube`,c:`#ffffff`,pat:`sole`,c2:`#2a3a2a`,eyes:`dot`,mouth:`smile`,cheeks:!0,move:`hop`},{id:`cute_059_dino`,en:`Dino`,about:`Thinks it is a T. rex, but its roar sounds like a kitten.`,shape:`dome`,c:`#8ad86a`,eyes:`white`,mouth:`open`,add:[[`spikes`,{n:5,yMin:.55,c:`#ffd23a`,round:!0,len:.18,w:.08}],[`tail`,{c:`#7ac85a`,len:.5}]],move:`waddle`},{id:`cute_060_aviator`,en:`Aviator`,about:`Travels the world on a cloud; goggles and scarf are its trademark.`,shape:`ball`,c:`#ffcf8a`,stand:`cloud`,eyes:`happy`,mouth:`open`,cheeks:!0,add:[`goggles`],move:`float`},{id:`cute_061_mintchip`,en:`Mint Chip`,about:`A mint ice-cream scoop that treasures every chocolate chip in it.`,shape:`scoop`,c:`#a8f0d0`,stand:`cone`,standC:`#d8a060`,add:[[`dots`,{c:`#5a3a2a`,r:.04,n:14,yMin:-.3}]],eyes:`dot`,mouth:`cat`,cheeks:!0,move:`bounce`},{id:`cute_062_tako`,en:`Tako`,about:`Its legs never stop wiggling; it is the best at waving hello.`,shape:`dome`,c:`#ff8a9a`,eyes:`dot`,mouth:`o`,cheeks:!0,add:[[`tentacles`,{n:6,len:.5,r:.07}]],move:`jiggle`},{id:`cute_063_jellyfish`,en:`Moon Jelly`,about:`A jellyfish that swims through the air; its soft tentacles never sting.`,shape:`bell`,c:`#d0b8ff`,glass:.4,inner:`#efe0ff`,eyes:`happy`,mouth:`tiny`,cheeks:!0,add:[[`tentacles`,{n:5,down:!0,len:.3,r:.04,c:`#c0a8f8`}]],move:`float`},{id:`cute_064_pup_seal`,en:`Sealy`,about:`A baby seal that slides around on the ice, whiskers twitching.`,shape:`bean`,c:`#d8e0e8`,eyes:`bead`,eyeR:1.4,mouth:`cat`,add:[[`nose`,{c:`#3a3a48`}],`whiskers`],move:`slither`},{id:`cute_065_toasty`,en:`Toasty`,about:`Fresh toast, crispy at the edges and fluffy in the middle.`,shape:`cube`,c:`#ffe2a8`,pat:`tips`,c2:`#c8843a`,eyes:`happy`,mouth:`smile`,cheeks:!0,move:`hop`},{id:`cute_066_spiky`,en:`Spiky`,about:`Looks prickly, but its spines are soft and it is lovely to hug.`,shape:`dome`,c:`#6ac06a`,pat:`melon`,c2:`#5aa85a`,n:6,stand:`pot`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[[`spikes`,{n:12,yMin:-.2,c:`#fff8e0`,len:.09,w:.025}],[`flower`,{c:`#ff6ab0`}]],move:`sway`},{id:`cute_067_booboo`,en:`Boo-boo`,about:`A little ghost that tries to be scary but everyone just calls it cute.`,shape:`ghost`,c:`#ffffff`,eyes:`dot`,mouth:`open`,cheeks:!0,move:`float`},{id:`cute_068_batty`,en:`Batty`,about:`A little bat that only gets up at night, showing off one tiny fang.`,shape:`ball`,c:`#8a6ac0`,eyes:`sparkle`,eyeC:`#ffd23a`,mouth:`fang`,cheeks:!0,add:[[`wings`,{bat:!0,c:`#6a4aa0`,s:.8}],[`catears`,{c2:`#c8a8f0`}]],move:`float`},{id:`cute_069_peep`,en:`Peep`,about:`Just hatched, and it still does not want to climb out of its shell.`,shape:`ball`,c:`#ffe46a`,stand:`eggshell`,eyes:`dot`,mouth:`none`,cheeks:!0,add:[[`nose`,{c:`#ff9a2a`}]],move:`jiggle`},{id:`cute_070_woolly`,en:`Woolly`,about:`All curly wool; count it and you will fall asleep.`,shape:`cluster`,c:`#ffffff`,pat:`face`,c2:`#5a4a4a`,eyes:`white`,mouth:`tiny`,cheeks:!0,add:[[`horns`,{c:`#d8b888`,curl:-3.2,len:.3,f:.75}]],move:`bounce`},{id:`cute_071_candyjar`,en:`Candyjar`,about:`Keeps a sweet hidden in its tummy, and it always shares with friends.`,shape:`egg`,c:`#ffd0e8`,glass:.38,inner:`#fff0f6`,inside:`candy`,eyes:`sparkle`,eyeC:`#ff5aa8`,mouth:`smile`,cheeks:!0,move:`jiggle`},{id:`cute_072_moomoo`,en:`Moo-moo`,about:`A little black-and-white cow that ends every sentence with "moo".`,shape:`mound`,c:`#ffffff`,pat:`cow`,c2:`#3a3a3a`,eyes:`dot`,mouth:`none`,add:[[`horns`,{c:`#f0e0b0`,curl:-.6,len:.2,f:.62}],`snout`],move:`waddle`},{id:`cute_073_popcorn`,en:`Popcorn`,about:`The star of every cinema; whenever it gets nervous, pop, there is another kernel.`,shape:`cluster`,c:`#fff2c0`,c2:`#fff8e0`,stand:`cup`,standC:`#ff4a5a`,standC2:`#ffffff`,eyes:`happy`,mouth:`open`,move:`bounce`},{id:`cute_074_toasty_mallow`,en:`Toasty Mallow`,about:`Toasted just right over the campfire: golden on top, gooey inside.`,shape:`pudding`,c:`#ffffff`,pat:`top`,c2:`#e8a85a`,eyes:`dot`,mouth:`smile`,cheeks:!0,move:`ooze`},{id:`cute_075_teddy`,en:`Teddy`,about:`A squishy little bear that loves to be hugged to sleep.`,shape:`mound`,c:`#b8885a`,pat:`belly`,c2:`#f0d8b0`,eyes:`dot`,mouth:`smile`,add:[[`bearears`,{c2:`#f0d8b0`}],[`nose`,{c:`#4a3020`}]],move:`waddle`},{id:`cute_076_pearly`,en:`Pearly`,about:`A pearl slime sitting in its shell, the pearl inside shimmering.`,shape:`ball`,c:`#f4ecff`,glass:.35,inner:`#ffffff`,inside:[`gem`,{c:`#ffffff`}],stand:`eggshell`,standC:`#ffb8d0`,eyes:`happy`,mouth:`tiny`,cheeks:!0,move:`jiggle`},{id:`cute_077_impy`,en:`Impy`,about:`Says it is very naughty; the worst thing it has ever done is steal a pudding.`,shape:`dome`,c:`#ff6a6a`,eyes:`sparkle`,eyeC:`#ffd23a`,mouth:`fang`,cheeks:!0,add:[[`horns`,{c:`#8a1a2a`,curl:-.5,len:.22}],[`tail`,{c:`#e85a5a`}]],move:`bounce`},{id:`cute_078_mossy`,en:`Mossy`,about:`Napped in the forest so long that moss and little pink mushrooms grew on it.`,shape:`mound`,c:`#7ab84a`,eyes:`bead`,mouth:`smile`,cheeks:!0,add:[`moss`,[`toadstools`,{c:`#ff8ab0`}]],move:`sway`},{id:`cute_079_amethyst`,en:`Amethyst`,about:`Lives in a cave, sprouting amethysts that sparkle at night.`,shape:`egg`,c:`#c8b8ff`,glass:.42,inner:`#e8deff`,inside:[`gem`,{c:`#a88aff`}],eyes:`sparkle`,eyeC:`#8a5aff`,mouth:`tiny`,add:[[`crystals`,{c:[`#e8d8ff`,`#b89aff`],n:5}]],fx:`sparkles`,move:`hop`},{id:`cute_080_flapjack`,en:`Flapjack`,about:`A pancake drenched in maple syrup, with a pat of butter friend on top.`,shape:`puddle`,c:`#f0c070`,pat:`cap`,c2:`#a8602a`,n:5,eyes:`happy`,mouth:`open`,add:[[`mini`,{c:`#fff4a0`}]],move:`jiggle`},{id:`cute_081_hammy`,en:`Hammy`,about:`Cheeks stuffed with sunflower seeds; its front teeth can nibble anything.`,shape:`mochi`,c:`#f0c890`,pat:`belly`,c2:`#fff4e0`,eyes:`dot`,mouth:`buck`,cheeks:`#ffa8a8`,add:[[`bearears`,{c2:`#ffc8b8`}]],move:`bounce`},{id:`cute_082_dotty`,en:`Dotty`,about:`A red ladybird with black spots; whoever it lands on gets good luck.`,shape:`dome`,c:`#e83a3a`,pat:`face`,c2:`#2a2a2a`,eyes:`white`,mouth:`smile`,add:[[`dots`,{c:`#1e1e1e`,r:.07,n:7,yMin:-.1}],[`antenna`,{n:2,c:`#1e1e1e`}]],move:`waddle`},{id:`cute_083_dango`,en:`Dango`,about:`Three dumplings stacked up: pink, white and green from bottom to top.`,shape:`stack3`,c:`#a8e08a`,pat:`grad`,c2:`#ffb8c8`,eyes:`dot`,mouth:`cat`,cheeks:!0,move:`jiggle`},{id:`cute_084_captain`,en:`Captain Wobble`,about:`A little pirate with an eyepatch; both eyes are fine, it just thinks it looks cool.`,shape:`mound`,c:`#5ac8c8`,eyes:`dot`,mouth:`smirk`,add:[`eyepatch`,[`tophat`,{c:`#2a2a35`,band:`#ffffff`}]],move:`waddle`},{id:`cute_085_zorp`,en:`Zorp`,about:`Came to Earth by flying saucer for a holiday; its three eyes find everything new.`,shape:`dome`,c:`#9aff8a`,eyes:`sparkle`,eyeC:`#ff5aff`,eyeLay:`tri`,mouth:`o`,add:[[`antenna`,{n:2,c:`#ff5aff`,glow:!0}]],move:`float`},{id:`cute_086_rosy`,en:`Rosy`,about:`A shy rose slime that blushes all over when complimented.`,shape:`lean`,c:`#ff7a9a`,pat:`grad`,c2:`#ff4a7a`,eyes:`closed`,mouth:`tiny`,cheeks:`#ff3a6a`,add:[[`flower`,{c:`#e8204a`,side:1,s:1.3}]],move:`sway`},{id:`cute_087_icecube`,en:`Cubey`,about:`An ice cube that escaped the freezer; it keeps shivering but refuses to go back.`,shape:`cube`,c:`#d8f4ff`,glass:.35,inner:`#f0faff`,inside:`bubbles`,eyes:`dot`,mouth:`o`,cheeks:!0,shine:`star`,move:`shiver`},{id:`cute_088_lucky`,en:`Lucky Cat`,about:`A beckoning cat jelly waving for good fortune; the bow is its lucky charm.`,shape:`ball`,c:`#ffffff`,eyes:`happy`,mouth:`cat`,cheeks:!0,add:[[`catears`,{c2:`#ff9ab0`}],`arms`,`whiskers`,[`bow`,{c:`#e8203a`,side:-1}]],move:`sway`},{id:`cute_089_puffy`,en:`Puffy`,about:`Puffs itself into a ball when nervous; spiky, but it does not hurt at all.`,shape:`ball`,c:`#ffe48a`,pat:`belly`,c2:`#fff8e0`,eyes:`white`,mouth:`o`,add:[[`spikes`,{n:14,yMin:-.5,c:`#f0c050`,round:!0,len:.1,w:.04}]],move:`float`},{id:`cute_090_rockstar`,en:`Rockstar`,about:`Sings rock in sunglasses; happy even when the only audience is a few snails.`,shape:`mound`,c:`#ff4aa8`,pat:`stripes`,c2:`#ff9ad8`,n:2,eyes:`dot`,mouth:`open`,add:[[`glasses`,{c:`#1e1e28`,tint:`#2a2a3a`}]],fx:`notes`,move:`bounce`},{id:`cute_091_cloverpuff`,en:`Clover Puff`,about:`Grows a five-leaf clover on its head, even luckier than a four-leaf one.`,shape:`mochi`,c:`#8ad86a`,pat:`grad`,c2:`#b8f08a`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[`strawberry`],move:`hop`},{id:`cute_092_hooty`,en:`Hooty`,about:`Its eyes are wide open all night, and it dozes all day.`,shape:`egg`,c:`#a8885a`,pat:`belly`,c2:`#f0e0c0`,eyes:`white`,eyeR:1.4,mouth:`none`,add:[[`nose`,{c:`#ffa03a`}],[`catears`,{c:`#8a6a4a`,c2:`#c8a878`}],[`wings`,{c:`#8a6a4a`,s:.65}]],move:`sway`},{id:`cute_093_bluey`,en:`Bluey`,about:`A little whale that misses the sea and spouts water when it is happy.`,shape:`bean`,c:`#5a8aff`,pat:`belly`,c2:`#e8f0ff`,eyes:`dot`,mouth:`wide`,add:[[`tail`,{c:`#4a7aef`}]],fx:`bubbles`,move:`slither`},{id:`cute_094_bloom`,en:`Bloom`,about:`Wears a crown of little flowers, and blossoms open wherever it walks.`,shape:`pear`,c:`#ff9ad0`,eyes:`happy`,mouth:`tiny`,cheeks:!0,add:[`flowercrown`],move:`sway`},{id:`cute_095_tofu`,en:`Tofu`,about:`Silky tofu that wobbles whenever its plate is jostled.`,shape:`cube`,c:`#fffaf0`,stand:`plate`,standC2:`#5a8a5a`,eyes:`bead`,mouth:`tiny`,cheeks:!0,move:`jiggle`},{id:`cute_096_sparky`,en:`Sparky`,about:`A slime with little flames on its head; everyone wants to sit next to it in winter.`,shape:`dome`,c:`#ff8a3a`,pat:`grad`,c2:`#ffd23a`,eyes:`sparkle`,eyeC:`#ff3a2a`,mouth:`open`,cheeks:!0,fx:`flames`,move:`bounce`},{id:`cute_097_snowcone`,en:`Snowcone`,about:`Shaved ice with strawberry syrup; eat it too fast and you get brain freeze.`,shape:`scoop`,c:`#e0f0ff`,pat:`cap`,c2:`#ff6a9a`,n:8,stand:`cup`,standC:`#ffffff`,standC2:`#5ac8fa`,fy:.72,eyes:`dot`,mouth:`cat`,cheeks:!0,move:`jiggle`},{id:`cute_098_picasso`,en:`Picasso`,about:`A little painter in a beret, splattered all over with paint.`,shape:`mound`,c:`#ffe8d0`,eyes:`dot`,mouth:`smile`,cheeks:!0,add:[`beret`,[`dots`,{c:`#5ab0ff`,r:.07,n:4}],[`heartspots`,{c:`#ffd23a`,n:3}]],move:`waddle`},{id:`cute_099_bubbaby`,en:`Bubbaby`,about:`A newborn slime in a knitted cap that wants to put everything in its mouth.`,shape:`ball`,c:`#ffe0e8`,eyes:`bead`,mouth:`o`,cheeks:!0,add:[[`beanie`,{c:`#a8d8ff`,c2:`#ffffff`}]],move:`waddle`},{id:`cute_100_jellyking`,en:`Jelly King`,about:`King of all the cute slimes, keeping the kingdom's jewel in its belly.`,shape:`mound`,size:1.45,c:`#5ad0ff`,glass:.5,inner:`#bff0ff`,inside:[`gem`,{c:`#ff5aa8`}],eyes:`sparkle`,eyeC:`#3a6aff`,mouth:`wide`,cheeks:!0,add:[[`crown`,{s:1.1}]],fx:`sparkles`,move:`bighop`}],xf=[{id:`spooky_001`,en:`Bogsworth`,about:`Napped in a bog for a hundred years. It says the mud is great for its skin.`,shape:`lumpy`,c:`#7a9a3a`,pat:`rot`,c2:`#55682a`,c3:`#a08a3a`,eyes:`glow`,eyeC:`#f4ff4a`,mouth:`maw`,add:[`drips`,`puddle`],fx:`flies`,move:`lurch`},{id:`spooky_002`,en:`Gazer`,about:`It has only one eye, so it never blinks first in a staring contest.`,shape:`dome`,c:`#5a3a7a`,eyes:`white`,eyeLay:`cyclops`,mouth:`grin`,add:[[`tentacles`,{n:5}]],move:`twitch`},{id:`spooky_003`,en:`Skully`,about:`Ate a toy skull from the Halloween box and now it rattles when it laughs.`,shape:`mound`,c:`#5ad08a`,glass:.36,inner:`#9fe0b8`,inside:`skull`,eyes:`none`,mouth:`none`,shine:`streak`,add:[`puddle`],fx:`wisps`,move:`ooze`},{id:`spooky_004`,en:`Patchwork`,about:`Two slimes stitched into one. The halves take turns choosing dinner.`,shape:`cube`,c:`#9aa08a`,pat:`half`,c2:`#b8949e`,eyes:`button`,eyeLay:`uneven`,mouth:`sewn`,add:[`stitches`,`bandage`],move:`twitch`},{id:`spooky_005`,en:`Peekaboo`,about:`So many eyes that hide and seek is no fun at all.`,shape:`mound`,c:`#3a1a3a`,eyes:`white`,eyeLay:`many`,eyeN:9,mouth:`none`,fx:`gloom`,move:`pulse`},{id:`spooky_006`,en:`Wailer`,about:`Floats down the hallway at midnight, practising for the school choir.`,shape:`ghost`,c:`#d8f0ff`,glass:.65,inner:`#ffffff`,eyes:`void`,mouth:`scream`,add:[[`aura`,{c:`#8af0ff`}],[`chains`,{y:.3,ball:!0}]],fx:`wisps`,move:`float`},{id:`spooky_007`,en:`Thornback`,about:`Spiky on top and squishy underneath. It loves a tummy rub.`,shape:`slug`,c:`#4a2a2a`,pat:`sole`,c2:`#7a4a4a`,eyes:`slit`,eyeC:`#ff4a3a`,mouth:`fang`,add:[[`spikes`,{yMin:.35,c:`#efe4cc`,n:9}]],move:`slither`},{id:`spooky_008`,en:`Grabber`,about:`Its hands reach out of the puddle to give everyone a high five.`,shape:`melt`,c:`#5a6a5a`,eyes:`glow`,eyeC:`#ff3a3a`,eyeTilt:.35,mouth:`grin`,add:[[`hands`,{n:3}],`drips`],move:`ooze`},{id:`spooky_009`,en:`Sporeling`,about:`Toadstools grow all over it. Every sneeze is a puff of green.`,shape:`mound`,c:`#6a5a4a`,pat:`spots`,c2:`#8a6a8a`,eyes:`glow`,eyeC:`#9aff5a`,lid:`sleepy`,mouth:`zigzag`,add:[`toadstools`,`warts`],fx:[`smoke`,{c:`#8aa86a`}],move:`lurch`},{id:`spooky_010`,en:`Wormy`,about:`Its worm friends pop their heads out to say hello.`,shape:`egg`,c:`#a8786a`,pat:`rot`,c2:`#8a5a4a`,c3:`#6a4a3a`,eyes:`socket`,mouth:`wide`,add:[[`worms`,{n:5}]],fx:`flies`,move:`pulse`},{id:`spooky_011`,en:`Chef Grumble`,about:`Wears a tall hat and grumbles at the soup. The soup is always yummy.`,shape:`cube`,c:`#b8a0a0`,eyes:`wide`,mouth:`grimace`,add:[`chef`,`mustache`],move:`lurch`},{id:`spooky_012`,en:`Lampwick`,about:`A pumpkin slime with a candle on top. It is scared of the dark.`,shape:`bell`,c:`#ff8a3a`,pat:`melon`,c2:`#e86a2a`,n:7,eyes:`glow`,eyeC:`#ffe14a`,eyeTilt:.3,mouth:`grin`,mouthC:`#ffcf4a`,add:[`candle`],fx:`embers`,move:`sway`},{id:`spooky_013`,en:`Spindle`,about:`Eight skinny legs and eight tiny tap shoes. The ceiling is its stage.`,shape:`ball`,c:`#2a2030`,pat:`band`,c2:`#c8203a`,eyes:`glow`,eyeC:`#ff3a3a`,eyeLay:`four`,mouth:`fang`,add:[`legs`],move:`twitch`},{id:`spooky_014`,en:`Gobbler`,about:`Nearly all mouth. It once ate a whole birthday cake, box and all.`,shape:`mound`,c:`#8a2a3a`,eyes:`glow`,eyeC:`#ffd23a`,eyeR:.6,fy:.78,mouth:`maw`,mouthW:1.4,mouthY:.04,add:[`tongue`,`drips`],move:`pulse`},{id:`spooky_015`,en:`Wrapjelly`,about:`Wrapped itself in bandages for a joke and has been stuck ever since.`,shape:`dome`,c:`#b8a888`,pat:`wrap`,c2:`#efe6d0`,eyes:`glow`,eyeC:`#ffd23a`,eyeR:.7,mouth:`none`,add:[`bandage`],fx:`flies`,move:`lurch`},{id:`spooky_016`,en:`Abyssal`,about:`Came up from the deep sea to find out what sunshine is.`,shape:`puddle`,c:`#2a4a6a`,pat:`spots`,c2:`#4a7aa0`,eyes:`slit`,eyeC:`#ffe14a`,mouth:`grin`,add:[[`tentacles`,{n:6,up:!0,len:.75}]],move:`ooze`},{id:`spooky_017`,en:`Hollowshell`,about:`One shy eye peeps out of the egg. It will hatch when it feels ready.`,shape:`egg`,c:`#2a2a3a`,stand:`eggshell`,standC:`#d8d0bc`,eyes:`socket`,eyeLay:`cyclops`,eyeC:`#ff3a2a`,mouth:`none`,add:[[`eggtop`,{c:`#d8d0bc`}]],fx:`gloom`,move:`twitch`},{id:`spooky_018`,en:`Nosfera`,about:`Only comes out at night. Its favourite drink is tomato juice.`,shape:`dome`,c:`#6a3a8a`,pat:`top`,c2:`#2a1a4a`,eyes:`glow`,eyeC:`#ff2a3a`,eyeTilt:.35,mouth:`vamp`,add:[[`wings`,{bat:!0}]],fx:`bats`,move:`float`},{id:`spooky_019`,en:`Bonepile`,about:`Digs up dinosaur bones and keeps the best ones in its tummy.`,shape:`lumpy`,c:`#a8b0a0`,glass:.45,inner:`#c8d0c0`,inside:`ribs`,eyes:`socket`,eyeC:`#ffd23a`,mouth:`jaw`,add:[[`bones`,{n:3}]],move:`crawl`},{id:`spooky_020`,en:`Peeper`,about:`Four eyes on stalks look four ways at once. It never misses a bus.`,shape:`mound`,c:`#6a8a2a`,pat:`spots`,c2:`#4a6a1a`,eyes:`white`,eyeLay:`stalks`,eyeN:4,mouth:`grimace`,move:`twitch`},{id:`spooky_021`,en:`Seaweed Sam`,about:`Lived at the bottom of a well and still drips all over the carpet.`,shape:`mound`,c:`#2a5a5a`,glass:.5,inner:`#4a8a80`,inside:`fish`,eyes:`wide`,eyeLay:`uneven`,mouth:`drool`,add:[[`moss`,{c:`#3a6a2a`}],`drips`],fx:`bubbles`,move:`ooze`},{id:`spooky_022`,en:`Sparkbolt`,about:`Four little aerials on its head pick up every radio station at once.`,shape:`dome`,c:`#8a7a9a`,pat:`top`,c2:`#6a5a8a`,eyes:`slit`,eyeC:`#9aff5a`,mouth:`stitch`,add:[[`antenna`,{n:2}],`goggles`],move:`twitch`},{id:`spooky_023`,en:`Snapjaw`,about:`Little mouths all over, and every one of them is telling a joke.`,shape:`mound`,c:`#3a5a2a`,pat:`sole`,c2:`#2a3a1a`,eyes:`glow`,eyeC:`#ff9a2a`,eyeTilt:.4,mouth:`grin`,add:[[`mouths`,{n:4}]],move:`pulse`},{id:`spooky_024`,en:`Buttons`,about:`A rag doll slime with odd buttons. It collects the ones you lose.`,shape:`twin`,c:`#d4b88c`,eyes:`button`,eyeC:`#c83a3a`,mouth:`zigzag`,add:[`bow`,[`stitches`,{c:`#7a3a2a`}]],move:`sway`},{id:`spooky_025`,en:`Thumper`,about:`You can see its heart beating. It goes fast when it sees a friend.`,shape:`bell`,c:`#8a5ac8`,glass:.45,inner:`#3a1a6a`,inside:[`heart`,{c:`#ff6aa8`}],eyes:`glow`,eyeC:`#ffd23a`,mouth:`none`,add:[[`aura`,{c:`#ff8ad0`,op:.18}]],move:`pulse`},{id:`spooky_026`,en:`Longshadow`,about:`Stands very still under the street lamp and thinks nobody can see it.`,shape:`stack3`,c:`#1a1a24`,eyes:`void`,mouth:`none`,fx:`mist`,move:`sway`},{id:`spooky_027`,en:`Buzzbox`,about:`Full of holes, and a tiny fly hums a tune in each one.`,shape:`lumpy`,c:`#c8a03a`,pat:`spots`,c2:`#3a2a10`,n:16,eyes:`glow`,eyeC:`#ff3a2a`,eyeLay:`tri`,mouth:`none`,fx:`flies`,move:`twitch`},{id:`spooky_028`,en:`Magmaw`,about:`Crawled out of a volcano. Great for toasting marshmallows.`,shape:`melt`,c:`#3a2a2a`,eyes:`glow`,eyeC:`#ff8a1a`,eyeTilt:.35,mouth:`grin`,mouthC:`#7a1a0a`,add:[[`glowcracks`,{n:4}]],fx:`flames`,move:`ooze`},{id:`spooky_029`,en:`Frostbite`,about:`Slept in a glacier for ages and woke up covered in ice crystals.`,shape:`dome`,c:`#9ac8e8`,pat:`grad`,c2:`#5a8ab8`,eyes:`glow`,eyeC:`#bff8ff`,mouth:`jaw`,add:[[`crystals`,{c:[`#dff4ff`,`#9fe0ff`]}]],fx:`snow`,move:`shiver`},{id:`spooky_030`,en:`Candlehorn`,about:`Its spells are really shopping lists read in a spooky voice.`,shape:`egg`,c:`#3a1a4a`,pat:`top`,c2:`#2a0a3a`,eyes:`glow`,eyeC:`#ffe14a`,eyeR:.7,lid:`angry`,lidC:`#2a0a3a`,mouth:`none`,add:[[`horns`,{c:`#d8c8a8`,curl:-.9,f:.8,len:.5}],`candles`],fx:[`smoke`,{c:`#7a5a9a`}],move:`sway`},{id:`spooky_031`,en:`Eyeball`,about:`One great big eye that rolls everywhere. It gets a bit dizzy.`,shape:`ball`,c:`#efe8d8`,pat:`sole`,c2:`#8ad0c8`,eyes:`white`,eyeC:`#2a6a9a`,eyeLay:`cyclops`,eyeR:1.4,mouth:`none`,move:`roll`},{id:`spooky_032`,en:`Slurpling`,about:`Waits in the mud with its round mouth open, hoping for a milkshake.`,shape:`slug`,c:`#3a2a3a`,pat:`stripes`,c2:`#6a3a5a`,n:4,eyes:`glow`,eyeC:`#ff5a3a`,eyeR:.55,mouth:`maw`,mouthW:.85,add:[`drips`],move:`slither`},{id:`spooky_033`,en:`Bumpy`,about:`Falls over a lot, laughs, sticks on a plaster and gets up again.`,shape:`mound`,c:`#7a5a9a`,pat:`rot`,c2:`#5a3a6a`,c3:`#a0a04a`,eyes:`white`,eyeR:.8,lid:`sad`,mouth:`frown`,add:[`bandaid`,`bandage`],move:`lurch`},{id:`spooky_034`,en:`Vinecreep`,about:`Vines grow out of it. It is very good at skipping ropes.`,shape:`mound`,c:`#5a7a3a`,pat:`spots`,c2:`#3a5a2a`,eyes:`slit`,eyeC:`#ffe14a`,mouth:`snaggle`,add:[[`tentacles`,{n:5,up:!0,c:`#3a6a2a`,r:.06}],`moss`],move:`crawl`},{id:`spooky_035`,en:`Dolly Crack`,about:`An old doll from the attic. All it wants is a tea party.`,shape:`egg`,c:`#f4e8e0`,eyes:`void`,eyeR:1.2,mouth:`stitch`,cheeks:`#e88a8a`,add:[[`glowcracks`,{c:`#3a2a2a`,n:2}]],move:`twitch`},{id:`spooky_036`,en:`Clanker`,about:`Drags a big iron ball around. It thinks the ball is a pet.`,shape:`cube`,c:`#4a4a5a`,eyes:`glow`,eyeC:`#ff3a3a`,lid:`angry`,mouth:`grimace`,add:[[`chains`,{y:.5,ball:!0}]],move:`lurch`},{id:`spooky_037`,en:`Mire Maw`,about:`Looks like a puddle, but it is really a very wide yawn.`,shape:`puddle`,c:`#4a5a3a`,eyes:`slit`,eyeC:`#d8ff4a`,eyeLay:`stalks`,eyeN:2,mouth:`maw`,mouthW:1.4,fx:`mist`,move:`ooze`},{id:`spooky_038`,en:`Umbra`,about:`Lives where it is dark. All you can see is its cheeky grin.`,shape:`ghost`,c:`#1a1428`,eyes:`glow`,eyeC:`#bfe8ff`,eyeTilt:.4,mouth:`grin`,add:[[`aura`,{c:`#8a5aff`,op:.2}]],fx:`gloom`,move:`float`},{id:`spooky_039`,en:`Stinkpop`,about:`Smells like old socks and burps green bubbles. It is very proud.`,shape:`mound`,c:`#7aff3a`,glass:.5,inner:`#3aa82a`,inside:[`bubbles`,{c:`#e8ff8a`}],eyes:`swirl`,mouth:`drool`,add:[`drips`,[`puddle`,{c:`#5ad02a`}]],fx:[`smoke`,{c:`#9adf5a`}],move:`ooze`},{id:`spooky_040`,en:`Spikeball`,about:`Curls up and rolls at you. It only wants to play skittles.`,shape:`ball`,c:`#5a2a3a`,eyes:`slit`,eyeC:`#ff4a3a`,mouth:`fang`,add:[[`spikes`,{n:16,yMin:-.6,c:`#efe4cc`}]],move:`roll`},{id:`spooky_041`,en:`Plughole`,about:`One big eye and one small eye. It lives down the bath plug.`,shape:`puddle`,c:`#5a5a3a`,pat:`rot`,c2:`#4a4a2a`,c3:`#7a6a3a`,eyes:`googly`,eyeLay:`uneven`,mouth:`grimace`,add:[`warts`],move:`ooze`},{id:`spooky_042`,en:`Strawman`,about:`Took the scarecrow’s job. Now the crows come over for snacks.`,shape:`egg`,c:`#c8a85a`,pat:`sole`,c2:`#8a6a3a`,eyes:`glow`,eyeC:`#ff9a2a`,mouth:`stitch`,add:[[`strawhat`,{c:`#a8884a`,band:`#5a3a2a`}]],fx:[`leaves`,{c:`#a8783a`}],move:`sway`},{id:`spooky_043`,en:`Grinner`,about:`The circus slime. It has never been able to stop smiling.`,shape:`dome`,c:`#f4f0f0`,eyes:`void`,mouth:`grin`,mouthC:`#a81a2a`,mouthW:1.2,cheeks:`#e84a5a`,add:[[`party`,{c:`#c81a3a`,c2:`#2a2a2a`}]],move:`twitch`},{id:`spooky_044`,en:`Tuskjaw`,about:`Charges at everything, then says sorry to it.`,shape:`lumpy`,c:`#6a4a3a`,pat:`sole`,c2:`#4a3020`,eyes:`slit`,eyeC:`#ffd23a`,lid:`angry`,mouth:`vamp`,add:[[`horns`,{c:`#f4ead0`,curl:-1.8,f:.7,len:.42,w:1.2}]],move:`lurch`},{id:`spooky_045`,en:`Cocoon`,about:`All wrapped up with lots of eyes peeping out. Is it a moth? It won’t say.`,shape:`egg`,c:`#d8d0b8`,pat:`wrap`,c2:`#b8b098`,n:4,eyes:`glow`,eyeC:`#ffb03a`,eyeLay:`many`,eyeN:6,mouth:`none`,add:[[`legs`,{n:4,len:.5}]],move:`pulse`},{id:`spooky_046`,en:`Siren`,about:`Sings so badly that ships turn around and sail home.`,shape:`bell`,c:`#3a8a8a`,glass:.45,inner:`#1a4a5a`,inside:`bubbles`,eyes:`slit`,eyeC:`#9aff8a`,eyeTilt:.3,mouth:`smirk`,add:[[`tentacles`,{n:4,back:!0,c:`#2a6a6a`}]],move:`float`},{id:`spooky_047`,en:`Apple Core`,about:`An old apple from the orchard. Two worms rent the top floor.`,shape:`ball`,c:`#8a2a2a`,pat:`rot`,c2:`#5a3a1a`,c3:`#9a8a3a`,eyes:`socket`,eyeC:`#ffd23a`,mouth:`snaggle`,add:[`stem`,[`worms`,{n:2}]],fx:`flies`,move:`sway`},{id:`spooky_048`,en:`Nightwatch`,about:`Walks around with its lantern, checking that everyone is asleep.`,shape:`mound`,c:`#6a6a7a`,pat:`grad`,c2:`#4a4a5a`,eyes:`glow`,eyeC:`#7aff9a`,lid:`sleepy`,lidC:`#5a5a6a`,mouth:`frown`,add:[`nightcap`,[`lantern`,{c:`#9aff8a`}]],fx:`mist`,move:`lurch`},{id:`spooky_049`,en:`Shrieker`,about:`Screams at spiders, thunder, toast and Tuesdays.`,shape:`dome`,c:`#d8d8e8`,eyes:`void`,eyeLay:`close`,mouth:`scream`,mouthW:1.5,add:[[`aura`,{c:`#e8e8ff`,op:.2}]],move:`shiver`},{id:`spooky_050`,en:`Knucklebones`,about:`Bony fingers reach out of the puddle to tickle your ankles.`,shape:`puddle`,c:`#3a2a3a`,eyes:`glow`,eyeC:`#ff4a3a`,eyeR:.8,mouth:`none`,add:[[`hands`,{n:4,c:`#e8dcc0`,len:.45}],[`puddle`,{c:`#1a1220`}]],move:`ooze`},{id:`spooky_051`,en:`Wriggle King`,about:`Wears a rusty crown. Everyone in its kingdom is a worm.`,shape:`lumpy`,c:`#d8d0a8`,pat:`rot`,c2:`#b8a878`,c3:`#8a7a4a`,eyes:`socket`,eyeC:`#ff3a2a`,mouth:`jaw`,add:[[`worms`,{n:7,c:`#f0e8d0`}],[`crown`,{c:`#8a7a3a`}]],move:`pulse`},{id:`spooky_052`,en:`Tarpit`,about:`Shiny and black and very sticky. It has lost a lot of shoes.`,shape:`melt`,c:`#18161c`,eyes:`glow`,eyeC:`#ffffff`,eyeLay:`many`,eyeN:6,mouth:`none`,shine:`streak`,fx:`gloom`,move:`ooze`},{id:`spooky_053`,en:`Bullseye`,about:`Spins its propeller and follows you home like a puppy.`,shape:`egg`,c:`#8aa07a`,pat:`spots`,c2:`#6a805a`,eyes:`googly`,mouth:`zigzag`,add:[`propeller`],move:`lurch`},{id:`spooky_054`,en:`Antlermask`,about:`Wears a mask and branches for horns so the deer will invite it over.`,shape:`dome`,c:`#2a2a30`,eyes:`socket`,eyeC:`#ffffff`,mouth:`none`,add:[`mask`,[`horns`,{c:`#d8ccb0`,curl:1.2,len:.55,f:.6}]],fx:`mist`,move:`sway`},{id:`spooky_055`,en:`Duskmoth`,about:`Flies around lamps at bedtime. Its wing dust makes you yawn.`,shape:`egg`,c:`#8a7a6a`,pat:`stripes`,c2:`#6a5a4a`,n:3,eyes:`glow`,eyeC:`#e8f0ff`,eyeLay:`many`,eyeN:5,mouth:`none`,add:[[`wings`,{c:`#b8a888`,s:1.2}],[`antenna`,{n:2,c:`#d8c8a8`}]],fx:`gloom`,move:`float`},{id:`spooky_056`,en:`Masked`,about:`Nobody knows who is under the mask. It might be your teacher.`,shape:`mound`,c:`#1e1e26`,eyes:`void`,eyeC:`#ff3a3a`,mouth:`smile`,add:[`mask`],fx:`mist`,move:`twitch`},{id:`spooky_057`,en:`Devourer`,about:`Always hungry and always looking for the next sandwich.`,shape:`mound`,size:1.25,c:`#5a2a4a`,eyes:`glow`,eyeC:`#ffe14a`,eyeR:.6,fy:.75,mouth:`maw`,mouthW:1.3,add:[[`eyeballs`,{n:7}]],move:`lurch`},{id:`spooky_058`,en:`Iceblock`,about:`There is a toy skull in the ice, and it seems to wink at you.`,shape:`cube`,c:`#8ac8e8`,glass:.35,inner:`#3a6a8a`,inside:[`skull`,{glow:`#9af0ff`}],eyes:`none`,mouth:`none`,shine:`streak`,add:[[`crystals`,{c:`#dff4ff`,n:5}]],fx:`snow`,move:`shiver`},{id:`spooky_059`,en:`Triclops`,about:`Its third eye is for reading comics under the desk.`,shape:`dome`,c:`#6a2a5a`,eyes:`white`,eyeC:`#a81a2a`,eyeLay:`tri`,mouth:`grin`,move:`twitch`},{id:`spooky_060`,en:`Tickler`,about:`Its thin feelers creep closer and closer, and then they tickle.`,shape:`puddle`,c:`#5a3a6a`,pat:`veins`,c2:`#8a4a9a`,eyes:`glow`,eyeC:`#9aff5a`,mouth:`none`,add:[[`tentacles`,{n:8,up:!0,r:.045,len:.6}]],move:`ooze`},{id:`spooky_061`,en:`Old Crow`,about:`A grumpy bird slime that caws at anyone who drops their chips.`,shape:`egg`,c:`#26262c`,eyes:`glow`,eyeC:`#ff3a2a`,eyeTilt:.35,mouth:`none`,add:[[`nose`,{c:`#4a4a52`}],[`wings`,{c:`#1e1e24`,s:1.1}]],fx:`flies`,move:`float`},{id:`spooky_062`,en:`Toothjar`,about:`Helps the tooth fairy. It has quite a collection by now.`,shape:`mound`,c:`#c8b8a8`,glass:.4,inner:`#7a5a5a`,inside:`teeth`,eyes:`wide`,mouth:`snaggle`,move:`twitch`},{id:`spooky_063`,en:`Hexed`,about:`A spell went wrong and now it gets dizzy whenever it sees purple.`,shape:`dome`,c:`#4a2a6a`,eyes:`swirl`,eyeC:`#d05aff`,mouth:`smirk`,add:[[`glowcracks`,{c:`#d05aff`,n:3}]],fx:[`wisps`,{c:`#d8a0ff`}],move:`sway`},{id:`spooky_064`,en:`Centislug`,about:`So many feet. Putting on its shoes takes all morning.`,shape:`slug`,c:`#c8a86a`,pat:`stripes`,c2:`#8a6a3a`,n:6,eyes:`glow`,eyeC:`#ff5a2a`,eyeLay:`four`,mouth:`grin`,add:[[`legs`,{n:8,len:.42}]],move:`slither`},{id:`spooky_065`,en:`Hollow King`,about:`A forgotten king. The crown is still here but the face popped out.`,shape:`dome`,c:`#34343c`,eyes:`void`,mouth:`none`,add:[[`crown`,{c:`#b89a3a`,s:1.1}],[`aura`,{c:`#c8b86a`,op:.15}]],fx:`gloom`,move:`sway`},{id:`spooky_066`,en:`Bonehound`,about:`Guards its bones all day. Throw one and it forgets to guard.`,shape:`mochi`,c:`#7a6a5a`,pat:`sole`,c2:`#5a4a3a`,eyes:`glow`,eyeC:`#ffd23a`,lid:`angry`,mouth:`vamp`,add:[[`dogears`,{c:`#4a3a2a`}],[`bones`,{n:2}]],move:`lurch`},{id:`spooky_067`,en:`Stinger`,about:`Glows pink at night. Its touch feels like popping candy.`,shape:`bell`,c:`#5a1a4a`,glass:.5,inner:`#2a0a2a`,inside:[`core`,{c:`#ff5ac8`}],eyes:`glow`,eyeC:`#ff8ad8`,mouth:`none`,add:[[`tentacles`,{n:6,down:!0,len:.32,r:.035,c:`#8a2a7a`}],[`aura`,{c:`#ff5ac8`,op:.16}]],move:`float`},{id:`spooky_068`,en:`Mouldy`,about:`Left at the back of the fridge so long that it grew a garden.`,shape:`cube`,c:`#a8b87a`,pat:`rot`,c2:`#6a8a4a`,c3:`#e8e0c8`,eyes:`wide`,eyeLay:`uneven`,mouth:`frown`,add:[`moss`,[`toadstools`,{c:`#8a8a7a`}]],move:`twitch`},{id:`spooky_069`,en:`Gargoyle`,about:`A roof statue by day. At night it flies off to get pizza.`,shape:`cube`,c:`#7a7a82`,pat:`rot`,c2:`#6a6a72`,c3:`#8a8a90`,eyes:`glow`,eyeC:`#ff3a2a`,lid:`angry`,lidC:`#6a6a72`,mouth:`fang`,add:[[`horns`,{c:`#5a5a62`,curl:-.8}],[`wings`,{bat:!0,c:`#5a5a62`}]],move:`lurch`},{id:`spooky_070`,en:`Lurker`,about:`Lives under the bed and looks after your lost socks.`,shape:`puddle`,c:`#16201a`,eyes:`glow`,eyeC:`#ffd23a`,eyeR:1.4,lid:`angry`,lidC:`#16201a`,mouth:`none`,shine:`none`,fx:`mist`,move:`ooze`},{id:`spooky_071`,en:`Rattlechain`,about:`Rattles its chains to sound scary, then giggles and spoils it.`,shape:`ghost`,c:`#5a6a7a`,glass:.55,inner:`#2a3a4a`,eyes:`glow`,eyeC:`#7af0ff`,lid:`angry`,lidC:`#4a5a6a`,mouth:`jaw`,add:[[`chains`,{y:.4}]],fx:`gloom`,move:`float`},{id:`spooky_072`,en:`Mawshroom`,about:`Looks like a big mushroom until it asks you for a biscuit.`,shape:`mound`,c:`#e8dcc0`,eyes:`glow`,eyeC:`#ff3a2a`,eyeR:.7,mouth:`maw`,add:[[`mushroom`,{c:`#6a1a2a`,s:2.4}]],move:`pulse`},{id:`spooky_073`,en:`Rusty`,about:`An old robot slime from the factory. Its knees squeak.`,shape:`cube`,c:`#8a5a3a`,pat:`rot`,c2:`#6a3a2a`,c3:`#b8844a`,eyes:`glow`,eyeC:`#ff9a2a`,mouth:`grimace`,add:[[`antenna`,{n:2}]],fx:`smoke`,move:`lurch`},{id:`spooky_074`,en:`Spawn`,about:`A clump of frog eggs. All of them are watching the same cartoon.`,shape:`cluster`,c:`#8aa86a`,c2:`#a8c88a`,glass:.55,eyes:`glow`,eyeC:`#ffe14a`,eyeLay:`many`,eyeN:7,eyeR:.8,mouth:`none`,move:`pulse`},{id:`spooky_075`,en:`Longtongue`,about:`Its tongue is too long to fit in, so it licks two ice creams at once.`,shape:`dome`,c:`#6a8a9a`,eyes:`white`,eyeC:`#2a2a2a`,lid:`sleepy`,mouth:`open`,add:[[`tongue`,{len:.55}]],move:`sway`},{id:`spooky_076`,en:`Mudman`,about:`Makes the best mud pies in the swamp and throws the rest.`,shape:`lumpy`,c:`#6a4a2a`,pat:`rot`,c2:`#5a3a1a`,c3:`#7a5a3a`,eyes:`socket`,eyeC:`#ffd23a`,mouth:`zigzag`,add:[`drips`,[`hands`,{n:2}]],move:`lurch`},{id:`spooky_077`,en:`Angler Jelly`,about:`Hangs a little lamp over its head so it can read in the deep sea.`,shape:`slug`,c:`#1a2a3a`,pat:`spots`,c2:`#2a4a5a`,eyes:`glow`,eyeC:`#ffffff`,eyeR:.6,fy:.78,mouth:`maw`,mouthW:1.25,add:[[`antenna`,{c:`#9affff`,glow:!0}]],fx:`bubbles`,move:`slither`},{id:`spooky_078`,en:`Furnace`,about:`A fire glows in its tummy. Its toast is always ready.`,shape:`cube`,c:`#4a2a1a`,glass:.5,inner:`#1a0a05`,inside:[`core`,{c:`#ff8a2a`}],eyes:`glow`,eyeC:`#ffb84a`,lid:`angry`,lidC:`#3a1a10`,mouth:`grimace`,fx:`embers`,move:`pulse`},{id:`spooky_079`,en:`Swamp Hag`,about:`Stirs a big pot in the swamp. It is only pea soup.`,shape:`pear`,c:`#5a7a4a`,eyes:`glow`,eyeC:`#9aff3a`,lid:`angry`,mouth:`snaggle`,add:[[`witch`,{c:`#2a2a2a`,band:`#6a3a6a`}],`warts`],fx:[`smoke`,{c:`#7aa85a`}],move:`sway`},{id:`spooky_080`,en:`Nightmare`,about:`Bounces on beds at night. It is really looking for a cuddle.`,shape:`ball`,c:`#2a1a3a`,eyes:`void`,eyeLay:`many`,eyeN:8,mouth:`grin`,add:[[`aura`,{c:`#8a5aff`,op:.18}]],fx:`gloom`,move:`twitch`},{id:`spooky_081`,en:`Ribtickler`,about:`You can see its funny bone. Poke it for a giggle.`,shape:`mound`,c:`#4ab0c8`,glass:.42,inner:`#0a2a3a`,inside:`ribs`,eyes:`glow`,eyeC:`#ffffff`,eyeR:.8,fy:.76,mouth:`none`,shine:`streak`,move:`pulse`},{id:`spooky_082`,en:`Zipmouth`,about:`Promised to keep a secret, but it can’t stop laughing.`,shape:`egg`,c:`#b8c8a8`,eyes:`wide`,eyeC:`#3a2a2a`,mouth:`sewn`,add:[[`stitches`,{ry:1.2}]],move:`twitch`},{id:`spooky_083`,en:`Mindreader`,about:`Floats about listening to your thoughts. Most of them are about lunch.`,shape:`dome`,c:`#4a5a8a`,pat:`veins`,c2:`#6a4a8a`,eyes:`glow`,eyeC:`#ffffff`,eyeTilt:.3,mouth:`none`,add:[[`tentacles`,{n:6,down:!0,len:.35,r:.045}]],move:`float`},{id:`spooky_084`,en:`Blobby`,about:`Covered in yellow bubbles that go pop, pop, pop when it hops.`,shape:`lumpy`,c:`#c8b85a`,eyes:`socket`,eyeC:`#ff6a2a`,mouth:`drool`,add:[[`warts`,{c:`#e8d87a`,n:12}]],fx:`flies`,move:`pulse`},{id:`spooky_085`,en:`Reaper`,about:`Wears a spooky mask and brings a cold wind. Bring a jumper.`,shape:`ghost`,c:`#1a1a20`,eyes:`socket`,eyeC:`#ff3a2a`,mouth:`jaw`,add:[[`mask`,{c:`#efe8d8`}]],fx:`mist`,move:`float`},{id:`spooky_086`,en:`Boiler`,about:`Always bubbling hot. It makes a very good cup of tea.`,shape:`mound`,c:`#d84a2a`,glass:.48,inner:`#5a0a0a`,inside:[`bubbles`,{c:`#ffa04a`,n:8}],eyes:`glow`,eyeC:`#ffe14a`,lid:`angry`,lidC:`#a83a1a`,mouth:`grimace`,fx:`smoke`,move:`shiver`},{id:`spooky_087`,en:`Widow Web`,about:`Eight legs, six eyes and the best knitting in the forest.`,shape:`egg`,c:`#141418`,pat:`sole`,c2:`#c81a2a`,eyes:`glow`,eyeC:`#ff2a3a`,eyeLay:`many`,eyeN:6,eyeR:.8,mouth:`fang`,add:[`legs`],move:`twitch`},{id:`spooky_088`,en:`Jester`,about:`Half purple and half green. Its jokes are all terrible.`,shape:`twin`,c:`#6a2a8a`,pat:`half`,c2:`#2a8a4a`,eyes:`void`,mouth:`grin`,cheeks:`#e84a5a`,move:`twitch`},{id:`spooky_089`,en:`Ooze King`,about:`King of the drains. Everyone bows, mostly to hold their noses.`,shape:`melt`,size:1.35,c:`#5a6a2a`,pat:`rot`,c2:`#4a5a1a`,c3:`#7a7a3a`,eyes:`glow`,eyeC:`#e8ff4a`,mouth:`maw`,add:[[`crown`,{c:`#a8943a`}],`drips`,`puddle`],move:`lurch`},{id:`spooky_090`,en:`Horned Cyclops`,about:`Two horns, one eye and a very bad mood before breakfast.`,shape:`egg`,c:`#8a3a2a`,pat:`sole`,c2:`#5a2a1a`,eyes:`slit`,eyeC:`#ffd23a`,eyeLay:`cyclops`,mouth:`grin`,add:[[`horns`,{c:`#2a1a1a`,curl:-1.4,len:.4}]],move:`lurch`},{id:`spooky_091`,en:`Deep One`,about:`Climbed up from a sunken city to borrow a towel.`,shape:`mound`,c:`#2a5a4a`,pat:`spots`,c2:`#3a7a5a`,eyes:`slit`,eyeC:`#ffe14a`,eyeR:1.25,mouth:`grin`,add:[[`spikes`,{n:5,yMin:.5,c:`#1a4a3a`,len:.2,w:.09}],[`tentacles`,{n:4,back:!0,c:`#1a4a3a`}]],move:`crawl`},{id:`spooky_092`,en:`Greenflame`,about:`A ghost king who glows green. The night light is always on.`,shape:`ghost`,c:`#3a4a3a`,eyes:`glow`,eyeC:`#7aff5a`,lid:`angry`,lidC:`#2a3a2a`,mouth:`jaw`,add:[[`crown`,{c:`#6a7a5a`}],[`aura`,{c:`#7aff5a`,op:.16}]],fx:[`wisps`,{c:`#9aff7a`}],move:`float`},{id:`spooky_093`,en:`Candlewax`,about:`A candle that stayed up too late and went all melty.`,shape:`melt`,c:`#efe6d0`,eyes:`void`,mouth:`scream`,add:[`candles`,[`drips`,{c:`#e8dcc0`}]],move:`ooze`},{id:`spooky_094`,en:`Rat King`,about:`Four red eyes and big front teeth. It will do anything for cheese.`,shape:`lumpy`,c:`#6a5a5a`,eyes:`glow`,eyeC:`#ff3a2a`,eyeLay:`four`,mouth:`buck`,add:[[`bearears`,{c2:`#c88a8a`}],[`tail`,{c:`#c88a8a`,len:.55}]],move:`twitch`},{id:`spooky_095`,en:`Franken-jelly`,about:`Lightning woke it up in a lab. Its first word was wobble.`,shape:`cube`,c:`#7ab87a`,pat:`top`,c2:`#2a2a2a`,eyes:`white`,eyeC:`#2a2a2a`,lid:`sleepy`,lidC:`#6aa86a`,mouth:`zigzag`,add:[[`stitches`,{ry:1.4}],[`antenna`,{n:2}]],fx:`zap`,move:`lurch`},{id:`spooky_096`,en:`Weeper`,about:`Cries at sad films, happy films and adverts.`,shape:`egg`,c:`#e8e0e8`,eyes:`void`,eyeR:1.15,mouth:`frown`,add:[[`tears`,{c:`#1a1a22`}]],move:`shiver`},{id:`spooky_097`,en:`Hexcat`,about:`A witch’s black cat. If it crosses your path, it wants a treat.`,shape:`mound`,c:`#1a1a22`,eyes:`slit`,eyeC:`#ffd23a`,mouth:`grin`,add:[[`catears`,{c2:`#5a2a5a`}],[`tail`,{c:`#1a1a22`,len:.55}]],move:`sway`},{id:`spooky_098`,en:`Eyegrapes`,about:`Looks like a bunch of grapes until they all look back at you.`,shape:`cluster`,c:`#5a2a4a`,c2:`#7a3a5a`,eyes:`none`,mouth:`grin`,add:[[`eyeballs`,{n:8,c:`#7a2aa8`}]],move:`pulse`},{id:`spooky_099`,en:`Mishmash`,about:`Made from bits of many slimes. No one knows which mouth is in charge.`,shape:`lumpy`,size:1.25,c:`#8a6a7a`,pat:`half`,c2:`#7a8a6a`,eyes:`white`,eyeLay:`uneven`,mouth:`grimace`,add:[`stitches`,[`mouths`,{n:2}],`party`],move:`lurch`},{id:`spooky_100`,en:`Slime Overlord`,about:`Boss of all the spooky slimes, with purple flames for a crown.`,shape:`mound`,size:1.55,c:`#3a1a4a`,pat:`veins`,c2:`#6a2a7a`,eyes:`glow`,eyeC:`#ff2a3a`,eyeTilt:.35,lid:`angry`,lidC:`#2a0a3a`,mouth:`grin`,add:[[`horns`,{c:`#1a0a1a`,curl:-1.1,len:.45,w:1.2}],[`aura`,{c:`#a05aff`,op:.18}]],fx:[`flames`,{c:`#a05aff`,c2:`#ffb0ff`}],move:`lurch`}],Sf=e=>{let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0},Cf=e=>Sf(e)%100003/100003;function wf(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var Tf=(e,t,n)=>Math.max(t,Math.min(n,e)),Ef=e=>(e==null?[]:Array.isArray(e)&&typeof e[0]==`string`&&e.length===2&&typeof e[1]==`object`&&!Array.isArray(e[1])?[e]:[].concat(e)).map(e=>Array.isArray(e)?e[0]:e);function Df(e){let t=parseInt((e||`#88ccff`).slice(1),16),n=(t>>16&255)/255,r=(t>>8&255)/255,i=(t&255)/255,a=Math.max(n,r,i),o=Math.min(n,r,i),s=(a+o)/2,c=a-o,l=0,u=c===0?0:c/(1-Math.abs(2*s-1));return c&&(l=a===n?(r-i)/c%6:a===r?(i-n)/c+2:(n-r)/c+4,l*=60,l<0&&(l+=360)),{h:l,s:u,l:s}}var Of=[`sweet`,`aqua`,`leaf`,`beast`,`sky`,`ember`,`spirit`,`toxic`,`eldritch`],kf={sweet:{en:`Sweet`,icon:`🍮`,color:`#ff9ec7`},aqua:{en:`Aqua`,icon:`💧`,color:`#5ab8ff`},leaf:{en:`Leaf`,icon:`🌿`,color:`#6fcf5a`},beast:{en:`Beast`,icon:`🐾`,color:`#e0a060`},sky:{en:`Sky`,icon:`☁️`,color:`#9ad8ff`},ember:{en:`Ember`,icon:`🔥`,color:`#ff7a3a`},spirit:{en:`Ghost`,icon:`👻`,color:`#b08aff`},toxic:{en:`Swamp`,icon:`🐸`,color:`#9ac83a`},eldritch:{en:`Oddball`,icon:`👁️`,color:`#d05a8a`}},Af=[`F`,`E`,`D`,`C`,`B`,`A`,`S`],jf=[16,16,17,17,15,12,7],Mf=[.72,.8,.9,1,1.12,1.25,1.42],Nf=[25,30,35,40,50,60,70],Pf=[.8,.9,1,1.1,1.25,1.4,1.6],Ff=[`fire`,`frost`,`wind`,`bolt`,`earth`,`light`,`dark`,`poison`],If={none:{en:`None`},fire:{en:`Fire`},frost:{en:`Frost`},wind:{en:`Wind`},bolt:{en:`Bolt`},earth:{en:`Earth`},light:{en:`Light`},dark:{en:`Shadow`},poison:{en:`Stink`}},Lf={sweet:[1.5,1,1,1,1,.5,1.25,.75],aqua:[.5,.5,1,1.5,1,1,1,1],leaf:[1.5,1.25,1,.5,.5,1,1,.75],beast:[1,1,1.25,1,.75,1,1,1],sky:[1,1.25,.5,.75,1.5,.75,1,1],ember:[.5,1.5,1,1,1.25,1,1,.75],spirit:[1,.75,1,1,1,1.5,.5,.5],toxic:[1.25,1,1,1,.75,1.25,.75,.5],eldritch:[1,1,1,1.25,1,1.5,.5,.75]},Rf={sweet:[30,14,9,8,9,12],aqua:[32,14,9,10,8,11],leaf:[34,10,10,10,7,9],beast:[34,6,13,9,10,6],sky:[26,14,9,7,13,11],ember:[28,12,12,7,10,11],spirit:[26,16,8,7,11,13],toxic:[36,10,11,10,6,9],eldritch:[32,14,11,9,8,12]},zf=[`hp`,`mp`,`atk`,`def`,`agi`,`wis`],Bf={boing:{en:`Boing Ram`,kind:`phys`,el:`none`,pow:1.45,mp:2,tgt:`one`,tier:1},gnaw:{en:`Nibble`,kind:`phys`,el:`none`,pow:1.3,mp:3,tgt:`one`,tier:1,def:-1},thorn:{en:`Thornlash`,kind:`phys`,el:`earth`,pow:1.35,mp:3,tgt:`one`,tier:1,poison:.3},flop:{en:`Belly Flop`,kind:`phys`,el:`none`,pow:1.95,mp:5,tgt:`one`,tier:2},ricochet:{en:`Ricochet`,kind:`phys`,el:`none`,pow:.75,mp:6,tgt:`rand3`,tier:2},spin:{en:`Spin Crash`,kind:`phys`,el:`wind`,pow:.85,mp:7,tgt:`all`,tier:2},charge:{en:`Full Charge`,kind:`phys`,el:`none`,pow:2.7,mp:9,tgt:`one`,tier:3,recoil:.1},quake:{en:`Stomp Quake`,kind:`phys`,el:`earth`,pow:1.1,mp:10,tgt:`all`,tier:3},meteor:{en:`Jellyfall`,kind:`phys`,el:`none`,pow:1.7,mp:18,tgt:`all`,tier:4},spark:{en:`Flicker Flame`,kind:`mag`,el:`fire`,pow:1.25,mp:3,tgt:`one`,tier:1},flamewave:{en:`Flame Wave`,kind:`mag`,el:`fire`,pow:.9,mp:8,tgt:`all`,tier:2},magma:{en:`Magma Rain`,kind:`mag`,el:`fire`,pow:1.8,mp:20,tgt:`all`,tier:4},icebead:{en:`Ice Bead`,kind:`mag`,el:`frost`,pow:1.25,mp:3,tgt:`one`,tier:1},frostmist:{en:`Frost Mist`,kind:`mag`,el:`frost`,pow:.9,mp:8,tgt:`all`,tier:2},glacier:{en:`Glacier Fall`,kind:`mag`,el:`frost`,pow:2.3,mp:12,tgt:`one`,tier:3},gust:{en:`Gust Bubble`,kind:`mag`,el:`wind`,pow:1.15,mp:2,tgt:`one`,tier:1},whirl:{en:`Whirlgale`,kind:`mag`,el:`wind`,pow:1.05,mp:9,tgt:`all`,tier:3},zap:{en:`Static Snap`,kind:`mag`,el:`bolt`,pow:1.3,mp:3,tgt:`one`,tier:1},bell:{en:`Thunderbell`,kind:`mag`,el:`bolt`,pow:1.1,mp:10,tgt:`all`,tier:3},glimmer:{en:`Glimmer`,kind:`mag`,el:`light`,pow:1.25,mp:3,tgt:`one`,tier:1},dawn:{en:`Dawnburst`,kind:`mag`,el:`light`,pow:1.15,mp:12,tgt:`all`,tier:3},prism:{en:`Prism Ray`,kind:`mag`,el:`light`,pow:3.2,mp:16,tgt:`one`,tier:4},shade:{en:`Shadow Boop`,kind:`mag`,el:`dark`,pow:1.25,mp:3,tgt:`one`,tier:1},eclipse:{en:`Eclipse`,kind:`mag`,el:`dark`,pow:1.15,mp:12,tgt:`all`,tier:3},void:{en:`Giant Gulp`,kind:`mag`,el:`dark`,pow:3.2,mp:16,tgt:`one`,tier:4},toxbubble:{en:`Stinky Bubble`,kind:`mag`,el:`poison`,pow:.9,mp:3,tgt:`one`,tier:1,poison:.65},miasma:{en:`Stink Cloud`,kind:`mag`,el:`poison`,pow:.7,mp:9,tgt:`all`,tier:2,poison:.45},pebble:{en:`Pebble Pelt`,kind:`mag`,el:`earth`,pow:1.25,mp:3,tgt:`one`,tier:1},mend:{en:`Re-jell`,kind:`heal`,pow:1,mp:4,tgt:`ally`,tier:1},dew:{en:`Sweet Dew`,kind:`heal`,pow:.6,mp:10,tgt:`allies`,tier:2},fullmend:{en:`Full Jelly`,kind:`heal`,pow:99,mp:14,tgt:`ally`,tier:3},reform:{en:`Re-form`,kind:`revive`,pow:.5,mp:16,tgt:`ally`,tier:3},cleanse:{en:`Clean Bubble`,kind:`cure`,mp:3,tgt:`allies`,tier:1},firm:{en:`Firm Up`,kind:`buff`,stat:`def`,amt:2,mp:2,tgt:`self`,tier:1},slick:{en:`Slippery`,kind:`buff`,stat:`agi`,amt:1,mp:4,tgt:`allies`,tier:1},puff:{en:`Puff Up`,kind:`buff`,stat:`atk`,amt:2,mp:4,tgt:`ally`,tier:2},wall:{en:`Jelly Wall`,kind:`buff`,stat:`def`,amt:1,mp:6,tgt:`allies`,tier:2},howl:{en:`Rally Howl`,kind:`buff`,stat:`atk`,amt:1,mp:5,tgt:`allies`,tier:2},goo:{en:`Sticky Goo`,kind:`debuff`,stat:`agi`,amt:-1,mp:3,tgt:`all`,tier:1},soften:{en:`Soften`,kind:`debuff`,stat:`def`,amt:-2,mp:4,tgt:`one`,tier:2},lullaby:{en:`Wobble Lullaby`,kind:`sleep`,chance:.4,mp:6,tgt:`all`,tier:2},stare:{en:`Frozen Stare`,kind:`sleep`,chance:.7,mp:5,tgt:`one`,tier:2},leech:{en:`Slurp`,kind:`drain`,el:`dark`,pow:1.2,mp:4,tgt:`one`,tier:2},sap:{en:`Magic Sip`,kind:`sap`,mp:0,tgt:`one`,tier:1},bigpop:{en:`Big Pop`,kind:`pop`,el:`none`,pow:3,mp:0,tgt:`all`,tier:3}},Vf=Object.keys(Bf),Hf={sweet:[`mend`,`glimmer`,`puff`,`slick`,`dew`,`boing`,`cleanse`,`lullaby`,`dawn`,`fullmend`,`reform`,`prism`],aqua:[`icebead`,`mend`,`gust`,`firm`,`cleanse`,`frostmist`,`wall`,`spin`,`dew`,`glacier`,`reform`,`prism`],leaf:[`thorn`,`pebble`,`mend`,`goo`,`toxbubble`,`gnaw`,`dew`,`lullaby`,`quake`,`fullmend`,`meteor`],beast:[`boing`,`gnaw`,`firm`,`flop`,`ricochet`,`puff`,`howl`,`spin`,`charge`,`quake`,`meteor`],sky:[`gust`,`zap`,`glimmer`,`slick`,`ricochet`,`spin`,`whirl`,`bell`,`dawn`,`prism`,`meteor`],ember:[`spark`,`zap`,`boing`,`flamewave`,`puff`,`howl`,`bigpop`,`charge`,`bell`,`magma`],spirit:[`shade`,`icebead`,`sap`,`stare`,`frostmist`,`lullaby`,`leech`,`soften`,`eclipse`,`glacier`,`void`],toxic:[`toxbubble`,`gnaw`,`pebble`,`goo`,`miasma`,`leech`,`soften`,`flop`,`quake`,`bigpop`,`void`],eldritch:[`shade`,`gnaw`,`sap`,`stare`,`soften`,`ricochet`,`leech`,`wall`,`eclipse`,`bell`,`charge`,`void`]},Uf=[1,1,7,16],Wf={herb:{en:`Jelly Herb`,price:8,kind:`heal`,amt:45,about:`Gives one slime 45 health.`},bigherb:{en:`Big Jelly Herb`,price:45,kind:`heal`,amt:160,about:`Gives one slime 160 health.`},dewdrop:{en:`Crystal Dew`,price:30,kind:`mp`,amt:30,about:`Gives one slime 30 magic.`},candy:{en:`Re-jell Candy`,price:80,kind:`revive`,amt:.5,about:`Gets a worn-out slime back up with half its health.`},cookie:{en:`Friend Cookie`,price:25,kind:`lure`,amt:.15,about:`Your slimes share it when you make a friend, so it says yes more often.`}};function Gf(e){let t=Object.fromEntries(Of.map(e=>[e,0])),n=e.id.startsWith(`spooky`),r=Ef(e.add),i=Ef(e.fx),a=Ef(e.inside),o=(e,...t)=>t.filter(t=>e.includes(t)).length,{h:s,s:c,l}=Df(e.c);return c>.25&&l>.15?s>=175&&s<250?t.aqua+=1.5:s>=75&&s<170?t[n?`toxic`:`leaf`]+=1.4:s<40||s>=345?t[n?`ember`:l>.7?`sweet`:`ember`]+=1.2:s>=40&&s<75?t[n?`toxic`:`sweet`]+=.9:s>=250&&s<300?t[n?`spirit`:`sky`]+=.9:t[n?`eldritch`:`sweet`]+=1:l<.3?t[n?`spirit`:`eldritch`]+=.8:t[n?`spirit`:`sky`]+=.6,[`pudding`,`scoop`].includes(e.shape)&&(t.sweet+=2.5),[`ghost`,`bell`].includes(e.shape)&&(t.spirit+=n?2.5:1.2),e.shape===`star`&&(t.sky+=2.5),[`cube`,`stack`,`stack3`].includes(e.shape)&&(t.beast+=.6),[`slug`,`melt`,`lumpy`].includes(e.shape)&&(t.toxic+=n?1.3:.5),[`cone`,`plate`,`cup`].includes(e.stand)&&(t.sweet+=2),e.stand===`lily`&&(t.aqua+=2),e.stand===`cloud`&&(t.sky+=2),e.stand===`pot`&&(t.leaf+=1.5),e.glass&&(t.aqua+=n?.6:2,n&&(t.spirit+=1)),[`rot`,`veins`].includes(e.pat)&&(t.toxic+=2),[`cap`,`dip`,`melon`,`top`].includes(e.pat)&&(t.sweet+=1),[`tiger`,`cow`,`spots`].includes(e.pat)&&(t.beast+=1),[`stripes`].includes(e.pat)&&(t.leaf+=.6),t.sweet+=1.6*o(r,`sprinkles`,`cherry`,`strawberry`,`seeds`,`candle`,`gum`,`party`,`chef`,`heartspots`,`bow`,`beret`)+2*o(a,`candy`,`coin`,`heart`),t.aqua+=1.8*o(r,`umbrella`,`goggles`,`shell`,`snowcap`,`scarf`)+2*o(a,`bubbles`,`fish`,`duck`)+1.6*o(i,`bubbles`,`rain`,`snow`),t.leaf+=1.8*o(r,`sprout`,`flower`,`flowercrown`,`stem`,`leaf`,`mushroom`,`leafhat`,`strawhat`,`toadstools`)+1.6*o(i,`petals`,`leaves`,`fireflies`)+(n?0:1.5*o(r,`moss`)),t.beast+=1.7*o(r,`bunnyears`,`catears`,`dogears`,`bearears`,`tail`,`nose`,`snout`,`whiskers`,`feet`,`arms`,`legs`,`horns`,`spikes`,`mustache`)+1.2*o([e.mouth],`fang`,`buck`,`cat`),t.sky+=1.8*o(r,`wings`,`halo`,`propeller`,`balloon`,`cloud`,`antenna`,`headphones`,`starspots`,`crown`,`nightcap`)+1.6*o(i,`stars`,`sparkles`,`notes`,`hearts`,`confetti`,`zzz`)+2*o(a,`star`,`planet`,`gem`)+1*o([e.eyes],`star`,`sparkle`),t.ember+=2.2*o(i,`flames`,`embers`,`zap`)+1.2*o(i,`smoke`)+2*o(a,`core`)+1.6*o(r,`glowcracks`,`candles`,`crystals`,`lantern`)+(n?.6*o([e.eyes],`glow`):0),t.spirit+=(n?2:1)*o(i,`wisps`,`gloom`,`mist`,`bats`)+1.6*o(r,`chains`,`aura`,`grave`,`tears`,`witch`)+1.5*o([e.eyes],`void`,`socket`)+1*o([e.mouth],`scream`)+(n&&e.move===`float`?1.4:0),t.toxic+=1.7*o(r,`drips`,`puddle`,`worms`,`warts`,`tongue`,`flies`)+(n?1.6*o(r,`moss`):0)+2*o(i,`flies`)+1.2*o([e.mouth],`drool`,`maw`)+([`ooze`,`slither`,`crawl`].includes(e.move)?.8:0),t.eldritch+=1.7*o(r,`tentacles`,`mouths`,`eyeballs`,`stitches`,`bones`,`nails`,`pins`,`hands`,`knife`,`bandage`,`mask`,`eyepatch`,`arrow`,`trap`,`bandaid`,`eggtop`)+2*o(a,`eyeballs`,`skull`,`bones`,`teeth`,`ribs`)+([`many`,`stalks`,`tri`,`four`,`uneven`,`cyclops`].includes(e.eyeLay)?2:0)+1.2*o([e.mouth],`sewn`,`stitch`,`jaw`,`grimace`,`snaggle`,`zigzag`)+1.4*o([e.eyes],`button`,`cross`,`swirl`,`googly`),t}function Kf(e){let t=Ef(e.add),n=Ef(e.fx),r=Ef(e.inside),i=t.length*1+n.length*1.1+r.length*1.4+(e.glass?.9:0)+(e.eyeLay?.8:0)+(e.pat?.6:0)+(e.stand?.5:0)+(e.c3?.3:0);return i+=((e.size||1)-1)*5,i+=1.4*t.filter(e=>[`crown`,`aura`,`halo`,`wings`,`glowcracks`,`crystals`,`chains`,`horns`].includes(e)).length,i+=.8*n.filter(e=>[`flames`,`gloom`,`zap`,`stars`,`wisps`,`embers`].includes(e)).length,[`stack3`,`cluster`,`ring`,`star`].includes(e.shape)&&(i+=.8),i+Cf(e.id+`:rank`)*.9}function qf(e){let t=e.map((e,t)=>[Kf(e),t]).sort((e,t)=>e[0]-t[0]),n=Array(e.length),r=0;for(jf.forEach((e,i)=>{for(let a=0;a<e&&r<t.length;a++,r++)n[t[r][1]]=i});r<t.length;)n[t[r++][1]]=6;return{rank:n,score:t.reduce((e,[t,n])=>(e[n]=t,e),[])}}var Jf=[],Yf=new Map;for(let[e,t]of[[`cute`,bf],[`spooky`,xf]]){let{rank:n,score:r}=qf(t);t.forEach((t,i)=>{let a=Gf(t),o=Of[0],s=-1;for(let e of Of){let n=a[e]+Cf(t.id+e)*.05;n>s&&(s=n,o=e)}Jf.push({id:t.id,no:0,camp:e,en:t.en,about:t.about||``,recipe:t,family:o,rank:n[i],score:r[i]})})}Jf.sort((e,t)=>e.camp===t.camp?e.rank-t.rank||e.score-t.score:e.camp===`cute`?-1:1),Jf.forEach((e,t)=>{e.no=t+1,Yf.set(e.id,e)});for(let e of Jf){let t=e.recipe,n=Rf[e.family],r=Mf[e.rank],i=[1,1,1,1,1,1];[`cube`,`stack`,`stack3`,`lumpy`].includes(t.shape)&&(i[3]*=1.15),[`ball`,`bean`,`star`,`ghost`].includes(t.shape)&&(i[4]*=1.12),[`puddle`,`melt`,`slug`].includes(t.shape)&&(i[0]*=1.1,i[4]*=.9),t.size&&(i[0]*=t.size),t.glass&&(i[5]*=1.1,i[3]*=.92),[`many`,`four`,`tri`,`stalks`].includes(t.eyeLay)&&(i[5]*=1.15),Ef(t.add).some(e=>[`horns`,`spikes`,`knife`,`nails`].includes(e))&&(i[2]*=1.1),e.base=n.map((t,n)=>+(t*r*i[n]*(.92+Cf(e.id+`st`+n)*.16)).toFixed(2)),e.cap=Nf[e.rank];let a=Object.fromEntries(Ff.map((t,n)=>[t,Lf[e.family][n]])),o=t.glass?`frost`:Ef(t.fx).some(e=>[`flames`,`embers`].includes(e))?`fire`:e.family===`spirit`?`dark`:Ff[Sf(e.id+`q`)%8];a[o]=Math.max(.25,a[o]-.25),e.res=a;let s=e.rank<=1?2:e.rank<=3?3:4,c=[1,1,2,2,3,3,4][e.rank],l=Hf[e.family].filter(e=>Bf[e].tier<=c),u=wf(Sf(e.id+`:skills`)),d=[l[0]],f=l.slice(1).sort((e,t)=>Bf[e].tier-Bf[t].tier||u()-.5);if(e.rank>=4){let e=l.filter(e=>Bf[e].tier===c);d.push(e[Math.floor(u()*e.length)])}for(let e of f){if(d.length>=s)break;d.includes(e)||d.push(e)}e.skills=d.slice(0,s).sort((e,t)=>Bf[e].tier-Bf[t].tier||Bf[e].mp-Bf[t].mp)}var Xf={};{let e={sweet:`sweet aqua sweet beast sky sweet spirit toxic spirit`,aqua:`aqua aqua leaf aqua sky sky spirit toxic eldritch`,leaf:`sweet leaf leaf beast leaf ember toxic leaf toxic`,beast:`beast aqua beast beast sky beast eldritch beast eldritch`,sky:`sky sky leaf sky sky ember spirit aqua sky`,ember:`sweet sky ember beast ember ember ember ember eldritch`,spirit:`spirit spirit toxic eldritch spirit ember spirit spirit eldritch`,toxic:`toxic toxic leaf beast aqua ember spirit toxic toxic`,eldritch:`spirit eldritch toxic eldritch sky eldritch eldritch toxic eldritch`};for(let t of Of)Xf[t]={},e[t].split(` `).forEach((e,n)=>{Xf[t][Of[n]]=e})}var Zf=(e,t)=>Xf[e][t],Qf=new Set;for(let e of[`cute`,`spooky`]){let t=Jf.filter(t=>t.camp===e);for(let e of t)e.rank===6&&Qf.add(e.id);t.filter(e=>e.rank===5).sort((e,t)=>t.score-e.score).slice(0,3).forEach(e=>Qf.add(e.id))}var $f=Jf.filter(e=>!Qf.has(e.id)),ep=[];{let e=new Set,t=Jf.filter(e=>Qf.has(e.id)).sort((e,t)=>e.rank-t.rank||e.score-t.score),n=t.filter(e=>e.rank===5);t.forEach((r,i)=>{let a=wf(Sf(r.id+`:pair`)),o=e=>e[Math.floor(a()*e.length)],s,c,l=0;do s=r.rank===6&&i>=t.length-6?o(n.filter(e=>e.id!==r.id)):o($f.filter(e=>e.family===r.family&&e.rank>=Math.max(3,r.rank-2))),s||=o($f.filter(e=>e.rank>=3&&e.camp===r.camp)),c=o($f.filter(e=>e.family!==r.family&&e.rank>=(r.rank===6?4:3)&&e.id!==s.id)),l++;while(e.has([s.id,c.id].sort().join(`+`))&&l<50);e.add([s.id,c.id].sort().join(`+`)),ep.push({a:s.id,b:c.id,child:r.id})})}var tp=new Map(ep.map(e=>[[e.a,e.b].sort().join(`+`),e.child]));function np(e,t,n=0){let r=Yf.get(e),i=Yf.get(t),a=tp.get([e,t].sort().join(`+`));if(a)return{id:a,special:!0};let o=Zf(r.family,i.family),s=Math.floor((r.rank+i.rank+1)/2)+ +(n>=8);s=Tf(s,0,5);let c=$f.filter(e=>e.family===o);for(let r=0;r<7;r++)for(let i of[s-r,s+r]){let r=c.filter(n=>n.rank===i&&n.id!==e&&n.id!==t);if(r.length)return{id:r[Sf([e,t].sort().join(`+`)+n)%r.length].id,special:!1}}return{id:r.id,special:!1}}var rp=(e,t)=>Math.min(99,Math.floor((e.plus+t.plus)/2)+1+Math.floor((e.lv+t.lv)/25)),ip=e=>Math.min(99,Yf.get(e.sid).cap+(e.plus||0)*2);function ap(e){let t=Yf.get(e.sid),n=e.lv,r=1+(e.plus||0)*.03,i=[.085,.07,.075,.072,.07,.075],a={};return zf.forEach((e,o)=>{a[e]=Math.max(1,Math.floor(t.base[o]*(1+(n-1)*i[o])*r+(o===0?6:o===1?2:0)))}),a}var op=e=>Math.floor(6+e*e*2.2+e*6);function sp(e){let t=Yf.get(e.sid);return Math.floor((6+e.lv*e.lv*.9+e.lv*4)*Pf[t.rank]*.7*(e.boss?4:1))}var cp=e=>Math.floor((e.lv*3+5)*(e.boss?6:1));function lp(e){let t=Yf.get(e.sid).skills.filter((t,n)=>e.lv>=Uf[n]);for(let n of e.extra||[])!t.includes(n)&&t.length<6&&t.push(n);return t}function up(e,t){let n=[],r=ip(e);if(e.lv>=r)return n;for(e.xp=(e.xp||0)+t;e.lv<r&&e.xp>=op(e.lv);){e.xp-=op(e.lv);let t=lp(e),r=ap(e);e.lv++;let i=ap(e);e.hp=Math.min(i.hp,(e.hp??r.hp)+(i.hp-r.hp)),e.mp=Math.min(i.mp,(e.mp??r.mp)+(i.mp-r.mp)),n.push({lv:e.lv,learned:lp(e).filter(e=>!t.includes(e))})}return e.lv>=r&&(e.xp=0),n}function dp(e,t=1,n=0,r=0){let i={uid:n,sid:e,lv:t,xp:0,plus:r,extra:[],tactic:`wise`},a=ap(i);return i.hp=a.hp,i.mp=a.mp,i}function fp(e,t,n=null,r=0,i=0){if(e.lv<10||t.lv<10)throw Error(`parents must be level 10`);let a=Math.min(99,rp(e,t)+i),{id:o,special:s}=np(e.sid,t.sid,e.plus+t.plus),c=dp(o,1,r,a),l=Yf.get(o).skills,u=pp(e,t,o);c.extra=(n||u.slice(0,2)).filter(e=>u.includes(e)).slice(0,2).filter(e=>!l.includes(e));let d=ap(c);return c.hp=d.hp,c.mp=d.mp,{child:c,special:s}}function pp(e,t,n){let r=Yf.get(n).skills,i=[...lp(e),...lp(t)];return[...new Set(i)].filter(e=>!r.includes(e)).sort((e,t)=>Bf[t].tier-Bf[e].tier||Bf[t].mp-Bf[e].mp)}var mp=[1,.9,.78,.64,.5,.38,.25];function hp(e,t,n=0){if(t.boss)return 0;let r=Yf.get(t.sid),i=0;for(let t of e)t.hp>0&&(i+=t.atk*gp(t.buffs.atk)+t.wis*.5);let a=t.lv*4.2+t.def*1.2+14,o=1+(1-t.hp/t.maxHp)*.8;return Tf(i/a*.34*mp[r.rank]*o*(t.enraged?.5:1)+n,.05,.97)}var gp=e=>Math.max(.5,1+.25*(e||0));function _p(e,t,n,r,i,a={}){let o=r&&r!==`none`?t.res[r]:1,s=!a.noCrit&&i()<1/24,c=e.atk*gp(e.buffs.atk),l=s?c*.4:t.def*gp(t.buffs.def),u=n*c*(2*c/(c+l+1))*.95*(.88+i()*.24)*o*(s?1.6:1);return t.defending&&(u*=.5),e.enraged&&(u*=1.25),{dmg:Math.max(1,Math.round(u)),crit:s,res:o}}function vp(e,t,n,r,i){let a=r&&r!==`none`?t.res[r]:1,o=n*(e.wis*.62+2)*(1.1-.2*t.wis/(t.wis+e.wis+1))*(.9+i()*.2)*a;return t.defending&&(o*=.5),{dmg:Math.max(1,Math.round(o)),crit:!1,res:a}}var yp=(e,t)=>t>=99?9999:Math.round(t*(e.wis*1+e.lv*.5+8)),bp=[{id:1,en:`Dewdrop Meadow`,lv:1,floors:2,sky:[`#bfe9ff`,`#f2ffe8`],floor:`#9fdc7a`,floor2:`#8ccf68`,wall:`#e8d8a8`,wallTop:`#4aa04a`,fog:`#d8f4ff`,prop:`flower`,music:0},{id:2,en:`Frosting Wood`,lv:4,floors:2,sky:[`#ffd8ec`,`#fff3e0`],floor:`#f6d2b0`,floor2:`#efc49c`,wall:`#c98a5a`,wallTop:`#ff9ec7`,fog:`#ffe8f2`,prop:`candy`,music:0},{id:3,en:`Bubble Shore`,lv:8,floors:3,sky:[`#9fe0ff`,`#e8fbff`],floor:`#f4e4b4`,floor2:`#ecd8a0`,wall:`#6ab8d8`,wallTop:`#a8ecff`,fog:`#d8f6ff`,prop:`shell`,music:1},{id:4,en:`Stardust Garden`,lv:12,floors:3,sky:[`#3a3a8a`,`#9a8ad8`],floor:`#a89ad8`,floor2:`#9a8ccc`,wall:`#5a4a9a`,wallTop:`#ffe680`,fog:`#6a5aa8`,prop:`crystal`,music:1},{id:5,en:`Mistbog`,lv:16,floors:3,sky:[`#5a6a4a`,`#a8b890`],floor:`#6a7a4a`,floor2:`#5f6e42`,wall:`#3a4a2a`,wallTop:`#7a9a3a`,fog:`#8a9a78`,prop:`mushroom`,music:2},{id:6,en:`Stitchworks`,lv:20,floors:3,sky:[`#4a3a4a`,`#8a7a8a`],floor:`#8a7060`,floor2:`#7c6456`,wall:`#4a3a3a`,wallTop:`#a04a5a`,fog:`#6a5a6a`,prop:`pins`,music:2},{id:7,en:`Bonebell Hollow`,lv:25,floors:4,sky:[`#2a2a3a`,`#5a5a7a`],floor:`#8a8478`,floor2:`#7a7468`,wall:`#3a3640`,wallTop:`#e8e0c8`,fog:`#3a3a4a`,prop:`bones`,music:2},{id:8,en:`Twin-Moon Keep`,lv:30,floors:4,sky:[`#1a1a4a`,`#5a3a7a`],floor:`#6a6a8a`,floor2:`#5e5e7e`,wall:`#2a2a4a`,wallTop:`#c0a8ff`,fog:`#3a2a5a`,prop:`candle`,music:3},{id:9,en:`The Still Core`,lv:36,floors:4,sky:[`#2a3a4a`,`#8aa0b8`],floor:`#9aa8b8`,floor2:`#8a98a8`,wall:`#4a5868`,wallTop:`#d8f0ff`,fog:`#5a6a7a`,prop:`crystal`,music:3},{id:10,en:`Wobble Abyss`,lv:46,floors:5,sky:[`#1a0a2a`,`#6a2a6a`],floor:`#4a3a5a`,floor2:`#40324e`,wall:`#1a1028`,wallTop:`#ff6ac8`,fog:`#2a1a3a`,prop:`crystal`,music:3,post:!0}];{let e=$f.filter(e=>e.camp===`cute`).sort((e,t)=>e.rank-t.rank||e.score-t.score),t=$f.filter(e=>e.camp===`spooky`).sort((e,t)=>e.rank-t.rank||e.score-t.score);for(let e of bp)e.pool=[];let n=(e,t,n,r)=>{for(let i=n;i<n+r&&i<e.length;i++)bp[t].pool.push(e[i].id)},r=Math.floor(e.length/5),i=Math.floor(t.length/5);n(e,0,0,r),n(e,1,r,r),n(e,2,r*2,r),n(e,3,r*3,r),n(t,4,0,i),n(t,5,i,i),n(t,6,i*2,i);let a=e.slice(r*4),o=t.slice(i*3);a.forEach((e,t)=>bp[7+Math.min(2,Math.floor(t*3/a.length))].pool.push(e.id)),o.forEach((e,t)=>bp[7+Math.min(2,Math.floor(t*3/o.length))].pool.push(e.id));for(let e of bp){let t=e.pool.map(e=>Yf.get(e)).sort((e,t)=>t.rank-e.rank||t.score-e.score)[0];e.boss=e.id===9?`still_lord`:e.id===10?`spooky_100`:t.id}}var xp={id:`still_lord`,en:`The Stillness Lord`,family:`eldritch`,rank:6,recipe:{id:`spooky_still_lord`,shape:`bell`,c:`#a8b4c8`,glass:.6,inner:`#e0ecff`,inside:[`core`,{c:`#9adfff`}],eyes:`glow`,eyeC:`#d8f6ff`,eyeLay:`tri`,mouth:`none`,add:[`crown`,[`aura`,{c:`#bfe8ff`}],`crystals`],fx:`snow`,move:`float`},base:[58,30,13,11,9,14],res:{fire:.75,frost:.25,wind:1,bolt:1,earth:1,light:1.25,dark:.75,poison:.5},skills:[`glacier`,`frostmist`,`stare`,`eclipse`,`soften`],cap:99,about:`A very old, very grumpy lump of jelly that wants everything to stay still.`};Yf.set(xp.id,xp);var Sp=e=>bp.find(t=>t.id===e),Cp=e=>bp.filter(t=>t.pool.includes(e)).map(e=>e.id),wp=e=>ep.find(t=>t.child===e)||null,Tp=(()=>{let e=bp[0].pool.map(e=>Yf.get(e)),t=[];for(let n of[`aqua`,`leaf`,`beast`,`sweet`,`sky`,`ember`]){let r=e.find(e=>e.family===n&&!t.includes(e.id));r&&t.length<3&&t.push(r.id)}for(let n of e)t.length<3&&!t.includes(n.id)&&t.push(n.id);return t})(),Ep={},Dp=0;for(let e of bp)Ep[e.id]=Dp+1,Dp+=e.floors;var Op=(e,t)=>Ep[e]+Math.min(t,bp[e-1].floors-1),kp=e=>bp.find(t=>e<=Ap(t.id))?.id??bp.length,Ap=e=>Ep[e]+bp[e-1].floors-1,jp=e=>bp.filter(t=>e>=Ap(t.id)).map(e=>e.id);function Mp(e,t){return e<=t.level?`open`:e>t.level+1?`locked`:t.left===null||t.left>0?`open`:`tomorrow`}var Np=t({POWER_ROUNDS:()=>3,POWER_TIMES:()=>zp,TACTICS:()=>Ip,TREAT_LURE:()=>Bp,alive:()=>Kp,chooseAction:()=>Qp,createBattle:()=>Rp,flee:()=>om,friendTreat:()=>Up,lureOf:()=>Wp,rescueTeam:()=>Gp,runChance:()=>am,runRound:()=>rm,scout:()=>im,syncBack:()=>sm,unitById:()=>Yp,wobblePower:()=>Vp}),Pp=2.7,Fp=1.05,Ip=[`wise`,`charge`,`heal`,`save`];function Lp(e,t,n,r,i=1){let a=Yf.get(n.sid),o;if(a.id===`still_lord`){let e=1+(n.lv-1)*.075;o={hp:Math.floor(a.base[0]*e),mp:Math.floor(a.base[1]*e),atk:Math.floor(a.base[2]*e),def:Math.floor(a.base[3]*e),agi:Math.floor(a.base[4]*e),wis:Math.floor(a.base[5]*e)}}else o=ap(n);let s={id:e+t,side:e,i:t,sid:n.sid,lv:n.lv,uid:n.uid??null,boss:!!r,tactic:n.tactic||`wise`,maxHp:o.hp,maxMp:o.mp,atk:o.atk,def:o.def,agi:o.agi,wis:o.wis,hp:n.hp??o.hp,mp:n.mp??o.mp,res:a.res,skills:a.id===`still_lord`?a.skills.slice():lp(n),buffs:{atk:0,def:0,agi:0},status:{poison:0,sleep:0},defending:!1,enraged:!1,gone:!1};if(e===`E`){if(!r){s.maxHp=Math.max(1,Math.floor(s.maxHp*.88));for(let e of[`atk`,`def`,`wis`])s[e]=Math.max(1,Math.floor(s[e]*.9))}s.hp=s.maxHp,s.mp=s.maxMp}if(r){s.maxHp=Math.floor(s.maxHp*Pp),s.hp=s.maxHp,s.maxMp*=3,s.mp=s.maxMp;let e=n.norm?n.norm/(s.atk+s.def+s.agi+s.wis):1;s.maxHp=Math.floor(s.maxHp*Math.sqrt(e)),s.hp=s.maxHp;for(let t of[`atk`,`def`,`agi`,`wis`])s[t]=Math.max(1,Math.floor(s[t]*Fp*e))}if(e===`E`&&i!==1){s.maxHp=Math.max(1,Math.floor(s.maxHp*i)),s.hp=s.maxHp;for(let e of[`atk`,`wis`])s[e]=Math.max(1,Math.floor(s[e]*i))}return s.hp=Tf(s.hp,0,s.maxHp),s.mp=Tf(s.mp,0,s.maxMp),s}function Rp({allies:e,enemies:t,seed:n=1,items:r={},boss:i=!1,soft:a=1}){return{round:0,over:null,boss:i,rand:wf(n),items:{...r},itemsUsed:{},allies:e.map((e,t)=>Lp(`A`,t,e,!1)),enemies:t.map((e,t)=>Lp(`E`,t,e,e.boss,a)),scouted:[],defeated:[],power:0,treat:!1}}var zp=1.6,Bp=.5;function Vp(e){if(!e.power)for(let t of e.allies)t.plain=[t.atk,t.wis],t.atk=Math.round(t.atk*zp),t.wis=Math.round(t.wis*zp);e.power=3}function Hp(e,t){if(!(!e.power||--e.power>0)){for(let t of e.allies)t.plain&&=([t.atk,t.wis]=t.plain,null);e.over||t.push({t:`powerOff`})}}function Up(e){e.treat=!0;for(let t of e.enemies)t.enraged=!1}var Wp=e=>(e.items.cookie>0?Wf.cookie.amt:0)+(e.treat?Bp:0);function Gp(e){e.over=null,e.round=Math.min(e.round,30);for(let t of e.allies)t.hp=Math.ceil(t.maxHp*.7),t.mp=Math.max(t.mp,Math.ceil(t.maxMp*.5)),t.status={poison:0,sleep:0}}var Kp=e=>e.filter(e=>e.hp>0&&!e.gone),qp=(e,t)=>t.side===`A`?e.enemies:e.allies,Jp=(e,t)=>t.side===`A`?e.allies:e.enemies,Yp=(e,t)=>(t[0]===`A`?e.allies:e.enemies)[+t.slice(1)];function Xp(e,t,n,r){if(!n){let e=t.atk*gp(t.buffs.atk),n=r.def*gp(r.buffs.def);return e*(2*e/(e+n+1))*.95}let i=Bf[n],a=i.el&&i.el!==`none`?r.res[i.el]:1;if(i.kind===`phys`||i.kind===`pop`||i.kind===`drain`){let e=t.atk*gp(t.buffs.atk),n=r.def*gp(r.buffs.def);return i.pow*e*(2*e/(e+n+1))*.95*a*(i.tgt===`rand3`?3:1)}return i.kind===`mag`?i.pow*(t.wis*.62+2)*a:0}var Zp=e=>[`phys`,`mag`,`drain`,`pop`].includes(Bf[e].kind);function Qp(e,t,n=t.tactic){let r=Kp(qp(e,t)),i=Kp(Jp(e,t)),a=e.rand;if(!r.length)return{type:`defend`};let o=e=>t.mp>=Bf[e].mp,s=n!==`save`,c=t.skills.filter(e=>s&&o(e)),l=n===`heal`?.7:.4;if(n!==`charge`||t.side===`E`){let n=i.filter(e=>e.hp<e.maxHp*l).sort((e,t)=>e.hp/e.maxHp-t.hp/t.maxHp);if(n.length){let e=c.find(e=>Bf[e].kind===`heal`&&Bf[e].tgt===`allies`);if(e&&n.length>=2)return{type:`skill`,skill:e,target:n[0].id};let t=c.filter(e=>Bf[e].kind===`heal`).sort((e,t)=>Bf[e].mp-Bf[t].mp)[0];if(t)return{type:`skill`,skill:t,target:n[0].id}}let r=Jp(e,t).find(e=>e.hp<=0&&!e.gone),o=c.find(e=>Bf[e].kind===`revive`);if(r&&o)return{type:`skill`,skill:o,target:r.id};if(i.some(e=>e.status.poison||e.status.sleep)&&c.includes(`cleanse`)&&a()<.6)return{type:`skill`,skill:`cleanse`,target:t.id}}if(t.side===`E`){let e=[{type:`attack`,w:t.boss?2:4}];for(let n of c){let r=Bf[n];r.kind!==`heal`&&r.kind!==`revive`&&r.kind!==`cure`&&(r.kind===`pop`&&t.hp>t.maxHp*.3||r.kind===`buff`&&t.buffs[r.stat]>=2||e.push({type:`skill`,skill:n,w:Zp(n)?t.boss?3:2:1}))}let n=e.reduce((e,t)=>e+t.w,0),i=a()*n,o=e[0];for(let t of e)if(i-=t.w,i<=0){o=t;break}let s=r.slice().sort((e,t)=>e.hp-t.hp)[0],l=a()<.35?s:r[Math.floor(a()*r.length)];return{type:o.type,skill:o.skill,target:l.id}}let u={type:`attack`,target:r[0].id},d=-1;for(let n of r){let r=Xp(e,t,null,n)*(n.hp<=Xp(e,t,null,n)?1.3:1);r>d&&(d=r,u={type:`attack`,target:n.id})}let f=d;for(let i of c){let a=Bf[i];if(!Zp(i)||a.kind===`pop`)continue;let o=0;if(a.tgt===`all`)o=r.reduce((n,r)=>n+Math.min(r.hp,Xp(e,t,i,r)),0);else for(let n of r)o=Math.max(o,Math.min(n.hp*1.2,Xp(e,t,i,n)));let s=n===`charge`?0:a.mp/Math.max(10,t.maxMp)*f*1.2;o-s>d*(n===`charge`?1:1.15)&&(d=o-s,u={type:`skill`,skill:i,target:(a.tgt===`all`?r[0]:r.slice().sort((n,r)=>Xp(e,t,i,r)-Xp(e,t,i,n))[0]).id})}if(n===`wise`&&e.round<=1&&a()<.35){let e=c.find(e=>Bf[e].kind===`buff`||Bf[e].kind===`debuff`);if(e)return{type:`skill`,skill:e,target:Bf[e].kind===`debuff`?r[0].id:t.id}}return u}function $p(e,t,n,r){let i=Kp(r?qp(e,t):Jp(e,t)),a=n?Yp(e,n):null;return a&&a.hp>0&&!a.gone&&(r?a.side!==t.side:a.side===t.side)?a:i.length?i[Math.floor(e.rand()*i.length)]:null}function em(e,t,n,r,i){let a=i.dmg;e.round>40&&(a=Math.round(a*(1+(e.round-40)*.15))),r.hp=Math.max(0,r.hp-a),t.push({t:`dmg`,u:r.id,from:n.id,amt:a,crit:i.crit,eff:i.res>1?`weak`:i.res<1?`resist`:null}),r.status.sleep&&r.hp>0&&e.rand()<.5&&(r.status.sleep=0,t.push({t:`wake`,u:r.id})),r.hp<=0&&(t.push({t:`faint`,u:r.id}),r.status={poison:0,sleep:0},r.buffs={atk:0,def:0,agi:0},r.side===`E`&&e.defeated.push(r.id))}function tm(e,t,n,r){let i=e.rand;if(n.type===`defend`){r.push({t:`act`,u:t.id,kind:`defend`});return}if(n.type===`item`){let i=Wf[n.item];if(!i||!(e.items[n.item]>0))n={type:`attack`};else{let a=n.item===`candy`?Yp(e,n.target)?.hp<=0?Yp(e,n.target):Jp(e,t).find(e=>e.hp<=0&&!e.gone):$p(e,t,n.target,!1);if(e.items[n.item]--,e.itemsUsed[n.item]=(e.itemsUsed[n.item]||0)+1,r.push({t:`act`,u:t.id,kind:`item`,item:n.item,target:a?.id}),!a){r.push({t:`miss`,u:t.id});return}if(i.kind===`heal`){let e=Math.min(a.maxHp-a.hp,i.amt);a.hp+=e,r.push({t:`heal`,u:a.id,amt:e})}else if(i.kind===`mp`){let e=Math.min(a.maxMp-a.mp,i.amt);a.mp+=e,r.push({t:`mp`,u:a.id,amt:e})}else i.kind===`revive`&&(a.hp<=0?(a.hp=Math.max(1,Math.floor(a.maxHp*i.amt)),r.push({t:`revive`,u:a.id,amt:a.hp})):r.push({t:`miss`,u:a.id}));return}}if(n.type===`attack`){let a=$p(e,t,n.target,!0);if(!a)return;if(r.push({t:`act`,u:t.id,kind:`attack`,target:a.id}),i()<.03){r.push({t:`miss`,u:a.id});return}em(e,r,t,a,_p(t,a,1,`none`,i));return}let a=Bf[n.skill];if(!a||!t.skills.includes(n.skill)){tm(e,t,{type:`attack`,target:n.target},r);return}if(t.mp<a.mp){r.push({t:`nomp`,u:t.id}),tm(e,t,{type:`attack`,target:n.target},r);return}t.mp-=a.mp;let o=[`phys`,`mag`,`drain`,`pop`,`debuff`,`sleep`,`sap`].includes(a.kind),s=[];if(a.tgt===`self`)s=[t];else if(a.tgt===`all`)s=Kp(o?qp(e,t):Jp(e,t));else if(a.tgt===`allies`)s=Kp(Jp(e,t));else if(a.tgt===`rand3`){let n=Kp(qp(e,t));s=n.length?[0,1,2].map(()=>n[Math.floor(i()*n.length)]):[]}else if(a.kind===`revive`){let r=Yp(e,n.target);s=[r&&r.hp<=0&&!r.gone&&r.side===t.side?r:Jp(e,t).find(e=>e.hp<=0&&!e.gone)].filter(Boolean)}else{let r=$p(e,t,n.target,o);s=r?[r]:[]}if(r.push({t:`act`,u:t.id,kind:`skill`,skill:n.skill,targets:s.map(e=>e.id)}),!s.length)r.push({t:`miss`,u:t.id});else{for(let n of s)if(!(n.hp<=0&&a.kind!==`revive`))switch(a.kind){case`phys`:case`pop`:{if(i()<.03){r.push({t:`miss`,u:n.id});break}let o=_p(t,n,a.pow,a.el,i);a.def&&n.hp>0&&(n.buffs.def=Math.max(-2,n.buffs.def+a.def)),em(e,r,t,n,o),a.def&&n.hp>0&&r.push({t:`buff`,u:n.id,stat:`def`,amt:a.def}),a.poison&&n.hp>0&&i()<a.poison*(n.res.poison||1)&&(n.status.poison=4,r.push({t:`status`,u:n.id,st:`poison`,on:!0}));break}case`mag`:em(e,r,t,n,vp(t,n,a.pow,a.el,i)),a.poison&&n.hp>0&&i()<a.poison*(n.res.poison||1)&&(n.status.poison=4,r.push({t:`status`,u:n.id,st:`poison`,on:!0}));break;case`drain`:{let o=_p(t,n,a.pow,a.el,i);em(e,r,t,n,o);let s=Math.min(t.maxHp-t.hp,Math.ceil(o.dmg/2));s>0&&t.hp>0&&(t.hp+=s,r.push({t:`heal`,u:t.id,amt:s}));break}case`sap`:{let e=Math.min(n.mp,6+Math.floor(t.wis/4));n.mp-=e,t.mp=Math.min(t.maxMp,t.mp+e),r.push({t:`mp`,u:t.id,amt:e,from:n.id});break}case`heal`:{let e=Math.min(n.maxHp-n.hp,yp(t,a.pow));n.hp+=e,r.push({t:`heal`,u:n.id,amt:e});break}case`revive`:n.hp=Math.max(1,Math.floor(n.maxHp*a.pow)),r.push({t:`revive`,u:n.id,amt:n.hp});break;case`cure`:(n.status.poison||n.status.sleep)&&(n.status={poison:0,sleep:0},r.push({t:`status`,u:n.id,st:`cure`,on:!1}));break;case`buff`:case`debuff`:{let e=Tf(n.buffs[a.stat]+a.amt,-2,2);if(e===n.buffs[a.stat]){r.push({t:`miss`,u:n.id});break}n.buffs[a.stat]=e,r.push({t:`buff`,u:n.id,stat:a.stat,amt:a.amt});break}case`sleep`:{let e=a.chance*(n.boss?.25:1)*(n.res.dark<1?.6:1);!n.status.sleep&&i()<e?(n.status.sleep=3,r.push({t:`status`,u:n.id,st:`sleep`,on:!0})):r.push({t:`miss`,u:n.id});break}}if(a.recoil&&t.hp>0){let e=Math.max(1,Math.floor(t.maxHp*a.recoil));t.hp=Math.max(1,t.hp-e),r.push({t:`dmg`,u:t.id,from:t.id,amt:e,recoil:!0})}a.kind===`pop`&&(t.hp=0,r.push({t:`faint`,u:t.id}),t.side===`E`&&e.defeated.push(t.id))}}function nm(e,t){return e.over?!0:(Kp(e.enemies).length?Kp(e.allies).length||(e.over=`lose`):e.over=`win`,e.over&&t.push({t:`end`,over:e.over}),!!e.over)}function rm(e,t={},{skipAllies:n=!1}={}){let r=[];if(e.over)return r;e.round++;let i=[...n?[]:Kp(e.allies),...Kp(e.enemies)],a=new Map;for(let n of i){let r=n.side===`A`&&t[n.id]||Qp(e,n);a.set(n.id,r),r.type===`defend`&&(n.defending=!0)}let o=i.map(t=>[t,a.get(t.id).type===`defend`?1e9:t.agi*gp(t.buffs.agi)*(.8+e.rand()*.4)]).sort((e,t)=>t[1]-e[1]).map(e=>e[0]);for(let t of o)if(!(t.hp<=0||t.gone)){if(t.status.sleep){if(e.rand()<.4||t.status.sleep<=1)t.status.sleep=0,r.push({t:`wake`,u:t.id});else{t.status.sleep--,r.push({t:`sleeping`,u:t.id});continue}}if(tm(e,t,a.get(t.id),r),nm(e,r))return r}for(let t of[...e.allies,...e.enemies])if(t.defending=!1,t.hp>0&&!t.gone&&t.status.poison){let n=Math.max(1,Math.floor(t.maxHp*(t.boss?.03:.08)));t.hp=Math.max(0,t.hp-n),t.status.poison--,r.push({t:`dmg`,u:t.id,amt:n,poison:!0}),t.hp<=0?(r.push({t:`faint`,u:t.id}),t.side===`E`&&e.defeated.push(t.id)):t.status.poison||r.push({t:`status`,u:t.id,st:`poison`,on:!1})}return nm(e,r),n||Hp(e,r),!e.over&&e.round>=200&&(e.over=`timeout`,r.push({t:`end`,over:`timeout`})),r}function im(e,t){let n=[],r=Yp(e,t);if(!r||r.hp<=0||r.gone)return n;let i=Wp(e);e.items.cookie>0&&(e.items.cookie--,e.itemsUsed.cookie=(e.itemsUsed.cookie||0)+1,n.push({t:`act`,u:`A0`,kind:`item`,item:`cookie`,target:r.id}));let a=hp(Kp(e.allies),r,i);n.push({t:`scoutshow`,units:Kp(e.allies).map(e=>e.id),target:r.id,chance:a});let o=e.rand()<a;return n.push({t:`scout`,u:r.id,ok:o,chance:a}),o?(r.gone=!0,e.scouted.push(r.id),Kp(e.enemies).length||(e.over=`win`,n.push({t:`end`,over:`win`})),n):(!r.enraged&&e.rand()<.3&&(r.enraged=!0,n.push({t:`enrage`,u:r.id})),e.round--,n.push(...rm(e,{},{skipAllies:!0})),n)}function am(e){if(e.boss)return 0;let t=Kp(e.allies).reduce((e,t)=>e+t.agi,0)/Math.max(1,Kp(e.allies).length),n=Kp(e.enemies).reduce((e,t)=>e+t.agi,0)/Math.max(1,Kp(e.enemies).length);return Tf(.55+(t-n)/(t+n+1)*.8,.25,.95)}function om(e){let t=[],n=e.rand()<am(e);return t.push({t:`run`,ok:n}),n?(e.over=`run`,t.push({t:`end`,over:`run`}),t):(e.round--,t.push(...rm(e,{},{skipAllies:!0})),t)}function sm(e,t){e.allies.forEach((e,n)=>{let r=t[n];r&&(r.hp=e.hp,r.mp=e.mp)})}var cm=t({PARTY_MAX:()=>3,RANCH_MAX:()=>120,SAVE_KEY:()=>lm,VERSION:()=>1,addMon:()=>pm,applyBattle:()=>Lm,bossGroup:()=>Om,buy:()=>ym,chestLoot:()=>Im,deserialize:()=>Wm,doFuse:()=>wm,floorSeed:()=>Tm,guardianLoot:()=>Pm,healAll:()=>vm,measure:()=>hm,newGame:()=>um,partyMons:()=>gm,ranchFull:()=>fm,ranchMons:()=>_m,release:()=>Cm,removeFromParty:()=>Sm,serialize:()=>Hm,setParty:()=>bm,slimeCount:()=>dm,softness:()=>km,starJelly:()=>Mm,starPrice:()=>jm,strength:()=>mm,stumbled:()=>Nm,swapIntoParty:()=>xm,takeLoot:()=>Fm,wildGroup:()=>Dm,wildLevel:()=>Em}),lm=`slime.save`;function um(e=Tp[0],t=Date.now()%1e9){let n={v:1,seed:t,gold:80,items:{herb:6,cookie:3},mons:{},party:[],nextUid:1,seen:{},owned:{},guardian:{},fusions:0,battles:0,won:0,scouts:0,strongest:0,fast:!1,stumble:{step:0,n:0}};return pm(n,e,5),n}var dm=e=>Object.keys(e.mons).length,fm=e=>dm(e)>=120;function pm(e,t,n=1,r={}){let i={...dp(t,n,e.nextUid++,r.plus||0),...r,uid:e.nextUid-1};return r.hp!=null&&(i.hp=Math.max(1,Math.min(ap(i).hp,r.hp))),e.mons[i.uid]=i,e.seen[t]=1,e.owned[t]=1,e.party.length<3&&e.party.push(i.uid),hm(e),i}function mm(e){let t=ap(e);return t.atk+t.def+t.agi+t.wis+Math.round((t.hp+t.mp)/3)}function hm(e){for(let t of Object.values(e.mons))e.strongest=Math.max(e.strongest,mm(t))}var gm=e=>e.party.map(t=>e.mons[t]).filter(Boolean),_m=e=>Object.values(e.mons).filter(t=>!e.party.includes(t.uid)).sort((e,t)=>e.uid-t.uid);function vm(e){for(let t of Object.values(e.mons)){let e=ap(t);t.hp=e.hp,t.mp=e.mp}}function ym(e,t,n=1){let r=Wf[t].price*n;return e.gold<r?!1:(e.gold-=r,e.items[t]=(e.items[t]||0)+n,!0)}function bm(e,t){let n=t.filter(t=>e.mons[t]).slice(0,3);return n.length?(e.party=[...new Set(n)],!0):!1}function xm(e,t,n){if(!e.mons[t])return;let r=e.party.indexOf(t);r>=0?n<e.party.length&&([e.party[r],e.party[n]]=[e.party[n],e.party[r]]):n>=e.party.length?e.party.push(t):e.party[n]=t}function Sm(e,t){e.party.length>1&&(e.party=e.party.filter(e=>e!==t))}function Cm(e,t){return e.party.includes(t)&&e.party.length<=1?!1:(e.party=e.party.filter(e=>e!==t),delete e.mons[t],!0)}function wm(e,t,n,r,i=0){let a=e.mons[t],o=e.mons[n];if(!a||!o||t===n)throw Error(`bad parents`);if(a.lv<10||o.lv<10)throw Error(`too young`);let{child:s,special:c}=fp(a,o,r,e.nextUid++,i),l=e.party.indexOf(t)>=0?e.party.indexOf(t):e.party.indexOf(n);return e.party=e.party.filter(e=>e!==t&&e!==n),delete e.mons[t],delete e.mons[n],e.mons[s.uid]=s,l>=0?e.party.splice(Math.min(l,e.party.length),0,s.uid):e.party.length<3&&e.party.push(s.uid),e.party.length||e.party.push(s.uid),e.seen[s.sid]=1,e.owned[s.sid]=1,e.fusions++,hm(e),{child:s,special:c}}var Tm=(e,t,n,r)=>Sf(`${e.seed}:${t}:${n}:${r}`);function Em(e,t,n){return Sp(e).lv+Math.floor(t*.8)+Math.floor(n()*(e===1?2:3))}function Dm(e,t,n,r=null){let i=wf(n),a=Sp(e),o=e===1&&t===0?1+ +(i()<.45):1+Math.floor(i()*(e<=2?2.4:3)),s=[];for(let n=0;n<Math.min(3,o);n++){let o=n===0&&r?r:a.pool[Math.floor(i()*a.pool.length)];s.push({sid:o,lv:Em(e,t,i)})}return s}function Om(e){let t=Sp(e),n=t.lv+t.floors+2,r=t.pool,i=wf(e*977);return[{sid:r[Math.floor(i()*r.length)],lv:n-3},{sid:t.boss,lv:n,boss:!0,norm:r.reduce((e,t)=>{let r=ap({sid:t,lv:n,plus:0});return e+r.atk+r.def+r.agi+r.wis},0)/r.length},{sid:r[Math.floor(i()*r.length)],lv:n-3}]}var km=(e,t)=>Am[kp(t)-1]*(e.stumble.step===t?Math.max(.55,1-.12*e.stumble.n):1),Am=[.84,.87,.93,.95,1.05,1.08,1.08,1.05,1,.95],jm=e=>200*(e.plus+1);function Mm(e,t){let n=e.mons[t];return!n||n.plus>=99||e.gold<jm(n)?!1:(e.gold-=jm(n),n.plus++,vm(e),hm(e),!0)}function Nm(e,t){e.stumble={step:t,n:e.stumble.step===t?e.stumble.n+1:1};let n=Math.min(200,Math.floor(e.gold/10));return e.gold-=n,vm(e),n}var Pm=e=>({gold:60+e*60,item:e>=5?`candy`:`cookie`,n:2});function Fm(e,t,n=1){t.gold&&(e.gold+=t.gold*n),t.item&&(e.items[t.item]=(e.items[t.item]||0)+t.n*n)}function Im(e,t){let n=wf(t),r=n();return r<.4?{gold:Math.floor((10+e*12)*(.7+n()*.6))}:r<.65?{item:e>=5?`bigherb`:`herb`,n:1+Math.floor(n()*2)}:r<.8?{item:`cookie`,n:1+Math.floor(n()*2)}:r<.92?{item:`dewdrop`,n:1}:{item:`candy`,n:1}}function Lm(e,t){let n=gm(e);t.allies.forEach((e,t)=>{let r=n[t];r&&(r.hp=e.hp,r.mp=e.mp)});for(let[n,r]of Object.entries(t.itemsUsed))e.items[n]=Math.max(0,(e.items[n]||0)-r);for(let n of t.enemies)e.seen[n.sid]=1;let r={xp:0,gold:0,ups:[],joined:[]};if(e.battles++,t.over!==`win`)return r;e.won++;for(let e of t.defeated){let n=t.enemies[+e.slice(1)];r.xp+=sp(n),r.gold+=cp(n)}e.gold+=r.gold,n.forEach(e=>{let t=e.lv,n=up(e,e.hp>0?r.xp:Math.floor(r.xp/2));n.length&&r.ups.push({uid:e.uid,from:t,to:e.lv,learned:n.flatMap(e=>e.learned)})});for(let n of t.scouted){let i=t.enemies[+n.slice(1)];i.sid!==`still_lord`&&(fm(e)?(r.full=!0,e.owned[i.sid]=1,e.scouts++):(r.joined.push(pm(e,i.sid,i.lv,{hp:i.hp})),e.scouts++))}return hm(e),r}var Rm=e=>(e.startsWith(`spooky`)?100:0)+Number(e.split(`_`)[1]),zm=new Map(Jf.map(e=>[Rm(e.id),e.id])),Bm=e=>{let t=Array(50).fill(0);for(let n of Object.keys(e))if(Yf.has(n)&&n!==`still_lord`){let e=Rm(n)-1;t[e>>2]|=1<<(e&3)}return t.map(e=>e.toString(16)).join(``)},Vm=e=>{let t={};if(typeof e==`string`)for(let[n,r]of zm)parseInt(e[n-1>>2]||`0`,16)&1<<(n-1&3)&&(t[r]=1);return t};function Hm(e){return JSON.stringify({v:1,seed:e.seed,gold:e.gold,items:e.items,party:e.party,nextUid:e.nextUid,fast:+!!e.fast,mons:Object.values(e.mons).map(e=>[e.uid,Rm(e.sid),e.lv,e.xp,e.plus,e.hp,e.mp,Ip.indexOf(e.tactic),...e.extra.map(e=>Vf.indexOf(e))]),seen:Bm(e.seen),owned:Bm(e.owned),guardian:Object.keys(e.guardian).map(Number),stumble:[e.stumble.step,e.stumble.n],friends:Object.keys(e.owned).length,strongest:e.strongest,fusions:e.fusions,won:e.won,battles:e.battles,scouts:e.scouts})}var Um=(e,t,n,r=t)=>Number.isFinite(e)?Math.max(t,Math.min(n,Math.floor(e))):r;function Wm(e){let t;try{t=JSON.parse(e)}catch{return null}if(!t||typeof t!=`object`||!Array.isArray(t.mons))return null;let n={v:1,seed:Um(t.seed,0,1e9),gold:Um(t.gold,0,1e9),items:{},mons:{},party:[],nextUid:1,fast:!!t.fast,seen:Vm(t.seen),owned:Vm(t.owned),guardian:{},stumble:{step:Um(t.stumble?.[0],0,99),n:Um(t.stumble?.[1],0,9)},fusions:Um(t.fusions,0,1e6),battles:Um(t.battles,0,1e6),won:Um(t.won,0,1e6),scouts:Um(t.scouts,0,1e6),strongest:Um(t.strongest,0,1e6)};for(let e of Object.keys(Wf))n.items[e]=Um(t.items?.[e],0,999);for(let e of Array.isArray(t.guardian)?t.guardian:[])n.guardian[e]=1;for(let e of t.mons.slice(0,120)){if(!Array.isArray(e)||!zm.has(e[1]))continue;let t={uid:Um(e[0],1,1e9),sid:zm.get(e[1]),lv:Um(e[2],1,99),xp:Um(e[3],0,1e7),plus:Um(e[4],0,99),extra:e.slice(8,10).map(e=>Vf[e]).filter(Boolean),tactic:Ip[e[7]]||`wise`},r=ap(t);t.hp=Um(e[5],0,r.hp,r.hp),t.mp=Um(e[6],0,r.mp,r.mp),n.mons[t.uid]=t,n.seen[t.sid]=1,n.owned[t.sid]=1,n.nextUid=Math.max(n.nextUid,t.uid+1)}if(n.party=(Array.isArray(t.party)?t.party:[]).filter(e=>n.mons[e]).slice(0,3),!n.party.length){let e=Object.keys(n.mons)[0];if(!e)return null;n.party=[+e]}return hm(n),n}var Gm=V,Km=Math.PI*2,q=Math.PI,qm=new Gm(0,1,0),Jm=new Gm(0,0,1),Ym=(e,t,n)=>Math.max(t,Math.min(n,e)),Xm=(e,t,n)=>{let r=Ym((n-e)/(t-e),0,1);return r*r*(3-2*r)},Zm=e=>{let t=Math.sin(e*12.9898+4.1)*43758.5453;return t-Math.floor(t)};function Qm(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var $m=e=>{let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return t>>>0},eh=(e,t,n)=>`#`+new yn(e).lerp(new yn(t),n).getHexString(),th=(()=>{let e=new Ur(new Uint8Array([95,95,95,255,178,178,178,255,255,255,255,255]),3,1);return e.minFilter=e.magFilter=a,e.needsUpdate=!0,e})(),nh=new Map,rh=(e,t)=>(nh.has(e)||nh.set(e,t()),nh.get(e)),ih=()=>rh(`vc`,()=>new io({color:`#ffffff`,vertexColors:!0,gradientMap:th})),ah=e=>rh(`vcg`+e,()=>new io({color:`#ffffff`,vertexColors:!0,gradientMap:th,transparent:!0,opacity:e,depthWrite:!1})),oh=e=>rh(`bk`+e,()=>new io({color:e,gradientMap:th,side:1})),sh=e=>rh(`ds`+e,()=>new io({color:e,gradientMap:th,side:2})),ch=(e,t)=>rh(`gw`+e+t,()=>new Or({color:e,transparent:!0,opacity:t,depthWrite:!1})),lh=(e,t)=>rh(`au`+e+t,()=>new Or({color:e,transparent:!0,opacity:t,depthWrite:!1,side:1})),J={unlit:!0};function Y(e,t,n,r,i,a={}){let o=new Br(t,a.m||(a.unlit?Bu(n):zu(n)));return r&&o.position.set(r[0],r[1],r[2]),i!==void 0&&(typeof i==`number`?o.scale.setScalar(i):o.scale.set(i[0],i[1],i[2])),a.r&&o.rotation.set(a.r[0],a.r[1],a.r[2]),o.castShadow=!a.unlit&&!a.noShadow,a.ol&&Uu(o,a.ol===!0?.02:a.ol),e.add(o),o}var X=(e,t=[0,0,0])=>{let n=new fn;return n.position.set(t[0],t[1],t[2]),e.add(n),n},uh={body:[64,44]},Z={ball:Wu.ball,lo:Wu.ballLo,cyl:Wu.cyl,cone:Wu.cone,cap:Wu.cap,cone5:new yi(1,1,5),cone8:new yi(1,1,8),cone6:new yi(1,1,6),cyl8:new vi(1,1,1,10),frust:new vi(.7,1,1,20),dome:new Ka(1,32,12,0,Km,0,q/2),oct:new Va(1,0),ico:new za(1,0),box:new hi(1,1,1)},dh=new Map,fh=(e,t,n=Km,r=10)=>{let i=[e,t,n].join();return dh.has(i)||dh.set(i,new qa(e,t,8,Math.max(12,Math.round(36*n/Km)),n)),dh.get(i)};function ph(e,t=.04,n=.01){let r=new Ia(new Qi(e.map(([e,t])=>new B(e,t))),{depth:t,bevelEnabled:n>0,bevelThickness:n,bevelSize:n,bevelSegments:2,curveSegments:8});return r.translate(0,0,-t/2),r.deleteAttribute(`normal`),r.deleteAttribute(`uv`),r=Iu(r),r.computeVertexNormals(),r}var mh=(e,t)=>{let n=[];for(let r=0;r<e;r++){let i=r/e*Km,a=t(i);n.push([Math.cos(i)*a,Math.sin(i)*a])}return n},hh=(e,t,n=0,r=0,i=32)=>{let a=[];for(let o=0;o<i;o++){let s=o/i*Km;a.push([n+e*Math.cos(s),r+t*Math.sin(s)])}return a},gh=(e,t,n,r,i,a,o=12)=>{let s=[];for(let c=0;c<=o;c++){let l=i+(a-i)*c/o;s.push([n+e*Math.cos(l),r+t*Math.sin(l)])}return s},_h={heart:(()=>{let e=[];for(let t=0;t<40;t++){let n=t/40*Km;e.push([Math.sin(n)**3,(13*Math.cos(n)-5*Math.cos(2*n)-2*Math.cos(3*n)-Math.cos(4*n))/16+.1])}return e})(),star:(()=>{let e=[];for(let t=0;t<10;t++){let n=q/2+t/10*Km,r=t%2?.45:1;e.push([Math.cos(n)*r,Math.sin(n)*r])}return e})(),spark:(()=>{let e=[];for(let t=0;t<8;t++){let n=q/2+t/8*Km,r=t%2?.22:1;e.push([Math.cos(n)*r,Math.sin(n)*r])}return e})(),flower:mh(50,e=>.6+.4*Math.abs(Math.cos(2.5*e))),leaf:Gu([[0,0],[.3,.2],[.65,.16],[1,0],[.65,-.14],[.3,-.16]],6),flame:Gu([[-.09,0],[.09,0],[.13,.16],[.05,.3],[.13,.46],[.1,.62],[.02,.78],[-.01,.6],[-.08,.44],[-.02,.32],[-.13,.16]],6).map(([e,t])=>[e*1.6,t*1.3-.5]),bolt:[[-.15,1],[.35,1],[.08,.25],[.4,.25],[-.25,-1],[-.02,-.1],[-.35,-.1]],zed:[[-.5,.5],[.5,.5],[.5,.3],[-.15,-.3],[.5,-.3],[.5,-.5],[-.5,-.5],[-.5,-.3],[.15,.3],[-.5,.3]],wing:Gu([[0,0],[.3,.25],[.7,.45],[1,.42],[.85,.18],[.95,.06],[.7,-.04],[.75,-.18],[.45,-.14],[.2,-.12]],6),bat:Gu([[0,0],[.45,.35],[.95,.42],[.85,.1],[.65,.16],[.6,-.1],[.38,.02],[.25,-.2]],6),blade:[[-.06,0],[.06,0],[.06,.45],[.02,.6],[-.06,.72]],mustache:Gu([[0,.05],[.25,.12],[.5,.05],[.7,.18],[.62,-.05],[.4,-.1],[.15,-.06],[0,-.04],[-.15,-.06],[-.4,-.1],[-.62,-.05],[-.7,.18],[-.5,.05],[-.25,.12]],4),note:[[0,0],[.12,0],[.12,.62],[.42,.5],[.42,.66],[.12,.82],[0,.82]],pad:(()=>{let e=[];for(let t=0;t<=40;t++){let n=.35+t/40*(Km-.7);e.push([Math.cos(n),Math.sin(n)])}return e.push([.1,0]),e})(),leaves5:mh(40,e=>.35+.65*Math.abs(Math.cos(2.5*e))**3),snow:(()=>{let e=[];for(let t=0;t<12;t++){let n=t/12*Km,r=t%2?.3:1;e.push([Math.cos(n)*r,Math.sin(n)*r])}return e})()},vh=new Map,yh=(e,t=.04,n=.01)=>{let r=e+t+n;return vh.has(r)||vh.set(r,ph(_h[e],t,n)),vh.get(r)},bh=new Map;function xh(e){if(bh.has(e))return bh.get(e);let t=new Lt,n=new pt,r=new qt,i=(e,i,a,o=[0,0,0])=>e.clone().applyMatrix4(t.compose(new Gm(...i),n.setFromEuler(r.set(...o)),new Gm(...a))),a=new Ka(1,16,12),o=new vi(1,1,1,12),s;if(e===`bone`)s=Pu([i(o,[0,0,0],[.045,.5,.045]),...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([e,t])=>i(a,[e*.04,t*.25,0],[.058,.058,.058]))]);else if(e===`ribs`){let e=[i(o,[0,.02,-.2],[.035,.62,.035])];for(let t=0;t<4;t++){let n=1-t*.1,r=q*1.45,i=new qa(.2*n,.028,8,24,r);i.rotateX(q/2),i.rotateY(q/2+r/2),i.translate(0,.2-t*.12,-.2+.2*n),e.push(i)}s=Pu(e.map(e=>(e.deleteAttribute(`uv`),e)))}else e===`skull`?s=Pu([i(a,[0,.05,0],[.3,.27,.29]),i(a,[0,-.15,.06],[.2,.14,.2])]):e===`fish`&&(s=Pu([i(a,[0,0,0],[.22,.13,.08]),i(new yi(1,1,12),[-.27,0,0],[.12,.16,.04],[0,0,q/2])].map(e=>(e.deleteAttribute(`uv`),e))));return s.computeVertexNormals(),bh.set(e,s),s}function Sh(e,t=.025){let n=new Wa(new Qi(e.map(([e,t])=>new B(e,t))),4),r=n.index.array,i=n.attributes.position,a=[];for(let e=0;e<r.length;e+=3)a.push([0,1,2].map(t=>[i.getX(r[e+t]),i.getY(r[e+t])]));for(let e=0;e<6;e++){let e=[],n=!1;for(let[r,i,o]of a){if(Math.max(Math.hypot(r[0]-i[0],r[1]-i[1]),Math.hypot(i[0]-o[0],i[1]-o[1]),Math.hypot(o[0]-r[0],o[1]-r[1]))<=t){e.push([r,i,o]);continue}n=!0;let a=(e,t)=>[(e[0]+t[0])/2,(e[1]+t[1])/2],s=a(r,i),c=a(i,o),l=a(o,r);e.push([r,s,l],[s,i,c],[l,c,o],[s,c,l])}if(a=e,!n)break}let o=new Float32Array(a.length*9),s=0;for(let e of a)for(let t of e)o[s++]=t[0],o[s++]=t[1],o[s++]=0;let c=new gr;return c.setAttribute(`position`,new tr(o,3)),n.dispose(),Iu(c)}function Ch(e,t){let n=0;for(let t=0;t<e.length;t++){let r=e[t],i=e[(t+1)%e.length];n+=r[0]*i[1]-i[0]*r[1]}let r=n>0?1:-1;return e.map((n,i)=>{let a=e[(i-1+e.length)%e.length],o=e[(i+1)%e.length],s=o[0]-a[0],c=o[1]-a[1],l=Math.hypot(s,c)||1;return s/=l,c/=l,[n[0]+c*t*r,n[1]-s*t*r]})}function wh(e,t,n=t){let r=[],i=[];for(let a=0;a<e.length;a++){let o=e[Math.max(0,a-1)],s=e[Math.min(e.length-1,a+1)],c=s[0]-o[0],l=s[1]-o[1],u=Math.hypot(c,l)||1;c/=u,l/=u;let d=(t+(n-t)*(a/Math.max(1,e.length-1)))/2;r.push([e[a][0]-l*d,e[a][1]+c*d]),i.push([e[a][0]+l*d,e[a][1]-c*d])}return r.concat(i.reverse())}var Th=(e,t)=>e.map(([e,n])=>[e*Math.cos(t)-n*Math.sin(t),e*Math.sin(t)+n*Math.cos(t)]),Eh=(e,t,n=t,r=0,i=0)=>e.map(([e,a])=>[r+e*t,i+a*n]),Dh=new cs,Oh=new Gm,kh=new Gm,Ah=new gt;function jh(e,t,n){Dh.set(t,n),Dh.far=60;let r=Dh.intersectObjects(e,!1)[0];if(!r)return null;let i=r.face.normal.clone();return Ah.getNormalMatrix(r.object.matrixWorld),i.applyMatrix3(Ah).normalize(),i.dot(n)>0&&i.negate(),{p:r.point.clone(),n:i}}function Mh(e,t,{len:n=.6,r0:r=.06,r1:i=.02,color:a=`#888888`,rings:o=12,sides:s=8,ol:c=.018,unlit:l=!1,m:u}){let d=o*s+1,f=new Float32Array(d*3),p=new Float32Array(d*3),m=[];for(let e=0;e<o-1;e++)for(let t=0;t<s;t++){let n=e*s+t,r=e*s+(t+1)%s,i=n+s,a=r+s;m.push(n,r,i,r,a,i)}let h=(o-1)*s,g=o*s;for(let e=0;e<s;e++)m.push(h+e,h+(e+1)%s,g);let _=new gr;_.setAttribute(`position`,new tr(f,3)),_.setAttribute(`normal`,new tr(p,3)),_.setIndex(m),_.boundingSphere=new cr(new Gm,n+r+.1),e.own.push(_);let v=new Br(_,u||(l?Bu(a):zu(a)));v.castShadow=!l,c&&Uu(v,c),t.add(v);let y=new Float32Array(o),b=n/(o-1),x=new Float32Array(s),S=new Float32Array(s);for(let e=0;e<s;e++)x[e]=Math.cos(e/s*Km),S[e]=Math.sin(e/s*Km);let C={mesh:v,h:y,tipX:0,tipY:0,tipH:0,curl(e,t,n=0,r=0,i=0,a=0){let s=e,c=2/(o*o);for(let e=0;e<o;e++)y[e]=s,s+=(t+n*Math.sin(r*i-e*.6+a))*(e+1)*c;return C},pose(){let e=0,t=0;for(let n=0;n<o;n++){n>0&&(e+=Math.cos(y[n-1])*b,t+=Math.sin(y[n-1])*b);let a=n===0?y[0]:(y[n-1]+y[n])*.5,c=-Math.sin(a),l=Math.cos(a),u=r+(i-r)*(n/(o-1));for(let r=0;r<s;r++){let i=x[r]*c,a=x[r]*l,o=S[r],d=(n*s+r)*3;f[d]=e+i*u,f[d+1]=t+a*u,f[d+2]=o*u,p[d]=i,p[d+1]=a,p[d+2]=o}}let n=y[o-1],a=g*3;return f[a]=e+Math.cos(n)*i*1.2,f[a+1]=t+Math.sin(n)*i*1.2,f[a+2]=0,p[a]=Math.cos(n),p[a+1]=Math.sin(n),p[a+2]=0,C.tipX=e,C.tipY=t,C.tipH=n,_.attributes.position.needsUpdate=!0,_.attributes.normal.needsUpdate=!0,C}};return C}function Nh(e,t,{jag:n=0,seg:r=32}={}){let i=new Ba(t.map(([e,t])=>new B(e,t)),r);if(n){let e=i.attributes.position,r=t[t.length-1][1];for(let t=0;t<e.count;t++)if(Math.abs(e.getY(t)-r)<1e-4){let i=Math.atan2(e.getZ(t),e.getX(t));e.setY(t,r+n*(Math.abs((i/Km*14+10)%1-.5)*2-.5))}i.computeVertexNormals()}return e.own.push(i),i}var Ph={mound:(e,t,n)=>{let r=1+.28*Math.max(0,-t);return[e*.8*r,t>0?t*.82:t*.32,n*.7*r]},dome:(e,t,n)=>{let r=(1+.22*Math.max(0,-t))*(1-.1*Math.max(0,t));return[e*.6*r,t>0?t*1.1:t*.3,n*.56*r]},puddle:(e,t,n,r)=>{let i=(1+.2*Math.max(0,-t))*(1+.06*Math.sin(7*r)*(1-Math.abs(t)));return[e*.98*i,t>0?t*.5:t*.14,n*.86*i]},cube:(e,t,n)=>{let r=e=>Math.sign(e)*Math.abs(e)**.45,i=1+.1*Math.max(0,-t);return[r(e)*.62*i,t>0?r(t)*.95:r(t)*.2,r(n)*.56*i]},egg:(e,t,n)=>{let r=1+.12*Math.max(0,-t)-.22*Math.max(0,t)**2;return[e*.62*r,t>0?t*1.05:t*.4,n*.58*r]},pear:(e,t,n)=>{let r=1-.42*Xm(0,.7,t)+.05*Math.max(0,-t);return[e*.75*r,t>0?t*1.2:t*.32,n*.68*r]},lumpy:(e,t,n)=>{let r=1+.09*Math.sin(e*6+1)*Math.cos(n*5+t*4)+.06*Math.sin(t*8+e*4+2)+.05*Math.cos(n*7-e*3),i=(1+.25*Math.max(0,-t))*r;return[e*.8*i,t>0?t*.85*r:t*.32,n*.7*i]},star:(e,t,n,r)=>{let i=1+.55*Math.max(0,Math.cos(5*(r+q/2)))**1.5*(1-.6*Math.abs(t));return[e*.62*i,(t>0?t*.66:t*.2)/i**1.2,n*.62*i]},twin:(e,t,n)=>{let r=1+.25*Math.max(0,-t),i=Math.exp(-((e-.45)**2)/.06)+Math.exp(-((e+.45)**2)/.06);return[e*.85*r,t>0?t*(.55+.4*i):t*.3,n*.68*r]},bean:(e,t,n)=>{let r=1+.2*Math.max(0,-t);return[e*.95*r,t>0?t*.62:t*.26,n*.56*r]},mochi:(e,t,n)=>{let r=1+.14*(1-t*t),i=1+.15*Math.max(0,-t);return[e*.76*r*i,t>0?t*.62:t*.24,n*.68*r*i]},slug:(e,t,n)=>{let r=Math.exp(-((n-.45)**2)/.1);return[e*.55*(1+.25*Math.max(0,-t)),t>0?t*.42+.5*r*Math.sqrt(t):t*.2,n*.95]},ghost:(e,t,n,r)=>Fh(e,t,n,r,.08),bell:(e,t,n,r)=>Fh(e,t,n,r,.4),scoop:(e,t,n,r)=>{let i=t<-.2?1+.1*Math.sin(8*r)*(-t-.2):1;return[e*.62*i,t>0?t*.6:t*.45,n*.6*i]},melt:(e,t,n,r)=>{let i=Math.max(0,-t),a=1+.75*i**.7,o=1+.12*Math.sin(5*r+1)*i;return[e*.58*a*o,t>0?t*.85:t*.12,n*.54*a*o]},pudding:(e,t,n)=>{let r=Math.hypot(e,n),i=r>1e-6?r**.4/r:0,a=Math.sign(t)*Math.abs(t)**.4,o=.66-.1*a;return[e*i*o,a>0?a*.8:a*.12,n*i*o]},lean:(e,t,n)=>{let r=1+.26*Math.max(0,-t),i=t>0?t*.95:t*.3;return[e*.7*r+.22*Math.max(0,t)**2,i,n*.62*r]},ball:(e,t,n)=>[e*.62,t>0?t*.62:t*.52,n*.6]};function Fh(e,t,n,r,i){if(t>=0)return[e*.6,t*.75,n*.56];let a=-t,o=Math.hypot(e,n)||1e-6,s=e/o,c=n/o,l=.07*Math.sin(6*r),u,d;if(a<.85)u=.6*(1+i*a*a),d=-.62*a/.85+l*(a/.85)**3;else{let e=(1-a)/.15;u=.6*(1+i*.72)*e,d=-.62+l*e+.08*(1-e)}return[s*u,d,c*u*.93]}function Ih(e,t,n=1,r=n,i=1){let a=new Ka(1,uh.body[0],uh.body[1]);a.deleteAttribute(`uv`),a.deleteAttribute(`normal`),a=Iu(a);let o=a.attributes.position,s=t.wob||0,c=i+t._seed%97;for(let t=0;t<o.count;t++){let i=o.getX(t),a=o.getY(t),l=o.getZ(t),[u,d,f]=e(i,a,l,Math.atan2(l,i));if(s){let e=1+s*(Math.sin(i*5+c)*Math.cos(l*4+a*3+c)+.5*Math.sin(a*7+i*3+c*2));u*=e,f*=e,d>0&&(d*=e)}o.setXYZ(t,u*n,d*r,f*n)}return a.computeVertexNormals(),a.computeBoundingBox(),a}function Lh(e,t,n){let r=e.R,i=t.attributes.position,a=i.count,o=new Float32Array(a*3),s=e.bodyH,c=e.base,l=new yn(r.c||`#7fd36a`),u=new yn(r.c2||eh(r.c||`#7fd36a`,`#ffffff`,.5)),d=new yn(r.c3||r.c2||`#ffffff`),f=new yn,p=new Gm,m=r.pat,h=r.n||0,g=Qm(r._seed+7),_=e.Wmax,v=[];if(m===`spots`||m===`cow`)for(let e=0;e<(m===`cow`?7:h||10);e++){let e=new Gm(g()*2-1,g()*1.6-.5,g()*2-1).normalize(),t=m===`cow`?.35+g()*.25:.16+g()*.12;e.z>.55&&e.y<.5&&e.y>-.3&&(e.z*=-1),v.push([e,Math.cos(t+.03),Math.cos(t-.03)])}for(let e=0;e<a;e++){let t=i.getX(e),a=i.getY(e)+n,g=i.getZ(e),y=(a-c)/s,b=Math.atan2(g,t);p.set(t,a-c-s*.45,g).normalize();let x=0,S=0;switch(m){case`grad`:x=1-Xm(.05,.95,y);break;case`top`:x=Xm(.55,.6,y);break;case`bellyV`:x=(1-Xm(.92,1,(t/(.5*_))**2+((y-.27)/.25)**2))*Xm(.05,.3,p.z);break;case`faceV`:x=(1-Xm(.85,1,(t/(.6*_))**2+((y-(r.fy||.55)+.08)/.3)**2))*Xm(.1,.35,p.z);break;case`stripes`:x=Xm(.25,.4,Math.sin(y*Km*(h||3)));break;case`band`:x=Xm(.32,.35,y)*(1-Xm(.47,.5,y));break;case`melon`:x=Xm(.55,.7,Math.cos(b*(h||8)));break;case`spots`:case`cow`:for(let[e,t,n]of v)x=Math.max(x,Xm(t,n,p.dot(e)));break;case`cap`:{let e=.64-.14*Math.max(0,Math.sin(b*(h||7)+1))**6;x=Xm(e-.015,e+.015,y);break}case`dip`:{let e=.36+.05*Math.sin(b*5+.7);x=1-Xm(e-.015,e+.015,y);break}case`tips`:x=Xm(.8,.9,Math.hypot(t,g)/_);break;case`rot`:{let e=Math.sin(t*7+1)*Math.sin(a*9+2)*Math.sin(g*8+3)+.5*Math.sin(t*13+g*11);x=Xm(.12,.2,e),S=Xm(.5,.58,e);break}case`sole`:x=1-Xm(.12,.17,y);break;case`half`:x=Xm(-.02,.02,t);break;case`tiger`:x=Xm(.6,.75,Math.sin(b*(h||7)+3*Math.sin(y*5)))*Xm(.1,.25,y);break;case`veins`:x=1-Xm(.06,.13,Math.abs(Math.sin(b*(h||5)+2.5*Math.sin(y*7+b*2))));break;case`wrap`:x=Xm(.25,.4,Math.sin((y+t*.35)*Km*(h||3.5)));break;case`rainbow`:f.setHSL(((1-y)*.8+.95)%1,.75,.72)}m!==`rainbow`&&(f.copy(l),x&&f.lerp(u,x),S&&f.lerp(d,S)),f.multiplyScalar(1-.14*(1-Xm(0,.22,y))),o[e*3]=f.r,o[e*3+1]=f.g,o[e*3+2]=f.b}t.setAttribute(`color`,new tr(o,3))}var Rh={cone:.62,cup:.06,pot:.12,plate:.05,eggshell:.07,lily:.05,cloud:.28},zh=(e,t,n=-.3,r=.42,i=.33,a=.46)=>Y(e,Z.lo,`#ffffff`,[n*t,r*t,a*t],[i*t,i*t,.12*t],J),Bh={dot(e,t,n){return Y(e,Z.lo,n||`#141414`,[0,0,0],[t,t*1.2,t*.5],J),zh(e,t),{blink:1}},bead(e,t,n){return Y(e,Z.lo,n||`#141414`,[0,0,0],[t*.6,t*.66,t*.4],J),zh(e,t*.6,-.25,.35,.35,.45),{blink:1}},sparkle(e,t,n){return Y(e,Z.lo,Vu,[0,0,0],[t,t*1.25,t*.5],J),Y(e,Z.lo,n||`#6a7cff`,[0,-t*.42,t*.4],[t*.72,t*.62,t*.2],J),zh(e,t,-.32,.45,.4,.55),zh(e,t,.4,-.22,.17,.58),{blink:1}},white(e,t,n,r,i={}){Uu(Y(e,Z.lo,`#ffffff`,[0,0,0],[t,t*1.1,t*.55],J),.012);let a=X(e,[0,0,t*.47]),o=i.small?.28:.5;return Y(a,Z.lo,n||`#141414`,[0,0,0],[t*o,t*o*1.15,t*.14],J),zh(a,t*o*1.6,-.3,.35,.3,.4),{blink:1,pupil:a,range:t*(i.small?.5:.35)}},wide(e,t,n,r){return Bh.white(e,t,n,r,{small:1})},happy(e,t,n,r,i){return Q(e,wh(gh(t*.8,t*.75,0,-t*.35,q*.12,q*.88,10),t*.3),n||`#141414`),{}},closed(e,t,n){return Q(e,wh(gh(t*.8,t*.6,0,t*.3,q*1.12,q*1.88,10),t*.3),n||`#141414`),{}},line(e,t,n){return Q(e,wh([[-t*.85,0],[t*.85,0]],t*.3),n||`#141414`),{}},squint(e,t,n,r){let i=r||1;return Q(e,wh([[i*t*.75,t*.6],[-i*t*.6,0],[i*t*.75,-t*.6]],t*.3),n||`#141414`),{}},star(e,t,n){return Q(e,Eh(_h.star,t*1.15),n||`#ffd23a`,{ink:.02}),{blink:1}},heart(e,t,n){return Q(e,Eh(_h.heart,t*1.05),n||`#ff4f7a`,{ink:.02}),zh(e,t,-.35,.3,.26,.1),{blink:1}},glow(e,t,n){return Y(e,Z.lo,`#120e14`,[0,0,-t*.05],[t*1.18,t*1,t*.45],J),Y(e,Z.lo,n||`#c6ff3a`,[0,0,t*.08],[t,t*.8,t*.42],J),Y(e,Z.lo,eh(n||`#c6ff3a`,`#ffffff`,.7),[0,0,t*.3],[t*.38,t*.3,t*.25],J),{blink:1}},socket(e,t,n){Y(e,Z.lo,`#0c0a10`,[0,0,0],[t*1.1,t*1.3,t*.3],J);let r=X(e,[0,0,t*.3]);return Y(r,Z.lo,n||`#ff3a2a`,[0,0,0],[t*.26,t*.26,t*.12],J),{pupil:r,range:t*.45}},void(e,t,n){return Bh.socket(e,t,n||`#ffffff`)},slit(e,t,n){Uu(Y(e,Z.lo,n||`#ffd23a`,[0,0,0],[t,t*1.05,t*.5],J),.014);let r=X(e,[0,0,t*.45]);return Y(r,Z.lo,Vu,[0,0,0],[t*.16,t*.82,t*.12],J),{blink:1,pupil:r,range:t*.3}},cross(e,t,n){return Q(e,wh([[-t*.75,-t*.75],[t*.75,t*.75]],t*.3),n||`#141414`),Q(e,wh([[-t*.75,t*.75],[t*.75,-t*.75]],t*.3),n||`#141414`,{lift:.008}),{}},button(e,t,n){Y(e,Z.cyl,n||`#2a2a33`,[0,0,t*.08],[t,t*.25,t],{r:[q/2,0,0],ol:.012});for(let[n,r]of[[-1,1],[1,1],[-1,-1],[1,-1]])Y(e,Z.lo,`#0a0a0a`,[n*t*.3,r*t*.3,t*.22],[t*.12,t*.12,t*.04],J);for(let n of[q/4,-q/4])Y(e,Z.box,`#e8dcc0`,[0,0,t*.24],[t*1,t*.1,t*.04],{unlit:!0,r:[0,0,n]});return{}},googly(e,t,n){Uu(Y(e,Z.ball,`#ffffff`,[0,0,t*.1],[t*1.05,t*1.05,t*.7],{}),.014);let r=X(e,[0,0,t*.78]);return Y(r,Z.lo,n||`#141414`,[0,0,0],[t*.5,t*.5,t*.08],J),{pupil:r,range:t*.42,googly:1}},none(){return{}},swirl(e,t,n){let r=[];for(let e=0;e<=30;e++){let n=e/30*q*4,i=t*(.12+.85*e/30);r.push([Math.cos(n)*i,Math.sin(n)*i])}return Q(e,wh(r,t*.2),n||`#141414`),{}}};function Q(e,t,n,{lift:r=.006,ink:i=0,unlit:a=!0,conform:o=null}={}){let s=e.userData.k||{kx:.6,ky:.6},c=(t,n,r)=>{let i=Sh(t,o?.04:.025),c=i.attributes.position;if(o){e.updateWorldMatrix(!0,!1);let t=e.matrixWorld.clone().invert(),n=new Gm,i=new Gm;for(let a=0;a<c.count;a++){n.set(c.getX(a),c.getY(a),2).applyMatrix4(e.matrixWorld),i.set(c.getX(a),c.getY(a),-2).applyMatrix4(e.matrixWorld).sub(n).normalize();let l=jh(o,n,i),u=l?l.p.applyMatrix4(t).z:-s.kx*c.getX(a)**2-s.ky*c.getY(a)**2;c.setZ(a,u+r)}}else for(let e=0;e<c.count;e++){let t=c.getX(e),n=c.getY(e);c.setZ(e,r-s.kx*t*t-s.ky*n*n)}a||i.computeVertexNormals();let l=new Br(i,a?Bu(n):zu(n));return e.add(l),l.raycast=()=>{},(e.userData.own||Vh[Vh.length-1]).push(i),l};return i&&c(Ch(t,i),Vu,r),c(t,n,r+.003)}var Vh=[],Hh=`#4a1520`,Uh=`#ff7d8e`;function Wh(e,t,n,r=!0){let i=[[-e,0],[e,0]];for(let a=n;a>0;a--){let o=-e+2*e*a/n,s=-e+2*e*(a-1)/n;i.push([o,r?-.004:.004]),i.push([(o+s)/2,r?-t:t])}return i.push([-e,r?-.004:.004]),i}var Gh={smile(e,t){Q(e,wh(gh(t*.75,t*.6,0,t*.3,q*1.15,q*1.85,12),.032),Vu)},wide(e,t){Q(e,wh(gh(t*1.25,t*.75,0,t*.4,q*1.1,q*1.9,16),.036),Vu)},tiny(e,t){Q(e,wh(gh(t*.4,t*.35,0,t*.15,q*1.15,q*1.85,8),.026),Vu)},frown(e,t){Q(e,wh(gh(t*.7,t*.45,0,-t*.3,q*.15,q*.85,12),.032),Vu)},smirk(e,t){Q(e,wh(Th(gh(t*.7,t*.45,0,t*.25,q*1.2,q*1.9,12),.2),.03),Vu)},open(e,t,n){Q(e,[[-t,0],[t,0],...gh(t,t*.95,0,0,0,-q,18).slice(1,-1)],n||Hh,{ink:.022}),Q(e,hh(t*.55,t*.3,0,-t*.68,20),Uh,{lift:.012})},cat(e,t){for(let n of[-1,1])Q(e,wh(gh(t*.42,t*.4,n*t*.42,t*.18,q*1.05,q*1.95,10),.028),Vu)},tongue(e,t){Gh.smile(e,t),Q(e,[...gh(t*.3,t*.42,t*.18,-t*.12,0,-q,12)],Uh,{ink:.018,lift:.01})},o(e,t,n){Q(e,hh(t*.38,t*.48,0,0,24),n||Hh,{ink:.022})},fang(e,t){Gh.smile(e,t);for(let n of[-1,1])Q(e,[[n*t*.62,-t*.12],[n*t*.32,-t*.25],[n*t*.5,-t*.55]],`#ffffff`,{ink:.014,lift:.01})},vamp(e,t,n){Gh.open(e,t,n);for(let n of[-1,1])Q(e,[[n*t*.75,-.005],[n*t*.4,-.005],[n*t*.58,-t*.5]],`#ffffff`,{lift:.016})},buck(e,t){Gh.smile(e,t),Q(e,[[-t*.26,-t*.28],[t*.26,-t*.28],[t*.24,-t*.62],[-t*.24,-t*.62]],`#ffffff`,{ink:.016,lift:.01}),Q(e,wh([[0,-t*.3],[0,-t*.6]],.012),Vu,{lift:.016})},maw(e,t,n){let r=t*1.5,i=t*.95;Q(e,hh(r,i,0,-i*.4,40),n||`#2a0a12`,{ink:.026}),Q(e,hh(r*.5,i*.32,0,-i*1,20),`#c94a5e`,{lift:.01}),Q(e,Eh(Wh(r*.92,i*.55,7,!0),1,1,0,i*.5),`#f4efdf`,{lift:.016}),Q(e,Eh(Wh(r*.8,i*.45,6,!1),1,1,0,-i*1.25),`#f4efdf`,{lift:.016})},grin(e,t,n){let r=t*1.35,i=e=>.25*r*(e/r)**2,a=e=>i(e)-r*.5*(1-(e/r)**2)**.8,o=[];for(let e=0;e<=20;e++){let t=-r+2*r*e/20;o.push([t,i(t)])}for(let e=19;e>0;e--){let t=-r+2*r*e/20;o.push([t,a(t)])}Q(e,o,n||`#2a0a12`,{ink:.024});let s=[];for(let e=0;e<=8;e++){let t=-r*.92+1.84*r*e/8;s.push([t,i(t)+.003])}for(let e=8;e>0;e--){let t=-r*.92+1.84*r*e/8,n=(t+(-r*.92+1.84*r*(e-1)/8))/2;s.push([t,i(t)-.004]),s.push([n,i(n)-(i(n)-a(n))*.55])}Q(e,s,`#f4efdf`,{lift:.014})},stitch(e,t){Q(e,wh([[-t,0],[t,0]],.024),Vu);for(let n=0;n<5;n++){let r=-t*.8+1.6*t*n/4;Q(e,wh([[r-.01,t*.28],[r+.01,-t*.28]],.02),Vu,{lift:.01})}},sewn(e,t){Q(e,wh([[-t,0],[t,0]],.02),`#3a2a2a`);for(let n=0;n<4;n++){let r=-t*.75+1.5*t*n/3,i=t*.2;Q(e,wh([[r-i,i],[r+i,-i]],.022),`#e8dcc0`,{lift:.01,ink:.008}),Q(e,wh([[r-i,-i],[r+i,i]],.022),`#e8dcc0`,{lift:.014,ink:.008})}},zigzag(e,t){let n=[];for(let e=0;e<=6;e++)n.push([-t+2*t*e/6,(e%2?-1:1)*t*.16]);Q(e,wh(n,.028),Vu)},drool(e,t,n){Gh.open(e,t*.8,n)},scream(e,t,n){Q(e,hh(t*.5,t*.85,0,-t*.3,28),n||`#0c0a10`,{ink:.022})},jaw(e,t){let n=t*1.2,r=t*.5;Q(e,hh(n*1.08,r*1.2,0,-r*.5,30),`#0c0a10`,{ink:.02}),Q(e,[[-n,0],[n,0],[n*.92,-r],[-n*.92,-r]],`#f1ead6`,{lift:.01}),Q(e,wh([[-n*.95,-r*.5],[n*.95,-r*.5]],.014),Vu,{lift:.016});for(let t=1;t<6;t++){let i=-n+2*n*t/6;Q(e,wh([[i,0],[i,-r]],.012),Vu,{lift:.016})}},grimace(e,t){let n=t*1.1,r=t*.42;Q(e,[[-n,r],[n,r],[n*1.05,0],[n,-r],[-n,-r],[-n*1.05,0]],`#f4efdf`,{ink:.022}),Q(e,wh([[-n,0],[n,0]],.014),Vu,{lift:.012});for(let t=1;t<6;t++){let i=-n+2*n*t/6;Q(e,wh([[i,r],[i,-r]],.012),Vu,{lift:.012})}},snaggle(e,t){Gh.smile(e,t),Q(e,[[t*.05,-t*.28],[t*.32,-t*.24],[t*.2,-t*.62]],`#ffffff`,{ink:.014,lift:.01})},none(){}};function Kh(e){let t={...e,_seed:$m(e.id||`slime`)},n=(t.id||``).startsWith(`spooky`),r=Qm(t._seed),i=new fn,a=new fn,o=new fn;i.add(a),a.add(o);let s=new fn;i.add(s);let c={R:t,rnd:r,spooky:n,root:i,body:a,model:o,fxg:s,surf:[],eyes:[],pupils:[],anim:[],own:[],warn:[],mouth:null,gape:!1};Vh.push(c.own);try{Yh(c),ng(c);for(let e of qh(t.add))lg[e[0]]&&lg[e[0]](c,e[1]);Qh(c),$h(c),eg(c);for(let e of qh(t.add)){if(lg[e[0]])continue;let t=ug[e[0]];if(!t)throw Error(`unknown add: `+e[0]);t(c,e[1])}for(let e of qh(t.inside)){let t=fg[e[0]];if(!t)throw Error(`unknown inside: `+e[0]);t(c,e[1])}for(let e of qh(t.fx)){let t=mg[e[0]];if(!t)throw Error(`unknown fx: `+e[0]);t(c,e[1])}}finally{Vh.pop()}let l=t.size||1;o.scale.setScalar(l),s.scale.setScalar(l);let u=t.move||(n?`twitch`:`hop`);if(!hg[u])throw Error(`unknown move: `+u);let d=hg[u],f=2.6+r()*2.2,p=r()*3,m=c.eyes,h=c.pupils,g=c.anim,_=n||t.rove,v={W:c.Wmax*l,H:c.top*l},y=0;return i.traverse(e=>{e.isMesh&&y++}),{root:i,meshes:y,warn:c.warn,update(e,n){let r=d(a,e,n,v)||0,i=(e+p)%f<.13;for(let e=0;e<m.length;e++)m[e].scale.y=i?.12:1;for(let n=0;n<h.length;n++){let[r,i,a]=h[n];if(a)r.position.x=Math.sin(e*7+n*2)*i*.6,r.position.y=-Math.abs(Math.cos(e*5+n))*i;else if(_){let a=Math.floor(e*.9+n*.13);r.position.x=(Zm(a+t._seed%50)-.5)*2*i,r.position.y=(Zm(a*3.1+7)-.5)*1.4*i}else r.position.x=Math.sin(e*.6+n*.4)*i*.5,r.position.y=Math.sin(e*.9)*i*.25}for(let t=0;t<g.length;t++)g[t](e,n,r)},dispose(){for(let e of c.own)e.dispose()}}}var qh=e=>(e==null?[]:Array.isArray(e)&&typeof e[0]==`string`&&e.length===2&&typeof e[1]==`object`&&!Array.isArray(e[1])?[e]:[].concat(e)).map(e=>Array.isArray(e)?[e[0],e[1]||{}]:[e,{}]);function Jh(e,t,n,r){let i=e.R,a;if(i.glass){let e=i.glass===!0?.45:i.glass;a=new Br(t,r?ch(r,e):ah(e)),a.castShadow=!1;let n=new Br(t,oh(i.inner||eh(i.c||`#88ddff`,`#ffffff`,.3)));n.castShadow=!0,n.raycast=()=>{},a.add(n)}else a=new Br(t,r?zu(r):ih()),a.castShadow=!0;return a.position.y=n,Uu(a,.03),e.model.add(a),a.updateMatrixWorld(!0),e.surf.push(a),e.bodies=e.bodies||[],e.bodies.push(a),a}function Yh(e){let t=e.R,n=t.shape||`mound`,r=Rh[t.stand]||0,i=[];if(n===`ring`){let e=new qa(.5,.3,28,64);e.deleteAttribute(`uv`),e.deleteAttribute(`normal`),e=Iu(e),e.rotateX(q/2);let t=e.attributes.position;for(let e=0;e<t.count;e++){let n=t.getY(e);n<0&&t.setY(e,n*.6)}e.computeVertexNormals(),e.computeBoundingBox(),i.push([e,0])}else if(n===`stack`||n===`stack3`){let e=n===`stack3`,r=Ih(Ph.mound,t,e?.85:.92);i.push([r,0]);let a=r.boundingBox.max.y,o=e?[.5,.36]:[.56];for(let e of o){let n=Ih(Ph.ball,t,e/.62),r=a+e*.62*.62-n.boundingBox.min.y*0-e*.35;i.push([n,r]),a=r+n.boundingBox.max.y}}else n===`cluster`?i.push([Ih(Ph.mound,t,.95),0]):i.push([Ih(Ph[n]||Ph.mound,t),0]);let a=1/0,o=-1/0,s=0;for(let[e,t]of i)a=Math.min(a,e.boundingBox.min.y+t),o=Math.max(o,e.boundingBox.max.y+t),s=Math.max(s,e.boundingBox.max.x,-e.boundingBox.min.x);let c=r-a;if(e.base=r,e.bodyH=o-a,e.top=r+e.bodyH,e.Wmax=s,e.parts=i.map(([t,n])=>(e.own.push(t),Lh(e,t,n+c),Jh(e,t,n+c))),n===`cluster`){let n=e.bodyH;for(let[i,a,o,s]of[[-.62,.32,-.15,.36],[.62,.3,-.1,.34],[-.3,.72,-.32,.36],[.32,.75,-.3,.33],[0,.55,-.55,.4]]){let c=new Br(Z.ball,t.glass?ch(t.c2||t.c,.6):zu(t.c2||t.c));c.position.set(i,r+a*n,o),c.scale.setScalar(s),c.castShadow=!0,Uu(c,.028),e.model.add(c),c.updateMatrixWorld(!0),e.surf.push(c)}e.top=Math.max(e.top,r+.75*n+.33)}let l={dome:.6,puddle:.55,cube:.6,egg:.52,pear:.36,star:.6,twin:.45,slug:.62,ghost:.62,bell:.6,scoop:.5,melt:.6,pudding:.52,ring:.55,lean:.5,ball:.5};if(n===`stack`||n===`stack3`){let[n,r]=i[i.length-1];e.ey=(n.boundingBox.min.y+n.boundingBox.max.y)/2+r+c+(t.fy?(t.fy-.5)*.4:0)}else e.ey=r+e.bodyH*(t.fy||(t.inside?.64:0)||l[n]||.55);e.wE=(e.wAt,0),e.hit=(t,n,r=0,i)=>(Oh.set(t,n,8),kh.set(0,0,-1),r&&(Oh.applyAxisAngle(qm,r),kh.applyAxisAngle(qm,r)),jh(e.surf,Oh,kh)||(i||e.warn.push(`miss ${t.toFixed(2)},${n.toFixed(2)},${r.toFixed(2)}`),{p:new Gm(t,n,0).applyAxisAngle(qm,r),n:kh.clone().negate(),miss:!0})),e.topAt=(t,n)=>jh(e.surf,Oh.set(t,20,n),kh.set(0,-1,0))||{p:new Gm(t,e.top,n),n:qm.clone(),miss:!0},e.cy=r+e.bodyH*.45,e.dirHit=(t,n,r)=>{let i=new Gm(t,n,r).normalize(),a=new Gm(0,e.cy,0);return jh(e.surf,a.clone().addScaledVector(i,8),i.clone().negate())||{p:a.addScaledVector(i,.5),n:i,miss:!0}},e.wAt=t=>{let n=jh(e.surf,Oh.set(8,t,0),kh.set(-1,0,0)),r=n?n.p.x:null,i=jh(e.surf,Oh.set(-8,t,0),kh.set(1,0,0));return r!=null&&i?(r-i.p.x)/2:.15},e.wE=n===`ring`?.4:e.wAt(e.ey),e.T=n===`ring`?e.topAt(0,.5):e.topAt(0,n===`slug`?.4:0),e.wT=e.wAt(e.T.p.y-.12)}function Xh(e,t,n,{ry:r=0,lift:i=.004,parent:a,roll:o=0,curv:s=!0}={}){let c=e.hit(t,n,r),l=Zh(e,c,{lift:i,parent:a,roll:o});if(s&&!c.miss){let i=l.quaternion.clone().invert(),a=.08,o=e=>{if(e.miss)return .6;let t=e.p.clone().sub(c.p).applyQuaternion(i),n=t.x*t.x+t.y*t.y;return n>1e-6?Ym(-t.z/n,-.5,4):.6};l.userData.k={kx:(o(e.hit(t-a,n,r,!0))+o(e.hit(t+a,n,r,!0)))/2,ky:(o(e.hit(t,n-a,r,!0))+o(e.hit(t,n+a,r,!0)))/2}}return l}function Zh(e,t,{lift:n=0,parent:r,roll:i=0,up:a=!1}={}){let o=new fn;return o.position.copy(t.p).addScaledVector(t.n,n),o.quaternion.setFromUnitVectors(a?qm:Jm,t.n),i&&o.rotateZ(i),(r||e.model).add(o),o}function Qh(e){let t=e.R;if(t.pat!==`belly`&&t.pat!==`face`)return;let n=e.bodyH,r=e.base+n*(t.pat===`belly`?.3:(t.fy||.55)-.04),i=e.wAt(r);Q(Xh(e,0,r,{lift:0}),hh(t.pat===`belly`?i*.62:i*.72,t.pat===`belly`?n*.24:n*.26,0,0,48),t.c2||`#ffffff`,{lift:.004,unlit:!1,conform:e.surf.slice()})}function $h(e){let t=e.R,n=t.shine||`spots`;if(n===`none`)return;let r=e.bodyH,i=e.base+r*(t.shape===`puddle`||t.shape===`star`?.78:.8),a=e.wAt(i),o=Ym(r*.12,.08,.15)*(e.spooky?.65:1),s=Xh(e,-a*.42,i,{ry:-.25,lift:.002});n===`spots`?(Y(s,Z.lo,`#ffffff`,[0,0,0],[o*1.25,o*.7,.03],{unlit:!0,r:[0,0,.55]}),Y(s,Z.lo,`#ffffff`,[o*1.3,o*.85,0],[o*.35,o*.3,.025],J),e.spooky||Y(Xh(e,a*.55,e.base+r*.42,{ry:.5,lift:.002}),Z.lo,`#ffffff`,[0,0,0],[o*.4,o*.25,.02],{unlit:!0,r:[0,0,-.9]})):n===`streak`?(Q(s,wh(gh(o*2.2,o*2.2,o*2,-o*1.4,q*.62,q*.95,10),o*.25,o*.55),`#ffffff`,{lift:.002}),Y(s,Z.lo,`#ffffff`,[o*1,o*.9,0],[o*.3,o*.3,.025],J)):n===`star`&&(Q(s,Eh(_h.spark,o*1.3),`#ffffff`,{lift:.002}),Y(s,Z.lo,`#ffffff`,[o*1.4,-o*.9,0],[o*.3,o*.3,.025],J))}function eg(e){let t=e.R,n=e.ey,r=e.wE,i=Ym(r*.17,.065,.13)*(t.eyeR||1),a=(t.eyeX||1)*Ym(r*.38,.14,.32);e.er=i,e.ex=a;let o=t.eyes||`dot`,s=t.eyeLay||`pair`;if(!Bh[o])throw Error(`unknown eyes: `+o);let c=[];if(s===`pair`)c=[[-a,n,i,-1],[a,n,i,1]];else if(s===`close`)c=[[-a*.62,n,i,-1],[a*.62,n,i,1]];else if(s===`wide`)c=[[-a*1.45,n,i,-1],[a*1.45,n,i,1]];else if(s===`uneven`)c=[[-a*1.05,n+i*.2,i*1.35,-1],[a*.95,n-i*.15,i*.7,1]];else if(s===`cyclops`)c=[[0,n+i*.25,i*1.9,0]];else if(s===`tri`)c=[[-a*1.1,n-i*.2,i*.9,-1],[a*1.1,n-i*.2,i*.9,1],[0,n+i*1.3,i*1,0]];else if(s===`four`)c=[[-a*.8,n+i*.7,i*.85,-1],[a*.8,n+i*.7,i*.85,1],[-a*1.3,n-i*.6,i*.6,-1],[a*1.3,n-i*.6,i*.6,1]];else if(s===`stack`)c=[[0,n+i*1.9,i*.6,0],[0,n+i*.4,i*.85,0],[0,n-i*1.3,i*.7,0]];else if(s===`many`){let a=t.eyeN||7,o=Qm(e.R._seed+3);c.push([0,n+i*.3,i*1.15,0]);for(let t=0;t<400&&c.length<a;t++){let t=(o()*2-1)*r*.82,a=n-i*.6+o()*(e.top-n)*.8,s=i*(.45+o()*.55);e.wAt(a)<Math.abs(t)+s*1.5||c.every(([e,n,r])=>Math.hypot(e-t,n-a)>(r+s)*1.15)&&c.push([t,a,s,t<0?-1:1])}}if(s===`stalks`)tg(e,o,i);else for(let[n,r,i,a]of c){let s=Xh(e,n,r,{lift:.006}),c=Bh[o](s,i,t.eyeC,a||1)||{};if(t.eyeTilt&&a&&s.rotateZ(-a*t.eyeTilt),t.lid&&c.blink){let e=t.lidC||eh(t.c||`#88cc66`,`#000000`,.12),n=t.lid===`angry`?-(a||1)*.45:t.lid===`sad`?(a||1)*.45:0,r=X(s);r.rotation.z=n,Y(r,Z.ball,e,[0,i*.75,i*.12],[i*1.25,i*.7,i*.62],{ol:.014})}c.blink&&!t.noBlink&&e.eyes.push(s),c.pupil&&e.pupils.push([c.pupil,c.range,+!!c.googly])}if(t.brows)for(let r of[-1,1]){let o=r*a,c=n+i*1.65+(s===`cyclops`?i*.8:0),l=i*.95,u=Xh(e,s===`cyclops`?r*i*.9:o,c,{lift:.006}),d=t.brows===`angry`?r*-.45:t.brows===`worried`?r*.4:0,f=Th([[-l,0],[l,0]],d);Q(u,wh(r>0?f:f.reverse(),.04,.025),Vu)}let l=t.mouth||`smile`;if(!Gh[l])throw Error(`unknown mouth: `+l);let u=Ym(r*.2,.07,.17)*(t.mouthW||1),d=(s===`cyclops`?n-i*2.4:s===`stalks`?n:s===`many`?n-i*1.5:n-Math.max(i*1.3,.1))-.02+(t.mouthY||0);if(e.my=d,e.mw=u,l!==`none`){let n=Xh(e,0,d,{lift:.004});if(Gh[l](n,u,t.mouthC),e.mouth=n,l===`drool`){let t=Y(X(n,[u*.4,-u*.7,.02]),Z.ball,`#bfe8ff`,[0,-.05,0],[.025,.06,.025],{ol:.012});e.anim.push(e=>{let n=e*.6%1;t.scale.y=.03+n*.08,t.position.y=-.03-n*.08})}[`maw`,`scream`,`grin`,`open`,`vamp`,`jaw`].includes(l)&&(e.spooky||t.gape)&&e.anim.push(e=>{n.scale.y=1+.25*Math.max(0,Math.sin(e*1.7))})}if(t.cheeks)for(let r of[-1,1]){let o=r*(s===`cyclops`?i*1.9:a+i*.55),c=s===`cyclops`?n-i*1.2:n-i*1.25;if(e.wAt(c)<Math.abs(o)+.05)continue;let l=Xh(e,o,c,{lift:.004});if(t.cheeks===`lines`)for(let e=-1;e<=1;e++)Q(l,wh([[e*i*.45+i*.15,i*.35],[e*i*.45-i*.15,-i*.35]],.018),`#e2507a`);else Q(l,hh(i*.9,i*.55,0,0,24),typeof t.cheeks==`string`?t.cheeks:`#ff9fb8`)}}function tg(e,t,n){let r=e.R,i=r.eyeN||2,a=Qm(r._seed+11);for(let o=0;o<i;o++){let s=i===1?0:o/(i-1)*2-1,c=s*e.wT*.55,l=e.topAt(c,e.T.p.z+.05),u=c<0?-1:1,d=u<0?q:0,f=X(e.model,[l.p.x,l.p.y-.06,l.p.z]);f.rotation.y=d;let p=Mh(e,f,{len:.3+a()*.2+(i>2?.1:0),r0:.055,r1:.04,color:r.stalkC||r.c,rings:9,ol:.02}),m=i===1?0:.25+Math.abs(s)*.35,h=a()*6;p.curl(q/2-m,m*.6).pose();let g=X(f);g.rotation.y=-d;let _=n*1.05;Y(g,Z.ball,r.stalkC||r.c,[0,0,0],_*1.25,{ol:.02});let v=X(g,[0,0,_*1.1]),y=Bh[t](v,_,r.eyeC,u)||{};y.blink&&!r.noBlink&&e.eyes.push(v),y.pupil&&e.pupils.push([y.pupil,y.range,0]);let b=e.spooky?.5:.3;e.anim.push(e=>{p.curl(q/2-m,m*.6,b,e,2.2,h).pose(),g.position.set(p.tipX*1,p.tipY+_*.6,0)})}}function ng(e){let t=e.R,n=t.stand;if(!n)return;let r=e.model,i=e.Wmax,a=Rh[n];if(n===`cone`){Y(r,Z.cone,t.standC||`#e0a85a`,[0,.36,0],[.4,.72,.4],{r:[q,0,0],ol:.028});for(let e=0;e<3;e++)Y(r,Z.cyl8,`#c98a3e`,[0,.25+e*.15,0],[.12+e*.09,.02,.12+e*.09],{});Y(r,fh(.4,.045),`#c98a3e`,[0,.7,0],1,{r:[q/2,0,0],ol:.02})}else if(n===`cup`){let n=Math.max(e.wAt(a+.05),e.wAt(a+.3))+.06,i=.42;Y(r,Nh(e,[[.001,.05],[n*.75,.05],[n*.92,.1],[n,i*.6],[n*1.04,i]]),t.standC||`#ffffff`,[0,0,0],1,{m:sh(t.standC||`#ffffff`),ol:.026}),Y(r,fh(n*1.04,.02),t.standC2||`#f2a7c0`,[0,i,0],1,{r:[q/2,0,0]}),Y(r,fh(.12,.03),t.standC||`#ffffff`,[n+.05,i*.55,0],1,{ol:.02}),Y(r,Z.cyl,t.standC2||`#f2a7c0`,[0,.025,0],[n*1.45,.05,n*1.45],{ol:.024})}else if(n===`pot`){let t=Math.max(e.wAt(a+.05),e.wAt(a+.25))+.06;Y(r,Nh(e,[[.001,0],[t*.72,0],[t,.42]]),`#c8693a`,[0,0,0],1,{m:sh(`#c8693a`),ol:.026}),Y(r,Z.cyl,`#d97e4a`,[0,.39999999999999997,0],[t*1.08,.1,t*1.08],{ol:.024})}else if(n===`plate`)Y(r,Z.cyl,t.standC||`#ffffff`,[0,.025,0],[i*1.3,.05,i*1.3],{ol:.024}),Y(r,fh(i*1.3,.025),t.standC2||`#9fd0f0`,[0,.05,0],1,{r:[q/2,0,0]});else if(n===`eggshell`){let n=Math.max(e.wAt(a+.06),e.wAt(a+.2),e.wAt(a+.36))+.05,i=.42;Y(r,Nh(e,[[.001,0],[n*.72,0],[n*.95,.08],[n,i*.55],[n*.98,i]],{jag:.14}),t.standC||`#f6efdd`,[0,0,0],1,{m:sh(t.standC||`#f6efdd`),ol:.026})}else if(n===`lily`)Y(r,yh(`pad`,.05,.01),`#5fae4a`,[0,.025,0],[i*1.18,i*1.18,1],{r:[-q/2,0,q*.6],ol:.022});else if(n===`cloud`)for(let[e,t,n,a]of[[0,.12,0,.32],[-.38,.1,.05,.24],[.38,.1,.05,.25],[-.15,.08,.3,.2],[.2,.06,-.28,.22]])Y(r,Z.ball,`#ffffff`,[e*i/.7,t,n],[a*i/.7,a*.6,a],{ol:.026})}function rg(e,t,{tilt:n=.12,sink:r=.03}={}){let i=t.x==null?e.T:e.topAt(t.x,t.z||0),a=X(e.model,[i.p.x,i.p.y-r,i.p.z]);return a.rotation.z=t.tilt==null?n*(e.rnd()<.5?-1:1):t.tilt,a.rotation.x=-.08,a}var ig=e=>Ym(e.wT*.95,.24,.5)/.4,ag=(e,t,n=.55,r=0)=>e.topAt(t*e.wT*n,r);function og(e,t,n=`#ffd84a`,r=1,i=[0,0,0]){let a=X(e,i);return Y(a,yh(`flower`,.04,.008),t,[0,0,0],[.16*r,.16*r,1],{ol:.016}),Y(a,Z.ball,n,[0,0,.03],[.055*r,.055*r,.03],{}),a}function sg(e,t,n=.15,r=3,i=0,a=`z`){let o=t.rotation[a];e.anim.push((e,s,c)=>{t.rotation[a]=o+Math.sin(e*r+i)*n*(s?1+c:.6)})}function cg(e,t,{yMin:n=.15,face:r=!1,jitter:i=0}={}){let a=[],o=Qm(e.R._seed+t*13),s=t*4;for(let e=0;e<s&&a.length<t;e++){let t=1-2*(e+.5)/s,c=Math.sqrt(1-t*t),l=e*2.39996+o()*i,u=[Math.cos(l)*c,t,Math.sin(l)*c];t<n||!r&&u[2]>.45&&t<.55||a.push(u)}return a.map(t=>e.dirHit(...t))}var lg={mask(e,t){let n=e.bodyH,r=e.wE,i=e.hit(0,e.ey-.03),a=Y(e.model,Z.ball,t.c||`#f1ead8`,[i.p.x,i.p.y,i.p.z-.06],[r*.78,n*.36,.16],{ol:.02});a.updateMatrixWorld(!0),e.surf.unshift(a)}},ug={sprout(e,t){let n=rg(e,t,{tilt:.05}),r=t.c||`#6cc04a`;Y(n,Z.cyl,eh(r,`#000000`,.25),[0,.12,0],[.03,.26,.03],{ol:.016});for(let e of[-1,1])Y(n,Z.ball,r,[e*.15,.27,0],[.18,.05,.1],{r:[0,0,e*-.45],ol:.018});sg(e,n,.18,8)},leaf(e,t){let n=rg(e,t,{tilt:.1}),r=t.c||`#5cb848`;Y(n,Z.cyl,`#7a5230`,[0,.08,0],[.025,.18,.025],{ol:.014}),Y(n,yh(`leaf`,.03,.008),r,[0,.16,0],[.42,.42,1],{r:[0,-.3,.5],ol:.018}),sg(e,n,.12,5)},flower(e,t){let n=t.side?ag(e,t.side,.5):e.T,r=X(e.model,[n.p.x,n.p.y-.02,n.p.z]);r.quaternion.setFromUnitVectors(qm,n.n),Y(r,Z.cyl,`#4f9a3a`,[0,.08,0],[.025,.16,.025],{ol:.014});let i=og(r,t.c||`#ff8fb8`,t.cc,(t.s||1)*ig(e),[0,.18,.02]);i.rotation.x=-.35,sg(e,r,.1,4)},bow(e,t){let n=t.side||1,r=ag(e,n,.5,.05),i=t.c||`#ff5c8a`,a=X(e.model,[r.p.x,r.p.y+.02,r.p.z]);a.quaternion.setFromUnitVectors(qm,r.n),a.rotateY(-n*.3);let o=ig(e)*(t.s||1);for(let e of[-1,1])Y(a,Z.ball,i,[e*.14*o,.04*o,0],[.15*o,.1*o,.06*o],{r:[0,0,e*.35],ol:.018});Y(a,Z.ball,eh(i,`#000000`,.15),[0,.03*o,.02],[.055*o,.055*o,.05*o],{ol:.016});for(let e of[-1,1])Y(a,Z.ball,i,[e*.06*o,-.07*o,.01],[.035*o,.09*o,.03*o],{r:[0,0,e*.4],ol:.014})},tophat(e,t){let n=rg(e,t,{tilt:.15}),r=ig(e)*(t.s||1),i=t.c||`#2a2a35`;Y(n,Z.cyl,i,[0,.015*r,0],[.36*r,.03*r,.36*r],{ol:.022}),Y(n,Z.cyl,i,[0,.2*r,0],[.22*r,.38*r,.22*r],{ol:.022}),Y(n,Z.cyl,t.band||`#d94a5a`,[0,.07*r,0],[.225*r,.07*r,.225*r],{})},witch(e,t){let n=rg(e,t,{tilt:.12}),r=ig(e)*(t.s||1),i=t.c||`#4a3a7a`;Y(n,Z.cyl,i,[0,.015*r,0],[.48*r,.03*r,.48*r],{ol:.022}),Y(n,Z.cone,i,[0,.27*r,0],[.27*r,.5*r,.27*r],{ol:.022}),Y(n,Z.cone,i,[.06*r,.6*r,0],[.11*r,.24*r,.11*r],{r:[0,0,-.7],ol:.02}),Y(n,Z.cyl,t.band||`#f2c25a`,[0,.07*r,0],[.255*r,.06*r,.255*r],{})},party(e,t){let n=rg(e,t,{tilt:.2}),r=ig(e)*(t.s||1),i=t.c||`#5ac8fa`;Y(n,Z.cone,i,[0,.22*r,0],[.18*r,.45*r,.18*r],{ol:.02}),Y(n,Z.ball,t.c2||`#ffe14a`,[0,.46*r,0],.06*r,{ol:.016});for(let[e,i]of[[.1,.5],[.22,2.6],[.3,4.4]]){let a=.18*r*(1-(e+0)/.45)+.005;Y(n,Z.lo,t.c2||`#ffe14a`,[Math.sin(i)*a,e*r,Math.cos(i)*a],.028*r,J)}sg(e,n,.08,6)},beanie(e,t){let n=rg(e,t,{tilt:.06,sink:.12}),r=Ym(e.wT*.85,.22,.5),i=t.c||`#e85a5a`;Y(n,Z.dome,i,[0,0,0],[r,r*.75,r],{ol:.022}),Y(n,fh(1,.14),t.c2||`#ffffff`,[0,.01,0],[r*.98,r*.98,r*.98*.9],{r:[q/2,0,0],ol:.02}),Y(n,Z.ball,t.c2||`#ffffff`,[0,r*.78,0],r*.22,{ol:.018})},chef(e,t){let n=rg(e,t,{tilt:.08}),r=ig(e);Y(n,Z.cyl,`#ffffff`,[0,.08*r,0],[.2*r,.16*r,.2*r],{ol:.02});for(let[e,t]of[[-.12,0],[.12,0],[0,.1],[0,-.1],[0,0]])Y(n,Z.ball,`#ffffff`,[e*r,.24*r,t*r],.14*r,{ol:.02})},crown(e,t){let n=rg(e,t,{tilt:.1}),r=ig(e)*(t.s||.85),i=t.c||`#ffd23a`;Y(n,Z.cyl,i,[0,.05*r,0],[.22*r,.1*r,.22*r],{ol:.02});for(let e=0;e<5;e++){let t=e/5*Km+.3;Y(n,Z.cone5,i,[Math.sin(t)*.2*r,.15*r,Math.cos(t)*.2*r],[.06*r,.12*r,.06*r],{ol:.016})}for(let e=0;e<3;e++){let t=(e-1)*.6;Y(n,Z.oct,[`#e8445a`,`#4a8cff`,`#3ac46a`][e],[Math.sin(t)*.222*r,.05*r,Math.cos(t)*.222*r],.035*r,J)}},halo(e,t){let n=e.T,r=X(e.model,[n.p.x,n.p.y+.22,n.p.z]),i=Ym(e.wT*.6,.16,.3);Y(r,fh(1,.14),t.c||`#ffe36a`,[0,0,0],[i,i,i],{unlit:!0,r:[q/2-.2,0,0],ol:.016}),e.anim.push(e=>{r.position.y=n.p.y+.22+Math.sin(e*2)*.03})},horns(e,t){let n=t.c||`#f4ead0`,r=(t.len||.32)*ig(e);for(let i of[-1,1]){let a=ag(e,i,t.f||.55,0),o=X(e.model,[a.p.x,a.p.y-.05,a.p.z]);o.rotation.y=i<0?q:0,Mh(e,o,{len:r,r0:.075*(t.w||1),r1:.005,color:n,rings:9,ol:.02}).curl(q/2-.3,t.curl==null?-1.2:t.curl).pose()}},candle(e,t){let n=rg(e,t,{tilt:.05}),r=t.c||`#fff4e0`;Y(n,Z.cyl,r,[0,.14,0],[.065,.3,.065],{ol:.018}),Y(n,Z.ball,r,[.05,.22,.045],[.025,.06,.025],{}),Y(n,Z.cyl8,Vu,[0,.31,0],[.008,.05,.008],J);let i=X(n,[0,.38,0]);Y(i,yh(`flame`,.03,.006),`#ff9a2a`,[0,0,0],[.16,.16,1],{unlit:!0,ol:.012}),Y(i,yh(`flame`,.03,.006),`#ffe25a`,[0,-.012,.02],[.09,.09,1],J),e.anim.push(e=>{i.scale.y=1+Math.sin(e*13)*.12,i.rotation.z=Math.sin(e*7)*.1,i.rotation.y=0})},candles(e,t){for(let n of[-.45,0,.45])ug.candle(e,{...t,x:n*e.wT,z:n===0?-.05:.05,tilt:n*.4})},umbrella(e,t){let n=e.T,r=X(e.model,[n.p.x+.12,n.p.y-.1,n.p.z-.05]),i=t.c||`#ff6b8a`,a=Math.max(.55,e.Wmax*.95);r.rotation.z=-.2,Y(r,Z.cyl,`#8a5a3a`,[0,.3,0],[.02,.62,.02],{ol:.014}),Y(r,Z.cone8,i,[0,.68,0],[a,.26,a],{ol:.024}),Y(r,Z.ball,t.c2||`#ffffff`,[0,.83,0],.035,{ol:.012}),sg(e,r,.06,2.5)},cherry(e,t){let n=e.T,r=X(e.model,[n.p.x,n.p.y-.02,n.p.z]),i=ig(e);for(let e of[-1,1]){Y(r,Z.ball,t.c||`#e8263e`,[e*.11*i,.07*i,.03],.1*i,{ol:.018}),Y(r,Z.lo,`#ffffff`,[e*.11*i-.03*i,.11*i,.03+.08*i],.022*i,J);let n=X(r,[e*.11*i,.15*i,.03]);n.rotation.z=-e*.45,Y(n,Z.cyl,`#5a8a2a`,[0,.13*i,0],[.012,.26*i,.012],{ol:.01})}Y(r,yh(`leaf`,.02,.006),`#5cb848`,[0,.36*i,.03],[.22*i,.22*i,1],{r:[0,0,.4],ol:.014})},headphones(e,t){let n=e.ey+.04,r=e.wAt(n),i=t.c||`#ff7ab0`,a=e.T.p.y+.06,o=X(e.model,[0,n,0]);Y(o,fh(1,.05,q),t.c2||`#3a3a48`,[0,0,0],[r+.06,a-n,1.3],{ol:.016});for(let e of[-1,1])Y(o,Z.cyl,i,[e*(r+.04),0,0],[.16,.12,.16],{r:[0,0,q/2],ol:.02}),Y(o,Z.cyl,t.c2||`#3a3a48`,[e*(r+.105),0,0],[.1,.02,.1],{r:[0,0,q/2]})},catears(e,t){let n=t.c||e.R.c,r=ig(e);for(let i of[-1,1]){let a=ag(e,i,.58),o=X(e.model,[a.p.x,a.p.y-.03,a.p.z]);o.quaternion.setFromUnitVectors(qm,a.n),Y(o,Z.cone,n,[0,.1*r,0],[.13*r,.24*r,.07*r],{ol:.02}),Y(o,Z.cone,t.c2||`#ffb3c8`,[0,.085*r,.04*r],[.07*r,.15*r,.03*r],{}),sg(e,o,.08,5,i)}},bunnyears(e,t){let n=t.c||e.R.c,r=ig(e);for(let i of[-1,1]){let a=ag(e,i,.42),o=X(e.model,[a.p.x,a.p.y-.04,a.p.z]);o.rotation.z=-i*.22;let s=X(o);t.flop&&i>0&&(s.rotation.z=-1.2),Y(s,Z.ball,n,[0,.3*r,0],[.09*r,.32*r,.05*r],{ol:.02}),Y(s,Z.ball,t.c2||`#ffb3c8`,[0,.3*r,.03*r],[.05*r,.24*r,.025*r],{}),sg(e,o,.1,6,i)}},dogears(e,t){let n=t.c||eh(e.R.c,`#000000`,.25);ig(e);for(let t of[-1,1]){let r=e.T.p.y-e.bodyH*.2,i=e.wAt(r),a=X(X(e.model,[t*(i+.01),r,.04]));Y(a,Z.ball,n,[t*.04,-.12,0],[.1,.22,.065],{r:[0,0,t*.25],ol:.02}),e.anim.push((e,n,r)=>{a.rotation.z=t*(Math.sin(e*6)*.08+r*.5)})}},bearears(e,t){let n=t.c||e.R.c,r=ig(e);for(let i of[-1,1]){let a=ag(e,i,.62),o=X(e.model,[a.p.x,a.p.y-.03,a.p.z]);o.quaternion.setFromUnitVectors(qm,a.n),Y(o,Z.ball,n,[0,.04*r,0],[.12*r,.11*r,.07*r],{ol:.02}),Y(o,Z.ball,t.c2||`#ffcbb0`,[0,.04*r,.04*r],[.065*r,.06*r,.04*r],{})}},antenna(e,t){let n=t.n||1,r=t.c||`#ffe14a`;for(let i=0;i<n;i++){let a=n===1?0:(i?1:-1)*e.wT*.3,o=e.topAt(a,0),s=X(e.model,[o.p.x,o.p.y-.03,o.p.z]);s.rotation.z=n===1?.1:i?-.35:.35,Y(s,Z.cyl,`#3a3a48`,[0,.14,0],[.014,.28,.014],{ol:.01}),Y(s,Z.ball,r,[0,.3,0],.055,{ol:.016,unlit:!!t.glow}),sg(e,s,.2,7,i)}},propeller(e,t){let n=rg(e,t,{tilt:.05,sink:.06}),r=Ym(e.wT*.5,.14,.28);Y(n,Z.dome,t.c||`#ff5a5a`,[0,0,0],[r,r*.7,r],{ol:.02}),Y(n,Z.cyl,`#3a3a48`,[0,r*.8,0],[.015,.14,.015],{});let i=X(n,[0,r*.7+.08,0]);for(let e of[-1,1])Y(i,Z.ball,t.c2||`#ffe14a`,[e*.13,0,0],[.13,.015,.045],{ol:.014,r:[e*.3,0,0]});e.anim.push((e,t)=>{i.rotation.y=e*(t?18:5)})},mushroom(e,t){let n=rg(e,t,{tilt:.15}),r=ig(e)*(t.s||1);Y(n,Z.cyl,`#f3ead6`,[0,.08*r,0],[.07*r,.18*r,.07*r],{ol:.016}),Y(n,Z.dome,t.c||`#e8443a`,[0,.15*r,0],[.22*r,.16*r,.22*r],{ol:.02});for(let[e,t]of[[.4,.5],[2.3,.6],[4.2,.45],[0,.95]]){let i=Math.sqrt(1-t*t);Y(n,Z.lo,`#ffffff`,[Math.cos(e)*i*.21*r,.15*r+t*.16*r,Math.sin(e)*i*.21*r],.035*r,J)}},glasses(e,t){let n=t.c||`#3a3a48`;for(let r of[-1,1]){let i=Xh(e,r*e.ex,e.ey,{lift:e.er*.6+.02,curv:!1});Y(i,fh(1,.1),n,[0,0,0],e.er*1.45,{}),t.tint&&Y(i,Z.cyl,t.tint,[0,0,-.005],[e.er*1.4,.005,e.er*1.4],{unlit:!0,r:[q/2,0,0]})}Y(Xh(e,0,e.ey+e.er*.2,{lift:e.er*.6+.02,curv:!1}),Z.cyl,n,[0,0,0],[.012,Math.max(.02,e.ex*2-e.er*2.9),.012],{r:[0,0,q/2]})},shell(e,t){let n=e.bodyH,r=X(e.model,[0,e.base+n*.6,-e.Wmax*.45]),i=t.c||`#e0a060`,a=n*.42;Y(r,Z.ball,i,[0,0,0],[a*.7,a,a],{ol:.026});for(let e of[-1,1])for(let n=0;n<3;n++){let i=a*(.75-n*.22);Y(r,fh(1,.08),t.c2||`#a0603a`,[e*a*(.6+n*.03),-a*.08*n,a*.05*n],i,{r:[0,q/2,0]})}},strawberry(e,t){let n=rg(e,t,{tilt:.05,sink:.04}),r=Ym(e.wT*.9,.25,.5);Y(n,yh(`leaves5`,.03,.008),`#4fae3e`,[0,.01,0],[r,r,1],{r:[-q/2,0,0],ol:.018}),Y(n,Z.cyl,`#3f8a2e`,[0,.08,0],[.025,.16,.025],{ol:.012})},stem(e,t){let n=rg(e,t,{tilt:.15});Y(n,Z.cyl,`#7a5230`,[0,.08,0],[.03,.18,.03],{ol:.014,r:[0,0,-.2]}),Y(n,yh(`leaf`,.03,.008),t.c||`#5cb848`,[.02,.14,0],[.3,.3,1],{r:[0,.4,.3],ol:.016})},balloon(e,t){let n=X(e.model,[e.Wmax*.55,e.base+e.bodyH*.5,.1]),r=t.c||`#ff5a7a`,i=X(n);Y(i,Z.cyl,`#ffffff`,[0,.45,0],[.006,.9,.006],{}),Y(i,Z.ball,r,[0,1.05,0],[.2,.24,.2],{ol:.022}),Y(i,Z.cone,r,[0,.8,0],[.04,.05,.04],{}),Y(i,Z.lo,`#ffffff`,[-.07,1.13,.14],[.04,.06,.03],J),i.rotation.z=-.25,sg(e,i,.1,1.8)},nightcap(e,t){let n=rg(e,t,{tilt:.1,sink:.1}),r=Ym(Math.max(e.wT,.36)*.85,.28,.45),i=t.c||`#6a7cff`;Y(n,Z.dome,i,[0,0,0],[r,r*.5,r],{ol:.02}),Y(n,fh(1,.12),`#ffffff`,[0,.01,0],[r,r,r*.9],{r:[q/2,0,0],ol:.018});let a=X(n,[0,r*.4,0]);a.rotation.z=-1,Y(a,Z.cone,i,[0,r*.45,0],[r*.55,r*1,r*.55],{ol:.02}),Y(a,Z.ball,t.c2||`#ffe14a`,[0,r*.98,0],r*.16,{ol:.016}),sg(e,a,.15,3)},flowercrown(e,t){let n=t.cols||[`#ff8fb8`,`#ffe14a`,`#a98cff`,`#ffffff`,`#ff9a5a`];for(let t=0;t<6;t++){let r=t/6*Km+.3,i=Math.sin(r)*e.wT*.62,a=Math.cos(r)*e.wT*.55,o=e.topAt(i,a),s=X(e.model,[o.p.x,o.p.y+.01,o.p.z]);s.quaternion.setFromUnitVectors(Jm,o.n),og(s,n[t%n.length],`#ffd84a`,.8)}},mini(e,t){let n=rg(e,t,{tilt:.1,sink:.02}),r=t.c||eh(e.R.c,`#ffffff`,.3);Y(n,Z.ball,r,[0,.09,0],[.16,.12,.14],{ol:.02});for(let e of[-1,1])Y(n,Z.lo,Vu,[e*.05,.11,.13],[.018,.024,.01],J);e.anim.push(t=>{n.position.y=e.T.p.y-.02+Math.abs(Math.sin(t*4))*.05})},gum(e,t){if(!e.mouth)return;let n=Y(X(e.mouth,[0,-.01,.02]),Z.ball,t.c||`#ff8fc8`,[0,0,.1],.1,{ol:.018});Y(n,Z.lo,`#ffffff`,[-.35,.4,.7],.2,J),e.anim.push(e=>{let t=e*.35%1,r=.04+t*t*.18;n.scale.setScalar(r),n.position.z=r*.9})},strawhat(e,t){let n=rg(e,t,{tilt:.1,sink:.05}),r=ig(e);Y(n,Z.cyl,t.c||`#f0d07a`,[0,.01,0],[.55*r,.025,.55*r],{ol:.02}),Y(n,Z.dome,t.c||`#f0d07a`,[0,.01,0],[.26*r,.22*r,.26*r],{ol:.02}),Y(n,Z.cyl,t.band||`#e8445a`,[0,.05*r,0],[.262*r,.05*r,.262*r],{})},beret(e,t){let n=rg(e,t,{tilt:.3,sink:.02}),r=ig(e);Y(n,Z.ball,t.c||`#d94a5a`,[.04,.03,0],[.32*r,.08*r,.3*r],{ol:.02}),Y(n,Z.cyl,t.c||`#d94a5a`,[.04,.11*r,0],[.015,.06,.015],{})},leafhat(e,t){let n=rg(e,t,{tilt:.2,sink:0}),r=Math.max(.6,e.wT*1.6);Y(n,yh(`leaf`,.03,.008),t.c||`#4fae3e`,[-.5*r,.04,0],[r,r*1.2,1],{r:[-q/2+.15,0,0],ol:.02}),sg(e,n,.05,2)},wings(e,t){let n=t.bat,r=t.c||(n?`#3a2a48`:`#ffffff`),i=e.base+e.bodyH*.55,a=e.wAt(i),o=(t.s||1)*Ym(e.bodyH*.6,.45,.8),s=[-1,1].map(t=>{let s=X(e.model,[t*a*.7,i,-e.Wmax*.35]);return s.rotation.y=t*.5,Y(s,yh(n?`bat`:`wing`,.04,.01),r,[0,0,0],[t*o,o,1],{ol:.02}),[s,t]});e.anim.push((e,t)=>{for(let[n,r]of s)n.rotation.y=r*(.5+Math.sin(e*(t?12:4))*.35)})},whiskers(e){for(let t of[-1,1]){let n=Xh(e,t*(e.ex+e.er*.6),e.my+.02,{lift:.004});for(let r of[-.2,0,.2])Q(n,wh(Th([[0,0],[t*e.er*2.2,0]],r*t),.014),Vu)}},nose(e,t){Y(Xh(e,0,(e.ey+e.my)/2,{lift:0}),Z.ball,t.c||`#ff8fa8`,[0,0,0],[e.er*.55,e.er*.42,e.er*.4],{ol:.014})},snout(e,t){let n=Xh(e,0,(e.ey+e.my)/2-.02,{lift:0}),r=t.c||`#ffa8b8`,i=e.er*1.1;Y(n,Z.cyl,r,[0,0,i*.2],[i,i*.5,i*.75],{r:[q/2,0,0],ol:.016});for(let e of[-1,1])Y(n,Z.lo,`#8a3a4a`,[e*i*.35,0,i*.47],[i*.15,i*.24,.02],J)},mustache(e,t){Y(Xh(e,0,e.my+e.mw*.5,{lift:.01}),yh(`mustache`,.03,.006),t.c||`#3a2a20`,[0,0,.01],[e.mw*1.6,e.mw*1.6,1],{ol:.012})},bandaid(e){let t=Xh(e,e.wE*.55,e.ey+e.er*2,{lift:.004,roll:.5});Q(t,[[-.11,-.04],[.11,-.04],[.11,.04],[-.11,.04]],`#f4c99a`,{ink:.01}),Q(t,[[-.035,-.035],[.035,-.035],[.035,.035],[-.035,.035]],`#e8a878`,{lift:.012})},tears(e,t){let n=[-1,1].map(n=>{let r=X(e.model),i=e.hit(n*e.ex,e.ey-e.er*1.2);return r.position.copy(i.p).addScaledVector(i.n,.03),Y(r,Z.ball,t.c||`#8fd8ff`,[0,0,0],[.03,.045,.03],{ol:.01}),[r,r.position.y,n]});e.anim.push(e=>{for(let[t,r,i]of n){let n=(e*.8+(i>0?.5:0))%1;t.position.y=r-n*.25,t.scale.setScalar(n<.85?1:(1-n)/.15)}})},eyepatch(e,t){Q(Xh(e,-e.ex,e.ey,{lift:e.er*.55+.01}),hh(e.er*1.35,e.er*1.2,0,0,28),t.c||`#1a1a22`,{ink:.012}),Q(Xh(e,0,e.ey+e.er*.9,{lift:.006}),wh([[-e.wE*.95,-e.er*.2],[0,e.er*.6],[e.wE*.95,e.er*1.4]],.03),t.c||`#1a1a22`)},freckles(e,t){for(let n of[-1,1]){let r=Xh(e,n*(e.ex+e.er*.3),e.ey-e.er*1.3,{lift:.004});for(let[e,n]of[[-.03,.01],[.02,.025],[.035,-.02],[-.01,-.025]])Q(r,hh(.011,.011,e,n,10),t.c||`#b06a4a`)}},feet(e,t){let n=t.c||eh(e.R.c,`#000000`,.12),r=[-1,1].map(t=>[Y(e.model,Z.ball,n,[t*e.Wmax*.4,e.base+.04,e.Wmax*.55],[.14,.07,.17],{ol:.02}),t]);e.anim.push((t,n)=>{for(let[i,a]of r)i.position.y=e.base+.04+(n?Math.max(0,Math.sin(t*8+(a>0?q:0)))*.06:0)})},arms(e,t){let n=e.base+e.bodyH*.38,r=e.wAt(n),i=t.c||e.R.c,a=[-1,1].map(t=>{let a=X(e.model,[t*(r-.04),n,.05]);return Y(a,Z.ball,i,[t*.07,0,0],[.11,.075,.08],{ol:.02}),[a,t]});e.anim.push((e,t)=>{for(let[n,r]of a)n.rotation.z=r*(.3+Math.sin(e*(t?9:2.5)+r)*.35)})},scarf(e,t){let n=e.base+e.bodyH*.28,r=e.wAt(n),i=t.c||`#e8445a`;Y(e.model,fh(1,.1),i,[0,n,0],[r*1,e.Wmax*0+r*.92,r*1],{r:[q/2,0,0],ol:.02}),Y(X(e.model,[r*.45,n-.02,r*.75]),Z.box,i,[0,-.1,0],[.12,.22,.04],{ol:.016,r:[.2,0,.15]})},lantern(e,t){let n=e.base+e.bodyH*.35,r=e.wAt(n),i=X(e.model,[r+.12,n,.15]);Y(i,Z.cyl,`#3a3a48`,[0,.28,0],[.008,.16,.008],{});let a=X(i,[0,.12,0]);Y(a,Z.cyl,`#3a3a48`,[0,.1,0],[.09,.03,.09],{ol:.014}),Y(a,Z.cyl,`#3a3a48`,[0,-.1,0],[.09,.03,.09],{ol:.014}),Y(a,Z.cyl8,t.c||`#ffd24a`,[0,0,0],[.075,.18,.075],J),sg(e,a,.15,3)},snowcap(e,t){for(let t=0;t<7;t++){let n=t/7*Km,r=t===0?0:e.wT*.45,i=e.topAt(Math.sin(n)*r,Math.cos(n)*r);Y(e.model,Z.ball,`#ffffff`,[i.p.x,i.p.y-.02,i.p.z],[.16,.08,.16],{ol:.02})}},goggles(e,t){let n=e.ey+e.er*2.6;for(let r of[-1,1]){let i=Xh(e,r*e.ex,n,{lift:.03,curv:!1});Y(i,Z.cyl,t.c||`#5a4a3a`,[0,0,0],[e.er*1.25,.06,e.er*1.25],{r:[q/2,0,0],ol:.016}),Y(i,Z.cyl,`#9fe0ff`,[0,0,.032],[e.er,.005,e.er],{unlit:!0,r:[q/2,0,0]})}},tail(e,t){let n=X(e.model,[0,e.base+.15,-e.Wmax*.6]);n.rotation.y=q/2;let r=Mh(e,n,{len:t.len||.45,r0:.06,r1:.02,color:t.c||e.R.c,rings:10});e.anim.push((e,t)=>{r.curl(.4,1.6,t?1.2:.5,e,5,0).pose()})},drips(e,t){let n=t.n||5,r=t.c||eh(e.R.c,`#000000`,.08),i=Qm(e.R._seed+5),a=e.bodyH;for(let t=0;t<n;t++){let o=-1.5+t/Math.max(1,n-1)*3+(i()-.5)*.3,s=e.base+a*(.22+i()*.3),c=e.hit(0,s,o),l=X(e.model,[c.p.x,c.p.y,c.p.z]),u=.07+i()*.08,d=Y(l,Z.ball,r,[0,-u*.5,0],[.038,u,.038],{ol:.016}),f=Y(l,Z.ball,r,[0,-u*1.4,0],[.05,.06,.05],{ol:.014}),p=i();e.anim.push(e=>{let t=(e*.45+p)%1,n=1+t*.5;d.scale.y=u*n,d.position.y=-u*.5*n,f.position.y=-u*1.4*n-(t>.7?(t-.7)*1.4:0),f.visible=f.position.y+l.position.y>.02})}},puddle(e,t){let n=t.c||eh(e.R.c,`#000000`,.15),r=e.Wmax*(t.r||1.35),i=Y(e.root,Z.ball,n,[0,0,.05],[r,.035,r*.9],{ol:.02});e.anim.push(e=>{i.scale.x=r*(1+Math.sin(e*1.2)*.04)})},eyeballs(e,t){cg(e,t.n||6,{yMin:-.1,face:!1}).forEach((n,r)=>{if(n.miss)return;let i=.06+r*37%5*.012,a=X(Zh(e,n,{lift:0}));Y(a,Z.ball,`#f4efe0`,[0,0,0],i,{ol:.014}),Y(a,Z.lo,t.c||`#d83a3a`,[0,0,i*.82],[i*.5,i*.5,i*.25],J),Y(a,Z.lo,Vu,[0,0,i*.95],[i*.24,i*.24,i*.1],J),e.anim.push(e=>{let t=Math.floor(e*.8+r*.37);a.rotation.y=(Zm(t+r)-.5)*1.4,a.rotation.x=(Zm(t*1.7+r)-.5)*1})})},mouths(e,t){let n=cg(e,t.n||3,{yMin:-.1}),r=Qm(e.R._seed+9);n.forEach((t,n)=>{if(t.miss)return;let i=Zh(e,t,{lift:.004,roll:(r()-.5)*.6}),a=.07+r()*.05;i.userData.k={kx:.7,ky:.7},Q(i,hh(a,a*.5,0,0,24),`#2a0a12`,{ink:.018}),Q(i,Eh(Wh(a*.9,a*.4,5,!0),1,1,0,a*.42),`#f4efdf`,{lift:.012}),Q(i,Eh(Wh(a*.8,a*.35,4,!1),1,1,0,-a*.42),`#f4efdf`,{lift:.012}),e.anim.push(e=>{i.scale.y=1+.35*Math.max(0,Math.sin(e*2.3+n*1.7))})})},tentacles(e,t){let n=t.n||4,r=t.c||e.R.c,i=Qm(e.R._seed+17),a=t.len||.7;for(let o=0;o<n;o++){let s=(t.back?q*.6:q*.25)+o/n*(t.back?q*.8:q*1.5)+(i()-.5)*.3,c=t.back?s+q/2:s+q*.25+0,l=t.back?c:.85+o/Math.max(1,n-1)*(Km-1.7),u=e.hit(0,e.base+.12,l,!0),d=X(e.model,[u.p.x*.9,e.base+.1,u.p.z*.9]);d.rotation.y=l-q/2;let f=Mh(e,d,{len:a*(.8+i()*.4),r0:t.r||.08,r1:.015,color:r,rings:14,ol:.02}),p=i()*6,m=t.up?3.2:t.down?.5:2.2,h=t.up?.6:t.down?-1.35:-.12;e.anim.push((e,t)=>{f.curl(h,m,t?1.6:.8,e,t?3.5:1.8,p).pose()}),f.curl(h,m).pose()}},legs(e,t){let n=t.n||8,r=t.c||eh(e.R.c,`#000000`,.25),i=e.base+e.bodyH*.35;for(let a=0;a<n;a++){let o=a<n/2?-1:1,s=a%(n/2),c=q/2*o+(s-(n/4-.5))*.42*-o,l=e.hit(0,i,c,!0),u=X(e.model,[l.p.x*.92,i,l.p.z*.92]);u.rotation.y=c-q/2;let d=Mh(e,u,{len:t.len||.62,r0:.04,r1:.016,color:r,rings:10,ol:.016}),f=s*1.3+(o>0?q:0);e.anim.push((e,t)=>{d.curl(1,-3.4,t?.9:.25,e,t?7:2,f).pose()})}},spikes(e,t){let n=cg(e,t.n||10,{yMin:t.yMin==null?0:t.yMin}),r=t.c||eh(e.R.c,`#000000`,.2);for(let i of n)i.miss||Y(Zh(e,i,{lift:-.02,up:!0}),t.round?Z.cone8:Z.cone,r,[0,(t.len||.24)/2,0],[t.w||.075,t.len||.24,t.w||.075],{ol:.016})},crystals(e,t){let n=cg(e,t.n||6,{yMin:.2}),r=Qm(e.R._seed+21),i=[].concat(t.c||`#9fe8ff`);n.forEach((n,a)=>{if(n.miss)return;let o=Zh(e,n,{lift:-.03,up:!0});o.rotateX((r()-.5)*.5),o.rotateZ((r()-.5)*.5);let s=.16+r()*.16,c=i[a%i.length];Y(o,Z.cone6,c,[0,s*.45,0],[.06,s,.06],{ol:.016,unlit:!!t.glow})})},sprinkles(e,t){let n=cg(e,t.n||16,{yMin:t.yMin==null?.35:t.yMin,face:!0,jitter:1}),r=t.cols||[`#ff5a7a`,`#ffe14a`,`#5ac8fa`,`#7ad86a`,`#ffffff`,`#b38cff`],i=Qm(e.R._seed+23);n.forEach((t,n)=>{t.miss||Y(Zh(e,t,{lift:.008,roll:i()*q}),Z.cap,r[n%r.length],[0,0,0],[.032,.03,.032],{r:[0,0,q/2]})})},dots(e,t){let n=cg(e,t.n||10,{yMin:t.yMin==null?-.2:t.yMin,face:!!t.face}),r=t.c||`#ffffff`,i=Qm(e.R._seed+29);n.forEach(n=>{if(n.miss)return;let a=Zh(e,n,{lift:.002}),o=(t.r||.06)*(.7+i()*.6);Y(a,Z.lo,r,[0,0,0],[o,o,.02],{unlit:!!t.unlit})})},starspots(e,t){let n=cg(e,t.n||10,{yMin:-.2,face:!1}),r=Qm(e.R._seed+31);n.forEach((n,i)=>{if(n.miss)return;let a=Zh(e,n,{lift:.006,roll:r()});a.userData.k={kx:.6,ky:.6},Q(a,Eh(i%3?_h.star:_h.spark,.035+r()*.03),t.c||`#fff6a0`)})},heartspots(e,t){let n=cg(e,t.n||7,{yMin:-.2}),r=Qm(e.R._seed+33);n.forEach(n=>{if(n.miss)return;let i=Zh(e,n,{lift:.006,roll:(r()-.5)*.8});i.userData.k={kx:.6,ky:.6},Q(i,Eh(_h.heart,.05+r()*.03),t.c||`#ff6a9a`)})},seeds(e,t){cg(e,t.n||18,{yMin:-.3,face:!1,jitter:.6}).forEach(n=>{n.miss||Y(Zh(e,n,{lift:.004}),Z.lo,t.c||`#ffe08a`,[0,0,0],[.018,.03,.012],J)})},moss(e,t){let n=cg(e,t.n||9,{yMin:.3,face:!0,jitter:1}),r=Qm(e.R._seed+37);n.forEach((n,i)=>{if(n.miss)return;let a=Zh(e,n,{lift:-.02}),o=.07+r()*.06;Y(a,Z.ball,i%2?t.c||`#5a9a3a`:eh(t.c||`#5a9a3a`,`#c8ff7a`,.3),[0,0,0],[o*1.3,o*1.3,o*.7],{ol:.016})})},warts(e,t){let n=cg(e,t.n||9,{yMin:-.2,face:!1,jitter:.8}),r=Qm(e.R._seed+41);n.forEach(n=>{if(n.miss)return;let i=Zh(e,n,{lift:-.01}),a=.035+r()*.04;Y(i,Z.ball,t.c||eh(e.R.c,`#000000`,.2),[0,0,0],[a,a,a*.8],{ol:.012})})},bubblesin(e,t){fg.bubbles(e,t)},worms(e,t){let n=cg(e,t.n||4,{yMin:.1,face:!1}),r=Qm(e.R._seed+43);n.forEach((n,i)=>{if(n.miss)return;let a=X(e.model,[n.p.x,n.p.y,n.p.z]);a.quaternion.setFromUnitVectors(new Gm(1,0,0),n.n),a.rotateX(r()*q);let o=Mh(e,a,{len:.18+r()*.1,r0:.026,r1:.02,color:t.c||`#e88a9a`,rings:8,ol:.012}),s=r()*6;e.anim.push(e=>{o.curl(0,.5,3,e,6,s).pose()})})},stitches(e,t){let n=e.bodyH,r=[];for(let i=0;i<9;i++){let a=i/8;r.push(e.hit(-e.Wmax*.9+a*e.Wmax*1.2,e.base+n*(.95-a*.55),-.9+a*.4+(t.ry||0),!0))}let i=t.c||`#2a1a1a`;for(let t=0;t<8;t++){let n=r[t],a=r[t+1];if(n.miss||a.miss)continue;let o=n.p.clone().add(a.p).multiplyScalar(.5),s=a.p.clone().sub(n.p),c=s.length(),l=n.n.clone().add(a.n).normalize(),u=X(e.model,[o.x,o.y,o.z]);u.quaternion.setFromUnitVectors(new Gm(1,0,0),s.normalize()),Y(u,Z.cyl8,i,[0,0,0],[c*.5,.015,.015],{unlit:!0,r:[0,0,q/2]});let d=X(e.model,[o.x+l.x*.005,o.y+l.y*.005,o.z+l.z*.005]);d.quaternion.setFromUnitVectors(qm,l),d.rotateY(0);let f=new Gm().crossVectors(s,l).normalize(),p=X(e.model,[o.x,o.y,o.z]);p.quaternion.setFromUnitVectors(new Gm(1,0,0),f),Y(p,Z.cyl8,i,[0,0,0],[.11,.013,.013],{unlit:!0,r:[0,0,q/2]})}},knife(e,t){let n=e.topAt(e.wT*.3,-.05),r=X(e.model,[n.p.x,n.p.y-.12,n.p.z]);r.rotation.set(.2,.3,-.5),Y(r,yh(`blade`,.025,.006),`#d8dde4`,[0,-.15,0],[.9,.9,1],{ol:.016}),Y(r,Z.box,`#5a3a22`,[0,-.18,0],[.13,.03,.06],{ol:.014}),Y(r,Z.cyl,`#7a4a2a`,[0,-.3,0],[.04,.22,.04],{ol:.016}),r.scale.y=-1,r.position.y+=0},nails(e,t){let n=t.n||2,r=Qm(e.R._seed+51);for(let t=0;t<n;t++){let i=e.topAt((t-(n-1)/2)*e.wT*.5,(r()-.5)*.2),a=X(e.model,[i.p.x,i.p.y-.08,i.p.z]);a.quaternion.setFromUnitVectors(qm,i.n),a.rotateX((r()-.5)*.6),a.rotateZ((r()-.5)*.6),Y(a,Z.cyl8,`#8a8f98`,[0,.12,0],[.022,.26,.022],{ol:.012}),Y(a,Z.cyl,`#9aa0aa`,[0,.25,0],[.06,.02,.06],{ol:.012})}},arrow(e,t){let n=e.hit(0,e.base+e.bodyH*.6,-1.3),r=X(e.model,[n.p.x,n.p.y,n.p.z]);r.quaternion.setFromUnitVectors(qm,n.n),r.rotateX(.3),Y(r,Z.cyl8,`#8a5a3a`,[0,.15,0],[.015,.4,.015],{ol:.01});for(let e=0;e<3;e++)Y(r,Z.box,t.c||`#e8445a`,[Math.sin(e*2.1)*.03,.3,Math.cos(e*2.1)*.03],[.012,.1,.06],{r:[0,e*2.1,0],ol:.008})},pins(e,t){let n=cg(e,t.n||4,{yMin:.1}),r=[`#e8445a`,`#4a8cff`,`#ffd23a`,`#7ad86a`];n.forEach((t,n)=>{if(t.miss)return;let i=Zh(e,t,{lift:0,up:!0});i.rotateX(.4-n*.2),Y(i,Z.cyl8,`#c8ccd4`,[0,.08,0],[.008,.16,.008],{}),Y(i,Z.ball,r[n%4],[0,.17,0],.035,{ol:.012})})},chains(e,t){let n=e.base+e.bodyH*(t.y||.42);for(let r=0;r<16;r++){let i=r/16*Km,a=e.hit(0,n+Math.sin(i*1+.5)*.08,i,!0);if(a.miss)continue;let o=X(e.model,[a.p.x,a.p.y,a.p.z]);o.rotation.y=i+q/2,r%2&&o.rotateX(q/2),Y(o,fh(1,.32),t.c||`#8a8f98`,[0,0,0],[.085,.06,.06],{})}t.ball&&Y(X(e.root,[e.Wmax*1.05,.11,.35]),Z.ball,`#3a3d44`,[0,0,0],.11,{ol:.02})},aura(e,t){for(let n of e.bodies){let r=new Br(n.geometry,lh(t.c||`#8affd8`,t.op||.22));r.scale.setScalar(1.12),r.raycast=()=>{},r.position.y=-e.base*.12,n.add(r),e.anim.push(e=>{r.scale.setScalar(1.1+Math.sin(e*2.5)*.04)})}},hands(e,t){let n=t.n||2,r=t.c||e.R.c,i=Qm(e.R._seed+61);for(let a=0;a<n;a++){let n=a%2?1:-1,o=e.topAt(n*e.wT*(.35+.1*(a>>1)),(a>>1)*-.2),s=X(e.model,[o.p.x,o.p.y-.06,o.p.z]);s.rotation.y=n<0?q:0;let c=Mh(e,s,{len:t.len||.5,r0:.09,r1:.065,color:r,rings:10,ol:.02}),l=X(s),u=1.45;Y(l,Z.ball,r,[.03,0,0],[.1*u,.085*u,.05*u],{ol:.018});for(let e=0;e<4;e++)Y(l,Z.cap,r,[.14*u,(e-1.5)*.045*u,0],[.045*u,.07*u,.045*u],{r:[0,0,-q/2+(e-1.5)*.22],ol:.014});Y(l,Z.cap,r,[.05*u,.1*u,.02],[.045*u,.06*u,.045*u],{r:[0,0,-.5],ol:.014});let d=i()*6;e.anim.push((e,t)=>{c.curl(1.25,-.6,t?1.4:.6,e,2.4,d).pose(),l.position.set(c.tipX,c.tipY,0),l.rotation.z=c.tipH+Math.sin(e*5+d)*.2})}},flies(e,t){mg.flies(e,t)},bones(e,t){let n=cg(e,t.n||3,{yMin:0}),r=Qm(e.R._seed+71);n.forEach(t=>{if(t.miss)return;let n=Zh(e,t,{lift:-.05,up:!0});n.rotateZ((r()-.5)*.8),Y(n,xh(`bone`),`#f4ecd6`,[0,.18,0],.9,{ol:.016})})},bandage(e,t){let n=X(Zh(e,e.hit(e.wE*.4,e.base+e.bodyH*.35,.6),{lift:0}));Y(n,Z.box,t.c||`#efe6d0`,[0,-.12,.02],[.08,.26,.012],{ol:.012,r:[.15,0,.2]}),sg(e,n,.15,2.5,0,`x`)},grave(e,t){let n=X(e.root,[e.Wmax*1.15*(e.R.size||1),0,-.45]);n.rotation.set(0,-.35,.08),Y(n,Z.box,t.c||`#8a8f98`,[0,.3,0],[.42,.6,.12],{ol:.022}),Y(n,Z.cyl,t.c||`#8a8f98`,[0,.6,0],[.21,.12,.21],{r:[q/2,0,0],ol:.022}),Y(n,Z.box,`#5a5f68`,[0,.42,.065],[.05,.26,.01],J),Y(n,Z.box,`#5a5f68`,[0,.48,.065],[.18,.05,.01],J)},toadstools(e,t){let n=cg(e,t.n||3,{yMin:.25,face:!1,jitter:1}),r=Qm(e.R._seed+81);n.forEach(n=>{if(n.miss)return;let i=Zh(e,n,{lift:-.02,up:!0}),a=.6+r()*.5;Y(i,Z.cyl,`#e8dcc0`,[0,.06*a,0],[.03*a,.12*a,.03*a],{ol:.012}),Y(i,Z.dome,t.c||`#8a4a6a`,[0,.11*a,0],[.1*a,.07*a,.1*a],{ol:.014})})},tongue(e,t){if(!e.mouth)return;let n=X(e.mouth,[0,-e.mw*.4,0]);n.rotation.y=-q/2;let r=Mh(e,n,{len:t.len||.4,r0:.05,r1:.04,color:t.c||`#d8506a`,rings:12,ol:.016});e.anim.push(e=>{r.curl(-1.2,.8,.9,e,2.5,0).pose()})},glowcracks(e,t){let n=t.c||`#ff8a2a`,r=Qm(e.R._seed+91),i=e.bodyH;for(let a=0;a<(t.n||3);a++){let t=-1.6+a*1.3+r()*.4,o=[],s=(r()-.5)*.3,c=e.base+i*(.85-r()*.15);for(let n=0;n<6;n++)o.push(e.hit(s,c,t,!0)),s+=(n%2?1:-1)*(.05+r()*.08),c-=i*.11;for(let t=0;t<o.length-1;t++){let r=o[t],i=o[t+1];if(r.miss||i.miss)continue;let a=r.p.clone().add(i.p).multiplyScalar(.5),s=i.p.clone().sub(r.p),c=s.length(),l=X(e.model,[a.x,a.y,a.z]);l.quaternion.setFromUnitVectors(qm,s.normalize()),Y(l,Z.cyl8,n,[0,0,0],[.022,c+.02,.022],J)}}},trap(e,t){let n=e.base+.06;for(let t=0;t<12;t++){let r=t/12*Km+.13,i=e.hit(0,n,r,!0);if(i.miss)continue;let a=X(e.model,[i.p.x+Math.sin(r)*.03,.02,i.p.z+Math.cos(r)*.03]);a.rotation.y=r,a.rotateX(.55),Y(a,Z.cone,`#fffaf0`,[0,.13,0],[.065,.3,.065],{ol:.014})}},eggtop(e,t){let n=rg(e,t,{tilt:.25,sink:.08}),r=Ym(e.wT*.85,.2,.42);Y(n,Nh(e,[[.001,r*.8],[r*.5,r*.7],[r*.85,r*.4],[r,0]],{jag:-.1}),t.c||`#f6efdd`,[0,0,0],1,{m:sh(t.c||`#f6efdd`),ol:.022})},cloud(e,t){let n=X(e.root,[0,(e.top+.45)*(e.R.size||1),0]);for(let[e,r,i]of[[0,.05,.22],[-.22,0,.16],[.22,0,.17],[.1,.12,.15]])Y(n,Z.ball,t.c||`#ffffff`,[e,r,0],[i,i*.8,i*.8],{ol:.02});e.anim.push(e=>{n.position.x=Math.sin(e*.8)*.08}),e.cloudG=n},ribbon(e,t){ug.bow(e,{...t,side:.001})}};function dg(e){let t=e.base+e.bodyH*.36;return{c:new Gm(0,t,-.06),r:Math.min(e.wAt(t),e.Wmax)*.5}}var fg={bubbles(e,t){let{c:n,r}=dg(e),i=Qm(e.R._seed+101),a=e.bodyH;for(let o=0;o<(t.n||6);o++){let o=(i()-.5)*r*1.3,s=(i()-.5)*r*1,c=(t.s||.03)+i()*.04,l=i(),u=Y(e.model,Z.lo,t.c||`#ffffff`,[o,n.y,s],c,{unlit:!0});if(t.sink){let t=e.base+a*(.12+i()*.22);e.anim.push(e=>{u.position.y=t+Math.sin(e*1.5+l*6)*.02})}else e.anim.push(t=>{let n=(t*.2+l)%1;u.position.y=e.base+a*(.12+n*.6),u.scale.setScalar(c*Math.min(1,(1-n)*5))})}},fish(e,t){let{c:n,r}=dg(e),i=X(e.model,[n.x,n.y,n.z]),a=X(i,[r*.6,0,0]);Y(a,xh(`fish`),t.c||`#ff8a3a`,[0,0,0],.9*Math.min(1,r*2.2),{}),a.rotation.y=-q/2,e.anim.push(e=>{i.rotation.y=e*.9,a.rotation.z=Math.sin(e*8)*.15})},coin(e,t){let{c:n,r}=dg(e),i=Y(e.model,Z.cyl,t.c||`#ffcf3a`,[n.x,n.y,n.z],[r*.5,.04,r*.5],{r:[q/2,0,0]});e.anim.push(e=>{i.rotation.z=e*1.5})},gem(e,t){let{c:n,r}=dg(e),i=Y(e.model,Z.oct,t.c||`#ff5aa8`,[n.x,n.y,n.z],[r*.45,r*.65,r*.45],{});e.anim.push(e=>{i.rotation.y=e})},heart(e,t){let{c:n,r}=dg(e),i=Y(e.model,yh(`heart`,.08,.02),t.c||`#ff3a6a`,[n.x,n.y,n.z],[r*.6,r*.6,1],{});e.anim.push(e=>{let t=1+.12*Math.max(0,Math.sin(e*6));i.scale.set(r*.6*t,r*.6*t,1)})},star(e,t){let{c:n,r}=dg(e),i=Y(e.model,yh(`star`,.08,.02),t.c||`#ffd23a`,[n.x,n.y,n.z],[r*.7,r*.7,1],{});e.anim.push(e=>{i.rotation.y=e*1.2})},skull(e,t){let{c:n,r}=dg(e),i=r*(t.k||2.3),a=X(e.model,[n.x,n.y+.06,n.z]);Y(a,xh(`skull`),t.c||`#f1ead6`,[0,0,0],i,{});for(let e of[-1,1])Y(a,Z.lo,`#1a1418`,[e*.11*i,.04*i,.24*i],[.08*i,.09*i,.05*i],J),Y(a,Z.lo,t.glow||`#ff4a3a`,[e*.11*i,.04*i,.28*i],[.025*i,.025*i,.02*i],J);Y(a,Z.cone,`#1a1418`,[0,-.06*i,.27*i],[.035*i,.06*i,.02*i],{unlit:!0,r:[0,0,q]}),e.anim.push(e=>{a.rotation.y=Math.sin(e*.7)*.4,a.position.y=n.y+.02+Math.sin(e*1.3)*.02})},ribs(e,t){let{c:n,r}=dg(e),i=Y(e.model,xh(`ribs`),t.c||`#f1ead6`,[n.x,n.y+.04,n.z+.06],r*(t.k||3),{});e.anim.push(e=>{i.rotation.y=Math.sin(e*.6)*.25})},bones(e,t){let{c:n,r}=dg(e),i=Qm(e.R._seed+111);for(let a=0;a<(t.n||3);a++){let a=Y(e.model,xh(`bone`),t.c||`#f1ead6`,[n.x+(i()-.5)*r,n.y+(i()-.5)*r*.8,n.z+(i()-.5)*r*.6],r*.9,{r:[i()*3,i()*3,i()*3]}),o=i()*6;e.anim.push(e=>{a.rotation.z=o+e*.3})}},eyeballs(e,t){let{c:n,r}=dg(e),i=Qm(e.R._seed+121);for(let a=0;a<(t.n||3);a++){let a=X(e.model,[n.x+(i()-.5)*r*1.2,n.y+(i()-.5)*r*.9,n.z+(i()-.2)*r*.6]),o=r*(.3+i()*.15);Y(a,Z.ball,`#f4efe0`,[0,0,0],o,{}),Y(a,Z.lo,t.c||`#3ab0d8`,[0,0,o*.82],[o*.5,o*.5,o*.25],J),Y(a,Z.lo,Vu,[0,0,o*.95],[o*.24,o*.24,o*.1],J);let s=i()*6;e.anim.push(e=>{a.rotation.y=Math.sin(e*.8+s)*.9,a.rotation.x=Math.sin(e*.6+s*2)*.5})}},duck(e,t){let{c:n,r}=dg(e),i=r*1.4,a=X(e.model,[n.x,n.y-.03,n.z]);Y(a,Z.ball,t.c||`#ffd84a`,[0,0,0],[.2*i,.14*i,.15*i],{}),Y(a,Z.ball,t.c||`#ffd84a`,[.08*i,.15*i,.04*i],.1*i,{}),Y(a,Z.cone,`#ff8a2a`,[.08*i,.14*i,.15*i],[.04*i,.07*i,.03*i],{r:[q/2,0,0]}),Y(a,Z.lo,Vu,[.12*i,.18*i,.11*i],.015*i,J),e.anim.push(e=>{a.rotation.y=Math.sin(e*.8)*.5,a.position.y=n.y-.03+Math.sin(e*1.6)*.02})},candy(e,t){let{c:n,r}=dg(e),i=r*1.2,a=X(e.model,[n.x,n.y,n.z]);Y(a,Z.ball,t.c||`#ff5a8a`,[0,0,0],.12*i,{});for(let e of[-1,1])Y(a,Z.cone,t.c||`#ff5a8a`,[e*.17*i,0,0],[.08*i,.12*i,.08*i],{r:[0,0,e*q/2]});e.anim.push(e=>{a.rotation.z=e*.7})},core(e,t){let{c:n,r}=dg(e),i=Y(e.model,Z.ball,t.c||`#ffef7a`,[n.x,n.y,n.z],r*.4,J);Y(e.model,Z.ball,eh(t.c||`#ffef7a`,`#ffffff`,.6),[n.x,n.y,n.z],r*.22,J),e.anim.push(e=>{i.scale.setScalar(r*.4*(1+Math.sin(e*3)*.12))})},planet(e,t){let{c:n,r}=dg(e),i=X(e.model,[n.x,n.y,n.z]);Y(i,Z.ball,t.c||`#ffb35a`,[0,0,0],r*.35,{}),Y(i,fh(1,.06),t.c2||`#ffe8a8`,[0,0,0],r*.6,{r:[q/2-.4,0,.3]}),e.anim.push(e=>{i.rotation.y=e*.5})},teeth(e,t){let{c:n,r}=dg(e),i=Qm(e.R._seed+131);for(let a=0;a<(t.n||5);a++){let t=Y(e.model,Z.cone6,`#f4efdf`,[n.x+(i()-.5)*r*1.3,n.y+(i()-.5)*r,n.z+(i()-.5)*r*.6],[.035,.08,.035],{r:[i()*3,i()*3,i()*3]}),a=i()*6;e.anim.push(e=>{t.rotation.x=a+e*.5})}},cherry(e,t){let{c:n,r}=dg(e),i=X(e.model,[n.x,n.y,n.z]);for(let e of[-1,1])Y(i,Z.ball,`#e8263e`,[e*r*.25,-r*.1,0],r*.25,{});Y(i,Z.cyl,`#5a8a2a`,[0,r*.25,0],[.01,r*.7,.01],{}),e.anim.push(e=>{i.rotation.y=Math.sin(e)*.6})}};function pg(e,t,n,{rise:r=.6,speed:i=.3,y0:a,spreadR:o,wob:s=.08,fall:c=!1}={}){let l=e.top,u=[];a??=l*.8,o??=e.Wmax*.9;for(let e=0;e<t;e++){let r=e/t*Km+.5,i=n(e);i.position.set(Math.cos(r)*o,a,Math.sin(r)*o*.6),u.push([i,Math.cos(r)*o,Math.sin(r)*o*.6,e/t,i.scale.x,i.scale.y,i.scale.z])}e.anim.push(e=>{for(let t=0;t<u.length;t++){let[n,o,l,d,f,p,m]=u[t],h=(e*i+d)%1,g=Math.sin(h*q);n.position.set(o+Math.sin(e*2+t)*s,c?a+r-h*r:a+h*r,l),n.scale.set(f*g,p*g,m*g)}})}var mg={hearts(e,t){pg(e,3,()=>Y(e.fxg,yh(`heart`,.04,.01),t.c||`#ff5a8a`,[0,0,0],[.09,.09,1],{unlit:!0,ol:.012}),{speed:.35})},sparkles(e,t){let n=[],r=e.top,i=e.Wmax;for(let a=0;a<4;a++){let o=a/4*Km+.8;n.push(Y(e.fxg,yh(`spark`,.03,.006),t.c||`#fff27a`,[Math.cos(o)*i*1.05,r*(.4+a%2*.45),Math.sin(o)*i*.5+.1],[.1,.1,1],{unlit:!0,ol:.01}))}e.anim.push(e=>{n.forEach((t,n)=>{let r=Math.max(.001,Math.sin(e*3+n*1.7))*.1;t.scale.set(r,r,1),t.rotation.z=e*.8})})},notes(e,t){pg(e,3,n=>Y(e.fxg,yh(`note`,.03,.006),t.c||[`#5a7cff`,`#ff5a8a`,`#3ab07a`][n],[0,0,0],[.16,.16,1],{unlit:!0,ol:.012}),{speed:.3,wob:.15})},zzz(e,t){pg(e,3,()=>Y(e.fxg,yh(`zed`,.03,.006),t.c||`#ffffff`,[0,0,0],[.1,.1,1],{unlit:!0,ol:.012}),{speed:.25,spreadR:e.Wmax*.5,rise:.5})},bubbles(e,t){pg(e,5,()=>{let n=Y(e.fxg,Z.lo,t.c||`#bfefff`,[0,0,0],.05,{unlit:!0});return Y(n,Z.lo,`#ffffff`,[-.35,.35,.6],.3,J),n},{speed:.3,rise:.8,y0:e.top*.6})},petals(e,t){pg(e,5,n=>Y(e.fxg,Z.lo,t.c||`#ffb3cf`,[0,0,0],[.05,.012,.035],{unlit:!0,r:[n,n*2,0]}),{speed:.22,rise:1,y0:.05,fall:!0,spreadR:e.Wmax*1.1,wob:.2})},leaves(e,t){pg(e,4,n=>Y(e.fxg,yh(`leaf`,.02,.005),t.c||`#7ac84a`,[0,0,0],[.14,.14,1],{unlit:!0,r:[n,n*2,0],ol:.01}),{speed:.2,rise:1.1,y0:.05,fall:!0,spreadR:e.Wmax*1.1,wob:.25})},snow(e,t){pg(e,6,n=>Y(e.fxg,yh(`snow`,.02,.004),t.c||`#ffffff`,[0,0,0],[.06,.06,1],{unlit:!0,r:[0,0,n]}),{speed:.18,rise:1.2,y0:.05,fall:!0,spreadR:e.Wmax*1.05,wob:.15})},confetti(e,t){let n=[`#ff5a7a`,`#ffe14a`,`#5ac8fa`,`#7ad86a`,`#b38cff`,`#ff9a3a`];pg(e,6,t=>Y(e.fxg,Z.box,n[t],[0,0,0],[.05,.03,.01],{unlit:!0,r:[t,t*2,t]}),{speed:.3,rise:1.2,y0:.05,fall:!0,spreadR:e.Wmax*1,wob:.2})},flames(e,t){e.top;let n=[];for(let r=0;r<3;r++){let i=(r-1)*e.wT*.45,a=e.topAt(i,0),o=X(e.model,[a.p.x,a.p.y-.06,a.p.z]),s=r===1?1.3:.9;Y(o,yh(`flame`,.04,.008),t.c||`#ff6a2a`,[0,.25*s,0],[.42*s,.5*s,1],{unlit:!0,ol:.014}),Y(o,yh(`flame`,.04,.008),t.c2||`#ffd23a`,[0,.2*s,.03],[.22*s,.3*s,1],J),n.push([o,r])}e.anim.push(e=>{for(let[t,r]of n)t.scale.y=1+Math.sin(e*11+r*2)*.15,t.rotation.z=Math.sin(e*6+r)*.12})},embers(e,t){pg(e,5,()=>Y(e.fxg,Z.lo,t.c||`#ffa03a`,[0,0,0],.03,J),{speed:.4,rise:.9,y0:e.top*.7,wob:.12})},smoke(e,t){pg(e,4,()=>Y(e.fxg,Z.ball,t.c||`#8a8a96`,[0,0,0],.12,{m:ch(t.c||`#9a9aa6`,.6)}),{speed:.22,rise:.8,y0:e.top*.85,spreadR:e.Wmax*.4,wob:.15})},gloom(e,t){pg(e,6,()=>Y(e.fxg,Z.lo,t.c||`#1a1020`,[0,0,0],.045,J),{speed:.3,rise:.9,y0:e.top*.4,spreadR:e.Wmax*.9,wob:.1})},mist(e,t){pg(e,5,()=>Y(e.fxg,Z.ball,t.c||`#b8d8c8`,[0,0,0],[.22,.08,.22],{m:ch(t.c||`#b8d8c8`,.45)}),{speed:.12,rise:.15,y0:.05,spreadR:e.Wmax*1.2,wob:.3})},rain(e,t){e.cloudG||ug.cloud(e,{c:t.cloud||`#c8d0dc`});let n=e.cloudG,r=[];for(let e=0;e<5;e++)r.push(Y(n,Z.ball,t.c||`#7ac8ff`,[(e-2)*.1,-.1,.05],[.015,.04,.015],J));e.anim.push(e=>{r.forEach((t,n)=>{let r=(e*1.2+n*.37)%1;t.position.y=-.12-r*.35})})},zap(e,t){let n=[],r=e.top;for(let i=0;i<3;i++){let a=i/3*Km+.6;n.push(Y(e.fxg,yh(`bolt`,.03,.006),t.c||`#ffe63a`,[Math.cos(a)*e.Wmax*1,r*(.5+i*.2),Math.sin(a)*.4+.1],[.12,.12,1],{unlit:!0,ol:.012,r:[0,0,(i-1)*.5]}))}e.anim.push(e=>{n.forEach((t,n)=>{t.visible=Math.sin(e*9+n*2.1)>.3})})},wisps(e,t){let n=[],r=e.top;for(let r=0;r<3;r++){let r=X(e.fxg);Y(r,yh(`flame`,.03,.006),t.c||`#9af0ff`,[0,0,0],[.18,.22,1],{unlit:!0,ol:.012}),Y(r,Z.lo,`#ffffff`,[0,-.04,.02],.025,J),n.push(r)}e.anim.push(t=>{n.forEach((n,i)=>{let a=t*.8+i/3*Km;n.position.set(Math.cos(a)*e.Wmax*1.25,r+.12+Math.sin(t*2+i)*.08,Math.sin(a)*e.Wmax*.9-.15)})})},bats(e,t){let n=[],r=e.top;for(let t=0;t<3;t++){let t=X(e.fxg);Y(t,Z.ball,`#2a2030`,[0,0,0],.04,{});let r=[-1,1].map(e=>Y(t,yh(`bat`,.02,.004),`#2a2030`,[e*.02,0,0],[e*.12,.12,1],{ol:.008}));n.push([t,r])}e.anim.push(t=>{n.forEach(([n,i],a)=>{let o=t*1.1+a/3*Km;n.position.set(Math.cos(o)*e.Wmax*1.2,r+.25+Math.sin(t*3+a)*.08,Math.sin(o)*e.Wmax*.9),n.rotation.y=-o,i[0].rotation.y=Math.sin(t*16+a)*.7,i[1].rotation.y=-i[0].rotation.y})})},fireflies(e,t){let n=[];for(let r=0;r<5;r++)n.push(Y(e.fxg,Z.lo,t.c||`#e8ff6a`,[0,0,0],.03,J));e.anim.push(t=>{n.forEach((n,r)=>{n.position.set(Math.sin(t*.7+r*1.3)*e.Wmax*1.1,e.top*.6+Math.sin(t*1.1+r*2)*.3,Math.cos(t*.5+r*1.9)*e.Wmax*.8),n.visible=Math.sin(t*2.5+r*1.7)>-.4})})},flies(e,t){let n=[],r=e.top;for(let t=0;t<4;t++){let t=X(e.fxg);Y(t,Z.lo,`#141414`,[0,0,0],.022,J);for(let e of[-1,1])Y(t,Z.lo,`#d8e8f0`,[e*.022,.015,0],[.02,.008,.012],J);n.push(t)}e.anim.push(t=>{n.forEach((n,i)=>{let a=t*(2+i*.4)+i*1.6;n.position.set(Math.cos(a)*e.Wmax*(.7+.1*i),r*.85+Math.sin(a*2.3)*.15,Math.sin(a)*e.Wmax*.6)})})},stars(e,t){let n=[],r=e.top;for(let r=0;r<3;r++)n.push(Y(e.fxg,yh(`star`,.03,.006),t.c||`#ffe14a`,[0,0,0],[.07,.07,1],{unlit:!0,ol:.01}));e.anim.push(e=>{n.forEach((t,n)=>{let i=e*2+n/3*Km;t.position.set(Math.cos(i)*.3,r+.12,Math.sin(i)*.25),t.rotation.z=e*3})})}},hg={hop:(e,t,n)=>Ku(e,t,n,{rate:1.6,height:.4}),bounce:(e,t,n)=>Ku(e,t,n,{rate:2.6,height:.22,squash:.22}),bighop:(e,t,n)=>Ku(e,t,n,{rate:1.05,height:.7,squash:.24}),jiggle:(e,t,n)=>{let r=n?1:.35,i=Math.sin(t*9)*.06*r;return e.position.y=0,e.scale.set(1+i,1-i*1.2,1+i),e.rotation.z=Math.sin(t*4.5)*.06*r,0},waddle:(e,t,n)=>(qu(e,t,n,{rate:2.2,roll:.14,bob:.06}),0),crawl:(e,t,n)=>{let r=(n?Math.sin(t*4):Math.sin(t*1.5)*.3)*.5+.5;return e.scale.set(1-.06*r,1-.14*r,1+.22*r),e.position.y=0,e.position.z=n?.06*Math.sin(t*4-1):0,0},slither:(e,t,n)=>{let r=n?3.5:1.2;return e.rotation.y=Math.sin(t*r)*.15,e.scale.set(1+Math.sin(t*r*2)*.03,1-Math.sin(t*r*2)*.04,1+Math.sin(t*r*2+1)*.06),0},float:(e,t,n)=>{e.position.y=(n?.32:.25)+Math.sin(t*2)*.1,e.rotation.z=Math.sin(t*1.3)*.06,e.rotation.x=n?.12:0;let r=Math.sin(t*2.4)*.02;return e.scale.set(1+r,1-r,1+r),0},roll:(e,t,n,r)=>{let i=Math.sin(t*(n?3.2:1.2))*(n?.3:.08),a=r.H*.5;return e.rotation.z=i,e.position.x=-a*Math.sin(i),e.position.y=a*(1-Math.cos(i)),0},ooze:(e,t,n)=>{let r=Math.sin(t*(n?2.2:1)),i=n?.12:.05;return e.scale.set(1+i*r,1-i*1.3*r,1+i*r),e.position.y=0,0},twitch:(e,t,n)=>{let r=Math.floor(t*7),i=+(Zm(r)>.78),a=Math.sin(t*(n?3:1.6))*(n?.06:.025);return e.rotation.z=i*(Zm(r+1)-.5)*.35+a*.5,e.rotation.x=i*(Zm(r+2)-.5)*.25,e.scale.set(1+a,1-a*1.2,1+a),e.position.y=0,e.position.x=i*(Zm(r+3)-.5)*.06,0},lurch:(e,t,n)=>{let r=t*(n?.9:.4)%1,i=Math.sin(r*q)*(n?.2:.06),a=r>.85?(r-.85)/.15:0;return e.rotation.x=i,e.scale.set(1+a*.1,1-a*.14+i*.3,1+a*.1),e.position.y=0,0},pulse:(e,t,n)=>{let r=t*(n?1.1:.8)%1,i=Math.max(0,Math.sin(r*q*6))*+(r<.34)*.07;return e.scale.set(1+i,1+i*.7,1+i),e.position.y=0,e.rotation.z=n?Math.sin(t*2)*.05:0,0},sway:(e,t,n)=>{e.rotation.z=Math.sin(t*1.4)*(n?.16:.08),e.position.y=0;let r=Math.sin(t*2.8)*.02;return e.scale.set(1+r,1-r,1+r),0},shiver:(e,t,n)=>{e.position.x=Math.sin(t*45)*(n?.018:.008),e.position.y=0;let r=Math.sin(t*2.4)*.02;return e.scale.set(1+r,1-r,1+r),0},stretch:(e,t,n)=>{let r=Math.sin(t*(n?3.5:1.4))*(n?.14:.04);return e.scale.set(1-r*.5,1+r,1-r*.5),e.position.y=0,Math.max(0,r*4)}};Object.keys(Ph).concat([`ring`,`stack`,`stack3`,`cluster`]),Object.keys(Bh),Object.keys(Gh),Object.keys(ug).concat(Object.keys(lg)),Object.keys(fg),Object.keys(mg),Object.keys(hg),Object.keys(Rh);var gg=new Map,_g={built:0,live:0},vg=e=>Yf.get(e).recipe;function yg(e,t=!0){let n=e+(t?`:lo`:`:hi`),r=gg.get(n),i;if(r&&r.length)i=r.pop();else{_g.built++;let r=uh?uh.body:null;t&&uh&&(uh.body=[32,22]);try{i=Kh(vg(e))}finally{r&&(uh.body=r)}t&&i.root.traverse(e=>{e.isMesh&&e.geometry===Wu.ball&&(e.geometry=Wu.ballLo)}),i.key=n,i.sid=e;let a=new Br(bg,xg);a.rotation.x=-Math.PI/2,a.position.y=.02,a.renderOrder=-1,a.scale.setScalar((vg(e).size||1)*1.1),i.root.add(a),i.shadow=a,i.root.userData.slime=i}return _g.live++,i.root.visible=!0,i}var bg=new _i(.8,24),xg=new Or({color:`#000000`,transparent:!0,opacity:.22,depthWrite:!1});function Sg(e){if(!e)return;_g.live--,e.root.parent&&e.root.parent.remove(e.root),e.root.position.set(0,0,0),e.root.rotation.set(0,0,0),e.root.scale.set(1,1,1),e.root.visible=!0,gg.has(e.key)||gg.set(e.key,[]);let t=gg.get(e.key);t.length<3&&wg()<40?t.push(e):e.dispose()}function Cg(e=1){for(let t of gg.values())for(;t.length>e;)t.pop().dispose()}var wg=()=>{let e=0;for(let t of gg.values())e+=t.length;return e},Tg=128,Eg=2,Dg=new Map,Og=[],kg=new Map,Ag=null,jg=null,Mg=null,Ng=null,Pg=null,Fg=null;function Ig(){Ag=kd({amb:1.25,sun:2}),jg=new Bo(30,1,.05,50),Mg=new Pt(256,256),Mg.texture.colorSpace=Ve,Ng=document.createElement(`canvas`),Ng.width=Ng.height=256,Pg=Ng.getContext(`2d`),Fg=new Uint8Array(256*Tg*Eg*4)}var Lg=new Ln,Rg=new V,zg=new V;function Bg(e){Ag||Ig();let t=yg(e,!0);t.update(.3,!1),t.shadow.visible=!1,t.root.rotation.y=-.35,Ag.add(t.root),t.root.updateMatrixWorld(!0),Lg.setFromObject(t.root),Lg.getCenter(Rg),Lg.getSize(zg);let n=Math.max(zg.x,zg.y*1.05,.6)*.5/Math.tan(jg.fov*Math.PI/360)*1.15;jg.position.set(Rg.x+n*.18,Rg.y+n*.22,Rg.z+n),jg.lookAt(Rg);let r=W.renderer,i=r.getRenderTarget();r.setRenderTarget(Mg),r.setViewport(0,0,256/W.pr,256/W.pr),r.setScissorTest(!1),r.setClearColor(0,0),r.clear(),r.render(Ag,jg),r.readRenderTargetPixels(Mg,0,0,256,256,Fg),r.setRenderTarget(i),t.shadow.visible=!0,Sg(t);let a=Pg.createImageData(256,256);for(let e=0;e<256;e++)a.data.set(Fg.subarray((255-e)*256*4,(256-e)*256*4),e*256*4);Pg.putImageData(a,0,0);let o=document.createElement(`canvas`);o.width=o.height=Tg;let s=o.getContext(`2d`);return s.imageSmoothingQuality=`high`,s.drawImage(Ng,0,0,Tg,Tg),o.toDataURL(`image/png`)}function Vg(e,t){return Dg.has(e)?Dg.get(e):(t&&(kg.has(e)||kg.set(e,[]),kg.get(e).push(t)),Og.includes(e)||Og.push(e),null)}function Hg(e,t=`pic`){let n=document.createElement(`img`);n.className=t,n.alt=``,n.draggable=!1;let r=Vg(e,e=>{n.src=e,n.classList.add(`ready`)});return r&&(n.src=r,n.classList.add(`ready`)),n}function Ug(e=12){if(!Og.length||!W.renderer)return;let t=performance.now();for(;Og.length&&performance.now()-t<e;){let e=Og.shift();if(Dg.has(e))continue;let t=``;try{t=Bg(e)}catch(t){console.warn(`portrait failed`,e,t)}Dg.set(e,t);for(let n of kg.get(e)||[])n(t);kg.delete(e)}Og.length||Cg(1)}var Wg={none:`#ffffff`,fire:`#ff7a2a`,frost:`#8ae0ff`,wind:`#aaffc8`,bolt:`#ffe84a`,earth:`#c8965a`,light:`#fff6b0`,dark:`#8a4ad8`,poison:`#a8e04a`,heal:`#7affa8`},Gg=new vi(6.8,7.1,.4,48),Kg=new Ka(1,16,12),qg=class{constructor(e){this.game=e,this.fast=!1,this.busy=!1}speed(e){return this.fast?Math.min(e,25):e*(this.game.state.fast?.4:.85)}name(e){return Md(Yf.get(e.sid))+(e.tag||``)}start(e){this.cfg=e;let t=this.b=e.battle,n=e.gate,r={};t.enemies.forEach(e=>{r[e.sid]=(r[e.sid]||0)+1});let i={};t.enemies.forEach(e=>{r[e.sid]>1&&(i[e.sid]=(i[e.sid]||0)+1,e.tag=` `+`ABC`[i[e.sid]-1])});let a=this.scene=kd({amb:1.15,sun:2.1,hemi:[`#ffffff`,n.wall,.35]}),o=new Br(Gg,zu(n.floor));o.position.y=-.2,Uu(o,.04),o.receiveShadow=!0,a.add(o);let s=md[n.id]||md[1],c=n.id*7919>>>0,l=()=>(c=c*1664525+1013904223>>>0,c/4294967296),u=s.water?bd(s.water,140):new Br(new Ha(140,140),zu(s.ground));u.rotation.x=-Math.PI/2,u.position.y=s.water?-.45:-.35,u.receiveShadow=!0,a.add(u);let d=new ld(a),f=s.out.flatMap(([e,t])=>Array(t).fill(e));for(let e=0;e<7;e++){let t=Math.PI*(1.12+e*.127),r=Math.cos(t)*9.4,i=Math.sin(t)*6.6-1.8;hd(d,s.wall,r,i,n,l,[!1,!1,!0,!1],s)}for(let e=0;e<40;e++){let e=Math.PI*(1+l()*1),t=11+l()*12,n=Math.cos(e)*t*1.3,r=Math.sin(e)*t-2,i=f[Math.floor(l()*f.length)],a=i===`bush`&&s.bushColor?[s.bushColor]:i===`rock`&&s.rockColor?[s.rockColor]:i===`glowcrystal`&&s.crystalColor?[s.crystalColor]:[];pd[i](d,n,r,1.1+l()*.8,l,...a),s.water&&d.add(U.slab,s.shore,[n,-.45,r],[2.2,.3,2],l()*6,{ol:.02}),s.tufts&&l()<.6&&pd.tufts(d,n+1,r+.5,1,l,s.tufts)}d.build();let p=s.hills?Sd(a,s.hills,l,{radius:38,n:9,y:-2.5}):null,m=s.clouds?xd(a,l,{n:5,y:9,spread:30,z:-30}):null,h=yd(a,s.motes,l,[12,4,8]);Cd(a.userData.sun,13)(0,-1),this.scenery={land:u,BB:d,farHills:p,sky:m,air:h},this.own=[],this.camera=new Bo(36,1,.1,100),this.units=new Map;for(let e of[...t.allies,...t.enemies]){let t=yg(e.sid,!0);e.boss&&t.root.scale.setScalar(1.65),a.add(t.root),this.units.set(e.id,{u:e,s:t,home:new V,face:0,off:new V,flash:0,gone:!1,sc:e.boss?1.65:1,squash:1}),e.hp<=0&&(this.units.get(e.id).squash=.05)}this.fx=[],this.tweens=[],this.layout(),this.buildUI(),this.game.setScreen(a,this.camera,(e,t)=>this.update(e,t)),this.refresh(),this.fit();let g=t.enemies;this.say(e.boss?G(`bossAppear`,this.name(g.find(e=>e.boss)||g[0])):g.length>1?G(`appearMany`):G(`appear`,this.name(g[0]))),this.menu()}layout(){let e=W.canvas.clientWidth/Math.max(1,W.canvas.clientHeight)<.95;this.narrow=e;let t=(t,n)=>t.forEach((r,i)=>{let a=this.units.get(r.id),o=i-(t.length-1)/2;e?n===`E`?(a.home.set(o*2.15,0,-2.4+Math.abs(o)*.5),a.face=0-o*.15):(a.home.set(o*2.15,0,2.4-Math.abs(o)*.4),a.face=Math.PI-o*.25):n===`E`?(a.home.set(3.6+Math.abs(o)*.5,0,o*2.4-.4),a.face=-Math.PI/2+.55):(a.home.set(-3.6-Math.abs(o)*.5,0,o*2.4+.2),a.face=Math.PI/2-.55),a.s.root.position.copy(a.home),a.s.root.rotation.y=a.face});t(this.b.allies,`A`),t(this.b.enemies,`E`),e?(this.camera.position.set(0,11,15.5),this.camera.lookAt(0,-1.6,2.6),this.camera.fov=46):(this.camera.position.set(0,4.8,11.6),this.camera.lookAt(0,.6,-.3),this.camera.fov=38),this.fit()}fit(){let e=W.canvas.clientWidth||1,t=W.canvas.clientHeight||1,n=this.camera;if(this.size=e+`x`+t,n.clearViewOffset(),n.zoom=1,!this.narrow&&this.allyBar){let r=this.msg.getBoundingClientRect().top||t*.7,i=t<520&&this.cmd.getBoundingClientRect().left||e;n.zoom=Math.max(.7,Math.min(1,(r-56)/(t*.42))),n.setViewOffset(e,t,Math.max(0,e*.47-i/2),Math.max(0,t*.55-(56+r)/2),e,t)}n.updateProjectionMatrix()}update(e,t){W.canvas.clientWidth/Math.max(1,W.canvas.clientHeight)<.95===this.narrow?this.size!==W.canvas.clientWidth+`x`+W.canvas.clientHeight&&this.fit():this.layout();for(let t of[...this.tweens]){t.t+=e;let n=Math.min(1,t.t/t.d);t.f(n),n>=1&&(this.tweens.splice(this.tweens.indexOf(t),1),t.done())}for(let n of this.units.values()){let r=n.s.root;r.position.set(n.home.x+n.off.x,n.home.y+n.off.y,n.home.z+n.off.z),r.scale.set(n.sc,n.sc*n.squash,n.sc),n.flash=Math.max(0,n.flash-e),r.visible=!n.gone&&!(n.flash>0&&Math.floor(n.flash*30)%2),n.u.hp>0&&!n.u.status.sleep?n.s.update(t+n.u.i*.6,!1):n.u.status.sleep&&n.s.update(t*.3,!1)}for(let t of[...this.fx]){t.t+=e;let n=t.t/t.d;t.m.scale.setScalar(t.s0+(t.s1-t.s0)*n),t.m.material.opacity=.75*(1-n),t.rise&&(t.m.position.y+=e*2),n>=1&&(this.scene.remove(t.m),t.m.material.dispose(),this.fx.splice(this.fx.indexOf(t),1))}if(this.scenery){let n=this.scenery;n.sky&&n.sky.update(e),n.air&&n.air.update(e,t,0,-2)}this.placeTags()}tween(e,t){return new Promise(n=>{this.fast?(t(1),n()):this.tweens.push({t:0,d:e*(this.game.state.fast?.5:1),f:t,done:n})})}burst(e,t,{s0:n=.3,s1:r=1.6,d:i=.45,rise:a=!1,y:o=.7}={}){let s=this.units.get(e);if(!s||this.fast)return;let c=new Br(Kg,new Or({color:t,transparent:!0,opacity:.75,depthWrite:!1}));c.position.copy(s.home).add(new V(0,o*s.sc,0)),this.scene.add(c),this.fx.push({m:c,t:0,d:i,s0:n,s1:r,rise:a})}buildUI(){let e=this.root=K(`div`,`battle`);e.id=`battle`,this.foeBar=K(`div`,`foes`),this.tagLayer=K(`div`,`tags`),this.msg=K(`div`,`msg`),this.allyBar=K(`div`,`allies`),this.cmd=K(`div`,`cmd`);let t=K(`div`,`bbottom`);t.append(this.msg,this.cmd,this.allyBar),e.append(this.tagLayer,this.foeBar,t),this.game.ui.appendChild(e),this.cards=new Map;for(let e of this.b.enemies){let t=K(`div`,`fcard`+(e.boss?` boss`:``)),n=K(`div`,`nm`);n.append(K(`span`,`fam`,kf[Yf.get(e.sid).family].icon),K(`span`,``,this.name(e)),K(`span`,`lv`,` Lv`+e.lv)),t.append(n,Id(1,`hp`)),this.foeBar.appendChild(t),this.cards.set(e.id,t)}for(let e of this.b.allies){let t=K(`div`,`acard`);t.append(Hg(e.sid,`pic`));let n=K(`div`,`info`);n.append(K(`div`,`nm`,this.name(e)),K(`div`,`lv`,`Lv`+e.lv),Id(1,`hp`),K(`div`,`num hpn`),Id(1,`mp`),K(`div`,`num mpn`)),t.appendChild(n),this.allyBar.appendChild(t),this.cards.set(e.id,t)}}placeTags(){if(this.tagLayer)for(let e of[...this.tagLayer.children]){let t=this.units.get(e.dataset.u);if(!t)continue;let n=t.home.clone().add(new V(0,1.4*t.sc+e.dataset.k*.5,0)).project(this.camera),r=W.canvas.getBoundingClientRect();e.style.left=(n.x+1)/2*r.width+`px`,e.style.top=(1-n.y)/2*r.height+`px`}}float(e,t,n){let r=K(`div`,`float `+(n||``),t);r.dataset.u=e,r.dataset.k=`0`,this.tagLayer.appendChild(r),this.placeTags(),setTimeout(()=>r.remove(),this.fast?50:1100)}refresh(){for(let e of[...this.b.allies,...this.b.enemies]){let t=this.cards.get(e.id);if(!t)continue;t.classList.toggle(`down`,e.hp<=0),t.classList.toggle(`gone`,!!e.gone);let n=t.querySelectorAll(`.bar i`);n[0].style.width=e.hp/e.maxHp*100+`%`,n[0].parentNode.classList.toggle(`low`,e.hp<e.maxHp*.3),e.side===`A`?(n[1].style.width=(e.maxMp?e.mp/e.maxMp*100:0)+`%`,t.querySelector(`.hpn`).textContent=`❤️ ${e.hp}/${e.maxHp}`,t.querySelector(`.mpn`).textContent=`💧 ${e.mp}/${e.maxMp}`,t.classList.toggle(`poison`,e.status.poison>0),t.classList.toggle(`sleep`,e.status.sleep>0)):t.classList.toggle(`enraged`,!!e.enraged)}}say(e){this.msg.textContent=e}menu(){if(this.b.over)return;Fd(this.cmd),this.cmd.className=`cmd main`;let e=this.game;this.cfg.canPower()&&!this.b.power&&this.cmd.appendChild(Vd(G(`power_btn`),G(`power_note`,3),()=>this.offer(`power`))),this.cmd.append(Nd(G(`fight`),`c-fight`,()=>{e.sfx(`click`),this.go(()=>rm(this.b))}),Nd(G(`orders`),`c-orders`,()=>{e.sfx(`click`),this.orders({},0)})),this.cfg.boss||this.cmd.append(Nd(G(`scoutCmd`),`c-scout`,()=>{e.sfx(`click`),this.scoutPick()}),Nd(G(`run`),`c-run`,()=>{e.sfx(`click`),this.go(()=>om(this.b))})),this.cmd.append(Nd(G(`tactics`),`c-tac small`,()=>{e.sfx(`click`),this.tactics()}),Nd(e.state.fast?`⏩ `+G(`fast`):`▶ `+G(`slow`),`c-tac small`,t=>{e.state.fast=!e.state.fast,e.sfx(`click`),t.currentTarget.textContent=e.state.fast?`⏩ `+G(`fast`):`▶ `+G(`slow`)}))}async offer(e){if(this.busy)return;this.busy=!0;let t=await this.game.ask(e);if(this.busy=!1,e===`power`&&this.cfg.usePower(),e===`treat`&&(this.b.treatAsked=!0),!t)return e===`treat`?this.scoutPick():e===`power`&&this.menu(),!1;if(e===`power`){Vp(this.b),this.say(G(`e_power`)),this.game.sfx(`levelup`);for(let e of this.units.values())e.u.side===`A`&&e.u.hp>0&&(this.burst(e.u.id,`#ffd84a`,{s1:2.2,d:.8,rise:!0}),this.hop(e,.8),e.sc=1.2);this.menu(),this.say(G(`e_power`))}else e===`treat`&&(Up(this.b),this.game.sfx(`join`),this.scoutPick(),this.say(G(`e_treat`)));return!0}back(e){return Nd(G(`back`),`small ghost`,()=>{this.game.sfx(`click`),e()})}tactics(){Fd(this.cmd),this.cmd.className=`cmd list`;for(let e of Kp(this.b.allies)){let t=Nd(`${this.name(e)}: ${G(`t_`+e.tactic)}`,`wide`,()=>{e.tactic=Ip[(Ip.indexOf(e.tactic)+1)%Ip.length];let n=this.game.partyMons()[e.i];n&&(n.tactic=e.tactic),t.textContent=`${this.name(e)}: ${G(`t_`+e.tactic)}`,this.game.sfx(`click`)});this.cmd.appendChild(t)}this.cmd.appendChild(this.back(()=>this.menu()))}scoutPick(){Fd(this.cmd),this.cmd.className=`cmd list`,this.say(G(`target`)),!this.b.treat&&!this.b.treatAsked&&this.cmd.appendChild(Vd(G(`treat_btn`),G(`treat_note`),()=>this.offer(`treat`)));for(let e of Kp(this.b.enemies)){let t=hp(Kp(this.b.allies),e,Wp(this.b)),n=Nd(`${this.name(e)}: ${t>0?G(`chance`,Math.round(t*100)):G(`cantScout`)}`,`wide`,()=>{this.game.sfx(`click`),this.go(()=>im(this.b,e.id))});t<=0&&(n.disabled=!0),this.cmd.appendChild(n)}this.cmd.appendChild(this.back(()=>this.menu()))}orders(e,t){let n=Kp(this.b.allies).filter(e=>!e.status.sleep);if(t>=n.length){this.go(()=>rm(this.b,e));return}let r=n[t];Fd(this.cmd),this.cmd.className=`cmd main`,this.say(G(`orderFor`,this.name(r)));for(let e of this.units.values())e.s.root.userData.sel=!1;let i=n=>{e[r.id]=n,this.orders(e,t+1)};this.cmd.append(Nd(G(`attack`),`c-fight`,()=>this.pickTarget(this.b.enemies,e=>i({type:`attack`,target:e}),()=>this.orders(e,t))),Nd(G(`skill`),`c-orders`,()=>this.skillMenu(r,i,()=>this.orders(e,t))),Nd(G(`defend`),`c-run`,()=>i({type:`defend`})),Nd(G(`item`),`c-scout`,()=>this.itemMenu(r,i,()=>this.orders(e,t))),this.back(()=>t>0?this.orders(e,t-1):this.menu()))}skillMenu(e,t,n){Fd(this.cmd),this.cmd.className=`cmd list`,e.skills.length||this.say(G(`noSkills`));for(let r of e.skills){let i=Bf[r],a=i.tgt===`all`||i.tgt===`allies`?` (${G(`all`)})`:i.tgt===`self`?` (${G(`self`)})`:``,o=Nd(`${Md(i)}${a}${i.mp?` 💧${i.mp}`:``}`,`wide el-`+(i.el||i.kind),()=>{this.game.sfx(`click`);let a=[`phys`,`mag`,`drain`,`debuff`,`sleep`,`sap`,`pop`].includes(i.kind);if(i.tgt===`one`||i.tgt===`ally`){let o=a?this.b.enemies:this.b.allies;this.pickTarget(o,e=>t({type:`skill`,skill:r,target:e}),()=>this.skillMenu(e,t,n),i.kind===`revive`)}else t({type:`skill`,skill:r,target:a?Kp(this.b.enemies)[0]?.id:e.id})});e.mp<i.mp&&(o.disabled=!0),this.cmd.appendChild(o)}this.cmd.appendChild(this.back(n))}itemMenu(e,t,n){Fd(this.cmd),this.cmd.className=`cmd list`;let r=Object.keys(Wf).filter(e=>e!==`cookie`&&this.b.items[e]>0);r.length||this.say(G(`noItems`));for(let i of r)this.cmd.appendChild(Nd(`${Md(Wf[i])} ×${this.b.items[i]}`,`wide`,()=>{this.game.sfx(`click`),this.pickTarget(this.b.allies,e=>t({type:`item`,item:i,target:e}),()=>this.itemMenu(e,t,n),i===`candy`)}));this.cmd.appendChild(this.back(n))}pickTarget(e,t,n,r=!1){Fd(this.cmd),this.cmd.className=`cmd list`,this.say(G(`target`));for(let n of e)n.gone||(r?n.hp>0:n.hp<=0)||this.cmd.appendChild(Nd(`${this.name(n)}${n.side===`A`?` ❤️ ${n.hp}/${n.maxHp}`:``}`,`wide`,()=>{this.game.sfx(`click`),t(n.id)}));this.cmd.appendChild(this.back(n))}async go(e){if(this.busy)return;this.busy=!0,Fd(this.cmd),this.cmd.className=`cmd busy`;let t=e();await this.play(t),this.refresh(),this.busy=!1,(this.b.over===`lose`||this.b.over===`timeout`)&&this.cfg.canRescue()?this.rescue():this.b.over?await this.finish():this.menu()}rescue(){this.game.sfx(`lose`),this.say(G(`lose`)),Fd(this.cmd),this.cmd.className=`cmd list`;let e=K(`div`,`result`),t=()=>{this.cfg.useRescue(),this.finish()};e.append(K(`h3`,``,G(`lose`)),Vd(G(`rescue_btn`),G(`rescue_note`),async()=>{if(this.busy)return;this.busy=!0;let e=await this.game.ask(`rescue`);if(this.busy=!1,!e){t();return}this.cfg.useRescue(),Gp(this.b),Fd(this.cmd),this.cmd.className=`cmd busy`,this.game.sfx(`join`),this.say(G(`e_rescue`));let n=[...this.units.values()].filter(e=>e.u.side===`A`);n.forEach(e=>this.burst(e.u.id,Wg.heal,{s1:2.4,d:.8,rise:!0})),await Promise.all(n.map(e=>this.tween(.5,t=>{e.squash=.05+.95*t,e.off.y=Math.sin(t*Math.PI)*.8}))),this.refresh(),this.menu(),this.say(G(`e_rescue`))}),Nd(G(`goHome`),`small ghost`,t)),this.cmd.appendChild(e)}async play(e){for(let t of e){let e=t.u&&this.units.get(t.u),n=e?this.name(e.u):``;switch(t.t){case`act`:{let e=this.units.get(t.u);if(!e)break;if(t.kind===`defend`){this.say(G(`e_defend`,this.name(e.u))),this.game.sfx(`buff`),await this.hop(e,.25);break}if(t.kind===`item`){this.say(G(`e_item`,this.name(e.u),Md(Wf[t.item]))),this.game.sfx(`click`),await this.hop(e,.3);break}if(t.kind===`attack`){this.say(G(`e_attack`,this.name(e.u))),await this.lunge(e,this.units.get(t.target));break}let n=Bf[t.skill];if(this.say(G(`e_skill`,this.name(e.u),Md(n))),n.kind===`phys`||n.kind===`pop`||n.kind===`drain`)await this.lunge(e,this.units.get(t.targets[0]));else{this.game.sfx(n.kind===`heal`||n.kind===`revive`||n.kind===`cure`?`heal`:n.kind===`buff`?`buff`:n.kind===`debuff`||n.kind===`sleep`?`debuff`:`magic`),await this.hop(e,.35);for(let e of t.targets)this.burst(e,Wg[n.el]||(n.kind===`heal`||n.kind===`revive`?Wg.heal:`#ffffff`),{rise:n.kind===`heal`});await zd(this.speed(250))}break}case`dmg`:e.flash=.35,this.refresh(),this.float(t.u,String(t.amt),(t.u[0]===`A`?`hurt`:`dmg`)+(t.crit?` crit`:``)+(t.eff===`weak`?` weak`:``)),t.poison?this.say(G(`e_poisonDmg`,n,t.amt)):t.recoil?this.say(G(`e_recoil`,n,t.amt)):this.say((t.crit?G(`e_crit`)+` `:``)+G(`e_dmg`,n,t.amt)+(t.eff===`weak`?` `+G(`e_weak`):t.eff===`resist`?` `+G(`e_resist`):``)),this.game.sfx(t.crit?`crit`:`hit`),await this.shake(e),await zd(this.speed(200));break;case`miss`:this.say(G(`e_miss`)),this.float(t.u,G(`e_miss`),`miss`),this.game.sfx(`miss`),await zd(this.speed(380));break;case`heal`:this.refresh(),this.float(t.u,`+`+t.amt,`heal`),this.say(G(`e_heal`,n,t.amt)),this.burst(t.u,Wg.heal,{rise:!0}),await zd(this.speed(420));break;case`mp`:this.refresh(),this.float(t.u,`+`+t.amt+` 💧`,`mpf`),this.say(G(`e_mp`,n,t.amt)),await zd(this.speed(380));break;case`revive`:e.gone=!1,await this.tween(.4,t=>{e.squash=.05+.95*t}),this.refresh(),this.say(G(`e_revive`,n)),this.game.sfx(`heal`),await zd(this.speed(300));break;case`faint`:this.say(G(`e_faint`,n)),this.game.sfx(`faint`),await this.tween(.45,t=>{e.squash=Math.max(.05,1-t)}),this.refresh(),await zd(this.speed(200));break;case`buff`:this.say(G(t.amt>0?`e_up`:`e_down`,n,G(t.stat))),this.float(t.u,(t.amt>0?`▲`:`▼`)+G(t.stat),t.amt>0?`up`:`down`),await zd(this.speed(420));break;case`status`:t.st===`poison`?this.say(G(t.on?`e_poison`:`e_poisonOff`,n)):t.st===`sleep`?(this.say(G(`e_sleep`,n)),this.float(t.u,`Zzz`,`zz`)):this.say(G(`e_cure`,n)),this.refresh(),await zd(this.speed(420));break;case`sleeping`:this.say(G(`e_sleeping`,n)),this.float(t.u,`Zzz`,`zz`),await zd(this.speed(420));break;case`wake`:this.say(G(`e_wake`,n)),this.refresh(),await zd(this.speed(300));break;case`nomp`:this.say(G(`e_nomp`)),await zd(this.speed(350));break;case`scoutshow`:this.say(G(`e_scoutShow`,this.name(this.units.get(t.target).u))),this.game.sfx(`scout`),await Promise.all(t.units.map((e,t)=>zd(this.speed(t*120)).then(()=>this.hop(this.units.get(e),.5)))),await zd(this.speed(350));break;case`scout`:t.ok?(this.say(G(`e_scoutOk`,n)),this.game.sfx(`join`),this.float(t.u,`♥`,`heart`),await this.hop(e,.6),await this.hop(e,.6),await this.tween(.4,t=>{e.squash=1-t*.95,e.off.y=t*2}),e.gone=!0,this.refresh()):(this.say(G(`e_scoutNo`,n)),this.game.sfx(`fail`),await this.shake(e,.3)),await zd(this.speed(500));break;case`enrage`:this.say(G(`e_enrage`,n)),this.float(t.u,`💢`,`anger`),this.refresh(),await zd(this.speed(500));break;case`run`:this.say(G(t.ok?`e_runOk`:`e_runNo`)),this.game.sfx(t.ok?`boing`:`fail`),await zd(this.speed(600));break;case`powerOff`:for(let e of this.units.values())e.u.side===`A`&&(e.sc=1);this.say(G(`e_powerOff`)),await zd(this.speed(400))}}}hop(e,t=.4){return e?(this.game.sfx(`boing`),this.tween(.32,n=>{e.off.y=Math.sin(n*Math.PI)*t})):Promise.resolve()}async lunge(e,t){if(!e)return;this.game.sfx(`boing`);let n=t?t.home.clone().sub(e.home).multiplyScalar(.62):new V;await this.tween(.22,t=>{e.off.set(n.x*t,Math.sin(t*Math.PI)*.8,n.z*t)}),this.tween(.25,t=>{e.off.set(n.x*(1-t),0,n.z*(1-t))})}shake(e,t=.25){return e?this.tween(t,t=>{e.off.x=Math.sin(t*40)*.15*(1-t),t>=1&&e.off.set(0,0,0)}):Promise.resolve()}async finish(){let e=this.b,t=await this.cfg.onFinish(e);Fd(this.cmd),this.cmd.className=`cmd list`;let n=K(`div`,`result`);if(e.over===`win`){this.game.sfx(`win`),this.game.music(`win`);for(let e of this.units.values())e.u.side===`A`&&e.u.hp>0&&this.hop(e,.5);n.appendChild(K(`h3`,``,G(`win`))),n.appendChild(K(`p`,``,G(`gainXp`,t.xp,t.gold)));for(let e of t.ups){let t=this.game.state.mons[e.uid];if(t){n.appendChild(K(`p`,`up`,G(`levelUp`,Md(Yf.get(t.sid)),e.to)));for(let r of e.learned)n.appendChild(K(`p`,`learn`,G(`learned`,Md(Yf.get(t.sid)),Md(Bf[r]))))}}t.ups.length&&this.game.sfx(`levelup`);for(let e of t.joined)n.appendChild(K(`p`,`join`,G(`joined`,Md(Yf.get(e.sid)))+(this.game.state.party.includes(e.uid)?``:` `+G(`toRanchNote`))));t.full&&n.appendChild(K(`p`,`join`,G(`ranchFull`,120)))}else e.over===`lose`||e.over===`timeout`?(this.game.sfx(`lose`),n.appendChild(K(`h3`,``,G(`lose`))),n.appendChild(K(`p`,``,G(`loseText`,t.lost??0)))):n.appendChild(K(`h3`,``,G(`e_runOk`)));n.appendChild(Nd(G(`continueBtn`),`primary big`,()=>{this.game.sfx(`click`),this.close(),this.cfg.onDone&&this.cfg.onDone(e,t)})),this.cmd.appendChild(n)}close(){for(let e of this.units.values())e.s.root.scale.set(1,1,1),Sg(e.s);for(let e of this.fx)e.m.material.dispose();if(this.own.forEach(e=>e.dispose()),this.scenery){let e=this.scenery;e.BB.dispose(),e.farHills&&e.farHills.dispose(),e.sky&&e.sky.dispose(),e.air&&e.air.dispose(),e.land.userData.dispose?e.land.userData.dispose():e.land.geometry.dispose(),this.scenery=null}this.units.clear(),this.fx=[],this.tweens=[],this.root.remove(),this.tagLayer=null}},Jg=e=>()=>(e=e*1664525+1013904223>>>0,e/4294967296);function Yg(e){e.traverse(e=>{e.isMesh&&e.material&&e.material.isMeshToonMaterial&&!e.isInstancedMesh&&(e.castShadow=!0)})}var Xg=e=>(e.userData.own=!0,e);function Zg(e,t,n,r,i,a=.03,o){let s=new Br(t,zu(n));return s.position.set(r[0],r[1],r[2]),Array.isArray(i)?s.scale.set(i[0],i[1],i[2]):s.scale.setScalar(i),o&&s.rotation.set(o[0],o[1],o[2]),a&&Uu(s,a),e.add(s),s}var Qg=new hi(1,1,1),$g=new yi(1,1,4),e_=new vi(1,1,1,20),t_=new qa(2.2,.35,12,40,Math.PI),n_=new Va(1,0);function r_(e,t,n,r,i,a,o=1.6){let s=new fn;s.position.set(t,0,n),s.rotation.y=r,e.add(s),Zg(s,Qg,i,[0,o/2,0],[2.2,o,2],.03);let c=Zg(s,$g,a,[0,o+.65,0],[1.9,1.3,1.75],.03);c.rotation.y=Math.PI/4,Zg(s,Qg,`#7a4a2a`,[0,.5,1.01],[.55,.95,.06],.015);for(let e of[-.65,.65])Zg(s,Qg,`#ffffff`,[e,o*.62,1.01],[.52,.52,.04],.012),Zg(s,Qg,`#bfe8ff`,[e,o*.62,1.03],[.4,.4,.04],0),Zg(s,Qg,`#ffffff`,[e,o*.62,1.05],[.04,.4,.02],0),Zg(s,Qg,`#a8704a`,[e,o*.62-.33,1.1],[.56,.12,.18],.012),Zg(s,Wu.ballLo,e<0?`#ff7ab0`:`#ffe04a`,[e-.12,o*.62-.24,1.12],.08,.01),Zg(s,Wu.ballLo,`#ffffff`,[e+.12,o*.62-.24,1.12],.07,.01);return Zg(s,Qg,`#d8c8a8`,[0,.05,1.25],[.8,.1,.45],.012),Zg(s,Qg,`#b87a5a`,[.55,o+.85,-.3],[.3,.8,.3],.02),s.userData.chimney=new V(.55,o+1.3,-.3),s}function i_(e,t,n,r=1,i=`#5ab85a`){Zg(e,e_,`#8a5a3a`,[t,.45*r,n],[.16*r,.9*r,.16*r],.02),Zg(e,Wu.ball,i,[t,1.25*r,n],[.75*r,.85*r,.75*r],.03)}function a_(e,t=0){let n=kd({amb:1.15,sun:2.1}),r=new fn;n.add(r);let i=Xg(new Br(new _i(60,48),zu(`#9fdc7a`)));i.rotation.x=-Math.PI/2,r.add(i);let a=Xg(new Br(new _i(5.2,40),zu(`#f3e4c6`)));a.rotation.x=-Math.PI/2,a.position.y=.01,r.add(a);let o=Xg(new Br(new Ua(5.2,5.6,40),zu(`#d8c49a`)));o.rotation.x=-Math.PI/2,o.position.y=.015,r.add(o),Zg(r,e_,`#e8d8c0`,[0,.3,0],[1.6,.6,1.6],.03),Zg(r,e_,`#8fd8ff`,[0,.58,0],[1.4,.06,1.4],0);let s=Zg(r,Wu.ball,`#ff8ac0`,[0,1.3,0],[.75,.7,.75],.03),c=new fn;r.add(c);let l=Math.min(9,t);for(let e=0;e<l;e++){let t=e/9*Math.PI*2;Zg(c,n_,`#bff4ff`,[Math.cos(t)*1.15,1.2,Math.sin(t)*1.15],.17,.015)}r_(r,-7,-3,.9,`#fff0d8`,`#ff7a7a`),r_(r,-4.2,-7.4,.35,`#e8f4ff`,`#5a9aff`),Zg(r_(r,4.2,-7.4,-.35,`#f4e8ff`,`#b07aff`,2.1),Wu.ball,`#ffd84a`,[0,3.6,0],.25,.02),r_(r,7.2,-3,-.9,`#ffe8c8`,`#c87a3a`);let u=new fn;u.position.set(0,0,-10.5),r.add(u),Zg(u,t_,`#8a7ad8`,[0,1.2,0],1,.03),Zg(u,e_,`#8a7ad8`,[-2.2,.6,0],[.35,1.2,.35],.03),Zg(u,e_,`#8a7ad8`,[2.2,.6,0],[.35,1.2,.35],.03);let d=new fn;d.position.set(0,1.2,-.02),u.add(d),[[`#6a4ad8`,1.95,0,0],[`#9a7aff`,1.45,.25,.01],[`#c8b0ff`,.95,-.2,.02],[`#f4eaff`,.45,.12,.03]].forEach(([e,t,n,r])=>{let i=Xg(new Br(new _i(t,40),new Or({color:e})));i.position.set(n,0,r);let a=new fn;a.add(i),d.add(a)});for(let e=0;e<12;e++){let t=-.2+e/11*1.6;Zg(r,Qg,`#c89a6a`,[9+Math.cos(t)*3.4,.35,4+Math.sin(t)*3.4],[.15,.7,.15],.015)}for(let[e,t,n,i]of[[-11,-6,1.3],[-12,2,1.1,`#6ac86a`],[-9,8,1.2],[11,-8,1.2,`#4aa85a`],[13,0,1],[-3,12,1.1,`#7ad87a`],[4,13,1.3],[-14,-12,1.5,`#4aa85a`],[14,-13,1.4]])i_(r,e,t,n,i);Yg(r);let f=Jg(7),p=new ld(r),m=[[-7,-3],[-4.2,-7.4],[4.2,-7.4],[7.2,-3],[0,-10.5],[9,4.5]],h=(e,t,n)=>m.some(([r,i])=>Math.hypot(e-r,t-i)<n);for(let[e,t]of m){let n=Math.atan2(t,e),r=Math.hypot(e,t)-1.6;for(let e=5.7;e<r;e+=.75)p.add(U.slab,f()<.5?`#e8dcc0`:`#dccfb0`,[Math.cos(n)*e+(f()-.5)*.2,.02,Math.sin(n)*e+(f()-.5)*.2],[.62,.08,.5],n+(f()-.5)*.4,{ol:.015})}for(let e=0;e<6;e++){let t=Math.PI*(.25+e*.3),n=Math.cos(t)*6.1,r=Math.sin(t)*6.1;h(n,r,1.5)||(p.add(U.cyl,`#5a4a6a`,[n,.9,r],[.07,1.8,.07],0,{cast:!0}),p.add(U.ball,`#fff0b0`,[n,1.9,r],.22,0,{ol:.02}),p.add(U.cone4,`#5a4a6a`,[n,2.18,r],[.26,.2,.26],Math.PI/4,{ol:.015}))}for(let[e,t]of m.slice(0,4))pd.flowers(p,e*.82+1.2,t*.82+.8,1,f),pd.bush(p,e*.85-1.3,t*.85+.9,.9,f);for(let e=0;e<170;e++){let e=f()*Math.PI*2,t=6+f()*20,n=Math.cos(e)*t,r=Math.sin(e)*t;h(n,r,2.2)||(f()<.75?pd.tufts(p,n,r,1,f):pd.flowers(p,n,r,1,f))}for(let e=0;e<26;e++){let e=Math.PI*(.95+f()*1.1),t=16+f()*9,n=Math.cos(e)*t,r=Math.sin(e)*t*.8;h(n,r,3)||(f()<.35?pd.pine:pd.tree)(p,n,r,1.1+f()*.7,f)}p.build();let g=Sd(r,[`#7ac85a`,`#6ab84a`,`#8ad46a`,`#9ad86a`],f,{radius:34,n:11,from:Math.PI*1.02,to:Math.PI*1.98}),_=xd(n,f,{n:6,y:8,spread:34,z:-24}),v=yd(n,`petals`,f,[16,4,12]);Cd(n.userData.sun,18)(0,-2),i.receiveShadow=a.receiveShadow=o.receiveShadow=!0;let y=r.children.filter(e=>e.userData.chimney).map((e,t)=>{let n=new Br(Wu.ballLo,zu(`#f4f4f4`));return Uu(n,.02),r.add(n),{p:n,h:e,ph:t*.7}}),b=[],x=e?e.party.map(t=>e.mons[t]).filter(Boolean):[],S=e?Object.values(e.mons).filter(t=>!e.party.includes(t.uid)).slice(-5):[];x.forEach((e,t)=>{let n=yg(e.sid,!0),i=1.2+t*.7;n.root.position.set(Math.cos(i)*3.2,0,Math.sin(i)*3.2),r.add(n.root),b.push({s:n,home:n.root.position.clone(),ph:t*1.7,r:1.4})}),S.forEach((e,t)=>{let n=yg(e.sid,!0);n.root.position.set(8.4+t%3*1.3,0,5.2+Math.floor(t/3)*1.4),r.add(n.root),b.push({s:n,home:n.root.position.clone(),ph:t*2.3+1,r:.8})});let C=new Bo(36,1,.1,200),w=0;function T(e,t){w+=e*.05;let n=C.aspect<.8,r=n?27:17.5;C.position.set(Math.sin(w)*r*.3,n?15:9.5,Math.cos(w*.7)*2+r),C.lookAt(0,.8,n?-3.5:-1.5),s.scale.set(.75+Math.sin(t*3)*.05,.7-Math.sin(t*3)*.05,.75+Math.sin(t*3)*.05),c.rotation.y=t*.4,_.update(e),v.update(e,t,0,-2);for(let e of y){let n=(t*.35+e.ph)%1,r=e.h.localToWorld(e.h.userData.chimney.clone());e.p.position.set(r.x+n*.4,r.y+n*1.6,r.z),e.p.scale.setScalar(.12+n*.28)}d.children.forEach((e,n)=>{e.rotation.z=t*(1+n*.6)*(n%2?-1:1)});for(let e of b){let n=t*.35+e.ph,r=e.home.x+Math.sin(n)*e.r,i=e.home.z+Math.sin(n*1.3)*e.r*.6,a=r-e.s.root.position.x,o=i-e.s.root.position.z;e.s.root.position.x=r,e.s.root.position.z=i,Math.abs(a)+Math.abs(o)>1e-4&&(e.s.root.rotation.y=Math.atan2(a,o)),e.s.update(t+e.ph,!0)}}function E(){p.dispose(),g.dispose(),_.dispose(),v.dispose();for(let e of b)Sg(e.s);n.traverse(e=>{e.userData.own&&(e.geometry?.dispose(),e.material!==void 0&&e.material.dispose&&!e.material.isMeshToonMaterial&&e.material.dispose())})}return{scene:n,camera:C,update:T,dispose:E}}function o_(e){let t=kd({amb:1.2,sun:2}),n=Xg(new Br(new Ka(14,48,24,0,Math.PI*2,0,Math.PI/2),zu(`#8fd46a`)));n.scale.set(1.4,.18,.8),n.position.set(0,-2.3,-2),t.add(n);let r=(e,t)=>-2.3+2.52*Math.sqrt(Math.max(0,1-(e/19.6)**2-((t+2)/11.2)**2)),i=e.map((n,i)=>{let a=yg(n,!0),o=(i-(e.length-1)/2)*1.7,s=Math.abs(o)*-.25;return a.root.position.set(o,r(o,s)-.05,s),a.root.rotation.y=-o*.05,t.add(a.root),a});for(let[e,n,r]of[[-9,-6,1.4],[9.5,-6.5,1.5],[-6,-9,1.1],[6,-9,1.2]])i_(t,e,n,r,`#5ab85a`);let a=Jg(3),o=Sd(t,[`#7ac85a`,`#6ab84a`,`#8ad46a`],a,{radius:30,n:9,y:-3}),s=xd(t,a,{n:5,y:6,spread:26,z:-22}),c=yd(t,`petals`,a,[12,4,6]),l=new Bo(32,1,.1,100);function u(e,t){let n=l.aspect<.9;l.position.set(Math.sin(t*.15)*.6,n?2.4:1.9,n?22:13),l.lookAt(0,n?.9:.8,0),i.forEach((e,n)=>e.update(t+n*.7,!1)),s.update(e),c.update(e,t,0,0)}function d(){i.forEach(Sg),n.geometry.dispose(),o.dispose(),s.dispose(),c.dispose()}return{scene:t,camera:l,update:u,dispose:d}}function s_(e,{size:t=27,boss:n=!1,rooms:r=7,spawns:i=6,chests:a=2}={}){let o=wf(e),s=t,c=t,l=new Uint8Array(s*c),u=(e,t,n=1)=>{e>0&&t>0&&e<s-1&&t<c-1&&(l[t*s+e]=n)},d=(e,t)=>e+Math.floor(o()*(t-e+1)),f=[];if(n)f.push({x:Math.floor(s/2)-2,y:c-7,w:5,h:4}),f.push({x:Math.floor(s/2)-5,y:3,w:11,h:9});else{let e=0;for(;f.length<r&&e++<400;){let e=d(4,7),t=d(4,6),n=d(1,s-e-2),r=d(1,c-t-2);f.some(i=>n<i.x+i.w+1&&n+e+1>i.x&&r<i.y+i.h+1&&r+t+1>i.y)||f.push({x:n,y:r,w:e,h:t})}}for(let e of f)for(let t=e.y;t<e.y+e.h;t++)for(let n=e.x;n<e.x+e.w;n++)u(n,t);let p=e=>[e.x+Math.floor(e.w/2),e.y+Math.floor(e.h/2)],m=[0],h=(e,t)=>{let[n,r]=e,[i,a]=t,s=o()<.5,c=()=>{for(;n!==i;)u(n,r),n+=Math.sign(i-n)},l=()=>{for(;r!==a;)u(n,r),r+=Math.sign(a-r)};s?(c(),l()):(l(),c()),u(n,r)};for(let e=1;e<f.length;e++){let t=0,n=1e9;for(let r of m){let[i,a]=p(f[e]),[o,s]=p(f[r]),c=Math.abs(i-o)+Math.abs(a-s);c<n&&(n=c,t=r)}h(p(f[e]),p(f[t])),m.push(e)}f.length>3&&h(p(f[f.length-1]),p(f[1]));let g=p(f[0]),_=c_(l,s,c,g),v=f[f.length-1],y=-1;for(let e of f.slice(1)){let[t,n]=p(e),r=_[n*s+t];r>y&&(y=r,v=e)}let b=new Set([g.join(),p(v).join()]),x={w:s,h:c,grid:l,start:g,rooms:f,stairs:null,boss:null,chests:[],spawns:[]};n?x.boss=[p(v)[0],v.y+2]:x.stairs=p(v),b.add((x.boss||x.stairs).join());let S=[];f.forEach((e,t)=>{if(t!==0)for(let t=e.y;t<e.y+e.h;t++)for(let n=e.x;n<e.x+e.w;n++)S.push([n,t])});for(let e=S.length-1;e>0;e--){let t=Math.floor(o()*(e+1));[S[e],S[t]]=[S[t],S[e]]}let C=e=>{for(let t=0;t<S.length;t++){let n=S[t];if(!b.has(n.join())&&!(Math.abs(n[0]-g[0])+Math.abs(n[1]-g[1])<e)&&![...b].some(e=>{let[t,r]=e.split(`,`).map(Number);return Math.abs(t-n[0])+Math.abs(r-n[1])<2}))return b.add(n.join()),S.splice(t,1),n}return null};if(n){let e=C(3);e&&x.chests.push(e)}else{for(let e=0;e<a;e++){let e=C(3);e&&x.chests.push(e)}for(let e=0;e<i;e++){let e=C(5);e&&x.spawns.push(e)}}return x}function c_(e,t,n,[r,i]){let a=new Int32Array(t*n).fill(-1),o=[r+i*t];a[o[0]]=0;for(let r=0;r<o.length;r++){let i=o[r],s=i%t,c=i/t|0;for(let[r,l]of[[1,0],[-1,0],[0,1],[0,-1]]){let u=s+r,d=c+l,f=d*t+u;u<0||d<0||u>=t||d>=n||!e[f]||a[f]>=0||(a[f]=a[i]+1,o.push(f))}}return a}function l_(e,t,n,r,i){if(!e[i[1]*t+i[0]])return null;let a=c_(e,t,n,i);if(a[r[1]*t+r[0]]<0)return null;let o=[],[s,c]=r;for(;s!==i[0]||c!==i[1];){let e=s,n=c,r=a[c*t+s];for(let[i,o]of[[1,0],[-1,0],[0,1],[0,-1]]){let l=s+i,u=c+o,d=a[u*t+l];d>=0&&d<r&&(r=d,e=l,n=u)}if(e===s&&n===c)return null;s=e,c=n,o.push([s,c])}return o}var u_=2,d_=new hi(u_,.3,u_),f_=new hi(1,1,1),p_=new yi(1,1,10),m_=new vi(1,1,1,12),h_=new Va(1,0),g_=new qa(.8,.12,10,32),__=new _i(.85,32);function v_(e,t,n,r,i,a=.02){let o=new Br(t,zu(n));return o.position.set(r[0],r[1],r[2]),Array.isArray(i)?o.scale.set(i[0],i[1],i[2]):o.scale.setScalar(i),a&&Uu(o,a),e.add(o),o}function y_(e,t){let n=new fn;switch(e){case`flower`:v_(n,m_,`#4a9a3a`,[0,.25,0],[.04,.5,.04],0),v_(n,Wu.ballLo,[`#ff7ab0`,`#ffe04a`,`#ffffff`,`#b07aff`][Math.floor(t()*4)],[0,.55,0],[.18,.12,.18]);break;case`candy`:v_(n,m_,`#ffffff`,[0,.35,0],[.04,.7,.04],0),v_(n,Wu.ballLo,[`#ff6aa0`,`#6ad8ff`,`#ffd84a`][Math.floor(t()*3)],[0,.75,0],[.25,.25,.08]);break;case`shell`:v_(n,p_,[`#ffd8e8`,`#fff4d8`][Math.floor(t()*2)],[0,.18,0],[.22,.36,.22]);break;case`crystal`:v_(n,h_,[`#bfe8ff`,`#e0c0ff`,`#fff0a0`][Math.floor(t()*3)],[0,.4,0],[.22,.45,.22]);break;case`mushroom`:v_(n,m_,`#f0e8d0`,[0,.18,0],[.08,.36,.08],0),v_(n,Wu.ballLo,[`#c84a4a`,`#8a6ac8`,`#a8c84a`][Math.floor(t()*3)],[0,.38,0],[.26,.14,.26]);break;case`pins`:v_(n,m_,`#c0c0c8`,[0,.3,0],[.025,.6,.025],0),v_(n,Wu.ballLo,[`#d84a4a`,`#4a8ad8`,`#e8c84a`][Math.floor(t()*3)],[0,.62,0],.08);break;case`bones`:v_(n,m_,`#f0e8d0`,[0,.06,0],[.05,.5,.05]).rotation.z=Math.PI/2,v_(n,Wu.ballLo,`#f0e8d0`,[.25,.06,0],.07),v_(n,Wu.ballLo,`#f0e8d0`,[-.25,.06,0],.07);break;case`candle`:v_(n,m_,`#f4ecd8`,[0,.25,0],[.08,.5,.08]);{let e=new Br(Wu.ballLo,new Or({color:`#ffb84a`}));e.position.y=.6,e.scale.set(.06,.1,.06),n.add(e)}}return n}function b_(e,{gate:t,floor:n,seed:r,boss:i}){let a=wf(r^20973),o=s_(r,{size:i?21:23+Math.min(8,t.id),boss:i,rooms:6+Math.min(4,Math.floor(t.id/2)),spawns:5+Math.min(4,Math.floor(t.id/2)),chests:2}),s=t.id>=5,c=kd({amb:s?.95:1.15,sun:s?1.6:2,hemi:[`#ffffff`,t.wall,.4]}),l=md[t.id]||md[1];c.background=new yn(t.fog),c.fog=new xn(t.fog,22,46);let u=Cd(c.userData.sun,17),d=e=>e*u_,f=(e,t)=>e>=0&&t>=0&&e<o.w&&t<o.h&&o.grid[t*o.w+e]===1,p=[],m=[];for(let e=0;e<o.h;e++)for(let t=0;t<o.w;t++)if(o.grid[e*o.w+t])p.push([t,e]);else{let n=!1;for(let r=-1;r<=1&&!n;r++)for(let i=-1;i<=1;i++)if(f(t+i,e+r)){n=!0;break}n&&m.push([t,e])}let h=new Qr(d_,zu(`#ffffff`),p.length),g=new Lt,_=new yn,v=new yn(t.floor),y=new yn(fd(t.floor,t.floor2,.55));p.forEach(([e,t],n)=>{g.makeTranslation(d(e),-.15,d(t)),h.setMatrixAt(n,g),_.copy((e+t)%2?v:y).offsetHSL(0,(a()-.5)*.04,(a()-.5)*.045),h.setColorAt(n,_)}),h.receiveShadow=!0,c.add(h);let b=[],x=new ld(c);for(let[e,n]of m)hd(x,l.wall,d(e),d(n),t,a,[f(e,n-1),f(e+1,n),f(e,n+1),f(e-1,n)],l);if(l.floorTufts)for(let[e,n]of p)a()<.22&&pd.tufts(x,d(e),d(n),1,a,t.floor2);let S=(e,t)=>{for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++)if(f(e+r,t+n))return!0;return!1},C=l.out.flatMap(([e,t])=>Array(t).fill(e)),w=l.water?.14:.3;for(let e=-7;e<o.h+7;e++)for(let t=-7;t<o.w+7;t++){if(f(t,e)||S(t,e)||a()>w)continue;let n=C[Math.floor(a()*C.length)],r=n===`bush`&&l.bushColor?[l.bushColor]:n===`rock`&&l.rockColor?[l.rockColor]:n===`glowcrystal`&&l.crystalColor?[l.crystalColor]:[],i=d(t)+(a()-.5)*1.2,o=d(e)+(a()-.5)*1.2;pd[n](x,i,o,.85+a()*.5,a,...r),l.water&&x.add(U.slab,l.shore,[i,-.1,o],[1.8+a(),.22,1.6+a()],a()*6,{ol:.02}),l.tufts&&a()<.5&&pd.tufts(x,d(t)+(a()-.5),d(e)+(a()-.5),1,a,l.tufts)}x.build();let T=(Math.max(o.w,o.h)+14+30)*u_,E=[d(o.w/2),d(o.h/2)],D=l.water?bd(l.water,T):new Br(new Ha(T,T),zu(l.ground));D.rotation.x=-Math.PI/2,D.position.set(E[0],l.water?-.12:-.04,E[1]),D.receiveShadow=!0,c.add(D);let O=yd(c,l.motes,a),k=new fn;c.add(k);for(let[e,n]of p){if(a()>.09||e===o.start[0]&&n===o.start[1])continue;let r=y_(t.prop,a),i=(a()-.5)*1.4,s=(a()-.5)*1.4;r.position.set(d(e)+i,0,d(n)+s),r.rotation.y=a()*6,k.add(r)}let A=null;if(o.stairs){A=new fn,A.position.set(d(o.stairs[0]),.02,d(o.stairs[1])),c.add(A);let e=new Br(__,new Or({color:`#2a1a4a`}));e.rotation.x=-Math.PI/2,e.position.y=.03,A.add(e),b.push(e.material);let t=v_(A,g_,`#c8a8ff`,[0,.06,0],1,.02);t.rotation.x=-Math.PI/2;let n=v_(A,p_,`#ffe84a`,[0,1.3,0],[.25,-.45,.25],.02);A.userData.arrow=n}let ee=o.chests.map(([e,t],n)=>{let r=new fn;r.position.set(d(e),0,d(t)),r.rotation.y=a()*.6-.3,c.add(r);let i=n===0;i&&r.scale.setScalar(1.2),v_(r,f_,i?`#ffc21a`:`#b87a3a`,[0,.28,0],[.8,.55,.6],.025);let o=new fn;return o.position.set(0,.55,-.3),r.add(o),v_(o,f_,i?`#ffe066`:`#d8963a`,[0,.1,.3],[.84,.2,.64],.025),v_(r,f_,i?`#ff6aa8`:`#ffd84a`,[0,.45,.31],[.16,.2,.04],.012),{x:d(e),z:d(t),g:r,lid:o,open:!1,i:n,gold:i}}),te=e.partyMons(),j={x:d(o.start[0]),z:d(o.start[1]),dir:0,models:[],trail:[],safe:1.5};te.forEach((e,t)=>{let n=yg(e.sid,!0);n.root.position.set(j.x,0,j.z+t*.9),c.add(n.root),j.models.push(n)});for(let e=0;e<60;e++)j.trail.push([j.x,j.z]);let M=[],ne=0;function N(e,n){let r=n||t.pool[Math.floor(a()*t.pool.length)],i={id:ne++,sid:r,x:d(e[0]),z:d(e[1]),model:null,tx:null,tz:null,wait:a()*2,cool:0,chase:Yf.get(r).camp===`spooky`||a()<.3,ph:a()*9};return M.push(i),i}o.spawns.forEach(e=>N(e));let re=null;if(o.boss){let e=yg(t.boss,!0);e.root.scale.setScalar(1.8),e.root.position.set(d(o.boss[0]),0,d(o.boss[1])),e.root.rotation.y=0,c.add(e.root);let n=v_(e.root,g_,`#ff5a8a`,[0,.05,0],1,0);n.rotation.x=-Math.PI/2,re={x:e.root.position.x,z:e.root.position.z,model:e,aura:n}}let ie=new Bo(40,1,.1,120),ae=new V(0,14.5,10.5),oe=new V(j.x,0,j.z),se=new Set,ce=null,le=null,P=t=>{let n=t.key.toLowerCase();e.blocked()?se.clear():[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`].includes(n)&&(t.type===`keydown`?(se.add(n),ce=null):se.delete(n),t.preventDefault())};addEventListener(`keydown`,P),addEventListener(`keyup`,P);let ue=new cs,de=new br(new V(0,1,0),0),fe=new V,pe=new B;function me(t){let n=e.canvas.getBoundingClientRect();return pe.set((t.clientX-n.left)/n.width*2-1,-((t.clientY-n.top)/n.height)*2+1),ue.setFromCamera(pe,ie),ue.ray.intersectPlane(de,fe)?fe.clone():null}function he(e,t){let n=[Math.round(j.x/u_),Math.round(j.z/u_)],r=[Math.round(e/u_),Math.round(t/u_)];if(!f(r[0],r[1]))return!1;let i=l_(o.grid,o.w,o.h,n,r);return ce=i?i.map(([e,t])=>[d(e),d(t)]):null,ce&&ce.length?ce[ce.length-1]=[e,t]:ce&&=[[e,t]],!!ce}let ge=t=>{if(!De.active||e.blocked())return;let n=me(t);n&&(le={id:t.pointerId,t:performance.now()},he(n.x,n.z))},_e=e=>{if(!le||e.pointerId!==le.id||!De.active||performance.now()-le.t<120)return;le.t=performance.now();let t=me(e);t&&he(t.x,t.z)},ve=e=>{le&&e.pointerId===le.id&&(le=null)};e.canvas.addEventListener(`pointerdown`,ge),addEventListener(`pointermove`,_e),addEventListener(`pointerup`,ve),addEventListener(`pointercancel`,ve);let ye=.38,be=(e,t)=>{for(let[n,r]of[[ye,ye],[-.38,ye],[ye,-.38],[-.38,-.38]])if(!f(Math.round((e+n)/u_),Math.round((t+r)/u_)))return!1;return!0};function xe(e,t,n){let r=!1;return t&&be(e.x+t,e.z)&&(e.x+=t,r=!0),n&&be(e.x,e.z+n)&&(e.z+=n,r=!0),r}let Se=new Uint8Array(o.w*o.h);function Ce(){let e=Math.round(j.x/u_),t=Math.round(j.z/u_);for(let n=-4;n<=4;n++)for(let r=-4;r<=4;r++){let i=e+r,a=t+n;i>=0&&a>=0&&i<o.w&&a<o.h&&(Se[a*o.w+i]=1)}}let we=0,Te=0,Ee=!1,De={scene:c,camera:ie,F:o,P:j,wilds:M,chests:ee,boss:re,active:!0,seen:Se,stairsPos:o.stairs?[d(o.stairs[0]),d(o.stairs[1])]:null,goTo:he,cell:(e,t)=>[Math.round(e/u_),Math.round(t/u_)],CELL:u_,teleport(e,t){j.x=e,j.z=t,j.trail=j.trail.map(()=>[e,t]),ce=null},clearInput(){se.clear(),ce=null,le=null},removeWild(e){let t=M.indexOf(e);t>=0&&M.splice(t,1),e.model&&=(Sg(e.model),null)},update:Oe,dispose:ke};function Oe(t,n){let r=De.active&&!e.blocked(),i=0,s=0;if(r){if((se.has(`w`)||se.has(`arrowup`))&&--s,(se.has(`s`)||se.has(`arrowdown`))&&(s+=1),(se.has(`a`)||se.has(`arrowleft`))&&--i,(se.has(`d`)||se.has(`arrowright`))&&(i+=1),!i&&!s&&ce&&ce.length){let[e,t]=ce[0],n=e-j.x,r=t-j.z,a=Math.hypot(n,r);a<.2?ce.shift():(i=n/a,s=r/a)}e.input&&(i=e.input.mx,s=e.input.mz)}let l=Math.hypot(i,s),p=l>.01;if(p){let n=5*t/l;!xe(j,i*n,s*n)&&ce&&(ce=null),j.dir=Math.atan2(i,s),Te+=t,Te>.32&&(Te=0,e.sfx(`step`));let r=j.trail[0];Math.hypot(j.x-r[0],j.z-r[1])>.12&&(j.trail.unshift([j.x,j.z]),j.trail.length=60)}j.safe=Math.max(0,j.safe-t),j.models.forEach((e,t)=>{let[r,i]=t===0?[j.x,j.z]:j.trail[Math.min(j.trail.length-1,t*7)],a=r-e.root.position.x,o=i-e.root.position.z,s=Math.hypot(a,o)>.01;e.root.position.set(r,0,i),t===0?e.root.rotation.y=x_(e.root.rotation.y,j.dir,.25):s&&(e.root.rotation.y=x_(e.root.rotation.y,Math.atan2(a,o),.25)),e.update(n+t,p)}),Ce();for(let i of[...M]){let o=Math.hypot(i.x-j.x,i.z-j.z);o<17&&!i.model?(i.model=yg(i.sid,!0),c.add(i.model.root)):o>22&&i.model&&(Sg(i.model),i.model=null),i.cool=Math.max(0,i.cool-t);let s=!1;if(i.chase&&o<9&&i.cool<=0&&r){let e=2.4*t;s=xe(i,(j.x-i.x)/o*e,(j.z-i.z)/o*e)}else{if(i.wait-=t,i.tx==null&&i.wait<=0){let e=Math.round(i.x/u_)+Math.floor(a()*5)-2,t=Math.round(i.z/u_)+Math.floor(a()*5)-2;f(e,t)?(i.tx=d(e)+(a()-.5),i.tz=d(t)+(a()-.5)):i.wait=.5}if(i.tx!=null){let e=i.tx-i.x,n=i.tz-i.z,r=Math.hypot(e,n);if(r<.15)i.tx=null,i.wait=1+a()*2.5;else{let a=1.3*t;s=xe(i,e/r*a,n/r*a),s||(i.tx=null,i.wait=.5)}}}i.model&&(i.model.root.position.set(i.x,0,i.z),s&&(i.model.root.rotation.y=x_(i.model.root.rotation.y,Math.atan2(i.chase&&o<9?j.x-i.x:(i.tx??i.x)-i.x,i.chase&&o<9?j.z-i.z:(i.tz??i.z)-i.z),.15)),i.model.update(n+i.ph,s),i.model.root.visible=!(i.cool>0&&Math.floor(n*8)%2)),r&&!Ee&&o<1.1&&i.cool<=0&&j.safe<=0&&(Ee=!0,De.clearInput(),e.onTouchWild(i))}if(we+=t,we>22&&!o.boss&&(we=0,M.length<o.spawns.length)){let e=o.spawns.filter(([e,t])=>Math.hypot(d(e)-j.x,d(t)-j.z)>12);e.length&&N(e[Math.floor(a()*e.length)])}for(let n of ee)n.open?n.lid.rotation.x=Math.max(-1.9,n.lid.rotation.x-t*6):r&&Math.hypot(n.x-j.x,n.z-j.z)<1.1&&(n.open=!0,e.onChest(n));A&&(A.children[1].rotation.z=n*2,A.userData.arrow.position.y=1.3+Math.sin(n*4)*.2,r&&!Ee&&Math.hypot(De.stairsPos[0]-j.x,De.stairsPos[1]-j.z)<.8&&(Ee=!0,De.clearInput(),e.onStairs())),re&&(re.model.update(n,!1),re.aura.scale.setScalar(1+Math.sin(n*3)*.1),r&&!Ee&&Math.hypot(re.x-j.x,re.z-j.z)<2.1&&j.safe<=0&&(Ee=!0,De.clearInput(),e.onTouchBoss()));let m=ie.aspect<.8;oe.lerp(new V(j.x,0,j.z),1-.001**t);let h=m?1.75:1;ie.position.set(oe.x+ae.x,ae.y*h,oe.z+ae.z*h),ie.lookAt(oe.x,.3,oe.z-(m?.5:0)),u(oe.x,oe.z);let g=ie.position.distanceTo(oe);c.fog.near=g*1.15,c.fog.far=g*2.5,O&&O.update(t,n,oe.x,oe.z),e.onFrame&&e.onFrame(De)}De.resume=()=>{Ee=!1,De.active=!0,j.safe=1.6};function ke(){removeEventListener(`keydown`,P),removeEventListener(`keyup`,P),e.canvas.removeEventListener(`pointerdown`,ge),removeEventListener(`pointermove`,_e),removeEventListener(`pointerup`,ve),removeEventListener(`pointercancel`,ve),j.models.forEach(Sg);for(let e of M)e.model&&Sg(e.model);re&&(re.model.root.remove(re.aura),Sg(re.model)),h.dispose(),x.dispose(),b.forEach(e=>e.dispose()),D.userData.dispose?D.userData.dispose():D.geometry.dispose(),O&&O.dispose()}return De}function x_(e,t,n){let r=t-e;for(;r>Math.PI;)r-=Math.PI*2;for(;r<-Math.PI;)r+=Math.PI*2;return e+r*n}var S_=new URL(`g1-800.webp`,import.meta.url).href,C_=new URL(`g1.webp`,import.meta.url).href,w_=new URL(`g10-800.webp`,import.meta.url).href,T_=new URL(`g10.webp`,import.meta.url).href,E_=new URL(`g2-800.webp`,import.meta.url).href,D_=new URL(`g2.webp`,import.meta.url).href,O_=new URL(`g3-800.webp`,import.meta.url).href,k_=new URL(`g3.webp`,import.meta.url).href,A_=new URL(`g4-800.webp`,import.meta.url).href,j_=new URL(`g4.webp`,import.meta.url).href,M_=new URL(`g5-800.webp`,import.meta.url).href,N_=new URL(`g5.webp`,import.meta.url).href,P_=new URL(`g6-800.webp`,import.meta.url).href,F_=new URL(`g6.webp`,import.meta.url).href,I_=new URL(`g7-800.webp`,import.meta.url).href,L_=new URL(`g7.webp`,import.meta.url).href,R_=new URL(`g8-800.webp`,import.meta.url).href,z_=new URL(`g8.webp`,import.meta.url).href,B_=new URL(`g9-800.webp`,import.meta.url).href,V_=new URL(`g9.webp`,import.meta.url).href,H_=new URL(`town-800.webp`,import.meta.url).href,U_=new URL(`town.webp`,import.meta.url).href,W_={intro:{title:`Morning in Wobbleton`,pages:[`Everything in Jellyvale wobbles. The dew wobbles on the leaves. The puddings wobble on their plates. It all wobbles because of the Wobble Heart, a jelly heart as big as a mountain.`,`One spring night, the Wobble Heart skipped a beat. Strange glowing gates popped open all over the valley. The slimes inside them had gone grumpy and shy.`,`You walked into Wobbleton that very morning, with an empty slime basket. “Just in time!” said Granny Pudding. “The Wobble Heart has cracked into nine shards. There is one at the bottom of each gate.”`,`“Slimes like to make friends,” said Granny. “Show them what your team can do, and some will come home with you.” She popped a little slime into your basket. “Off you go, tamer!”`]},gate:{1:`The meadow guardian rolled over and giggled. A tiny shard, clear as a dewdrop, bounced into your hand. Granny Pudding put it in the fountain and the whole town wobbled. “That’s one,” she said. “Eight to go!”`,2:`The second shard smelled of vanilla. The guardian hid behind a bush, looking sorry. “It isn’t a bad slime,” said the Meldmaster. “Something made it forget how to wobble.”`,3:`Inside the third shard was a bubble that never popped. On the beach you found a note. It said, “Things should stay STILL.” Every letter was perfectly straight.`,4:`You pulled a grey icicle off the garden guardian, and it let out a big happy sigh. “The Stillness Lord!” said Granny Pudding. “It hates anything that wobbles. It must have woken up.”`,5:`The Mistbog shard was covered in mud, but it glowed a warm green inside. The slimes here had lots of eyes and wobbly teeth. They looked spooky, and all they wanted was someone to play with.`,6:`The Stitchworks guardian shook off its tangled threads and gave you a shiny button to say thank you. Six shards glowed in the fountain. That night the town rocked gently, like a bowl of jelly.`,7:`When the bells of Bonebell Hollow went quiet, you heard something else. Thump. Thump. It was slow and far away. “That’s the Wobble Heart,” said the Meldmaster. “It’s still trying!”`,8:`The two moons over the castle were really two giant jellies. They floated together and made one round, smiling moon. Then the ninth gate opened, and there was no sound at all.`},final:{title:`A world that wobbles`,before:`A huge grey jelly hung in the cold air. “Why wobble?” it said. “Wobbly things fall over. I will make everything stay still.” Your slimes wobbled as hard as they could.`,after:[`A tiny crack ran across the Stillness Lord. Inside it was soft, glowing jelly. It gave one small wobble. “Oh,” it said. “So that’s what it feels like. It tickles!”`,`Nine shards flew home to the Wobble Heart. Thump, thump, thump! The dew wobbled, the bubbles wobbled, and all the many-eyed slimes wobbled too. Everyone ran out to dance around the fountain.`,`Granny Pudding put a tiny crown on your head. It was really a cherry. The Stillness Lord lives at the ranch now and does wobble practice every day. And deep under the valley, one last gate is bubbling.`]},post:`At the bottom of the Wobble Abyss, a very old slime gave an enormous yawn. “I haven’t had this much fun in ages!” It blew you a bubble that sings. Your Slime Book is still waiting for more friends.`};[...W_.intro.pages,...Object.values(W_.gate),W_.final.before,...W_.final.after,W_.post];var G_=t({PERFECT_PLUS:()=>2,closePanel:()=>X_,dexDetail:()=>bv,dexPanel:()=>yv,famTag:()=>ov,fieldPanel:()=>Sv,fusePanel:()=>_v,gatePanel:()=>hv,monCard:()=>sv,monDetail:()=>pv,openPanel:()=>Q_,panelOpen:()=>$_,partyPanel:()=>dv,placeArt:()=>J_,rankBadge:()=>av,shopPanel:()=>mv,showStage:()=>rv,stopStage:()=>iv,storyBookPanel:()=>xv}),K_=Object.assign({"../art/places/g1-800.webp":S_,"../art/places/g1.webp":C_,"../art/places/g10-800.webp":w_,"../art/places/g10.webp":T_,"../art/places/g2-800.webp":E_,"../art/places/g2.webp":D_,"../art/places/g3-800.webp":O_,"../art/places/g3.webp":k_,"../art/places/g4-800.webp":A_,"../art/places/g4.webp":j_,"../art/places/g5-800.webp":M_,"../art/places/g5.webp":N_,"../art/places/g6-800.webp":P_,"../art/places/g6.webp":F_,"../art/places/g7-800.webp":I_,"../art/places/g7.webp":L_,"../art/places/g8-800.webp":R_,"../art/places/g8.webp":z_,"../art/places/g9-800.webp":B_,"../art/places/g9.webp":V_,"../art/places/town-800.webp":H_,"../art/places/town.webp":U_}),q_=(e,t)=>e&&(t&&K_[`../art/places/${e}-800.webp`]||K_[`../art/places/${e}.webp`])||null;function J_(e,t){let n=q_(e,!0);if(!n)return null;let r=K(`img`,t);return r.src=n,r.alt=``,r.draggable=!1,r}var Y_=null;function X_(){if(!Y_)return;let e=Y_;Y_=null,e.wrap.remove(),iv(),e.onClose&&e.onClose()}var Z_=e=>{let t=Nd(`✕`,`x`,e);return t.setAttribute(`aria-label`,G(`back`)),t};function Q_(e,t,{cls:n=``,onClose:r}={}){X_();let i=K(`div`,`panelwrap`),a=K(`div`,`panel `+n),o=K(`div`,`phead`);o.append(K(`h2`,``,t),Z_(()=>{e.sfx(`click`),X_()}));let s=K(`div`,`pbody`);return a.append(o,s),i.appendChild(a),i.addEventListener(`click`,t=>{t.target===i&&(e.sfx(`click`),X_())}),e.ui.appendChild(i),Y_={wrap:i,panel:a,body:s,onClose:r},Y_}var $_=()=>!!Y_,ev=null,tv=null;function nv(){return tv||(tv=new Au({antialias:!0,alpha:!0,preserveDrawingBuffer:!0}),tv.outputColorSpace=Ve,tv.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1)),tv.domElement.className=`stagecv`,tv)}function rv(e,t,{bg:n=`#2a2f4a`,spin:r=!0}={}){iv();let i=nv();e.style.background=`radial-gradient(circle at 50% 40%, ${n}cc, ${n})`,e.appendChild(i.domElement);let a=kd({amb:1.2,sun:2}),o=new Bo(30,1,.05,60),s=new Br(new vi(1.25,1.35,.18,40),new io({color:`#ffffff`,transparent:!0,opacity:.25}));s.position.y=-.09,a.add(s);let c=t.map((e,n)=>{let r=yg(e,!1),i=t.length;return r.root.position.x=(n-(i-1)/2)*2.3,a.add(r.root),r}),l=new Ln;l.setFromObject(a);let u=new V,d=new V;return l.getCenter(u),l.getSize(d),ev=W.stage={el:e,scene:a,camera:o,bg:n,models:c,ped:s,render(){if(!e.isConnected)return;let t=Math.max(2,e.clientWidth),n=Math.max(2,e.clientHeight);(i.domElement.width!==Math.floor(t*i.getPixelRatio())||i.domElement.height!==Math.floor(n*i.getPixelRatio()))&&i.setSize(t,n,!1),o.aspect=t/n,o.updateProjectionMatrix(),i.setClearColor(0,0),i.clear(),i.render(a,o)},update(e,t){let n=o.aspect||1,i=Math.max(d.x/n,d.y,1.2)*.62/Math.tan(o.fov*Math.PI/360)*1.15;o.position.set(u.x,u.y+i*.25,u.z+i),o.lookAt(u.x,u.y*.9,u.z),c.forEach((e,n)=>{r&&(e.root.rotation.y=Math.sin(t*.6+n)*.9),e.update(t+n,!1)})}},ev}function iv(){ev&&=(ev.models.forEach(Sg),ev.ped.geometry.dispose(),ev.ped.material.dispose(),W.stage===ev&&(W.stage=null),null)}var av=e=>K(`span`,`rank r`+Af[e],String(e+1)),ov=e=>{let t=K(`span`,`famtag`,kf[e].icon+` `+Md(kf[e]));return t.style.setProperty(`--fc`,kf[e].color),t};function sv(e,t,{onClick:n,sub:r,selected:i}={}){let a=Yf.get(t.sid),o=ap(t),s=K(`button`,`mcard`+(i?` sel`:``));s.type=`button`,s.appendChild(Hg(t.sid));let c=K(`div`,`info`),l=K(`div`,`nm`);return l.append(av(a.rank),K(`span`,``,` `+Md(a)),t.plus?K(`span`,`plus`,` ★`+t.plus):``),c.append(l,K(`div`,`lv`,`Lv ${t.lv}${t.lv>=ip(t)?` · `+G(`max`):``} ${kf[a.family].icon}`),Id(t.hp/o.hp,`hp`)),r&&c.appendChild(K(`div`,`sub`,r)),s.appendChild(c),n&&s.addEventListener(`click`,()=>{e.sfx(`click`),n(t)}),s}function cv(e){let t=K(`div`,`stats`);for(let n of zf){let r=K(`div`,`st`);r.append(K(`span`,`k`,G(n)),K(`b`,``,String(e[n]))),t.appendChild(r)}return t}function lv(e){let t=K(`div`,`skills`);for(let n of e){let e=Bf[n],r=K(`div`,`skill el-`+(e.el||e.kind));r.append(K(`b`,``,Md(e)),K(`span`,`mpc`,e.mp?`💧`+e.mp:``)),t.appendChild(r)}return t}function uv(e){let t=K(`div`,`res`);for(let n of Ff){let r=e[n];r!==1&&t.appendChild(K(`span`,r>1?`weak`:`strong`,`${Md(If[n])}: ${G(r>1?`weak`:`strong`)}`))}return t}function dv(e){let t=e.state,n=Q_(e,G(`b_party`),{cls:`wide`}),r=K(`div`,`grid party`);gm(t).forEach(t=>r.appendChild(sv(e,t,{onClick:()=>pv(e,t.uid),sub:G(`t_`+t.tactic)}))),n.body.appendChild(r),n.body.appendChild(K(`h3`,``,`${G(`b_ranch`)} (${_m(t).length})`));let i=K(`div`,`grid`),a=_m(t).sort((e,t)=>t.lv-e.lv);a.length||i.appendChild(K(`p`,`hint`,G(`ranchEmpty`))),a.forEach(t=>i.appendChild(sv(e,t,{onClick:()=>pv(e,t.uid)}))),n.body.appendChild(i)}function fv(e){e.mode===`town`?e.refreshTown():e.autosave()}function pv(e,t,n=()=>dv(e)){let r=e.state,i=r.mons[t];if(!i)return n();let a=Yf.get(i.sid),o=ap(i),s=Q_(e,Md(a),{cls:`wide detail`,onClose:null}),c=K(`div`,`dtop`),l=K(`div`,`hole`),u=K(`div`,`dside`),d=K(`div`,`bigname`);d.append(av(a.rank),K(`span`,``,` `+Md(a)),i.plus?K(`span`,`plus`,` ★`+i.plus):``),u.append(d,ov(a.family),K(`div`,`lvline`,i.lv>=ip(i)?`Lv ${i.lv} · ${G(`max`)}`:`Lv ${i.lv} · ${G(`toNext`)} ${op(i.lv)-i.xp} XP`)),u.append(K(`div`,`hpline`,`💪 ${G(`power`,mm(i))}`)),u.appendChild(cv(o)),c.append(l,u),s.body.appendChild(c),s.body.appendChild(K(`p`,`about`,a.about)),s.body.appendChild(K(`h3`,``,G(`skills`))),s.body.appendChild(lv(lp(i))),s.body.appendChild(uv(a.res));let f=K(`div`,`row`);f.appendChild(K(`span`,`lbl`,G(`tactic`)+`:`));for(let r of Ip)f.appendChild(Nd(G(`t_`+r),`small`+(i.tactic===r?` on`:``),()=>{i.tactic=r,e.sfx(`click`),pv(e,t,n)}));s.body.appendChild(f);let p=K(`div`,`row actions`);if(e.mode===`town`){let o=Nd(G(`starJelly`,jm(i)),``,async()=>{let o=()=>i.plus<99&&r.gold>=jm(i);if(e.asking)return;if(!o()){e.sfx(`fail`),Rd(G(`noGold`));return}e.asking=!0;let s=await e.ask(`upgrade`);e.asking=!1,s&&Mm(r,t)&&(e.sfx(`levelup`),fv(e),pv(e,t,n),Rd(G(`starDone`,Md(a))))});s.body.appendChild(K(`p`,`hint`,G(`upgradeMaths`))),p.appendChild(o)}let m=r.party.includes(t);if(e.mode===`town`){if(m){let i=Nd(G(`toRanch`),``,()=>{Sm(r,t),fv(e),n()});i.disabled=r.party.length<=1,p.appendChild(i)}else p.appendChild(Nd(G(`toParty`),`primary`,()=>{r.party.length<3?(r.party.push(t),fv(e),n()):(Fd(p),p.appendChild(K(`span`,`lbl`,G(`partyFull`))),gm(r).forEach((i,a)=>p.appendChild(Nd(`⇄ `+Md(Yf.get(i.sid)),`small`,()=>{xm(r,t,a),fv(e),n()}))))}))}let h=Nd(G(`releaseIt`),`danger`,async()=>{await e.confirm(G(`releaseQ`,Md(a)),G(`releaseIt`))&&(Cm(r,t),fv(e),n())});m&&r.party.length<=1&&(h.disabled=!0),e.mode===`town`&&p.append(h),p.append(Nd(G(`back`),`ghost`,()=>n())),s.body.appendChild(p),rv(l,[i.sid])}function mv(e){let t=e.state,n=Q_(e,G(`b_shop`));n.body.appendChild(K(`p`,`npc`,G(`shopText`)));let r=K(`p`,`gold`,`🪙 ${t.gold}`);n.body.appendChild(r);for(let[r,i]of Object.entries(Wf)){let a=K(`div`,`shoprow`),o=K(`div`,`si`);o.append(K(`b`,``,Md(i)),K(`span`,`have`,` · ${G(`have`)} ${t.items[r]||0}`),K(`div`,`ab`,i.about));let s=K(`div`,`sb`);for(let n of[1,5])s.appendChild(Nd(`${G(`buy`)} ${n}: ${i.price*n} 🪙`,`small`,()=>{ym(t,r,n)?(e.sfx(`chest`),e.coins(),mv(e)):(e.sfx(`fail`),Rd(G(`noGold`)))}));a.append(o,s),n.body.appendChild(a)}}function hv(e){let t=Q_(e,G(`gateHall`),{cls:`wide`}),{level:n,left:r}=e.road,i=e.cleared();t.body.appendChild(K(`p`,`hint days`,r===null?G(`newFloorsAny`):r>0?`⭐ `+G(`newFloors`,r):G(`noNew`)));let a=K(`div`,`gates`),o=null;for(let t of bp){if(t.post&&!i.includes(9))continue;let r=Mp(Op(t.id,0),e.road),s=r===`open`,c=i.includes(t.id),l=K(`div`,`gate`+(s?``:` locked`)+(c?` done`:``));l.style.setProperty(`--g1`,t.sky[0]),l.style.setProperty(`--g2`,t.sky[1]);let u=q_(`g`+t.id,!0);u&&(l.style.backgroundImage=`url(${u})`);let d=K(`div`,`gi`);d.append(K(`b`,``,`${t.id}. ${Md(t)}`),K(`span`,`meta`,r===`locked`?G(`lockedNote`):r===`tomorrow`?G(`tomorrow`):G(`recLv`,t.lv+2))),c&&d.appendChild(K(`span`,`badge`,`✦ `+G(`cleared`))),l.appendChild(d);let f=K(`div`,`floors`);if(r!==`locked`)for(let r=0;r<=t.floors;r++){let i=r===t.floors,a=Op(t.id,r),s=Mp(a,e.road);if(i&&!c&&!(s===`open`&&e.state.guardian[t.id])||s===`locked`)continue;let u=a===n+1,d=Nd(i?`👑 `+G(`bossFloor`):(a<=n?`⭐ `:``)+G(`floor`,r+1),`small floor`+(u&&s===`open`?` primary`:``),()=>{X_(),e.enterGate(t.id,r)});d.disabled=s!==`open`,d.dataset.gate=t.id,d.dataset.floor=r,s===`tomorrow`&&(d.textContent=`${G(`floor`,r+1)}: ${G(`tomorrow`).toLowerCase()}`),u&&(o=l),f.appendChild(d)}f.children.length&&l.appendChild(f),a.appendChild(l)}t.body.appendChild(a),(o||a.lastElementChild)?.scrollIntoView({block:`center`})}var gv=!1;function _v(e,t={a:null,b:null,inh:null}){let n=e.state,r=Q_(e,G(`b_fuse`),{cls:`wide fuse`});r.body.appendChild(K(`p`,`npc`,G(`fuseText`))),Object.values(n.mons).filter(e=>e.lv>=10).length<2&&r.body.appendChild(K(`p`,`hint warn`,G(`fuseNoPair`)));let i=K(`div`,`fslots`),a=(r,i)=>{let a=K(`div`,`fslot`);a.appendChild(K(`div`,`lbl`,i));let s=n.mons[t[r]];return s?a.appendChild(sv(e,s,{onClick:()=>o(r)})):a.appendChild(Nd(`＋ `+G(`pickSlime`),`pick`,()=>o(r))),a},o=r=>{let i=Q_(e,G(`pickSlime`),{cls:`wide`}),a=K(`div`,`grid`);Object.values(n.mons).sort((e,t)=>t.lv-e.lv).forEach(n=>{let i=r===`a`?t.b:t.a;if(n.uid===i)return;let o=sv(e,n,{onClick:n.lv>=10?()=>{t[r]=n.uid,t.inh=null,_v(e,t)}:null,sub:n.lv<10?G(`fuseNeed`,10):``});n.lv<10&&o.classList.add(`dim`),a.appendChild(o)}),i.body.appendChild(a),i.body.appendChild(Nd(G(`back`),`ghost`,()=>_v(e,t)))};i.append(a(`a`,G(`slimeN`,1)),K(`div`,`plus-sign`,`+`),a(`b`,G(`slimeN`,2))),r.body.appendChild(i);let s=n.mons[t.a],c=n.mons[t.b];if(s&&c){let i=()=>e.confirm(G(`fuseConfirm`,Md(Yf.get(s.sid)),Md(Yf.get(c.sid)),Md(Yf.get(np(s.sid,c.sid,s.plus+c.plus).id))),G(`yes`)),a=np(s.sid,c.sid,s.plus+c.plus),o=Yf.get(a.id),l=K(`div`,`fprev`),u=K(`div`,`hole`),d=K(`div`,`dside`),f=K(`div`,`bigname`);f.append(av(o.rank),K(`span`,``,` `+Md(o)),K(`span`,`plus`,` ★`+rp(s,c))),d.append(K(`div`,`lbl`,G(`newSlime`)),f,ov(o.family)),a.special&&d.appendChild(K(`div`,`special`,`★ `+G(`fuseSpecial`))),d.appendChild(lv(o.skills)),l.append(u,d),r.body.appendChild(l);let p=pp(s,c,a.id);if(t.inh??=p.slice(0,2),p.length){r.body.appendChild(K(`h3`,``,G(`inherit`)));let n=K(`div`,`row wrap`);for(let r of p){let i=t.inh.includes(r);n.appendChild(Nd((i?`✔ `:``)+Md(Bf[r]),`small skillpick`+(i?` on`:``),()=>{i?t.inh=t.inh.filter(e=>e!==r):t.inh.length<2?t.inh.push(r):t.inh=[t.inh[1],r],_v(e,t)}))}r.body.appendChild(n)}let m=async r=>{if(gv||!await i())return;gv=!0;let a=r&&await e.ask(`fuse`)?2:0,o=wm(n,s.uid,c.uid,t.inh,a);gv=!1,e.sfx(`fuse`),e.autosave(),vv(e,o.child,a)},h=Nd(G(`fuseGo`),`small ghost`,()=>m(!1));h.id=`fuseGo`,r.body.append(Vd(G(`fuseGold`),G(`fuseGoldNote`,2),()=>m(!0)),h),rv(u,[a.id],{bg:`#3a2a5a`})}}function vv(e,t,n){let r=Yf.get(t.sid),i=Q_(e,G(`b_fuse`),{cls:`wide fuse`}),a=K(`div`,`hole big flash`);i.body.append(a,K(`h3`,`center`,G(`fuseDone`,Md(r))));let o=K(`div`,`bigname center`);o.append(av(r.rank),K(`span`,``,` `+Md(r)),K(`span`,`plus`,` ★`+t.plus)),n&&i.body.append(K(`p`,`special center`,`✨ `+G(`perfect`,n))),i.body.append(o,lv(lp(t))),i.body.appendChild(Nd(G(`ok`),`primary big`,()=>{e.refreshTown(),_v(e)})),rv(a,[t.sid],{bg:`#4a2a6a`})}function yv(e,t=`all`){let n=e.state,r=Q_(e,G(`dexTitle`),{cls:`wide`}),i=Jf.filter(e=>n.seen[e.id]).length,a=Jf.filter(e=>n.owned[e.id]).length;r.body.appendChild(K(`p`,`hint`,`${G(`owned`)} ${a}/200 · ${G(`seen`)} ${i}/200`));let o=K(`div`,`row`);for(let n of[`all`,`cute`,`spooky`])o.appendChild(Nd(G(n===`all`?`filterAll`:n===`cute`?`filterCute`:`filterSpooky`),`small`+(t===n?` on`:``),()=>yv(e,n)));r.body.appendChild(o);let s=K(`div`,`dex`);for(let r of Jf){if(t!==`all`&&r.camp!==t)continue;let i=!!n.seen[r.id],a=!!n.owned[r.id],o=K(`button`,`dcell`+(a?` own`:i?` seen`:` unk`));o.type=`button`,o.appendChild(K(`span`,`no`,String(r.no).padStart(3,`0`))),i?o.appendChild(Hg(r.id)):o.appendChild(K(`span`,`q`,`?`)),o.appendChild(K(`span`,`dn`,i?Md(r):G(`unknown`))),a&&o.appendChild(K(`span`,`star`,`●`)),o.addEventListener(`click`,()=>{e.sfx(`click`),bv(e,r.id,t)}),s.appendChild(o)}r.body.appendChild(s)}function bv(e,t,n){let r=e.state,i=Yf.get(t),a=!!r.seen[t],o=Q_(e,`${i.no}. ${a?Md(i):G(`unknown`)}`,{cls:`wide detail`}),s=K(`div`,`dtop`),c=K(`div`,`hole`),l=K(`div`,`dside`);if(s.append(c,l),o.body.appendChild(s),a){let e=K(`div`,`bigname`);e.append(av(i.rank),K(`span`,``,` `+Md(i))),l.append(e,ov(i.family),K(`div`,`lvline`,`${G(`camp_`+i.camp)} · ${G(`cap`)} ${i.cap}`)),l.appendChild(cv(ap({sid:t,lv:10,plus:0}))),o.body.appendChild(K(`p`,`about`,i.about)),o.body.appendChild(K(`h3`,``,G(`skills`))),o.body.appendChild(lv(i.skills)),o.body.appendChild(uv(i.res))}else l.appendChild(K(`p`,`hint`,G(`notSeen`)));let u=Cp(t),d=K(`div`,`where`);u.length&&d.appendChild(K(`p`,``,G(`foundIn`)+` `+u.map(e=>G(`wildGate`,e,Md(bp[e-1]))).join(` and `)));let f=wp(t);if(f){let e=Yf.get(f.a),n=Yf.get(f.b);d.appendChild(K(`p`,`special`,`${G(`recipe`)}: ${r.seen[e.id]?Md(e):G(`unknown`)} + ${r.seen[n.id]?Md(n):G(`unknown`)}`)),Qf.has(t)&&d.appendChild(K(`p`,`muted`,G(`fusionOnly`)))}o.body.appendChild(d),o.body.appendChild(Nd(G(`back`),`ghost`,()=>yv(e,n))),a?rv(c,[t]):c.appendChild(K(`div`,`q big`,`?`))}function xv(e){let t=e.cleared(),n=Q_(e,G(`storyBook`)),r=[{title:W_.intro.title,pages:W_.intro.pages,open:!0,art:`town`}];for(let e=1;e<=8;e++)r.push({title:G(`chapter`,e,Md(bp[e-1])),pages:[W_.gate[e]],open:t.includes(e),art:`g`+e});r.push({title:W_.final.title,pages:[W_.final.before,...W_.final.after],open:t.includes(9),art:`g9`}),t.includes(9)&&r.push({title:G(`epilogue`),pages:[W_.post],open:t.includes(10),art:`g10`});for(let t of r){let r=Nd(t.title+(t.open?``:` `+G(`chapterLocked`)),`wide`,()=>e.book(t.pages,()=>xv(e),t.title,t.art));r.disabled=!t.open,n.body.appendChild(r)}}function Sv(e){let t=e.state,n=Q_(e,G(`b_party`),{cls:`wide`}),r=K(`div`,`grid party`);gm(t).forEach(n=>{let i=K(`div`,`fieldmon`);i.appendChild(sv(e,n,{sub:`❤️ ${n.hp}/${ap(n).hp} · 💧 ${n.mp}/${ap(n).mp}`,onClick:()=>pv(e,n.uid,()=>Sv(e))}));let a=K(`div`,`row wrap`);for(let r of[`herb`,`bigherb`,`dewdrop`,`candy`]){if(!(t.items[r]>0))continue;let i=Wf[r],o=ap(n),s=i.kind===`revive`?n.hp<=0:i.kind===`mp`?n.mp<o.mp&&n.hp>0:n.hp>0&&n.hp<o.hp,c=Nd(`${Md(i)} ×${t.items[r]}`,`small`,()=>{i.kind===`heal`?n.hp=Math.min(o.hp,n.hp+i.amt):i.kind===`mp`?n.mp=Math.min(o.mp,n.mp+i.amt):n.hp=Math.floor(o.hp*i.amt),t.items[r]--,e.sfx(`heal`),e.refreshHud(),e.autosave(),Sv(e)});c.disabled=!s,a.appendChild(c)}i.appendChild(a),r.appendChild(i)}),n.body.appendChild(r),n.body.appendChild(K(`p`,`hint`,G(`help`)))}var $={W,S:cm,B:Np,UI:G_,HUB:yf,rules:{BY_ID:Yf,SLIMES:Jf,GATES:bp,STARTERS:Tp,statsOf:ap,scoutChance:hp},step:{stepOf:Op,lastStep:Ap,stepState:Mp},state:null,mode:`boot`,ui:null,canvas:null,screen:null,dungeon:null,cur:null,input:null,road:{level:0,left:0},maths:{done:0,of:5},sfx:e=>rf(e),music:e=>ff(e),setScreen(e,t,n){Od(e,t,(e,t)=>{n(e,t),Ug(8)})},partyMons(){return gm($.state)},cleared:()=>jp($.road.level),blocked:()=>$_()||!!$.ui.querySelector(`.askwrap, .book`),confirm:(e,t,n=``,r=G(`cancel`))=>$.autoConfirm?Promise.resolve(!0):Bd({title:e,text:n,ok:t,no:r}).then(e=>e===`ok`),ask:e=>yf.maths(e)};$.bview=new qg($),(new URLSearchParams(location.search).has(`debug`)||window.__slimeDebug||window.parent.__slimeDebug)&&(window.GAME=$);function Cv(){$.canvas=document.getElementById(`gl`),$.ui=document.getElementById(`ui`),wd($.canvas),addEventListener(`pointerdown`,()=>Qd()),addEventListener(`keydown`,()=>Qd()),addEventListener(`contextmenu`,e=>e.preventDefault()),yf.on.pause=e=>{W.paused=e.on===!0,W.paused&&$.dungeon&&$.dungeon.clearInput()},yf.on.sound=e=>{$d(!e.on);for(let t of document.querySelectorAll(`.snd`))t.textContent=e.on?`🔊`:`🔇`},yf.on.maths=e=>{$.maths={done:e.done,of:e.of};let t=$.ui.querySelector(`.b-goals .lb`);t&&(t.textContent=wv())},yf.on.progress=e=>{let t=$.road.level+`:`+$.road.left;$.road={level:e.level,left:e.leftToday},$.mode===`town`&&t!==e.level+`:`+e.leftToday&&$.refreshTown()},yf.alone&&($.road={level:Number(new URLSearchParams(location.search).get(`level`))||0,left:null}),Av(),yf.send({type:`ready`})}var wv=()=>$.maths.done?`${G(`b_goals`)} ${$.maths.done}/${$.maths.of}`:G(`b_goals`),Tv=0;function Ev(){try{let e=localStorage.getItem(lm);return e?Wm(e):null}catch{return null}}$.autosave=()=>{if($.state){try{localStorage.setItem(lm,Hm($.state))}catch{}clearTimeout(Tv),Tv=setTimeout(()=>yf.send({type:`dirty`}),400)}};function Dv(){X_(),$.screen&&$.screen.dispose&&$.screen.dispose(),$.screen=null,$.dungeon&&=($.dungeon.dispose(),null),Fd($.ui)}var Ov=(e,t,n,r=``)=>{let i=Nd(e,`icon `+r,n);return i.setAttribute(`aria-label`,t),i.title=t,i};function kv(e=[],t=!0){let n=K(`div`,`topbar`),r=K(`div`,`tools`);return r.append(...e,Ov(Xd()?`🔇`:`🔊`,G(`sound`),()=>yf.alone?yf.on.sound({on:Xd()}):yf.send({type:`sound`,on:Xd()}),`snd`)),t&&r.append(Ov(`⌂`,G(`home`),()=>{$.autosave(),yf.send({type:`home`})})),n.appendChild(r),n}function Av(){if($.mode===`title`)Fd($.ui);else{Dv(),$.mode=`title`,Ad(`#9fe0ff`,`#fff4d8`);let e=$.screen=o_([`cute_001_dewdrop`,`cute_003_puddi`,`cute_008_twinkle`,`cute_004_cottontail`,`spooky_002`,`spooky_004`,`spooky_012`]);$.setScreen(e.scene,e.camera,e.update),$.music(`title`)}let e=K(`div`,`title`),t=K(`div`,`logo`);t.append(K(`h1`,``,G(`title`)),K(`div`,`sub`,G(`subtitle`)));let n=Ev(),r=Nd(G(n?`carryOn`:`play`),`primary big`,()=>{$.sfx(`click`),n?($.state=n,Nv()):$.book(W_.intro.pages,jv,W_.intro.title,`town`)}),i=K(`div`,`tfoot`);i.append(r,K(`div`,`credit`,`Based on Slime Tamer: The Wobble Gates by ywchen0711 (MIT)`)),e.append(t,i),$.ui.append(kv(),e)}$.book=function(e,t,n,r){X_();let i=0,a=K(`div`,`book`),o=K(`div`,`page`),s=J_(r,`bpic`),c=K(`div`,`btext`),l=K(`div`,`bfoot`),u=K(`span`,`pn`),d=()=>yf.send({type:`say`,text:e[i]}),f=()=>{yf.send({type:`say`,text:``}),a.remove(),t&&t()},p=Nd(G(`next`),`primary`,()=>{$.sfx(`click`),i++,i>=e.length?f():m()});l.append(Nd(G(`skip`),`ghost small`,()=>{$.sfx(`click`),f()}),Ov(`🔈`,G(`hear`),d,`say`),u,p),s&&o.appendChild(s),n&&o.appendChild(K(`div`,`bhead`,n)),o.append(c,l),a.appendChild(o),$.ui.appendChild(a);let m=()=>{c.textContent=e[i],u.textContent=e.length>1?`${i+1} / ${e.length}`:``,p.textContent=i===e.length-1?G(`ok`):G(`next`),c.scrollTop=0,p.focus(),Xd()||d()};m()};function jv(){Fd($.ui),$.ui.appendChild(kv());let e=K(`div`,`starter`),t=K(`div`,`starters`);e.append(K(`h2`,``,G(`chooseStarter`)),K(`p`,`hint`,G(`starterNote`)));for(let e of Tp){let n=Yf.get(e),r=K(`div`,`scard`);r.append(Hg(e,`pic big`),K(`b`,``,Md(n)),ov(n.family),K(`p`,`about`,n.about),Nd(G(`choose`),`primary`,()=>{$.sfx(`join`),Mv(e)})),t.appendChild(r)}e.appendChild(t),$.ui.appendChild(e)}function Mv(e){$.state=um(e),Nv()}$.newGameQuick=(e=Tp[0])=>Mv(e);function Nv(){Dv(),$.mode=`town`,$.cur=null,vm($.state),Ad(`#a8e4ff`,`#f4ffe8`),Pv(),$.music(`town`);let e=K(`div`,`townhud`),t=kv();t.prepend(K(`div`,`tinfo`));let n=K(`div`,`bmenu`),r=(e,t,n)=>{let r=Nd(``,`bld b-`+e,()=>{$.sfx(`click`),n()});return r.append(K(`span`,`ic`,t),K(`span`,`lb`,e===`goals`?wv():G(`b_`+e))),r};n.append(r(`gate`,`🌀`,()=>hv($)),r(`party`,`🫧`,()=>dv($)),r(`fuse`,`✨`,()=>_v($)),r(`shop`,`🛒`,()=>mv($)),r(`dex`,`📖`,()=>yv($)),r(`story`,`📜`,()=>xv($)),r(`goals`,`🎯`,()=>yf.send({type:`goals`}))),e.append(t,K(`div`,`tparty`),n),$.ui.appendChild(e),Fv(),$.autosave()}function Pv(){$.screen&&$.screen.dispose&&$.screen.dispose();let e=$.screen=a_($.state,$.cleared().length);$.setScreen(e.scene,e.camera,e.update)}function Fv(){let e=$.state,t=$.ui.querySelector(`.tinfo`),n=$.ui.querySelector(`.tparty`);t&&n&&(Fd(t),Fd(n),t.append(K(`b`,``,G(`town`)),K(`span`,`chip`,`🪙 ${e.gold}`),K(`span`,`chip`,`✦ `+G(`shards`,Math.min(9,$.cleared().length))),K(`span`,`chip`,`📖 `+G(`ownedCount`,Object.keys(e.owned).length))),gm(e).forEach(e=>n.appendChild(sv($,e,{onClick:()=>pv($,e.uid,()=>X_())}))))}$.town=Nv,$.refreshTown=()=>{$.mode===`town`&&(Pv(),Fv(),$.autosave())},$.coins=()=>{Fv(),$.autosave()},$.enterGate=(e,t=0)=>{Mp(Op(e,t),$.road)===`open`&&($.cur={gate:e,floor:t,visit:Math.floor(Math.random()*1e6),rescued:!1,powered:!1},Rv())};var Iv=()=>$.cur.floor>=Sp($.cur.gate).floors,Lv=()=>Iv()?G(`bossFloor`):G(`floor`,$.cur.floor+1);function Rv(){Dv(),$.mode=`dungeon`;let e=Sp($.cur.gate),t=Iv();$.cur.powered=!1,t&&($.state.guardian[e.id]=1),Ad(e.sky[0],e.sky[1]);let n=$.dungeon=b_($,{gate:e,floor:$.cur.floor,seed:Tm($.state,e.id,$.cur.floor,$.cur.visit),boss:t});$.setScreen(n.scene,n.camera,n.update),$.music(t?`boss`:`gate`+e.music),zv(),Rd(`${Md(e)}: ${Lv()}`,1800),$.state.battles===0&&setTimeout(()=>{$.mode===`dungeon`&&Rd(G(`help`),6e3)},1700)}function zv(){let e=Sp($.cur.gate),t=K(`div`,`dhud`),n=kv([Ov(`🫧`,G(`b_party`),()=>{$.sfx(`click`),Sv($)}),Ov(`🏘️`,G(`returnYes`),async()=>{$.sfx(`click`),await $.confirm(G(`returnQ`),G(`returnYes`),``,G(`stay`))&&Nv()})]);n.prepend(K(`div`,`where`,`${Md(e)}: ${Lv()}`));let r=K(`canvas`,`minimap`);r.width=150,r.height=150,t.append(n,r,K(`div`,`dparty`)),$.ui.appendChild(t),$.refreshHud()}$.refreshHud=()=>{let e=$.ui.querySelector(`.dparty`);if(e){Fd(e);for(let t of gm($.state)){let n=ap(t),r=K(`div`,`pmini`+(t.hp<=0?` down`:``));r.append(Hg(t.sid,`tiny`));let i=K(`div`,`i`);i.append(K(`span`,`lv`,`Lv`+t.lv),Id(t.hp/n.hp,`hp`),Id(t.mp/Math.max(1,n.mp),`mp`)),r.appendChild(i),e.appendChild(r)}}};var Bv=0;$.onFrame=e=>{if(Bv++,Bv%6)return;let t=$.ui.querySelector(`.minimap`);if(!t)return;let n=t.getContext(`2d`),r=e.F,i=t.width/r.w;n.clearRect(0,0,t.width,t.height),n.fillStyle=`rgba(20,16,40,0.55)`,n.fillRect(0,0,t.width,t.height),n.fillStyle=`rgba(255,255,255,0.8)`;for(let t=0;t<r.h;t++)for(let a=0;a<r.w;a++)r.grid[t*r.w+a]&&e.seen[t*r.w+a]&&n.fillRect(a*i,t*i,i+.5,i+.5);let a=(t,r,a,o=2.5)=>{n.fillStyle=a,n.beginPath(),n.arc((t/e.CELL+.5)*i,(r/e.CELL+.5)*i,o,0,7),n.fill()};if(e.stairsPos){let[t,n]=e.cell(...e.stairsPos);e.seen[n*r.w+t]&&a(e.stairsPos[0],e.stairsPos[1],`#a070ff`,3.5)}e.boss&&a(e.boss.x,e.boss.z,`#ff4a7a`,4);for(let t of e.chests)if(!t.open){let[n,i]=e.cell(t.x,t.z);e.seen[i*r.w+n]&&a(t.x,t.z,`#ffc83a`,2.5)}for(let t of e.wilds)Math.hypot(t.x-e.P.x,t.z-e.P.z)<12&&a(t.x,t.z,`#ff7a5a`,2);a(e.P.x,e.P.z,`#3ad0ff`,3.5)};var Vv=(e,t=1)=>e.gold?G(`gotGold`,e.gold*t):G(`gotItem`,Md(Wf[e.item]),e.n*t),Hv=(e,t)=>e.gold?`${e.gold*t} 🪙`:`${Md(Wf[e.item])} ×${e.n*t}`;async function Uv(e,t){let n=await Bd({title:t,text:G(`goldChestText`,[e.gold?Hv({gold:e.gold},2):``,e.item?Hv({item:e.item,n:e.n},2):``].filter(Boolean).join(` + `)),gold:G(`doubleIt`),ok:G(`justOpen`)})===`gold`&&await $.ask(`chest`)?2:1;Fm($.state,e,n),$.sfx(n===2?`win`:`chest`),Rd(`🎁 `+(e.gold?Vv({gold:e.gold},n):Vv(e,n)),2600),$.autosave()}$.onChest=async e=>{let t=Im($.cur.gate,Tm($.state,$.cur.gate,$.cur.floor,$.cur.visit)+e.i*101);e.gold?(t.gold&&=Math.round(t.gold*1.5),$.sfx(`chest`),await Uv(t,`✨ `+G(`goldChest`))):(Fm($.state,t),$.sfx(`chest`),Rd(`🎁 `+Vv(t)),$.autosave())};async function Wv(e){if($.state.stumble={step:0,n:0},$.autosave(),yf.alone)return $.road.level=Math.max($.road.level,e),!0;let t=e>$.road.level,n=await yf.finish(e);return n&&n.why===`soon`&&t&&(await zd(8500),n=await yf.finish(e)),n&&typeof n.level==`number`&&($.road={level:n.level,left:n.leftToday}),!t||$.road.level>=e}var Gv=()=>Bd({title:G(`notSaved`),text:G(`notSavedText`),ok:G(`ok`)});$.onStairs=async()=>{let e=Sp($.cur.gate),t=$.cur.floor===e.floors-1;if($.dungeon.active=!1,$.sfx(`stairs`),!t){let t=Op(e.id,$.cur.floor),n=t>$.road.level;if(!await Wv(t)){await Gv(),Nv();return}if(n&&Rd(G(`floorDone`),1600),Mp(t+1,$.road)!==`open`){await Kv();return}n&&await zd($.bview.fast?10:700)}qv(),await zd($.bview.fast?10:350),$.cur.floor++,Rv(),$.autosave()};async function Kv(){$.sfx(`win`),await Bd({title:`⭐ `+G(`dayDone`),text:G(`dayDoneText`),ok:G(`toTown`)}),Nv()}function qv(e=``){let t=K(`div`,`fade `+e);document.body.appendChild(t),setTimeout(()=>t.remove(),900)}$.onTouchWild=e=>{let t=Tm($.state,$.cur.gate,$.cur.floor,$.cur.visit)+e.id*7919+$.state.battles;Jv(Dm($.cur.gate,$.cur.floor,t,e.sid).slice(0,Math.max(1,gm($.state).length)),{wild:e})},$.onTouchBoss=()=>{let e=()=>Jv(Om($.cur.gate),{boss:!0});$.cur.gate===9&&!$.cleared().includes(9)?$.book([W_.final.before],e,W_.final.title,`g9`):e()};function Jv(e,{wild:t=null,boss:n=!1}={}){$.dungeon.active=!1,$.input=null,$.mode=`battle`,document.getElementById(`toast`)?.classList.remove(`show`),$.sfx(`encounter`),qv(`flash`),X_();let r=$.ui.querySelector(`.dhud`);r&&(r.style.display=`none`);let i=Sp($.cur.gate),a=Op(i.id,$.cur.floor);for(let t of e)$.state.seen[t.sid]=1;let o=Rp({allies:gm($.state),enemies:e,seed:Math.random()*1e9|0,items:$.state.items,boss:n,soft:km($.state,a)});$.music(n?`boss`:`battle`),$.bview.start({battle:o,gate:i,boss:n,canPower:()=>!$.cur.powered,usePower:()=>{$.cur.powered=!0},canRescue:()=>!$.cur.rescued,useRescue:()=>{$.cur.rescued=!0},onFinish:async e=>{let t=Lm($.state,e);return(e.over===`lose`||e.over===`timeout`)&&(t.lost=Nm($.state,a)),$.autosave(),t},onDone:e=>Yv(e,{wild:t,boss:n})})}function Yv(e,{wild:t,boss:n}){let r=$.dungeon;if(e.over===`lose`||e.over===`timeout`){Nv();return}if(n&&e.over===`win`){Xv($.cur.gate);return}$.mode=`dungeon`;let i=$.ui.querySelector(`.dhud`);i&&(i.style.display=``),t&&(e.over===`win`?r.removeWild(t):t.cool=3),$.setScreen(r.scene,r.camera,r.update),$.music(`gate`+Sp($.cur.gate).music),r.resume(),$.refreshHud(),Cg(2)}async function Xv(e){let t=Sp(e),n=!$.cleared().includes(e);if(await Uv(Pm(e),`👑 `+G(`treasure`)),!await Wv(Ap(e))){await Gv(),Nv();return}let r=async()=>{Nv(),Rd(`✦ `+G(`gateClear`,Md(t))+(n&&e<=9?` `+G(`shard`):``),3e3),e===9&&n&&setTimeout(()=>Rd(`🌀 `+G(`postUnlock`),3500),3200),n&&$.road.left===0&&$.road.level<Ap(10)&&(await zd(1200),$.mode===`town`&&!$.blocked()&&Bd({title:`⭐ `+G(`dayDone`),text:G(`dayDoneText`),ok:G(`ok`)}))};n?e===9?$.book(W_.final.after,()=>Zv(r),W_.final.title,`g9`):e===10?$.book([W_.post],r,G(`epilogue`),`g10`):$.book([W_.gate[e]],r,G(`chapter`,e,Md(t)),`g`+e):r()}function Zv(e){let t=K(`div`,`theend`);t.append(K(`h1`,``,G(`theEnd`)),K(`p`,``,`${G(`title`)}: ${G(`subtitle`)}`),Nd(G(`ok`),`primary big`,()=>{t.remove(),e()})),$.ui.appendChild(t),$.sfx(`win`)}Cv();