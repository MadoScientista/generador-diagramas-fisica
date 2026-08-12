import { ModuleRegistry, layout, render } from '../core/index.ts';
import type {
  PipelineResult,
  PipelineError,
  SceneGraph,
  CharacterType,
} from '../core/types.ts';
import type { MassUnit, ForceUnit, AccelerationUnit } from '../core/units.ts';
import type { FuerzaDiagramControls, ScenarioId, FuerzaResolvedVars } from '../modules/fuerza/types.ts';
import { FUERZA_SCENARIOS } from '../modules/fuerza/types.ts';
import { resolveFuerza } from '../modules/fuerza/physics.ts';

interface GenerateOptions {
  moduleId: string;
  rawInput: Record<string, string>;
  scenario: ScenarioId;
  mUnit: MassUnit;
  FUnit: ForceUnit;
  aUnit: AccelerationUnit;
  controls: FuerzaDiagramControls;
  characterType?: CharacterType;
}

interface PipelineResultExtended {
  type: PipelineResult['type'];
  message?: string;
  detail?: string;
  svg?: string;
  layoutScene?: unknown;
  computedField?: null | string;
  resolvedValues?: FuerzaResolvedVars;
}

export class PhysicsDiagramEngineFuerza {
  private registry: ModuleRegistry;

  constructor(registry: ModuleRegistry) {
    this.registry = registry;
  }

  generate(opts: GenerateOptions): PipelineResultExtended {
    const { moduleId, rawInput, scenario, mUnit, FUnit, aUnit, controls, characterType = 'square' } = opts;

    const requiredFields = FUERZA_SCENARIOS[scenario].requiredFields;
    const filledFields = requiredFields.filter((k) => rawInput[k]?.trim() !== '');

    if (filledFields.length < requiredFields.length) {
      return this.renderBase(characterType);
    }

    const module = this.registry.get(moduleId);
    if (!module) {
      return this.error('validation', `Modulo "${moduleId}" no encontrado.`);
    }

    const validation = module.validate(rawInput);
    if (!validation.valid) {
      return {
        type: 'validation',
        message: validation.errors.map((e) => `${e.field}: ${e.message}`).join('; '),
      };
    }

    function parseOptional(key: string): number | undefined {
      const v = rawInput[key]?.trim();
      if (v === undefined || v === '') return undefined;
      return Number(v);
    }

    let resolved;
    try {
      resolved = resolveFuerza({
        scenario,
        m: Number(rawInput['m']),
        F: parseOptional('F'),
        muK: parseOptional('muK'),
        muS: parseOptional('muS'),
        theta: parseOptional('theta'),
        a: parseOptional('a'),
        g: parseOptional('g'),
        mUnit,
        FUnit,
        aUnit,
      });
    } catch (e) {
      return this.error('physics', (e as Error).message);
    }

    const physicsResultWithUnits = {
      ...resolved,
      mUnit,
      FUnit,
      aUnit,
      controls,
      characterType,
    };

    let diagramModel;
    try {
      diagramModel = module.infer(physicsResultWithUnits);
    } catch (e) {
      return this.error('inference', `Error al inferir el diagrama: ${(e as Error).message}`);
    }

    let sceneGraph;
    try {
      sceneGraph = module.buildScene(diagramModel);
    } catch (e) {
      return this.error('scene', `Error al construir la escena: ${(e as Error).message}`);
    }

    let layoutScene;
    try {
      layoutScene = layout(sceneGraph);
    } catch (e) {
      return this.error('layout', `Error de layout: ${(e as Error).message}`);
    }

    let svg: string;
    try {
      svg = render(layoutScene);
    } catch (e) {
      return this.error('render', `Error al renderizar: ${(e as Error).message}`);
    }

    return {
      type: 'success',
      svg,
      layoutScene,
      computedField: null,
      resolvedValues: resolved,
    };
  }

  private renderBase(characterType: CharacterType = 'square'): PipelineResultExtended & { type: 'success' } {
    const baseScene: SceneGraph = {
      id: 'scene',
      type: 'scene',
      visible: true,
      children: [
        {
          id: 'surface',
          type: 'surface',
          visible: true,
          angle: 0,
        },
        {
          id: 'block',
          type: 'character',
          visible: true,
          orientation: 'none',
          characterType,
        },
      ],
    };

    const layoutScene = layout(baseScene);
    const svg = render(layoutScene);
    return { type: 'success', svg, layoutScene };
  }

  private error(type: PipelineError['type'], message: string): PipelineError {
    return { type, message };
  }
}
