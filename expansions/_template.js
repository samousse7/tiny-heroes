// TEMPLATE: copy this file to make a new expansion (for example expansions/vikings.js).
// 1. Change id, name, icon and the cards.
// 2. Add the id to expansions/manifest.js.
// Every field is explained in EXPANSIONS.md. Card ids must be unique across all expansions.
TinyHeroes.addExpansion({
  id: 'my-expansion',
  name: 'My Expansion',               // or { en: '...', fr: '...' }
  icon: '⭐',
  description: 'What this expansion adds.',
  tags: { frosty: 'Frosty' },          // new monster tags used below (optional)
  cards: [
    // ----- Door cards -----
    { id: 'my-monster', kind: 'monster', name: 'Example Monster', emoji: '🐻‍❄️', level: 6, treasure: 2,
      lose: [{ t: 'level', n: 1 }, { t: 'item', slot: 'feet' }], flavor: 'A short funny line.', tags: ['frosty'],
      noHelp: false, noEscape: false, runBonus: 0, ignoresLevel: 0, vsClass: { knight: 2 } },
    { id: 'my-booster', kind: 'booster', name: 'Extra Grumpy', emoji: '😤', power: 4, treasure: 1 },
    { id: 'my-curse', kind: 'curse', name: 'Frozen Toes', emoji: '🥶', effects: [{ t: 'dazed', n: 3 }] },
    { id: 'my-class', kind: 'class', name: 'Snow Ranger', emoji: '🏹', count: 2, classId: 'ranger',
      powers: [{ t: 'bonus', n: 3, tag: 'frosty' }, { t: 'flee', n: 4 }] },
    { id: 'my-event', kind: 'event', name: 'Hot Cocoa Stand', emoji: '☕', effects: [{ t: 'treasure', n: 1 }, { t: 'level' }] },
    { id: 'my-wander', kind: 'wander', name: 'Avalanche of Monsters', emoji: '🌀' },
    // ----- Treasure cards -----
    { id: 'my-helmet', kind: 'equip', name: 'Fluffy Earmuffs', emoji: '🎧', slot: 'head', bonus: 2, gold: 400, vs: { frosty: 2 } },
    { id: 'my-axe', kind: 'equip', name: 'Snow Shovel', emoji: '🪏', slot: 'hand', hands: 2, bonus: 4, gold: 600 },
    { id: 'my-boots', kind: 'equip', name: 'Snowshoes', emoji: '🥾', slot: 'feet', bonus: 1, gold: 300, runBonus: 2 },
    { id: 'my-pet', kind: 'equip', name: 'Baby Penguin', emoji: '🐧', slot: 'pet', bonus: 2, gold: 300 },
    { id: 'my-potion', kind: 'oneshot', name: 'Snowball Barrage', emoji: '❄️', bonus: 4, gold: 200, count: 2 },
    { id: 'my-escape', kind: 'oneshot', name: 'Blizzard Cloak', emoji: '🌨️', effect: 'escape', gold: 200 },
    { id: 'my-level', kind: 'levelup', name: 'Built a Snowman', emoji: '⛄' },
    { id: 'my-chest', kind: 'chest', name: 'Frozen Chest', emoji: '🧊', draw: 3 },
    { id: 'my-steal', kind: 'steal', name: 'Sneaky Snowball', emoji: '🤾', from: 'hand' }
  ]
});
