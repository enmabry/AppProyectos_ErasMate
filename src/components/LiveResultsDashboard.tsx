import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  Check,
  Copy,
  MapPin,
  MessageSquareQuote,
  MessageSquareText,
  QrCode,
  Radio,
  Smartphone,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { t } from '../data/i18n';
import type { BetaFeedbackEntry, Lang, LaunchPartyAttendee } from '../types';
import {
  ArchedLogo,
  ErasMateAsterisk,
  EuMiniFlag,
  LangToggle,
  PassportStamp,
} from './BrandElements';

interface LiveResultsDashboardProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  feedback: BetaFeedbackEntry[];
  launchAttendees: LaunchPartyAttendee[];
  isLiveSupabase: boolean;
  onBackToApp: () => void;
}

export function LiveResultsDashboard({
  lang,
  onChangeLang,
  feedback,
  launchAttendees,
  isLiveSupabase,
  onBackToApp,
}: LiveResultsDashboardProps) {
  const strings = t(lang);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const pilotUrl = typeof window !== 'undefined' ? window.location.origin : 'https://erasmate.app';

  const stats = useMemo(() => {
    const totalVotes = feedback.length;
    const avgRating =
      totalVotes > 0
        ? (feedback.reduce((sum, item) => sum + item.rating, 0) / totalVotes).toFixed(1)
        : '5.0';

    const counts: Record<BetaFeedbackEntry['favoriteFeature'], number> = {
      translator: 0,
      events: 0,
      match: 0,
      explore: 0,
    };

    feedback.forEach((entry) => {
      if (counts[entry.favoriteFeature] !== undefined) {
        counts[entry.favoriteFeature] += 1;
      }
    });

    const orderedFeatures = (
      [
        {
          id: 'translator' as const,
          label: strings.survey.featTranslator,
          count: counts.translator,
          barColor: '#002366',
        },
        {
          id: 'events' as const,
          label: strings.survey.featEvents,
          count: counts.events,
          barColor: '#0038A8',
        },
        {
          id: 'match' as const,
          label: strings.survey.featMatch,
          count: counts.match,
          barColor: '#1656D6',
        },
        {
          id: 'explore' as const,
          label: strings.survey.featExplore,
          count: counts.explore,
          barColor: '#93B7DF',
        },
      ]
    ).sort((a, b) => b.count - a.count);

    const topFeature = orderedFeatures[0];
    const maxCount = Math.max(1, ...orderedFeatures.map((f) => f.count));

    return {
      totalVotes,
      avgRating,
      orderedFeatures,
      topFeature,
      maxCount,
    };
  }, [feedback, strings.survey]);

  const comments = feedback.filter((item) => item.comment && item.comment.trim().length > 0);

  const handleCopyUrl = () => {
    void navigator.clipboard?.writeText(pilotUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 1800);
  };

  // =========================================================================
  // CLASSROOM PROJECTOR MODE (no database configured):
  // Clean 16:9 giant scannable QR slide designed to be read from the back row.
  // =========================================================================
  if (!isLiveSupabase) {
    const steps =
      lang === 'es'
        ? [
            {
              num: '01',
              title: 'Escanea el código QR',
              desc: 'Se abre directo en el navegador del móvil, sin descargar nada ni crear cuenta.',
            },
            {
              num: '02',
              title: 'Elige tu perfil en 2 toques',
              desc: 'Entra como Anna (Erasmus), Marco (Local UC) o crea tu tarjeta rápida.',
            },
            {
              num: '03',
              title: 'Prueba los 4 pilares del MVP',
              desc: 'People Match, Chat con Traductor + Frases útiles, Eventos ESN con QR y Mapa.',
            },
          ]
        : [
            {
              num: '01',
              title: 'Scan the QR code',
              desc: 'Opens right in your phone browser — no download, no signup form.',
            },
            {
              num: '02',
              title: 'Jump in with 2 taps',
              desc: 'Enter as Anna (Erasmus), Marco (Local UC), or create your 5-second card.',
            },
            {
              num: '03',
              title: 'Test all 4 MVP features',
              desc: 'People Match, Chat + AI Translator, ESN Events QR Pass & Santander Bay Map.',
            },
          ];

    const pillars = [
      { icon: Users, label: strings.home.cardMatchTitle },
      { icon: MessageSquareText, label: strings.home.cardChatTitle },
      { icon: CalendarHeart, label: strings.home.cardEventsTitle },
      { icon: MapPin, label: strings.home.cardExploreTitle },
    ];

    return (
      <div className="min-h-dvh paper-surface text-[#0A1F44] flex flex-col p-4 sm:p-8">
        <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col justify-between gap-6">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToApp}
              className="editorial-btn-secondary rounded-xl px-3.5 py-2 font-editorial text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {strings.results.backToApp}
            </button>

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDFBF7] border border-[#0038A8] font-editorial text-[11px] font-bold text-[#002366]">
                <EuMiniFlag className="w-5 h-3.5" />
                <span>TEAM 1 · ERASMATE SANTANDER</span>
              </div>
              <LangToggle lang={lang} onToggle={onChangeLang} />
            </div>
          </div>

          {/* Main 2-Column Projector Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center my-auto">
            {/* Left Column: Instructions & Pillars */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 font-editorial text-xs font-bold uppercase tracking-[0.16em] text-[#0038A8]">
                  <ErasMateAsterisk className="w-5 h-5 text-[#0038A8]" spin />
                  <span>
                    {lang === 'es'
                      ? 'DEMO INTERACTIVA EN CLASE · PILOTO MVP'
                      : 'LIVE CLASSROOM DEMO · INTERACTIVE PILOT'}
                  </span>
                </div>
                <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#002366] leading-[1.08] mt-2">
                  {lang === 'es'
                    ? 'Prueba ErasMate en tu móvil ahora'
                    : 'Try ErasMate on your phone now'}
                </h1>
                <p className="text-sm sm:text-base text-[#4A5B78] mt-2.5 leading-relaxed max-w-xl">
                  {lang === 'es'
                    ? 'Apunta con la cámara al código QR para navegar el piloto web diseñado para estudiantes Erasmus y locales en Santander.'
                    : 'Point your phone camera at the QR code to explore our mobile pilot built for Erasmus & local students in Santander.'}
                </p>
              </div>

              {/* 3 Clear Steps */}
              <div className="space-y-3">
                {steps.map((step) => (
                  <div
                    key={step.num}
                    className="editorial-card-soft rounded-2xl p-3.5 flex items-start gap-3.5 bg-[#FDFBF7]"
                  >
                    <span className="shrink-0 w-9 h-9 rounded-xl bg-[#0038A8] text-[#FDFBF7] font-editorial text-sm font-bold flex items-center justify-center border border-[#002366]">
                      {step.num}
                    </span>
                    <div>
                      <h2 className="font-editorial font-bold text-sm sm:text-base text-[#002366]">
                        {step.title}
                      </h2>
                      <p className="text-xs sm:text-[13px] text-[#4A5B78] mt-0.5 leading-snug">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* 4 Core Pillars Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {pillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <span
                      key={pillar.label}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DCE8F6] border border-[#0038A8]/45 font-editorial text-xs font-bold text-[#002366]"
                    >
                      <Icon className="w-3.5 h-3.5 text-[#0038A8]" />
                      {pillar.label}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Right Column: GIANT Scannable QR Card (visible from back of classroom) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-[470px] rounded-[30px] bg-[#93B7DF] border-[2.5px] border-[#0038A8] shadow-[8px_8px_0px_#002366] overflow-hidden">
                {/* Arched Brand Header */}
                <div className="pt-4 pb-2 px-6 text-center relative">
                  <ArchedLogo className="w-64 h-16 mx-auto -mb-1" />
                  <div className="inline-flex items-center gap-1.5 font-editorial text-[11px] font-bold uppercase tracking-[0.14em] text-[#002366]">
                    <Smartphone className="w-3.5 h-3.5 text-[#0038A8]" />
                    <span>{strings.results.scanToJoin}</span>
                  </div>
                </div>

                {/* Crisp White/Cream QR Container */}
                <div className="bg-[#FAF7F0] border-t-[2px] border-[#0038A8] p-6 sm:p-7 flex flex-col items-center text-center">
                  <div className="p-4 sm:p-5 rounded-3xl bg-[#FFFFFF] border-[2.5px] border-[#0038A8] shadow-[5px_5px_0px_#0038A8]">
                    <QRCodeSVG
                      value={pilotUrl}
                      size={296}
                      bgColor="#FFFFFF"
                      fgColor="#002366"
                      level="M"
                      className="w-[240px] h-[240px] sm:w-[296px] sm:h-[296px] block"
                    />
                  </div>

                  {/* Large Readable URL fallback + Copy button */}
                  <div className="mt-5 w-full">
                    <div className="rounded-xl bg-[#DCE8F6]/70 border border-[#0038A8]/40 px-3.5 py-2 font-editorial text-xs sm:text-sm font-bold text-[#002366] break-all mb-3">
                      {pilotUrl}
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="w-full editorial-btn-primary rounded-xl py-2.5 font-editorial text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedUrl ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copiedUrl ? strings.results.copiedUrl : strings.results.copyUrl}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#0038A8]/20 font-editorial text-[11px] text-[#4A5B78]">
            <span>UNEAT · UNIVERSIDAD DE CANTABRIA · ESN SANTANDER</span>
            <PassportStamp text="SANTANDER PILOT · ZERO SIGNUP" />
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LIVE SUPABASE MODE (when Supabase keys are configured in .env):
  // Real-time classroom dashboard + large QR side by side.
  // =========================================================================
  return (
    <div className="min-h-dvh paper-surface text-[#0A1F44] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={onBackToApp}
            className="editorial-btn-secondary rounded-xl px-3.5 py-2 font-editorial text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {strings.results.backToApp}
          </button>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-editorial text-[11px] font-bold bg-emerald-50 border-emerald-700 text-emerald-800">
              <Radio className="w-3.5 h-3.5" />
              {strings.results.syncSupabase}
            </span>
            <LangToggle lang={lang} onToggle={onChangeLang} />
          </div>
        </div>

        {/* Title Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#0038A8] pb-4">
          <div>
            <div className="flex items-center gap-2 font-editorial text-xs font-bold uppercase tracking-[0.16em] text-[#0038A8]">
              <ErasMateAsterisk className="w-5 h-5 text-[#0038A8]" spin />
              <span>{strings.results.eyebrow}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#002366] mt-1">
              {strings.results.title}
            </h1>
            <p className="text-sm text-[#4A5B78] mt-1">{strings.results.subtitle}</p>
          </div>
          <PassportStamp text="WP 4.2 · BETA VALIDATION" tone="red" />
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          <div className="editorial-card rounded-2xl p-4">
            <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8]">
              {strings.results.totalVotes}
            </span>
            <div className="font-editorial text-3xl font-bold text-[#002366] mt-1">
              {stats.totalVotes}
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-4">
            <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8]">
              {strings.results.avgRating}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="font-editorial text-3xl font-bold text-[#002366]">
                {stats.avgRating}
              </span>
              <span className="font-editorial text-sm font-bold text-[#4A5B78]">/ 5.0</span>
              <Star className="w-5 h-5 fill-[#FFCC00] text-[#0038A8] ml-1" />
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-4">
            <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#D32F2F]">
              {strings.results.launchRsvps}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-editorial text-3xl font-bold text-[#002366]">
                {launchAttendees.length}
              </span>
              <Users className="w-5 h-5 text-[#0038A8]" />
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-4 bg-[#DCE8F6]/50">
            <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8] flex items-center gap-1">
              <Trophy className="w-3 h-3 text-[#D32F2F]" />
              {strings.results.topFeature}
            </span>
            <div className="font-editorial text-sm font-bold text-[#002366] mt-2 leading-tight">
              {stats.topFeature.label}
            </div>
          </div>
        </div>

        {/* Main Grid: Bar Chart + Large QR Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
          <div className="lg:col-span-2 editorial-card rounded-2xl p-5">
            <h2 className="font-editorial font-bold text-base text-[#002366] mb-4">
              {strings.results.featureBreakdown}
            </h2>
            <div className="space-y-3.5">
              {stats.orderedFeatures.map((item) => {
                const widthPct =
                  item.count === 0 ? 0 : Math.max(12, Math.round((item.count / stats.maxCount) * 100));
                const sharePct =
                  stats.totalVotes > 0 ? Math.round((item.count / stats.totalVotes) * 100) : 0;
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-editorial font-bold text-[#002366]">{item.label}</span>
                      <span className="font-editorial font-bold text-[#0038A8]">
                        {item.count} ({sharePct}%)
                      </span>
                    </div>
                    <div className="w-full h-7 rounded-lg bg-[#FAF7F0] border border-[#0038A8]/25 overflow-hidden p-0.5">
                      {widthPct > 0 && (
                        <div
                          style={{ width: `${widthPct}%`, backgroundColor: item.barColor }}
                          className="h-full rounded-md transition-all duration-500 flex items-center justify-end pr-2"
                        >
                          <span className="font-editorial text-[10px] font-bold text-[#FDFBF7]">
                            {item.count}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-5 bg-[#93B7DF]/35 flex flex-col items-center justify-between text-center">
            <div className="flex items-center gap-1.5 font-editorial text-xs font-bold uppercase tracking-wider text-[#002366] mb-3">
              <QrCode className="w-4 h-4 text-[#0038A8]" />
              {strings.results.scanToJoin}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFFFF] border-2 border-[#0038A8] shadow-[4px_4px_0px_#002366]">
              <QRCodeSVG
                value={pilotUrl}
                size={210}
                bgColor="#FFFFFF"
                fgColor="#002366"
                level="M"
              />
            </div>

            <div className="mt-3 w-full">
              <p className="font-editorial text-[11px] font-bold text-[#0038A8] truncate px-2 mb-2">
                {pilotUrl}
              </p>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full editorial-btn-primary rounded-xl py-2 font-editorial text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedUrl ? strings.results.copiedUrl : strings.results.copyUrl}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="editorial-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-editorial font-bold text-base text-[#002366]">
                {strings.results.liveAttendeesTitle}
              </h2>
              <span className="inline-flex items-center gap-1.5 font-editorial text-[11px] font-bold text-[#D32F2F]">
                <span className="w-2 h-2 rounded-full bg-[#D32F2F]" />
                {launchAttendees.length} LIVE
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {launchAttendees.map((att) => (
                <div
                  key={att.clientId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#DCE8F6]/70 border border-[#0038A8] font-editorial text-xs font-bold text-[#002366]"
                >
                  <span>{att.name}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#0038A8] text-[#FDFBF7]">
                    {att.university}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="editorial-card rounded-2xl p-5">
            <h2 className="font-editorial font-bold text-base text-[#002366] mb-3 flex items-center gap-1.5">
              <MessageSquareQuote className="w-4 h-4 text-[#0038A8]" />
              {strings.results.recentComments}
            </h2>
            {comments.length === 0 ? (
              <p className="text-xs text-[#4A5B78] italic">{strings.results.noComments}</p>
            ) : (
              <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                {comments.map((entry) => (
                  <div
                    key={entry.clientId}
                    className="rounded-xl bg-[#FAF7F0] border border-[#0038A8]/25 p-3"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-editorial text-xs font-bold text-[#002366]">
                        {entry.userName}{' '}
                        <span className="text-[#4A5B78] font-normal">({entry.university})</span>
                      </span>
                      <span className="font-editorial text-xs font-bold text-[#0038A8]">
                        {'★'.repeat(entry.rating)}
                      </span>
                    </div>
                    <p className="text-xs text-[#0A1F44] leading-snug">“{entry.comment}”</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
