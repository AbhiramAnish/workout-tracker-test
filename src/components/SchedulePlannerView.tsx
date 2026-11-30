import React, { useState } from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import type { CadenceRule, RestModality } from '../types/ironpulse';

const SPLIT_PRESETS = [
  {
    name: 'PPL × Arnold Hybrid',
    summary: 'Push · Pull · Legs · Push · Pull · Legs · Rest',
  },
  {
    name: 'Classic 6-Day PPL',
    summary: 'Push · Pull · Legs · Push · Pull · Legs · Rest',
  },
  {
    name: '4-Day Upper / Lower',
    summary: 'Upper · Lower · Rest · Upper · Lower · Rest · Rest',
  },
  {
    name: 'Rolling PPL-R',
    summary: 'Push · Pull · Legs · Rest · Repeat Continuous',
  },
];

const SWAP_SUGGESTIONS: Record<string, string[]> = {
  'Incline Dumbbell Press': ['Barbell Incline Bench Press', 'Machine Chest Press', 'Weighted Dips'],
  'Standing Barbell OHP': ['Seated DB Shoulder Press', 'Machine Shoulder Press', 'Arnold Press'],
  'Dumbbell Lateral Raises': ['Cable Lateral Raises', 'Machine Lateral Raises', 'Upright Row'],
  'Overhead Cable Skull Crushers': ['EZ-Bar Skull Crushers', 'Tricep Rope Pushdown', 'Close-Grip Bench'],
};

export const SchedulePlannerView: React.FC = () => {
  const {
    config,
    updateConfig,
    cadenceDays,
    toggleCadenceDayRest,
    shiftRestDay,
    routines,
    addExerciseToRoutine,
    swapRoutineExercise,
    addNewSplitRoutine,
    showToast,
    setActiveTab,
  } = useIronPulse();

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'routine-push': true,
  });
  const [showSplitPicker, setShowSplitPicker] = useState(false);
  const [showNewSplitForm, setShowNewSplitForm] = useState(false);
  const [newSplitName, setNewSplitName] = useState('');
  const [newSplitFocus, setNewSplitFocus] = useState('Hypertrophy');

  const [addingToRoutineId, setAddingToRoutineId] = useState<string | null>(null);
  const [newMoveName, setNewMoveName] = useState('');
  const [newMovePrescription, setNewMovePrescription] = useState('3 Sets × 10-12 Reps · RPE 8');
  const [newMoveRest, setNewMoveRest] = useState(90);

  const [swappingKey, setSwappingKey] = useState<{ routineId: string; exerciseId: string; currentName: string } | null>(null);
  const [customSwapName, setCustomSwapName] = useState('');

  const restDaysCount = cadenceDays.filter((d) => d.isRest).length;
  const activeRestDays = cadenceDays.filter((d) => d.isRest);
  const restBannerLabel =
    activeRestDays.length > 0
      ? `${activeRestDays.map((d) => d.dayShort).join(', ')}: Programmed Deload`
      : 'No Rest Day Scheduled';

  const toggleAccordion = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCreateSplit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSplitName.trim()) return;
    addNewSplitRoutine(newSplitName.trim(), newSplitFocus.trim() || 'Full Focus');
    setNewSplitName('');
    setShowNewSplitForm(false);
  };

  const handleAddExercise = (e: React.FormEvent, routineId: string) => {
    e.preventDefault();
    if (!newMoveName.trim()) return;
    addExerciseToRoutine(routineId, {
      name: newMoveName.trim(),
      prescription: newMovePrescription.trim() || '3 Sets × 10 Reps',
      restSeconds: newMoveRest,
    });
    setNewMoveName('');
    setAddingToRoutineId(null);
  };

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Page Title & Switch Split Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#4edea3]">
            Tactical Planner
          </span>
          <h1 className="font-display text-[32px] lg:text-[38px] font-bold uppercase text-[#dae2fd] tracking-tight leading-none mt-0.5">
            Split Schedule &amp; Routine
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowSplitPicker((v) => !v)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-[#222a3d] hover:bg-[#31394d] active:scale-95 text-[#dae2fd] rounded-lg shadow-sm min-h-[44px] transition-all whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px] text-[#ffb95f]">sync_alt</span>
          <span className="font-mono-tech text-[11px] uppercase tracking-wider font-semibold">
            Switch Split
          </span>
        </button>
      </div>

      {/* Split Picker Drawer */}
      {showSplitPicker && (
        <div className="bg-[#171f33] rounded-xl p-4 border border-[#4edea3]/30 flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4edea3] font-bold">
              Select Training Split
            </span>
            <button
              type="button"
              onClick={() => setShowSplitPicker(false)}
              className="text-[#bbcabf] hover:text-[#dae2fd] min-h-[36px] px-2 font-mono-tech text-xs"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SPLIT_PRESETS.map((preset) => {
              const isSelected = config.activeSplitName === preset.name;
              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    updateConfig({
                      activeSplitName: preset.name,
                      activeSplitSummary: preset.summary,
                    });
                    setShowSplitPicker(false);
                    showToast(`Switched split to ${preset.name}`);
                  }}
                  className={`p-3 rounded-lg text-left transition-all ${
                    isSelected
                      ? 'bg-[#222a3d] ring-1 ring-[#4edea3]'
                      : 'bg-[#131b2e] hover:bg-[#222a3d]'
                  }`}
                >
                  <div className="font-display text-[20px] font-bold text-[#dae2fd] uppercase">
                    {preset.name}
                  </div>
                  <div className="text-[12px] text-[#bbcabf] mt-0.5">{preset.summary}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2-Column Desktop Layout */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left Column: Active Split, Weekly Cadence, Rest Protocols */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Active Split Master Card */}
          <div className="relative bg-[#171f33] rounded-xl p-4 overflow-hidden shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="font-mono-tech text-[10px] text-[#4edea3] font-bold uppercase tracking-wider">
                  Active Protocol · {7 - restDaysCount}-Day Hypertrophy
                </span>
                <h2 className="font-display text-[26px] font-bold uppercase text-[#dae2fd] tracking-wide leading-tight">
                  {config.activeSplitName}
                </h2>
                <p className="text-[13px] text-[#bbcabf]">{config.activeSplitSummary}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('config')}
                aria-label="Configure split parameters"
                className="p-2.5 min-w-[44px] min-h-[44px] rounded-lg bg-[#222a3d] text-[#4edea3] hover:text-[#dae2fd] active:scale-90 transition-transform flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">tune</span>
              </button>
            </div>

            {/* Telemetry Strip */}
            <div className="grid grid-cols-3 gap-2 mt-4 bg-[#131b2e] rounded-lg p-3 tabular-nums">
              <div className="flex flex-col">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase">
                  Macro-Cycle
                </span>
                <span className="font-display text-[24px] font-bold text-[#dae2fd] leading-tight mt-0.5">
                  WK 04
                  <span className="text-xs text-[#4edea3] font-mono-tech font-normal">/08</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase">
                  Rest Target
                </span>
                <span className="font-display text-[24px] font-bold text-[#ffb95f] leading-tight mt-0.5">
                  {restDaysCount} {restDaysCount === 1 ? 'DAY' : 'DAYS'}
                  <span className="text-xs text-[#bbcabf] font-mono-tech font-normal">/WK</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase">
                  Readiness
                </span>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-[18px]">
                    vital_signs
                  </span>
                  <span className="font-display text-[24px] font-bold text-[#4edea3] leading-tight">
                    92%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Interactive Weekly Schedule Strip */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3] text-[18px]">
                  calendar_view_week
                </span>
                <h2 className="font-mono-tech text-[14px] uppercase tracking-wider text-[#dae2fd] font-semibold">
                  Weekly Cadence
                </h2>
              </div>
              <span className="font-mono-tech text-[10px] text-[#bbcabf]">
                Tap day to toggle Rest Day
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 w-full">
              {cadenceDays.map((day) => {
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => toggleCadenceDayRest(day.id)}
                    className={`flex flex-col items-center py-2 px-1 rounded-lg transition-all text-center min-h-[94px] justify-between active:scale-95 ${
                      day.isToday
                        ? 'bg-[#10b981]/20 ring-1 ring-[#4edea3] shadow-md'
                        : day.isRest
                        ? 'bg-[#ee9800]/20 hover:bg-[#ee9800]/30'
                        : 'bg-[#131b2e] hover:bg-[#222a3d]'
                    }`}
                  >
                    <span
                      className={`font-mono-tech text-[10px] font-bold ${
                        day.isToday
                          ? 'text-[#4edea3]'
                          : day.isRest
                          ? 'text-[#ffb95f]'
                          : 'text-[#bbcabf]'
                      }`}
                    >
                      {day.dayShort}
                    </span>

                    <span
                      className={`font-display text-[24px] font-bold leading-none my-1 tabular-nums ${
                        day.isToday
                          ? 'text-[#4edea3]'
                          : day.isRest
                          ? 'text-[#ffb95f]'
                          : 'text-[#dae2fd]'
                      }`}
                    >
                      {day.dateNum}
                    </span>

                    {day.isRest ? (
                      <div className="w-full py-1 rounded bg-[#ffb95f] text-[#472a00] flex flex-col items-center shadow-sm">
                        <span className="font-mono-tech text-[9px] leading-tight font-bold">
                          REST
                        </span>
                        <span
                          className="material-symbols-outlined text-[13px] mt-0.5"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          spa
                        </span>
                      </div>
                    ) : day.isToday ? (
                      <div className="w-full py-1 rounded bg-[#4edea3] text-[#003824] flex flex-col items-center shadow-sm">
                        <span className="font-mono-tech text-[9px] leading-tight font-bold truncate max-w-full px-0.5">
                          {day.defaultWorkout}
                        </span>
                        <span className="font-mono-tech text-[8px] uppercase tracking-wider font-semibold">
                          TODAY
                        </span>
                      </div>
                    ) : (
                      <div className="w-full py-1 rounded bg-[#222a3d] flex flex-col items-center">
                        <span
                          className={`font-mono-tech text-[9px] leading-tight font-bold truncate max-w-full px-0.5 ${
                            day.completed ? 'text-[#4edea3]' : 'text-[#dae2fd]'
                          }`}
                        >
                          {day.defaultWorkout}
                        </span>
                        <span
                          className={`material-symbols-outlined text-[13px] mt-0.5 ${
                            day.completed ? 'text-[#4edea3]' : 'text-[#bbcabf]'
                          }`}
                          style={day.completed ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          {day.completed ? 'check_circle' : 'schedule'}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Rest Banner Info */}
            <div className="flex items-center justify-between gap-2 p-3 rounded-lg bg-[#ee9800]/15 text-[#ffb95f]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-md bg-[#ee9800] text-[#472a00] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">bedtime</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-mono-tech text-[10px] uppercase font-bold text-[#ffb95f] truncate">
                    {restBannerLabel}
                  </span>
                  <span className="text-[12px] text-[#bbcabf] truncate">
                    {config.restModality === 'active-mobility'
                      ? 'Active Mobility'
                      : config.restModality === 'pure-deload'
                      ? 'Pure Deload'
                      : 'Zone 2 Cardio'}{' '}
                    · Protein target: {config.keepHighProteinOnRest ? config.targetProteinGrams + 10 : config.targetProteinGrams}g
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={shiftRestDay}
                className="px-3 py-2 min-h-[40px] font-mono-tech text-[10px] font-bold rounded-lg bg-[#222a3d] text-[#ffb95f] hover:bg-[#ffb95f] hover:text-[#472a00] transition-colors uppercase whitespace-nowrap shrink-0"
              >
                Shift Day
              </button>
            </div>
          </section>

          {/* Rest & Recovery Configuration Panel */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#ffb95f] text-[20px]">
                  battery_charging_full
                </span>
                <h2 className="font-mono-tech text-[14px] uppercase tracking-wider text-[#dae2fd] font-semibold">
                  Rest &amp; Recovery Protocols
                </h2>
              </div>
              <span className="font-mono-tech text-[10px] text-[#ffb95f] uppercase font-semibold">
                Adaptive Mode
              </span>
            </div>

            <div className="bg-[#171f33] rounded-xl p-4 space-y-4 shadow-md">
              {/* Cycle Cadence Rule */}
              <div className="flex flex-col gap-1.5">
                <span className="font-mono-tech text-[10px] uppercase text-[#bbcabf]">
                  Cycle Cadence Rule
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'weekly-fixed' as CadenceRule,
                        title: 'Weekly Fixed (Sun)',
                        sub: 'Fixed 6-Day Microcycle',
                      },
                      {
                        id: 'rolling-ppl-r' as CadenceRule,
                        title: 'Rolling PPL-R',
                        sub: 'Rest Every 4th Day',
                      },
                    ] as const
                  ).map((opt) => {
                    const active = config.cadenceRule === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateConfig({ cadenceRule: opt.id })}
                        className={`flex flex-col p-3 min-h-[56px] rounded-lg text-left transition-all ${
                          active ? 'bg-[#222a3d] ring-1 ring-[#4edea3]/50' : 'bg-[#131b2e]'
                        }`}
                      >
                        <span
                          className={`font-mono-tech text-[11px] font-bold uppercase ${
                            active ? 'text-[#4edea3]' : 'text-[#dae2fd]'
                          }`}
                        >
                          {opt.title}
                        </span>
                        <span className="text-[11px] text-[#bbcabf] leading-tight mt-0.5">
                          {opt.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rest Day Modality */}
              <div className="flex flex-col gap-1.5">
                <span className="font-mono-tech text-[10px] uppercase text-[#bbcabf]">
                  Rest Day Modality
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'active-mobility' as RestModality, label: 'Active Mobility', icon: 'self_improvement' },
                      { id: 'pure-deload' as RestModality, label: 'Pure Deload', icon: 'airline_seat_recline_extra' },
                      { id: 'zone-2' as RestModality, label: 'Zone 2 Cardio', icon: 'pool' },
                    ] as const
                  ).map((mod) => {
                    const active = config.restModality === mod.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => updateConfig({ restModality: mod.id })}
                        className={`px-2 py-2.5 min-h-[56px] rounded-lg font-mono-tech text-[10px] uppercase tracking-wider font-semibold text-center flex flex-col items-center justify-center gap-1 transition-all ${
                          active
                            ? 'bg-[#222a3d] text-[#dae2fd] shadow-sm ring-1 ring-[#ffb95f]/40'
                            : 'bg-[#131b2e] text-[#bbcabf] hover:text-[#dae2fd]'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            active ? 'text-[#ffb95f]' : ''
                          }`}
                        >
                          {mod.icon}
                        </span>
                        <span>{mod.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nutrition Rest Target Toggle */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#131b2e] gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 rounded bg-[#ee9800]/20 text-[#ffb95f] shrink-0">
                    <span className="material-symbols-outlined text-[18px]">egg_alt</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono-tech text-[11px] text-[#dae2fd] font-bold">
                      Keep High Protein Baseline
                    </span>
                    <span className="text-[11px] text-[#bbcabf]">
                      {config.targetProteinGrams + 10}g Pro · Reduce Carbs by 250 kcal
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.keepHighProteinOnRest}
                  aria-label="Toggle high protein baseline on rest days"
                  onClick={() =>
                    updateConfig({ keepHighProteinOnRest: !config.keepHighProteinOnRest })
                  }
                  className={`w-12 h-7 rounded-full flex items-center p-1 transition-colors shrink-0 ${
                    config.keepHighProteinOnRest
                      ? 'bg-[#4edea3] justify-end'
                      : 'bg-[#2d3449] justify-start'
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-[#0b1326] shadow-md" />
                </button>
              </div>

              {/* Biometric Auto-Deload Alert */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#131b2e] gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-1.5 rounded bg-[#10b981]/20 text-[#4edea3] shrink-0">
                    <span className="material-symbols-outlined text-[18px]">neurology</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-mono-tech text-[11px] text-[#dae2fd] font-bold">
                      Auto-Deload Fatigue Guard
                    </span>
                    <span className="text-[11px] text-[#bbcabf]">
                      Suggest rest if recovery drops below 80%
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.biometricAutoDeload}
                  aria-label="Toggle auto-deload fatigue guard"
                  onClick={() =>
                    updateConfig({ biometricAutoDeload: !config.biometricAutoDeload })
                  }
                  className={`w-12 h-7 rounded-full flex items-center p-1 transition-colors shrink-0 ${
                    config.biometricAutoDeload
                      ? 'bg-[#4edea3] justify-end'
                      : 'bg-[#2d3449] justify-start'
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-[#0b1326] shadow-md" />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Split Routines (Exercise Engine) */}
        <section className="flex flex-col gap-3.5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#4edea3] text-[20px]">reorder</span>
              <h2 className="font-mono-tech text-[14px] uppercase tracking-wider text-[#dae2fd] font-semibold">
                Split Routines (Exercise Engine)
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowNewSplitForm((v) => !v)}
              className="flex items-center gap-1 text-[#4edea3] hover:text-[#6ffbbe] active:scale-95 transition-transform min-h-[44px] px-2 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]">
                {showNewSplitForm ? 'close' : 'add_circle'}
              </span>
              <span className="font-mono-tech text-[11px] uppercase font-semibold">
                {showNewSplitForm ? 'Cancel' : 'New Split'}
              </span>
            </button>
          </div>

          {showNewSplitForm && (
            <form
              onSubmit={handleCreateSplit}
              className="bg-[#171f33] rounded-xl p-4 border border-[#4edea3]/30 flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                placeholder="Split name (e.g. Push Protocol B)"
                value={newSplitName}
                onChange={(e) => setNewSplitName(e.target.value)}
                required
                className="flex-1 bg-[#060e20] text-[#dae2fd] px-3 py-2.5 rounded-lg text-sm border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
              />
              <input
                type="text"
                placeholder="Focus (e.g. Shoulders & Arms)"
                value={newSplitFocus}
                onChange={(e) => setNewSplitFocus(e.target.value)}
                className="sm:w-48 bg-[#060e20] text-[#dae2fd] px-3 py-2.5 rounded-lg text-sm border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
              />
              <button
                type="submit"
                className="px-4 py-2 min-h-[44px] rounded-lg bg-[#4edea3] text-[#003824] font-mono-tech text-xs font-bold uppercase whitespace-nowrap"
              >
                Create Split
              </button>
            </form>
          )}

          {/* Accordion Routines */}
          <div className="flex flex-col gap-3">
            {routines.map((routine) => {
              const isOpen = !!expandedIds[routine.id];
              return (
                <div
                  key={routine.id}
                  className="bg-[#171f33] rounded-xl overflow-hidden shadow-sm transition-all"
                >
                  <button
                    type="button"
                    onClick={() => toggleAccordion(routine.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between p-4 bg-[#171f33] hover:bg-[#222a3d]/50 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center font-display text-[22px] font-bold leading-none shrink-0 ${
                          routine.isPrimary
                            ? 'bg-[#10b981] text-[#003824]'
                            : 'bg-[#222a3d] text-[#dae2fd]'
                        }`}
                      >
                        {routine.code}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display text-[22px] font-bold text-[#dae2fd] uppercase tracking-tight leading-none">
                            {routine.name}
                          </span>
                          <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase font-bold">
                            · {routine.focus}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#bbcabf] mt-1">
                          {routine.exercises.length} Movements · Est. {routine.estMinutes} min
                        </span>
                      </div>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[22px] text-[#bbcabf] transition-transform duration-200 shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      expand_more
                    </span>
                  </button>

                  {isOpen && (
                    <div className="flex flex-col px-4 pb-4 gap-2">
                      {routine.exercises.map((ex, idx) => {
                        const isSwapping =
                          swappingKey?.routineId === routine.id && swappingKey?.exerciseId === ex.id;
                        const suggestions = SWAP_SUGGESTIONS[ex.name] ?? [
                          'Machine Chest Press',
                          'Cable Flyes',
                          'Weighted Pull-Ups',
                        ];

                        return (
                          <div
                            key={ex.id}
                            className="flex flex-col gap-2 p-3 rounded-lg bg-[#131b2e]"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="font-mono-tech text-[11px] text-[#bbcabf] w-5 tabular-nums shrink-0">
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <div className="flex flex-col min-w-0">
                                  <span className="font-mono-tech text-[13px] text-[#dae2fd] font-semibold truncate">
                                    {ex.name}
                                  </span>
                                  <span className="font-mono-tech text-[11px] text-[#4edea3] truncate">
                                    {ex.prescription}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-mono-tech text-[11px] text-[#bbcabf] px-2 py-1 rounded bg-[#222a3d] tabular-nums">
                                  {ex.restSeconds}s Rest
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (isSwapping) {
                                      setSwappingKey(null);
                                    } else {
                                      setSwappingKey({
                                        routineId: routine.id,
                                        exerciseId: ex.id,
                                        currentName: ex.name,
                                      });
                                      setCustomSwapName('');
                                    }
                                  }}
                                  aria-label={`Swap ${ex.name}`}
                                  className="p-2 min-w-[36px] min-h-[36px] rounded-lg text-[#bbcabf] hover:text-[#4edea3] hover:bg-[#222a3d] flex items-center justify-center transition-colors"
                                >
                                  <span className="material-symbols-outlined text-[18px]">
                                    swap_horiz
                                  </span>
                                </button>
                              </div>
                            </div>

                            {isSwapping && (
                              <div className="bg-[#060e20] rounded-lg p-2.5 flex flex-col gap-2">
                                <span className="font-mono-tech text-[10px] text-[#ffb95f] uppercase">
                                  Swap Movement:
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {suggestions.map((alt) => (
                                    <button
                                      key={alt}
                                      type="button"
                                      onClick={() => {
                                        swapRoutineExercise(routine.id, ex.id, alt);
                                        setSwappingKey(null);
                                      }}
                                      className="px-2.5 py-1.5 rounded bg-[#222a3d] hover:bg-[#4edea3] hover:text-[#003824] text-[#dae2fd] font-mono-tech text-[11px] transition-colors"
                                    >
                                      {alt}
                                    </button>
                                  ))}
                                </div>
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="Or custom exercise..."
                                    value={customSwapName}
                                    onChange={(e) => setCustomSwapName(e.target.value)}
                                    className="flex-1 bg-[#131b2e] text-[#dae2fd] px-2.5 py-1.5 rounded text-xs border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!customSwapName.trim()) return;
                                      swapRoutineExercise(
                                        routine.id,
                                        ex.id,
                                        customSwapName.trim()
                                      );
                                      setSwappingKey(null);
                                    }}
                                    className="px-3 py-1.5 rounded bg-[#4edea3] text-[#003824] font-mono-tech text-[11px] font-bold"
                                  >
                                    Apply
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {addingToRoutineId === routine.id ? (
                        <form
                          onSubmit={(e) => handleAddExercise(e, routine.id)}
                          className="bg-[#060e20] p-3 rounded-lg flex flex-col gap-2 mt-1"
                        >
                          <input
                            type="text"
                            placeholder="Movement name (e.g. Cable Pec Fly)"
                            value={newMoveName}
                            onChange={(e) => setNewMoveName(e.target.value)}
                            required
                            className="bg-[#131b2e] text-[#dae2fd] px-3 py-2 rounded text-sm border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Prescription (e.g. 3 Sets × 12 Reps)"
                              value={newMovePrescription}
                              onChange={(e) => setNewMovePrescription(e.target.value)}
                              className="flex-1 bg-[#131b2e] text-[#dae2fd] px-3 py-2 rounded text-xs font-mono-tech border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
                            />
                            <select
                              value={newMoveRest}
                              onChange={(e) => setNewMoveRest(Number(e.target.value))}
                              className="bg-[#131b2e] text-[#dae2fd] px-2.5 py-2 rounded text-xs font-mono-tech border border-[#2d3449]"
                            >
                              <option value={60}>60s</option>
                              <option value={90}>90s</option>
                              <option value={120}>120s</option>
                            </select>
                          </div>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setAddingToRoutineId(null)}
                              className="px-3 py-2 rounded text-xs font-mono-tech text-[#bbcabf]"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-2 rounded bg-[#4edea3] text-[#003824] font-mono-tech text-xs font-bold uppercase"
                            >
                              Add
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingToRoutineId(routine.id)}
                          className="w-full py-2.5 mt-1 rounded-lg bg-[#222a3d] text-[#4edea3] hover:bg-[#31394d] flex items-center justify-center gap-2 transition-colors active:scale-[0.99] min-h-[44px]"
                        >
                          <span className="material-symbols-outlined text-[18px]">add</span>
                          <span className="font-mono-tech text-[11px] uppercase font-bold tracking-wider">
                            Add Exercise to {routine.name}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Save & Apply CTA */}
          <button
            type="button"
            onClick={() => showToast('PPL Cadence & Rest Days Synced!')}
            className="w-full min-h-[54px] rounded-xl bg-[#10b981] hover:bg-[#4edea3] text-[#003824] font-display text-[22px] font-bold uppercase tracking-wide flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all mt-1"
          >
            <span className="material-symbols-outlined text-[24px]">cloud_sync</span>
            <span>Save Routine &amp; Sync Calendar</span>
          </button>
        </section>
      </div>
    </div>
  );
};
