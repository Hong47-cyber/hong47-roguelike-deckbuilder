// Non-combat screens: title, card draft, shop, rest, events, treasure and
// the final ledger page. Each one states its choice plainly and shows the
// numbers the choice depends on (gold, HP, wick left) before you commit.

import { cardName, cardDef } from './cards.js';
import { lighthouseArt } from './art.js';
import { cardHtml, esc } from './render.js';
import { relicDef } from './relics.js';
import { deckSummary } from './state.js';

export function titleHtml(run) {
  return `
  <div class="title-wrap">
    <div class="title-left">
      <h1>WICK<br>&amp; <em>LEDGER</em></h1>
      <p class="hook">Every card you play <b>burns its wick down</b>. At zero it is ash —
        gone for the rest of the run. Draft to refuel, spend the last inch wisely,
        and keep the lighthouse lit for <b>16 floors</b> until The Extinguisher comes.</p>
      <div class="title-stats">
        <div><b>47</b>cards to draft</div>
        <div><b>13</b>foes, elites + boss</div>
        <div><b>14</b>relics</div>
        <div><b>16</b>floors, 3 acts</div>
      </div>
      <div class="seed-row">
        <button class="big-btn" data-action="start">LIGHT THE LAMP</button>
        <input id="seed-input" value="${esc(run.seed)}" aria-label="Run seed" maxlength="40">
      </div>
      <p class="title-help">Click a card to play it (attacks then ask for a target), or use keys 1–9.
        Enemy <b>intent</b> is shown before they act — block the number you can see.
        Poison ignores Block; Weak cuts damage; Vulnerable makes hits land half again as hard.
        Ash is not waste: ash-reading cards grow stronger for every card you have burned.</p>
    </div>
    <div class="title-art">${lighthouseArt()}</div>
  </div>`;
}

export function rewardHtml(run) {
  const pending = run.pending;
  const loot = pending.loot.map((line) => `<div>${esc(line)}</div>`).join('');
  const cards = pending.draft.map((card, i) =>
    cardHtml(card, `data-action="draft" data-index="${i}"`)).join('');
  return `
  <div class="center-wrap">
    <h2>${pending.boss ? 'The light holds.' : 'The stairs are clear'}</h2>
    <div class="reward-loot">${loot}</div>
    <p class="sub">Draft <b>one</b> card into your deck — fresh wick included — or skip and keep the deck lean.</p>
    <div class="draft-row">${cards}</div>
    <div style="margin-top:22px"><button class="ghost-btn" data-action="skip-draft">Skip — take nothing</button></div>
    <div class="panel" style="margin-top:20px;width:1080px;padding:12px 18px">
      <div style="font-size:12px;letter-spacing:2px;color:#e8a33d;margin-bottom:7px">
        YOUR DECK NOW — ${run.deck.length} CARDS · ${run.ash.length} ASHED · ${run.relics.length} RELICS</div>
      <div style="font-size:14.5px;line-height:1.55;color:#cfdccf">${run.deck.map((c) => esc(cardName(c))).join(' · ')}</div>
    </div>
  </div>`;
}

export function shopHtml(run) {
  const shop = run.pending.shop;
  const items = shop.cards.map((item, i) => `
    <div class="shop-item">
      ${cardHtml(item.card, `data-action="buy-card" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}`,
        item.sold ? 'unaffordable' : '')}
      <span class="price-tag">${item.sold ? 'SOLD' : `${item.price} gold`}</span>
    </div>`).join('');
  const relic = shop.relic ? relicDef(shop.relic.id) : null;
  return `
  <div class="center-wrap">
    <h2>The Wick Merchant</h2>
    <p class="sub">"Wicks, oil, second chances." You have <b>${run.gold} gold</b>.</p>
    <div class="shop-grid">
      ${items}
      <div class="shop-side">
        ${relic ? `<div class="panel"><b style="color:#f0c46a">${esc(relic.name)}</b><br>${esc(relic.text)}<br>
          <button class="ghost-btn" style="margin-top:10px" data-action="buy-relic"
            ${shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>
            ${shop.relic.sold ? 'SOLD' : `Buy relic — ${shop.relic.price} gold`}</button></div>` : ''}
        <div class="panel">Remove a card from your deck<br>
          <button class="ghost-btn" style="margin-top:10px" data-action="shop-remove"
            ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
            ${shop.removed ? 'Done' : `Remove — ${shop.removePrice} gold`}</button></div>
        <div class="panel">Patch up (+12 HP)<br>
          <button class="ghost-btn" style="margin-top:10px" data-action="shop-heal"
            ${shop.healed || run.gold < shop.healPrice || run.hp >= run.maxHp ? 'disabled' : ''}>
            ${shop.healed ? 'Done' : `Heal — ${shop.healPrice} gold`}</button></div>
        <button class="big-btn" data-action="leave-room">CLIMB ON</button>
      </div>
    </div>
  </div>`;
}

export function deckPickHtml(run, heading, sub, action) {
  const chips = run.deck.map((card, i) => `
    <button class="deck-chip" data-action="${action}" data-index="${i}">
      ${esc(cardName(card))} <small>${cardDef(card.id).type} · wick ${card.wick}${card.up ? ' · upgraded' : ''}</small>
    </button>`).join('');
  return `
  <div class="center-wrap">
    <h2>${esc(heading)}</h2>
    <p class="sub">${esc(sub)}</p>
    <div class="deck-list">${chips}</div>
    <div style="margin-top:24px"><button class="ghost-btn" data-action="cancel-pick">Back</button></div>
  </div>`;
}

export function restHtml(run) {
  const healAmount = Math.floor(run.maxHp * 0.3);
  return `
  <div class="center-wrap">
    <h2>A Landing With a Kettle</h2>
    <p class="sub">The fog presses at the window. You have a little time, and the ledger is open.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal">
        <h3>Rest</h3><p>Sleep in the keeper\u2019s chair. Heal <b>${healAmount} HP</b>
        (now ${run.hp}/${run.maxHp}).</p>
      </button>
      <button class="choice-card" data-action="rest-upgrade">
        <h3>Tend a Card</h3><p>Trim, oil and re-ink one card: <b>upgrade it</b> and restore
        <b>+2 Wick</b>. A card at its last inch can burn bright again.</p>
      </button>
      <button class="choice-card" data-action="rest-wicks">
        <h3>Render Tallow</h3><p>Work through the rest: <b>+1 Wick to every card</b> in your deck,
        but heal nothing.</p>
      </button>
    </div>
  </div>`;
}

export function eventHtml(run) {
  const event = run.pending.event;
  if (run.pending.eventResult) {
    return `
    <div class="center-wrap">
      <h2>${esc(event.title)}</h2>
      <p class="sub">${esc(run.pending.eventResult)}</p>
      <button class="big-btn" data-action="leave-room">CLIMB ON</button>
    </div>`;
  }
  const choices = event.choices.map((choice, i) => `
    <button class="choice-card" data-action="event-choice" data-index="${i}">
      <h3>${i === 0 ? 'First' : 'Or'}</h3><p>${esc(choice.label)}</p>
    </button>`).join('');
  return `
  <div class="center-wrap">
    <h2>${esc(event.title)}</h2>
    <p class="sub">${esc(event.body)}</p>
    <div class="choice-row">${choices}</div>
  </div>`;
}

export function treasureHtml(run) {
  const relic = relicDef(run.pending.relicId);
  return `
  <div class="center-wrap">
    <h2>A Keeper\u2019s Cache</h2>
    <p class="sub">Oilcloth, twine, and something kept dry for whoever climbed this far.</p>
    <div class="panel" style="text-align:center;min-width:420px">
      <div style="font-size:30px;color:#f0c46a;font-weight:bold">${esc(relic.name)}</div>
      <p style="font-size:18px;margin:10px 0">${esc(relic.text)}</p>
      <p style="color:#b9c8c4">+${run.pending.gold} gold found with it.</p>
    </div>
    <div style="margin-top:26px"><button class="big-btn" data-action="take-treasure">TAKE IT &amp; CLIMB</button></div>
  </div>`;
}

export function endHtml(run) {
  const s = run.stats;
  const minutes = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
  const summary = deckSummary(run);
  const rows = [
    ['Floors cleared', `${s.floorsCleared} / 16`],
    ['Fights won', s.fightsWon],
    ['Elites snuffed', s.elitesSlain],
    ['Cards drafted', s.cardsDrafted],
    ['Cards burned to ash', s.cardsAshed],
    ['Deck at the end', `${run.deck.length} (${summary.attack}A ${summary.skill}S ${summary.power}P)`],
    ['Relics carried', run.relics.length],
    ['Damage dealt', s.damageDealt],
    ['Damage taken', s.damageTaken],
    ['Gold earned', s.goldEarned],
    ['Turns played', s.turnsPlayed],
    ['Time on the stairs', `${minutes} min`],
    ['Seed', run.seed],
  ].map(([k, v]) => `<div class="row"><span>${k}</span><b>${esc(v)}</b></div>`).join('');
  return `
  <div class="end-wrap">
    <div>
      <h2>${run.won ? 'THE LIGHT<br>STILL BURNS' : 'THE LIGHT<br>GOES OUT'}</h2>
      <p class="epitaph">${run.won
        ? 'The Extinguisher folds into the fog, and somewhere below a boat turns for home. You write the night up in the ledger, trim every wick, and wait for the next dark.'
        : `On floor ${run.floor} the flame gutters and dies. The ledger keeps what you learned; the next keeper starts with fresh wicks.`}</p>
      <button class="big-btn" data-action="again">LIGHT IT AGAIN</button>
    </div>
    <div class="ledger-table"><h3>FINAL LEDGER ENTRY</h3>${rows}</div>
  </div>`;
}
