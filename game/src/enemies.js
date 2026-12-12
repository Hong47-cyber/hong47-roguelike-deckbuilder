// Enemy roster. Each kind has its own intent pattern, so reading the intent
// above a foe tells you what kind of turn you are about to have: block the
// big swing, kill the thief before it runs, race the bell before it buffs.
// `art` picks a hand-drawn SVG silhouette in render.js; `hue` tints it.

export const ENEMIES = [
  { id: 'crab', name: 'Salt Crab', hp: [24, 30], art: 'crab', hue: '#c96f4a',
    moves: [['attack', 7], ['block', 8], ['attack', 9]] },
  { id: 'gull', name: 'Gull Thief', hp: [18, 23], art: 'gull', hue: '#d8d3c3',
    moves: [['steal', 6], ['attack', 6], ['attack', 8]] },
  { id: 'kelphound', name: 'Kelp Hound', hp: [27, 34], art: 'hound', hue: '#5d7a4e',
    moves: [['attack', 6, 2], ['attack', 10], ['weak', 1]] },
  { id: 'fogeel', name: 'Fog Eel', hp: [22, 28], art: 'eel', hue: '#7a8b99',
    moves: [['attack', 5], ['frail', 1], ['attack', 7, 2]] },
  { id: 'jelly', name: 'Glass Jelly', hp: [20, 26], art: 'jelly', hue: '#b98a9e',
    moves: [['poison', 3], ['attack', 6], ['block', 10]] },
  { id: 'moths', name: 'Moth Swarm', hp: [16, 21], art: 'moth', hue: '#cbb37a',
    moves: [['attack', 3, 3], ['attack', 8], ['buff', 2]] },
  { id: 'acolyte', name: 'Brine Acolyte', hp: [30, 38], art: 'acolyte', hue: '#4e7a78',
    moves: [['buff', 2], ['attack', 9], ['heal', 8]] },
  { id: 'bell', name: 'Drowned Bell', hp: [38, 46], art: 'bell', hue: '#8a7a4e',
    moves: [['charge', 0], ['attack', 16], ['block', 12]] },
  { id: 'anchorite', name: 'Rust Anchorite', hp: [42, 52], art: 'anchor', hue: '#9e5f43',
    moves: [['attack', 11], ['block', 14], ['attack', 8, 2]] },
  { id: 'revenant', name: 'Tide Revenant', hp: [36, 45], art: 'ghost', hue: '#93a8a4',
    moves: [['weak', 2], ['attack', 12], ['frail', 1]] },
  { id: 'wreckcaptain', name: 'Wreck Captain', hp: [52, 60], art: 'captain', hue: '#7a4e5d', elite: true,
    moves: [['attack', 12], ['buff', 3], ['attack', 7, 2], ['steal', 10]] },
  { id: 'ninthbell', name: 'Keeper of the Ninth Bell', hp: [64, 74], art: 'bellkeeper', hue: '#6e5a8a', elite: true,
    moves: [['charge', 0], ['attack', 20], ['weak', 2], ['attack', 10, 2]] },
  { id: 'extinguisher', name: 'The Extinguisher', hp: [148, 148], art: 'boss', hue: '#3d4a5c', boss: true,
    moves: [['attack', 14], ['frail', 2], ['attack', 8, 3], ['buff', 3], ['charge', 0], ['attack', 27]] },
];

const BY_ID = new Map(ENEMIES.map((e) => [e.id, e]));
export function enemyDef(id) {
  return BY_ID.get(id);
}

// Which foes can appear on a floor. Later acts hit harder and mix kinds.
export function encounterFor(rng, floor, kind) {
  const act = floor <= 5 ? 1 : floor <= 10 ? 2 : 3;
  if (kind === 'boss') return ['extinguisher'];
  if (kind === 'elite') {
    return act === 1 ? ['wreckcaptain'] : act === 2 ? ['ninthbell'] : [rng.pick(['wreckcaptain', 'ninthbell']), rng.pick(['moths', 'gull'])];
  }
  const early = ['crab', 'gull', 'kelphound', 'fogeel', 'jelly', 'moths'];
  const mid = ['kelphound', 'acolyte', 'bell', 'jelly', 'moths', 'revenant', 'fogeel'];
  const late = ['anchorite', 'revenant', 'bell', 'acolyte', 'kelphound', 'jelly'];
  const pool = act === 1 ? early : act === 2 ? mid : late;
  const count = floor <= 2 ? 1 : rng.weighted([[1, 4], [2, 6], [3, act === 3 ? 2 : 1]]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  return group;
}

export function makeEnemy(rng, id, floor) {
  const def = enemyDef(id);
  const actScale = floor <= 5 ? 0 : floor <= 10 ? 4 : 9;
  const hp = rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : actScale);
  return {
    uid: `${id}-${Math.floor(rng.float() * 1e9)}`,
    id, name: def.name, art: def.art, hue: def.hue,
    elite: Boolean(def.elite), boss: Boolean(def.boss),
    hp, maxHp: hp, block: 0, poison: 0, weak: 0, vuln: 0, str: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, flash: 0,
  };
}

// The intent is rolled before the player acts, so the turn is a planning
// problem: the number above each foe is exactly what will happen.
export function rollIntent(rng, enemy, floor) {
  const def = enemyDef(enemy.id);
  const move = def.moves[enemy.moveIndex % def.moves.length];
  enemy.moveIndex += 1;
  const [kind, amount, hits] = move;
  const actBonus = floor <= 5 ? 0 : floor <= 10 ? 1 : 1;
  const scaled = kind === 'attack' ? amount + actBonus + enemy.str : amount;
  const labels = {
    attack: `Attack ${scaled}${hits ? ` x${hits}` : ''}`,
    block: `Block ${amount}`,
    buff: `Strength +${amount}`,
    weak: `Weaken you ${amount}`,
    frail: `Frail you ${amount}`,
    poison: `Poison you ${amount}`,
    steal: `Steal ${amount} gold`,
    heal: `Heal ${amount}`,
    charge: 'Charging a huge blow',
  };
  enemy.intent = { kind, amount: scaled, hits: hits || 1, label: labels[kind] };
  return enemy.intent;
}
