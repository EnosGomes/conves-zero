/* NAVIO: o desenho do Convés Zero. Lê as caixas da planta e veste cada uma. O mar e o céu ficam em ceu.js. */
import * as THREE from 'three';
import { Molde, semear } from './pecas.js';
import { ANDAR, RAMPA, meia } from './planta.js';
const COR = { casco: '#c8452f', casco2: '#f3ead6', conves: '#7f9a94', conves2: '#8c6a4a', parede: '#f3ead6', faixa: '#1d7f86', maq: '#e9c15a', cabine: '#fbf3e2', teto: '#d8d2c2', ferro: '#4a5560', amarelo: '#ffc52e' };
const nada = { solta() {}, bloco() {}, esconde() {}, copa() {}, porta() {} };
export function letreiro(t, fundo, cor, w = 1024, h = 160, fonte = 110) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.font = `900 ${fonte}px "Londrina Solid", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + fonte * .04); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; }

export class Navio {
  constructor(mundo, cena, mat, matSolto, matQueimado) { this.mats = [matSolto, matQueimado];
    semear(27); this.m = mundo; this.g = new THREE.Group(); cena.add(this.g); this.luzes = []; const m = new Molde();
    this.casco(m); for (const b of mundo.L) if (!b.solto) this.caixa(m, b); this.enfeites(m); this.g.add(m.malha(mat));
    /* janelas: uma malha só, transparente */
    const v = []; for (const b of mundo.L) if (b.vidro && !b.abre) v.push(new THREE.BoxGeometry(b.x1 - b.x0 - .02, b.y1 - b.y0, Math.max(.03, b.z1 - b.z0 - .15)).translate((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2)); const mv = new THREE.MeshStandardMaterial({ color: '#9fd8e6', transparent: true, opacity: .2, roughness: .08, metalness: .2, depthWrite: false }); for (const q of v) this.g.add(new THREE.Mesh(q, mv));
    /* portas que giram e janelas que sobem */
    this.folhas = mundo.L.filter(b => b.abre).map(b => { const o = new THREE.Group(), m = new Molde(), X = b.eixo === 'x', w = X ? b.x1 - b.x0 : b.z1 - b.z0, h = b.y1 - b.y0; m.tp('lata');
      if (b.abre === 'porta') { const c = b.y0 > 1 ? '#c8452f' : Math.abs(b.x0) > 12.5 ? '#8a4a2f' : '#1d7f86'; m.caixa(c, w / 2, h / 2, 0, w - .03, h - .03, .07); for (const s of [-1, 1]) { m.caixa('#fff1da', w / 2, h * .27, s * .037, w * .66, h * .3, .012); m.caixa(c, w / 2, h * .27, s * .043, w * .56, h * .24, .012); m.cil('#e0b13c', w - .16, h * .48, s * .065, .018, .06, .018, Math.PI / 2); m.caixa('#e0b13c', w - .22, h * .48, s * .095, .15, .026, .02); m.add(new THREE.TorusGeometry(.17, .022, 8, 26), '#fff1da', w / 2, h * .74, s * .037); } for (const y of [.25, 1.1, 1.95]) m.cil('#39424c', .01, y, 0, .035, .14, .035); o.add(m.malha(matSolto)); const g = new THREE.Mesh(new THREE.CircleGeometry(.165, 24), mv); g.position.set(w / 2, h * .74, .042); o.add(g); o.position.set(X ? b.x0 : (b.x0 + b.x1) / 2, b.y0, X ? (b.z0 + b.z1) / 2 : b.z0); o.rotation.y = X ? 0 : -Math.PI / 2; }
      else { for (const [x, y, a, l] of [[w / 2, .03, w, .07], [w / 2, h - .03, w, .07], [.035, h / 2, .07, h], [w - .035, h / 2, .07, h], [w / 2, h / 2, w, .05]]) m.caixa('#fff1da', x, y, 0, a, l, .07); m.caixa('#e0b13c', w / 2, .1, .05, .22, .035, .03); m.caixa('#e0b13c', w / 2, .1, -.05, .22, .035, .03); o.add(m.malha(matSolto)); const g = new THREE.Mesh(new THREE.BoxGeometry(w - .08, h - .08, .02), mv); g.position.set(w / 2, h / 2, 0); o.add(g); o.position.set(X ? b.x0 : (b.x0 + b.x1) / 2, b.y0, X ? (b.z0 + b.z1) / 2 : b.z0); o.rotation.y = X ? 0 : -Math.PI / 2; }
      this.g.add(o); return { b, o, v: b.off ? 1 : 0, r: o.rotation.y, y: b.y0, h, novo: true }; });
    /* carros: cada um no seu, porque explodem */
    this.carros = new Map(mundo.L.filter(b => b.carro).map(b => { const q = new Molde(); (b.t === 'bugue' ? bugue : furgao)(q, b); const o = q.malha(matSolto); o.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2); o.rotation.y = b.vira ? b.t === 'bugue' ? Math.PI : Math.PI / 2 : 0; this.g.add(o); return [b, o]; }));
    /* rampa */
    const r = this.rampa = new THREE.Group(), R = new Molde(), L = Math.hypot(RAMPA.pe - RAMPA.x, ANDAR); r.position.set(RAMPA.x, ANDAR, 0); R.tp('lata'); R.caixa('#e0b13c', L / 2, -.1, 0, L, .14, 3.2); for (let i = 0; i < 15; i++) R.caixa(i % 2 ? '#39424c' : '#c4962a', .4 + i * (L - .6) / 14, -.02, 0, .16, .05, 3); for (const s of [-1, 1]) R.caixa(COR.ferro, L / 2, .06, s * 1.56, L, .26, .1); r.add(R.malha(matSolto)); this.g.add(r); this.vR = 1;
    /* giroflex da rampa */
    this.giro = new THREE.Mesh(new THREE.SphereGeometry(.16, 14, 10), new THREE.MeshStandardMaterial({ color: '#ff9a1f', emissive: '#ff7a00', emissiveIntensity: .2 })); this.giro.position.set(-18.05, 4.45, 2); this.g.add(this.giro);
    /* barris */
    this.barris = mundo.soltos.map(() => { const q = new Molde(); q.tp('lata'); q.cil('#e06a3a', 0, .5, 0, .42, 1, .42, 0, 0, 18); for (const y of [.08, .5, .92]) q.cil('#a84524', 0, y, 0, .445, .07, .445, 0, 0, 18); q.cil('#fff1da', 0, .68, 0, .427, .1, .427, 0, 0, 18); const o = q.malha(matSolto); this.g.add(o); return o; });
    /* botes, que balançam nas correntes */
    this.botes = mundo.L.filter(b => b.t === 'bote').map((b, i) => { const o = new THREE.Group(), q = new Molde(); o.position.set((b.x0 + b.x1) / 2, 4.6, (b.z0 + b.z1) / 2); this.bote(q, i); o.add(q.malha(matSolto)); this.g.add(o); return o; });
    this.placas();
  }
  casco(m) {
    const f = new THREE.Shape(); f.moveTo(-30, -10); f.lineTo(18, -10); for (let x = 19; x <= 30; x++) f.lineTo(x, -meia(x)); for (let x = 30; x >= 18; x--) f.lineTo(x, meia(x)); f.lineTo(-30, 10); f.closePath();
    const p = (y, h, cor, k, t) => { const g = new THREE.ExtrudeGeometry(f, { depth: h, bevelEnabled: false }).rotateX(Math.PI / 2); m.tp(t).add(g, cor, 0, y, 0, 0, 0, 0, k, 1, k, .15); };
    p(-.06, 1.5, COR.casco2, 1.004, 'lata'); p(-1.5, .28, COR.faixa, 1.012, 'lata'); p(-1.75, 3.5, COR.casco, .99, 'lata');
    /* o piso: madeira na proa e na popa, chapa pintada no meio */
    const piso = (x0, x1, z0, z1, cor, t, y = 0) => m.tp(t).add(new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / 3), Math.ceil((z1 - z0) / 3)).rotateX(-Math.PI / 2), cor, (x0 + x1) / 2, y, (z0 + z1) / 2, 0, 0, 0, 1, 1, 1, 0);
    m.tp('madeira').add(new THREE.ShapeGeometry(f).rotateX(-Math.PI / 2), '#b98a5c', 0, .002, 0, 0, 0, 0, 1, 1, 1, 0);
    piso(-12, 13, -4, 6.1, COR.conves, 'concreto', .006); piso(-29, 18, 6.2, 9.9, '#5f8f9c', 'lata', .006); piso(-11.9, 9.9, -9.7, -4.1, '#e6d6b4', 'ladrilho', .008); piso(13.1, 19.9, -4.3, 4.3, '#6d7378', 'lata', .008);
    for (const z of [-3.6, 1.1, 5.6]) for (let x = -11; x < 12.5; x += 1.6) piso(x, x + .9, z - .06, z + .06, COR.amarelo, 'liso', .012); for (let i = 0; i < 9; i++) piso(-11.4 + i * .0, -10.9, -1.6 + i * .36, -1.4 + i * .36, i % 2 ? '#26211f' : COR.amarelo, 'liso', .013);
    for (let x = -28; x < 17; x += 3) piso(x, x + 1.6, 9.45, 9.6, '#fff1da', 'liso', .012);
  }
  caixa(m, b) {
    const x = (b.x0 + b.x1) / 2, y = (b.y0 + b.y1) / 2, z = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, h = b.y1 - b.y0, d = b.z1 - b.z0, c = (cor, t = 'lata', k = 0) => m.tp(t).caixa(cor, x, y, z, w + k, h, d + k), poe = (f, o, g = 0) => { m.m.makeRotationY(g).setPosition(x, b.y0, z); m.fixo = false; f(m, o, nada); m.m.identity(); };
    switch (b.t) {
      case 'conves': case 'nada': case 'vidro': case 'rampa': case 'porta': case 'bote': case 'folha': case 'muro': return;
      case 'grade': return this.grade(m, b);
      case 'parede': case 'divisoria': c(b.t === 'parede' ? COR.parede : '#8ac6c0', 'lata'); if (b.y0 === 0 && h > .9) { m.caixa(COR.faixa, x, .45, z, w + (w < .3 ? .04 : 0), .5, d + (d < .3 ? .04 : 0)); m.caixa(COR.ferro, x, .06, z, w + .03, .12, d + .03); } return;
      case 'maquinas': c('#e0a83a'); if (b.y0 === 0 && h > 1) { m.caixa('#8a4a2f', x, .3, z, w + .03, .6, d + .03); } return;
      case 'cabine': c(COR.cabine); if (b.y0 < 3.3 && h > .9) m.caixa(COR.casco, x, ANDAR + .5, z, w + (w < .3 ? .04 : 0), .28, d + (d < .3 ? .04 : 0)); return;
      case 'teto': m.tp('lata').caixa(COR.teto, x, y, z, w, h, d); m.caixa(COR.faixa, x, y, b.z1, w + .04, h + .06, .06); m.caixa(COR.faixa, x, y, b.z0, w + .04, h + .06, .06); for (const q of [b.x0, b.x1]) m.caixa(COR.faixa, q, y, z, .06, h + .06, d); return;
      case 'piso2': case 'passarela': m.tp('lata').caixa('#8fa3a0', x, y, z, w, h, d); for (const q of [b.z0, b.z1]) m.caixa(COR.amarelo, x, b.y1 - .06, q, w, .14, .05); return;
      case 'degrau': m.tp('lata').caixa('#6b7884', x, b.y1 - .05, z, w + .1, .1, d); m.caixa(COR.amarelo, x + (x > 0 ? .27 : -.0) , b.y1 - .05, z, .05, .105, d); for (const q of [b.z0, b.z1]) m.caixa(COR.ferro, x, b.y1 - .16, q, w + .05, .32, .06); return;
      case 'pilar': m.tp('lata').cil(COR.ferro, x, y, z, .14, h, .14); m.cil(COR.amarelo, x, .7, z, .15, .35, .15); return;
      case 'conteiner': { c(b.cor); const lado = w > d; if (h > 1) for (let q = lado ? b.x0 + .2 : b.z0 + .2; q < (lado ? b.x1 : b.z1) - .1; q += .36) for (const s of [-1, 1]) lado ? m.caixa(b.cor, q, y, z + s * d / 2, .17, h - .24, .07) : m.caixa(b.cor, x + s * w / 2, y, q, .07, h - .24, .17); m.caixa('#fff1da', x, b.y1 - .06, z, w + .06, .13, d + .06); m.caixa('#39424c', x, .06, z, w + .06, .12, d + .06); return; }
      case 'caixote': { m.tp('madeira').caixa('#c08a4e', x, y, z, w - .08, h - .04, d - .08); for (const s of [-1, 1]) { for (const q of [-1, 1]) { m.caixa('#8f5e30', x + s * (w / 2 - .06), y, z + q * (d / 2 - .06), .13, h, .13); m.caixa('#8f5e30', x, y + s * (h / 2 - .07), z + q * (d / 2 - .03), w, .13, .07); m.caixa('#8f5e30', x + q * (w / 2 - .03), y + s * (h / 2 - .07), z, .07, .13, d); } m.caixa('#8f5e30', x, y, z + s * (d / 2 - .03), w * 1.25, .1, .06, 0, 0, .75); } return; }
      case 'balsa': { m.tp('pano'); m.cil('#f07d1f', x, y, z, h / 2, w, h / 2, 0, Math.PI / 2, 20); for (const s of [-.35, 0, .35]) m.cil('#fff1da', x + s * w, y, z, h / 2 + .015, .1, h / 2 + .015, 0, Math.PI / 2, 20); m.tp('lata'); for (const s of [-.3, .3]) m.caixa(COR.ferro, x + s * w, .1, z, .12, .2, d); return; }
      case 'antepara': c(COR.casco2); m.caixa(COR.casco, x, 1.7, z, w + .02, .3, d + .04); m.caixa(COR.ferro, x, b.y1, z, w + .06, .08, d + .1); for (let q = b.x0 + .5; q < b.x1; q += 1.2) m.caixa('#c9c0ac', q, 1, z, .08, 2, d + .08); return;
      case 'balcao': c('#e06a3a', 'madeira'); m.tp('concreto').caixa('#fff1da', x, b.y1, z, w + .14, .08, d + .14); if (w > 2) { for (let i = 0; i < 6; i++) { m.tp('lata').cil(['#ffd23f', '#3ddc6b', '#ff7aa2'][i % 3], b.x0 + .4 + i * .36, b.y1 + .13, z, .055, .2, .045); } m.tp('liso').bola('#ffd9a0', b.x1 - 1.1, b.y1 + .12, z, .2, .1, .14, 2); m.tp('vidro').caixa('#bfe6ec', b.x1 - 1.1, b.y1 + .2, z, .7, .36, .42); } return;
      case 'geladeira': c('#d9432f'); m.tp('vidro').caixa('#22343f', x, y + .1, b.z1 + .01, w - .16, h - .5, .03); for (let i = 0; i < 9; i++) m.tp('lata').cil(['#ffd23f', '#3ddc6b', '#4bb4ff'][i % 3], b.x0 + .2 + (i % 3) * .24, .5 + (i / 3 | 0) * .45, b.z1 + .03, .06, .22, .06); return;
      case 'poltronas': for (let q = b.z0 + .3; q < b.z1; q += .6) { m.tp('pano'); m.caixa('#2f6fae', x + .02, .45, q, .56, .14, .52); m.caixa('#2f6fae', b.x0 + .08, .78, q, .12, .56, .52); m.bola('#fff1da', b.x0 + .08, 1, q, .08, .08, .2, 2); } m.tp('lata'); for (const q of [b.z0 + .3, b.z1 - .3]) m.caixa(COR.ferro, x, .2, q, .1, .4, .1); return;
      case 'caixaAr': c('#cfd6d6'); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m.caixa('#8a949c', x, b.y0 + .25 + i * h * .17, z + s * d / 2, w - .3, .06, .04); m.cil('#39424c', x, b.y1 + .03, z, Math.min(w, d) * .36, .05, Math.min(w, d) * .36, 0, 0, 22); return;
      case 'claraboia': c('#3f7f8f'); m.tp('vidro').caixa('#9fd8e6', x, b.y1, z, w - .3, .06, d - .3); for (const s of [-.33, 0, .33]) m.tp('lata').caixa('#fff1da', x + s * w, b.y1 + .02, z, .08, .08, d); return;
      case 'caixaAgua': m.tp('lata').cil('#2d79bd', x, y, z, w / 2 - .02, h, w / 2 - .1, 0, 0, 24); m.cil('#3f92d8', x, b.y1, z, w / 2, .12, w / 2, 0, 0, 24); return;
      case 'motor': c('#3f6f5a'); for (let i = 0; i < 4; i++) { m.cil('#c79a35', b.x0 + .4 + i * .6, b.y1 + .1, z, .2, .3, .16); for (const s of [-1, 1]) m.cil('#8a949c', b.x0 + .4 + i * .6, y, z + s * d / 2, .18, .16, .18, Math.PI / 2); } m.cil('#d9432f', b.x1 + .02, .8, z, .5, .1, .5, 0, Math.PI / 2, 22); m.tubo('#b9532f', [[x, 1.7, 0], [x, 2.4, .5], [x + 1, 2.7, 2], [x + 1, 2.8, 4]], .12, 8); return;
      case 'tambores': m.tp('lata').cil('#2f6fae', x, y, z, w / 2, h, w / 2, 0, 0, 18); for (const q of [.08, .5, .92]) m.cil('#235585', x, h * q, z, w / 2 + .03, .07, w / 2 + .03, 0, 0, 18); return;
      case 'painel': c('#8a5230', 'madeira'); m.tp('lata').caixa('#2b3550', x - .05, b.y1 + .1, z, w - .1, .25, d - .2, 0, 0, .3); for (let i = 0; i < 10; i++) m.tp('liso').cil(['#ff4d5e', '#3ddc6b', '#ffd23f'][i % 3], x - .2 + (i % 2) * .2, b.y1 + .24, b.z0 + .4 + i * .34, .05, .05, .05); m.tp('madeira').add(new THREE.TorusGeometry(.5, .05, 8, 26).rotateY(Math.PI / 2), '#6b3f22', b.x0 - .25, 4.5, 0); for (let i = 0; i < 4; i++) m.caixa('#6b3f22', b.x0 - .25, 4.5, 0, .05, 1.3, .06, 0, i * .785); return;
      case 'guincho': case 'molinete': m.tp('lata').caixa(COR.ferro, x, b.y0 + .12, z, w, .24, d); m.cil('#e0b13c', x, b.y0 + h * .56, z, h * .42, d * .74, h * .42, Math.PI / 2, 0, 20); for (let i = 0; i < 7; i++) m.add(new THREE.TorusGeometry(h * .44, .05, 6, 22), '#8f6a3f', x, b.y0 + h * .56, z - d * .3 + i * d * .1); for (const s of [-1, 1]) m.caixa('#c8452f', x, y, z + s * d * .43, w * .6, h, .12); return;
      case 'bugue': case 'furgao': return;
      case 'trio': m.tp('lata').caixa('#6a3fb0', x, 1.45, z, w, 1.7, d); m.caixa('#ffc52e', x, 2.42, z, w + .1, .18, d + .1); m.caixa('#e8487a', x, .72, z, w + .04, .24, d + .04); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const q = b.x0 + .75 + i * 1.22; m.tp('lata').caixa('#26211f', q, 1.55, z + s * d / 2, 1.05, 1.2, .1); m.cil('#4a4552', q, 1.38, z + s * (d / 2 + .05), .36, .08, .36, Math.PI / 2, 0, 20); m.cil('#c9c4d2', q, 1.38, z + s * (d / 2 + .09), .13, .06, .13, Math.PI / 2); m.cil('#4a4552', q, 1.92, z + s * (d / 2 + .05), .15, .08, .15, Math.PI / 2); } for (const q of [b.x0 + .9, b.x1 - .9]) { m.tp('pano').cil('#26211f', q, .42, z + s * (d / 2 - .1), .42, .28, .42, Math.PI / 2, 0, 18); m.tp('lata').cil('#e9e4da', q, .42, z + s * (d / 2 + .05), .2, .04, .2, Math.PI / 2); } } return;
      case 'trioCabine': m.tp('lata').caixa('#ffc52e', x, 1.15, z, w, 1.5, d); m.tp('vidro').caixa('#22343f', b.x1 + .01, 1.5, z, .04, .6, d - .3); for (const s of [-1, 1]) { m.tp('vidro').caixa('#22343f', x + .2, 1.5, z + s * d / 2, .8, .55, .04); m.tp('pano').cil('#26211f', x, .42, z + s * (d / 2 - .08), .42, .28, .42, Math.PI / 2, 0, 18); m.tp('liso').bola('#fff6d0', b.x1 + .03, .85, z + s * .8, .07, .15, .15, 2); } m.tp('lata').caixa('#e9e4da', b.x1 + .06, .5, z, .12, .2, d); return;
      case 'som': c('#26211f'); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { m.tp('lata').cil('#6a6472', x + s * w / 2, 3.25, b.z0 + .42 + i * .78, .32, .07, .32, 0, Math.PI / 2, 20); m.cil('#ffc52e', x + s * (w / 2 + .03), 3.25, b.z0 + .42 + i * .78, .1, .06, .1, 0, Math.PI / 2); } return;
      default: c('#c9b48a');
    }
  }
  grade(m, b) { /* poste a cada 1,5 m e três cabos */
    m.tp('lata'); let ax = (b.x0 + b.x1) / 2, bx = ax, az = (b.z0 + b.z1) / 2, bz = az; if (b.x0 >= 18 && b.y0 === 0 && b.x1 - b.x0 === 1) { const s = Math.sign(az); ax = b.x0; bx = b.x1; az = s * meia(ax) - s * .06; bz = s * meia(bx) - s * .06; } else if (b.x1 - b.x0 > b.z1 - b.z0) { ax = b.x0 + .05; bx = b.x1 - .05; } else { az = b.z0 + .05; bz = b.z1 - .05; }
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.5)), ry = -Math.atan2(bz - az, bx - ax); for (let i = 0; i <= n; i++) m.cil('#fff6e6', ax + (bx - ax) * i / n, b.y0 + .52, az + (bz - az) * i / n, .04, 1.05, .04); for (const [y, r] of [[.36, .035], [.68, .035], [1.03, .07]]) m.caixa(y > 1 ? COR.casco : '#e9e4da', (ax + bx) / 2, b.y0 + y, (az + bz) / 2, L, r, r, ry);
  }
  bote(q, i) { const c = ['#f07d1f', '#e8e2d2', '#1d7f86', '#e8e2d2', '#f07d1f'][i]; q.tp('lata'); q.bola(c, 0, -1.78, 0, 2.3, .56, .95, 2); q.caixa(c, 0, -1.72, 0, 3.6, .26, 1.86); q.tp('madeira').caixa('#a8743f', 0, -1.58, 0, 4.2, .07, 1.5); q.tp('lata').caixa('#fff1da', 0, -1.62, .93, 3.8, .14, .1); q.caixa('#fff1da', 0, -1.62, -.93, 3.8, .14, .1); for (const s of [-1.7, 1.7]) { q.cil('#8a949c', s, -.8, .5, .025, 1.65, .025, .32); q.cil('#8a949c', s, -.8, -.5, .025, 1.65, .025, -.32); } }
  enfeites(m) {
    /* turcos dos botes */
    for (const b of this.m.L) if (b.t === 'bote') for (const s of [-1.7, 1.7]) { const x = (b.x0 + b.x1) / 2 + s; m.tp('lata').tubo('#fff6e6', [[x, 0, 9.78], [x, 3, 9.78], [x, 4.5, 9.3], [x, 4.75, 7.55]], .09, 8); }
    /* chaminé, mastro e antena */
    m.tp('lata').cil('#c8452f', -3, 4.9, -9.1, .62, 3.4, .55, 0, 0, 24); m.cil('#fff1da', -3, 5.7, -9.1, .63, .5, .63, 0, 0, 24); m.cil('#26211f', -3, 6.6, -9.1, .6, .3, .58, 0, 0, 24);
    m.cil('#fff6e6', 17, 8.6, 0, .13, 4.8, .07); m.caixa('#fff6e6', 17, 9.2, 0, .1, .1, 3.4); m.caixa('#c8452f', 17, 7.4, 0, .3, .18, 1.9); m.bola('#ff4d5e', 17, 11.1, 0, .13, .13, .13, 2); m.cil('#d8d2c2', 15.4, 6.5, 2, .5, .7, .5, 0, 0, 20);
    m.cil('#fff6e6', -26.6, 5.8, 0, .1, 5.3, .07);
    /* boias salva-vidas */
    const boia = (x, y, z, r) => { m.tp('pano'); for (let i = 0; i < 8; i++) m.add(new THREE.TorusGeometry(.32, .09, 8, 7, Math.PI / 4), i % 2 ? '#fff6e6' : '#e8432f', x, y, z, 0, r, i * Math.PI / 4); };
    boia(-7.4, 1.65, -3.86, 0); boia(6.4, 1.65, -3.86, 0); boia(-8, 1.2, 6.24, 0); boia(6, 1.2, 6.24, 0); boia(12.86, 1.7, 0, Math.PI / 2); boia(14.25, 4.4, .0 - 3, Math.PI / 2);
    /* bandeirinhas de carnaval entre a torre, o trio e a popa */
    const cores = ['#e8487a', '#ffc52e', '#1d9e8f', '#6a3fb0', '#f07d1f', '#4bb4ff'], fio = (a, b, c) => { const p = i => [a[0] + (b[0] - a[0]) * i, a[1] + (b[1] - a[1]) * i - Math.sin(i * Math.PI) * c, a[2] + (b[2] - a[2]) * i], n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / .62); m.tp('pano').tubo('#fff1da', [0, .25, .5, .75, 1].map(p), .015, 4); for (let i = 1; i < n; i++) { const [x, y, z] = p(i / n); m.add(BAND, cores[i % 6], x, y - .02, z, 0, -Math.atan2(b[2] - a[2], b[0] - a[0]), 0, 1, 1, 1, 0); m.add(BAND, cores[i % 6], x, y - .02, z, 0, Math.PI - Math.atan2(b[2] - a[2], b[0] - a[0]), 0, 1, 1, 1, 0); } };
    fio([17, 10.4, 0], [-26.6, 7.8, 0], 2.6); fio([17, 9.2, 1.7], [-18.1, 5.9, 5.9], 2); fio([14.2, 6.1, -3], [-12, 5.2, -4], 1.1);
    m.tp('lata').cil('#fff6e6', -18.1, 4.6, 5.95, .05, 2.8, .05); m.cil('#fff6e6', -12, 4.2, -4, .05, 2.2, .05);
    /* âncora e cordas na proa */
    m.tp('lata').cil('#39424c', 27.4, .5, -1.4, .09, 1.6, .09, 1.2, 0); for (let i = 0; i < 5; i++) m.tp('pano').add(new THREE.TorusGeometry(.5 - i * .02, .055, 7, 26), '#c4a27c', 27.3, .06 + i * .09, .2 - 1.9 + 3, Math.PI / 2);
    for (const [x, z] of [[-26, 9.2], [-26, -9.2], [21, -8.2], [21, 8.4]]) { m.tp('lata'); for (const s of [-.3, .3]) m.cil('#39424c', x + s, .25, z, .13, .5, .16); }
    /* luminárias: brilham à noite */
    const g = []; for (const [x, y, z] of [[-9, 2.92, -7], [4, 2.92, -6], [-4, 2.92, -5.2], [16.5, 2.92, 2.6], [16.5, 2.92, -3], [17, 5.92, 0], [-22.5, 2.92, -.8], [-22.5, 2.42, 2.7], [-9.1, 2.6, -3.82], [-.1, 2.6, -3.82], [8, 2.6, -3.82], [12.82, 2.6, -2.5], [12.82, 2.6, 2.1]]) { this.luzes.push([x, y, z]); g.push(new THREE.BoxGeometry(y > 2.8 || y < 2.5 ? .8 : .2, .1, .2).translate(x, y, z)); }
    this.matLuz = new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffd58a', emissiveIntensity: .7 }); for (const q of g) this.g.add(new THREE.Mesh(q, this.matLuz));
  }
  placas() { const p = (t, f, c, w, h, x, y, z, r, W = 1024, H = 160, tam = 110) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: letreiro(t, f, c, W, H, tam), roughness: .7 })); q.position.set(x, y, z); q.rotation.y = r; this.g.add(q); };
    p('CONVÉS ZERO', '#1d7f86', '#fff1da', 4.6, .7, -7.4, 2.62, -3.88, 0); p('LANCHONETE DA MARÉ', '#e06a3a', '#fff1da', 3.6, .5, 4.2, 2.62, -3.88, 0, 1024, 142, 92); p('MÁQUINAS', '#8a4a2f', '#ffc52e', 1.8, .4, 12.88, 2.62, -.2, -Math.PI / 2, 720, 160, 120); p('PISO MOLHADO', '#ffc52e', '#231632', 1.7, .42, -1, 1.15, 6.23, 0, 720, 178, 110); p('MAR ABERTO', '#c8452f', '#fff1da', 1.6, .4, -8.2, 1.7, 5.97, Math.PI, 640, 160, 104); p('VEM PRO CONVÉS', '#e8487a', '#fff1da', 3.4, .32, 6, .74, 2.83, 0, 1024, 98, 74);
    for (const s of [-1, 1]) p('CONVÉS ZERO', '#f3ead6', '#c8452f', 9, 1.1, -14, -.85, s * 10.06, s > 0 ? 0 : Math.PI, 1024, 125, 104); }
  /* queimado: preto, torto e baixo, até chegar outro */
  queima(b, sim) { const o = this.carros.get(b); if (!o) return; o.material = this.mats[+sim]; o.rotation.z = sim ? .05 : 0; o.position.y = sim ? -.09 : 0; }
  anima(dt, t) {
    const R = this.m.rampa, a = R.baixa ? 1 : 0; this.vR += (a - this.vR) * Math.min(1, dt * 3.2); const inc = Math.atan2(ANDAR, RAMPA.pe - RAMPA.x); this.rampa.rotation.z = -inc * this.vR + (Math.PI / 2) * (1 - this.vR);
    for (const f of this.folhas) { const a = f.b.off ? 1 : 0; if (!f.novo && Math.abs(a - f.v) < .002) continue; f.novo = false; f.v += (a - f.v) * Math.min(1, dt * 9); if (f.b.abre === 'porta') f.o.rotation.y = f.r + 1.72 * f.v; else { f.o.position.y = f.y + f.h * .93 * f.v; f.o.scale.y = 1 - .88 * f.v; } }
    const av = R.baixa && R.t < RAMPA.aviso || Math.abs(a - this.vR) > .03; this.giro.material.emissiveIntensity = av ? 1 + Math.sin(t * 16) * 1.6 + 1.2 : .15;
    this.m.soltos.forEach((s, i) => { this.barris[i].position.set((s.x0 + s.x1) / 2, 0, s.z); this.barris[i].rotation.y = s.z * 1.3; const [rol] = this.m.balanco(); this.barris[i].rotation.x = -rol * .8; });
    const [rol, arf] = this.m.balanco(); this.botes.forEach((b, i) => { b.rotation.x = rol * .9 + Math.sin(t * 1.1 + i) * .012; b.rotation.z = arf; });
  }
  fim() { this.g.traverse(o => { o.geometry?.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); this.g.removeFromParent(); }
}
const BAND = (() => { const s = new THREE.Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.lineTo(.17, -.4); s.lineTo(0, -.28); s.lineTo(-.17, -.4); s.closePath(); return new THREE.ShapeGeometry(s); })();

const roda = (m, x, z, r) => { const s = Math.sign(z); m.tp('pano').cil('#26211f', x, r, z, r, .26, r, Math.PI / 2, 0, 18); m.tp('lata').cil('#fff1da', x, r, z + s * .12, r * .5, .05, r * .5, Math.PI / 2, 0, 8); m.cil('#ffc52e', x, r, z + s * .15, r * .18, .05, r * .18, Math.PI / 2); };
/* bugue de praia, quadradinho, com gaiola e prancha em cima */
function bugue(m, o) {
  m.tp('lata'); m.caixa(o.cor, 0, .62, 0, 3.7, .34, 1.3); m.caixa(o.cor, -1.4, .88, 0, 1, .24, 1.2, 0, 0, .1); m.caixa(o.cor, 1.45, .9, 0, .9, .28, 1.24); m.caixa('#26303a', 0, .4, 0, 3.9, .14, 1);
  for (const x of [-1.3, 1.3]) for (const z of [-.7, .7]) { roda(m, x, z, .42); m.tp('lata').caixa('#26303a', x, .9, z, .95, .07, .3); }
  for (const x of [.0, .55]) for (const z of [-.32, .32]) { m.tp('pano').caixa('#8a4fd0', x + .1, .86, z, .4, .14, .5); m.caixa('#8a4fd0', x + .32, 1.06, z, .1, .4, .5); }
  m.tp('lata'); for (const z of [-.52, .52]) m.tubo('#fff1da', [[-.85, .8, z], [-.6, 1.35, z], [.1, 1.5, z], [.8, 1.45, z], [1, .85, z]], .04, 7); for (const x of [-.5, .75]) m.caixa('#fff1da', x, 1.46, 0, .06, .06, 1.06);
  m.tp('liso').bola('#4bb4ff', .15, 1.57, 0, 1.35, .05, .27, 2); m.caixa('#fff1da', .15, 1.61, 0, 2.1, .02, .05); for (const z of [-.4, .4]) m.caixa('#fff6d0', -1.93, .72, z, .07, .16, .26); m.caixa('#e8432f', 1.93, .8, 0, .05, .1, 1);
}
/* furgão de frutas: caixa alta, listras tortas e uma melancia no teto */
function furgao(m, o) {
  m.tp('lata'); m.caixa(o.cor, .55, 1.22, 0, 3.1, 1.6, 1.8); m.caixa(o.cor, -1.5, .82, 0, 1.2, .8, 1.76); m.caixa('#fff1da', -1.2, 1.5, 0, .75, .6, 1.7, 0, 0, -.12); m.caixa('#26303a', 0, .4, 0, 4.2, .16, 1.6); m.caixa('#fff1da', .55, 2.05, 0, 3.2, .1, 1.86);
  m.tp('vidro').caixa('#22343f', -1.6, 1.52, 0, .05, .48, 1.5, 0, 0, -.12); m.tp('lata'); for (const s of [-1, 1]) { m.tp('vidro').caixa('#22343f', -1.2, 1.5, s * .86, .5, .4, .04); m.tp('lata'); for (let i = 0; i < 4; i++) m.caixa(['#fff1da', '#ffc52e'][i % 2], -.45 + i * .68, 1.22, s * .905, .2, 1.45, .03, 0, 0, .28); m.tp('madeira').caixa('#a8743f', .6, 1.02, s * .9, 1.5, .07, .07); for (const x of [-1.4, 1.4]) roda(m, x, s * .78, .4); m.tp('liso').caixa('#fff6d0', -2.12, .85, s * .6, .05, .2, .28); m.caixa('#e8432f', 2.12, .8, s * .7, .05, .3, .14); }
  m.tp('pano'); m.bola('#2f8f4a', .6, 2.1, 0, .5, .2, .34, 2); m.tp('lata').caixa('#26303a', -2.14, .5, 0, .1, .18, 1.7); m.caixa('#26303a', 2.12, .5, 0, .1, .18, 1.7);
}
