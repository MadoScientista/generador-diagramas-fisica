import { ModuleRegistry } from '../../../core/module-registry.ts';
import { PhysicsDiagramEngineMRUV } from '../../../app/engine-mruv.ts';
import { PhysicsDiagramEngineFuerza } from '../../../app/engine-fuerza.ts';
import { MRUVModule } from '../../../modules/mruv/index.ts';
import { FuerzaModule } from '../../../modules/fuerza/index.ts';
import type { DiagramControls } from '../../../modules/mruv/types.ts';
import {
  defaultControlsFor,
  defaultScenarioControlsFor,
} from '../../../modules/fuerza/types.ts';
import { PLANO_CARTESIANO_DEFAULTS } from '../../../modules/plano-cartesiano/defaults.ts';
import { renderPlanoCartesiano } from '../../../modules/plano-cartesiano/render.ts';

export interface HomePreviews {
  mruvSvg: string | null;
  fuerzaSvg: string | null;
  fuerzaDclSvg: string | null;
  planoSvg: string | null;
}

const MRUV_PREVIEW_CONTROLS: DiagramControls = {
  xi: { showLabel: true, showValue: true, showCharacter: true },
  xf: { showLabel: true, showValue: true, showCharacter: true },
  vi: { showLabel: true, showValue: true, showVector: true },
  vf: { showLabel: true, showValue: true, showVector: true },
  a: { showLabel: true, showValue: true, showVector: true },
  t: { showLabel: true, showValue: true },
  dx: { showLabel: false, showValue: false, showVector: false },
};

let cachedPreviews: HomePreviews | null = null;

function generateMRUVPreview(): string | null {
  const registry = new ModuleRegistry();
  registry.register(MRUVModule);
  const engine = new PhysicsDiagramEngineMRUV(registry);

  const res = engine.generate({
    moduleId: 'mruv',
    rawInput: {
      xi: '10',
      xf: '',
      vi: '10',
      vf: '',
      a: '1',
      t: '10',
    },
    xiUnit: 'm',
    xfUnit: 'm',
    viUnit: 'm/s',
    vfUnit: 'm/s',
    aUnit: 'm/s^2',
    timeUnit: 's',
    controls: MRUV_PREVIEW_CONTROLS,
    characterType: 'caminando-1',
    ground: 'grass',
  });

  return res.type === 'success' ? (res.svg ?? null) : null;
}

function generateFuerzaPreview(): { svg: string | null; dclSvg: string | null } {
  const registry = new ModuleRegistry();
  registry.register(FuerzaModule);
  const engine = new PhysicsDiagramEngineFuerza(registry);

  const res = engine.generate({
    moduleId: 'fuerza',
    rawInput: {
      m: '2',
      F: '12',
      F2: '',
      alpha2: '180',
      muS: '0.2',
      muK: '0.15',
      theta: '',
      a: '',
      g: '9.8',
    },
    scenario: 'superficie-horizontal',
    mUnit: 'kg',
    FUnit: 'N',
    aUnit: 'm/s^2',
    controls: defaultControlsFor('superficie-horizontal'),
    scenarioControls: defaultScenarioControlsFor('superficie-horizontal'),
    massType: 'caja-rectangular',
    actorType: 'empujando-1',
    actorType2: 'tirando-1',
    ground: 'grass',
  });

  if (res.type !== 'success') {
    return { svg: null, dclSvg: null };
  }

  return {
    svg: res.svg ?? null,
    dclSvg: res.dclSvg ?? null,
  };
}

function generatePlanoPreview(): string | null {
  const res = renderPlanoCartesiano({
    ...PLANO_CARTESIANO_DEFAULTS,
    xAxis: { ...PLANO_CARTESIANO_DEFAULTS.xAxis, min: '-6', max: '6', step: '2' },
    yAxis: { ...PLANO_CARTESIANO_DEFAULTS.yAxis, min: '-6', max: '6', step: '2' },
    appearance: {
      ...PLANO_CARTESIANO_DEFAULTS.appearance,
      labelFontSize: 13,
    },
  });

  return res.svg;
}

export function getHomePreviews(): HomePreviews {
  if (cachedPreviews) return cachedPreviews;

  const fuerza = generateFuerzaPreview();
  cachedPreviews = {
    mruvSvg: generateMRUVPreview(),
    fuerzaSvg: fuerza.svg,
    fuerzaDclSvg: fuerza.dclSvg,
    planoSvg: generatePlanoPreview(),
  };

  return cachedPreviews;
}
