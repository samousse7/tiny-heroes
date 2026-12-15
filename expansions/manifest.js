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
