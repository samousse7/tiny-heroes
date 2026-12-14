// List of expansions to load, in order. To add one: put its file in this folder and add its id here.
TinyHeroes.manifest = [
  'core',
  'monster-mash',
  'vikings'
];
// Sets that unlock at a set time. Until then they are not loaded and show as "coming soon" with a countdown.
// Times are in UTC: 2026-12-18T04:00:00Z is 3 PM on 18 December in Sydney.
TinyHeroes.releaseAt = {
  vikings: '2026-12-18T04:00:00Z'
};
// Shown on the setup screen as "coming soon" (not playable yet). Rows with an id disappear once that set is loaded.
TinyHeroes.comingSoon = [
  { id: 'vikings', icon: '⛵', name: 'Viking expansion', note: 'Releasing 18 December at 3 PM' },
  { id: 'france', icon: '🥖', name: 'France expansion', note: 'Coming soon' }
];
