/* WIRED v0.58 — shared FFA network geometry, aligned with VS AI tree layout.
 * Pure visual coordinates only: never mutates equipment, IDs, connections or rules.
 */
(function(root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WiredFFALayout = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const CARD_WIDTH = 72;
  const CARD_HEIGHT = 112;
  const COLUMN_GAP = 42; // room for the 106-unit powered platform
  // Card status + multi-issue labels must fit between equipment tiers.
  const ROW_STEP = 184;
  const MARGIN = 24;
  const MIN_WIDTH = 590;
  const MIN_HEIGHT = 458;
  const isCable = type => type === 'cable2' || type === 'cable3';
  const tier = type => type === 'switch' ? 0 : isCable(type) ? 1 : type === 'computer' ? 2 : 3;

  function layoutNetwork(player) {
    const equipment = player.equipment || [];
    const byId = new Map(equipment.map(node => [node.id, node]));
    const childMap = new Map();
    for (const node of equipment) {
      const group = childMap.get(node.parent) || [];
      group.push(node);
      childMap.set(node.parent, group);
    }
    // Match VS AI: connected branches are laid out as trees, rather than
    // sorting all cards into unrelated rows. Sort roots in equipment-tier order
    // so floating cards follow the built network instead of displacing it.
    // All independent floating roots share the top row; descendants are offset
    // by connection depth, keeping detached PCs aligned with root switches.
    const roots = equipment.filter(node => node.type === 'switch' || node.parent == null || !byId.has(node.parent))
      .sort((a,b) => tier(a.type) - tier(b.type));
    const positions = new Map();
    const covered = new Set();
    let cursor = MARGIN + CARD_WIDTH/2;
    let maxDepth = 0;
    function place(node, depth, ancestors) {
      if (covered.has(node.id) || ancestors.has(node.id)) return null;
      covered.add(node.id);
      const path = new Set(ancestors);
      path.add(node.id);
      const children = (childMap.get(node.id) || []).filter(child => !path.has(child.id) && !covered.has(child.id));
      const logicalRow = Math.max(tier(node.type), depth);
      const centers = children.map(child => place(child, logicalRow + 1, path)).filter(x => x !== null);
      let x;
      if (centers.length) x = (centers[0] + centers[centers.length - 1]) / 2;
      else { x = cursor; cursor += CARD_WIDTH + COLUMN_GAP; }
      positions.set(node.id, { x: x - CARD_WIDTH/2, y: MARGIN + logicalRow*ROW_STEP, n: node });
      maxDepth = Math.max(maxDepth, logicalRow);
      return x;
    }
    for (const node of roots) place(node, 0, new Set());
    // Broken/cyclic data still renders without hanging the board.
    for (const node of equipment) if (!covered.has(node.id)) place(node, 0, new Set());
    // v0.70: Follow Solo's vertical floating alignment. A disconnected Cable
    // or Computer is still rendered in its equipment tier, but it may reuse
    // a Switch's horizontal column. Do NOT modify parent IDs or connections.
    // Move entire floating subtrees together so genuine attached children
    // retain their alignment. Occupied spots at the same row cannot overlap.
    const disconnectedRoots = roots.filter(n => n.type !== 'switch');
    function subtreeIds(rootId) {
      const ids = new Set();
      const visit = id => {
        if(ids.has(id)) return;
        ids.add(id);
        for(const child of (childMap.get(id) || [])) if(positions.has(child.id)) visit(child.id);
      };
      visit(rootId);
      return ids;
    }
    const switchColumns = roots.filter(n => n.type === 'switch' && positions.has(n.id))
      .map(n => positions.get(n.id).x).sort((a,b)=>a-b);
    const stride = CARD_WIDTH + COLUMN_GAP;
    for(const root of disconnectedRoots) {
      const point = positions.get(root.id);
      if(!point) continue;
      const subtree = subtreeIds(root.id);
      const candidates = [...switchColumns];
      const leftmost = switchColumns.length ? switchColumns[0] : MARGIN;
      // Extend to additional columns only when same-tier positions require it.
      for(let i=0;i<equipment.length+2;i++) candidates.push(leftmost+i*stride);
      let chosen = point.x;
      for(const targetX of candidates) {
        const delta = targetX - point.x;
        const collision = [...subtree].some(id => {
          const moved = positions.get(id);
          if(!moved) return false;
          return [...positions.entries()].some(([otherId,other]) =>
            !subtree.has(otherId) && moved.y === other.y &&
            Math.abs(moved.x + delta - other.x) < stride - 1);
        });
        if(!collision) { chosen=targetX; break; }
      }
      const shift = chosen-point.x;
      for(const id of subtree) if(positions.has(id)) positions.get(id).x += shift;
    }
    // Recalculate bounds after stacking disconnected cards into shared columns.
    const minX = positions.size ? Math.min(...[...positions.values()].map(p=>p.x)) : MARGIN;
    const maxRight = positions.size ? Math.max(...[...positions.values()].map(p=>p.x+CARD_WIDTH)) : 2*MARGIN;
    const naturalWidth = Math.max(2*MARGIN,maxRight-minX+2*MARGIN);
    const width = Math.max(MIN_WIDTH,naturalWidth);
    const centerOffset=(width-naturalWidth)/2 + MARGIN - minX;
    for(const point of positions.values()) point.x += centerOffset;
    const depth = Math.max(2,maxDepth); // fixed three-tier canvas: no scale jump on first Cable/Computer
    const height = Math.max(MIN_HEIGHT, MARGIN*2 + (depth+1)*CARD_HEIGHT + depth*(ROW_STEP-CARD_HEIGHT) + 25);
    const connections=[];
    for (const node of equipment) {
      if (node.parent == null) continue;
      const parent=positions.get(node.parent), child=positions.get(node.id);
      if (!parent || !child || child.y <= parent.y) continue;
      connections.push({ fromX:parent.x+CARD_WIDTH/2, fromY:parent.y+CARD_HEIGHT,
        toX:child.x+CARD_WIDTH/2, toY:child.y, node });
    }
    return { width, height, positions, connections };
  }
  return { layoutNetwork, CARD_WIDTH, CARD_HEIGHT, ROW_STEP };
});
