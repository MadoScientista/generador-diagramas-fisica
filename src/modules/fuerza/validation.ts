import type { ValidationResult, ValidationError } from '../../core/types.ts';

const FIELDS = ['m', 'F', 'F2', 'alpha2', 'muK', 'muS', 'theta', 'a'];

const LABELS: Record<string, string> = {
  m: 'm',
  F: 'F1',
  F2: 'F2',
  alpha2: '\u03B1\u2082',
  muK: '\u03BCk',
  muS: '\u03BCs',
  theta: '\u03B8',
  a: 'a',
};

const DYNAMIC_FIELD = /^[PTm]\d+$/;

export function validateFuerza(input: Record<string, string>): ValidationResult {
  const errors: ValidationError[] = [];

  const dynamicFields = Object.keys(input).filter((key) => DYNAMIC_FIELD.test(key));
  const fieldsToValidate = [...FIELDS, ...dynamicFields];

  for (const field of fieldsToValidate) {
    const value = input[field]?.trim();
    if (value === undefined || value === '') continue;
    if (isNaN(Number(value))) {
      const label = LABELS[field] ?? field;
      errors.push({ field, message: `${label} debe ser un numero.` });
    }
  }

  return errors.length > 0 ? { valid: false, errors } : { valid: true };
}
