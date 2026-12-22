import type {
  SceneGraphNode,
  SceneGraph,
  LayoutScene,
  PositionedNode,
  Point,
  Layer,
  CharacterType,
  CharacterNode,
  VectorNode,
  PositionNode,
  GroundNode,
} from './types.ts';
import { getSpriteConfig } from './sprite-registry.ts';

const VIEWPORT_WIDTH = 800;
const VIEWPORT_HEIGHT = 400;
const MARGIN = 120;
const AXIS_Y = VIEWPORT_HEIGHT / 2 + 40;
const TICK_SIZE = 8;
const VECTOR_LENGTH = 80;
const POSITION_PADDING = 40;
const AXIS_LINE_WIDTH = 760;
const LABEL_OFFSET_Y = 22;
const LABEL_GAP = 10;
const DISPLACEMENT_Y_OFFSET = 55;
const GROUND_OFFSET = 10;
const SURFACE_WIDTH = 760;
const FREE_FORCE_Y_OFFSET = 15;
const FREE_ACCEL_Y_OFFSET = 45;
const FREE_FORCE_PERP_OFFSET = 50;
const FREE_ACCEL_PERP_OFFSET = 90;
const ACTOR_GAP = 0;
const BELOW_SURFACE_OFFSET = 20;
const ABOVE_MASS_OFFSET = 15;
const VERTICAL_CEILING_Y = 16;
const VERTICAL_TOP_MIN = 26;
const VERTICAL_BOTTOM_MARGIN = 20;
const VERTICAL_BASE_HEIGHT = 8;
const VERTICAL_BASE_EXTRA = 30;
const VERTICAL_VECTOR_GAP = 30;
const VERTICAL_MAX_VECTOR_LENGTH = 80;
const VERTICAL_MIN_VECTOR_LENGTH = 24;
const VERTICAL_CABLE_STROKE_HALF = 1.5;
const VERTICAL_INFO_BOTTOM_OFFSET = 50;
const VERTICAL_INFO_RIGHT_MARGIN = 16;
const VERTICAL_INFO_LINE_HEIGHT = 18;

interface VerticalSlot {
  startX: number;
  startY: number;
  rotation: number;
  length: number;
}

interface VerticalLabelSlot {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

interface VerticalGeometry {
  charX: number;
  charY: number;
  charW: number;
  charH: number;
  baseX: number;
  baseY: number;
  baseW: number;
  baseVisible: boolean;
  ceilingY: number;
  cablePositions: Array<{ x: number; startY: number; length: number }>;
  vectorSlots: Map<string, VerticalSlot>;
  labelSlots: Map<string, VerticalLabelSlot>;
}

function buildVerticalGeometry(
  nodes: SceneGraphNode[],
  charW: number,
  charH: number,
  viewportWidth: number,
  viewportHeight: number,
): VerticalGeometry {
  const centerX = viewportWidth / 2;
  const tNodes = nodes
    .filter((n): n is VectorNode => n.type === 'vector' && /^vector-T\d+$/.test(n.id))
    .sort((a, b) => Number(a.id.replace('vector-T', '')) - Number(b.id.replace('vector-T', '')));
  const pNodes = nodes
    .filter((n): n is VectorNode => n.type === 'vector' && /^vector-P\d+$/.test(n.id))
    .sort((a, b) => Number(a.id.replace('vector-P', '')) - Number(b.id.replace('vector-P', '')));
  const sumFNode = nodes.find((n): n is VectorNode => n.type === 'vector' && n.id === 'vector-sumF');
  const sumFVisible = Boolean(sumFNode?.visible);
  const sumFUp = sumFNode ? sumFNode.orientation === 'up' : true;
  const cableNodes = nodes.filter((n) => n.type === 'cable').length;
  const baseVisible = nodes.some((n) => n.type === 'base' && n.visible) || cableNodes >= 2;

  const upCount = sumFVisible ? (sumFUp ? 1 : 0) : (tNodes.length > 0 ? 1 : 0);
  const downCount = sumFVisible ? (sumFUp ? 0 : 1) : pNodes.length;
  const totalVectors = upCount + downCount;
  const baseH = baseVisible ? VERTICAL_BASE_HEIGHT : 0;
  const usable = viewportHeight - VERTICAL_TOP_MIN - VERTICAL_BOTTOM_MARGIN - charH - baseH;
  const vectorLength = totalVectors > 0
    ? Math.min(VERTICAL_MAX_VECTOR_LENGTH, Math.max(VERTICAL_MIN_VECTOR_LENGTH, usable / totalVectors))
    : VERTICAL_MAX_VECTOR_LENGTH;

  const usedVectors = totalVectors * vectorLength;
  const extra = Math.max(0, usable - usedVectors);
  const charY = VERTICAL_TOP_MIN + upCount * vectorLength + extra / 2;
  const charX = (viewportWidth - charW) / 2;
  const baseW = charW + VERTICAL_BASE_EXTRA * 2;
  const baseX = centerX - baseW / 2;
  const baseY = charY + charH;
  const bodyBottom = baseVisible ? baseY + baseH : charY + charH;

  const maxTensionIndex = tNodes.reduce(
    (max, node) => Math.max(max, Number(node.id.replace('vector-T', ''))),
    0,
  );
  const cableCount = Math.max(cableNodes, maxTensionIndex, 1);
  const cablePositions: Array<{ x: number; startY: number; length: number }> = [];
  const cableEndY = baseVisible ? baseY : charY;
  if (cableCount === 1) {
    cablePositions.push({ x: centerX, startY: VERTICAL_CEILING_Y, length: Math.max(0, cableEndY - VERTICAL_CEILING_Y) });
  } else {
    for (let i = 0; i < cableCount; i++) {
      const x = baseX + (i / (cableCount - 1)) * baseW;
      cablePositions.push({ x, startY: VERTICAL_CEILING_Y, length: Math.max(0, cableEndY - VERTICAL_CEILING_Y) });
    }
  }

  const vectorSlots = new Map<string, VerticalSlot>();
  const labelSlots = new Map<string, VerticalLabelSlot>();
  const placedTensionLabels: Array<{ x1: number; x2: number; y1: number; y2: number }> = [];

  tNodes.forEach((node) => {
    const cableIdx = Math.max(0, Number(node.id.replace('vector-T', '')) - 1);
    const cableX = cablePositions[cableIdx]?.x ?? centerX;
    const overlapsMass =
      cableX + VERTICAL_CABLE_STROKE_HALF >= charX &&
      cableX - VERTICAL_CABLE_STROKE_HALF <= charX + charW;
    const startY = overlapsMass ? charY : baseY;
    vectorSlots.set(node.id, { startX: cableX, startY, rotation: 270, length: vectorLength });

    const suffix = node.id.replace('vector-', '');
    const labelId = `label-${suffix}`;
    const labelNode = nodes.find((n) => n.type === 'label' && n.id === labelId);
    const labelText = labelNode && labelNode.type === 'label' ? labelNode.text : suffix;
    const labelX = cableX + VERTICAL_VECTOR_GAP;
    const estW = Math.max(24, labelText.length * 7.2);
    let labelY = startY - vectorLength / 2 + 5;

    if (
      labelX < charX + charW + 4 &&
      labelX + estW > charX - 4 &&
      labelY + 4 > charY - 2 &&
      labelY - 12 < bodyBottom + 2
    ) {
      labelY = charY - 10;
    }

    for (let attempt = 0; attempt < 8; attempt++) {
      const bx1 = labelX;
      const bx2 = labelX + estW;
      const by1 = labelY - 12;
      const by2 = labelY + 4;
      const collides = placedTensionLabels.some(
        (b) => bx1 < b.x2 + 4 && bx2 > b.x1 - 4 && by1 < b.y2 + 2 && by2 > b.y1 - 2,
      );
      if (!collides) break;
      const nextY = labelY - 16;
      if (nextY - 12 < VERTICAL_TOP_MIN) break;
      labelY = nextY;
    }

    labelY = Math.max(VERTICAL_TOP_MIN + 12, Math.min(viewportHeight - VERTICAL_BOTTOM_MARGIN, labelY));
    if (labelNode?.visible) {
      placedTensionLabels.push({ x1: labelX, x2: labelX + estW, y1: labelY - 12, y2: labelY + 4 });
    }
    labelSlots.set(labelId, {
      x: labelX,
      y: labelY,
      anchor: 'start',
    });
  });

  pNodes.forEach((node, i) => {
    const startY = bodyBottom + i * vectorLength;
    vectorSlots.set(node.id, { startX: centerX, startY, rotation: 90, length: vectorLength });
    const suffix = node.id.replace('vector-', '');
    labelSlots.set(`label-${suffix}`, {
      x: centerX - VERTICAL_VECTOR_GAP,
      y: bodyBottom + (i + 0.5) * vectorLength + 5,
      anchor: 'end',
    });
  });

  if (sumFNode) {
    const up = sumFUp;
    const startY = up ? charY : bodyBottom;
    vectorSlots.set(sumFNode.id, {
      startX: centerX,
      startY,
      rotation: up ? 270 : 90,
      length: vectorLength,
    });
    labelSlots.set('label-sumF', {
      x: up ? centerX + VERTICAL_VECTOR_GAP : centerX - VERTICAL_VECTOR_GAP,
      y: up ? charY - vectorLength / 2 + 5 : bodyBottom + vectorLength / 2 + 5,
      anchor: up ? 'start' : 'end',
    });
  }

  const rightX = viewportWidth - VERTICAL_INFO_RIGHT_MARGIN;
  const massLabels = nodes
    .filter((n) => n.type === 'label' && n.visible && (/^label-m\d+$/.test(n.id) || n.id === 'label-g'))
    .sort((a, b) => {
      if (a.id === 'label-g') return 1;
      if (b.id === 'label-g') return -1;
      return Number(a.id.replace('label-m', '')) - Number(b.id.replace('label-m', ''));
    });
  const preferredStartY = charY + charH + VERTICAL_INFO_BOTTOM_OFFSET;
  const maxStartY =
    viewportHeight - VERTICAL_BOTTOM_MARGIN - Math.max(0, massLabels.length - 1) * VERTICAL_INFO_LINE_HEIGHT;
  const startY = Math.min(preferredStartY, maxStartY);
  massLabels.forEach((node, i) => {
    labelSlots.set(node.id, {
      x: rightX,
      y: startY + i * VERTICAL_INFO_LINE_HEIGHT,
      anchor: 'end',
    });
  });

  return {
    charX,
    charY,
    charW,
    charH,
    baseX,
    baseY,
    baseW,
    baseVisible,
    ceilingY: VERTICAL_CEILING_Y,
    cablePositions,
    vectorSlots,
    labelSlots,
  };
}

export interface LayoutOptions {
  viewportWidth?: number;
  viewportHeight?: number;
  surfaceWidth?: number;
}

function getLayer(node: SceneGraphNode): Layer {
  switch (node.type) {
    case 'ground':
    case 'surface':
    case 'ceiling':
    case 'cable':
    case 'base':
      return 'ground';
    case 'axis':
      return 'axis';
    case 'origin':
    case 'position':
      return 'positions';
    case 'character':
      return 'character';
    case 'vector':
      return 'vectors';
    case 'displacement-arrow':
      return 'displacement';
    case 'label':
      return 'labels';
    default:
      return 'background';
  }
}

function computeMinGap(nodes: SceneGraphNode[]): number {
  const halfChar = getSpriteConfig('square').width / 2;
  const baseGap = halfChar + VECTOR_LENGTH + halfChar;

  let maxLabelGap = 0;
  for (const n of nodes) {
    if (n.type === 'label' && (n.semanticRole === 'label-vi' || n.semanticRole === 'label-vf')) {
      const estHalfWidth = n.text.length * 4;
      const offset = Math.max(halfChar + VECTOR_LENGTH / 2, halfChar + 10 + estHalfWidth);
      const labelGap = offset + estHalfWidth + halfChar;
      if (labelGap > maxLabelGap) maxLabelGap = labelGap;
    }
  }

  return Math.max(baseGap, maxLabelGap);
}

function buildPhysScreenMap(nodes: SceneGraphNode[], margin: number, usableWidth: number, minGap: number): Map<number, number> {
  const padMargin = margin + POSITION_PADDING;
  const padWidth = usableWidth - 2 * POSITION_PADDING;

  const set = new Set<number>();
  set.add(0);
  for (const n of nodes) {
    if (n.type === 'position' && n.visible) set.add(n.physicalValue);
  }
  const phys = Array.from(set).sort((a, b) => a - b);
  if (phys.length <= 1) return new Map([[phys[0], padMargin + padWidth / 2]]);

  const physMin = phys[0];
  const physMax = phys[phys.length - 1];
  const physRange = physMax - physMin || 1;
  const totalPx = padWidth;

  const linear = phys.map(v => padMargin + ((v - physMin) / physRange) * totalPx);
  let ok = true;
  for (let i = 1; i < phys.length; i++) {
    if (linear[i] - linear[i - 1] < minGap) { ok = false; break; }
  }
  if (ok) return new Map(phys.map((v, i) => [v, linear[i]]));

  const minTotal = (phys.length - 1) * minGap;
  const availProp = Math.max(0, totalPx - minTotal);
  const out: number[] = [padMargin];
  for (let i = 1; i < phys.length; i++) {
    const frac = physRange === 0 ? 0 : (phys[i] - phys[i - 1]) / physRange;
    out.push(out[i - 1] + minGap + frac * availProp);
  }
  return new Map(phys.map((v, i) => [v, out[i]]));
}

function flatten(root: SceneGraphNode): SceneGraphNode[] {
  const result: SceneGraphNode[] = [];

  function walk(node: SceneGraphNode): void {
    if (node.type === 'scene' || node.type === 'group') {
      if ('children' in node) {
        for (const child of (node as { children: SceneGraphNode[] }).children) {
          walk(child);
        }
      }
    } else {
      result.push(node);
    }
  }

  walk(root);
  return result;
}

function getInitialScreenX(nodes: SceneGraphNode[], map: Map<number, number>): number {
  for (const n of nodes) {
    if (n.type === 'position' && (n as { semanticRole: string }).semanticRole === 'initial' && n.visible) {
      return map.get((n as { physicalValue: number }).physicalValue)!;
    }
  }
  return map.get(0)!;
}

function getFinalScreenX(nodes: SceneGraphNode[], map: Map<number, number>): number {
  for (const n of nodes) {
    if (n.type === 'position' && (n as { semanticRole: string }).semanticRole === 'final' && n.visible) {
      return map.get((n as { physicalValue: number }).physicalValue)!;
    }
  }
  return map.get(0)!;
}

function getCharDimensions(nodes: SceneGraphNode[]): { w: number; h: number } {
  for (const n of nodes) {
    if (n.type === 'character' && n.visible) {
      const ct = (n as { characterType?: CharacterType }).characterType ?? 'square';
      const cfg = getSpriteConfig(ct);
      return { w: cfg.width, h: cfg.height };
    }
  }
  const cfg = getSpriteConfig('square');
  return { w: cfg.width, h: cfg.height };
}

interface FuerzaVectorGeometry {
  startX: number;
  startY: number;
  rotation: number;
  length: number;
}

function resolveFuerzaAnchor(anchor: string, charW: number, charH: number, viewportWidth: number, groundOffset: number): { x: number; y: number } {
  const blockX = (viewportWidth - charW) / 2;
  const centerX = viewportWidth / 2;
  const axisY = AXIS_Y + groundOffset;
  switch (anchor) {
    case 'top':
      return { x: centerX, y: AXIS_Y - charH };
    case 'bottom':
      return { x: centerX, y: AXIS_Y };
    case 'left':
      return { x: blockX, y: AXIS_Y - charH / 2 };
    case 'right':
      return { x: blockX + charW, y: AXIS_Y - charH / 2 };
    case 'below-surface':
      return { x: centerX, y: axisY + BELOW_SURFACE_OFFSET };
    case 'above-mass':
      return { x: centerX, y: AXIS_Y - charH - ABOVE_MASS_OFFSET };
    default:
      return { x: centerX, y: AXIS_Y - charH / 2 };
  }
}

function isFuerzaVector(node: SceneGraphNode): boolean {
  if (node.type !== 'vector') return false;
  return node.anchor !== undefined || node.free === true || node.angle !== undefined ||
    node.orientation === 'up' || node.orientation === 'down';
}

function computeFuerzaVectorGeometry(
  node: VectorNode,
  charW: number,
  charH: number,
  viewportWidth: number,
  groundOffset: number,
  actorPositions: Map<string, { cx: number; cy: number; w: number; h: number }>,
): FuerzaVectorGeometry {
  const centerX = viewportWidth / 2;
  const blockX = (viewportWidth - charW) / 2;
  const blockCenterY = AXIS_Y - charH / 2;
  const blockLeft = blockX;
  const blockRight = blockX + charW;
  const length = VECTOR_LENGTH;

  if (node.actorId) {
    const actor = actorPositions.get(node.actorId);
    if (actor) {
      const massEdgeX = actor.cx < centerX ? blockLeft : blockRight;
      let vectorY = AXIS_Y - actor.h - 5;

      if (node.id === 'vector-F2') {
        const otherActor = actorPositions.get('actor-1');
        if (otherActor && (otherActor.cx < centerX) === (actor.cx < centerX)) {
          vectorY -= 40;
        }
      }

      if (node.angle !== undefined) {
        const rad = (node.angle * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const isPushing = (cosA > 0 && actor.cx < centerX) ||
                          (cosA < 0 && actor.cx > centerX);
        const startX = isPushing ? massEdgeX - length * cosA : massEdgeX;
        return { startX, startY: vectorY, rotation: node.angle, length };
      }
      const rotation = node.orientation === 'down' ? 90
        : node.orientation === 'up' ? 270
        : node.orientation === 'left' ? 180
        : 0;
      return { startX: massEdgeX, startY: vectorY, rotation, length };
    }
  }

  if (node.id === 'vector-fr') {
    const frStartX = node.orientation === 'left' ? blockLeft : blockRight;
    const frStartY = AXIS_Y + groundOffset + BELOW_SURFACE_OFFSET;
    const rotation = node.angle !== undefined ? node.angle : (node.orientation === 'left' ? 180 : 0);
    return { startX: frStartX, startY: frStartY, rotation, length };
  }

  if (node.angle !== undefined) {
    const rad = (node.angle * Math.PI) / 180;
    if (node.free) {
      const perpOffset = node.vectorType === 'acceleration'
        ? FREE_ACCEL_PERP_OFFSET
        : FREE_FORCE_PERP_OFFSET;
      const nX = -Math.sin(rad);
      const nY = Math.cos(rad);
      return {
        startX: centerX + nX * perpOffset,
        startY: blockCenterY + nY * perpOffset,
        rotation: node.angle,
        length,
      };
    }
    const anchor = resolveFuerzaAnchor(node.anchor ?? 'center', charW, charH, viewportWidth, groundOffset);
    return { startX: anchor.x, startY: anchor.y, rotation: node.angle, length };
  }

  if (node.orientation === 'up' || node.orientation === 'down') {
    const anchor = resolveFuerzaAnchor(node.anchor ?? 'center', charW, charH, viewportWidth, groundOffset);
    const rotation = node.orientation === 'down' ? 90 : 270;
    return { startX: anchor.x, startY: anchor.y, rotation, length };
  }

  if (node.free) {
    const startY = node.vectorType === 'acceleration'
      ? AXIS_Y + FREE_ACCEL_Y_OFFSET
      : AXIS_Y + FREE_FORCE_Y_OFFSET;
    const startX = node.orientation === 'right' ? blockRight : blockLeft;
    const rotation = node.orientation === 'right' ? 0 : 180;
    return { startX, startY, rotation, length };
  }

  const anchor = resolveFuerzaAnchor(node.anchor ?? (node.orientation === 'right' ? 'right' : 'left'), charW, charH, viewportWidth, groundOffset);
  const rotation = node.orientation === 'right' ? 0 : 180;
  return { startX: anchor.x, startY: anchor.y, rotation, length };
}

export function layout(sceneGraph: SceneGraph, options: LayoutOptions = {}): LayoutScene {
  const viewportWidth = options.viewportWidth ?? VIEWPORT_WIDTH;
  const viewportHeight = options.viewportHeight ?? VIEWPORT_HEIGHT;
  const surfaceWidth = options.surfaceWidth ?? SURFACE_WIDTH;
  const usableWidth = viewportWidth - 2 * MARGIN;

  const nodes = flatten(sceneGraph);
  const minGap = computeMinGap(nodes);
  const posMap = buildPhysScreenMap(nodes, MARGIN, usableWidth, minGap);
  const positioned: PositionedNode[] = [];
  const { w: charW, h: charH } = getCharDimensions(nodes);
  const actorPositions = new Map<string, { cx: number; cy: number; w: number; h: number }>();
  const isVerticalScene = nodes.some((n) => n.type === 'ceiling');
  const verticalGeo = isVerticalScene
    ? buildVerticalGeometry(nodes, charW, charH, viewportWidth, viewportHeight)
    : null;

  const hasGround = nodes.some(
    (n): n is GroundNode => n.type === 'ground' && n.visible && n.groundType !== 'line'
  );
  const groundOffset = hasGround ? GROUND_OFFSET : 0;
  const axisY = AXIS_Y + groundOffset;
  const groundX = (viewportWidth - AXIS_LINE_WIDTH) / 2;

  for (const node of nodes) {
    if (!node.visible) {
      positioned.push({
        id: node.id,
        node,
        position: { x: 0, y: 0 },
        boundingBox: { x: 0, y: 0, width: 0, height: 0 },
        layer: getLayer(node),
        rotation: 0,
        visible: false,
      });
      continue;
    }

    let pos: Point;
    let w = 0;
    let h = 0;
    let rotation = 0;

    switch (node.type) {
      case 'ground':
        pos = { x: groundX, y: AXIS_Y };
        w = AXIS_LINE_WIDTH;
        h = GROUND_OFFSET;
        break;

      case 'surface': {
        const angle = node.angle || 0;
        const surfaceX = (viewportWidth - surfaceWidth) / 2;
        pos = { x: surfaceX, y: AXIS_Y };
        w = surfaceWidth;
        rotation = angle;
        break;
      }

      case 'ceiling': {
        pos = { x: 24, y: verticalGeo?.ceilingY ?? VERTICAL_CEILING_Y };
        w = viewportWidth - 48;
        break;
      }

      case 'cable': {
        const cable = verticalGeo?.cablePositions[node.index];
        pos = cable ? { x: cable.x, y: cable.startY } : { x: viewportWidth / 2, y: verticalGeo?.ceilingY ?? VERTICAL_CEILING_Y };
        h = cable?.length ?? 0;
        break;
      }

      case 'base': {
        pos = {
          x: verticalGeo?.baseX ?? viewportWidth / 2,
          y: verticalGeo?.baseY ?? AXIS_Y,
        };
        w = verticalGeo?.baseW ?? charW + VERTICAL_BASE_EXTRA * 2;
        h = VERTICAL_BASE_HEIGHT;
        break;
      }

      case 'axis':
        pos = { x: groundX, y: axisY };
        w = AXIS_LINE_WIDTH;
        break;

      case 'origin': {
        const sx = posMap.get(0)!;
        pos = { x: sx, y: axisY };
        h = TICK_SIZE;
        break;
      }

      case 'position': {
        const sx = posMap.get(node.physicalValue)!;
        pos = { x: sx, y: axisY };
        h = TICK_SIZE;
        break;
      }

      case 'character': {
        const charNode = node as CharacterNode;
        if (charNode.actorSide) {
          const cfg = getSpriteConfig(charNode.characterType ?? 'square');
          const actorW = cfg.width;
          const actorH = cfg.height;
          const blockCx = viewportWidth / 2;
          const actorCx = charNode.actorSide === 'right'
            ? blockCx + charW / 2 + ACTOR_GAP + actorW / 2
            : blockCx - charW / 2 - ACTOR_GAP - actorW / 2;
          pos = { x: actorCx - actorW / 2, y: AXIS_Y - actorH };
          w = actorW;
          h = actorH;
          actorPositions.set(charNode.id, {
            cx: actorCx,
            cy: AXIS_Y - actorH / 2,
            w: actorW,
            h: actorH,
          });
          break;
        }
        if (verticalGeo) {
          pos = { x: verticalGeo.charX, y: verticalGeo.charY };
          w = verticalGeo.charW;
          h = verticalGeo.charH;
          break;
        }
        const charPosition = charNode.position;
        const cx = charPosition === 'final'
          ? getFinalScreenX(nodes, posMap)
          : getInitialScreenX(nodes, posMap);
        pos = { x: cx - charW / 2, y: AXIS_Y - charH };
        w = charW;
        h = charH;
        break;
      }

      case 'vector': {
        if (isFuerzaVector(node)) {
          const verticalSlot = verticalGeo?.vectorSlots.get(node.id);
          if (verticalSlot) {
            pos = { x: verticalSlot.startX, y: verticalSlot.startY };
            w = verticalSlot.length;
            rotation = verticalSlot.rotation;
            break;
          }
          const g = computeFuerzaVectorGeometry(node as VectorNode, charW, charH, viewportWidth, groundOffset, actorPositions);
          pos = { x: g.startX, y: g.startY };
          w = g.length;
          rotation = g.rotation;
          break;
        }
        const vectorPosition = node.position;
        let refX: number;
        if (vectorPosition === 'final') {
          refX = getFinalScreenX(nodes, posMap);
        } else if (vectorPosition === 'center') {
          refX = viewportWidth / 2;
        } else {
          refX = getInitialScreenX(nodes, posMap);
        }
        const arrowLen = node.orientation === 'left' ? -VECTOR_LENGTH : VECTOR_LENGTH;
        let startX: number;
        if (vectorPosition === 'center') {
          startX = refX - arrowLen / 2;
        } else {
          startX = node.orientation === 'right'
            ? refX + charW / 2
            : refX - charW / 2;
        }
        const vy = node.vectorType === 'acceleration'
          ? AXIS_Y - charH - 41
          : AXIS_Y - charH / 2;
        pos = { x: startX, y: vy };
        w = arrowLen;
        break;
      }

      case 'displacement-arrow': {
        const sx = posMap.get(node.physicalXi)!;
        const ex = posMap.get(node.physicalXf)!;
        const arrowY = axisY + DISPLACEMENT_Y_OFFSET;
        pos = { x: Math.min(sx, ex), y: arrowY };
        w = Math.abs(ex - sx);
        break;
      }

      case 'label': {
        const verticalLabel = verticalGeo?.labelSlots.get(node.id);
        if (verticalLabel) {
          pos = { x: verticalLabel.x, y: verticalLabel.y };
          break;
        }
        const ix = getInitialScreenX(nodes, posMap);
        const fx = getFinalScreenX(nodes, posMap);
        let labelX = ix;
        let labelY = axisY + TICK_SIZE + LABEL_OFFSET_Y;

        const isFuerzaScene = nodes.some(
          (n) => n.type === 'surface' || (n.type === 'vector' && n.anchor !== undefined)
        );

        if (isFuerzaScene && (node.semanticRole === 'label-muK' || node.semanticRole === 'label-muS')) {
          const frVec = nodes.find((n): n is VectorNode => n.type === 'vector' && n.id === 'vector-fr');
          const frPointsLeft = frVec?.orientation === 'left' ||
            (frVec?.angle !== undefined && ((frVec.angle % 360) + 360) % 360 === 180);
          labelX = frPointsLeft ? viewportWidth - MARGIN / 2 : MARGIN / 2;
          labelY = axisY + GROUND_OFFSET + (node.semanticRole === 'label-muK' ? 20 : 40);
        } else         if (isFuerzaScene) {
          const vec = nodes.find(
            (n): n is VectorNode => n.type === 'vector' && n.id === `vector-${node.id.replace('label-', '')}`
          );
          if (vec) {
            const g = computeFuerzaVectorGeometry(vec, charW, charH, viewportWidth, groundOffset, actorPositions);
            if (vec.actorId) {
              const actor = actorPositions.get(vec.actorId);
              if (actor) {
                labelX = actor.cx;
                labelY = g.startY - 14;
              }
            } else if (node.semanticRole === 'label-fr') {
              const dir = g.rotation === 0 ? 1 : -1;
              labelX = g.startX + (dir * g.length) / 2;
              labelY = g.startY + 20;
            } else if (g.rotation === 0 || g.rotation === 180) {
              const dir = g.rotation === 0 ? 1 : -1;
              labelX = g.startX + (dir * g.length) / 2;
              labelY = g.startY - 14;
            } else if (g.rotation === 90 || g.rotation === 270) {
              const rad = (g.rotation * Math.PI) / 180;
              const tipY = g.startY + g.length * Math.sin(rad);
              labelX = g.startX;
              labelY = g.rotation === 270 ? tipY - 14 : tipY + 20;
            } else {
              const rad = (g.rotation * Math.PI) / 180;
              const tipX = g.startX + g.length * Math.cos(rad);
              const tipY = g.startY + g.length * Math.sin(rad);
              labelX = tipX + 10;
              labelY = tipY - 10;
            }
          } else {
            labelX = viewportWidth / 2;
            labelY = AXIS_Y - charH - LABEL_GAP - 48;
          }
        } else if (node.semanticRole === 'label-xi') {
          const originSx = posMap.get(0)!;
          const xiSx = getInitialScreenX(nodes, posMap);
          const screenDist = Math.abs(xiSx - originSx);
          if (screenDist < 50) {
            labelY = AXIS_Y - charH - LABEL_GAP;
          } else {
            labelY = axisY + TICK_SIZE + LABEL_OFFSET_Y;
          }
        } else if (node.semanticRole === 'label-xf') {
          labelX = fx;
          const originSx = posMap.get(0)!;
          const xfSx = getFinalScreenX(nodes, posMap);
          const xfDist = Math.abs(xfSx - originSx);

          const xiNode = nodes.find(
            (n): n is PositionNode => n.type === 'position' && n.semanticRole === 'initial'
          );
          const xfNode = nodes.find(
            (n): n is PositionNode => n.type === 'position' && n.semanticRole === 'final'
          );
          const samePos = xiNode && xfNode && xiNode.physicalValue === xfNode.physicalValue;

          if (samePos) {
            labelY = xfDist < 50
              ? AXIS_Y - charH - LABEL_GAP - 18
              : AXIS_Y - charH - LABEL_GAP;
          } else if (xfDist < 50) {
            const xiSx = getInitialScreenX(nodes, posMap);
            const xiDist = Math.abs(xiSx - originSx);
            labelY = xiDist < 50
              ? AXIS_Y - charH - LABEL_GAP - 18
              : AXIS_Y - charH - LABEL_GAP;
          } else {
            labelY = axisY + TICK_SIZE + LABEL_OFFSET_Y;
          }
        } else if (node.semanticRole === 'label-v') {
          const dir = ix <= fx ? 1 : -1;
          const baseOffset = charW / 2 + VECTOR_LENGTH / 2;
          const estHalfWidth = node.text.length * 4;
          const minOffset = charW / 2 + 10 + estHalfWidth;
          const offset = Math.max(baseOffset, minOffset);
          labelX = ix + dir * offset;
          labelY = AXIS_Y - charH / 2 - 14;
        } else if (node.semanticRole === 'label-vi') {
          const viVec = nodes.find(
            (n): n is VectorNode => n.type === 'vector' && n.position === 'initial' && n.vectorType === 'velocity'
          );
          const dir = viVec?.orientation === 'left' ? -1 : 1;
          const baseOffset = charW / 2 + VECTOR_LENGTH / 2;
          const estHalfWidth = node.text.length * 4;
          const minOffset = charW / 2 + 10 + estHalfWidth;
          const offset = Math.max(baseOffset, minOffset);
          labelX = ix + dir * offset;
          labelY = AXIS_Y - charH / 2 - 14;
        } else if (node.semanticRole === 'label-vf') {
          const vfVec = nodes.find(
            (n): n is VectorNode => n.type === 'vector' && n.position === 'final' && n.vectorType === 'velocity'
          );
          const dir = vfVec?.orientation === 'left' ? -1 : 1;
          const baseOffset = charW / 2 + VECTOR_LENGTH / 2;
          const estHalfWidth = node.text.length * 4;
          const minOffset = charW / 2 + 10 + estHalfWidth;
          const offset = Math.max(baseOffset, minOffset);
          labelX = fx + dir * offset;
          labelY = AXIS_Y - charH / 2 - 14;
        } else if (node.semanticRole === 'label-a') {
          labelX = viewportWidth / 2;
          labelY = AXIS_Y - charH - LABEL_GAP - 48;
        } else if (node.semanticRole === 'label-t') {
          labelX = viewportWidth / 2;
          labelY = AXIS_Y - charH - LABEL_GAP - 78;
        } else if (node.semanticRole === 'label-dx') {
          labelX = (ix + fx) / 2;
          labelY = axisY + DISPLACEMENT_Y_OFFSET + LABEL_OFFSET_Y;
        }

        pos = { x: labelX, y: labelY };
        break;
      }

      default:
        pos = { x: 0, y: 0 };
    }

    positioned.push({
      id: node.id,
      node,
      position: pos,
      boundingBox: { x: pos.x, y: pos.y, width: w, height: h },
      layer: getLayer(node),
      rotation,
      visible: node.visible,
    });
  }

  return {
    nodes: positioned,
    viewportWidth,
    viewportHeight,
  };
}
