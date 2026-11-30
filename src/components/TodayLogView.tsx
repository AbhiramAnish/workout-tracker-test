import React, { useState } from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import type { MeatTypeKey } from '../types/ironpulse';

const MEAT_META: Record<MeatTypeKey, { label: string; shortLabel: string; proPer100: number }> = {
  chicken: { label: 'Chicken Breast', shortLabel: 'Chicken', proPer100: 31 },
  beef: { label: 'Ground Beef 90/10', shortLabel: 'Beef 90/10', proPer100: 26 },
  salmon: { label: 'Steak / Salmon', shortLabel: 'Steak/Fish', proPer100: 24 },
};

function formatTimer(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TodayLogView: React.FC = () => {
  const {
    config,
    fuel,
    adjustWholeEggs,
    adjustMeatGrams,
    proteinStats,
    exercises,
    toggleSetComplete,
    updateSetField,
    addSetToExercise,
    deleteSetFromExercise,
    addWorkoutExercise,
    restSeconds,
    restActive,
    addRestTime,
    skipRestTime,
    startRestTimer,
    sessionElapsedMin,
    todayFinished,
    finishTodayWorkout,
    setActiveTab,
  } = useIronPulse();

  const [selectedMeat, setSelectedMeat] = useState<MeatTypeKey>('chicken');
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState('Chest / Triceps');
  const [newExRest, setNewExRest] = useState(90);

  const currentMeatGrams =
    selectedMeat === 'chicken'
      ? fuel.chickenGrams
      : selectedMeat === 'beef'
      ? fuel.beefGrams
      : fuel.salmonGrams;

  const currentMeatMeta = MEAT_META[selectedMeat];
  const currentMeatPro = Math.round((currentMeatGrams * currentMeatMeta.proPer100) / 100);

  const completedExercisesCount = exercises.filter((ex) =>
    ex.sets.every((s) => s.completed)
  ).length;

  const handleAddExerciseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;
    addWorkoutExercise(newExName.trim(), newExMuscle.trim() || 'Upper Body', newExRest);
    setNewExName('');
    setShowAddExercise(false);
  };

  return (
    <div className="w-full flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
      {/* Left Column on Desktop: Session Focus, Quick Egg & Meat Tracker, Rest HUD */}
      <div className="flex flex-col gap-5 lg:col-span-5 lg:sticky lg:top-20">
        {/* Today's Focus & Active Session Banner */}
        <section className="bg-[#222a3d] rounded-xl p-4 shadow-md flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#4edea3] font-semibold">
              <span className="material-symbols-outlined text-[16px]">
                {todayFinished ? 'verified' : 'sensors'}
              </span>
              <span>{todayFinished ? 'Session Logged' : 'Live Session'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono-tech text-[#ffb95f]">
              <span className="material-symbols-outlined text-[15px]">timer</span>
              <span>{sessionElapsedMin}m elapsed</span>
            </div>
          </div>

          <div>
            <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#bbcabf]">
              Today&apos;s Focus
            </span>
            <h1 className="font-display text-[30px] lg:text-[34px] font-bold text-[#dae2fd] uppercase tracking-tight leading-none mt-0.5 text-balance">
              Push A (Chest, Shoulders &amp; Triceps)
            </h1>
          </div>

          {/* Quick Protein Macro Bar */}
          <div className="bg-[#171f33] rounded-lg p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[#dae2fd]">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#ffb95f]">bolt</span>
                <span className="font-mono-tech text-[12px] font-semibold tracking-tight tabular-nums">
                  Protein Target: {proteinStats.totalProtein}g / {config.targetProteinGrams}g
                </span>
              </div>
              <span className="font-mono-tech text-[11px] text-[#ffb95f] font-bold tabular-nums">
                {proteinStats.targetPercent}%
              </span>
            </div>

            <div className="w-full h-2.5 bg-[#060e20] rounded-full overflow-hidden flex">
              <div
                className="bg-[#ee9800] h-full rounded-full transition-all duration-300"
                style={{ width: `${proteinStats.targetPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#bbcabf]">
              <span>
                {proteinStats.remainingGrams > 0
                  ? `${proteinStats.remainingGrams}g to hit daily goal`
                  : 'Daily protein goal reached'}
              </span>
              <span className="text-[#4edea3] font-medium">
                {proteinStats.remainingGrams === 0 ? 'Target Hit' : 'On Track'}
              </span>
            </div>
          </div>
        </section>

        {/* Dedicated Egg & Meat Quick Tracker Widget */}
        <section className="bg-[#171f33] rounded-xl p-4 shadow-md flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[#ffb95f] text-[22px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                restaurant
              </span>
              <h2 className="font-display text-[22px] font-bold uppercase tracking-tight text-[#dae2fd]">
                Egg &amp; Meat Fuel Log
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('macros-fuel')}
              className="font-mono-tech text-[11px] text-[#4edea3] hover:underline whitespace-nowrap shrink-0 min-h-[40px] flex items-center"
            >
              Full Logger →
            </button>
          </div>

          {/* Card 1: Whole Eggs Tracker */}
          <div className="bg-[#222a3d] rounded-lg p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#ffb95f]/20 flex items-center justify-center text-[#ffb95f] shrink-0">
                  <span className="material-symbols-outlined text-[18px]">egg</span>
                </div>
                <div>
                  <div className="font-mono-tech text-[14px] font-bold text-[#dae2fd]">
                    Whole Eggs
                  </div>
                  <div className="font-mono-tech text-[10px] text-[#bbcabf]">
                    Boiled / Sunny Side · + {fuel.eggWhites} Whites
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[36px] font-bold text-[#ffb95f] leading-none tabular-nums">
                  {fuel.wholeEggs}
                </div>
                <div className="font-mono-tech text-[10px] text-[#bbcabf] tabular-nums">
                  ~{fuel.wholeEggs * 6}g Pro · {fuel.wholeEggs * 70} kcal
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => adjustWholeEggs(-1)}
                className="flex-1 min-h-[44px] bg-[#2d3449] hover:bg-[#31394d] active:scale-95 text-[#dae2fd] font-mono-tech text-[12px] rounded-lg flex items-center justify-center transition-all whitespace-nowrap"
              >
                -1
              </button>
              <button
                type="button"
                onClick={() => adjustWholeEggs(1)}
                className="flex-1 min-h-[44px] bg-[#2d3449] hover:bg-[#31394d] active:scale-95 text-[#4edea3] font-mono-tech text-[12px] font-bold rounded-lg flex items-center justify-center transition-all whitespace-nowrap"
              >
                +1 Egg
              </button>
              <button
                type="button"
                onClick={() => adjustWholeEggs(2)}
                className="flex-1 min-h-[44px] bg-[#4edea3] hover:bg-[#6ffbbe] text-[#003824] active:scale-95 font-mono-tech text-[12px] font-bold rounded-lg flex items-center justify-center transition-all shadow-sm whitespace-nowrap"
              >
                +2 Eggs
              </button>
            </div>
          </div>

          {/* Card 2: Meat Portions Tracker */}
          <div className="bg-[#222a3d] rounded-lg p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#bbcabf]">
                Meat Selection
              </span>
              <span className="font-mono-tech text-[10px] text-[#4edea3] font-semibold">
                Fast Log Grams
              </span>
            </div>

            {/* Segmented Type Selector */}
            <div className="grid grid-cols-3 gap-1 bg-[#060e20] p-1 rounded-lg">
              {(['chicken', 'beef', 'salmon'] as MeatTypeKey[]).map((key) => {
                const active = selectedMeat === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedMeat(key)}
                    className={`py-2 px-2 rounded-md font-mono-tech text-[11px] text-center transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#4edea3] text-[#003824] font-bold'
                        : 'text-[#bbcabf] hover:text-[#dae2fd]'
                    }`}
                  >
                    {MEAT_META[key].shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Selected Meat Stat Display */}
            <div className="flex items-center justify-between px-1">
              <div>
                <div className="font-display text-[22px] font-bold text-[#dae2fd] leading-tight">
                  {currentMeatMeta.label}
                </div>
                <div className="font-mono-tech text-[11px] text-[#bbcabf] tabular-nums">
                  Logged today: {currentMeatGrams}g (~{currentMeatPro}g Protein)
                </div>
              </div>
              <div className="text-right">
                <span className="font-display text-[36px] font-bold text-[#4edea3] leading-none tabular-nums">
                  {currentMeatGrams}g
                </span>
              </div>
            </div>

            {/* Stepper Quick Taps */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adjustMeatGrams(selectedMeat, -50)}
                className="flex-1 min-h-[44px] bg-[#2d3449] hover:bg-[#31394d] active:scale-95 text-[#dae2fd] font-mono-tech text-[12px] rounded-lg flex items-center justify-center transition-all whitespace-nowrap"
              >
                -50g
              </button>
              <button
                type="button"
                onClick={() => adjustMeatGrams(selectedMeat, 50)}
                className="flex-1 min-h-[44px] bg-[#2d3449] hover:bg-[#31394d] active:scale-95 text-[#ffb95f] font-mono-tech text-[12px] font-bold rounded-lg flex items-center justify-center transition-all whitespace-nowrap"
              >
                +50g
              </button>
              <button
                type="button"
                onClick={() => adjustMeatGrams(selectedMeat, 100)}
                className="flex-1 min-h-[44px] bg-[#ee9800] hover:bg-[#ffb95f] text-[#472a00] active:scale-95 font-mono-tech text-[12px] font-bold rounded-lg flex items-center justify-center transition-all whitespace-nowrap"
              >
                +100g
              </button>
            </div>
          </div>

          {/* Clean Summary Bar */}
          <div className="bg-[#060e20] p-3 rounded-lg flex items-center justify-between text-[#dae2fd] gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="material-symbols-outlined text-[16px] text-[#4ae176] shrink-0">
                check_circle
              </span>
              <span className="font-mono-tech text-[11px] truncate tabular-nums">
                Meat: <strong className="text-[#4edea3]">{proteinStats.totalMeatGrams}g</strong> ·
                Eggs: <strong className="text-[#ffb95f]">{fuel.wholeEggs}</strong>
              </span>
            </div>
            <span className="font-mono-tech text-[11px] text-[#4ae176] font-bold shrink-0 tabular-nums">
              {proteinStats.totalProtein}g Pro
            </span>
          </div>
        </section>

        {/* Active Rest Timer HUD + Finish Workout CTA */}
        <section className="flex flex-col gap-2.5">
          <div className="bg-[#060e20] rounded-xl p-3 flex items-center justify-between shadow-lg border border-[#222a3d]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  restActive ? skipRestTime() : startRestTimer(config.defaultRestSeconds)
                }
                aria-label={restActive ? 'Rest timer running' : 'Start rest timer'}
                className="w-10 h-10 rounded-full bg-[#4edea3]/20 flex items-center justify-center text-[#4edea3] hover:bg-[#4edea3]/30 transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {restActive ? 'hourglass_top' : 'play_arrow'}
                </span>
              </button>
              <div className="flex flex-col">
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#bbcabf] leading-none">
                  {restActive && restSeconds > 0 ? 'Resting' : 'Rest Ready'}
                </span>
                <span className="font-display text-[26px] font-bold text-[#4edea3] tracking-tight leading-tight tabular-nums">
                  {formatTimer(restSeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => addRestTime(30)}
                className="px-3.5 py-2 min-h-[44px] bg-[#171f33] hover:bg-[#2d3449] active:scale-95 text-[#dae2fd] font-mono-tech text-[11px] font-bold rounded-lg transition-all whitespace-nowrap"
              >
                +30s
              </button>
              <button
                type="button"
                onClick={skipRestTime}
                className="px-3.5 py-2 min-h-[44px] bg-[#171f33] hover:bg-[#2d3449] active:scale-95 text-[#ffb95f] font-mono-tech text-[11px] font-bold rounded-lg transition-all whitespace-nowrap"
              >
                Skip
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={finishTodayWorkout}
            className={`w-full min-h-[52px] font-display text-[22px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all ${
              todayFinished
                ? 'bg-[#222a3d] text-[#4edea3] border border-[#4edea3]/40'
                : 'bg-[#10b981] hover:bg-[#4edea3] text-[#003824]'
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {todayFinished ? 'check_circle' : 'flag'}
            </span>
            <span>{todayFinished ? 'Workout Saved · Tap to Re-Sync' : 'Finish Workout'}</span>
          </button>
        </section>
      </div>

      {/* Right Column on Desktop: Workout Exercise Logger */}
      <section className="flex flex-col gap-4 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-display text-[24px] font-bold uppercase tracking-tight text-[#dae2fd]">
              Workout Logger
            </h2>
            <span className="font-mono-tech text-[11px] text-[#bbcabf]">
              {completedExercisesCount} of {exercises.length} exercises completed
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddExercise((v) => !v)}
            className="px-3.5 py-2 min-h-[44px] rounded-lg bg-[#222a3d] hover:bg-[#31394d] text-[#4edea3] font-mono-tech text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">
              {showAddExercise ? 'close' : 'add'}
            </span>
            <span>{showAddExercise ? 'Cancel' : 'Add Exercise'}</span>
          </button>
        </div>

        {/* Inline Add Exercise Form */}
        {showAddExercise && (
          <form
            onSubmit={handleAddExerciseSubmit}
            className="bg-[#171f33] rounded-xl p-4 border border-[#4edea3]/30 flex flex-col gap-3"
          >
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#4edea3] font-bold">
              New Push Movement
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Exercise name (e.g. Weighted Dips)"
                value={newExName}
                onChange={(e) => setNewExName(e.target.value)}
                required
                className="sm:col-span-2 bg-[#060e20] text-[#dae2fd] placeholder-[#86948a] px-3 py-2.5 rounded-lg text-sm border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
              />
              <select
                value={newExRest}
                onChange={(e) => setNewExRest(Number(e.target.value))}
                className="bg-[#060e20] text-[#dae2fd] px-3 py-2.5 rounded-lg text-sm font-mono-tech border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
              >
                <option value={60}>60s Rest</option>
                <option value={75}>75s Rest</option>
                <option value={90}>90s Rest</option>
                <option value={120}>120s Rest</option>
              </select>
            </div>
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                placeholder="Target muscle (e.g. Lower Chest)"
                value={newExMuscle}
                onChange={(e) => setNewExMuscle(e.target.value)}
                className="flex-1 bg-[#060e20] text-[#dae2fd] placeholder-[#86948a] px-3 py-2 rounded-lg text-sm border border-[#2d3449] focus:outline-none focus:border-[#4edea3]"
              />
              <button
                type="submit"
                className="px-4 py-2 min-h-[44px] bg-[#4edea3] text-[#003824] font-mono-tech text-xs font-bold uppercase rounded-lg hover:bg-[#6ffbbe] transition-colors whitespace-nowrap"
              >
                Add Movement
              </button>
            </div>
          </form>
        )}

        {/* Exercise Cards */}
        {exercises.map((exercise, exIndex) => {
          const activeSetIndex = exercise.sets.findIndex((s) => !s.completed);
          return (
            <div
              key={exercise.id}
              className="bg-[#171f33] rounded-xl p-4 shadow-md flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono-tech text-[10px] text-[#4edea3] font-bold uppercase tracking-wider">
                      Exercise {exIndex + 1} · {exercise.targetMuscle}
                    </span>
                    {exercise.dropSetBadge && (
                      <span className="px-1.5 py-0.5 rounded bg-[#ffb95f] text-[#472a00] font-mono-tech text-[10px] font-bold uppercase">
                        {exercise.dropSetBadge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-[24px] font-bold text-[#dae2fd] uppercase leading-tight mt-0.5">
                    {exercise.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => startRestTimer(exercise.restSeconds)}
                  title="Start rest timer"
                  className="flex items-center gap-1 bg-[#2d3449] hover:bg-[#31394d] px-2.5 py-1.5 rounded-lg text-[#dae2fd] shrink-0 min-h-[36px] transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px] text-[#ffb95f]">
                    hourglass_bottom
                  </span>
                  <span className="font-mono-tech text-[11px] font-semibold tabular-nums">
                    {exercise.restSeconds}s Rest
                  </span>
                </button>
              </div>

              {/* Set Rows Header */}
              <div className="grid grid-cols-12 gap-1.5 text-[#bbcabf] font-mono-tech text-[10px] uppercase px-1">
                <span className="col-span-1">Set</span>
                <span className="col-span-3">Previous</span>
                <span className="col-span-3 text-center">Weight ({config.weightUnit})</span>
                <span className="col-span-2 text-center">Reps</span>
                <span className="col-span-3 text-right">Done</span>
              </div>

              {/* Set Rows */}
              <div className="flex flex-col gap-2">
                {exercise.sets.map((set, sIdx) => {
                  const isActive = sIdx === activeSetIndex;
                  const canDelete = sIdx >= 3;
                  return (
                    <div
                      key={set.id}
                      className={`grid grid-cols-12 gap-1.5 items-center p-2 rounded-lg transition-colors ${
                        set.completed
                          ? 'bg-[#222a3d]'
                          : isActive
                          ? 'bg-[#31394d] shadow-sm'
                          : 'bg-[#222a3d]/60 text-[#bbcabf]'
                      }`}
                    >
                      <span
                        className={`col-span-1 font-mono-tech text-[13px] font-bold tabular-nums ${
                          set.completed
                            ? 'text-[#4edea3]'
                            : isActive || set.isDropSet
                            ? 'text-[#ffb95f]'
                            : 'text-[#bbcabf]'
                        }`}
                      >
                        {set.setNumber}
                        {set.isDropSet ? '*' : ''}
                      </span>

                      <span className="col-span-3 font-mono-tech text-[11px] text-[#bbcabf] tabular-nums truncate">
                        {set.previousWeightKg}
                        {config.weightUnit} × {set.previousReps}
                      </span>

                      <div className="col-span-3">
                        <input
                          type="text"
                          aria-label={`Set ${set.setNumber} weight`}
                          value={set.weightDisplay}
                          onChange={(e) =>
                            updateSetField(exercise.id, set.id, 'weightDisplay', e.target.value)
                          }
                          className={`w-full bg-[#060e20] py-1.5 px-1.5 rounded text-center font-mono-tech text-[12px] font-bold tabular-nums focus:outline-none focus:ring-1 focus:ring-[#4edea3] ${
                            set.isDropSet
                              ? 'text-[#ffb95f]'
                              : isActive
                              ? 'text-[#4edea3]'
                              : 'text-[#dae2fd]'
                          }`}
                        />
                      </div>

                      <div className="col-span-2">
                        <input
                          type="text"
                          aria-label={`Set ${set.setNumber} reps`}
                          value={set.repsDisplay}
                          onChange={(e) =>
                            updateSetField(exercise.id, set.id, 'repsDisplay', e.target.value)
                          }
                          className={`w-full bg-[#060e20] py-1.5 px-1 rounded text-center font-mono-tech text-[12px] font-bold tabular-nums focus:outline-none focus:ring-1 focus:ring-[#4edea3] ${
                            set.isDropSet
                              ? 'text-[#ffb95f]'
                              : isActive
                              ? 'text-[#4edea3]'
                              : 'text-[#dae2fd]'
                          }`}
                        />
                      </div>

                      <div className="col-span-3 flex items-center justify-end gap-1.5">
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => deleteSetFromExercise(exercise.id, set.id)}
                            aria-label={`Delete set ${set.setNumber}`}
                            title={`Delete set ${set.setNumber}`}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#060e20]/80 hover:bg-[#93000a]/60 text-[#bbcabf] hover:text-[#ffb4ab] flex items-center justify-center transition-all active:scale-90 shrink-0"
                          >
                            <span className="material-symbols-outlined text-[18px]">
                              delete_outline
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleSetComplete(exercise.id, set.id)}
                          aria-label={
                            set.completed
                              ? `Mark set ${set.setNumber} incomplete`
                              : `Complete set ${set.setNumber}`
                          }
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center transition-all active:scale-90 shrink-0 ${
                            set.completed
                              ? 'bg-[#4edea3] text-[#003824]'
                              : 'bg-[#2d3449] hover:bg-[#4edea3] hover:text-[#003824] text-[#dae2fd]'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {set.completed ? 'check' : 'radio_button_unchecked'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add Set Button */}
              <button
                type="button"
                onClick={() => addSetToExercise(exercise.id)}
                className="w-full min-h-[44px] py-2 bg-[#222a3d] hover:bg-[#31394d] text-[#dae2fd] rounded-lg font-mono-tech text-[11px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#4edea3]">add</span>
                <span>Add Set</span>
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
};
