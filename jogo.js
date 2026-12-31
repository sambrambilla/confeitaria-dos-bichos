'use strict';
/* Confeitaria dos Bichos: três clientes, três doces.
   Tela lógica de 844 x 390. Tudo é desenhado num canvas; os bichos são as poses de feltro.
   Partes: dados, som, animação, bichos, objetos, cenário, fase, toque, laço. */

// ───────────── Dados ─────────────
const LARG = 844, ALT = 390, TAU = Math.PI * 2;
const COR = {
  creme: '#F6E7D3', madeira: '#C98B5E', madeiraEsc: '#A9713F', tinta: '#3B2A20',
  azulejo: '#FFFFFF', rejunte: '#E7D3BC', rosa: '#F2A0B5', rosaEsc: '#DB7E97',
  morango: '#E0503F', folha: '#6FA84B', forno: '#6E7A8A', brasa: '#FF9B3D', dica: '#FFD166',
  massa: '#F4D793', massaEsc: '#E2BC6C', bolo: '#D99A55', louca: '#FFFAF2'
};

// Lista de clientes, na ordem em que chegam. Um cliente novo entra aqui e em FICHAS.
const CLIENTES = [
  { id: 'noodle', bicho: 'noodle', receita: 'cupcake-morango', ingredientes: ['farinha', 'ovo', 'leite'],
    cobertura: 'glace', enfeite: 'morango', quantos: 3, papel: '#BFE0DC', adesivo: 'estrela', chega: 'andando', travessura: 'rouba' },
  { id: 'raposa', bicho: 'raposa', receita: 'bolo-canela', ingredientes: ['farinha', 'ovo', 'leite'],
    cobertura: 'canela', enfeite: 'pau', quantos: 2, papel: '#F3B27A', adesivo: 'lua', chega: 'cansada' },
  { id: 'lagartixa', bicho: 'lagartixa', receita: 'cupcake-morango', ingredientes: ['farinha', 'ovo', 'leite'],
    cobertura: 'glace', enfeite: 'morango', quantos: 4, papel: '#CFE3A8', adesivo: 'coracao', chega: 'teto' },
  // Produtos da loja: cada um traz um freguês novo
  { id: 'lampinho', bicho: 'lampinho', receita: 'biscoito', prod: 'biscoito', ingredientes: ['farinha', 'ovo', 'chocolate'],
    cobertura: 'glace', glace: 1, enfeite: 'confeito', quantos: 3, adesivo: 'pata', chega: 'andando', travessura: 'rouba' },
  { id: 'ursolino', bicho: 'ursolino', receita: 'brigadeiro', prod: 'brigadeiro', ingredientes: ['leite', 'chocolate', 'acucar'],
    cobertura: 'glace', glace: 2, enfeite: 'confeito', quantos: 2, adesivo: 'flor', chega: 'andando', distrai: 'vira' },
  { id: 'pelicano', bicho: 'pelicano', receita: 'sorvete', prod: 'sorvete', frio: true, ingredientes: ['leite', 'fruta', 'acucar'],
    cobertura: 'glace', glace: 0, enfeite: 'cereja', quantos: 1, adesivo: 'nuvem', chega: 'andando', travessura: 'rouba' },
  { id: 'abelha', bicho: 'abelha', receita: 'panqueca', prod: 'panqueca', ingredientes: ['farinha', 'ovo', 'leite'],
    cobertura: 'canela', calda: true, enfeite: 'morango', quantos: 3, adesivo: 'coroa', chega: 'andando', distrai: 'voa' },
  { id: 'sapo', bicho: 'sapo', receita: 'suco', prod: 'suco', frio: true, ingredientes: ['fruta', 'leite', 'acucar'],
    cobertura: 'glace', glace: 1, enfeite: 'morango', quantos: 2, adesivo: 'raio', chega: 'andando', distrai: 'pula' }
];

// Poses: [centro dos pés em x, linha dos pés em y, ajuste para a mesma altura], medidos no PNG de 512.
// caixa: [esquerda, topo, direita, pés] da pose base. boca: a partir dos pés, em fração de largura e altura.
const FICHAS = {
  noodle:    { larg: 92,  alt: 152, caixa: [111, 5, 400, 506],  boca: [-.15, .7],
    poses: { base: [270, 506, 1], piscando: [283, 491, 1.037], comemorando: [296, 497, 1.039], careta: [303, 490, 1.04], comendo: [292, 503, 1.014] } },
  bun:       { larg: 92,  alt: 132, caixa: [78, 7, 432, 506],   boca: [.1, .8], olhos: [140, 9, 369, 160],
    poses: { base: [255, 506, 1], piscando: [259, 489, 1.131], ombros: [262, 495, 1.09], rindo: [263, 489, 1.12], sujo: [257, 485, 1.119],
             espirro: [252, 506, 1], ovo: [257, 503, 1], leite: [254, 506, 1], lingua: [253, 506, 1], 'sujo-glace': [252, 507, 1] } },
  // Unicórsio: só a família de perninhas. A pose piscando dele tem outro corpo, então entra como piscadela (gesto), não como troca de 100 ms.
  unicorcio: { larg: 97,  alt: 144, caixa: [92, 6, 420, 500],   boca: [.4, .45], piscadela: true,
    poses: { base: [262, 500, 1], continencia: [282, 505, 1], desfile: [229, 495, 1], piscando: [226, 497, 1], comemorando: [242, 495, 1] } },
  raposa:    { larg: 110, alt: 146, caixa: [67, 33, 440, 488],  boca: [.21, .62], poses: { base: [263, 488, 1] } },
  lagartixa: { larg: 104, alt: 142, caixa: [84, 27, 403, 462],  boca: [.3, .68],  poses: { base: [183, 462, 1] } },
  // espelho: o desenho olha para a direita e o freguês fica virado para a cozinha
  lampinho:  { larg: 108, alt: 138, caixa: [91, 20, 434, 481],  boca: [-.12, .56], poses: { base: [248, 481, 1] } },
  ursolino:  { larg: 100, alt: 144, caixa: [109, 23, 401, 486], boca: [.1, .62], espelho: true, poses: { base: [268, 486, 1] } },
  abelha:    { larg: 108, alt: 142, caixa: [87, 3, 429, 487],   boca: [.15, .55], espelho: true, poses: { base: [270, 487, 1] } },
  pelicano:  { larg: 112, alt: 134, caixa: [95, 51, 438, 483],  boca: [.3, .62], espelho: true, poses: { base: [253, 483, 1] } },
  sapo:      { larg: 100, alt: 144, caixa: [107, 19, 404, 489], boca: [.02, .6], poses: { base: [254, 489, 1] } }
};
// Reação -> [pose, movimento]. Sem a pose na pasta, fica na base. Expressão nunca é deformação.
// Receitas: todo freguês pode pedir qualquer uma que a cozinha já saiba fazer. As duas primeiras vêm de graça; as outras se compram na loja.
const RECEITAS = {
  'cupcake-morango': { ingredientes: ['farinha', 'ovo', 'leite'], cobertura: 'glace', glace: 0, enfeite: 'morango', q: 3, pedido: n => `um cupcake com ${pl(n, 'morango', 'morangos')}` },
  'cupcake-chocolate': { massa: '#8A5636', ingredientes: ['farinha', 'ovo', 'chocolate'], cobertura: 'glace', glace: 2, enfeite: 'confeito', q: 3, pedido: n => `um cupcake de chocolate com ${pl(n, 'confeito', 'confeitos')}` },
  'bolo-canela':     { ingredientes: ['farinha', 'ovo', 'leite'], cobertura: 'canela', enfeite: 'pau', q: 2, pedido: n => `um bolo quentinho com ${pl(n, 'pau de canela', 'paus de canela')}` },
  cafe:       { prod: 'cafe', gratis: true, ingredientes: ['cafe', 'leite', 'acucar'], cobertura: 'glace', glace: 1, enfeite: 'pau', q: 1, pedido: n => `um café com espuma e ${pl(n, 'pau de canela', 'paus de canela')}` },   // pedido da Jolie; vem de graça
  biscoito:   { prod: 'biscoito', gratis: true, ingredientes: ['farinha', 'ovo', 'chocolate'], cobertura: 'glace', glace: 1, enfeite: 'confeito', q: 3, pedido: n => `um cookie com ${pl(n, 'confeito', 'confeitos')}` },
  brigadeiro: { prod: 'brigadeiro', ingredientes: ['leite', 'chocolate', 'acucar'], cobertura: 'glace', glace: 2, enfeite: 'confeito', q: 2, pedido: n => `um brigadeiro com ${pl(n, 'confeito', 'confeitos')}` },
  sorvete:    { prod: 'sorvete', frio: true, ingredientes: ['leite', 'fruta', 'acucar'], cobertura: 'glace', glace: 0, enfeite: 'cereja', q: 1, pedido: n => `um sorvete com ${pl(n, 'cereja', 'cerejas')}` },
  panqueca:   { prod: 'panqueca', ingredientes: ['farinha', 'ovo', 'leite'], cobertura: 'canela', calda: true, enfeite: 'morango', q: 3, pedido: n => `panquecas com calda e ${pl(n, 'morango', 'morangos')}` },
  suco:       { prod: 'suco', frio: true, ingredientes: ['fruta', 'leite', 'acucar'], cobertura: 'glace', glace: 1, enfeite: 'morango', q: 2, pedido: n => `um suco gelado com ${pl(n, 'morango', 'morangos')}` }
};
const PAPEIS = ['#BFE0DC', '#F3B27A', '#CFE3A8', '#F7C9D4', '#C9B8E8', '#A9DCF2', '#FFE08A', '#B8E0B0'];
function comReceita(c0, k) {                                      // o freguês com o pedido da vez
  const R = RECEITAS[k] || RECEITAS['cupcake-morango'];
  return { id: c0.id, bicho: c0.bicho, nome: c0.nome, obrigado: c0.obrigado, adesivo: c0.adesivo, chega: c0.chega, travessura: c0.travessura, distrai: c0.distrai, papel: PAPEIS[Math.max(0, CLIENTES.indexOf(c0)) % 8],
    receita: RECEITAS[k] ? k : 'cupcake-morango', massaR: R.massa, prod: R.prod, frio: R.frio, calda: R.calda, ingredientes: R.ingredientes, cobertura: R.cobertura, glace: R.glace || 0, enfeite: R.enfeite, quantos: R.q, fala: n => `${c0.oi} Quero ${R.pedido(n)}!` };
}
let receitaFixa = null, ultimaReceita = null;                     // receitaFixa: só para teste
function sortearReceita() {
  if (receitaFixa) return receitaFixa;
  if (!bolos.length) return 'cupcake-morango';                    // a primeira de todas é sempre o cupcake
  const ks = Object.keys(RECEITAS).filter(k => !RECEITAS[k].prod || RECEITAS[k].gratis || comprou(RECEITAS[k].prod)), outras = ks.filter(k => k !== ultimaReceita);
  const de = outras.length ? outras : ks; return de[Math.floor(Math.random() * de.length)];
}
const GESTOS = {
  estica: ['careta', 'pulo'], pula: [null, 'pulo'], morde: ['comendo', null], mastiga: ['careta', null], engole: [null, null],
  barriga: [null, 'pop'], danca: ['comemorando', 'danca'], ombros: ['ombros', null], espirro: ['espirro', 'tranco'], cuidado: ['ovo', null], pisca: ['piscando', 'pulo'],
  derrama: ['leite', null], ri: ['rindo', 'risada'], fecha: ['ombros', 'forno'], lambe: ['lingua', 'pulo'], continencia: ['continencia', null],
  boceja: [null, 'suspiro'], espreita: ['careta', null]
};

const TIGELA = { x: 102, y: 306 };       // centro da boca da tigela
const INGR = { x: 250, y: 332 };         // centro do ingrediente da vez
const FORNO = { x: 440, y: 160, w: 150, h: 200, cx: 515 };
const FORMA = { x: 515, y: 370 };        // base da forma, na frente do forno
const PRATO = { x: 648, y: 366 };        // base do bolo no prato
const POTE = { x: 446, y: 328 };          // pote de enfeites, na bandeja do Bun
const GLACES = [{ cor: '#F2A0B5', esc: '#DB7E97' }, { cor: '#FFF1D6', esc: '#E6CFA2' }, { cor: '#8E5B3D', esc: '#6C4029' }, { cor: '#8FC1E3', esc: '#6A9FC4' }, { cor: '#A8D48A', esc: '#84B466' }, { cor: '#E8607A', esc: '#C4435E' }];   // rosa (o do pedido), creme e chocolate
const slots = () => F.cliente.cobertura === 'canela' ? [{ x: 356, y: 332 }] : [{ x: 312, y: 332 }, { x: 356, y: 332 }, { x: 400, y: 332 }].slice(0, F.sacos.length);
const FINAL = { x: 744, y: 338 };        // prato em cima da mesa do freguês
const MESA = { x: 744, y: 338 };
const ADESIVOS = CLIENTES.map((c, i) => ({ x: 806 - i * 26, y: 160 }));
const BT_SOM = { x: 24, y: 20, w: 56, h: 56 };
const BT_ALBUM = { x: 764, y: 20, w: 56, h: 56 };
const BT_DENOVO = { x: 758, y: 304, w: 72, h: 72 };
const BT_ALBUM2 = { x: 674, y: 304, w: 72, h: 72 };
const BT_PROX = { x: 590, y: 304, w: 72, h: 72 };
const BT_VOLTA = { x: 24, y: 12, w: 64, h: 64 };
const QUADROS = [0, 1, 2].map(i => ({ x: 212 + i * 144, y: 10, w: 132, h: 116 }));
let ENCAIXE = 60;                                                 // a tigela grande da loja aumenta

let perfil = null;                                                // 'jolie' ou 'cecilia': cada uma com suas moedas, seu álbum e sua loja
const PESSOAL = new Set(['bolos', 'moedas', 'estrelas', 'loja', 'adesivo', 'placar', 'desafio']);
const guarda = {
  nome: (k, quem) => 'confeitaria.' + (PESSOAL.has(k) ? (quem || perfil || 'jolie') + '.' : '') + k,
  ler(k, p, quem) { try { const v = localStorage.getItem(this.nome(k, quem)); return v === null ? p : JSON.parse(v); } catch { return p; } },
  por(k, v) { try { localStorage.setItem(this.nome(k), JSON.stringify(v)); } catch { /* sem armazenamento: o jogo segue */ } }
};
// O que já estava guardado antes dos perfis vai para as duas: ninguém perde nada.
try { if (!localStorage.getItem('confeitaria.perfis')) { for (const k of PESSOAL) { const v = localStorage.getItem('confeitaria.' + k); if (v !== null) for (const q of ['jolie', 'cecilia']) if (localStorage.getItem('confeitaria.' + q + '.' + k) === null) localStorage.setItem('confeitaria.' + q + '.' + k, v); } localStorage.setItem('confeitaria.perfis', '1'); } } catch { /* segue */ }
perfil = guarda.ler('perfil', null); if (perfil !== 'jolie' && perfil !== 'cecilia') perfil = null;
const DIF = { jolie: { encaixe: 80, dica: 4, max: 3, mais: 0, dist: 1 }, cecilia: { encaixe: 50, dica: 8, max: 5, mais: 1, dist: 3 } };
const dif = () => DIF[perfil] || DIF.jolie;
let bolos, moedas, moedasVistas, estrelas, placar;
function lerPerfil() {
  bolos = guarda.ler('bolos', []); if (!Array.isArray(bolos)) bolos = [];
  bolos = bolos.filter(b => b && CLIENTES.some(c => c.id === b.cliente) && RECEITAS[b.receita]);
  bolos = bolos.filter((b, i) => bolos.findIndex(q => q.cliente === b.cliente) === i);     // um cartão por freguês
  moedas = Math.max(0, Math.floor(+guarda.ler('moedas', 0) || 0)); moedasVistas = moedas;
  estrelas = guarda.ler('estrelas', {}); if (!estrelas || typeof estrelas !== 'object' || Array.isArray(estrelas)) estrelas = {};
  for (const k of Object.keys(estrelas)) if (k.includes('/')) { const id = k.split('/')[0]; estrelas[id] = Math.max(+estrelas[id] || 0, +estrelas[k] || 0); delete estrelas[k]; }   // antes era por freguês e receita
  const p = guarda.ler('placar', null) || {}; placar = { entregas: Math.max(0, Math.floor(+p.entregas || 0)), ganhas: Math.max(0, Math.floor(+p.ganhas || 0)) };
}
lerPerfil();
let somLigado = guarda.ler('som', true) !== false;
const COFRE = { x: 668, y: 30, w: 86, h: 36 };

// ───────────── Som (só WebAudio) ─────────────
let ac = null, mestre = null, chiado = null;
function acordarSom() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      mestre = ac.createGain(); mestre.gain.value = somLigado ? .55 : 0;
      mestre.connect(ac.destination);
      chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = chiado.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch { ac = null; }
}
function nota(f, quando, dur, vol = .3, tipo = 'sine', f2 = f) {
  if (!ac || !somLigado) return;
  const t = ac.currentTime + quando, o = ac.createOscillator(), v = ac.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(vol, t + .008);
  v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(v).connect(mestre); o.start(t); o.stop(t + dur + .02);
}
function sopro(quando, dur, freq, vol = .25, tipo = 'bandpass', freq2 = freq) {
  if (!ac || !somLigado) return;
  const t = ac.currentTime + quando, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  s.buffer = chiado; f.type = tipo; f.Q.value = 1.2;
  f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(v).connect(mestre); s.start(t, Math.random() * .5, dur + .02);
}
const som = {
  pop() { nota(320, 0, .13, .4, 'sine', 900); },
  toque() { nota(620, 0, .07, .14, 'sine', 760); },
  volta() { nota(520, 0, .2, .22, 'triangle', 230); },
  tch() { sopro(0, .09, 3600, .2); },
  respingo() { nota(420, 0, .1, .12, 'sine', 180); sopro(.01, .1, 1300, .12); },
  porta() { nota(150, 0, .14, .35, 'triangle', 90); sopro(0, .12, 500, .3); },
  chama() { sopro(0, .25, 700, .2, 'bandpass', 1500); nota(440, 0, .15, .1, 'triangle', 520); },
  plim() { nota(1319, 0, .9, .3); nota(2637, 0, .6, .12); nota(1760, .12, 1, .22); },
  mastiga() { for (let i = 0; i < 3; i++) { sopro(i * .1, .07, 1700 - i * 250, .4); nota(170, i * .1, .06, .18, 'square', 110); } },
  espirro() { sopro(0, .18, 900, .1, 'bandpass', 1800); sopro(.32, .22, 2600, .45, 'bandpass', 900); nota(700, .32, .16, .16, 'triangle', 300); },
  risada() { [520, 620, 520, 640].forEach((f, i) => nota(f, i * .1, .09, .16, 'triangle', f * .8)); },
  creme() { sopro(0, .12, 700, .13, 'lowpass', 500); nota(260, 0, .1, .08, 'sine', 320); },
  slurp() { nota(300, 0, .22, .2, 'sine', 1100); sopro(0, .2, 1200, .12, 'bandpass', 2600); },
  bocejo() { nota(330, 0, .75, .16, 'triangle', 150); sopro(.05, .7, 500, .1, 'bandpass', 260); },
  arrasta() { sopro(0, .22, 420, .16, 'lowpass', 220); },
  polvilha() { sopro(0, .07, 5200, .16); },
  passo() { nota(200, 0, .06, .18, 'triangle', 140); },
  danca() { [523, 659, 784, 659, 880, 784].forEach((f, i) => nota(f, i * .165, .15, .24, 'triangle')); },
  tada() { [392, 494, 587].forEach(f => nota(f, 0, .16, .15, 'triangle')); [523, 659, 784, 1047].forEach(f => nota(f, .19, .8, .16, 'triangle')); }
};

// ───────────── Animação ─────────────
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, p) => a + (b - a) * p;
const suave = p => p * p * (3 - 2 * p);
const quica = p => p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(9 * p);   // chega e assenta com um balanço macio
function mola(o, k, alvo, dt, w) {                                // segue o alvo sem tranco na saída nem na chegada
  const v = o['v' + k] || 0, d = o[k] - alvo, e = Math.exp(-w * dt), t = (v + w * d) * dt;
  o['v' + k] = (v - w * t) * e; o[k] = alvo + (d + t) * e;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let anims = [], pingos = [], relogio = 0;
function anima(dur, passo, fim) { const a = { t: 0, dur, passo, fim }; anims.push(a); if (passo) passo(0); return a; }
const depois = (dur, fim) => anima(dur, null, fim);
function andarAnims(dt) {
  const vivos = anims; anims = [];
  for (const a of vivos) {
    a.t += dt;
    const p = Math.min(1, a.t / a.dur);
    if (a.passo) a.passo(p);
    if (p < 1) anims.push(a); else if (a.fim) a.fim();
  }
}
function solta(n, x, y, cores, o = {}) {
  for (let i = 0; i < n && pingos.length < 160; i++) {
    const a = o.dir === undefined ? Math.random() * TAU : o.dir + (Math.random() - .5) * (o.leque ?? 1);
    const v = (o.vel ?? 90) * (.45 + Math.random() * .75);
    pingos.push({ x: x + (Math.random() - .5) * (o.area ?? 8), y: y + (Math.random() - .5) * (o.area ?? 8) * .5,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 260, r: (o.r ?? 3.5) * (.6 + Math.random() * .7),
      vida: (o.vida ?? .6) * (.7 + Math.random() * .6), t: 0, cor: cores[i % cores.length], tipo: o.tipo || 'bola', gira: Math.random() * 6, tela: !!o.tela });
  }
}

// ───────────── Pincel ─────────────
const tela = document.getElementById('tela');
let g = tela.getContext('2d', { alpha: false });
function caixa(x, y, w, h, r) {
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// Sem contorno preto: cada peça ganha uma borda do próprio tom, mais escura, como feltro recortado.
const tons = new Map();
function tom(c, f) {
  const k = c + f; let t = tons.get(k);
  if (!t) { const n = parseInt(c.slice(1), 16), m = v => Math.round(f < 0 ? v * (1 + f) + 59 * -f * .35 : v + (255 - v) * f); t = `rgb(${m(n >> 16)},${m(n >> 8 & 255)},${m(n & 255)})`; tons.set(k, t); }
  return t;
}
const ehHex = c => typeof c === 'string' && c[0] === '#' && c.length === 7;
function luz(c, a, b, f = .16, emPe) {                              // luz da janela: mais claro de um lado, mais escuro do outro
  const d = emPe ? g.createLinearGradient(0, a, 0, b) : g.createLinearGradient(a, 0, b, 0);
  d.addColorStop(0, tom(c, f)); d.addColorStop(.5, c); d.addColorStop(1, tom(c, -f)); d.base = c; return d;
}
function peca(cor, traco, lw = 3) {
  g.beginPath(); traco();
  if (cor) { g.fillStyle = cor; g.fill(); }
  if (lw) { g.lineWidth = lw * .75; g.strokeStyle = ehHex(cor) ? tom(cor, -.32) : cor && cor.base ? tom(cor.base, -.36) : 'rgba(84,56,38,.5)'; g.stroke(); }
}
function corEntre(a, b, p) {                                     // cor no meio do caminho entre duas
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), m = d => Math.round(mix(x >> d & 255, y >> d & 255, p));
  return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
}
function pompom(x, y, r, cor) {
  g.fillStyle = tom(cor, -.2); g.beginPath(); bola(x, y, r + 1); g.fill();
  const d = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); d.addColorStop(0, tom(cor, .35)); d.addColorStop(1, cor);
  g.fillStyle = d; g.beginPath(); bola(x, y, r); g.fill();
  g.strokeStyle = tom(cor, .3); g.lineWidth = .8; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = r * (.3 + (i % 4) * .18); g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); g.lineTo(x + Math.cos(a + .5) * (q + r * .3), y + Math.sin(a + .5) * (q + r * .3)); }
  g.stroke();
}
const bola = (x, y, rx, ry = rx) => { g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
function em(x, y, esc, giro, desenha) { g.save(); g.translate(x, y); if (giro) g.rotate(giro); if (esc !== 1) g.scale(esc, esc); desenha(); g.restore(); }
function sombra(x, y, rx, ry = 5) { g.fillStyle = 'rgba(59,42,32,.18)'; g.beginPath(); bola(x, y, rx, ry); g.fill(); }
function brilho(x, y, r, forca, cor = '255,209,102') {
  if (forca <= 0) return;
  const d = g.createRadialGradient(x, y, r * .15, x, y, r);
  d.addColorStop(0, `rgba(${cor},${forca})`); d.addColorStop(1, `rgba(${cor},0)`);
  g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2);
}

// ───────────── Bichos ─────────────
const imagens = {};
let faltamImagens = 0;
function carregarPose(id, pose) {
  return new Promise(ok => {
    const im = new Image(), fim = v => { if (v) { imagens[id + '/' + pose] = { im, menor: null, tam: 0 }; soOsOlhos(id); } else faltamImagens++; ok(); };
    im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => fim(1), () => fim(1));
    im.onerror = () => fim(0);
    im.src = `${id}-${pose}.png`;                                    // tudo na raiz, um PNG por bicho e pose
  });
}
// A pose de olhos fechados do Bun tem outro corpo, e trocar a imagem inteira fazia ele inflar.
// Então a piscada dele é a pose base com só a faixa dos olhos vinda da outra, com a borda esfumada.
function soOsOlhos(id) {
  const f = FICHAS[id], a = imagens[id + '/base'], b = imagens[id + '/piscando'];
  if (!f.olhos || !a || !b || b.feita) return;
  const [x0, y0, x1, y1] = f.olhos, pb = f.poses.base, pp = f.poses.piscando, e = pp[2] / pb[2], tela2 = () => { const c = document.createElement('canvas'); c.width = c.height = 512; return c; };
  const olho = tela2(), k = olho.getContext('2d'), masc = tela2(), m = masc.getContext('2d'), junto = tela2(), j = junto.getContext('2d');
  m.fillStyle = 'rgba(0,0,0,.22)';
  for (let i = 0; i < 9; i++) { const d = i * 1.6; m.beginPath(); m.roundRect ? m.roundRect(x0 + d, y0 + d, x1 - x0 - d * 2, y1 - y0 - d * 2, 18) : m.rect(x0 + d, y0 + d, x1 - x0 - d * 2, y1 - y0 - d * 2); m.fill(); }
  k.drawImage(b.im, pb[0] - pp[0] * e, pb[1] - pp[1] * e, 512 * e, 512 * e); k.globalCompositeOperation = 'destination-in'; k.drawImage(masc, 0, 0);
  j.drawImage(a.im, 0, 0, 512, 512); j.drawImage(olho, 0, 0);
  imagens[id + '/piscando'] = { im: junto, menor: null, tam: 0, feita: true }; f.poses.piscando = pb.slice();
}
// As bases primeiro, para a fase começar logo; as outras poses chegam em seguida.
function carregarBichos() {
  const todas = Object.entries(FICHAS).flatMap(([id, f]) => Object.keys(f.poses).map(p => [id, p]));
  const agora = todas.filter(([id, p]) => p === 'base' && (id === 'bun' || id === 'unicorcio' || id === CLIENTES[primeiroCliente()].bicho));
  return Promise.all(agora.map(a => carregarPose(...a))).then(() => { todas.filter(a => !agora.includes(a)).reduce((q, a) => q.then(() => carregarPose(...a)), Promise.resolve()); });
}
// Cópia no tamanho exato da tela: nítida e leve de desenhar.
function noTamanho(i, tam) {
  const nat = i.im.naturalWidth || i.im.width; tam = Math.max(1, Math.min(nat, Math.ceil(tam)));
  if (Math.abs(i.tam - tam) > 2) {
    let fonte = i.im, s = nat;
    while (s > tam) {
      const n = Math.max(tam, Math.ceil(s / 2)), c = document.createElement('canvas');
      c.width = c.height = n;
      const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(fonte, 0, 0, n, n);
      fonte = c; s = n;
    }
    i.menor = fonte; i.tam = tam;
  }
  return i.menor;
}
class Bicho {
  constructor(id, x, y) {
    const f = FICHAS[id], c = f.caixa;
    this.id = id; this.f = f; this.casa = { x, y }; this.x = x; this.y = y;
    this.esp = f.espelho ? -1 : 1; this.lado = 1; this.ladoV = 1; this.gesto = null; this.esc = 1; this.visivel = true; this.giro = 0; this.marcha = false;
    this.k = Math.min(f.larg / (c[2] - c[0]), f.alt / (c[3] - c[1]));
    this.w = this.k * (c[2] - c[0]); this.h = this.k * (c[3] - c[1]);
    this.eixo = f.poses.base[0] - (c[0] + c[2]) / 2;             // pés em relação ao meio do bicho
    this.atual = 'base'; this.antes = null; this.troca = 0;
    this.pisca = 0; this.proxPisca = 4 + Math.random() * 3;
  }
  tem(p) { return p && imagens[this.id + '/' + p]; }
  faz(nome, dur = .6) { this.gesto = { nome, t: 0, dur }; }
  repouso() { return this.id !== 'bun' || !F ? 'base' : F.glaceBun && this.tem('sujo-glace') ? 'sujo-glace' : F.sujo && this.tem('sujo') ? 'sujo' : 'base'; }
  pose() {
    const q = this.gesto && GESTOS[this.gesto.nome][0];
    if (this.tem(q)) return q;
    if (this.marcha && this.tem('desfile')) return 'desfile';       // a base nova é de frente: o passo fica só na pose de desfile, com o balanço do corpo
    const r = this.repouso();
    return this.pisca > 0 && r === 'base' && !this.f.piscadela && this.tem('piscando') ? 'piscando' : r;
  }
  anda(dt) {
    if (this.gesto && (this.gesto.t += dt) >= this.gesto.dur) this.gesto = null;
    this.ladoV += (this.lado - this.ladoV) * Math.min(1, dt * 14);   // vira de lado como uma folha, sem estalo
    if (this.pisca > 0) this.pisca -= dt; else if ((this.proxPisca -= dt) <= 0) { this.proxPisca = 4 + Math.random() * 3; if (!this.f.piscadela) this.pisca = .1; else if (!this.gesto && !this.marcha && this.tem('piscando')) { this.faz('pisca', .5); this.proxPisca += 3; } }
    const p = this.pose();
    if (p !== this.atual) {
      const seca = p === 'piscando' || this.atual === 'piscando' || p === 'desfile' || this.atual === 'desfile';
      this.antes = seca ? null : this.atual; this.troca = seca ? 0 : .13; this.atual = p;
    }
    if (this.troca > 0 && (this.troca -= dt) <= 0) this.antes = null;
  }
  ponto(rx, ry) { return { x: this.x + rx * this.w * this.lado * this.esp, y: this.y - ry * this.h }; }
  boca() { return this.ponto(...this.f.boca); }
  imagem(pose, alfa) {
    const i = imagens[this.id + '/' + pose], m = this.f.poses[pose], k = this.k * m[2];
    g.globalAlpha *= alfa;
    g.drawImage(noTamanho(i, 512 * k * vista.px * 1.6), this.eixo * this.k - m[0] * k, -m[1] * k, 512 * k, 512 * k);
  }
  desenha() {
    if (!this.visivel) return;
    let dx = 0, dy = 0, e = this.esc;
    const q = this.gesto;
    if (q) {
      const p = q.t / q.dur, s = Math.sin(p * Math.PI);
      switch (GESTOS[q.nome][1]) {                               // só desloca a imagem inteira
        case 'pulo': dy = -52 * p * (1 - p); break;
        case 'tranco': dx = p > .45 && p < .75 ? -7 * Math.sin((p - .45) / .3 * Math.PI) : 0; dy = p > .45 && p < .75 ? -5 * Math.sin((p - .45) / .3 * Math.PI) : 0; break;
        case 'risada': dy = -Math.abs(Math.sin(p * Math.PI * 4)) * 5; break;
        case 'forno': dx = 28 * s; break;
        case 'suspiro': dy = -4 * s; break;
        case 'pop': e *= 1 + .05 * s; break;
        case 'danca': dx = Math.sin(p * TAU * 2) * 9; dy = -Math.abs(Math.sin(p * Math.PI * 5)) * 14; break;
      }
      if (q.nome === 'morde' && !this.tem('comendo')) { dx = -7 * s; dy = 3 * s; }
    }
    if (this.marcha) dy -= Math.abs(Math.sin(relogio * (this.lento ? 6 : 10))) * (this.lento ? 2.5 : 4.5);
    let balanco = Math.sin(relogio * 1.3 + this.casa.x) * .011 + (this.marcha ? Math.sin(relogio * (this.lento ? 6 : 10)) * .03 : 0);   // o corpo inteiro, bem de leve
    if (q && GESTOS[q.nome][1] === 'danca') balanco += Math.sin(q.t / q.dur * TAU * 2) * .06;
    if (q && q.nome === 'espreita') balanco -= .07 * suave(Math.min(1, q.t / .5)) * this.lado;
    if (!this.marcha && !this.giro) dy += Math.sin(relogio * 2.1 + this.casa.x) * .7;
    g.save();
    g.translate(this.x + dx, this.y + dy - this.h / 2); if (this.giro) g.rotate(this.giro); g.translate(0, this.h / 2);
    g.rotate(balanco);
    g.scale((Math.abs(this.ladoV) < .12 ? (this.ladoV < 0 ? -.12 : .12) : this.ladoV) * e * this.esp, e);
    if (this.tem('base')) {
      if (this.antes && this.troca > 0) { g.save(); this.imagem(this.antes, Math.min(1, this.troca / .065)); g.restore(); this.imagem(this.atual, Math.min(1, (.13 - this.troca) / .065)); }
      else this.imagem(this.atual, 1);
      g.globalAlpha = 1; vestir(this);
    } else {                                                   // PNG que falta: fantasma com o nome do arquivo
      g.setLineDash([6, 5]); peca('rgba(255,255,255,.7)', () => caixa(-this.w / 2, -this.h, this.w, this.h, 10), 2); g.setLineDash([]);
      g.fillStyle = COR.tinta; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText(this.id + '.png', 0, -this.h / 2);
    }
    g.restore();
  }
}

// ───────────── Objetos (vetor com luz e borda do próprio tom) ─────────────
function desFarinha() {
  peca(luz('#FFF6E6', -36, 36, .09), () => { g.moveTo(-30, -30); g.bezierCurveTo(-36, 0, -40, 20, -34, 42); g.lineTo(34, 42); g.bezierCurveTo(40, 20, 36, 0, 30, -30); g.closePath(); });
  peca('#EBD6B4', () => { g.moveTo(-33, -44); for (let i = 0; i < 6; i++) g.lineTo(-33 + 11 * (i + .5), i % 2 ? -44 : -38); g.lineTo(33, -44); g.lineTo(30, -26); g.lineTo(-30, -26); g.closePath(); });
  g.strokeStyle = '#C99A4B'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 32); g.lineTo(0, -4); g.stroke();
  g.fillStyle = '#E3B255';
  for (let i = 0; i < 3; i++) for (const l of [-1, 1]) { g.beginPath(); g.ellipse(l * 7, 14 - i * 10, 7.5, 4, l * -.75, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, -13, 4, 7, 0, 0, TAU); g.fill();
}
function desOvo() {
  peca(luz('#FFF0DC', -33, 33, .1), () => { g.moveTo(0, -42); g.bezierCurveTo(26, -42, 36, 0, 33, 14); g.bezierCurveTo(30, 48, -30, 48, -33, 14); g.bezierCurveTo(-36, 0, -26, -42, 0, -42); });
  g.fillStyle = '#EBCDA4'; g.beginPath(); bola(14, 20, 3); bola(20, 8, 2); bola(6, 28, 2.2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-13, -14, 5, 11, .35, 0, TAU); g.fill();
}
function desLeite() {
  peca(luz('#FFFFFF', -28, 28, .09), () => { g.moveTo(-13, -30); g.lineTo(-13, -20); g.bezierCurveTo(-28, -8, -28, 0, -28, 10); g.lineTo(-28, 34); g.arcTo(-28, 43, -18, 43, 9); g.lineTo(18, 43); g.arcTo(28, 43, 28, 34, 9); g.lineTo(28, 10); g.bezierCurveTo(28, 0, 28, -8, 13, -20); g.lineTo(13, -30); g.closePath(); });
  g.fillStyle = '#8FB9D6'; g.beginPath(); g.ellipse(-12, 8, 9, 7, .4, 0, TAU); g.ellipse(13, 24, 10, 8, -.3, 0, TAU); g.ellipse(-14, 32, 6, 5, 0, 0, TAU); g.ellipse(14, 0, 5, 4, 0, 0, TAU); g.fill();
  peca('#5F9AC2', () => caixa(-16, -44, 32, 15, 5));
}
const DES = { farinha: desFarinha, ovo: desOvo, leite: desLeite };

function desTigela(m) {      // m: { dentro:[], mexe:0..1, ang, colher }
  const c = [];
  peca(luz(COR.louca, -60, 60, .1), () => { g.moveTo(-60, 0); g.bezierCurveTo(-58, 34, -44, 60, -28, 66); g.lineTo(28, 66); g.bezierCurveTo(44, 60, 58, 34, 60, 0); g.closePath(); });
  g.save(); g.beginPath(); g.moveTo(-60, 0); g.bezierCurveTo(-58, 34, -44, 60, -28, 66); g.lineTo(28, 66); g.bezierCurveTo(44, 60, 58, 34, 60, 0); g.clip();
  g.strokeStyle = '#8FB9D6'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 16, 60, 20, 0, 0, Math.PI); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.ellipse(0, 28, 58, 20, 0, 0, Math.PI); g.stroke(); g.restore();
  peca('#EFE2CF', () => bola(0, 0, 60, 19));
  g.save(); g.beginPath(); bola(0, 0, 57, 16.5); g.clip();
  const tem = i => m.dentro.includes(i), mexe = m.mexe, en = t => m.entrou ? m.entrou[t] ?? 1 : 1;   // en: quanto cada um já se espalhou
  if (m.dentro.length) {
    if (mexe > 0) { g.fillStyle = m.massa ? corEntre(COR.massa, m.massa, mexe * .85) : COR.massa; g.beginPath(); bola(0, 4, 52, 14); g.fill(); }
    g.globalAlpha = 1 - mexe;
    if (tem('leite')) { const e = suave(en('leite')); g.fillStyle = '#FFFFFF'; g.beginPath(); bola(0, 5, 51 * e, 13 * e); g.fill(); }
    if (tem('farinha')) { const e = quica(en('farinha')); g.save(); g.translate(0, 9); g.scale(mix(.45, 1, e), e); g.translate(0, -9); g.fillStyle = '#FFF6E2'; g.strokeStyle = '#E2CDA8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-44, 8); g.bezierCurveTo(-26, -14, 10, -16, 40, 8); g.bezierCurveTo(20, 18, -20, 18, -44, 8); g.fill(); g.stroke(); g.restore(); }
    if (tem('cafe')) { const e = quica(en('cafe')); g.fillStyle = '#5B3A29'; g.beginPath(); bola(14, 5, 24 * e, 8 * e); g.fill(); }
    if (tem('acucar')) { const e = quica(en('acucar')); g.fillStyle = '#FFFFFF'; g.beginPath(); bola(-18, 6, 22 * e, 7 * e); g.fill(); }
    if (tem('chocolate')) { const e = quica(en('chocolate')); g.fillStyle = '#6B4226'; for (const [x, y] of [[-20, 2], [4, 7], [22, 1], [-4, -2]]) g.fillRect(x - 7 * e, y - 4 * e, 14 * e, 8 * e); }
    if (tem('fruta')) { const e = quica(en('fruta')); g.fillStyle = COR.morango; g.beginPath(); for (const [x, y] of [[-22, 4], [0, 8], [20, 3], [-8, -1], [10, -2]]) bola(x, y, 7 * e, 5 * e); g.fill(); }
    if (tem('ovo')) { const e = en('ovo'), q = quica(e); g.fillStyle = '#FFFDF6'; g.beginPath(); bola(12, 3, 19 * suave(e), 8 * suave(e)); g.fill(); g.fillStyle = '#FFB92E'; g.beginPath(); bola(13, 1 - 9 * (1 - q), 9, 6 * mix(1.3, 1, q)); g.fill(); g.fillStyle = '#FFE09A'; g.beginPath(); bola(10, -1, 2.5, 1.6); g.fill(); }
    g.globalAlpha = 1;
    if (mexe > 0) {                                             // redemoinho
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = m.ang * (1.1 + i * .12) + i * 1.6, r = 1 - i * .2;
        g.strokeStyle = mexe < .95 && i % 2 ? `rgba(255,250,235,${1 - mexe * .7})` : m.massa ? tom(corEntre(COR.massa, m.massa, mexe * .85), -.16) : COR.massaEsc; g.lineWidth = 3.5 - i * .4;
        g.beginPath(); g.ellipse(0, 4, 46 * r, 12 * r, 0, a, a + 2.1 + mexe); g.stroke();
      }
      if (mexe > .75) { g.strokeStyle = `rgba(255,255,255,${(mexe - .75) * 2.6})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(-8, 1, 32, 7, 0, 3.6, 4.9); g.stroke(); }   // lisa e brilhante no fim
    }
  }
  g.restore();
  if (m.luz !== undefined) for (let i = 0; i < 3; i++) peca(i < m.luz ? COR.dica : '#EADCC6', () => bola((i - 1) * 17, 49, 5), 2);   // uma bolinha por ingrediente
  if (m.colher) {
    const ca = m.colherAng ?? m.ang, x = Math.cos(ca) * 30, y = Math.sin(ca) * 8 + 2;
    em(x, y, 1, x * .012, () => desUtil(m.util || 0));
  }
}

function desMorango(r = 10) {
  g.save(); g.scale(r / 10, r / 10);
  peca(luz(COR.morango, -10, 10, .16), () => { g.moveTo(0, 12); g.bezierCurveTo(-7, 9, -12, 0, -10, -5); g.bezierCurveTo(-8, -10, -3, -9, 0, -7); g.bezierCurveTo(3, -9, 8, -10, 10, -5); g.bezierCurveTo(12, 0, 7, 9, 0, 12); }, 2.4);
  g.fillStyle = '#FFE3A3'; g.beginPath(); for (const [x, y] of [[-4, -1], [4, -1], [0, 3], [-3, 6], [3.4, 5.4]]) bola(x, y, 1.1, 1.5); g.fill();
  peca(COR.folha, () => { g.moveTo(0, -13); g.lineTo(2.5, -9); g.lineTo(8, -10); g.lineTo(5, -5.5); g.lineTo(0, -4); g.lineTo(-5, -5.5); g.lineTo(-8, -10); g.lineTo(-2.5, -9); g.closePath(); }, 1.8);
  g.restore();
}

// Bolinhas de glacê: crescem por onde o dedo passa.
const GLACE = [[-34, -39, 13], [34, -39, 13], [-17, -42, 14], [17, -42, 14], [0, -43, 14.5], [-19, -54, 12.5], [19, -54, 12.5], [0, -57, 13.5], [0, -68, 10.5]];
const SOBRE = { 5: 2, 6: 3, 7: 4, 8: 7 };                         // quem se apoia em quem
const altura = (x, tipo) => tipo === 'canela' ? -58 + x * x * .012 : -78 + Math.abs(x) * .72;   // topo do bolo em cada x

// b: { tipo:'forma'|'papel', assado, cob:[0..1], mor:[{x,y,e}], mordidas }. Base em 0,0.
function desBolo(b) {
  g.save();
  for (const [x, y, r] of [[34, -66, 25], [-26, -52, 27]].slice(0, b.mordidas || 0)) {
    g.beginPath(); g.rect(-90, -130, 180, 160); bola(x, y, r); g.clip('evenodd');
  }
  if (b.gr && b.gr !== 1) g.scale(b.gr, b.gr);
  const forma = b.tipo === 'forma', crua = !b.assado, corBolo = b.massa || COR.bolo;
  if (b.prod && !forma) BASES[b.prod](b); else {
  if (b.cresce !== undefined) {                                   // dentro do forno: sobe e doura aos poucos
    const c = suave(b.cresce), h = mix(13, 40, c), w = mix(38, 41, c);
    peca(luz(corEntre(b.massa ? corEntre(COR.massa, b.massa, .85) : COR.massa, corBolo, clamp(b.cresce * 1.7 - .55, 0, 1)), -44, 44, .13), () => { g.moveTo(-w, -26); g.bezierCurveTo(-w - 6 * c, -26 - h, w + 6 * c, -26 - h, w, -26); g.closePath(); });
  } else if (crua) peca(luz(b.massa ? corEntre(COR.massa, b.massa, .85) : COR.massa, -40, 40, .1), () => { g.moveTo(-38, -26); g.bezierCurveTo(-38, -39, 38, -39, 38, -26); g.closePath(); });
  else {
    peca(luz(corBolo, -44, 44, .14), () => { g.moveTo(-41, -26); g.bezierCurveTo(-48, -48, -24, -56, 0, -56); g.bezierCurveTo(24, -56, 48, -48, 41, -26); g.closePath(); });
    g.fillStyle = b.massa ? tom(b.massa, .22) : '#EDB878'; g.beginPath(); g.ellipse(-14, -46, 12, 4, -.25, 0, TAU); g.fill();
  }
  const fundo = () => { g.moveTo(-40, -28); g.lineTo(40, -28); g.lineTo(29, 0); g.lineTo(-29, 0); g.closePath(); };
  peca(luz(forma ? '#A9B4BF' : b.papel || '#BFE0DC', -40, 40, .12), fundo);
  g.save(); g.beginPath(); fundo(); g.clip();
  g.strokeStyle = forma ? '#8894A1' : '#FFFFFF'; g.lineWidth = forma ? 2.5 : 5;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 12, -28); g.lineTo(i * 8.7, 0); g.stroke(); }
  g.restore(); peca(null, fundo);
  if (forma) peca('#BCC6CF', () => caixa(-44, -32, 88, 8, 4));
  }
  const cob = b.cob;
  if (cob && b.cobertura === 'canela') {
    g.save(); g.beginPath(); g.moveTo(-41, -26); g.bezierCurveTo(-48, -48, -24, -56, 0, -56); g.bezierCurveTo(24, -56, 48, -48, 41, -26); g.clip();
    g.fillStyle = b.calda ? '#C9822B' : '#9C5426'; g.beginPath();
    GLACE.forEach(([x, , q], i) => { if (cob[i] > .05) bola(x, -54 + Math.abs(x) * .22, (q + 3) * cob[i], (q - 3) * cob[i]); }); g.fill();
    g.fillStyle = b.calda ? 'rgba(255,226,160,.75)' : '#6F3714'; g.beginPath();
    for (let i = 0; i < 26; i++) { const x = ((i * 37) % 78) - 39, c = cob[Math.abs(x) > 27 ? (x < 0 ? 0 : 1) : Math.abs(x) > 9 ? (x < 0 ? 2 : 3) : 4]; if (c > .35) bola(x, -50 + ((i * 13) % 17), 1.5); }
    g.fill(); g.restore();
    peca(null, () => { g.moveTo(-41, -28); g.bezierCurveTo(-48, -48, -24, -56, 0, -56); g.bezierCurveTo(24, -56, 48, -48, 41, -28); });
  } else if (cob && cob.some(v => v > 0)) {
    const gl = GLACES[b.glace || 0];
    for (const q of b.gotas || []) peca(gl.cor, () => caixa(q.x - 3.5, -36, 7, 8 + q.len * suave(q.t), 3.5), 2);   // escorre um pouco antes de assentar
    g.fillStyle = tom(gl.esc, -.2); g.beginPath(); GLACE.forEach(([x, y, r], i) => { if (cob[i] > .05) bola(x, y, r * cob[i] + 2.2); }); g.fill();
    g.fillStyle = luz(gl.cor, -86, -28, .2, true); g.beginPath(); GLACE.forEach(([x, y, r], i) => { if (cob[i] > .05) bola(x, y, r * cob[i]); }); g.fill();
    g.strokeStyle = gl.esc; g.lineWidth = 3; g.lineCap = 'round';
    GLACE.forEach(([x, y, r], i) => { if (cob[i] > .6) { g.beginPath(); g.arc(x, y - 2, r * cob[i] * .72, .5, 2.2); g.stroke(); } });
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); for (const i of [2, 5, 7]) if (cob[i] > .8) bola(GLACE[i][0] - 4, GLACE[i][1] - 6, 3, 2); g.fill();
  }
  desDec(b);
  for (const m of b.mor || []) em(m.x, m.y, m.e ?? 1, m.x * .012, () => desEnfeite(b.enfeite, 10.5));
  g.restore();
}
const COB_CHEIA = GLACE.map(() => 1);
function lugares(c) {                                            // onde ficam os enfeites no desenho do pedido
  const xs = { 1: [0], 2: [-15, 15], 3: [-21, 0, 21], 4: [-30, -10, 10, 30], 5: [-30, -15, 0, 15, 30] }[c.quantos];
  return xs.map(x => ({ x, y: altura(x, c.cobertura) - 3 }));
}
const docePronto = c => ({ tipo: 'papel', prod: c.prod, calda: c.calda, glace: c.glace || 0, massa: c.massaR || (c.prod ? PROD[c.prod].massa : null), papel: c.papel, assado: 1, cob: COB_CHEIA, cobertura: c.cobertura, enfeite: c.enfeite, mor: lugares(c) });
function doceFeito(c) {                                          // o bolo como a criança fez, para o álbum
  const b = bolos.find(q => q.cliente === c.id) || {}, d = docePronto(comReceita(c, b.receita));
  d.glace = Number.isInteger(b.glace) && b.glace >= 0 && b.glace < GLACES.length ? b.glace : 0;
  if (Object.values(MASSAS).includes(b.massa)) d.massa = b.massa;
  if (Array.isArray(b.dec) && ITEM[b.dec[0]] && ITEM[b.dec[0]].grupo === 'dec') d.dec = { tipo: b.dec[0], n: clamp(Math.floor(+b.dec[1]) || 0, 0, 5) };
  if (Array.isArray(b.mor) && b.mor.length) d.mor = b.mor.slice(0, 6).map(v => { const x = clamp(+v || 0, -31, 31); return { x, y: altura(x, c.cobertura) - 3 }; });
  return d;
}
function desPau(r) {                                             // pau de canela
  g.save(); g.scale(r / 10, r / 10); g.rotate(.35);
  peca('#B5672F', () => caixa(-5.5, -17, 11, 30, 4), 2.4);
  g.strokeStyle = '#7A3F18'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-1, -10); g.lineTo(-1, 9); g.stroke();
  peca('#D98E4F', () => bola(0, -16, 5.5, 3.2), 2); g.beginPath(); g.arc(.5, -16, 1.8, 0, 4.4); g.lineWidth = 1.4; g.stroke();
  g.restore();
}
function desEnfeite(tipo, r) { if (tipo === 'pau') desPau(r); else if (tipo === 'confeito') { peca(luz('#8FB9D6', -r, r, .2), () => bola(0, 0, r * .82), 2.2); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); bola(-r * .3, -r * .3, r * .22, r * .14); g.fill(); } else if (tipo === 'cereja') desCereja(r); else if (tipo === 'velinha') desVelinha(r); else if (tipo === 'granulado' || tipo === 'confeitos') desPunhado(r, tipo === 'granulado'); else desMorango(r); }
function desCanela() {                                           // polvilhador; a tampa furada fica em 0,-41
  peca('#D98E4F', () => { g.moveTo(-17, -20); g.lineTo(17, -20); g.lineTo(20, 40); g.lineTo(-20, 40); g.closePath(); });
  g.save(); g.scale(.9, .9); g.translate(0, 14); g.rotate(.5); peca('#FFF3E0', () => bola(0, 0, 15, 15), 2.5); g.restore();
  em(0, 14, .62, 0, () => desPau(10));
  peca('#C9D2DA', () => { g.moveTo(-19, -20); g.bezierCurveTo(-19, -46, 19, -46, 19, -20); g.closePath(); });
  g.fillStyle = COR.tinta; g.beginPath(); for (const [x, y] of [[-8, -30], [0, -34], [8, -30], [-3, -27], [4, -26]]) bola(x, y, 1.7); g.fill();
}
function desXicara() {
  g.lineWidth = 9; g.strokeStyle = COR.tinta; g.beginPath(); g.arc(13, 0, 8, -1.4, 1.4); g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#8FB9D6'; g.stroke();
  peca('#8FB9D6', () => { g.moveTo(-14, -12); g.lineTo(14, -12); g.bezierCurveTo(14, 8, 8, 14, 0, 14); g.bezierCurveTo(-8, 14, -14, 8, -14, -12); });
  peca('#7A4A2B', () => bola(0, -12, 14, 4), 2.5);
}
function desVapor(x, y, t, forca = 1) {
  g.lineCap = 'round'; g.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    const p = (t * .5 + (i + 1) / 3) % 1; g.strokeStyle = `rgba(255,255,255,${Math.sin(p * Math.PI) * .85 * forca})`;
    const yy = y - p * 22, xx = x + i * 14; g.beginPath(); g.moveTo(xx, yy); g.bezierCurveTo(xx - 7, yy - 7, xx + 7, yy - 12, xx, yy - 20); g.stroke();
  }
}

function desMoeda(r) {
  peca(luz('#F7C948', -r, r, .22), () => bola(0, 0, r), 2.4);
  g.strokeStyle = '#D99A1C'; g.lineWidth = r * .16; g.beginPath(); bola(0, 0, r * .6); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-r * .3, -r * .35, r * .2, r * .1, -.6, 0, TAU); g.fill();
}
function desEstrelaOuro(r, cheia) { peca(cheia ? luz('#F7C948', -r, r, .2, true) : '#EFE3D0', () => { FELTRO.estrela.traco(r); g.closePath(); }, 4); }
function desPrato() {
  peca(luz('#FFFFFF', -51, 51, .08), () => bola(0, 0, 51, 10));
  g.strokeStyle = COR.rosa; g.lineWidth = 2.5; g.beginPath(); bola(0, -1, 41, 6.5); g.stroke();
}
function desSaco(i = 0) {       // ponta em 0,40
  const gl = GLACES[i];
  peca(gl.esc, () => { g.moveTo(-12, -30); g.bezierCurveTo(-22, -44, 22, -44, 12, -30); g.closePath(); });
  peca(luz(gl.cor, -30, 30, .14), () => { g.moveTo(-14, -30); g.bezierCurveTo(-34, -18, -28, 4, -7, 28); g.lineTo(7, 28); g.bezierCurveTo(28, 4, 34, -18, 14, -30); g.closePath(); });
  g.strokeStyle = gl.esc; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, -18); g.quadraticCurveTo(15, -4, 5, 14); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-15, -16); g.quadraticCurveTo(-18, -6, -12, 2); g.stroke();
  peca('#C9D2DA', () => { g.moveTo(-8, 26); g.lineTo(8, 26); g.lineTo(3, 41); g.lineTo(-3, 41); g.closePath(); });
}
function desPote(n, tipo) {
  const L = [[-15, -4], [15, -4], [0, -8], [-8, -20], [9, -20], [0, -30]];
  for (let i = Math.min(n, 6) - 1; i >= 0; i--) em(L[i][0], L[i][1], 1, (i - 2) * .18, () => desEnfeite(tipo, 11.5));
  peca(luz(COR.louca, -31, 31, .1), () => { g.moveTo(-31, 0); g.bezierCurveTo(-30, 26, -20, 38, -14, 40); g.lineTo(14, 40); g.bezierCurveTo(20, 38, 30, 26, 31, 0); g.closePath(); });
  g.strokeStyle = tipo === 'pau' ? '#D98E4F' : COR.folha; g.lineWidth = 4; g.beginPath(); g.moveTo(-26, 13); g.quadraticCurveTo(0, 19, 26, 13); g.stroke();
}
function desChama(acesa, t) {
  if (acesa <= 0) { peca('#59636F', () => { g.moveTo(0, -9); g.bezierCurveTo(9, -1, 8, 9, 0, 9); g.bezierCurveTo(-8, 9, -9, -1, 0, -9); }, 2); return; }
  const f = 1 + Math.sin(t * 11) * .07;
  g.save(); g.scale(acesa / Math.sqrt(f), acesa * f);
  peca(COR.brasa, () => { g.moveTo(1, -14); g.bezierCurveTo(12, -3, 11, 10, 0, 10); g.bezierCurveTo(-11, 10, -11, -1, -5, -5); g.bezierCurveTo(-3, -2, 0, -5, 1, -14); }, 2.4);
  g.fillStyle = '#FFE08A'; g.beginPath(); g.moveTo(0, -3); g.bezierCurveTo(6, 3, 5, 8, 0, 8); g.bezierCurveTo(-5, 8, -5, 3, 0, -3); g.fill(); g.restore();
}
// o: { porta 0..1, chamas:[a,b,c], quente 0..1, dentro: fn, brilha, pulsa }
function desForno(o) {                                            // canto em 0,0 ; 150 x 200
  g.fillStyle = COR.madeiraEsc; for (const x of [16, 116]) { g.beginPath(); caixa(x, 190, 18, 12, 3); g.fill(); g.lineWidth = 2; g.strokeStyle = tom(COR.madeiraEsc, -.3); g.stroke(); }
  const corF = o.cor || COR.forno, q1 = o.frio ? '120,190,255' : '255,155,61';
  peca(luz(corF, 0, 150, .15), () => caixa(0, 0, 150, 194, 14));
  if (o.pedra) { g.save(); g.beginPath(); caixa(2, 2, 146, 190, 12); g.clip(); for (let i = 0; i < 22; i++) { const x = (i * 53) % 150, y = (i * 37) % 194; g.fillStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(90,70,50,.16)'; g.beginPath(); caixa(x - 14, y - 9, 26 + (i % 3) * 6, 17, 7); g.fill(); } g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); caixa(5, 5, 140, 8, 4); g.fill();
  peca('#838F9E', () => caixa(10, 11, 130, 33, 10), 2.5);
  for (let i = 0; i < 3; i++) em(35 + i * 40, 29, 1 + (o.pulsa && !o.chamas[i] ? Math.sin(o.pulsa * Math.PI * 3) ** 2 * .45 : 0), 0, () => o.frio ? desFloco(o.chamas[i]) : desChama(o.chamas[i], relogio + i));
  peca('#33262A', () => caixa(16, 53, 118, 98, 9));
  g.save(); g.beginPath(); caixa(17.5, 54.5, 115, 95, 8); g.clip();
  if (o.quente > 0) { const d = g.createLinearGradient(0, 150, 0, 54); d.addColorStop(0, `rgba(${q1},${.95 * o.quente})`); d.addColorStop(1, `rgba(${q1},${.25 * o.quente})`); g.fillStyle = d; g.fillRect(16, 53, 118, 98); }
  g.strokeStyle = '#8894A1'; g.lineWidth = 3; g.beginPath(); g.moveTo(18, 143); g.lineTo(132, 143); g.stroke();
  if (o.dentro) o.dentro();
  g.restore();
  // porta: dobradiça embaixo
  const p = o.porta, y0 = 151, topo = p < .5 ? mix(53, 151, p * 2) : mix(151, 178, (p - .5) * 2), ab = p < .5 ? p * 8 : 4 + (p - .5) * 14;
  const tr = d => { const a = mix(topo, y0, d), l = ab * (1 - d); g.moveTo(16 + d * 14 - l, a); g.lineTo(134 - d * 14 + l, a); };
  if (Math.abs(topo - y0) > 3) {
    peca(p < .5 ? '#7D8998' : '#98A3B0', () => { g.moveTo(16 - ab, topo); g.lineTo(134 + ab, topo); g.lineTo(134, y0); g.lineTo(16, y0); g.closePath(); });
    if (p < .3) {
      const h = y0 - topo;
      g.save(); g.beginPath(); caixa(30, topo + h * .27, 90, h * .6, 8 * (1 - p)); g.fillStyle = '#4A3B40'; g.fill(); g.clip();
      if (o.quente > 0) { g.fillStyle = `rgba(${q1},${.8 * o.quente})`; g.fillRect(16, 53, 118, 98); }
      if (o.dentro && p < .06) o.dentro();
      g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(44, 53); g.lineTo(62, 53); g.lineTo(38, 151); g.lineTo(20, 151); g.fill();
      g.restore(); peca(null, () => caixa(30, topo + h * .27, 90, h * .6, 8 * (1 - p)));
      peca('#D5DCE3', () => caixa(38, topo + 9 * (1 - p), 74, 8, 4), 2.5);
    } else tr(0);
  }
  peca('#5F6B7A', () => caixa(16, 160, 118, 24, 7), 2.5);
  peca('#D5DCE3', () => caixa(56, 168, 38, 7, 3.5), 2);
}
const FELTRO = {
  estrela: { cor: COR.rosa, traco(r) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? .52 : 1) * r; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } } },
  lua: { cor: '#F7C65B', traco(r) { g.arc(r * .12, 0, r, -1, 1, true); g.quadraticCurveTo(-r * .5, 0, r * .66, -r * .84); } },
  coracao: { cor: '#9CC96F', traco(r) { g.moveTo(0, r * .9); g.bezierCurveTo(-r * 1.5, -r * .1, -r * .8, -r * 1.15, 0, -r * .5); g.bezierCurveTo(r * .8, -r * 1.15, r * 1.5, -r * .1, 0, r * .9); } }
};
function desAdesivo(tipo, r) {
  const f = FELTRO[tipo], p = k => { f.traco(r * k); g.closePath(); }, ox = tipo === 'lua' ? -r * .4 : 0;
  g.lineJoin = 'round';
  g.lineWidth = r * .42; g.strokeStyle = tom(f.cor, -.5); g.beginPath(); p(.82); g.stroke();
  g.lineWidth = r * .24; g.strokeStyle = g.fillStyle = f.cor; g.beginPath(); p(.82); g.stroke(); g.fill();
  g.setLineDash([r * .15, r * .12]); g.lineWidth = Math.max(1.5, r * .07); g.strokeStyle = '#FFFFFF'; g.beginPath(); p(.72); g.stroke(); g.setLineDash([]);
  g.fillStyle = COR.tinta; g.beginPath(); bola(ox - r * .16, -r * .02, r * .055, r * .08); bola(ox + r * .16, -r * .02, r * .055, r * .08); g.fill();
  g.lineWidth = r * .06; g.lineCap = 'round'; g.strokeStyle = COR.tinta; g.beginPath(); g.arc(ox, r * .08, r * .11, .2, Math.PI - .2); g.stroke();
}

// ───────────── Botões ─────────────
function botao(b, esc, cor, icone) {
  em(b.x + b.w / 2, b.y + b.h / 2, esc, 0, () => {
    g.fillStyle = 'rgba(59,42,32,.2)'; g.beginPath(); caixa(-b.w / 2, -b.h / 2 + 4, b.w, b.h, b.w * .32); g.fill();
    peca(ehHex(cor) ? luz(cor, -b.h / 2, b.h / 2, .07, true) : cor, () => caixa(-b.w / 2, -b.h / 2, b.w, b.h, b.w * .32));
    g.scale(b.w / 56, b.w / 56); g.lineCap = g.lineJoin = 'round'; icone();
  });
}
function icSom() {
  peca(COR.tinta, () => { g.moveTo(-15, -5); g.lineTo(-9, -5); g.lineTo(-1, -12); g.lineTo(-1, 12); g.lineTo(-9, 5); g.lineTo(-15, 5); g.closePath(); }, 2);
  g.lineWidth = 3.4;
  if (somLigado) { g.beginPath(); g.arc(1, 0, 8, -.8, .8); g.stroke(); g.beginPath(); g.arc(1, 0, 15, -.8, .8); g.stroke(); }
  else { g.strokeStyle = COR.morango; g.lineWidth = 4; g.beginPath(); g.moveTo(6, -6); g.lineTo(17, 6); g.moveTo(17, -6); g.lineTo(6, 6); g.stroke(); }
}
function icAlbum() {
  peca(COR.rosa, () => caixa(-17, -18, 34, 36, 5));
  g.fillStyle = COR.rosaEsc; g.fillRect(-15.5, -16.5, 7, 33); g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -17); g.lineTo(-8, 17); g.stroke();
  peca('#FFFFFF', () => caixa(-3, -10, 16, 19, 3), 2); em(5, 6, .17, 0, () => desBolo({ tipo: 'papel', assado: 1, cob: COB_CHEIA }));
}
function icDeNovo() {
  g.lineWidth = 6; g.strokeStyle = COR.tinta; g.beginPath(); g.arc(0, 1, 13, -.35, Math.PI * 1.5); g.stroke();
  g.fillStyle = COR.tinta; g.beginPath(); g.moveTo(-2, -20); g.lineTo(11, -12); g.lineTo(-2, -3); g.closePath(); g.fill();
}
function icVolta() { g.lineWidth = 6; g.strokeStyle = COR.tinta; g.beginPath(); g.moveTo(14, 0); g.lineTo(-13, 0); g.moveTo(-3, -11); g.lineTo(-14, 0); g.lineTo(-3, 11); g.stroke(); }

// ───────────── Cenário ─────────────
let fundo = null;
const vista = { k: 1, ox: 0, oy: 0, px: 1, esq: 0, dir: LARG, topo: 0, base: ALT };
function pintarCenario() {
  const { esq, dir, topo, base } = vista, x0 = esq - 2, w = dir - esq + 4;
  // parede
  let d = g.createLinearGradient(0, topo, 0, 350); d.addColorStop(0, '#FCF0E0'); d.addColorStop(1, '#F0DBC0');
  g.fillStyle = d; g.fillRect(x0, topo - 2, w, base - topo + 4);
  const D = loja.usa.deco;
  if (D.papel) {                                                  // papel de parede xadrez
    g.fillStyle = 'rgba(242,160,181,.2)';
    for (let x = Math.floor(x0 / 44) * 44; x < dir; x += 44) g.fillRect(x, topo - 2, 22, 352 - topo);
    for (let y = Math.floor(topo / 44) * 44; y < 350; y += 44) g.fillRect(x0, y, w, 22);
  } else {
    g.fillStyle = 'rgba(206,160,116,.12)';
    for (let x = Math.floor(x0 / 44) * 44; x < dir; x += 44) g.fillRect(x, topo - 2, 22, 352 - topo);
    g.fillStyle = 'rgba(206,160,116,.28)';
    for (let x = Math.floor(x0 / 44) * 44, i = 0; x < dir; x += 22, i++) for (let y = Math.floor(topo / 44) * 44 + (i % 2) * 22; y < 330; y += 44) { g.beginPath(); bola(x + 11, y, 2.2); g.fill(); }
  }
  // varal de pompons de lã
  const fio = x => 14 + Math.sin((x - x0) / 150 * Math.PI) ** 2 * 15;
  g.strokeStyle = '#B98A5A'; g.lineWidth = 1.6; g.beginPath(); for (let x = x0; x <= dir + 6; x += 6) g[x === x0 ? 'moveTo' : 'lineTo'](x, fio(x)); g.stroke();
  const lans = [COR.rosa, COR.dica, '#8FB9D6', '#9CC96F', '#F3B27A', '#C9A7E0'];
  for (let n = Math.floor(x0 / 30); n * 30 + 15 < dir; n++) { const x = n * 30 + 15; pompom(x, fio(x) + 8, 7 + (((n % 3) + 3) % 3), lans[((n % 6) + 6) % 6]); }
  // janela
  peca(luz(COR.madeira, 30, 172, .12), () => { g.moveTo(30, 274); g.lineTo(30, 208); g.bezierCurveTo(30, 132, 172, 132, 172, 208); g.lineTo(172, 274); g.closePath(); });
  const vidro = () => { g.moveTo(40, 266); g.lineTo(40, 208); g.bezierCurveTo(40, 146, 162, 146, 162, 208); g.lineTo(162, 266); g.closePath(); };
  d = g.createLinearGradient(0, 150, 0, 266); d.addColorStop(0, '#A9DCF2'); d.addColorStop(1, '#EAF6EE');
  peca(d, vidro, 2);
  g.save(); g.beginPath(); vidro(); g.clip();
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); bola(72, 196, 16, 9); bola(88, 190, 14, 10); bola(103, 198, 15, 8); bola(134, 228, 12, 6); bola(145, 224, 10, 7); g.fill();
  g.fillStyle = '#A5D089'; g.beginPath(); bola(62, 272, 46, 20); g.fill(); g.fillStyle = '#8FC274'; g.beginPath(); bola(140, 276, 52, 20); g.fill();
  g.restore();
  g.strokeStyle = tom(COR.madeira, -.08); g.lineWidth = 5; g.beginPath(); g.moveTo(101, 152); g.lineTo(101, 266); g.moveTo(40, 214); g.lineTo(162, 214); g.stroke();
  peca(luz(COR.madeira, 22, 180, .12), () => caixa(22, 266, 158, 11, 5));
  if (D.cortina) {
    for (const l of [0, 1]) { const X = x => l ? 202 - x : x; peca(luz('#F2A0B5', 20, 182, .1), () => { g.moveTo(X(20), 134); g.lineTo(X(78), 134); g.quadraticCurveTo(X(74), 196, X(42), 218); g.lineTo(X(48), 276); g.lineTo(X(20), 276); g.closePath(); });
      g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); for (const [x, y] of [[32, 152], [52, 160], [36, 180], [30, 206], [34, 240], [40, 260], [60, 144]]) bola(X(x), y, 2.4); g.fill();
      peca('#FFD166', () => caixa(X(42) - 9, 212, 18, 9, 4), 2); }
    peca(luz(COR.madeiraEsc, 126, 136, .14, true), () => caixa(12, 126, 178, 9, 4.5)); pompom(12, 130, 7, COR.dica); pompom(190, 130, 7, COR.dica);
  }
  if (D.quadro) {
    g.strokeStyle = '#B98A5A'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(488, 64); g.lineTo(512, 46); g.lineTo(536, 64); g.stroke(); pompom(512, 46, 4, COR.dica);
    g.fillStyle = 'rgba(90,50,25,.14)'; g.beginPath(); caixa(474, 64, 76, 64, 6); g.fill();
    peca(luz(COR.madeira, 472, 552, .12), () => caixa(472, 60, 80, 64, 7)); peca('#FFF6E9', () => caixa(481, 69, 62, 46, 3), 2);
    g.save(); g.translate(512, 110); g.scale(.36, .36); desBolo({ tipo: 'papel', assado: 1, cob: COB_CHEIA, cobertura: 'glace', mor: [{ x: 0, y: -80 }] }); g.restore();
  }
  if (D.luminaria) {
    g.strokeStyle = COR.tinta; g.lineWidth = 2; g.beginPath(); g.moveTo(330, topo - 2); g.lineTo(330, 84); g.stroke();
    d = g.createRadialGradient(330, 118, 4, 330, 118, 92); d.addColorStop(0, 'rgba(255,220,130,.5)'); d.addColorStop(1, 'rgba(255,220,130,0)'); g.fillStyle = d; g.fillRect(238, 26, 184, 184);
    peca(luz('#F3B27A', 304, 356, .14), () => { g.moveTo(318, 82); g.lineTo(342, 82); g.lineTo(358, 112); g.lineTo(302, 112); g.closePath(); }); peca('#FFE9AE', () => bola(330, 114, 9, 6), 2);
  }
  // prateleira de potes
  g.fillStyle = 'rgba(120,80,50,.13)'; g.fillRect(202, 225, 222, 7);
  for (const [x, cor, h] of [[222, '#E79AA6', 30], [258, '#F1CF86', 36], [296, '#B7D6A4', 28], [332, '#D7B08A', 34], [368, '#9CC3D9', 30]]) {
    peca(luz('#F6F8F6', x - 13, x + 13, .08), () => caixa(x - 13, 216 - h, 26, h, 7), 2);
    g.fillStyle = cor; g.beginPath(); caixa(x - 10, 216 - h * .62, 20, h * .62 - 3, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 9, 216 - h + 5, 3, h - 12);
    peca(luz(cor, x - 11, x + 11, .12), () => caixa(x - 11, 216 - h - 5, 22, 7, 3), 2);
  }
  peca(luz('#D98E6A', 394, 418, .12), () => { g.moveTo(393, 198); g.lineTo(419, 198); g.lineTo(415, 216); g.lineTo(397, 216); g.closePath(); }, 2);
  pompom(399, 190, 8, '#8DBF6E'); pompom(411, 184, 9, '#7FB562'); pompom(415, 194, 7, '#9CC97C');
  peca(luz(COR.madeira, 196, 428, .1), () => caixa(196, 216, 232, 9, 4));
  g.fillStyle = COR.madeiraEsc; for (const x of [212, 400]) { g.beginPath(); g.moveTo(x, 225); g.lineTo(x + 13, 225); g.lineTo(x + 6.5, 237); g.fill(); }
  // azulejo atrás do forno
  g.save(); g.beginPath(); g.rect(424, 138, 284, 210); g.clip();
  d = g.createLinearGradient(0, 138, 0, 348); d.addColorStop(0, '#FFFFFF'); d.addColorStop(1, '#F5ECDF');
  g.fillStyle = d; g.fillRect(424, 138, 284, 210);
  g.strokeStyle = 'rgba(214,190,160,.75)'; g.lineWidth = 1.6; g.beginPath();
  for (let y = 138, l = 0; y < 350; y += 22, l++) { g.moveTo(424, y); g.lineTo(708, y); for (let x = 424 + (l % 2) * 20; x < 708; x += 40) { g.moveTo(x, y); g.lineTo(x, y + 22); } }
  g.stroke(); g.restore();
  peca(null, () => { g.moveTo(424, 346); g.lineTo(424, 138); g.lineTo(708, 138); g.lineTo(708, 346); }, 2.4);
  // passagem do Unicórsio
  peca(luz(COR.madeira, 594, 702, .12), () => caixa(594, 150, 108, 172, 12));
  d = g.createLinearGradient(0, 158, 0, 318); d.addColorStop(0, '#5E4336'); d.addColorStop(1, '#8D6650');
  peca(d, () => caixa(602, 158, 92, 160, 8), 2);
  g.fillStyle = 'rgba(255,209,140,.2)'; g.beginPath(); bola(648, 236, 40, 66); g.fill();
  // piso do lado do cliente e balcão
  g.fillStyle = D.piso ? '#E4F0F5' : '#E8C1AB'; g.fillRect(704, 346, dir - 700, base - 340);
  g.fillStyle = D.piso ? 'rgba(110,165,200,.5)' : 'rgba(196,132,104,.32)'; for (let x = 704, i = 0; x < dir + 30; x += 30, i++) for (let j = 0; j < Math.ceil((base - 346) / 22); j++) if ((i + j) % 2) g.fillRect(x, 346 + j * 22, 30, 22);
  peca(luz(COR.madeiraEsc, 318, 360, .14, true), () => g.rect(712, 318, dir - 700, 42));
  g.strokeStyle = 'rgba(84,56,38,.28)'; g.lineWidth = 2; g.beginPath(); for (let x = 738; x < dir; x += 26) { g.moveTo(x, 322); g.lineTo(x, 358); } g.stroke();
  peca(luz(COR.madeira, 296, 322, .16, true), () => caixa(702, 296, dir - 680, 26, 7));
  // bancada
  d = g.createLinearGradient(0, 344, 0, Math.max(base, 392)); d.addColorStop(0, '#E0AA7C'); d.addColorStop(.14, '#CF9163'); d.addColorStop(1, '#B4794B');
  peca(d, () => caixa(x0 - 20, 344, 708 - x0 + 20, base - 344 + 20, 7));
  g.fillStyle = 'rgba(255,238,205,.4)'; g.fillRect(x0, 346, 704 - x0, 3.5);
  g.strokeStyle = 'rgba(130,84,46,.3)'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath();
  for (let x = Math.floor(x0 / 70) * 70, i = 0; x < 680; x += 70, i++) { const y = 360 + (i % 3) * 9; g.moveTo(x, y); g.quadraticCurveTo(x + 24, y + (i % 2 ? 2 : -2), Math.min(694, x + 48), y); }
  g.stroke();
  // a luz da janela atravessa a cozinha
  d = g.createLinearGradient(150, 170, 470, 400); d.addColorStop(0, 'rgba(255,240,200,.36)'); d.addColorStop(1, 'rgba(255,240,200,0)');
  g.fillStyle = d; g.beginPath(); g.moveTo(166, 152); g.lineTo(172, 268); g.lineTo(440, 402); g.lineTo(640, 402); g.closePath(); g.fill();
  // cantos mais escuros e fibras de lã por cima de tudo
  d = g.createRadialGradient(410, 215, 210, 410, 215, 650); d.addColorStop(0, 'rgba(90,50,25,0)'); d.addColorStop(1, 'rgba(90,50,25,.3)');
  g.fillStyle = d; g.fillRect(x0, topo - 2, w, base - topo + 4);
  g.lineWidth = .7;
  for (let i = 0; i < 2600; i++) {
    const x = x0 + Math.random() * w, y = topo + Math.random() * (base - topo), a = Math.random() * TAU, l = 3 + Math.random() * 5;
    g.strokeStyle = i % 2 ? 'rgba(255,255,255,.075)' : 'rgba(110,70,40,.05)';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .9) * l * 1.6, y + Math.sin(a + .9) * l * 1.6); g.stroke();
  }
}
function frentePassagem() { peca(luz(COR.madeira, 312, 324, .14, true), () => caixa(588, 312, 120, 12, 5)); }

// ───────────── Câmera ─────────────
// Um passo por vez: a câmera chega perto da peça da vez e desliza de um passo para o outro.
const cam = { x: 600, y: 234, z: 1.25, mexe: 0 };
function alvoCamera() {
  if (F.foco) return F.foco;
  switch (F.estado) {
    case 'chegada': return F.cliente.chega === 'teto' && F.vira ? [LARG / 2, ALT / 2, 1] : [600, 234, 1.25];
    case 'ingrediente': case 'mistura': return [250, 268, 1.6];
    case 'forno': return [480, 272, 1.65];
    case 'decora': case 'entrega': return [566, 260, 1.5];
  }
  return [LARG / 2, ALT / 2, 1];
}
function andarCamera(dt) {
  const [ax, ay, az] = alvoCamera(), x = cam.x, y = cam.y, z = cam.z;
  mola(cam, 'x', ax, dt, 5); mola(cam, 'y', ay, dt, 5); mola(cam, 'z', az, dt, 5);
  cam.z = Math.max(1, cam.z);
  const mw = (vista.dir - vista.esq) / 2 / cam.z, mh = (vista.base - vista.topo) / 2 / cam.z;      // nunca mostra fora do cenário
  cam.x = clamp(cam.x, vista.esq + mw, vista.dir - mw); cam.y = clamp(cam.y, vista.topo + mh, vista.base - mh);
  cam.mexe = Math.abs(cam.x - x) + Math.abs(cam.y - y) + Math.abs(cam.z - z) * 200;
}
const daTela = (tx, ty) => ({ x: cam.x + (tx - LARG / 2) / cam.z, y: cam.y + (ty - ALT / 2) / cam.z, tx, ty });
const naTela = (x, y) => ({ x: LARG / 2 + (x - cam.x) * cam.z, y: ALT / 2 + (y - cam.y) * cam.z });

// ───────────── A fase ─────────────
const bun = new Bicho('bun', 372, 376), uni = new Bicho('unicorcio', 648, 316);
const CLI = CLIENTES.map(c => new Bicho(c.bicho, 762, 388));
let cli = CLI[0], vez = 0;
const chave = c => c.id;
const entregue = c => bolos.some(b => b.cliente === c.id);
function primeiroCliente() { return Math.max(0, CLIENTES.findIndex(c => disponivel(c) && !entregue(c))); }   // segue de onde o álbum parou
let F, tela_ = 'cozinha', seguras = new Map(), girar = false, pronto = false;

function novaFase(qual = vez) {
  vez = qual; cli = CLI[vez];
  anims = []; pingos = []; seguras.clear();
  const c0 = CLIENTES[vez], c = comReceita(c0, sortearReceita()); ultimaReceita = c.receita;
  c.quantos = clamp(c.quantos + dif().mais, 1, dif().max);   // a Jolie pede até 3 enfeites; a Cecília, um a mais, até 5
  F = {
    cliente: c, estado: 'chegada', parado: 0, dica: null,
    quadros: QUADROS.map(() => ({ v: 0, aceso: 0, rep: 0 })), vira: c.chega === 'teto' ? 1 : 0, fios: 0, balao: 0, sono: 0, dorme: 0,
    ing: -1, ingV: { x: INGR.x, y: INGR.y, e: 0 }, ocupado: false, caindo: null,
    dentro: [], mexe: 0, ang: -1, passosMexe: 0, treme: 0, sujo: 0, luz: 0,
    forma: null, porta: 0, chamas: [0, 0, 0], quente: 0, assa: 0, pulsaCh: 0, plim: 0, espiando: false,
    bolo: null, prat: 0, saco: { x: 0, y: 0, i: 0, giro: 0, passadas: 0, ativo: false, vira: 0 }, noPote: c.quantos + 2, cobriu: false, brilhaPrato: 0,
    voando: [], estrela: null, botoes: 0, estala: {},
    compacto: 0, foco: null, roubo: null, roubou: false, provou: false, feito: null,
    giro: 0, vg: 0, soltos: [], espantou: false, premio: null, entrou: {},
    sacos: sacosDe(c), dec: loja.usa.dec, massa: c.massaR || (c.prod ? PROD[c.prod].massa : loja.usa.massa ? MASSAS[loja.usa.massa] : null), decVoa: 0,
    rolo: null, autoProx: 0, fala: null, bunX: 336, bunLado: -1, servir: null, glaceBun: false, ja: entregue(c0), pressa: 0, assaAnim: null,
    dist: 0, distOn: false, vezesDist: 0, tempo: 0, desafio: vez === desafioDoDia() && desafioAberto()
  };
  for (const b of [bun, uni, cli]) { b.x = b.casa.x; b.y = b.casa.y; b.lado = b.ladoV = 1; b.gesto = null; b.marcha = false; b.esc = 1; b.giro = 0; b.visivel = true; b.antes = null; }
  uni.fora = false; cli.lento = false;
  CHEGADAS[c.chega](Math.max(vista.dir, LARG) + 70);
  bun.x = 336; bun.marcha = false; bun.lado = -1;
  figuras = {};                                                   // o pedido muda a cada vez: os quadrinhos são pintados de novo
}
function mandarPedido(depoisDisso) {                              // primeiro ele se apresenta e fala; o botão verde (ou um toque) segue para o pedido em desenho
  falar(F.cliente.fala(F.cliente.quantos), { botao: true, fim: () => {
    som.pop(); anima(.25, p => { F.balao = p; });
    F.quadros.forEach((q, i) => depois(.2 + i * .3, () => { som.pop(); anima(.5, p => { q.v = p; }); }));
    depois(1.5, () => { anima(.2, p => { F.balao = 1 - p; }); bun.faz('pula', .4); depoisDisso(); });
  } });
}
const CHEGADAS = {
  andando(deFora) {
    cli.marcha = true; som.passo();
    anima(.6, p => { cli.x = mix(deFora, cli.casa.x, suave(p)); }, () => { cli.marcha = false; mandarPedido(proximoIngrediente); });
  },
  cansada(deFora) {                                              // arrasta os pés e boceja três vezes
    cli.marcha = cli.lento = true; let n = -1;
    anima(1.7, p => { cli.x = mix(deFora, cli.casa.x, p); if (Math.floor(p * 5) > n) { n = Math.floor(p * 5); som.arrasta(); } }, () => {
      cli.marcha = false;
      for (let i = 0; i < 3; i++) depois(.15 + i * .85, bocejar);
      depois(2.6, () => mandarPedido(proximoIngrediente));
    });
  },
  teto() {                                                       // desce pela parede de cabeça para baixo
    cli.giro = Math.PI; cli.y = -20; som.volta();
    anima(.9, p => { cli.y = mix(-20, 280, quica(p)); }, () => {
      som.pop(); F.fios = 1;
      F.quadros.forEach((q, i) => depois(.15 + i * .3, () => { som.volta(); anima(.6, p => { q.v = p; }); }));
      depois(1.5, () => { F.estado = 'pendurada'; F.parado = 0; F.dicas = 0; });
    });
  }
};
function bocejar() {
  cli.faz('boceja', .8); som.bocejo();
  depois(.25, () => { const b = cli.boca(); solta(4, b.x - 6, b.y, ['rgba(255,255,255,.9)'], { dir: -2.4, leque: .6, vel: 34, g: -12, r: 5, vida: .9 }); });
}
function descerDoTeto() {
  if (F.estado !== 'pendurada') return;
  F.estado = 'chegada'; F.parado = 0; som.volta(); const y = cli.y;
  anima(.6, p => { cli.giro = Math.PI * (1 - suave(p)); cli.y = mix(y, cli.casa.y, p) - Math.sin(p * Math.PI) * 34; }, () => { som.pop(); cli.faz('pula', .35); });
  depois(.35, () => { som.pop(); anima(.55, p => { F.vira = 1 - suave(p); }, () => { anima(.3, p => { F.fios = 1 - p; }); proximoIngrediente(); }); });
}
function estalo(nome, dur = .5) { F.estala[nome] = { t: 0, dur }; }
function esc(nome) { const e = F.estala[nome]; if (!e) return 1; const u = e.t / e.dur; return 1 + Math.sin(u * Math.PI * 2.5) * Math.exp(-3.2 * u) * .28 * (1 - u); }   // um balanço que assenta

function bunVai(x, lado = 1) { F.bunX = x; F.bunLado = lado; }      // o Bun vai até onde a coisa acontece: ingrediente, tigela, forno, bandeja
function andarBun(dt) {
  const d = F.bunX - bun.x;
  if (Math.abs(d) > 1.5) { bun.x += Math.sign(d) * Math.min(Math.abs(d), (230 + Math.abs(d) * 2.2) * dt); bun.marcha = true; bun.lento = false; bun.lado = d > 0 ? 1 : -1; }
  else if (bun.marcha) { bun.x = F.bunX; bun.marcha = false; bun.lado = F.bunLado; }
}
function proximoIngrediente() {
  F.ing++;
  if (F.ing === 0) anima(.7, p => { F.compacto = suave(p); });      // o pedido vira uma tira no canto
  if (F.ing >= F.cliente.ingredientes.length) { F.estado = 'mistura'; F.parado = 0; estalo('tigela'); som.pop(); bunVai(204, -1); return; }   // ele fica ao lado da tigela para ver mexer
  bunVai(336, -1); F.estado = 'ingrediente'; F.ingV = { x: INGR.x, y: INGR.y, e: 0 }; F.ocupado = false; F.parado = 0;
  som.toque(); anima(.35, p => { F.ingV.e = quica(p); });
}
function porIngrediente() {
  if (F.ocupado) return;
  F.ocupado = true; bunVai(214, -1);                                // acompanha o ingrediente até a tigela
  const tipo = F.cliente.ingredientes[F.ing], v = F.ingV, a = { x: v.x, y: v.y };
  som.pop(); estalo('tigela');
  anima(.22, p => { v.x = mix(a.x, TIGELA.x + (tipo === 'ovo' ? 0 : 30), suave(p)); v.y = mix(a.y, TIGELA.y - 74, suave(p)) - Math.sin(p * Math.PI) * 20; v.giro = tipo === 'ovo' ? 0 : -1.9 * suave(p); v.e = mix(1, .72, p); }, () => {
    const cor = { farinha: ['#FFFFFF', '#FFF3DC'], ovo: ['#FFB92E'], leite: ['#FFFFFF', '#F3F8FC'], chocolate: ['#6B4226', '#8A5636'], cafe: ['#6B4226', '#4A2C1A'], fruta: ['#E0503F', '#F28BA3'], acucar: ['#FFFFFF', '#EAF2F7'] }[tipo];
    if (tipo === 'ovo') { F.caindo = { t: 0 }; som.tch(); anima(.35, p => { F.caindo = { t: p }; }, () => { F.caindo = null; }); v.quebrou = true; }
    anima(.55, p => { if (tipo !== 'ovo') solta(tipo === 'leite' ? 3 : 2, TIGELA.x + 4, TIGELA.y - 62, cor, { dir: Math.PI / 2, leque: .3, vel: 120, g: 320, vida: .32, r: tipo === 'leite' ? 5 : 4, area: 12 }); });
    depois(.32, () => { F.dentro.push(tipo); anima(.7, p => { F.entrou[tipo] = p; }); F.luz = F.dentro.length; estalo('tigela'); som.respingo(); solta(8, TIGELA.x, TIGELA.y, cor, { dir: -Math.PI / 2, leque: 2, vel: 110, vida: .4 }); });
    depois(.6, () => anima(.18, p => { v.e = .72 * (1 - p); }));
    // cada ingrediente mexe com o Bun de um jeito
    if (tipo === 'farinha') { bun.faz('espirro', 1); som.espirro(); depois(.5, () => { const n = bun.ponto(.1, .82); solta(18, n.x, n.y, ['#FFFFFF', '#FFF3DC'], { vel: 70, g: -20, r: 6, vida: .8, area: 20 }); }); }
    if (tipo === 'ovo') bun.faz('cuidado', 1.3);
    if (tipo === 'leite') { bun.faz('derrama', .9); depois(.3, () => { const m = bun.ponto(.4, .4); solta(12, m.x, m.y, ['#FFFFFF'], { dir: Math.PI / 2, leque: .8, vel: 70, g: 420, vida: .5, r: 4 }); som.respingo(); F.poca = 1; anima(6, p => { F.poca = p < .8 ? 1 : (1 - p) * 5; }); }); }
    depois(1.05, proximoIngrediente);
  });
}
function mexer(quanto) {                                          // em radianos
  if (F.estado !== 'mistura') return;
  const antes = Math.floor(F.mexe * 16 + 1e-6);
  F.mexe = Math.min(1, F.mexe + quanto / (TAU * voltas()));
  const agora = Math.floor(F.mexe * 16 + 1e-6);
  if (agora > antes) {
    som.tch(); if (agora % 2) som.respingo();
    F.treme = 1; estalo('tigela', .2);
    solta(3, TIGELA.x + Math.cos(F.ang) * 34, TIGELA.y - 4, [COR.massa, '#FFFDF6'], { dir: -Math.PI / 2, leque: 1.6, vel: 130, vida: .45, r: 3.5 });
    if (agora % 4 === 0 && !bun.gesto) bun.faz('pula', .22);         // acompanha a colher com o corpo
    if (antes < 8 && agora >= 8 && utensilio() < 2) { const n = bun.ponto(.1, .82); solta(10, n.x, n.y, ['#FFFFFF'], { vel: 60, vida: .5 }); F.sujo = 1; bun.faz('pula', .35); som.pop(); }
  }
  if (F.mexe >= 1) fimDaMistura();
}
function fimDaMistura() {
  F.estado = 'forno'; F.parado = 0; F.quadros[0].aceso = .001;
  F.sujo = 1;
  depois(.55, () => { bun.faz('lambe', .6); som.slurp(); });
  depois(1.2, () => bunVai(410, 1));                                // e vai para o lado do forno
  depois(1.35, () => {                                            // ele se sacode e a farinha sai numa nuvem
    if (!F.sujo) return;
    F.sujo = 0; bun.faz('pula', .45); som.volta(); const n = bun.ponto(.1, .82);
    solta(16, n.x, n.y, ['#FFFFFF', '#FFF3DC'], { vel: 90, g: 120, r: 5, vida: .7, area: 26 });
  });
  acender(0);
  const b = { x: TIGELA.x, y: TIGELA.y - 6, e: .2 };
  F.massaVoa = b;
  depois(.15, () => som.pop());
  anima(.8, p => { const s = suave(p); b.x = mix(TIGELA.x, FORMA.x, s); b.y = mix(TIGELA.y - 10, FORMA.y - 30, s) - Math.sin(p * Math.PI) * 130; b.e = Math.min(1, p * 5); }, () => {
    F.massaVoa = null; F.dentro = []; F.mexe = 0;
    if (EXTRA[F.cliente.prod]) F.rolo = { tipo: EXTRA[F.cliente.prod], a: 0, x: FORMA.x - 56, plana: false, corte: 0, sobe: 0, cortado: false, dedo: null, som: 0, n: 0, gira: 0, voa: 0, ocupado: false, fim: false, treme: 0 };   // biscoito: antes do forno, abre a massa e corta
    else F.forma = { x: FORMA.x, y: FORMA.y, e: 1, assado: 0, em: 'bancada', marcada: false };
    estalo('forma'); som.pop(); solta(8, FORMA.x, FORMA.y - 30, [COR.massa], { dir: -Math.PI / 2, leque: 2, vel: 90, vida: .4 });
  });
  anima(.4, p => { F.tigelaVaza = p; }, () => { F.dentro = []; });
}
// Cada produto tem o seu passo antes do forno ou da geladeira: rolo (biscoito), panela (brigadeiro), bolas na casquinha (sorvete), frigideira (panqueca), liquidificador (suco).
const EXTRA = { cafe: 'coador', biscoito: 'rolo', brigadeiro: 'panela', sorvete: 'bolas', panqueca: 'frigideira', suco: 'liqui' };
function fimExtra() {
  const q = F.rolo; if (!q || q.fim) return;
  q.fim = true; q.dedo = null; som.plim(); bun.faz('ri', .6); solta(12, FORMA.x, FORMA.y - 40, ['#FFFFFF', COR.dica], { vel: 120, vida: .55, tipo: 'estrela' });
  depois(.35, () => anima(.4, t => { q.sobe = suave(t); }, () => { F.rolo = null; F.forma = { x: FORMA.x, y: FORMA.y, e: 1, assado: 0, em: 'bancada', marcada: false }; estalo('forma'); som.pop(); }));
}
function avancaExtra(d) {
  const q = F.rolo; if (!q || q.fim) return;
  q.a = Math.min(1, q.a + d); q.gira += d * 10; q.treme = 1; F.parado = 0;
  if ((q.som += d) > .1) { q.som = 0; if (q.tipo === 'liqui') nota(150 + q.a * 120, 0, .12, .1, 'sawtooth'); else som.passo(); if (!bun.gesto) bun.faz('pula', .2); }
  if (q.a >= 1) fimExtra();
}
function girarExtra(p) {                                          // dedo em círculo em volta da panela ou do copo
  const q = F.rolo, an = Math.atan2(p.y - (FORMA.y - 36), p.x - FORMA.x);
  if (q.ang0 !== undefined) { let d = an - q.ang0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; avancaExtra(Math.abs(d) / (TAU * 1.5)); }
  q.ang0 = an;
}
function tocarExtra(p, id) {
  const q = F.rolo; if (q.fim) return; F.parado = 0;
  if (q.tipo === 'panela' || q.tipo === 'liqui') { q.dedo = { id }; q.ang0 = undefined; girarExtra(p); avancaExtra(1 / 7); return; }   // o toque também mexe
  if (q.ocupado) return; q.ocupado = true; som.toque();           // bolas e panquecas: uma por toque, três ao todo
  anima(q.tipo === 'bolas' ? .45 : .62, t => { q.voa = t; }, () => { q.voa = 0; q.n++; q.a = q.n / 3; q.ocupado = false; som.pop(); estalo('massa'); if (!bun.gesto) bun.faz('pula', .25); if (q.n >= 3) fimExtra(); });
}
function desExtra() {
  const q = F.rolo, x = FORMA.x, y = FORMA.y, cor = F.massa || COR.massa, some = 1 - q.sobe, t = q.tipo, tr = q.treme > 0 ? Math.sin(relogio * 46) * 1.4 * q.treme : 0;
  q.treme = Math.max(0, q.treme - .06);
  if (!q.fim) brilho(x, y - 34, 84, .26 + Math.sin(relogio * 5) * .12);
  g.globalAlpha = some;
  const fogo = () => { g.fillStyle = '#4A525C'; g.beginPath(); bola(x, y + 2, 46, 7); g.fill(); for (let i = -2; i <= 2; i++) em(x + i * 15, y - 2, .5 + Math.sin(relogio * 9 + i) * .08, 0, () => desChama(1, relogio + i)); };
  const seta = () => { if (q.a > 0 || q.fim || (t !== 'panela' && t !== 'liqui')) return; g.strokeStyle = 'rgba(255,209,102,.95)'; g.lineWidth = 5; g.lineCap = 'round'; const a0 = relogio * 2.4; g.beginPath(); g.arc(x, y - 40, 56, a0, a0 + 4.4); g.stroke(); const e = a0 + 4.4; em(x + Math.cos(e) * 56, y - 40 + Math.sin(e) * 56, 1, e + Math.PI / 2, () => { g.fillStyle = 'rgba(255,209,102,.95)'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(0, 12); g.fill(); }); };
  if (t === 'panela') {
    fogo();
    peca(luz('#59636F', x - 50, x + 50, .14), () => caixa(x - 50, y - 44, 100, 40, 10)); peca('#3F4650', () => caixa(x + 46, y - 38, 46, 9, 4.5));
    const c = corEntre('#9A6238', '#4A2C1A', q.a); g.fillStyle = c; g.beginPath(); bola(x, y - 44, 46, 9); g.fill();
    g.strokeStyle = tom(c, .22); g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y - 44, 30, 5.5, 0, q.gira, q.gira + 3.6); g.stroke();
    for (let i = 0; i < 3; i++) { const u = (relogio * .9 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.5 * (1 - u) * q.a})`; g.beginPath(); bola(x - 24 + i * 24, y - 46 - u * 5, 2 + u * 3); g.fill(); }
    em(x + Math.cos(q.gira) * 22, y - 46 + Math.sin(q.gira) * 4, 1, Math.cos(q.gira) * .25, () => desUtil(1));
    if (q.fim) { g.globalAlpha = 1; em(x, y - 60 - q.sobe * 24, .6 + q.sobe * .4, 0, () => peca(luz('#5B3A29', -20, 20, .16), () => bola(0, 0, 20))); g.globalAlpha = some; }
  } else if (t === 'liqui') {
    peca(luz('#E8607A', x - 32, x + 32, .14), () => caixa(x - 32, y - 20, 64, 26, 8)); peca('#FFFDF8', () => bola(x, y - 7, 6), 2);
    const f = () => { g.moveTo(x - 26 + tr, y - 20); g.lineTo(x + 26 + tr, y - 20); g.lineTo(x + 36 + tr, y - 98); g.lineTo(x - 36 + tr, y - 98); g.closePath(); };
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); f(); g.fill();
    g.save(); g.beginPath(); f(); g.clip();
    g.fillStyle = corEntre('#FFFFFF', cor, q.a); g.fillRect(x - 40, y - 78 - q.a * 8, 80, 70);
    for (let i = 0; i < 6; i++) { const an = q.gira * 1.6 + i * 1.05, rr = 16 * (1 - q.a * .5); g.globalAlpha = some * (1 - q.a); em(x + Math.cos(an) * rr, y - 46 + Math.sin(an) * rr * .9, .7, an, () => desMorango(9)); }
    g.globalAlpha = some; g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { g.beginPath(); bola(x - 26 + i * 13, y - 78 - q.a * 8 + Math.sin(relogio * 6 + i) * 2 * q.treme, 7, 4); g.fill(); }
    g.restore(); peca(null, f); peca('#59636F', () => caixa(x - 38 + tr, y - 108, 76, 12, 5));
  } else if (t === 'bolas') {
    const cs = ['#F4B6C6', '#FFF3DC', '#C9A7E0'], cx = x + 36, bola_ = (bx, by, c) => { peca(luz(c, bx - 20, bx + 20, .14), () => bola(bx, by, 21, 19)); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); bola(bx - 7, by - 7, 6, 3.5); g.fill(); };
    peca(luz('#8FB9D6', x - 96, x - 24, .12), () => caixa(x - 96, y - 40, 72, 44, 10)); g.fillStyle = cs[q.n % 3]; g.beginPath(); bola(x - 60, y - 40, 32, 8); g.fill(); if (q.n < 3) bola_(x - 60, y - 48, cs[q.n]);
    peca('#B8773F', () => caixa(cx - 22, y - 2, 44, 8, 4));
    const w = i => Math.sin(relogio * 3 + i) * i * 2.4;            // a torre balança, mas não cai
    for (let i = 0; i < q.n; i++) bola_(cx + w(i + 1), y - 62 - i * 26, cs[i]);
    const co = () => { g.moveTo(cx - 24, y - 52); g.lineTo(cx + 24, y - 52); g.lineTo(cx + 8, y - 2); g.lineTo(cx - 8, y - 2); g.closePath(); };
    peca(luz('#E2B36B', cx - 24, cx + 24, .12), co); g.save(); g.beginPath(); co(); g.clip(); g.strokeStyle = '#C48E45'; g.lineWidth = 1.6; g.beginPath(); for (let i = -6; i <= 6; i++) { g.moveTo(cx + i * 9 - 16, y - 52); g.lineTo(cx + i * 9 + 12, y - 2); g.moveTo(cx + i * 9 + 16, y - 52); g.lineTo(cx + i * 9 - 12, y - 2); } g.stroke(); g.restore(); peca(null, co);
    if (q.voa > 0) { const v = suave(q.voa); bola_(mix(x - 60, cx, v), mix(y - 48, y - 62 - q.n * 26, v) - Math.sin(q.voa * Math.PI) * 60, cs[q.n % 3]); }
  } else if (t === 'coador') {                                    // a chaleira despeja, o café passa no coador e a xícara enche
    const nivel = (q.n + (q.voa > .35 ? (q.voa - .35) / .65 : 0)) / 3;
    em(x + 10, y, 1, 0, () => { BASES.cafe({ massa: 'rgba(0,0,0,0)' }); g.save(); g.beginPath(); g.moveTo(-36, -52); g.lineTo(36, -52); g.quadraticCurveTo(34, -8, 20, -5); g.lineTo(-20, -5); g.quadraticCurveTo(-34, -8, -36, -52); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(-40, -56, 80, 52); g.fillStyle = cor; g.fillRect(-40, -6 - nivel * 44, 80, 50); g.restore(); });
    g.strokeStyle = '#8E99A5'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 56, y + 2); g.lineTo(x + 56, y - 92); g.lineTo(x + 34, y - 92); g.stroke();
    const co = () => { g.moveTo(x - 18, y - 104); g.lineTo(x + 38, y - 104); g.lineTo(x + 16, y - 66); g.lineTo(x + 4, y - 66); g.closePath(); };
    peca(luz('#FFF6E9', x - 18, x + 38, .1), co); g.fillStyle = '#5B3A29'; g.beginPath(); bola(x + 10, y - 104, 24, 5); g.fill();
    if (q.voa > .3 || q.n) { g.fillStyle = cor; for (let i = 0; i < 3; i++) { const u = (relogio * 1.8 + i / 3) % 1; g.globalAlpha = some * (q.voa > 0 ? 1 : .35); g.beginPath(); bola(x + 10, y - 64 + u * 16, 2.4, 3.4); g.fill(); } g.globalAlpha = some; }
    const inc = Math.sin(q.voa * Math.PI);                         // chaleira
    em(x - 70, y - 104 - inc * 12, 1, inc * .7, () => { peca(luz('#E8607A', -24, 24, .14), () => caixa(-24, -18, 48, 38, 12)); peca('#C4435E', () => caixa(-10, -26, 20, 10, 4)); g.strokeStyle = '#C4435E'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, -4); g.lineTo(42, -16); g.stroke(); g.beginPath(); g.arc(-26, 0, 13, 1.2, 5.1); g.stroke(); });
    if (q.voa > .2 && q.voa < .85) { g.strokeStyle = 'rgba(190,225,245,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 30, y - 124); g.quadraticCurveTo(x - 6, y - 128, x + 6, y - 106); g.stroke(); }
  } else if (t === 'frigideira') {
    fogo();
    for (let i = 0; i < q.n; i++) peca(luz('#D99A55', x - 110, x - 50, .14), () => caixa(x - 112, y - 12 - i * 11, 60, 12, 6));
    if (q.n) { g.fillStyle = '#FFFDF8'; g.beginPath(); bola(x - 82, y + 3, 36, 5); g.fill(); }
    const sobe = Math.sin(q.voa * Math.PI), py = y - 20 - Math.sin(Math.min(1, q.voa * 3) * Math.PI) * 10;
    peca('#3F4650', () => caixa(x + 44, py - 6, 58, 9, 4.5)); peca(luz('#59636F', x - 54, x + 54, .14), () => caixa(x - 54, py - 8, 108, 16, 8));
    if (q.n < 3) em(x, py - 12 - sobe * 96, 1, q.voa * TAU, () => peca(luz(corEntre(cor, '#D99A55', clamp(q.voa * 1.4, 0, 1)), -40, 40, .14), () => caixa(-40, -6, 80, 12, 6)));
  }
  g.globalAlpha = 1; seta();
}
function rolar(x) {                                               // o rolo segue o dedo de um lado para o outro e a bola de massa vai abrindo
  const q = F.rolo; if (!q || q.plana) return;
  const nx = clamp(x, FORMA.x - 78, FORMA.x + 78), d = Math.abs(nx - q.x); q.x = nx; q.a = Math.min(1, q.a + d / 430); F.parado = 0;
  if ((q.som += d) > 55) { q.som = 0; som.passo(); if (!bun.gesto) bun.faz('pula', .2); }
  if (q.a >= 1) { q.plana = true; q.dedo = null; som.plim(); estalo('massa'); bun.faz('ri', .6); solta(10, FORMA.x, FORMA.y - 14, ['#FFFFFF', COR.dica], { vel: 110, vida: .5, tipo: 'estrela' }); }
}
function tocarRolo(p, id) {
  const q = F.rolo; if (!q || q.cortado) return; F.parado = 0;
  if (q.tipo !== 'rolo') { tocarExtra(p, id); return; }
  if (!q.plana) {
    if (Math.abs(p.x - FORMA.x) > 130 || p.y < 262) return;
    q.dedo = { id }; const de = q.x, para = clamp(p.x, FORMA.x - 78, FORMA.x + 78);
    if (Math.abs(para - de) < 30) { const alvo = de < FORMA.x ? FORMA.x + 74 : FORMA.x - 74; anima(.28, t => { if (F.rolo === q && !q.plana) rolar(mix(de, alvo, suave(t))); }); }   // toque parado: uma passada sozinha
    else rolar(para);
    return;
  }
  q.cortado = true; som.toque();                                  // massa aberta: o toque desce a forminha
  anima(.18, t => { q.corte = t; }, () => {
    som.pop(); estalo('massa'); solta(10, FORMA.x, FORMA.y - 10, [F.massa || COR.massa, '#FFFFFF'], { vel: 110, vida: .45 });
    anima(.32, t => { q.corte = 1 - t; q.sobe = suave(t); }, () => { F.rolo = null; F.forma = { x: FORMA.x, y: FORMA.y, e: 1, assado: 0, em: 'bancada', marcada: false }; estalo('forma'); som.pop(); });
  });
}
function desRolo() {
  if (F.rolo.tipo !== 'rolo') { desExtra(); return; }
  const q = F.rolo, x = FORMA.x, y = FORMA.y, cor = F.massa || COR.massa, a = suave(q.a), rx = mix(30, 66, a), ry = mix(24, 6, a);
  sombra(x, y + 8, 84, 6); peca(luz('#E7C08F', x - 86, x + 86, .1), () => caixa(x - 86, y - 6, 172, 14, 7));
  if (!q.cortado) brilho(x, y - 22, 78, .28 + Math.sin(relogio * 5) * .12);
  g.globalAlpha = 1 - q.sobe; em(x, y - 6, esc('massa'), 0, () => peca(luz(cor, -rx, rx, .12), () => bola(0, -ry, rx, ry))); g.globalAlpha = 1;
  if (q.cortado) em(x, y - 12 - q.sobe * 26, 1, 0, () => peca(luz(tom(cor, .08), -34, 34, .12), () => bola(0, 0, 34, 7)));
  if (!q.plana) em(q.x, y - 14 - ry, 1, (q.x - x) * .0018, () => {         // rolo
    peca('#B8773F', () => caixa(-4, -58, 8, 20, 4)); peca('#B8773F', () => caixa(-4, 38, 8, 20, 4));
    peca(luz('#D9A06B', -10, 10, .16), () => caixa(-10, -42, 20, 84, 10));
  });
  else em(x, y - 66 + (q.cortado ? 0 : Math.sin(relogio * 5) * 4) + q.corte * 50, 1, 0, () => {   // forminha
    peca('#E8607A', () => caixa(-8, -32, 16, 28, 6)); g.strokeStyle = '#8E99A5'; g.lineWidth = 6; g.beginPath(); bola(0, 0, 37, 9); g.stroke(); g.strokeStyle = '#DCE3EA'; g.lineWidth = 2.4; g.beginPath(); bola(0, -1, 37, 9); g.stroke();
  });
}
function acender(i) {
  const q = F.quadros[i];
  anima(.45, p => { q.aceso = p; });
  const c = lugarQuadro(i); som.toque();
  solta(12, c.x, c.y, [COR.dica, '#FFF3C4'], { vel: 130, g: 60, vida: .6, r: 4, area: 40, tipo: 'estrela', tela: 1 });
}
function abrirPorta(ate, dur, fim) { const de = F.porta; som.porta(); anima(dur, p => { F.porta = mix(de, ate, suave(p)); }, fim); }
function entrarNoForno() {
  const f = F.forma;
  if (!f || f.em !== 'bancada') return;
  f.em = 'indo'; f.marcada = false; f.giro = 0; F.parado = 0;
  const a = { x: f.x, y: f.y };
  abrirPorta(1, .25, () => {
    anima(.35, p => { f.x = mix(a.x, FORNO.cx, suave(p)); f.y = mix(a.y, 302, suave(p)); f.e = mix(1, .82, p); }, () => {
      f.em = 'dentro'; bun.faz('fecha', .6);
      abrirPorta(0, .28, () => {
        f.em = 'assando'; F.assa = 0; anima(.6, p => { F.quente = p; });
        F.assaAnim = anima(tempoForno(), p => {
          F.assa = p; f.assado = p > .55 ? 1 : 0; f.cresce = p;
          for (let i = 0; i < 3; i++) if (!F.chamas[i] && p >= (i + 1) / 3 - .02) { F.chamas[i] = .01; som.chama(); anima(.3, q => { F.chamas[i] = Math.max(.01, quica(q)); }); }
        }, assou);
      });
    });
  });
}
function abanar() {                                               // cada toque no forno aviva o fogo (ou o frio) e adianta: esperar parado era a parte chata
  const a = F.assaAnim; if (!a || F.assa > .97) { estalo('forno'); return; }
  a.t = Math.min(a.dur, a.t + a.dur * .13); F.parado = 0;
  estalo('forno', .25); som.chama(); anima(.5, p => { F.pulsaCh = p; }, () => { F.pulsaCh = 0; });
  bun.faz('pula', .3); { const m = bun.ponto(.45, .5); solta(4, m.x, m.y, ['#FFFFFF'], { dir: 0, leque: .5, vel: 120, vida: .3, r: 3 }); }   // ele abana junto
  solta(7, FORNO.cx + (Math.random() - .5) * 90, 196, F.cliente.frio ? ['#FFFFFF', '#CFE6F2'] : [COR.brasa, '#FFE08A'], { dir: -Math.PI / 2, leque: 1, vel: 100, g: -40, vida: .5, r: 4 });
}
function espiarForno() {                                          // abriu antes do plim
  if (F.espiando || F.assa > .97) { estalo('forno'); return; }
  F.espiando = true;
  abrirPorta(.85, .22, () => {
    bun.faz('fecha', .75);
    depois(.35, () => abrirPorta(0, .2, () => { F.espiando = false; }));
  });
  anima(1, p => { F.pulsaCh = p; }, () => { F.pulsaCh = 0; });
}
function assou() {
  const f = F.forma; f.em = 'saindo';
  som.plim(); estalo('forno'); acender(1);
  anima(1.6, p => { F.plim = Math.sin(p * Math.PI); });
  solta(16, FORNO.cx, 250, [COR.dica, '#FFFFFF'], { vel: 150, g: 40, vida: .8, area: 90, tipo: 'estrela' });
  const tirar = () => abrirPorta(1, .25, () => {
    anima(.35, p => { f.x = FORNO.cx; f.y = mix(302, 342, suave(p)); f.e = mix(.82, 1, p); f.em = 'boca'; }, () => {
      solta(6, f.x, f.y - 56, ['rgba(255,255,255,.8)'], { dir: -Math.PI / 2, leque: .7, vel: 40, g: -30, r: 6, vida: 1 });
      bun.faz('ri', .7);
      depois(.75, () => {                                         // o bolo pula para o prato
        som.volta(); bunVai(372, 1); if (!uni.fora) uni.faz('danca', .9);
        const a = { x: f.x, y: f.y };
        anima(.55, p => { f.x = mix(a.x, PRATO.x, p); f.y = mix(a.y, PRATO.y, p) - Math.sin(p * Math.PI) * 60; f.giro = Math.sin(p * Math.PI) * .25; }, () => {
          F.forma = null;
          F.bolo = { x: PRATO.x, y: PRATO.y, tipo: 'papel', papel: F.cliente.papel, cobertura: F.cliente.cobertura, enfeite: F.cliente.enfeite, glace: F.cliente.glace || 0, prod: F.cliente.prod, calda: F.cliente.calda, gotas: [], ping: {}, massa: F.massa, gr: comprou('fornoPedra') ? 1.12 : 1, dec: null, assado: 1, cob: GLACE.map(() => 0), mor: [], mordidas: 0 };
          som.pop(); estalo('bolo'); solta(8, PRATO.x, PRATO.y - 6, ['#EDB878'], { dir: -Math.PI / 2, leque: 2.4, vel: 80, vida: .4 });
          abrirPorta(0, .3); anima(1.2, p => { F.quente = 1 - p; });
          F.estado = 'decora'; F.parado = 0;
          anima(.45, p => { F.prat = quica(p); });
        });
      });
    });
  });
  const espera = () => F.espiando ? depois(.1, espera) : depois(.35, tirar);
  espera();
}

// Glacê
function gota(i) {
  const b = F.bolo; if (b.cobertura !== 'glace' || b.ping[i]) return;
  b.ping[i] = 1; const q = { x: GLACE[i][0] + (Math.random() - .5) * 9, len: 4 + Math.random() * 8, t: 0 }; b.gotas.push(q);
  anima(.9, p => { q.t = p; });
}
function subirGlace(i, d) { const c = F.bolo.cob, antes = c[i]; c[i] = Math.min(1, antes + d); if (i < 5 && antes < .9 && c[i] >= .9) gota(i); }
const topoBolo = () => ({ x: F.bolo.x, y: F.bolo.y - 56 });
function passarGlace(x, y, d) {
  if (F.cobriu || !F.bolo) return;
  const t = topoBolo(), rx = x - t.x, ry = y - t.y;
  if (Math.abs(rx) > 38 + ENCAIXE || Math.abs(ry) > ENCAIXE + 40) return;
  const c = F.bolo.cob; let soma = 0;
  GLACE.forEach(([gx], i) => {
    const perto = Math.abs(rx - gx) < 28, base = SOBRE[i] === undefined ? 1 : Math.max(.35, c[SOBRE[i]]);   // a fileira de cima espera a de baixo
    subirGlace(i, (perto ? d / 30 : d / 400) * base);
    soma += c[i];
  });
  cair(x, y);
  F.andouCreme = (F.andouCreme || 0) + d;
  if (F.andouCreme > 26) { F.andouCreme = 0; somCobrir(); }
  if (soma / c.length > .86) cobrirTudo();
}
function cair(x, y) {                                            // o que sai do saco ou do polvilhador
  if (F.cliente.cobertura === 'canela') solta(2, x, y, ['#9C5426', '#C27A3E'], { dir: Math.PI / 2, leque: .5, vel: 70, g: 300, r: 2.4, vida: .3, area: 18 });
  else F.fio = { x, y, t: .12 };
}
const somCobrir = () => F.cliente.cobertura === 'canela' ? som.polvilha() : som.creme();
function cobrirTudo() {
  if (F.cobriu) return;
  F.cobriu = true; F.parado = 0;
  if (F.cliente.cobertura === 'glace' && [0, 5].includes(F.bolo.glace || 0)) depois(.25, () => {     // o glacê rosa respinga no Bun
    const n = bun.ponto(.05, .6); solta(14, F.bolo.x - 30, F.bolo.y - 70, [COR.rosa, '#FFFFFF'], { dir: Math.PI * 1.1, leque: .5, vel: 330, g: 300, vida: .5, r: 4.5 });
    depois(.3, () => { F.glaceBun = true; bun.faz('pula', .4); som.pop(); solta(8, n.x, n.y, [COR.rosa, '#FFFFFF'], { vel: 80, vida: .4, r: 3.5 }); });
  });
  const c = F.bolo.cob, de = c.slice();
  anima(.3, p => { for (let i = 0; i < c.length; i++) c[i] = mix(de[i], 1, quica(p)); });
  for (let i = 0; i < 5; i++) gota(i);
  som.pop(); estalo('bolo'); solta(10, F.bolo.x, F.bolo.y - 60, [F.cliente.cobertura === 'canela' ? '#C27A3E' : GLACES[F.bolo.glace || 0].cor, '#FFFFFF'], { vel: 110, vida: .5, area: 50 });
}
function passadaSozinha() {                                       // um toque no saco e ele cobre o bolo sozinho, indo e voltando
  const s = F.saco;
  if (s.ativo) { estalo('saco' + s.i); return; }
  s.ativo = true; som.pop();
  const a = { x: s.x, y: s.y }, t = topoBolo(), y = t.y - 58;
  anima(.4, p => { s.x = mix(a.x, t.x - 40, suave(p)); s.y = mix(a.y, y, suave(p)) - Math.sin(p * Math.PI) * 30; s.vira = suave(p); }, () => {
    let lado = 1;
    const passada = () => { let ult = -40 * lado; anima(.5, p => {
      const x = mix(-40, 40, suave(p)) * lado; s.x = t.x + x; s.giro = Math.sin(p * Math.PI) * .12 * lado; cair(s.x, s.y + 36);
      GLACE.forEach(([gx], i) => { if (gx !== ult && (gx - ult) * (gx - x) <= 0) { subirGlace(i, .34); somCobrir(); } });
      ult = x;
    }, () => {
      if (F.bolo.cob.reduce((q, v) => q + v, 0) / GLACE.length > .86) cobrirTudo();
      if (!F.cobriu && F.estado === 'decora') { lado = -lado; passada(); } else guardarSaco();
    }); };
    passada();
  });
}
function guardarSaco() {
  const s = F.saco, a = { x: s.x, y: s.y }, v = s.vira, c = slots()[s.i] || slots()[0]; s.passadas = 0; s.giro = 0;
  anima(.4, p => { s.vira = v * (1 - suave(p)); s.x = mix(a.x, c.x, suave(p)); s.y = mix(a.y, c.y, suave(p)) - Math.sin(p * Math.PI) * 24; }, () => { s.ativo = false; estalo('saco' + s.i, .3); });
}
function trocarGlace(i) {                                         // bolo já coberto: outro saco troca a cor
  const b = F.bolo;
  if (b.cobertura !== 'glace' || F.sacos[i] === (b.glace || 0)) { estalo('saco' + i); som.toque(); bun.faz('ombros', .5); return; }
  b.glace = F.sacos[i]; som.creme(); som.pop(); estalo('bolo'); estalo('saco' + i); F.parado = 0;
  solta(12, b.x, b.y - 60, [GLACES[b.glace].cor, '#FFFFFF'], { vel: 110, vida: .5, area: 50 });
}

// Enfeites
// Largado no ar, o enfeite cai com peso: gruda no bolo onde cair, ou quica na bancada e volta para o pote.
function largar(de) {
  const b = F.bolo, sobre = Math.abs(de.x - b.x) <= 38 + ENCAIXE * .55 && de.y < b.y + 16, x = sobre ? clamp(de.x, b.x - 31, b.x + 31) : de.x;
  F.soltos.push({ x: de.x, y: de.y, vy: 0, giro: 0, alvo: x, sobre, quicou: 0, chao: sobre ? b.y + altura(x - b.x, F.cliente.cobertura) - 6 : Math.max(de.y + 1, 370) });
}
function andarSoltos(dt) {
  for (const m of F.soltos) {
    m.vy += 1500 * dt; m.y += m.vy * dt; m.x += (m.alvo - m.x) * Math.min(1, dt * 12); m.giro += dt * 3 * (m.alvo >= m.x ? 1 : -1);
    if (m.y < m.chao) continue;
    if (m.sobre) { m.fim = 1; if (F.estado === 'decora') pousarMorango({ x: m.x }); else F.noPote++; }
    else if (m.quicou < 2 && m.vy > 120) { m.y = m.chao; m.vy *= -.38; m.quicou++; som.passo(); }
    else { m.fim = 1; bun.faz('ombros', .7); morangoVolta({ x: m.x, y: m.chao }); }
  }
  F.soltos = F.soltos.filter(m => !m.fim);
}
function voar(de, ate, dur, alto, fim) {
  const m = { x: de.x, y: de.y, giro: 0, e: de.e ?? 1, tipo: de.tipo }; F.voando.push(m);
  anima(dur, p => { m.x = mix(de.x, ate.x, p); m.y = mix(de.y, ate.y, p) - Math.sin(p * Math.PI) * alto; m.giro = p * TAU * (ate.x > de.x ? 1 : -1); }, () => { F.voando.splice(F.voando.indexOf(m), 1); fim(); });
}
function morangoVolta(de) { som.volta(); voar(de, { x: POTE.x, y: POTE.y - 14 }, .5, 40, () => { F.noPote++; estalo('pote'); }); }
function lugarLivre(x) {
  const b = F.bolo, livre = v => b.mor.every(m => Math.abs(m.x - v) >= 18);
  x = clamp(x, -31, 31);
  for (let d = 0; d <= 62; d += 2) for (const v of [x + d, x - d]) if (v >= -31 && v <= 31 && livre(v)) return v;
  let melhor = x, folga = -1;                                     // sem vaga folgada: o maior vão
  for (let v = -31; v <= 31; v++) { const f = Math.min(...b.mor.map(m => Math.abs(m.x - v))); if (f > folga) { folga = f; melhor = v; } }
  return melhor;
}
function pousarMorango(p) {                                       // p: onde o dedo soltou, no mundo
  const b = F.bolo;
  if (!F.cobriu) {                                                // sem glacê escorrega
    const lado = p.x < b.x ? -1 : 1;
    bun.faz('ri', .8); som.risada(); estalo('saco0', .6);
    voar({ x: clamp(p.x, b.x - 26, b.x + 26), y: b.y - 62 }, { x: b.x + lado * 52, y: b.y - 14 }, .3, 4, () => morangoVolta({ x: b.x + lado * 52, y: b.y - 14 }));
    return;
  }
  const extra = b.mor.length >= F.cliente.quantos;
  const x = extra ? clamp(p.x - b.x, -31, 31) : lugarLivre(p.x - b.x), m = { x, y: altura(x, F.cliente.cobertura) - (extra ? 14 : 3), e: .3 };
  b.mor.push(m); som.pop(); estalo('bolo', .25); F.parado = 0;
  anima(.25, q => { m.e = mix(.3, 1, quica(q)); });
  solta(5, b.x + x, b.y + m.y, [COR.rosa, '#FFFFFF'], { vel: 80, vida: .35 });
  if (!extra && F.cliente.travessura === 'rouba' && b.mor.length === F.cliente.quantos - 1) depois(.45, tentarRoubo);
  if (extra) {
    m.extra = true;
    depois(.32, () => {
      const i = b.mor.indexOf(m); if (i < 0) return;
      b.mor.splice(i, 1); acordarCliente();
      voar({ x: b.x + m.x, y: b.y + m.y }, cli.boca(), .38, 46, () => { cli.faz('mastiga', .8); som.mastiga(); const n = cli.boca(); solta(7, n.x, n.y, F.cliente.enfeite === 'pau' ? ['#B5672F', '#D98E4F'] : [COR.morango, COR.folha], { vel: 70, vida: .45 }); });
    });
  } else if (b.mor.length === F.cliente.quantos) {
    acender(2); uni.faz('continencia', .9);
    const de = uni.esc; anima(.4, q => { uni.esc = mix(de, 1.05, suave(q)); uni.y = mix(uni.casa.y, uni.casa.y + 6, q); F.brilhaPrato = q; });
    depois(.1, () => { [784, 1047].forEach((f, i) => nota(f, i * .1, .2, .18, 'triangle')); });
  }
}
function tirarMorango(m, comido) {
  const b = F.bolo, de = { x: b.x + m.x, y: b.y + m.y }; b.mor.splice(b.mor.indexOf(m), 1);
  if (F.brilhaPrato && b.mor.length < F.cliente.quantos) { const q = F.quadros[2]; anima(.3, p => { uni.esc = mix(1.05, 1, p); uni.y = mix(uni.casa.y + 6, uni.casa.y, p); F.brilhaPrato = 1 - p; q.aceso = 1 - p; }, () => { F.brilhaPrato = 0; q.aceso = 0; }); }
  if (!comido) { morangoVolta(de); return; }
  som.pop(); voar(de, cli.boca(), .4, 44, () => { cli.faz('morde', .6); som.mastiga(); const n = cli.boca(); solta(7, n.x, n.y, [COR.morango, COR.folha], { vel: 70, vida: .45 }); });
}
// A travessura do Noodle: ele não resiste e tenta roubar um enfeite do bolo. Tocar nele espanta. Nada se perde.
function tentarRoubo() {
  if (F.roubo || F.roubou || F.estado !== 'decora') return;
  F.roubo = { t: 0 }; F.parado = 0;
  const x0 = cli.x; acordarCliente(); cli.faz('espreita', 1.7);
  [0, .24, .48, .72].forEach((d, i) => depois(d, () => nota(370 + i * 55, 0, .09, .12, 'triangle')));   // pé ante pé
  anima(1.7, p => { if (F.roubo) { F.roubo.t = p; cli.x = mix(x0, x0 - 46, suave(Math.min(1, p * 1.5))); } }, () => {
    if (!F.roubo) return;
    const b = F.bolo, m = F.estado === 'decora' && b.mor.filter(q => !q.extra).sort((a, c) => c.x - a.x)[0];
    if (m && F.noPote + b.mor.length > F.cliente.quantos) { tirarMorango(m, true); bun.faz('ombros', .8); }
    fimDoRoubo(false);
  });
}
function fimDoRoubo(susto) {
  if (!F.roubo) return;
  F.roubo = null; F.roubou = true; F.parado = 0; const x = cli.x;
  if (susto) { F.espantou = true; cli.faz('pula', .5); som.volta(); som.risada(); bun.faz('ri', .9); solta(9, cli.x - 16, cli.y - cli.h * .75, ['#FFFFFF', COR.dica], { vel: 120, vida: .45, tipo: 'estrela', r: 3 }); }
  anima(.5, p => { cli.x = mix(x, cli.casa.x, suave(p)); });
}
const daParaEntregar = () => F.estado === 'decora' && F.cobriu && F.bolo.mor.filter(m => !m.extra).length === F.cliente.quantos && F.brilhaPrato > 0 && F.noPote + F.bolo.mor.length <= F.cliente.quantos + 2;

// Entrega e festa
function entregar() {
  if (!daParaEntregar()) return;
  F.estado = 'entrega'; F.parado = 0; fimDistracao();
  const b = F.bolo;
  b.mor.filter(m => m.extra).forEach(m => b.mor.splice(b.mor.indexOf(m), 1));
  if (!F.quadros[2].aceso) F.quadros[2].aceso = 1;
  F.feito = b.mor.map(m => Math.round(m.x)); fimDoRoubo(false);
  som.pop(); uni.fora = true; b.mini = 1;
  const a = { x: uni.x, y: uni.y }, costas = () => ({ x: uni.x - 16, y: uni.y - uni.h * .64 });
  // o Unicórsio pula da janela, põe o doce nas costas, leva até a mesa e serve
  anima(.35, p => { uni.x = mix(a.x, 596, suave(p)); uni.y = mix(a.y, 380, suave(p)) - Math.sin(p * Math.PI) * 44; uni.esc = mix(1.05, 1, p); F.brilhaPrato = 1 - p; }, () => {
    const de = { x: b.x, y: b.y };
    anima(.3, p => { const c = costas(); b.x = mix(de.x, c.x, suave(p)); b.y = mix(de.y, c.y, suave(p)) - Math.sin(p * Math.PI) * 30; b.mini = mix(1, .6, suave(p)); }, () => {
      som.pop(); uni.marcha = true; let n = 0;
      anima(.8, p => { uni.x = mix(596, 646, suave(p)); const c = costas(); b.x = c.x; b.y = c.y - Math.abs(Math.sin(p * Math.PI * 4)) * 3; if (Math.floor(p * 5) > n) { n = Math.floor(p * 5); som.passo(); } }, () => {
        uni.marcha = false; const c = { x: b.x, y: b.y };
        anima(.34, p => { b.x = mix(c.x, FINAL.x, suave(p)); b.y = mix(c.y, FINAL.y, suave(p)) - Math.sin(p * Math.PI) * 34; }, () => {
          som.pop(); estalo('bolo'); estalo('mesa', .5); uni.faz('continencia', .8); cli.faz('pula', .4);
          F.foco = [730, 286, 1.75]; F.servir = { n: 0, t: 0, pronto: true, faca: null, fatia: null };   // agora é a criança quem serve
        });
        depois(1.1, () => { uni.lado = -1; const v = { x: uni.x, y: uni.y }; uni.marcha = true; anima(.7, p => { uni.x = mix(v.x, uni.casa.x, suave(p)); uni.y = mix(v.y, uni.casa.y, suave(p)) - Math.sin(p * Math.PI) * 40; }, () => { uni.marcha = false; uni.lado = 1; uni.fora = false; }); });
      });
    });
  });
}
// Cada toque corta um pedaço e leva até a boca do freguês; três pedaços e ele faz a festa. Parada, a fatia vai sozinha depois de um tempinho.
function servir() {
  const s = F.servir, b = F.bolo; if (!s || !s.pronto) return;
  s.pronto = false; s.t = 0; F.parado = 0; acordarCliente();
  if (s.n === 0 && !F.provou && b.cobertura === 'glace' && (b.glace || 0) !== (F.cliente.glace || 0)) {   // não era bem essa cor... ele estranha, mas prova
    F.provou = true; cli.faz('estica', .9); som.volta(); bun.faz('ombros', .8); falar('Ué... não era bem essa cor. Mas eu provo!', { auto: 1.6 }); depois(1.7, () => { s.pronto = true; servir(); }); return;
  }
  const n = ++s.n, de = { x: b.x + (n === 2 ? -9 : 9), y: b.y - 30 }, cor = F.cliente.cobertura === 'canela' ? (b.calda ? '#C9822B' : '#9C5426') : GLACES[b.glace || 0].cor;
  s.faca = 0; som.toque(); estalo('bolo', .25);
  anima(.16, p => { s.faca = p; }, () => {
    s.faca = null; som.pop(); b.mordidas = n; b.mor = b.mor.filter(m => n === 1 ? m.x < 8 : false); if (n === 3) b.comido = true;
    solta(7, de.x, de.y, [cor, b.massa || COR.bolo], { vel: 70, vida: .35, r: 3 });
    const f = s.fatia = { x: de.x, y: de.y, giro: 0, cor }, para = cli.boca();
    anima(.34, p => { const q = suave(p); f.x = mix(de.x, para.x, q); f.y = mix(de.y, para.y, q) - Math.sin(p * Math.PI) * 28; f.giro = p * 1.1; }, () => {
      s.fatia = null; cli.faz('morde', .5); som.mastiga(); if (!uni.fora && n === 3) uni.faz('pisca', .6);
      solta(9, para.x, para.y, [cor, b.massa || COR.bolo], { vel: 90, vida: .45 });
      depois(.62, () => { if (n < 3) s.pronto = true; else { F.servir = null; festejar(); } });
    });
  });
}
function andarServir(dt) { const s = F.servir; if (s && s.pronto && (s.t += dt) > (s.n ? 2.4 : 3.4)) servir(); }
function desMesa() {
  const x = MESA.x, y = MESA.y, e = esc('mesa');
  sombra(x, 379, 62, 6);
  peca(luz(COR.madeiraEsc, x - 8, x + 8, .14), () => caixa(x - 7, y + 4, 14, 32, 4)); peca(COR.madeiraEsc, () => caixa(x - 30, y + 32, 60, 9, 4.5));
  em(x, y, e, 0, () => {
    peca(luz(COR.madeira, -66, 66, .12), () => caixa(-60, -4, 120, 12, 6));
    const t = () => { g.moveTo(-53, -6); g.lineTo(53, -6); g.lineTo(53, 12); for (let i = 4; i >= 0; i--) g.quadraticCurveTo(-53 + i * 21.2 + 10.6, 25, -53 + i * 21.2, 12); g.closePath(); };
    peca('#FFFDF8', t); g.save(); g.beginPath(); t(); g.clip(); g.fillStyle = 'rgba(242,160,181,.5)'; for (let i = -3; i <= 3; i++) g.fillRect(i * 18 - 4, -8, 8, 40); g.fillRect(-60, 2, 120, 5); g.restore(); peca(null, t);
  });
}
function desServir() {
  const s = F.servir, b = F.bolo; if (!s) return;
  if (s.pronto) {                                                 // um garfinho chama o toque
    brilho(b.x, b.y - 30, 58, .4 + Math.sin(relogio * 5) * .18);
    em(b.x + 34, b.y - 74 + Math.sin(relogio * 5) * 4, 1, .5, () => { g.strokeStyle = '#9AA6B2'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 16); g.lineTo(0, -4); for (const d of [-5, 0, 5]) { g.moveTo(d, -4); g.lineTo(d, -14); } g.moveTo(-5, -4); g.lineTo(5, -4); g.stroke(); });
  }
  if (s.faca !== null) em(b.x + (s.n === 2 ? -9 : 9), b.y - 62 + s.faca * 44, 1, -.25, () => { peca('#DCE3EA', () => { g.moveTo(-3, -22); g.lineTo(4, -22); g.lineTo(4, 6); g.lineTo(-3, 2); g.closePath(); }, 2); peca('#B8773F', () => caixa(-4, -36, 9, 15, 4), 2); });
  if (s.fatia) em(s.fatia.x, s.fatia.y, 1, s.fatia.giro, () => { peca(b.massa || COR.bolo, () => { g.moveTo(-10, 7); g.lineTo(10, 7); g.lineTo(0, -9); g.closePath(); }, 2); peca(s.fatia.cor, () => bola(0, -6, 8, 5), 2); });
}
function acordarCliente() { F.sono = 0; if (F.dorme) { F.dorme = 0; F.vezesDist++; cli.faz('pula', .4); som.pop(); const b = cli.boca(); solta(8, b.x + 10, b.y - 6, ['#CFE6F2', '#FFFFFF'], { vel: 80, g: 60, vida: .4, r: 3 }); } }
function festejar() {
  F.foco = null;
  cli.faz('barriga', .45); som.pop();
  const c = cli.ponto(0, .25); solta(10, c.x, c.y, ['#FFFFFF', COR.dica], { vel: 120, vida: .45 });
  depois(.45, () => { cli.faz('danca', 1); som.danca(); bun.faz('ri', 1); uni.faz('danca', 1); confete(26); falar(F.cliente.obrigado, { auto: 2.6 }); });
  const lugar = ADESIVOS[vez];
  depois(1.5, () => {
    F.estado = 'adesivo'; som.tada();
    const m0 = cli.ponto(0, .4), de = naTela(m0.x, m0.y), e = F.estrela = { x: de.x, y: de.y, e: .2, giro: 0 };
    anima(.35, p => { e.e = mix(.2, 1.9, quica(p)); e.y = de.y - 70 * suave(p); e.x = de.x - 30 * p; }, () => depois(.3, () => {
      const a = { x: e.x, y: e.y };
      anima(.6, p => { const s = suave(p); e.x = mix(a.x, lugar.x, s); e.y = mix(a.y, lugar.y, s); e.e = mix(1.9, .41, s); e.giro = s * TAU; }, () => {
        guarda.por('adesivo', true); F.estrela = null; estalo('adesivo' + vez); som.pop();
        bolos = bolos.filter(q => q.cliente !== F.cliente.id).concat({ cliente: F.cliente.id, receita: F.cliente.receita, glace: F.bolo.glace || 0, mor: F.feito || [], massa: F.bolo.massa || null, dec: F.bolo.dec && F.bolo.dec.n ? [F.bolo.dec.tipo, F.bolo.dec.n] : null });   // o álbum guarda o bolo como ela fez
        guarda.por('bolos', bolos);
        confete(20); solta(12, lugar.x, lugar.y, [COR.dica, COR.rosa], { vel: 130, vida: .6, tipo: 'estrela', r: 4, tela: 1 });
        // o Noodle abre espaço para os dois botões
        cli.lado = -1; cli.marcha = true;
        const nx = cli.x, bx = F.bolo; anima(.3, p => { bx.some_ = p; });
        anima(.8, p => { cli.x = mix(nx, FORNO.cx, suave(p)); }, () => { cli.marcha = false; cli.lado = 1; cli.faz('pula', .4); darPremio(() => { F.estado = 'fim'; F.parado = 0; som.toque(); anima(.4, p => { F.botoes = quica(p); }); }); });
      });
    }));
  });
}
// Moedas e estrelas. Toda entrega paga 10; cada acerto paga à parte: pedido certo +6, capricho +4, travessura espantada +4.
// Três acertos dão 3 estrelas (+10), um ou dois dão 2 (+5), nenhum dá 1. Nunca se perde moeda.
function premiar() {
  const b = F.bolo, c = F.cliente, xs = (F.feito || []).slice().sort((a, z) => a - z);
  const certo = c.cobertura !== 'glace' || (b.glace || 0) === (c.glace || 0), capricho = xs.every((x, i) => !i || x - xs[i - 1] >= 12), travessura = !!F.espantou;
  const n = certo + capricho + travessura, est = n === 3 ? 3 : n ? 2 : 1;
  return { acertos: [certo, capricho, travessura], est, moedas: 10 + (PAGA[c.prod] || 0) + certo * 6 + capricho * 4 + travessura * 4 + [0, 0, 5, 10][est] };
}
function darPremio(fim) {
  const p = premiar(), k = chave(F.cliente);
  p.rapido = perfil === 'cecilia' && F.tempo <= 60; if (p.rapido) p.moedas = Math.round(p.moedas * 1.5);   // relógio da Cecília: em até 60 s vale metade a mais
  p.dobro = F.desafio && desafioAberto(); if (p.dobro) { p.moedas *= 2; guarda.por('desafio', hoje()); }       // desafio do dia: a primeira entrega paga em dobro
  const P = F.premio = { ...p, vis: [0, 0, 0], some: 0, voam: [] };
  moedas += p.moedas; guarda.por('moedas', moedas); placar.entregas++; placar.ganhas += p.moedas; guarda.por('placar', placar); estrelas[k] = Math.max(+estrelas[k] || 0, p.est); guarda.por('estrelas', estrelas);
  for (let i = 0; i < 3; i++) depois(.25 + i * .32, () => { if (i < p.est) nota(660 + i * 220, 0, .35, .22, 'triangle'); else som.passo(); anima(.45, q => { P.vis[i] = quica(q); }); });
  const n = Math.min(14, Math.ceil(p.moedas / 2)), cada = p.moedas / n;
  for (let i = 0; i < n; i++) depois(1.35 + i * .07, () => {
    const m = { x: 352 + (i % 3) * 70, y: 150, p: 0 }; P.voam.push(m);
    anima(.55, q => { m.p = q; }, () => { P.voam.splice(P.voam.indexOf(m), 1); moedasVistas += cada; estalo('cofre', .25); nota(1200 + (i % 4) * 90, 0, .06, .1); });
  });
  depois(1.35 + n * .07 + .75, () => { moedasVistas = moedas; anima(.3, q => { P.some = q; }, () => { F.premio = null; fim(); }); });
}
function confete(n) { solta(n, 560, -6, [COR.rosa, COR.dica, '#8FB9D6', COR.folha, COR.morango], { dir: Math.PI / 2, leque: 1.6, vel: 80, g: 130, r: 5, vida: 2.2, area: 420, tipo: 'papel', tela: 1 }); }

// Dica sem botão
function proximoAlvo() {
  if (F.rolo) return { x: FORMA.x, y: FORMA.y - 20, r: 76 };
  switch (F.estado) {
    case 'pendurada': return { x: cli.x, y: cli.y - cli.h / 2, r: 76 };
    case 'ingrediente': return F.ocupado ? null : { ...INGR, r: 58 };
    case 'mistura': return { x: TIGELA.x, y: TIGELA.y + 20, r: 74 };
    case 'forno': return F.forma && F.forma.em === 'bancada' ? (F.forma.marcada ? { x: FORNO.cx, y: 262, r: 82 } : { x: FORMA.x, y: FORMA.y - 20, r: 58 }) : null;
    case 'decora': return F.roubo ? null : !F.cobriu ? { ...slots()[0], r: 40 } : daParaEntregar() ? { x: F.bolo.x, y: F.bolo.y - 40, r: 66 } : F.bolo.mor.length < F.cliente.quantos ? { x: POTE.x, y: POTE.y + 6, r: 42 } : null;
    case 'fim': return { x: BT_PROX.x + 36, y: BT_PROX.y + 36, r: 58 };
  }
  return null;
}
function darDica() {
  if (F.estado === 'pendurada' && ++F.dicas > 1) { descerDoTeto(); return; }   // ninguém fica preso na chegada
  const a = proximoAlvo(); if (!a) return;
  F.dica = { ...a, t: 0 };
  const lado = a.x < bun.x ? -1 : 1;
  if (!bun.marcha) bun.lado = lado; bun.faz('pula', .4); som.toque();
  depois(1.3, () => { if (!bun.marcha) bun.lado = F.bunLado; });
}

// ───────────── Desenho da cena ─────────────
// O pedido: grande quando chega, tira pequena no canto durante a receita, e grande de novo quando a criança toca.
let figuras = {};
const etapa = () => ({ ingrediente: 0, mistura: 0, forno: 1, decora: 2 })[F.estado] ?? -1;
function lugarQuadro(i) {
  const q = F.quadros[i], c = QUADROS[i], m = F.compacto;
  let x = mix(c.x + c.w / 2, 134 + i * 84, m), y = mix(c.y + c.h / 2, 46, m), e = mix(1, .58, m);
  if (m > 0 && etapa() === i) e *= 1 + m * (.07 + Math.sin(relogio * 3) * .015);
  if (q.rep > 0) { const a = suave(Math.min(1, (1 - q.rep) * 7, q.rep * 7)); x = mix(x, LARG / 2, a); y = mix(y, 170, a); e = mix(e, 1.7, a); }
  return { x, y, e };
}
const caixaQuadro = i => { const l = lugarQuadro(i); return { x: l.x - 66 * l.e, y: l.y - 58 * l.e, w: 132 * l.e, h: 116 * l.e }; };
function desQuadro(i) {
  const q = F.quadros[i]; if (q.v <= 0) return;
  const l = lugarQuadro(i), teto = F.cliente.chega === 'teto', s = teto ? quica(q.v) : suave(q.v), de = teto ? { x: l.x, y: -90 } : { x: 690, y: 190 };
  const x = mix(de.x, l.x, s), y = mix(de.y, l.y, s) - (teto ? 0 : Math.sin(q.v * Math.PI) * 20), e = l.e * (teto ? 1 : mix(.12, 1, s));
  if (F.fios > 0) { g.globalAlpha = F.fios; g.strokeStyle = '#B98A5A'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, vista.topo - 5); g.lineTo(x, y - 56); g.stroke(); g.globalAlpha = 1; }
  if (q.v < 1 || q.rep > 0 || F.vira > 0 || (q.aceso > 0 && q.aceso < 1)) { em(x, y, e, F.vira * Math.PI + (F.vira ? Math.sin(relogio * 2.2 + i) * .035 : 0), () => pintarQuadro(i)); return; }
  const k = vez + '-' + i + (q.aceso ? 'a' : etapa() === i ? 'v' : '') + (i === 2 && q.aceso && F.bolo ? (F.bolo.glace || 0) + '/' + (F.feito || F.bolo.mor.map(m => Math.round(m.x))).join() : '');
  if (!figuras[k]) {                                              // parado vira figura pronta
    const f = figuras[k] = document.createElement('canvas'), volta = g, z = vista.px * 1.15;
    f.width = Math.ceil(144 * z); f.height = Math.ceil(132 * z);
    g = f.getContext('2d'); g.lineJoin = 'round'; g.setTransform(z, 0, 0, z, 72 * z, 64 * z); pintarQuadro(i); g = volta;
  }
  em(x, y, e, 0, () => g.drawImage(figuras[k], -72, -64, 144, 132));
}
function pintarQuadro(i) {                                        // em volta de 0,0, numa caixa de 132 x 116
  const q = F.quadros[i], c1 = F.cliente, rep = q.rep > 0 ? 1 - q.rep : -1;   // rep: 0..1 enquanto repete
  g.fillStyle = 'rgba(59,42,32,.16)'; g.beginPath(); caixa(-66, -54, 132, 116, 16); g.fill();
  peca('#FFFDF8', () => caixa(-66, -58, 132, 116, 16));
  const cor = q.aceso > 0 ? COR.folha : etapa() === i ? COR.dica : null;
  if (cor) { g.globalAlpha = q.aceso || 1; g.strokeStyle = cor; g.lineWidth = 6; g.beginPath(); caixa(-60.5, -52.5, 121, 105, 12); g.stroke(); g.globalAlpha = 1; }
  if (i === 0) em(0, 1, .72, 0, () => desTigela({ dentro: ['farinha', 'ovo', 'leite'], mexe: .97, ang: rep >= 0 ? rep * TAU * 2 : -.6, colher: true, massa: F.massa }));
  const chamas = [0, 1, 2].map(n => rep < 0 || rep > (n + 1) * .25 ? 1 : 0);
  if (i === 1 && c1.id !== 'raposa') em(-38, -50, .51, 0, () => desForno({ frio: !!c1.frio, cor: c1.frio ? '#8FB9D6' : undefined, porta: 0, chamas, quente: .8, dentro: () => em(75, 142, .72, 0, () => desBolo({ tipo: 'forma', assado: 1 })) }));
  if (i === 1 && c1.id === 'raposa') {                            // ela com a xícara, e o bolo saindo do forno
    em(-54, -45, .46, 0, () => { desForno({ porta: 1, chamas, quente: .8 }); em(75, 172, 1, 0, () => desBolo({ tipo: 'forma', assado: 1 })); });
    desVapor(-19, -4, rep >= 0 ? rep * 4 : .4);
    const r = miniRaposa; if (r.tem('base')) em(35, 46, .56, 0, () => r.desenha());
    em(20, 30, .72, 0, desXicara);
  }
  if (i === 2) em(0, c1.cobertura === 'canela' ? 40 : 47, 1, 0, () => {
    const d = docePronto(c1);
    if (q.aceso > 0 && rep < 0 && F.bolo) {                       // depois de pronto, o quadrinho mostra o que a criança fez
      d.glace = F.bolo.glace || 0; const xs = F.feito || F.bolo.mor.filter(m => !m.extra).map(m => m.x);
      if (xs.length) d.mor = xs.map(x => ({ x, y: altura(x, c1.cobertura) - 3 }));
    }
    d.mor = d.mor.map((m, n) => { const p = rep < 0 ? 1 : clamp(rep * (c1.quantos + 1) - n - .3, 0, 1); return { x: m.x, y: m.y - (1 - p) * 30, e: p }; }).filter(m => m.e > 0); desBolo(d); });
  if (q.aceso > 0) em(53, 47, quica(q.aceso), 0, () => { peca('#FFFFFF', () => bola(0, 0, 13), 0); peca(COR.folha, () => bola(0, 0, 11), 0); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-1.5, 4); g.lineTo(5.5, -4); g.stroke(); });
}
const miniRaposa = new Bicho('raposa', 0, 0);
function desCozinha() {
  const est = F.estado;
  // poeirinha dançando na luz da janela
  for (let i = 0; i < 10; i++) { const u = (relogio * .035 + i / 10) % 1; g.fillStyle = `rgba(255,246,222,${Math.sin(u * Math.PI) * .55})`; g.beginPath(); bola(196 + (i * 53) % 250 + Math.sin(relogio * .5 + i) * 12, 176 + u * 190, 1.1 + (i % 3) * .45); g.fill(); }
  // Unicórsio na janela da passagem
  if (!uni.fora) { g.save(); g.beginPath(); g.rect(560, 100, 180, 214); g.clip(); uni.desenha(); g.restore(); }
  frentePassagem();
  // forno
  if (F.plim > 0) brilho(FORNO.cx, 260, 150, F.plim * .8);
  if (F.forma && F.forma.em === 'assando') brilho(FORNO.cx, 250, 120, .22 + Math.sin(relogio * 5) * .12);   // chama o toque
  const fm = F.forma, dentroForno = fm && ['dentro', 'assando', 'saindo'].includes(fm.em);
  em(FORNO.cx, 360, esc('forno'), 0, () => em(-75, -200, 1, 0, () => desForno({
    frio: !!F.cliente.frio, cor: F.cliente.frio ? '#8FB9D6' : corForno(), pedra: !F.cliente.frio && comprou('fornoPedra'), porta: F.porta, chamas: F.chamas, quente: F.quente * (.86 + .14 * Math.sin(relogio * 5)), pulsa: F.pulsaCh,
    dentro: dentroForno ? () => em(75, fm.y - 160, fm.e, 0, () => desBolo({ tipo: 'forma', massa: F.massa, assado: fm.assado, cresce: fm.em === 'assando' ? fm.cresce : fm.em === 'saindo' ? 1 : 0 })) : null
  })));
  // ── bancada ──
  if (F.balao > 0) em(700, 206, F.balao, 0, () => {
    peca('#FFFDF8', () => { g.moveTo(26, 16); g.lineTo(44, 34); g.lineTo(10, 24); }); peca('#FFFDF8', () => bola(0, 0, 40, 26)); g.fillStyle = '#FFFDF8'; g.beginPath(); g.moveTo(26, 14); g.lineTo(38, 28); g.lineTo(10, 20); g.fill();
    em(-19, 13, .3, 0, () => desTigela({ dentro: ['leite'], mexe: 1, ang: 0 })); em(12, 15, .34, 0, () => desBolo(docePronto(F.cliente)));
  });
  if (F.poca > 0) { g.globalAlpha = F.poca; g.fillStyle = '#FFFFFF'; g.beginPath(); bola(404, 378, 17, 4); bola(424, 381, 5, 2); g.fill(); g.globalAlpha = 1; }
  sombra(bun.x, 375, 34, 5); bun.desenha();
  if (uni.fora) { sombra(uni.x, 380, 36, 5); uni.desenha(); }
  // prato vazio espera o bolo
  if (!F.bolo && est !== 'fim') { sombra(PRATO.x, PRATO.y + 6, 50, 6); em(PRATO.x, PRATO.y - 2, 1, 0, desPrato); }
  if (!cli.giro) sombra(cli.x, (F.dist ? cli.casa.y : cli.y) - 2, 40, 5);
  if (F.distOn) brilho(cli.x, cli.y - cli.h * .55, 78, .42 + Math.sin(relogio * 8) * .2);   // toque nele
  if (est === 'pendurada') brilho(cli.x, cli.y - cli.h / 2, 92, .5 + Math.sin(relogio * 5) * .2);
  if (F.roubo) brilho(cli.x - 12, cli.y - cli.h * .78, 66, .42 + Math.sin(relogio * 9) * .2);   // toque nele para espantar
  cli.desenha();
  desMesa();                                                      // a mesa fica na frente dele
  if (F.dorme) {                                                 // cochilo em pé, com bolha no nariz
    const b = cli.boca(), t = .5 + Math.sin(relogio * 1.7) * .5, r = (5 + t * 9) * Math.min(1, F.dorme);
    g.fillStyle = 'rgba(207,230,242,.75)'; g.strokeStyle = 'rgba(95,154,194,.9)'; g.lineWidth = 1.6; g.beginPath(); bola(b.x + r * .8, b.y - 4, r); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); bola(b.x + r * .5, b.y - 4 - r * .4, r * .2); g.fill();
  }
  if (F.bolo) {
    const b = F.bolo; g.globalAlpha = 1 - (b.some_ || 0);
    if (b.y > 364) sombra(b.x, b.y + 6, 50, 6);
    if (F.brilhaPrato > 0) brilho(b.x, b.y - 38, 86, F.brilhaPrato * (.62 + Math.sin(relogio * 5) * .22));
    if (!(b.some_ >= 1)) em(b.x, b.y, esc('bolo') * (b.mini || 1), 0, () => { em(0, -2, 1, 0, desPrato); if (!b.comido) em(0, -3, 1, 0, () => desBolo(b)); else { g.fillStyle = COR.bolo; g.beginPath(); bola(-12, -4, 3); bola(6, -3, 2.4); bola(18, -5, 2); g.fill(); } });
    g.globalAlpha = 1;
    if (F.cliente.cobertura === 'canela' && !b.comido) desVapor(b.x, b.y - 62 * (b.mini || 1), relogio, .9);
    desServir();
  }
  if (F.rolo) desRolo();
  // tigela
  const tr = F.treme > 0 ? Math.sin(relogio * 34) * F.treme * 1.2 : 0;
  sombra(TIGELA.x, 374, 40, 5);
  if (est === 'mistura') brilho(TIGELA.x, TIGELA.y + 16, 88, .34 + Math.sin(relogio * 5) * .14);
  em(TIGELA.x + tr, TIGELA.y + 66, esc('tigela') * (comprou('tigela') ? 1.12 : 1), 0, () => em(0, -66, 1, 0, () => desTigela({ dentro: F.dentro, mexe: est === 'forno' ? (F.dentro.length ? 1 : 0) : F.mexe, ang: F.giro, colherAng: F.ang, colher: est === 'mistura', luz: F.luz, entrou: F.entrou, util: utensilio(), massa: F.massa })));
  // ingrediente da vez
  if (est === 'ingrediente' && F.ingV.e > 0) {
    const v = F.ingV, t = F.cliente.ingredientes[F.ing], seg = v.segura, pul = !F.ocupado && !seg ? 1 + Math.sin(relogio * 5) * .045 : 1;
    if (!F.ocupado && !seg) { brilho(v.x, v.y, 74, .45 + Math.sin(relogio * 5) * .2); sombra(v.x, v.y + 45, 36, 5); }
    if (v.quebrou) { for (const l of [-1, 1]) em(v.x + l * 14, v.y, v.e * .6, l * .6, () => peca('#FFF0DC', () => { g.moveTo(-26, 0); g.lineTo(-12, 9); g.lineTo(0, 0); g.lineTo(12, 9); g.lineTo(26, 0); g.bezierCurveTo(28, -44, -28, -44, -26, 0); })); }
    else em(v.x, v.y, v.e * pul * esc('ing') * (seg ? 1.08 : 1), v.giro || 0, DES[t]);
  }
  if (F.caindo) em(TIGELA.x, mix(TIGELA.y - 66, TIGELA.y, F.caindo.t * F.caindo.t), 1, 0, () => { g.fillStyle = 'rgba(255,253,246,.9)'; g.beginPath(); bola(0, 0, 15, 13); g.fill(); peca('#FFB92E', () => bola(0, 0, 9), 2); });
  // forma fora do forno
  if (F.massaVoa) em(F.massaVoa.x, F.massaVoa.y, F.massaVoa.e, 0, () => peca(F.massa ? corEntre(COR.massa, F.massa, .85) : COR.massa, () => bola(0, 0, 24 + Math.sin(relogio * 20) * 2, 18)));
  if (fm && !dentroForno) {
    const at = fm.em === 'bancada' && !fm.segura;
    if (at) { sombra(fm.x, fm.y, 36, 5); brilho(fm.x, fm.y - 18, 66, (fm.marcada ? .7 : .4) + Math.sin(relogio * 5) * .18); }
    em(fm.x, fm.y - (fm.marcada ? 5 + Math.abs(Math.sin(relogio * 6)) * 6 : 0), fm.e * esc('forma'), fm.giro || 0, () => desBolo({ tipo: 'forma', massa: F.massa, assado: fm.assado }));
  }
  // bandeja de enfeites, na frente do Bun
  if (F.prat > 0) {
    const pul = 1 + Math.sin(relogio * 4) * .04, s = F.saco, dec = est === 'decora', canela = F.cliente.cobertura === 'canela', falta = dec && F.cobriu && F.bolo.mor.length < F.cliente.quantos;
    em(0, (1 - F.prat) * 80, 1, 0, () => {
      sombra(380, 367, 100, 5);
      peca(luz('#B97B4E', 353, 366, .14, true), () => caixa(284, 353, 192, 12, 6));
      if (falta) brilho(POTE.x, POTE.y + 8, 52, .42 + Math.sin(relogio * 5) * .18);
      em(POTE.x, POTE.y + 32, .8 * esc('pote') * (falta ? pul : 1), 0, () => em(0, -40, 1, 0, () => desPote(F.noPote, F.cliente.enfeite)));
      slots().forEach((c, i) => {
        if (s.ativo && s.i === i) return;                         // este está na mão
        const chama = dec && !F.cobriu && !s.ativo && i === 0;    // o da cor do pedido chama, os outros ficam à mão
        if (chama) brilho(c.x, c.y, 46, .42 + Math.sin(relogio * 5) * .18);
        em(c.x, c.y, .72 * esc('saco' + i) * (chama ? pul : 1), 0, () => canela ? desCanela() : desSaco(F.sacos[i]));
      });
    });
    if (F.fio && F.bolo) { g.strokeStyle = GLACES[F.bolo.glace || 0].cor; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(F.fio.x, F.fio.y - 4); g.lineTo(clamp(F.fio.x, F.bolo.x - 38, F.bolo.x + 38), F.bolo.y - 48); g.stroke(); }
    if (s.ativo) em(s.x, s.y, .9, s.giro + (canela ? s.vira * Math.PI : 0), () => canela ? desCanela() : desSaco(F.sacos[s.i]));
    if (F.dec) { const y = (1 - F.prat) * 80; sombra(DECP.x, 370 + y, 30, 4); if (dec && F.cobriu && !(F.bolo.dec && F.bolo.dec.n)) brilho(DECP.x, DECP.y, 44, .3 + Math.sin(relogio * 4) * .12); em(DECP.x, DECP.y + 30 + y, .7 * esc('decp'), 0, () => em(0, -40, 1, 0, () => desPote(4, F.dec))); }
  }
  for (const m of F.voando) em(m.x, m.y, 1, m.giro, () => desEnfeite(m.tipo || F.cliente.enfeite, 11));
  for (const m of F.soltos) em(m.x, m.y, 1.1, m.giro, () => desEnfeite(F.cliente.enfeite, 11));
  for (const h of seguras.values()) if (h.tipo === 'morango') em(h.sx ?? h.x, (h.sy ?? h.y) - 10, 1.25, h.incl || 0, () => desEnfeite(F.cliente.enfeite, 11.5));
  // dica
  if (F.dica) { const d = F.dica, s = Math.sin(d.t * Math.PI); g.globalAlpha = s; g.strokeStyle = COR.dica; g.lineWidth = 8; g.beginPath(); bola(d.x, d.y, d.r * (.82 + d.t * .25)); g.stroke(); g.globalAlpha = 1; brilho(d.x, d.y, d.r * 1.2, s * .65); }
}
function desHUD() {                                               // o que fica preso na tela: pedido, botões e adesivos
  const est = F.estado;
  for (let i = 0; i < 3; i++) if (!(F.quadros[i].rep > 0)) desQuadro(i);
  botao(BT_SOM, esc('som'), '#FFFDF8', icSom);
  if (est !== 'adesivo') botao(BT_PERFIL, esc('perfil'), '#FFFDF8', () => icPerfil());
  if (['ingrediente', 'mistura', 'forno', 'decora'].includes(est)) { if (perfil === 'cecilia') em(640, 48, 1, 0, () => icRelogio(clamp(1 - F.tempo / 60, 0, 1))); if (F.desafio) em(perfil === 'cecilia' ? 604 : 640, 48, 1 + Math.sin(relogio * 4) * .05, 0, icDobro); }
  CLIENTES.forEach((c, i) => { if (entregue(c)) em(ADESIVOS[i].x, ADESIVOS[i].y, esc('adesivo' + i), .12, () => desAdesivo(c.adesivo, 11)); });
  if (F.botoes <= 0 && est !== 'adesivo') botao(BT_ALBUM, esc('album'), '#FFFDF8', icAlbum);
  if (est !== 'adesivo') { const da = !F.premio && podeComprar(); if (da) brilho(BT_LOJA.x + 28, BT_LOJA.y + 28, 50, .35 + Math.sin(relogio * 4) * .15); botao(BT_LOJA, esc('loja') * (da ? 1 + Math.sin(relogio * 4) * .03 : 1), da ? '#FFE9AE' : '#FFFDF8', icLoja); }
  if (F.botoes > 0) {
    const pn = Math.sin(relogio * 4) * .04;   // quem vem agora
    brilho(BT_PROX.x + 36, BT_PROX.y + 36, 70, .5 + pn * 6);
    botao(BT_PROX, F.botoes * esc('prox') * (1.02 + pn), '#FFE9AE', () => { const m = minis[proximoCliente()]; em(0, 24, 48 / m.h, 0, () => m.desenha()); });
    if (F.botoes >= 1 && F.autoProx > 0) { g.strokeStyle = '#7DBB5B'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(BT_PROX.x + 36, BT_PROX.y + 36, 43, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(F.autoProx / 6, 0, 1)); g.stroke(); }   // o anel enche e o próximo entra
    botao(BT_DENOVO, F.botoes * esc('denovo'), '#BFE0DC', icDeNovo);
    const pisca = F.viuAlbum ? 0 : Math.max(0, Math.sin(relogio * 5));
    if (pisca) brilho(BT_ALBUM2.x + 36, BT_ALBUM2.y + 36, 72, pisca * .9);
    botao(BT_ALBUM2, F.botoes * esc('album') * (1 + pisca * .06), pisca > .5 ? '#FFE9AE' : '#FFFDF8', icAlbum);
  }
  // cofrinho
  em(COFRE.x + COFRE.w / 2, COFRE.y + COFRE.h / 2, esc('cofre'), 0, () => {
    g.fillStyle = 'rgba(59,42,32,.18)'; g.beginPath(); caixa(-COFRE.w / 2, -COFRE.h / 2 + 3, COFRE.w, COFRE.h, 18); g.fill();
    peca('#FFFDF8', () => caixa(-COFRE.w / 2, -COFRE.h / 2, COFRE.w, COFRE.h, 18));
    em(-COFRE.w / 2 + 19, 0, 1, 0, () => desMoeda(11));
    g.fillStyle = COR.tinta; g.font = '800 19px system-ui, -apple-system, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(Math.round(moedasVistas)), -COFRE.w / 2 + 36, 1.5);
  });
  if (F.premio) {                                                 // estrelas da entrega e moedas voando para o cofrinho
    const P = F.premio; g.globalAlpha = 1 - P.some;
    for (let i = 0; i < 3; i++) if (P.vis[i] > 0) em(352 + i * 70, 150, P.vis[i], (i - 1) * .12, () => desEstrelaOuro(28, i < P.est));
    if (P.vis[2] > 0) { if (P.rapido) em(P.dobro ? 392 : 422, 204, P.vis[2], 0, () => icRelogio(1)); if (P.dobro) em(P.rapido ? 452 : 422, 204, P.vis[2], 0, icDobro); }
    g.globalAlpha = 1;
    for (const m of P.voam) { const v = suave(m.p); em(mix(m.x, COFRE.x + 19, v), mix(m.y, COFRE.y + 18, v) - Math.sin(m.p * Math.PI) * 40, 1, 0, () => desMoeda(10)); }
  }
  for (let i = 0; i < 3; i++) if (F.quadros[i].rep > 0) desQuadro(i);   // o que a criança tocou cresce por cima de tudo
  if (F.estrela) em(F.estrela.x, F.estrela.y, F.estrela.e, F.estrela.giro, () => desAdesivo(F.cliente.adesivo, 27));
}
const minis = CLIENTES.map(c => new Bicho(c.bicho, 0, 0));
let cartaoT = 0;
const VAGAS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: 112 + (i % 4) * 180, y: 96 + Math.floor(i / 4) * 142, w: 172, h: 114 }));
function desAlbum() {
  const { esq, dir, topo, base } = vista;
  g.fillStyle = COR.creme; g.fillRect(esq - 2, topo - 2, dir - esq + 4, base - topo + 4);
  g.fillStyle = 'rgba(242,160,181,.2)'; for (let x = Math.floor(esq / 40) * 40, i = 0; x < dir + 20; x += 40, i++) for (let y = Math.floor(topo / 40) * 40 + (i % 2) * 20; y < base + 10; y += 40) { g.beginPath(); bola(x, y, 4); g.fill(); }
  desPlacar();
  VAGAS.forEach((v0, i) => {
    const v = { w: 202, h: 134 }, c = CLIENTES[i], tem = c && entregue(c), fechado = c && !disponivel(c);
    em(v0.x + v0.w / 2, v0.y + v0.h / 2, (tem ? quica(clamp((cartaoT - i * .08) / .35, 0, 1)) : 1) * .85, 0, () => {
      if (fechado) g.globalAlpha = .38;                             // ainda falta comprar o produto dele na loja
      if (!tem) { g.fillStyle = 'rgba(255,253,248,.75)'; g.strokeStyle = COR.rejunte; g.lineWidth = 3; g.beginPath(); caixa(-v.w / 2, -v.h / 2, v.w, v.h, 14); g.fill(); g.stroke(); if (c) {                                                    // bicho que ainda espera o doce: tocar chama ele
          const m = minis[i]; sombra(-46, 50, 42, 5); em(-46, 46, .92, 0, desPrato); sombra(44, 52, 34, 5); em(44, 54, Math.min(1, 104 / m.h), 0, () => m.desenha());
        } else { g.fillStyle = COR.rejunte; g.beginPath(); bola(0, 0, 6); g.fill(); }
        return; }
      g.fillStyle = 'rgba(59,42,32,.16)'; g.beginPath(); caixa(-v.w / 2, -v.h / 2 + 5, v.w, v.h, 14); g.fill();
      peca('#FFFDF8', () => caixa(-v.w / 2, -v.h / 2, v.w, v.h, 14));
      g.fillStyle = '#F6DCE2'; g.beginPath(); caixa(-v.w / 2 + 8, -v.h / 2 + 8, v.w - 16, v.h - 16, 8); g.fill();
      sombra(-46, 50, 42, 5); em(-46, 46, .92, 0, () => { desPrato(); em(0, -1, 1, 0, () => desBolo(doceFeito(c))); });
      const m = minis[i]; sombra(44, 52, 34, 5); em(44, 54, Math.min(1, 104 / m.h), 0, () => m.desenha());
      em(-82, -48, 1, -.2, () => desAdesivo(c.adesivo, 16));
      for (let n = 0; n < 3; n++) em(64 + n * 15, -52, 1, 0, () => desEstrelaOuro(7, n < (+estrelas[chave(c)] || 0)));
      if (c) { g.fillStyle = '#FFFDF8'; g.beginPath(); caixa(-70, 44, 140, 24, 12); g.fill(); g.fillStyle = COR.tinta; g.font = '800 15px system-ui, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.nome, 0, 57); }
    });
    if (c && !tem) { g.globalAlpha = fechado ? .5 : 1; g.fillStyle = COR.tinta; g.font = '800 13px system-ui, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.nome, v0.x + v0.w / 2, v0.y + v0.h - 13); g.globalAlpha = 1; }
    if (c && !fechado && i === desafioDoDia() && albumDesafio) em(v0.x + v0.w - 12, v0.y + 10, 1 + Math.sin(relogio * 4) * .06, 0, icDobro);
  });
  botao(BT_VOLTA, esc('volta'), '#FFFDF8', icVolta);
}
function desGirar() {                                             // só o ícone, sem texto
  const w = innerWidth, h = innerHeight, s = Math.min(w, h) / 260;
  g.setTransform(vista.dpr, 0, 0, vista.dpr, 0, 0);
  g.fillStyle = COR.rosa; g.fillRect(0, 0, w, h);
  const t = relogioReal % 2.4, p = suave(clamp((t - .5) / .7, 0, 1)) * (t > 2.1 ? suave((2.4 - t) / .3) : 1);
  em(w / 2, h / 2, s, 0, () => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#FFFDF8'; g.lineWidth = 9;
    g.beginPath(); g.arc(0, 0, 98, -2.5, -.75); g.stroke(); g.beginPath(); g.moveTo(74, -92); g.lineTo(74, -65); g.lineTo(46, -65); g.stroke();
    g.rotate(p * Math.PI / 2);
    peca('#FFFDF8', () => caixa(-36, -64, 72, 128, 13), 5); peca('#BFE0DC', () => caixa(-27, -50, 54, 94, 5), 3.5);
    g.fillStyle = COR.tinta; g.beginPath(); bola(0, 54, 4); g.fill();
  });
}
function desPingos(soTela) {
  for (const p of pingos) {
    if (soTela !== undefined && p.tela !== soTela) continue;
    const q = 1 - p.t / p.vida; g.fillStyle = p.cor; g.globalAlpha = Math.min(1, q * 2);
    if (p.tipo === 'bola') { g.beginPath(); bola(p.x, p.y, p.r * (.5 + q * .5)); g.fill(); }
    else em(p.x, p.y, 1, p.gira + p.t * 5, () => {
      if (p.tipo === 'papel') g.fillRect(-p.r, -p.r * .5 * Math.cos(p.t * 9 + p.gira), p.r * 2, p.r * Math.cos(p.t * 9 + p.gira));
      else { g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.r * .4 : p.r * 1.5, a = i * Math.PI / 4; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    });
  }
  g.globalAlpha = 1;
}

// ───────────── Toque ─────────────
const noBotao = (p, b, folga = 8) => p.x >= b.x - folga && p.x <= b.x + b.w + folga && p.y >= b.y - folga && p.y <= b.y + b.h + folga;
const noBicho = (p, b) => Math.abs(p.x - b.x) < b.w / 2 && p.y < b.y + 4 && p.y > b.y - b.h;
function mundo(e) { const x = deLado ? e.clientY : e.clientX, y = deLado ? innerWidth - e.clientX : e.clientY; return daTela((x - vista.ox) / vista.k, (y - vista.oy) / vista.k); }
function segurando(tipo) { for (const h of seguras.values()) if (h.tipo === tipo) return true; return false; }

function desceu(p, id) {
  if (p.tx === undefined) { const n = naTela(p.x, p.y); p = { x: p.x, y: p.y, tx: n.x, ty: n.y }; }
  const t = { x: p.tx, y: p.ty };                                // t: na tela (pedido, botões, álbum); p: na cozinha
  F.parado = 0; F.dica = null;
  if (noBotao(t, BT_NOVA) && (tela_ === 'perfil' || tela_ === 'cozinha')) { if (mostraNova() || relogio - armouEm < 3) atualizar(); else { armouEm = relogio; som.pop(); } return; }   // presente: um toque; setas: dois toques, para não recarregar sem querer
  if (tela_ === 'perfil') { for (const q in CARTA_P) if (noBotao(t, CARTA_P[q], 0)) { trocarPerfil(q); return; } return; }
  if (tela_ === 'loja') { tocouLoja(t); return; }
  if (tela_ === 'album') {
    if (noBotao(t, BT_VOLTA)) { estalo('volta'); som.pop(); tela_ = 'cozinha'; }
    else {
      solta(5, t.x, t.y, ['#FFFFFF', COR.dica], { vel: 80, g: 40, vida: .4, tipo: 'estrela', tela: 1 }); som.toque();
      const i = VAGAS.findIndex(v => noBotao(t, v, 0)); if (i >= 0 && CLIENTES[i]) {
        if (!disponivel(CLIENTES[i])) { lj.aba = 4; abrirLoja(); lj.sel = null; return; }
        if (['fim', 'chegada', 'pendurada'].includes(F.estado) || (F.estado === 'ingrediente' && F.ing === 0 && !F.ocupado)) { som.pop(); tela_ = 'cozinha'; novaFase(i); }   // entre um pedido e outro, o bicho tocado vem para a cozinha
        else { minis[i].faz('danca', .9); som.danca(); }           // no meio de um bolo ele só dança: nada se perde
      }
    }
    return;
  }
  if (noBotao(t, BT_SOM)) {
    somLigado = !somLigado; guarda.por('som', somLigado); estalo('som');
    if (mestre) mestre.gain.value = somLigado ? .55 : 0;
    som.pop(); return;
  }
  if (F.botoes > .5) {
    if (noBotao(t, BT_DENOVO, 5)) { som.pop(); novaFase(); return; }
    if (noBotao(t, BT_PROX, 5)) { som.pop(); novaFase(proximoCliente()); return; }
    if (noBotao(t, BT_ALBUM2, 5)) { abrirAlbum(); return; }
  } else if (F.estado !== 'adesivo' && noBotao(t, BT_ALBUM)) { abrirAlbum(); return; }
  if (F.estado !== 'adesivo' && !F.premio && noBotao(t, BT_PERFIL)) { estalo('perfil'); som.pop(); abrirPerfil(); return; }
  if (F.estado !== 'adesivo' && !F.premio && (noBotao(t, BT_LOJA) || noBotao(t, COFRE, 4))) { abrirLoja(); return; }
  F.autoProx = 0;
  if (F.fala && F.fala.botao) { fecharFala(); return; }            // o toque (ou o botão verde) passa a fala
  if (F.servir) { servir(); return; }                              // na mesa, o toque serve um pedaço
  if (['entrega', 'adesivo', 'chegada'].includes(F.estado)) F.pressa = 1.5;   // tocar durante a chegada ou a festa faz andar mais rápido
  const e0 = F.estado;
  if (e0 === 'pendurada' && Math.abs(p.x - cli.x) < 70 && p.y > cli.y - cli.h - 10 && p.y < cli.y + 24) { F.espantou = true; descerDoTeto(); return; }
  for (let i = 0; i < 3; i++) if (F.quadros[i].v >= 1 && noBotao(t, caixaQuadro(i), 4)) { if (e0 === 'pendurada') { estalo('cli'); som.volta(); } repetirQuadro(i); return; }

  const e = F.estado;
  if (F.roubo && Math.abs(p.x - cli.x) < 52 && p.y > cli.y - cli.h - 12 && p.y < cli.y + 6) { fimDoRoubo(true); return; }   // espantou o ladrão de morango
  if (e === 'ingrediente' && F.ingV.e > .5) {
    if (!F.ocupado && !segurando('ing') && noBotao(p, { x: 190, y: 284, w: 120, h: 96 }, 10)) {
      F.ingV.segura = true; estalo('ing', .2); som.toque(); seguras.set(id, { tipo: 'ing', x0: p.x, y0: p.y, x: p.x, y: p.y, anda: 0 }); return;
    }
    if (noTigela(p)) { estalo('tigela'); estalo('ing'); som.toque(); return; }
  }
  if (e === 'mistura' && noTigela(p) && !segurando('mexe')) {
    estalo('tigela', .2); seguras.set(id, { tipo: 'mexe', x: p.x, y: p.y, x0: p.x, y0: p.y, anda: 0, a: Math.atan2(p.y - TIGELA.y - 14, p.x - TIGELA.x), girou: 0 }); som.toque(); return;
  }
  const f = F.forma;
  if (e === 'forno' && F.rolo && Math.abs(p.x - FORMA.x) <= 130 && p.y >= 262) { tocarRolo(p, id); return; }   // fora da tábua, o toque segue para os bichos
  if (e === 'forno' && f) {
    if (f.em === 'bancada') {
      const naForma = Math.abs(p.x - f.x) < 58 && p.y > f.y - 58;
      if (naForma && !segurando('forma')) { f.segura = true; som.toque(); estalo('forma', .2); seguras.set(id, { tipo: 'forma', x0: p.x, y0: p.y, x: p.x, y: p.y, dx: f.x - p.x, dy: f.y - p.y, anda: 0 }); return; }
      if (noBotao(p, FORNO, 6)) { if (f.marcada) entrarNoForno(); else { estalo('forno'); estalo('forma'); som.toque(); } return; }
    } else if (noBotao(p, FORNO, 6)) { if (f.em === 'assando') abanar(); else { estalo('forno'); som.toque(); } return; }
  }
  if (e === 'decora' && F.prat > .8) {
    const s = F.saco, noAlto = p.y > 288 && p.y < 376, qual = noAlto ? slots().findIndex(c => Math.abs(p.x - c.x) < 23) : -1;
    if (qual >= 0) {
      if (s.ativo) { if (s.i === qual) passadaSozinha(); else { estalo('saco' + qual); som.toque(); } return; }
      if (F.cobriu) { trocarGlace(qual); return; }
      Object.assign(s, slots()[qual], { i: qual, ativo: true, passadas: 0, vira: 0, giro: 0 });
      if (F.bolo.cobertura === 'glace') F.bolo.glace = F.sacos[qual];      // a cor é a do saco que ela pegou
      som.toque(); estalo('saco' + qual, .2); seguras.set(id, { tipo: 'saco', x0: p.x, y0: p.y, x: p.x, y: p.y, anda: 0 }); return;
    }
    if (p.y > 274 && p.y < 386 && Math.abs(p.x - POTE.x) < 40) {
      if (F.noPote > 0 && !segurando('morango')) { F.noPote--; som.toque(); estalo('pote', .2); seguras.set(id, { tipo: 'morango', x0: p.x, y0: p.y, x: p.x, y: p.y, anda: 0 }); } else { estalo('pote'); som.toque(); }
      return;
    }
    if (F.dec && Math.abs(p.x - DECP.x) < 34 && p.y > 284 && p.y < 386) { porDec(); return; }
    const b = F.bolo;
    if (Math.abs(p.x - b.x) < 62 && p.y > b.y - 104 && p.y < b.y + 20) {
      let m = null, d = 17;
      for (const c of b.mor) { const q = Math.hypot(b.x + c.x - p.x, b.y + c.y - p.y); if (!c.extra && q < d) { d = q; m = c; } }
      if (m || daParaEntregar()) { seguras.set(id, { tipo: 'bolo', m, x0: p.x, y0: p.y, x: p.x, y: p.y, anda: 0 }); estalo('bolo', .2); return; }
      estalo('bolo'); som.toque(); estalo(F.cobriu ? 'pote' : 'saco0'); return;
    }
    if (noBicho(p, uni) && daParaEntregar()) { entregar(); return; }
  }
  // nenhum toque morto
  for (let i = 0; i < CLIENTES.length; i++) if (entregue(CLIENTES[i]) && dist(t, ADESIVOS[i]) < 14) { estalo('adesivo' + i); som.plim(); solta(8, ADESIVOS[i].x, ADESIVOS[i].y, [COR.rosa, COR.dica], { vel: 100, vida: .5, tipo: 'estrela', tela: 1 }); return; }
  if (F.distOn && Math.abs(p.x - cli.x) < 56 && p.y < cli.y + 10 && p.y > cli.y - cli.h - 10) { acalmar(); return; }
  if (noBicho(p, cli)) { const livre = !['entrega', 'adesivo', 'chegada'].includes(e); if (F.dorme) { F.espantou = true; acordarCliente(); return; } if (livre) cli.faz(e === 'fim' ? 'danca' : 'estica', .9); if (e === 'fim') som.danca(); else som.volta(); solta(4, p.x, p.y, ['#FFFFFF'], { vel: 70, vida: .35 }); return; }
  if (noBicho(p, bun)) { if (!bun.gesto) bun.faz('ombros', .6); som.passo(); solta(4, p.x, p.y, ['#FFFFFF'], { vel: 70, vida: .35 }); return; }
  if (noBicho(p, uni)) { if (e !== 'entrega') uni.faz(Math.random() < .5 ? 'continencia' : 'pisca', .8); som.passo(); solta(4, p.x, p.y, ['#FFFFFF'], { vel: 70, vida: .35 }); return; }
  if (noBotao(p, FORNO, 0)) { estalo('forno'); som.passo(); return; }
  if (noTigela(p)) { estalo('tigela'); som.passo(); return; }
  som.toque(); solta(6, p.x, p.y, [COR.dica, '#FFFFFF', COR.rosa], { vel: 80, g: 40, vida: .45, tipo: 'estrela', r: 3 });
}
const noTigela = p => Math.abs(p.x - TIGELA.x) < 72 && p.y > TIGELA.y - 40 && p.y < 386;
function moveu(p, id) {
  if (F.rolo && F.rolo.dedo && F.rolo.dedo.id === id) { if (F.rolo.tipo === 'rolo') rolar(p.x); else girarExtra(p); return; }
  const h = seguras.get(id); if (!h) return;
  F.parado = 0;
  const d = Math.hypot(p.x - h.x, p.y - h.y); h.anda = Math.max(h.anda, Math.hypot(p.x - h.x0, p.y - h.y0));
  h.andou = (h.andou || 0) + d;
  if (h.tipo === 'mexe') {
    const cx = TIGELA.x, cy = TIGELA.y + 14, r = Math.hypot(p.x - cx, p.y - cy), a = Math.atan2(p.y - cy, p.x - cx);
    let da = a - h.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
    if (r > 7 && r < 130) { F.ang = a; F.giro += clamp(da, -1.2, 1.2); F.vg = clamp(da * 45, -16, 16); h.girou += Math.abs(da); if (h.andou > 8) mexer(Math.min(1.2, Math.abs(da))); }
    h.a = a;
  }
  if (h.tipo === 'saco' && h.anda > 8) { h.solto = true; F.saco.vira = 1; passarGlace(p.x, p.y + 22, d); }
  if (h.tipo === 'bolo' && h.anda > 14 && daParaEntregar()) { seguras.delete(id); entregar(); return; }
  h.x = p.x; h.y = p.y;
}
function subiu(p, id, cancelou) {
  if (F.rolo && F.rolo.dedo && F.rolo.dedo.id === id) F.rolo.dedo = null;
  const h = seguras.get(id); if (!h) return;
  seguras.delete(id); F.parado = 0;
  const toque = !cancelou && h.anda < 12;
  if (h.tipo === 'ing') {
    const v = F.ingV; v.segura = false; if (!cancelou) { v.x = INGR.x + p.x - h.x0; v.y = INGR.y + p.y - h.y0; }
    const perto = Math.max(0, Math.abs(v.x - TIGELA.x) - 62) < ENCAIXE && v.y > TIGELA.y - 66 - ENCAIXE - 20;
    const dedo = Math.hypot(Math.max(0, Math.abs(p.x - TIGELA.x) - 62), Math.max(0, TIGELA.y - 19 - p.y)) <= ENCAIXE;
    if (toque || (!cancelou && (dedo || (perto && v.x < INGR.x - 30)))) porIngrediente();
    else { const a = { x: v.x, y: v.y }; v.giro = 0; F.ocupado = false; som.volta(); bun.faz('ombros', .7); anima(.4, q => { if (F.ingV === v && !v.segura && !F.ocupado) { v.x = mix(a.x, INGR.x, suave(q)); v.y = mix(a.y, INGR.y, suave(q)) - Math.sin(q * Math.PI) * 26; } }); }
  }
  if (h.tipo === 'mexe' && toque && h.andou === undefined || h.tipo === 'mexe' && toque && h.girou < .5) { F.ang += Math.PI / 2; F.vg = 9; mexer(Math.PI / 2); }
  if (h.tipo === 'forma') {
    const f = F.forma; f.segura = false;
    const dx = Math.max(0, FORNO.x - p.x, p.x - FORNO.x - FORNO.w), dy = Math.max(0, FORNO.y - p.y, p.y - 312);
    if (toque) { f.x = FORMA.x; f.y = FORMA.y; f.giro = 0; entrarNoForno(); }   // um toque e ela entra
    else if (!cancelou && Math.hypot(dx, dy) <= ENCAIXE && (p.y < 330 || h.y0 - p.y > 18)) entrarNoForno();
    else { const a = { x: f.x, y: f.y }; f.giro = 0; som.volta(); bun.faz('ombros', .7); anima(.35, q => { if (f.em === 'bancada' && !f.segura) { f.x = mix(a.x, FORMA.x, suave(q)); f.y = mix(a.y, FORMA.y, suave(q)) - Math.sin(q * Math.PI) * 22; } }); }
  }
  if (h.tipo === 'saco') {
    F.saco.giro = 0;
    if (toque) { Object.assign(F.saco, slots()[F.saco.i], { ativo: false, vira: 0 }); passadaSozinha(); }
    else { if (!F.cobriu && !F.bolo.cob.some(v => v > .1)) { bun.faz('ombros', .7); som.volta(); } guardarSaco(); }
  }
  if (h.tipo === 'morango') {
    const b = F.bolo, onde = { x: p.x, y: p.y - 10 };
    const perto = Math.hypot(Math.max(0, Math.abs(onde.x - b.x) - 38), Math.max(0, b.y - 84 - onde.y, onde.y - b.y)) <= ENCAIXE;
    if (F.estado !== 'decora') morangoVolta(onde);
    else if (toque) { const prox = lugares(F.cliente).map(l => l.x).sort((q, w) => Math.abs(q) - Math.abs(w)).find(x => b.mor.every(m => Math.abs(m.x - x) >= 15)) ?? 0; voar(onde, { x: b.x + prox, y: b.y + altura(prox, F.cliente.cobertura) - 8 }, .45, 60, () => { if (F.estado === 'decora') pousarMorango({ x: b.x + prox }); else F.noPote++; }); som.pop(); }
    else if (cancelou) morangoVolta(onde);
    else largar(onde);
  }
  if (h.tipo === 'bolo' && toque && F.estado === 'decora') { if (h.m && F.bolo.mor.includes(h.m)) tirarMorango(h.m); else entregar(); }
}
function repetirQuadro(i) {
  const q = F.quadros[i], n1 = F.cliente.quantos + 1; som.pop(); q.rep = 1;
  if (i === 2) lugares(F.cliente).forEach((_, n) => depois((n + 1) / n1 * 2.2, () => { if (q.rep > 0) som.pop(); }));
}
let albumDesafio = false;
function abrirAlbum() { lerResumo(); albumDesafio = desafioAberto(); for (const id of [...seguras.keys()]) subiu({ x: -999, y: -999 }, id, true); estalo('album'); som.pop(); som.plim(); tela_ = 'album'; cartaoT = 0; if (F.botoes > 0) F.viuAlbum = true; }

tela.addEventListener('pointerdown', e => {
  e.preventDefault(); acordarSom();
  if (girar || !pronto || e.button > 0) return;
  try { tela.setPointerCapture(e.pointerId); } catch { /* segue sem captura */ }
  desceu(mundo(e), e.pointerId);
});
tela.addEventListener('pointermove', e => {
  if (girar || !pronto || !seguras.has(e.pointerId)) return;
  const lista = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const c of lista.length ? lista : [e]) moveu(mundo(c), e.pointerId);
});
tela.addEventListener('pointerup', e => { acordarSom(); if (pronto) subiu(mundo(e), e.pointerId, girar); });
tela.addEventListener('pointercancel', e => { if (pronto) subiu(mundo(e), e.pointerId, true); });
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });

// ───────────── Loja ─────────────
// Moedas viram coisas que ficam: roupa para o Bun e o Unicórsio, utensílios que mudam número, sabores e enfeites da casa.
// Nada se gasta. A arte daqui é provisória, em vetor; os desenhos de feltro entram por cima quando chegarem.
const GL_NOME = { gAzul: 3, gVerde: 4, gChoc: 2, gMorango: 5 };
const MASSAS = { mChoc: '#8A5636', mCenoura: '#E7964B', mVermelha: '#C2424E' };
const ITENS = [
  { id: 'laco', aba: 0, preco: 25, slot: 'pesc' }, { id: 'cozinheiro', aba: 0, preco: 40, slot: 'cab' }, { id: 'redondos', aba: 0, preco: 60, slot: 'olho' }, { id: 'avental', aba: 0, preco: 80, slot: 'peito' },
  { id: 'alto', aba: 0, preco: 120, slot: 'cab' }, { id: 'escuros', aba: 0, preco: 160, slot: 'olho' }, { id: 'colete', aba: 0, preco: 220, slot: 'peito' },
  { id: 'tigela', aba: 1, preco: 100 }, { id: 'colher', aba: 1, preco: 120 }, { id: 'fornoRapido', aba: 1, preco: 180 }, { id: 'batedeira', aba: 1, preco: 220 }, { id: 'fornoPedra', aba: 1, preco: 400 },
  { id: 'cereja', aba: 2, preco: 60, grupo: 'dec' }, { id: 'granulado', aba: 2, preco: 70, grupo: 'dec' }, { id: 'confeitos', aba: 2, preco: 90, grupo: 'dec' }, { id: 'velinha', aba: 2, preco: 110, grupo: 'dec' },
  { id: 'gAzul', aba: 2, preco: 80, grupo: 'glace' }, { id: 'gVerde', aba: 2, preco: 80, grupo: 'glace' }, { id: 'gChoc', aba: 2, preco: 100, grupo: 'glace' }, { id: 'gMorango', aba: 2, preco: 100, grupo: 'glace' },
  { id: 'mChoc', aba: 2, preco: 130, grupo: 'massa' }, { id: 'mCenoura', aba: 2, preco: 150, grupo: 'massa' }, { id: 'mVermelha', aba: 2, preco: 170, grupo: 'massa' },
  { id: 'brigadeiro', aba: 4, preco: 350 }, { id: 'sorvete', aba: 4, preco: 500 }, { id: 'panqueca', aba: 4, preco: 700 }, { id: 'suco', aba: 4, preco: 900 },
  { id: 'quadro', aba: 3, preco: 80 }, { id: 'papel', aba: 3, preco: 90 }, { id: 'cortina', aba: 3, preco: 110 }, { id: 'piso', aba: 3, preco: 130 }, { id: 'luminaria', aba: 3, preco: 160 }
];
const ITEM = Object.fromEntries(ITENS.map(i => [i.id, i]));
let loja;
function lerLoja() {
  loja = guarda.ler('loja', null);
  const l = loja && typeof loja === 'object' ? loja : {}, u = l.usa && typeof l.usa === 'object' ? l.usa : {};
  const devolve = Array.isArray(l.tem) && l.tem.includes('biscoito'); if (devolve) { moedas += 200; moedasVistas = moedas; guarda.por('moedas', moedas); }   // o cookie passou a ser de graça: devolve o que custou
  const tem = [...new Set(Array.isArray(l.tem) ? l.tem.filter(i => ITEM[i]) : [])];
  const do_ = (v, grupo) => typeof v === 'string' && tem.includes(v) && ITEM[v].grupo === grupo ? v : null;
  const roupa = r => { const o = {}; for (const s of ['cab', 'olho', 'pesc', 'peito']) { const v = r && r[s]; o[s] = typeof v === 'string' && tem.includes(v) && ITEM[v].slot === s ? v : null; } return o; };
  const deco = {}; for (const i of ITENS) if (i.aba === 3 && u.deco && u.deco[i.id] && tem.includes(i.id)) deco[i.id] = true;
  loja = { tem, usa: { bun: roupa(u.bun), unicorcio: roupa(u.unicorcio), glace: do_(u.glace, 'glace'), dec: do_(u.dec, 'dec'), massa: do_(u.massa, 'massa'), deco } };
  if (devolve) guarda.por('loja', loja);                           // grava já sem o cookie, para devolver uma vez só
}
lerLoja();
const comprou = id => loja.tem.includes(id);
const voltas = () => comprou('batedeira') ? 1 : comprou('colher') ? 1.5 : 2;          // voltas para a massa ficar pronta (16, 12 ou 8 toques)
const tempoForno = () => comprou('fornoPedra') ? 3 : comprou('fornoRapido') ? 5 : 8;  // segundos assando
const utensilio = () => comprou('batedeira') ? 2 : comprou('colher') ? 1 : 0;
const corForno = () => comprou('fornoPedra') ? '#B7A48E' : comprou('fornoRapido') ? '#D5705F' : COR.forno;
function aplicarLoja() { ENCAIXE = dif().encaixe + (comprou('tigela') ? 20 : 0); }
aplicarLoja();
const podeComprar = () => ITENS.some(i => !comprou(i.id) && i.preco <= moedas);

// Roupas: desenhadas em pixels da imagem do bicho, presas a um ponto do corpo em cada pose.
// [x, y, giro, escala, distância entre os olhos, tamanho da segunda lente]
const ANCORAS = (() => {
  const b = { cab: [254, 36, 0, 1], olho: [277, 86, -.04, 1, 107, 1], pesc: [280, 214, 0, .92], peito: [262, 306, 0, 1] };
  const tres = (ox, oy, px, py, tx, ty) => ({ cab: [ox - 86, oy - 78, -.34, .78], olho: [ox + 45, oy - 2, -.03, 1, 90, .62], pesc: [px, py, .12, .85], peito: [tx, ty, 0, .7] });   // de três quartos: olho, barbicha, peito
  return {
    bun: {
      base: b, espirro: b, leite: b, lingua: b, 'sujo-glace': b,
      ovo:    { cab: [258, 40, 0, 1],     olho: [274, 104, .02, 1, 104, 1], pesc: [276, 196, 0, .8],    peito: [262, 372, 0, .8] },
      ombros: { cab: [246, 46, -.26, 1],  olho: [259, 119, -.38, 1, 98, 1], pesc: [276, 226, -.1, .92], peito: [270, 318, 0, .96] },
      rindo:  { cab: [234, 44, -.14, 1],  olho: [243, 98, -.2, 1, 100, 1],  pesc: [244, 232, -.05, .92], peito: [238, 312, 0, .96] },
      sujo:   { cab: [272, 52, .06, 1],   olho: [280, 131, .07, 1, 92, 1],  pesc: [280, 238, 0, .92],   peito: [276, 318, 0, 1] }
    },
    unicorcio: {
      base:        { cab: [212, 112, -.3, .74], olho: [267, 181, 0, .92, 112, 1], pesc: [268, 262, 0, .8], peito: [266, 372, 0, .66] },   // de frente
      continencia: tres(251, 171, 308, 276, 284, 376), desfile: tres(251, 176, 314, 286, 268, 372),
      piscando:    tres(255, 188, 332, 262, 296, 352), comemorando: tres(258, 158, 322, 236, 300, 330)
    }
  };
})();
function nuvem(cor, bs, lw) { g.strokeStyle = tom(cor, -.2); g.lineWidth = lw * 2; g.beginPath(); for (const b of bs) bola(...b); g.stroke(); g.fillStyle = cor; g.beginPath(); for (const b of bs) bola(...b); g.fill(); }
const ROUPA = {
  cozinheiro() {                                                  // 0,0: alto da cabeça
    nuvem('#FFFFFF', [[-54, -84, 42], [54, -84, 42], [0, -104, 54], [0, -62, 52]], 6);
    g.strokeStyle = '#E3DCD0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, -112); g.quadraticCurveTo(-20, -84, -24, -52); g.moveTo(26, -112); g.quadraticCurveTo(20, -84, 24, -52); g.stroke();
    peca(luz('#FBF8F2', -66, 66, .05), () => caixa(-66, -46, 132, 54, 16), 8);
  },
  alto() {
    const f = () => { g.moveTo(-60, 4); g.quadraticCurveTo(0, 24, 60, 4); g.lineTo(8, -152); g.quadraticCurveTo(0, -162, -8, -152); g.closePath(); };
    peca(luz('#8FB9D6', -60, 60, .12), f, 9);
    g.save(); g.beginPath(); f(); g.clip(); g.strokeStyle = '#F2A0B5'; g.lineWidth = 20; g.beginPath(); for (let y = -150; y < 60; y += 52) { g.moveTo(-90, y + 30); g.lineTo(90, y - 30); } g.stroke();
    g.fillStyle = '#FFD166'; g.beginPath(); for (const [x, y] of [[-14, -22], [22, -60], [-4, -96]]) bola(x, y, 7); g.fill(); g.restore(); peca(null, f, 9);
    nuvem('#FFFDF8', [-48, -24, 0, 24, 48].map(x => [x, 10 - Math.abs(x) * .1, 16]), 5);
    nuvem('#FFD166', [[0, -166, 26]], 6);
  },
  laco() {                                                        // 0,0: o nó
    const c = '#E8607A';
    for (const l of [-1, 1]) peca(luz(c, -70, 70, .12), () => { g.moveTo(0, 0); g.bezierCurveTo(l * 26, -46, l * 76, -44, l * 70, 0); g.bezierCurveTo(l * 76, 44, l * 26, 46, 0, 0); }, 9);
    g.strokeStyle = tom(c, -.25); g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (const l of [-1, 1]) { g.moveTo(l * 22, -8); g.lineTo(l * 46, -16); g.moveTo(l * 22, 8); g.lineTo(l * 46, 16); } g.stroke();
    peca(tom(c, -.08), () => caixa(-16, -19, 32, 38, 12), 13);
  },
  redondos(d = 107, r2 = 1) {                                     // 0,0: entre os olhos
    const a = -d / 2, b = d / 2, r = 42, cor = '#5B3A29';
    g.strokeStyle = cor; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + r - 2, -6); g.quadraticCurveTo((a + b) / 2 + (r - r * r2) / 2, -22, b - r * r2 + 2, -6); g.stroke();
    for (const [x, q] of [[a, r], [b, r * r2]]) { g.fillStyle = 'rgba(214,238,250,.3)'; g.beginPath(); bola(x, 0, q); g.fill(); g.lineWidth = 11; g.strokeStyle = cor; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.beginPath(); g.arc(x, 0, q * .62, 3.5, 4.5); g.stroke(); }
  },
  escuros(d = 107, r2 = 1) {
    const a = -d / 2, b = d / 2;
    g.strokeStyle = '#1F1B2A'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(a + 30, -16); g.lineTo(b - 30 * r2, -16); g.stroke();
    for (const [x, q] of [[a, 1], [b, r2]]) {
      const f = () => { g.moveTo(x - 46 * q, -26 * q); g.lineTo(x + 46 * q, -26 * q); g.quadraticCurveTo(x + 50 * q, 30 * q, x + 6 * q, 34 * q); g.quadraticCurveTo(x - 46 * q, 32 * q, x - 46 * q, -26 * q); };
      peca('#2E2A3A', f, 9); g.save(); g.beginPath(); f(); g.clip(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.moveTo(x - 30 * q, -30 * q); g.lineTo(x - 8 * q, -30 * q); g.lineTo(x - 34 * q, 36 * q); g.lineTo(x - 56 * q, 36 * q); g.fill(); g.restore();
    }
  },
  avental() {                                                     // 0,0: meio do peito
    g.strokeStyle = '#F2A0B5'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, -62); g.lineTo(-66, -118); g.moveTo(50, -62); g.lineTo(66, -118); g.stroke();
    const f = () => { g.moveTo(-64, -68); g.lineTo(64, -68); g.quadraticCurveTo(92, 14, 78, 88); g.quadraticCurveTo(0, 110, -78, 88); g.quadraticCurveTo(-92, 14, -64, -68); };
    peca(luz('#FFFDF8', -90, 90, .06), f, 9);
    g.save(); g.beginPath(); f(); g.clip(); g.strokeStyle = '#F7BFCB'; g.lineWidth = 13; g.beginPath(); for (let x = -78; x <= 78; x += 31) { g.moveTo(x, -80); g.lineTo(x * 1.12, 110); } g.stroke(); g.restore(); peca(null, f, 9);
    peca('#F2A0B5', () => caixa(-30, 8, 60, 46, 12), 12);
    g.fillStyle = '#FFFDF8'; g.beginPath(); FELTRO.coracao.traco(11); g.save(); g.translate(0, 30); g.beginPath(); FELTRO.coracao.traco(11); g.fill(); g.restore();
  },
  colete() {
    const c = '#7B5EA7';
    for (const l of [-1, 1]) {
      peca(luz(c, -100, 100, .12), () => { g.moveTo(l * 16, -84); g.quadraticCurveTo(l * 70, -96, l * 98, -52); g.quadraticCurveTo(l * 116, 30, l * 88, 86); g.lineTo(l * 30, 100); g.quadraticCurveTo(l * 44, 10, l * 16, -84); }, 9);
      peca('#9B80C4', () => { g.moveTo(l * 16, -84); g.quadraticCurveTo(l * 58, -70, l * 50, -20); g.quadraticCurveTo(l * 34, -40, l * 16, -84); }, 9);
      g.fillStyle = '#FFD166'; g.beginPath(); for (const [x, y] of [[72, -24], [84, 28], [62, 62]]) { g.save(); g.translate(l * x, y); g.moveTo(0, -9); FELTRO.estrela.traco(9); g.restore(); } g.fill();
    }
    g.fillStyle = '#FFD166'; g.strokeStyle = '#D99A1C'; g.lineWidth = 4; for (const y of [20, 56]) { g.beginPath(); bola(-40, y + 6, 8); g.fill(); g.stroke(); }
  }
};
function vestir(b) {
  const u = loja.usa[b.id]; if (!u) return;
  const A = ANCORAS[b.id], a = A[b.atual] || A.base, m = b.f.poses[A[b.atual] ? b.atual : 'base'], k = b.k * m[2];
  for (const s of ['peito', 'pesc', 'olho', 'cab']) {
    const it = u[s]; if (!it) continue;
    const [x, y, ang, e, d, r2] = a[s];
    g.save(); g.translate(b.eixo * b.k + (x - m[0]) * k, (y - m[1]) * k); g.rotate(ang); g.scale(k * e, k * e); g.lineJoin = 'round'; ROUPA[it](d, r2); g.restore();
  }
}

// Utensílio de mexer: a ponta fica em 0,0 e o cabo sobe
function desUtil(tipo) {
  if (tipo === 2) {                                               // batedor de arame
    g.strokeStyle = '#9AA6B2'; g.lineWidth = 2.2; for (const rx of [12, 6.5, .1]) { g.beginPath(); g.ellipse(0, -18, rx, 20, 0, 0, TAU); g.stroke(); }
    peca(luz('#E8607A', -5, 5, .14), () => caixa(-5, -74, 10, 40, 5));
  } else if (tipo === 1) {                                        // colher de pau
    peca(luz('#B8773F', -6, 6, .14), () => caixa(-4.5, -74, 9, 62, 4.5)); peca(luz('#C4854B', -11, 11, .14), () => bola(0, -8, 10.5, 14));
    g.strokeStyle = 'rgba(255,240,215,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, -8, 6.5, 2.6, 4.1); g.stroke();
  } else peca('#D9A06B', () => caixa(-4.5, -64, 9, 66, 4.5));
}

// Enfeites da casa
const DECX = [0, -24, 24, -12, 12];
const DECP = { x: 524, y: 340 };
const CONF = ['#F2A0B5', '#8FB9D6', '#FFD166', '#9CC96F', '#FFFFFF', '#C9A7E0'];
function desCereja(r) {
  g.save(); g.scale(r / 10, r / 10);
  g.strokeStyle = '#6FA84B'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(2, -14, 8, -17); g.stroke();
  peca(luz('#D1263F', -9, 9, .2), () => bola(0, 3, 9), 2.2); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); bola(-3.4, -.6, 2.3, 1.5); g.fill(); g.restore();
}
function desVelinha(r) {
  g.save(); g.scale(r / 10, r / 10);
  const f = () => caixa(-3.6, -12, 7.2, 24, 2.5);
  peca('#FFFDF8', f, 2); g.save(); g.beginPath(); f(); g.clip(); g.strokeStyle = '#8FB9D6'; g.lineWidth = 3; g.beginPath(); for (let y = -16; y < 16; y += 8) { g.moveTo(-6, y + 5); g.lineTo(6, y - 1); } g.stroke(); g.restore();
  const t = 1 + Math.sin(relogio * 12) * .1; g.translate(0, -13); g.scale(1 / t, t);
  peca(COR.brasa, () => { g.moveTo(0, -11); g.bezierCurveTo(6, -4, 5, 1, 0, 1); g.bezierCurveTo(-5, 1, -6, -4, 0, -11); }, 1.6);
  g.fillStyle = '#FFE08A'; g.beginPath(); bola(0, -2.4, 1.7, 2.4); g.fill(); g.restore();
}
function desPunhado(r, rolinho) {
  g.save(); g.scale(r / 10, r / 10);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? 3 + (i % 3) * 3.4 : 0; g.fillStyle = CONF[i % 6]; g.strokeStyle = 'rgba(84,56,38,.35)'; g.lineWidth = .8; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q * .8); g.rotate(i * 1.3); g.beginPath(); if (rolinho) caixa(-4.4, -1.6, 8.8, 3.2, 1.6); else bola(0, 0, 2.7); g.fill(); g.stroke(); g.restore(); }
  g.restore();
}
function desDec(b) {                                              // em cima do glacê, antes dos enfeites do pedido
  const d = b.dec; if (!d || !d.n) return;
  const alt = x => altura(x, b.cobertura);
  if (d.tipo === 'cereja' || d.tipo === 'velinha') { DECX.slice(0, d.n).forEach((x, i) => em(x, alt(x) - (d.tipo === 'velinha' ? 7 : 4), d.e && d.e[i] !== undefined ? d.e[i] : 1, x * .01, () => desEnfeite(d.tipo, d.tipo === 'velinha' ? 9 : 8))); return; }
  const rol = d.tipo === 'granulado', n = d.n * (rol ? 13 : 10);
  g.strokeStyle = 'rgba(84,56,38,.3)'; g.lineWidth = .7;
  for (let i = 0; i < n; i++) {
    const x = ((i * 47 + 13) % 67) - 33, topo = alt(x) + 8, y = topo < -36 ? mix(topo, -36, ((i * 29) % 97) / 97) : topo;
    g.fillStyle = CONF[i % 6]; g.save(); g.translate(x, y); g.rotate(i * 1.3); g.beginPath(); if (rol) caixa(-3.4, -1.2, 6.8, 2.4, 1.2); else bola(0, 0, 2.2); g.fill(); g.stroke(); g.restore();
  }
}
function porDec() {                                               // um toque no pote da casa
  const b = F.bolo, t = F.dec; if (!b || !t || F.estado !== 'decora') return;
  const peca_ = t === 'cereja' || t === 'velinha', max = peca_ ? 5 : 3;
  if (!F.cobriu) { estalo('decp'); estalo('saco0', .6); som.toque(); bun.faz('ombros', .6); return; }
  if (!b.dec) b.dec = { tipo: t, n: 0, e: [] };
  if (b.dec.n + F.decVoa >= max) { estalo('decp'); som.passo(); return; }
  som.toque(); estalo('decp', .25); F.parado = 0;
  if (peca_) {
    const x = DECX[b.dec.n + F.decVoa]; F.decVoa++;
    voar({ x: DECP.x, y: DECP.y - 22, tipo: t }, { x: b.x + x, y: b.y + altura(x, b.cobertura) - 8 }, .45, 70, () => {
      F.decVoa--; if (F.bolo !== b) return;
      const j = b.dec.n++; b.dec.e[j] = .3; anima(.25, q => { b.dec.e[j] = mix(.3, 1, quica(q)); });
      som.pop(); estalo('bolo', .25); solta(5, b.x + x, b.y + altura(x, b.cobertura) - 6, ['#FFFFFF', COR.dica], { vel: 80, vida: .35 });
    });
  } else {
    b.dec.n++; som.polvilha(); estalo('bolo', .3);
    solta(18, b.x, b.y - 118, CONF, { dir: Math.PI / 2, leque: .4, vel: 50, g: 340, r: 2.3, vida: .42, area: 64 });
  }
}

// ── a tela da loja ──
const BT_LOJA = { x: 764, y: 84, w: 56, h: 56 };
const ABAS = [0, 1, 2, 3, 4].map(i => ({ x: 28, y: 84 + i * 60, w: 54, h: 54 }));
const COFRE_L = { x: 150, y: 16, w: 96, h: 36 };
const PAINEL = { x: 104, y: 62, w: 188, h: 314 };
const cartao = n => ({ x: 304 + (n % 4) * 132, y: 16 + Math.floor(n / 4) * 120, w: 124, h: 112 });
const lj = { aba: 0, quem: 'bun', sel: null, voam: [] };
const manequim = { bun: new Bicho('bun', 0, 0), unicorcio: new Bicho('unicorcio', 0, 0) };
const daAba = () => ITENS.filter(i => i.aba === lj.aba);
function emUso(it) { const u = loja.usa; return it.slot ? u[lj.quem][it.slot] === it.id : it.aba === 1 || it.aba === 4 ? true : it.grupo ? u[it.grupo] === it.id : !!u.deco[it.id]; }
function usar(it, liga) {                                         // liga: true ao comprar; ao tocar no que já tem, troca
  const u = loja.usa;
  if (it.slot) u[lj.quem][it.slot] = liga || u[lj.quem][it.slot] !== it.id ? it.id : null;
  else if (it.grupo) u[it.grupo] = liga || u[it.grupo] !== it.id ? it.id : null;
  else if (it.aba === 3) { if (liga || !u.deco[it.id]) u.deco[it.id] = true; else delete u.deco[it.id]; }
  guarda.por('loja', loja); aplicarLoja();
  if (it.aba === 3) medir();                                      // a cozinha é pintada de novo
  if (it.slot) manequim[lj.quem].faz(lj.quem === 'bun' ? 'pula' : 'continencia', .5);
}
function comprar(it, n) {
  if (comprou(it.id) || moedas < it.preco) return;
  loja.tem.push(it.id); moedas -= it.preco; guarda.por('loja', loja); guarda.por('moedas', moedas);
  usar(it, true); lj.sel = null;
  const c = cartao(n), cx = c.x + c.w / 2, cy = c.y + c.h / 2;
  som.plim(); som.pop(); estalo('it' + it.id, .6); estalo('cofreL', .3);
  [660, 880, 1100].forEach((f, i) => nota(f, i * .09, .22, .2, 'triangle'));
  solta(22, cx, cy, [COR.dica, '#FFFFFF', COR.rosa, '#8FB9D6'], { vel: 190, g: 120, vida: .9, r: 4.5, area: 60, tipo: 'estrela', tela: 1 });
  for (let i = 0; i < Math.min(10, Math.ceil(it.preco / 15)); i++) lj.voam.push({ x: cx, y: cy, p: -i * .06 });
}
function abrirLoja() { for (const id of [...seguras.keys()]) subiu({ x: -999, y: -999 }, id, true); estalo('loja'); som.pop(); som.plim(); tela_ = 'loja'; lj.sel = null; cartaoT = 0; }
function andarLoja(dt) {
  cartaoT += dt; manequim.bun.anda(dt); manequim.unicorcio.anda(dt); minis.forEach(m => m.anda(dt));
  for (const m of lj.voam) m.p += dt / .5; lj.voam = lj.voam.filter(m => m.p < 1);
  moedasVistas += (moedas - moedasVistas) * Math.min(1, dt * 9); if (Math.abs(moedas - moedasVistas) < .5) moedasVistas = moedas;
}
function tocouLoja(t) {
  if (noBotao(t, BT_VOLTA)) { estalo('volta'); som.pop(); tela_ = 'cozinha'; lj.sel = null; moedasVistas = moedas; return; }
  const a = ABAS.findIndex(b => noBotao(t, b, 3));
  if (a >= 0) { lj.aba = a; lj.sel = null; cartaoT = 0; estalo('aba' + a); som.pop(); return; }
  if (lj.aba === 0 && noBotao(t, PAINEL, 0)) { lj.quem = t.x < PAINEL.x + PAINEL.w / 2 ? 'bun' : 'unicorcio'; lj.sel = null; manequim[lj.quem].faz('pula', .45); som.pop(); return; }
  const its = daAba(), n = its.findIndex((_, i) => noBotao(t, cartao(i), 0)), it = its[n];
  if (!it) { lj.sel = null; som.toque(); solta(5, t.x, t.y, ['#FFFFFF', COR.dica], { vel: 80, g: 40, vida: .4, tipo: 'estrela', tela: 1 }); return; }
  if (comprou(it.id)) { lj.sel = null; estalo('it' + it.id, .3); if (it.aba === 1 || it.aba === 4) { som.toque(); return; } som.pop(); usar(it); return; }
  if (moedas < it.preco) { lj.sel = null; estalo('it' + it.id); estalo('cofreL'); som.volta(); return; }   // falta moeda: o cofrinho balança
  if (lj.sel === it.id) comprar(it, n); else { lj.sel = it.id; estalo('it' + it.id, .3); som.toque(); }      // dois toques: escolhe, depois confirma
}
function icLoja() {
  peca('#FFFDF8', () => caixa(-15, -4, 30, 21, 3), 2.4); peca('#C98B5E', () => caixa(-5, 4, 10, 13, 2), 2);
  const t = () => { g.moveTo(-19, -4); g.lineTo(-15, -17); g.lineTo(15, -17); g.lineTo(19, -4); g.closePath(); };
  peca(COR.rosa, t, 2.4); g.save(); g.beginPath(); t(); g.clip(); g.fillStyle = '#FFFDF8'; for (const x of [-11, 1, 13]) { g.beginPath(); g.moveTo(x - 3, -18); g.lineTo(x + 3, -18); g.lineTo(x + 4, -3); g.lineTo(x - 4, -3); g.fill(); } g.restore(); peca(null, t, 2.4);
}
const IC_ABA = [
  () => em(0, 15, .21, 0, ROUPA.cozinheiro),
  () => em(0, -11, .36, 0, () => desTigela({ dentro: ['leite'], mexe: 1, ang: 1, colher: true, util: 1 })),
  () => em(0, 16, .42, 0, () => desBolo({ tipo: 'papel', assado: 1, cob: COB_CHEIA, cobertura: 'glace', dec: { tipo: 'cereja', n: 1 } })),
  () => desItem('quadro'),
  () => em(0, 17, .4, 0, () => desBolo(docePronto(comReceita(CLIENTES[0], 'sorvete'))))
];
function desItem(id) {                                            // cabe numa caixa de uns 70 x 60 em volta de 0,0
  g.save(); g.lineJoin = 'round';
  switch (id) {
    case 'laco': g.scale(.46, .46); ROUPA.laco(); break;
    case 'cozinheiro': g.translate(0, 28); g.scale(.36, .36); ROUPA.cozinheiro(); break;
    case 'alto': g.translate(0, 30); g.scale(.33, .33); ROUPA.alto(); break;
    case 'redondos': g.scale(.33, .33); ROUPA.redondos(); break;
    case 'escuros': g.scale(.33, .33); ROUPA.escuros(); break;
    case 'avental': g.translate(0, 6); g.scale(.28, .28); ROUPA.avental(); break;
    case 'colete': g.scale(.29, .29); ROUPA.colete(); break;
    case 'tigela': em(0, -16, .52, 0, () => desTigela({ dentro: [], mexe: 0, ang: 0 })); break;
    case 'colher': em(-14, 26, .82, .55, () => desUtil(1)); break;
    case 'batedeira': em(-14, 26, .82, .55, () => desUtil(2)); break;
    case 'fornoRapido': em(-23, -31, .31, 0, () => desForno({ porta: 0, chamas: [1, 1, 1], quente: .7, cor: '#D5705F' })); break;
    case 'fornoPedra': em(-23, -31, .31, 0, () => desForno({ porta: 0, chamas: [1, 1, 1], quente: .7, cor: '#B7A48E', pedra: true })); break;
    case 'cereja': case 'velinha': em(0, 4, 2.5, 0, () => desEnfeite(id, 10)); break;
    case 'granulado': case 'confeitos': em(0, 0, 2.4, 0, () => desEnfeite(id, 10)); break;
    case 'gAzul': case 'gVerde': case 'gChoc': case 'gMorango': em(0, -3, .7, .25, () => desSaco(GL_NOME[id])); break;
    case 'mChoc': case 'mCenoura': case 'mVermelha': em(0, 28, .78, 0, () => desBolo({ tipo: 'papel', assado: 1, massa: MASSAS[id] })); break;
    case 'biscoito': case 'brigadeiro': case 'sorvete': case 'panqueca': case 'suco': { em(0, 30, .66, 0, () => desBolo(docePronto(comReceita(CLIENTES[0], id)))); break; }
    case 'quadro': peca(COR.madeira, () => caixa(-20, -17, 40, 34, 4), 2.4); peca('#FFF6E9', () => caixa(-14, -11, 28, 22, 2), 1.6); g.fillStyle = COR.rosa; g.beginPath(); FELTRO.coracao.traco(8); g.fill(); break;
    case 'papel': peca('#FCF0E0', () => caixa(-24, -22, 48, 44, 6), 2.4); g.save(); g.beginPath(); caixa(-24, -22, 48, 44, 6); g.clip(); g.fillStyle = 'rgba(242,160,181,.45)'; for (let i = -2; i < 2; i++) { g.fillRect(i * 24, -22, 12, 44); g.fillRect(-24, i * 24, 48, 12); } g.restore(); break;
    case 'cortina': peca('#A9DCF2', () => caixa(-22, -20, 44, 42, 4), 2.4); peca(COR.madeiraEsc, () => caixa(-27, -25, 54, 6, 3), 2); for (const l of [-1, 1]) peca(COR.rosa, () => { g.moveTo(l * 24, -20); g.lineTo(l * 4, -20); g.quadraticCurveTo(l * 6, 2, l * 17, 8); g.lineTo(l * 14, 22); g.lineTo(l * 24, 22); g.closePath(); }, 2.2); break;
    case 'piso': g.save(); g.beginPath(); caixa(-24, -18, 48, 36, 6); g.clip(); g.fillStyle = '#E4F0F5'; g.fillRect(-24, -18, 48, 36); g.fillStyle = '#9CC3D9'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) g.fillRect(-24 + i * 12, -18 + j * 12, 12, 12); g.restore(); peca(null, () => caixa(-24, -18, 48, 36, 6), 2.4); break;
    case 'luminaria': g.strokeStyle = COR.tinta; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -10); g.stroke(); g.fillStyle = 'rgba(255,214,120,.55)'; g.beginPath(); bola(0, 14, 20, 12); g.fill(); peca(luz('#F3B27A', -18, 18, .14), () => { g.moveTo(-9, -12); g.lineTo(9, -12); g.lineTo(19, 10); g.lineTo(-19, 10); g.closePath(); }, 2.4); peca('#FFE9AE', () => bola(0, 12, 6, 5), 1.6); break;
  }
  g.restore();
}
function desPreco(it, pode, sel) {
  if (sel) {                                                      // escolhido: o segundo toque compra
    const p = 1 + Math.sin(relogio * 7) * .04;
    em(0, 37, p, 0, () => { peca('#7DBB5B', () => caixa(-46, -15, 92, 30, 15), 3); em(-24, 0, 1, 0, () => desMoeda(9)); g.strokeStyle = '#FFFFFF'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 0); g.lineTo(14, 8); g.lineTo(29, -8); g.stroke(); });
    return;
  }
  peca(pode ? '#FFF3D6' : '#F1EAE0', () => caixa(-42, 24, 84, 26, 13), 2);
  g.globalAlpha = pode ? 1 : .5; em(-27, 37, 1, 0, () => desMoeda(8.5)); g.globalAlpha = 1;
  g.fillStyle = pode ? COR.tinta : '#B4A69B'; g.font = '800 17px system-ui, -apple-system, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(it.preco), -14, 38.5);
}
function desLoja() {
  const { esq, dir, topo, base } = vista, u = loja.usa;
  g.fillStyle = '#F3EBDD'; g.fillRect(esq - 2, topo - 2, dir - esq + 4, base - topo + 4);
  g.fillStyle = 'rgba(143,185,214,.2)'; for (let x = Math.floor(esq / 40) * 40, i = 0; x < dir + 20; x += 40, i++) for (let y = Math.floor(topo / 40) * 40 + (i % 2) * 20; y < base + 10; y += 40) { g.beginPath(); bola(x, y, 4); g.fill(); }
  botao(BT_VOLTA, esc('volta'), '#FFFDF8', icVolta);
  ABAS.forEach((b, i) => botao(b, esc('aba' + i) * (i === lj.aba ? 1.06 : .94), i === lj.aba ? '#FFE9AE' : '#FFFDF8', IC_ABA[i]));
  em(COFRE_L.x + COFRE_L.w / 2, COFRE_L.y + COFRE_L.h / 2, esc('cofreL'), F.estala.cofreL ? Math.sin(relogio * 40) * .05 : 0, () => {
    peca('#FFFDF8', () => caixa(-COFRE_L.w / 2, -COFRE_L.h / 2, COFRE_L.w, COFRE_L.h, 18));
    em(-COFRE_L.w / 2 + 19, 0, 1, 0, () => desMoeda(11));
    g.fillStyle = COR.tinta; g.font = '800 19px system-ui, -apple-system, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(Math.round(moedasVistas)), -COFRE_L.w / 2 + 36, 1.5);
  });
  // painel: como fica
  const P = PAINEL, mx = P.x + P.w / 2;
  g.fillStyle = 'rgba(59,42,32,.1)'; g.beginPath(); caixa(P.x, P.y + 4, P.w, P.h, 20); g.fill(); peca('#FFF8EC', () => caixa(P.x, P.y, P.w, P.h, 20));
  if (lj.aba === 0) {
    [['bun', P.x + 58], ['unicorcio', P.x + 132]].sort((q, w) => (q[0] === lj.quem) - (w[0] === lj.quem)).forEach(([id, x]) => {   // quem está sendo vestido vem para a frente, maior
      const m = manequim[id], eu = lj.quem === id, e = eu ? 1.32 : .78;
      if (eu) brilho(x, P.y + 286, 74, .75);
      sombra(x, P.y + 288, 34 * e, 5); em(x, P.y + 286, e, 0, () => m.desenha());
    });
  } else if (lj.aba === 1) {
    em(mx - 52.5, P.y + 26, .7, 0, () => desForno({ porta: 0, chamas: [1, 1, 1], quente: .5 + Math.sin(relogio * 3) * .1, cor: corForno(), pedra: comprou('fornoPedra') }));
    sombra(mx, P.y + 292, 46, 5); em(mx, P.y + 286, comprou('tigela') ? 1.12 : 1, 0, () => em(0, -66, 1, 0, () => desTigela({ dentro: ['leite'], mexe: 1, ang: relogio * 2, colherAng: relogio * 2, colher: true, util: utensilio(), massa: u.massa ? MASSAS[u.massa] : null })));
  } else if (lj.aba === 2) {
    const t = u.dec, pronto_ = { tipo: 'papel', assado: 1, cobertura: 'glace', massa: u.massa ? MASSAS[u.massa] : null };
    em(mx, P.y + 120, 1.25, 0, () => { sombra(0, 5, 50, 6); desPrato(); em(0, -1, 1, 0, () => desBolo(pronto_)); });
    em(mx, P.y + 268, 1.25, 0, () => { sombra(0, 5, 50, 6); desPrato(); em(0, -1, 1, 0, () => desBolo({ ...pronto_, cob: COB_CHEIA, glace: u.glace ? GL_NOME[u.glace] : 0, dec: t ? { tipo: t, n: t === 'cereja' || t === 'velinha' ? 5 : 3 } : null })); });
  } else if (lj.aba === 4) {                                      // quem vem com cada produto
    const ks = ITENS.filter(i => i.aba === 4).map(i => i.id), k = lj.sel && ks.includes(lj.sel) ? lj.sel : ks.find(q => !comprou(q)) || ks[0];   // a receita em tamanho grande
    if (!comprou(k)) g.globalAlpha = .6; em(mx, P.y + 200, 1.7, 0, () => { sombra(0, 5, 50, 6); desPrato(); em(0, -1, 1, 0, () => desBolo(docePronto(comReceita(CLIENTES[0], k)))); }); g.globalAlpha = 1;
  } else if (fundo) {
    const w = P.w - 20, h = Math.min(P.h - 20, w * fundo.height / fundo.width), y = P.y + (P.h - h) / 2;
    g.save(); g.beginPath(); caixa(P.x + 10, y, w, h, 12); g.clip(); g.drawImage(fundo, P.x + 10, y, w, h); g.restore(); peca(null, () => caixa(P.x + 10, y, w, h, 12));
  }
  // prateleira de cartões
  daAba().forEach((it, n) => {
    const c = cartao(n), dono = comprou(it.id), uso = dono && emUso(it), sel = lj.sel === it.id, pode = moedas >= it.preco;
    if (sel) brilho(c.x + c.w / 2, c.y + c.h / 2, 96, .7 + Math.sin(relogio * 6) * .15);
    em(c.x + c.w / 2, c.y + c.h / 2, quica(clamp((cartaoT - n * .035) / .3, 0, 1)) * esc('it' + it.id) * (sel ? 1.05 : 1), F.estala['it' + it.id] && !dono && !pode ? Math.sin(relogio * 38) * .04 : 0, () => {
      g.fillStyle = 'rgba(59,42,32,.14)'; g.beginPath(); caixa(-62, -52, 124, 112, 16); g.fill();
      peca(uso ? '#EEF7E4' : '#FFFDF8', () => caixa(-62, -56, 124, 112, 16));
      if (uso) { g.strokeStyle = '#7DBB5B'; g.lineWidth = 4; g.beginPath(); caixa(-59, -53, 118, 106, 13); g.stroke(); }
      g.save(); if (!dono && !pode) g.globalAlpha = .4; g.translate(0, dono ? 2 : -14); if (dono) g.scale(1.18, 1.18); desItem(it.id); g.restore();
      if (!dono) desPreco(it, pode, sel);
      else em(44, -38, 1, 0, () => { peca(uso ? '#7DBB5B' : '#FFFDF8', () => bola(0, 0, 11), uso ? 2 : 3); if (uso) { g.strokeStyle = '#FFFFFF'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-1.5, 4); g.lineTo(5.5, -4); g.stroke(); } });
    });
  });
  for (const m of lj.voam) if (m.p > 0) { const v = suave(m.p); em(mix(COFRE_L.x + 19, m.x, v), mix(COFRE_L.y + 18, m.y, v) - Math.sin(m.p * Math.PI) * 40, 1, 0, () => desMoeda(10)); }
}

// ───────────── Produtos novos, perfis, placar e desafio do dia ─────────────
// Cada produto segue os mesmos três passos (misturar, forno ou geladeira, enfeitar) com outra base e outro pedido.
const PROD = { cafe: { massa: '#7A4E2D' }, biscoito: { massa: '#B9824A' }, brigadeiro: { massa: '#5B3A29' }, sorvete: { massa: '#F4B6C6' }, panqueca: { massa: null }, suco: { massa: '#F28BA3' } };
const BASES = {
  cafe(b) {                                                       // xícara com pires
    g.fillStyle = '#FFFFFF'; g.strokeStyle = tom('#FFFFFF', -.2); g.lineWidth = 2.2; g.beginPath(); bola(0, -2, 50, 7); g.fill(); g.stroke();
    g.strokeStyle = '#E9EEF3'; g.lineWidth = 9; g.beginPath(); g.arc(38, -30, 13, -1.3, 1.5); g.stroke(); g.strokeStyle = tom('#FFFFFF', -.2); g.lineWidth = 2; g.beginPath(); g.arc(38, -30, 17.5, -1.25, 1.45); g.stroke();
    const f = () => { g.moveTo(-38, -52); g.lineTo(38, -52); g.quadraticCurveTo(36, -8, 20, -4); g.lineTo(-20, -4); g.quadraticCurveTo(-36, -8, -38, -52); };
    peca(luz('#FFFFFF', -38, 38, .1), f); g.strokeStyle = COR.rosa; g.lineWidth = 4; g.beginPath(); g.moveTo(-33, -24); g.quadraticCurveTo(0, -16, 33, -24); g.stroke();
    peca(b.massa || '#7A4E2D', () => bola(0, -52, 37, 7), 2);
  },
  biscoito() { peca(luz('#C98F52', -44, 44, .14), () => bola(0, -36, 45, 34)); g.fillStyle = '#6B4226'; g.beginPath(); for (const [x, y] of [[-26, -30], [22, -22], [-6, -14], [30, -40], [-32, -46], [6, -34]]) bola(x, y, 4, 3.4); g.fill(); },
  brigadeiro() {
    peca(luz('#5B3A29', -40, 40, .16), () => bola(0, -40, 41, 37)); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); bola(-14, -56, 12, 6); g.fill();
    const f = () => { g.moveTo(-46, -22); g.lineTo(46, -22); g.lineTo(34, 0); g.lineTo(-34, 0); g.closePath(); };
    peca(luz('#F7C948', -46, 46, .12), f); g.save(); g.beginPath(); f(); g.clip(); g.strokeStyle = '#FFF3C4'; g.lineWidth = 4; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 11, -22); g.lineTo(i * 8.4, 0); g.stroke(); } g.restore(); peca(null, f);
  },
  sorvete(b) {
    peca(luz(b.massa || '#F4B6C6', -40, 40, .12), () => { g.moveTo(-40, -30); g.bezierCurveTo(-46, -50, -22, -58, 0, -58); g.bezierCurveTo(22, -58, 46, -50, 40, -30); g.closePath(); });
    const f = () => { g.moveTo(-36, -34); g.lineTo(36, -34); g.lineTo(22, 0); g.lineTo(-22, 0); g.closePath(); };
    peca(luz('#E2B36B', -36, 36, .12), f); g.save(); g.beginPath(); f(); g.clip(); g.strokeStyle = '#C48E45'; g.lineWidth = 1.8; g.beginPath(); for (let i = -8; i <= 8; i++) { g.moveTo(i * 10 - 20, -34); g.lineTo(i * 10 + 14, 0); g.moveTo(i * 10 + 20, -34); g.lineTo(i * 10 - 14, 0); } g.stroke(); g.restore(); peca(null, f);
    peca('#EEC27C', () => caixa(-40, -39, 80, 9, 4.5));
  },
  panqueca() { for (let i = 0; i < 3; i++) { const y = -10 - i * 17; peca(luz('#D99A55', -46, 46, .14), () => caixa(-46, y - 9, 92, 18, 9)); g.fillStyle = '#F0C283'; g.beginPath(); bola(0, y - 5, 40, 4); g.fill(); } },
  suco(b) {
    g.strokeStyle = '#E0503F'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, -30); g.lineTo(30, -100); g.stroke();
    const f = () => { g.moveTo(-34, -44); g.lineTo(34, -44); g.lineTo(25, 0); g.lineTo(-25, 0); g.closePath(); };
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); f(); g.fill(); g.save(); g.beginPath(); f(); g.clip(); g.fillStyle = b.massa || '#F28BA3'; g.fillRect(-40, -37, 80, 40); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-25, -44, 6, 44); g.restore(); peca(null, f);
  }
};
DES.chocolate = () => { peca(luz('#6B4226', -30, 30, .14), () => caixa(-30, -40, 60, 78, 8)); g.strokeStyle = '#4E2E18'; g.lineWidth = 2; g.beginPath(); for (const x of [-10, 10]) { g.moveTo(x, -40); g.lineTo(x, 10); } for (const y of [-23, -6]) { g.moveTo(-30, y); g.lineTo(30, y); } g.stroke(); peca('#F2A0B5', () => caixa(-32, 10, 64, 30, 6)); };
DES.fruta = () => { for (const [x, y, a] of [[-16, -8, -.3], [16, -8, .3], [0, -18, 0], [-6, -32, -.2], [10, -30, .25]]) em(x, y, 1, a, () => desMorango(13)); peca(luz(COR.louca, -36, 36, .1), () => { g.moveTo(-36, 0); g.bezierCurveTo(-34, 30, -20, 40, -14, 42); g.lineTo(14, 42); g.bezierCurveTo(20, 40, 34, 30, 36, 0); g.closePath(); }); g.strokeStyle = COR.rosa; g.lineWidth = 4; g.beginPath(); g.moveTo(-30, 14); g.quadraticCurveTo(0, 21, 30, 14); g.stroke(); };
DES.cafe = () => { peca(luz('#8A5636', -30, 30, .14), () => caixa(-30, -30, 60, 72, 8)); peca('#6B4226', () => caixa(-30, -44, 60, 18, 6)); peca('#FFF6E9', () => bola(0, 8, 17, 20), 2); g.fillStyle = '#5B3A29'; g.beginPath(); bola(0, 8, 9, 12); g.fill(); g.strokeStyle = '#FFF6E9'; g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -3); g.quadraticCurveTo(4, 8, -2, 19); g.stroke(); };
DES.acucar = () => { peca(luz('#FFFFFF', -28, 28, .08), () => caixa(-28, -34, 56, 76, 8)); g.fillStyle = '#8FB9D6'; g.fillRect(-27, -8, 54, 28); g.fillStyle = '#FFFFFF'; for (const [x, y] of [[-12, -2], [2, -4], [10, 4], [-4, 6]]) g.fillRect(x, y, 8, 8); peca('#E7EEF3', () => caixa(-22, -44, 44, 13, 5)); };
function desFloco(a) {
  if (a <= 0) { peca('#59636F', () => bola(0, 0, 6), 2); return; }
  g.save(); g.scale(a, a); g.rotate(relogio * .6); g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 3; i++) { const c = Math.cos(i * Math.PI / 3) * 10, s = Math.sin(i * Math.PI / 3) * 10; g.moveTo(-c, -s); g.lineTo(c, s); } g.stroke(); g.restore();
}
Object.assign(FELTRO, {
  pata: { cor: '#C98B5E', traco(r) { bola(0, r * .3, r * .62, r * .5); bola(-r * .6, -r * .3, r * .27); bola(0, -r * .62, r * .29); bola(r * .6, -r * .3, r * .27); } },
  flor: { cor: '#F28BA3', traco(r) { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; bola(Math.cos(a) * r * .55, Math.sin(a) * r * .55, r * .44); } } },
  coroa: { cor: '#F7C948', traco(r) { g.moveTo(-r, r * .65); g.lineTo(-r, -r * .5); g.lineTo(-r * .45, r * .05); g.lineTo(0, -r * .85); g.lineTo(r * .45, r * .05); g.lineTo(r, -r * .5); g.lineTo(r, r * .65); } },
  nuvem: { cor: '#8FC1E3', traco(r) { bola(-r * .48, r * .2, r * .5); bola(r * .45, r * .22, r * .46); bola(0, -r * .2, r * .58); } },
  raio: { cor: '#9CC96F', traco(r) { g.moveTo(r * .25, -r); g.lineTo(-r * .6, r * .12); g.lineTo(-r * .02, r * .12); g.lineTo(-r * .3, r); g.lineTo(r * .62, -r * .2); g.lineTo(r * .04, -r * .2); } }
});

const PAGA = { biscoito: 6, brigadeiro: 12, sorvete: 18, panqueca: 26, suco: 35 };   // produto mais caro, freguês que paga mais
const disponivel = c => true;                                     // todos os fregueses vêm desde o começo; a loja vende as receitas
function proximoCliente() { for (let k = 1; k <= CLIENTES.length; k++) { const i = (vez + k) % CLIENTES.length; if (disponivel(CLIENTES[i])) return i; } return vez; }
function sacosDe(c) { const p = c.glace || 0, s = [p, ...[0, 1].filter(i => i !== p)], l = loja.usa.glace ? GL_NOME[loja.usa.glace] : -1; if (l >= 0 && !s.includes(l)) s.push(l); return s.slice(0, 3); }

// Travessuras de distração: o cliente apronta enquanto espera e um toque nele resolve (vale a estrela da travessura).
function andarDistracao(dt) {
  const z = F.cliente.distrai; if (!z || !['ingrediente', 'mistura', 'forno', 'decora'].includes(F.estado)) return;
  if (!F.distOn && F.vezesDist < dif().dist) {
    F.sono += dt;
    if (F.sono > 5) { F.distOn = true; F.sono = 0; if (z === 'pula') [1500, 1500].forEach((f, i) => nota(f, i * .17, .12, .13, 'square')); else if (z === 'voa') nota(190, 0, .6, .1, 'sawtooth', 250); else nota(170, 0, .3, .14, 'triangle', 110); }
  }
  F.dist = clamp(F.dist + (F.distOn ? dt * 2.5 : -dt * 4), 0, 1);
  if (z === 'vira') cli.lado = F.dist > .3 ? -1 : 1;
  if (z === 'voa') cli.y = cli.casa.y - 60 * suave(F.dist) - Math.sin(relogio * 5) * 5 * F.dist;
  if (z === 'pula') cli.y = cli.casa.y - Math.abs(Math.sin(relogio * 7)) * 30 * F.dist;
}
function acalmar() { F.distOn = false; F.vezesDist++; F.espantou = true; F.parado = 0; cli.faz('pula', .4); som.pop(); som.volta(); solta(9, cli.x, cli.y - cli.h * .7, ['#FFFFFF', COR.dica], { vel: 120, vida: .45, tipo: 'estrela', r: 3 }); }
function fimDistracao() { F.distOn = false; F.dist = 0; if (F.cliente.distrai) { cli.y = cli.casa.y; cli.lado = 1; } }

// Desafio do dia: o mesmo bicho para as duas, pela data; a primeira entrega dele no dia paga em dobro.
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
function desafioDoDia() { let h = 7; for (const ch of hoje()) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h % 3; }
const desafioAberto = () => guarda.ler('desafio', null) !== hoje();
function icDobro() { peca(luz('#F7C948', -15, 15, .2), () => bola(0, 0, 15), 3); g.fillStyle = COR.tinta; g.font = '800 15px system-ui, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×2', 0, 1); }
function icRelogio(resta = 1) {                                   // resta: 0..1 do minuto
  peca('#FFFDF8', () => bola(0, 0, 15), 3);
  if (resta > 0) { g.fillStyle = resta > .25 ? '#9CC96F' : COR.brasa; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 11.5, -Math.PI / 2, -Math.PI / 2 + TAU * resta); g.closePath(); g.fill(); }
  g.strokeStyle = COR.tinta; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -7); g.lineTo(0, 0); g.lineTo(5, 3); g.stroke();
}

// Perfis
const PERFIS = { jolie: { letra: 'J', nome: 'Jolie', cor: '#F2A0B5' }, cecilia: { letra: 'C', nome: 'Cecília', cor: '#8FC1E3' } };
const CARTA_P = { jolie: { x: 162, y: 60, w: 230, h: 270 }, cecilia: { x: 452, y: 60, w: 230, h: 270 } };
const BT_PERFIL = { x: 24, y: 84, w: 56, h: 56 };
let escolheu = false, resumo = {};
function lerResumo() { for (const q in PERFIS) { const pl = guarda.ler('placar', {}, q) || {}, es = guarda.ler('estrelas', {}, q) || {}; resumo[q] = { moedas: Math.max(0, Math.floor(+guarda.ler('moedas', 0, q) || 0)), entregas: Math.floor(+pl.entregas || 0), ganhas: Math.floor(+pl.ganhas || 0), estrelas: Object.values(es && typeof es === 'object' ? es : {}).reduce((a, v) => a + (+v || 0), 0) }; } }
function abrirPerfil() { if (F) for (const id of [...seguras.keys()]) subiu({ x: -999, y: -999 }, id, true); lerResumo(); tela_ = 'perfil'; cartaoT = 0; }
function trocarPerfil(q) {
  if (escolheu && q === perfil) { tela_ = 'cozinha'; som.pop(); return; }
  escolheu = true; perfil = q; guarda.por('perfil', q);
  lerPerfil(); lerLoja(); aplicarLoja(); medir(); tela_ = 'cozinha'; novaFase(primeiroCliente()); som.pop(); som.plim();
}
function icPerfil(q = perfil || 'jolie', r = 19) { const p = PERFIS[q]; peca(luz(p.cor, -r, r, .14), () => bola(0, 0, r), 3); g.fillStyle = '#FFFFFF'; g.font = `800 ${Math.round(r * 1.3)}px system-ui, -apple-system, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.letra, 0, r * .08); }
function numero(n, x, y, tam = 19) { g.fillStyle = COR.tinta; g.font = `800 ${tam}px system-ui, -apple-system, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(n), x, y); }
function desPerfil() {
  const { esq, dir, topo, base } = vista;
  g.fillStyle = COR.creme; g.fillRect(esq - 2, topo - 2, dir - esq + 4, base - topo + 4);
  g.fillStyle = 'rgba(255,209,102,.22)'; for (let x = Math.floor(esq / 40) * 40, i = 0; x < dir + 20; x += 40, i++) for (let y = Math.floor(topo / 40) * 40 + (i % 2) * 20; y < base + 10; y += 40) { g.beginPath(); bola(x, y, 4); g.fill(); }
  Object.keys(PERFIS).forEach((q, n) => {
    const c = CARTA_P[q], p = PERFIS[q], r = resumo[q] || { moedas: 0, entregas: 0, estrelas: 0 };
    em(c.x + c.w / 2, c.y + c.h / 2, quica(clamp((cartaoT - n * .1) / .4, 0, 1)) * (1 + Math.sin(relogio * 2.4 + n * 2) * .012), 0, () => {
      g.fillStyle = 'rgba(59,42,32,.16)'; g.beginPath(); caixa(-c.w / 2, -c.h / 2 + 6, c.w, c.h, 30); g.fill();
      peca('#FFFDF8', () => caixa(-c.w / 2, -c.h / 2, c.w, c.h, 30)); g.fillStyle = tom(p.cor, .62); g.beginPath(); caixa(-c.w / 2 + 10, -c.h / 2 + 10, c.w - 20, c.h - 20, 22); g.fill();
      em(0, -54, 1, 0, () => icPerfil(q, 58)); g.fillStyle = COR.tinta; g.font = '800 22px system-ui, -apple-system, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.nome, 0, 26);
      em(-70, 62, 1, 0, () => desMoeda(12)); numero(r.moedas, -52, 63.5, 22);
      em(22, 62, 1, 0, () => desEstrelaOuro(12, true)); numero(r.estrelas, 40, 63.5, 22);
      em(-14, 112, .34, 0, () => desBolo({ tipo: 'papel', assado: 1, cob: COB_CHEIA, cobertura: 'glace', glace: n ? 3 : 0, mor: [{ x: 0, y: -80 }] })); numero(r.entregas, 6, 101, 22);
    });
  });
}
function desPlacar() {                                            // no álbum: as duas lado a lado, sem pódio
  Object.keys(PERFIS).forEach((q, n) => {
    const r = resumo[q] || { entregas: 0, estrelas: 0, ganhas: 0 }, x = 112 + n * 356, eu = q === perfil;
    peca(eu ? '#FFF3D6' : '#FFFDF8', () => caixa(x, 18, 344, 52, 26), eu ? 4 : 3);
    em(x + 28, 44, 1, 0, () => icPerfil(q, 19));
    em(x + 72, 56, .3, 0, () => desBolo({ tipo: 'papel', assado: 1, cob: COB_CHEIA, cobertura: 'glace' })); numero(r.entregas, x + 90, 45.5);
    em(x + 150, 44, 1, 0, () => desEstrelaOuro(11, true)); numero(r.estrelas, x + 166, 45.5);
    em(x + 232, 44, 1, 0, () => desMoeda(11)); numero(r.ganhas, x + 248, 45.5);
  });
}

// ── Nomes e falas: o freguês se apresenta e diz o pedido num balão, com botão de seguir ──
const pl = (n, um, mais) => n + ' ' + (n === 1 ? um : mais);
const FALAS = {                                                   // nome, jeito de chegar falando, agradecimento
  noodle:    ['Noodle', 'Oi!', 'Miau! Que delícia!'],
  raposa:    ['Raposa Insone', 'Aaah... que sono.', 'Hmm... agora sim eu acordei!'],
  lagartixa: ['Lagartixa Branca', 'Aqui em cima!', 'Valeu a descida!'],
  lampinho:  ['Lampinho', 'Au au!', 'Au! Ficou brilhando!'],
  ursolino:  ['Ursolino', 'Hum. Sem pressa.', 'Hum. Muito bom.'],
  pelicano:  ['Pelicano', 'Oba, cheguei!', 'Coube tudo no bico!'],
  abelha:    ['Rainha Abelha', 'A rainha chegou.', 'Digno da realeza!'],
  sapo:      ['Sapo Treinador', 'Vamos, vamos!', 'Nota dez! Mais uma volta!']
};
for (const c of CLIENTES) [c.nome, c.oi, c.obrigado] = FALAS[c.id];
function falar(texto, o = {}) { F.fala = { nome: F.cliente.nome, texto, v: 0, t: 0, botao: !!o.botao, auto: o.auto || 8, fim: o.fim || null, sai: false }; som.pop(); }
function fecharFala() { const f = F.fala; if (f && !f.sai) { f.sai = true; som.toque(); } }
function andarFala(dt) {
  const f = F.fala; if (!f) return;
  f.t += dt;
  if (!f.sai) { f.v = Math.min(1, f.v + dt * 5); if (f.t > f.auto) f.sai = true; }      // quem não lê não fica presa: o balão segue sozinho
  else if ((f.v -= dt * 6) <= 0) { F.fala = null; if (f.fim) f.fim(); }
}
function quebrar(t, larg) { const ls = ['']; for (const p of t.split(' ')) { const u = ls[ls.length - 1], z = u ? u + ' ' + p : p; if (u && g.measureText(z).width > larg) ls.push(p); else ls[ls.length - 1] = z; } return ls; }
function desFala() {
  const f = F.fala; if (!f) return;
  const w = 384, h = 116, x = 262, y = 92, a = naTela(cli.x, cli.y - cli.h * .7), dir = a.x > x + w / 2;
  em(x + w / 2, y + h / 2, quica(clamp(f.v, 0, 1)), 0, () => {
    g.fillStyle = 'rgba(59,42,32,.16)'; g.beginPath(); caixa(-w / 2, -h / 2 + 5, w, h, 28); g.fill();
    const l = dir ? 1 : -1, px = l * (w / 2 - 6), ty = clamp(a.y - (y + h / 2), -20, 70);
    peca('#FFFDF8', () => { g.moveTo(px, -4); g.lineTo(px + l * 40, ty); g.lineTo(px, 26); });
    peca('#FFFDF8', () => caixa(-w / 2, -h / 2, w, h, 28)); g.fillStyle = '#FFFDF8'; g.fillRect(px - l * 8 - 4, -2, 8, 26);
    em(-w / 2 + 52, 36, .6, 0, () => { desPrato(); em(0, -2, 1, 0, () => desBolo(docePronto(F.cliente))); });
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillStyle = '#C4435E'; g.font = '800 20px system-ui, -apple-system, sans-serif'; g.fillText(f.nome, -w / 2 + 102, -26);
    g.fillStyle = COR.tinta; g.font = '600 16.5px system-ui, -apple-system, sans-serif';
    quebrar(f.texto, w - 102 - (f.botao ? 74 : 24)).slice(0, 3).forEach((t, i) => g.fillText(t, -w / 2 + 102, -2 + i * 21));
    if (f.botao) em(w / 2 - 40, h / 2 - 36, 1 + Math.sin(relogio * 6) * .06, 0, () => { g.fillStyle = 'rgba(59,42,32,.18)'; g.beginPath(); bola(0, 3, 25); g.fill(); peca('#7DBB5B', () => bola(0, 0, 25)); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-7, -11); g.lineTo(12, 0); g.lineTo(-7, 11); g.closePath(); g.fill(); });
  });
}
// Atualização: o jogo olha de vez em quando se saiu versão nova e mostra um presente. Só troca quando a criança toca, nunca no meio de um bolo.
const VERSAO = 13, BT_NOVA = { x: 24, y: 148, w: 56, h: 56 };
let temNova = false;
function olharVersao() { try { fetch('versao.json?' + Date.now(), { cache: 'no-store' }).then(q => q.ok ? q.json() : null).then(j => { if (j && +j.v > VERSAO) temNova = true; }).catch(() => {}); } catch { /* sem rede: segue */ } }
olharVersao(); setInterval(olharVersao, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) olharVersao(); });
const mostraNova = () => temNova && (tela_ === 'perfil' || ['fim', 'chegada', 'pendurada'].includes(F.estado) || (F.estado === 'ingrediente' && F.ing === 0));
function icPresente() {
  peca('#E8607A', () => caixa(-15, -5, 30, 21, 3), 2.4); peca('#F28BA3', () => caixa(-18, -12, 36, 9, 3), 2.4);
  g.fillStyle = '#FFD166'; g.fillRect(-3.5, -12, 7, 28); g.strokeStyle = '#FFD166'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(-6, -16, 6, 4, -.4, 0, TAU); g.ellipse(6, -16, 6, 4, .4, 0, TAU); g.stroke();
}
let armouEm = -9, atualizando = false;
function atualizar() {                                            // busca tudo de novo na rede, passando por cima do que o navegador guardou, e recarrega
  if (atualizando) return; atualizando = true;
  const vai = () => location.reload();
  try {
    const ps = ['index.html', 'jogo.js', 'estilo.css', 'versao.json'].map(u => fetch(u, { cache: 'reload' }).catch(() => {}));
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(q => q.update())).catch(() => {});
    Promise.all(ps).then(vai, vai); setTimeout(vai, 2500);
  } catch { vai(); }
}
function icAtualizar() {
  g.strokeStyle = COR.tinta; g.lineWidth = 3.6; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const a of [0, Math.PI]) { g.save(); g.rotate(a + (atualizando ? relogio * 6 : 0)); g.beginPath(); g.arc(0, 0, 12, -2.5, -.5); g.stroke(); g.fillStyle = COR.tinta; g.beginPath(); g.moveTo(14.5, -9.5); g.lineTo(5.5, -8.5); g.lineTo(12.5, -1.5); g.closePath(); g.fill(); g.restore(); }
}
function desNova() {                                              // sempre ali: setas de atualizar; vira presente piscando quando sai versão nova
  const p = Math.sin(relogio * 5), presente = mostraNova(), armado = relogio - armouEm < 3;
  if (presente) { brilho(BT_NOVA.x + 28, BT_NOVA.y + 28, 56, .55 + p * .2); botao(BT_NOVA, 1.04 + p * .05, '#FFE9AE', icPresente); return; }
  botao(BT_NOVA, esc('nova') * (armado ? 1.06 + p * .04 : 1), armado || atualizando ? '#CFEBC0' : '#FFFDF8', icAtualizar);
}
// ───────────── Tela e laço ─────────────
const ehToque = () => navigator.maxTouchPoints > 0 && matchMedia('(any-pointer: coarse)').matches;
let deLado = false;                                               // celular em pé: o jogo é desenhado deitado, é só virar o aparelho
function medir() {
  const iw = innerWidth, ih = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2.5);
  deLado = ehToque() && ih > iw * 1.05;
  const w = deLado ? ih : iw, h = deLado ? iw : ih;
  Object.assign(tela.style, { width: w + 'px', height: h + 'px', transformOrigin: '0 0', transform: deLado ? `translate(${iw}px,0) rotate(90deg)` : 'none' });
  const r = getComputedStyle(document.getElementById('recorte')), n = k => parseFloat(r[k]) || 0;
  const p4 = [n('paddingLeft'), n('paddingTop'), n('paddingRight'), n('paddingBottom')], [e, t, d, b0] = deLado ? [p4[1], p4[2], p4[3], p4[0]] : p4, b = b0 * .4;
  tela.width = Math.max(1, Math.round(w * dpr)); tela.height = Math.max(1, Math.round(h * dpr));
  const estava = girar; girar = false;
  if (girar && !estava && F) for (const id of [...seguras.keys()]) subiu({ x: -999, y: -999 }, id, true);
  const k = Math.max(.05, Math.min((w - e - d) / LARG, (h - t - b) / ALT));
  Object.assign(vista, { dpr, k, px: k * dpr, ox: e + (w - e - d - LARG * k) / 2, oy: t + (h - t - b - ALT * k) / 2 });
  vista.esq = -vista.ox / k; vista.dir = (w - vista.ox) / k; vista.topo = -vista.oy / k; vista.base = (h - vista.oy) / k;
  if (girar) return;
  figuras = {};
  // o cenário é pintado uma vez só, com folga de nitidez para a câmera chegar perto
  const fz = Math.min(k * Math.min(dpr, 2) * 1.5, 4096 / (vista.dir - vista.esq));
  fundo = document.createElement('canvas'); fundo.width = Math.ceil((vista.dir - vista.esq) * fz); fundo.height = Math.ceil((vista.base - vista.topo) * fz);
  const volta = g; g = fundo.getContext('2d'); g.lineJoin = 'round'; g.setTransform(fz, 0, 0, fz, -vista.esq * fz, -vista.topo * fz); pintarCenario(); g = volta;
}
function aplicarVista() { const z = vista.px * cam.z; g.setTransform(z, 0, 0, z, (vista.ox + vista.k * (LARG / 2 - cam.x * cam.z)) * vista.dpr, (vista.oy + vista.k * (ALT / 2 - cam.y * cam.z)) * vista.dpr); }   // a cozinha, vista pela câmera
function aplicarTela() { g.setTransform(vista.px, 0, 0, vista.px, vista.ox * vista.dpr, vista.oy * vista.dpr); }   // o que fica preso na tela
function arrastar(dt) {                                           // o que está no dedo segue macio e inclina com o movimento
  const f = 1 - Math.exp(-dt * 26);
  for (const h of seguras.values()) {
    if (h.sx === undefined) { h.sx = h.x; h.sy = h.y; h.incl = 0; }
    h.sx += (h.x - h.sx) * f; h.sy += (h.y - h.sy) * f;
    h.incl += (clamp((h.x - h.sx) * .035, -.4, .4) - h.incl) * Math.min(1, dt * 14);
    if (h.tipo === 'ing') { const v = F.ingV; v.x = INGR.x + h.sx - h.x0; v.y = INGR.y + h.sy - h.y0; v.giro = h.incl; }
    if (h.tipo === 'forma' && F.forma) { F.forma.x = h.sx + h.dx; F.forma.y = h.sy + h.dy; F.forma.giro = h.incl * .6; }
    if (h.tipo === 'saco' && h.solto) { const s = F.saco; s.x = h.sx; s.y = h.sy - 14; s.giro = h.incl; }
  }
}
let ultimo = 0, relogioReal = 0;
function andar(dt) {
  relogio += dt;
  for (const p of pingos) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  pingos = pingos.filter(p => p.t < p.vida);
  for (const k in F.estala) if ((F.estala[k].t += dt) >= F.estala[k].dur) delete F.estala[k];
  if (tela_ === 'perfil') { cartaoT += dt; return; }
  if (tela_ === 'loja') { andarLoja(dt); return; }
  if (tela_ === 'album') { cartaoT += dt; minis.forEach(m => m.anda(dt)); return; }   // a fase espera
  andarFala(dt);
  if (['entrega', 'adesivo', 'chegada'].includes(F.estado)) { const v = F.servir || F.fala ? 1 : F.pressa > 0 ? 3 : F.ja ? 1.5 : 1; if (F.pressa > 0) F.pressa -= dt; dt *= v; }
  andarAnims(dt); arrastar(dt); andarCamera(dt); andarSoltos(dt);
  F.giro += F.vg * dt; F.vg *= Math.exp(-dt * 2.2);                // a massa segue girando um pouco e vai parando
  bun.anda(dt); cli.anda(dt); uni.anda(dt);
  if (F.cliente.chega === 'cansada' && F.vezesDist < dif().dist && ['ingrediente', 'mistura', 'forno', 'decora'].includes(F.estado)) { F.sono += dt; if (F.sono > 3.5) F.dorme = Math.min(1, F.dorme + dt * 2); }
  if (F.estado === 'fim' && F.botoes >= 1 && (F.autoProx += dt) > 6) { som.pop(); novaFase(proximoCliente()); return; }   // ninguém tocou: o próximo freguês entra sozinho
  andarBun(dt); andarServir(dt); andarDistracao(dt); if (perfil === 'cecilia' && ['ingrediente', 'mistura', 'forno', 'decora'].includes(F.estado)) F.tempo += dt;
  F.treme = Math.max(0, F.treme - dt * 5);
  if (F.fio && (F.fio.t -= dt) <= 0) F.fio = null;
  for (const q of F.quadros) if (q.rep > 0) q.rep = Math.max(0, q.rep - dt / 2.2);
  if (F.dica && (F.dica.t += dt / 1.1) >= 1) F.dica = null;
  if (seguras.size === 0) F.parado += dt;
  if (F.parado >= dif().dica + 2) { F.parado = 0; darDica(); }
}
function quadro(agora) {
  const dt = Math.min(.05, (agora - ultimo) / 1000 || 0); ultimo = agora; relogioReal += dt;
  g.lineJoin = 'round'; g.lineCap = 'butt';
  if (girar) desGirar();
  else {
    if (pronto) andar(dt);
    aplicarVista(); g.drawImage(fundo, vista.esq, vista.topo, vista.dir - vista.esq, vista.base - vista.topo);
    if (!pronto) frentePassagem();
    else if (tela_ === 'album') { aplicarTela(); desAlbum(); desPingos(); }
    else if (tela_ === 'loja') { aplicarTela(); desLoja(); desPingos(); }
    else if (tela_ === 'perfil') { aplicarTela(); desPerfil(); desNova(); desPingos(); }
    else { desCozinha(); desPingos(false); aplicarTela(); desHUD(); desFala(); desNova(); desPingos(true); }
  }
  requestAnimationFrame(quadro);
}
addEventListener('resize', medir); addEventListener('orientationchange', () => setTimeout(medir, 120));
medir(); requestAnimationFrame(quadro);
carregarBichos().then(() => { novaFase(primeiroCliente()); abrirPerfil(); pronto = true; });   // abre perguntando quem vai jogar

if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { /* sem offline: o jogo segue */ });
