import { useMemo } from 'react';
import { ModuleRegistry } from '../core/module-registry.ts';
import { PhysicsDiagramEngineFuerza } from '../app/engine-fuerza.ts';
import { FuerzaModule } from '../modules/fuerza/index.ts';

export function usePhysicsEngineFuerza() {
  return useMemo(() => {
    const registry = new ModuleRegistry();
    registry.register(FuerzaModule);
    const engine = new PhysicsDiagramEngineFuerza(registry);
    return { engine, registry };
  }, []);
}
