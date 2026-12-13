import React from 'react';
import {
  CalendarHeart,
  CheckCircle2,
  Home,
  MapPin,
  MessageSquareText,
  Sparkles,
  Users,
} from 'lucide-react';
import { t } from '../data/i18n';
import type { Lang, TabId, UserProfile } from '../types';
import { ErasMateAsterisk, LangToggle, StudentAvatar } from './BrandElements';

interface MobileShellProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  user: UserProfile;
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  unreadChats: number;
  hasSubmittedSurvey: boolean;
  onOpenSurvey: () => void;
  onSwitchProfile: () => void;
  isLiveSupabase: boolean;
  children: React.ReactNode;
}

export function MobileShell({
  lang,
  onChangeLang,
  user,
  activeTab,
  onChangeTab,
  unreadChats,
  hasSubmittedSurvey,
  onOpenSurvey,
  onSwitchProfile,
  isLiveSupabase,
  children,
}: MobileShellProps) {
  const strings = t(lang);

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    liveDot?: boolean;
  }> = [
    { id: 'home', label: strings.tabs.home, icon: Home },
    { id: 'match', label: strings.tabs.match, icon: Users },
    { id: 'chat', label: strings.tabs.chat, icon: MessageSquareText, badge: unreadChats },
    { id: 'events', label: strings.tabs.events, icon: CalendarHeart, liveDot: true },
    { id: 'explore', label: strings.tabs.explore, icon: MapPin },
  ];

  return (
    <div className="h-dvh w-full flex items-center justify-center sm:p-4 bg-[#EDE7DA] overflow-hidden">
      <div className="w-full max-w-[430px] h-dvh sm:h-[min(860px,94dvh)] sm:rounded-[30px] sm:border-[2.5px] sm:border-[#002366] sm:shadow-[0_24px_60px_rgba(0,35,102,0.22)] paper-surface flex flex-col overflow-hidden relative">
        {/* Compact Editorial Top Bar */}
        <header className="shrink-0 bg-[#FAF7F0]/95 backdrop-blur-sm border-b-[1.5px] border-[#0038A8]/25 px-3.5 pt-2.5 pb-2 z-20">
          <div className="flex items-center justify-between gap-2">
            {/* Brand + Live status (tap returns to Home) */}
            <button
              type="button"
              onClick={() => onChangeTab('home')}
              className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer group"
            >
              <ErasMateAsterisk className="w-5 h-5 text-[#0038A8] shrink-0 group-hover:rotate-45 transition-transform" />
              <div className="leading-none">
                <span className="font-editorial font-bold text-[15px] tracking-[0.08em] text-[#0038A8] block">
                  ERASMATE
                </span>
                <span className="inline-flex items-center gap-1 font-editorial text-[9px] font-bold tracking-wider text-[#4A5B78]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isLiveSupabase ? 'bg-emerald-500' : 'bg-[#0038A8]'
                    }`}
                  />
                  {isLiveSupabase ? strings.liveConnected : strings.localDemoMode} · SDR
                </span>
              </div>
            </button>

            {/* Right controls: Lang + User Profile Switcher */}
            <div className="flex items-center gap-1.5 shrink-0">
              <LangToggle lang={lang} onToggle={onChangeLang} />
              <button
                type="button"
                onClick={onSwitchProfile}
                title={strings.switchProfile}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0038A8]/40 bg-[#FDFBF7] pl-1 pr-2 py-0.5 hover:border-[#0038A8] transition-colors cursor-pointer"
              >
                <StudentAvatar
                  avatar={user.avatar}
                  name={user.name}
                  badgeColor={user.accentColor}
                  size="xs"
                />
                <span className="font-editorial text-[11px] font-bold text-[#002366] max-w-[66px] truncate">
                  {user.name}
                </span>
              </button>
            </div>
          </div>

          {/* Slim Beta Feedback Banner Bar (only shown when live Supabase DB is active) */}
          {isLiveSupabase && (
            <div className="mt-2 flex items-center justify-between gap-2 bg-[#DCE8F6]/75 border border-[#0038A8]/30 rounded-xl px-2.5 py-1">
              <span className="font-editorial text-[10px] font-bold text-[#002366] truncate">
                {user.university} · {user.role === 'erasmus' ? 'Erasmus' : 'Local'} {user.flag}
              </span>
              <button
                type="button"
                onClick={onOpenSurvey}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-editorial text-[10px] font-bold transition-all cursor-pointer shrink-0 ${
                  hasSubmittedSurvey
                    ? 'bg-emerald-700 text-[#FDFBF7]'
                    : 'bg-[#D32F2F] text-[#FDFBF7] hover:bg-[#B71C1C]'
                }`}
              >
                {hasSubmittedSurvey ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    {strings.evaluatedDone}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    {strings.evaluatePilot}
                  </>
                )}
              </button>
            </div>
          )}
        </header>

        {/* Scrollable Active Tab Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative">{children}</main>

        {/* Native-Style Fixed Bottom Tab Bar */}
        <nav
          aria-label="Primary navigation"
          className="shrink-0 bg-[#FDFBF7] border-t-[2px] border-[#0038A8] px-1.5 pt-1.5 pb-[max(0.55rem,env(safe-area-inset-bottom))] z-20"
        >
          <div className="grid grid-cols-5 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#0038A8] text-[#FDFBF7] shadow-[2px_2px_0px_#002366]'
                      : 'text-[#0038A8] hover:bg-[#DCE8F6]/60'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-[18px] h-[18px]" />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#D32F2F] text-[#FDFBF7] font-editorial text-[9px] font-bold flex items-center justify-center border border-[#FDFBF7]">
                        {item.badge}
                      </span>
                    ) : null}
                    {item.liveDot && !isActive && (
                      <span className="absolute -top-0.5 -right-1.5 flex h-2 w-2">
                        <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#D32F2F]" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D32F2F]" />
                      </span>
                    )}
                  </div>
                  <span className="font-editorial text-[9.5px] font-bold tracking-wide uppercase leading-none">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
