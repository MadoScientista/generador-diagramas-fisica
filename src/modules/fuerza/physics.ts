import { toSI, fromSI } from '../../core/units.ts';
import type { FuerzaSolveInput, FuerzaResolvedVars } from './types.ts';
import { DEFAULT_G } from './types.ts';
import { NewtonError, NewtonErrorCategory } from './errors.ts';

function toDisplayN(valueN: number, unit: FuerzaSolveInput['FUnit']): number {
  return fromSI(valueN, unit, 'force');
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

  switch (scenario) {
    case 'superficie-horizontal': {
      const F = toSI(input.F ?? 0, input.FUnit, 'force');
      const N = P;
      const fsMax = muS * N;
      const absF = Math.abs(F);
      let fr: number;
      let sumF: number;
      let a: number;
      if (absF <= fsMax) {
        fr = absF;
        sumF = 0;
        a = 0;
      } else {
        fr = muK * N;
        sumF = F - Math.sign(F) * fr;
        a = sumF / mKg;
      }
      return {
        scenario,
        m: input.m,
        g: input.g ?? DEFAULT_G,
        P: toDisplayN(P, input.FUnit),
        N: toDisplayN(N, input.FUnit),
        F: toDisplayN(F, input.FUnit),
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
        F: 0,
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
          'El angulo θ debe estar entre 0 y 90 grados (exclusivo).',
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
        F: 0,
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
