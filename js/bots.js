/* BOTS: só apertam os mesmos botões de uma pessoa. A dificuldade muda reação, erro e escolha, nunca vida nem dano. */
import { ANDAR, LUGARES } from './planta.js';
const { sin, cos, hypot, atan2, min, max, abs } = Math, giro = (a, b) => atan2(sin(b - a), cos(b - a));
export const NIVEIS = {
  facil:   { nome: 'Fácil',   reage: .95, erro: 3.4, vel: .78, pensa: .42, olho: 17, vira: 3.4, rajada: .22, folga: 1.15, pausa: .4, granada: .012, truques: .25 },
  medio:   { nome: 'Médio',   reage: .42, erro: 1.7,  vel: .95, pensa: .24, olho: 28, vira: 6.2, rajada: .45, folga: .4,  pausa: .1,  granada: .08 },
  dificil: { nome: 'Difícil', reage: .33, erro: 1.48, vel: .98,   pensa: .19, olho: 34, vira: 7.5, rajada: .55, folga: .32, pausa: .04, granada: .12 }
};
export const novaCabeca = rnd => ({ t: rnd() * .3, alvo: null, viu: 0, demora: 1, some: 0, ex: 0, ey: 0, qx: 0, qy: 0, te: 0, lado: rnd() < .5 ? -1 : 1, jeito: .85 + rnd() * .3, rota: [], tr: 0, vai: null, raj: 0, desc: 0, tp: 1, px: 0, pz: 0, solta: 0, ouviu: null, parado: 0, pula: 0 });
/* parceiro de gente contra time só de bots joga no Médio */
const nivelDe = (e, J) => { const g = q => J.gente.some(o => !o.bot && o.eq === q); return J.modo === 'equipes' && g(e.eq) && !g(1 - e.eq) ? NIVEIS.medio : NIVEIS[e.nivel || J.nivel] || NIVEIS.medio; };
/* distância de que cada arma gosta */
const GOSTA = { 'Rifle': 11, 'Submetralhadora': 6, 'Escopeta': 3, 'Precisão': 19, 'Pistola': 7, 'Metralhadora': 12, 'Rajada': 13, 'Revólver': 8 };

export function pensa(e, J, dt) {
  const n = nivelDe(e, J), b = e.ia, i = e.inp, r = J.rnd, W = J.A(e), o = J.olho(e); e.vel = n.vel;
  for (const k in i) i[k] = k === 'mx' || k === 'mz' ? 0 : false;
  if (e.caido > 0 || e.tombo > 0) return; if (e.tonto > 0) { b.viu = 0; b.desc = .3; } /* cego pelo clarão: gira sem saber para onde */
  if (e.cego > .3) { b.alvo = null; b.viu = 0; i.mx = sin(J.t * 3 + e.id); i.mz = cos(J.t * 3 + e.id); i.agacha = true; return; }
  /* ---- olhar em volta, algumas vezes por segundo */
  if ((b.t -= dt) <= 0) {
    b.t = n.pensa * (.7 + r() * .6); let m = null, md = 1e9;
    for (const q of J.gente) { if (q === e || q.morto > 0 || !J.rivais(e, q)) continue; const d = hypot(q.x - e.x, q.y - e.y, q.z - e.z); if (d > n.olho || q.sumido > 0 && d > 3) continue; const f = abs(giro(e.r, atan2(q.x - e.x, q.z - e.z))); if (f > 1.15 && d > 2.5 && q !== b.alvo) continue; const no = d * (q === b.alvo ? .7 : 1) * (q.caido > 0 ? 3.5 : 1); if (no < md && (J.ve(o, J.olho(q)) || J.ve(o, { x: q.x, y: q.y + .6, z: q.z }))) { md = no; m = q; } }
    if (m) { if (m !== b.alvo) { b.alvo = m; b.viu = 0; b.demora = .8 + r() * .5; } b.some = 0; b.ouviu = { x: m.x, y: m.y, z: m.z, t: J.t }; } else if (b.alvo) { b.some += b.t; if (b.some > .5) b.alvo = null; }
    if (r() < .14) b.lado = -b.lado; if (!m && b.parado <= 0 && r() < n.pausa * .15) b.parado = .4 + r() * .8;
    /* ouve tiro por perto */
    if (!m) for (const q of J.gente) if (q !== e && J.rivais(e, q) && q.tirou > J.t - .5 && hypot(q.x - e.x, q.z - e.z) < 15 && r() < .5) b.ouviu = { x: q.x, y: q.y, z: q.z, t: J.t };
  }
  if (b.alvo?.morto > 0) b.alvo = null;
  /* o erro passeia devagar em volta do alvo */
  if ((b.te -= dt) <= 0) { b.te = .25 + r() * .35; const a = r() * 6.283, q = Math.sqrt(r()); b.qx = cos(a) * q; b.qy = sin(a) * q; } const s = min(1, dt * 5); b.ex += (b.qx - b.ex) * s; b.ey += (b.qy - b.ey) * s; b.parado -= dt;
  const q = b.alvo; let fr = e.r, fp = 0, quer = null;
  if (q) {
    b.viu += dt; const d = hypot(q.x - e.x, q.z - e.z), corre = hypot(q.vx, q.vz), er = n.erro * (.2 + d * .045) * (corre < 1 ? .6 : 1) * max(.55, 1.25 - b.viu * .3), la = atan2(q.x - e.x, q.z - e.z);
    if (e.itens > 0 && ja0(b, n) && r() < dt * (n.truques ?? 1) * (e.item === 'faca' ? d < 9 && fora0(e, q) ? .55 : 0 : e.item === 'vitamina' ? 1.2 : e.item === 'mina' ? d < 12 ? .25 : 0 : .5)) i.item = true; if (J.poderes && e.cdP <= 0 && r() < dt * .4 * (n.truques ?? 1)) i.poder = true;
    const tx = q.x + b.ex * er * cos(la), tz = q.z - b.ex * er * sin(la), ty = q.y + (q.caido > 0 ? .25 : q.baixo ? .5 : .86) + b.ey * er * .55; fr = atan2(tx - e.x, tz - e.z); fp = atan2(ty - o.y, d);
    const ja = b.viu > n.reage * b.demora && b.some < .1, fora = abs(giro(e.r, fr)); i.mira = d > 7 && W.tipo !== 'Escopeta' && b.viu > .15 || !!W.luneta && d > 3;
    if (ja && fora < .09 + .3 / (d + 1) && !(W.luneta && e.mira < .95)) { if (b.desc > 0) b.desc -= dt; else { i.tiro = W.auto ? true : J.t * 1000 % 260 < 130; b.raj += dt; if (b.raj > n.rajada * (d < 6 ? 2 : 1)) { b.raj = 0; b.desc = n.folga * (.6 + r() * .8); } } }
    if (d < 2 && ja && (b.tapa > 0 || r() < dt * 1.6 * (n.truques ?? 1))) { if (!(b.tapa > 0)) b.tapa = .15 + r() * .7; b.tapa -= dt; i.tapa = b.tapa > 0; if (i.tapa) i.tiro = false; } else b.tapa = 0; if (ja && d > 6 && d < 16 && e.granadas && r() < n.granada * dt * 3) i.granada = true;
    if (e.pente[e.slot] === 0 && e.slot === 0 && d < 9) i.troca = !e.ant.troca;
    /* anda de lado e procura a distância de que a arma gosta */
    const g = GOSTA[W.tipo], x = (q.x - e.x) / (d || 1), z = (q.z - e.z) / (d || 1), av = d > g * 1.35 ? 1 : d < g * .55 ? -.7 : 0; if (av > 0) quer = q; else { let mx = x * av - z * b.lado * .8, mz = z * av + x * b.lado * .8; if (!J.m.plano(e.x + mx * .9, e.z + mz * .9, e.y) && e.chao) { b.lado = -b.lado; mx = mz = 0; } i.mx = mx; i.mz = mz; }
    /* machucado ou recarregando: corre para trás de alguma coisa e espera passar */
    if ((e.hp < 48 || e.rec > .6 && d > 5) && !(b.foge > J.t) && !(b.naoFoge > J.t)) { b.naoFoge = J.t + 2.5; const a = esconderijo(e, q, J); if (a) { b.toca = a; b.foge = J.t + 3.2; b.tr = 0; } }
    if (n.erro < 1.5 && b.viu > .2 && r() < dt * .5) i.pulo = true;
  } else {
    b.raj = 0; if (e.slot === 1 && e.pente[0] + e.reserva[0] > 0) i.troca = !e.ant.troca; else if (e.pente[0] < W.pente * .5) i.recarga = !e.ant.recarga;
    if (e.premios.length && r() < dt) i.premio = true;
    if (b.ouviu && J.t - b.ouviu.t < 5) quer = b.ouviu; else { if (!b.vai || hypot(b.vai.x - e.x, b.vai.z - e.z) < 1.6 || b.cansou < J.t) { let m = null, mn = -1e9; for (let k = 0; k < 4; k++) { const [x, a, z] = LUGARES[r() * LUGARES.length | 0], l = { x, y: a * ANDAR, z }; let no = r() * 14 - hypot(x - e.x, z - e.z) * .25; for (const u of J.gente) if (u !== e && u.eq === e.eq && u.ia?.vai && hypot(u.ia.vai.x - x, u.ia.vai.z - z) < 6) no -= 8; if (J.radar[e.eq]) for (const u of J.gente) if (J.rivais(u, e) && !(u.morto > 0)) no += 10 / (1 + hypot(u.x - x, u.z - z)); if (no > mn) { mn = no; m = l; } } b.vai = m; b.cansou = J.t + 12 + r() * 6; } quer = b.vai; }
  }
  /* escondido: abaixa e espera a vida voltar */
  if (b.foge > J.t && b.toca) { quer = b.toca; if (hypot(b.toca.x - e.x, b.toca.z - e.z) < .6) { quer = null; i.mx = i.mz = 0; i.agacha = true; if (e.pente[e.slot] < W.pente * .6 && !q) i.recarga = !e.ant.recarga; } if (e.hp > 85 && !e.rec) b.foge = 0; }
  /* amigo ferido por perto: vai lá e põe o bandeide */
  else if (!q && e.bandeides > 0) { let m = null, md = 16; for (const u of J.gente) if (u !== e && u.eq === e.eq && u.caido > 0 && !(u.vai && u.vai !== e && !(u.vai.morto > 0) && u.vaiT > J.t)) { const d = hypot(u.x - e.x, u.z - e.z) + abs(u.y - e.y) * 2; if (d < md) { md = d; m = u; } } if (m) { m.vai = e; m.vaiT = J.t + 1; quer = m; i.corre = true; if (md < 1.5) { quer = null; i.mx = i.mz = 0; i.usa = true; i.agacha = true; fr = atan2(m.x - e.x, m.z - e.z); fp = -.6; } } }
  /* ---- seguir o caminho */
  if (quer && !(b.parado > 0)) {
    if ((b.tr -= dt) <= 0 || b.fim && hypot(b.fim.x - quer.x, b.fim.z - quer.z) + abs(b.fim.y - quer.y) > 3 && b.tr < .8) { b.rota = J.m.caminho(e, quer); b.fim = { x: quer.x, y: quer.y, z: quer.z }; b.tr = q ? .7 + r() * .5 : 1.6 + r(); }
    while (b.rota.length && hypot(b.rota[0].x - e.x, b.rota[0].z - e.z) < .42 && abs(b.rota[0].y - e.y) < .8) b.rota.shift();
    const g = b.rota[0]; if (g) { let dx = g.x - e.x, dz = g.z - e.z; const d = hypot(dx, dz) || 1; dx /= d; dz /= d; if (g.pula && d < 1.25 && g.y > e.y + .4 && e.chao) i.pulo = !e.ant.pulo; if (b.solta > 0) { b.solta -= dt; [dx, dz] = [-dz * b.lado, dx * b.lado]; } i.mx = dx; i.mz = dz; if (!q) { fr = atan2(dx, dz) + sin(J.t * 1.3 + e.id) * .25; const h = b.rota[min(1, b.rota.length - 1)]; fp = max(-.4, min(.4, (h.y - e.y) * .12)); i.corre = b.rota.length > 1 || d > 3; } }
  }
  if (!q && b.ouviu && J.t - b.ouviu.t < 1.2) fr = atan2(b.ouviu.x - e.x, b.ouviu.z - e.z);
  /* vira a cabeça com velocidade de gente */
  const v = n.vira * dt; e.r += max(-v, min(v, giro(e.r, fr) * min(1, dt * 12))); e.p += max(-v, min(v, (fp - e.p) * min(1, dt * 12)));
  /* preso: pula, troca de lado e refaz o caminho */
  if ((b.tp -= dt) <= 0) { if (hypot(i.mx, i.mz) > .5 && hypot(e.x - b.px, e.z - b.pz) < .35) { i.pulo = true; b.lado = -b.lado; b.solta = .4; b.tr = 0; b.preso = (b.preso || 0) + 1; if (b.preso > 3) { b.vai = b.ouviu = null; b.preso = 0; } } else b.preso = 0; b.px = e.x; b.pz = e.z; b.tp = .8; }
}
const ja0 = (b, n) => b.viu > n.reage * b.demora;
/* o canto mais perto que o rival não enxerga */
function esconderijo(e, q, J) { const o = J.olho(q); let m = null, mn = 11; for (let k = 0; k < 26; k++) { const a = J.rnd() * 6.283, d = 1.2 + J.rnd() * 7, n = J.m.no(e.x + sin(a) * d, e.y, e.z + cos(a) * d); if (n < 0) continue; const p = J.m.N[n]; if (abs(p.y - e.y) > .5 || p.rampa) continue; const c = hypot(p.x - e.x, p.z - e.z) + 4 / (1 + hypot(p.x - q.x, p.z - q.z)); if (c < mn && !J.m.ve(o, { x: p.x, y: p.y + .7, z: p.z })) { mn = c; m = p; } } return m; }
const fora0 = (e, q) => abs(giro(e.r, atan2(q.x - e.x, q.z - e.z))) < .1;
