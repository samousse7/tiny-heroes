// ===== Tiny Heroes, Big Loot / Petits Héros, Gros Butin — engine =====
const DEF = {};
const DOOR_LIST = [], TR_LIST = [];
let R = Math.random;
function setRandom(f) { R = f; }
// ---------- Expansion registry ----------
// Expansions call TinyHeroes.addExpansion({ id, name, icon, description, tags, cards: [...] }).
// Card files use a friendly format (see EXPANSIONS.md); it is converted here to the engine's internal format.
const EXP = {}, TAGS = {}, CLASSES = {}, WARN = [];
const SLOT = { head: { fr: 'Chapeau', en: 'Headgear' }, armor: { fr: 'Armure', en: 'Armor' }, feet: { fr: 'Chaussures', en: 'Footgear' }, hand: { fr: 'Main', en: 'Hand' }, pet: { fr: 'Animal', en: 'Pet' } };
const txt = v => v == null ? null : typeof v === 'string' ? { en: v } : v;
const nm = (d, L) => d.n[L] || d.n.en;
const tagName = (t, L) => TAGS[t] ? (TAGS[t][L] || TAGS[t].en) : t.charAt(0).toUpperCase() + t.slice(1);
const DOOR_KINDS = ['monster', 'booster', 'curse', 'class', 'wander', 'event'];
const KINDS = [...DOOR_KINDS, 'equip', 'oneshot', 'levelup', 'chest', 'steal'];
const EFF_IN = { level: e => ({ t: 'lvl', n: e.n || 1 }), cards: e => ({ t: 'cards', n: e.n || 1 }), item: e => ({ t: 'slot', s: e.slot }), bestItem: () => ({ t: 'best' }), class: () => ({ t: 'class' }), dazed: e => ({ t: 'hiccup', n: e.n || 3 }), stealItem: () => ({ t: 'steal' }), drainLevel: () => ({ t: 'drain' }), giveCards: e => ({ t: 'gift', n: e.n || 1 }) };
const SLOTS_OK = ['head', 'armor', 'feet', 'hands'];
const POWERS = ['winTies', 'discard', 'flee', 'treasure', 'bonus'];
function effIn(e, where) {
  const f = e && EFF_IN[e.t];
  if (!f) throw new Error(`unknown effect "${e && e.t}" in ${where}`);
  if (e.t === 'item' && !SLOTS_OK.includes(e.slot)) throw new Error(`bad slot "${e.slot}" in ${where}`);
  return f(e);
}
function cardIn(c, exp) {
  const where = `${exp.id}/${c.id}`;
  if (!c.id || !c.kind) throw new Error(`card without id or kind in ${exp.id}`);
  if (!KINDS.includes(c.kind)) throw new Error(`unknown kind "${c.kind}" in ${where}`);
  const d = { id: c.id, set: exp.id, kind: c.kind, deck: DOOR_KINDS.includes(c.kind) ? 'door' : 'treasure', e: c.emoji || '❓', n: txt(c.name) || { en: c.id }, art: c.art || null, gold: 0 };
  switch (c.kind) {
    case 'monster':
      if (!(c.level >= 1)) throw new Error(`monster needs a level in ${where}`);
      Object.assign(d, { lvl: c.level, tr: c.treasure == null ? 1 : c.treasure, bad: (c.lose || []).map(e => effIn(e, where)), fl: txt(c.flavor) || { en: '' }, tags: c.tags || [],
        sp: { noEscape: !!c.noEscape, noHelp: !!c.noHelp, esc: c.runBonus || 0, free: c.ignoresLevel || 0, vs: c.vsClass || null } });
      if (!d.bad.length) d.bad = [{ t: 'lvl', n: 1 }];
      break;
    case 'booster': Object.assign(d, c.double ? { dbl: 1, mod: 0, trMod: 0 } : { mod: c.power || 0, trMod: c.treasure || 0 }); break;
    case 'curse': d.eff = (c.effects || []).map(e => effIn(e, where)); if (!d.eff.length) throw new Error(`curse without effects in ${where}`); break;
    case 'class':
      d.cls = c.classId || c.id; d.powers = c.powers || [];
      for (const p of d.powers) if (!POWERS.includes(p.t)) throw new Error(`unknown power "${p.t}" in ${where}`);
      if (!CLASSES[d.cls]) CLASSES[d.cls] = d.n;
      break;
    case 'event':
      d.fx = (c.effects || []).map(e => e.t === 'level' ? { t: 'lvl' } : e.t === 'treasure' ? { t: 'tr', n: e.n || 1 } : e.t === 'door' ? { t: 'door', n: e.n || 1 } : (() => { throw new Error(`unknown event effect "${e.t}" in ${where}`); })());
      break;
    case 'equip':
      if (!SLOT[c.slot]) throw new Error(`bad slot "${c.slot}" in ${where}`);
      Object.assign(d, { slot: c.slot, bonus: c.bonus || 0, gold: c.gold || 0, hands: c.slot === 'hand' ? (c.hands === 2 ? 2 : 1) : 0, esc: c.runBonus || 0, vs: c.vs || null });
      break;
    case 'oneshot':
      if (c.bonus) d.bonus = c.bonus; else { d.fx = { escape: 'invis', reroll: 'reroll', sleep: 'shoo' }[c.effect]; if (!d.fx) throw new Error(`oneshot needs bonus or effect in ${where}`); }
      d.gold = c.gold || 0; break;
    case 'chest': d.draw = c.draw || 2; break;
    case 'steal': d.fx = c.from === 'item' ? 'item' : 'hand'; break;
  }
  return d;
}
function addExpansion(exp) {
  if (!exp || !exp.id) { WARN.push('An expansion has no id and was skipped.'); return; }
  if (EXP[exp.id]) { WARN.push(`Expansion "${exp.id}" was loaded twice.`); return; }
  const meta = { id: exp.id, name: txt(exp.name) || { en: exp.id }, icon: exp.icon || '📦', description: txt(exp.description) || { en: '' }, door: 0, treasure: 0, monsters: 0 };
  for (const [k, v] of Object.entries(exp.tags || {})) TAGS[k] = txt(v);
  for (const c of exp.cards || []) {
    try {
      const d = cardIn(c, exp);
      if (DEF[d.id]) { WARN.push(`Card id "${d.id}" in ${exp.id} already exists: renamed to "${exp.id}-${d.id}".`); d.id = exp.id + '-' + d.id; }
      const n = Math.max(1, Math.min(10, c.count || 1));
      DEF[d.id] = d; (d.deck === 'door' ? DOOR_LIST : TR_LIST).push([d.id, n]);
      meta[d.deck] += n; if (d.kind === 'monster') meta.monsters += n;
    } catch (err) { WARN.push(`${exp.id}: ${err.message} (card skipped)`); }
  }
  EXP[exp.id] = meta;
}
let ART = {};
function setArt(map) { Object.assign(ART, map || {}); }
function artOf(d) { return d.art || ART[d.id] || null; }
// ---------- Class powers ----------
const powersOf = p => p.cls && DEF[p.cls.d] ? (DEF[p.cls.d].powers || []) : [];
const hasP = (p, t) => powersOf(p).some(x => x.t === t);
const getP = (p, t) => powersOf(p).filter(x => x.t === t);
function vsBonus(d, p) { const id = p.cls && DEF[p.cls.d] ? DEF[p.cls.d].cls : null; return d.sp && d.sp.vs && id ? (d.sp.vs[id] || 0) : 0; }
function powerText(p, L) {
  const fr = L === 'fr';
  switch (p.t) {
    case 'winTies': return fr ? 'Tu gagnes les égalités en combat.' : 'You win ties in combat.';
    case 'discard': return fr ? `Dans ton combat : défausse jusqu'à ${p.max || 3} cartes de ta main, +${p.n || 2} pour chacune.` : `In your fight: discard up to ${p.max || 3} cards from your hand, +${p.n || 2} for each.`;
    case 'flee': return fr ? `Tu fuis sur ${p.n} ou plus au lieu de 5.` : `You run away on a ${p.n} or more instead of 5.`;
    case 'treasure': return fr ? `Quand tu gagnes un combat, pioche ${p.n || 1} trésor${(p.n || 1) > 1 ? 's' : ''} de plus.` : `When you win a fight, draw ${p.n || 1} extra treasure${(p.n || 1) > 1 ? 's' : ''}.`;
    case 'bonus': return p.tag ? (fr ? `+${p.n} contre les monstres ${tagName(p.tag, L)}.` : `+${p.n} against ${tagName(p.tag, L)} monsters.`) : p.alone ? (fr ? `+${p.n} quand tu combats sans aide.` : `+${p.n} when you fight without help.`) : (fr ? `+${p.n} dans tous tes combats.` : `+${p.n} in all your fights.`);
  }
  return '';
}
// ---------- Text ----------
function effText(e, L) {
  const fr = L === 'fr';
  switch (e.t) {
    case 'lvl': return fr ? `Perds ${e.n} niveau${e.n > 1 ? 'x' : ''}.` : `Lose ${e.n} level${e.n > 1 ? 's' : ''}.`;
    case 'cards': return fr ? `Défausse ${e.n} carte${e.n > 1 ? 's' : ''} de ta main au hasard.` : `Discard ${e.n} random card${e.n > 1 ? 's' : ''} from your hand.`;
    case 'best': return fr ? 'Perds ton meilleur objet équipé.' : 'Lose your best equipped item.';
    case 'class': return fr ? 'Perds ta classe.' : 'Lose your class.';
    case 'hiccup': return fr ? `−${e.n || 3} à ton prochain combat.` : `−${e.n || 3} in your next fight.`;
    case 'steal': return fr ? 'Ton adversaire prend ton meilleur objet.' : 'Your opponent takes your best item.';
    case 'drain': return fr ? 'Perds 1 niveau, ton adversaire le gagne.' : 'Lose 1 level and your opponent gains it.';
    case 'gift': return fr ? `Donne ${e.n} carte${e.n > 1 ? 's' : ''} au hasard à ton adversaire.` : `Give ${e.n} random card${e.n > 1 ? 's' : ''} to your opponent.`;
    case 'slot': return ({ head: fr ? 'Perds ton chapeau.' : 'Lose your headgear.', armor: fr ? 'Perds ton armure.' : 'Lose your armor.', feet: fr ? 'Perds tes chaussures.' : 'Lose your footgear.', hands: fr ? 'Perds tout ce que tu tiens en main.' : 'Lose everything in your hands.' })[e.s];
  }
  return '';
}
function spText(sp, L) {
  const fr = L === 'fr', out = [];
  if (sp.noEscape) out.push(fr ? 'Impossible de le fuir !' : 'You can\'t run away from it!');
  if (sp.noHelp) out.push(fr ? 'Personne ne peut t\'aider contre lui.' : 'Nobody can help you against it.');
  if (sp.vs) for (const [k, n] of Object.entries(sp.vs)) out.push(fr ? `+${n} contre la classe ${CLASSES[k] ? nm({ n: CLASSES[k] }, L) : k}.` : `+${n} against a ${CLASSES[k] ? nm({ n: CLASSES[k] }, L) : k}.`);
  if (sp.esc) out.push(fr ? `${sp.esc > 0 ? '+' : '−'}${Math.abs(sp.esc)} à ton dé pour le fuir.` : `${sp.esc > 0 ? '+' : '−'}${Math.abs(sp.esc)} to your die to run away.`);
  if (sp.free) out.push(fr ? `Ne poursuit pas les joueurs de niveau ${sp.free} ou moins : ils s'échappent.` : `Won't chase players of level ${sp.free} or less: they escape.`);
  return out;
}
// returns {type, rules:[lines], bad:[lines], flavor, gold}
function cardInfo(c, L) {
  const d = DEF[c.d || c], fr = L === 'fr', o = { name: nm(d, L), e: d.e, deck: d.deck, kind: d.kind, rules: [], bad: [], flavor: '', gold: d.gold || 0, d };
  switch (d.kind) {
    case 'monster':
      o.type = [fr ? 'Monstre' : 'Monster', ...d.tags.map(t => tagName(t, L)), fr ? `Niveau ${d.lvl}` : `Level ${d.lvl}`].join(' · ');
      o.big = d.lvl;
      o.rules = spText(d.sp, L);
      o.bad = d.bad.map(e => effText(e, L));
      o.flavor = d.fl[L] || d.fl.en;
      o.reward = fr ? `${d.tr} trésor${d.tr > 1 ? 's' : ''} · ${d.lvl >= 10 ? 2 : 1} niveau${d.lvl >= 10 ? 'x' : ''}` : `${d.tr} treasure${d.tr > 1 ? 's' : ''} · ${d.lvl >= 10 ? 2 : 1} level${d.lvl >= 10 ? 's' : ''}`;
      break;
    case 'booster':
      o.type = fr ? 'Bonus de monstre' : 'Monster booster';
      if (d.dbl) { o.big = '×2'; o.rules = [fr ? 'Joue-la sur un monstre : sa maman arrive ! Son niveau et ses trésors sont doublés.' : 'Play on a monster: its mom shows up! Its level and treasures are doubled.']; break; }
      o.big = (d.mod > 0 ? '+' : '−') + Math.abs(d.mod);
      o.rules = [fr ? `Joue-la sur un monstre pendant un combat : ${d.mod > 0 ? '+' : '−'}${Math.abs(d.mod)} pour lui.` : `Play on a monster in any fight: ${d.mod > 0 ? '+' : '−'}${Math.abs(d.mod)} to it.`,
        d.trMod > 0 ? (fr ? `Il donne ${d.trMod} trésor${d.trMod > 1 ? 's' : ''} de plus.` : `It gives ${d.trMod} more treasure${d.trMod > 1 ? 's' : ''}.`) : (fr ? 'Il donne 1 trésor de moins.' : 'It gives 1 less treasure.')];
      break;
    case 'curse':
      o.type = fr ? 'Malédiction' : 'Curse';
      o.rules = [fr ? 'Lance-la sur ton adversaire pendant ton tour. Si tu la pioches en ouvrant la porte, c\'est toi qui la prends !' : 'Throw it at your opponent during your turn. If you draw it when opening the door, it hits you!'];
      o.bad = d.eff.map(e => effText(e, L));
      break;
    case 'class':
      o.type = fr ? 'Classe' : 'Class';
      o.rules = [...d.powers.map(p => powerText(p, L)), fr ? 'Une seule classe à la fois.' : 'Only one class at a time.'];
      break;
    case 'wander':
      o.type = fr ? 'Surprise' : 'Surprise';
      o.rules = [fr ? 'Pendant un combat : ajoute un monstre de ta main au combat !' : 'During a fight: add a monster from your hand to the fight!'];
      break;
    case 'equip':
      o.type = fr ? `${SLOT[d.slot].fr}${d.slot === 'hand' ? (d.hands === 2 ? ' · 2 mains' : ' · 1 main') : ''}` : `${SLOT[d.slot].en}${d.slot === 'hand' ? (d.hands === 2 ? ' · 2 hands' : ' · 1 hand') : ''}`;
      o.big = '+' + d.bonus;
      if (d.esc) o.rules.push(fr ? `+${d.esc} à ton dé pour fuir.` : `+${d.esc} to your die to run away.`);
      if (d.vs) for (const [t, n] of Object.entries(d.vs)) o.rules.push(fr ? `+${n} de plus contre les monstres ${tagName(t, L)}.` : `+${n} more against ${tagName(t, L)} monsters.`);
      if (d.slot === 'pet') o.rules.push(fr ? 'Un seul animal à la fois.' : 'Only one pet at a time.');
      o.rules.push(fr ? 'Équipe-le pendant ton tour, hors combat.' : 'Equip it during your turn, outside a fight.');
      break;
    case 'oneshot':
      o.type = fr ? 'Usage unique' : 'One use';
      if (d.bonus) { o.big = '+' + d.bonus; o.rules = [fr ? `Pendant n'importe quel combat : +${d.bonus} pour le joueur ou pour un monstre.` : `During any fight: +${d.bonus} to the player or to a monster.`]; }
      else o.rules = [{ invis: fr ? 'Quand tu fuis : tu t\'échappes à coup sûr de tous les monstres.' : 'When running away: you escape from every monster for sure.', reroll: fr ? 'Quand tu rates ta fuite : relance le dé.' : 'When you fail to run away: roll the die again.', shoo: fr ? 'Pendant ton combat : un monstre s\'endort et s\'en va. Pas de trésor, pas de niveau.' : 'In your fight: one monster falls asleep and leaves. No treasure, no level.' }[d.fx]];
      break;
    case 'levelup':
      o.type = fr ? 'Gagne un niveau' : 'Go up a level';
      o.big = '+1';
      o.rules = [fr ? 'Pendant ton tour : gagne 1 niveau. Pas pour atteindre le niveau gagnant.' : 'During your turn: go up 1 level. Not for the winning level.'];
      break;
    case 'event':
      o.type = fr ? 'Bonne surprise' : 'Lucky break';
      o.rules = [(fr ? 'Si tu la pioches en ouvrant la porte, ou pendant ton tour : ' : 'When drawn opening the door, or during your turn: ') + d.fx.map(f => f.t === 'lvl' ? (fr ? 'gagne 1 niveau (pas le gagnant)' : 'go up 1 level (not the winning one)') : f.t === 'tr' ? (fr ? `pioche ${f.n} Trésor${f.n > 1 ? 's' : ''}` : `draw ${f.n} Treasure${f.n > 1 ? 's' : ''}`) : (fr ? `pioche ${f.n} Porte${f.n > 1 ? 's' : ''}` : `draw ${f.n} Door card${f.n > 1 ? 's' : ''}`)).join(fr ? ' et ' : ' and ') + '.'];
      break;
    case 'steal':
      o.type = fr ? 'Chapardage' : 'Sneaky';
      o.rules = [d.fx === 'hand' ? (fr ? 'Pendant ton tour : vole une carte au hasard dans la main de ton adversaire.' : 'During your turn: steal a random card from your opponent\'s hand.') : (fr ? 'Pendant ton tour : vole un objet équipé au hasard à ton adversaire.' : 'During your turn: steal a random equipped item from your opponent.')];
      break;
    case 'chest':
      o.type = fr ? 'Trésor' : 'Treasure';
      o.rules = [fr ? `Pendant ton tour : pioche ${d.draw || 2} cartes Trésor.` : `During your turn: draw ${d.draw || 2} Treasure cards.`];
      break;
  }
  { const cnt = new Map(); for (const b of o.bad) cnt.set(b, (cnt.get(b) || 0) + 1); o.bad = [...cnt].map(([b, n]) => n > 1 ? `${b} (×${n})` : b); }
  o.set = EXP[d.set] ? EXP[d.set].icon : '';
  o.art = artOf(d);
  return o;
}

// ---------- Core ----------
const D = c => DEF[c.d];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; }
function build(list, sets) { const out = []; for (const [id, n] of list) if (!sets || sets.includes(DEF[id].set)) for (let k = 0; k < n; k++) out.push({ u: id + '_' + k, d: id }); return shuffle(out); }
const other = i => 1 - i;

function newGame(o) {
  const G = {
    v: 1, cur: 0, phase: 'start', turn: 1, target: o.target || 10, diff: o.diff || 'normal', mode: o.mode || 'duo',
    players: o.names.map((name, i) => ({ name, ai: !!(o.ai && o.ai[i]), level: 1, hand: [], eq: { head: null, armor: null, feet: null, hands: [] }, cls: null, hiccup: false })),
    sets: o.sets || Object.keys(EXP), door: build(DOOR_LIST, o.sets), treasure: build(TR_LIST, o.sets), dd: [], td: [], combat: null, log: [], winner: null, reveal: null, aiSkip: [], seq: 0
  };
  for (const p of G.players) { for (let k = 0; k < 3; k++) { give(G, p, drawDoor(G)); give(G, p, drawTr(G)); } }
  G.cur = o.first != null ? o.first : 0;
  log(G, 'start', { p: G.cur });
  return G;
}
function give(G, p, c) { if (c) p.hand.push(c); }
function drawDoor(G) { if (!G.door.length) { G.door = shuffle(G.dd); G.dd = []; } return G.door.pop() || null; }
function drawTr(G) { if (!G.treasure.length) { G.treasure = shuffle(G.td); G.td = []; } return G.treasure.pop() || null; }
function discard(G, c) { if (!c) return; (D(c).deck === 'door' ? G.dd : G.td).push(c); }
function log(G, k, a) { G.log.push({ k, a: a || {}, n: ++G.seq }); if (G.log.length > 80) G.log.shift(); }
function take(p, u) { const i = p.hand.findIndex(c => c.u === u); return i < 0 ? null : p.hand.splice(i, 1)[0]; }
function gear(p) { return [p.eq.head, p.eq.armor, p.eq.feet, p.eq.pet, ...p.eq.hands].filter(Boolean); }
const hval = p => p.hiccup === true ? 3 : (p.hiccup || 0);
function strength(p) { return p.level + gear(p).reduce((s, c) => s + D(c).bonus, 0); }
function escBonus(p) { return gear(p).reduce((s, c) => s + (D(c).esc || 0), 0); }
function clsOf(p) { return p.cls ? D(p.cls).cls : null; }
function actor(G) {
  if (G.phase === 'over') return null;
  const cb = G.combat;
  if (cb && (cb.stage === 'react' || cb.stage === 'help')) return other(G.cur);
  return G.cur;
}
const free = G => !G.combat && G.phase !== 'over';

// ---------- Effects ----------
function unslot(p, c) { for (const s of ['head', 'armor', 'feet', 'pet']) if (p.eq[s] === c) p.eq[s] = null; p.eq.hands = p.eq.hands.filter(x => x !== c); }
function loseItem(G, p, c) {
  if (!c) return;
  unslot(p, c);
  discard(G, c);
}
function applyEffects(G, pi, effs, src) {
  const p = G.players[pi];
  for (const e of effs) {
    if (e.t === 'lvl') { const b = p.level; p.level = Math.max(1, p.level - e.n); log(G, 'lostLvl', { p: pi, n: b - p.level }); }
    else if (e.t === 'cards') { let n = 0; for (let k = 0; k < e.n && p.hand.length; k++) { const i = Math.floor(R() * p.hand.length); discard(G, p.hand.splice(i, 1)[0]); n++; } log(G, 'lostCards', { p: pi, n }); }
    else if (e.t === 'best') { const g = gear(p).sort((a, b) => D(b).bonus - D(a).bonus)[0]; if (g) { loseItem(G, p, g); log(G, 'lostItem', { p: pi, c: g.d }); } else log(G, 'nothingLost', { p: pi }); }
    else if (e.t === 'class') { if (p.cls) { log(G, 'lostClass', { p: pi, c: p.cls.d }); discard(G, p.cls); p.cls = null; } else log(G, 'nothingLost', { p: pi }); }
    else if (e.t === 'hiccup') { p.hiccup = Math.max(hval(p), e.n || 3); log(G, 'hiccup', { p: pi, n: e.n || 3 }); }
    else if (e.t === 'steal') { const g = gear(p).sort((a, b) => D(b).bonus - D(a).bonus)[0]; if (g) { unslot(p, g); G.players[other(pi)].hand.push(g); log(G, 'stealItem', { p: other(pi), q: pi, c: g.d }); } else log(G, 'nothingLost', { p: pi }); }
    else if (e.t === 'drain') { const q = G.players[other(pi)]; if (p.level > 1) { p.level--; if (q.level + 1 < G.target) q.level++; log(G, 'drain', { p: pi, q: other(pi) }); } else log(G, 'nothingLost', { p: pi }); }
    else if (e.t === 'gift') { let n = 0; for (let k = 0; k < e.n && p.hand.length; k++) { const i = Math.floor(R() * p.hand.length); G.players[other(pi)].hand.push(p.hand.splice(i, 1)[0]); n++; } log(G, 'gift', { p: pi, q: other(pi), n }); }
    else if (e.t === 'slot') {
      const items = e.s === 'hands' ? [...p.eq.hands] : [p.eq[e.s]].filter(Boolean);
      if (!items.length) log(G, 'nothingLost', { p: pi });
      for (const c of items) { loseItem(G, p, c); log(G, 'lostItem', { p: pi, c: c.d }); }
    }
  }
}

// ---------- Actions outside combat ----------
function canEquip(G, pi, c) {
  const d = D(c);
  return free(G) && G.cur === pi && (d.kind === 'equip' || d.kind === 'class');
}
function equip(G, pi, u) {
  const p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || !canEquip(G, pi, c)) return { err: 'notNow' };
  take(p, u); const d = D(c);
  if (d.kind === 'class') { if (p.cls) p.hand.push(p.cls); p.cls = c; log(G, 'becomes', { p: pi, c: c.d }); return { ok: 1 }; }
  if (d.slot === 'hand') {
    if (d.hands === 2) { p.hand.push(...p.eq.hands); p.eq.hands = []; }
    else {
      if (p.eq.hands.some(x => D(x).hands === 2)) { p.hand.push(...p.eq.hands); p.eq.hands = []; }
      else if (p.eq.hands.length >= 2) { p.eq.hands.sort((a, b) => D(a).bonus - D(b).bonus); p.hand.push(p.eq.hands.shift()); }
    }
    p.eq.hands.push(c);
  } else { if (p.eq[d.slot]) p.hand.push(p.eq[d.slot]); p.eq[d.slot] = c; }
  log(G, 'equips', { p: pi, c: c.d });
  return { ok: 1 };
}
function unequip(G, pi, u) {
  const p = G.players[pi];
  if (!free(G) || G.cur !== pi) return { err: 'notNow' };
  const c = gear(p).find(x => x.u === u) || (p.cls && p.cls.u === u ? p.cls : null);
  if (!c) return { err: 'notNow' };
  if (c === p.cls) p.cls = null; else unslot(p, c);
  p.hand.push(c); return { ok: 1 };
}
function playLevelUp(G, pi, u) {
  const p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || D(c).kind !== 'levelup' || !free(G) || G.cur !== pi) return { err: 'notNow' };
  if (p.level + 1 >= G.target) return { err: 'notWinLevel' };
  take(p, u); discard(G, c); p.level++; log(G, 'levelUp', { p: pi, c: c.d }); return { ok: 1 };
}
function playChest(G, pi, u) {
  const p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || D(c).kind !== 'chest' || !free(G) || G.cur !== pi) return { err: 'notNow' };
  take(p, u); discard(G, c); for (let k = 0; k < (D(c).draw || 2); k++) give(G, p, drawTr(G)); log(G, 'chest', { p: pi, n: D(c).draw || 2 }); return { ok: 1 };
}
function applyEvent(G, pi, c) {
  const p = G.players[pi];
  for (const f of D(c).fx) {
    if (f.t === 'lvl') { if (p.level + 1 < G.target) { p.level++; log(G, 'evLvl', { p: pi }); } }
    else if (f.t === 'tr') { for (let k = 0; k < f.n; k++) give(G, p, drawTr(G)); log(G, 'evTr', { p: pi, n: f.n }); }
    else if (f.t === 'door') { for (let k = 0; k < f.n; k++) give(G, p, drawDoor(G)); log(G, 'evDoor', { p: pi, n: f.n }); }
  }
}
function playEvent(G, pi, u) {
  const p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || D(c).kind !== 'event' || !free(G) || G.cur !== pi) return { err: 'notNow' };
  take(p, u); log(G, 'event', { p: pi, c: c.d }); applyEvent(G, pi, c); discard(G, c); return { ok: 1 };
}
function playSteal(G, pi, u) {
  const p = G.players[pi], q = G.players[other(pi)], c = p.hand.find(x => x.u === u);
  if (!c || D(c).kind !== 'steal' || !free(G) || G.cur !== pi) return { err: 'notNow' };
  take(p, u); discard(G, c);
  if (D(c).fx === 'hand') { if (q.hand.length) { const s = q.hand.splice(Math.floor(R() * q.hand.length), 1)[0]; p.hand.push(s); log(G, 'stealCard', { p: pi, q: other(pi) }); } else log(G, 'stealNone', { p: pi }); }
  else { const g = gear(q); if (g.length) { const s = g[Math.floor(R() * g.length)]; unslot(q, s); p.hand.push(s); log(G, 'stealItem', { p: pi, q: other(pi), c: s.d }); } else log(G, 'stealNone', { p: pi }); }
  return { ok: 1 };
}
function sellValue(G, pi, us) { const p = G.players[pi]; return us.reduce((s, u) => { const c = p.hand.find(x => x.u === u); return s + (c ? D(c).gold || 0 : 0); }, 0); }
function sell(G, pi, us) {
  const p = G.players[pi];
  if (!free(G) || G.cur !== pi) return { err: 'notNow' };
  const gold = sellValue(G, pi, us), lv = Math.min(Math.floor(gold / 1000), G.target - 1 - p.level);
  if (gold < 1000) return { err: 'need1000' };
  if (lv <= 0) return { err: 'notWinLevel' };
  for (const u of us) discard(G, take(p, u));
  p.level += lv; log(G, 'sold', { p: pi, g: gold, n: lv }); return { ok: 1 };
}
function curseOpp(G, pi, u) {
  const p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || D(c).kind !== 'curse' || !free(G) || G.cur !== pi || G.phase === 'discard') return { err: 'notNow' };
  take(p, u); log(G, 'cursed', { p: pi, q: other(pi), c: c.d }); applyEffects(G, other(pi), D(c).eff, c); discard(G, c); return { ok: 1 };
}
function discardCard(G, pi, u) {
  const p = G.players[pi]; if (!free(G) || G.cur !== pi) return { err: 'notNow' };
  const c = take(p, u); if (!c) return { err: 'notNow' }; discard(G, c); log(G, 'discarded', { p: pi, c: c.d });
  if (G.phase === 'discard' && p.hand.length <= 5) nextPlayer(G);
  return { ok: 1 };
}

// ---------- Turn flow ----------
function kickDoor(G) {
  if (G.phase !== 'start') return { err: 'notNow' };
  const c = drawDoor(G); if (!c) { G.phase = 'afterDoor'; return { ok: 1 }; }
  G.reveal = { c: c.d, n: G.seq + 1 };
  const d = D(c);
  log(G, 'opens', { p: G.cur, c: c.d });
  if (d.kind === 'monster') { startCombat(G, c); }
  else if (d.kind === 'curse') { applyEffects(G, G.cur, d.eff, c); discard(G, c); G.phase = 'afterDoor'; }
  else if (d.kind === 'event') { applyEvent(G, G.cur, c); discard(G, c); G.phase = 'afterDoor'; }
  else { G.players[G.cur].hand.push(c); log(G, 'keeps', { p: G.cur }); G.phase = 'afterDoor'; }
  return { ok: 1 };
}
function lookForTrouble(G, u) {
  const p = G.players[G.cur], c = p.hand.find(x => x.u === u);
  if (G.phase !== 'afterDoor' || !c || D(c).kind !== 'monster') return { err: 'notNow' };
  take(p, u); log(G, 'trouble', { p: G.cur, c: c.d }); startCombat(G, c); return { ok: 1 };
}
function loot(G) {
  if (G.phase !== 'afterDoor') return { err: 'notNow' };
  give(G, G.players[G.cur], drawDoor(G)); log(G, 'loots', { p: G.cur }); G.phase = 'end'; return { ok: 1 };
}
function endTurn(G) {
  if (G.phase !== 'end' || G.combat) return { err: 'notNow' };
  if (G.players[G.cur].hand.length > 5) { G.phase = 'discard'; return { ok: 1 }; }
  nextPlayer(G); return { ok: 1 };
}
function nextPlayer(G) { G.cur = other(G.cur); G.phase = 'start'; G.turn++; G.aiSkip = []; G.reveal = null; log(G, 'turn', { p: G.cur }); }

// ---------- Combat ----------
function startCombat(G, c) { G.phase = 'combat'; G.combat = { ms: [{ c, mod: 0, tr: 0 }], pBonus: 0, wiz: 0, helper: null, asked: false, stage: 'act', fi: 0, roll: null, played: [], last: null }; }
function mLevel(G, m) { const d = D(m.c), A = G.players[G.cur]; return d.lvl + m.mod + vsBonus(d, A); }
function mStr(G) { return G.combat.ms.reduce((s, m) => s + mLevel(G, m), 0); }
function pStr(G) {
  const cb = G.combat, A = G.players[G.cur];
  const tags = new Set(); for (const m of cb.ms) for (const t of D(m.c).tags || []) tags.add(t);
  const extra = (p, fighter) => {
    let s = 0;
    for (const c of gear(p)) if (D(c).vs) for (const [t, n] of Object.entries(D(c).vs)) if (tags.has(t)) s += n;
    for (const b of getP(p, 'bonus')) { if (b.tag) { if (tags.has(b.tag)) s += b.n; } else if (b.alone) { if (fighter && cb.helper == null) s += b.n; } else s += b.n; }
    return s;
  };
  return strength(A) + extra(A, true) + cb.pBonus + cb.wiz - hval(A) + (cb.helper != null ? strength(G.players[cb.helper]) + extra(G.players[cb.helper], false) : 0);
}
function winning(G) { const a = pStr(G), b = mStr(G); return hasP(G.players[G.cur], 'winTies') ? a >= b : a > b; }
function wizCap(p) { return getP(p, 'discard').reduce((s, x) => Math.max(s, (x.n || 2) * (x.max || 3)), 0); }
function wizStep(p) { const x = getP(p, 'discard')[0]; return x ? (x.n || 2) : 2; }
// What can player pi do with card c in the current fight? returns list of option codes
function combatOptions(G, pi, c) {
  const cb = G.combat; if (!cb || actor(G) !== pi) return [];
  const d = D(c), act = cb.stage === 'act' || cb.stage === 'react', out = [];
  if (act) {
    if (d.kind === 'oneshot' && d.bonus) { out.push('me'); cb.ms.forEach((m, i) => out.push('m' + i)); }
    if (d.kind === 'booster') cb.ms.forEach((m, i) => out.push('m' + i));
    if (d.kind === 'wander' && G.players[pi].hand.some(x => D(x).kind === 'monster')) out.push('wander');
    if (cb.stage === 'act' && pi === G.cur) {
      if (d.fx === 'shoo') cb.ms.forEach((m, i) => out.push('s' + i));
      if (cb.wiz < wizCap(G.players[pi])) out.push('wiz');
    }
  }
  if ((cb.stage === 'flee' || cb.stage === 'fleeFail') && pi === G.cur && d.fx === 'invis') out.push('invis');
  if (cb.stage === 'fleeFail' && pi === G.cur && d.fx === 'reroll') out.push('reroll');
  return out;
}
function hasReaction(G, pi) { const cb = G.combat; const save = cb.stage; cb.stage = 'react'; const r = G.players[pi].hand.some(c => { const o = combatOptions(G, pi, c); return o.some(x => x !== 'wiz'); }); cb.stage = save; return r; }
function afterPlay(G, pi) { const cb = G.combat; if (cb && cb.stage === 'react') cb.stage = 'act'; }
function playCombat(G, pi, u, opt, extra) {
  const cb = G.combat, p = G.players[pi], c = p.hand.find(x => x.u === u);
  if (!c || !combatOptions(G, pi, c).includes(opt)) return { err: 'notNow' };
  const d = D(c);
  if (opt === 'me') { take(p, u); cb.pBonus += d.bonus; cb.played.push(c); log(G, 'boostP', { p: pi, c: c.d, n: d.bonus, q: G.cur }); }
  else if (opt[0] === 'm') {
    const m = cb.ms[+opt.slice(1)]; take(p, u); cb.played.push(c);
    let n = d.kind === 'booster' ? d.mod : d.bonus;
    if (d.dbl) { n = D(m.c).lvl; m.tr += D(m.c).tr; }
    if (d.kind === 'booster') { m.mod += n; if (!d.dbl) m.tr += d.trMod; } else m.mod += n;
    log(G, 'boostM', { p: pi, c: c.d, m: m.c.d, n });
  }
  else if (opt === 'wander') {
    const mc = p.hand.find(x => x.u === extra && D(x).kind === 'monster') || p.hand.find(x => D(x).kind === 'monster');
    take(p, u); take(p, mc.u); cb.played.push(c); cb.ms.push({ c: mc, mod: 0, tr: 0 }); log(G, 'wander', { p: pi, m: mc.d });
  }
  else if (opt[0] === 's') {
    const i = +opt.slice(1), m = cb.ms.splice(i, 1)[0]; take(p, u); discard(G, c); discard(G, m.c); log(G, 'shoo', { p: pi, m: m.c.d });
    if (!cb.ms.length) { endCombat(G); return { ok: 1 }; }
  }
  else if (opt === 'wiz') {
    const dc = p.hand.find(x => x.u === u); take(p, u); discard(G, dc); const st = wizStep(p); cb.wiz += st; log(G, 'wiz', { p: pi, n: st });
  }
  else if (opt === 'invis') { take(p, u); discard(G, c); log(G, 'invis', { p: pi }); endCombat(G); return { ok: 1 }; }
  else if (opt === 'reroll') { take(p, u); discard(G, c); log(G, 'reroll', { p: pi }); cb.stage = 'flee'; return rollFlee(G); }
  cb.last = { p: pi, c: c.d, n: G.seq };
  afterPlay(G, pi);
  return { ok: 1 };
}
function canAskHelp(G) { const cb = G.combat; return cb && cb.stage === 'act' && !cb.asked && cb.helper == null && !cb.ms.some(m => D(m.c).sp.noHelp); }
function askHelp(G) { if (!canAskHelp(G)) return { err: 'notNow' }; G.combat.stage = 'help'; G.combat.asked = true; log(G, 'askHelp', { p: G.cur }); return { ok: 1 }; }
function answerHelp(G, yes) {
  const cb = G.combat; if (!cb || cb.stage !== 'help') return { err: 'notNow' };
  cb.stage = 'act'; if (yes) cb.helper = other(G.cur); log(G, yes ? 'helps' : 'noHelp', { p: other(G.cur) }); return { ok: 1 };
}
function fight(G) {
  const cb = G.combat; if (!cb || cb.stage !== 'act') return { err: 'notNow' };
  if (cb.helper == null && winning(G) && hasReaction(G, other(G.cur))) { cb.stage = 'react'; cb.last = null; return { ok: 1 }; }
  return resolve(G);
}
function pass(G) { const cb = G.combat; if (!cb || cb.stage !== 'react') return { err: 'notNow' }; return resolve(G); }
function resolve(G) {
  const cb = G.combat, A = G.players[G.cur];
  cb.final = { p: pStr(G), m: mStr(G) };
  if (winning(G)) {
    let lv = 0, tr = 0;
    for (const m of cb.ms) { lv += D(m.c).lvl >= 10 ? 2 : 1; tr += Math.max(0, D(m.c).tr + m.tr); }
    tr += getP(A, 'treasure').reduce((s, x) => s + (x.n || 1), 0);
    const from = A.level; A.level = Math.min(G.target, A.level + lv);
    for (let k = 0; k < tr; k++) give(G, A, drawTr(G));
    log(G, 'win', { p: G.cur, n: lv, t: tr, from, to: A.level });
    if (cb.helper != null) { give(G, G.players[cb.helper], drawTr(G)); log(G, 'helperGets', { p: cb.helper }); }
    cb.result = 'win';
    endCombat(G);
  } else {
    log(G, 'lose', { p: G.cur });
    cb.stage = 'flee'; cb.fi = 0; cb.roll = null; cb.result = 'lose';
  }
  return { ok: 1 };
}
function fleeNeed(G) {
  const cb = G.combat, A = G.players[G.cur], d = D(cb.ms[cb.fi].c);
  if (d.sp.noEscape) return 7;
  if (d.sp.free && A.level <= d.sp.free) return 1;
  const base = Math.min(5, ...getP(A, 'flee').map(x => x.n || 3));
  return Math.max(1, Math.min(6, base - escBonus(A) - (d.sp.esc || 0)));
}
function rollFlee(G, forced) {
  const cb = G.combat; if (!cb || cb.stage !== 'flee') return { err: 'notNow' };
  const r = forced || 1 + Math.floor(R() * 6); cb.roll = r;
  const need = fleeNeed(G), m = cb.ms[cb.fi];
  if (r >= need) { log(G, 'escaped', { p: G.cur, m: m.c.d, r, need }); nextFlee(G); }
  else { cb.stage = 'fleeFail'; log(G, 'caught', { p: G.cur, m: m.c.d, r, need }); }
  return { ok: 1 };
}
function acceptBad(G) {
  const cb = G.combat; if (!cb || cb.stage !== 'fleeFail') return { err: 'notNow' };
  const m = cb.ms[cb.fi]; applyEffects(G, G.cur, D(m.c).bad, m.c); nextFlee(G); return { ok: 1 };
}
function nextFlee(G) { const cb = G.combat; cb.fi++; cb.roll = null; if (cb.fi >= cb.ms.length) endCombat(G); else cb.stage = 'flee'; }
function endCombat(G) {
  const cb = G.combat, A = G.players[G.cur];
  for (const m of cb.ms) discard(G, m.c);
  for (const c of cb.played) discard(G, c);
  A.hiccup = 0;
  G.lastCombat = { result: cb.result || 'gone', final: cb.final, ms: cb.ms.map(m => m.c.d), n: G.seq };
  G.combat = null;
  if (A.level >= G.target) { G.phase = 'over'; G.winner = G.cur; log(G, 'gameWin', { p: G.cur }); }
  else G.phase = 'end';
}

// ---------- AI ----------
function aiChance(G, kind) {
  const easy = G.diff === 'easy';
  return { curse: easy ? 0.35 : 0.85, react: easy ? 0.35 : 0.85, reactWin: easy ? 0.75 : 1, help: easy ? 0.75 : 0.35 }[kind];
}
function aiBetter(p, c) {
  const d = D(c);
  if (d.kind !== 'equip') return false;
  if (d.slot !== 'hand') { const cur = p.eq[d.slot]; return !cur || D(cur).bonus < d.bonus || (D(cur).bonus === d.bonus && (d.esc || 0) > (D(cur).esc || 0)); }
  const hs = p.eq.hands, cur = hs.reduce((s, x) => s + D(x).bonus, 0);
  let after;
  if (d.hands === 2) after = d.bonus;
  else if (hs.some(x => D(x).hands === 2)) after = d.bonus;
  else if (hs.length < 2) after = cur + d.bonus;
  else after = cur - Math.min(...hs.map(x => D(x).bonus)) + d.bonus;
  return after > cur;
}
function aiValue(c) { const d = D(c); return ({ monster: 3, booster: 4, curse: 4, class: 2, wander: 3, equip: 1 + (d.bonus || 0), oneshot: 5, levelup: 9, chest: 8, event: 8, steal: 7 })[d.kind] || 1; }
// performs one AI action; returns true if something happened
function aiStep(G) {
  const pi = actor(G); if (pi == null) return false;
  const p = G.players[pi], o = G.players[other(pi)], cb = G.combat;
  const once = (c, kind) => { if (G.aiSkip.includes(c.u)) return false; if (R() < aiChance(G, kind)) return true; G.aiSkip.push(c.u); return false; };
  if (cb) {
    if (cb.stage === 'help') {
      const A = G.players[G.cur], beforeWin = winning(G); cb.helper = pi; const withHelp = winning(G); cb.helper = null;
      let lv = cb.ms.reduce((s, m) => s + (D(m.c).lvl >= 10 ? 2 : 1), 0);
      const yes = !beforeWin && withHelp && A.level + lv < G.target && R() < aiChance(G, 'help');
      answerHelp(G, yes); return true;
    }
    if (cb.stage === 'react') {
      if (!winning(G)) { pass(G); return true; }
      const A = G.players[G.cur], lv = cb.ms.reduce((s, m) => s + (D(m.c).lvl >= 10 ? 2 : 1), 0);
      const critical = A.level + lv >= G.target;
      if (cb.aiDecided == null) cb.aiDecided = R() < aiChance(G, critical ? 'reactWin' : 'react');
      if (!cb.aiDecided) { pass(G); return true; }
      const opts = [];
      for (const c of p.hand) { const d = D(c); const os = combatOptions(G, pi, c);
        if (os.includes('m0')) opts.push({ c, opt: 'm0', n: d.dbl ? D(cb.ms[0].c).lvl : d.kind === 'booster' ? d.mod : d.bonus });
        if (os.includes('wander')) { const mons = p.hand.filter(x => D(x).kind === 'monster').sort((a, b) => D(b).lvl - D(a).lvl); opts.push({ c, opt: 'wander', n: D(mons[0]).lvl, ex: mons[0].u }); } }
      const good = opts.filter(x => x.n > 0).sort((a, b) => a.n - b.n);
      const gap = pStr(G) - mStr(G) + (hasP(A, 'winTies') ? 1 : 0);
      const pick = good.find(x => x.n >= gap) || (good.reduce((s, x) => s + x.n, 0) >= gap ? good[good.length - 1] : null);
      if (!pick) { pass(G); return true; }
      playCombat(G, pi, pick.c.u, pick.opt, pick.ex); return true;
    }
    if (cb.stage === 'act') {
      if (winning(G)) { fight(G); return true; }
      const gap = mStr(G) - pStr(G) + (hasP(p, 'winTies') ? 0 : 1);
      const pots = p.hand.filter(c => D(c).kind === 'oneshot' && D(c).bonus).sort((a, b) => D(a).bonus - D(b).bonus);
      const total = pots.reduce((s, c) => s + D(c).bonus, 0) + Math.min(wizCap(p) - cb.wiz, wizStep(p) * Math.max(0, p.hand.length - pots.length));
      if (total >= gap && gap > 0) {
        const one = pots.find(c => D(c).bonus >= gap);
        if (one) { playCombat(G, pi, one.u, 'me'); return true; }
        if (cb.wiz < wizCap(p)) { const junk = p.hand.filter(c => !(D(c).kind === 'oneshot' && D(c).bonus)).sort((a, b) => aiValue(a) - aiValue(b))[0]; if (junk) { playCombat(G, pi, junk.u, 'wiz'); return true; } }
        if (pots.length) { playCombat(G, pi, pots[pots.length - 1].u, 'me'); return true; }
      }
      const cloud = p.hand.find(c => D(c).fx === 'shoo');
      if (cloud && gap >= 4) { const i = cb.ms.reduce((b, m, k) => mLevel(G, m) > mLevel(G, cb.ms[b]) ? k : b, 0); playCombat(G, pi, cloud.u, 's' + i); return true; }
      if (canAskHelp(G)) { cb.helper = other(pi); const w = winning(G); cb.helper = null; if (w) { askHelp(G); return true; } }
      fight(G); return true;
    }
    if (cb.stage === 'flee') {
      const inv = p.hand.find(c => D(c).fx === 'invis');
      if (inv && fleeNeed(G) >= 5) { playCombat(G, pi, inv.u, 'invis'); return true; }
      rollFlee(G); return true;
    }
    if (cb.stage === 'fleeFail') {
      const rr = p.hand.find(c => D(c).fx === 'reroll'); if (rr && fleeNeed(G) <= 6) { playCombat(G, pi, rr.u, 'reroll'); return true; }
      acceptBad(G); return true;
    }
    return false;
  }
  if (G.phase === 'over') return false;
  if (G.phase === 'discard') { const c = [...p.hand].sort((a, b) => aiValue(a) - aiValue(b))[0]; discardCard(G, pi, c.u); return true; }
  // housekeeping
  for (const c of p.hand) if (D(c).kind === 'class' && !p.cls) { equip(G, pi, c.u); return true; }
  for (const c of p.hand) if (aiBetter(p, c)) { equip(G, pi, c.u); return true; }
  for (const c of p.hand) if (D(c).kind === 'levelup' && p.level + 1 < G.target) { playLevelUp(G, pi, c.u); return true; }
  for (const c of p.hand) if (D(c).kind === 'chest') { playChest(G, pi, c.u); return true; }
  for (const c of p.hand) if (D(c).kind === 'event') { playEvent(G, pi, c.u); return true; }
  for (const c of p.hand) if (D(c).kind === 'steal' && (D(c).fx === 'hand' ? o.hand.length : gear(o).length) && G.phase !== 'discard') { playSteal(G, pi, c.u); return true; }
  const junk = p.hand.filter(c => D(c).kind === 'equip' && !aiBetter(p, c));
  const jg = junk.reduce((s, c) => s + D(c).gold, 0);
  if (jg >= 1000 && p.level + 1 < G.target) { sell(G, pi, junk.map(c => c.u)); return true; }
  for (const c of p.hand) if (D(c).kind === 'curse' && G.phase !== 'discard' && once(c, 'curse')) { curseOpp(G, pi, c.u); return true; }
  if (G.phase === 'start') { kickDoor(G); return true; }
  if (G.phase === 'afterDoor') {
    const s = strength(p) - hval(p);
    const m = p.hand.filter(c => D(c).kind === 'monster' && D(c).lvl + vsBonus(D(c), p) + 2 < s).sort((a, b) => D(b).lvl - D(a).lvl)[0];
    if (m) { lookForTrouble(G, m.u); return true; }
    loot(G); return true;
  }
  if (G.phase === 'end') { endTurn(G); return true; }
  return false;
}

const API = { addExpansion, setArt, artOf, EXP, TAGS, CLASSES, WARN, tagName, hval, playEvent, playSteal, nm, DEF, DOOR_LIST, TR_LIST, SLOT, cardInfo, effText, newGame, actor, strength, escBonus, clsOf, gear, equip, unequip, canEquip, playLevelUp, playChest, sell, sellValue, curseOpp, discardCard, kickDoor, lookForTrouble, loot, endTurn, combatOptions, playCombat, canAskHelp, askHelp, answerHelp, fight, pass, rollFlee, acceptBad, fleeNeed, pStr, mStr, mLevel, winning, hasReaction, aiStep, setRandom, D };
if (typeof module !== 'undefined') module.exports = API;
if (typeof window !== 'undefined') window.TinyHeroes = API;
