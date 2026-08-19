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
  { value: 'mueble-1', label: 'Mueble' },
  { value: 'cama-1', label: 'Cama' },
  { value: 'automovil-frontal-1', label: 'Automóvil frontal' },
  { value: 'camion-lateral-1', label: 'Camión lateral' },
];

const ACTOR_OPTIONS: Array<{ value: CharacterType; label: string }> = [
  { value: 'empujando-1', label: 'Empujando 1' },
  { value: 'empujando-2', label: 'Empujando 2' },
  { value: 'empujando-3', label: 'Empujando 3' },
  { value: 'empujando-4', label: 'Empujando 4' },
  { value: 'empujando-5', label: 'Empujando 5' },
  { value: 'tirando-1', label: 'Tirando 1' },
  { value: 'tirando-2', label: 'Tirando 2' },
  { value: 'tirando-3', label: 'Tirando 3' },
  { value: 'tirando-4', label: 'Tirando 4' },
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
