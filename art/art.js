// Card pictures. Each id below uses art/cards/<id>.webp.
// A card can also set  art: 'art/vikings/axe.png'  directly in its expansion file.
(function () {
  var ids = [
    // core monsters
    'bunny', 'snail', 'pigeon', 'sock', 'frog', 'crab', 'hedgehog', 'bat',
    'mushroom', 'skeleton', 'ghost', 'goblin', 'spider', 'zombie', 'wolf', 'ogre',
    'witch', 'croc', 'robot', 'mammoth', 'unicorn', 'kraken', 'trex', 'dragon',
    // monster mash monsters
    'duck', 'mouse', 'worm', 'ant', 'chick', 'jelly', 'raccoon', 'parrot',
    'bee', 'candle', 'cactus', 'mummy', 'scorpion', 'pumpkin', 'shark', 'vampire',
    'gorilla', 'boar', 'snake', 'storm', 'genie', 'eagle', 'stonehead', 'eyeball',
    'snowman', 'lizard', 'captain', 'alien', 'ufo', 'clown', 'troll', 'volcano',
    'whale', 'shadow', 'roboarm', 'tornado',
    // core gear
    'cap', 'goggles', 'helmet', 'crown', 'pajamas', 'pots',
    // core potions, bonus, helpers, classes
    'fizzy', 'glitter', 'banana', 'invis', 'dice', 'cloud',
    'cake', 'tidy', 'hug', 'veggies', 'star', 'coin',
    'legend', 'clover', 'chest', 'grumpy', 'giant', 'sleepy',
    'c_class', 'c_sticky', 'wander', 'knight', 'wizard', 'rogue',
    'c_rain', 'c_wind', 'c_toast', 'c_pocket', 'c_rust', 'c_hiccup',
    'cape', 'shiny', 'slippers', 'boots', 'sneakers', 'woodsword',
    'frisbee', 'wand', 'pan', 'fork', 'hammer', 'bow',
    // monster mash cards
    'tophat', 'viking', 'flowers', 'garlic', 'raincoat', 'barrel',
    'onesie', 'box', 'ballet', 'skates', 'rocket', 'umbrella',
    'pony', 'cookie', 'icecream', 'chili', 'rainbow', 'firework',
    'waterpistol', 'puppy', 'kitten', 'owl', 'turtle', 'hamster',
    'flashlight', 'boomerang', 'teddy', 'trident', 'spoon', 'guitar',
    'juice', 'bubble', 'smoke', 'horseshoe', 'lullaby', 'glove',
    'sticker', 'teeth', 'puddles', 'pancakes', 'highfive', 'cupcake',
    'c_slip', 'c_nap', 'net', 'bard', 'hunter', 'barbarian',
    'mom', 'hungry', 'armored', 'tiny', 'e_fountain', 'e_nap',
    'e_room', 'e_shop', 'e_picnic',
    'c_skunk', 'c_frog', 'c_magnet', 'c_thief', 'c_oops', 'c_moths',
    // vikings
    'v_puffin', 'v_lemming', 'v_tomte', 'v_goat', 'v_seagull', 'v_reindeer', 'v_walrus', 'v_bear',
    'v_icebat', 'v_owl', 'v_draugr', 'v_wolves', 'v_lindworm', 'v_ghostship', 'v_icetroll', 'v_yulecat',
    'v_polarbear', 'v_ravens', 'v_avalanche', 'v_trollmum', 'v_nixie', 'v_frostgiant', 'v_loki',
    'v_serpent', 'v_draugrking', 'v_fenrir', 'v_icedragon', 'v_jotunn', 'v_hel', 'v_rooster',
    'v_horned', 'v_furhat', 'v_braids', 'v_winged', 'v_cloak', 'v_chainmail',
    'v_apron', 'v_dragonvest', 'v_snowboots', 'v_skis', 'v_bigboots', 'v_shield',
    'v_axe', 'v_oar', 'v_hammer', 'v_torch', 'v_fireaxe', 'v_fishsword',
    'v_harpoon', 'v_p_raven', 'v_p_goat', 'v_p_husky', 'v_p_cat', 'v_hook',
    'v_soup', 'v_cocoa', 'v_rune', 'v_smorg', 'v_thunder', 'v_fog',
    'v_bones', 'v_horn', 'v_fingers', 'v_chest', 'v_snowfort', 'v_bigfish',
    'v_rowed', 'v_beard', 'v_saga', 'v_b_frost', 'v_b_wolves', 'v_b_seasick',
    'v_b_cousin', 'v_c_beard', 'v_c_sea', 'v_c_oar', 'v_c_helmet', 'v_c_fish',
    'v_c_norns', 'v_c_prank', 'v_c_storm', 'v_e_feast', 'v_e_lights', 'v_e_raid',
    'v_e_sauna', 'v_e_hoard', 'v_wander', 'v_berserker', 'v_shieldmaiden', 'v_runecaster',
    // france
    'f_pigeon', 'f_escargot', 'f_dahu', 'f_cheese', 'f_poodle', 'f_korrigans', 'f_geese',
    'f_gargoyle', 'f_dough', 'f_pig', 'f_bees', 'f_swan', 'f_wolf', 'f_skeletons',
    'f_drac', 'f_ghost', 'f_armour', 'f_mistral', 'f_loupgarou', 'f_chef', 'f_melusine',
    'f_cake', 'f_cyclists', 'f_tide', 'f_gevaudan', 'f_eiffel', 'f_tarasque', 'f_badfairy',
    'f_gargantua',
    'f_ogre', 'f_beret', 'f_chefhat', 'f_plumehat', 'f_beehat', 'f_stripes', 'f_cape',
    'f_onions', 'f_knightarmour', 'f_espadrilles', 'f_clogs', 'f_sevenleague', 'f_baguette', 'f_rapier',
    'f_crepepan', 'f_umbrella', 'f_whisk', 'f_lance', 'f_cheeseshield', 'f_rollingpin', 'f_p_gnome',
    'f_p_poodle', 'f_p_rooster', 'f_p_mouse', 'f_net', 'f_croissant', 'f_crepe', 'f_macarons',
    'f_platter', 'f_eclair', 'f_flour',
    'f_petanque', 'f_accordion', 'f_pickpocket', 'f_chest', 'f_tour', 'f_baked',
    'f_climb', 'f_petanquewin', 'f_bonjour', 'f_b_garlic', 'f_b_beret', 'f_b_lunch',
    'f_b_family', 'f_c_cheese', 'f_c_strike', 'f_c_rain', 'f_c_beret', 'f_c_baguette',
    'f_c_louvre', 'f_c_roundabout', 'f_c_paperwork', 'f_e_bastille', 'f_e_lavender', 'f_e_market',
    'f_e_bakery', 'f_e_vault', 'f_wander', 'f_musketeer', 'f_chefclass', 'f_mime',
    // egypt (not released yet)
    'e_sphinx', 'e_ghostboat', 'e_golem', 'e_serpent', 'e_mummypet',
    'e_scarab', 'e_camel', 'e_mummytot', 'e_templecat', 'e_ibis', 'e_cobra', 'e_jackals',
    'e_baboons', 'e_hippo', 'e_croc', 'e_scorpion', 'e_mummy', 'e_vultures', 'e_glyphs',
    'e_obelisk', 'e_beetle', 'e_quicksand', 'e_mummymum', 'e_djinn', 'e_catstatue', 'e_band',
    'e_sandgiant', 'e_bennu', 'e_crocking', 'e_colossus', 'e_mummyking',
    'e_nemes', 'e_pith', 'e_catmask', 'e_lotus', 'e_wraps', 'e_collar',
    'e_tunic', 'e_crocarmour', 'e_sandals', 'e_camelboots', 'e_wingsandals', 'e_khopesh',
    'e_crook', 'e_flute', 'e_spear', 'e_sling', 'e_scarabshield', 'e_mirror',
    'e_bow', 'e_p_kitten', 'e_p_monkey', 'e_p_scarab', 'e_p_falcon', 'e_rope',
    'e_dates', 'e_honeycake', 'e_bread', 'e_banquet', 'e_elixir', 'e_sandcloud',
    'e_gamepiece', 'e_perfume', 'e_monkeyhands', 'e_chest', 'e_minipyramid', 'e_hieroglyphs',
    'e_camelrace', 'e_nile', 'e_riddlewin', 'e_b_sand', 'e_b_wrapped', 'e_b_nap',
    'e_b_twin', 'e_c_sand', 'e_c_sunburn', 'e_c_curse', 'e_c_lost', 'e_c_spit',
    'e_oasis', 'e_wander', 'e_charmer', 'e_mummymaker', 'e_sphinxclass', 'e_pharaoh',
    'e_c_mirage', 'e_c_tangled', 'e_tomb1', 'e_tomb2', 'e_tomb3', 'e_sandstorm'
  ];
  var map = {};
  ids.forEach(function (id) { map[id] = 'art/cards/' + id + '.webp'; });
  // cards that share a picture
  map.wander2 = map.wander; map.mummypet = map.e_mummypet; map.chest2 = map.chest;
  TinyHeroes.setArt(map);
})();
