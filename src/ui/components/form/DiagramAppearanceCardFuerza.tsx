import type { CharacterType, GroundType } from '../../../core/types.ts';

interface DiagramAppearanceCardFuerzaProps {
  massType: CharacterType;
  onMassTypeChange: (type: CharacterType) => void;
  actorType: CharacterType;
  onActorTypeChange: (type: CharacterType) => void;
  actorType2: CharacterType;
  onActorType2Change: (type: CharacterType) => void;
  ground: GroundType;
  onGroundChange: (type: GroundType) => void;
}

const MASS_OPTIONS: Array<{ value: CharacterType; label: string }> = [
  { value: 'caja-rectangular', label: 'Caja rectangular' },
  { value: 'refrigerador', label: 'Refrigerador' },
  { value: 'mueble-1', label: 'Mueble' },
  { value: 'cama-1', label: 'Cama' },
  { value: 'automovil-frontal-1', label: 'Automóvil frontal' },
  { value: 'camion-lateral-1', label: 'Camión lateral' },
];

const GROUND_OPTIONS: Array<{ value: GroundType; label: string }> = [
  { value: 'line', label: 'Línea' },
  { value: 'grass', label: 'Pasto' },
  { value: 'street', label: 'Calle' },
  { value: 'beach', label: 'Playa' },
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
  actorType2,
  onActorType2Change,
  ground,
  onGroundChange,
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
        <label htmlFor="actor-select-1">Actor 1</label>
        <select
          id="actor-select-1"
          value={actorType}
          onChange={(e) => onActorTypeChange(e.target.value as CharacterType)}
        >
          {ACTOR_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <div className="appearance-field">
        <label htmlFor="actor-select-2">Actor 2</label>
        <select
          id="actor-select-2"
          value={actorType2}
          onChange={(e) => onActorType2Change(e.target.value as CharacterType)}
        >
          {ACTOR_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      <div className="appearance-field">
        <label htmlFor="ground-select-fuerza">Suelo</label>
        <select
          id="ground-select-fuerza"
          value={ground}
          onChange={(e) => onGroundChange(e.target.value as GroundType)}
        >
          {GROUND_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
