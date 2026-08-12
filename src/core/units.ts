export type DistanceUnit = 'm' | 'km';
export type TimeUnit = 's' | 'min' | 'h';
export type VelocityUnit = 'm/s' | 'km/h';
export type AccelerationUnit = 'm/s^2' | 'km/h^2';
export type ForceUnit = 'N' | 'kN';
export type MassUnit = 'kg' | 'g';
export type AngleUnit = 'deg';

export const DISTANCE_UNITS: DistanceUnit[] = ['m', 'km'];
export const TIME_UNITS: TimeUnit[] = ['s', 'min', 'h'];
export const VELOCITY_UNITS: VelocityUnit[] = ['m/s', 'km/h'];
export const ACCELERATION_UNITS: AccelerationUnit[] = ['m/s^2', 'km/h^2'];
export const FORCE_UNITS: ForceUnit[] = ['N', 'kN'];
export const MASS_UNITS: MassUnit[] = ['kg', 'g'];
export const ANGLE_UNITS: AngleUnit[] = ['deg'];

const DISTANCE_TO_M: Record<DistanceUnit, number> = { m: 1, km: 1000 };
const TIME_TO_S: Record<TimeUnit, number> = { s: 1, min: 60, h: 3600 };
const VELOCITY_TO_MS: Record<VelocityUnit, number> = { 'm/s': 1, 'km/h': 1 / 3.6 };
const ACCELERATION_TO_MS2: Record<AccelerationUnit, number> = { 'm/s^2': 1, 'km/h^2': 1 / 12960 };
const FORCE_TO_N: Record<ForceUnit, number> = { N: 1, kN: 1000 };
const MASS_TO_KG: Record<MassUnit, number> = { kg: 1, g: 0.001 };
const ANGLE_TO_RAD: Record<AngleUnit, number> = { deg: Math.PI / 180 };

export function displayUnit(unit: string): string {
  return unit.replace('^2', '\u00B2');
}

export function displayUnitHTML(unit: string): string {
  return unit.replace(/\^(\d+)/g, '<sup>$1</sup>');
}

export function toSI(
  value: number,
  unit: DistanceUnit | TimeUnit | VelocityUnit | AccelerationUnit | ForceUnit | MassUnit | AngleUnit,
  kind: 'distance' | 'time' | 'velocity' | 'acceleration' | 'force' | 'mass' | 'angle'
): number {
  switch (kind) {
    case 'distance':
      return value * DISTANCE_TO_M[unit as DistanceUnit];
    case 'time':
      return value * TIME_TO_S[unit as TimeUnit];
    case 'velocity':
      return value * VELOCITY_TO_MS[unit as VelocityUnit];
    case 'acceleration':
      return value * ACCELERATION_TO_MS2[unit as AccelerationUnit];
    case 'force':
      return value * FORCE_TO_N[unit as ForceUnit];
    case 'mass':
      return value * MASS_TO_KG[unit as MassUnit];
    case 'angle':
      return value * ANGLE_TO_RAD[unit as AngleUnit];
  }
}

export function fromSI(
  value: number,
  unit: DistanceUnit | TimeUnit | VelocityUnit | AccelerationUnit | ForceUnit | MassUnit | AngleUnit,
  kind: 'distance' | 'time' | 'velocity' | 'acceleration' | 'force' | 'mass' | 'angle'
): number {
  switch (kind) {
    case 'distance':
      return value / DISTANCE_TO_M[unit as DistanceUnit];
    case 'time':
      return value / TIME_TO_S[unit as TimeUnit];
    case 'velocity':
      return value / VELOCITY_TO_MS[unit as VelocityUnit];
    case 'acceleration':
      return value / ACCELERATION_TO_MS2[unit as AccelerationUnit];
    case 'force':
      return value / FORCE_TO_N[unit as ForceUnit];
    case 'mass':
      return value / MASS_TO_KG[unit as MassUnit];
    case 'angle':
      return value / ANGLE_TO_RAD[unit as AngleUnit];
  }
}
