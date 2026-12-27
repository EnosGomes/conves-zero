/* REGRAS: andar, atirar, granada, prêmios, voltar para o jogo e contar pontos. Não desenha nem toca som: avisa pelo ev.
   Pessoa e bot passam pelo mesmo caminho: os dois só preenchem inp. */
import { Mundo, NASCE, ANDAR, RAIO, molhado } from './planta.js';
import { pensa, novaCabeca } from './bots.js';
const { sin, cos, hypot, atan2, min, max, abs, PI, exp } = Math;
/* ================= AJUSTES FÁCEIS =================
   dano por acerto (vida 100), cad: segundos entre tiros, pente, recarga em segundos,
   erro: abertura do tiro sem mirar / mirando, coice: quanto a mira sobe, perto/longe: metros em que o dano começa a cair e chega no mínimo,
   um: recarrega um cartucho por vez, sai: depois do tiro a arma sai da mira,
   zoom: campo de visão mirando, sobe: tempo para levar a arma ao olho, anda: velocidade */
export const ARMAS = {
  faisca: { nome: 'Faísca', tipo: 'Rifle', txt: 'Rajada firme. Boa em qualquer distância.', auto: true, dano: 27, minimo: 19, cad: .105, pente: 30, recarga: 2, erro: .042, mira: .005, coice: .0105, perto: 16, longe: 32, zoom: 46, sobe: .2, anda: .95, cabeca: 1.4 },
  vespa: { nome: 'Vespa', tipo: 'Submetralhadora', txt: 'Rapidinha e leve. Rainha dos corredores.', auto: true, dano: 21, minimo: 12, cad: .068, pente: 32, recarga: 1.7, erro: .032, mira: .009, coice: .0068, perto: 8, longe: 18, zoom: 54, sobe: .14, anda: 1.06, cabeca: 1.3 },
  trovao: { nome: 'Trovão', tipo: 'Escopeta', txt: 'De perto, um estouro resolve.', dano: 17, minimo: 3, cad: .82, pente: 6, recarga: .55, um: true, balas: 8, erro: .068, mira: .05, coice: .045, perto: 4.5, longe: 12, zoom: 58, sobe: .18, anda: 1, cabeca: 1.1 },
  farol: { nome: 'Farol', tipo: 'Precisão', txt: 'Luneta e um tiro forte. Sem mirar, erra muito.', dano: 96, minimo: 90, cad: 1.2, pente: 5, recarga: 2.7, erro: .11, mira: 0, coice: .012, sai: true, perto: 60, longe: 90, zoom: 19, sobe: .32, anda: .9, cabeca: 2, luneta: true },
  pipoca: { nome: 'Pipoca', tipo: 'Pistola', txt: 'Reserva de todo mundo.', dano: 31, minimo: 18, cad: .15, pente: 12, recarga: 1.25, erro: .026, mira: .006, coice: .015, perto: 9, longe: 20, zoom: 56, sobe: .12, anda: 1.08, cabeca: 1.5 }
};
export const PRINCIPAIS = ['faisca', 'vespa', 'trovao', 'farol'];
export const PREMIOS = { gaivota: { nome: 'Gaivota espiã', em: 3, txt: 'Mostra os rivais no mapa por 15 segundos.' }, torreta: { nome: 'Torreta', em: 5, txt: 'Fica no chão e atira sozinha.' }, rojao: { nome: 'Chuva de rojão', em: 7, txt: 'Rojões caem em quem estiver no aberto.' } };
export const MODOS = { equipes: { nome: 'Equipes', alvo: 60, txt: 'Maré contra Brasa, 4 contra 4. Quem chegar a 60 vence.' }, cada: { nome: 'Cada um por si', alvo: 20, txt: '8 no navio e ninguém é amigo. Quem chegar a 20 vence.' } };
export const VIDA = 100, VOLTA = 3, VOLTA_GENTE = 4.3 /* cabe o replay; dá para pular */, PENTES = 5 /* pentes de reserva */, GRANADA = { pavio: 2.2, r: 5, dano: 125, tem: 2 }, OLHO = 1.42, OLHO_BAIXO = .92, G = 17;
const ANDA = 4.9, CORRE = 7.1, PULO = 6.5, ESCORREGA = 9.4;
export const giro = (a, b) => atan2(sin(b - a), cos(b - a));
export const sorteio = (s = 1) => () => { s = s + 0x6D2B79F5 | 0; let a = Math.imul(s ^ s >>> 15, 1 | s); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; };
export const novaEntrada = () => ({ mx: 0, mz: 0, tiro: false, mira: false, pulo: false, agacha: false, corre: false, recarga: false, troca: false, granada: false, premio: false, golpe: false, zoa: false });

export class Partida {
  constructor({ modo = 'equipes', nivel = 'medio', minutos = 6, semente = Date.now() & 0xffffff, ev = {} } = {}) { this.m = new Mundo(); this.modo = modo; this.nivel = nivel; this.resta = minutos * 60; this.alvo = MODOS[modo].alvo; this.rnd = sorteio(semente); this.ev = ev; this.gente = []; this.granadas = []; this.torretas = []; this.rojoes = []; this.pontos = [0, 0]; this.t = 0; this.fim = null; this.radar = {}; this.n = [0, 0, 0]; this.marca = 0; }
  entra(o) {
    const e = { id: this.gente.length, eq: 0, nome: '', bot: true, arma: 'faisca', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, p: 0, inp: novaEntrada(), ant: novaEntrada(), elim: 0, mortes: 0, assist: 0, pts: 0, seq: 0, melhor: 0, premios: [], seqE: 0, morto: 0, ...o };
    if (this.modo === 'cada') e.eq = e.id; this.gente.push(e); this.nasce(e); return e;
  }
  rivais(a, b) { return a.eq !== b.eq; }
  nasce(e) {
    /* volta longe dos rivais e fora da vista deles */
    let m = null, mn = -1e9; for (const [x, a, z] of NASCE) { const y = a * ANDAR; let n = this.rnd() * 5; for (const o of this.gente) { if (o === e || o.morto > 0) continue; const d = hypot(o.x - x, o.z - z) + abs(o.y - y); if (this.rivais(o, e)) { n -= 160 / (d + 2); if (d < 26 && this.m.ve({ x: o.x, y: o.y + 1.4, z: o.z }, { x, y: y + 1.2, z })) n -= 40; } else if (d < 14) n += 5; if (d < 1.2) n -= 200; } if (n > mn) { mn = n; m = [x, y, z]; } }
    Object.assign(e, { x: m[0], y: m[1], z: m[2], vx: 0, vy: 0, vz: 0, r: atan2(-m[0], -m[2] * .4), p: 0, hp: VIDA, chao: true, morto: 0, mira: 0, desl: 0, baixo: false, altura: OLHO, cd: .25, rec: 0, trocando: 0, golpe: 0, coiceP: 0, dor: 9, inv: 1.4, granadas: GRANADA.tem, slot: 0, armas: [e.arma, 'pipoca'], pente: [ARMAS[e.arma].pente, ARMAS.pipoca.pente], reserva: [ARMAS[e.arma].pente * PENTES, ARMAS.pipoca.pente * PENTES], recT: 1, fora: 0, feriu: new Map(), zoa: 0, raiva: 0, raivaDe: null, noAr: 0, seq: 0 });
    if (e.bot) e.ia = novaCabeca(this.rnd); this.ev.nasce?.(e);
  }
  A(e) { return ARMAS[e.armas[e.slot]]; }
  olho(e) { return { x: e.x, y: e.y + e.altura, z: e.z }; }
  passo(dt) {
    if (this.fim) return; this.t += dt; this.resta -= dt; const s = this.m.passo(dt); if (s) this.ev.rampa?.(s);
    /* a ordem se inverte a cada passo: ninguém leva vantagem por estar primeiro na lista */
    this.vira = !this.vira; for (const e of this.vira ? this.gente : [...this.gente].reverse()) { if (e.bot && !(e.morto > 0)) pensa(e, this, dt); this.anda(e, dt); if (this.fim) return; }
    this.voa(dt); this.vigia(dt); this.cai(dt); for (const k in this.radar) if ((this.radar[k] -= dt) <= 0) delete this.radar[k];
    if (this.resta <= 0) this.acaba();
  }
  acaba() { if (this.fim) return; const l = this.ranking(); this.fim = this.modo === 'cada' ? { quem: l[0], empate: l[0].elim === l[1]?.elim } : { eq: this.pontos[0] >= this.pontos[1] ? 0 : 1, empate: this.pontos[0] === this.pontos[1] }; this.ev.fim?.(this.fim); }
  ranking() { return [...this.gente].sort((a, b) => b.elim - a.elim || b.pts - a.pts || a.mortes - b.mortes); }

  anda(e, dt) {
    const i = e.inp, a = e.ant, M = this.m, aperta = k => i[k] && !a[k]; e.dor += dt; e.raiva = max(0, e.raiva - dt);
    if (e.morto > 0) { if ((e.morto -= dt) <= 0) this.nasce(e); Object.assign(a, i); return; }
    const W = this.A(e); e.inv = max(0, e.inv - dt); if (e.dor > 4) e.hp = min(VIDA, e.hp + 45 * dt);
    /* zoar: parado e sem mais nada na mão */
    if (i.zoa && e.chao && !i.tiro && !i.mira) { if (!e.zoa) this.provoca(e); e.zoa += dt; } else e.zoa = 0;
    /* mirar, correr, agachar, escorregar */
    const l = hypot(i.mx, i.mz), k = l > 1 ? 1 / l : 1, mx = i.mx * k, mz = i.mz * k, fr = mx * sin(e.r) + mz * cos(e.r), quer = i.mira && !e.rec && !e.trocando && !e.golpe && !e.zoa && !(e.fora > 0); e.fora -= dt;
    e.mira = max(0, min(1, e.mira + (quer ? dt : e.fora > 0 ? -dt * 3 : -dt) / W.sobe)); e.correndo = !!(i.corre && fr > .5 && e.mira < .2 && !i.tiro && !e.baixo && !e.rec);
    if (aperta('agacha') && e.chao && hypot(e.vx, e.vz) > 5.6 && e.desl <= -.5) { e.desl = .62; const v = hypot(e.vx, e.vz); e.vx *= ESCORREGA / v; e.vz *= ESCORREGA / v; this.ev.escorrega?.(e); } e.desl -= dt;
    const quieto = e.baixo && M.teto(e.x, e.z, e.y + .9) < e.y + 1.6; e.baixo = !!(i.agacha || e.desl > 0 || quieto); const alvo = e.baixo ? OLHO_BAIXO : OLHO; e.altura += (alvo - e.altura) * min(1, dt * 12);
    let v = (e.correndo ? CORRE : ANDA) * W.anda * (e.baixo ? .52 : 1) * (1 - e.mira * .42) * (e.zoa ? .3 : 1); if (e.bot) v *= e.vel || 1; const liso = molhado(e.x, e.y, e.z);
    const q = 1 - exp(-dt * (e.desl > 0 ? .9 : e.chao ? liso ? 3.4 : 13 : 3.2)); if (e.desl > 0) { e.vx -= e.vx * q; e.vz -= e.vz * q; } else { e.vx += (mx * v - e.vx) * q; e.vz += (mz * v - e.vz) * q; }
    if (aperta('pulo')) e.querP = .13; e.querP = (e.querP || 0) - dt; if (e.querP > 0 && (e.chao || e.noAr < .09) && e.vy <= .1) { e.vy = PULO; e.chao = false; e.noAr = 1; e.querP = 0; e.desl = min(e.desl, 0); this.ev.pulo?.(e); }
    e.x += e.vx * dt; e.z += e.vz * dt; const alt = e.baixo ? 1.1 : 1.6, b = M.empurra(e, alt, e.chao ? .45 : .12);
    /* sobe na beirada que está na altura do peito */
    if (b && !e.chao && e.vy < 3.5 && l > .3) { const h = b.y1 - e.y; if (h > .12 && h < .95 && (b.x - e.x) * mx + (b.z - e.z) * mz > .05 && M.teto(b.x + mx * .3, b.z + mz * .3, b.y1 + .1) > b.y1 + 1.5) e.vy = max(e.vy, Math.sqrt(2 * G * (h + .12))); }
    const p = M.piso(e.x, e.z, e.y, e.chao ? .45 : .12);
    if (e.chao && e.y - p < .36) { e.y += (p - e.y) * min(1, dt * 20); e.vy = 0; e.noAr = 0; }
    else { e.chao = false; e.noAr += dt; e.vy -= G * dt; if (e.vy > 0 && e.y + alt + .1 + e.vy * dt > M.teto(e.x, e.z, e.y + .9)) e.vy = 0; e.y += e.vy * dt; if (e.y <= p && e.vy <= 0) { if (e.vy < -4) this.ev.cai?.(e, -e.vy); if (e.vy < -11.5) this.fere(e, (-e.vy - 11) * 16, null, {}); e.y = p; e.vy = 0; e.chao = true; e.noAr = 0; } }
    if (e.morto > 0) return; if (e.y < -2.2) { this.ev.mar?.(e); return this.elimina(e, null, { mar: true }); }
    const an = hypot(e.vx, e.vz); if (e.chao && an > 1 && e.desl <= 0 && (e.passo = (e.passo || 0) + an * dt) > 2) { e.passo = 0; this.ev.passo?.(e); }
    /* arma */
    e.cd = max(-dt, e.cd - dt); e.golpe = max(0, e.golpe - dt); e.coiceP *= exp(-dt * 7);
    if (e.trocando > 0) { if ((e.trocando -= dt) <= 0) e.trocando = 0; } else if (aperta('troca')) { e.slot = 1 - e.slot; e.trocando = .42; e.rec = 0; e.mira = 0; this.ev.troca?.(e); }
    /* recarga: o pente de uma vez, ou um cartucho por vez (e aí o tiro interrompe). Vazia, recarrega sozinha */
    const s = e.slot, V = e.reserva; if (e.rec > 0 && W.um && e.pente[s] > 0 && aperta('tiro')) e.rec = 0;
    if (e.rec > 0) { if ((e.rec -= dt) <= 0) { const n = min(W.um ? 1 : W.pente, W.pente - e.pente[s], V[s]); e.rec = 0; e.pente[s] += n; V[s] -= n; if (W.um) { this.ev.cartucho?.(e); if (e.pente[s] < W.pente && V[s] > 0) e.rec = e.recT = W.recarga; else e.cd = max(e.cd, .25); } } }
    else if (!e.trocando && !e.golpe && e.pente[s] < W.pente && V[s] > 0 && (aperta('recarga') || e.pente[s] === 0 && e.cd <= 0)) { e.rec = e.recT = W.recarga; this.ev.recarga?.(e, W); }
    if (aperta('golpe') && !e.golpe && !e.zoa) { e.golpe = .5; e.rec = 0; this.coronhada(e); }
    if (aperta('granada') && e.granadas > 0 && !e.golpe) { e.granadas--; e.golpe = .35; this.joga(e); }
    if (aperta('premio') && e.premios.length) this.usaPremio(e, e.premios.shift());
    if (aperta('tiro')) e.quer = .12; e.quer = (e.quer || 0) - dt;
    if ((W.auto ? i.tiro : e.quer > 0) && e.cd <= 0 && !e.rec && !e.trocando && !e.golpe && !e.zoa && e.pente[e.slot] > 0) { e.cd += W.cad; e.quer = 0; this.atira(e, W); }
    Object.assign(a, i);
  }
  direcao(r, p) { return [sin(r) * cos(p), sin(p), cos(r) * cos(p)]; }
  abre(e, W) { return (W.erro + (W.mira - W.erro) * e.mira) * (e.chao ? e.baixo ? .75 : 1 + min(1, hypot(e.vx, e.vz) / 8) * .5 * (1 - e.mira * .7) : 1.9); }
  atira(e, W) {
    e.pente[e.slot]--; e.inv = 0; const o = this.olho(e), er = this.abre(e, W), l = []; e.tirou = this.t;
    for (let n = W.balas || 1; n--;) { const a = this.rnd() * 6.283, q = Math.sqrt(this.rnd()) * er, [dx, dy, dz] = this.direcao(e.r + cos(a) * q, e.p + sin(a) * q); l.push(this.bala(e, o, dx, dy, dz, W)); }
    /* o coice sobe a mira de verdade; o bot segura quase tudo */
    const c = W.coice * (e.baixo ? .75 : 1) * (e.bot ? .3 : 1); e.p = min(1.45, e.p + c); e.r += (this.rnd() - .5) * c * .8; e.coiceP = min(1, e.coiceP + .45); if (W.sai) e.fora = W.cad * .8; this.ev.tiro?.(e, l, W);
  }
  /* a bala de energia chega na hora: acha a parede e depois quem está antes dela */
  bala(e, o, dx, dy, dz, W, alc = 80) {
    const k = this.m.raio(o.x, o.y, o.z, o.x + dx * alc, o.y + dy * alc, o.z + dz * alc, this.n) * alc; let d = k, quem = null, cab = false;
    for (const q of this.gente) { if (q === e || q.morto > 0 || !this.rivais(e, q)) continue; const h = this.toca(q, o, dx, dy, dz, d); if (h) { d = h[0]; quem = q; cab = h[1]; } }
    for (const t of this.torretas) if (t.dono.eq !== e.eq) { const h = this.esfera(o, dx, dy, dz, t.x, t.y + .6, t.z, .5); if (h > 0 && h < d) { d = h; quem = t; cab = false; } }
    const fim = { x: o.x + dx * d, y: o.y + dy * d, z: o.z + dz * d, n: quem || k >= alc ? null : [...this.n], quem };
    if (quem) { const q = max(0, min(1, (d - W.perto) / (W.longe - W.perto))), dano = (W.dano + (W.minimo - W.dano) * q) * (cab ? W.cabeca || 1 : 1); if (quem.torreta) { quem.hp -= dano; this.ev.acertou?.(e, quem, false); } else this.fere(quem, dano, e, { arma: W.nome, cab, x: o.x, z: o.z }); }
    return fim;
  }
  esfera(o, dx, dy, dz, x, y, z, r) { const a = x - o.x, b = y - o.y, c = z - o.z, t = a * dx + b * dy + c * dz; if (t < 0) return -1; const q = a * a + b * b + c * c - t * t; return q > r * r ? -1 : t - Math.sqrt(r * r - q); }
  /* cabeça redonda, corpo em duas bolas. Quem é rápido demais para mirar ganha uma folga pequena */
  toca(q, o, dx, dy, dz, d) { const h = q.altura, c = this.esfera(o, dx, dy, dz, q.x, q.y + h - .06, q.z, .25); if (c > 0 && c < d) return [c, true]; let m = -1; for (const y of q.baixo ? [.42] : [.38, .85]) { const t = this.esfera(o, dx, dy, dz, q.x, q.y + y, q.z, .36); if (t > 0 && t < d && (m < 0 || t < m)) m = t; } return m > 0 ? [m, false] : null; }
  fere(e, d, de, info) {
    if (e.morto > 0 || e.inv > 0) return; e.hp -= d; e.dor = 0; if (de && de !== e) { e.feriu.set(de, this.t); this.ev.acertou?.(de, e, info.cab, e.hp <= 0); if (e.bot && e.ia) e.ia.ouviu = { x: de.x, y: de.y, z: de.z, t: this.t }; }
    this.ev.dor?.(e, d, de, info); if (e.hp <= 0) this.elimina(e, de, info);
  }
  elimina(e, de, info = {}) {
    e.morto = e.bot ? VOLTA : VOLTA_GENTE; e.hp = 0; e.mortes++; e.vx = e.vz = 0; const antes = e.seq; e.seq = 0; if (!de || de === e) { let t = this.t - 5; for (const [o, q] of e.feriu) if (q > t) { t = q; de = o; } } if (de === e) de = null; e.por = de;
    for (const [o, q] of e.feriu) if (o !== de && this.t - q < 6) { o.assist++; o.pts += 40; this.ev.assist?.(o, e); }
    if (de) { de.elim++; de.pts += info.cab ? 125 : 100; de.reserva[0] = min(ARMAS[de.arma].pente * PENTES, de.reserva[0] + ARMAS[de.arma].pente); de.seq++; de.melhor = max(de.melhor, de.seq); if (this.modo === 'equipes') this.pontos[de.eq]++; for (const k in PREMIOS) if (PREMIOS[k].em === de.seq) { de.premios.push(k); this.ev.premio?.(de, k); } if (de.t0 && this.t - de.t0 < 3.5) de.multi++; else de.multi = 1; de.t0 = this.t; }
    this.ev.elimina?.(e, de, info, antes); if (this.modo === 'equipes' ? max(...this.pontos) >= this.alvo : de && de.elim >= this.alvo) this.acaba();
  }
  coronhada(e) { const [dx, , dz] = this.direcao(e.r, 0); this.ev.golpe?.(e); let m = null, md = 2.1; for (const q of this.gente) { if (q === e || q.morto > 0 || !this.rivais(e, q) || abs(q.y - e.y) > 1.2) continue; const x = q.x - e.x, z = q.z - e.z, d = hypot(x, z); if (d < md && (d < .6 || (x * dx + z * dz) / d > .6) && this.m.ve(this.olho(e), this.olho(q))) { m = q; md = d; } } if (m) this.fere(m, 70, e, { arma: 'Coronhada', x: e.x, z: e.z }); }
  joga(e) { const [dx, dy, dz] = this.direcao(e.r, e.p + .16), o = this.olho(e); this.granadas.push({ x: o.x + dx * .4, y: o.y - .1, z: o.z + dz * .4, vx: dx * 14 + e.vx * .4, vy: dy * 14 + 1.4, vz: dz * 14 + e.vz * .4, t: GRANADA.pavio, dono: e }); this.ev.joga?.(e); }
  voa(dt) { for (const g of [...this.granadas]) { g.t -= dt; g.vy -= G * dt; const n = this.n, k = this.m.raio(g.x, g.y, g.z, g.x + g.vx * dt, g.y + g.vy * dt, g.z + g.vz * dt, n); if (k < 1) { const f = max(0, k - .05), v = g.vx * n[0] + g.vy * n[1] + g.vz * n[2]; g.x += g.vx * dt * f; g.y += g.vy * dt * f; g.z += g.vz * dt * f; g.vx = (g.vx - 1.45 * v * n[0]) * .72; g.vy = (g.vy - 1.45 * v * n[1]) * .8; g.vz = (g.vz - 1.45 * v * n[2]) * .72; if (abs(v) > 1.5) this.ev.quica?.(g); } else { g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; }
      if (g.y < -1) { this.granadas.splice(this.granadas.indexOf(g), 1); this.ev.tchibum?.(g); } else if (g.t <= 0) { this.granadas.splice(this.granadas.indexOf(g), 1); this.explode(g.x, g.y + .15, g.z, GRANADA.r, GRANADA.dano, g.dono, 'Granada'); } } }
  explode(x, y, z, r, dano, dono, nome) { this.ev.explode?.(x, y, z, r); for (const e of this.gente) { if (e.morto > 0 || e !== dono && !this.rivais(e, dono)) continue; const d = hypot(e.x - x, e.y + .7 - y, e.z - z); if (d < r && this.m.raio(x, y + .1, z, e.x, e.y + .8, e.z) > .97) this.fere(e, dano * (1 - .75 * d / r) * (e === dono ? .6 : 1), dono, { arma: nome, x, z }); } for (const t of this.torretas) if (this.rivais(t.dono, dono) && hypot(t.x - x, t.y - y, t.z - z) < r) t.hp -= 90; }
  usaPremio(e, k) { this.ev.usa?.(e, k); if (k === 'gaivota') this.radar[e.eq] = 15; else if (k === 'torreta') { const [dx, , dz] = this.direcao(e.r, 0), p = { x: e.x + dx * 1.1, y: e.y, z: e.z + dz * 1.1 }; this.m.empurra(p, 1, .3, .3); const y = this.m.piso(p.x, p.z, e.y + .2, .4); this.torretas.push({ torreta: true, x: p.x, y: y < -5 ? e.y : y, z: p.z, r: e.r, hp: 160, t: 28, cd: .8, dono: e }); } else this.rojoes.push(...Array.from({ length: 10 }, (_, n) => ({ t: 1 + n * .38, dono: e }))); }
  vigia(dt) { for (const t of [...this.torretas]) { t.t -= dt; if (t.t <= 0 || t.hp <= 0) { this.torretas.splice(this.torretas.indexOf(t), 1); this.ev.torretaFim?.(t); continue; } const o = { x: t.x, y: t.y + .75, z: t.z }; if ((t.tv = (t.tv || 0) - dt) <= 0) { t.tv = .2; t.alvo = null; let md = 17; for (const q of this.gente) if (!(q.morto > 0) && !(q.inv > 0) && this.rivais(q, t.dono)) { const d = hypot(q.x - t.x, q.y - t.y, q.z - t.z); if (d < md && this.m.ve(o, { x: q.x, y: q.y + .9, z: q.z })) { md = d; t.alvo = q; } } }
      const q = t.alvo; if (q && !(q.morto > 0)) { const f = atan2(q.x - t.x, q.z - t.z); t.r += max(-4 * dt, min(4 * dt, giro(t.r, f))); if (abs(giro(t.r, f)) < .15 && (t.cd -= dt) <= 0) { t.cd = .16; const p = atan2(q.y + .85 - o.y, hypot(q.x - t.x, q.z - t.z)), [dx, dy, dz] = this.direcao(t.r + (this.rnd() - .5) * .07, p + (this.rnd() - .5) * .05), f = this.bala(t.dono, o, dx, dy, dz, { nome: 'Torreta', dano: 11, minimo: 9, perto: 8, longe: 17 }); this.ev.tiroTorreta?.(t, f); } } else t.r += dt * .7; } }
  cai(dt) { for (const r of [...this.rojoes]) { r.t -= dt; if (r.t <= .7 && !r.alvo) { const l = this.gente.filter(q => !(q.morto > 0) && this.rivais(q, r.dono) && this.m.teto(q.x, q.z, q.y + 1.7) > 50), q = l[this.rnd() * l.length | 0], a = 2.4; r.alvo = q ? { x: q.x + (this.rnd() - .5) * a, y: q.y, z: q.z + (this.rnd() - .5) * a } : { x: (this.rnd() - .5) * 40, y: 0, z: this.rnd() * 9 - 3 }; const y = this.m.piso(r.alvo.x, r.alvo.z, 9, 0); r.alvo.y = max(0, y); this.ev.rojao?.(r); } if (r.t <= 0) { this.rojoes.splice(this.rojoes.indexOf(r), 1); this.explode(r.alvo.x, r.alvo.y + .3, r.alvo.z, 3.6, 115, r.dono, 'Chuva de rojão'); } } }
  /* os dois bots mais perto de quem zoa ficam com raiva e erram mais */
  provoca(e) { this.ev.zoou?.(e); const l = this.gente.filter(q => q.bot && !(q.morto > 0) && this.rivais(q, e) && hypot(q.x - e.x, q.z - e.z) < 14).sort((a, b) => hypot(a.x - e.x, a.z - e.z) - hypot(b.x - e.x, b.z - e.z)); for (const q of l.slice(0, 2)) { q.raiva = 3; q.raivaDe = e; q.ia.ouviu = { x: e.x, y: e.y, z: e.z, t: this.t }; this.ev.raiva?.(q); } }
}
