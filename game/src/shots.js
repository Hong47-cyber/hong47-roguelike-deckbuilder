// Screenshot setups (?shot=1..4). These build real run states through the
// same constructors and combat starter the game uses — a mid-run elite
// fight, the branching map, an elite draft, and the boss — so what is
// photographed is exactly what a player would see.

import { makeCardInstance } from './cards.js';
import { makeEnemy } from './enemies.js';
import { startCombat } from './combat.js';
import { gainRelic, rollDraft, pushLog } from './state.js';
import { nodeById } from './mapgen.js';

function stockedDeck(ids) {
  return ids.map((id) => makeCardInstance(id));
}

function arrangeHand(run, handIds) {
  const combat = run.combat;
  const hand = [];
  for (const id of handIds) {
    const at = combat.drawPile.findIndex((c) => c.id === id && !hand.includes(c));
    if (at >= 0) hand.push(combat.drawPile.splice(at, 1)[0]);
  }
  combat.discardPile = combat.drawPile.splice(0, 4);
  combat.hand = hand;
}

function coverCombat(run) {
  run.floor = 8;
  run.hp = 54; run.gold = 137;
  run.deck = stockedDeck([
    'trim', 'trim', 'shutter', 'shutter', 'flare', 'note', 'harpoon', 'saltcut',
    'oilskin', 'ashblade', 'readash', 'stormlantern', 'steadyflame', 'wickdip',
    'bellring', 'glasswall', 'eelbite', 'lastlight',
  ]);
  run.deck.find((c) => c.id === 'harpoon').up = true;
  run.ash = stockedDeck(['cinderthrow', 'trim', 'kindling']);
  run.stats.cardsAshed = 3;
  for (const id of ['brasskey', 'oilcan', 'ironring', 'warmstones']) gainRelic(run, id);
  startCombat(run, 'elite');
  const captain = makeEnemy(run.rng, 'wreckcaptain', 8);
  captain.hp = 41; captain.maxHp = 64; captain.poison = 4; captain.vuln = 2;
  captain.intent = { kind: 'attack', amount: 9, hits: 2, label: 'Attack 9 x2' };
  const acolyte = makeEnemy(run.rng, 'acolyte', 8);
  acolyte.hp = 26; acolyte.maxHp = 38; acolyte.block = 8; acolyte.str = 2;
  acolyte.intent = { kind: 'attack', amount: 11, hits: 1, label: 'Attack 11' };
  run.combat.enemies = [captain, acolyte];
  run.combat.turn = 4;
  run.combat.energy = 3;
  run.combat.block = 9;
  run.combat.str = 2;
  arrangeHand(run, ['ashblade', 'harpoon', 'readash', 'shutter', 'stormlantern', 'wickdip']);
  run.combat.hand[0].wick = 1;
  run.log = [];
  pushLog(run, 'Wreck Captain (ELITE) and Brine Acolyte block the stairs.');
  pushLog(run, 'You play Signal Flare. Both foes Vulnerable.');
  pushLog(run, 'Poison eats Wreck Captain for 4.');
  pushLog(run, 'Brine Acolyte: Strength +2.');
  pushLog(run, 'Cinder Throw burns to ash. (3 ashed)');
  pushLog(run, '— Turn 4 —');
  run.screen = 'combat';
}

function midRunMap(run) {
  run.floor = 7;
  run.hp = 58; run.gold = 121;
  run.deck = stockedDeck([
    'trim', 'trim', 'trim', 'shutter', 'shutter', 'flare', 'note', 'harpoon',
    'saltcut', 'oilskin', 'ashblade', 'bellring', 'wickdip', 'steadyflame', 'eelbite',
  ]);
  run.ash = stockedDeck(['cinderthrow', 'trim']);
  for (const id of ['brasskey', 'gullfeather', 'coinpurse']) gainRelic(run, id);
  // Walk a plausible path so visited/current/reachable read clearly.
  let node = run.map[0][0];
  for (let floor = 1; floor <= 7; floor++) {
    node.visited = true;
    run.currentNodeId = node.id;
    if (floor < 7) node = nodeById(run.map, node.next[0]);
  }
  run.screen = 'map';
}

function eliteDraft(run) {
  run.floor = 10;
  run.hp = 47; run.gold = 186;
  run.deck = stockedDeck([
    'trim', 'trim', 'shutter', 'shutter', 'flare', 'harpoon', 'saltcut', 'oilskin',
    'ashblade', 'readash', 'stormlantern', 'steadyflame', 'bellring', 'glasswall',
  ]);
  run.ash = stockedDeck(['cinderthrow', 'kindling', 'trim', 'note']);
  for (const id of ['brasskey', 'oilcan', 'saltpouch', 'ashjar']) gainRelic(run, id);
  const draft = ['lastlight', 'phoenixwick', 'ashstorm'].map((id) => makeCardInstance(id, 2));
  run.pending = {
    draft, boss: false,
    loot: ['+64 gold', 'Relic: Jar of Ash', 'Elite snuffed', 'Catch breath +3 HP'],
  };
  run.screen = 'reward';
}

function bossCombat(run) {
  run.floor = 16;
  run.hp = 63; run.gold = 214;
  run.deck = stockedDeck([
    'trim', 'shutter', 'flare', 'harpoon', 'ashblade', 'readash', 'stormlantern',
    'steadyflame', 'glasswall', 'lastlight', 'widowmaker', 'fullledger', 'ashstorm',
    'keepersoath', 'secondlamp', 'saltcut', 'bellring', 'eelbite', 'wickdip', 'oilskin',
  ]);
  run.deck.find((c) => c.id === 'lastlight').up = true;
  run.ash = stockedDeck(['cinderthrow', 'kindling', 'trim', 'note', 'gullstrike', 'shutter']);
  for (const id of ['bigheart', 'oilcan', 'ironring', 'ashjar', 'lanternfish']) gainRelic(run, id);
  run.hp = 63;
  startCombat(run, 'boss');
  const boss = run.combat.enemies[0];
  boss.hp = 118; boss.poison = 6; boss.vuln = 1; boss.str = 3;
  boss.intent = { kind: 'charge', amount: 0, hits: 1, label: 'Charging a huge blow (30 next)' };
  run.combat.turn = 6;
  run.combat.energy = 4;
  run.combat.block = 12;
  run.combat.str = 3;
  run.combat.powers.thorns = 3;
  arrangeHand(run, ['lastlight', 'ashstorm', 'keepersoath', 'fullledger', 'ashblade', 'shutter']);
  run.log = [];
  pushLog(run, 'The Extinguisher fills the lamp room doorway.');
  pushLog(run, 'You play Steady Flame. Strength +2.');
  pushLog(run, 'Poison eats The Extinguisher for 6.');
  pushLog(run, 'The Extinguisher: Strength +3.');
  pushLog(run, '— Turn 6 —');
  run.screen = 'combat';
}

export function applyShot(run, shot) {
  if (shot === 1) coverCombat(run);
  else if (shot === 2) midRunMap(run);
  else if (shot === 3) eliteDraft(run);
  else if (shot === 4) bossCombat(run);
  return run;
}
