import type { FuerzaResult, FuerzaDiagramModel, FuerzaDiagramControls } from './types.ts';
import type { CharacterType } from '../../core/types.ts';
import { defaultControlsFor } from './types.ts';

export function inferFuerza(
  result: FuerzaResult & { controls?: FuerzaDiagramControls; massType?: CharacterType; actorType?: CharacterType }
): FuerzaDiagramModel {
  const controls = result.controls ?? defaultControlsFor(result.scenario);

  return {
    scenario: result.scenario,
    m: result.m,
    g: result.g,
    P: result.P,
    N: result.N,
    F: result.F,
    fr: result.fr,
    T: result.T,
    Px: result.Px,
    Py: result.Py,
    sumF: result.sumF,
    a: result.a,
    theta: result.theta,
    muK: result.muK,
    muS: result.muS,
    mUnit: result.mUnit,
    FUnit: result.FUnit,
    aUnit: result.aUnit,
    controls,
    massType: result.massType ?? 'caja-rectangular',
    actorType: result.actorType ?? 'persona-empujando-1',
  };
}
