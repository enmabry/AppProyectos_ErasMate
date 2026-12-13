import { useMemo } from 'react';
import {
  ArrowRight,
  CalendarHeart,
  MapPin,
  MessageSquareText,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import type { EsnEvent, Lang, StudentMatch, TabId, UserProfile } from '../types';
import {
  ErasMateAsterisk,
  EuMiniFlag,
  StudentAvatar,
} from './BrandElements';

interface HomeViewProps {
  lang: Lang;
  user: UserProfile;
  unreadChats: number;
  launchGoingCount: number;
  hasSubmittedSurvey: boolean;
  isLiveSupabase: boolean;
  onNavigateTab: (tab: TabId) => void;
  onConnectStudent: (student: StudentMatch) => void;
  onOpenSurvey: () => void;
}

const STUDENTS = mockData.students as StudentMatch[];
const LAUNCH_EVENT = (mockData.events as EsnEvent[])[0];

export function HomeView({
  lang,
  user,
  unreadChats,
  launchGoingCount,
  hasSubmittedSurvey,
  isLiveSupabase,
  onNavigateTab,
  onConnectStudent,
  onOpenSurvey,
}: HomeViewProps) {
  const strings = t(lang);

  // Pick top match for the logged-in user
  const topMatch = useMemo(() => {
    const candidates = STUDENTS.filter((s) => {
      if (user.archetype === 'anna' && s.id === 'anna') return false;
      if (user.archetype === 'marco' && s.id === 'marco') return false;
      return true;
    }).map((student) => {
      const shared = student.interests.filter((id) => user.interests.includes(id));
      const crossBonus = user.role !== student.role ? 8 : 2;
      const uniBonus = user.university === student.university ? 4 : 2;
      const score = Math.min(99, Math.max(66, 62 + shared.length * 11 + crossBonus + uniBonus));
      return { student, score, sharedCount: shared.length };
    });
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0];
  }, [user]);

  const featureCards: Array<{
    id: TabId;
    title: string;
    desc: string;
    badge: string;
    badgeTone: 'cobalt' | 'red' | 'navy';
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'match',
      title: strings.home.cardMatchTitle,
      desc: strings.home.cardMatchDesc,
      badge: topMatch ? `${topMatch.score}% TOP` : 'TOP',
      badgeTone: 'cobalt',
      icon: Users,
    },
    {
      id: 'chat',
      title: strings.home.cardChatTitle,
      desc: strings.home.cardChatDesc,
      badge:
        unreadChats > 0
          ? lang === 'es'
            ? `${unreadChats} NUEVOS`
            : `${unreadChats} NEW`
          : 'AI ES⇄EN',
      badgeTone: unreadChats > 0 ? 'red' : 'cobalt',
      icon: MessageSquareText,
    },
    {
      id: 'events',
      title: strings.home.cardEventsTitle,
      desc: strings.home.cardEventsDesc,
      badge: lang === 'es' ? `${launchGoingCount} VAN` : `${launchGoingCount} GOING`,
      badgeTone: 'red',
      icon: CalendarHeart,
    },
    {
      id: 'explore',
      title: strings.home.cardExploreTitle,
      desc: strings.home.cardExploreDesc,
      badge: lang === 'es' ? '4 DTOS' : '4 DEALS',
      badgeTone: 'navy',
      icon: MapPin,
    },
  ];

  return (
    <div className="px-4 py-4 pb-6 space-y-4 animate-pop-in">
      {/* Editorial Passport Welcome Card */}
      <section className="rounded-2xl overflow-hidden border-[2px] border-[#0038A8] shadow-[4px_4px_0px_#0038A8] bg-[#FDFBF7]">
        <div className="bg-[#93B7DF] px-4 py-3 border-b-[1.5px] border-[#0038A8] flex items-center justify-between gap-2 relative overflow-hidden">
          <div className="flex items-center gap-3 min-w-0 z-10">
            <StudentAvatar
              avatar={user.avatar}
              name={user.name}
              badgeColor={user.accentColor}
              flag={user.flag}
              size="md"
            />
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 font-editorial text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#002366]">
                <EuMiniFlag className="w-4 h-3" />
                <span>{strings.home.eyebrow}</span>
              </div>
              <h1 className="font-editorial font-bold text-xl text-[#002366] leading-tight truncate mt-0.5">
                {strings.home.greeting(user.name)}
              </h1>
            </div>
          </div>
          <ErasMateAsterisk className="w-10 h-10 text-[#0038A8]/25 shrink-0" spin />
        </div>

        <div className="px-4 py-3">
          <p className="text-xs text-[#0A1F44] leading-relaxed">
            {user.role === 'erasmus'
              ? strings.home.sublineErasmus
              : strings.home.sublineLocal}
          </p>
        </div>
      </section>

      {/* 2x2 Quick Guide to the 4 Core Pillars */}
      <section>
        <div className="flex items-center gap-1.5 font-editorial text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0038A8] mb-2.5">
          <ErasMateAsterisk className="w-3 h-3 text-[#0038A8]" />
          <span>{strings.home.quickAccessTitle}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {featureCards.map((card) => {
            const Icon = card.icon;
            const badgeStyle =
              card.badgeTone === 'red'
                ? 'bg-[#D32F2F] text-[#FDFBF7]'
                : card.badgeTone === 'navy'
                  ? 'bg-[#002366] text-[#FDFBF7]'
                  : 'bg-[#DCE8F6] text-[#0038A8] border border-[#0038A8]/30';

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTab(card.id)}
                className="editorial-card rounded-2xl p-3 text-left flex flex-col justify-between hover:bg-[#F5F9FF] transition-all cursor-pointer group"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className="w-9 h-9 rounded-xl bg-[#0038A8] text-[#FDFBF7] flex items-center justify-center border border-[#002366]">
                      <Icon className="w-[18px] h-[18px]" />
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-full font-editorial text-[9px] font-bold tracking-wider ${badgeStyle}`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  <h2 className="font-editorial font-bold text-[13.5px] text-[#002366] leading-tight">
                    {card.title}
                  </h2>
                  <p className="text-[11px] text-[#4A5B78] leading-snug mt-1">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-2.5 pt-2 border-t border-dashed border-[#0038A8]/20 flex items-center justify-end text-[#0038A8] font-editorial text-[10px] font-bold">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Highlight: Launch Party Event */}
      <section className="rounded-2xl bg-[#0038A8] text-[#FDFBF7] border-[1.5px] border-[#002366] shadow-[3px_3px_0px_#002366] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 font-editorial text-[10px] font-bold uppercase tracking-wider text-[#93B7DF]">
            <span className="relative flex h-2 w-2">
              <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#FF5252]" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF5252]" />
            </span>
            {strings.home.todayHighlight}
          </span>
          <span className="font-editorial text-[10px] font-bold bg-[#FDFBF7] text-[#002366] px-2 py-0.5 rounded-full">
            {LAUNCH_EVENT.time} · UNEAT
          </span>
        </div>

        <h3 className="font-editorial font-bold text-base leading-snug">
          {LAUNCH_EVENT.title[lang]}
        </h3>
        <p className="text-[11.5px] text-[#DCE8F6] mt-1 leading-snug">
          {LAUNCH_EVENT.esnCardPerk[lang]}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-editorial text-[11px] font-bold text-[#93B7DF] inline-flex items-center gap-1">
            <Ticket className="w-3.5 h-3.5" />
            {strings.events.attendingCount(launchGoingCount)}
          </span>
          <button
            type="button"
            onClick={() => onNavigateTab('events')}
            className="px-3 py-1.5 rounded-xl bg-[#FDFBF7] text-[#002366] font-editorial text-[11px] font-bold inline-flex items-center gap-1 hover:bg-[#DCE8F6] transition-colors cursor-pointer"
          >
            {strings.home.viewEvent}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Top Match Preview Card */}
      {topMatch && (
        <section className="editorial-card-soft rounded-2xl p-3.5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8]">
              {strings.home.topMatchTitle}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('match')}
              className="font-editorial text-[10.5px] font-bold text-[#0038A8] hover:underline cursor-pointer"
            >
              {strings.home.seeAllMatches} →
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <StudentAvatar
                avatar={topMatch.student.avatar}
                name={topMatch.student.name}
                initials={topMatch.student.initials}
                badgeColor={topMatch.student.badgeColor}
                flag={topMatch.student.flag}
                size="sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-editorial font-bold text-sm text-[#002366]">
                    {topMatch.student.name}, {topMatch.student.age}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#DCE8F6] font-editorial text-[9.5px] font-bold text-[#0038A8]">
                    {topMatch.score}%
                  </span>
                </div>
                <p className="text-[11px] text-[#4A5B78] truncate">
                  {topMatch.student.university} · {topMatch.student.major[lang]}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onConnectStudent(topMatch.student)}
              className="shrink-0 editorial-btn-primary rounded-xl px-3 py-1.5 font-editorial text-[11px] font-bold cursor-pointer"
            >
              {strings.home.connectNow}
            </button>
          </div>
        </section>
      )}

      {/* Friendly Beta Feedback Footer Card (shown when Supabase DB is active) */}
      {isLiveSupabase && !hasSubmittedSurvey && (
        <section className="rounded-2xl border-[1.5px] border-dashed border-[#D32F2F]/60 bg-[#D32F2F]/5 p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-editorial text-xs font-bold text-[#002366]">
              {strings.home.ratePromptTitle}
            </p>
            <p className="text-[11px] text-[#4A5B78] leading-snug">
              {strings.home.ratePromptDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSurvey}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-[#D32F2F] text-[#FDFBF7] font-editorial text-[11px] font-bold inline-flex items-center gap-1 hover:bg-[#B71C1C] cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            {strings.home.ratePromptBtn}
          </button>
        </section>
      )}
    </div>
  );
}
