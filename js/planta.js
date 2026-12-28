/* PLANTA: o ferryboat inteiro em caixas. Aqui só tem conta, nada de desenho: serve para o navegador, os testes e um futuro servidor.
   Medidas em metros. x vai da popa (-30) até a proa (30). z vai de bombordo (-10) até estibordo (10). y = 0 é o convés dos carros.
   caixa: x0..x1, y0..y1, z0..z1 e o tipo, que diz ao desenho o que ela é.
     grade  = barra gente, mas o tiro e a vista passam       vidro = igual, só que é janela
     rampa  = degrau da rampa que sobe e desce               porta = chapa que aparece quando a rampa está em pé */
export const ANDAR = 3.2, RAIO = .34, CEL = .5;
export const RAMPA = { x: -18, pe: -11.5, z0: -1.6, z1: 1.6, baixa: 16, alta: 10, aviso: 3 };
/* meia largura do casco em cada x: a proa vai fechando */
export const meia = x => x <= 18 ? 10 : 10 - 7.2 * ((x - 18) / 12) ** 1.7;
export const molhado = (x, y, z) => y < 1 && z > 6.2 && x < 20; // corredor escorregadio

export function planta() {
  const L = [];
  const c = (t, x0, x1, y0, y1, z0, z1, op) => { const b = { t, x0, x1, y0, y1, z0, z1, ...op }; L.push(b); return b; };
  /* tiros: pedaços que param a bala, quando a caixa de andar é maior que o desenho */
  const grade = (x0, x1, y, z0, z1) => c('grade', x0, x1, y, y + 1.05, z0, z1, { grade: true });
  /* parede no sentido do x ou do z, com vãos: [começo, fim, 'porta' ou 'janela'] */
  const parede = (eixo, a, b, fixo, y, h, vaos = [], t = 'parede') => {
    const f = [fixo - .1, fixo + .1], p = (i, j, y0, y1, tipo = t, op) => { if (j - i > .01) eixo === 'x' ? c(tipo, i, j, y0, y1, ...f, op) : c(tipo, ...f, y0, y1, i, j, op); };
    let k = a;
    for (const [i, j, q] of vaos) { p(k, i, y, y + h); if (q === 'janela') { p(i, j, y, y + 1); p(i, j, y + 1, y + 2.35, 'vidro', { vidro: true, abre: 'janela', eixo }); p(i, j, y + 2.35, y + h); } else { p(i, j, y + 2.2, y + h); const d = p(i, j, y, y + 2.18, 'folha', { abre: 'porta', eixo, off: (L.length * 7) % 3 > 0 }); } k = j; }
    p(k, b, y, y + h);
  };
  const escada = (x0, x1, z0, z1, op, t = 'degrau') => { const n = 11, w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w, y1 = ANDAR * (i + 1) / n; c(t, Math.min(a, b), Math.max(a, b), Math.max(0, y1 - .34), y1, z0, z1, t === 'degrau' ? { ...op, tiros: [[Math.min(a, b), Math.max(a, b), y1 - .1, y1, z0, z1]] } : op); } };

  /* ---- casco e amurada */
  c('conves', -30, 18, -.5, 0, -10, 10);
  for (let x = 18; x < 30; x++) { const m = meia(x + .5); c('conves', x, x + 1, -.5, 0, -m, m); for (const s of [-1, 1]) { const a = meia(x + 1) - .12, b = Math.max(a + .12, meia(x)); s > 0 ? grade(x, x + 1, 0, a, b) : grade(x, x + 1, 0, -b, -a); } }
  grade(29.9, 30, 0, -2.8, 2.8);
  grade(-30, 18, 0, -10, -9.88);
  for (const [a, b] of [[-30, -8.4], [-6, 3.6], [6, 18]]) grade(a, b, 0, 9.88, 10); // dois buracos na amurada: cuidado com o mar
  grade(-30, -29.88, 0, -10, -2); grade(-30, -29.88, 0, 2, 10);

  /* ---- salão de passageiros, a bombordo */
  parede('x', -12, 10, -4, 0, 3, [[-10, -8.3, 'porta'], [-6.4, -3.4, 'janela'], [-1, .7, 'porta'], [2.4, 5.6, 'janela'], [7.2, 8.9, 'porta']]);
  parede('x', -12, 10, -9.8, 0, 3, [[-10.5, -7.5, 'janela'], [-6, -3, 'janela'], [0, 3, 'janela'], [4.6, 7.6, 'janela']]);
  parede('z', -9.7, -4.1, -12, 0, 3, [[-8, -6.2, 'porta']]); parede('z', -9.7, -4.1, 10, 0, 3, [[-7.8, -6, 'porta']]);
  parede('z', -9.7, -4.1, -2, 0, 3, [[-8.9, -7.1, 'porta']], 'divisoria');
  c('teto', -12.2, 10.2, 3, ANDAR, -10, -3.7);
  c('balcao', 2.2, 6.6, 0, 1.1, -7.4, -6.7); c('balcao', 6, 6.6, 0, 1.1, -9.7, -7.4); c('geladeira', 2.4, 3.3, 0, 2, -9.6, -8.9);
  for (const x of [-9.4, -6.6, -4]) c('poltronas', x, x + .7, 0, 1.05, -7.6, -5.2);
  c('caixaAr', -9, -7, ANDAR, 4.5, -8.4, -7); c('claraboia', -4.4, -1.4, ANDAR, 4, -7.8, -6.2); c('caixaAr', 1.6, 3, ANDAR, 4.6, -6.4, -5); c('caixaAgua', 5.4, 7.4, ANDAR, 4.9, -9, -7);
  grade(-12.2, 10.2, ANDAR, -10, -9.9);

  /* ---- torre do comando, perto da proa */
  parede('z', -4.4, 4.4, 13, 0, 3, [[-3.4, -1.7, 'porta'], [1.2, 3, 'porta']], 'maquinas'); parede('z', -4.4, 4.4, 20, 0, 3, [[-1, .8, 'porta']], 'maquinas');
  parede('x', 13.1, 19.9, -4.4, 0, 3, [[15.6, 17.4, 'porta']], 'maquinas'); parede('x', 13.1, 19.9, 4.4, 0, 3, [], 'maquinas');
  c('motor', 15.4, 18, 0, 1.7, -1.3, 1.3); c('tambores', 13.4, 14.3, 0, 1.2, 3.2, 4.1);
  c('piso2', 12.5, 20.5, 3, ANDAR, -4.6, 4.6); c('piso2', 12.5, 14, 3, ANDAR, 4.6, 8.6);
  parede('z', -3.2, 3.2, 14.4, ANDAR, 2.8, [[-2.6, -1, 'porta'], [-.4, 2.6, 'janela']], 'cabine'); parede('z', -3.2, 3.2, 19.6, ANDAR, 2.8, [[-2.6, 2.6, 'janela']], 'cabine');
  parede('x', 14.5, 19.5, -3.3, ANDAR, 2.8, [[15.2, 18.8, 'janela']], 'cabine'); parede('x', 14.5, 19.5, 3.3, ANDAR, 2.8, [[15, 16.6, 'porta'], [17.2, 19, 'janela']], 'cabine');
  c('teto', 14, 20, 6, 6.2, -3.7, 3.7); c('painel', 18.6, 19.4, ANDAR, 4.25, -2, 2);
  escada(20.05, 14, 4.7, 6.1);
  grade(12.5, 12.6, ANDAR, -4.5, 6.9); grade(14, 20.5, ANDAR, -4.6, -4.5); grade(20.4, 20.5, ANDAR, -4.6, 4.6); grade(14.6, 20.4, ANDAR, 4.5, 4.6); grade(12.5, 14, ANDAR, 8.5, 8.6);

  /* ---- plataforma da popa, com contêineres embaixo */
  c('piso2', -27, -18, 3, ANDAR, -6, 6); c('piso2', -25.8, -24.2, 3, ANDAR, -7.5, -6);
  for (const x of [-26.7, -18.3]) for (const z of [-5.7, 5.7]) c('pilar', x - .15, x + .15, 0, 3, z - .15, z + .15);
  escada(-17.6, -24.2, -7.5, -6.1);
  c('conteiner', -26, -20.4, 0, 2.6, -4.6, -2.2, { cor: '#d9553f' });
  c('conteiner', -25.6, -19.6, 0, 2.6, 1.4, 1.55, { cor: '#2f9e8f' }); c('conteiner', -25.6, -19.6, 0, 2.6, 3.85, 4, { cor: '#2f9e8f' }); c('conteiner', -25.6, -19.6, 2.5, 2.65, 1.4, 4, { cor: '#2f9e8f' });
  c('caixote', -23, -21.9, 0, 1.1, -.6, .5); c('caixote', -28.8, -27.7, 0, 1.1, 5, 6.1); c('caixote', -28.7, -27.6, 0, 1.1, -5.4, -4.3); c('caixote', -28.8, -27.7, 1.1, 2.2, 5.05, 6.05);
  c('guincho', -23.6, -22, ANDAR, 4.5, -1, 1); c('caixote', -20.2, -19.1, ANDAR, 4.3, 3.2, 4.3); c('caixote', -20, -18.9, ANDAR, 4.3, -4, -2.9);
  grade(-27, -26.9, ANDAR, -6, 6); grade(-27, -18.9, ANDAR, 5.9, 6); grade(-24.2, -18.1, ANDAR, -6.05, -5.95); grade(-25.8, -24.2, ANDAR, -7.5, -7.4); grade(-25.8, -25.7, ANDAR, -7.4, -6);
  grade(-18.1, -18, ANDAR, 1.7, 6); grade(-18.1, -18, ANDAR, -4.4, -1.7);
  /* rampa de embarque: sobe e desce sozinha */
  escada(RAMPA.pe, RAMPA.x, RAMPA.z0, RAMPA.z1, { rampa: true }, 'rampa'); c('porta', -18.12, -17.9, ANDAR, 5.4, RAMPA.z0, RAMPA.z1, { porta: true, off: true });
  /* passarelas de cima */
  c('passarela', -18, -12.2, 3.02, ANDAR, -6, -4.5); grade(-18, -12.2, ANDAR, -4.56, -4.5); grade(-18, -12.2, ANDAR, -6, -5.94);
  c('passarela', 10.2, 14, 3.02, ANDAR, -6, -4.6); grade(10.2, 14, ANDAR, -6, -5.94); grade(10.2, 12.5, ANDAR, -4.66, -4.6); grade(13.94, 14, ANDAR, -6, -4.6);

  /* ---- corredor de estibordo: anteparas e botes pendurados */
  for (const [a, b] of [[-10, -6], [-3.4, 1.2], [3.6, 8.2]]) c('antepara', a, b, 0, 2.2, 6, 6.2);
  for (const x of [-17.2, -11.1, -5, 1.1, 7.2]) c('bote', x, x + 4.6, 2.35, 3.05, 6.6, 8.5, { mexe: true });
  c('caixote', -13, -11.9, 0, 1.1, 8, 9.1); c('balsa', -2, -.6, 0, 1.1, 8.6, 9.7); c('caixote', 8.8, 9.9, 0, 1.1, 7.4, 8.5); c('balsa', 14.6, 16, 0, 1.1, 8, 9.1);

  /* ---- convés dos carros */
  const bugue = (x, z, cor, vira) => { const s = vira ? -1 : 1, q = (a, b) => [Math.min(x + a * s, x + b * s), Math.max(x + a * s, x + b * s)], k = c('bugue', x - 2, x + 2, 0, 1.05, z - .82, z + .82, { cor, vira, x, z, carro: true, hp: 240, tiros: [[x - 1.9, x + 1.9, .28, .8, z - .66, z + .66], [...q(-1.9, -.85), .3, .97, z - .6, z + .6], [...q(1, 1.9), .3, 1.03, z - .62, z + .62], [...q(.2, .5), .7, 1.25, z - .56, z + .56]] }); c('nada', x - .8, x + 1, 1.05, 1.66, z - .55, z + .55, { tiros: [], dono: k }); };
  const furgao = (x, z, cor, vira) => { const t = [[-2.1, 2.1, .32, 1.22, -.9, .9], [-1, 2.1, .4, 2.1, -.9, .9], [-1.62, -.8, 1.2, 1.8, -.85, .85]].map(([a, b, y0, y1, c0, c1]) => vira ? [x + c0, x + c1, y0, y1, z - b, z - a] : [x + a, x + b, y0, y1, z + c0, z + c1]), o = { cor, vira, x, z, carro: true, hp: 320, tiros: t }; return vira ? c('furgao', x - .92, x + .92, 0, 2.13, z - 2.15, z + 2.15, o) : c('furgao', x - 2.15, x + 2.15, 0, 2.13, z - .92, z + .92, o); };
  bugue(-7.2, -1.9, '#f2c230'); furgao(-7.4, 3.6, '#4b8fc9'); bugue(-1.2, 4, '#e8e2d2', true); bugue(-.4, -1.7, '#6abf69', true); furgao(11.2, -1.6, '#e8788a', true);
  c('trio', 3.4, 8.6, 0, 2.5, .2, 2.8); c('trioCabine', 8.6, 10.2, 0, 2, .4, 2.6); c('som', 3.5, 4.3, 2.5, 4, .3, 2.7); c('caixote', 5.4, 6.5, 0, 1.2, 2.9, 4); c('caixote', 2.1, 3.2, 0, 1.1, 1.2, 2.3); c('caixote', 4.6, 5.7, 0, 1.1, -2.6, -1.5);

  /* ---- proa e popa abertas */
  c('molinete', 23.4, 25.2, 0, 1.2, -.9, .9); c('caixote', 21.6, 22.7, 0, 1.1, -5.4, -4.3); c('caixote', 21.8, 22.9, 0, 1.1, 3.4, 4.5); c('caixote', 15.2, 16.3, 0, 1.1, -7.8, -6.7); c('tambores', 11.2, 12.1, 0, 1.2, -9.2, -8.3); c('caixote', 26, 26.9, 0, .9, 1, 1.9); c('caixote', -15.6, -14.5, 0, 1.1, 3, 4.1); c('caixote', -16.4, -15.3, 0, 1.1, -3.6, -2.5);

  /* barris soltos: escorregam quando o navio balança */
  const soltos = [[-10.4, -3, 5.4], [1.4, -3.3, 5.6], [12, 3.4, 9.2], [21, -7, 7]].map(([x, a, b]) => { const s = c('barril', x - .42, x + .42, 0, 1, -.42, .42, { solto: true, min: a, max: b, vz: 0, z: 0 }); s.z = (a + b) / 2; s.z0 = s.z - .42; s.z1 = s.z + .42; return s; });
  return { L, soltos };
}
/* onde se volta para o jogo: [x, andar, z] */
export const NASCE = [[-28.5, 0, 0], [-28, 0, 8], [-28, 0, -8], [-17, 0, 8.4], [-14.5, 0, -8.6], [-11, 0, 8.4], [-10.6, 0, -8.6], [-3.2, 0, -5], [8, 0, -9], [11.6, 0, 8.8], [19, 0, 8], [28, 0, 0], [22, 0, -7], [22.4, 0, 6.6], [18.8, 0, -3.4], [-25.8, 1, 5], [17, 1, 0], [9, 1, -5], [-10.6, 1, -5]];
export const LUGARES = [[-9, 0, .4], [2, 0, -.6], [0, 0, 2.2], [11.4, 0, 4], [-4.2, 0, -6.4], [4.2, 0, -5.4], [-1.6, 0, 7.4], [6, 0, 7.4], [-13.2, 0, 3], [-22, 0, -1.4], [-22, 0, 2.7], [14.4, 0, 0], [25.4, 0, -2.4], [-21, 1, 0], [-15, 1, -5.2], [-5.6, 1, -5], [4.4, 1, -5], [17, 1, 0], [13.3, 1, 0], [13.2, 1, 7], [-17, 0, 7.4], [22, 0, 0], [16.4, 0, -6], [-28.4, 0, 0]];

/* MUNDO: onde piso? bate em quê? o que o tiro acerta? qual o caminho? */
export class Mundo {
  constructor() { const p = planta(); this.L = p.L; this.soltos = p.soltos; this.t = 0; this.rampa = { baixa: true, t: RAMPA.baixa }; this.grade(); this.nos(); }
  /* quadras de 3 m, para olhar só as caixas de perto */
  grade() { this.q = Array.from({ length: 24 * 9 }, () => []); for (const b of this.L) { if (b.solto) continue; for (let j = this.qz(b.z0 - .6); j <= this.qz(b.z1 + .6); j++) for (let i = this.qx(b.x0 - .6); i <= this.qx(b.x1 + .6); i++) this.q[j * 24 + i].push(b); } }
  qx(x) { return Math.max(0, Math.min(23, Math.floor((x + 36) / 3))); }
  qz(z) { return Math.max(0, Math.min(8, Math.floor((z + 13.5) / 3))); }
  viz(x, z) { return this.q[this.qz(z) * 24 + this.qx(x)]; }
  /* inclinação do navio agora, em radianos: lado e frente */
  balanco(t = this.t) { return [Math.sin(t * .6) * .075 + Math.sin(t * .27 + 1) * .055, Math.sin(t * .43 + 2) * .035]; }
  passo(dt, gente = []) {
    this.t += dt; const r = this.rampa, antes = r.t; r.t -= dt; let ev = null;
    if (r.baixa && antes > RAMPA.aviso && r.t <= RAMPA.aviso) ev = 'aviso';
    if (r.t <= 0) { r.baixa = !r.baixa; r.t = r.baixa ? RAMPA.baixa : RAMPA.alta; for (const b of this.L) if (b.rampa) b.off = !r.baixa; else if (b.porta) b.off = r.baixa; ev = r.baixa ? 'desce' : 'sobe'; }
    const [rol] = this.balanco();
    for (const s of this.soltos) { if (s.muro) continue; s.vz += (Math.sin(rol) * 20 - s.vz * .9) * dt; s.z += s.vz * dt; if (s.z < s.min + .42) { s.z = s.min + .42; s.vz *= -.25; } if (s.z > s.max - .42) { s.z = s.max - .42; s.vz *= -.25; }
      for (const b of this.viz((s.x0 + s.x1) / 2, s.z)) if (!b.off && b.y0 < .9 && b.y1 > .1 && b.x0 < s.x1 && b.x1 > s.x0 && b.z0 < s.z + .42 && b.z1 > s.z - .42) { s.z = s.z < (b.z0 + b.z1) / 2 ? b.z0 - .421 : b.z1 + .421; s.vz *= -.25; }
      s.z0 = s.z - .42; s.z1 = s.z + .42; }
    return ev;
  }
  piso(x, z, y, degrau = .45, r = .16) {
    let m = -99; const ve = b => { if (!b.off && b.y1 <= y + degrau && b.y1 > m && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) m = b.y1; };
    for (const b of this.viz(x, z)) if (!b.grade || b.y1 < y + .1) ve(b); for (const b of this.soltos) ve(b); return m;
  }
  /* o que tem em cima da cabeça */
  teto(x, z, y) { let m = 99; for (const b of this.viz(x, z)) if (!b.off && b.y0 >= y - .05 && b.y0 < m && x > b.x0 - .2 && x < b.x1 + .2 && z > b.z0 - .2 && z < b.z1 + .2) m = b.y0; return m; }
  /* tira p das paredes. Devolve a mais baixa em que bateu, para subir na beirada */
  empurra(p, alt = 1.6, degrau = .45, r = RAIO) {
    let bateu = null;
    for (let v = 0; v < 2; v++) { const faz = b => { if (b.off || b.y1 <= p.y + degrau || b.y0 >= p.y + alt) return; const qx = Math.max(b.x0, Math.min(b.x1, p.x)), qz = Math.max(b.z0, Math.min(b.z1, p.z)), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz); if (d >= r) return;
      if (!bateu || b.y1 < bateu.y1) bateu = { y1: b.y1, x: qx, z: qz };
      if (d > 1e-5) { p.x = qx + dx / d * r; p.z = qz + dz / d * r; } else { const l = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], m = Math.min(...l), i = l.indexOf(m); if (i === 0) p.x = b.x0 - r; else if (i === 1) p.x = b.x1 + r; else if (i === 2) p.z = b.z0 - r; else p.z = b.z1 + r; } };
      for (const b of this.viz(p.x, p.z)) faz(b); for (const b of this.soltos) faz(b); }
    return bateu;
  }
  /* de 0 a 1: até onde vai a reta. n = a face em que bateu */
  raio(ax, ay, az, bx, by, bz, n) {
    let menor = 1; const vx = bx - ax, vy = by - ay, vz = bz - az, ix = 1 / (vx || 1e-9), iy = 1 / (vy || 1e-9), iz = 1 / (vz || 1e-9);
    for (const o of this.L) { if (o.off || o.grade || o.vidro) continue; for (const q of o.tiros || [o]) { const b = q === o ? o : { x0: q[0], x1: q[1], y0: q[2], y1: q[3], z0: q[4], z1: q[5] };
      let a = (b.x0 - ax) * ix, c = (b.x1 - ax) * ix, e = 0; if (a > c) [a, c] = [c, a]; let t0 = a, t1 = c;
      a = (b.y0 - ay) * iy; c = (b.y1 - ay) * iy; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; e = 1; } if (c < t1) t1 = c; if (t0 > t1) continue;
      a = (b.z0 - az) * iz; c = (b.z1 - az) * iz; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; e = 2; } if (c < t1) t1 = c;
      if (t0 > t1 || t1 < 0 || t0 >= menor || t0 < 0) continue; menor = t0; if (n) { n[0] = n[1] = n[2] = 0; n[e] = -Math.sign([vx, vy, vz][e]); n.b = o; } } }
    return menor;
  }
  ve(a, b) { return this.raio(a.x, a.y, a.z, b.x, b.y, b.z) >= 1; }

  /* porta ou janela ao alcance de quem olha para r */
  abrivel(x, y, z, r, alc = 1.9) { let m = null, md = alc; for (const b of this.viz(x, z)) { if (!b.abre || Math.abs(b.y0 - y) > 1.7) continue; const bx = (b.x0 + b.x1) / 2, bz = (b.z0 + b.z1) / 2, qx = Math.max(b.x0, Math.min(b.x1, x)) - x, qz = Math.max(b.z0, Math.min(b.z1, z)) - z, d = Math.hypot(qx, qz); if (d < md && (d < .7 || ((bx - x) * Math.sin(r) + (bz - z) * Math.cos(r)) / Math.hypot(bx - x, bz - z) > .2)) { md = d; m = b; } } return m; }
  /* parede que alguém cria no meio do jogo */
  poeMuro(b) { b.muro = b.solto = true; this.L.push(b); this.soltos.push(b); } tiraMuro(b) { this.L.splice(this.L.indexOf(b), 1); this.soltos.splice(this.soltos.indexOf(b), 1); }
  /* ---- caminhos: uma malha de pontos por andar */
  nos() {
    const N = this.N = [], C = this.C = new Map(), NX = 120, NZ = 40; this.NX = NX;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = -30 + (i + .5) * CEL, z = -10 + (j + .5) * CEL, l = [], hs = new Map();
      for (const b of this.viz(x, z)) if (!b.grade && !b.vidro && !b.porta && !b.folha && b.t !== 'folha' && b.t !== 'nada' && !b.mexe && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) hs.set(b.y1, !!b.rampa);
      for (const [y, rampa] of hs) { if (y > 6) continue; let ok = true; for (const b of this.viz(x, z)) { if (b.porta || b.t === 'folha' || b.rampa && rampa || b.y1 <= y + .46 || b.y0 >= y + 1.7) continue; const dx = x - Math.max(b.x0, Math.min(b.x1, x)), dz = z - Math.max(b.z0, Math.min(b.z1, z)); if (dx * dx + dz * dz < .37 ** 2) { ok = false; break; } } if (ok) { l.push(N.length); N.push({ x, y, z, rampa, v: [], i, j }); } }
      C.set(j * NX + i, l); }
    for (const [k, n] of N.entries()) for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { if (!di && !dj || n.i + di < 0 || n.i + di >= NX) continue; for (const m of C.get((n.j + dj) * NX + n.i + di) || []) { const o = N[m], dy = o.y - n.y, reto = di && dj ? .7071 : .5;
      if (dy > 1.25 || dy < -3.4 || di && dj && Math.abs(dy) > .46) continue;
      if (di && dj && (!this.perto(n.x + di * CEL, n.z, n.y) || !this.perto(n.x, n.z + dj * CEL, n.y))) continue;
      const pula = dy > .46; if (pula && this.teto(n.x, n.z, n.y + .5) < o.y + 1.65) continue; if (dy < -.46 && this.teto(o.x, o.z, o.y + .5) < n.y + 1.6) continue;
      n.v.push([m, reto + (pula ? 2.5 : dy < -.46 ? .8 : 0), pula]); } }
    /* só vale o que se alcança a partir da proa */
    const vis = new Set(), f = [this.no(28, 0, 0)]; vis.add(f[0]); while (f.length) for (const [m] of N[f.pop()].v) if (!vis.has(m)) { vis.add(m); f.push(m); } this.ok = vis;
  }
  perto(x, z, y) { return (this.C.get(Math.floor((z + 10) / CEL) * this.NX + Math.floor((x + 30) / CEL)) || []).some(m => Math.abs(this.N[m].y - y) < .47); }
  no(x, y, z) { const i0 = Math.floor((x + 30) / CEL), j0 = Math.floor((z + 10) / CEL); let m = -1, md = 1e9; for (let r = 0; r < 7 && (m < 0 || r < 2); r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || i >= this.NX) continue; for (const k of this.C.get(j * this.NX + i) || []) { if (this.ok && !this.ok.has(k)) continue; const n = this.N[k], d = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y) * 3; if (d < md) { md = d; m = k; } } } return m; }
  caminho(a, b) {
    const N = this.N, ini = this.no(a.x, a.y, a.z), fim = this.no(b.x, b.y, b.z); if (ini < 0 || fim < 0) return [];
    if (!this.G) { this.G = new Float32Array(N.length); this.P = new Int32Array(N.length); } const G = this.G.fill(1e9), P = this.P, F = N[fim], h = k => Math.hypot(N[k].x - F.x, N[k].z - F.z), H = [[h(ini), ini]]; G[ini] = 0; P[ini] = -1; let voltas = 0;
    while (H.length && voltas++ < 9000) { const [f, k] = H[0], u = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= u[0]) break; H[i] = H[c]; i = c; } H[i] = u; }
      if (k === fim) break; if (f > G[k] + h(k) + 1e-3) continue;
      for (const [m, custo] of N[k].v) { if (N[m].rampa && !this.rampa.baixa) continue; const g = G[k] + custo; if (g < G[m] - 1e-4) { G[m] = g; P[m] = k; let i = H.length; const e = [g + h(m), m]; H.push(e); while (i) { const p = i - 1 >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; } } }
    if (G[fim] > 1e8) return []; const l = []; for (let k = fim; k >= 0; k = P[k]) l.push(k); l.reverse();
    /* corta as curvas à toa */
    const s = []; let k = 0; while (k < l.length - 1) { let n = Math.min(l.length - 1, k + 16); while (n > k + 1 && !this.reta(N[l[k]], N[l[n]])) n--; const o = N[l[n]], q = N[l[n - 1]]; s.push({ x: o.x, y: o.y, z: o.z, pula: o.y - q.y > .46 }); k = n; } return s;
  }
  reta(a, b) { if (Math.abs(a.y - b.y) > .05) return false; const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .22); for (let i = 1; i < n; i++) if (!this.plano(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, a.y)) return false; return true; }
  plano(x, z, y) { return (this.C.get(Math.floor((z + 10) / CEL) * this.NX + Math.floor((x + 30) / CEL)) || []).some(m => Math.abs(this.N[m].y - y) < .06); }
}
/* o que dá para pegar: [tipo, x, andar, z, arma] */
export const PEGA = [['bandeide', -4.6, 0, -8.8], ['bandeide', 16.6, 0, 3.4], ['bandeide', -22.4, 1, 3], ['bandeide', 0, 0, 8.6], ['municao', 8.6, 0, -5], ['municao', -20.6, 0, 2.7], ['municao', 26.6, 0, -.6], ['municao', 17, 1, 1.4], ['municao', -9.8, 0, 1], ['granada', -11, 0, -5], ['granada', 13.2, 1, 7.6], ['granada', -28.4, 0, 3], ['granada', 4.8, 1, -4.6], ['arma', 4, 0, -8.6, 'maresia'], ['arma', -21, 1, -4.6, 'farol'], ['arma', 22.6, 0, 0, 'sardinha'], ['arma', 9.2, 0, 6.9, 'trovao']];
