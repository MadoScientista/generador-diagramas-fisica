import { useState, useRef, useCallback, useEffect } from 'react';
import { usePhysicsEngineFuerza } from './usePhysicsEngineFuerza.ts';
import type { PipelineResult, CharacterType, GroundType } from '../core/types.ts';
import type { MassUnit, ForceUnit, AccelerationUnit } from '../core/units.ts';
import type {
  FuerzaDiagramControls,
  ScenarioControls,
  ScenarioId,
  FuerzaFieldKey,
  FuerzaResolvedVars,
  VerticalDataKind,
  VerticalControlsState,
  VerticalDclControlsState,
} from '../modules/fuerza/types.ts';
import { FUERZA_SCENARIOS } from '../modules/fuerza/types.ts';

type FuerzaEngineResult = PipelineResult & { dclSvg?: string };

export function useFuerzaDiagram(
  controls: FuerzaDiagramControls,
  scenarioControls: ScenarioControls,
  scenario: ScenarioId,
  massType: CharacterType = 'caja-rectangular',
  actorType: CharacterType = 'empujando-1',
  actorType2: CharacterType = 'tirando-1',
  ground: GroundType = 'line',
  verticalSceneControls?: VerticalControlsState,
  verticalDclControls?: VerticalDclControlsState
) {
  const { engine } = usePhysicsEngineFuerza();

  const [m, setM] = useState('1');
  const [F, setF] = useState('1');
  const [F2, setF2] = useState('1');
  const [alpha2, setAlpha2] = useState('180');
  const [muK, setMuK] = useState('0.1');
  const [muS, setMuS] = useState('0.15');
  const [theta, setTheta] = useState('');
  const [a, setA] = useState('');
  const [g, setG] = useState('9.8');
  const [vM, setVM] = useState<string[]>(['1']);
  const [vT, setVT] = useState<string[]>(['']);
  const [mUnit, setMUnit] = useState<MassUnit>('kg');
  const [FUnit, setFUnit] = useState<ForceUnit>('N');
  const [aUnit, setAUnit] = useState<AccelerationUnit>('m/s^2');
  const [result, setResult] = useState<FuerzaEngineResult | null>(null);
  const [resolvedValues, setResolvedValues] = useState<FuerzaResolvedVars | null>(null);

  const prevUnitsRef = useRef({ mUnit, FUnit, aUnit });

  const svg = result && result.type === 'success' ? result.svg : null;
  const dclSvg = result && result.type === 'success' ? result.dclSvg ?? null : null;
  const error = result && result.type !== 'success' ? result.message : null;
  const errorDetail =
    result && result.type !== 'success' && 'detail' in result
      ? (result as { detail?: string }).detail
      : null;

  const fieldValues: Record<FuerzaFieldKey, string> = { m, F, F2, alpha2, muK, muS, theta, a };

  const requiredFields = FUERZA_SCENARIOS[scenario].requiredFields;
  const canCalculate = requiredFields.every((k) => fieldValues[k]?.trim() !== '');
  const allFilled = canCalculate;

  const clearAll = useCallback(() => {
    setM('1');
    setF('1');
    setF2('1');
    setAlpha2('180');
    setMuK('0.1');
    setMuS('0.15');
    setTheta('');
    setA('');
    setG('9.8');
    setVM(['1']);
    setVT(['']);
    setMUnit('kg');
    setFUnit('N');
    setAUnit('m/s^2');
    setResult(null);
    setResolvedValues(null);
    prevUnitsRef.current = { mUnit: 'kg', FUnit: 'N', aUnit: 'm/s^2' };
  }, []);

  const buildInput = useCallback(() => {
    const rawInput: Record<string, string> = {
      m,
      F,
      F2,
      alpha2,
      muK,
      muS,
      theta,
      a,
      g,
    };

    const isVertical = scenario === 'cuerpo-colgado';
    if (isVertical) {
      vM.forEach((value, i) => { rawInput[`m${i + 1}`] = value; });
      vT.forEach((value, i) => { rawInput[`T${i + 1}`] = value; });
    }

    const prev = prevUnitsRef.current;
    if (mUnit !== prev.mUnit) {
      rawInput.m = '';
      if (isVertical) {
        vM.forEach((_, i) => { rawInput[`m${i + 1}`] = ''; });
      }
    }
    if (FUnit !== prev.FUnit) {
      rawInput.F = '';
      if (isVertical) {
        vT.forEach((_, i) => { rawInput[`T${i + 1}`] = ''; });
      }
    }
    if (aUnit !== prev.aUnit) { rawInput.a = ''; }
    prevUnitsRef.current = { mUnit, FUnit, aUnit };

    return rawInput;
  }, [m, F, F2, alpha2, muK, muS, theta, a, g, vM, vT, mUnit, FUnit, aUnit, scenario]);

  const runEngine = useCallback(() => {
    if (FUERZA_SCENARIOS[scenario].placeholder) {
      setResolvedValues(null);
      setResult(null);
      return;
    }

    const rawInput = buildInput();

    const res = engine.generate({
      moduleId: 'fuerza',
      rawInput,
      scenario,
      mUnit,
      FUnit,
      aUnit,
      controls,
      scenarioControls,
      verticalSceneControls,
      verticalDclControls,
      massType,
      actorType,
      actorType2,
      ground,
    });

    if (res.type === 'success' && res.resolvedValues) {
      setResolvedValues(res.resolvedValues);
    } else {
      setResolvedValues(null);
    }

    setResult(res as FuerzaEngineResult);
  }, [buildInput, engine, scenario, mUnit, FUnit, aUnit, controls, scenarioControls, verticalSceneControls, verticalDclControls, massType, actorType, actorType2, ground]);

  const handleChange = useCallback((field: FuerzaFieldKey, value: string) => {
    if (field === 'm') setM(value);
    else if (field === 'F') setF(value);
    else if (field === 'F2') setF2(value);
    else if (field === 'alpha2') setAlpha2(value);
    else if (field === 'muK') setMuK(value);
    else if (field === 'muS') setMuS(value);
    else if (field === 'theta') setTheta(value);
    else setA(value);
  }, []);

  const handleGChange = useCallback((value: string) => {
    setG(value);
  }, []);

  const handleVerticalChange = useCallback((kind: VerticalDataKind, index: number, value: string) => {
    const setter = kind === 'm' ? setVM : setVT;
    setter((prev) => prev.map((item, i) => (i === index ? value : item)));
  }, []);

  const addVerticalItem = useCallback((kind: VerticalDataKind) => {
    const setter = kind === 'm' ? setVM : setVT;
    setter((prev) => [...prev, '']);
  }, []);

  const removeVerticalItem = useCallback((kind: VerticalDataKind, index: number) => {
    const setter = kind === 'm' ? setVM : setVT;
    setter((prev) => {
      if (prev.length <= 1 || index <= 0 || index >= prev.length) return prev;
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  const handleUnitChange = useCallback(
    (unitKind: 'mUnit' | 'FUnit' | 'aUnit', value: string) => {
      if (unitKind === 'mUnit') setMUnit(value as MassUnit);
      else if (unitKind === 'FUnit') setFUnit(value as ForceUnit);
      else setAUnit(value as AccelerationUnit);
    },
    []
  );

  useEffect(() => {
    const id = setTimeout(() => runEngine(), 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, F, F2, alpha2, muK, muS, theta, a, g, vM, vT, mUnit, FUnit, aUnit, controls, scenarioControls, verticalSceneControls, verticalDclControls, massType, actorType, actorType2, scenario, ground]);

  return {
    values: { m, F, F2, alpha2, muK, muS, theta, a, g },
    verticalValues: { T: vT, m: vM },
    resolvedValues,
    units: { mUnit, FUnit, aUnit },
    result: { svg, dclSvg, error, errorDetail },
    handleChange,
    handleGChange,
    handleVerticalChange,
    addVerticalItem,
    removeVerticalItem,
    handleUnitChange,
    clearAll,
    allFilled,
    canCalculate,
  };
}
