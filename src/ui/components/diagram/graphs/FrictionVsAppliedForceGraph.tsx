import type { TextSegment } from '../../../../core/types.ts';
import { computeNiceTicks } from '../../../../modules/mruv/graph-helpers.ts';
import { formatValue, parseUnit } from '../../../../core/format.ts';
import { renderSegments } from '../../../../core/renderer.ts';

const WIDTH = 400;
const HEIGHT = 400;
const X_TICKS = 6;
const Y_TICKS = 6;
const EDGE_PAD = 10;
const MARGIN_LEFT = 110;
const MARGIN_BOTTOM = 50;
const RIGHT_PAD = 50;
const Y_TITLE_X = MARGIN_LEFT - 50;
const X_TITLE_OFFSET_Y = 46;
const STROKE = '#2563eb';
const AXIS_COLOR = '#000';
const POINT_COLOR = '#dc2626';

interface FrictionGraphData {
  N: number | null;
  muS: number | null;
  muK: number | null;
  FNetX: number | null;
  fr: number | null;
  FUnit: string;
}

function forceLabelSegments(symbol: string, unit: string): TextSegment[] {
  return [
    { text: symbol, dy: 0, fontSize: 14 },
    { text: ' [', dy: 0, fontSize: 14 },
    ...parseUnit(unit),
    { text: ']', dy: 0, fontSize: 14 },
  ];
}

function axisAndTicks(
  toX: (v: number) => number,
  toY: (v: number) => number,
  xEnd: number,
  yTop: number,
  xTicks: number[],
  yTicks: number[],
): string {
  const axisY = toY(0);
  const axisX = toX(0);
  return `
  <line x1="${axisX}" y1="${axisY}" x2="${toX(xEnd)}" y2="${axisY}" stroke="${AXIS_COLOR}" stroke-width="1.5"/>
  <polygon points="${toX(xEnd)},${axisY} ${toX(xEnd) - 4},${axisY - 4} ${toX(xEnd) - 4},${axisY + 4}" fill="${AXIS_COLOR}"/>
  <line x1="${axisX}" y1="${toY(0)}" x2="${axisX}" y2="${toY(yTop)}" stroke="${AXIS_COLOR}" stroke-width="1.5"/>
  <polygon points="${axisX},${toY(yTop)} ${axisX - 4},${toY(yTop) + 4} ${axisX + 4},${toY(yTop) + 4}" fill="${AXIS_COLOR}"/>
  ${xTicks.filter((tick) => tick > 0).map((tick) => `<line x1="${toX(tick)}" y1="${axisY - 3}" x2="${toX(tick)}" y2="${axisY + 3}" stroke="${AXIS_COLOR}" stroke-width="1"/><text x="${toX(tick)}" y="${axisY + 16}" text-anchor="middle" font-size="11" fill="${AXIS_COLOR}">${formatValue(tick)}</text>`).join('\n  ')}
  ${yTicks.filter((tick) => tick > 0).map((tick) => `<line x1="${axisX - 3}" y1="${toY(tick)}" x2="${axisX + 3}" y2="${toY(tick)}" stroke="${AXIS_COLOR}" stroke-width="1"/><text x="${axisX - 8}" y="${toY(tick) + 4}" text-anchor="end" font-size="11" fill="${AXIS_COLOR}">${formatValue(tick)}</text>`).join('\n  ')}`;
}

export function FrictionVsAppliedForceGraph(data: FrictionGraphData): string {
  const { N, muS, muK, FNetX, fr, FUnit } = data;

  if (N === null || muS === null || muK === null) {
    return renderEmptyFrictionGraph(FUnit);
  }

  const fsMax = muS * N;
  const fk = muK * N;
  const yMax = Math.max(fsMax, fk, fr ?? 0, 1) * 1.25;
  const xMax = Math.max(Math.abs(FNetX ?? 0), fsMax, fk, 1) * 1.25;

  const xTicks = computeNiceTicks(0, xMax, X_TICKS + 1);
  const yTicks = computeNiceTicks(0, yMax, Y_TICKS + 1);
  const xEnd = xTicks[xTicks.length - 1];
  const yTop = yTicks[yTicks.length - 1];

  const plotW = WIDTH - MARGIN_LEFT - RIGHT_PAD;
  const plotH = HEIGHT - MARGIN_BOTTOM - EDGE_PAD;
  const toX = (v: number) => MARGIN_LEFT + (v / xEnd) * plotW;
  const toY = (v: number) => EDGE_PAD + plotH - (v / yTop) * plotH;

  const curve: string[] = [];
  if (fsMax > 0) {
    curve.push(`${toX(0)},${toY(0)}`);
    curve.push(`${toX(fsMax)},${toY(fsMax)}`);
    curve.push(`${toX(fsMax)},${toY(fk)}`);
  } else {
    curve.push(`${toX(0)},${toY(fk)}`);
  }
  curve.push(`${toX(xEnd)},${toY(fk)}`);

  const hasPoint = FNetX !== null && fr !== null;
  const pointMarker = hasPoint
    ? `<line x1="${toX(FNetX!)}" y1="${toY(0)}" x2="${toX(FNetX!)}" y2="${toY(fr!)}" stroke="${POINT_COLOR}" stroke-width="1" stroke-dasharray="4 3"/>
  <line x1="${toX(0)}" y1="${toY(fr!)}" x2="${toX(FNetX!)}" y2="${toY(fr!)}" stroke="${POINT_COLOR}" stroke-width="1" stroke-dasharray="4 3"/>
  <circle cx="${toX(FNetX!)}" cy="${toY(fr!)}" r="4" fill="${POINT_COLOR}"/>`
    : '';

  const yLabel = renderSegments(forceLabelSegments('fr', FUnit));
  const xLabel = renderSegments(forceLabelSegments('F', FUnit));
  const axisMidY = (toY(yTop) + toY(0)) / 2;
  const axisMidX = (toX(0) + toX(xEnd)) / 2;

  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <style>text { font-family: 'Inter', 'Roboto', sans-serif; font-size: 14px; }</style>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="white" />
  ${axisAndTicks(toX, toY, xEnd, yTop, xTicks, yTicks)}
  <polyline points="${curve.join(' ')}" fill="none" stroke="${STROKE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  ${pointMarker}
  <text x="${toX(xEnd)}" y="${toY(0) + 28}" text-anchor="middle" fill="#000">${xLabel}</text>
  <text x="${axisMidX}" y="${toY(0) + X_TITLE_OFFSET_Y}" text-anchor="middle" font-size="13" fill="#000">Fuerza aplicada</text>
  <text x="${toX(0) - 16}" y="${toY(yTop) + 4}" text-anchor="end" fill="#000">${yLabel}</text>
  <text x="${Y_TITLE_X}" y="${axisMidY}" text-anchor="middle" transform="rotate(-90 ${Y_TITLE_X} ${axisMidY})" font-size="13" fill="#000">Fuerza de roce</text>
</svg>`;
}

function renderEmptyFrictionGraph(FUnit: string): string {
  const plotW = WIDTH - MARGIN_LEFT - RIGHT_PAD;
  const axisY = (EDGE_PAD + HEIGHT - MARGIN_BOTTOM + plotW) / 2;
  const arrowEndX = MARGIN_LEFT + plotW;
  const arrowEndY = axisY - plotW;
  const axisMidY = (axisY + arrowEndY) / 2;
  const axisMidX = (MARGIN_LEFT + arrowEndX) / 2;

  const yLabel = renderSegments(forceLabelSegments('fr', FUnit));
  const xLabel = renderSegments(forceLabelSegments('F', FUnit));

  return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <style>text { font-family: 'Inter', 'Roboto', sans-serif; font-size: 14px; }</style>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="white" />
  <line x1="${MARGIN_LEFT}" y1="${axisY}" x2="${arrowEndX}" y2="${axisY}" stroke="${AXIS_COLOR}" stroke-width="1.5"/>
  <polygon points="${arrowEndX},${axisY} ${arrowEndX - 4},${axisY - 4} ${arrowEndX - 4},${axisY + 4}" fill="${AXIS_COLOR}"/>
  <line x1="${MARGIN_LEFT}" y1="${axisY}" x2="${MARGIN_LEFT}" y2="${arrowEndY}" stroke="${AXIS_COLOR}" stroke-width="1.5"/>
  <polygon points="${MARGIN_LEFT},${arrowEndY} ${MARGIN_LEFT - 4},${arrowEndY + 4} ${MARGIN_LEFT + 4},${arrowEndY + 4}" fill="${AXIS_COLOR}"/>
  <text x="${arrowEndX}" y="${axisY + 28}" text-anchor="middle" fill="#000">${xLabel}</text>
  <text x="${axisMidX}" y="${axisY + X_TITLE_OFFSET_Y}" text-anchor="middle" font-size="13" fill="#000">Fuerza aplicada</text>
  <text x="${MARGIN_LEFT - 16}" y="${arrowEndY + 4}" text-anchor="end" fill="#000">${yLabel}</text>
  <text x="${Y_TITLE_X}" y="${axisMidY}" text-anchor="middle" transform="rotate(-90 ${Y_TITLE_X} ${axisMidY})" font-size="13" fill="#000">Fuerza de roce</text>
</svg>`;
}
