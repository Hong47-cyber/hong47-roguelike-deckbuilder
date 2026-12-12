// The card pool. Every card is a lit wick: it can be played only as many
// times as its wick pips, then it burns to ash for the rest of the run.
// Drafting is therefore also refuelling, and ash itself becomes a resource
// that several cards read. `fx` is the whole effect; the rules text on the
// card face is generated from it, so text and behaviour can never disagree.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };
export const RARITY_WICK = { starter: 8, common: 5, uncommon: 5, rare: 4 };

// fx keys: dmg, hits, aoe, block, draw, energy, poison, weak, vuln, str,
// dex, heal, exhaust, ashDmg (per ashed card), ashBlock, addWick (to hand),
// selfHp, power {str, regen, thorns, draw, energy, poisonAura}
export const CARDS = [
  // --- starting deck ---
  { id: 'trim', name: 'Trim the Wick', cost: 1, type: 'attack', rarity: 'starter', fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'shutter', name: 'Close the Shutter', cost: 1, type: 'skill', rarity: 'starter', fx: { block: 5 }, up: { block: 8 } },
  { id: 'flare', name: 'Signal Flare', cost: 1, type: 'attack', rarity: 'starter', fx: { dmg: 4, aoe: true, vuln: 1 }, up: { dmg: 6, vuln: 2 } },
  { id: 'note', name: 'Ledger Note', cost: 0, type: 'skill', rarity: 'starter', fx: { draw: 2, exhaust: true }, up: { draw: 3 } },

  // --- common attacks ---
  { id: 'gullstrike', name: 'Gull Strike', cost: 1, type: 'attack', rarity: 'common', fx: { dmg: 8 }, up: { dmg: 11 } },
  { id: 'harpoon', name: 'Harpoon Throw', cost: 2, type: 'attack', rarity: 'common', fx: { dmg: 14 }, up: { dmg: 19 } },
  { id: 'twinlamp', name: 'Twin Lamps', cost: 1, type: 'attack', rarity: 'common', fx: { dmg: 4, hits: 2 }, up: { dmg: 6 } },
  { id: 'saltcut', name: 'Salt Cut', cost: 1, type: 'attack', rarity: 'common', fx: { dmg: 5, poison: 3 }, up: { dmg: 7, poison: 5 } },
  { id: 'bellring', name: 'Ring the Fog Bell', cost: 1, type: 'attack', rarity: 'common', fx: { dmg: 6, weak: 1 }, up: { dmg: 8, weak: 2 } },
  { id: 'oilslick', name: 'Oil Slick', cost: 1, type: 'attack', rarity: 'common', fx: { dmg: 3, aoe: true, weak: 1 }, up: { dmg: 5, weak: 2 } },
  { id: 'keelhaul', name: 'Keelhaul', cost: 2, type: 'attack', rarity: 'common', fx: { dmg: 11, draw: 1 }, up: { dmg: 15 } },
  { id: 'cinderthrow', name: 'Throw Cinders', cost: 0, type: 'attack', rarity: 'common', fx: { dmg: 4 }, up: { dmg: 6 } },

  // --- common skills ---
  { id: 'oilskin', name: 'Oilskin Coat', cost: 1, type: 'skill', rarity: 'common', fx: { block: 8 }, up: { block: 11 } },
  { id: 'brace', name: 'Brace the Door', cost: 2, type: 'skill', rarity: 'common', fx: { block: 14 }, up: { block: 19 } },
  { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', fx: { block: 4, draw: 2 }, up: { block: 7 } },
  { id: 'kindling', name: 'Kindling', cost: 0, type: 'skill', rarity: 'common', fx: { energy: 1, exhaust: true }, up: { energy: 2 } },
  { id: 'wickdip', name: 'Dip the Wicks', cost: 1, type: 'skill', rarity: 'common', fx: { addWick: 1, draw: 1 }, up: { addWick: 2 } },
  { id: 'brinewash', name: 'Brine Wash', cost: 1, type: 'skill', rarity: 'common', fx: { poison: 5 }, up: { poison: 8 } },
  { id: 'markshoal', name: 'Mark the Shoal', cost: 1, type: 'skill', rarity: 'common', fx: { vuln: 2, draw: 1 }, up: { vuln: 3 } },
  { id: 'hottea', name: 'Keeper\u2019s Tea', cost: 1, type: 'skill', rarity: 'common', fx: { heal: 4, exhaust: true }, up: { heal: 7 } },

  // --- uncommon attacks ---
  { id: 'stormlantern', name: 'Storm Lantern', cost: 2, type: 'attack', rarity: 'uncommon', fx: { dmg: 9, aoe: true }, up: { dmg: 13 } },
  { id: 'anchorfall', name: 'Anchorfall', cost: 3, type: 'attack', rarity: 'uncommon', fx: { dmg: 24 }, up: { dmg: 32 } },
  { id: 'ashblade', name: 'Ashen Blade', cost: 1, type: 'attack', rarity: 'uncommon', fx: { dmg: 5, ashDmg: 2 }, up: { dmg: 8, ashDmg: 3 } },
  { id: 'triplewick', name: 'Three Wicks', cost: 2, type: 'attack', rarity: 'uncommon', fx: { dmg: 5, hits: 3 }, up: { dmg: 7 } },
  { id: 'drownbell', name: 'Drowned Bell', cost: 2, type: 'attack', rarity: 'uncommon', fx: { dmg: 10, weak: 2, vuln: 1 }, up: { dmg: 14, weak: 3 } },
  { id: 'eelbite', name: 'Eel Bite', cost: 1, type: 'attack', rarity: 'uncommon', fx: { dmg: 6, energy: 1 }, up: { dmg: 9 } },
  { id: 'pyre', name: 'Funeral Pyre', cost: 2, type: 'attack', rarity: 'uncommon', fx: { dmg: 16, selfHp: 3 }, up: { dmg: 22 } },

  // --- uncommon skills ---
  { id: 'readash', name: 'Read the Ashes', cost: 1, type: 'skill', rarity: 'uncommon', fx: { ashBlock: 3, draw: 1 }, up: { ashBlock: 5 } },
  { id: 'tallow', name: 'Render Tallow', cost: 1, type: 'skill', rarity: 'uncommon', fx: { energy: 2, selfHp: 2 }, up: { energy: 3 } },
  { id: 'glasswall', name: 'Wall of Glass', cost: 2, type: 'skill', rarity: 'uncommon', fx: { block: 12, draw: 2 }, up: { block: 16 } },
  { id: 'longwatch', name: 'The Long Watch', cost: 1, type: 'skill', rarity: 'uncommon', fx: { block: 6, str: 1 }, up: { block: 9, str: 2 } },
  { id: 'netmending', name: 'Mend the Nets', cost: 1, type: 'skill', rarity: 'uncommon', fx: { heal: 3, block: 6 }, up: { heal: 5, block: 9 } },
  { id: 'fogbank', name: 'Fog Bank', cost: 2, type: 'skill', rarity: 'uncommon', fx: { block: 9, aoe: true, weak: 2 }, up: { block: 13, weak: 3 } },
  { id: 'deepbreath', name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', fx: { draw: 3, exhaust: true }, up: { draw: 4 } },

  // --- powers ---
  { id: 'steadyflame', name: 'Steady Flame', cost: 1, type: 'power', rarity: 'uncommon', fx: { power: { str: 2 } }, up: { power: { str: 3 } } },
  { id: 'ironshutters', name: 'Iron Shutters', cost: 1, type: 'power', rarity: 'uncommon', fx: { power: { dex: 2 } }, up: { power: { dex: 3 } } },
  { id: 'thornhedge', name: 'Gorse Hedge', cost: 1, type: 'power', rarity: 'common', fx: { power: { thorns: 3 } }, up: { power: { thorns: 5 } } },
  { id: 'slowmending', name: 'Slow Mending', cost: 2, type: 'power', rarity: 'uncommon', fx: { power: { regen: 3 } }, up: { power: { regen: 5 } } },
  { id: 'brineaura', name: 'Brine Aura', cost: 1, type: 'power', rarity: 'uncommon', fx: { power: { poisonAura: 2 } }, up: { power: { poisonAura: 3 } } },
  { id: 'brightledger', name: 'Bright Ledger', cost: 2, type: 'power', rarity: 'rare', fx: { power: { draw: 1 } }, up: { cost: 1 } },
  { id: 'secondlamp', name: 'Second Lamp', cost: 2, type: 'power', rarity: 'rare', fx: { power: { energy: 1 } }, up: { cost: 1 } },

  // --- rare attacks & skills ---
  { id: 'lastlight', name: 'The Last Light', cost: 3, type: 'attack', rarity: 'rare', fx: { dmg: 18, aoe: true, vuln: 2 }, up: { dmg: 24, vuln: 3 } },
  { id: 'widowmaker', name: 'Widowmaker', cost: 2, type: 'attack', rarity: 'rare', fx: { dmg: 20, weak: 1 }, up: { dmg: 27 } },
  { id: 'phoenixwick', name: 'Phoenix Wick', cost: 1, type: 'skill', rarity: 'rare', fx: { addWick: 3, draw: 2, exhaust: true }, up: { addWick: 4, draw: 3 } },
  { id: 'fullledger', name: 'The Full Ledger', cost: 2, type: 'skill', rarity: 'rare', fx: { draw: 4, energy: 1 }, up: { draw: 5, energy: 2 } },
  { id: 'ashstorm', name: 'Ash Storm', cost: 2, type: 'attack', rarity: 'rare', fx: { dmg: 6, aoe: true, ashDmg: 2 }, up: { dmg: 9, ashDmg: 3 } },
  { id: 'keepersoath', name: 'Keeper\u2019s Oath', cost: 2, type: 'skill', rarity: 'rare', fx: { block: 10, str: 2, heal: 4 }, up: { block: 14, str: 3, heal: 6 } },
];

const BY_ID = new Map(CARDS.map((c) => [c.id, c]));
export function cardDef(id) {
  return BY_ID.get(id);
}

// A card instance in a deck: definition id, upgraded flag, wick left.
export function makeCardInstance(id, wickBonus = 0) {
  const def = cardDef(id);
  return { id, up: false, wick: (def.wick ?? RARITY_WICK[def.rarity]) + wickBonus };
}

export function cardFx(instance) {
  const def = cardDef(instance.id);
  if (!instance.up || !def.up) return { ...def.fx };
  const merged = { ...def.fx, ...def.up };
  if (def.fx.power || def.up.power) merged.power = { ...(def.fx.power || {}), ...(def.up.power || {}) };
  return merged;
}

export function cardCost(instance) {
  const def = cardDef(instance.id);
  return instance.up && def.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}

export function cardName(instance) {
  const def = cardDef(instance.id);
  return def.name + (instance.up ? '+' : '');
}

export function cardNeedsTarget(instance) {
  const fx = cardFx(instance);
  if (fx.aoe) return false;
  return Boolean(fx.dmg || fx.poison || fx.weak || fx.vuln);
}

// Rules text generated from fx so the face always matches the engine.
export function describeCard(instance) {
  const fx = cardFx(instance);
  const parts = [];
  if (fx.dmg) {
    const hits = fx.hits || 1;
    parts.push(`Deal ${fx.dmg}${hits > 1 ? ` damage ${hits} times` : ' damage'}${fx.aoe ? ' to ALL enemies' : ''}.`);
  }
  if (fx.ashDmg) parts.push(`+${fx.ashDmg} damage per ashed card${fx.aoe ? ' (all enemies)' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.ashBlock) parts.push(`Gain ${fx.ashBlock} Block per ashed card.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${fx.aoe ? ' to ALL' : ''}.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.dex) parts.push(`Gain ${fx.dex} Dexterity.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.addWick) parts.push(`Restore ${fx.addWick} Wick to every card in hand.`);
  if (fx.selfHp) parts.push(`Lose ${fx.selfHp} HP.`);
  if (fx.power) {
    const p = fx.power;
    if (p.str) parts.push(`Gain ${p.str} Strength.`);
    if (p.dex) parts.push(`Gain ${p.dex} Dexterity.`);
    if (p.thorns) parts.push(`Attackers take ${p.thorns} damage.`);
    if (p.regen) parts.push(`Heal ${p.regen} HP each turn.`);
    if (p.poisonAura) parts.push(`ALL enemies gain ${p.poisonAura} Poison each turn.`);
    if (p.draw) parts.push('Draw 1 extra card each turn.');
    if (p.energy) parts.push('Gain 1 extra Energy each turn.');
  }
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function draftPool() {
  return CARDS.filter((c) => c.rarity !== 'starter');
}
