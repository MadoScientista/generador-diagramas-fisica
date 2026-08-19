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

function computeAnchor(angleDeg: number): 'top' | 'bottom' | 'left' | 'right' {
  const norm = ((angleDeg % 360) + 360) % 360;
  if (norm >= 315 || norm < 45) return 'right';
  if (norm >= 45 && norm < 135) return 'top';
  if (norm >= 135 && norm < 225) return 'left';
  return 'bottom';
}

export function buildFuerzaScene(model: FuerzaDiagramModel): SceneGraph {
  const { scenario, controls, theta } = model;
  const FUnit = model.FUnit;

  const hasSurface = scenario !== 'cuerpo-colgado';
  const hasNormal =
    scenario === 'superficie-horizontal' || scenario === 'plano-inclinado';
  const hasAppliedForce = scenario === 'superficie-horizontal';
  const hasTension = scenario === 'cuerpo-colgado';
  const hasPx = scenario === 'plano-inclinado';
  const hasPy = scenario === 'plano-inclinado';

  const showFr = model.fr !== 0;
  const showSumF = model.sumF !== 0;
  const showF1 = hasAppliedForce && model.F1.magnitude !== 0;
  const showF2 = hasAppliedForce && model.F2.magnitude !== 0;
  const showActor1 = showF1;
  const showActor2 = showF2;

  const f1Positive = model.F1.angle === 0;
  const f2Positive = model.F2.angle === 0;

  const isEmpujando1 = model.actorType.startsWith('empujando');
  const isEmpujando2 = model.actorType2.startsWith('empujando');

  const actor1Orientation = isEmpujando1
    ? (f1Positive ? 'right' : 'left')
    : (f1Positive ? 'left' : 'right');
  const actor1Side = isEmpujando1
    ? (f1Positive ? 'left' : 'right')
    : (f1Positive ? 'right' : 'left');

  const actor2Orientation = isEmpujando2
    ? (f2Positive ? 'right' : 'left')
    : (f2Positive ? 'left' : 'right');
  const actor2Side = isEmpujando2
    ? (f2Positive ? 'left' : 'right')
    : (f2Positive ? 'right' : 'left');

  const sumFPositive = model.sumF >= 0;

  const nAngle = theta - 90;
  const pxAngle = theta;
  const pyAngle = theta + 90;
  const frAngle = theta + 180;
  const sumFAngle =
    hasAngle(scenario)
      ? (sumFPositive ? theta : theta + 180)
      : scenario === 'cuerpo-colgado'
        ? (sumFPositive ? 270 : 90)
        : undefined;

  const frOpposesNet = model.FNetX >= 0;

  const children: SceneGraphNode[] = [];

  children.push({
    id: 'ground',
    type: 'ground',
    visible: model.ground !== 'line',
    groundType: model.ground,
  });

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
    characterType: model.massType,
  });

  children.push({
    id: 'actor-1',
    type: 'character',
    visible: showActor1,
    orientation: actor1Orientation,
    characterType: model.actorType,
    actorSide: actor1Side,
  });

  children.push({
    id: 'actor-2',
    type: 'character',
    visible: showActor2,
    orientation: actor2Orientation,
    characterType: model.actorType2,
    actorSide: actor2Side,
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

  if (showF1) {
    children.push({
      id: 'vector-F1',
      type: 'vector',
      visible: controls.F.showVector ?? true,
      vectorType: 'force',
      orientation: 'right',
      angle: model.F1.angle,
      anchor: computeAnchor(model.F1.angle),
      magnitude: model.F1.magnitude,
    });
  }

  if (showF2) {
    children.push({
      id: 'vector-F2',
      type: 'vector',
      visible: (controls.F2?.showVector ?? false),
      vectorType: 'force',
      orientation: 'right',
      angle: model.F2.angle,
      anchor: computeAnchor(model.F2.angle),
      magnitude: model.F2.magnitude,
    });
  }

  children.push({
    id: 'vector-fr',
    type: 'vector',
    visible: (controls.fr.showVector ?? true) && showFr,
    vectorType: 'force',
    orientation: frOpposesNet ? 'left' : 'right',
    anchor: frOpposesNet ? 'left' : 'right',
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
    resultant: true,
    magnitude: model.sumF,
    ...(sumFAngle !== undefined ? { angle: sumFAngle } : {}),
  });

  children.push(
    ...mkLabel('label-P', 'label-P', controls.P.showLabel, model.P, FUnit, controls.P),
    ...mkLabel('label-N', 'label-N', controls.N.showLabel && hasNormal, model.N, FUnit, controls.N),
    ...mkLabel('label-F1', 'label-F1', controls.F.showLabel && showF1, model.F1.magnitude, FUnit, controls.F),
    ...mkLabel('label-F2', 'label-F2', (controls.F2?.showLabel ?? false) && showF2, model.F2.magnitude, FUnit, controls.F2 ?? { showValue: true }),
    ...mkLabel('label-fr', 'label-fr', controls.fr.showLabel && showFr, model.fr, FUnit, controls.fr),
    ...mkLabel('label-T', 'label-T', controls.T.showLabel && hasTension, model.T, FUnit, controls.T),
    ...mkLabel('label-Px', 'label-Px', controls.Px.showLabel && hasPx, model.Px, FUnit, controls.Px),
    ...mkLabel('label-Py', 'label-Py', controls.Py.showLabel && hasPy, model.Py, FUnit, controls.Py),
    ...mkLabel('label-sumF', 'label-sumF', controls.sumF.showLabel && showSumF, model.sumF, FUnit, controls.sumF)
  );

  return {
    id: 'scene',
    type: 'scene',
    visible: true,
    children,
  };
}
