// Run state: the keeper, the deck, the map, and the ledger of what the
// climb has cost so far. Screens read this; combat and rooms mutate it
// through the helpers here so gold/HP/relic rules live in one place.

import { makeRng } from './rng.js';
import { makeCardInstance, draftPool, cardDef } from './cards.js';
import { generateMap } from './mapgen.js';
import { unownedRelics } from './relics.js';

export function newRun(seedWord) {
  const rng = makeRng(seedWord);
  const deck = [
    ...Array.from({ length: 4 }, () => makeCardInstance('trim')),
    ...Array.from({ length: 4 }, () => makeCardInstance('shutter')),
    makeCardInstance('flare'),
    makeCardInstance('note'),
  ];
  return {
    seed: seedWord,
    rng,
    screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | end
    hp: 76, maxHp: 76, gold: 99,
    deck, ash: [], relics: [],
    map: generateMap(rng),
    currentNodeId: null, floor: 0,
    combat: null, pending: null, log: [],
    stats: {
      floorsCleared: 0, fightsWon: 0, elitesSlain: 0, cardsDrafted: 0,
      cardsAshed: 0, damageDealt: 0, damageTaken: 0, goldEarned: 0,
      turnsPlayed: 0, startedAt: Date.now(),
    },
    won: false, message: '',
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount) {
  run.gold += amount;
  if (amount > 0) run.stats.goldEarned += amount;
}

export function gainRelic(run, relicId) {
  if (!relicId || hasRelic(run, relicId)) return null;
  run.relics.push(relicId);
  if (relicId === 'bigheart') {
    run.maxHp += 14;
    heal(run, 14);
  }
  return relicId;
}

export function randomUnownedRelic(run) {
  const pool = unownedRelics(run);
  return pool.length ? run.rng.pick(pool).id : null;
}

// Draft choices lean common early, richer later; elites always offer at
// least one uncommon-or-better card so the risk reads on the reward screen.
export function rollDraft(run, { elite = false, boss = false } = {}) {
  const act = run.floor <= 5 ? 1 : run.floor <= 10 ? 2 : 3;
  const rareChance = boss ? 0.6 : elite ? 0.28 : 0.07 + act * 0.03;
  const uncommonChance = elite ? 0.55 : 0.3 + act * 0.04;
  const pool = draftPool();
  const picks = [];
  let guard = 0;
  while (picks.length < 3 && guard++ < 200) {
    const roll = run.rng.float();
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + uncommonChance ? 'uncommon' : 'common';
    const options = pool.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (options.length) picks.push(run.rng.pick(options).id);
  }
  const wickBonus = hasRelic(run, 'oilcan') ? 2 : 0;
  return picks.map((id) => makeCardInstance(id, wickBonus));
}

export function addCardToDeck(run, instance) {
  run.deck.push(instance);
  run.stats.cardsDrafted += 1;
}

export function deckSummary(run) {
  const counts = { attack: 0, skill: 0, power: 0 };
  for (const card of run.deck) counts[cardDef(card.id).type] += 1;
  return counts;
}

export function pushLog(run, line) {
  run.log.push(line);
  if (run.log.length > 40) run.log.splice(0, run.log.length - 40);
}
