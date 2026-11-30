import React, { useMemo, useState } from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import type { HistoryDayRecord } from '../types/ironpulse';

interface CalendarSlot {
  day: number;
  splitLabel: string;
  splitAccent: 'primary' | 'tertiary' | 'neutral' | 'secondary';
  isFuture?: boolean;
  isToday?: boolean;
}

const OCT_SLOTS: CalendarSlot[] = [
  { day: 14, splitLabel: 'PUSH', splitAccent: 'primary' },
  { day: 15, splitLabel: 'PULL', splitAccent: 'tertiary' },
  { day: 16, splitLabel: 'LEGS', splitAccent: 'neutral' },
  { day: 17, splitLabel: 'REST', splitAccent: 'secondary' },
  { day: 18, splitLabel: 'PUSH', splitAccent: 'primary' },
  { day: 19, splitLabel: 'PULL', splitAccent: 'tertiary' },
  { day: 20, splitLabel: 'REST', splitAccent: 'secondary' },
  { day: 21, splitLabel: 'PUSH', splitAccent: 'primary' },
  { day: 22, splitLabel: 'PULL', splitAccent: 'tertiary' },
  { day: 23, splitLabel: 'LEGS', splitAccent: 'neutral' },
  { day: 24, splitLabel: 'TODAY', splitAccent: 'primary', isToday: true },
  { day: 25, splitLabel: 'PULL', splitAccent: 'tertiary', isFuture: true },
  { day: 26, splitLabel: 'LEGS', splitAccent: 'neutral', isFuture: true },
  { day: 27, splitLabel: 'REST', splitAccent: 'secondary', isFuture: true },
];

export const WeeklyHistoryView: React.FC = () => {
  const { historyRecords, proteinStats, fuel, config, exercises, todayFinished, setActiveTab } =
    useIronPulse();

  const [selectedDay, setSelectedDay] = useState<number>(22);
  const [monthMode, setMonthMode] = useState<'oct-2024' | 'sep-2024'>('oct-2024');

  // Build live Today record if not yet explicitly finished so tapping Day 24 always shows live Today telemetry
  const liveTodayRecord: HistoryDayRecord = useMemo(() => {
    if (historyRecords[24]) return historyRecords[24];
    const completedSets = exercises.reduce(
      (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
      0
    );
    return {
      day: 24,
      monthKey: 'oct-2024',
      dayShort: 'THU',
      split: 'PUSH',
      title: 'THU, OCT 24 — PUSH A',
      badge: todayFinished ? 'COMPLETED' : 'IN PROGRESS',
      durationMin: 42,
      totalSets: completedSets || 10,
      exercises: exercises.map((ex) => ({
        name: ex.name,
        summary: `${ex.sets.length}×${ex.sets[0]?.repsDisplay ?? '10'} @ ${
          ex.sets[0]?.weightDisplay ?? '80'
        }${config.weightUnit}`,
      })),
      totalProtein: proteinStats.totalProtein,
      targetProtein: config.targetProteinGrams,
      eggsCount: fuel.wholeEggs,
      meatGrams: proteinStats.totalMeatGrams,
      fuelItems: [
        { label: `${fuel.wholeEggs} Whole + ${fuel.eggWhites} Whites`, icon: 'egg', accent: 'secondary' },
        ...(fuel.chickenGrams > 0
          ? [{ label: `${fuel.chickenGrams}g Chicken Breast`, icon: 'restaurant', accent: 'primary' as const }]
          : []),
        ...(fuel.beefGrams > 0
          ? [{ label: `${fuel.beefGrams}g Beef 90/10`, icon: 'skillet', accent: 'secondary' as const }]
          : []),
      ],
    };
  }, [historyRecords, exercises, config, proteinStats, fuel, todayFinished]);

  const activeRecord: HistoryDayRecord =
    selectedDay === 24
      ? liveTodayRecord
      : historyRecords[selectedDay] ?? {
          day: selectedDay,
          monthKey: 'oct-2024',
          dayShort: selectedDay === 25 ? 'FRI' : selectedDay === 26 ? 'SAT' : 'SUN',
          split: selectedDay === 27 ? 'REST' : selectedDay === 25 ? 'PULL' : 'LEGS',
          title:
            selectedDay === 25
              ? 'FRI, OCT 25 — PULL B (SCHEDULED)'
              : selectedDay === 26
              ? 'SAT, OCT 26 — LEGS B (SCHEDULED)'
              : 'SUN, OCT 27 — REST DAY (SCHEDULED)',
          badge: 'SCHEDULED',
          durationMin: selectedDay === 27 ? 30 : 52,
          totalSets: selectedDay === 27 ? 0 : 14,
          exercises:
            selectedDay === 27
              ? [
                  { name: 'Active Mobility Flow', summary: '20 min' },
                  { name: 'Zone 2 Walk', summary: '30 min' },
                ]
              : [
                  { name: 'Planned Primary Compound', summary: '4×8 Target' },
                  { name: 'Planned Accessory Block', summary: '3×12 Target' },
                ],
          totalProtein: 0,
          targetProtein: config.targetProteinGrams,
          eggsCount: 0,
          meatGrams: 0,
          fuelItems: [{ label: 'Upcoming Scheduled Day', icon: 'schedule', accent: 'primary' }],
        };

  // Compute live weekly KPIs for Oct 18-24 active rolling 7 days
  const weeklyStats = useMemo(() => {
    const days = [18, 19, 20, 21, 22, 23, 24].map((d) =>
      d === 24 ? liveTodayRecord : historyRecords[d]
    );
    const workoutsDone = days.filter((r) => r && r.split !== 'REST').length;
    const avgPro = Math.round(
      days.reduce((sum, r) => sum + (r?.totalProtein ?? 0), 0) / Math.max(1, days.length)
    );
    const totalEggs = days.reduce((sum, r) => sum + (r?.eggsCount ?? 0), 0);
    const totalMeatKg = (
      days.reduce((sum, r) => sum + (r?.meatGrams ?? 0), 0) / 1000
    ).toFixed(1);
    return { workoutsDone, avgPro, totalEggs, totalMeatKg };
  }, [historyRecords, liveTodayRecord]);

  const targetHitPct = Math.round(
    (activeRecord.totalProtein / Math.max(1, activeRecord.targetProtein)) * 100
  );

  return (
    <div className="w-full flex flex-col gap-5">
      {/* 1. Page Header */}
      <section className="flex items-end justify-between gap-3">
        <div className="flex flex-col min-w-0">
          <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-widest">
            Training &amp; Fuel Archive
          </span>
          <h1 className="font-display text-[32px] lg:text-[38px] font-bold text-[#dae2fd] uppercase tracking-tight leading-none mt-1">
            Weekly History &amp; Calendar
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setMonthMode((m) => (m === 'oct-2024' ? 'sep-2024' : 'oct-2024'))}
          className="shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#222a3d] hover:bg-[#31394d] text-[#dae2fd] shadow-sm transition-transform active:scale-95 min-h-[44px] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px] text-[#4edea3]">
            calendar_view_month
          </span>
          <span className="font-mono-tech text-[12px] text-[#dae2fd] uppercase">
            {monthMode === 'oct-2024' ? 'Oct 2024' : 'Sep 2024'}
          </span>
          <span className="material-symbols-outlined text-[14px] text-[#bbcabf]">swap_horiz</span>
        </button>
      </section>

      {/* Responsive 2-Column Desktop Grid */}
      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        {/* Left Column: Calendar Grid, KPIs, Earlier This Week */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* 2. Interactive Calendar Grid (MON - SUN) */}
          <section className="flex flex-col gap-3 bg-[#171f33] rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span
                  className="material-symbols-outlined text-[16px] text-[#4edea3]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  bolt
                </span>
                <span className="font-mono-tech text-[12px] text-[#dae2fd] uppercase">
                  {monthMode === 'oct-2024'
                    ? 'Oct 14 – Oct 27 · Cycle 04'
                    : 'Sep 16 – Sep 29 · Cycle 03'}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono-tech text-[10px] text-[#bbcabf]">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#4edea3]" /> ≥{config.targetProteinGrams}g
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#ffb95f]" /> &lt;{config.targetProteinGrams}g
                </span>
              </div>
            </div>

            {/* Day Headers */}
            <div className="grid grid-cols-7 gap-1.5 text-center pt-1">
              {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
                <span
                  key={d}
                  className="font-mono-tech text-[10px] text-[#bbcabf] uppercase"
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1.5">
              {OCT_SLOTS.map((slot) => {
                const isSelected = selectedDay === slot.day;
                const rec = slot.day === 24 ? liveTodayRecord : historyRecords[slot.day];
                const hitProtein = rec ? rec.totalProtein >= rec.targetProtein : false;

                return (
                  <button
                    key={slot.day}
                    type="button"
                    onClick={() => setSelectedDay(slot.day)}
                    className={`flex flex-col items-center justify-between py-2 px-1 rounded-lg transition-all active:scale-95 min-h-[64px] ${
                      isSelected
                        ? 'bg-[#4edea3]/15 ring-1 ring-[#4edea3] shadow-[0_0_12px_rgba(78,222,163,0.22)]'
                        : slot.isFuture
                        ? 'bg-[#060e20]/60 opacity-65 hover:opacity-90'
                        : slot.isToday
                        ? 'bg-[#222a3d] hover:bg-[#31394d]'
                        : 'bg-[#131b2e] hover:bg-[#222a3d]'
                    }`}
                  >
                    <span
                      className={`font-mono-tech text-[12px] tabular-nums ${
                        isSelected
                          ? 'text-[#4edea3] font-bold'
                          : slot.isToday
                          ? 'text-[#dae2fd] font-bold'
                          : 'text-[#bbcabf]'
                      }`}
                    >
                      {slot.day}
                    </span>

                    <span
                      className={`font-mono-tech text-[9px] px-1 py-0.5 rounded uppercase font-semibold ${
                        slot.isToday
                          ? 'bg-[#4edea3] text-[#003824]'
                          : slot.splitAccent === 'primary'
                          ? 'bg-[#4edea3]/15 text-[#4edea3]'
                          : slot.splitAccent === 'tertiary'
                          ? 'bg-[#4ae176]/15 text-[#4ae176]'
                          : slot.splitAccent === 'secondary'
                          ? 'bg-[#ffb95f]/15 text-[#ffb95f]'
                          : 'bg-[#2d3449] text-[#bbcabf]'
                      }`}
                    >
                      {slot.splitLabel}
                    </span>

                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        slot.isFuture
                          ? 'bg-[#2d3449]'
                          : hitProtein
                          ? 'bg-[#4edea3]'
                          : 'bg-[#ffb95f]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Weekly Summary KPIs */}
          <section className="grid grid-cols-3 gap-3">
            <div className="flex flex-col justify-between bg-[#171f33] rounded-xl p-3.5 shadow-sm min-w-0">
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase truncate">
                Workouts
              </span>
              <div className="flex items-baseline gap-1 mt-1 tabular-nums">
                <span className="font-display text-[28px] font-bold text-[#dae2fd] leading-none">
                  {weeklyStats.workoutsDone}
                </span>
                <span className="font-mono-tech text-[12px] text-[#bbcabf]">/ 6</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#060e20] overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-[#4edea3]"
                  style={{ width: `${Math.min(100, Math.round((weeklyStats.workoutsDone / 6) * 100))}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col justify-between bg-[#171f33] rounded-xl p-3.5 shadow-sm min-w-0">
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase truncate">
                Avg Protein
              </span>
              <div className="flex items-baseline gap-1 mt-1 tabular-nums">
                <span className="font-display text-[28px] font-bold text-[#ffb95f] leading-none">
                  {weeklyStats.avgPro}g
                </span>
              </div>
              <span className="font-mono-tech text-[10px] text-[#bbcabf] mt-2 truncate tabular-nums">
                Target {config.targetProteinGrams}g
              </span>
            </div>

            <div className="flex flex-col justify-between bg-[#171f33] rounded-xl p-3.5 shadow-sm min-w-0">
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase truncate">
                Eggs &amp; Meat
              </span>
              <div className="flex flex-col mt-1 tabular-nums">
                <span className="font-display text-[24px] font-bold text-[#4edea3] leading-none">
                  {weeklyStats.totalEggs} Eggs
                </span>
                <span className="font-mono-tech text-[10px] text-[#bbcabf] mt-1 truncate">
                  {weeklyStats.totalMeatKg}kg Meat
                </span>
              </div>
            </div>
          </section>

          {/* 5. Earlier This Week Feed */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[12px] text-[#bbcabf] uppercase">
                Earlier This Week
              </span>
              <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase">
                Oct 20 – 23
              </span>
            </div>

            {[23, 21, 20].map((dayNum) => {
              const item = historyRecords[dayNum];
              if (!item) return null;
              const isRest = item.split === 'REST';
              const isSelected = selectedDay === dayNum;
              return (
                <button
                  key={dayNum}
                  type="button"
                  onClick={() => setSelectedDay(dayNum)}
                  className={`flex items-center justify-between gap-3 w-full text-left rounded-xl p-3.5 shadow-sm transition-all active:scale-[0.99] min-h-[64px] ${
                    isSelected
                      ? 'bg-[#222a3d] ring-1 ring-[#4edea3]/50'
                      : 'bg-[#171f33] hover:bg-[#222a3d]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        isRest ? 'bg-[#ffb95f]/15' : 'bg-[#4edea3]/15'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          isRest ? 'text-[#ffb95f]' : 'text-[#4edea3]'
                        }`}
                      >
                        {isRest ? 'self_improvement' : 'fitness_center'}
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-display text-[20px] font-bold text-[#dae2fd] uppercase leading-tight truncate">
                        {item.title}
                      </span>
                      <span className="text-[12px] text-[#bbcabf] truncate tabular-nums">
                        {isRest ? 'Active Mobility' : `${item.exercises.length} exercises`} ·{' '}
                        {item.eggsCount} Eggs · {item.meatGrams}g Meat · {item.totalProtein}g Pro
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[20px] text-[#bbcabf] shrink-0">
                    chevron_right
                  </span>
                </button>
              );
            })}
          </section>
        </div>

        {/* Right Column: Selected Day Detail Card */}
        <section className="flex flex-col gap-4 bg-[#171f33] rounded-xl p-5 shadow-lg lg:col-span-6 lg:sticky lg:top-20">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col min-w-0">
              <span className="font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-widest">
                Selected Session
              </span>
              <h2 className="font-display text-[26px] font-bold text-[#dae2fd] uppercase tracking-wide leading-tight mt-0.5">
                {activeRecord.title}
              </h2>
            </div>

            <span
              className={`shrink-0 font-mono-tech text-[10px] uppercase font-bold ${
                activeRecord.badge === 'RECOVERY'
                  ? 'text-[#ffb95f]'
                  : activeRecord.badge === 'SCHEDULED'
                  ? 'text-[#bbcabf]'
                  : 'text-[#4edea3]'
              }`}
            >
              {activeRecord.badge}
            </span>
          </div>

          {/* Workout Summary */}
          <div className="flex flex-col gap-2.5 bg-[#131b2e] rounded-lg p-4">
            <div className="flex items-center justify-between mb-0.5">
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase">
                Workout Summary
              </span>
              <span className="font-mono-tech text-[11px] text-[#4edea3] tabular-nums">
                {activeRecord.durationMin} min · {activeRecord.totalSets} sets
              </span>
            </div>

            <ul className="flex flex-col gap-2.5">
              {activeRecord.exercises.map((ex, i) => (
                <li
                  key={`${ex.name}-${i}`}
                  className="flex items-center justify-between gap-2 text-[#dae2fd]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4edea3] shrink-0" />
                    <span className="text-[13px] truncate">{ex.name}</span>
                  </div>
                  <span className="font-mono-tech text-[12px] text-[#bbcabf] shrink-0 tabular-nums">
                    {ex.summary}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Egg & Meat Intake */}
          <div className="flex flex-col gap-3 bg-[#131b2e] rounded-lg p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-mono-tech text-[10px] text-[#bbcabf] uppercase">
                Egg &amp; Meat Intake
              </span>
              <span className="font-mono-tech text-[12px] text-[#ffb95f] tabular-nums font-semibold">
                {activeRecord.totalProtein}g Protein · {targetHitPct}% Target
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {activeRecord.fuelItems.map((fuelItem, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#222a3d] text-[#dae2fd] text-[13px]"
                >
                  <span
                    className={`material-symbols-outlined text-[15px] ${
                      fuelItem.accent === 'secondary' ? 'text-[#ffb95f]' : 'text-[#4edea3]'
                    }`}
                  >
                    {fuelItem.icon}
                  </span>
                  <span>{fuelItem.label}</span>
                </div>
              ))}
            </div>
          </div>

          {selectedDay === 24 && (
            <button
              type="button"
              onClick={() => setActiveTab('today-log')}
              className="w-full min-h-[44px] rounded-lg bg-[#222a3d] hover:bg-[#31394d] text-[#4edea3] font-mono-tech text-[12px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">fitness_center</span>
              <span>Open Live Today Log</span>
            </button>
          )}
        </section>
      </div>
    </div>
  );
};
