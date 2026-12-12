{
const E = TinyHeroes;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
// Avatar pictures (art/ui). Animals without a picture show their emoji.
const AVIMG = { '🦁': 'art/ui/avatar-lion.webp', '🐼': 'art/ui/avatar-panda.webp', '🦊': 'art/ui/avatar-fox.webp', '🐸': 'art/ui/avatar-frog.webp', '🐱': 'art/ui/avatar-cat.webp', '🐻': 'art/ui/avatar-bear.webp' };
const avHTML = a => AVIMG[a] ? `<img class="avi" src="${AVIMG[a]}" alt="">` : a;
const AVS = Object.keys(AVIMG);
let G = null, L = 'en';
// Card art: set "art" on a card in its expansion file, or list pictures in art/art.js. No art = emoji.
const artOf = d => E.artOf(d) ? `<img class="art" src="${esc(E.artOf(d))}" alt="">` : `<span class="em">${d.e}</span>`;
const multiSet = () => G && G.sets && G.sets.length > 1;
let S = { mode: 'ai', names: ['', ''], av: ['🦁', '🐼'], target: 10, diff: 'easy', sets: null };
const UI = { sheet: null, viewer: 0, handoff: null, revealSeen: null, sel: [], aiT: null, lastSay: 0, screen: 'title', revealT: null };

const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};

// ---------- Text ----------
const T = {
  fr: {
    title: 'Petits Héros, Gros Butin', lv: n => `Niv. ${n}`, str: n => `⚔️ ${n}`, cards: n => `${n} carte${n > 1 ? 's' : ''}`,
    yourHand: 'Tes cartes', handOf: n => `Cartes de ${n}`, tapHint: 'Touche une carte pour voir ce qu\'elle fait.', tooMany: 'Plus de 5 cartes : défausse en fin de tour',
    open: '🚪 Ouvrir la porte', trouble: '😈 Chercher la bagarre', lootB: '🎒 Fouiller la pièce', endT: '✅ Fin du tour', fightB: '⚔️ Combattre !', helpB: '🙋 Demander de l\'aide',
    passB: '👍 Laisser passer', yes: 'Oui, j\'aide !', no: 'Non merci', rollB: '🎲 Lancer le dé', acceptB: '😖 Subir la sanction', close: 'Fermer', ok: 'OK',
    startHint: 'Avant d\'ouvrir la porte, tu peux t\'équiper et jouer des cartes.', afterHint: 'Pas de monstre ! Combats un monstre de ta main ou fouille la pièce.', endHint: 'Tu peux encore t\'équiper ou vendre avant de finir ton tour.',
    discardHint: 'Tu as trop de cartes : touche-les pour en défausser jusqu\'à 5.',
    you: 'Toi', monsters: 'Monstres', youWin: 'Tu gagnes !', youLose: 'Tu perds…', heWins: n => `${n} gagne !`, heLoses: n => `${n} perd…`,
    actHint: 'Joue des cartes pour devenir plus fort, puis combats !', reactQ: n => `${n} va gagner ! Veux-tu rendre le monstre plus fort ?`, helpQ: n => `${n} te demande de l'aide ! Si vous gagnez, tu reçois 1 trésor.`,
    fleeQ: (m, k) => `Fuis ${m} ! Il faut faire ${k} ou plus.`, fleeNo: m => `Impossible de fuir ${m} !`, fleeFail: (r) => `Tu as fait ${r}. Raté !`, penalty: 'Sanction :',
    think: n => `${n} réfléchit…`, waitFor: n => `À ${n} de jouer…`,
    equip: 'Équiper', becomeCls: 'Prendre cette classe', useLevel: 'Gagner 1 niveau', openChest: 'Ouvrir le coffre', curseOn: n => `Lancer sur ${n}`, fightIt: 'Combattre ce monstre !',
    forMe: n => `Pour moi (+${n})`, forP: (p, n) => `Pour ${p} (+${n})`, onM: (m, n) => `Sur ${m} (${n > 0 ? '+' : '−'}${Math.abs(n)})`, wanderB: 'Ajouter un monstre au combat', shooB: m => `Endormir ${m}`, wizB: 'Magie : défausser pour un bonus', invisB: 'Devenir invisible', rerollB: 'Relancer le dé',
    sellB: 'Vendre…', discardB: 'Défausser', unequip: 'Retirer (dans ma main)', sellT: 'Vendre des objets', sellInfo: '1000 pièces = 1 niveau. Choisis les cartes à vendre.', sellGo: n => `Vendre : +${n} niveau${n > 1 ? 'x' : ''}`, gold: g => `${g} pièces`, total: g => `Total : ${g} pièces`,
    pickM: 'Choisis un monstre', none: 'Aucun',
    hoTurn: 'C\'est ton tour !', hoReact: n => `${n} va battre le monstre ! Tu peux jouer une carte pour l'en empêcher… ou laisser passer.`, hoHelp: n => `${n} a besoin de ton aide !`, hoGo: n => `${n}, à toi !`, hoBtn: 'C\'est parti',
    hideHint: 'Passe l\'appareil. Les cartes sont cachées.',
    reveal: n => `${n} ouvre la porte…`,
    winT: n => `${n} a gagné !`, winS: 'Quel héros ! Quel butin !', again: 'Rejouer', menu: 'Menu',
    setupT: 'Nouvelle partie', mode: 'Mode de jeu', vsAI: 'Contre l\'ordi', duo: '2 joueurs (même appareil)', names: 'Joueurs', p1: 'Joueur 1', p2: 'Joueur 2', ai: 'Ordi',
    length: 'Durée', short: 'Courte (niveau 7)', normal: 'Normale (niveau 10)', diffT: 'L\'ordi est…', easy: 'Gentil', hard: 'Malin', play: 'Jouer !', cont: 'Continuer la partie', tapAv: 'Touche l\'animal pour le changer.',
    logT: 'Journal', langT: 'Langue', lvlT: 'Niveau supérieur !', lvlTr: n => `+${n} trésor${n > 1 ? 's' : ''}`, diceT: (p, m) => `${p} essaie de fuir ${m} !`, needT: n => n > 6 ? 'Impossible de s\'échapper !' : n <= 1 ? 'Fuite assurée !' : `Il faut faire ${n} ou plus`, escOk: r => `${r} ! Échappé !`, escKo: r => `${r}… Attrapé !`, tapCont: 'Touche pour continuer', startB: 'C\'est parti !', back: 'Retour', expT: 'Extensions', cardsW: 'cartes', needMon: 'Choisis des extensions avec au moins 10 monstres.', expWarn: n => `${n} problème(s) dans les extensions`, saveGone: 'Cette partie ne peut pas être reprise.', logB: '📜 Journal', rulesT: 'Les règles',
    err: { notNow: 'Pas maintenant !', notWinLevel: 'Le dernier niveau se gagne en battant un monstre !', need1000: 'Il faut au moins 1000 pièces.' },
    slot: { head: 'chapeau', armor: 'armure', feet: 'pieds', hand: 'main', pet: 'animal', cls: 'classe' }, useEvent: 'Utiliser', stealB: n => `Voler ${n}`, help: n => `aidé par ${n}`
  },
  en: {
    title: 'Tiny Heroes, Big Loot', lv: n => `Lvl ${n}`, str: n => `⚔️ ${n}`, cards: n => `${n} card${n > 1 ? 's' : ''}`,
    yourHand: 'Your cards', handOf: n => `${n}'s cards`, tapHint: 'Tap a card to see what it does.', tooMany: 'More than 5 cards: discard at end of turn',
    open: '🚪 Open the door', trouble: '😈 Look for trouble', lootB: '🎒 Loot the room', endT: '✅ End turn', fightB: '⚔️ Fight!', helpB: '🙋 Ask for help',
    passB: '👍 Let it go', yes: 'Yes, I\'ll help!', no: 'No thanks', rollB: '🎲 Roll the die', acceptB: '😖 Take the penalty', close: 'Close', ok: 'OK',
    startHint: 'Before opening the door, you can equip items and play cards.', afterHint: 'No monster! Fight a monster from your hand or loot the room.', endHint: 'You can still equip or sell before ending your turn.',
    discardHint: 'Too many cards: tap them to discard down to 5.',
    you: 'You', monsters: 'Monsters', youWin: 'You win!', youLose: 'You lose…', heWins: n => `${n} wins!`, heLoses: n => `${n} loses…`,
    actHint: 'Play cards to get stronger, then fight!', reactQ: n => `${n} is about to win! Want to make the monster stronger?`, helpQ: n => `${n} asks for your help! If you win, you get 1 treasure.`,
    fleeQ: (m, k) => `Run from ${m}! You need ${k} or more.`, fleeNo: m => `You can't run from ${m}!`, fleeFail: r => `You rolled ${r}. Caught!`, penalty: 'Penalty:',
    think: n => `${n} is thinking…`, waitFor: n => `${n}'s move…`,
    equip: 'Equip', becomeCls: 'Take this class', useLevel: 'Go up 1 level', openChest: 'Open the chest', curseOn: n => `Throw at ${n}`, fightIt: 'Fight this monster!',
    forMe: n => `For me (+${n})`, forP: (p, n) => `For ${p} (+${n})`, onM: (m, n) => `On ${m} (${n > 0 ? '+' : '−'}${Math.abs(n)})`, wanderB: 'Add a monster to the fight', shooB: m => `Put ${m} to sleep`, wizB: 'Magic: discard for a bonus', invisB: 'Turn invisible', rerollB: 'Roll again',
    sellB: 'Sell…', discardB: 'Discard', unequip: 'Unequip (to my hand)', sellT: 'Sell items', sellInfo: '1000 gold = 1 level. Pick the cards to sell.', sellGo: n => `Sell: +${n} level${n > 1 ? 's' : ''}`, gold: g => `${g} gold`, total: g => `Total: ${g} gold`,
    pickM: 'Pick a monster', none: 'None',
    hoTurn: 'It\'s your turn!', hoReact: n => `${n} is about to beat the monster! You can play a card to stop it… or let it go.`, hoHelp: n => `${n} needs your help!`, hoGo: n => `${n}, you're up!`, hoBtn: 'Let\'s go',
    hideHint: 'Pass the device. Cards are hidden.',
    reveal: n => `${n} opens the door…`,
    winT: n => `${n} wins!`, winS: 'What a hero! What loot!', again: 'Play again', menu: 'Menu',
    setupT: 'New game', mode: 'Game mode', vsAI: 'Against the computer', duo: '2 players (same device)', names: 'Players', p1: 'Player 1', p2: 'Player 2', ai: 'Computer',
    length: 'Length', short: 'Short (level 7)', normal: 'Normal (level 10)', diffT: 'The computer is…', easy: 'Kind', hard: 'Sneaky', play: 'Play!', cont: 'Continue game', tapAv: 'Tap the animal to change it.',
    logT: 'Log', langT: 'Language', lvlT: 'Level up!', lvlTr: n => `+${n} treasure${n > 1 ? 's' : ''}`, diceT: (p, m) => `${p} tries to run from ${m}!`, needT: n => n > 6 ? 'No escape possible!' : n <= 1 ? 'Sure escape!' : `Needs ${n} or more`, escOk: r => `${r}! Escaped!`, escKo: r => `${r}… Caught!`, tapCont: 'Tap to continue', startB: 'Start!', back: 'Back', expT: 'Expansions', cardsW: 'cards', needMon: 'Pick expansions with at least 10 monsters.', expWarn: n => `${n} problem(s) in expansions`, saveGone: 'That game can\'t be resumed.', logB: '📜 Log', rulesT: 'The rules',
    err: { notNow: 'Not now!', notWinLevel: 'The last level must be won by beating a monster!', need1000: 'You need at least 1000 gold.' },
    slot: { head: 'head', armor: 'armor', feet: 'feet', hand: 'hand', pet: 'pet', cls: 'class' }, useEvent: 'Use it', stealB: n => `Steal from ${n}`, help: n => `helped by ${n}`
  }
};
const t = (k, ...a) => { const v = T[L][k]; return typeof v === 'function' ? v(...a) : (v == null ? k : v); };
const cn = id => E.nm(E.DEF[id], L);
const pn = i => G.players[i].name;
const LOG = {
  fr: {
    start: a => `${pn(a.p)} commence !`, turn: a => `Au tour de ${pn(a.p)}.`, opens: a => `${pn(a.p)} ouvre la porte : ${cn(a.c)} !`, keeps: a => `${pn(a.p)} garde la carte.`,
    trouble: a => `${pn(a.p)} cherche la bagarre avec ${cn(a.c)} !`, loots: a => `${pn(a.p)} fouille la pièce et pioche une carte Porte.`, equips: a => `${pn(a.p)} s'équipe : ${cn(a.c)}.`,
    becomes: a => `${pn(a.p)} devient ${cn(a.c)} !`, levelUp: a => `${cn(a.c)} : ${pn(a.p)} gagne un niveau !`, chest: a => `${pn(a.p)} ouvre un coffre : ${a.n || 2} trésors !`,
    sold: a => `${pn(a.p)} vend pour ${a.g} pièces : +${a.n} niveau !`, cursed: a => `${pn(a.p)} lance ${cn(a.c)} sur ${pn(a.q)} !`, discarded: a => `${pn(a.p)} défausse ${cn(a.c)}.`,
    lostLvl: a => a.n ? `${pn(a.p)} perd ${a.n} niveau${a.n > 1 ? 'x' : ''}.` : `${pn(a.p)} est déjà niveau 1, ouf !`, lostCards: a => a.n ? `${pn(a.p)} perd ${a.n} carte${a.n > 1 ? 's' : ''}.` : `${pn(a.p)} n'a pas de cartes à perdre.`,
    lostItem: a => `${pn(a.p)} perd ${cn(a.c)}.`, lostClass: a => `${pn(a.p)} n'est plus ${cn(a.c)}.`, nothingLost: a => `${pn(a.p)} n'a rien à perdre, ouf !`, hiccup: a => `${pn(a.p)} est sonné : −${a.n || 3} au prochain combat !`,
    event: a => `${pn(a.p)} utilise ${cn(a.c)} !`, evLvl: a => `${pn(a.p)} gagne un niveau !`, evTr: a => `${pn(a.p)} pioche ${a.n} trésor${a.n > 1 ? 's' : ''}.`, evDoor: a => `${pn(a.p)} pioche ${a.n} carte${a.n > 1 ? 's' : ''} Porte.`,
    stealCard: a => `${pn(a.p)} vole une carte à ${pn(a.q)} !`, stealItem: a => `${pn(a.p)} chipe ${cn(a.c)} à ${pn(a.q)} !`, stealNone: a => `${pn(a.p)} ne trouve rien à voler.`,
    drain: a => `${pn(a.q)} vole un niveau à ${pn(a.p)} !`, gift: a => `${pn(a.p)} donne ${a.n} carte${a.n > 1 ? 's' : ''} à ${pn(a.q)}.`,
    boostP: a => `${pn(a.p)} joue ${cn(a.c)} : +${a.n} pour ${pn(a.q)} !`, boostM: a => `${pn(a.p)} joue ${cn(a.c)} sur ${cn(a.m)} : ${a.n > 0 ? '+' : '−'}${Math.abs(a.n)} !`,
    wander: a => `${pn(a.p)} ajoute ${cn(a.m)} au combat !`, shoo: a => `${pn(a.p)} endort ${cn(a.m)}, qui s'en va.`, wiz: a => `${pn(a.p)} fait de la magie : +${a.n || 2} !`,
    invis: a => `${pn(a.p)} devient invisible et s'échappe !`, reroll: a => `${pn(a.p)} relance le dé !`, askHelp: a => `${pn(a.p)} appelle à l'aide !`, helps: a => `${pn(a.p)} vient aider !`, noHelp: a => `${pn(a.p)} refuse d'aider.`,
    win: a => `${pn(a.p)} gagne le combat ! +${a.n} niveau${a.n > 1 ? 'x' : ''}, +${a.t} trésor${a.t > 1 ? 's' : ''}.`, helperGets: a => `${pn(a.p)} reçoit 1 trésor pour son aide.`,
    lose: a => `${pn(a.p)} n'est pas assez fort… Il faut fuir !`, escaped: a => `${pn(a.p)} fait ${a.r} et échappe à ${cn(a.m)} !`, caught: a => `${pn(a.p)} fait ${a.r}… ${cn(a.m)} l'attrape !`,
    gameWin: a => `${pn(a.p)} atteint le dernier niveau et GAGNE !`
  },
  en: {
    start: a => `${pn(a.p)} goes first!`, turn: a => `${pn(a.p)}'s turn.`, opens: a => `${pn(a.p)} opens the door: ${cn(a.c)}!`, keeps: a => `${pn(a.p)} keeps the card.`,
    trouble: a => `${pn(a.p)} picks a fight with ${cn(a.c)}!`, loots: a => `${pn(a.p)} loots the room and draws a Door card.`, equips: a => `${pn(a.p)} equips ${cn(a.c)}.`,
    becomes: a => `${pn(a.p)} becomes a ${cn(a.c)}!`, levelUp: a => `${cn(a.c)}: ${pn(a.p)} goes up a level!`, chest: a => `${pn(a.p)} opens a chest: ${a.n || 2} treasures!`,
    sold: a => `${pn(a.p)} sells for ${a.g} gold: +${a.n} level!`, cursed: a => `${pn(a.p)} throws ${cn(a.c)} at ${pn(a.q)}!`, discarded: a => `${pn(a.p)} discards ${cn(a.c)}.`,
    lostLvl: a => a.n ? `${pn(a.p)} loses ${a.n} level${a.n > 1 ? 's' : ''}.` : `${pn(a.p)} is already level 1, phew!`, lostCards: a => a.n ? `${pn(a.p)} loses ${a.n} card${a.n > 1 ? 's' : ''}.` : `${pn(a.p)} has no cards to lose.`,
    lostItem: a => `${pn(a.p)} loses ${cn(a.c)}.`, lostClass: a => `${pn(a.p)} is no longer a ${cn(a.c)}.`, nothingLost: a => `${pn(a.p)} has nothing to lose, phew!`, hiccup: a => `${pn(a.p)} is dazed: −${a.n || 3} in the next fight!`,
    event: a => `${pn(a.p)} uses ${cn(a.c)}!`, evLvl: a => `${pn(a.p)} goes up a level!`, evTr: a => `${pn(a.p)} draws ${a.n} treasure${a.n > 1 ? 's' : ''}.`, evDoor: a => `${pn(a.p)} draws ${a.n} Door card${a.n > 1 ? 's' : ''}.`,
    stealCard: a => `${pn(a.p)} steals a card from ${pn(a.q)}!`, stealItem: a => `${pn(a.p)} swipes ${cn(a.c)} from ${pn(a.q)}!`, stealNone: a => `${pn(a.p)} finds nothing to steal.`,
    drain: a => `${pn(a.q)} steals a level from ${pn(a.p)}!`, gift: a => `${pn(a.p)} gives ${a.n} card${a.n > 1 ? 's' : ''} to ${pn(a.q)}.`,
    boostP: a => `${pn(a.p)} plays ${cn(a.c)}: +${a.n} for ${pn(a.q)}!`, boostM: a => `${pn(a.p)} plays ${cn(a.c)} on ${cn(a.m)}: ${a.n > 0 ? '+' : '−'}${Math.abs(a.n)}!`,
    wander: a => `${pn(a.p)} adds ${cn(a.m)} to the fight!`, shoo: a => `${pn(a.p)} puts ${cn(a.m)} to sleep. It wanders off.`, wiz: a => `${pn(a.p)} casts a spell: +${a.n || 2}!`,
    invis: a => `${pn(a.p)} turns invisible and escapes!`, reroll: a => `${pn(a.p)} rolls again!`, askHelp: a => `${pn(a.p)} calls for help!`, helps: a => `${pn(a.p)} comes to help!`, noHelp: a => `${pn(a.p)} won't help.`,
    win: a => `${pn(a.p)} wins the fight! +${a.n} level${a.n > 1 ? 's' : ''}, +${a.t} treasure${a.t > 1 ? 's' : ''}.`, helperGets: a => `${pn(a.p)} gets 1 treasure for helping.`,
    lose: a => `${pn(a.p)} isn't strong enough… Run!`, escaped: a => `${pn(a.p)} rolls ${a.r} and escapes ${cn(a.m)}!`, caught: a => `${pn(a.p)} rolls ${a.r}… ${cn(a.m)} catches them!`,
    gameWin: a => `${pn(a.p)} reaches the last level and WINS!`
  }
};
const logText = e => { try { return LOG[L][e.k](e.a); } catch (x) { return ''; } };

const RULES = {
  fr: `<h2>Les règles</h2>
<p><b>But :</b> être le premier à atteindre le <b>niveau 10</b> (ou 7 en partie courte). Le dernier niveau se gagne toujours en <b>battant un monstre</b>.</p>
<p><b>Au début :</b> chaque joueur est niveau 1 et reçoit 3 cartes Porte 🚪 et 3 cartes Trésor 💰.</p>
<h3>Ton tour</h3>
<ol><li><b>Prépare-toi.</b> Équipe tes objets : 1 chapeau, 1 armure, 1 paire de chaussures et 2 mains. Prends une classe, joue « Gagne un niveau », vends des objets (1000 pièces = 1 niveau), lance une malédiction sur ton adversaire.</li>
<li><b>Ouvre la porte.</b> Retourne la première carte Porte. Un monstre ? Combat ! Une malédiction ? Elle te touche. Autre chose ? Garde-la.</li>
<li><b>Pas de monstre ?</b> Cherche la bagarre avec un monstre de ta main, ou fouille la pièce (pioche une carte Porte en secret).</li>
<li><b>Fin du tour.</b> Garde 5 cartes maximum, défausse le reste.</li></ol>
<h3>Le combat</h3>
<p><b>Ta force</b> = ton niveau + les bonus de tes objets. <b>La force du monstre</b> = son niveau. Tu dois être <b>plus fort</b> que le monstre : en cas d'égalité, le monstre gagne (sauf pour le Chevalier).</p>
<p>Chacun peut jouer des potions (pour le joueur ou pour le monstre) et des bonus de monstre. Ton adversaire peut donc rendre ton monstre plus fort, ou ajouter un Monstre Surprise !</p>
<p><b>Demander de l'aide :</b> une fois par combat. Si ton adversaire accepte, sa force s'ajoute à la tienne et il pioche 1 trésor si vous gagnez.</p>
<p><b>Victoire :</b> +1 niveau par monstre (+2 pour un monstre de niveau 10 ou plus) et pioche le nombre de trésors indiqué.</p>
<p><b>Défaite :</b> fuis ! Lance un dé pour chaque monstre : 5 ou 6, tu t'échappes. Sinon, tu subis la sanction écrite sur la carte.</p>
<h3>Les classes</h3>
<ul><li>🛡️ <b>Chevalier</b> : gagne les égalités.</li><li>🔮 <b>Magicienne</b> : dans son combat, défausse jusqu'à 3 cartes, +2 chacune.</li><li>🗝️ <b>Voleuse Agile</b> : fuit sur 3 ou plus.</li><li>🎻 <b>Barde</b> : 1 trésor de plus quand il gagne.</li><li>🕵️ <b>Chasseur de Fantômes</b> : +3 contre les monstres effrayants.</li><li>🪓 <b>Barbare</b> : +2 quand il combat sans aide.</li></ul>
<h3>Nouveautés</h3>
<p>🐾 <b>Animaux</b> : un animal de compagnie à la fois, il ajoute son bonus. 👻 <b>Monstres effrayants</b> : certains objets sont plus forts contre eux. 💎 <b>Bonnes surprises</b> : des cartes Porte qui font du bien. 🧤 <b>Chapardage</b> : vole une carte ou un objet à l'adversaire.</p>
<h3>Version papier</h3>
<p>Mêmes règles. Il faut un dé. Note les niveaux sur la piste des niveaux. Les potions et bonus se jouent à n'importe quel moment d'un combat, avant que le combat soit fini.</p>`,
  en: `<h2>The rules</h2>
<p><b>Goal:</b> be the first to reach <b>level 10</b> (or 7 in a short game). The last level is always won by <b>beating a monster</b>.</p>
<p><b>Setup:</b> each player starts at level 1 with 3 Door cards 🚪 and 3 Treasure cards 💰.</p>
<h3>Your turn</h3>
<ol><li><b>Get ready.</b> Equip items: 1 headgear, 1 armor, 1 footgear and 2 hands. Take a class, play "Go up a level", sell items (1000 gold = 1 level), throw a curse at your opponent.</li>
<li><b>Open the door.</b> Flip the top Door card. A monster? Fight! A curse? It hits you. Anything else? Keep it.</li>
<li><b>No monster?</b> Look for trouble with a monster from your hand, or loot the room (draw a Door card secretly).</li>
<li><b>End of turn.</b> Keep 5 cards at most, discard the rest.</li></ol>
<h3>Fighting</h3>
<p><b>Your strength</b> = your level + your items' bonuses. <b>Monster strength</b> = its level. You must be <b>stronger</b> than the monster: on a tie, the monster wins (except for the Knight).</p>
<p>Anyone can play potions (for the player or for the monster) and monster boosters. So your opponent can make your monster stronger, or add a Surprise Monster!</p>
<p><b>Asking for help:</b> once per fight. If your opponent says yes, their strength adds to yours and they draw 1 treasure if you win.</p>
<p><b>Win:</b> +1 level per monster (+2 for a level 10+ monster) and draw the treasures shown.</p>
<p><b>Lose:</b> run away! Roll a die for each monster: on 5 or 6 you escape. Otherwise, take the penalty on the card.</p>
<h3>Classes</h3>
<ul><li>🛡️ <b>Knight</b>: wins ties.</li><li>🔮 <b>Wizard</b>: in their fight, discard up to 3 cards, +2 each.</li><li>🗝️ <b>Nimble Rogue</b>: runs away on 3 or more.</li><li>🎻 <b>Bard</b>: 1 extra treasure when winning.</li><li>🕵️ <b>Ghost Hunter</b>: +3 against Spooky monsters.</li><li>🪓 <b>Barbarian</b>: +2 when fighting without help.</li></ul>
<h3>New stuff</h3>
<p>🐾 <b>Pets</b>: one pet at a time, it adds its bonus. 👻 <b>Spooky monsters</b>: some items are stronger against them. 💎 <b>Lucky breaks</b>: Door cards that help you. 🧤 <b>Sneaky cards</b>: steal a card or an item from your opponent.</p>
<h3>Paper version</h3>
<p>Same rules. You need one die. Track levels on the level track. Potions and boosters can be played at any time during a fight, before it ends.</p>`
};

// ---------- Rendering helpers ----------
function bigOf(i) { return i.big == null ? '' : `<span class="bg">${esc(i.big)}</span>`; }
// Illustrated frames per card kind (art/ui). Kinds without a frame keep the plain design.
const FR = k => `art/ui/frame-${k}.webp`;
const FRAMES = { monster: FR('monster'), class: FR('class'), curse: FR('curse'), booster: FR('door'), wander: FR('door'), event: FR('door'), equip: FR('gear'), oneshot: FR('potion'), levelup: FR('bonus'), chest: FR('bonus'), steal: FR('bonus') };
const frameOf = i => FRAMES[i.kind] || null;
function cardMini(c, o) {
  o = o || {}; const i = E.cardInfo(c, L);
  if (frameOf(i)) {
    const num = o.lvl != null ? o.lvl : (i.big == null ? '' : i.big);
    return `<button class="card fc ${o.hl ? 'hl' : ''} ${o.big ? 'big' : ''}" data-act="card" data-u="${esc(c.u)}" data-w="${o.w || 'hand'}" data-o="${o.owner == null ? '' : o.owner}" aria-label="${esc(i.name)}">
<span class="fa">${artOf(i.d)}</span><img class="ff" src="${frameOf(i)}" alt=""><span class="fn"><span>${esc(i.name)}</span></span>${num !== '' ? `<span class="fb">${esc(num)}</span>` : ''}<span class="ft">${esc(i.type)}</span>${multiSet() ? `<span class="set">${i.set}</span>` : ''}${o.mod ? `<span class="mod">${o.mod > 0 ? '+' : '−'}${Math.abs(o.mod)}</span>` : ''}</button>`;
  }
  const big = o.lvl != null ? `<span class="bg">${o.lvl}</span>` : bigOf(i);
  return `<button class="card ${i.deck === 'door' ? 'door' : 'tr'} ${o.hl ? 'hl' : ''} ${o.big ? 'big' : ''}" data-act="card" data-u="${esc(c.u)}" data-w="${o.w || 'hand'}" data-o="${o.owner == null ? '' : o.owner}" aria-label="${esc(i.name)}">
${multiSet() ? `<span class="set">${i.set}</span>` : ''}<span class="nm">${esc(i.name)}</span>${artOf(i.d)}${big}<span class="ty">${esc(i.type)}</span>${o.mod ? `<span class="mod">${o.mod > 0 ? '+' : '−'}${Math.abs(o.mod)}</span>` : ''}</button>`;
}
// ---------- Dice ----------
const PIPS = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const dieFace = (n, cls) => `<div class="dface ${cls || ''}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<i class="${PIPS[n].includes(k) ? 'on' : ''}"></i>`).join('')}</div>`;
// faces: front 1, back 6, right 3, left 4, top 2, bottom 5 (opposites add to 7)
const DIE_END = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };
function needRow(need, rolled) {
  return `<div class="needrow">${[1, 2, 3, 4, 5, 6].map(n => dieFace(n, `mini ${n >= need ? 'good' : 'bad'} ${rolled === n ? 'hit' : ''}`)).join('')}</div>`;
}
function cubeHTML(r, landed) {
  const sides = [['front', 1], ['back', 6], ['right', 3], ['left', 4], ['top', 2], ['bottom', 5]];
  const [x, y] = DIE_END[r];
  const tf = landed ? `rotateX(720deg) rotateY(1080deg) rotateX(${x}deg) rotateY(${y}deg)` : `rotateX(-35deg) rotateY(40deg) rotateX(0deg) rotateY(0deg)`;
  return `<div class="cube" id="cube" style="transform:${tf}" data-end="rotateX(720deg) rotateY(1080deg) rotateX(${x}deg) rotateY(${y}deg)">${sides.map(([k, n]) => `<div class="side ${k}">${dieFace(n)}</div>`).join('')}</div>`;
}
function diceHTML() {
  const d = UI.dice, ok = d.ok;
  return `<div class="ov dice" data-act="diceOk"><div class="dbox">
<div class="dtitle">${esc(t('diceT', pn(d.p), cn(d.m)))}</div>
<div class="dneed">${esc(t('needT', d.need))}</div>${needRow(d.need, d.landed ? d.r : 0)}
<div class="dstage ${d.landed ? (ok ? 'ok' : 'ko') : 'rolling'}"><div class="dbounce">${cubeHTML(d.r, d.landed)}</div><div class="dshadow"></div></div>
<div class="dres ${d.landed ? (ok ? 'ok' : 'ko') : ''}">${d.landed ? esc(ok ? t('escOk', d.r) : t('escKo', d.r)) : '&nbsp;'}</div>
<div class="dtap">${d.landed ? esc(t('tapCont')) : '&nbsp;'}</div></div></div>`;
}
function startDice() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const c = document.getElementById('cube'); if (c) { c.classList.add('go'); c.style.transform = c.dataset.end; }
  }));
  clearTimeout(UI.diceT);
  UI.diceT = setTimeout(() => { if (UI.dice) { UI.dice.landed = true; render(); UI.diceT = setTimeout(closeDice, UI.dice.ok ? 2200 : 2600); } }, reducedMotion() ? 50 : 1650);
}
function closeDice() { clearTimeout(UI.diceT); if (!UI.dice) return; UI.dice = null; render(); scheduleAI(); }
const reducedMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function checkDice() {
  if (!G) return;
  const e = [...G.log].reverse().find(x => (x.k === 'escaped' || x.k === 'caught') && x.n > (UI.diceSeen || 0));
  if (!e) return;
  UI.diceSeen = e.n;
  UI.dice = { p: e.a.p, m: e.a.m, r: e.a.r, need: e.a.need || 5, ok: e.k === 'escaped', landed: false };
  UI.diceStart = true;
}

// ---------- Level-up burst (fight wins) and level badge pops ----------
function lvlHTML() {
  const d = UI.lvl, av = (G.av || S.av)[d.p];
  const sparks = Array.from({ length: 16 }, (_, k) => `<i style="--a:${k * 22.5}deg;--d:${0.15 + (k % 4) * 0.07}s"></i>`).join('');
  const tr = Math.min(d.t, 6);
  return `<div class="ov lvl" data-act="lvlOk"><div class="lbox"><div class="rays"></div><div class="sparks">${sparks}</div>
<div class="lav">${avHTML(av)}</div>
<div class="ltitle">${esc(t('lvlT'))}</div><div class="lname">${esc(pn(d.p))}</div>
<div class="lnum"><span class="old">${d.from}</span><span class="arr">➜</span><span class="new">${d.to}</span></div>
${d.t ? `<div class="ltr">${Array.from({ length: tr }, (_, k) => `<span class="tb" style="--k:${k};--n:${tr}"></span>`).join('')}<b>${esc(t('lvlTr', d.t))}</b></div>` : ''}
<div class="dtap">${esc(t('tapCont'))}</div></div></div>`;
}
function closeLvl() { clearTimeout(UI.lvlT); if (!UI.lvl) return; UI.lvl = null; render(); scheduleAI(); }
function checkLvl() {
  if (!G) return;
  const e = [...G.log].reverse().find(x => x.k === 'win' && x.n > (UI.lvlSeen || 0));
  if (!e) return;
  UI.lvlSeen = e.n;
  const p = G.players[e.a.p];
  UI.lvl = { p: e.a.p, from: e.a.from != null ? e.a.from : Math.max(1, p.level - e.a.n), to: e.a.to != null ? e.a.to : p.level, t: e.a.t || 0 };
  clearTimeout(UI.lvlT); UI.lvlT = setTimeout(closeLvl, reducedMotion() ? 1800 : 3000);
}
// floating +N / -N on the level badge when a level changes outside the burst
function lvChip(pi) {
  const p = G.players[pi], prev = (UI.shownLv || [])[pi];
  const diff = prev == null ? 0 : p.level - prev;
  return `<span class="chip lv ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${t('lv', p.level)}${diff ? `<span class="lvfloat ${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '+' : '−'}${Math.abs(diff)}</span>` : ''}</span>`;
}

// Big framed card, split in face + caption so the door reveal can flip the face.
function cardFace(i) {
  return `<div class="bigf"><div class="fa">${artOf(i.d)}</div><img class="ff" src="${frameOf(i)}" alt=""><div class="fn"><span>${esc(i.name)}</span></div>${i.big != null ? `<div class="fb">${esc(i.big)}</div>` : ''}
<div class="ft"><div class="fty">${i.set ? i.set + ' ' : ''}${esc(i.type)}</div>${i.rules.map(r => `<div>${esc(r)}</div>`).join('')}${i.bad.length ? `<div class="fbad">${i.kind === 'monster' ? (L === 'fr' ? 'Si tu perds : ' : 'If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}</div></div>`;
}
function cardCap(i) { return `<div class="bigcap">${i.reward ? `<div>🏆 ${esc(i.reward)}</div>` : ''}${i.flavor ? `<div class="fl">${esc(i.flavor)}</div>` : ''}${i.gold ? `<div>💰 ${esc(t('gold', i.gold))}</div>` : ''}</div>`; }
function cardFlip(c) {
  const i = E.cardInfo(c, L);
  if (!frameOf(i)) return cardBig(c, 'flip');
  return `<div class="bigwrap"><div class="flip3d"><div class="fi"><div class="fs fback ${i.deck === 'door' ? 'door' : 'tr'}"></div><div class="fs fface">${cardFace(i)}</div></div></div><div class="capin">${cardCap(i)}</div></div>`;
}
function cardBig(c, cls) {
  const i = E.cardInfo(c, L);
  if (frameOf(i)) {
    return `<div class="bigwrap ${cls || ''}">${cardFace(i)}${cardCap(i)}</div>`;
  }
  if (false) {
    return `<div class="bigwrap ${cls || ''}"><div class="bigf"><div class="fa">${artOf(i.d)}</div><img class="ff" src="${frameOf(i)}" alt=""><div class="fn"><span>${esc(i.name)}</span></div>${i.big != null ? `<div class="fb">${esc(i.big)}</div>` : ''}
<div class="ft"><div class="fty">${i.set ? i.set + ' ' : ''}${esc(i.type)}</div>${i.rules.map(r => `<div>${esc(r)}</div>`).join('')}${i.bad.length ? `<div class="fbad">${i.kind === 'monster' ? (L === 'fr' ? 'Si tu perds : ' : 'If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}</div></div>
<div class="bigcap">${i.reward ? `<div>🏆 ${esc(i.reward)}</div>` : ''}${i.flavor ? `<div class="fl">${esc(i.flavor)}</div>` : ''}${i.gold ? `<div>💰 ${esc(t('gold', i.gold))}</div>` : ''}</div></div>`;
  }
  return `<div class="bigcard ${i.deck === 'door' ? 'door' : 'tr'} ${cls || ''}">
<div class="ty">${i.set ? i.set + ' ' : ''}${esc(i.type)}</div><div class="nm">${esc(i.name)}</div>${E.artOf(i.d) ? artOf(i.d) : `<div class="em">${i.e}</div>`}${bigOf(i)}
${i.rules.map(r => `<div class="rl">${esc(r)}</div>`).join('')}
${i.reward ? `<div class="rl">🏆 ${esc(i.reward)}</div>` : ''}
${i.bad.length ? `<div class="bad">${i.kind === 'monster' ? (L === 'fr' ? '😱 Si tu perds : ' : '😱 If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}
${i.flavor ? `<div class="fl">${esc(i.flavor)}</div>` : ''}
${i.gold ? `<div class="gd">💰 ${esc(t('gold', i.gold))}</div>` : ''}</div>`;
}
function slotsHTML(pi) {
  const p = G.players[pi], h = p.eq.hands, two = h.find(x => E.D(x).hands === 2);
  const tile = (c, ph, lbl) => c ? `<button class="slot f ${E.D(c).kind === 'class' ? 'cls' : ''}" data-act="card" data-u="${esc(c.u)}" data-w="eq" data-o="${pi}"><span class="sl">${lbl}</span>${E.D(c).e}${E.D(c).bonus ? `<small>+${E.D(c).bonus}</small>` : ''}</button>` : `<div class="slot"><span class="sl">${lbl}</span><span class="ph">${ph}</span></div>`;
  const s = T[L].slot;
  return `<div class="slots">${tile(p.eq.head, '🎩', s.head)}${tile(p.eq.armor, '🧥', s.armor)}${tile(p.eq.feet, '🥾', s.feet)}${two ? tile(two, '✋', s.hand + ' ×2') : tile(h[0], '✋', s.hand) + tile(h[1], '✋', s.hand)}${tile(p.eq.pet, '🐾', s.pet)}${tile(p.cls, '⭐', s.cls)}</div>`;
}
function playerPanel(pi, me) {
  const p = G.players[pi], av = (G.av || S.av)[pi];
  const n = p.hand.length;
  return `<section class="pl ${me ? 'me' : 'opp'} ${G.cur === pi ? 'turn' : ''}">
<div class="who"><span class="av ${AVIMG[av] ? 'img' : ''}">${avHTML(av)}</span><b>${esc(p.name)}</b>${lvChip(pi)}<span class="chip st">${t('str', E.strength(p))}</span>${E.hval(p) ? `<span class="chip">😵‍💫 −${E.hval(p)}</span>` : ''}
${me ? '' : `<span class="backs" aria-label="${t('cards', n)}">${'<span class="back"></span>'.repeat(Math.min(n, 8))}</span><span class="chip mut">${t('cards', n)}</span>`}</div>
${slotsHTML(pi)}
${me ? handHTML(pi) : ''}</section>`;
}
function handHTML(pi) {
  const p = G.players[pi];
  const items = p.hand.map(c => cardMini(c, { hl: cardActions(pi, c, 'hand').some(a => !a.ghost), owner: pi })).join('');
  return `<div class="full"><div class="handlbl"><span>${esc(t('yourHand'))} · ${p.hand.length}</span>${p.hand.length > 5 && G.cur === pi ? `<span class="warn">${t('tooMany')}</span>` : `<span style="opacity:.7">${t('tapHint')}</span>`}</div>
<div class="hand">${items || `<span style="opacity:.6">${t('none')}</span>`}</div></div>`;
}

// ---------- Card actions ----------
function cardActions(v, c, where, owner) {
  const A = [], d = E.D(c), p = G.players[v];
  if (!G || G.phase === 'over' || E.actor(G) !== v || isAI(v)) return A;
  if (where === 'hand') {
    if (!p.hand.includes(c)) return A;
    const free = !G.combat;
    if (E.canEquip(G, v, c)) A.push({ l: d.kind === 'class' ? t('becomeCls') : t('equip'), f: () => E.equip(G, v, c.u) });
    if (d.kind === 'levelup' && free && G.cur === v && p.level + 1 < G.target) A.push({ l: t('useLevel'), f: () => E.playLevelUp(G, v, c.u) });
    if (d.kind === 'chest' && free && G.cur === v) A.push({ l: t('openChest'), f: () => E.playChest(G, v, c.u) });
    if (d.kind === 'event' && free && G.cur === v) A.push({ l: t('useEvent'), f: () => E.playEvent(G, v, c.u) });
    if (d.kind === 'steal' && free && G.cur === v) A.push({ l: t('stealB', pn(1 - v)), f: () => E.playSteal(G, v, c.u), red: 1 });
    if (d.kind === 'curse' && free && G.cur === v && G.phase !== 'discard') A.push({ l: t('curseOn', pn(1 - v)), f: () => E.curseOpp(G, v, c.u), red: 1 });
    if (d.kind === 'monster' && G.phase === 'afterDoor' && G.cur === v) A.push({ l: t('fightIt'), f: () => E.lookForTrouble(G, c.u), red: 1 });
    for (const o of E.combatOptions(G, v, c)) {
      const cb = G.combat;
      if (o === 'me') A.push({ l: v === G.cur ? t('forMe', d.bonus) : t('forP', pn(G.cur), d.bonus), f: () => E.playCombat(G, v, c.u, 'me') });
      else if (o[0] === 'm') { const m = cb.ms[+o.slice(1)]; A.push({ l: t('onM', cn(m.c.d), d.kind === 'booster' ? d.mod : d.bonus), f: () => E.playCombat(G, v, c.u, o), red: 1 }); }
      else if (o === 'wander') A.push({ l: t('wanderB'), f: () => { UI.sheet = { type: 'pick', u: c.u, v }; return { keep: 1 }; }, red: 1 });
      else if (o[0] === 's') { const m = cb.ms[+o.slice(1)]; A.push({ l: t('shooB', cn(m.c.d)), f: () => E.playCombat(G, v, c.u, o) }); }
      else if (o === 'wiz') A.push({ l: t('wizB'), f: () => E.playCombat(G, v, c.u, 'wiz') });
      else if (o === 'invis') A.push({ l: t('invisB'), f: () => E.playCombat(G, v, c.u, 'invis') });
      else if (o === 'reroll') A.push({ l: t('rerollB'), f: () => E.playCombat(G, v, c.u, 'reroll') });
    }
    if (free && G.cur === v && d.gold > 0) A.push({ l: t('sellB'), f: () => { UI.sheet = { type: 'sell' }; UI.sel = [c.u]; return { keep: 1 }; }, ghost: 1 });
    if (G.phase === 'discard' && G.cur === v) A.push({ l: t('discardB'), f: () => E.discardCard(G, v, c.u), red: 1 });
  }
  if (where === 'eq' && owner === v && v === G.cur && !G.combat) A.push({ l: t('unequip'), f: () => E.unequip(G, v, c.u), ghost: 1 });
  return A;
}
function findCard(u, w, o) {
  if (w === 'hand') return G.players[o].hand.find(c => c.u === u);
  if (w === 'eq') { const p = G.players[o]; return [...E.gear(p), p.cls].filter(Boolean).find(c => c.u === u); }
  if (w === 'm') return G.combat && G.combat.ms.map(m => m.c).find(c => c.u === u);
  if (w === 'show') return { u, d: u };
  return null;
}
const isAI = i => G && G.players[i].ai;
function viewerIdx() { if (G.mode === 'ai') return G.players.findIndex(p => !p.ai); return UI.viewer; }

// ---------- Table ----------
function tableHTML(v) {
  const a = E.actor(G), cb = G.combat, me = a === v && !isAI(a);
  const lines = G.log.slice(-2);
  const say = `<div class="say ${lines.length && lines[lines.length - 1].n !== UI.lastSay ? 'bump' : ''}">${lines.length > 1 ? `<span class="old">${esc(logText(lines[0]))}</span>` : ''}${esc(lines.length ? logText(lines[lines.length - 1]) : '')}</div>`;
  if (lines.length) UI.lastSay = lines[lines.length - 1].n;
  let mid = '', acts = '', hint = '';
  if (cb) {
    const A = G.players[G.cur], ps = E.pStr(G), ms = E.mStr(G), w = E.winning(G);
    mid = `<div class="fightzone">
<div class="side"><span class="av ${AVIMG[(G.av || S.av)[G.cur]] ? 'img' : ''}">${avHTML((G.av || S.av)[G.cur])}</span><span class="pw">${ps}</span><span class="lb">${esc(A.name)}${cb.helper != null ? ' + ' + esc(pn(cb.helper)) : ''}</span></div>
<span class="vs">VS</span>
<div class="mons">${cb.ms.map(m => cardMini(m.c, { big: 1, lvl: E.mLevel(G, m), mod: m.mod, w: 'm' })).join('')}</div>
${cb.ms.length > 1 ? `<div class="side"><span class="pw">${ms}</span><span class="lb">${t('monsters')}</span></div>` : ''}
</div>`;
    const stageFight = cb.stage === 'act' || cb.stage === 'react' || cb.stage === 'help';
    if (stageFight) mid += `<div class="verdict ${w ? 'w' : 'l'}">${a === G.cur && me ? (w ? t('youWin') : t('youLose')) : (w ? t('heWins', A.name) : t('heLoses', A.name))}</div>`;
    if (!me) acts = `<div class="think">${isAI(a) ? t('think', pn(a)) : t('waitFor', pn(a))}</div>`;
    else if (cb.stage === 'act') { acts = `<button class="btn red" data-act="fight">${t('fightB')}</button>${E.canAskHelp(G) ? `<button class="btn ghost" data-act="ask">${t('helpB')}</button>` : ''}`; hint = t('actHint'); }
    else if (cb.stage === 'react') { acts = `<button class="btn green" data-act="pass">${t('passB')}</button>`; hint = t('reactQ', A.name); }
    else if (cb.stage === 'help') { acts = `<button class="btn green" data-act="helpY">${t('yes')}</button><button class="btn ghost" data-act="helpN">${t('no')}</button>`; hint = t('helpQ', A.name); }
    else if (cb.stage === 'flee') { const k = E.fleeNeed(G), m = cn(cb.ms[cb.fi].c.d); mid += `<div class="fleebox">${dieFace(6, 'idle')}${needRow(k, 0)}</div>`; acts = `<button class="btn" data-act="roll">${t('rollB')}</button>`; hint = k > 6 ? t('fleeNo', m) : t('fleeQ', m, k); }
    else if (cb.stage === 'fleeFail') { const m = cb.ms[cb.fi]; acts = `<button class="btn red" data-act="accept">${t('acceptB')}</button>`; hint = t('fleeFail', cb.roll) + ' ' + t('penalty') + ' ' + E.DEF[m.c.d].bad.map(x => E.effText(x, L)).join(' '); }
    if (cb.stage === 'fleeFail' && cb.roll) mid += `<div class="fleebox">${dieFace(cb.roll, 'small ko')}</div>`;
  } else {
    mid = `<div class="piles"><div class="pile door" aria-label="Door deck"><b>${G.door.length}</b></div><div class="pile tr" aria-label="Treasure deck"><b>${G.treasure.length}</b></div></div>`;
    if (G.phase === 'over') acts = `<button class="btn" data-act="again">${t('again')}</button>`;
    else if (!me) acts = `<div class="think">${isAI(a) ? t('think', pn(a)) : t('waitFor', pn(a))}</div>`;
    else if (G.phase === 'start') { acts = `<button class="btn" data-act="kick">${t('open')}</button>`; hint = t('startHint'); }
    else if (G.phase === 'afterDoor') { const hasM = G.players[v].hand.some(c => E.D(c).kind === 'monster'); acts = `<button class="btn red" data-act="trouble" ${hasM ? '' : 'disabled'}>${t('trouble')}</button><button class="btn" data-act="loot">${t('lootB')}</button>`; hint = t('afterHint'); }
    else if (G.phase === 'end') { acts = `<button class="btn green" data-act="end">${t('endT')}</button>`; hint = t('endHint'); }
    else if (G.phase === 'discard') { hint = t('discardHint'); }
  }
  return `<section class="table">${say}${mid}<div class="acts">${acts}</div>${hint ? `<div class="hint">${esc(hint)}</div>` : ''}</section>`;
}

// ---------- Overlays ----------
function overlayHTML() {
  if (UI.screen === 'rules') return `<div class="ov"><div class="box">${RULES[L]}<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  if (UI.screen === 'title') return titleHTML();
  if (UI.screen === 'setup' || !G) return setupHTML();
  if (UI.sheet && UI.sheet.type === 'log') {
    return `<div class="ov" data-act="closeS"><div class="box" data-stop><h2>${t('logT')}</h2>${G.log.slice().reverse().map(e => `<div class="logl">${esc(logText(e))}</div>`).join('')}<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (G.reveal && G.reveal.n !== UI.revealSeen) {
    return `<div class="ov" data-act="revealOk"><div class="sheet" style="justify-items:center"><div class="say">${esc(t('reveal', pn(G.cur)))}</div>${cardFlip({ u: 'r', d: G.reveal.c })}<div class="acts"><button class="btn" data-act="revealOk">${t('ok')}</button></div></div></div>`;
  }
  if (UI.dice) return diceHTML();
  if (UI.lvl) return lvlHTML();
  if (G.phase === 'over') {
    return `<div class="ov"><div class="box" style="text-align:center"><div style="font-size:80px">🏆</div><h2>${esc(t('winT', pn(G.winner)))}</h2><p>${t('winS')}</p><div class="bigav">${avHTML((G.av || S.av)[G.winner])}</div><div class="acts"><button class="btn" data-act="again">${t('again')}</button><button class="btn ghost" data-act="logS">${t('logB')}</button></div></div></div>`;
  }
  if (UI.handoff != null) {
    const a = UI.handoff, cb = G.combat;
    const why = cb && cb.stage === 'react' ? t('hoReact', pn(G.cur)) : cb && cb.stage === 'help' ? t('hoHelp', pn(G.cur)) : t('hoTurn');
    return `<div class="ov solid"><div class="box" style="text-align:center"><div class="bigav">${avHTML((G.av || S.av)[a])}</div><h2>${esc(t('hoGo', pn(a)))}</h2><p>${esc(why)}</p><p style="opacity:.7;font-size:14px">${t('hideHint')}</p><div class="acts"><button class="btn" data-act="handoff">${t('hoBtn')}</button></div></div></div>`;
  }
  const sh = UI.sheet; if (!sh) return '';
  if (sh.type === 'card') {
    const c = findCard(sh.u, sh.w, sh.o); if (!c) { UI.sheet = null; return ''; }
    const v = viewerIdx(), acts = sh.w === 'm' || sh.w === 'show' ? [] : cardActions(v, c, sh.w, sh.o);
    return `<div class="ov" data-act="closeS"><div class="sheet" data-stop>${cardBig(c)}<div class="acts">${acts.map((x, i) => `<button class="btn ${x.red ? 'red' : x.ghost ? 'ghost' : 'green'}" data-act="do" data-i="${i}">${esc(x.l)}</button>`).join('')}<button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (sh.type === 'sell') {
    const v = viewerIdx(), p = G.players[v], g = E.sellValue(G, v, UI.sel), n = Math.floor(g / 1000);
    return `<div class="ov"><div class="box"><h2>${t('sellT')}</h2><p>${t('sellInfo')}</p><div class="sheet">${p.hand.filter(c => E.D(c).gold > 0).map(c => `<button class="row ${UI.sel.includes(c.u) ? 'on' : ''}" data-act="selT" data-u="${esc(c.u)}"><span class="e">${E.D(c).e}</span>${esc(cn(c.d))}<span class="g">💰 ${E.D(c).gold}</span></button>`).join('')}</div><p><b>${t('total', g)}</b></p><div class="acts"><button class="btn green" data-act="sellGo" ${n >= 1 ? '' : 'disabled'}>${t('sellGo', Math.max(1, n))}</button><button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (sh.type === 'pick') {
    const v = viewerIdx(), ms = G.players[v].hand.filter(c => E.D(c).kind === 'monster');
    return `<div class="ov"><div class="box"><h2>${t('pickM')}</h2><div class="sheet">${ms.map(c => `<button class="row" data-act="pickGo" data-u="${esc(c.u)}"><span class="e">${E.D(c).e}</span>${esc(cn(c.d))}<span class="g">${t('lv', E.D(c).lvl)}</span></button>`).join('') || t('none')}</div><div class="acts"><button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (sh.type === 'log') {
    return `<div class="ov" data-act="closeS"><div class="box" data-stop><h2>${t('logT')}</h2>${G.log.slice().reverse().map(e => `<div class="logl">${esc(logText(e))}</div>`).join('')}<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  return '';
}
function activeSets() { const all = Object.keys(E.EXP); const s = (S.sets || all).filter(x => all.includes(x)); return s.length ? s : all; }
function monsterCount() { return activeSets().reduce((n, k) => n + E.EXP[k].monsters, 0); }
function canContinue() { if (G && G.phase !== 'over') return 'closeSetup'; const sv = store.get('thbl.game'); return sv && sv.G && sv.G.phase !== 'over' ? 'resume' : null; }
function titleHTML() {
  const c = canContinue();
  return `<div class="ov title"><div class="tbox"><img class="logo" src="art/ui/logo.webp" alt="${esc(t('title'))}"><span></span>
<div class="acts"><button class="btn huge" data-act="toSetup">${t('play')}</button>${c ? `<button class="btn green" data-act="${c}">${t('cont')}</button>` : ''}<button class="btn ghost" data-act="rules">${t('rulesT')}</button><button class="btn ghost" data-act="setL" data-v="${L === 'fr' ? 'en' : 'fr'}">${L === 'fr' ? 'English' : 'Français'}</button></div></div></div>`;
}
function setupHTML() {
  const saved = store.get('thbl.game');
  const seg = (k, opts) => `<div class="seg">${opts.map(([val, lbl]) => `<button class="${S[k] === val ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${val}">${lbl}</button>`).join('')}</div>`;
  const nm = i => `<div class="namerow"><button class="av ${AVIMG[S.av[i]] ? 'img' : ''}" data-act="av" data-i="${i}" aria-label="avatar">${avHTML(S.av[i])}</button><input id="nm${i}" maxlength="14" value="${esc(S.names[i])}" placeholder="${esc(i === 1 && S.mode === 'ai' ? t('ai') : t(i ? 'p2' : 'p1'))}"></div>`;
  return `<div class="ov menu"><div class="box"><h2>${t('setupT')}</h2>
<div class="field"><label>${t('mode')}</label>${seg('mode', [['ai', t('vsAI')], ['duo', t('duo')]])}</div>
<div class="field"><label>${t('names')}</label>${nm(0)}${nm(1)}<span style="font-size:13px;opacity:.7">${t('tapAv')}</span></div>
<div class="field"><label>${t('expT')}</label>${Object.values(E.EXP).map(x => { const on = activeSets().includes(x.id); return `<button class="row ${on ? 'on' : ''}" data-act="setX" data-v="${esc(x.id)}"><span class="e">${x.icon}</span><span>${esc(x.name[L] || x.name.en)}<br><small style="font-weight:700;opacity:.75">${esc(x.description[L] || x.description.en)}</small></span><span class="g">${x.door + x.treasure} ${t('cardsW')}</span></button>`; }).join('')}
${monsterCount() < 10 ? `<span class="warnx">${t('needMon')}</span>` : ''}${E.WARN.length ? `<details class="warnx"><summary>${t('expWarn', E.WARN.length)}</summary>${E.WARN.map(w => `<div>${esc(w)}</div>`).join('')}</details>` : ''}</div>
<div class="field"><label>${t('length')}</label>${seg('target', [[7, t('short')], [10, t('normal')]])}</div>
${S.mode === 'ai' ? `<div class="field"><label>${t('diffT')}</label>${seg('diff', [['easy', t('easy')], ['normal', t('hard')]])}</div>` : ''}
<div class="acts"><button class="btn" data-act="play" ${monsterCount() < 10 ? 'disabled' : ''}>${t('startB')}</button><button class="btn ghost" data-act="toTitle">${t('back')}</button></div></div></div>`;
}

// ---------- Main render ----------
function render() {
  document.documentElement.lang = L;
  $('#ttl').textContent = t('title'); document.title = t('title');
  $('#bLang').textContent = L === 'fr' ? 'EN' : 'FR';
  if (G) {
    const v = viewerIdx(), o = 1 - v;
    $('#app').innerHTML = playerPanel(o, false) + tableHTML(v) + playerPanel(v, true);
  } else $('#app').innerHTML = '';
  $('#ovl').innerHTML = overlayHTML();
  if (G) UI.shownLv = G.players.map(p => p.level);
  if (UI.dice && UI.diceStart) { UI.diceStart = false; startDice(); }
  if (G && G.phase === 'over' && UI.confetti !== G.seq) { UI.confetti = G.seq; confetti(); }
}
function confetti() {
  const d = document.createElement('div'); d.className = 'confetti';
  const cols = ['#f5b83d', '#ff5a4e', '#7be0a5', '#b99be0', '#fff'];
  d.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s"></i>`).join('');
  document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
}
function toast(msg) { const el = $('#toast'); el.innerHTML = `<div class="toast">${esc(msg)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => el.innerHTML = '', 2200); }

// ---------- Flow ----------
function save() { if (G) store.set('thbl.game', { G, L }); store.set('thbl.settings', { S, L }); }
function after() {
  save();
  checkDice();
  checkLvl();
  if (G && G.mode === 'duo' && G.phase !== 'over') { const a = E.actor(G); if (a !== UI.viewer && UI.handoff == null) UI.handoff = a; }
  render(); scheduleAI();
}
function revealPending() { return G && G.reveal && G.reveal.n !== UI.revealSeen; }
function scheduleAI() {
  clearTimeout(UI.aiT); UI.aiT = null;
  if (!G || G.mode !== 'ai' || G.phase === 'over' || UI.screen !== 'game' || UI.dice || UI.lvl) return;
  const a = E.actor(G); if (a == null || !isAI(a)) {
    if (revealPending()) { clearTimeout(UI.revealT); UI.revealT = setTimeout(() => { if (revealPending()) { UI.revealSeen = G.reveal.n; render(); } }, 4200); }
    return;
  }
  if (revealPending()) { UI.aiT = setTimeout(() => { UI.revealSeen = G.reveal.n; render(); scheduleAI(); }, 3000); return; }
  UI.aiT = setTimeout(() => { E.aiStep(G); after(); }, 900);
}
function run(res) {
  if (res && res.err) { toast(T[L].err[res.err] || res.err); render(); return; }
  if (!(res && res.keep)) UI.sheet = null;
  after();
}
function validSave(g) {
  const ok = c => !c || (c.d && E.DEF[c.d]);
  try { return [...g.door, ...g.treasure, ...g.dd, ...g.td, ...g.players.flatMap(p => [...p.hand, ...E.gear(p), p.cls])].every(ok) && (!g.combat || g.combat.ms.every(m => ok(m.c))); } catch (e) { return false; }
}
function startGame(resume) {
  if (resume) { const s = store.get('thbl.game'); if (!s || !s.G || !validSave(s.G)) { store.del('thbl.game'); toast(t('saveGone')); render(); return; } G = s.G; UI.revealSeen = G.reveal ? G.reveal.n : null; UI.diceSeen = G.seq; UI.lvlSeen = G.seq; UI.shownLv = null; }
  else {
    for (const i of [0, 1]) { const el = document.getElementById('nm' + i); if (el) S.names[i] = el.value.trim(); }
    const names = [S.names[0] || t('p1'), S.names[1] || (S.mode === 'ai' ? t('ai') : t('p2'))];
    G = E.newGame({ names, sets: activeSets(), ai: [false, S.mode === 'ai'], target: S.target, diff: S.diff, mode: S.mode, first: S.mode === 'ai' ? 0 : Math.floor(Math.random() * 2) });
    G.av = S.av.slice();
    UI.revealSeen = null; UI.diceSeen = 0; UI.dice = null; UI.lvlSeen = 0; UI.lvl = null; UI.shownLv = null;
  }
  UI.screen = 'game'; UI.sheet = null; UI.handoff = null;
  UI.viewer = G.mode === 'ai' ? 0 : E.actor(G);
  if (G.mode === 'duo' && !resume) UI.handoff = UI.viewer;
  after();
}

// ---------- Events ----------
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  if (el.classList.contains('ov') && ev.target.closest('[data-stop]')) return;
  const act = el.dataset.act, v = G ? viewerIdx() : 0;
  switch (act) {
    case 'lang': L = L === 'fr' ? 'en' : 'fr'; save(); render(); break;
    case 'setL': for (const i of [0, 1]) { const e2 = document.getElementById('nm' + i); if (e2) S.names[i] = e2.value; } L = el.dataset.v; save(); render(); break;
    case 'rules': UI.prev = UI.screen; UI.screen = 'rules'; render(); break;
    case 'menu': clearTimeout(UI.aiT); UI.screen = 'title'; render(); break;
    case 'toSetup': UI.screen = 'setup'; render(); break;
    case 'toTitle': UI.screen = 'title'; render(); break;
    case 'closeSetup': UI.screen = 'game'; render(); scheduleAI(); break;
    case 'closeS': if (UI.screen === 'rules') { UI.screen = UI.prev && UI.prev !== 'rules' ? UI.prev : (G ? 'game' : 'setup'); } UI.sheet = null; render(); break;
    case 'set': { const k = el.dataset.k; let val = el.dataset.v; if (k === 'target') val = +val; S[k] = val; for (const i of [0, 1]) { const e2 = document.getElementById('nm' + i); if (e2) S.names[i] = e2.value; } render(); break; }
    case 'av': { const i = +el.dataset.i; for (const j of [0, 1]) { const e2 = document.getElementById('nm' + j); if (e2) S.names[j] = e2.value; } let k = AVS.indexOf(S.av[i]); do { k = (k + 1) % AVS.length; } while (AVS[k] === S.av[1 - i]); S.av[i] = AVS[k]; render(); break; }
    case 'play': startGame(false); break;
    case 'setX': { for (const i of [0, 1]) { const e2 = document.getElementById('nm' + i); if (e2) S.names[i] = e2.value; } const id = el.dataset.v, cur = activeSets(); S.sets = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]; if (!S.sets.length) S.sets = [id]; save(); render(); break; }
    case 'resume': startGame(true); break;
    case 'again': G = null; UI.screen = 'setup'; store.del('thbl.game'); render(); break;
    case 'lvlOk': closeLvl(); break;
    case 'diceOk': if (UI.dice && UI.dice.landed) closeDice(); break;
    case 'handoff': UI.viewer = UI.handoff; UI.handoff = null; render(); break;
    case 'revealOk': if (G.reveal) UI.revealSeen = G.reveal.n; clearTimeout(UI.revealT); render(); scheduleAI(); break;
    case 'card': UI.sheet = { type: 'card', u: el.dataset.u, w: el.dataset.w, o: el.dataset.o === '' ? null : +el.dataset.o }; render(); break;
    case 'do': { const sh = UI.sheet, c = findCard(sh.u, sh.w, sh.o); const a = c && cardActions(v, c, sh.w, sh.o)[+el.dataset.i]; if (a) run(a.f()); break; }
    case 'selT': { const u = el.dataset.u; UI.sel = UI.sel.includes(u) ? UI.sel.filter(x => x !== u) : [...UI.sel, u]; render(); break; }
    case 'sellGo': run(E.sell(G, v, UI.sel)); UI.sel = []; break;
    case 'pickGo': { const sh = UI.sheet; if (sh.u) run(E.playCombat(G, v, sh.u, 'wander', el.dataset.u)); else run(E.lookForTrouble(G, el.dataset.u)); break; }
    case 'kick': run(E.kickDoor(G)); break;
    case 'trouble': UI.sheet = { type: 'pick', u: null }; render(); break;
    case 'loot': run(E.loot(G)); break;
    case 'end': run(E.endTurn(G)); break;
    case 'fight': run(E.fight(G)); break;
    case 'ask': run(E.askHelp(G)); break;
    case 'pass': run(E.pass(G)); break;
    case 'helpY': run(E.answerHelp(G, true)); break;
    case 'helpN': run(E.answerHelp(G, false)); break;
    case 'roll': run(E.rollFlee(G)); break;
    case 'accept': run(E.acceptBad(G)); break;
    case 'log': case 'logS': if (!G) break; UI.sheet = { type: 'log' }; render(); break;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (UI.sheet || UI.screen === 'rules')) { UI.sheet = null; if (UI.screen === 'rules') UI.screen = G ? 'game' : 'setup'; render(); } });

// ---------- Boot: load expansions listed in expansions/manifest.js, then art/art.js ----------
function loadScript(src) { return new Promise(res => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => res(true); sc.onerror = () => res(false); document.head.appendChild(sc); }); }
const st = store.get('thbl.settings');
if (st) { if (st.S) S = Object.assign(S, st.S); if (st.L) L = st.L; }
$('#app').innerHTML = '<p class="think" style="text-align:center">Loading…</p>';
(async () => {
  for (const id of (E.manifest || ['core'])) if (!(await loadScript(`expansions/${id}.js`))) E.WARN.push(`Couldn't load expansions/${id}.js`);
  await loadScript('art/art.js');
  render();
})();
}
