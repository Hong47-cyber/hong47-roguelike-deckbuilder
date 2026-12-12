// Boot and routing. Owns the current run, turns clicks/keys into rules
// calls (combat.js, state.js), and re-renders after every change. Room
// entry, rewards, shop stock and event consequences live here because they
// are the seams between screens rather than rules of any one screen.

import { newRun, hasRelic, heal, gainGold, gainRelic, randomUnownedRelic, rollDraft, addCardToDeck, pushLog } from './state.js';
import { startCombat, playCard, endTurn, livingEnemies } from './combat.js';
import { cardNeedsTarget, cardName, makeCardInstance, draftPool } from './cards.js';
import { nodeById } from './mapgen.js';
import { EVENTS, relicDef } from './relics.js';
import { topbarHtml, combatHtml, mapHtml } from './render.js';
import { titleHtml, rewardHtml, shopHtml, restHtml, eventHtml, treasureHtml, endHtml, deckPickHtml } from './screens.js';
import { applyShot } from './shots.js';
import { randomSeedWord } from './rng.js';
import { sfx } from './audio.js';

const screenEl = document.getElementById('screen');
const topbarEl = document.getElementById('topbar');
const floatersEl = document.getElementById('floaters');
const toastEl = document.getElementById('toast');

let run = newRun(randomSeedWord());
let ui = { selected: null };
let pendingEvents = [];
let toastTimer = 0;

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
if (shot >= 1 && shot <= 4) {
  run = applyShot(newRun(params.get('seed') || 'ember-harbor-317'), shot);
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function emit(event) {
  pendingEvents.push(event);
}

function flushFloaters() {
  const events = pendingEvents;
  pendingEvents = [];
  events.forEach((event, i) => {
    const anchor = document.querySelector(`[data-foe="${event.target}"]`);
    if (!anchor) return;
    const stage = document.getElementById('stage').getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const scale = stage.width / 1280;
    const floater = document.createElement('div');
    floater.className = `floater ${event.kind}`;
    floater.textContent = event.text;
    floater.style.left = `${(rect.left - stage.left) / scale + rect.width / scale / 2}px`;
    floater.style.top = `${(rect.top - stage.top) / scale + 26 + (i % 3) * 30}px`;
    floater.style.animationDelay = `${i * 0.09}s`;
    floatersEl.appendChild(floater);
    setTimeout(() => floater.remove(), 1500 + i * 90);
    if (event.kind === 'damage' || event.kind === 'hurt') {
      anchor.classList.add('hit');
      setTimeout(() => anchor.classList.remove('hit'), 340);
    }
  });
  const kinds = new Set(events.map((e) => e.kind));
  if (kinds.has('ash')) sfx.ash();
  else if (kinds.has('hurt')) sfx.hurt();
  else if (kinds.has('damage')) sfx.hit();
  else if (kinds.has('block')) sfx.block();
  else if (kinds.has('poison')) sfx.poison();
}

function render() {
  topbarEl.innerHTML = topbarHtml(run);
  const views = {
    title: () => titleHtml(run),
    map: () => mapHtml(run),
    combat: () => combatHtml(run, ui),
    reward: () => rewardHtml(run),
    shop: () => shopHtml(run),
    rest: () => restHtml(run),
    event: () => eventHtml(run),
    treasure: () => treasureHtml(run),
    end: () => endHtml(run),
    pick: () => deckPickHtml(run, run.pending.heading, run.pending.sub, run.pending.action),
  };
  screenEl.innerHTML = (views[run.screen] || views.title)();
  flushFloaters();
}

function finishFloor() {
  run.stats.floorsCleared = Math.max(run.stats.floorsCleared, run.floor);
  ui.selected = null;
  run.screen = 'map';
  render();
}

function combatReward() {
  const kind = run.combat.kind;
  run.stats.fightsWon += 1;
  if (kind === 'elite') run.stats.elitesSlain += 1;
  if (kind === 'boss') {
    run.won = true;
    run.stats.floorsCleared = 16;
    run.screen = 'end';
    sfx.win();
    render();
    return;
  }
  const loot = [];
  let gold = kind === 'elite' ? run.rng.int(45, 65) : run.rng.int(18, 30);
  if (hasRelic(run, 'coinpurse')) gold = Math.round(gold * 1.4);
  gainGold(run, gold);
  loot.push(`+${gold} gold`);
  if (kind === 'elite') {
    const relicId = randomUnownedRelic(run);
    if (relicId) {
      gainRelic(run, relicId);
      loot.push(`Relic: ${relicDef(relicId).name}`);
    }
    loot.push('Elite snuffed');
  }
  const breath = heal(run, 3);
  if (breath) loot.push(`Catch breath +${breath} HP`);
  if (hasRelic(run, 'warmstones')) {
    const healed = heal(run, 4);
    if (healed) loot.push(`Heal ${healed} (Warm Stones)`);
  }
  run.pending = { draft: rollDraft(run, { elite: kind === 'elite' }), loot, boss: false };
  run.screen = 'reward';
  sfx.coin();
  render();
}

function afterCombatIfOver() {
  if (!run.combat || !run.combat.over) return false;
  if (run.combat.won) {
    combatReward();
  } else {
    run.won = false;
    run.screen = 'end';
    sfx.lose();
    render();
  }
  return true;
}

function enterRoom(node) {
  node.visited = true;
  run.currentNodeId = node.id;
  run.floor = node.floor;
  ui.selected = null;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
    run.screen = 'combat';
    if (node.type !== 'combat') sfx.bell();
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    run.pending = { shop: makeShopStock() };
    run.screen = 'shop';
  } else if (node.type === 'event') {
    run.pending = { event: run.rng.pick(EVENTS), eventResult: '' };
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const relicId = randomUnownedRelic(run);
    if (!relicId) {
      gainGold(run, 80);
      toast('Cache: +80 gold (every relic already carried)');
      finishFloor();
      return;
    }
    run.pending = { relicId, gold: run.rng.int(20, 40) };
    run.screen = 'treasure';
  }
  render();
}

function price(base) {
  return hasRelic(run, 'tidechart') ? Math.round(base * 0.75) : base;
}

function makeShopStock() {
  const pool = run.rng.shuffle(draftPool());
  const cards = pool.slice(0, 4).map((def) => ({
    card: makeCardInstance(def.id, hasRelic(run, 'oilcan') ? 2 : 0),
    price: price(def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 95 : 55),
    sold: false,
  }));
  const relicId = randomUnownedRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: price(160), sold: false } : null,
    removePrice: price(75), removed: false,
    healPrice: price(50), healed: false,
  };
}

function applyEventChoice(choice) {
  const fx = choice.fx;
  if (fx === 'gold45') gainGold(run, 45);
  else if (fx === 'salvage') { gainGold(run, 30); heal(run, 4); }
  else if (fx === 'heal14') heal(run, 14);
  else if (fx === 'heal8') heal(run, 8);
  else if (fx === 'gullFight') { run.hp = Math.max(1, run.hp - 5); gainGold(run, 35); }
  else if (fx === 'burnWick') {
    const card = run.rng.pick(run.deck);
    card.wick = Math.max(1, card.wick - 1);
  } else if (fx === 'diveRelic') {
    run.hp = Math.max(1, run.hp - 8);
    const relicId = randomUnownedRelic(run);
    if (relicId) gainRelic(run, relicId); else gainGold(run, 70);
  } else if (fx === 'upgradeRandom') {
    const options = run.deck.filter((c) => !c.up);
    if (options.length) run.rng.pick(options).up = true;
  } else if (fx === 'rareCard') {
    run.hp = Math.max(1, run.hp - 6);
    const rares = draftPool().filter((c) => c.rarity === 'rare');
    addCardToDeck(run, makeCardInstance(run.rng.pick(rares).id, hasRelic(run, 'oilcan') ? 2 : 0));
  } else if (fx === 'buyWicks') {
    if (run.gold < 40) { toast('Not enough gold — he shrugs and waits.'); return false; }
    run.gold -= 40;
    for (const card of run.deck) card.wick += 2;
  } else if (fx === 'sellLuck') {
    gainGold(run, 50);
    run.maxHp = Math.max(30, run.maxHp - 5);
    run.hp = Math.min(run.hp, run.maxHp);
  } else if (fx === 'removeRandom') {
    if (run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
  }
  run.pending.eventResult = choice.result;
  sfx.coin();
  return true;
}

function tryPlayCard(index, targetUid) {
  const card = run.combat.hand[index];
  if (!card) return;
  if (targetUid === undefined && cardNeedsTarget(card) && livingEnemies(run).length > 0) {
    ui.selected = ui.selected === index ? null : index;
    sfx.click();
    render();
    return;
  }
  const target = targetUid ?? (livingEnemies(run)[0] || {}).uid;
  const result = playCard(run, index, target, emit);
  if (!result.ok) {
    toast(result.reason);
    return;
  }
  ui.selected = null;
  sfx.cardPlay();
  render();
  afterCombatIfOver();
}

const actions = {
  start() {
    sfx.unlock();
    const seedInput = document.getElementById('seed-input');
    const seed = (seedInput && seedInput.value.trim()) || randomSeedWord();
    run = newRun(seed);
    run.screen = 'map';
    sfx.bell();
    render();
  },
  again() {
    run = newRun(randomSeedWord());
    ui.selected = null;
    render();
  },
  room(el) {
    const node = nodeById(run.map, el.dataset.id);
    if (node) enterRoom(node);
  },
  card(el) {
    tryPlayCard(Number(el.dataset.index));
  },
  target(el) {
    if (ui.selected !== null) tryPlayCard(ui.selected, el.dataset.uid);
  },
  'end-turn'() {
    ui.selected = null;
    endTurn(run, emit);
    sfx.draw();
    render();
    afterCombatIfOver();
  },
  draft(el) {
    const card = run.pending.draft[Number(el.dataset.index)];
    addCardToDeck(run, card);
    toast(`${cardName(card)} added to your deck`);
    sfx.coin();
    finishFloor();
  },
  'skip-draft'() {
    finishFloor();
  },
  'buy-card'(el) {
    const item = run.pending.shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    addCardToDeck(run, item.card);
    sfx.coin();
    render();
  },
  'buy-relic'() {
    const item = run.pending.shop.relic;
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    gainRelic(run, item.id);
    sfx.coin();
    render();
  },
  'shop-remove'() {
    run.pending = {
      ...run.pending, heading: 'Remove a Card', action: 'remove-pick', returnTo: 'shop',
      sub: `The merchant will burn one card from your ledger for ${run.pending.shop.removePrice} gold.`,
    };
    run.screen = 'pick';
    render();
  },
  'shop-heal'() {
    const shop = run.pending.shop;
    if (shop.healed || run.gold < shop.healPrice) return;
    run.gold -= shop.healPrice;
    shop.healed = true;
    heal(run, 12);
    sfx.coin();
    render();
  },
  'remove-pick'(el) {
    run.deck.splice(Number(el.dataset.index), 1);
    run.gold -= run.pending.shop.removePrice;
    run.pending.shop.removed = true;
    run.screen = 'shop';
    sfx.ash();
    render();
  },
  'rest-heal'() {
    heal(run, Math.floor(run.maxHp * 0.3));
    finishFloor();
  },
  'rest-wicks'() {
    for (const card of run.deck) card.wick += 1;
    toast('+1 Wick to every card in your deck');
    finishFloor();
  },
  'rest-upgrade'() {
    run.pending = {
      heading: 'Tend a Card', action: 'upgrade-pick', returnTo: 'rest',
      sub: 'Choose a card to upgrade. It also regains +2 Wick.',
    };
    run.screen = 'pick';
    render();
  },
  'upgrade-pick'(el) {
    const card = run.deck[Number(el.dataset.index)];
    card.up = true;
    card.wick += 2;
    toast(`${cardName(card)} upgraded, wick restored`);
    finishFloor();
  },
  'cancel-pick'() {
    run.screen = run.pending.returnTo || 'map';
    render();
  },
  'event-choice'(el) {
    const choice = run.pending.event.choices[Number(el.dataset.index)];
    if (applyEventChoice(choice)) render();
  },
  'take-treasure'() {
    gainRelic(run, run.pending.relicId);
    gainGold(run, run.pending.gold);
    sfx.coin();
    finishFloor();
  },
  'leave-room'() {
    finishFloor();
  },
};

document.addEventListener('click', (event) => {
  sfx.unlock();
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (run.screen === 'title' && event.key === 'Enter') { actions.start(); return; }
  if (run.screen !== 'combat') return;
  if (event.key === 'Escape') { ui.selected = null; render(); return; }
  if (event.key.toLowerCase() === 'e' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
    return;
  }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < run.combat.hand.length) tryPlayCard(index);
});

// Small probe surface for automated playtests: read-only summary + the run.
window.__wickLedger = {
  get run() { return run; },
  state() {
    return {
      screen: run.screen, floor: run.floor, hp: run.hp, maxHp: run.maxHp,
      gold: run.gold, deck: run.deck.length, ash: run.ash.length,
      relics: run.relics.length, won: run.won,
      combat: run.combat ? {
        turn: run.combat.turn, energy: run.combat.energy, block: run.combat.block,
        hand: run.combat.hand.length,
        enemies: run.combat.enemies.map((e) => ({ name: e.name, hp: e.hp, intent: e.intent && e.intent.label })),
        over: run.combat.over,
      } : null,
      stats: { ...run.stats },
    };
  },
};

render();
