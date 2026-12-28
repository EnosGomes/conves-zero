/* CÉU E MAR: quem balança é o mundo lá fora, assim as contas do navio ficam retas. */
import * as THREE from 'three';
export const CLIMA = {
  claro: { alto: '#2f86b8', baixo: '#ffe0a6', nuvem: '#fff3dc', mar: '#12707e', mar2: '#4fc2b8', sol: '#ffe2b0', forca: 3.1, amb: 1.25, chao: '#6f8f8a', dir: [-24, 34, 20], bruma: '#cfe0d4', noite: 0, luz: .7 },
  escuro: { alto: '#0b1440', baixo: '#5a4a92', nuvem: '#4a4f8a', mar: '#0b2a4a', mar2: '#2f6f9c', sol: '#a8c0ff', forca: 1.8, amb: 1.6, chao: '#3f4a78', dir: [20, 32, 22], bruma: '#3a3f78', noite: 1, luz: 3 }
};
const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+7.)*.15+n(p*8.7)*.07;}`;
export class Ceu {
  constructor(cena) {
    this.g = new THREE.Group(); this.g.rotation.order = 'ZXY'; cena.add(this.g); const u = this.u = { t: { value: 0 }, alto: { value: new THREE.Color() }, baixo: { value: new THREE.Color() }, nuvem: { value: new THREE.Color() }, mar: { value: new THREE.Color() }, mar2: { value: new THREE.Color() }, sol: { value: new THREE.Vector3(0, 1, 0) }, corSol: { value: new THREE.Color() }, noite: { value: 0 }, bruma: { value: new THREE.Color() } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(330, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec3 v;uniform float t,noite;uniform vec3 alto,baixo,nuvem,sol,corSol;${RUIDO}
void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(baixo,alto,pow(smoothstep(0.,.62,y),.6));float s=max(dot(d,normalize(sol)),0.);c+=corSol*(pow(s,900.)*4.+pow(s,14.)*.22);
vec2 p=d.xz/(d.y+.16)*1.3+vec2(t*.012,t*.004);float f=fb(p),q=smoothstep(.46,.72,f)*smoothstep(.0,.16,d.y);c=mix(c,nuvem*(.74+.34*fb(p*1.8+1.)),q*.86);
if(noite>.5){vec2 g=floor(d.xz/(d.y+.3)*90.);c+=step(.9965,h(g))*vec3(.9,.95,1.)*(1.-q)*smoothstep(.05,.3,d.y);}gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.dome.renderOrder = -2; this.g.add(this.dome);
    const mar = new THREE.PlaneGeometry(1, 1, 150, 150).rotateX(-Math.PI / 2), P = mar.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * 2, z = P.getZ(i) * 2; P.setXYZ(i, Math.sign(x) * Math.abs(x) ** 1.9 * 320, 0, Math.sign(z) * Math.abs(z) ** 1.9 * 320); }
    this.mar = new THREE.Mesh(mar, new THREE.ShaderMaterial({ uniforms: u, vertexShader: `uniform float t;varying vec3 p;varying float a;void main(){p=position;float k=smoothstep(8.,40.,length(p.xz));a=(sin(p.x*.11+t*.9)+sin(p.z*.14-t*.7+p.x*.05)*.9+sin((p.x+p.z)*.27+t*1.5)*.32)*mix(.35,1.5,k);p.y=a*.75;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: `precision highp float;varying vec3 p;varying float a;uniform float t;uniform vec3 mar,mar2,bruma,sol,corSol;${RUIDO}
void main(){vec2 q=p.xz*.55;float f=n(q+vec2(t*.5,t*.2))+n(q*2.3-vec2(t*.4,-t*.5))*.5;float cr=smoothstep(.6,2.6,a+f*.75)*.8;vec3 c=mix(mar,mar2,cr);c=mix(c,vec3(.93,.98,.97)*(.55+.45*length(corSol)/1.6),smoothstep(1.95,2.45,a+f*.7)*.6);
float bx=max(abs(p.x)-29.,0.),bz=max(abs(p.z)-9.4,0.),e=length(vec2(bx,bz));c=mix(c,vec3(.95,1.,.98)*(.55+.45*length(corSol)/1.6),smoothstep(3.2,.2,e+f*1.7)*.9);float es=smoothstep(0.,-60.,p.x)*0.+smoothstep(7.,2.,abs(p.z)+f*2.)*smoothstep(-28.,-36.,p.x)*smoothstep(-130.,-40.,p.x);c=mix(c,vec3(.9,.98,.96)*(.5+.4*length(corSol)/1.6),es*.75);
float d=length(p.xz);c=mix(c,bruma,smoothstep(70.,310.,d));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); this.mar.position.y = -3.7; this.mar.frustumCulled = false; this.g.add(this.mar);
    /* garoa e respingo */
    const n = 900, q = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 90, y = Math.random() * 26, z = (Math.random() - .5) * 60; q.set([x, y, z, x + .12, y + .7, z + .05], i * 6); } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(q, 3)); this.chuva = new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: .22 })); this.chuva.frustumCulled = false; this.chuva.visible = false; cena.add(this.chuva);
  }
  clima(c) { const u = this.u; for (const k of ['alto', 'baixo', 'nuvem', 'mar', 'mar2', 'bruma']) u[k].value.set(c[k]); u.corSol.value.set(c.sol); u.sol.value.set(...c.dir).setY(16).normalize(); u.noite.value = c.noite; }
  anima(t, [rol, arf]) { this.u.t.value = t; this.g.rotation.z = arf * 1.4; this.g.rotation.x = -rol * 1.5; this.g.position.y = Math.sin(t * .6) * 1.15 + Math.sin(t * .31) * .5; }
}
