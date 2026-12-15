# Making an expansion

Every set of cards lives in its own file in `expansions/`. The game loads the files listed in `expansions/manifest.js`, and players can switch each expansion on or off on the New game screen.

## Add a new expansion in 3 steps

1. Copy `expansions/_template.js` to a new file, for example `expansions/vikings.js`.
2. Change the `id` (same as the file name, here `vikings`), the `name`, the `icon` and the cards.
3. Add `'vikings'` to the list in `expansions/manifest.js`, then upload both files to GitHub.

If a card has a mistake, the game skips that card and lists the problem on the New game screen. The rest of the expansion still loads.

A good expansion for 2 players has at least 15 monsters, about 25 other Door cards and about 35 Treasure cards. The game needs at least 10 monsters in total across the chosen expansions.

## The expansion file

```js
TinyHeroes.addExpansion({
  id: 'vikings',                 // unique, same as the file name
  name: 'Vikings',
  icon: '⚔️',                    // shown on every card of this set
  description: 'Longships, frost giants and very hairy helmets.',
  tags: { frosty: 'Frosty' },    // optional new monster tags (see "Tags")
  cards: [ /* cards */ ]
});
```

## Fields every card has

| Field | Meaning |
|---|---|
| `id` | Unique id across all expansions, lowercase, for example `frost-giant` |
| `kind` | One of the kinds below |
| `name` | Card name |
| `emoji` | Picture used until real art exists |
| `count` | How many copies (default 1, max 10) |
| `art` | Optional picture file, for example `art/vikings/frost-giant.png` |

## Door cards

**monster**: `level` (1 to 20), `treasure` (treasures won), `lose` (list of effects when you fail to run away), `flavor` (a funny line), and optional specials:
- `tags: ['frosty']` marks the monster for items and classes that care about it
- `noHelp: true` means nobody can help against it
- `noEscape: true` means you can never run away
- `runBonus: 2` adds to (or with `-1`, takes from) the run-away roll
- `ignoresLevel: 3` means it won't chase players of level 3 or less
- `vsClass: { knight: 3 }` gives it +3 against that class

Monsters of level 10 or more give 2 levels instead of 1.

**booster** (played on a monster during a fight): `power` (for example `5` or `-5`) and `treasure` (extra or fewer treasures), or `double: true` to double its level and treasures.

**curse**: `effects` (list of effects, see below). Thrown at the opponent, or hits you if drawn when opening the door.

**class**: `classId` (shared by copies, used by `vsClass`) and `powers`:
- `{ t: 'winTies' }` wins ties
- `{ t: 'flee', n: 3 }` runs away on 3 or more
- `{ t: 'bonus', n: 2 }` +2 in every fight
- `{ t: 'bonus', n: 2, alone: true }` +2 when fighting without help
- `{ t: 'bonus', n: 3, tag: 'frosty' }` +3 against monsters with that tag
- `{ t: 'treasure', n: 1 }` 1 extra treasure after each win
- `{ t: 'discard', n: 2, max: 3 }` discard up to 3 cards in a fight, +2 each
- `{ t: 'shield' }` the first time each turn a monster catches you, its bad stuff is blocked
- `{ t: 'loner' }` can never ask for help (combine with a bonus)
- `{ t: 'rune' }` peek at the next door before opening it, and once per turn send it to the bottom of the deck
- `{ t: 'team', n: 4 }` +4 in any fight where someone helps (as the hero or the helper)
- `{ t: 'chef', n: 3 }` food cards (oneshots with `food: true`) give +3 extra
- `{ t: 'mime' }` each turn, the first card another player plays to make your monster stronger is blocked
- `{ t: 'charm', max: 99 }` once per turn, play a monster from your hand on your side; its level (up to `max`) is added to yours
- `{ t: 'wrap', max: 8 }` after a win, a beaten monster of level `max` or less becomes a +3 Mummy Pet (if your pet slot is empty or weaker)
- `{ t: 'riddle' }` once per fight, roll: on 5 or 6 the monsters run away, you get their treasure but no level
- `{ t: 'command', gift: 2 }` help can't be refused (except in the fight that would win the game); the helper gets `gift` treasures

**event** (a lucky break): `effects` from `{ t: 'level' }`, `{ t: 'treasure', n: 2 }`, `{ t: 'door', n: 1 }`.
Two special events:
- `{ t: 'tomb', n: 3, trap: [{ t: 'bestItem' }] }` a Tomb Room: roll the die, 3-6 draws `n` treasures, 1-2 applies the `trap` (same effects as a curse)
- `{ t: 'sandstorm' }` everyone passes one random card to the player on their left

**wander**: adds a monster from your hand to any fight. No other fields.

## Treasure cards

**equip**: `slot` (`head`, `armor`, `feet`, `hand`, `pet`), `bonus`, `gold` (selling value), and optional `hands: 2` (two-handed), `runBonus: 2` (helps run away), `vs: { frosty: 3 }` (+3 more against that tag).

**oneshot** (potion): `bonus` (+N to either side in any fight; add `food: true` for the Chef) or `effect` (`'escape'`, `'reroll'` or `'sleep'`), and `gold`.

**levelup**: go up 1 level. No other fields.

**chest**: draw treasures, `draw: 2` by default.

**steal**: `from: 'hand'` (a random card) or `from: 'item'` (a random equipped item).

## Effects (for monster `lose` and curse `effects`)

| Effect | Meaning |
|---|---|
| `{ t: 'level', n: 1 }` | Lose levels |
| `{ t: 'cards', n: 2 }` | Discard random cards |
| `{ t: 'item', slot: 'head' }` | Lose an item: `head`, `armor`, `feet` or `hands` |
| `{ t: 'bestItem' }` | Lose your best item |
| `{ t: 'class' }` | Lose your class |
| `{ t: 'dazed', n: 3 }` | Minus N in your next fight |
| `{ t: 'stealItem' }` | Opponent takes your best item |
| `{ t: 'drainLevel' }` | Lose 1 level, opponent gains it |
| `{ t: 'giveCards', n: 2 }` | Give random cards to the opponent |

## Tags

Tags group monsters, like `spooky` in the base game. Declare the display name in `tags` at the top of the file, put the tag on monsters, then make items (`vs`) and classes (`bonus` with `tag`) that are stronger against them. Tags are shared between expansions, so a Vikings item with `vs: { spooky: 2 }` also works on the base game's ghosts.

## Card art

Put pictures in `art/` (one folder per expansion is tidy, for example `art/vikings/`). Then either add `art: 'art/vikings/frost-giant.png'` to the card, or list it in `art/art.js`. Square pictures work best.

## Testing (optional)

With Node installed: `node tests/sim.js` loads every expansion, prints any problems and plays hundreds of computer-vs-computer games.

## Prompt to create an expansion with an AI

Paste this, plus the contents of this file and `expansions/_template.js`:

> Create a new expansion file for my card game "Tiny Heroes, Big Loot", following the format in EXPANSIONS.md exactly. Theme: **Vikings**. Kid-friendly silly humour for a 7-year-old, no gore. Make about 20 monsters (levels 1 to 18, a few with tags and specials), 4 boosters, 6 curses, 2 classes with 2 copies each, 3 events, 2 wander cards, 20 equipment cards (including 2 pets), 8 potions, 4 level-up cards, 1 chest and 2 steal cards. Every id must be unique and start with `vk-`. Output only the JavaScript file.
