import type { ForceUnit, MassUnit, AccelerationUnit } from '../../core/units.ts';
import type { CharacterType, GroundType } from '../../core/types.ts';

export type ScenarioId =
  | 'superficie-horizontal'
  | 'cuerpo-colgado'
  | 'plano-inclinado'
  | 'poleas';

export type FuerzaFieldKey = 'm' | 'F' | 'F2' | 'alpha2' | 'muK' | 'muS' | 'theta' | 'a';

export type FuerzaElementId = 'P' | 'N' | 'F' | 'F2' | 'fr' | 'T' | 'sumF' | 'a' | 'Px' | 'Py';

export interface ElementControls {
  showLabel: boolean;
  showValue: boolean;
  showVector?: boolean;
}

export type FuerzaDiagramControls = Record<FuerzaElementId, ElementControls>;

export type CoefficientElementId = 'muK' | 'muS';

export type ScenarioControls = Record<FuerzaElementId, ElementControls> & Record<CoefficientElementId, ElementControls>;

export interface AppliedForce {
  magnitude: number;
  angle: number;
}

export interface VerticalResolvedVars {
  masses: number[];
  weights: number[];
  tensions: number[];
  totalMass: number;
  a: number;
  sumF: number;
}

export interface VerticalControlsState {
  P: ElementControls[];
  T: ElementControls[];
  m: ElementControls[];
  g: ElementControls;
  sumF: ElementControls;
}

export interface VerticalDclControlsState {
  P: ElementControls[];
  T: ElementControls[];
  sumF: ElementControls;
}

export type VerticalDataKind = 'T' | 'm';
export type VerticalSceneGroup = 'P' | 'T' | 'm' | 'g' | 'sumF';
export type VerticalDclGroup = 'P' | 'T' | 'sumF';

export interface VerticalSceneZeros {
  P: boolean[];
  T: boolean[];
  m: boolean[];
  g: boolean;
  sumF: boolean;
}

export interface VerticalDclZeros {
  P: boolean[];
  T: boolean[];
  sumF: boolean;
}

export interface FuerzaScenarioInfo {
  id: ScenarioId;
  label: string;
  description: string;
  requiredFields: FuerzaFieldKey[];
  rows: FuerzaElementId[];
  placeholder?: boolean;
}

export const SCENARIO_IDS: ScenarioId[] = [
  'superficie-horizontal',
  'cuerpo-colgado',
  'plano-inclinado',
  'poleas',
];

export const FUERZA_SCENARIOS: Record<ScenarioId, FuerzaScenarioInfo> = {
  'superficie-horizontal': {
    id: 'superficie-horizontal',
    label: 'Suelo',
    description: 'Bloque sobre una superficie horizontal con rozamiento. Si F <= μs·N permanece en reposo (friccion estatica); si F > μs·N desliza con friccion cinetica.',
    requiredFields: ['m', 'F'],
    rows: ['P', 'N', 'F', 'F2', 'fr', 'sumF', 'a'],
  },
  'cuerpo-colgado': {
    id: 'cuerpo-colgado',
    label: 'Vertical',
    description: 'Cuerpo colgado en equilibrio estático (a = 0) por una o varias cuerdas, con masas y tensiones múltiples.',
    requiredFields: [],
    rows: [],
  },
  'plano-inclinado': {
    id: 'plano-inclinado',
    label: 'Plano inclinado',
    description: 'Bloque sobre un plano inclinado con angulo θ y rozamiento. Si Px <= μs·N permanece en reposo; si Px > μs·N desliza con friccion cinetica.',
    requiredFields: ['m', 'theta'],
    rows: ['P', 'N', 'Px', 'Py', 'fr', 'sumF', 'a'],
  },
  poleas: {
    id: 'poleas',
    label: 'Poleas',
    description: 'Sistema de poleas. Proximamente.',
    requiredFields: [],
    rows: [],
    placeholder: true,
  },
};

export const DEFAULT_G = 9.8;

export function defaultControlsFor(_scenario: ScenarioId): FuerzaDiagramControls {
  void _scenario;
  return {
    P: { showLabel: true, showValue: true, showVector: true },
    N: { showLabel: true, showValue: true, showVector: true },
    F: { showLabel: true, showValue: true, showVector: true },
    F2: { showLabel: true, showValue: true, showVector: true },
    fr: { showLabel: true, showValue: true, showVector: true },
    T: { showLabel: true, showValue: true, showVector: true },
    sumF: { showLabel: false, showValue: false, showVector: false },
    a: { showLabel: false, showValue: false, showVector: false },
    Px: { showLabel: true, showValue: true, showVector: true },
    Py: { showLabel: true, showValue: true, showVector: true },
  };
}

export function defaultScenarioControlsFor(_scenario: ScenarioId): ScenarioControls {
  void _scenario;
  return {
    ...defaultControlsFor(_scenario),
    muK: { showLabel: true, showValue: true },
    muS: { showLabel: true, showValue: true },
  };
}

export function defaultVerticalSceneControls(pCount = 1, tCount = 1, mCount = 1): VerticalControlsState {
  return {
    P: Array.from({ length: pCount }, () => ({ showLabel: true, showValue: true, showVector: true })),
    T: Array.from({ length: tCount }, () => ({ showLabel: true, showValue: true, showVector: true })),
    m: Array.from({ length: mCount }, () => ({ showLabel: true, showValue: true })),
    g: { showLabel: true, showValue: true },
    sumF: { showLabel: false, showValue: false, showVector: false },
  };
}

export function defaultVerticalDclControls(pCount = 1, tCount = 1): VerticalDclControlsState {
  return {
    P: Array.from({ length: pCount }, () => ({ showLabel: true, showValue: true, showVector: true })),
    T: Array.from({ length: tCount }, () => ({ showLabel: true, showValue: true, showVector: true })),
    sumF: { showLabel: false, showValue: false, showVector: false },
  };
}

export interface VerticalRawInput {
  masses: Array<number | undefined>;
  tensions: Array<number | undefined>;
}

export interface FuerzaSolveInput {
  scenario: ScenarioId;
  m: number;
  g?: number;
  F?: number;
  alpha?: number;
  F2?: number;
  alpha2?: number;
  muK?: number;
  muS?: number;
  theta?: number;
  a?: number;
  mUnit: MassUnit;
  FUnit: ForceUnit;
  aUnit: AccelerationUnit;
  vertical?: VerticalRawInput;
}

export interface FuerzaResolvedVars {
  scenario: ScenarioId;
  m: number;
  g: number;
  P: number;
  N: number;
  F1: AppliedForce;
  F2: AppliedForce;
  FNetX: number;
  fr: number;
  T: number;
  Px: number;
  Py: number;
  sumF: number;
  a: number;
  theta: number;
  muK: number;
  muS: number;
  vertical?: VerticalResolvedVars;
}

export interface FuerzaResult {
  scenario: ScenarioId;
  m: number;
  g: number;
  P: number;
  N: number;
  F1: AppliedForce;
  F2: AppliedForce;
  FNetX: number;
  fr: number;
  T: number;
  Px: number;
  Py: number;
  sumF: number;
  a: number;
  theta: number;
  muK: number;
  muS: number;
  mUnit: MassUnit;
  FUnit: ForceUnit;
  aUnit: AccelerationUnit;
  controls?: FuerzaDiagramControls;
  scenarioControls?: ScenarioControls;
  vertical?: VerticalResolvedVars;
  verticalSceneControls?: VerticalControlsState;
  massType?: CharacterType;
  actorType?: CharacterType;
  actorType2?: CharacterType;
  ground?: GroundType;
}

export interface FuerzaDiagramModel {
  scenario: ScenarioId;
  m: number;
  g: number;
  P: number;
  N: number;
  F1: AppliedForce;
  F2: AppliedForce;
  FNetX: number;
  fr: number;
  T: number;
  Px: number;
  Py: number;
  sumF: number;
  a: number;
  theta: number;
  muK: number;
  muS: number;
  mUnit: MassUnit;
  FUnit: ForceUnit;
  aUnit: AccelerationUnit;
  controls: FuerzaDiagramControls;
  scenarioControls: ScenarioControls;
  vertical?: VerticalResolvedVars;
  verticalSceneControls?: VerticalControlsState;
  massType: CharacterType;
  actorType: CharacterType;
  actorType2: CharacterType;
  ground: GroundType;
}
