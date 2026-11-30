import React from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import type { NavTab } from '../types/ironpulse';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: string }> = [
  { id: 'today-log', label: 'Log', icon: 'fitness_center' },
  { id: 'ppl-schedule', label: 'Schedule', icon: 'edit_calendar' },
  { id: 'weekly-history', label: 'History', icon: 'calendar_month' },
  { id: 'macros-fuel', label: 'Fuel', icon: 'nutrition' },
  { id: 'config', label: 'Config', icon: 'tune' },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useIronPulse();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 pb-safe bg-[#060e20]/90 backdrop-blur-xl shadow-[0_-1px_12px_rgba(0,0,0,0.5)] border-t border-[#222a3d]/70"
    >
      <div className="grid grid-cols-5 items-center h-16 px-2 max-w-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] w-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4edea3] rounded-lg ${
                isActive ? 'text-[#4edea3]' : 'text-[#bbcabf] hover:text-[#dae2fd]'
              }`}
            >
              <span
                className="material-symbols-outlined text-[22px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              >
                {item.icon}
              </span>
              <span className="font-mono-tech text-[10px] uppercase tracking-wider whitespace-nowrap">
                {item.label}
              </span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#4edea3]"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
