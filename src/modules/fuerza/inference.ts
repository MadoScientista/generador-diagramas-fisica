import type { FuerzaResult, FuerzaDiagramModel, FuerzaDiagramControls, ScenarioControls } from './types.ts';
import type { CharacterType, GroundType } from '../../core/types.ts';
import { defaultControlsFor, defaultScenarioControlsFor, defaultVerticalSceneControls } from './types.ts';

export function inferFuerza(
  result: FuerzaResult & { controls?: FuerzaDiagramControls; scenarioControls?: ScenarioControls; massType?: CharacterType; actorType?: CharacterType; actorType2?: CharacterType; ground?: GroundType }
): FuerzaDiagramModel {
  const controls = result.controls ?? defaultControlsFor(result.scenario);
  const scenarioControls = result.scenarioControls ?? defaultScenarioControlsFor(result.scenario);
  const verticalSceneControls =
    result.verticalSceneControls ??
    (result.vertical
      ? defaultVerticalSceneControls(
          result.vertical.weights.length,
          result.vertical.tensions.length,
          result.vertical.masses.length
        )
      : undefined);

  return {
    scenario: result.scenario,
    m: result.m,
    g: result.g,
    P: result.P,
    N: result.N,
    F1: result.F1,
    F2: result.F2,
    FNetX: result.FNetX,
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
    scenarioControls,
    vertical: result.vertical,
    verticalSceneControls,
    massType: result.massType ?? 'caja-rectangular',
    actorType: result.actorType ?? 'empujando-1',
    actorType2: result.actorType2 ?? 'tirando-1',
    ground: result.ground ?? 'line',
  };
}
