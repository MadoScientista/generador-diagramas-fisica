import type { LayoutScene, PositionedNode, CharacterType } from './types.ts';
import { getSpriteConfig } from './sprite-registry.ts';

const TICK_SIZE = 8;
const GROUND_OFFSET = 10;

function renderGround(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const w = boundingBox.width;
  const h = boundingBox.height || GROUND_OFFSET;
  const groundType =
    node.node.type === 'ground' ? node.node.groundType : 'line';

  switch (groundType) {
    case 'grass': {
      let blades = '';
      for (let bx = x + 10; bx < x + w; bx += 20) {
        blades += `<path d="M ${bx} ${y + h} l 2 -5 l 2 5 z" fill="#3f8a33" />`;
      }
      return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6aab3f" />
    <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#4c8a2a" stroke-width="1.5" />
    ${blades}`;
    }
    case 'street':
      return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#5a5a5a" />
    <line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#f2f2f2" stroke-width="1.5" stroke-dasharray="8 6" />`;
    case 'beach': {
      let dots = '';
      for (let dx = x + 8; dx < x + w; dx += 16) {
        dots += `<circle cx="${dx}" cy="${y + h / 2}" r="1.2" fill="#cbb97a" />`;
      }
      return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8d9a0" />
    <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#cbb97a" stroke-width="1.5" />
    ${dots}`;
    }
    default:
      return '';
  }
}

function renderAxis(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x1 = position.x;
  const x2 = position.x + boundingBox.width;
  const y = position.y;

  return `
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="black" stroke-width="2" />`;
}

function renderOrigin(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const tickLen = boundingBox.height || TICK_SIZE;
  const label = node.node.type === 'origin' ? node.node.label : 'x = 0';

  return `
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + tickLen}" stroke="black" stroke-width="1.5" />
    <text x="${x}" y="${y + tickLen + 20}" font-family="Inter, Roboto, sans-serif" font-size="13" fill="black" text-anchor="middle">${escapeXml(label)}</text>`;
}

function renderPosition(node: PositionedNode): string {
  if (node.node.type === 'position' && !node.node.showMarker) return '';

  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const tickLen = boundingBox.height || TICK_SIZE;

  return `
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + tickLen}" stroke="black" stroke-width="1.5" />`;
}

function renderCharacter(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const w = boundingBox.width;
  const h = boundingBox.height;
  const charType: CharacterType =
    node.node.type === 'character' ? (node.node.characterType ?? 'square') : 'square';
  const orientation = node.node.type === 'character' ? node.node.orientation : 'none';
  const flipTransform = orientation === 'left'
    ? ` transform="translate(${2 * x + w}, 0) scale(-1, 1)"`
    : '';

  const sprite = getSpriteConfig(charType);

  if (charType === 'square' || !sprite.path) {
    return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="white" stroke="black" stroke-width="2" />`;
  }

  return `<image href="${sprite.path}" x="${x}" y="${y}" width="${w}" height="${h}"${flipTransform} />`;
}

function renderVector(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const startX = position.x;
  const startY = position.y;
  const rotation = node.rotation;
  const arrowSize = 10;

  if (rotation === 0) {
    const w = boundingBox.width;
    const dir = w >= 0 ? 1 : -1;
    const endX = startX + w;
    const baseX = endX - dir * arrowSize;

    return `
    <line x1="${startX}" y1="${startY}" x2="${baseX}" y2="${startY}" stroke="black" stroke-width="2.5" />
    <polygon points="${endX},${startY} ${endX - dir * arrowSize},${startY - arrowSize / 2} ${endX - dir * arrowSize},${startY + arrowSize / 2}" fill="black" />`;
  }

  const length = Math.abs(boundingBox.width) || arrowSize * 8;
  const rad = (rotation * Math.PI) / 180;
  const cosR = Math.cos(rad);
  const sinR = Math.sin(rad);
  const tipX = startX + length * cosR;
  const tipY = startY + length * sinR;
  const baseX = tipX - arrowSize * cosR;
  const baseY = tipY - arrowSize * sinR;
  const px = -sinR;
  const py = cosR;
  const h = arrowSize / 2;
  const tri = `${tipX},${tipY} ${baseX + px * h},${baseY + py * h} ${baseX - px * h},${baseY - py * h}`;

  return `
    <line x1="${startX}" y1="${startY}" x2="${baseX}" y2="${baseY}" stroke="black" stroke-width="2.5" />
    <polygon points="${tri}" fill="black" />`;
}

function renderCeiling(node: PositionedNode): string {
  const { position, boundingBox } = node;
  return `
    <line x1="${position.x}" y1="${position.y}" x2="${position.x + boundingBox.width}" y2="${position.y}" stroke="black" stroke-width="3" />`;
}

function renderCable(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const length = boundingBox.height || 0;
  return `
    <line x1="${position.x}" y1="${position.y}" x2="${position.x}" y2="${position.y + length}" stroke="black" stroke-width="2" />`;
}

function renderBase(node: PositionedNode): string {
  const { position, boundingBox } = node;
  return `
    <rect x="${position.x}" y="${position.y}" width="${boundingBox.width}" height="${boundingBox.height}" rx="2" fill="#d9b382" stroke="#8a6a43" stroke-width="1.5" />`;
}

function renderSurface(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const w = boundingBox.width;
  const rotation = node.rotation || 0;

  if (rotation === 0) {
    return `
    <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="black" stroke-width="2" />`;
  }

  const cx = x + w / 2;
  return `
    <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="black" stroke-width="2" transform="rotate(${rotation} ${cx} ${y})" />`;
}

function renderDisplacementArrow(node: PositionedNode): string {
  const { position, boundingBox } = node;
  const x = position.x;
  const y = position.y;
  const w = boundingBox.width;
  const arrowSize = 8;
  const orientation = node.node.type === 'displacement-arrow' ? node.node.orientation : 'right';

  if (orientation === 'right') {
    const endX = x + w;
    const baseX = endX - arrowSize;
    return `
    <line x1="${x}" y1="${y}" x2="${baseX}" y2="${y}" stroke="black" stroke-width="2" />
    <polygon points="${endX},${y} ${endX - arrowSize},${y - arrowSize / 2} ${endX - arrowSize},${y + arrowSize / 2}" fill="black" />`;
  }

  const endX = x;
  const baseX = endX + arrowSize;
  return `
    <line x1="${x + w}" y1="${y}" x2="${baseX}" y2="${y}" stroke="black" stroke-width="2" />
    <polygon points="${endX},${y} ${endX + arrowSize},${y - arrowSize / 2} ${endX + arrowSize},${y + arrowSize / 2}" fill="black" />`;
}

export function renderSegments(segments: import('./types.ts').TextSegment[]): string {
  let currentDy = 0;
  return segments
    .map((seg) => {
      const relDy = seg.dy - currentDy;
      currentDy = seg.dy;
      return `<tspan dy="${relDy}" font-size="${seg.fontSize}">${escapeXml(seg.text)}</tspan>`;
    })
    .join('');
}

function renderLabel(node: PositionedNode): string {
  const { position, node: originalNode } = node;
  const x = position.x;
  const y = position.y;

  if (originalNode.type !== 'label') return '';

  const segments = originalNode.segments;
  const tspans = renderSegments(segments);
  const textAnchor = originalNode.textAnchor ?? 'middle';

  return `
    <text x="${x}" y="${y}" font-family="Inter, Roboto, sans-serif" font-size="14" fill="black" text-anchor="${textAnchor}">${tspans}</text>`;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function render(layoutScene: LayoutScene): string {
  const { nodes, viewportWidth, viewportHeight } = layoutScene;

  const sorted = [...nodes].sort((a, b) => {
    const order: Record<string, number> = {
      ground: -1,
      axis: 0,
      positions: 1,
      character: 2,
      vectors: 3,
      displacement: 4,
      labels: 5,
      background: 6,
    };
    return (order[a.layer] ?? 0) - (order[b.layer] ?? 0);
  });

  const elements: string[] = [];

  for (const pn of sorted) {
    if (!pn.visible) continue;

    switch (pn.node.type) {
      case 'ground':
        elements.push(renderGround(pn));
        break;
      case 'surface':
        elements.push(renderSurface(pn));
        break;
      case 'ceiling':
        elements.push(renderCeiling(pn));
        break;
      case 'cable':
        elements.push(renderCable(pn));
        break;
      case 'base':
        elements.push(renderBase(pn));
        break;
      case 'axis':
        elements.push(renderAxis(pn));
        break;
      case 'origin':
        elements.push(renderOrigin(pn));
        break;
      case 'position':
        elements.push(renderPosition(pn));
        break;
      case 'character':
        elements.push(renderCharacter(pn));
        break;
      case 'vector':
        elements.push(renderVector(pn));
        break;
      case 'displacement-arrow':
        elements.push(renderDisplacementArrow(pn));
        break;
      case 'label':
        elements.push(renderLabel(pn));
        break;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewportWidth} ${viewportHeight}" width="100%" height="100%" role="img" aria-label="Physics diagram">
  <rect width="${viewportWidth}" height="${viewportHeight}" fill="white" />
  ${elements.join('\n')}
</svg>`;
}
