import { useState, useCallback } from 'react';
import { usePlanoCartesiano } from '../hooks/usePlanoCartesiano.ts';
import { CollapsibleCard } from '../ui/components/shared/CollapsibleCard.tsx';
import {
  GeneralSection,
  AxesCardSection,
  AppearanceSection,
} from '../ui/components/form/PlanoCartesianoSettingsSections.tsx';
import { PlanoCartesianoCard } from '../ui/components/diagram/PlanoCartesianoCard.tsx';
import { PLANO_CARTESIANO_PRESETS } from '../modules/plano-cartesiano/presets.ts';

type SettingsCard = 'general' | 'ejes' | 'apariencia';

export function PlanoCartesianoGeneratorPage() {
  const { settings, update, applySettings, svg, error } = usePlanoCartesiano();
  const [openCard, setOpenCard] = useState<SettingsCard | null>('ejes');

  const handleToggleCard = useCallback((card: SettingsCard) => {
    setOpenCard((prev) => (prev === card ? null : card));
  }, []);

  return (
    <div className="grid gap-4 py-8 md:grid-cols-[320px_1fr]">
      <section className="flex flex-col gap-4 stagger-children">
        <div className="grid grid-cols-2 gap-2" aria-label="Plantillas rápidas">
          {PLANO_CARTESIANO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 transition duration-150 hover:border-sky-400 hover:shadow-md hover:shadow-sky-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 active:translate-y-px"
              onClick={() => applySettings(preset.settings)}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <CollapsibleCard title="Ejes" open={openCard === 'ejes'} onToggle={() => handleToggleCard('ejes')}>
          <AxesCardSection xAxis={settings.xAxis} yAxis={settings.yAxis} onChange={update} />
        </CollapsibleCard>
        <CollapsibleCard title="General" open={openCard === 'general'} onToggle={() => handleToggleCard('general')}>
          <GeneralSection axes={settings.axes} grid={settings.grid} onChange={update} />
        </CollapsibleCard>
        <CollapsibleCard
          title="Apariencia"
          open={openCard === 'apariencia'}
          onToggle={() => handleToggleCard('apariencia')}
        >
          <AppearanceSection settings={settings.appearance} onChange={update} />
        </CollapsibleCard>
      </section>
      <section className="flex min-w-0 flex-col gap-4 self-start md:self-stretch">
        <PlanoCartesianoCard svg={svg} error={error} />
      </section>
    </div>
  );
}
