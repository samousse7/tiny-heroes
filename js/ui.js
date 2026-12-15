// Wrapped in a function (not a bare { } block): older Safari loses outer variables in functions declared inside a block.
(function () {
const E = TinyHeroes;
const SND = window.TinyHeroesSFX || { play() { }, unlock() { }, set() { } };
const sfx = (n, a, delay) => { if (!S.sound) return; delay ? setTimeout(() => SND.play(n, a), delay) : SND.play(n, a); };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
// Avatar pictures (art/ui). Animals without a picture show their emoji.
const SLOTIMG = { '🎩': 'art/ui/slot-head.webp', '🧥': 'art/ui/slot-armor.webp', '🥾': 'art/ui/slot-feet.webp', '✋': 'art/ui/slot-hand.webp', '🐾': 'art/ui/slot-pet.webp', '⭐': 'art/ui/slot-class.webp' };
const AVIMG = { '🦁': 'art/ui/avatar-lion.webp', '🐼': 'art/ui/avatar-panda.webp', '🦊': 'art/ui/avatar-fox.webp', '🐸': 'art/ui/avatar-frog.webp', '🐱': 'art/ui/avatar-cat.webp', '🐻': 'art/ui/avatar-bear.webp' };
const avHTML = a => AVIMG[a] ? `<img class="avi" src="${AVIMG[a]}" alt="">` : a;
const AVS = Object.keys(AVIMG);
let G = null, L = 'en';
// Card art: set "art" on a card in its expansion file, or list pictures in art/art.js. No art = emoji.
const artOf = d => E.artOf(d) ? `<img class="art" src="${esc(E.artOf(d))}" alt="">` : `<span class="em">${d.e}</span>`;
let S = { seats: null, hide: true, target: 10, diff: 'easy', sets: null, sound: true, speed: 'relaxed' };
// pace multiplier for computer turns and animations
const PACE = () => ({ relaxed: 1.6, normal: 1, fast: 0.6 })[S.speed] || 1;
const defaultSeats = () => [{ type: 'human', name: '', av: '🦁' }, { type: 'ai', name: '', av: '🐼' }, { type: 'off', name: '', av: '🦊' }, { type: 'off', name: '', av: '🐸' }];
function fixSeats() {
  if (!Array.isArray(S.seats) || S.seats.length !== 4) {
    const d = defaultSeats();
    if (S.names) { d[0].name = S.names[0] || ''; d[1].name = S.names[1] || ''; }
    if (S.av) { d[0].av = S.av[0] || d[0].av; d[1].av = S.av[1] || d[1].av; }
    if (S.mode === 'duo') d[1].type = 'human';
    S.seats = d;
  }
  if (S.seats[0].type === 'off') S.seats[0].type = 'human';
  if (S.seats[1].type === 'off') S.seats[1].type = 'ai';
}
const activeSeats = () => S.seats.filter(x => x.type !== 'off');
const avOf = i => (G && G.av && G.av[i]) || '🦁';
const UI = { sheet: null, viewer: 0, handoff: null, revealSeen: null, sel: [], aiT: null, lastSay: 0, screen: 'title', revealT: null };

const store = {
  get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { } }
};

// ---------- Text ----------
const T = {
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
    itip: '📲 Play offline: in Safari, tap Share then “Add to Home Screen”.',
    pauseT: '⏸️ Paused', resumeB: '▶️ Resume', quitB: '🏠 Quit to title', quitHint: 'Your game is saved. Tap Continue on the title screen to come back.',
    newB: '🆕 New game', newQ: 'Start a new game?', newWarn: 'This game will end and can\'t be continued.', newYes: 'Yes, new game', keepB: 'Keep playing', soundT: 'Sound', onW: 'On',
    hallB: 'Hall of Heroes', setsShort: 'Card sets', hallT: '🏆 Hall of Heroes', hallEmpty: 'Finish a game to join the Hall of Heroes!', hallWins: (w, g) => `${w} win${w === 1 ? '' : 's'} · ${g} game${g === 1 ? '' : 's'}`,
    hallBeat: n => `${n} monster${n === 1 ? '' : 's'} beaten`, hallBest: 'Biggest win', hallNone: 'No monster beaten yet',
    presetsT: 'Quick start', pr1: 'Me vs the computer', pr2: '2 players, pass the iPad', pr3: '4 players, pass the iPad', moreB: 'More options',
    quickB: '⚡ Quick play', inGameWarn: 'Starting a new game will end the game in progress.', changeB: 'Change players',
    rulesT2: '📜 How to play', rtTurn: '🚪 Your turn', rtFight: '⚔️ Fighting', rtCards: '🃏 Cards', rtClass: '🎓 Classes',
    netB: 'Play on 2 devices', netT: '📶 Play on 2 devices', netIntro: 'Both devices need to be on the same Wi-Fi and online. One device hosts the game, the other joins with a 4-letter code.',
    netHostB: 'Host a game', netHostS: 'Get a room code', netJoinB: 'Join a game', netJoinS: 'Type the code', netCodeT: 'Room code', netYou: 'You',
    netOpening: 'Getting a room code…', netWaiting: 'On the other device, tap “Play on 2 devices”, then “Join a game” and type this code.', netJoined: n => `${n} joined!`,
    netAIT: 'Add a computer player', netStart: 'Start!', netCancel: 'Cancel', netCodeIn: 'Type the code', netJoinGo: 'Join', netConnecting: 'Connecting…',
    netWaitHost: n => `Connected! Waiting for ${n} to start the game…`, netBadCode: 'The code has 4 letters.', netNoRoom: 'No game with this code. Check the code on the other device.',
    netErr: 'Could not connect. Check that this device is online and try again.', netLostT: '📶 Connection lost', netLostG: n => `Trying to reconnect to ${n}…`, netLostH: n => `Waiting for ${n} to come back…`,
    netLeave: '🚪 Leave online game', netLeaveQ: 'Leave the online game?', netLeaveW: 'The game will end on both devices.', netLeaveYes: 'Yes, leave', netLeft: n => `${n} left the game.`,
    netAgainWait: n => `Waiting for ${n} to start another game…`, netLobby: '⚙️ Change settings', netHint: 'Tip: keep both screens awake while you play.',
    tradeB: '🤝 Trade', tradeT: n => `🤝 Trade with ${n}`, tGive: 'You give', tGet: n => `You ask ${n} for`, tGiveNone: 'You have no items to give.', tGetNone: n => `${n} is not wearing any items.`,
    tWorn: 'worn', tSend: 'Send offer', tPick: 'Pick at least one item.', tWaitT: '🤝 Trade offer sent', tWait: n => `Waiting for ${n} to answer…`, tCancel: 'Cancel offer',
    tOfferT: n => `🤝 ${n} offers a trade`, tYouGet: 'You get', tYouGive: 'You give', tNothing: 'Nothing (a gift!)', tAccept: '✅ Deal!', tDecline: '❌ No thanks',
    tHint: 'Tip: tap another hero to trade items with them.',
    netResumeT: '📶 Continuing online game', netResumeB: n => `📶 Continue online game with ${n}`, netRejoinB: n => `📶 Rejoin ${n}'s game`,
    netCodeHelp: 'On the other device, tap “Rejoin” on the title screen, or “Play on 2 devices”, then “Join a game” with this code.',
    netNoRoomRe: n => `${n}'s game isn't open yet. Ask ${n} to open Tiny Heroes and tap “Continue online game”, then try again.`,
    runeNext: 'Next door', runeB: 'Send it away', runeUsed: 'Your rune magic is used up this turn.',
    albB: 'Monster album', albT: '📖 Monster Album', albP: (f, n) => `Found ${f} of ${n} monsters`, albB2: n => `${n} beaten`, albNew: n => `📖 New in your album: ${n}!`,
    albBeat: n => `⭐ Beaten ${n === 1 ? 'once' : n + ' times'}`, albNot: 'Not beaten yet. Can you do it?', albHint: 'Open doors in the dungeon to meet monsters and fill your album!',
    winT: n => `${n} wins!`, winS: 'What a hero! What loot!', again: 'Play again', menu: 'Menu',
    setupT: 'New game', mode: 'Game mode', vsAI: 'Against the computer', duo: '2 players (same device)', names: 'Players', p1: 'Player 1', p2: 'Player 2', ai: 'Computer',
    length: 'Length', short: 'Short (level 7)', normal: 'Normal (level 10)', diffT: 'The computer is…', easy: 'Kind', hard: 'Sneaky', play: 'Play!', cont: 'Continue game', tapAv: 'Tap the animal to change it.',
    logT: 'Log', langT: 'Language', speedT: 'Computer speed', spRelaxed: 'Relaxed', spNormal: 'Normal', spFast: 'Fast', trackT: 'Dungeon', person: 'Person', off: 'Off', hideT: 'Cards on a shared iPad', hideOn: 'Hide (pass screen)', hideOff: 'Open hands', curseAny: 'Throw at…', stealAny: 'Steal from…', pickT: 'Choose a player', helpPick: 'Ask who for help?', helpWin: '✓ You would win', helpNo: 'Not enough', needHuman: 'At least one person must play.', lvlT: 'Level up!', lvlTr: n => `+${n} treasure${n > 1 ? 's' : ''}`, diceT: (p, m) => `${p} tries to run from ${m}!`, needT: n => n > 6 ? 'No escape possible!' : n <= 1 ? 'Sure escape!' : `Needs ${n} or more`, escOk: r => `${r}! Escaped!`, escKo: r => `${r}… Caught!`, tapCont: 'Tap to continue', startB: 'Start!', back: 'Back', expT: 'Card sets in the deck', inDeck: 'Playing with', xOn: 'In', xOff: 'Out', xHelp: 'Tap a set to put it in the deck or take it out.', monsW: 'monsters', setsT: 'Card sets in this game', setsNew: 'To change the card sets, start a new game from the menu (☰).', setsB: 'Card sets in this game', cardsW: 'cards', needMon: 'Pick expansions with at least 10 monsters.', expWarn: n => `${n} problem(s) in expansions`, saveGone: 'That game can\'t be resumed.', logB: '📜 Log', rulesT: 'Rules',
    err: { notNow: 'Not now!', notWinLevel: 'The last level must be won by beating a monster!', need1000: 'You need at least 1000 gold.' },
    slot: { head: 'head', armor: 'armor', feet: 'feet', hand: 'hand', pet: 'pet', cls: 'class' }, useEvent: 'Use it', stealB: n => `Steal from ${n}`, help: n => `helped by ${n}`
  }
};
const t = (k, ...a) => { const v = T[L][k]; return typeof v === 'function' ? v(...a) : (v == null ? k : v); };
const cn = id => E.nm(E.DEF[id], L);
const pn = i => G.players[i].name;
const LOG = {
  en: {
    start: a => `${pn(a.p)} goes first!`, turn: a => `${pn(a.p)}'s turn.`, opens: a => `${pn(a.p)} opens the door: ${cn(a.c)}!`, keeps: a => `${pn(a.p)} keeps the card.`,
    trouble: a => `${pn(a.p)} picks a fight with ${cn(a.c)}!`, loots: a => `${pn(a.p)} loots the room and draws a Door card.`, equips: a => `${pn(a.p)} equips ${cn(a.c)}.`,
    becomes: a => `${pn(a.p)} becomes a ${cn(a.c)}!`, levelUp: a => `${cn(a.c)}: ${pn(a.p)} goes up a level!`, chest: a => `${pn(a.p)} opens a chest: ${a.n || 2} treasures!`,
    sold: a => `${pn(a.p)} sells for ${a.g} gold: +${a.n} level!`, cursed: a => `${pn(a.p)} throws ${cn(a.c)} at ${pn(a.q)}!`, discarded: a => `${pn(a.p)} discards ${cn(a.c)}.`,
    lostLvl: a => a.n ? `${pn(a.p)} loses ${a.n} level${a.n > 1 ? 's' : ''}.` : `${pn(a.p)} is already level 1, phew!`, lostCards: a => a.n ? `${pn(a.p)} loses ${a.n} card${a.n > 1 ? 's' : ''}.` : `${pn(a.p)} has no cards to lose.`,
    lostItem: a => `${pn(a.p)} loses ${cn(a.c)}.`, lostClass: a => `${pn(a.p)} is no longer a ${cn(a.c)}.`, nothingLost: a => `${pn(a.p)} has nothing to lose, phew!`, hiccup: a => `${pn(a.p)} is dazed: −${a.n || 3} in the next fight!`,
    event: a => `${pn(a.p)} uses ${cn(a.c)}!`, evLvl: a => `${pn(a.p)} goes up a level!`, evTr: a => `${pn(a.p)} draws ${a.n} treasure${a.n > 1 ? 's' : ''}.`, evDoor: a => `${pn(a.p)} draws ${a.n} Door card${a.n > 1 ? 's' : ''}.`,
    offer: a => `${pn(a.p)} offers ${pn(a.q)} a trade.`, tradeNo: a => `${pn(a.p)} says no thanks to ${pn(a.q)}'s trade.`, tradeOff: a => `${pn(a.p)} cancels the trade offer.`, tradeGone: a => `The trade can't happen any more.`,
    traded: a => `${pn(a.p)} and ${pn(a.q)} trade: ${a.give.map(cn).join(', ') || 'nothing'} for ${a.get.map(cn).join(', ') || 'nothing'}.`,
    mime: a => `${pn(a.p)}'s invisible wall blocks ${cn(a.c)}! 🤡`,
    charm: a => `🐍 ${pn(a.p)} charms ${cn(a.m)}! It fights on their side (+${a.n}).`,
    wrapPet: a => `🧻 ${pn(a.p)} wraps up ${cn(a.m)} and keeps it as a Mummy Pet (+3)!`,
    riddleWin: a => `🦁 ${pn(a.p)} rolls ${a.r}: the monster can't answer the riddle and runs away! +${a.t} treasure${a.t === 1 ? '' : 's'}.`,
    riddleFail: a => `🦁 ${pn(a.p)} rolls ${a.r}: the monster knows the answer. Fight on!`,
    command: a => `👑 ${pn(a.p)} commands ${pn(a.q)} to help. Nobody says no to a Pharaoh!`,
    tombGold: a => `🏺 ${pn(a.p)} rolls ${a.r}: the tomb is full of treasure! +${a.n} treasures.`,
    tombTrap: a => `🏺 ${pn(a.p)} rolls ${a.r}: it's a trap!`,
    sandstorm: a => `🌪️ Sandstorm! Everyone passes a card to the left.`,
    shield: a => `${pn(a.p)}'s shield blocks ${cn(a.m)}'s bad stuff! 🛡️`, rune: a => `${pn(a.p)} sends the next door to the bottom of the deck. 🔮`,
    stealCard: a => `${pn(a.p)} steals a card from ${pn(a.q)}!`, stealItem: a => `${pn(a.p)} swipes ${cn(a.c)} from ${pn(a.q)}!`, stealNone: a => `${pn(a.p)} finds nothing to steal.`,
    drain: a => `${pn(a.q)} steals a level from ${pn(a.p)}!`, gift: a => `${pn(a.p)} gives ${a.n} card${a.n > 1 ? 's' : ''} to ${pn(a.q)}.`,
    boostP: a => `${pn(a.p)} plays ${cn(a.c)}: +${a.n} for ${pn(a.q)}!`, boostM: a => `${pn(a.p)} plays ${cn(a.c)} on ${cn(a.m)}: ${a.n > 0 ? '+' : '−'}${Math.abs(a.n)}!`,
    wander: a => `${pn(a.p)} adds ${cn(a.m)} to the fight!`, shoo: a => `${pn(a.p)} puts ${cn(a.m)} to sleep. It wanders off.`, wiz: a => `${pn(a.p)} casts a spell: +${a.n || 2}!`,
    invis: a => `${pn(a.p)} turns invisible and escapes!`, reroll: a => `${pn(a.p)} rolls again!`, askHelp: a => a.q != null ? `${pn(a.p)} asks ${pn(a.q)} for help!` : `${pn(a.p)} calls for help!`, helps: a => `${pn(a.p)} comes to help!`, noHelp: a => `${pn(a.p)} won't help.`,
    win: a => `${pn(a.p)} wins the fight! +${a.n} level${a.n > 1 ? 's' : ''}, +${a.t} treasure${a.t > 1 ? 's' : ''}.`, helperGets: a => (a.n || 1) > 1 ? `${pn(a.p)} gets ${a.n} treasures as a royal gift.` : `${pn(a.p)} gets 1 treasure for helping.`,
    lose: a => `${pn(a.p)} isn't strong enough… Run!`, escaped: a => `${pn(a.p)} rolls ${a.r} and escapes ${cn(a.m)}!`, caught: a => `${pn(a.p)} rolls ${a.r}… ${cn(a.m)} catches them!`,
    gameWin: a => `${pn(a.p)} reaches the last level and WINS!`
  }
};
const logText = e => { try { return LOG[L][e.k](e.a); } catch (x) { return ''; } };

const RULES = {
  en: `<h2>The rules</h2>
<p><b>Goal:</b> be the first to reach <b>level 10</b> (or 7 in a short game). The last level is always won by <b>beating a monster</b>.</p>
<p><b>Players:</b> 2 to 4, people or computers. <b>Setup:</b> each player starts at level 1 with 3 Door cards 🚪 and 3 Treasure cards 💰.</p>
<h3>Your turn</h3>
<ol><li><b>Get ready.</b> Equip items: 1 headgear, 1 armor, 1 footgear and 2 hands. Take a class, play "Go up a level", sell items (1000 gold = 1 level), throw a curse at another player.</li>
<li><b>Open the door.</b> Flip the top Door card. A monster? Fight! A curse? It hits you. Anything else? Keep it.</li>
<li><b>No monster?</b> Look for trouble with a monster from your hand, or loot the room (draw a Door card secretly).</li>
<li><b>End of turn.</b> Keep 5 cards at most, discard the rest.</li></ol>
<h3>Fighting</h3>
<p><b>Your strength</b> = your level + your items' bonuses. <b>Monster strength</b> = its level. You must be <b>stronger</b> than the monster: on a tie, the monster wins (except for the Knight).</p>
<p>Anyone can play potions (for the player or for the monster) and monster boosters. So the other players can make your monster stronger, or add a Surprise Monster! When you are about to win, each other player gets a turn to try.</p>
<p><b>Asking for help:</b> once per fight, ask one player. If they say yes, their strength adds to yours and they draw 1 treasure if you win.</p>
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
<span class="fa">${artOf(i.d)}</span><img class="ff" src="${frameOf(i)}" alt=""><span class="fn"><span>${esc(i.name)}</span></span>${num !== '' ? `<span class="fb">${esc(num)}</span>` : ''}<span class="ft">${esc(i.type)}</span>${o.mod ? `<span class="mod">${o.mod > 0 ? '+' : '−'}${Math.abs(o.mod)}</span>` : ''}</button>`;
  }
  const big = o.lvl != null ? `<span class="bg">${o.lvl}</span>` : bigOf(i);
  return `<button class="card ${i.deck === 'door' ? 'door' : 'tr'} ${o.hl ? 'hl' : ''} ${o.big ? 'big' : ''}" data-act="card" data-u="${esc(c.u)}" data-w="${o.w || 'hand'}" data-o="${o.owner == null ? '' : o.owner}" aria-label="${esc(i.name)}">
<span class="nm">${esc(i.name)}</span>${artOf(i.d)}${big}<span class="ty">${esc(i.type)}</span>${o.mod ? `<span class="mod">${o.mod > 0 ? '+' : '−'}${Math.abs(o.mod)}</span>` : ''}</button>`;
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
  sfx('dice');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const c = document.getElementById('cube'); if (c) { c.classList.add('go'); c.style.transform = c.dataset.end; }
  }));
  clearTimeout(UI.diceT);
  UI.diceT = setTimeout(() => { if (UI.dice) { UI.dice.landed = true; sfx(UI.dice.ok ? 'escape' : 'caught'); render(); UI.diceT = setTimeout(closeDice, (UI.dice.ok ? 2200 : 2600) * Math.max(1, PACE())); } }, reducedMotion() ? 50 : 1650);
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

// ---------- Dungeon track: levels 1..target as a path, one token per player ----------
// Illustrated tower (art/ui/track-tower.webp): centre of each stepping stone, bottom to top, in % of the picture.
const TOWER = { img: 'art/ui/track-tower.webp', aspect: 0.5391, plates: [[33.09,90.69],[68.49,82.47],[31.62,73.54],[68.48,65.6],[31.62,56.82],[68.47,49.09],[31.63,39.84],[68.5,32.64],[31.59,23.04],[68.44,18.86]] };
function towerHTML(N) {
  // the picture fills the table's height (CSS), so stones are placed in % of the picture
  const plate = lv => TOWER.plates[N >= 10 ? lv - 1 : Math.round((lv - 1) * 9 / (N - 1))];
  const top = Math.max(...G.players.map(p => p.level));
  const tiles = Array.from({ length: N }, (_, k) => { const lv = k + 1, p = plate(lv); return `<div class="tt ${lv === N ? 'goal' : ''} ${lv <= top ? 'lit' : ''}" data-lv="${lv}" style="left:${p[0]}%;top:${p[1]}%">${lv}</div>`; }).join('');
  const cnt = {}; G.players.forEach(pl => { const lv = Math.min(pl.level, N); cnt[lv] = (cnt[lv] || 0) + 1; });
  const seen = {}; const toks = G.players.map((pl, i) => { const lv = Math.min(pl.level, N), k = (seen[lv] = (seen[lv] || 0) + 1) - 1, p = plate(lv), dx = (k - (cnt[lv] - 1) / 2) * 15;
    return `<span class="tk ${G.cur === i ? 'cur' : ''}" data-pi="${i}" data-lv="${lv}" style="left:calc(${p[0]}% + ${dx}px);top:calc(${p[1]}% - ${12 + (k % 2) * 4}px)" title="${esc(pl.name)}"><i>${avHTML(avOf(i))}</i></span>`; }).join('');
  return `<div class="dtrack tower art" role="img" aria-label="${t('trackT')}"><div class="dtb" style="background-image:url(${TOWER.img}${window.TH_VERSION ? '?v=' + window.TH_VERSION : ''})">${tiles}${toks}</div></div>`;
}
const artTower = () => G && window.innerWidth >= 760 && G.target >= 2 && G.target <= 10;
function trackHTML() {
  const N = G.target, tower = window.innerWidth >= 760;
  if (artTower()) return towerHTML(N);
  const cols = tower ? 2 : N, size = tower ? 34 : Math.min(30, Math.floor((Math.min(window.innerWidth, 700) - 60) / N) - 4), gap = tower ? 6 : 4;
  const pos = lv => { const i = lv - 1; if (!tower) return { x: i * (size + gap), y: 0 }; const row = Math.floor(i / cols), col = row % 2 === 0 ? i % cols : cols - 1 - (i % cols); return { x: col * (size + gap), y: (Math.ceil(N / cols) - 1 - row) * (size + gap) }; };
  const W = tower ? cols * size + (cols - 1) * gap : N * size + (N - 1) * gap, H = tower ? Math.ceil(N / cols) * (size + gap) - gap : size;
  const pts = Array.from({ length: N }, (_, k) => { const p = pos(k + 1); return `${p.x + size / 2},${p.y + size / 2}`; }).join(' ');
  const top = Math.max(...G.players.map(p => p.level));
  const tiles = Array.from({ length: N }, (_, k) => { const lv = k + 1, p = pos(lv); return `<div class="tt ${lv === N ? 'goal' : ''} ${lv <= top ? 'lit' : ''}" data-lv="${lv}" style="left:${p.x}px;top:${p.y}px;width:${size}px;height:${size}px">${lv === N ? '' : lv}</div>`; }).join('');
  const byLv = {}; const toks = G.players.map((pl, i) => { const lv = Math.min(pl.level, N), k = (byLv[lv] = (byLv[lv] || 0) + 1) - 1, p = pos(lv), o = [[-6, -6], [size - 16, -6], [-6, size - 16], [size - 16, size - 16]][k % 4];
    return `<span class="tk ${G.cur === i ? 'cur' : ''}" data-pi="${i}" data-lv="${lv}" style="left:${p.x + o[0]}px;top:${p.y + o[1]}px" title="${esc(pl.name)}">${avHTML(avOf(i))}</span>`; }).join('');
  return `<div class="dtrack ${tower ? 'tower' : 'strip'}" aria-label="${t('trackT')}"><div class="dtl">${t('trackT')}</div><div class="dtb" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}"><polyline points="${pts}"/></svg>${tiles}${toks}</div></div>`;
}
// slide tokens from their old tile when a level changed (waits while a full-screen overlay hides the board)
function animateTrack() {
  if (!G || $('#ovl').children.length) return;
  const prev = UI.trackLv || [];
  document.querySelectorAll('.dtrack .tk').forEach(el => {
    const i = +el.dataset.pi, lv = +el.dataset.lv, was = prev[i];
    if (was != null && was !== lv && !reducedMotion()) {
      const from = document.querySelector(`.dtrack .tt[data-lv="${Math.min(was, G.target)}"]`), to = document.querySelector(`.dtrack .tt[data-lv="${lv}"]`);
      if (from && to) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(1.3)` }, { transform: 'translate(0,-8px) scale(1.4)', offset: .7 }, { transform: 'none' }], { duration: 1100 * Math.max(1, PACE() * 0.8), easing: 'cubic-bezier(.3,.7,.3,1)' }); }
    }
  });
  UI.trackLv = G.players.map(p => Math.min(p.level, G.target));
}

// ---------- Draw animation: new hand cards fly in from their deck ----------
function deckRect(deck) {
  const el = document.querySelector(deck === 'door' ? '.pile.door' : '.pile.tr') || document.querySelector('.table');
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function flyIn(c, k) {
  const el = document.querySelector(`.pl.me .hand [data-u="${CSS.escape(c.u)}"]`); if (!el) return;
  const from = deckRect(E.D(c).deck), r = el.getBoundingClientRect();
  const dx = from.x - (r.left + r.width / 2), dy = from.y - (r.top + r.height / 2);
  el.animate([
    { transform: `translate(${dx}px,${dy}px) scale(.55) rotate(-14deg)`, opacity: .3 },
    { transform: `translate(${dx * .35}px,${dy * .35 - 40}px) scale(1.12) rotate(4deg)`, opacity: 1, offset: .6 },
    { transform: 'translate(0,-10px) scale(1.06)', offset: .85 },
    { transform: 'none', opacity: 1 }
  ], { duration: 720 * Math.max(1, PACE() * 0.8), delay: k * 150 * Math.max(1, PACE() * 0.8), easing: 'cubic-bezier(.25,.8,.3,1)', fill: 'backwards' });
  sfx('deal', null, k * 150 * Math.max(1, PACE() * 0.8) + 60);
}
function flyBacks(pi, cards, k0) {
  const tgt = document.querySelector(`.opps [data-i="${pi}"]`) || document.querySelector('.pl.opp'); if (!tgt) return;
  const t = tgt.getBoundingClientRect();
  cards.forEach((c, k) => {
    const from = deckRect(E.D(c).deck), g = document.createElement('div');
    g.className = 'flyback ' + (E.D(c).deck === 'door' ? 'door' : 'tr');
    document.body.appendChild(g);
    const a = g.animate([
      { transform: `translate(${from.x - 30}px,${from.y - 40}px) scale(.9) rotate(0deg)`, opacity: 1 },
      { transform: `translate(${t.left + t.width / 2 - 30}px,${t.top + t.height / 2 - 40}px) scale(.45) rotate(18deg)`, opacity: .2 }
    ], { duration: 560 * Math.max(1, PACE() * 0.8), delay: (k0 + k) * 140 * Math.max(1, PACE() * 0.8), easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' });
    a.onfinish = () => g.remove(); setTimeout(() => g.remove(), 3000);
  });
}
// compare each player's cards with what was last shown; wait while a full-screen overlay hides the board
function animateDraws(v) {
  if (!G || UI.screen !== 'game') return;
  if ($('#ovl').children.length) return;
  const seen = UI.handSeen || (UI.handSeen = {});
  const calm = reducedMotion();
  G.players.forEach((p, pi) => {
    const now = new Set([...p.hand, ...E.gear(p), p.cls].filter(Boolean).map(c => c.u));
    const prev = seen[pi];
    if (prev && !calm) {
      const fresh = p.hand.filter(c => !prev.has(c.u));
      if (fresh.length) { if (pi === v) fresh.forEach((c, k) => flyIn(c, k)); else flyBacks(pi, fresh, 0); UI.animUntil = Math.max(UI.animUntil || 0, performance.now() + fresh.length * 150 * Math.max(1, PACE() * 0.8) + 800 * Math.max(1, PACE() * 0.8)); }
    }
    seen[pi] = now;
  });
}

// ---------- Level-up burst (fight wins) and level badge pops ----------
function lvlHTML() {
  const d = UI.lvl, av = avOf(d.p);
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
const LOGSFX = { charm: 'power', wrapPet: 'equip', riddleWin: 'coins', riddleFail: 'click', command: 'power', tombGold: 'coins', tombTrap: 'curse', sandstorm: 'whoosh', mime: 'whoosh', shield: 'equip', rune: 'whoosh', traded: 'coins', tradeNo: 'click', offer: 'click', cursed: 'curse', equips: 'equip', becomes: 'power', chest: 'coins', evTr: 'coins', helperGets: 'coins', stealCard: 'whoosh', stealItem: 'whoosh', boostP: 'power', wiz: 'power', boostM: 'growl', wander: 'growl', shoo: 'whoosh', invis: 'whoosh', sold: 'coins', helps: 'power' };
// When a computer player plays a card, show it briefly in the middle of the board.
const SHOWCARD = ['equips', 'becomes', 'levelUp', 'cursed', 'boostP', 'boostM', 'event', 'trouble'];
function cardPop(e) {
  const q = UI.popQ || (UI.popQ = []); q.push(e);
  if (!UI.popBusy) nextPop();
}
function nextPop() {
  const q = UI.popQ || []; const e = q.shift(); if (!e) { UI.popBusy = false; return; }
  UI.popBusy = true;
  const host = document.getElementById('cpop'); if (!host) { UI.popBusy = false; return; }
  const dur = 1700 * PACE();
  host.innerHTML = `<div class="cpop">${cardMini({ u: 'pop', d: e.a.c }, { w: 'show', big: 1 })}<div class="cptxt">${esc(logText(e))}</div></div>`;
  const el = host.firstChild;
  el.animate([{ opacity: 0, transform: 'translateY(30px) scale(.8)' }, { opacity: 1, transform: 'none', offset: .15 }, { opacity: 1, transform: 'none', offset: .85 }, { opacity: 0, transform: 'translateY(-20px) scale(.9)' }], { duration: dur, easing: 'ease-out', fill: 'both' });
  UI.animUntil = Math.max(UI.animUntil || 0, performance.now() + dur * 0.8);
  setTimeout(() => { if (host.firstChild === el) host.innerHTML = ''; nextPop(); }, dur);
}
function checkLogSfx() {
  if (!G) return;
  const fresh = G.log.filter(x => x.n > (UI.sfxSeen || 0)); UI.sfxSeen = G.seq;
  let k = 0; for (const e of fresh) { const n = LOGSFX[e.k]; if (n) sfx(n, n === 'coins' ? (e.a.n || 1) : null, 120 * k++); }
  for (const e of fresh) if (SHOWCARD.includes(e.k) && e.a.c && G.players[e.a.p] && G.players[e.a.p].ai && !reducedMotion()) cardPop(e);
}
function checkLvl() {
  if (!G) return;
  const e = [...G.log].reverse().find(x => x.k === 'win' && x.n > (UI.lvlSeen || 0));
  if (!e) return;
  UI.lvlSeen = e.n;
  const p = G.players[e.a.p];
  const lv = { p: e.a.p, from: e.a.from != null ? e.a.from : Math.max(1, p.level - e.a.n), to: e.a.to != null ? e.a.to : p.level, t: e.a.t || 0 };
  const show = () => {
    UI.lvl = lv;
    sfx('levelUp'); if (lv.t) sfx('coins', lv.t, 1150);
    clearTimeout(UI.lvlT); UI.lvlT = setTimeout(closeLvl, reducedMotion() ? 1800 : 3000 * Math.max(1, PACE() * 0.85));
  };
  // a monster was on the table: let the knock-out play first, then the burst
  if (monEls().length && !reducedMotion()) {
    const wait = 950 * PACE();
    UI.animUntil = Math.max(UI.animUntil || 0, performance.now() + wait + 400);
    setTimeout(() => { show(); render(); }, wait);
  } else show();
}

// ---------- Monster fight effects ----------
// The monster drops onto the table, flinches when the hero gets stronger, puffs up when it gets
// stronger, and leaves with a bang: knocked out, shooed away, huffing off, or stomping.
const monEls = () => [...document.querySelectorAll('.fightzone .mons .card')];
function snapMons() { return monEls().map(el => ({ u: el.dataset.u, r: el.getBoundingClientRect(), html: el.outerHTML, fs: getComputedStyle(el).fontSize })); }
function fxClone(m) {
  const d = document.createElement('div'); d.className = 'fxclone';
  d.style.cssText = `left:${m.r.left}px;top:${m.r.top}px;width:${m.r.width}px;height:${m.r.height}px;font-size:${m.fs}`;
  d.innerHTML = m.html; document.body.appendChild(d); return d;
}
function fxBurst(r, word, cls) {
  const d = document.createElement('div'); d.className = 'fxburst ' + (cls || '');
  d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height * 0.38) + 'px';
  d.innerHTML = `<b>${word}</b>` + Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg"></i>`).join('');
  d.style.setProperty('--d', (900 * PACE()) + 'ms');
  document.body.appendChild(d); setTimeout(() => d.remove(), 1000 * PACE() + 200);
}
const POW = ['POW!', 'BONK!', 'BOOM!', 'WHAM!', 'KAPOW!'];
const pick = a => a[Math.floor(Math.random() * a.length)];
function hold(ms) { UI.animUntil = Math.max(UI.animUntil || 0, performance.now() + ms); }
function fightFX(prev) {
  if (!G) return;
  const cb = G.combat, fresh = G.log.filter(x => x.n > (UI.fxSeen || 0)); UI.fxSeen = G.seq;
  const calm = reducedMotion(), P = PACE();
  const now = monEls(), nowU = new Set(now.map(e => e.dataset.u));
  const pend = revealPending();
  // album: every monster that reaches the table, and every one a player beats
  if (cb && !pend) cb.ms.forEach(m => albumSee(m.c.d));
  const won = fresh.find(e => e.k === 'win');
  if (won && !G.players[won.a.p].ai) (UI.lastMons || []).forEach(m => albumBeat(m.d));
  if (won && (UI.lastMons || []).length) hallBeat(won.a.p, UI.lastMons.map(m => m.d));
  UI.lastMons = cb ? cb.ms.map(m => ({ u: m.c.u, d: m.c.d })) : [];
  // leaving monsters
  const gone = (prev || []).filter(m => !nowU.has(m.u));
  if (gone.length && !calm) {
    const has = k => fresh.some(e => e.k === k);
    const how = has('win') ? 'ko' : has('shoo') ? 'shoo' : (has('lose') || has('caught')) ? 'stomp' : (has('escaped') || has('invis')) ? 'huff' : 'fade';
    gone.forEach((m, i) => {
      const c = fxClone(m), d = 1000 * P, delay = i * 120;
      let k;
      if (how === 'ko') {
        fxBurst(m.r, pick(POW), 'hit'); if (i === 0) sfx('fight');
        k = [{ transform: 'none' }, { transform: 'translate(24px,-30px) rotate(18deg) scale(1.06)', offset: .22 }, { transform: 'translate(240px,-460px) rotate(560deg) scale(.25)', opacity: 0 }];
      } else if (how === 'shoo') {
        k = [{ transform: 'none' }, { transform: 'translateX(20px) rotate(4deg)', offset: .2 }, { transform: 'translateX(-700px) rotate(-20deg)', opacity: 0 }];
      } else if (how === 'stomp') {
        fxBurst(m.r, 'STOMP!', 'grr'); if (i === 0) sfx('growl');
        k = [{ transform: 'none' }, { transform: 'translateY(-26px) scale(1.22)', offset: .25 }, { transform: 'translateY(0) scale(1.22)', offset: .4 }, { transform: 'translateX(-9px) scale(1.2)', offset: .5 }, { transform: 'translateX(9px) scale(1.2)', offset: .6 }, { transform: 'scale(1.1)', opacity: 1, offset: .8 }, { transform: 'scale(.9)', opacity: 0 }];
        if (i === 0) { const app = $('#app'); if (app) app.animate([{ transform: 'none' }, { transform: 'translate(-5px,3px)' }, { transform: 'translate(5px,-3px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'none' }], { duration: 380, delay: d * .4 }); }
      } else if (how === 'huff') {
        fxBurst(m.r, 'HMPF!', 'grr');
        k = [{ transform: 'none' }, { transform: 'translateY(-14px)', offset: .25 }, { transform: 'translateY(0)', offset: .45 }, { transform: 'translateY(40px) scale(.75)', opacity: 0 }];
      } else k = [{ opacity: 1 }, { opacity: 0, transform: 'scale(.8)' }];
      c.animate(k, { duration: d, delay, easing: how === 'ko' ? 'cubic-bezier(.4,0,.8,.6)' : 'ease-in-out', fill: 'both' });
      setTimeout(() => c.remove(), d + delay + 60);
      hold(d * .7);
    });
  }
  // arriving monsters drop onto the table
  UI.monIn = UI.monIn || new Set();
  if (!cb) UI.monIn.clear();
  if (!pend) now.forEach((el, i) => {
    if (UI.monIn.has(el.dataset.u)) return;
    UI.monIn.add(el.dataset.u);
    if (calm) return;
    const d = 700 * P;
    el.animate([{ transform: 'translateY(-160px) scale(.5) rotate(-10deg)', opacity: 0 }, { transform: 'translateY(12px) scale(1.08) rotate(2deg)', opacity: 1, offset: .55 }, { transform: 'translateY(-6px) scale(.98)', offset: .78 }, { transform: 'none' }], { duration: d, delay: i * 160, easing: 'ease-out', fill: 'backwards' });
    if (i === 0) sfx('growl', null, 260);
    hold(d + i * 160);
  });
  // the hero gets stronger: the monster flinches; the monster gets stronger: it puffs up
  const pw = cb ? { ps: E.pStr(G), ms: E.mStr(G), key: cb.ms.map(m => m.c.u).join() } : null;
  const was = UI.fpow;
  if (pw && was && was.key === pw.key && !calm && now.length) {
    if (pw.ps > was.ps) {
      fxBurst(now[0].getBoundingClientRect(), pick(POW), 'hit');
      now.forEach(el => el.animate([{ transform: 'none' }, { transform: 'translateX(-12px) rotate(-5deg)' }, { transform: 'translateX(10px) rotate(4deg)' }, { transform: 'translateX(-6px) rotate(-2deg)' }, { transform: 'none' }], { duration: 480 * P, easing: 'ease-out' }));
      hold(500 * P);
    } else if (pw.ms > was.ms) {
      fxBurst(now[0].getBoundingClientRect(), 'GRRR!', 'grr');
      now.forEach(el => el.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.16)', filter: 'drop-shadow(0 0 14px #ff5a4e)', offset: .4 }, { transform: 'none', filter: 'none' }], { duration: 650 * P, easing: 'ease-out' }));
      hold(650 * P);
    }
  }
  UI.fpow = pw;
}

// ---------- Monster album ----------
// Every monster you meet goes in the album; the ones a player beats get a star.
const ALB = Object.assign({ seen: {}, beat: {} }, store.get('thbl.album') || {});
function albumSave() { store.set('thbl.album', ALB); }
function albumSee(id) {
  if (!E.DEF[id] || ALB.seen[id]) return;
  ALB.seen[id] = Date.now(); albumSave();
  setTimeout(() => toast(t('albNew', cn(id))), 1300 * PACE());
}
function albumBeat(id) { if (!E.DEF[id]) return; ALB.seen[id] = ALB.seen[id] || Date.now(); ALB.beat[id] = (ALB.beat[id] || 0) + 1; albumSave(); }
function albumMonsters() { return Object.values(E.DEF).filter(d => d.kind === 'monster').sort((a, b) => a.lvl - b.lvl); }
function albumHTML() {
  const all = albumMonsters(), found = all.filter(d => ALB.seen[d.id]).length, beaten = all.filter(d => ALB.beat[d.id]).length;
  const sel = UI.albSel && E.DEF[UI.albSel] && ALB.seen[UI.albSel] ? UI.albSel : null;
  const sets = Object.values(E.EXP).filter(x => all.some(d => d.set === x.id));
  const cell = d => ALB.seen[d.id]
    ? `<button class="alc ${ALB.beat[d.id] ? 'beat' : ''}" data-act="albSel" data-id="${esc(d.id)}">${artOf(d)}<span class="alv">${d.lvl}</span><span class="aln">${esc(cn(d.id))}</span>${ALB.beat[d.id] ? `<span class="alb">⭐${ALB.beat[d.id] > 1 ? '×' + ALB.beat[d.id] : ''}</span>` : ''}</button>`
    : `<div class="alc off">${artOf(d)}<span class="alq">?</span><span class="alv">${d.lvl}</span><span class="aln">???</span></div>`;
  const big = sel ? `<div class="albsel" data-act="albSel" data-id="">${cardBig({ u: 'alb', d: sel })}<p class="albbeat">${ALB.beat[sel] ? t('albBeat', ALB.beat[sel]) : t('albNot')}</p></div>` : '';
  return `<div class="ov album"><div class="box"><h2>${t('albT')}</h2>
<div class="albp"><span>${t('albP', found, all.length)}</span><span>⭐ ${t('albB2', beaten)}</span></div>
<div class="albbar"><i style="width:${all.length ? Math.round(found / all.length * 100) : 0}%"></i></div>
${found ? '' : `<p class="albhint">${t('albHint')}</p>`}
${sets.map(x => `<h3>${x.icon} ${esc(x.name[L] || x.name.en || x.id)}</h3><div class="albg">${all.filter(d => d.set === x.id).map(cell).join('')}</div>`).join('')}
<div class="acts"><button class="btn" data-act="albClose">${t('close')}</button></div></div>${big}</div>`;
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
<div class="ft"><div class="fty">${esc(i.type)}</div>${i.rules.map(r => `<div>${esc(r)}</div>`).join('')}${i.bad.length ? `<div class="fbad">${i.kind === 'monster' ? ('If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}</div></div>`;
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
<div class="ft"><div class="fty">${esc(i.type)}</div>${i.rules.map(r => `<div>${esc(r)}</div>`).join('')}${i.bad.length ? `<div class="fbad">${i.kind === 'monster' ? ('If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}</div></div>
<div class="bigcap">${i.reward ? `<div>🏆 ${esc(i.reward)}</div>` : ''}${i.flavor ? `<div class="fl">${esc(i.flavor)}</div>` : ''}${i.gold ? `<div>💰 ${esc(t('gold', i.gold))}</div>` : ''}</div></div>`;
  }
  return `<div class="bigcard ${i.deck === 'door' ? 'door' : 'tr'} ${cls || ''}">
<div class="ty">${esc(i.type)}</div><div class="nm">${esc(i.name)}</div>${E.artOf(i.d) ? artOf(i.d) : `<div class="em">${i.e}</div>`}${bigOf(i)}
${i.rules.map(r => `<div class="rl">${esc(r)}</div>`).join('')}
${i.reward ? `<div class="rl">🏆 ${esc(i.reward)}</div>` : ''}
${i.bad.length ? `<div class="bad">${i.kind === 'monster' ? ('😱 If you lose: ') : ''}${i.bad.map(esc).join(' ')}</div>` : ''}
${i.flavor ? `<div class="fl">${esc(i.flavor)}</div>` : ''}
${i.gold ? `<div class="gd">💰 ${esc(t('gold', i.gold))}</div>` : ''}</div>`;
}
function slotsHTML(pi) {
  const p = G.players[pi], h = p.eq.hands, two = h.find(x => E.D(x).hands === 2);
  // filled slot: the card's picture (or its emoji); empty slot: a faded slot icon
  const tile = (c, ph, lbl) => c ? `<button class="slot f ${E.D(c).kind === 'class' ? 'cls' : ''}" data-act="card" data-u="${esc(c.u)}" data-w="eq" data-o="${pi}"><span class="sl">${lbl}</span>${E.artOf(E.D(c)) ? `<img class="sa" src="${esc(E.artOf(E.D(c)))}" alt="">` : E.D(c).e}${E.D(c).bonus ? `<small>+${E.D(c).bonus}</small>` : ''}</button>` : `<div class="slot"><span class="sl">${lbl}</span><span class="ph">${SLOTIMG[ph] ? `<img src="${SLOTIMG[ph]}" alt="">` : ph}</span></div>`;
  const s = T[L].slot;
  return `<div class="slots">${tile(p.eq.head, '🎩', s.head)}${tile(p.eq.armor, '🧥', s.armor)}${tile(p.eq.feet, '🥾', s.feet)}${two ? tile(two, '✋', s.hand + ' ×2') : tile(h[0], '✋', s.hand) + tile(h[1], '✋', s.hand)}${tile(p.eq.pet, '🐾', s.pet)}${tile(p.cls, '⭐', s.cls)}</div>`;
}
function miniMat(pi) {
  const p = G.players[pi], av = avOf(pi), a = E.actor(G);
  return `<div class="pl mini ${G.cur === pi ? 'turn' : ''} ${a === pi && G.cur !== pi ? 'acting' : ''}" data-act="pmat" data-i="${pi}" role="button" tabindex="0" aria-label="${esc(p.name)}">
<div class="who"><span class="av ${AVIMG[av] ? 'img' : ''}">${avHTML(av)}</span><b>${esc(p.name)}</b>${p.ai ? '<span class="aitag">🤖</span>' : ''}</div>
<div class="chips">${lvChip(pi)}<span class="chip st">${t('str', E.strength(p))}</span><span class="chip mut">🂠 ${p.hand.length}</span>${E.hval(p) ? `<span class="chip">😵‍💫 −${E.hval(p)}</span>` : ''}</div>
${slotsHTML(pi)}</div>`;
}
function playerPanel(pi, me) {
  const p = G.players[pi], av = avOf(pi);
  const n = p.hand.length;
  return `<section class="pl ${me ? 'me' : 'opp'} ${G.cur === pi ? 'turn' : ''}">
<div class="who"><span class="av ${AVIMG[av] ? 'img' : ''}">${avHTML(av)}</span><b>${esc(p.name)}</b>${lvChip(pi)}<span class="chip st">${t('str', E.strength(p))}</span>${E.hval(p) ? `<span class="chip">😵‍💫 −${E.hval(p)}</span>` : ''}
${me ? '' : `<span class="backs" aria-label="${t('cards', n)}">${'<span class="back"></span>'.repeat(Math.min(n, 8))}</span><span class="chip mut">${t('cards', n)}</span>${tradeOK(pi) ? `<button class="chip tradeb" data-act="tradeOpen" data-i="${pi}">${t('tradeB')}</button>` : ''}`}</div>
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
    if (d.kind === 'steal' && free && G.cur === v) A.push(targetAct(v, 'steal', c.u, t('stealB', pn(E.nextOf(G, v))), t('stealAny')));
    if (d.kind === 'curse' && free && G.cur === v && G.phase !== 'discard') A.push(targetAct(v, 'curse', c.u, t('curseOn', pn(E.nextOf(G, v))), t('curseAny')));
    if (d.kind === 'monster' && G.phase === 'afterDoor' && G.cur === v) A.push({ l: t('fightIt'), f: () => E.lookForTrouble(G, c.u), red: 1 });
    for (const o of E.combatOptions(G, v, c)) {
      const cb = G.combat;
      if (o === 'me') A.push({ l: v === G.cur ? t('forMe', d.bonus) : t('forP', pn(G.cur), d.bonus), f: () => E.playCombat(G, v, c.u, 'me') });
      else if (o[0] === 'm') { const m = cb.ms[+o.slice(1)]; A.push({ l: t('onM', cn(m.c.d), d.kind === 'booster' ? d.mod : d.bonus), f: () => E.playCombat(G, v, c.u, o), red: 1 }); }
      else if (o === 'ally') A.push({ l: `🐍 Charm it to fight with you (+${E.charmValue(G.players[v], c)})`, f: () => { tipMark(v, 'try:charm'); return E.playCombat(G, v, c.u, 'ally'); } });
      else if (o === 'wander') A.push({ l: t('wanderB'), f: () => { UI.sheet = { type: 'pick', u: c.u, v }; return { keep: 1 }; }, red: 1 });
      else if (o[0] === 's') { const m = cb.ms[+o.slice(1)]; A.push({ l: t('shooB', cn(m.c.d)), f: () => E.playCombat(G, v, c.u, o) }); }
      else if (o === 'wiz') A.push({ l: t('wizB'), f: () => { tipMark(v, 'try:wiz'); return E.playCombat(G, v, c.u, 'wiz'); } });
      else if (o === 'invis') A.push({ l: t('invisB'), f: () => E.playCombat(G, v, c.u, 'invis') });
      else if (o === 'reroll') A.push({ l: t('rerollB'), f: () => E.playCombat(G, v, c.u, 'reroll') });
    }
    if (free && G.cur === v && d.gold > 0) A.push({ l: t('sellB'), f: () => { UI.sheet = { type: 'sell' }; UI.sel = [c.u]; return { keep: 1 }; }, ghost: 1 });
    if (G.phase === 'discard' && G.cur === v) A.push({ l: t('discardB'), f: () => E.discardCard(G, v, c.u), red: 1 });
  }
  if (where === 'eq' && owner === v && v === G.cur && !G.combat) A.push({ l: t('unequip'), f: () => E.unequip(G, v, c.u), ghost: 1 });
  return A;
}
// one opponent: act directly; several: open the player picker
function targetAct(v, kind, u, one, many) {
  const os = E.others(G, v);
  if (os.length === 1) return { l: one, f: () => doTarget(kind, v, u, os[0]), red: 1 };
  return { l: many, f: () => { UI.sheet = { type: 'target', kind, u, v }; return { keep: 1 }; }, red: 1 };
}
function doTarget(kind, v, u, ti) {
  if (kind === 'curse') return E.curseOpp(G, v, u, ti);
  if (kind === 'steal') return E.playSteal(G, v, u, ti);
  if (kind === 'help') return E.askHelp(G, ti);
}
function targetHTML(sh) {
  const v = sh.v, os = E.others(G, v), cb = G.combat;
  const rows = os.map(i => {
    const p = G.players[i], av = avOf(i);
    let note = '';
    if (sh.kind === 'help' && cb) { cb.helper = i; const w = E.winning(G); cb.helper = null; note = w ? `<span class="good">${t('helpWin')}</span>` : `<span class="mutd">${t('helpNo')}</span>`; }
    if (sh.kind === 'steal') note = `<span class="mutd">🂠 ${p.hand.length} · 🛡️ ${E.gear(p).length}</span>`;
    return `<button class="row" data-act="tgt" data-i="${i}"><span class="av ${AVIMG[av] ? 'img' : ''}">${avHTML(av)}</span><span><b>${esc(p.name)}</b><br><small>${t('lv', p.level)} · ${t('str', E.strength(p))}</small></span><span class="g">${note}</span></button>`;
  }).join('');
  return `<div class="ov"><div class="box"><h2>${t(sh.kind === 'help' ? 'helpPick' : 'pickT')}</h2><div class="sheet">${rows}</div><div class="acts"><button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
}
// ---------- Trading ----------
function tradeOK(i) { const v = viewerIdx(); return G && G.phase !== 'over' && i !== v && humans().includes(v) && E.canTrade(G, v, i); }
function tradeRow(c, on, act, worn) {
  const d = E.D(c), img = E.artOf(d);
  return `<button class="row trow ${on ? 'on' : ''}" data-act="${act}" data-u="${esc(c.u)}">${img ? `<img class="ti" src="${esc(img)}" alt="">` : `<span class="e">${d.e}</span>`}<span><b>${esc(cn(c.d))}</b>${worn ? `<small> · ${t('tWorn')}</small>` : ''}</span>${d.bonus ? `<span class="g">+${d.bonus}</span>` : ''}<span class="tchk">${on ? '✓' : ''}</span></button>`;
}
function tradeHTML(sh) {
  const v = viewerIdx(), o = sh.i, me = G.players[v], gearMe = new Set(E.gear(me).map(c => c.u));
  const give = E.tradeGive(G, v), get = E.tradeGet(G, o), n = sh.give.length + sh.get.length;
  return `<div class="ov"><div class="box"><h2>${t('tradeT', esc(pn(o)))}</h2>
<div class="tcols"><div><h3>${t('tGive')}</h3><div class="sheet">${give.length ? give.map(c => tradeRow(c, sh.give.includes(c.u), 'tGiveT', gearMe.has(c.u))).join('') : `<p class="xhelp">${t('tGiveNone')}</p>`}</div></div>
<div><h3>${t('tGet', esc(pn(o)))}</h3><div class="sheet">${get.length ? get.map(c => tradeRow(c, sh.get.includes(c.u), 'tGetT', true)).join('') : `<p class="xhelp">${t('tGetNone', esc(pn(o)))}</p>`}</div></div></div>
<div class="acts"><button class="btn green" data-act="tradeSend" ${n ? '' : 'disabled'}>${t('tSend')}</button><button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
}
function offerHTML() {
  const o = G.offer, loc = humans();
  const find = u => [...G.players[o.from].hand, ...E.gear(G.players[o.from]), ...E.gear(G.players[o.to])].find(c => c.u === u);
  const list = us => us.map(find).filter(Boolean);
  const show = cs => cs.length ? `<div class="tcards">${cs.map(c => `<div class="rx">${cardMini(c, { w: 'show' })}</div>`).join('')}</div>` : `<p class="xhelp">${t('tNothing')}</p>`;
  if (loc.includes(o.to)) {
    return `<div class="ov"><div class="box toffer"><h2>${t('tOfferT', esc(pn(o.from)))}</h2>
<div class="tcols"><div><h3>${t('tYouGet')}</h3>${show(list(o.give))}</div><div><h3>${t('tYouGive')}</h3>${show(list(o.get))}</div></div>
<div class="acts"><button class="btn green" data-act="tradeYes">${t('tAccept')}</button><button class="btn red" data-act="tradeNo">${t('tDecline')}</button></div></div></div>`;
  }
  if (loc.includes(o.from)) {
    return `<div class="ov"><div class="box" style="text-align:center"><h2>${t('tWaitT')}</h2><div class="netspin"></div><p>${esc(t('tWait', pn(o.to)))}</p><div class="acts"><button class="btn ghost" data-act="tradeCancel">${t('tCancel')}</button></div></div></div>`;
  }
  return '';
}
function matHTML(i) {
  const p = G.players[i], av = avOf(i);
  return `<div class="ov" data-act="closeS"><div class="box" data-stop><div class="who" style="margin-bottom:10px"><span class="av ${AVIMG[av] ? 'img' : ''}">${avHTML(av)}</span><h2 style="margin:0">${esc(p.name)}</h2></div>
<p><b>${t('lv', p.level)}</b> · ${t('str', E.strength(p))} · ${t('cards', p.hand.length)}${E.hval(p) ? ` · 😵‍💫 −${E.hval(p)}` : ''}</p>
<div class="matslots">${slotsHTML(i)}</div><div class="acts">${tradeOK(i) ? `<button class="btn green" data-act="tradeOpen" data-i="${i}">${t('tradeB')}</button>` : ''}<button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
}
function findCard(u, w, o) {
  if (w === 'hand') return G.players[o].hand.find(c => c.u === u);
  if (w === 'eq') { const p = G.players[o]; return [...E.gear(p), p.cls].filter(Boolean).find(c => c.u === u); }
  if (w === 'm') return G.combat && G.combat.ms.map(m => m.c).find(c => c.u === u);
  if (w === 'show') return { u, d: u };
  return null;
}
const isAI = i => G && G.players[i].ai;
const humans = () => G.players.map((p, i) => (p.ai || (G.online && G.devs && G.devs[i] !== myDev())) ? -1 : i).filter(i => i >= 0);
const hiding = () => G.online ? false : G.hide != null ? G.hide : G.mode === 'duo';
function viewerIdx() { const h = humans(); if (h.length === 1) return h[0]; if (!h.length) return 0; return h.includes(UI.viewer) ? UI.viewer : h[0]; }

// ---------- Power coach ----------
// The first time a hero gets a class, a card explains its power. Buttons for new powers glow until the hero tries them.
// Remembered per player name on this device (thbl.tips).
const COACH = {
  knight: ['You win ties!', "If your power is the same as the monster's, you still win."],
  wizard: ['Magic!', 'In a fight, tap a card in your hand and pick "Magic". Each card you throw away gives +2 (up to 3 cards).'],
  rogue: ['Super quick feet!', 'When you run away, you escape on 3, 4, 5 or 6 instead of only 5 or 6.'],
  bard: ['Extra loot!', 'You get 1 extra treasure every time you win a fight.'],
  hunter: ['+3 against Spooky monsters!', 'It works by itself. Ghosts and other spooky monsters are easier for you.'],
  barbarian: ['+2 when you fight alone!', 'It works by itself, so think twice before asking for help.'],
  berserker: ['+3 in every fight!', 'But you always fight alone: you can never ask for help.'],
  shieldmaiden: ['Your shield protects you!', "The first time a monster catches you each turn, its bad stuff does nothing."],
  runecaster: ['You can see the future!', 'At the start of your turn you see the next door. Don\'t like it? Tap "Send it away".'],
  musketeer: ['All for one! +4 with a friend.', 'You get +4 in any fight where someone helps, even when you are the helper.'],
  chef: ['Yummy power!', 'Food cards give you +3 extra in a fight.'],
  mime: ['The invisible wall!', 'The first card each turn that makes your monster stronger gets blocked. It works by itself.'],
  charmer: ['Make a monster your friend!', 'In your fight, tap a monster in your hand and pick "Charm it". It fights on your side. Once per turn.'],
  mummymaker: ['Wrap them up!', 'When you beat a monster, it can become your Mummy Pet: +3 in every fight. It works by itself.'],
  sphinx: ['Ask a riddle!', 'In your fight, tap "Ask a riddle" and roll. 5 or 6 and the monster runs away: you keep its treasure, but no level. Once per fight.'],
  pharaoh: ['Nobody can say no to you!', 'In your fight, tap "Command help". Whoever you pick must help, and gets 2 treasures. (Not in the fight that would win you the game.)']
};
const tipKey = i => (G.players[i].name || '').trim().toLowerCase() || 'seat' + i;
function tipSeen(i, k) { const s = store.get('thbl.tips') || {}; return (s[tipKey(i)] || []).includes(k); }
function tipMark(i, k) { const s = store.get('thbl.tips') || {}, key = tipKey(i), a = s[key] || (s[key] = []); if (!a.includes(k)) { a.push(k); store.set('thbl.tips', s); } }
const nudge = (v, k) => !tipSeen(v, 'try:' + k);
function coachCls(v) {
  if (v == null || !G.players[v] || isAI(v) || !humans().includes(v)) return null;
  const p = G.players[v], id = p.cls && E.DEF[p.cls.d] && E.DEF[p.cls.d].cls;
  return id && COACH[id] && !tipSeen(v, 'cls:' + id) ? id : null;
}
function coachHTML(v, id) {
  const p = G.players[v], [what, how] = COACH[id], nm = cn(p.cls.d), a = /^[aeiou]/i.test(nm) ? 'an' : 'a';
  const who = humans().length > 1 ? `${pn(v)}, you're` : "You're";
  return `<div class="ov coach"><div class="box coachbox"><div class="ctag">✨ New power! ✨</div><div class="ccard">${cardMini(p.cls, { w: 'show', big: 1 })}</div><h2>${esc(`${who} ${a} ${nm}!`)}</h2><p class="cwhat">${esc(what)}</p><p class="chow">💡 ${esc(how)}</p><div class="acts"><button class="btn" data-act="coachOk" data-v="${v}" data-k="${id}">Got it!</button></div></div></div>`;
}
// ---------- Table ----------
function tableHTML(v) {
  const a = E.actor(G), cb = G.combat, me = a === v && !isAI(a);
  const lines = G.log.slice(-2);
  const say = `<div class="say ${lines.length && lines[lines.length - 1].n !== UI.lastSay ? 'bump' : ''}">${lines.length > 1 ? `<span class="old">${esc(logText(lines[0]))}</span>` : ''}${esc(lines.length ? logText(lines[lines.length - 1]) : '')}</div>`;
  if (lines.length) UI.lastSay = lines[lines.length - 1].n;
  let mid = '', acts = '', hint = '', tip = '';
  if (cb) {
    const A = G.players[G.cur], ps = E.pStr(G), ms = E.mStr(G), w = E.winning(G);
    mid = `<div class="fightzone">
<div class="side"><span class="av ${AVIMG[avOf(G.cur)] ? 'img' : ''}">${avHTML(avOf(G.cur))}</span><span class="pw">${ps}</span><span class="lb">${esc(A.name)}${cb.helper != null ? ' + ' + esc(pn(cb.helper)) : ''}</span></div>
<span class="vs">VS</span>
<div class="mons">${cb.ms.map(m => cardMini(m.c, { big: 1, lvl: E.mLevel(G, m), mod: m.mod, w: 'm' })).join('')}</div>
${cb.ms.length > 1 ? `<div class="side"><span class="pw">${ms}</span><span class="lb">${t('monsters')}</span></div>` : ''}
</div>`;
    const stageFight = cb.stage === 'act' || cb.stage === 'react' || cb.stage === 'help';
    if (stageFight) mid += `<div class="verdict ${w ? 'w' : 'l'}">${a === G.cur && me ? (w ? t('youWin') : t('youLose')) : (w ? t('heWins', A.name) : t('heLoses', A.name))}</div>`;
    if (!me) acts = `<div class="think">${isAI(a) ? t('think', pn(a)) : t('waitFor', pn(a))}</div>`;
    else if (cb.stage === 'act') {
      const ph = E.CLASSES && G.players[G.cur].cls && E.DEF[G.players[G.cur].cls.d].cls === 'pharaoh', rid = E.canRiddle(G), hand = G.players[v].hand;
      const nR = rid && nudge(v, 'riddle'), nC = ph && E.canAskHelp(G) && nudge(v, 'command');
      const nCh = E.canCharm(G, v) && hand.some(c => E.D(c).kind === 'monster') && nudge(v, 'charm');
      const nW = nudge(v, 'wiz') && hand.some(c => E.combatOptions(G, v, c).includes('wiz'));
      acts = `<button class="btn red" data-act="fight">${t('fightB')}</button>${rid ? `<button class="btn${nR ? ' coachp' : ''}" data-act="riddle">🦁 Ask a riddle</button>` : ''}${E.canAskHelp(G) ? `<button class="btn ghost${nC ? ' coachp' : ''}" data-act="ask">${ph ? '👑 Command help' : t('helpB')}</button>` : ''}`;
      hint = rid ? 'Roll 5 or 6 and the monster runs away (treasure, no level).' : t('actHint');
      tip = nR ? '🦁 Your power! Tap "Ask a riddle". Roll 5 or 6 and the monster runs away.' : nC ? '👑 Your power! Tap "Command help". Whoever you pick has to help you.' : nCh ? '🐍 Your power! Tap a monster in your hand and charm it to fight on your side.' : nW ? '🔮 Your power! Tap a card in your hand and pick "Magic" for +2.' : '';
    }
    else if (cb.stage === 'react') { acts = `<button class="btn green" data-act="pass">${t('passB')}</button>`; hint = t('reactQ', A.name); }
    else if (cb.stage === 'help') { acts = `<button class="btn green" data-act="helpY">${t('yes')}</button><button class="btn ghost" data-act="helpN">${t('no')}</button>`; hint = t('helpQ', A.name); }
    else if (cb.stage === 'flee') { const k = E.fleeNeed(G), m = cn(cb.ms[cb.fi].c.d); mid += `<div class="fleebox">${dieFace(6, 'idle')}${needRow(k, 0)}</div>`; acts = `<button class="btn" data-act="roll">${t('rollB')}</button>`; hint = k > 6 ? t('fleeNo', m) : t('fleeQ', m, k); }
    else if (cb.stage === 'fleeFail') { const m = cb.ms[cb.fi]; acts = `<button class="btn red" data-act="accept">${t('acceptB')}</button>`; hint = t('fleeFail', cb.roll) + ' ' + t('penalty') + ' ' + E.DEF[m.c.d].bad.map(x => E.effText(x, L)).join(' '); }
    if (cb.stage === 'fleeFail' && cb.roll) mid += `<div class="fleebox">${dieFace(cb.roll, 'small ko')}</div>`;
  } else {
    mid = `<div class="piles"><div class="pile door" aria-label="Door deck"><b>${G.door.length}</b></div><div class="pile tr" aria-label="Treasure deck"><b>${G.treasure.length}</b></div></div>`;
    if (G.phase === 'over') acts = `<button class="btn" data-act="again">${t('again')}</button>`;
    else if (!me) acts = `<div class="think">${isAI(a) ? t('think', pn(a)) : t('waitFor', pn(a))}</div>`;
    else if (G.phase === 'start') {
      acts = `<button class="btn" data-act="kick">${t('open')}</button>`; hint = t('startHint');
      // Rune Caster: peek at the next door, and maybe send it to the bottom
      const pk = E.runePeek(G, v);
      if (pk) { mid = mid.slice(0, -6) + `<div class="runebox"><span class="rl">🔮 ${t('runeNext')}</span><div class="rc">${cardMini(pk, { w: 'show' })}</div></div></div>`; if (E.canRune(G, v)) { const n = nudge(v, 'rune'); acts += `<button class="btn ghost${n ? ' coachp' : ''}" data-act="rune">🔮 ${t('runeB')}</button>`; if (n) tip = "🔮 Your power! That's the next door. Don't like it? Tap \"Send it away\"."; } else hint = t('runeUsed'); }
    }
    else if (G.phase === 'afterDoor') { const hasM = G.players[v].hand.some(c => E.D(c).kind === 'monster'); acts = `<button class="btn red" data-act="trouble" ${hasM ? '' : 'disabled'}>${t('trouble')}</button><button class="btn" data-act="loot">${t('lootB')}</button>`; hint = t('afterHint'); }
    else if (G.phase === 'end') { acts = `<button class="btn green" data-act="end">${t('endT')}</button>`; hint = t('endHint'); }
    else if (G.phase === 'discard') { hint = t('discardHint'); }
  }
  return `<section class="table${artTower() ? ' wt' : ''}">${trackHTML()}${say}${mid}<div class="acts">${acts}</div>${tip ? `<div class="hint tip">${esc(tip)}</div>` : hint ? `<div class="hint">${esc(hint)}</div>` : ''}</section>`;
}

// ---------- Overlays ----------
function overlayHTML() {
  if (UI.screen === 'online') return onlineHTML();
  if (UI.netMsg) return `<div class="ov"><div class="box" style="text-align:center"><h2>📶</h2><p><b>${esc(UI.netMsg)}</b></p><div class="acts"><button class="btn" data-act="netOk">${t('ok')}</button></div></div></div>`;
  if (G && G.online && NET.role && NET.status === 'lost' && UI.screen === 'game') {
    const other = netOther();
    return `<div class="ov"><div class="box" style="text-align:center"><h2>${NET.resumed ? t('netResumeT') : t('netLostT')}</h2><div class="netspin"></div><p>${esc(NET.role === 'guest' ? t('netLostG', other) : t('netLostH', other))}</p>${NET.role === 'host' && NET.code ? `<div class="netcode"><small>${t('netCodeT')}</small><div class="codeboxes">${NET.code.split('').map(ch => `<b>${ch}</b>`).join('')}</div><p class="xhelp">${t('netCodeHelp')}</p></div>` : ''}${NET.err ? `<p class="warnx netwarn">${esc(NET.err)}</p>` : ''}<p class="xhelp">${t('netHint')}</p><div class="acts"><button class="btn ghost" data-act="netLeaveGo">${t('netLeave')}</button></div></div></div>`;
  }
  if (UI.screen === 'hall') return hallHTML();
  if (UI.screen === 'album') return albumHTML();
  if (UI.screen === 'rules') return rulesHTML();
  if (UI.screen === 'title') { const nw = newsIds(); if (nw.length) return newsHTML(nw); return titleHTML(); }
  if (UI.screen === 'setup' || !G) return setupHTML();
  if (UI.sheet && UI.sheet.type === 'pause') return pauseHTML();
  if (G && G.offer && UI.screen === 'game' && !UI.lvl && !UI.dice && !(UI.sheet && UI.sheet.type === 'pause')) { const h = offerHTML(); if (h) return h; }
  if (UI.sheet && UI.sheet.type === 'trade') return tradeHTML(UI.sheet);
  if (UI.sheet && UI.sheet.type === 'confirmLeave') {
    return `<div class="ov"><div class="box" style="text-align:center"><h2>${t('netLeaveQ')}</h2><p>${t('netLeaveW')}</p><div class="acts"><button class="btn red" data-act="netLeaveGo">${t('netLeaveYes')}</button><button class="btn green" data-act="pause">${t('keepB')}</button></div></div></div>`;
  }
  if (UI.sheet && UI.sheet.type === 'confirmNew') {
    return `<div class="ov"><div class="box" style="text-align:center"><h2>${t('newQ')}</h2><p>${t('newWarn')}</p><div class="acts"><button class="btn red" data-act="newGo">${t('newYes')}</button><button class="btn green" data-act="pause">${t('keepB')}</button></div></div></div>`;
  }
  if (UI.sheet && UI.sheet.type === 'sets') {
    return `<div class="ov" data-act="closeS"><div class="box" data-stop><h2>${t('setsT')}</h2>${expSummary(G.sets || Object.keys(E.EXP))}${(G.sets || Object.keys(E.EXP)).filter(k => E.EXP[k]).map(k => { const x = E.EXP[k]; return `<div class="xrow on static"><span class="xchk">✓</span><span class="e">${x.icon}</span><span class="xt"><b>${esc(x.name[L] || x.name.en)}</b><small>${esc(x.description[L] || x.description.en)}</small></span><span class="xpill"><small>${x.door + x.treasure} ${t('cardsW')}</small></span></div>`; }).join('')}<p class="xhelp">${t('setsNew')}</p><div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (UI.sheet && UI.sheet.type === 'log') {
    return `<div class="ov" data-act="closeS"><div class="box" data-stop><h2>${t('logT')}</h2>${G.log.slice().reverse().map(e => `<div class="logl">${esc(logText(e))}</div>`).join('')}<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (G.reveal && G.reveal.n !== UI.revealSeen) {
    return `<div class="ov" data-act="revealOk"><div class="sheet" style="justify-items:center"><div class="say">${esc(t('reveal', pn(G.cur)))}</div>${cardFlip({ u: 'r', d: G.reveal.c })}<div class="acts"><button class="btn" data-act="revealOk">${t('ok')}</button></div></div></div>`;
  }
  if (UI.dice) return diceHTML();
  if (UI.lvl) return lvlHTML();
  if (G.phase === 'over') {
    return `<div class="ov"><div class="box" style="text-align:center"><img class="trophy" src="art/ui/trophy.webp" alt="🏆"><h2>${esc(t('winT', pn(G.winner)))}</h2><p>${t('winS')}</p><div class="bigav">${avHTML(avOf(G.winner))}</div><div class="acts">${G.online && NET.role === 'guest' ? `<p class="xhelp" style="flex-basis:100%;text-align:center">${esc(t('netAgainWait', netOther()))}</p><button class="btn ghost" data-act="netLeaveGo">${t('netLeave')}</button>` : `<button class="btn" data-act="again">${t('again')}</button><button class="btn ghost" data-act="${G.online ? 'netLobbyGo' : 'change'}">${G.online ? t('netLobby') : t('changeB')}</button>`}<button class="btn ghost" data-act="logS">${t('logB')}</button></div></div></div>`;
  }
  if (UI.handoff != null) {
    const a = UI.handoff, cb = G.combat;
    const why = cb && cb.stage === 'react' ? t('hoReact', pn(G.cur)) : cb && cb.stage === 'help' ? t('hoHelp', pn(G.cur)) : t('hoTurn');
    return `<div class="ov solid"><div class="box" style="text-align:center"><div class="bigav">${avHTML(avOf(a))}</div><h2>${esc(t('hoGo', pn(a)))}</h2><p>${esc(why)}</p><p style="opacity:.7;font-size:14px">${t('hideHint')}</p><div class="acts"><button class="btn" data-act="handoff">${t('hoBtn')}</button></div></div></div>`;
  }
  if (!UI.sheet && G.phase !== 'over') { const v = viewerIdx(), id = coachCls(v); if (id) return coachHTML(v, id); }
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
  if (sh.type === 'target') return targetHTML(sh);
  if (sh.type === 'mat') return matHTML(sh.i);
  if (sh.type === 'pick') {
    const v = viewerIdx(), ms = G.players[v].hand.filter(c => E.D(c).kind === 'monster');
    return `<div class="ov"><div class="box"><h2>${t('pickM')}</h2><div class="sheet">${ms.map(c => `<button class="row" data-act="pickGo" data-u="${esc(c.u)}"><span class="e">${E.D(c).e}</span>${esc(cn(c.d))}<span class="g">${t('lv', E.D(c).lvl)}</span></button>`).join('') || t('none')}</div><div class="acts"><button class="btn ghost" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  if (sh.type === 'log') {
    return `<div class="ov" data-act="closeS"><div class="box" data-stop><h2>${t('logT')}</h2>${G.log.slice().reverse().map(e => `<div class="logl">${esc(logText(e))}</div>`).join('')}<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
  }
  return '';
}
// ---------- Two devices on the same Wi-Fi ----------
// One device hosts and runs the game (and any computer player); the other joins with a 4-letter room code.
// Only the device whose player is acting can change the game; it then sends the whole game to the other device.
// The free PeerJS matchmaking server only introduces the two devices: moves then go directly between them.
const NET = { role: null, step: 'choose', code: '', codeDraft: '', status: '', err: '', peer: null, conn: null, rev: 0, guest: null, host: null, ping: null, lastSeen: 0 };
const ROOM_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const roomId = c => 'tinyheroes-room-' + c;
function myDev() { return NET.role === 'guest' ? 'g' : 'h'; }
function myName() { fixSeats(); return S.seats[0].name.trim() || (NET.role === 'guest' ? 'Player 2' : 'Player 1'); }
function guestAv() { fixSeats(); const h = S.seats[0].av, g = NET.guest ? NET.guest.av : '🦊'; return g !== h ? g : AVS.find(a => a !== h); }
function netOK() { return /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname); }
function netOther() { return NET.role === 'guest' ? (NET.host && NET.host.name) || 'Player 1' : (NET.guest && NET.guest.name) || 'Player 2'; }
function loadPeer() {
  if (window.Peer) return Promise.resolve();
  return new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'js/vendor/peerjs.min.js' + (window.TH_VERSION ? '?v=' + window.TH_VERSION : ''); sc.onload = ok; sc.onerror = () => no(new Error('peerjs')); document.head.appendChild(sc); });
}
function peerOpts() {
  const o = { debug: 1 };
  // test hook: ?peer=localhost:9000 uses a local matchmaking server
  const m = /[?&]peer=([a-z0-9.]+):(\d+)/i.exec(location.search);
  if (m && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) Object.assign(o, { host: m[1], port: +m[2], path: '/', secure: false });
  return o;
}
// redraw without losing what is being typed (name, room code) or where the cursor is
function netRender() {
  const a = document.activeElement, id = a && a.id, pos = a && a.selectionStart;
  grabNames(); render();
  if (id) { const b = document.getElementById(id); if (b && b.focus) { b.focus(); try { b.setSelectionRange(pos, pos); } catch (e) {} } }
}
function netReset() {
  clearInterval(NET.ping);
  try { NET.conn && NET.conn.close(); } catch (e) {}
  try { NET.peer && NET.peer.destroy(); } catch (e) {}
  Object.assign(NET, { role: null, step: 'choose', code: '', status: '', err: '', peer: null, conn: null, rev: 0, guest: null, host: null, ping: null, rejoin: false });
}
function netErr(e) {
  console.warn('net', e && (e.type || e.message || e));
  if (NET.status === 'connected' && G && G.online) { netLost(); return; }
  NET.status = ''; NET.err = t('netErr'); netRender();
}
function watchPeer(peer) {
  peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed) setTimeout(() => { try { if (NET.peer === peer && peer.disconnected && !peer.destroyed) peer.reconnect(); } catch (x) {} }, 2000); });
}
function newCode() { return Array.from({ length: 4 }, () => ROOM_ABC[Math.floor(Math.random() * ROOM_ABC.length)]).join(''); }
function netHost() { netReset(); NET.role = 'host'; NET.step = 'host'; NET.status = 'opening'; render(); netOpenHost(null); }
// open the room; a resumed game tries its old code for a while (the old link can take a few seconds to clear)
function netOpenHost(pref) {
  loadPeer().then(() => {
    const open = tries => {
      NET.code = pref && tries < 5 ? pref : newCode();
      const peer = new Peer(roomId(NET.code), peerOpts()); NET.peer = peer; watchPeer(peer);
      peer.on('open', () => { if (NET.peer !== peer) return; if (!(G && G.online)) NET.status = 'waiting'; save(); netRender(); });
      peer.on('connection', c => { if (NET.peer === peer) netAttach(c); });
      peer.on('error', e => {
        if (NET.peer !== peer) return;
        if (e.type === 'unavailable-id' && tries < 8) { peer.destroy(); setTimeout(() => { if (NET.peer === peer) open(tries + 1); }, pref && tries < 4 ? 2500 : 0); }
        else if (e.type !== 'peer-unavailable') netErr(e);
      });
    };
    open(0);
  }).catch(netErr);
}
function netResume() {
  const sv = store.get('thbl.online'); if (!sv || !sv.G) return;
  netReset(); G = sv.G;
  Object.assign(NET, { role: 'host', step: 'host', guest: sv.guest || null, rev: G.rev || 0, status: 'lost', resumed: true });
  UI.screen = 'game'; UI.sheet = null; UI.handoff = null; UI.lvl = null; UI.dice = null; UI.popQ = []; UI.popBusy = false; UI.trackLv = null; UI.shownLv = null; UI.viewer = 0;
  uiCarryOn(); render(); netOpenHost(sv.code);
}
function netRejoin() {
  const sv = store.get('thbl.join'); if (!sv || !sv.code) return;
  UI.screen = 'online'; netJoin(sv.code); NET.host = sv.host || null; NET.rejoin = true; netRender();
}
function netJoin(code) {
  code = (code || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (code.length !== 4) { NET.err = t('netBadCode'); netRender(); return; }
  netReset(); Object.assign(NET, { role: 'guest', step: 'join', code, codeDraft: code, status: 'connecting' }); netRender();
  loadPeer().then(() => {
    const peer = new Peer(peerOpts()); NET.peer = peer; watchPeer(peer);
    peer.on('open', () => { if (NET.peer === peer) netConnect(); });
    peer.on('error', e => {
      if (NET.peer !== peer) return;
      if (e.type === 'peer-unavailable') { if (G && G.online) { setTimeout(netRetry, 3000); return; } NET.status = ''; NET.err = NET.rejoin ? t('netNoRoomRe', netOther()) : t('netNoRoom'); netRender(); }
      else netErr(e);
    });
  }).catch(netErr);
}
function netConnect() { if (NET.peer && !NET.peer.destroyed) netAttach(NET.peer.connect(roomId(NET.code), { reliable: true, serialization: 'json' })); }
function netRetry() {
  if (NET.role !== 'guest' || NET.status !== 'lost' || !NET.peer) return;
  try { if (NET.peer.disconnected) NET.peer.reconnect(); else netConnect(); } catch (e) {}
  clearTimeout(NET.retryT); NET.retryT = setTimeout(netRetry, 4000);
}
function netAttach(c) {
  // one partner at a time: a returning player replaces the old link
  if (NET.conn && NET.conn !== c) { try { NET.conn.close(); } catch (e) {} }
  NET.conn = c;
  c.on('open', () => {
    if (NET.conn !== c) return;
    NET.lastSeen = Date.now(); NET.status = 'connected'; NET.err = ''; NET.resumed = false; clearTimeout(NET.retryT);
    clearInterval(NET.ping); NET.ping = setInterval(netTick, 2500);
    if (NET.role === 'guest') netSendRaw({ t: 'hello', name: myName(), av: S.seats[0].av, rev: NET.rev });
    netRender();
  });
  c.on('data', m => { if (NET.conn === c) netRecv(m); });
  c.on('close', () => { if (NET.conn === c) netLost(); });
  c.on('error', () => { if (NET.conn === c) netLost(); });
}
function netSendRaw(m) { try { if (NET.conn && NET.conn.open) NET.conn.send(m); } catch (e) { console.warn('net send', e); } }
function netTick() {
  netSendRaw({ t: 'ping' });
  if (NET.status === 'connected' && Date.now() - NET.lastSeen > 10000) netLost();
}
function netLost() {
  if (!NET.role || NET.status === 'lost' || NET.status === 'left') return;
  if (!(G && G.online)) { // still in the lobby
    if (NET.role === 'host') { NET.guest = null; NET.status = 'waiting'; } else { NET.status = ''; NET.err = t('netErr'); }
    netRender(); return;
  }
  NET.status = 'lost'; netRender();
  if (NET.role === 'guest') { clearTimeout(NET.retryT); NET.retryT = setTimeout(netRetry, 1500); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && NET.role === 'guest' && NET.status === 'lost') netRetry(); });
function netSendState() {
  if (!G || !G.online) return;
  const base = NET.rev; G.rev = base + 1; NET.rev = G.rev;
  netSendRaw({ t: 'state', base, G });
}
function netRecv(m) {
  if (!m || typeof m !== 'object') return;
  NET.lastSeen = Date.now();
  if (m.t === 'ping') return;
  if (m.t === 'hello' && NET.role === 'host') {
    NET.guest = { name: String(m.name || 'Player 2').slice(0, 14), av: AVIMG[m.av] ? m.av : '🦊' };
    if (G && G.online) { if (G.players[1]) G.players[1].name = NET.guest.name; netSendRaw({ t: 'host', host: { name: myName(), av: S.seats[0].av } }); netSendRaw({ t: 'state', base: -1, G, force: 1 }); netRender(); }
    else { netSendRaw({ t: 'host', host: { name: myName(), av: S.seats[0].av } }); netRender(); }
    return;
  }
  if (m.t === 'host' && NET.role === 'guest') { NET.host = m.host; netRender(); return; }
  if (m.t === 'lobby' && NET.role === 'guest') { // the host went back to the settings
    store.del('thbl.join');
    G = null; UI.sheet = null; UI.lvl = null; UI.dice = null; UI.screen = 'online'; NET.step = 'join'; NET.rev = 0; netRender(); return;
  }
  if (m.t === 'bye') {
    store.del('thbl.online'); store.del('thbl.join');
    const who = netOther(); NET.status = 'left'; clearInterval(NET.ping);
    if (G && G.online) { UI.netMsg = t('netLeft', who); render(); }
    else { netReset(); NET.step = 'choose'; NET.err = t('netLeft', who); netRender(); }
    return;
  }
  if (m.t === 'state' && m.G) {
    if (NET.role === 'host' && m.base !== NET.rev) { netSendRaw({ t: 'state', base: -1, G, force: 1 }); return; } // out of date: resend ours
    const first = !G || !G.online || G.gid !== m.G.gid;
    G = m.G; NET.rev = G.rev || 0;
    applyRemote(first);
  }
}
function uiCarryOn() { UI.revealSeen = G.reveal ? G.reveal.n : null; UI.diceSeen = G.seq; UI.lvlSeen = G.seq; UI.sfxSeen = G.seq; UI.fxSeen = G.seq; UI.handSeen = Object.fromEntries(G.players.map((p, i) => [i, new Set([...p.hand, ...E.gear(p), p.cls].filter(Boolean).map(c => c.u))])); }
// show a game that arrived from the other device: same effects as a local move, without sending it back
function applyRemote(first) {
  if (first) {
    const fresh = (G.rev || 0) <= 2;
    UI.screen = 'game'; UI.sheet = null; UI.handoff = null; UI.lvl = null; UI.dice = null; UI.popQ = []; UI.popBusy = false; UI.trackLv = null; UI.shownLv = null;
    if (fresh) { UI.revealSeen = null; UI.diceSeen = 0; UI.lvlSeen = 0; UI.sfxSeen = 0; UI.handSeen = Object.fromEntries(G.players.map((p, i) => [i, new Set()])); }
    else uiCarryOn();
    UI.viewer = humans()[0] || 0;
  }
  save();
  UI.remote = true;
  try { checkDice(); checkLvl(); checkLogSfx(); render(); } finally { UI.remote = false; }
  scheduleAI();
}
function netStartGame() {
  if (NET.role !== 'host' || NET.status !== 'connected' || !NET.guest) return;
  fixSeats();
  const hav = S.seats[0].av, gav = guestAv();
  const withAI = !!S.netAI, names = [myName(), NET.guest.name].concat(withAI ? [t('ai')] : []);
  const avs = [hav, gav].concat(withAI ? [AVS.find(a => a !== hav && a !== gav)] : []);
  G = E.newGame({ names, sets: activeSets(), ai: names.map((_, i) => i === 2), target: S.target, diff: S.diff, mode: 'duo', first: Math.floor(Math.random() * names.length) });
  G.av = avs; G.hide = false; G.online = true; G.devs = names.map((_, i) => i === 1 ? 'g' : 'h'); G.gid = Math.random().toString(36).slice(2);
  NET.rev = 0; S.played = true;
  UI.revealSeen = null; UI.diceSeen = 0; UI.dice = null; UI.lvlSeen = 0; UI.lvl = null; UI.shownLv = null; UI.sfxSeen = 0; UI.handSeen = Object.fromEntries(G.players.map((p, i) => [i, new Set()])); UI.trackLv = null; UI.popQ = []; UI.popBusy = false;
  UI.screen = 'game'; UI.sheet = null; UI.handoff = null; UI.viewer = 0;
  after();
}
function netToLobby() {
  if (NET.role !== 'host') return;
  clearTimeout(UI.aiT); netSendRaw({ t: 'lobby' }); store.del('thbl.online');
  G = null; UI.sheet = null; UI.lvl = null; UI.dice = null; UI.screen = 'online'; NET.step = 'host'; NET.rev = 0; render();
}
function netLeave() {
  netSendRaw({ t: 'bye' }); store.del('thbl.online'); store.del('thbl.join');
  clearTimeout(UI.aiT);
  setTimeout(netReset, 300);
  if (G && G.online) G = null;
  UI.sheet = null; UI.netMsg = null; UI.lvl = null; UI.dice = null; UI.screen = 'title'; render();
}
function onlineHTML() {
  fixSeats();
  const you = `<div class="field"><label>${t('netYou')}</label><div class="seat"><button class="av ${AVIMG[S.seats[0].av] ? 'img' : ''}" data-act="av" data-i="0" aria-label="avatar">${avHTML(S.seats[0].av)}</button><input id="nm0" maxlength="14" value="${esc(S.seats[0].name)}" placeholder="${NET.step === 'join' ? 'Player 2' : 'Player 1'}"></div><span style="font-size:13px;opacity:.7">${t('tapAv')}</span></div>`;
  const err = NET.err ? `<p class="warnx netwarn">${esc(NET.err)}</p>` : '';
  let body = '';
  if (NET.step === 'host') {
    const st = NET.status, g = NET.guest && st === 'connected';
    const seg = (k, opts) => `<div class="seg">${opts.map(([val, lbl]) => `<button class="${S[k] === val ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${val}">${lbl}</button>`).join('')}</div>`;
    body = `<div class="netcode"><small>${t('netCodeT')}</small>${st === 'opening' || !NET.code ? `<div class="netspin"></div><p>${t('netOpening')}</p>` : `<div class="codeboxes">${NET.code.split('').map(ch => `<b>${ch}</b>`).join('')}</div>`}</div>
${g ? `<div class="netok"><span class="av img">${avHTML(guestAv())}</span><b>✅ ${esc(t('netJoined', NET.guest.name))}</b></div>` : st === 'waiting' ? `<div class="netwait"><div class="netspin"></div><p>${t('netWaiting')}</p></div>` : ''}
${err}${you}
<div class="field"><label>${t('expT')}</label>${expSummary(activeSets())}${Object.values(E.EXP).map(x => { const on = activeSets().includes(x.id); return `<button class="xrow ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="setX" data-v="${esc(x.id)}"><span class="xchk">${on ? '✓' : ''}</span><span class="e">${x.icon}</span><span class="xt"><b>${esc(x.name[L] || x.name.en)}</b><small>${esc(x.description[L] || x.description.en)}</small></span><span class="xpill"><b>${on ? t('xOn') : t('xOff')}</b><small>${x.door + x.treasure} ${t('cardsW')}</small></span></button>`; }).join('')}${soonRows()}</div>
<div class="field"><label>${t('length')}</label>${seg('target', [[7, t('short')], [10, t('normal')]])}</div>
<div class="field"><label>${t('netAIT')}</label><div class="seg"><button class="${S.netAI ? '' : 'on'}" data-act="netAI" data-v="0">${t('off')}</button><button class="${S.netAI ? 'on' : ''}" data-act="netAI" data-v="1">🤖 ${t('ai')}</button></div></div>
${S.netAI ? `<div class="field"><label>${t('speedT')}</label>${seg('speed', [['relaxed', t('spRelaxed')], ['normal', t('spNormal')], ['fast', t('spFast')]])}</div><div class="field"><label>${t('diffT')}</label>${seg('diff', [['easy', t('easy')], ['normal', t('hard')]])}</div>` : ''}
<div class="acts"><button class="btn" data-act="netStart" ${g && monsterCount() >= 10 ? '' : 'disabled'}>${t('netStart')}</button><button class="btn ghost" data-act="netBack">${t('netCancel')}</button></div>`;
  } else if (NET.step === 'join') {
    const st = NET.status;
    body = `${st === 'connected' ? `<div class="netok"><span class="av img">${avHTML(NET.host ? NET.host.av : '🦁')}</span><b>✅ ${esc(t('netWaitHost', netOther()))}</b></div><div class="netspin"></div>` : `
<div class="field"><label>${t('netCodeIn')}</label><input id="netCode" class="codein" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(NET.codeDraft || '')}" placeholder="ABCD"></div>
${st === 'connecting' ? `<div class="netwait"><div class="netspin"></div><p>${t('netConnecting')}</p></div>` : ''}`}
${err}${st === 'connected' ? '' : you}
<div class="acts">${st === 'connected' || st === 'connecting' ? '' : `<button class="btn" data-act="netJoinGo">${t('netJoinGo')}</button>`}<button class="btn ghost" data-act="netBack">${t('netCancel')}</button></div>`;
  } else {
    body = `<p>${t('netIntro')}</p>${err}
<div class="netpick"><button data-act="netHost"><span>🏠</span><b>${t('netHostB')}</b><small>${t('netHostS')}</small></button><button data-act="netJoinStep"><span>🔑</span><b>${t('netJoinB')}</b><small>${t('netJoinS')}</small></button></div>
<p class="xhelp">${t('netHint')}</p>
<div class="acts"><button class="btn ghost" data-act="netBack">${t('back')}</button></div>`;
  }
  return `<div class="ov menu"><div class="box"><h2>${t('netT')}</h2>${body}</div></div>`;
}

// ---------- Pause menu ----------
function pauseHTML() {
  const ai = G.players.some(p => p.ai);
  const seg = (k, opts) => `<div class="seg">${opts.map(([val, lbl]) => `<button class="${S[k] === val ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${val}">${lbl}</button>`).join('')}</div>`;
  const ids = (G.sets || Object.keys(E.EXP)).filter(k => E.EXP[k]);
  return `<div class="ov pause"><div class="box"><h2>${t('pauseT')}</h2>
<div class="pplayers">${G.players.map((p, i) => `<span class="pp ${i === G.cur ? 'cur' : ''}"><span class="av ${AVIMG[avOf(i)] ? 'img' : ''}">${avHTML(avOf(i))}</span><b>${esc(p.name)}</b><span class="lv">${t('lv', p.level)}</span></span>`).join('')}</div>
<button class="btn huge pres" data-act="closeS">${t('resumeB')}</button>
<div class="pgrid">
<button class="pbtn" data-act="rules"><span>📜</span>${t('rulesT')}</button>
<button class="pbtn" data-act="album"><span>📖</span>${t('albB')}</button>
<button class="pbtn" data-act="hall"><span>🏆</span>${t('hallB')}</button>
<button class="pbtn" data-act="sets"><span>${ids.map(k => E.EXP[k].icon).join('')}</span>${t('setsShort')}</button>
</div>
<div class="field"><label>${t('soundT')}</label><div class="seg"><button class="${S.sound ? 'on' : ''}" data-act="${S.sound ? 'noop' : 'snd'}">🔊 ${t('onW')}</button><button class="${S.sound ? '' : 'on'}" data-act="${S.sound ? 'snd' : 'noop'}">🔇 ${t('off')}</button></div></div>
${ai ? `<div class="field"><label>${t('speedT')}</label>${seg('speed', [['relaxed', t('spRelaxed')], ['normal', t('spNormal')], ['fast', t('spFast')]])}</div>` : ''}
${G.online ? `<div class="pquit">${NET.role === 'host' ? `<button class="btn ghost" data-act="netLobbyGo">${t('netLobby')}</button>` : ''}<button class="btn ghost red-t" data-act="netLeaveAsk">${t('netLeave')}</button></div>` : `<div class="pquit"><button class="btn ghost" data-act="quit">${t('quitB')}</button><button class="btn ghost red-t" data-act="newAsk">${t('newB')}</button></div>
<p class="xhelp">${t('quitHint')}</p>`}</div></div>`;
}

// ---------- Hall of Heroes ----------
// Saved on this device: games, wins, monsters beaten and the biggest monster beaten, per player name.
const HALL = store.get('thbl.heroes') || {};
function hallKey(i) { const p = G.players[i]; return (p.ai ? 'ai:' : 'p:') + (p.name || '').trim().toLowerCase(); }
function hallRow(i) {
  const k = hallKey(i), p = G.players[i];
  const r = HALL[k] || (HALL[k] = { name: p.name, ai: !!p.ai, av: avOf(i), played: 0, wins: 0, beaten: 0, best: null });
  r.name = p.name; r.av = avOf(i); return r;
}
function hallBeat(i, ids) {
  const r = hallRow(i);
  ids.forEach(id => { const d = E.DEF[id]; if (!d) return; r.beaten++; if (!r.best || d.lvl > r.best.lvl) r.best = { id, lvl: d.lvl }; });
  store.set('thbl.heroes', HALL);
}
function hallGameOver() {
  if (!G || G.phase !== 'over' || G.hallDone) return;
  const done = store.get('thbl.hallDone') || [];
  if (G.gid && done.includes(G.gid)) return;
  if (G.gid) store.set('thbl.hallDone', done.concat(G.gid).slice(-30)); else G.hallDone = true;
  G.players.forEach((p, i) => { const r = hallRow(i); r.played++; if (i === G.winner) r.wins++; r.last = Date.now(); });
  store.set('thbl.heroes', HALL); save();
}
function hallHTML() {
  const rows = Object.values(HALL).filter(r => r.played || r.beaten).sort((a, b) => b.wins - a.wins || b.beaten - a.beaten || (b.best ? b.best.lvl : 0) - (a.best ? a.best.lvl : 0));
  const medal = k => ['🥇', '🥈', '🥉'][k] || `<span class="hn">${k + 1}</span>`;
  return `<div class="ov hall"><div class="box"><h2>${t('hallT')}</h2>
${rows.length ? rows.map((r, k) => `<div class="hrow ${k === 0 ? 'top' : ''}"><span class="hm">${medal(k)}</span><span class="av ${AVIMG[r.av] ? 'img' : ''}">${avHTML(r.av)}</span>
<span class="ht"><b>${esc(r.name)}${r.ai ? ' 🤖' : ''}</b><small>🏆 ${t('hallWins', r.wins, r.played)}</small><small>⚔️ ${t('hallBeat', r.beaten)}</small></span>
${r.best && E.DEF[r.best.id] ? `<span class="hbest"><small>${t('hallBest')}</small><span class="hb2">${artOf(E.DEF[r.best.id])}<i>${r.best.lvl}</i></span><small>${esc(cn(r.best.id))}</small></span>` : `<span class="hbest none"><small>${t('hallNone')}</small></span>`}</div>`).join('') : `<p class="albhint">${t('hallEmpty')}</p>`}
<div class="acts"><button class="btn" data-act="hallClose">${t('close')}</button></div></div></div>`;
}

// ---------- Picture rules ----------
function rx(id, note) {
  if (!E.DEF[id]) return '';
  return `<div class="rx"><div class="rxc">${cardMini({ u: 'rx_' + id, d: id }, { w: 'show' })}</div>${note ? `<span>${note}</span>` : ''}</div>`;
}
function rulesHTML() {
  const tab = UI.rTab || 'turn';
  const tabs = [['turn', t('rtTurn')], ['fight', t('rtFight')], ['cards', t('rtCards')], ['class', t('rtClass')]];
  const goal = (G && G.target) || S.target || 10;
  let body = '';
  if (tab === 'turn') body = `
<div class="rgoal"><img src="art/ui/trophy.webp" alt=""><p><b>Goal:</b> be the first hero to reach <b>level ${goal}</b>. The very last level must be won by <b>beating a monster</b>.</p></div>
<ol class="rsteps">
<li><b>Get ready.</b> Put on your gear (1 headgear, 1 armor, 1 footgear, 2 hands, 1 pet), take a class, play bonus cards, or throw a curse at someone.<div class="rxs">${rx('cape', 'Gear makes you stronger')}${rx('cake', 'Bonus: up a level')}</div></li>
<li><b>Open the door.</b> Flip the top Door card. A monster? Fight it! A curse? Ouch, it hits you. Anything else goes in your hand.<div class="rxs"><div class="rx"><div class="rxc"><img class="rback" src="art/ui/back-door.webp" alt=""></div><span>Door deck</span></div>${rx('bunny', 'A monster!')}</div></li>
<li><b>No monster?</b> Fight a monster from your hand ("Look for trouble"), or loot the room: take a secret Door card.</li>
<li><b>End your turn.</b> Keep 5 cards at most and discard the rest.</li></ol>`;
  else if (tab === 'fight') body = `
<p>Add up your <b>level</b> and your <b>gear bonuses</b>. The monster's strength is its <b>level</b>. You must be <b>stronger</b>: on a tie the monster wins (except for the Knight).</p>
<div class="req"><span class="av img">${avHTML('🦁')}</span><span class="rq">Level <b>3</b></span><i>+</i>${rx('cape')}<span class="rq">+<b>2</b></span><i>=</i><span class="rq big">5</span><i>vs</i>${rx('pigeon')}<span class="rq big">2</span><span class="rwin">You win! ⭐</span></div>
<ul class="rlist">
<li><b>Everyone can join in.</b> Potions help a hero or a monster, boosters make a monster stronger, and a Surprise Monster can join the fight. Before you win, each other player gets a turn to try.<div class="rxs">${rx('fizzy', 'Potion')}${rx('giant', 'Monster booster')}${rx('wander', 'Surprise Monster')}</div></li>
<li><b>Ask for help</b> once per fight. A helper adds their strength and gets 1 treasure if you win.</li>
<li><b>Win:</b> go up 1 level per monster (2 for a level 10+ monster) and take the treasures shown.</li>
<li><b>Lose:</b> run away! Roll the die: 5 or 6 and you escape. Otherwise the monster's penalty hits you.<div class="rxs"><div class="rx">${dieFace(5, 'small')}<span>5 or 6 = escape</span></div></div></li></ul>`;
  else if (tab === 'cards') body = `<p>There are two decks: <b>Door</b> cards (monsters, curses, surprises) and <b>Treasure</b> cards (gear, potions, bonuses). Tap any card in the game to see what it does.</p>
<div class="rgrid">${rx('bunny', '<b>Monster</b> Beat it to go up a level')}${rx('helmet', '<b>Gear</b> Wear it: its bonus counts in every fight')}${rx('puppy', '<b>Pet</b> One at a time, adds its bonus')}${rx('fizzy', '<b>Potion</b> Use once in a fight')}${rx('cake', '<b>Go up a level</b> Play it any time')}${rx('c_rain', '<b>Curse</b> Throw it at another hero')}${rx('giant', '<b>Booster</b> Makes a monster stronger')}${rx('e_fountain', '<b>Lucky break</b> A nice surprise')}${rx('glove', '<b>Sneaky</b> Steal a card or an item')}${rx('knight', '<b>Class</b> Gives you a special power')}</div>
<p class="xhelp">🤝 <b>Trading:</b> outside fights, tap <b>Trade</b> on another hero to swap items. You can offer items from your hand or that you wear, and ask for items they wear.</p>
<p class="xhelp">👻 <b>Spooky</b> monsters: some gear and the Ghost Hunter are extra strong against them.</p>`;
  else body = `<p>Take a class card to get a special power. You can only have one class at a time.</p>
<div class="rgrid">${rx('knight', '<b>Knight</b> Wins ties')}${rx('wizard', '<b>Wizard</b> In a fight, discard up to 3 cards for +2 each')}${rx('rogue', '<b>Nimble Rogue</b> Runs away on 3 or more')}${rx('bard', '<b>Bard</b> 1 extra treasure when winning')}${rx('hunter', '<b>Ghost Hunter</b> +3 against Spooky monsters')}${rx('barbarian', '<b>Barbarian</b> +2 when fighting without help')}${rx('v_berserker', '<b>Berserker</b> +3 always, but never asks for help')}${rx('v_shieldmaiden', '<b>Shieldmaiden</b> First catch each turn does nothing')}${rx('v_runecaster', '<b>Rune Caster</b> Peeks at the next door, can send it away')}${rx('f_musketeer', '<b>Musketeer</b> +4 when someone helps')}${rx('f_chefclass', '<b>Chef</b> Food cards give +3 extra')}${rx('f_mime', '<b>Mime</b> Blocks the first card that makes your monster stronger')}${rx('e_charmer', '<b>Snake Charmer</b> Plays a monster from hand on their side')}${rx('e_mummymaker', '<b>Mummy Maker</b> Keeps beaten monsters as a +3 Mummy Pet')}${rx('e_sphinxclass', '<b>Sphinx Scholar</b> Riddle: roll 5–6 and the monster runs off')}${rx('e_pharaoh', '<b>Pharaoh</b> Commands help. Nobody can say no')}</div>${E.EXP.vikings ? '\n<p class="xhelp">❄️ <b>Frosty</b> monsters (Vikings set): fire gear like the Torch is extra strong against them.</p>' : ''}`;
  return `<div class="ov rules"><div class="box"><h2>${t('rulesT2')}</h2>
<div class="rtabs">${tabs.map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" data-act="rTab" data-v="${k}">${l}</button>`).join('')}</div>
<div class="rbody">${body}</div>
<div class="acts"><button class="btn" data-act="closeS">${t('close')}</button></div></div></div>`;
}

function grabNames() { const ci = document.getElementById('netCode'); if (ci) NET.codeDraft = ci.value; if (!S.seats) return; for (let i = 0; i < 4; i++) { const e2 = document.getElementById('nm' + i); if (e2) S.seats[i].name = e2.value; } }
function activeSets() { const all = Object.keys(E.EXP); const s = (S.sets || all).filter(x => all.includes(x)); return s.length ? s : all; }
function monsterCount() { return activeSets().reduce((n, k) => n + E.EXP[k].monsters, 0); }
function canContinue() { if (G && G.phase !== 'over') return 'closeSetup'; const sv = store.get('thbl.game'); return sv && sv.G && sv.G.phase !== 'over' ? 'resume' : null; }
// show the Home Screen tip on iPhone/iPad in the browser, on the real site, until it is installed
function installTip() {
  try {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    return ios && !app && /(^|\.)github\.io$/.test(location.hostname);
  } catch (e) { return false; }
}
function quickSummary() {
  fixSeats();
  const seats = S.seats.filter(x => x.type !== 'off');
  return `${seats.map(x => `<span class="qs">${avHTML(x.av)}<b>${esc(x.name.trim() || (x.type === 'ai' ? t('ai') : 'Player'))}</b></span>`).join('<i>vs</i>')}<span class="qx">${activeSets().map(k => E.EXP[k].icon).join('')} · ${S.target === 7 ? t('short') : t('normal')}</span>`;
}
function netTitleBtns() {
  if (G || !netOK()) return '';
  const on = store.get('thbl.online'), jn = store.get('thbl.join');
  return (on && on.G ? `<button class="btn green" data-act="netResume">${esc(t('netResumeB', (on.guest && on.guest.name) || 'Player 2'))}</button>` : '')
    + (jn && jn.code ? `<button class="btn green" data-act="netRejoin">${esc(t('netRejoinB', (jn.host && jn.host.name) || 'Player 1'))}</button>` : '');
}
function titleHTML() {
  const c = canContinue(), q = !c && S.played;
  return `<div class="ov title"><div class="tbox"><img class="logo" src="art/ui/logo.webp" alt="${esc(t('title'))}"><span></span>${soonBar()}
<div class="acts">${netTitleBtns()}${c ? `<button class="btn huge green" data-act="${c}">${t('cont')}</button>` : q ? `<div class="quick"><button class="btn huge" data-act="quick">${t('quickB')}</button><div class="qsum">${quickSummary()}</div></div>` : ''}<button class="btn ${c || q ? '' : 'huge'}" data-act="toSetup">${c || q ? '🆕 ' + t('setupT') : t('play')}</button><div class="tsub"><button class="btn ghost" data-act="rules">📜 ${t('rulesT')}</button><button class="btn ghost" data-act="album">📖 ${t('albB')}</button><button class="btn ghost" data-act="hall">🏆 ${t('hallB')}</button>${netOK() ? `<button class="btn ghost" data-act="net">📶 ${t('netB')}</button>` : ''}</div></div>${installTip() ? `<p class="itip">${t('itip')}</p>` : ''}</div></div>`;
}
// "Playing with 🏰 Core Set + 👾 Monster Mash · 192 cards · 60 monsters"
// sets announced but not playable yet (see expansions/manifest.js)
function soonRows() {
  return soonList().map(x => `<div class="xrow soon" aria-disabled="true"><span class="xchk">🔒</span><span class="e">${esc(x.icon || '🎁')}</span><span class="xt"><b>${esc(x.name)}</b><small>${esc(x.note || 'Coming soon')}</small>${relAt(x.id) ? `<small class="cd" data-at="${relAt(x.id)}">${cdText(relAt(x.id))}</small>` : ''}</span><span class="xpill"><b>${esc(x.badge || 'Soon')}</b></span></div>`).join('');
}
// ---------- Timed releases (expansions/manifest.js: TinyHeroes.releaseAt) ----------
function relAt(id) { const r = id && (TinyHeroes.releaseAt || {})[id]; const t = r ? Date.parse(r) : NaN; return isNaN(t) ? 0 : t; }
function notYet(id) { const t = relAt(id); return t > 0 && Date.now() < t; }
// A teaser with teaseDays only shows from that many days before its release time
function soonList() { return (TinyHeroes.comingSoon || []).filter(x => !(x.id && E.EXP[x.id]) && !(x.teaseDays && relAt(x.id) && Date.now() < relAt(x.id) - x.teaseDays * 86400000)); }
function cdText(at) {
  let s = Math.max(0, Math.floor((at - Date.now()) / 1000)); if (!s) return 'Unlocking…';
  const d = Math.floor(s / 86400); s %= 86400; const p = n => String(n).padStart(2, '0');
  const hms = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
  return 'Arrives in ' + (d ? `${d} day${d > 1 ? 's' : ''} ` : '') + hms;
}
// ---------- New-expansion announcement (once per set, per device) ----------
function newsIds() { const seen = store.get('thbl.seenNew') || []; return Object.keys(TinyHeroes.releaseAt || {}).filter(id => E.EXP[id] && relAt(id) && Date.now() >= relAt(id) && !seen.includes(id)); }
function newsDone(ids) { store.set('thbl.seenNew', [...new Set([...(store.get('thbl.seenNew') || []), ...ids])]); }
function newsHTML(ids) {
  const id = ids.sort((a, b) => relAt(a) - relAt(b))[0], x = E.EXP[id], A = (TinyHeroes.announce || {})[id] || {};
  const defs = Object.values(E.DEF).filter(d => d.set === id), mons = defs.filter(d => d.kind === 'monster').sort((a, b) => a.lvl - b.lvl);
  const boss = mons[mons.length - 1], fallback = boss ? E.artOf(boss) : '', art = A.art || fallback;
  const name = esc(x.name[L] || x.name.en), col = A.color || '#4b2a6e';
  const bg = `background-image:url('${art}'),url('${fallback}')`;
  if (!UI.newsPage) {
    const cf = (A.confetti || ['✨']), bits = Array.from({ length: 18 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-delay:${(k * 0.37) % 4}s;animation-duration:${5 + (k % 5)}s;font-size:${18 + (k * 7) % 16}px">${cf[k % cf.length]}</i>`).join('');
    return `<div class="ov newsfs" style="--nc:${col}"><div class="nbg" style="${bg}"></div><div class="nconf">${bits}</div>
<div class="ntop"><div class="nribbon">🎉 New expansion! 🎉</div><h1 class="ntitle"><span>${x.icon}</span>${name}</h1><p class="ntag">${esc(x.description[L] || x.description.en)}</p></div>
<div class="nart"><img src="${art}" alt="${name}" onerror="this.onerror=null;this.src='${fallback}'"></div>
<div class="nbot"><button class="btn huge green" data-act="newsNext">See what's new →</button><button class="nlater" data-act="newsOk">Later</button><div class="ndots"><b></b><i></i></div></div></div>`;
  }
  const pick = [...new Set([0, 1, Math.floor(mons.length / 2), mons.length - 2, mons.length - 1])].map(k => mons[k]).filter(Boolean);
  const heroes = Object.entries(A.heroes || {}).filter(([cid]) => E.DEF[cid]);
  return `<div class="ov newsfs n2" style="--nc:${col}"><div class="nbg soft" style="${bg}"></div>
<div class="nfeat"><div class="nhead"><span>${x.icon}</span>${name}<small>What's new</small></div>
<div class="nrow"><div class="nic">🐉</div><div><b>${x.monsters} new monsters</b><p>From the ${esc(mons[0].n[L] || mons[0].n.en)} to the mighty ${esc(boss.n[L] || boss.n.en)}!</p>
<div class="nmons">${pick.map(d => `<img src="${E.artOf(d)}" alt="${esc(d.n.en)}">`).join('')}</div></div></div>
${heroes.length ? `<div class="nrow"><div class="nic">🦸</div><div><b>${heroes.length} new heroes</b><div class="nheroes c${heroes.length}">${heroes.map(([cid, txt]) => `<div class="nhero"><img src="${E.artOf(E.DEF[cid])}" alt=""><b>${esc(E.DEF[cid].n[L] || E.DEF[cid].n.en)}</b><span>${esc(txt)}</span></div>`).join('')}</div></div></div>` : ''}
${(A.rules || []).length === 1 ? `<div class="nrow"><div class="nic">${A.rules[0].icon}</div><div><b>${esc(A.rules[0].title)}</b><p>${esc(A.rules[0].text)}</p></div></div>` : (A.rules || []).length ? `<div class="nrow"><div class="nic">${A.rules[0].icon}</div><div><b>New rules</b>${A.rules.map(r => `<p><b class="nsub">${r.icon} ${esc(r.title)}:</b> ${esc(r.text)}</p>`).join('')}</div></div>` : ''}
<div class="nbot"><button class="btn huge green" data-act="newsTry">🎮 Play with it now!</button><button class="nlater" data-act="newsOk">Later</button><div class="ndots"><i data-act="newsBack"></i><b></b></div></div></div></div>`;
}
function soonBar() {
  const x = soonList().filter(x => relAt(x.id)).sort((p, q) => relAt(p.id) - relAt(q.id))[0]; if (!x) return '';
  return `<div class="soonbar"><span>${esc(x.icon || '🎁')}</span><b>${esc(x.name)}</b><small class="cd" data-at="${relAt(x.id)}">${cdText(relAt(x.id))}</small></div>`;
}
const relLoading = {};
setInterval(() => {
  document.querySelectorAll('.cd[data-at]').forEach(el => { el.textContent = cdText(+el.dataset.at); });
  const nSoon = soonList().length; if (UI.nSoon != null && nSoon !== UI.nSoon) render(); UI.nSoon = nSoon;   // a teaser just started (or ended)
  for (const id of Object.keys(TinyHeroes.releaseAt || {})) {
    if (E.EXP[id] || relLoading[id] || notYet(id) || !(E.manifest || []).includes(id)) continue;
    relLoading[id] = true;   // time's up: load the set now, no reload needed
    loadScript(`expansions/${id}.js${VER}`).then(ok => { if (ok) render(); });
  }
}, 1000);
function expSummary(ids) {
  const xs = ids.map(k => E.EXP[k]).filter(Boolean);
  const cards = xs.reduce((n, x) => n + x.door + x.treasure, 0), mons = xs.reduce((n, x) => n + x.monsters, 0);
  return `<div class="xsum"><span>${t('inDeck')}</span>${xs.map(x => `<b>${x.icon} ${esc(x.name[L] || x.name.en)}</b>`).join('<i>+</i>')}<small>${cards} ${t('cardsW')} · ${mons} ${t('monsW')}</small></div>`;
}
// which quick-start preset the seats match (1: me vs computer, 2: two people, 3: four people)
function presetNow() {
  fixSeats(); const ty = S.seats.map(x => x.type).join();
  return ty === 'human,ai,off,off' ? 1 : ty === 'human,human,off,off' ? 2 : ty === 'human,human,human,human' ? 3 : 0;
}
function applyPreset(n) {
  fixSeats(); grabNames();
  const types = { 1: ['human', 'ai', 'off', 'off'], 2: ['human', 'human', 'off', 'off'], 3: ['human', 'human', 'human', 'human'] }[n];
  S.seats.forEach((x, i) => { x.type = types[i]; });
  const used = [];
  S.seats.forEach(x => { if (x.type === 'off') return; if (used.includes(x.av)) x.av = AVS.find(a => !used.includes(a)) || x.av; used.push(x.av); });
  if (n > 1) S.hide = true;
  save();
}
function setupHTML() {
  fixSeats();
  const seg = (k, opts) => `<div class="seg">${opts.map(([val, lbl]) => `<button class="${S[k] === val ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${val}">${lbl}</button>`).join('')}</div>`;
  const seatRow = i => { const x = S.seats[i], off = x.type === 'off'; const opts = i < 2 ? [['human', t('person')], ['ai', t('ai')]] : [['human', t('person')], ['ai', t('ai')], ['off', t('off')]];
    return `<div class="seat ${off ? 'off' : ''}"><button class="av ${AVIMG[x.av] ? 'img' : ''}" data-act="av" data-i="${i}" aria-label="avatar" ${off ? 'disabled' : ''}>${avHTML(x.av)}</button>
<input id="nm${i}" maxlength="14" value="${esc(x.name)}" placeholder="${esc(x.type === 'ai' ? t('ai') : 'Player ' + (i + 1))}" ${off ? 'disabled' : ''}>
<div class="seg mini">${opts.map(([v, l]) => `<button class="${x.type === v ? 'on' : ''}" data-act="seat" data-i="${i}" data-v="${v}">${l}</button>`).join('')}</div></div>`; };
  const pr = presetNow();
  const hasAI = activeSeats().some(x => x.type === 'ai'), twoH = activeSeats().filter(x => x.type === 'human').length > 1;
  const moreSum = [twoH ? (S.hide ? t('hideOn') : t('hideOff')) : '', hasAI ? ({ relaxed: t('spRelaxed'), normal: t('spNormal'), fast: t('spFast') })[S.speed] : '', hasAI ? (S.diff === 'easy' ? t('easy') : t('hard')) : ''].filter(Boolean).join(' · ');
  return `<div class="ov menu"><div class="box"><h2>${t('setupT')}</h2>
<div class="field"><label>${t('presetsT')}</label><div class="presets">
<button class="${pr === 1 ? 'on' : ''}" data-act="preset" data-v="1"><span>${avHTML(S.seats[0].av)}<i>vs</i>🤖</span>${t('pr1')}</button>
<button class="${pr === 2 ? 'on' : ''}" data-act="preset" data-v="2"><span>${avHTML(S.seats[0].av)}<i>vs</i>${avHTML(S.seats[1].av)}</span>${t('pr2')}</button>
<button class="${pr === 3 ? 'on' : ''}" data-act="preset" data-v="3"><span class="four">${S.seats.map(x => avHTML(x.av)).join('')}</span>${t('pr3')}</button></div></div>
<div class="field"><label>${t('names')}</label>${[0, 1, 2, 3].map(seatRow).join('')}<span style="font-size:13px;opacity:.7">${t('tapAv')}</span></div>
<div class="field"><label>${t('expT')}</label>${expSummary(activeSets())}${Object.values(E.EXP).map(x => { const on = activeSets().includes(x.id); return `<button class="xrow ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="setX" data-v="${esc(x.id)}"><span class="xchk">${on ? '✓' : ''}</span><span class="e">${x.icon}</span><span class="xt"><b>${esc(x.name[L] || x.name.en)}</b><small>${esc(x.description[L] || x.description.en)}</small></span><span class="xpill"><b>${on ? t('xOn') : t('xOff')}</b><small>${x.door + x.treasure} ${t('cardsW')}</small></span></button>`; }).join('')}${soonRows()}<span class="xhelp">${t('xHelp')}</span>
${monsterCount() < 10 ? `<span class="warnx">${t('needMon')}</span>` : ''}${E.WARN.length ? `<details class="warnx"><summary>${t('expWarn', E.WARN.length)}</summary>${E.WARN.map(w => `<div>${esc(w)}</div>`).join('')}</details>` : ''}</div>
<div class="field"><label>${t('length')}</label>${seg('target', [[7, t('short')], [10, t('normal')]])}</div>
<button class="morebtn ${UI.more ? 'open' : ''}" data-act="more"><span>⚙️ ${t('moreB')}</span><small>${esc(moreSum)}</small><b>${UI.more ? '▴' : '▾'}</b></button>
${UI.more ? `<div class="morebox">${activeSeats().filter(x => x.type === 'human').length > 1 ? `<div class="field"><label>${t('hideT')}</label><div class="seg"><button class="${S.hide ? 'on' : ''}" data-act="hide" data-v="1">${t('hideOn')}</button><button class="${S.hide ? '' : 'on'}" data-act="hide" data-v="0">${t('hideOff')}</button></div></div>` : ''}
${activeSeats().some(x => x.type === 'ai') ? `<div class="field"><label>${t('speedT')}</label>${seg('speed', [['relaxed', t('spRelaxed')], ['normal', t('spNormal')], ['fast', t('spFast')]])}</div>` : ''}
${activeSeats().some(x => x.type === 'ai') ? `<div class="field"><label>${t('diffT')}</label>${seg('diff', [['easy', t('easy')], ['normal', t('hard')]])}</div>` : ''}
</div>` : ''}
${canContinue() ? `<p class="warnx">${t('inGameWarn')}</p>` : ''}
<div class="acts">${activeSeats().some(x => x.type === 'human') ? '' : `<span class="warnx">${t('needHuman')}</span>`}<button class="btn" data-act="play" ${monsterCount() < 10 || !activeSeats().some(x => x.type === 'human') ? 'disabled' : ''}>${t('startB')}</button><button class="btn ghost" data-act="toTitle">${t('back')}</button></div></div></div>`;
}

// ---------- Main render ----------
function render() {
  document.documentElement.lang = L;
  const ttl = $('#ttl'), snd = $('#bSnd');
  if (ttl) { const tt = t('title'), k = tt.indexOf(','); ttl.innerHTML = k > 0 ? `${esc(tt.slice(0, k))}<span class="tlx">${esc(tt.slice(k))}</span>` : esc(tt); } document.title = t('title');
  if (snd) snd.textContent = S.sound ? '🔊' : '🔇';
  const prevMons = G ? snapMons() : [];
  if (G) {
    const v = viewerIdx(), os = E.others(G, v);
    const top = os.length === 1 ? playerPanel(os[0], false) : `<div class="opps" style="--n:${os.length}">${os.map(miniMat).join('')}</div>`;
    $('#app').innerHTML = top + tableHTML(v) + playerPanel(v, true);
  } else $('#app').innerHTML = '';
  const hs = $('#hSets');
  if (hs) { const ids = G ? (G.sets || Object.keys(E.EXP)).filter(k => E.EXP[k]) : []; hs.hidden = !ids.length; hs.innerHTML = ids.map(k => E.EXP[k].icon).join(''); hs.title = ids.map(k => E.EXP[k].name[L] || E.EXP[k].name.en).join(' + '); }
  // redraw the overlay without losing how far down the menu was scrolled
  const oldOv = $('#ovl .ov'), ovKey = UI.screen + '|' + (UI.sheet ? UI.sheet.type : '') + '|' + (G && G.phase === 'over' ? 'over' : '');
  const keepY = oldOv && UI.ovKey === ovKey ? oldOv.scrollTop : 0;
  $('#ovl').innerHTML = overlayHTML();
  const newOv = $('#ovl .ov'); if (newOv && keepY) newOv.scrollTop = keepY;
  UI.ovKey = ovKey;
  if (G) {
    if (UI.shownLv) G.players.forEach((p, i) => { const d = p.level - UI.shownLv[i]; if (d > 0 && !(UI.lvl && UI.lvl.p === i)) sfx('levelSmall'); else if (d < 0) sfx('levelDown'); });
    UI.shownLv = G.players.map(p => p.level);
  }
  if (UI.dice && UI.diceStart) { UI.diceStart = false; startDice(); }
  if (G) { animateDraws(viewerIdx()); animateTrack(); fightFX(prevMons); }
  if (G && G.phase === 'over') hallGameOver();
  if (G && G.phase === 'over' && !UI.lvl && !UI.dice && UI.confetti !== G.seq) { UI.confetti = G.seq; confetti(); sfx('gameWin'); }
  // door reveal: creak, then the flip swish, then a little chime
  if (G && revealPending() && UI.revealSnd !== G.reveal.n) { UI.revealSnd = G.reveal.n; sfx('door'); sfx('flip', null, 560); sfx('reveal', null, 900); }
}
function confetti() {
  const d = document.createElement('div'); d.className = 'confetti';
  const cols = ['#f5b83d', '#ff5a4e', '#7be0a5', '#b99be0', '#fff'];
  d.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s"></i>`).join('');
  document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
}
function toast(msg) { const el = $('#toast'); el.innerHTML = `<div class="toast">${esc(msg)}</div>`; clearTimeout(toast.t); toast.t = setTimeout(() => el.innerHTML = '', 2200); }

// ---------- Flow ----------
function save() {
  if (G && !G.online) store.set('thbl.game', { G, L });
  // online games: the host keeps the whole game, the other device remembers how to rejoin
  if (G && G.online && NET.role === 'host') { if (G.phase === 'over') store.del('thbl.online'); else store.set('thbl.online', { G, code: NET.code, guest: NET.guest, L }); }
  if (G && G.online && NET.role === 'guest') { if (G.phase === 'over') store.del('thbl.join'); else store.set('thbl.join', { code: NET.code, host: NET.host, gid: G.gid }); }
  store.set('thbl.settings', { S, L });
}
function after() {
  save();
  checkDice();
  checkLvl();
  checkLogSfx();
  if (G && G.phase !== 'over' && humans().length > 1) { const a = E.actor(G); if (a != null && !isAI(a) && a !== UI.viewer && UI.handoff == null) { if (hiding()) UI.handoff = a; else UI.viewer = a; } }
  render(); scheduleAI();
  if (G && G.online && NET.role && !UI.remote) netSendState();
}
function revealPending() { return G && G.reveal && G.reveal.n !== UI.revealSeen; }
function scheduleAI() {
  clearTimeout(UI.aiT); UI.aiT = null;
  if (!G || G.phase === 'over' || UI.screen !== 'game' || UI.dice || UI.lvl || (UI.sheet && /^(pause|confirmNew|confirmLeave)$/.test(UI.sheet.type))) return;
  if (G.online && NET.role !== 'host') return; // computer players run on the host device
  const a = E.actor(G); if (a == null || !isAI(a)) {
    if (revealPending()) { clearTimeout(UI.revealT); UI.revealT = setTimeout(() => { if (revealPending()) { UI.revealSeen = G.reveal.n; render(); } }, 4200); }
    return;
  }
  if (revealPending()) { UI.aiT = setTimeout(() => { UI.revealSeen = G.reveal.n; render(); scheduleAI(); }, 2600 * Math.max(1, PACE())); return; }
  UI.aiT = setTimeout(() => { if (UI.lvl || UI.dice) return; E.aiStep(G); after(); }, Math.max(1000 * PACE(), (UI.animUntil || 0) - performance.now() + 150));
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
  if (resume) { const s = store.get('thbl.game'); if (!s || !s.G || !validSave(s.G)) { store.del('thbl.game'); toast(t('saveGone')); render(); return; } G = s.G; UI.revealSeen = G.reveal ? G.reveal.n : null; UI.diceSeen = G.seq; UI.lvlSeen = G.seq; UI.sfxSeen = G.seq; UI.shownLv = null; UI.handSeen = Object.fromEntries(G.players.map((p, i) => [i, new Set([...p.hand, ...E.gear(p), p.cls].filter(Boolean).map(c => c.u))])); }
  else {
    grabNames();
    const seats = activeSeats(), nAI = seats.filter(x => x.type === 'ai').length; let ki = 0;
    const names = seats.map(x => x.name.trim() || (x.type === 'ai' ? (nAI > 1 ? `${t('ai')} ${++ki}` : t('ai')) : `Player ${S.seats.indexOf(x) + 1}`));
    const nh = seats.filter(x => x.type === 'human').length;
    G = E.newGame({ names, sets: activeSets(), ai: seats.map(x => x.type === 'ai'), target: S.target, diff: S.diff, mode: nh > 1 ? 'duo' : 'ai', first: Math.floor(Math.random() * seats.length) });
    G.av = seats.map(x => x.av); G.hide = nh > 1 && S.hide; S.played = true; G.gid = Math.random().toString(36).slice(2);
    UI.revealSeen = null; UI.diceSeen = 0; UI.dice = null; UI.lvlSeen = 0; UI.lvl = null; UI.shownLv = null; UI.sfxSeen = 0; UI.handSeen = Object.fromEntries(G.players.map((p, i) => [i, new Set()])); UI.trackLv = null; UI.popQ = []; UI.popBusy = false;
  }
  UI.screen = 'game'; UI.sheet = null; UI.handoff = null;
  { const a = E.actor(G), h = humans(); UI.viewer = h.includes(a) ? a : (h[0] || 0); }
  if (hiding() && humans().length > 1 && !resume) UI.handoff = UI.viewer;
  after();
}

// ---------- Events ----------
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  if (S.sound) SND.unlock();
  if (el.dataset.act === 'fight') sfx('fight'); else if (el.classList.contains('btn') || el.classList.contains('hb')) sfx('click');
  if (el.classList.contains('ov') && ev.target.closest('[data-stop]')) return;
  const act = el.dataset.act, v = G ? viewerIdx() : 0;
  switch (act) {
    case 'snd': S.sound = !S.sound; SND.set(S.sound); save(); if (S.sound) sfx('levelSmall'); render(); break;
    case 'rules': UI.prev = UI.screen; UI.back = UI.sheet && UI.sheet.type === 'pause'; UI.sheet = null; UI.screen = 'rules'; render(); break;
    case 'menu': clearTimeout(UI.aiT); if (G && UI.screen === 'game' && G.phase !== 'over') { UI.sheet = { type: 'pause' }; } else { UI.sheet = null; UI.screen = 'title'; } render(); break;
    case 'pause': clearTimeout(UI.aiT); UI.sheet = { type: 'pause' }; render(); break;
    case 'quit': clearTimeout(UI.aiT); UI.sheet = null; UI.screen = 'title'; render(); break;
    case 'newAsk': UI.sheet = { type: 'confirmNew' }; render(); break;
    case 'newGo': clearTimeout(UI.aiT); G = null; store.del('thbl.game'); UI.sheet = null; UI.screen = 'setup'; render(); break;
    case 'hall': UI.hallPrev = UI.screen; UI.back = UI.sheet && UI.sheet.type === 'pause'; UI.screen = 'hall'; UI.sheet = null; render(); break;
    case 'hallClose': UI.screen = UI.hallPrev && UI.hallPrev !== 'hall' ? UI.hallPrev : 'title'; if (UI.back) UI.sheet = { type: 'pause' }; UI.back = false; render(); break;
    case 'quick': startGame(false); break;
    case 'preset': applyPreset(+el.dataset.v); render(); break;
    case 'more': grabNames(); UI.more = !UI.more; render(); break;
    case 'rTab': UI.rTab = el.dataset.v; render(); { const o = $('#ovl .ov'); if (o) o.scrollTop = 0; } break;
    case 'noop': break;
    case 'rune': tipMark(v, 'try:rune'); run(E.runeSkip(G, v)); break;
    case 'coachOk': tipMark(+el.dataset.v, 'cls:' + el.dataset.k); render(); break;
    case 'netResume': netResume(); break;
    case 'netRejoin': netRejoin(); break;
    case 'tradeOpen': { const i = +el.dataset.i; if (!tradeOK(i)) break; UI.sheet = { type: 'trade', i, give: [], get: [] }; render(); break; }
    case 'tGiveT': case 'tGetT': { const k = act === 'tGiveT' ? 'give' : 'get', u = el.dataset.u, sh = UI.sheet; sh[k] = sh[k].includes(u) ? sh[k].filter(x => x !== u) : [...sh[k], u]; render(); break; }
    case 'tradeSend': { const sh = UI.sheet; UI.sheet = null; run(E.offerTrade(G, viewerIdx(), sh.i, sh.give, sh.get)); break; }
    case 'tradeYes': run(E.answerTrade(G, true)); break;
    case 'tradeNo': run(E.answerTrade(G, false)); break;
    case 'tradeCancel': run(E.cancelTrade(G, G.offer ? G.offer.from : -1)); break;
    case 'net': UI.screen = 'online'; if (!NET.role) NET.step = 'choose'; render(); break;
    case 'netHost': grabNames(); netHost(); break;
    case 'netJoinStep': grabNames(); netReset(); NET.step = 'join'; NET.role = null; render(); break;
    case 'netJoinGo': grabNames(); save(); netJoin(NET.codeDraft); break;
    case 'netBack': grabNames(); save(); netReset(); UI.screen = 'title'; render(); break;
    case 'netAI': grabNames(); S.netAI = el.dataset.v === '1'; save(); render(); break;
    case 'netStart': grabNames(); save(); netStartGame(); break;
    case 'netLeaveAsk': UI.sheet = { type: 'confirmLeave' }; render(); break;
    case 'netLeaveGo': netLeave(); break;
    case 'netLobbyGo': netToLobby(); break;
    case 'netOk': UI.netMsg = null; netReset(); if (G && G.online) G = null; UI.sheet = null; UI.screen = 'title'; render(); break;
    case 'album': UI.albPrev = UI.screen; UI.back = UI.sheet && UI.sheet.type === 'pause'; UI.sheet = null; UI.screen = 'album'; UI.albSel = null; render(); break;
    case 'albClose': UI.screen = UI.albPrev && UI.albPrev !== 'album' ? UI.albPrev : 'title'; UI.albSel = null; if (UI.back) UI.sheet = { type: 'pause' }; UI.back = false; render(); break;
    case 'albSel': UI.albSel = el.dataset.id || null; render(); break;
    case 'toSetup': UI.screen = 'setup'; render(); break;
    case 'newsNext': UI.newsPage = 1; render(); break;
    case 'newsBack': UI.newsPage = 0; render(); break;
    case 'newsOk': { const nw = newsIds().sort((a, b) => relAt(a) - relAt(b)); newsDone(nw.slice(0, 1)); UI.newsPage = 0; render(); break; }
    case 'newsTry': { const nw = newsIds().sort((a, b) => relAt(a) - relAt(b)).slice(0, 1); newsDone(nw); UI.newsPage = 0; if (S.sets) { S.sets = [...new Set([...activeSets(), ...nw])]; save(); } UI.screen = 'setup'; render(); break; }
    case 'toTitle': UI.screen = 'title'; render(); break;
    case 'closeSetup': UI.screen = 'game'; render(); scheduleAI(); break;
    case 'closeS': { const wasRules = UI.screen === 'rules'; if (wasRules) { UI.screen = UI.prev && UI.prev !== 'rules' ? UI.prev : (G ? 'game' : 'title'); } const toPause = (wasRules && UI.back) || (UI.sheet && UI.sheet.type === 'sets' && UI.setsBack); UI.sheet = toPause ? { type: 'pause' } : null; UI.setsBack = false; if (wasRules) UI.back = false; render(); scheduleAI(); break; }
    case 'set': { const k = el.dataset.k; let val = el.dataset.v; if (k === 'target') val = +val; grabNames(); S[k] = val; render(); break; }
    case 'seat': { grabNames(); const x = S.seats[+el.dataset.i]; x.type = el.dataset.v; if (x.type !== 'off') { const used = S.seats.filter(y => y !== x && y.type !== 'off').map(y => y.av); if (used.includes(x.av)) x.av = AVS.find(a => !used.includes(a)) || x.av; } save(); render(); break; }
    case 'hide': grabNames(); S.hide = el.dataset.v === '1'; save(); render(); break;
    case 'av': { grabNames(); const i = +el.dataset.i, x = S.seats[i], used = S.seats.filter((y, j) => j !== i && y.type !== 'off').map(y => y.av); let k = AVS.indexOf(x.av); for (let n = 0; n < AVS.length; n++) { k = (k + 1) % AVS.length; if (!used.includes(AVS[k])) break; } x.av = AVS[k]; render(); break; }
    case 'play': startGame(false); break;
    case 'setX': { grabNames(); const id = el.dataset.v, cur = activeSets(); S.sets = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id]; if (!S.sets.length) S.sets = [id]; save(); render(); break; }
    case 'resume': startGame(true); break;
    case 'again': if (G && G.online) { if (NET.role === 'host') netStartGame(); break; } G = null; store.del('thbl.game'); startGame(false); break;
    case 'change': G = null; store.del('thbl.game'); UI.screen = 'setup'; render(); break;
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
    case 'ask': { if (E.clsOf(G.players[G.cur]) === 'pharaoh') tipMark(G.cur, 'try:command'); const os = E.others(G, G.cur); if (os.length === 1) run(E.askHelp(G, os[0])); else { UI.sheet = { type: 'target', kind: 'help', v: G.cur }; render(); } break; }
    case 'tgt': { const sh = UI.sheet; if (sh && sh.type === 'target') run(doTarget(sh.kind, sh.v, sh.u, +el.dataset.i)); break; }
    case 'pmat': UI.sheet = { type: 'mat', i: +el.dataset.i }; render(); break;
    case 'pass': run(E.pass(G)); break;
    case 'riddle': tipMark(G.cur, 'try:riddle'); run(E.riddle(G)); break;
    case 'helpY': run(E.answerHelp(G, true)); break;
    case 'helpN': run(E.answerHelp(G, false)); break;
    case 'roll': run(E.rollFlee(G)); break;
    case 'accept': run(E.acceptBad(G)); break;
    case 'sets': if (!G) break; UI.setsBack = !!(UI.sheet && UI.sheet.type === 'pause'); UI.sheet = { type: 'sets' }; render(); break;
    case 'log': case 'logS': if (!G) break; UI.sheet = { type: 'log' }; render(); break;
  }
});
window.addEventListener('resize', () => { clearTimeout(UI.rsT); UI.rsT = setTimeout(() => { if (G && UI.screen === 'game') render(); }, 200); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (UI.sheet || UI.screen === 'rules')) { UI.sheet = null; if (UI.screen === 'rules') UI.screen = G ? 'game' : 'title'; render(); scheduleAI(); } });

// ---------- Boot: load expansions listed in expansions/manifest.js, then art/art.js ----------
function loadScript(src) { return new Promise(res => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => res(true); sc.onerror = () => res(false); document.head.appendChild(sc); }); }
const st = store.get('thbl.settings');
if (st) { if (st.S) S = Object.assign(S, st.S); }
SND.set(S.sound); fixSeats();
$('#app').innerHTML = '<p class="think" style="text-align:center">Loading…</p>';
const VER = window.TH_VERSION ? '?v=' + window.TH_VERSION : '';
// if anything fails while starting, show a Reload button instead of staying on "Loading…"
function bootFail(err) {
  try { console.error(err); } catch (e) { }
  $('#ovl').innerHTML = '';
  $('#app').innerHTML = `<div class="box" style="margin:40px auto;text-align:center"><h2>Oops!</h2><p>The game didn't start properly. This usually happens right after an update.</p><div class="acts"><button class="btn" onclick="location.reload()">Reload</button><button class="btn ghost" onclick="try{localStorage.removeItem('thbl.settings')}catch(e){};location.reload()">Reset settings and reload</button></div><p style="font-size:12px;opacity:.6">${esc(String(err && err.message || err))}</p></div>`;
}
const bootTimer = setTimeout(() => bootFail('Timed out while loading'), 15000);
(async () => {
  try {
    for (const id of (E.manifest || ['core'])) if (!notYet(id) && !(await loadScript(`expansions/${id}.js${VER}`))) E.WARN.push(`Couldn't load expansions/${id}.js`);
    await loadScript(`art/art.js${VER}`);
    clearTimeout(bootTimer);
    render();
  } catch (err) { clearTimeout(bootTimer); bootFail(err); }
})();
})();
