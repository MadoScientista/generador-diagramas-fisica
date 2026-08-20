import { useState, useMemo, useCallback, useRef } from 'react';
import { useDiagramControls } from '../hooks/useDiagramControls.ts';
import { useFuerzaDiagram } from '../hooks/useFuerzaDiagram.ts';
import { DiagramDataCardFuerza } from '../ui/components/form/DiagramDataCardFuerza.tsx';
import { DiagramControlsCardFuerza } from '../ui/components/form/DiagramControlsCardFuerza.tsx';
import { DiagramControlsCardEscenario } from '../ui/components/form/DiagramControlsCardEscenario.tsx';
import { DiagramAppearanceCardFuerza } from '../ui/components/form/DiagramAppearanceCardFuerza.tsx';
import { CollapsibleCard } from '../ui/components/shared/CollapsibleCard.tsx';
import { DiagramSection, type ScenarioTab } from '../ui/components/diagram/DiagramSection.tsx';
import { FrictionVsAppliedForceGraph } from '../ui/components/diagram/graphs/FrictionVsAppliedForceGraph.tsx';
import type { CharacterType, GroundType } from '../core/types.ts';
import type { ScenarioId, ScenarioControls, FuerzaElementId } from '../modules/fuerza/types.ts';
import { defaultControlsFor, defaultScenarioControlsFor } from '../modules/fuerza/types.ts';

const DEFAULT_SCENARIO: ScenarioId = 'superficie-horizontal';

const OTHER_VECTOR_KEYS: FuerzaElementId[] = ['P', 'N', 'F', 'F2', 'fr', 'T', 'Px', 'Py'];

const SCENARIO_TABS: ScenarioTab[] = [
  { id: 'superficie-horizontal', label: 'Suelo' },
  { id: 'cuerpo-colgado', label: 'Vertical' },
  { id: 'plano-inclinado', label: 'Plano inclinado' },
  { id: 'poleas', label: 'Poleas' },
];

export function FuerzaGeneratorPage() {
  const [scenario, setScenario] = useState<ScenarioId>(DEFAULT_SCENARIO);
  const { controls, handleControlChange: rawHandleControlChange, resetControls } = useDiagramControls(
    defaultControlsFor(DEFAULT_SCENARIO)
  );

  const savedVectorsRef = useRef<Record<string, { showVector: boolean; showLabel: boolean }>>({});

  const handleControlChange = useCallback(
    (element: keyof typeof controls, field: 'showLabel' | 'showValue' | 'showVector', value: boolean) => {
      if (element === 'sumF' && field === 'showVector') {
        if (value) {
          const snapshot: Record<string, { showVector: boolean; showLabel: boolean }> = {};
          for (const key of OTHER_VECTOR_KEYS) {
            snapshot[key] = {
              showVector: controls[key].showVector ?? false,
              showLabel: controls[key].showLabel ?? false,
            };
          }
          savedVectorsRef.current = snapshot;
          for (const key of OTHER_VECTOR_KEYS) {
            if (controls[key].showVector) {
              rawHandleControlChange(key, 'showVector', false);
            }
            if (controls[key].showLabel) {
              rawHandleControlChange(key, 'showLabel', false);
            }
          }
        } else {
          for (const key of OTHER_VECTOR_KEYS) {
            const saved = savedVectorsRef.current[key];
            if (saved?.showVector) {
              rawHandleControlChange(key, 'showVector', true);
            }
            if (saved?.showLabel) {
              rawHandleControlChange(key, 'showLabel', true);
            }
          }
          savedVectorsRef.current = {};
        }
      }
      rawHandleControlChange(element, field, value);
    },
    [controls, rawHandleControlChange]
  );

  const [scenarioControls, setScenarioControls] = useState<ScenarioControls>(
    defaultScenarioControlsFor(DEFAULT_SCENARIO)
  );

  const handleScenarioControlChange = useCallback(
    (element: keyof ScenarioControls, field: keyof ScenarioControls[keyof ScenarioControls], value: boolean) => {
      setScenarioControls((prev) => ({
        ...prev,
        [element]: { ...prev[element], [field]: value },
      }));
    },
    []
  );

  const [massType, setMassType] = useState<CharacterType>('caja-rectangular');
  const [actorType, setActorType] = useState<CharacterType>('empujando-1');
  const [actorType2, setActorType2] = useState<CharacterType>('tirando-1');
  const [ground, setGround] = useState<GroundType>('grass');
  const [openCard, setOpenCard] = useState<'datos' | 'elementos' | 'escenario' | 'apariencia' | null>('datos');

  const handleToggleCard = useCallback((card: 'datos' | 'elementos' | 'escenario' | 'apariencia') => {
    setOpenCard((prev) => (prev === card ? null : card));
  }, []);

  const handleScenarioChange = useCallback(
    (next: ScenarioId) => {
      setScenario(next);
      resetControls(defaultControlsFor(next));
      setScenarioControls(defaultScenarioControlsFor(next));
    },
    [resetControls]
  );

  const {
    values,
    resolvedValues,
    units,
    result,
    handleChange,
    handleGChange,
    handleUnitChange,
    clearAll,
  } = useFuerzaDiagram(controls, scenarioControls, scenario, massType, actorType, actorType2, ground);

  const physicalZeros = useMemo(() => {
    if (!resolvedValues) return undefined;
    return {
      P: resolvedValues.P === 0,
      N: resolvedValues.N === 0,
      F: resolvedValues.F1.magnitude === 0,
      F2: resolvedValues.F2.magnitude === 0,
      fr: resolvedValues.fr === 0,
      T: resolvedValues.T === 0,
      sumF: resolvedValues.sumF === 0,
      a: resolvedValues.a === 0,
      Px: resolvedValues.Px === 0,
      Py: resolvedValues.Py === 0,
    };
  }, [resolvedValues]);

  const frictionGraphSvg = useMemo(() => {
    if (scenario !== 'superficie-horizontal') return null;
    return FrictionVsAppliedForceGraph({
      N: resolvedValues?.N ?? null,
      muS: resolvedValues?.muS ?? null,
      muK: resolvedValues?.muK ?? null,
      FNetX: resolvedValues?.FNetX ?? null,
      fr: resolvedValues?.fr ?? null,
      FUnit: units.FUnit,
    });
  }, [scenario, resolvedValues, units.FUnit]);

  const graphs = useMemo(() => {
    if (scenario !== 'superficie-horizontal' || frictionGraphSvg === null) return [];
    return [
      {
        id: 'fr-vs-f',
        title: 'Fuerza de roce vs Fuerza aplicada',
        svg: frictionGraphSvg,
        filename: 'fuerza-roce-vs-fuerza-aplicada.svg',
      },
    ];
  }, [scenario, frictionGraphSvg]);

  const isPlaceholderScenario = scenario === 'poleas' || scenario === 'plano-inclinado' || scenario === 'cuerpo-colgado';

  const handleClear = () => {
    clearAll();
    setScenario(DEFAULT_SCENARIO);
    setMassType('caja-rectangular');
    setActorType('empujando-1');
    setActorType2('tirando-1');
    setGround('grass');
    resetControls(defaultControlsFor(DEFAULT_SCENARIO));
    setScenarioControls(defaultScenarioControlsFor(DEFAULT_SCENARIO));
  };

  return (
    <div className="generator-page fuerza-page">
      <section className="input-section">
        <CollapsibleCard title="Datos del diagrama" open={openCard === 'datos'} onToggle={() => handleToggleCard('datos')}>
          <DiagramDataCardFuerza
            scenario={scenario}
            values={values}
            units={units}
            onValueChange={handleChange}
            onGChange={handleGChange}
            onUnitChange={handleUnitChange}
            onClear={handleClear}
            showTitle={false}
          />
        </CollapsibleCard>
        <CollapsibleCard title="Elementos Escenario" open={openCard === 'escenario'} onToggle={() => handleToggleCard('escenario')}>
          <DiagramControlsCardEscenario
            controls={scenarioControls}
            onControlChange={handleScenarioControlChange}
            scenario={scenario}
            physicalZeros={physicalZeros}
            showTitle={false}
          />
        </CollapsibleCard>
        <CollapsibleCard title="Elementos DCL" open={openCard === 'elementos'} onToggle={() => handleToggleCard('elementos')}>
          <DiagramControlsCardFuerza
            controls={controls}
            onControlChange={handleControlChange}
            scenario={scenario}
            physicalZeros={physicalZeros}
            showTitle={false}
          />
        </CollapsibleCard>
        <CollapsibleCard title="Apariencia del diagrama" open={openCard === 'apariencia'} onToggle={() => handleToggleCard('apariencia')}>
          <DiagramAppearanceCardFuerza
            massType={massType}
            onMassTypeChange={setMassType}
            actorType={actorType}
            onActorTypeChange={setActorType}
            actorType2={actorType2}
            onActorType2Change={setActorType2}
            ground={ground}
            onGroundChange={setGround}
          />
        </CollapsibleCard>
      </section>

      <section className="diagram-section diagram-section--stretch">
        <DiagramSection
          svg={isPlaceholderScenario ? null : result.svg}
          sceneSvg={isPlaceholderScenario ? null : result.sceneSvg}
          dclSvg={isPlaceholderScenario ? null : result.dclSvg}
          error={isPlaceholderScenario ? null : result.error}
          errorDetail={isPlaceholderScenario ? null : result.errorDetail}
          diagramFilename="diagrama-fuerza.svg"
          graphs={graphs}
          scenarioTabs={SCENARIO_TABS}
          activeScenario={scenario}
          onScenarioChange={(id) => handleScenarioChange(id as ScenarioId)}
          placeholder={isPlaceholderScenario ? `El escenario ${SCENARIO_TABS.find(t => t.id === scenario)?.label ?? scenario} esta en construccion y aparecera pronto.` : undefined}
          noGraphsMessage="No hay graficos disponibles para este escenario."
          diagramTabLabel="Diagramas"
          graphsTabLabel="Gráfico"
          exportButtons={[
            { label: 'Exportar Escenario', svg: isPlaceholderScenario ? null : result.sceneSvg, filename: 'diagrama-fuerza.png' },
            { label: 'Exportar DCL', svg: isPlaceholderScenario ? null : result.dclSvg, filename: 'dcl-fuerza.png' },
          ]}
        />
      </section>
    </div>
  );
}
