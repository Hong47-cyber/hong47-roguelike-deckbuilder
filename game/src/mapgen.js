// The climb: 16 floors in three acts, drawn left to right so the whole run
// — and the boss waiting at the end of it — is visible before you commit.
// Each floor offers a branching choice of rooms; edges show where a room
// can take you next, so picking a rest now may cost you the shop later.

export const TOTAL_FLOORS = 16;
export const ACT_NAMES = ['Act I · The Shingle', 'Act II · The Fog Stairs', 'Act III · The Lamp Room'];

export function actOfFloor(floor) {
  return floor <= 5 ? 1 : floor <= 10 ? 2 : 3;
}

export const ROOM_LABELS = {
  combat: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop',
  event: 'Event', treasure: 'Cache', boss: 'BOSS',
};

function roomTypeFor(rng, floor, slot) {
  if (floor === TOTAL_FLOORS) return 'boss';
  if (floor === 1) return 'combat';
  if (floor === 5 || floor === 10 || floor === 15) return slot === 0 ? 'elite' : rng.weighted([['rest', 3], ['shop', 2], ['combat', 2]]);
  if (floor === 14) return rng.weighted([['rest', 4], ['shop', 3], ['treasure', 1]]);
  return rng.weighted([
    ['combat', 46], ['event', 16], ['rest', 12],
    ['shop', 10], ['treasure', 6], ['elite', floor >= 4 ? 10 : 0],
  ]);
}

export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= TOTAL_FLOORS; floor++) {
    const count = floor === TOTAL_FLOORS || floor === 1 ? 2 : rng.weighted([[2, 4], [3, 6], [4, 2]]);
    const nodes = [];
    for (let slot = 0; slot < count; slot++) {
      nodes.push({
        id: `f${floor}s${slot}`, floor, slot,
        type: floor === TOTAL_FLOORS && slot > 0 ? 'rest' : roomTypeFor(rng, floor, slot),
        next: [], visited: false,
      });
    }
    if (floor === TOTAL_FLOORS) nodes.length = 1;
    floors.push(nodes);
  }
  // Wire edges: every node reaches 1-2 nodes on the next floor, and every
  // node on the next floor is reachable from somewhere (no dead rooms).
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f];
    const there = floors[f + 1];
    for (const node of here) {
      const near = there
        .map((t, i) => ({ t, d: Math.abs(i / Math.max(1, there.length - 1) - node.slot / Math.max(1, here.length - 1)) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(near[0].t.id);
      if (near[1] && rng.chance(0.55)) node.next.push(near[1].t.id);
    }
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        rng.pick(here).next.push(target.id);
      }
    }
    for (const node of here) node.next = [...new Set(node.next)];
  }
  return floors;
}

export function nodeById(map, id) {
  for (const floor of map) {
    for (const node of floor) if (node.id === id) return node;
  }
  return null;
}

export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const current = nodeById(run.map, run.currentNodeId);
  if (!current) return [];
  return current.next.map((id) => nodeById(run.map, id)).filter(Boolean);
}
