import React from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import { ResilientImage } from './ResilientImage';

export const ConfigView: React.FC = () => {
  const { config, updateConfig, proteinStats, showToast, resetAllData } = useIronPulse();

  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex flex-col">
        <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-widest">
          System &amp; Athlete Profile
        </span>
        <h1 className="font-display text-[32px] lg:text-[38px] font-bold text-[#dae2fd] uppercase tracking-tight leading-none mt-1">
          Athlete Configuration
        </h1>
      </div>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Profile Identity Card */}
        <section className="bg-[#171f33] rounded-xl p-5 shadow-md flex flex-col gap-4 lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden ring-2 ring-[#4edea3]/50 shrink-0 bg-[#222a3d]">
              <ResilientImage
                src="/src/assets/images/athlete_profile_avatar_1796054483547.jpg"
                alt={config.athleteName}
                className="w-full h-full object-cover"
                fallbackIcon="person"
              />
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-wider">
                Active Athlete
              </span>
              <input
                type="text"
                aria-label="Athlete name"
                value={config.athleteName}
                onChange={(e) => updateConfig({ athleteName: e.target.value })}
                className="w-full bg-transparent font-display text-[28px] font-bold text-[#dae2fd] uppercase leading-none mt-1 focus:outline-none focus:border-b focus:border-[#4edea3]"
              />
              <span className="font-mono-tech text-[11px] text-[#bbcabf] block mt-1">
                {config.activeSplitName}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 bg-[#131b2e] rounded-lg p-3.5 tabular-nums">
            <div>
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase block">
                Current Bodyweight
              </span>
              <div className="flex items-baseline gap-1 mt-1">
                <input
                  type="number"
                  step="0.5"
                  min={40}
                  max={250}
                  aria-label="Bodyweight"
                  value={config.bodyweightKg}
                  onChange={(e) =>
                    updateConfig({ bodyweightKg: Math.max(40, Number(e.target.value) || 80) })
                  }
                  className="w-20 bg-[#060e20] text-[#dae2fd] px-2 py-1 rounded font-display text-[24px] font-bold focus:outline-none focus:ring-1 focus:ring-[#4edea3]"
                />
                <span className="font-mono-tech text-xs text-[#bbcabf]">{config.weightUnit}</span>
              </div>
            </div>

            <div>
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase block">
                Today&apos;s Protein
              </span>
              <div className="font-display text-[28px] font-bold text-[#4edea3] leading-none mt-1.5">
                {proteinStats.totalProtein}g
              </div>
              <span className="font-mono-tech text-[10px] text-[#bbcabf]">
                {proteinStats.targetPercent}% of {config.targetProteinGrams}g
              </span>
            </div>
          </div>
        </section>

        {/* Training & Nutrition Targets */}
        <section className="bg-[#171f33] rounded-xl p-5 shadow-md flex flex-col gap-5 lg:col-span-7">
          {/* Daily Protein Target */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[12px] text-[#dae2fd] font-bold uppercase">
                Daily Protein Target
              </span>
              <span className="font-display text-[28px] font-bold text-[#ffb95f] tabular-nums">
                {config.targetProteinGrams}g
              </span>
            </div>
            <input
              type="range"
              aria-label="Daily protein target in grams"
              min={120}
              max={300}
              step={5}
              value={config.targetProteinGrams}
              onChange={(e) => updateConfig({ targetProteinGrams: Number(e.target.value) })}
              className="w-full iron-slider"
            />
            <div className="flex justify-between font-mono-tech text-[10px] text-[#bbcabf]">
              <span>120g</span>
              <span>180g</span>
              <span>220g</span>
              <span>300g</span>
            </div>
          </div>

          {/* Weight Unit & Default Rest Timer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono-tech text-[11px] text-[#bbcabf] uppercase">
                Load Unit
              </span>
              <div className="grid grid-cols-2 gap-1.5 bg-[#060e20] p-1 rounded-lg">
                {(['kg', 'lbs'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => updateConfig({ weightUnit: unit })}
                    className={`py-2 min-h-[40px] rounded font-mono-tech text-xs uppercase font-bold transition-colors ${
                      config.weightUnit === unit
                        ? 'bg-[#4edea3] text-[#003824]'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-mono-tech text-[11px] text-[#bbcabf] uppercase">
                Default Rest Interval
              </span>
              <div className="grid grid-cols-4 gap-1 bg-[#060e20] p-1 rounded-lg">
                {[60, 75, 90, 120].map((secs) => (
                  <button
                    key={secs}
                    type="button"
                    onClick={() => updateConfig({ defaultRestSeconds: secs })}
                    className={`py-2 min-h-[40px] rounded font-mono-tech text-xs font-bold transition-colors tabular-nums ${
                      config.defaultRestSeconds === secs
                        ? 'bg-[#ee9800] text-[#472a00]'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    {secs}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Save & Reset Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => showToast('Athlete preferences saved')}
              className="flex-1 min-h-[48px] bg-[#10b981] hover:bg-[#4edea3] text-[#003824] font-display text-[20px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span>Save Settings</span>
            </button>
            <button
              type="button"
              onClick={resetAllData}
              className="min-h-[48px] px-5 bg-[#222a3d] hover:bg-[#93000a]/50 text-[#ffb4ab] font-mono-tech text-xs font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>Reset Log Data</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
