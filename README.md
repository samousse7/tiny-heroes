# Tiny Heroes, Big Loot

A silly dungeon card game for 2 to 4 players, inspired by Munchkin. Open doors, fight monsters, grab loot, and be the first to reach level 10.

- 2 to 4 players on one tablet: any mix of people and computer players
- 192 cards: monsters, curses, classes, pets, items, potions and more
- In English

Play it here: https://samousse7.github.io/tiny-heroes/

## Play offline (Home Screen app)

On iPad or iPhone, open the game in Safari, tap Share, then "Add to Home Screen". It opens full screen like an app and works without internet once it has been opened online.

After changing any game file (code, cards or art), run `python3 tools/build_sw.py` before pushing, so devices download the new version.

## Play on 2 devices

On the title screen, tap "Play on 2 devices". One device taps "Host a game" and shows a 4-letter room code; the other taps "Join a game" and types it. Both need to be online. The free PeerJS matchmaking server (peerjs.com) only introduces the two devices; game moves then travel directly between them. PeerJS is included in `js/vendor/` (MIT licence).
