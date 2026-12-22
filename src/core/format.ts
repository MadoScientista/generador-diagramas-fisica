import type { TextSegment } from './types.ts';

export function parseUnit(unit: string): TextSegment[] {
  const idx = unit.indexOf('^');
  if (idx === -1) {
    return [{ text: unit, dy: 0, fontSize: 14 }];
  }
  const base = unit.slice(0, idx);
  const exp = unit.slice(idx + 1);
  const result: TextSegment[] = [];
  if (base) {
    result.push({ text: base, dy: 0, fontSize: 14 });
  }
  result.push({ text: exp, dy: -4, fontSize: 10 });
  return result;
}

export function formatValue(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  const str = rounded.toString();
  if (Number.isInteger(rounded)) {
    return rounded.toString();
  }
  const parts = str.split('.');
  if (parts.length === 2) {
    const trimmed = parts[1].replace(/0+$/, '');
    if (trimmed.length === 0) return parts[0];
    return `${parts[0]}.${trimmed}`;
  }
  return str;
}

function parseIdentifier(prefix: string): TextSegment[] {
  const indexed = /^([PTm])(\d+)$/.exec(prefix);
  if (indexed) {
    return [
      { text: indexed[1], dy: 0, fontSize: 14 },
      { text: indexed[2], dy: 4, fontSize: 10 },
    ];
  }
  switch (prefix) {
    case 'xi':
      return [
        { text: 'x', dy: 0, fontSize: 14 },
        { text: 'i', dy: 4, fontSize: 10 },
      ];
    case 'xf':
      return [
        { text: 'x', dy: 0, fontSize: 14 },
        { text: 'f', dy: 4, fontSize: 10 },
      ];
    case 'vi':
      return [
        { text: 'v', dy: 0, fontSize: 14 },
        { text: 'i', dy: 4, fontSize: 10 },
      ];
    case 'vf':
      return [
        { text: 'v', dy: 0, fontSize: 14 },
        { text: 'f', dy: 4, fontSize: 10 },
      ];
    case 'dx':
      return [{ text: '\u0394x', dy: 0, fontSize: 14 }];
    case 'sumF':
      return [{ text: '\u03A3F', dy: 0, fontSize: 14 }];
    case 'fr':
      return [{ text: 'Fr', dy: 0, fontSize: 14 }];
    case 'Px':
      return [
        { text: 'P', dy: 0, fontSize: 14 },
        { text: '\u2225', dy: 4, fontSize: 10 },
      ];
    case 'Py':
      return [
        { text: 'P', dy: 0, fontSize: 14 },
        { text: '\u22A5', dy: 4, fontSize: 10 },
      ];
    case 'muK':
      return [
        { text: '\u03BC', dy: 0, fontSize: 14 },
        { text: 'K', dy: 4, fontSize: 10 },
      ];
    case 'muS':
      return [
        { text: '\u03BC', dy: 0, fontSize: 14 },
        { text: 'S', dy: 4, fontSize: 10 },
      ];
    default:
      return [{ text: prefix, dy: 0, fontSize: 14 }];
  }
}

export interface LabelSegments {
  segments: TextSegment[];
  text: string;
}

export function identToHTML(ident: string): string | null {
  const indexed = /^([PTm])(\d+)$/.exec(ident);
  if (indexed) {
    return `${indexed[1]}<sub>${indexed[2]}</sub>`;
  }
  switch (ident) {
    case 'xi':
      return 'x<sub>i</sub>';
    case 'xf':
      return 'x<sub>f</sub>';
    case 'vi':
      return 'v<sub>i</sub>';
    case 'vf':
      return 'v<sub>f</sub>';
    case 'sumF':
      return '\u03A3F';
    case 'fr':
      return 'Fr';
    case 'Px':
      return 'P<sub>\u2225</sub>';
    case 'Py':
      return 'P<sub>\u22A5</sub>';
    case 'muK':
      return '\u03BC<sub>K</sub>';
    case 'muS':
      return '\u03BC<sub>S</sub>';
    default:
      return null;
  }
}

export function buildLabelSegments(
  prefix: string,
  showValue: boolean,
  value: number,
  unit: string
): LabelSegments {
  const prefixSegments = parseIdentifier(prefix);

  if (!showValue) {
    const text = prefixSegments.map(s => s.text).join('');
    return { segments: prefixSegments, text };
  }

  const valueStr = formatValue(value);
  const valueSegments: TextSegment[] = [
    { text: ' = ', dy: 0, fontSize: 14 },
    { text: valueStr, dy: 0, fontSize: 14 },
    { text: ' ', dy: 0, fontSize: 14 },
    ...parseUnit(unit),
  ];

  const allSegments = [...prefixSegments, ...valueSegments];
  const text = allSegments.map(s => s.text).join('');
  return { segments: allSegments, text };
}

export function buildSymbolValueSegments(
  prefix: string,
  showSymbol: boolean,
  showValue: boolean,
  value: number,
  unit: string
): LabelSegments {
  const segments: TextSegment[] = [];
  if (showSymbol) {
    segments.push(...parseIdentifier(prefix));
  }
  if (showSymbol && showValue) {
    segments.push({ text: ' = ', dy: 0, fontSize: 14 });
  }
  if (showValue) {
    segments.push(
      { text: formatValue(value), dy: 0, fontSize: 14 },
      { text: ' ', dy: 0, fontSize: 14 },
      ...parseUnit(unit),
    );
  }
  const text = segments.map(s => s.text).join('');
  return { segments, text };
}
