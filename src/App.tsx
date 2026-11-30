import React from 'react';
import { IronPulseProvider, useIronPulse } from './context/IronPulseContext';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { TodayLogView } from './components/TodayLogView';
import { FuelQuickLoggerView } from './components/FuelQuickLoggerView';
import { SchedulePlannerView } from './components/SchedulePlannerView';
import { WeeklyHistoryView } from './components/WeeklyHistoryView';
import { ConfigView } from './components/ConfigView';

const IronPulseShell: React.FC = () => {
  const { activeTab, toastMessage } = useIronPulse();

  return (
    <div className="min-h-screen bg-[#0b1326] text-[#dae2fd] flex flex-col">
      <AppHeader />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 pt-20 lg:pt-24 pb-24 lg:pb-12">
        {activeTab === 'today-log' && <TodayLogView />}
        {activeTab === 'ppl-schedule' && <SchedulePlannerView />}
        {activeTab === 'weekly-history' && <WeeklyHistoryView />}
        {activeTab === 'macros-fuel' && <FuelQuickLoggerView />}
        {activeTab === 'config' && <ConfigView />}
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 mx-auto max-w-sm z-50 px-4 py-3 rounded-xl bg-[#2d3449] text-[#4edea3] border border-[#4edea3]/30 shadow-2xl flex items-center justify-center gap-2 text-center"
        >
          <span
            className="material-symbols-outlined text-[20px] shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            check_circle
          </span>
          <span className="font-mono-tech text-[12px] font-bold tracking-wide uppercase">
            {toastMessage}
          </span>
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <IronPulseProvider>
      <IronPulseShell />
    </IronPulseProvider>
  );
}
