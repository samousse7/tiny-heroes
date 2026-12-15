// List of expansions to load, in order. To add one: put its file in this folder and add its id here.
TinyHeroes.manifest = [
  'core',
  'monster-mash',
  'vikings',
  'france',
  'egypt'
];
// Sets that unlock at a set time. Until then they are not loaded at all.
// Only sets listed in comingSoon below show a "coming soon" row and a countdown; with teaseDays the teaser
// only starts that many days before the release, so until then the set is a complete secret.
// Times are in UTC. Sydney is UTC+11 in summer: 04:00Z = 3 PM, 03:00Z = 2 PM.
TinyHeroes.releaseAt = {
  vikings: '2026-12-18T04:00:00Z',  // 18 December, 3 PM Sydney
  france: '2026-12-24T03:00:00Z',   // 24 December, 2 PM Sydney (secret)
  egypt: '2026-12-30T03:00:00Z'     // 30 December, 2 PM Sydney (secret)
};
// Shown on the setup screen as "coming soon" (not playable yet). Rows with an id disappear once that set is loaded.
TinyHeroes.comingSoon = [
  { id: 'vikings', icon: '⛵', name: 'Viking expansion', note: 'Releasing 18 December at 3 PM' },
  { id: 'france', icon: '🥖', name: 'France expansion', note: 'Releasing 24 December at 2 PM', teaseDays: 3 },
  { id: 'egypt', icon: '🏺', name: 'Egypt expansion', note: 'Releasing 30 December at 2 PM', teaseDays: 3 }
];
// The full-screen announcement shown once when each timed set arrives (page 1: key art, page 2: what's new).
// art: a square, text-free picture in art/news/. Until it exists, the set's boss monster is shown instead.
TinyHeroes.announce = {
  vikings: {
    art: 'art/news/vikings.webp', confetti: ['❄️', '⛵', '🪓', '✨'], color: '#2b5f8a',
    heroes: { v_berserker: '+3 in every fight, but always fights alone', v_shieldmaiden: 'Blocks the first monster that catches you each turn', v_runecaster: 'Peeks at the next door and can send it away' },
    rules: [{ icon: '❄️', title: 'Frosty monsters', text: 'Torches and fire axes hit them extra hard.' }]
  },
  france: {
    art: 'art/news/france.webp', confetti: ['🥐', '🥖', '🧀', '✨'], color: '#3a4fa0',
    heroes: { f_musketeer: '+4 in any fight where someone helps', f_chefclass: 'Food cards give +3 extra', f_mime: 'Blocks the first card that makes your monster stronger' },
    rules: [{ icon: '💅', title: 'Fancy monsters', text: 'They hate stinky cheese and berets!' }]
  },
  egypt: {
    art: 'art/news/egypt.webp', confetti: ['🏺', '🐫', '🪲', '✨'], color: '#a3651a',
    heroes: { e_charmer: 'Plays a monster from your hand on your side', e_mummymaker: 'Keeps beaten monsters as a +3 Mummy Pet', e_sphinxclass: 'Riddle: roll 5 or 6 and the monster runs away', e_pharaoh: 'Commands help. Nobody can say no!' },
    rules: [{ icon: '🏺', title: 'Tomb Rooms', text: 'Roll the die: 3 to 6 is treasure, 1 or 2 is a trap!' }, { icon: '🌪️', title: 'Sandstorm', text: 'Everyone passes a card to the left.' }]
  }
};
