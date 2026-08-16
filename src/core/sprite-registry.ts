import type { CharacterType } from './types.ts';

import personaRaw from '../assets/sprites/movil/persona_caminando_1.svg?raw';
import bikeRaw from '../assets/sprites/movil/bicicleta_1.svg?raw';
import carRaw from '../assets/sprites/movil/automovil_1.svg?raw';
import cajaRectangularRaw from '../assets/sprites/weights/caja_rectangular.svg?raw';
import refrigeradorRaw from '../assets/sprites/weights/refrigerador.svg?raw';
import personaEmpujando1Raw from '../assets/sprites/empujando/persona_empujando_1.svg?raw';
import hombreEmpujando1Raw from '../assets/sprites/empujando/hombre_empujando_1.svg?raw';
import hombreEmpujando2Raw from '../assets/sprites/empujando/hombre_empujando_2.svg?raw';
import mujerEmpujando1Raw from '../assets/sprites/empujando/mujer_empujando_1.svg?raw';
import mujerEmpujando2Raw from '../assets/sprites/empujando/mujer_empujando_2.svg?raw';
import hombreTirando1Raw from '../assets/sprites/tirando/hombre_tirando_1.svg?raw';
import hombreTirando2Raw from '../assets/sprites/tirando/hombre_tirando_2.svg?raw';
import mujerTirando1Raw from '../assets/sprites/tirando/mujer_tirando_1.svg?raw';
import mujerTirando2Raw from '../assets/sprites/tirando/mujer_tirando_2.svg?raw';

export interface SpriteConfig {
  path: string;
  width: number;
  height: number;
}

function parseSvgDimensions(raw: string): { width: number; height: number } {
  const widthMatch = raw.match(/\bwidth="([^"]+)"/);
  const heightMatch = raw.match(/\bheight="([^"]+)"/);
  if (widthMatch && heightMatch) {
    return { width: parseFloat(widthMatch[1]), height: parseFloat(heightMatch[1]) };
  }
  const viewBoxMatch = raw.match(/\bviewBox="([^"]+)"/);
  if (viewBoxMatch) {
    const parts = viewBoxMatch[1].trim().split(/\s+/).map(Number);
    if (parts.length === 4) {
      return { width: parts[2], height: parts[3] };
    }
  }
  return { width: 50, height: 50 };
}

function toDataUri(rawSvg: string): string {
  return 'data:image/svg+xml;base64,' + btoa(rawSvg);
}

const personaDims = parseSvgDimensions(personaRaw);
const bikeDims = parseSvgDimensions(bikeRaw);
const carDims = parseSvgDimensions(carRaw);
const cajaRectangularDims = parseSvgDimensions(cajaRectangularRaw);
const refrigeradorDims = parseSvgDimensions(refrigeradorRaw);
const personaEmpujando1Dims = parseSvgDimensions(personaEmpujando1Raw);
const hombreEmpujando1Dims = parseSvgDimensions(hombreEmpujando1Raw);
const hombreEmpujando2Dims = parseSvgDimensions(hombreEmpujando2Raw);
const mujerEmpujando1Dims = parseSvgDimensions(mujerEmpujando1Raw);
const mujerEmpujando2Dims = parseSvgDimensions(mujerEmpujando2Raw);
const hombreTirando1Dims = parseSvgDimensions(hombreTirando1Raw);
const hombreTirando2Dims = parseSvgDimensions(hombreTirando2Raw);
const mujerTirando1Dims = parseSvgDimensions(mujerTirando1Raw);
const mujerTirando2Dims = parseSvgDimensions(mujerTirando2Raw);

export const SPRITE_REGISTRY: Record<CharacterType, SpriteConfig> = {
  square: { path: '', width: 50, height: 50 },
  person: { path: toDataUri(personaRaw), width: personaDims.width, height: personaDims.height },
  bike: { path: toDataUri(bikeRaw), width: bikeDims.width, height: bikeDims.height },
  car: { path: toDataUri(carRaw), width: carDims.width, height: carDims.height },
  'caja-rectangular': {
    path: toDataUri(cajaRectangularRaw),
    width: cajaRectangularDims.width,
    height: cajaRectangularDims.height,
  },
  refrigerador: {
    path: toDataUri(refrigeradorRaw),
    width: refrigeradorDims.width,
    height: refrigeradorDims.height,
  },
  'persona-empujando-1': {
    path: toDataUri(personaEmpujando1Raw),
    width: personaEmpujando1Dims.width,
    height: personaEmpujando1Dims.height,
  },
  'hombre-empujando-1': {
    path: toDataUri(hombreEmpujando1Raw),
    width: hombreEmpujando1Dims.width,
    height: hombreEmpujando1Dims.height,
  },
  'hombre-empujando-2': {
    path: toDataUri(hombreEmpujando2Raw),
    width: hombreEmpujando2Dims.width,
    height: hombreEmpujando2Dims.height,
  },
  'mujer-empujando-1': {
    path: toDataUri(mujerEmpujando1Raw),
    width: mujerEmpujando1Dims.width,
    height: mujerEmpujando1Dims.height,
  },
  'mujer-empujando-2': {
    path: toDataUri(mujerEmpujando2Raw),
    width: mujerEmpujando2Dims.width,
    height: mujerEmpujando2Dims.height,
  },
  'hombre-tirando-1': {
    path: toDataUri(hombreTirando1Raw),
    width: hombreTirando1Dims.width,
    height: hombreTirando1Dims.height,
  },
  'hombre-tirando-2': {
    path: toDataUri(hombreTirando2Raw),
    width: hombreTirando2Dims.width,
    height: hombreTirando2Dims.height,
  },
  'mujer-tirando-1': {
    path: toDataUri(mujerTirando1Raw),
    width: mujerTirando1Dims.width,
    height: mujerTirando1Dims.height,
  },
  'mujer-tirando-2': {
    path: toDataUri(mujerTirando2Raw),
    width: mujerTirando2Dims.width,
    height: mujerTirando2Dims.height,
  },
};

export function getSpriteConfig(type: CharacterType): SpriteConfig {
  return SPRITE_REGISTRY[type];
}
