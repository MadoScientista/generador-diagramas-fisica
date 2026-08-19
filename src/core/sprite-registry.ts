import type { CharacterType } from './types.ts';

// Movil
import automovil1Raw from '../assets/sprites/movil/automovil_1.svg?raw';
import caminando1Raw from "../assets/sprites/movil/caminando_1.svg?raw"
import caminando2Raw from "../assets/sprites/movil/caminando_2.svg?raw"
import bicicleta1Raw from "../assets/sprites/movil/bicicleta_1.svg?raw"
import bicicleta2Raw from "../assets/sprites/movil/bicicleta_2.svg?raw"
import paseandoPerro1Raw from "../assets/sprites/movil/paseando_perro_1.svg?raw"
import trotando1Raw from "../assets/sprites/movil/trotando_1.svg?raw"
import viendoMapa1Raw from "../assets/sprites/movil/viendo_mapa_1.svg?raw"

// Empujando
import empujando1Raw from "../assets/sprites/empujando/empujando_1.svg?raw"
import empujando2Raw from "../assets/sprites/empujando/empujando_2.svg?raw"
import empujando3Raw from "../assets/sprites/empujando/empujando_3.svg?raw"
import empujando4Raw from "../assets/sprites/empujando/empujando_4.svg?raw"
import empujando5Raw from "../assets/sprites/empujando/empujando_5.svg?raw"

// Tirando
import tirando1Raw from "../assets/sprites/tirando/tirando_1.svg?raw"
import tirando2Raw from "../assets/sprites/tirando/tirando_2.svg?raw"
import tirando3Raw from "../assets/sprites/tirando/tirando_3.svg?raw"
import tirando4Raw from "../assets/sprites/tirando/tirando_4.svg?raw"

// Pesos
import cajaRectangularRaw from "../assets/sprites/weights/caja_rectangular.svg?raw"
import refrigeradorRaw from "../assets/sprites/weights/refrigerador.svg?raw"
import mueble1Raw from "../assets/sprites/weights/mueble_1.svg?raw"
import cama1Raw from "../assets/sprites/weights/cama_1.svg?raw"
import automovilFrontal1Raw from "../assets/sprites/weights/automovil_frontal_1.svg?raw"
import camionLateral1Raw from "../assets/sprites/weights/camion_lateral_1.svg?raw"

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

// Movil
const automovil1Dims = parseSvgDimensions(automovil1Raw);
const caminando1Dims = parseSvgDimensions(caminando1Raw)
const caminando2Dims = parseSvgDimensions(caminando2Raw)
const bicicleta1Dims = parseSvgDimensions(bicicleta1Raw)
const bicicleta2Dims = parseSvgDimensions(bicicleta2Raw)
const paseandoPerro1Dims = parseSvgDimensions(paseandoPerro1Raw) 
const trotando1Dims = parseSvgDimensions(trotando1Raw)
const viendoMapa1Dims = parseSvgDimensions(viendoMapa1Raw)

// Empujando
const empujando1Dims = parseSvgDimensions(empujando1Raw)
const empujando2Dims = parseSvgDimensions(empujando2Raw)
const empujando3Dims = parseSvgDimensions(empujando3Raw)
const empujando4Dims = parseSvgDimensions(empujando4Raw)
const empujando5Dims = parseSvgDimensions(empujando5Raw)

// Tirando
const tirando1Dims = parseSvgDimensions(tirando1Raw)
const tirando2Dims = parseSvgDimensions(tirando2Raw)
const tirando3Dims = parseSvgDimensions(tirando3Raw)
const tirando4Dims = parseSvgDimensions(tirando4Raw)

// Pesos
const cajaRectangularDims = parseSvgDimensions(cajaRectangularRaw)
const refrigeradorDims = parseSvgDimensions(refrigeradorRaw)
const mueble1Dims = parseSvgDimensions(mueble1Raw)
const cama1Dims = parseSvgDimensions(cama1Raw)
const automovilFrontal1Dims = parseSvgDimensions(automovilFrontal1Raw)
const camionLateral1Dims = parseSvgDimensions(camionLateral1Raw)

export const SPRITE_REGISTRY: Record<CharacterType, SpriteConfig> = {
  // Móvil
  square: { path: '', width: 50, height: 50 },
  'caminando-1': {
    path: toDataUri(caminando1Raw),
    width: caminando1Dims.width,
    height: caminando1Dims.height,
  },
  'caminando-2': {
    path: toDataUri(caminando2Raw),
    width: caminando2Dims.width,
    height: caminando2Dims.height,
  },
  'automovil-1': {
    path: toDataUri(automovil1Raw),
    width: automovil1Dims.width,
    height: automovil1Dims.height,
  },
  'bicicleta-1': {
    path: toDataUri(bicicleta1Raw),
    width: bicicleta1Dims.width,
    height: bicicleta1Dims.height,
  },
  'bicicleta-2': {
    path: toDataUri(bicicleta2Raw),
    width: bicicleta2Dims.width,
    height: bicicleta2Dims.height,
  },
  'paseando-perro-1': {
    path: toDataUri(paseandoPerro1Raw),
    width: paseandoPerro1Dims.width,
    height: paseandoPerro1Dims.height,
  },
  'trotando-1': {
    path: toDataUri(trotando1Raw),
    width: trotando1Dims.width,
    height: trotando1Dims.height,
  },
  'viendo-mapa-1': {
    path: toDataUri(viendoMapa1Raw),
    width: viendoMapa1Dims.width,
    height: viendoMapa1Dims.height,
  },

  // Pesos
  'caja-rectangular': {
    path: toDataUri(cajaRectangularRaw),
    width: cajaRectangularDims.width,
    height: cajaRectangularDims.height,
  },
  'refrigerador': {
    path: toDataUri(refrigeradorRaw),
    width: refrigeradorDims.width,
    height: refrigeradorDims.height,
  },
  'mueble-1': {
    path: toDataUri(mueble1Raw),
    width: mueble1Dims.width,
    height: mueble1Dims.height,
  },
  'cama-1': {
    path: toDataUri(cama1Raw),
    width: cama1Dims.width,
    height: cama1Dims.height,
  },
  'automovil-frontal-1': {
    path: toDataUri(automovilFrontal1Raw),
    width: automovilFrontal1Dims.width,
    height: automovilFrontal1Dims.height,
  },
  'camion-lateral-1': {
    path: toDataUri(camionLateral1Raw),
    width: camionLateral1Dims.width,
    height: camionLateral1Dims.height,
  },

  // Actores
  'empujando-1': {
    path: toDataUri(empujando1Raw),
    width: empujando1Dims.width,
    height: empujando1Dims.height,
  },
  'empujando-2': {
    path: toDataUri(empujando2Raw),
    width: empujando2Dims.width,
    height: empujando2Dims.height,
  },
  'empujando-3': {
    path: toDataUri(empujando3Raw),
    width: empujando3Dims.width,
    height: empujando3Dims.height,
  },
  'empujando-4': {
    path: toDataUri(empujando4Raw),
    width: empujando4Dims.width,
    height: empujando4Dims.height,
  },
  'empujando-5': {
    path: toDataUri(empujando5Raw),
    width: empujando5Dims.width,
    height: empujando5Dims.height,
  },
  'tirando-1': {
    path: toDataUri(tirando1Raw),
    width: tirando1Dims.width,
    height: tirando1Dims.height,
  },
  'tirando-2': {
    path: toDataUri(tirando2Raw),
    width: tirando2Dims.width,
    height: tirando2Dims.height,
  },
  'tirando-3': {
    path: toDataUri(tirando3Raw),
    width: tirando3Dims.width,
    height: tirando3Dims.height,
  },
  'tirando-4': {
    path: toDataUri(tirando4Raw),
    width: tirando4Dims.width,
    height: tirando4Dims.height,
  },
};

export function getSpriteConfig(type: CharacterType): SpriteConfig {
  return SPRITE_REGISTRY[type];
}
