// Relics are the run's permanent furniture: small rules that bend every
// fight after you pick them up. Each one is checked by name in combat.js
// and state.js, so the text here is a promise the engine keeps.

export const RELICS = [
  { id: 'brasskey', name: 'Brass Key', mark: 'Key', text: 'Start each combat with 8 Block.' },
  { id: 'oilcan', name: 'Full Oil Can', mark: 'Oil', text: 'Drafted cards gain +2 Wick.' },
  { id: 'gullfeather', name: 'Gull Feather', mark: 'Feather', text: 'Draw 1 extra card on turn 1.' },
  { id: 'ironring', name: 'Iron Ring', mark: 'Ring', text: 'Start each combat with 1 Strength.' },
  { id: 'saltpouch', name: 'Salt Pouch', mark: 'Salt', text: 'Your Poison applies +1 extra.' },
  { id: 'coinpurse', name: 'Coin Purse', mark: 'Purse', text: 'Combat gold rewards +40%.' },
  { id: 'warmstones', name: 'Warm Stones', mark: 'Stones', text: 'Heal 4 HP after each combat.' },
  { id: 'tidechart', name: 'Tide Chart', mark: 'Chart', text: 'Shop prices are 25% lower.' },
  { id: 'bigheart', name: 'Keeper\u2019s Heart', mark: 'Heart', text: '+14 Max HP (and heal 14).' },
  { id: 'sparewick', name: 'Spare Wick', mark: 'Wick', text: 'Gain 1 Energy on turn 1 of each combat.' },
  { id: 'gorsepin', name: 'Gorse Pin', mark: 'Pin', text: 'Attackers take 2 damage.' },
  { id: 'ashjar', name: 'Jar of Ash', mark: 'Jar', text: 'Ash cards count double for ash effects.' },
  { id: 'stormglass', name: 'Storm Glass', mark: 'Glass', text: 'Start each combat with 1 Dexterity.' },
  { id: 'lanternfish', name: 'Lanternfish', mark: 'Fish', text: 'Every 3rd card you play each turn draws 1.' },
];

const BY_ID = new Map(RELICS.map((r) => [r.id, r]));
export function relicDef(id) {
  return BY_ID.get(id);
}

export function unownedRelics(run) {
  return RELICS.filter((r) => !run.relics.includes(r.id));
}

// Stranger rooms: two honest choices, consequences you can plan around.
export const EVENTS = [
  {
    id: 'shrine', title: 'A Shrine of Burnt Matches',
    body: 'Hundreds of spent matches stand upright in the sand, each one a night somebody kept the light. One space is empty.',
    choices: [
      { label: 'Leave a card\u2019s wick (lose 1 Wick from a random card)', fx: 'burnWick', result: 'The shrine accepts. Something in the dark steps back.' },
      { label: 'Take the offerings (+45 gold)', fx: 'gold45', result: 'The matches lean toward you as you leave. Probably the wind.' },
    ],
  },
  {
    id: 'wreck', title: 'A Wreck on the Rocks',
    body: 'A mail boat, stove in last winter. The hold is flooded, but the strongbox floats.',
    choices: [
      { label: 'Dive for it (lose 8 HP, gain a relic)', fx: 'diveRelic', result: 'Cold, cut, and suddenly richer in the ways that matter.' },
      { label: 'Salvage the deck (+30 gold, heal 4)', fx: 'salvage', result: 'Dry rope, dry biscuit, a little coin. A fair morning.' },
    ],
  },
  {
    id: 'keeper', title: 'The Previous Keeper',
    body: 'Her handwriting fills the ledger margin: "If you are reading this, the light is yours. Mind the ninth bell." A page is folded down.',
    choices: [
      { label: 'Study the page (upgrade a random card)', fx: 'upgradeRandom', result: 'Her notes are better than yours. For now.' },
      { label: 'Rest in her chair (heal 14 HP)', fx: 'heal14', result: 'You dream of calm water and wake steadier.' },
    ],
  },
  {
    id: 'tidepool', title: 'A Tide Pool of Stars',
    body: 'The pool reflects a sky that is not above you. Something bright moves under the surface, patient as interest.',
    choices: [
      { label: 'Reach in (gain a rare card, lose 6 HP)', fx: 'rareCard', result: 'It lets go of the card. It keeps a little of you.' },
      { label: 'Leave it be (heal 8 HP)', fx: 'heal8', result: 'Some lights are not yours to tend.' },
    ],
  },
  {
    id: 'merchant', title: 'A Merchant of Wicks',
    body: '"Wicks, oil, second chances!" He has no boat, no footprints, and excellent prices.',
    choices: [
      { label: 'Buy second chances (pay 40 gold, +2 Wick to all cards)', fx: 'buyWicks', result: 'Every card in your ledger burns a little longer.' },
      { label: 'Sell him your luck (+50 gold, lose 5 Max HP)', fx: 'sellLuck', result: 'He weighs it, nods, and is gone before the fog moves.' },
    ],
  },
  {
    id: 'gulls', title: 'The Gull Parliament',
    body: 'Forty gulls. One agenda item: your lunch. Their speaker tilts her head at your deck.',
    choices: [
      { label: 'Trade lunch for gossip (remove a random card)', fx: 'removeRandom', result: 'The parliament adjourns. Your deck is leaner and your bag is lighter.' },
      { label: 'Stand your ground (lose 5 HP, +35 gold in dropped coins)', fx: 'gullFight', result: 'Victory, of a sort. The coins are real.' },
    ],
  },
];
