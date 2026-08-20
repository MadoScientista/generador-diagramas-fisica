import type {
  SceneGraph,
  SceneGraphNode,
  VectorNode,
  LabelNode,
  Point,
  TextSegment,
} from '../../core/types.ts';
import { renderSegments } from '../../core/renderer.ts';

const VIEWPORT_WIDTH = 600;
const VIEWPORT_HEIGHT = 600;
const CENTER_X = VIEWPORT_WIDTH / 2;
const CENTER_Y = VIEWPORT_HEIGHT / 2;
const CIRCLE_DIAMETER = 10;
const CIRCLE_RADIUS = CIRCLE_DIAMETER / 2;
const VECTOR_LENGTH = 80;
const MIN_VECTOR_LENGTH = 50;
const ARROW_SIZE = 10;

interface VectorGeometry {
  start: Point;
  tip: Point;
}

interface ReferenceDirection {
  angle: number;
  totalMagnitude: number;
  maxMagnitude: number;
  count: number;
}

function findReferenceDirection(vectors: VectorNode[]): ReferenceDirection | null {
  const groups = new Map<number, { totalMagnitude: number; maxMagnitude: number; count: number }>();

  for (const v of vectors) {
    if (v.resultant) continue;
    const key = Math.round(vectorAngle(v));
    const absMag = Math.abs(v.magnitude ?? 0);
    const existing = groups.get(key);
    if (existing) {
      existing.totalMagnitude += absMag;
      existing.maxMagnitude = Math.max(existing.maxMagnitude, absMag);
      existing.count += 1;
    } else {
      groups.set(key, { totalMagnitude: absMag, maxMagnitude: absMag, count: 1 });
    }
  }

  if (groups.size === 0) return null;

  let best: ReferenceDirection | null = null;
  for (const [angle, data] of groups) {
    if (
      best === null ||
      data.count > best.count ||
      (data.count === best.count && data.totalMagnitude > best.totalMagnitude)
    ) {
      best = { angle, ...data };
    }
  }
  return best;
}

function flatten(root: SceneGraph): SceneGraphNode[] {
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

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function vectorAngle(node: VectorNode): number {
  if (node.angle !== undefined) return normalizeAngle(node.angle);
  switch (node.orientation) {
    case 'right':
      return 0;
    case 'left':
      return 180;
    case 'up':
      return 270;
    case 'down':
      return 90;
    default:
      return 0;
  }
}

function standaloneGeometry(angle: number, length: number): VectorGeometry {
  const rad = (angle * Math.PI) / 180;
  const dirX = Math.cos(rad);
  const dirY = Math.sin(rad);
  const start = { x: CENTER_X + CIRCLE_RADIUS * dirX, y: CENTER_Y + CIRCLE_RADIUS * dirY };
  const tip = { x: start.x + length * dirX, y: start.y + length * dirY };
  return { start, tip };
}

function chainGeometries(vectors: VectorNode[], lengthOf: (v: VectorNode) => number): Map<string, VectorGeometry> {
  const map = new Map<string, VectorGeometry>();
  const groups = new Map<number, VectorNode[]>();

  for (const v of vectors) {
    if (v.resultant) continue;
    const key = Math.round(vectorAngle(v));
    const arr = groups.get(key) ?? [];
    arr.push(v);
    groups.set(key, arr);
  }

  for (const [angle, vecs] of groups) {
    const rad = (angle * Math.PI) / 180;
    const dirX = Math.cos(rad);
    const dirY = Math.sin(rad);
    let start = {
      x: CENTER_X + CIRCLE_RADIUS * dirX,
      y: CENTER_Y + CIRCLE_RADIUS * dirY,
    };
    for (const v of vecs) {
      const tip = { x: start.x + lengthOf(v) * dirX, y: start.y + lengthOf(v) * dirY };
      map.set(v.id, { start, tip });
      start = tip;
    }
  }

  for (const v of vectors) {
    if (v.resultant) map.set(v.id, standaloneGeometry(vectorAngle(v), lengthOf(v)));
  }

  return map;
}

function renderArrow(g: VectorGeometry, angle: number): string {
  const rad = (angle * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);
  const baseX = g.tip.x - ARROW_SIZE * cosR;
  const baseY = g.tip.y - ARROW_SIZE * sinR;
  const px = -sinR;
  const py = cosR;
  const h = ARROW_SIZE / 2;
  const tri = `${g.tip.x},${g.tip.y} ${baseX + px * h},${baseY + py * h} ${baseX - px * h},${baseY - py * h}`;

  return `
    <line x1="${g.start.x}" y1="${g.start.y}" x2="${baseX}" y2="${baseY}" stroke="black" stroke-width="2.5" />
    <polygon points="${tri}" fill="black" />`;
}

function symbolOnly(segments: TextSegment[]): TextSegment[] {
  const eqIndex = segments.findIndex((s) => s.text === ' = ');
  return eqIndex === -1 ? segments : segments.slice(0, eqIndex);
}

function renderLabel(label: LabelNode, g: VectorGeometry, angle: number): string {
  const rad = (angle * Math.PI) / 180;
  const sinR = Math.sin(rad);
  const horizontal = Math.abs(sinR) < 1e-6;
  const tspans = renderSegments(symbolOnly(label.segments));

  if (horizontal) {
    const x = (g.start.x + g.tip.x) / 2;
    const y = g.start.y - 14;
    return `
    <text x="${x}" y="${y}" font-family="Inter, Roboto, sans-serif" font-size="14" fill="black" text-anchor="middle">${tspans}</text>`;
  }

  if (sinR < 0) {
    const baseY = g.tip.y + ARROW_SIZE;
    return `
    <text x="${g.tip.x + 10}" y="${baseY}" font-family="Inter, Roboto, sans-serif" font-size="14" fill="black" text-anchor="start" dominant-baseline="hanging">${tspans}</text>`;
  }

  const baseY = g.tip.y - ARROW_SIZE;
  return `
    <text x="${g.tip.x - 10}" y="${baseY}" font-family="Inter, Roboto, sans-serif" font-size="14" fill="black" text-anchor="end">${tspans}</text>`;
}

export function renderFuerzaDCL(scene: SceneGraph): string {
  const nodes = flatten(scene);
  const allVectors = nodes.filter((n): n is VectorNode => n.type === 'vector');
  const visibleVectors = allVectors.filter((v) => v.visible);
  const labels = nodes.filter((n): n is LabelNode => n.type === 'label' && n.visible);

  const maxMagnitude = Math.max(0, ...visibleVectors.map((v) => Math.abs(v.magnitude ?? 0)));
  const scale = maxMagnitude > 0 ? VECTOR_LENGTH / maxMagnitude : 1;

  const refDir = findReferenceDirection(visibleVectors);
  const refLengths = new Map<string, number>();

  if (refDir) {
    const referenceLength = Math.max(
      MIN_VECTOR_LENGTH,
      VECTOR_LENGTH * refDir.totalMagnitude / refDir.maxMagnitude,
    );
    for (const v of visibleVectors) {
      if (v.resultant) continue;
      if (Math.round(vectorAngle(v)) !== refDir.angle) continue;
      const absMag = Math.abs(v.magnitude ?? 0);
      refLengths.set(v.id, Math.max(MIN_VECTOR_LENGTH, refDir.totalMagnitude > 0 ? referenceLength * absMag / refDir.totalMagnitude : referenceLength));
    }
  }

  const refChainTotal = [...refLengths.values()].reduce((a, b) => a + b, 0);

  const lengthOf = (v: VectorNode) => {
    if (refLengths.has(v.id)) return refLengths.get(v.id)!;
    if (refDir && !v.resultant) {
      const magnitude = Math.abs(v.magnitude ?? 0);
      if (refDir.totalMagnitude > 0 && magnitude > refDir.totalMagnitude) {
        return Math.min(VECTOR_LENGTH + 80, refChainTotal * 1.2);
      }
      if (refDir.totalMagnitude > 0 && magnitude === refDir.totalMagnitude) {
        return refChainTotal;
      }
      return Math.max(MIN_VECTOR_LENGTH, Math.min(VECTOR_LENGTH, magnitude * scale));
    }
    const scaled = Math.abs(v.magnitude ?? 0) * scale;
    return Math.max(MIN_VECTOR_LENGTH, Math.min(VECTOR_LENGTH, scaled));
  };

  const geometries = chainGeometries(visibleVectors, lengthOf);

  const parts: string[] = [
    `<circle cx="${CENTER_X}" cy="${CENTER_Y}" r="${CIRCLE_RADIUS}" fill="black" />`,
  ];

  for (const v of visibleVectors) {
    const g = geometries.get(v.id);
    if (g) parts.push(renderArrow(g, vectorAngle(v)));
  }

  for (const label of labels) {
    const vector = allVectors.find((v) => v.id === `vector-${label.id.replace('label-', '')}`);
    if (!vector) continue;
    const g = vector.visible ? geometries.get(vector.id) : standaloneGeometry(vectorAngle(vector), lengthOf(vector));
    if (g) parts.push(renderLabel(label, g, vectorAngle(vector)));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWPORT_WIDTH} ${VIEWPORT_HEIGHT}" width="100%" height="100%" role="img" aria-label="Diagrama de cuerpo libre">
  <rect width="${VIEWPORT_WIDTH}" height="${VIEWPORT_HEIGHT}" fill="white" />
  ${parts.join('\n')}
</svg>`;
}
