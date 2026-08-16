import type { CharacterType } from '../../../core/types.ts';

interface DiagramAppearanceCardFuerzaProps {
  massType: CharacterType;
  onMassTypeChange: (type: CharacterType) => void;
  actorType: CharacterType;
  onActorTypeChange: (type: CharacterType) => void;
}

const MASS_OPTIONS: Array<{ value: CharacterType; label: string }> = [
  { value: 'caja-rectangular', label: 'Caja rectangular' },
  { value: 'refrigerador', label: 'Refrigerador' },
];

const ACTOR_OPTIONS: Array<{ value: CharacterType; label: string }> = [
  { value: 'persona-empujando-1', label: 'Persona empujando' },
  { value: 'hombre-empujando-1', label: 'Hombre empujando 1' },
  { value: 'hombre-empujando-2', label: 'Hombre empujando 2' },
  { value: 'mujer-empujando-1', label: 'Mujer empujando 1' },
  { value: 'mujer-empujando-2', label: 'Mujer empujando 2' },
  { value: 'hombre-tirando-1', label: 'Hombre tirando 1' },
  { value: 'hombre-tirando-2', label: 'Hombre tirando 2' },
  { value: 'mujer-tirando-1', label: 'Mujer tirando 1' },
  { value: 'mujer-tirando-2', label: 'Mujer tirando 2' },
];

export function DiagramAppearanceCardFuerza({
  massType,
  onMassTypeChange,
  actorType,
  onActorTypeChange,
}: DiagramAppearanceCardFuerzaProps) {
  return (
    <div className="appearance-card">
      <div className="appearance-field">
        <label htmlFor="mass-select">Masa</label>
        <select
          id="mass-select"
          value={massType}
          onChange={(e) => onMassTypeChange(e.target.value as CharacterType)}
        >
          {MASS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <div className="appearance-field">
        <label htmlFor="actor-select">Actor</label>
        <select
          id="actor-select"
          value={actorType}
          onChange={(e) => onActorTypeChange(e.target.value as CharacterType)}
        >
          {ACTOR_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
