import { toSI, fromSI } from '../../core/units.ts';
import type { FuerzaSolveInput, FuerzaResolvedVars, AppliedForce, VerticalResolvedVars } from './types.ts';
import { DEFAULT_G } from './types.ts';
import { NewtonError, NewtonErrorCategory } from './errors.ts';

const NO_FORCE: AppliedForce = { magnitude: 0, angle: 0 };

function nearlyEqual(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
}

function resolveVertical(input: FuerzaSolveInput): FuerzaResolvedVars {
  const gSI = input.g ?? DEFAULT_G;
  if (gSI <= 0) {
    throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, 'La gravedad debe ser estrictamente mayor que 0.', 'g');
  }

  const rawMasses = input.vertical?.masses ?? [];
  const rawTensions = input.vertical?.tensions ?? [];

  const massSI: number[] = [];
  const weightSI: number[] = [];

  for (let i = 0; i < rawMasses.length; i++) {
    const mRaw = rawMasses[i];
    if (mRaw === undefined) continue;

    const mLabel = `m${i + 1}`;
    const mKg = toSI(mRaw, input.mUnit, 'mass');
    if (mKg <= 0) {
      throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, `La masa ${mLabel} debe ser estrictamente mayor que 0.`, mLabel);
    }

    massSI.push(mKg);
    weightSI.push(mKg * gSI);
  }

  if (massSI.length === 0) {
    throw new NewtonError(NewtonErrorCategory.INSUFFICIENT_INPUTS, 'Debe ingresar al menos una masa.', 'm1');
  }

  const totalMassSI = massSI.reduce((acc, value) => acc + value, 0);
  const totalWeightSI = weightSI.reduce((acc, value) => acc + value, 0);

  const tensionRaw: Array<number | undefined> = rawTensions.length > 0 ? rawTensions : [undefined];
  const tensionsSI: Array<number | undefined> = tensionRaw.map((raw, i) => {
    if (raw === undefined) return undefined;
    const value = toSI(raw, input.FUnit, 'force');
    if (value < 0) {
      throw new NewtonError(
        NewtonErrorCategory.INVALID_DOMAIN,
        `La tension T${i + 1} no puede ser negativa: una cuerda solo transmite traccion.`,
        `T${i + 1}`
      );
    }
    return value;
  });

  const missingTensions = tensionsSI.filter((t) => t === undefined).length;
  const sumKnownTensions = tensionsSI.reduce<number>((acc, t) => acc + (t ?? 0), 0);

  const finalTensions = [...tensionsSI];

  if (missingTensions === 0) {
    if (!nearlyEqual(sumKnownTensions, totalWeightSI)) {
      throw new NewtonError(
        NewtonErrorCategory.EQUILIBRIUM_VIOLATION,
        'La suma de las tensiones debe ser igual a la suma de los pesos (equilibrio estático).',
        'T1'
      );
    }
  } else {
    const remaining = totalWeightSI - sumKnownTensions;
    const tolerance = 1e-6 * Math.max(1, Math.abs(totalWeightSI));
    if (remaining < -tolerance) {
      throw new NewtonError(
        NewtonErrorCategory.EQUILIBRIUM_VIOLATION,
        'La suma de las tensiones supera la suma de los pesos (equilibrio estático).',
        'T1'
      );
    }
    const share = Math.max(0, remaining) / missingTensions;
    for (let i = 0; i < finalTensions.length; i++) {
      if (finalTensions[i] === undefined) finalTensions[i] = share;
    }
  }

  const aSI = 0;
  const sumFSI = 0;

  const resolvedTensions = finalTensions.map((t) => t as number);
  const sumTensionsSI = resolvedTensions.reduce<number>((acc, value) => acc + value, 0);

  const vertical: VerticalResolvedVars = {
    masses: massSI.map((value) => fromSI(value, input.mUnit, 'mass')),
    weights: weightSI.map((value) => fromSI(value, input.FUnit, 'force')),
    tensions: resolvedTensions.map((value) => fromSI(value, input.FUnit, 'force')),
    totalMass: fromSI(totalMassSI, input.mUnit, 'mass'),
    a: fromSI(aSI, input.aUnit, 'acceleration'),
    sumF: fromSI(sumFSI, input.FUnit, 'force'),
  };

  return {
    scenario: 'cuerpo-colgado',
    m: vertical.totalMass,
    g: input.g ?? DEFAULT_G,
    P: fromSI(totalWeightSI, input.FUnit, 'force'),
    N: 0,
    F1: NO_FORCE,
    F2: NO_FORCE,
    FNetX: 0,
    fr: 0,
    T: fromSI(sumTensionsSI, input.FUnit, 'force'),
    Px: 0,
    Py: 0,
    sumF: vertical.sumF,
    a: vertical.a,
    theta: 0,
    muK: 0,
    muS: 0,
    vertical,
  };
}

function toDisplayN(valueN: number, unit: FuerzaSolveInput['FUnit']): number {
  return fromSI(valueN, unit, 'force');
}

function resolveAppliedForces(
  input: FuerzaSolveInput
): { f1: AppliedForce; f2: AppliedForce; netX: number } {
  const F1raw = input.F ?? 0;
  const F2raw = input.F2 ?? 0;
  const F1mag = toSI(F1raw, input.FUnit, 'force');
  const F2mag = toSI(F2raw, input.FUnit, 'force');

  const isHorizontal = input.scenario === 'superficie-horizontal';

  const F1ang = isHorizontal
    ? (F1raw >= 0 ? 0 : 180)
    : (input.alpha ?? 0);
  const F2ang = isHorizontal
    ? (F2raw >= 0 ? 0 : 180)
    : (input.alpha2 ?? 180);

  const f1: AppliedForce = {
    magnitude: toDisplayN(Math.abs(F1mag), input.FUnit),
    angle: F1ang,
  };
  const f2: AppliedForce = {
    magnitude: toDisplayN(Math.abs(F2mag), input.FUnit),
    angle: F2ang,
  };

  const rad1 = (F1ang * Math.PI) / 180;
  const rad2 = (F2ang * Math.PI) / 180;
  const netX = Math.abs(F1mag) * Math.cos(rad1) + Math.abs(F2mag) * Math.cos(rad2);

  return { f1, f2, netX };
}

export function resolveFuerza(input: FuerzaSolveInput): FuerzaResolvedVars {
  const { scenario } = input;

  if (scenario === 'cuerpo-colgado' && input.vertical !== undefined) {
    return resolveVertical(input);
  }

  const mKg = toSI(input.m, input.mUnit, 'mass');
  const gSI = input.g ?? DEFAULT_G;

  if (mKg <= 0) {
    throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, 'La masa debe ser estrictamente mayor que 0.', 'm');
  }
  if (gSI <= 0) {
    throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, 'La gravedad debe ser estrictamente mayor que 0.', 'g');
  }

  const muK = input.muK ?? 0;
  const muS = input.muS ?? 0;

  if (muK < 0) {
    throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, 'El coeficiente de rozamiento cinetico no puede ser negativo.', 'muK');
  }
  if (muS < 0) {
    throw new NewtonError(NewtonErrorCategory.INVALID_DOMAIN, 'El coeficiente de rozamiento estatico no puede ser negativo.', 'muS');
  }

  const P = mKg * gSI;

  switch (scenario) {
    case 'superficie-horizontal': {
      const { f1, f2, netX } = resolveAppliedForces(input);
      const N = P;
      const fsMax = muS * N;
      const absNetX = Math.abs(netX);
      let fr: number;
      let sumF: number;
      let a: number;
      if (absNetX <= fsMax) {
        fr = absNetX;
        sumF = 0;
        a = 0;
      } else {
        fr = muK * N;
        sumF = netX - Math.sign(netX) * fr;
        a = sumF / mKg;
      }
      return {
        scenario,
        m: input.m,
        g: input.g ?? DEFAULT_G,
        P: toDisplayN(P, input.FUnit),
        N: toDisplayN(N, input.FUnit),
        F1: f1,
        F2: f2,
        FNetX: toDisplayN(netX, input.FUnit),
        fr: toDisplayN(fr, input.FUnit),
        T: 0,
        Px: 0,
        Py: 0,
        sumF: toDisplayN(sumF, input.FUnit),
        a: fromSI(a, input.aUnit, 'acceleration'),
        theta: 0,
        muK,
        muS,
      };
    }

    case 'cuerpo-colgado': {
      const a = 0;
      const T = P;
      const sumF = 0;
      return {
        scenario,
        m: input.m,
        g: input.g ?? DEFAULT_G,
        P: toDisplayN(P, input.FUnit),
        N: 0,
        F1: NO_FORCE,
        F2: NO_FORCE,
        FNetX: 0,
        fr: 0,
        T: toDisplayN(T, input.FUnit),
        Px: 0,
        Py: 0,
        sumF: toDisplayN(sumF, input.FUnit),
        a: fromSI(a, input.aUnit, 'acceleration'),
        theta: 0,
        muK: 0,
        muS: 0,
      };
    }

    case 'plano-inclinado': {
      const theta = input.theta ?? 0;
      if (theta <= 0 || theta >= 90) {
        throw new NewtonError(
          NewtonErrorCategory.INVALID_DOMAIN,
          'El angulo \u03B8 debe estar entre 0 y 90 grados (exclusivo).',
          'theta'
        );
      }
      const rad = (theta * Math.PI) / 180;
      const Px = P * Math.sin(rad);
      const Py = P * Math.cos(rad);
      const N = Py;
      const fsMax = muS * N;
      let fr: number;
      let sumF: number;
      let a: number;
      if (Px <= fsMax) {
        fr = Px;
        sumF = 0;
        a = 0;
      } else {
        fr = muK * N;
        sumF = Px - fr;
        a = sumF / mKg;
      }
      return {
        scenario,
        m: input.m,
        g: input.g ?? DEFAULT_G,
        P: toDisplayN(P, input.FUnit),
        N: toDisplayN(N, input.FUnit),
        F1: NO_FORCE,
        F2: NO_FORCE,
        FNetX: 0,
        fr: toDisplayN(fr, input.FUnit),
        T: 0,
        Px: toDisplayN(Px, input.FUnit),
        Py: toDisplayN(Py, input.FUnit),
        sumF: toDisplayN(sumF, input.FUnit),
        a: fromSI(a, input.aUnit, 'acceleration'),
        theta,
        muK,
        muS,
      };
    }

    case 'poleas': {
      throw new NewtonError(
        NewtonErrorCategory.INSUFFICIENT_INPUTS,
        'El escenario Poleas aun no esta disponible.',
        undefined
      );
    }
  }
}
