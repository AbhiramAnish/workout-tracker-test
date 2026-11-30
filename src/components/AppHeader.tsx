import React from 'react';
import { useIronPulse } from '../context/IronPulseContext';
import type { NavTab } from '../types/ironpulse';
import { ResilientImage } from './ResilientImage';

const TAB_LABELS: Record<NavTab, string> = {
  'today-log': 'Today Log',
  'ppl-schedule': 'PPL Schedule',
  'weekly-history': 'Weekly History',
  'macros-fuel': 'Macros & Fuel',
  config: 'Athlete Config',
};

const DESKTOP_NAV_ITEMS: Array<{ id: NavTab; label: string }> = [
  { id: 'today-log', label: 'Log' },
  { id: 'ppl-schedule', label: 'Schedule' },
  { id: 'weekly-history', label: 'History' },
  { id: 'macros-fuel', label: 'Fuel' },
  { id: 'config', label: 'Config' },
];

export const AppHeader: React.FC = () => {
  const { activeTab, setActiveTab, config } = useIronPulse();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pt-safe bg-[#060e20]/90 backdrop-blur-xl shadow-[0_1px_12px_rgba(0,0,0,0.45)] border-b border-[#222a3d]/70">
      <div className="max-w-7xl mx-auto h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('today-log')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4edea3] rounded-lg py-1"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="8" fill="#131b2e" />
            <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" stroke="#4edea3" strokeOpacity="0.35" />
            <path
              d="M6 16H10.5L13 10.5L16.5 22L19.5 13.5L21.5 16H26"
              stroke="#4edea3"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="flex flex-col">
            <span className="font-display text-[22px] lg:text-[24px] font-bold tracking-wider uppercase text-[#dae2fd] leading-none">
              IronPulse
            </span>
            <span className="lg:hidden font-mono-tech text-[10px] text-[#4edea3] uppercase tracking-widest mt-0.5">
              {TAB_LABELS[activeTab]}
            </span>
          </div>
        </button>

        {/* Zone 2 (Desktop): Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4edea3] rounded px-1 ${
                  isActive
                    ? 'text-[#4edea3] font-semibold'
                    : 'text-[#bbcabf] hover:text-[#dae2fd]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-1 right-1 h-0.5 bg-[#4edea3] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action & Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('weekly-history')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#222a3d] hover:bg-[#31394d] text-[#dae2fd] transition-colors min-h-[40px] lg:min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4edea3]"
          >
            <span className="material-symbols-outlined text-[16px] text-[#4edea3]">calendar_today</span>
            <span className="font-mono-tech text-[12px] text-[#dae2fd] tracking-tight">
              Thu, Oct 24
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('config')}
            aria-label={`Open settings for ${config.athleteName}`}
            className="relative p-0.5 rounded-full ring-1 ring-[#3c4a42] hover:ring-[#4edea3] transition-all flex items-center justify-center min-w-[40px] min-h-[40px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4edea3]"
          >
            <ResilientImage
              src="/src/assets/images/athlete_profile_avatar_1796054483547.jpg"
              alt={config.athleteName}
              className="w-8 h-8 rounded-full object-cover"
              fallbackIcon="person"
            />
          </button>
        </div>
      </div>
    </header>
  );
};
