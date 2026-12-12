// Combat rules. Intents are rolled before the player acts, so a turn is a
// planning problem: spend energy on damage, block the number you can see,
// or burn a card's last wick now because the ash is worth more than saving
// it. Every effect reports through `emit` so render.js can float numbers,
// shake sprites and play sounds without the rules knowing about the DOM.

import { cardFx, cardCost, cardName } from './cards.js';
import { encounterFor, makeEnemy, rollIntent } from './enemies.js';
import { hasRelic, heal, pushLog } from './state.js';

export function startCombat(run, kind) {
  const ids = encounterFor(run.rng, run.floor, kind);
  const enemies = ids.map((id) => makeEnemy(run.rng, id, run.floor));
  for (const enemy of enemies) rollIntent(run.rng, enemy, run.floor);
  const combat = {
    kind, enemies, turn: 1,
    drawPile: run.rng.shuffle(run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3 + (hasRelic(run, 'sparewick') ? 1 : 0),
    block: hasRelic(run, 'brasskey') ? 8 : 0,
    str: hasRelic(run, 'ironring') ? 1 : 0,
    dex: hasRelic(run, 'stormglass') ? 1 : 0,
    weak: 0, frail: 0, poison: 0,
    powers: { regen: 0, thorns: hasRelic(run, 'gorsepin') ? 2 : 0, poisonAura: 0, draw: 0, energy: 0 },
    cardsPlayedThisTurn: 0, over: false, won: false,
  };
  run.combat = combat;
  drawCards(run, 5 + (hasRelic(run, 'gullfeather') ? 1 : 0));
  pushLog(run, `${enemies.map((e) => e.name).join(' and ')} block the stairs.`);
  return combat;
}

export function drawCards(run, count) {
  const combat = run.combat;
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      pushLog(run, 'Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    drawn += 1;
  }
  return drawn;
}

function ashCount(run) {
  return run.ash.length * (hasRelic(run, 'ashjar') ? 2 : 1);
}

function damageEnemy(run, enemy, raw, emit, label) {
  const combat = run.combat;
  let amount = raw + combat.str;
  if (combat.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  enemy.flash = Date.now();
  emit({ kind: 'damage', target: enemy.uid, text: dealt > 0 ? `-${dealt}` : 'Blocked', label });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    pushLog(run, `${enemy.name} goes out like a candle.`);
    emit({ kind: 'kill', target: enemy.uid, text: 'SNUFFED' });
  }
  return dealt;
}

function damagePlayer(run, raw, emit, source) {
  const combat = run.combat;
  const blocked = Math.min(combat.block, raw);
  combat.block -= blocked;
  const dealt = raw - blocked;
  run.hp -= dealt;
  run.stats.damageTaken += dealt;
  emit({ kind: 'hurt', target: 'player', text: dealt > 0 ? `-${dealt}` : 'Blocked', label: source });
  return dealt;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

function checkCombatEnd(run) {
  const combat = run.combat;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    return true;
  }
  if (livingEnemies(run).length === 0) {
    combat.over = true;
    combat.won = true;
    return true;
  }
  return false;
}

export function playCard(run, handIndex, targetUid, emit) {
  const combat = run.combat;
  if (!combat || combat.over) return { ok: false, reason: 'No combat.' };
  const card = combat.hand[handIndex];
  if (!card) return { ok: false, reason: 'No card there.' };
  const cost = cardCost(card);
  if (cost > combat.energy) return { ok: false, reason: 'Not enough Energy.' };
  const fx = cardFx(card);
  const targets = fx.aoe
    ? livingEnemies(run)
    : livingEnemies(run).filter((e) => e.uid === targetUid);
  const needsTarget = !fx.aoe && (fx.dmg || fx.poison || fx.weak || fx.vuln);
  if (needsTarget && !targets.length) return { ok: false, reason: 'Choose a target.' };

  combat.hand.splice(handIndex, 1);
  combat.energy -= cost;
  combat.cardsPlayedThisTurn += 1;
  pushLog(run, `You play ${cardName(card)}.`);

  if (fx.selfHp) {
    run.hp -= fx.selfHp;
    emit({ kind: 'hurt', target: 'player', text: `-${fx.selfHp}` });
  }
  if (fx.dmg || fx.ashDmg) {
    const base = (fx.dmg || 0) + (fx.ashDmg ? fx.ashDmg * ashCount(run) : 0);
    for (const enemy of targets) {
      for (let hit = 0; hit < (fx.hits || 1); hit++) {
        if (enemy.hp > 0) damageEnemy(run, enemy, base, emit, cardName(card));
      }
    }
  }
  for (const enemy of targets) {
    if (enemy.hp <= 0) continue;
    if (fx.poison) {
      const applied = fx.poison + (hasRelic(run, 'saltpouch') ? 1 : 0);
      enemy.poison += applied;
      emit({ kind: 'poison', target: enemy.uid, text: `Poison ${applied}` });
    }
    if (fx.weak) { enemy.weak += fx.weak; emit({ kind: 'debuff', target: enemy.uid, text: `Weak ${fx.weak}` }); }
    if (fx.vuln) { enemy.vuln += fx.vuln; emit({ kind: 'debuff', target: enemy.uid, text: `Vuln ${fx.vuln}` }); }
  }
  let blockGain = (fx.block || 0) + (fx.ashBlock ? fx.ashBlock * ashCount(run) : 0);
  if (blockGain > 0) {
    blockGain += combat.dex;
    if (combat.frail > 0) blockGain = Math.floor(blockGain * 0.75);
    combat.block += blockGain;
    emit({ kind: 'block', target: 'player', text: `+${blockGain} Block` });
  }
  if (fx.str) combat.str += fx.str;
  if (fx.dex) combat.dex += fx.dex;
  if (fx.heal) {
    const healed = heal(run, fx.heal);
    if (healed) emit({ kind: 'heal', target: 'player', text: `+${healed} HP` });
  }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.addWick) {
    for (const held of combat.hand) held.wick += fx.addWick;
    emit({ kind: 'wick', target: 'player', text: `Wicks +${fx.addWick}` });
  }
  if (fx.power) {
    for (const [key, value] of Object.entries(fx.power)) {
      if (key === 'str') combat.str += value;
      else if (key === 'dex') combat.dex += value;
      else combat.powers[key] += value;
    }
    emit({ kind: 'power', target: 'player', text: cardName(card) });
  }
  if (fx.draw) drawCards(run, fx.draw);
  if (hasRelic(run, 'lanternfish') && combat.cardsPlayedThisTurn % 3 === 0) {
    drawCards(run, 1);
    pushLog(run, 'The Lanternfish flickers: draw 1.');
  }

  // The wick burns down. At zero the card is ash: gone from the deck for
  // the rest of the run, but counted by every ash-reading card.
  card.wick -= 1;
  if (card.wick <= 0) {
    const deckIndex = run.deck.indexOf(card);
    if (deckIndex >= 0) run.deck.splice(deckIndex, 1);
    run.ash.push(card);
    run.stats.cardsAshed += 1;
    pushLog(run, `${cardName(card)} burns to ash. (${run.ash.length} ashed)`);
    emit({ kind: 'ash', target: 'player', text: `${cardName(card)} ASHED` });
  } else if (fx.exhaust || fx.power) {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }

  checkCombatEnd(run);
  return { ok: true };
}

function enemyActs(run, enemy, emit) {
  const combat = run.combat;
  const intent = enemy.intent;
  if (!intent || enemy.hp <= 0) return;
  pushLog(run, `${enemy.name}: ${intent.label}.`);
  if (intent.kind === 'attack') {
    let perHit = intent.amount;
    if (enemy.weak > 0) perHit = Math.floor(perHit * 0.75);
    for (let hit = 0; hit < intent.hits; hit++) {
      damagePlayer(run, perHit, emit, enemy.name);
      if (combat.powers.thorns > 0 && enemy.hp > 0) {
        enemy.hp -= combat.powers.thorns;
        emit({ kind: 'damage', target: enemy.uid, text: `-${combat.powers.thorns}`, label: 'Thorns' });
        if (enemy.hp <= 0) { enemy.hp = 0; pushLog(run, `${enemy.name} is snuffed on the gorse.`); }
      }
      if (run.hp <= 0) break;
    }
  } else if (intent.kind === 'block') {
    enemy.block += intent.amount;
    emit({ kind: 'block', target: enemy.uid, text: `+${intent.amount} Block` });
  } else if (intent.kind === 'buff') {
    enemy.str += intent.amount;
    emit({ kind: 'power', target: enemy.uid, text: `Strength +${intent.amount}` });
  } else if (intent.kind === 'weak') {
    combat.weak += intent.amount;
    emit({ kind: 'debuff', target: 'player', text: `Weak ${intent.amount}` });
  } else if (intent.kind === 'frail') {
    combat.frail += intent.amount;
    emit({ kind: 'debuff', target: 'player', text: `Frail ${intent.amount}` });
  } else if (intent.kind === 'poison') {
    combat.poison += intent.amount;
    emit({ kind: 'poison', target: 'player', text: `Poison ${intent.amount}` });
  } else if (intent.kind === 'steal') {
    const stolen = Math.min(run.gold, intent.amount);
    run.gold -= stolen;
    emit({ kind: 'gold', target: 'player', text: `-${stolen} gold` });
  } else if (intent.kind === 'heal') {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.amount);
    emit({ kind: 'heal', target: enemy.uid, text: `+${intent.amount} HP` });
  } else if (intent.kind === 'charge') {
    emit({ kind: 'power', target: enemy.uid, text: 'CHARGING' });
  }
}

export function endTurn(run, emit) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  run.stats.turnsPlayed += 1;

  for (const enemy of livingEnemies(run)) {
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      emit({ kind: 'poison', target: enemy.uid, text: `-${enemy.poison} poison` });
      pushLog(run, `Poison eats ${enemy.name} for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.hp = 0; pushLog(run, `${enemy.name} dissolves.`); continue; }
    }
    enemy.block = 0;
    enemyActs(run, enemy, emit);
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (run.hp <= 0) break;
  }
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.frail > 0) combat.frail -= 1;
  if (checkCombatEnd(run)) return;

  combat.turn += 1;
  combat.block = 0;
  combat.energy = 3 + combat.powers.energy;
  combat.cardsPlayedThisTurn = 0;
  if (combat.poison > 0) {
    run.hp -= combat.poison;
    emit({ kind: 'poison', target: 'player', text: `-${combat.poison} poison` });
    combat.poison = Math.max(0, combat.poison - 1);
    if (checkCombatEnd(run)) return;
  }
  if (combat.powers.regen > 0) heal(run, combat.powers.regen);
  if (combat.powers.poisonAura > 0) {
    for (const enemy of livingEnemies(run)) enemy.poison += combat.powers.poisonAura;
  }
  for (const enemy of livingEnemies(run)) rollIntent(run.rng, enemy, run.floor);
  drawCards(run, 5 + combat.powers.draw);
  pushLog(run, `— Turn ${combat.turn} —`);
}
