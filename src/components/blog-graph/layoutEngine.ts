import type {
  BlogPost,
  GraphEdge,
  LifelineLayout,
  PositionedNode,
  YearMarker,
} from "./types";

const ROOT_Y = 104;
const HEADER_SAFE_BOTTOM_Y = 222;
const CLUSTER_Y = 186;
const MIN_COLUMN_GAP = 58;
const CLUSTER_BOX_HALF_H = 18;
const BOTTOM_PADDING = 72;

function parseDateMs(dateStr: string): number {
  const ts = Date.parse(dateStr);
  return Number.isNaN(ts) ? 0 : ts;
}

export function buildLifelineLayout(
  posts: BlogPost[],
  containerWidth: number
): LifelineLayout {
  const safeWidth = Math.max(containerWidth, 340);
  const lifelineX = Math.round(safeWidth / 2);
  const isCompact = safeWidth < 960;
  const clusterOffset = isCompact
    ? Math.min(155, Math.max(105, safeWidth * 0.22))
    : Math.min(250, Math.max(190, safeWidth * 0.18));

  const computeAxisLeftX = () => {
    const ideal = Math.round(lifelineX - clusterOffset - (isCompact ? 175 : 235));
    return Math.max(44, Math.min(ideal, Math.round(safeWidth * 0.19)));
  };

  if (posts.length === 0) {
    const height = 540;
    return {
      lifelineX,
      lifelineStartY: ROOT_Y,
      lifelineEndY: height,
      axisLeftX: computeAxisLeftX(),
      axisTopY: HEADER_SAFE_BOTTOM_Y,
      axisBottomY: height - 28,
      nodes: [],
      edges: [],
      yearMarkers: [],
      width: safeWidth,
      height,
      maxDepth: 0,
    };
  }

  const sorted = [...posts].sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    if (cmp !== 0) return cmp;
    if (b.parentId === a.id) return -1;
    if (a.parentId === b.id) return 1;
    return a.id.localeCompare(b.id);
  });

  const postById = new Map(sorted.map((p) => [p.id, p]));
  const childrenMap = new Map<string, BlogPost[]>();

  for (const post of sorted) {
    if (post.parentId && postById.has(post.parentId)) {
      const list = childrenMap.get(post.parentId) ?? [];
      list.push(post);
      childrenMap.set(post.parentId, list);
    }
  }

  const explicitRoot = sorted.find((p) => p.isRoot);
  const fallbackRoot = sorted.find((p) => !p.parentId) ?? sorted[0];
  const rootPost = explicitRoot ?? fallbackRoot;

  const depthCache = new Map<string, number>();
  function getDepth(post: BlogPost, visited = new Set<string>()): number {
    if (depthCache.has(post.id)) return depthCache.get(post.id)!;
    if (!post.parentId || !postById.has(post.parentId) || visited.has(post.id)) {
      depthCache.set(post.id, 0);
      return 0;
    }
    visited.add(post.id);
    const depth = getDepth(postById.get(post.parentId)!, visited) + 1;
    depthCache.set(post.id, depth);
    return depth;
  }
  for (const p of sorted) getDepth(p);
  const maxDepth = Math.max(0, ...Array.from(depthCache.values()));

  const branchSideCache = new Map<string, "center" | "left" | "right">();
  let autoSideToggle = 0;

  function resolveBranchSide(post: BlogPost): "center" | "left" | "right" {
    if (branchSideCache.has(post.id)) return branchSideCache.get(post.id)!;

    const depth = depthCache.get(post.id) ?? 0;
    if (depth === 0) {
      branchSideCache.set(post.id, "center");
      return "center";
    }
    if (post.branchSide) {
      branchSideCache.set(post.id, post.branchSide);
      return post.branchSide;
    }
    if (post.parentId && postById.has(post.parentId)) {
      const parentSide = resolveBranchSide(postById.get(post.parentId)!);
      if (parentSide !== "center") {
        branchSideCache.set(post.id, parentSide);
        return parentSide;
      }
    }

    const assigned: "left" | "right" = autoSideToggle % 2 === 0 ? "left" : "right";
    autoSideToggle++;
    branchSideCache.set(post.id, assigned);
    return assigned;
  }

  for (const p of sorted) resolveBranchSide(p);

  const clusterIds = new Set<string>();
  for (const p of sorted) {
    if (p.id === rootPost.id) continue;
    const depth = depthCache.get(p.id) ?? 0;
    const hasKids = (childrenMap.get(p.id)?.length ?? 0) > 0;
    if (p.isCluster || (depth === 1 && hasKids)) {
      clusterIds.add(p.id);
    }
  }

  function getClusterAncestor(post: BlogPost): BlogPost | null {
    let cur: BlogPost | undefined = post;
    const seen = new Set<string>();
    while (cur?.parentId && !seen.has(cur.id)) {
      seen.add(cur.id);
      if (clusterIds.has(cur.parentId)) {
        return postById.get(cur.parentId) ?? null;
      }
      cur = postById.get(cur.parentId);
    }
    return null;
  }

  const laneOrderIndex = new Map<string, number>();
  const laneMap = new Map<string, "primary" | "secondary">();
  const clusterLanes = new Map<string, BlogPost[]>();

  for (const post of sorted) {
    if (post.id === rootPost.id || clusterIds.has(post.id)) continue;
    const cluster = getClusterAncestor(post);
    if (!cluster) continue;

    const lane: "primary" | "secondary" = post.compactNode
      ? "secondary"
      : "primary";
    laneMap.set(post.id, lane);

    const key = `${cluster.id}:${lane}`;
    const list = clusterLanes.get(key) ?? [];
    laneOrderIndex.set(post.id, list.length);
    list.push(post);
    clusterLanes.set(key, list);
  }

  const nonRootPosts = sorted.filter(
    (p) => p.id !== rootPost.id && !clusterIds.has(p.id)
  );
  const timestamps = nonRootPosts.map((p) => parseDateMs(p.date)).filter(Boolean);
  const minTs = timestamps.length ? Math.min(...timestamps) : 0;
  const maxTs = timestamps.length ? Math.max(...timestamps) : 1;
  const spanTs = Math.max(1, maxTs - minTs);
  const timelineSpanY = Math.max(330, Math.min(480, nonRootPosts.length * 32));

  const innerSubBranchShift = isCompact ? 30 : 44;

  const rawNodes: PositionedNode[] = sorted.map((post) => {
    const isRoot = post.id === rootPost.id;
    const depth = depthCache.get(post.id) ?? 0;
    const branchSide = resolveBranchSide(post);
    const isClusterHeader = clusterIds.has(post.id);

    const ts = parseDateMs(post.date);
    const ratio = (ts - minTs) / spanTs;

    let y: number;
    if (isRoot) {
      y = ROOT_Y;
    } else if (isClusterHeader) {
      y = CLUSTER_Y;
    } else {
      const startY = depth === 0 ? ROOT_Y + 76 : CLUSTER_Y + 56;
      y = Math.round(startY + ratio * timelineSpanY);
    }

    let x = lifelineX;
    let labelSide: "left" | "right" | "center" = "right";

    if (isRoot) {
      x = lifelineX;
      labelSide = "right";
    } else if (depth === 0) {
      x = lifelineX;
      labelSide = post.compactNode ? "left" : "right";
    } else if (isClusterHeader) {
      x =
        branchSide === "left"
          ? Math.round(lifelineX - clusterOffset)
          : Math.round(lifelineX + clusterOffset);
      labelSide = "center";
    } else {
      const lane = laneMap.get(post.id) ?? "primary";
      const idx = laneOrderIndex.get(post.id) ?? Math.max(0, depth - 1);
      const curveOut = Math.round(
        (isCompact ? 46 : 68) * (1 - Math.exp(-0.52 * (idx + 1)))
      );

      if (branchSide === "left") {
        if (lane === "secondary") {
          x = Math.round(lifelineX - clusterOffset + innerSubBranchShift);
          labelSide = "right";
        } else {
          x = Math.round(lifelineX - clusterOffset - curveOut);
          labelSide = "left";
        }
      } else {
        if (lane === "secondary") {
          x = Math.round(lifelineX + clusterOffset - innerSubBranchShift);
          labelSide = "left";
        } else {
          x = Math.round(lifelineX + clusterOffset + curveOut);
          labelSide = "right";
        }
      }
    }

    return {
      post,
      x,
      y,
      depth,
      labelSide,
      branchSide,
      isRoot,
      isClusterHeader,
    };
  });

  const nodeById = new Map(rawNodes.map((n) => [n.post.id, n]));

  for (const node of rawNodes) {
    if (!node.post.parentId) continue;
    const parent = nodeById.get(node.post.parentId);
    if (!parent) continue;
    const minBelow = parent.y + (parent.isClusterHeader ? 56 : 50);
    if (node.y < minBelow) node.y = minBelow;
  }

  const lanes = new Map<string, PositionedNode[]>();
  for (const node of rawNodes) {
    if (node.isRoot) continue;
    const key = node.isClusterHeader
      ? `cluster-${node.branchSide}`
      : node.branchSide === "center"
        ? "center-spine"
        : `${node.branchSide}-${laneMap.get(node.post.id) ?? "primary"}`;
    const bucket = lanes.get(key) ?? [];
    bucket.push(node);
    lanes.set(key, bucket);
  }

  for (const bucket of lanes.values()) {
    bucket.sort((a, b) => a.y - b.y);
    for (let i = 1; i < bucket.length; i++) {
      const prev = bucket[i - 1];
      const curr = bucket[i];
      const gap =
        prev.post.compactNode || curr.post.compactNode ? 52 : MIN_COLUMN_GAP;
      if (curr.y - prev.y < gap) {
        curr.y = prev.y + gap;
      }
    }
  }

  const edges: GraphEdge[] = [];
  const handledEdgeTargets = new Set<string>();

  for (const [key, lanePosts] of clusterLanes.entries()) {
    const clusterId = key.split(":")[0];
    const clusterNode = nodeById.get(clusterId);
    if (!clusterNode || lanePosts.length === 0) continue;

    const ordered = lanePosts
      .map((p) => nodeById.get(p.id)!)
      .sort((a, b) => a.y - b.y);

    for (let i = 0; i < ordered.length; i++) {
      const from = i === 0 ? clusterNode : ordered[i - 1];
      const to = ordered[i];
      handledEdgeTargets.add(to.post.id);

      const startX = from.x;
      const startY = from.isClusterHeader
        ? from.y + CLUSTER_BOX_HALF_H
        : from.y;
      const endX = to.x;
      const endY = to.y;
      const dy = Math.max(20, endY - startY);

      const path = `M ${startX} ${startY} C ${startX} ${startY + dy * 0.55}, ${endX} ${endY - dy * 0.45}, ${endX} ${endY}`;

      edges.push({
        id: `${from.post.id}->${to.post.id}`,
        fromId: from.post.id,
        toId: to.post.id,
        path,
      });
    }
  }

  for (const node of rawNodes) {
    if (!node.post.parentId || handledEdgeTargets.has(node.post.id)) continue;
    const parent = nodeById.get(node.post.parentId);
    if (!parent) continue;

    const startX = parent.x;
    const startY = parent.isClusterHeader
      ? parent.y + CLUSTER_BOX_HALF_H
      : parent.isRoot
        ? parent.y + 14
        : parent.y;
    const endX = node.x;
    const endY = node.isClusterHeader ? node.y - CLUSTER_BOX_HALF_H : node.y;
    const dy = Math.max(24, endY - startY);

    const path = node.isClusterHeader
      ? `M ${startX} ${startY} C ${startX} ${startY + dy * 0.45}, ${endX} ${startY + dy * 0.22}, ${endX} ${endY}`
      : `M ${startX} ${startY} C ${startX} ${startY + dy * 0.5}, ${endX} ${endY - dy * 0.5}, ${endX} ${endY}`;

    edges.push({
      id: `${parent.post.id}->${node.post.id}`,
      fromId: parent.post.id,
      toId: node.post.id,
      path,
    });
  }

  const yearFirstY = new Map<string, number>();
  for (const node of rawNodes) {
    const yr = node.post.date.slice(0, 4);
    if (!/^\d{4}$/.test(yr)) continue;
    const existing = yearFirstY.get(yr);
    if (existing === undefined || node.y < existing) {
      yearFirstY.set(yr, node.y);
    }
  }

  const yearMarkers: YearMarker[] = Array.from(yearFirstY.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, y], idx) => ({
      year,
      y: idx === 0 ? Math.max(ROOT_Y + 56, y) : y,
    }));

  for (let i = 1; i < yearMarkers.length; i++) {
    if (yearMarkers[i].y - yearMarkers[i - 1].y < 88) {
      yearMarkers[i].y = yearMarkers[i - 1].y + 88;
    }
  }

  const maxY = Math.max(...rawNodes.map((n) => n.y), 468);
  const totalHeight = Math.max(540, maxY + BOTTOM_PADDING);

  const axisTopY = HEADER_SAFE_BOTTOM_Y;
  const axisBottomY = Math.max(axisTopY + 295, totalHeight - 28);
  const finalHeight = Math.max(totalHeight, axisBottomY + 28);

  return {
    lifelineX,
    lifelineStartY: ROOT_Y,
    lifelineEndY: finalHeight,
    axisLeftX: computeAxisLeftX(),
    axisTopY,
    axisBottomY,
    nodes: rawNodes,
    edges,
    yearMarkers,
    width: safeWidth,
    height: finalHeight,
    maxDepth,
  };
}

export function getLineage(
  targetId: string | null,
  edges: GraphEdge[]
): { nodeIds: Set<string>; edgeIds: Set<string> } {
  const nodeIds = new Set<string>();
  const edgeIds = new Set<string>();
  if (!targetId) return { nodeIds, edgeIds };

  nodeIds.add(targetId);

  const up = [targetId];
  while (up.length > 0) {
    const cur = up.shift()!;
    for (const edge of edges) {
      if (edge.toId === cur && !edgeIds.has(edge.id)) {
        edgeIds.add(edge.id);
        nodeIds.add(edge.fromId);
        up.push(edge.fromId);
      }
    }
  }

  const down = [targetId];
  while (down.length > 0) {
    const cur = down.shift()!;
    for (const edge of edges) {
      if (edge.fromId === cur && !edgeIds.has(edge.id)) {
        edgeIds.add(edge.id);
        nodeIds.add(edge.toId);
        down.push(edge.toId);
      }
    }
  }

  return { nodeIds, edgeIds };
}
