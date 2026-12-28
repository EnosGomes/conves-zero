/* o tiro acerta o que se vê? Compara as medidas do corpo com as bolas de acerto */
import { Partida } from '../js/regras.js';
const J = new Partida({ semente: 5 }), a = J.entra({ bot: false }), b = J.entra({ eq: 1, bot: false }); const D = 1 / 60;
const testa = (nome, st, pts) => { Object.assign(a, { x: -8, y: 0, z: 1, r: Math.PI / 2, inv: 0 }); Object.assign(b, { x: -3, y: 0, z: 1, r: st.r ?? -Math.PI / 2, inv: 0, caido: 0, baixo: false, altura: 1.42, ...st }); let ok = 0; const er = []; for (const [n, dy, dz, dx = 0] of pts) { const o = { x: -8, y: 1.42, z: 1 }, t = { x: -3 + dx, y: dy, z: 1 + dz }, L = Math.hypot(t.x - o.x, t.y - o.y, t.z - o.z), h = J.toca(b, o, (t.x - o.x) / L, (t.y - o.y) / L, (t.z - o.z) / L, 99); if (h) ok++; else er.push(n); } console.log(nome, ok + '/' + pts.length, er.length ? 'erra: ' + er.join(', ') : ''); };
testa('em pé', {}, [['testa', 1.5, 0], ['lado da cabeça', 1.33, .24], ['peito', .9, 0], ['ombro', .92, .24], ['quadril', .58, .12], ['joelho', .3, .1], ['canela', .12, .1]]);
testa('agachado', { baixo: true, altura: .92 }, [['testa', 1.1, 0], ['lado', .95, .24], ['peito', .6, 0], ['joelho', .3, .15]]);
testa('caído', { caido: 9, altura: .42 }, [['cabeça', .36, 0, .7], ['barriga', .3, .1], ['pernas', .2, .1, -.3]]);
