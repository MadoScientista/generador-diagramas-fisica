import { ModuleRegistry, layout, render } from '../core/index.ts';
import type {
  PipelineResult,
  PipelineError,
  SceneGraph,
  CharacterType,
  GroundType,
  LayoutScene,
} from '../core/types.ts';
import type { MassUnit, ForceUnit, AccelerationUnit } from '../core/units.ts';
import type { FuerzaDiagramControls, ScenarioControls, ScenarioId, FuerzaResolvedVars } from '../modules/fuerza/types.ts';
import { FUERZA_SCENARIOS } from '../modules/fuerza/types.ts';
import { resolveFuerza } from '../modules/fuerza/physics.ts';
import { renderFuerzaDCL } from '../modules/fuerza/dcl-renderer.ts';
import type { SceneGraphNode } from '../core/types.ts';

const FUERZA_VIEWPORT_WIDTH = 476;
const FUERZA_SURFACE_WIDTH = 450;

const FUERZA_LAYOUT_OPTIONS = {
  viewportWidth: FUERZA_VIEWPORT_WIDTH,
  surfaceWidth: FUERZA_SURFACE_WIDTH,
};

interface GenerateOptions {
  moduleId: string;
  rawInput: Record<string, string>;
  scenario: ScenarioId;
  mUnit: MassUnit;
  FUnit: ForceUnit;
  aUnit: AccelerationUnit;
  controls: FuerzaDiagramControls;
  scenarioControls: ScenarioControls;
  massType?: CharacterType;
  actorType?: CharacterType;
  actorType2?: CharacterType;
  ground?: GroundType;
}

interface PipelineResultExtended {
  type: PipelineResult['type'];
  message?: string;
  detail?: string;
  svg?: string;
  sceneSvg?: string;
  dclSvg?: string;
  layoutScene?: unknown;
  computedField?: null | string;
  resolvedValues?: FuerzaResolvedVars;
}

function renderSceneOnly(layoutScene: LayoutScene): string {
  return render({
    ...layoutScene,
    nodes: layoutScene.nodes.filter(
      (pn) => pn.node.type !== 'vector' && pn.node.type !== 'label'
    ),
  });
}

function filterSceneForDCL(scene: SceneGraph, controls: FuerzaDiagramControls): SceneGraph {
  const VECTOR_IDS: Array<[string, keyof FuerzaDiagramControls]> = [
    ['vector-P', 'P'],
    ['vector-N', 'N'],
    ['vector-F1', 'F'],
    ['vector-F2', 'F2'],
    ['vector-fr', 'fr'],
    ['vector-T', 'T'],
    ['vector-sumF', 'sumF'],
    ['vector-Px', 'Px'],
    ['vector-Py', 'Py'],
  ];

  const LABEL_IDS: Array<[string, keyof FuerzaDiagramControls]> = [
    ['label-P', 'P'],
    ['label-N', 'N'],
    ['label-F1', 'F'],
    ['label-F2', 'F2'],
    ['label-fr', 'fr'],
    ['label-T', 'T'],
    ['label-sumF', 'sumF'],
    ['label-Px', 'Px'],
    ['label-Py', 'Py'],
  ];

  function filterNode(node: SceneGraphNode): SceneGraphNode {
    if (node.type === 'scene' || node.type === 'group') {
      return {
        ...node,
        children: (node as { children: SceneGraphNode[] }).children.map(filterNode),
      };
    }

    if (node.type === 'vector') {
      const entry = VECTOR_IDS.find(([id]) => id === node.id);
      if (entry) {
        const [, key] = entry;
        const showVector = controls[key].showVector ?? false;
        const hasValue = (node.magnitude ?? 0) !== 0;
        return { ...node, visible: showVector && hasValue };
      }
      return { ...node, visible: false };
    }

    if (node.type === 'label') {
      const entry = LABEL_IDS.find(([id]) => id === node.id);
      if (entry) {
        const [, key] = entry;
        return { ...node, visible: controls[key].showLabel };
      }
      return { ...node, visible: false };
    }

    return node;
  }

  return filterNode(scene) as SceneGraph;
}

export class PhysicsDiagramEngineFuerza {
  private registry: ModuleRegistry;

  constructor(registry: ModuleRegistry) {
    this.registry = registry;
  }

  generate(opts: GenerateOptions): PipelineResultExtended {
    const { moduleId, rawInput, scenario, mUnit, FUnit, aUnit, controls, scenarioControls, massType = 'caja-rectangular', actorType = 'empujando-1', actorType2 = 'tirando-1', ground = 'line' } = opts;

    const requiredFields = FUERZA_SCENARIOS[scenario].requiredFields;
    const filledFields = requiredFields.filter((k) => rawInput[k]?.trim() !== '');

    if (filledFields.length < requiredFields.length) {
      return this.renderBase(massType, ground);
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
        alpha: parseOptional('alpha'),
        F2: parseOptional('F2'),
        alpha2: parseOptional('alpha2'),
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
      scenarioControls,
      massType,
      actorType,
      actorType2,
      ground,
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
      layoutScene = layout(sceneGraph, FUERZA_LAYOUT_OPTIONS);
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
      sceneSvg: renderSceneOnly(layoutScene),
      dclSvg: renderFuerzaDCL(filterSceneForDCL(sceneGraph, controls)),
      layoutScene,
      computedField: null,
      resolvedValues: resolved,
    };
  }

  private renderBase(massType: CharacterType = 'caja-rectangular', ground: GroundType = 'line'): PipelineResultExtended & { type: 'success' } {
    const baseScene: SceneGraph = {
      id: 'scene',
      type: 'scene',
      visible: true,
      children: [
        {
          id: 'ground',
          type: 'ground',
          visible: ground !== 'line',
          groundType: ground,
        },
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
          characterType: massType,
        },
      ],
    };

    const layoutScene = layout(baseScene, FUERZA_LAYOUT_OPTIONS);
    const svg = render(layoutScene);
    return {
      type: 'success',
      svg,
      sceneSvg: renderSceneOnly(layoutScene),
      dclSvg: renderFuerzaDCL(baseScene),
      layoutScene,
    };
  }

  private error(type: PipelineError['type'], message: string): PipelineError {
    return { type, message };
  }
}
