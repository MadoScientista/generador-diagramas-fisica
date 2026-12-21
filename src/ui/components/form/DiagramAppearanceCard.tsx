import type { CharacterType, GroundType } from '../../../core/types.ts';
import { FIELD_LABEL, SELECT_INPUT } from '../shared/styles.ts';

export type { CharacterType, GroundType };

interface DiagramAppearanceProps {
  character: CharacterType;
  onCharacterChange: (type: CharacterType) => void;
  ground?: GroundType;
  onGroundChange?: (type: GroundType) => void;
}

const CHARACTER_OPTIONS: Array<{ value: CharacterType; label: string }> = [
  { value: 'square', label: 'Cuadrado' },
  { value: 'caminando-1', label: 'Caminando 1' },
  { value: 'caminando-2', label: 'Caminando 2' },
  { value: 'automovil-1', label: 'Automóvil 1' },
  { value: 'bicicleta-1', label: 'Bicicleta 1' },
  { value: 'bicicleta-2', label: 'Bicicleta 2' },
  { value: 'trotando-1', label: 'Trotando 1' },
  { value: 'paseando-perro-1', label: 'Paseando perro 1' },
  { value: 'viendo-mapa-1', label: 'Viendo mapa 1' },
];

const GROUND_OPTIONS: Array<{ value: GroundType; label: string }> = [
  { value: 'line', label: 'Línea' },
  { value: 'grass', label: 'Pasto' },
  { value: 'street', label: 'Calle' },
  { value: 'beach', label: 'Playa' },
];

export function DiagramAppearanceCard({
  character,
  onCharacterChange,
  ground,
  onGroundChange,
}: DiagramAppearanceProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label htmlFor="character-select" className={FIELD_LABEL}>
          Movil
        </label>
        <select
          id="character-select"
          className={SELECT_INPUT}
          value={character}
          onChange={(e) => onCharacterChange(e.target.value as CharacterType)}
        >
          {CHARACTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
      {onGroundChange && ground ? (
        <div className="flex flex-col gap-2">
          <label htmlFor="ground-select" className={FIELD_LABEL}>
            Suelo
          </label>
          <select
            id="ground-select"
            className={SELECT_INPUT}
            value={ground}
            onChange={(e) => onGroundChange(e.target.value as GroundType)}
          >
            {GROUND_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}
