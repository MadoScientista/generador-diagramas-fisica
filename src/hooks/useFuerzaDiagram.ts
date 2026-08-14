import { useState, useRef, useCallback, useEffect } from 'react';
import { usePhysicsEngineFuerza } from './usePhysicsEngineFuerza.ts';
import type { PipelineResult, CharacterType } from '../core/types.ts';
import type { MassUnit, ForceUnit, AccelerationUnit } from '../core/units.ts';
import type { FuerzaDiagramControls, ScenarioId, FuerzaFieldKey, FuerzaResolvedVars } from '../modules/fuerza/types.ts';
import { FUERZA_SCENARIOS } from '../modules/fuerza/types.ts';

type FuerzaEngineResult = PipelineResult & { sceneSvg?: string; dclSvg?: string };

export function useFuerzaDiagram(
  controls: FuerzaDiagramControls,
  scenario: ScenarioId,
  massType: CharacterType = 'caja-rectangular',
  actorType: CharacterType = 'persona-empujando-1'
) {
  const { engine } = usePhysicsEngineFuerza();

  const [m, setM] = useState('1');
  const [F, setF] = useState('1');
  const [muK, setMuK] = useState('0.1');
  const [muS, setMuS] = useState('0.15');
  const [theta, setTheta] = useState('');
  const [a, setA] = useState('');
  const [g, setG] = useState('9.8');
  const [mUnit, setMUnit] = useState<MassUnit>('kg');
  const [FUnit, setFUnit] = useState<ForceUnit>('N');
  const [aUnit, setAUnit] = useState<AccelerationUnit>('m/s^2');
  const [result, setResult] = useState<FuerzaEngineResult | null>(null);
  const [resolvedValues, setResolvedValues] = useState<FuerzaResolvedVars | null>(null);

  const prevUnitsRef = useRef({ mUnit, FUnit, aUnit });

  const svg = result && result.type === 'success' ? result.svg : null;
  const sceneSvg = result && result.type === 'success' ? result.sceneSvg ?? null : null;
  const dclSvg = result && result.type === 'success' ? result.dclSvg ?? null : null;
  const error = result && result.type !== 'success' ? result.message : null;
  const errorDetail =
    result && result.type !== 'success' && 'detail' in result
      ? (result as { detail?: string }).detail
      : null;

  const fieldValues: Record<FuerzaFieldKey, string> = { m, F, muK, muS, theta, a };

  const requiredFields = FUERZA_SCENARIOS[scenario].requiredFields;
  const canCalculate = requiredFields.every((k) => fieldValues[k]?.trim() !== '');
  const allFilled = canCalculate;

  const clearAll = useCallback(() => {
    setM('1');
    setF('1');
    setMuK('0.1');
    setMuS('0.15');
    setTheta('');
    setA('');
    setG('9.8');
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
      muK,
      muS,
      theta,
      a,
      g,
    };

    const prev = prevUnitsRef.current;
    if (mUnit !== prev.mUnit) { rawInput.m = ''; }
    if (FUnit !== prev.FUnit) { rawInput.F = ''; }
    if (aUnit !== prev.aUnit) { rawInput.a = ''; }
    prevUnitsRef.current = { mUnit, FUnit, aUnit };

    return rawInput;
  }, [m, F, muK, muS, theta, a, g, mUnit, FUnit, aUnit]);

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
      massType,
      actorType,
    });

    if (res.type === 'success' && res.resolvedValues) {
      setResolvedValues(res.resolvedValues);
    } else {
      setResolvedValues(null);
    }

    setResult(res as FuerzaEngineResult);
  }, [buildInput, engine, scenario, mUnit, FUnit, aUnit, controls, massType, actorType]);

  const handleChange = useCallback((field: FuerzaFieldKey, value: string) => {
    if (field === 'm') setM(value);
    else if (field === 'F') setF(value);
    else if (field === 'muK') setMuK(value);
    else if (field === 'muS') setMuS(value);
    else if (field === 'theta') setTheta(value);
    else setA(value);
  }, []);

  const handleGChange = useCallback((value: string) => {
    setG(value);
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
  }, [m, F, muK, muS, theta, a, g, mUnit, FUnit, aUnit, controls, massType, actorType, scenario]);

  return {
    values: { m, F, muK, muS, theta, a, g },
    resolvedValues,
    units: { mUnit, FUnit, aUnit },
    result: { svg, sceneSvg, dclSvg, error, errorDetail },
    handleChange,
    handleGChange,
    handleUnitChange,
    clearAll,
    allFilled,
    canCalculate,
  };
}
