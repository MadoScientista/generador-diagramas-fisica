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
import type {
  ScenarioId,
  ScenarioControls,
  FuerzaElementId,
  ElementControls,
  VerticalControlsState,
  VerticalDclControlsState,
  VerticalSceneGroup,
  VerticalDclGroup,
  VerticalDataKind,
  VerticalSceneZeros,
  VerticalDclZeros,
} from '../modules/fuerza/types.ts';
import {
  defaultControlsFor,
  defaultScenarioControlsFor,
  defaultVerticalSceneControls,
  defaultVerticalDclControls,
} from '../modules/fuerza/types.ts';

const DEFAULT_SCENARIO: ScenarioId = 'superficie-horizontal';

const OTHER_VECTOR_KEYS: FuerzaElementId[] = ['P', 'N', 'F', 'F2', 'fr', 'T', 'Px', 'Py'];

const SCENARIO_TABS: ScenarioTab[] = [
  { id: 'superficie-horizontal', label: 'Suelo' },
  { id: 'cuerpo-colgado', label: 'Vertical' },
  { id: 'plano-inclinado', label: 'Plano inclinado' },
  { id: 'poleas', label: 'Poleas' },
];

const TEMPLATE_WITH_VECTOR: ElementControls = { showLabel: true, showValue: true, showVector: true };
const TEMPLATE_WITHOUT_VECTOR: ElementControls = { showLabel: true, showValue: true };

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

  const [verticalSceneControls, setVerticalSceneControls] = useState<VerticalControlsState>(() =>
    defaultVerticalSceneControls()
  );
  const [verticalDclControls, setVerticalDclControls] = useState<VerticalDclControlsState>(() =>
    defaultVerticalDclControls()
  );
  const savedVerticalSceneRef = useRef<{ P: ElementControls[]; T: ElementControls[] } | null>(null);
  const savedVerticalDclRef = useRef<{ P: ElementControls[]; T: ElementControls[] } | null>(null);

  const handleVerticalSceneControlChange = useCallback(
    (group: VerticalSceneGroup, index: number, field: keyof ElementControls, value: boolean) => {
      if (group === 'sumF' && field === 'showVector') {
        if (value) {
          setVerticalSceneControls((prev) => {
            savedVerticalSceneRef.current = {
              P: prev.P.map((c) => ({ ...c })),
              T: prev.T.map((c) => ({ ...c })),
            };
            return {
              ...prev,
              P: prev.P.map((c) => ({ ...c, showVector: false, showLabel: false, showValue: false })),
              T: prev.T.map((c) => ({ ...c, showVector: false, showLabel: false, showValue: false })),
              sumF: { ...prev.sumF, showVector: true },
            };
          });
        } else {
          const saved = savedVerticalSceneRef.current;
          setVerticalSceneControls((prev) => ({
            ...prev,
            P: prev.P.map((c, i) =>
              saved?.P[i]
                ? {
                    ...c,
                    showVector: saved.P[i].showVector,
                    showLabel: saved.P[i].showLabel,
                    showValue: saved.P[i].showValue,
                  }
                : c
            ),
            T: prev.T.map((c, i) =>
              saved?.T[i]
                ? {
                    ...c,
                    showVector: saved.T[i].showVector,
                    showLabel: saved.T[i].showLabel,
                    showValue: saved.T[i].showValue,
                  }
                : c
            ),
            sumF: { ...prev.sumF, showVector: false },
          }));
          savedVerticalSceneRef.current = null;
        }
        return;
      }

      setVerticalSceneControls((prev) => {
        if (group === 'g') {
          return { ...prev, g: { ...prev.g, [field]: value } };
        }
        if (group === 'sumF') {
          return { ...prev, sumF: { ...prev.sumF, [field]: value } };
        }
        return {
          ...prev,
          [group]: prev[group].map((c, i) => (i === index ? { ...c, [field]: value } : c)),
        };
      });
    },
    []
  );

  const handleVerticalDclControlChange = useCallback(
    (group: VerticalDclGroup, index: number, field: keyof ElementControls, value: boolean) => {
      if (group === 'sumF' && field === 'showVector') {
        if (value) {
          setVerticalDclControls((prev) => {
            savedVerticalDclRef.current = {
              P: prev.P.map((c) => ({ ...c })),
              T: prev.T.map((c) => ({ ...c })),
            };
            return {
              ...prev,
              P: prev.P.map((c) => ({ ...c, showVector: false, showLabel: false })),
              T: prev.T.map((c) => ({ ...c, showVector: false, showLabel: false })),
              sumF: { ...prev.sumF, showVector: true },
            };
          });
        } else {
          const saved = savedVerticalDclRef.current;
          setVerticalDclControls((prev) => ({
            ...prev,
            P: prev.P.map((c, i) =>
              saved?.P[i]
                ? {
                    ...c,
                    showVector: saved.P[i].showVector,
                    showLabel: saved.P[i].showLabel,
                  }
                : c
            ),
            T: prev.T.map((c, i) =>
              saved?.T[i]
                ? {
                    ...c,
                    showVector: saved.T[i].showVector,
                    showLabel: saved.T[i].showLabel,
                  }
                : c
            ),
            sumF: { ...prev.sumF, showVector: false },
          }));
          savedVerticalDclRef.current = null;
        }
        return;
      }

      setVerticalDclControls((prev) => {
        if (group === 'sumF') {
          return { ...prev, sumF: { ...prev.sumF, [field]: value } };
        }
        return {
          ...prev,
          [group]: prev[group].map((c, i) => (i === index ? { ...c, [field]: value } : c)),
        };
      });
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

  const {
    values,
    verticalValues,
    resolvedValues,
    units,
    result,
    handleChange,
    handleGChange,
    handleVerticalChange,
    addVerticalItem,
    removeVerticalItem,
    handleUnitChange,
    clearAll,
  } = useFuerzaDiagram(
    controls,
    scenarioControls,
    scenario,
    massType,
    actorType,
    actorType2,
    ground,
    verticalSceneControls,
    verticalDclControls
  );

  const handleScenarioChange = useCallback(
    (next: ScenarioId) => {
      setScenario(next);
      resetControls(defaultControlsFor(next));
      setScenarioControls(defaultScenarioControlsFor(next));
      setVerticalSceneControls(
        defaultVerticalSceneControls(
          verticalValues.m.length,
          verticalValues.T.length,
          verticalValues.m.length
        )
      );
      setVerticalDclControls(
        defaultVerticalDclControls(verticalValues.m.length, verticalValues.T.length)
      );
      savedVerticalSceneRef.current = null;
      savedVerticalDclRef.current = null;
    },
    [
      resetControls,
      verticalValues.T.length,
      verticalValues.m.length,
    ]
  );

  const handleAddVerticalField = useCallback(
    (kind: VerticalDataKind) => {
      addVerticalItem(kind);
      if (kind === 'T') {
        setVerticalSceneControls((prev) => ({
          ...prev,
          T: [...prev.T, { ...TEMPLATE_WITH_VECTOR }],
        }));
        setVerticalDclControls((prev) => ({
          ...prev,
          T: [...prev.T, { ...TEMPLATE_WITH_VECTOR }],
        }));
      } else {
        setVerticalSceneControls((prev) => ({
          ...prev,
          P: [...prev.P, { ...TEMPLATE_WITH_VECTOR }],
          m: [...prev.m, { ...TEMPLATE_WITHOUT_VECTOR }],
        }));
        setVerticalDclControls((prev) => ({
          ...prev,
          P: [...prev.P, { ...TEMPLATE_WITH_VECTOR }],
        }));
      }
    },
    [addVerticalItem]
  );

  const handleRemoveVerticalField = useCallback(
    (kind: VerticalDataKind, index: number) => {
      removeVerticalItem(kind, index);
      const removeAt = (list: ElementControls[]) =>
        list.length > 1 && index > 0 && index < list.length
          ? list.filter((_, i) => i !== index)
          : list;
      if (kind === 'T') {
        setVerticalSceneControls((prev) => ({ ...prev, T: removeAt(prev.T) }));
        setVerticalDclControls((prev) => ({ ...prev, T: removeAt(prev.T) }));
      } else {
        setVerticalSceneControls((prev) => ({
          ...prev,
          P: removeAt(prev.P),
          m: removeAt(prev.m),
        }));
        setVerticalDclControls((prev) => ({ ...prev, P: removeAt(prev.P) }));
      }
    },
    [removeVerticalItem]
  );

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

  const verticalZeros = useMemo<VerticalSceneZeros | undefined>(() => {
    const v = resolvedValues?.vertical;
    if (!v) return undefined;
    return {
      P: v.weights.map((weight) => Math.abs(weight) <= 1e-9),
      T: v.tensions.map((tension) => Math.abs(tension) <= 1e-9),
      m: v.masses.map((mass) => Math.abs(mass) <= 1e-9),
      g: false,
      sumF: Math.abs(v.sumF) <= 1e-9,
    };
  }, [resolvedValues]);

  const verticalDclZeros = useMemo<VerticalDclZeros | undefined>(() => {
    if (!verticalZeros) return undefined;
    return {
      P: verticalZeros.P,
      T: verticalZeros.T,
      sumF: verticalZeros.sumF,
    };
  }, [verticalZeros]);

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

  const isPlaceholderScenario = scenario === 'poleas' || scenario === 'plano-inclinado';

  const handleClear = () => {
    clearAll();
    setScenario(DEFAULT_SCENARIO);
    setMassType('caja-rectangular');
    setActorType('empujando-1');
    setActorType2('tirando-1');
    setGround('grass');
    resetControls(defaultControlsFor(DEFAULT_SCENARIO));
    setScenarioControls(defaultScenarioControlsFor(DEFAULT_SCENARIO));
    setVerticalSceneControls(defaultVerticalSceneControls());
    setVerticalDclControls(defaultVerticalDclControls());
    savedVerticalSceneRef.current = null;
    savedVerticalDclRef.current = null;
  };

  return (
    <div className="grid gap-4 py-8 md:grid-cols-[320px_1fr]">
      <section className="flex flex-col gap-4 stagger-children">
        <CollapsibleCard title="Datos del diagrama" open={openCard === 'datos'} onToggle={() => handleToggleCard('datos')}>
          <DiagramDataCardFuerza
            scenario={scenario}
            values={values}
            verticalValues={verticalValues}
            units={units}
            onValueChange={handleChange}
            onGChange={handleGChange}
            onUnitChange={handleUnitChange}
            onVerticalValueChange={handleVerticalChange}
            onAddVerticalField={handleAddVerticalField}
            onRemoveVerticalField={handleRemoveVerticalField}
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
            verticalControls={verticalSceneControls}
            verticalZeros={verticalZeros}
            onVerticalControlChange={handleVerticalSceneControlChange}
            showTitle={false}
          />
        </CollapsibleCard>
        <CollapsibleCard title="Elementos DCL" open={openCard === 'elementos'} onToggle={() => handleToggleCard('elementos')}>
          <DiagramControlsCardFuerza
            controls={controls}
            onControlChange={handleControlChange}
            scenario={scenario}
            physicalZeros={physicalZeros}
            verticalControls={verticalDclControls}
            verticalZeros={verticalDclZeros}
            onVerticalControlChange={handleVerticalDclControlChange}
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

      <section className="flex min-w-0 flex-col gap-4 self-start">
        <DiagramSection
          svg={isPlaceholderScenario ? null : result.svg}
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
            { label: 'Exportar Escenario', svg: isPlaceholderScenario ? null : result.svg, filename: 'diagrama-fuerza.png' },
            { label: 'Exportar DCL', svg: isPlaceholderScenario ? null : result.dclSvg, filename: 'dcl-fuerza.png' },
          ]}
        />
      </section>
    </div>
  );
}
