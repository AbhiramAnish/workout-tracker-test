import React, { useState } from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import { ResilientImage } from './ResilientImage';
import type { MeatTypeKey } from '../types/ironpulse';

export const FuelQuickLoggerView: React.FC = () => {
  const {
    config,
    fuel,
    adjustWholeEggs,
    adjustEggWhites,
    setChickenPrep,
    adjustMeatGrams,
    addQuickFuelPreset,
    addFuelSequenceEntry,
    proteinStats,
    showToast,
    setActiveTab,
  } = useIronPulse();

  const [eggMode, setEggMode] = useState<'whole' | 'whites'>('whole');
  const [sliderGrams, setSliderGrams] = useState<number>(250);
  const [sliderMeatTarget, setSliderMeatTarget] = useState<MeatTypeKey>('chicken');
  const [editingChicken, setEditingChicken] = useState<boolean>(false);

  const totalForRatio = Math.max(1, proteinStats.totalProtein);
  const meatSharePct = Math.round((proteinStats.meatProtein / totalForRatio) * 100);
  const eggSharePct = Math.round((proteinStats.eggProtein / totalForRatio) * 100);
  const wheySharePct = Math.max(0, 100 - meatSharePct - eggSharePct);

  const activeEggCount = eggMode === 'whole' ? fuel.wholeEggs : fuel.eggWhites;

  const handleEggStep = (delta: number) => {
    if (eggMode === 'whole') {
      adjustWholeEggs(delta);
    } else {
      adjustEggWhites(delta);
    }
  };

  const handleEggPreset = (amount: number, mealLabel: string) => {
    if (eggMode === 'whole') {
      adjustWholeEggs(amount);
      addFuelSequenceEntry(`${amount} Whole Eggs (${mealLabel})`, amount * 6);
    } else {
      adjustEggWhites(amount);
      addFuelSequenceEntry(`${amount} Egg Whites (${mealLabel})`, Math.round(amount * 3.6));
    }
    showToast(`Logged +${amount} ${eggMode === 'whole' ? 'Whole Eggs' : 'Egg Whites'}`);
  };

  const handleApplySliderPortion = () => {
    const rate = sliderMeatTarget === 'chicken' ? 0.31 : sliderMeatTarget === 'beef' ? 0.26 : 0.24;
    const proteinGain = Math.round(sliderGrams * rate);
    const label =
      sliderMeatTarget === 'chicken'
        ? `${sliderGrams}g Chicken Breast`
        : sliderMeatTarget === 'beef'
        ? `${sliderGrams}g Ground Beef 90/10`
        : `${sliderGrams}g Steak / Fish`;
    addQuickFuelPreset(label, sliderMeatTarget, sliderGrams, proteinGain);
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Top HUD Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-widest">
            Tactile Rapid Entry
          </span>
          <h1 className="font-display text-[32px] lg:text-[38px] font-bold uppercase tracking-tight text-[#dae2fd] leading-none mt-0.5">
            Quick Fuel Entry
          </h1>
          <span className="font-mono-tech text-[11px] text-[#bbcabf] mt-1">
            Thu, Oct 24 · Target Synchronization
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('today-log')}
            className="px-3.5 py-2 min-h-[44px] rounded-lg bg-[#222a3d] text-[#dae2fd] hover:bg-[#31394d] active:scale-95 transition-all font-mono-tech text-[12px] uppercase whitespace-nowrap"
          >
            Back to Log
          </button>
          <button
            type="button"
            onClick={() => showToast(`Daily fuel synced: ${proteinStats.totalProtein}g Protein`)}
            className="px-4 py-2 min-h-[44px] rounded-lg bg-[#4edea3] hover:bg-[#6ffbbe] text-[#003824] font-mono-tech text-[12px] font-bold uppercase tracking-wider shadow-md active:scale-95 transition-all flex items-center gap-1.5 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">bolt</span>
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Responsive Bento */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left Column: Goal Gauge, Egg Counter, Sequence */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Real-time Protein Goal Gauge Card */}
          <section className="w-full bg-[#222a3d] rounded-xl p-4 shadow-md">
            <div className="flex justify-between items-end mb-2">
              <div>
                <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase tracking-wider block">
                  Total Intake / Target
                </span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="font-display text-[42px] font-bold text-[#4edea3] leading-none tabular-nums">
                    {proteinStats.totalProtein}
                  </span>
                  <span className="font-display text-[22px] text-[#bbcabf] tabular-nums">
                    / {config.targetProteinGrams}g
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#ffb95f] font-bold ml-1 tabular-nums">
                    {proteinStats.targetPercent}%
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono-tech text-[11px] text-[#ffb95f] uppercase font-semibold tabular-nums">
                  {proteinStats.remainingGrams > 0
                    ? `${proteinStats.remainingGrams}g Needed`
                    : 'Target Met'}
                </span>
                <span className="font-mono-tech text-[10px] text-[#bbcabf] block">
                  Daily Protein Window
                </span>
              </div>
            </div>

            {/* Segmented Macro Composition Bar */}
            <div className="w-full h-3.5 bg-[#060e20] rounded-full p-0.5 flex gap-1 mb-2.5">
              <div
                className="bg-[#4edea3] h-full rounded-full transition-all duration-300"
                style={{ width: `${meatSharePct}%` }}
                title={`Meat & Poultry: ${meatSharePct}%`}
              />
              <div
                className="bg-[#ee9800] h-full rounded-full transition-all duration-300"
                style={{ width: `${eggSharePct}%` }}
                title={`Whole & White Eggs: ${eggSharePct}%`}
              />
              <div
                className="bg-[#6ffbbe] h-full rounded-full transition-all duration-300"
                style={{ width: `${wheySharePct}%` }}
                title={`Whey / Dairy: ${wheySharePct}%`}
              />
            </div>

            <div className="flex items-center justify-between text-[#bbcabf] font-mono-tech text-[11px] tabular-nums flex-wrap gap-2">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#4edea3] inline-block" />
                Meat: <strong className="text-[#dae2fd]">{proteinStats.meatProtein}g</strong> ({meatSharePct}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#ee9800] inline-block" />
                Eggs: <strong className="text-[#dae2fd]">{proteinStats.eggProtein}g</strong> ({eggSharePct}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#6ffbbe] inline-block" />
                Other: <strong className="text-[#dae2fd]">{proteinStats.wheyProtein}g</strong> ({wheySharePct}%)
              </span>
            </div>
          </section>

          {/* Section 1: Egg Intake Counter */}
          <section className="w-full bg-[#171f33] rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[#ffb95f] text-[24px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  egg
                </span>
                <div>
                  <h2 className="font-display text-[22px] font-bold uppercase text-[#dae2fd] leading-tight">
                    Egg Intake Counter
                  </h2>
                  <span className="font-mono-tech text-[10px] text-[#bbcabf]">
                    Bio-available complete protein
                  </span>
                </div>
              </div>

              {/* Mode Toggle */}
              <div className="bg-[#060e20] p-1 rounded-lg flex items-center shrink-0">
                <button
                  type="button"
                  onClick={() => setEggMode('whole')}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-mono-tech tracking-tight transition-all whitespace-nowrap ${
                    eggMode === 'whole'
                      ? 'bg-[#ee9800] text-[#472a00] font-bold'
                      : 'text-[#bbcabf] hover:text-[#dae2fd]'
                  }`}
                >
                  Whole
                </button>
                <button
                  type="button"
                  onClick={() => setEggMode('whites')}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-mono-tech tracking-tight transition-all whitespace-nowrap ${
                    eggMode === 'whites'
                      ? 'bg-[#ee9800] text-[#472a00] font-bold'
                      : 'text-[#bbcabf] hover:text-[#dae2fd]'
                  }`}
                >
                  Whites Only
                </button>
              </div>
            </div>

            {/* Stepper & Main Visual Count */}
            <div className="bg-[#131b2e] rounded-lg p-3 flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={() => handleEggStep(-1)}
                aria-label="Decrease egg count"
                className="w-14 h-14 rounded-lg bg-[#222a3d] text-[#dae2fd] hover:bg-[#31394d] active:scale-90 transition-all flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[28px]">remove</span>
              </button>

              <div className="flex flex-col items-center">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-[44px] font-bold text-[#ffb95f] leading-none tabular-nums">
                    {activeEggCount}
                  </span>
                  <span className="font-display text-[22px] text-[#bbcabf] uppercase">
                    {eggMode === 'whole' ? 'Eggs' : 'Whites'}
                  </span>
                </div>
                <span className="font-mono-tech text-[10px] text-[#ffddb8] tracking-wider uppercase mt-0.5">
                  {eggMode === 'whole'
                    ? `+ ${fuel.eggWhites} Whites Active`
                    : `${fuel.wholeEggs} Whole Eggs Active`}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleEggStep(1)}
                aria-label="Increase egg count"
                className="w-14 h-14 rounded-lg bg-[#ee9800] text-[#472a00] hover:bg-[#ffb95f] active:scale-90 transition-all flex items-center justify-center shrink-0 shadow-sm"
              >
                <span className="material-symbols-outlined text-[28px]">add</span>
              </button>
            </div>

            {/* Quick Preset Tap Bubbles */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <button
                type="button"
                onClick={() => handleEggPreset(2, 'Breakfast')}
                className="p-2.5 min-h-[44px] rounded-lg bg-[#222a3d] hover:bg-[#31394d] active:scale-95 text-left transition-all"
              >
                <span className="font-mono-tech text-[11px] text-[#ffb95f] block font-bold">
                  +2 {eggMode === 'whole' ? 'Eggs' : 'Whites'}
                </span>
                <span className="text-[12px] text-[#bbcabf] truncate block">Breakfast</span>
              </button>
              <button
                type="button"
                onClick={() => handleEggPreset(3, 'Post-Lift')}
                className="p-2.5 min-h-[44px] rounded-lg bg-[#222a3d] hover:bg-[#31394d] active:scale-95 text-left transition-all"
              >
                <span className="font-mono-tech text-[11px] text-[#ffb95f] block font-bold">
                  +3 {eggMode === 'whole' ? 'Eggs' : 'Whites'}
                </span>
                <span className="text-[12px] text-[#bbcabf] truncate block">Post-Lift</span>
              </button>
              <button
                type="button"
                onClick={() => handleEggPreset(4, 'Scramble')}
                className="p-2.5 min-h-[44px] rounded-lg bg-[#222a3d] hover:bg-[#31394d] active:scale-95 text-left transition-all"
              >
                <span className="font-mono-tech text-[11px] text-[#ffb95f] block font-bold">
                  +4 {eggMode === 'whole' ? 'Eggs' : 'Whites'}
                </span>
                <span className="text-[12px] text-[#bbcabf] truncate block">Scramble</span>
              </button>
            </div>

            {/* Live Macro Telemetry HUD */}
            <div className="bg-[#060e20] rounded-lg p-3 flex items-center justify-between text-center tabular-nums">
              <div className="flex-1">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] block uppercase">
                  Protein
                </span>
                <span className="font-mono-tech text-[14px] font-bold text-[#4edea3]">
                  {proteinStats.eggProtein}g
                </span>
              </div>
              <div className="w-px h-7 bg-[#2d3449]" />
              <div className="flex-1">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] block uppercase">
                  Fats
                </span>
                <span className="font-mono-tech text-[14px] font-bold text-[#ffb95f]">
                  {proteinStats.eggFat}g
                </span>
              </div>
              <div className="w-px h-7 bg-[#2d3449]" />
              <div className="flex-1">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] block uppercase">
                  Energy
                </span>
                <span className="font-mono-tech text-[14px] font-bold text-[#dae2fd]">
                  {proteinStats.eggCalories} kcal
                </span>
              </div>
            </div>
          </section>

          {/* Meal Timings & Recent Entries Digest */}
          <section className="w-full bg-[#171f33] rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-mono-tech text-[11px] text-[#bbcabf] uppercase tracking-wider flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#4edea3]">schedule</span>
                <span>Today&apos;s Fuel Sequence</span>
              </span>
              <span className="font-mono-tech text-[11px] text-[#4edea3] tabular-nums">
                {fuel.sequence.length} Recorded
              </span>
            </div>
            <div className="space-y-2">
              {fuel.sequence.slice(0, 5).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between text-[13px] bg-[#131b2e] px-3 py-2.5 rounded-lg"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-tech text-[11px] text-[#ffb95f] font-bold shrink-0 tabular-nums">
                      {entry.time}
                    </span>
                    <span className="text-[#dae2fd] truncate">{entry.description}</span>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#4edea3] shrink-0 font-bold ml-2 tabular-nums">
                    {entry.proteinGrams}g Pro
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Meat & Poultry Portions + Visualizer + CTA */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <section className="w-full bg-[#171f33] rounded-xl p-4 shadow-md flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3] text-[24px]">scale</span>
                <div>
                  <h2 className="font-display text-[22px] font-bold uppercase text-[#dae2fd] leading-tight">
                    Meat &amp; Poultry Portions
                  </h2>
                  <span className="font-mono-tech text-[10px] text-[#bbcabf]">
                    Precision scale or rapid palm reference
                  </span>
                </div>
              </div>
              <span className="font-mono-tech text-[11px] text-[#4edea3] uppercase">
                Scale Mode
              </span>
            </div>

            {/* Item 1: Grilled Chicken Breast */}
            <div className="bg-[#131b2e] rounded-lg p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#222a3d]">
                    <ResilientImage
                      src="/src/assets/images/grilled_chicken_prep_1796054482424.jpg"
                      alt="Seasoned grilled chicken breast on a dark slate board"
                      className="w-full h-full object-cover"
                      fallbackIcon="restaurant"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[15px] text-[#dae2fd] font-bold block leading-snug truncate">
                      Grilled Chicken Breast
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#4edea3] tabular-nums">
                      {proteinStats.chickenProtein}g Protein Logged
                    </span>
                  </div>
                </div>

                {/* Cooked / Raw Segmented Toggle */}
                <div className="flex bg-[#060e20] p-1 rounded-lg text-[11px] font-mono-tech shrink-0">
                  <button
                    type="button"
                    onClick={() => setChickenPrep('cooked')}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      fuel.chickenPrep === 'cooked'
                        ? 'bg-[#4edea3] text-[#003824] font-bold'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    Cooked
                  </button>
                  <button
                    type="button"
                    onClick={() => setChickenPrep('raw')}
                    className={`px-2.5 py-1 rounded transition-colors ${
                      fuel.chickenPrep === 'raw'
                        ? 'bg-[#4edea3] text-[#003824] font-bold'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    Raw
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#060e20]/70 rounded-lg px-3 py-2 gap-2">
                <span className="font-mono-tech text-[11px] text-[#bbcabf]">Portion Logged:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustMeatGrams('chicken', -50)}
                    className="px-2.5 py-1 min-h-[36px] rounded bg-[#222a3d] hover:bg-[#31394d] font-mono-tech text-xs text-[#dae2fd]"
                  >
                    -50g
                  </button>
                  <span className="font-display text-[24px] font-bold text-[#dae2fd] leading-none tabular-nums min-w-[56px] text-center">
                    {fuel.chickenGrams}g
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustMeatGrams('chicken', 50)}
                    className="px-2.5 py-1 min-h-[36px] rounded bg-[#222a3d] hover:bg-[#31394d] font-mono-tech text-xs text-[#4edea3] font-bold"
                  >
                    +50g
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingChicken((v) => !v)}
                    aria-label="Toggle custom chicken input"
                    className="text-[#4edea3] hover:text-[#6ffbbe] p-1.5 min-h-[36px] min-w-[36px] flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                </div>
              </div>

              {editingChicken && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="number"
                    min={0}
                    max={2000}
                    step={25}
                    value={fuel.chickenGrams}
                    onChange={(e) =>
                      adjustMeatGrams('chicken', Number(e.target.value) - fuel.chickenGrams)
                    }
                    className="w-28 bg-[#060e20] text-[#dae2fd] px-3 py-2 rounded-lg font-mono-tech text-sm border border-[#4edea3]/40 focus:outline-none"
                  />
                  <span className="font-mono-tech text-xs text-[#bbcabf]">
                    grams ({fuel.chickenPrep})
                  </span>
                </div>
              )}
            </div>

            {/* Item 2: Lean Ground Beef 90/10 */}
            <div className="bg-[#131b2e] rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-[#222a3d]">
                  <ResilientImage
                    src="/src/assets/images/lean_ground_beef_1796054482704.jpg"
                    alt="Seared lean ground beef 90/10 in cast iron skillet"
                    className="w-full h-full object-cover"
                    fallbackIcon="skillet"
                  />
                </div>
                <div className="min-w-0">
                  <span className="text-[15px] text-[#dae2fd] font-bold block leading-snug truncate">
                    Lean Ground Beef 90/10
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#ffb95f] tabular-nums">
                    {proteinStats.beefProtein}g Protein Logged
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => adjustMeatGrams('beef', -50)}
                  className="px-2.5 py-1 min-h-[36px] rounded bg-[#222a3d] hover:bg-[#31394d] font-mono-tech text-xs text-[#dae2fd]"
                >
                  -50g
                </button>
                <span className="font-display text-[24px] font-bold text-[#dae2fd] tabular-nums min-w-[52px] text-center">
                  {fuel.beefGrams}g
                </span>
                <button
                  type="button"
                  onClick={() => adjustMeatGrams('beef', 50)}
                  className="px-2.5 py-1 min-h-[36px] rounded bg-[#222a3d] hover:bg-[#31394d] font-mono-tech text-xs text-[#ffb95f] font-bold"
                >
                  +50g
                </button>
              </div>
            </div>

            {/* Quick Add Fast Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => addQuickFuelPreset('Sirloin Steak (+150g)', 'salmon', 150, 38)}
                className="bg-[#131b2e] hover:bg-[#222a3d] active:scale-95 p-3 min-h-[52px] rounded-lg flex items-center justify-between text-left transition-all"
              >
                <div className="min-w-0 pr-2">
                  <span className="text-[13px] text-[#dae2fd] font-semibold truncate block">
                    Sirloin Steak
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#4edea3]">
                    +150g (38g Pro)
                  </span>
                </div>
                <span className="material-symbols-outlined text-[#ee9800] text-[22px] shrink-0">
                  add_circle
                </span>
              </button>

              <button
                type="button"
                onClick={() => addQuickFuelPreset('Canned Tuna (+1 Can)', 'salmon', 120, 30)}
                className="bg-[#131b2e] hover:bg-[#222a3d] active:scale-95 p-3 min-h-[52px] rounded-lg flex items-center justify-between text-left transition-all"
              >
                <div className="min-w-0 pr-2">
                  <span className="text-[13px] text-[#dae2fd] font-semibold truncate block">
                    Canned Tuna
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#4edea3]">
                    +1 Can (30g Pro)
                  </span>
                </div>
                <span className="material-symbols-outlined text-[#ee9800] text-[22px] shrink-0">
                  add_circle
                </span>
              </button>
            </div>

            {/* Palm Portion Reference & Visual Slider */}
            <div className="bg-[#060e20] rounded-lg p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-[#bbcabf] font-mono-tech text-[11px]">
                  <span className="material-symbols-outlined text-[16px] text-[#4edea3]">
                    front_hand
                  </span>
                  <span>Portion Visualizer (Palm ≈ 150g Cooked)</span>
                </div>
                <span className="font-mono-tech text-[15px] text-[#4edea3] font-bold tabular-nums">
                  {sliderGrams}g
                </span>
              </div>

              {/* Target meat selector for slider */}
              <div className="grid grid-cols-3 gap-1 bg-[#131b2e] p-1 rounded-lg">
                {(
                  [
                    { key: 'chicken', label: 'Chicken' },
                    { key: 'beef', label: 'Beef 90/10' },
                    { key: 'salmon', label: 'Steak / Fish' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSliderMeatTarget(opt.key)}
                    className={`py-1.5 px-2 rounded text-[11px] font-mono-tech transition-colors ${
                      sliderMeatTarget === opt.key
                        ? 'bg-[#222a3d] text-[#4edea3] font-bold'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="py-1.5">
                <input
                  type="range"
                  aria-label="Portion size in grams"
                  min={50}
                  max={600}
                  step={25}
                  value={sliderGrams}
                  onChange={(e) => setSliderGrams(Number(e.target.value))}
                  className="w-full iron-slider"
                />
              </div>

              <div className="flex justify-between text-[#bbcabf] font-mono-tech text-[10px]">
                <span>50g (Snack)</span>
                <span>150g (1 Palm)</span>
                <span>300g (2 Palms)</span>
                <span>600g (Batch)</span>
              </div>
            </div>
          </section>

          {/* Primary Uncompromising Action Trigger */}
          <button
            type="button"
            onClick={handleApplySliderPortion}
            className="w-full min-h-[56px] bg-[#4edea3] hover:bg-[#6ffbbe] text-[#003824] rounded-xl font-display text-[24px] font-bold uppercase tracking-wider shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[24px]">verified</span>
            <span>Log +{sliderGrams}g &amp; Update Daily Target</span>
          </button>
        </div>
      </div>
    </div>
  );
};
