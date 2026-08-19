import type { ValidationResult, ValidationError } from '../../core/types.ts';

const FIELDS = ['m', 'F', 'F2', 'alpha2', 'muK', 'muS', 'theta', 'a'];

const LABELS: Record<string, string> = {
  m: 'm',
  F: 'F',
  F2: 'F\u2082',
  alpha2: '\u03B1\u2082',
  muK: '\u03BCk',
  muS: '\u03BCs',
  theta: '\u03B8',
  a: 'a',
};

export function validateFuerza(input: Record<string, string>): ValidationResult {
  const errors: ValidationError[] = [];

  for (const field of FIELDS) {
    const value = input[field]?.trim();
    if (value === undefined || value === '') continue;
    if (isNaN(Number(value))) {
      errors.push({ field, message: `${LABELS[field]} debe ser un numero.` });
    }
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true };
}
