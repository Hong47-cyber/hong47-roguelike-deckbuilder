// Rendering: pure functions from run state to HTML. Clicks are reported via
// data-action attributes and handled in main.js, so this file never mutates
// the game — it only makes the state legible at a glance: intents big,
// energy unmissable, wick pips on every card face.

import { cardDef, cardCost, cardName, describeCard, RARITY_WICK } from './cards.js';
import { keeperSprite, foeSprite, cardMotif } from './art.js';
import { ACT_NAMES, ROOM_LABELS, actOfFloor, reachableNodes, TOTAL_FLOORS } from './mapgen.js';
import { relicDef } from './relics.js';
import { deckSummary } from './state.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

export function wickPips(card) {
  const def = cardDef(card.id);
  const full = Math.max(card.wick, def.wick ?? RARITY_WICK[def.rarity]);
  let pips = '';
  for (let i = 0; i < Math.min(full, 8); i++) {
    pips += `<span class="wick-pip${i < card.wick ? '' : ' spent'}"></span>`;
  }
  return pips;
}

export function cardHtml(card, attrs = '', extraClass = '') {
  const def = cardDef(card.id);
  return `
  <button class="card ${def.type} ${def.rarity === 'rare' ? 'rare' : ''} ${extraClass}" ${attrs}
    aria-label="${esc(cardName(card))}, cost ${cardCost(card)}">
    <span class="cost">${cardCost(card)}</span>
    <span class="card-name">${esc(cardName(card))}</span>
    <span class="card-art">${cardMotif(def.type)}</span>
    <span class="card-type">${def.type}</span>
    <span class="card-text">${esc(describeCard(card))}</span>
    <span class="wick-row">${wickPips(card)}<span>Wick ${card.wick}</span>
      <span class="rarity-tag">${def.rarity}</span></span>
  </button>`;
}

export function topbarHtml(run) {
  if (run.screen === 'title') {
    return `<span class="brand">WICK &amp; LEDGER</span>
      <span class="where">a lighthouse deckbuilder · every card burns down</span>
      <span class="seed-tag" style="margin-left:auto">16 floors · 3 acts · 1 boss</span>`;
  }
  const act = actOfFloor(Math.max(1, run.floor));
  const summary = deckSummary(run);
  const relics = run.relics.map((id) => {
    const relic = relicDef(id);
    return `<span class="relic-chip" title="${esc(relic.name)}: ${esc(relic.text)}">${esc(relic.mark)}</span>`;
  }).join('');
  return `
    <span class="brand">WICK &amp; LEDGER</span>
    <span class="where">${ACT_NAMES[act - 1]} · Floor ${run.floor}/${TOTAL_FLOORS}</span>
    <span class="hud-stat"><span class="hpbar"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
      <span>HP ${run.hp}/${run.maxHp}</span></span></span>
    <span class="hud-stat">Gold <b>${run.gold}</b></span>
    <span class="hud-stat">Deck <b>${run.deck.length}</b> <span style="color:#7e938f">(${summary.attack}A ${summary.skill}S ${summary.power}P)</span></span>
    <span class="hud-stat">Ash <b>${run.ash.length}</b></span>
    <span class="relic-row">${relics || '<span class="seed-tag">no relics yet</span>'}</span>
    <span class="seed-tag">seed ${esc(run.seed)}</span>`;
}

function statusChips(fighter, isPlayer) {
  const chips = [];
  if (!isPlayer && fighter.block > 0) chips.push(`<span class="status-chip block">Block ${fighter.block}</span>`);
  if (fighter.poison > 0) chips.push(`<span class="status-chip poison">Poison ${fighter.poison}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="status-chip weak">Weak ${fighter.weak}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="status-chip vuln">Vulnerable ${fighter.vuln}</span>`);
  if (fighter.frail > 0) chips.push(`<span class="status-chip frail">Frail ${fighter.frail}</span>`);
  if (fighter.str > 0) chips.push(`<span class="status-chip str">Strength +${fighter.str}</span>`);
  if (isPlayer && fighter.dex > 0) chips.push(`<span class="status-chip str">Dexterity +${fighter.dex}</span>`);
  if (isPlayer && fighter.powers) {
    const p = fighter.powers;
    if (p.regen) chips.push(`<span class="status-chip poison">Regen ${p.regen}</span>`);
    if (p.thorns) chips.push(`<span class="status-chip weak">Thorns ${p.thorns}</span>`);
    if (p.poisonAura) chips.push(`<span class="status-chip poison">Brine Aura ${p.poisonAura}</span>`);
    if (p.draw) chips.push(`<span class="status-chip block">+1 draw/turn</span>`);
    if (p.energy) chips.push(`<span class="status-chip str">+1 Energy/turn</span>`);
  }
  return chips.join('');
}

function intentHtml(enemy) {
  if (enemy.hp <= 0 || !enemy.intent) return '<div class="intent calm">snuffed</div>';
  const kind = enemy.intent.kind;
  const cls = kind === 'attack' ? '' : kind === 'charge' ? 'charge' : 'calm';
  const verb = { attack: 'INTENT', charge: 'INTENT' }[kind] || 'INTENT';
  return `<div class="intent ${cls}">${verb}: ${esc(enemy.intent.label)}</div>`;
}

export function combatHtml(run, ui) {
  const combat = run.combat;
  const foes = combat.enemies.map((enemy) => `
    <div class="foe ${enemy.boss ? 'boss' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${ui.selected !== null && enemy.hp > 0 ? 'targetable' : ''}"
         data-action="target" data-uid="${enemy.uid}" data-foe="${enemy.uid}">
      ${intentHtml(enemy)}
      <div class="sprite">${foeSprite(enemy.art, enemy.hue)}</div>
      <div class="foe-name">${esc(enemy.name)}${enemy.elite ? ' · ELITE' : ''}${enemy.boss ? ' · BOSS' : ''}</div>
      <div class="foe-hp"><div style="width:${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%"></div>
        <span>${enemy.hp} / ${enemy.maxHp} HP</span></div>
      <div class="status-row">${statusChips(enemy, false)}</div>
    </div>`).join('');

  const hand = combat.hand.map((card, i) => {
    const afford = cardCost(card) <= combat.energy;
    return cardHtml(card,
      `data-action="card" data-index="${i}" title="Key ${i + 1}"`,
      `${afford ? '' : 'unaffordable'} ${ui.selected === i ? 'selected' : ''}`);
  }).join('');

  const logLines = run.log.slice(-11).map((line) =>
    `<div class="${line.startsWith('—') ? 'turn-line' : ''}">${esc(line)}</div>`).join('');

  return `
  <div class="combat-wrap">
    <div class="arena">
      <div class="keeper" data-foe="player">
        <div class="sprite">${keeperSprite()}</div>
        <div class="keeper-plate">
          <div class="foe-name">The Keeper</div>
          <div class="foe-hp"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
            <span>${run.hp} / ${run.maxHp} HP</span></div>
          ${combat.block > 0 ? `<span class="block-badge">Block ${combat.block}</span>` : ''}
          <div class="status-row">${statusChips(combat, true)}</div>
        </div>
      </div>
      <div class="foes">${foes}</div>
      <aside class="log-panel"><h3>THE LEDGER</h3>${logLines}
        <div style="border-top:2px solid #334a56;margin-top:10px;padding-top:8px">
          <h3>READ THE INTENT</h3>
          <div>Block stops the number shown. Poison ignores Block.</div>
          <div>Weak: foe deals 25% less. Vulnerable: foe takes 50% more.</div>
          <div style="color:#f0c46a">Ash pile: ${run.ash.length} card${run.ash.length === 1 ? '' : 's'} burned — ash cards feed on it.</div>
        </div>
      </aside>
    </div>
    <div class="hand-zone">
      ${ui.selected !== null ? '<div class="target-hint">Choose a target — or press Esc</div>' : ''}
      <div class="energy-orb"><b>${combat.energy}</b><span>ENERGY</span></div>
      <div class="pile-stack"><div class="pile">${combat.drawPile.length}</div>Draw pile</div>
      <div class="hand">${hand || '<p style="color:#b9c8c4;font-size:17px">Hand empty — end the turn.</p>'}</div>
      <div class="pile-stack"><div class="pile">${combat.discardPile.length}</div>Discard</div>
      <div class="pile-stack ash"><div class="pile">${run.ash.length}</div>Ash (gone)</div>
      <div class="end-turn-zone">
        <div class="turn-tag">Turn ${combat.turn} · Floor ${run.floor} ${combat.kind === 'boss' ? '· BOSS' : combat.kind === 'elite' ? '· ELITE' : ''}</div>
        <button class="end-turn" data-action="end-turn">END TURN</button>
        <div class="turn-tag">keys 1–${Math.min(9, combat.hand.length)} play · E ends turn</div>
      </div>
    </div>
  </div>`;
}

const ROOM_GLYPHS = {
  combat: 'X', elite: '!', rest: 'Z', shop: '$', event: '?', treasure: 'C', boss: 'B',
};

export function mapHtml(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const width = 1212;
  const height = 452;
  const pos = (node) => {
    const x = 46 + (node.floor - 1) * ((width - 110) / (TOTAL_FLOORS - 1));
    const siblings = run.map[node.floor - 1].length;
    const spread = siblings === 1 ? 0 : (node.slot / (siblings - 1) - 0.5) * 300;
    return { x, y: height / 2 + spread };
  };
  let edges = '';
  for (const floor of run.map) {
    for (const node of floor) {
      const from = pos(node);
      for (const nextId of node.next) {
        const target = run.map.flat().find((n) => n.id === nextId);
        const to = pos(target);
        const live = reachable.has(nextId) && node.id === run.currentNodeId;
        edges += `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
          stroke="${live ? '#e8a33d' : '#3d5563'}" stroke-width="${live ? 4 : 2.5}" stroke-dasharray="${live ? '' : '6 5'}"/>`;
      }
    }
  }
  const nodes = run.map.flat().map((node) => {
    const { x, y } = pos(node);
    const cls = [
      'map-node', node.type,
      node.visited ? 'visited' : '',
      node.id === run.currentNodeId ? 'current' : '',
      reachable.has(node.id) ? 'reachable' : '',
    ].join(' ');
    return `<button class="${cls}" style="left:${x}px;top:${y}px"
      ${reachable.has(node.id) ? `data-action="room" data-id="${node.id}"` : 'disabled'}
      title="Floor ${node.floor}: ${ROOM_LABELS[node.type]}">
      <span class="glyph">${ROOM_GLYPHS[node.type]}</span>${ROOM_LABELS[node.type]}
    </button>`;
  }).join('');

  return `
  <div class="map-wrap">
    <div class="map-head">
      <h2>Choose the next room</h2>
      <p>Every card you play burns its wick down — draft to refuel, rest to mend, and do not let the light go out before floor 16.</p>
    </div>
    <div class="act-bands">
      <div style="width:${(5 / TOTAL_FLOORS) * 100}%">${ACT_NAMES[0]}</div>
      <div style="width:${(5 / TOTAL_FLOORS) * 100}%">${ACT_NAMES[1]}</div>
      <div style="width:${(6 / TOTAL_FLOORS) * 100}%">${ACT_NAMES[2]} — the boss waits</div>
    </div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      <span><b>X</b> Fight — draft 1 of 3 cards</span>
      <span><b>!</b> Elite — relic + richer draft</span>
      <span><b>Z</b> Rest — heal or upgrade</span>
      <span><b>$</b> Shop — cards, relic, removal</span>
      <span><b>?</b> Event</span>
      <span><b>C</b> Cache — free relic</span>
      <span><b>B</b> Boss — The Extinguisher</span>
    </div>
  </div>`;
}
