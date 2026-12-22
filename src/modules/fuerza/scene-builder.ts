import type { SceneGraph, SceneGraphNode, SemanticRole } from '../../core/types.ts';
import { buildLabelSegments, buildSymbolValueSegments } from '../../core/format.ts';
import type { FuerzaDiagramModel, ScenarioId } from './types.ts';
import { defaultVerticalSceneControls } from './types.ts';

function mkLabel(
  id: string,
  semanticRole: SemanticRole,
  exists: boolean,
  showLabel: boolean,
  showValue: boolean,
  value: number,
  unit: string,
): SceneGraphNode[] {
  if (!exists) return [];
  const prefix = id.replace('label-', '');
  const { segments, text } = buildLabelSegments(prefix, showValue, value, unit);
  return [{ id, type: 'label', visible: showLabel, text, segments, semanticRole }];
}

function mkCoefficientLabel(
  id: string,
  semanticRole: SemanticRole,
  showLabel: boolean,
  showValue: boolean,
  value: number,
): SceneGraphNode[] {
  if (!showLabel && !showValue) return [];
  const prefix = id.replace('label-', '');
  const { segments, text } = buildSymbolValueSegments(prefix, showLabel, showValue, value, '');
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

function mkVerticalLabel(
  id: string,
  semanticRole: SemanticRole,
  showLabel: boolean,
  showValue: boolean,
  value: number,
  unit: string,
  textAnchor: 'start' | 'end',
): SceneGraphNode[] {
  const prefix = id.replace('label-', '');
  const { segments, text } = buildLabelSegments(prefix, showValue, value, unit);
  return [{ id, type: 'label', visible: showLabel, text, segments, semanticRole, textAnchor }];
}

function buildVerticalScene(model: FuerzaDiagramModel): SceneGraph {
  const v = model.vertical!;
  const controls =
    model.verticalSceneControls ??
    defaultVerticalSceneControls(v.weights.length, v.tensions.length, v.masses.length);
  const FUnit = model.FUnit;
  const cableCount = Math.max(v.tensions.length, 1);
  const showBase = cableCount >= 2;
  const sumFVectorActive = controls.sumF.showVector === true;
  const showSumF = Math.abs(v.sumF) > 1e-9;
  const sumFUp = v.sumF >= 0;

  const children: SceneGraphNode[] = [];

  children.push({
    id: 'ceiling',
    type: 'ceiling',
    visible: true,
  });

  for (let i = 0; i < cableCount; i++) {
    children.push({
      id: `cable-${i + 1}`,
      type: 'cable',
      index: i,
      count: cableCount,
      visible: true,
    });
  }

  if (showBase) {
    children.push({
      id: 'base',
      type: 'base',
      visible: true,
    });
  }

  children.push({
    id: 'block',
    type: 'character',
    visible: true,
    orientation: 'none',
    characterType: model.massType,
  });

  v.tensions.forEach((tension, i) => {
    const ctrl = controls.T[i] ?? { showLabel: true, showValue: true, showVector: true };
    const show = Math.abs(tension) > 1e-9;
    if (!show) return;
    children.push({
      id: `vector-T${i + 1}`,
      type: 'vector',
      visible: (ctrl.showVector ?? true) && !sumFVectorActive,
      vectorType: 'force',
      orientation: 'up',
      anchor: 'top',
      magnitude: tension,
    });
  });

  v.weights.forEach((weight, i) => {
    const ctrl = controls.P[i] ?? { showLabel: true, showValue: true, showVector: true };
    const show = Math.abs(weight) > 1e-9;
    if (!show) return;
    children.push({
      id: `vector-P${i + 1}`,
      type: 'vector',
      visible: (ctrl.showVector ?? true) && !sumFVectorActive,
      vectorType: 'force',
      orientation: 'down',
      anchor: 'bottom',
      magnitude: weight,
    });
  });

  children.push({
    id: 'vector-sumF',
    type: 'vector',
    visible: (controls.sumF.showVector ?? false) && showSumF,
    vectorType: 'force',
    orientation: sumFUp ? 'up' : 'down',
    anchor: sumFUp ? 'top' : 'bottom',
    resultant: true,
    magnitude: Math.abs(v.sumF),
  });

  v.tensions.forEach((tension, i) => {
    const ctrl = controls.T[i] ?? { showLabel: true, showValue: true, showVector: true };
    if (Math.abs(tension) <= 1e-9) return;
    const role: SemanticRole = `label-T${i + 1}`;
    children.push(
      ...mkVerticalLabel(
        `label-T${i + 1}`,
        role,
        ctrl.showLabel && !sumFVectorActive,
        ctrl.showValue,
        tension,
        FUnit,
        'start'
      )
    );
  });

  v.weights.forEach((weight, i) => {
    const ctrl = controls.P[i] ?? { showLabel: true, showValue: true, showVector: true };
    if (Math.abs(weight) <= 1e-9) return;
    const role: SemanticRole = `label-P${i + 1}`;
    children.push(
      ...mkVerticalLabel(
        `label-P${i + 1}`,
        role,
        ctrl.showLabel && !sumFVectorActive,
        ctrl.showValue,
        weight,
        FUnit,
        'end'
      )
    );
  });

  v.masses.forEach((mass, i) => {
    const ctrl = controls.m[i] ?? { showLabel: true, showValue: true };
    const role: SemanticRole = `label-m${i + 1}`;
    children.push(
      ...mkVerticalLabel(
        `label-m${i + 1}`,
        role,
        ctrl.showLabel,
        ctrl.showValue,
        mass,
        model.mUnit,
        'end'
      )
    );
  });

  children.push(
    ...mkVerticalLabel(
      'label-g',
      'label-g',
      controls.g.showLabel,
      controls.g.showValue,
      model.g,
      'm/s^2',
      'end'
    )
  );

  if (showSumF) {
    children.push(
      ...mkVerticalLabel(
        'label-sumF',
        'label-sumF',
        controls.sumF.showLabel,
        controls.sumF.showValue,
        v.sumF,
        FUnit,
        sumFUp ? 'start' : 'end'
      )
    );
  }

  return {
    id: 'scene',
    type: 'scene',
    visible: true,
    children,
  };
}

export function buildFuerzaScene(model: FuerzaDiagramModel): SceneGraph {
  const { scenario, scenarioControls, theta } = model;
  if (scenario === 'cuerpo-colgado' && model.vertical) {
    return buildVerticalScene(model);
  }
  const FUnit = model.FUnit;
  const sc = scenarioControls;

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
    visible: sc.P.showVector ?? true,
    vectorType: 'force',
    orientation: 'down',
    anchor: 'center',
    magnitude: model.P,
  });

  children.push({
    id: 'vector-N',
    type: 'vector',
    visible: (sc.N.showVector ?? true) && hasNormal,
    vectorType: 'force',
    orientation: 'up',
    anchor: 'center',
    magnitude: model.N,
    ...(hasAngle(scenario) ? { angle: nAngle } : {}),
  });

  if (showF1) {
    children.push({
      id: 'vector-F1',
      type: 'vector',
      visible: sc.F.showVector ?? true,
      vectorType: 'force',
      orientation: 'right',
      angle: model.F1.angle,
      anchor: computeAnchor(model.F1.angle),
      magnitude: model.F1.magnitude,
      actorId: 'actor-1',
    });
  }

  if (showF2) {
    children.push({
      id: 'vector-F2',
      type: 'vector',
      visible: (sc.F2?.showVector ?? false),
      vectorType: 'force',
      orientation: 'right',
      angle: model.F2.angle,
      anchor: computeAnchor(model.F2.angle),
      magnitude: model.F2.magnitude,
      actorId: 'actor-2',
    });
  }

  children.push({
    id: 'vector-fr',
    type: 'vector',
    visible: (sc.fr.showVector ?? true) && showFr,
    vectorType: 'force',
    orientation: frOpposesNet ? 'left' : 'right',
    anchor: 'below-surface',
    magnitude: model.fr,
    ...(hasAngle(scenario) ? { angle: frAngle } : {}),
  });

  children.push({
    id: 'vector-T',
    type: 'vector',
    visible: (sc.T.showVector ?? true) && hasTension,
    vectorType: 'force',
    orientation: 'up',
    anchor: 'top',
    magnitude: model.T,
  });

  children.push({
    id: 'vector-Px',
    type: 'vector',
    visible: (sc.Px.showVector ?? true) && hasPx,
    vectorType: 'force',
    orientation: 'right',
    anchor: 'center',
    angle: pxAngle,
    magnitude: model.Px,
  });

  children.push({
    id: 'vector-Py',
    type: 'vector',
    visible: (sc.Py.showVector ?? true) && hasPy,
    vectorType: 'force',
    orientation: 'down',
    anchor: 'center',
    angle: pyAngle,
    magnitude: model.Py,
  });

  children.push({
    id: 'vector-sumF',
    type: 'vector',
    visible: (sc.sumF.showVector ?? true) && showSumF,
    vectorType: 'force',
    orientation: sumFPositive ? 'right' : 'left',
    anchor: 'above-mass',
    resultant: true,
    magnitude: model.sumF,
    ...(sumFAngle !== undefined ? { angle: sumFAngle } : {}),
  });

  children.push(
    ...mkLabel('label-P', 'label-P', true, sc.P.showLabel, sc.P.showValue, Math.cos(90 * Math.PI / 180) < 0 ? -model.P : model.P, FUnit),
    ...mkLabel('label-N', 'label-N', hasNormal, sc.N.showLabel, sc.N.showValue, model.N, FUnit),
    ...mkLabel('label-F1', 'label-F1', showF1, sc.F.showLabel, sc.F.showValue, Math.cos((model.F1.angle * Math.PI) / 180) < 0 ? -model.F1.magnitude : model.F1.magnitude, FUnit),
    ...mkLabel('label-F2', 'label-F2', showF2, sc.F2?.showLabel ?? false, sc.F2?.showValue ?? true, Math.cos((model.F2.angle * Math.PI) / 180) < 0 ? -model.F2.magnitude : model.F2.magnitude, FUnit),
    ...mkLabel('label-fr', 'label-fr', showFr, sc.fr.showLabel, sc.fr.showValue, frOpposesNet ? -model.fr : model.fr, FUnit),
    ...mkLabel('label-T', 'label-T', hasTension, sc.T.showLabel, sc.T.showValue, model.T, FUnit),
    ...mkLabel('label-Px', 'label-Px', hasPx, sc.Px.showLabel, sc.Px.showValue, model.Px, FUnit),
    ...mkLabel('label-Py', 'label-Py', hasPy, sc.Py.showLabel, sc.Py.showValue, model.Py, FUnit),
    ...mkLabel('label-sumF', 'label-sumF', showSumF, sc.sumF.showLabel, sc.sumF.showValue, model.sumF, FUnit),
    ...mkCoefficientLabel('label-muK', 'label-muK', sc.muK.showLabel, sc.muK.showValue, model.muK),
    ...mkCoefficientLabel('label-muS', 'label-muS', sc.muS.showLabel, sc.muS.showValue, model.muS),
  );

  return {
    id: 'scene',
    type: 'scene',
    visible: true,
    children,
  };
}
