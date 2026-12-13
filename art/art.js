// Card pictures. Each id below uses art/cards/<id>.webp.
// A card can also set  art: 'art/vikings/axe.png'  directly in its expansion file.
(function () {
  var ids = [
    // core monsters
    'bunny', 'snail', 'pigeon', 'sock'
  ];
  var map = {};
  ids.forEach(function (id) { map[id] = 'art/cards/' + id + '.webp'; });
  TinyHeroes.setArt(map);
})();
