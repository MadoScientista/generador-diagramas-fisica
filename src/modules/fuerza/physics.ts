import { toSI, fromSI } from '../../core/units.ts';
import type { FuerzaSolveInput, FuerzaResolvedVars, AppliedForce } from './types.ts';
import { DEFAULT_G } from './types.ts';
import { NewtonError, NewtonErrorCategory } from './errors.ts';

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
  const NO_FORCE: AppliedForce = { magnitude: 0, angle: 0 };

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
      const a = toSI(input.a ?? 0, input.aUnit, 'acceleration');
      if (a < -gSI) {
        throw new NewtonError(
          NewtonErrorCategory.INVALID_DOMAIN,
          'La aceleracion no puede ser menor que -g: la cuerda no puede empujar el cuerpo (tension negativa).',
          'a'
        );
      }
      const T = mKg * (gSI + a);
      const sumF = mKg * a;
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
