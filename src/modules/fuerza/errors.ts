export const NewtonErrorCategory = {
  INVALID_DOMAIN: 'INVALID_DOMAIN',
  EQUILIBRIUM_VIOLATION: 'EQUILIBRIUM_VIOLATION',
  INSUFFICIENT_INPUTS: 'INSUFFICIENT_INPUTS',
} as const;

export type NewtonErrorCategoryType = (typeof NewtonErrorCategory)[keyof typeof NewtonErrorCategory];

export class NewtonError extends Error {
  readonly category: NewtonErrorCategoryType;
  readonly field?: string;

  constructor(category: NewtonErrorCategoryType, message: string, field?: string) {
    super(message);
    this.name = 'NewtonError';
    this.category = category;
    this.field = field;
  }
}
