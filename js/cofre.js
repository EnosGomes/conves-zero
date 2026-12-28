/* COFRE: moedas ganhas jogando e o que já foi comprado. Fica só neste navegador. Nada de dinheiro de verdade. */
import { ROUPAS, SLOTS } from './roupas.js';
import { CAMISAS, CALCAS } from './guarda.js';
export const ABAS = { camisa: 'Camisas', calca: 'Calças e shorts', ...SLOTS }, ITENS = {};
for (const [k, v] of Object.entries(CAMISAS)) ITENS['camisa:' + k] = v; for (const [k, v] of Object.entries(CALCAS)) ITENS['calca:' + k] = v; for (const [k, v] of Object.entries(ROUPAS)) ITENS[v.slot + ':' + k] = v;
const LUGAR = 'conves-zero-cofre', PRESENTE = 150, existe = c => Object.hasOwn(ITENS, c); export const preco = c => existe(c) ? ITENS[c].preco || 0 : 0;
const limpo = c => ({ ganho: Number.isFinite(c?.ganho) ? Math.max(PRESENTE, Math.floor(c.ganho)) : PRESENTE, tem: Array.isArray(c?.tem) ? [...new Set(c.tem.filter(i => preco(i) > 0))] : [], usa: c?.usa && typeof c.usa === 'object' ? c.usa : {} });
let cofre = limpo(); try { cofre = limpo(JSON.parse(localStorage.getItem(LUGAR))); } catch {} const guarda = () => { try { localStorage.setItem(LUGAR, JSON.stringify(cofre)); } catch {} };
export const saldo = () => Math.max(0, cofre.ganho - cofre.tem.reduce((s, i) => s + preco(i), 0)), tem = c => existe(c) && (!preco(c) || cofre.tem.includes(c)), ganha = n => { cofre.ganho += Math.max(0, Math.round(n) || 0); guarda(); };
export function compra(c) { if (!existe(c) || tem(c) || saldo() < preco(c)) return false; cofre.tem.push(c); guarda(); return true; }
export function usa(quem, c) { if (!tem(c)) return false; const u = cofre.usa[quem] ||= {}, l = c.split(':')[0]; if (u[l] === c) delete u[l]; else u[l] = c; guarda(); return true; }
export const emUso = (quem, c) => cofre.usa[quem]?.[c.split(':')[0]] === c;
/* { camisa: 'xadrez', cabeca: 'bone' }: só o que existe e é da pessoa */
export const roupaDe = quem => Object.fromEntries(Object.entries(cofre.usa[quem] || {}).filter(([l, c]) => typeof c === 'string' && tem(c) && c.startsWith(l + ':')).map(([l, c]) => [l, c.split(':')[1]]));
export function roupaBot() { const r = {}, s = Math.random, um = o => { const l = Object.keys(o); return l[s() * l.length | 0]; }, das = t => um(Object.fromEntries(Object.entries(ROUPAS).filter(([, v]) => v.slot === t))); if (s() < .75) r.camisa = um(CAMISAS); if (s() < .75) r.calca = um(CALCAS); if (s() < .45) r.cabeca = das('cabeca'); if (s() < .3) r.rosto = das('rosto'); if (s() < .22) r.corpo = das('corpo'); if (s() < .5) r.pes = das('pes'); return r; }
