import type { PhysicsModule, ValidationResult, PhysicsResult, DiagramModel, SceneGraph } from '../../core/types.ts';
import { validateFuerza } from './validation.ts';
import { resolveFuerza } from './physics.ts';
import { inferFuerza } from './inference.ts';
import { buildFuerzaScene } from './scene-builder.ts';
import type { FuerzaResult, FuerzaDiagramModel, ScenarioId } from './types.ts';

export const FuerzaModule: PhysicsModule = {
  info: {
    id: 'fuerza',
    name: 'Fuerza (Leyes de Newton)',
    description: 'Genera diagramas de fuerza (peso, normal, friccion, tension, fuerza resultante) a partir de masa, fuerza y angulo.',
  },
  validate(input: Record<string, string>): ValidationResult {
    return validateFuerza(input);
  },
  solve(input: Record<string, number>): PhysicsResult {
    const result = resolveFuerza({
      scenario: (input['scenario'] as unknown as ScenarioId) ?? 'superficie-horizontal',
      m: input['m'],
      F: input['F'],
      muK: input['muK'],
      muS: input['muS'],
      theta: input['theta'],
      a: input['a'],
      g: input['g'],
      mUnit: 'kg',
      FUnit: 'N',
      aUnit: 'm/s^2',
    });
    return result as unknown as PhysicsResult;
  },
  infer(result: PhysicsResult): DiagramModel {
    return inferFuerza(result as unknown as FuerzaResult) as unknown as DiagramModel;
  },
  buildScene(model: DiagramModel): SceneGraph {
    return buildFuerzaScene(model as unknown as FuerzaDiagramModel);
  },
};
