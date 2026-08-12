import type { SceneGraph, SceneGraphNode, SemanticRole } from '../../core/types.ts';
import { buildLabelSegments } from '../../core/format.ts';
import type { FuerzaDiagramModel, ScenarioId } from './types.ts';

function mkLabel(
  id: string,
  semanticRole: SemanticRole,
  visible: boolean,
  value: number,
  unit: string,
  control: { showValue: boolean }
): SceneGraphNode[] {
  if (!visible) return [];
  const prefix = id.replace('label-', '');
  const { segments, text } = buildLabelSegments(prefix, control.showValue, value, unit);
  return [{ id, type: 'label', visible: true, text, segments, semanticRole }];
}

function hasAngle(scenario: ScenarioId): boolean {
  return scenario === 'plano-inclinado';
}

export function buildFuerzaScene(model: FuerzaDiagramModel): SceneGraph {
  const { scenario, controls, theta } = model;
  const FUnit = model.FUnit;
  const aUnit = model.aUnit;

  const hasSurface = scenario !== 'cuerpo-colgado';
  const hasNormal =
    scenario === 'superficie-horizontal' || scenario === 'plano-inclinado';
  const hasAppliedForce = scenario === 'superficie-horizontal';
  const hasTension = scenario === 'cuerpo-colgado';
  const hasPx = scenario === 'plano-inclinado';
  const hasPy = scenario === 'plano-inclinado';

  const showFr = model.fr !== 0;
  const showSumF = model.sumF !== 0;
  const showA = model.a !== 0;
  const showF = hasAppliedForce && model.F !== 0;

  const FPositive = model.F > 0;
  const frOpposesF = model.F >= 0;
  const sumFPositive = model.sumF >= 0;
  const aPositive = model.a >= 0;

  const nAngle = theta - 90;
  const pxAngle = theta;
  const pyAngle = theta + 90;
  const frAngle = theta + 180;
  const sumFAngle = sumFPositive ? theta : theta + 180;
  const aAngle = aPositive ? theta : theta + 180;

  const children: SceneGraphNode[] = [];

  children.push({
    id: 'surface',
    type: 'surface',
    visible: hasSurface,
    angle: hasSurface ? theta : 0,
  });

  children.push({
    id: 'block',
    type: 'character',
    visible: true,
    orientation: 'none',
    characterType: model.characterType,
  });

  children.push({
    id: 'vector-P',
    type: 'vector',
    visible: controls.P.showVector ?? true,
    vectorType: 'force',
    orientation: 'down',
    anchor: 'bottom',
    magnitude: model.P,
  });

  children.push({
    id: 'vector-N',
    type: 'vector',
    visible: (controls.N.showVector ?? true) && hasNormal,
    vectorType: 'force',
    orientation: 'up',
    anchor: 'bottom',
    magnitude: model.N,
    ...(hasAngle(scenario) ? { angle: nAngle } : {}),
  });

  children.push({
    id: 'vector-F',
    type: 'vector',
    visible: (controls.F.showVector ?? true) && showF,
    vectorType: 'force',
    orientation: FPositive ? 'right' : 'left',
    anchor: FPositive ? 'right' : 'left',
    magnitude: model.F,
  });

  children.push({
    id: 'vector-fr',
    type: 'vector',
    visible: (controls.fr.showVector ?? true) && showFr,
    vectorType: 'force',
    orientation: frOpposesF ? 'left' : 'right',
    anchor: frOpposesF ? 'left' : 'right',
    magnitude: model.fr,
    ...(hasAngle(scenario) ? { angle: frAngle } : {}),
  });

  children.push({
    id: 'vector-T',
    type: 'vector',
    visible: (controls.T.showVector ?? true) && hasTension,
    vectorType: 'force',
    orientation: 'up',
    anchor: 'top',
    magnitude: model.T,
  });

  children.push({
    id: 'vector-Px',
    type: 'vector',
    visible: (controls.Px.showVector ?? true) && hasPx,
    vectorType: 'force',
    orientation: 'right',
    anchor: 'center',
    angle: pxAngle,
    magnitude: model.Px,
  });

  children.push({
    id: 'vector-Py',
    type: 'vector',
    visible: (controls.Py.showVector ?? true) && hasPy,
    vectorType: 'force',
    orientation: 'down',
    anchor: 'center',
    angle: pyAngle,
    magnitude: model.Py,
  });

  children.push({
    id: 'vector-sumF',
    type: 'vector',
    visible: (controls.sumF.showVector ?? true) && showSumF,
    vectorType: 'force',
    orientation: sumFPositive ? 'right' : 'left',
    free: true,
    magnitude: model.sumF,
    ...(hasAngle(scenario) ? { angle: sumFAngle } : {}),
  });

  children.push({
    id: 'vector-a',
    type: 'vector',
    visible: (controls.a.showVector ?? true) && showA,
    vectorType: 'acceleration',
    orientation: aPositive ? 'right' : 'left',
    free: true,
    magnitude: model.a,
    ...(hasAngle(scenario) ? { angle: aAngle } : {}),
  });

  children.push(
    ...mkLabel('label-P', 'label-P', controls.P.showLabel, model.P, FUnit, controls.P),
    ...mkLabel('label-N', 'label-N', controls.N.showLabel && hasNormal, model.N, FUnit, controls.N),
    ...mkLabel('label-F', 'label-F', controls.F.showLabel && showF, model.F, FUnit, controls.F),
    ...mkLabel('label-fr', 'label-fr', controls.fr.showLabel && showFr, model.fr, FUnit, controls.fr),
    ...mkLabel('label-T', 'label-T', controls.T.showLabel && hasTension, model.T, FUnit, controls.T),
    ...mkLabel('label-Px', 'label-Px', controls.Px.showLabel && hasPx, model.Px, FUnit, controls.Px),
    ...mkLabel('label-Py', 'label-Py', controls.Py.showLabel && hasPy, model.Py, FUnit, controls.Py),
    ...mkLabel('label-sumF', 'label-sumF', controls.sumF.showLabel && showSumF, model.sumF, FUnit, controls.sumF),
    ...mkLabel('label-a', 'label-a', controls.a.showLabel && showA, model.a, aUnit, controls.a)
  );

  return {
    id: 'scene',
    type: 'scene',
    visible: true,
    children,
  };
}
