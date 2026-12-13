import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  Sparkles,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import { getOrCreateClientId } from '../lib/realtime';
import type { EsnEvent, Lang, LaunchPartyAttendee, UserProfile } from '../types';
import {
  ArchedLogo,
  ErasMateAsterisk,
  PassportStamp,
  SectionHeader,
} from './BrandElements';

interface EventsViewProps {
  lang: Lang;
  user: UserProfile;
  joinedEventIds: string[];
  launchAttendees: LaunchPartyAttendee[];
  isUserInLaunchParty: boolean;
  onToggleEventRsvp: (event: EsnEvent) => Promise<void>;
}

const EVENTS = mockData.events as EsnEvent[];

export function EventsView({
  lang,
  user,
  joinedEventIds,
  launchAttendees,
  isUserInLaunchParty,
  onToggleEventRsvp,
}: EventsViewProps) {
  const strings = t(lang);
  const currentClientId = getOrCreateClientId();
  const [activePassEvent, setActivePassEvent] = useState<EsnEvent | null>(null);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState(false);

  const handleJoinClick = async (event: EsnEvent) => {
    const alreadyJoined = event.isLiveLaunchParty
      ? isUserInLaunchParty
      : joinedEventIds.includes(event.id);

    if (alreadyJoined) {
      setActivePassEvent(event);
      return;
    }

    setBusyEventId(event.id);
    try {
      await onToggleEventRsvp(event);
      setActivePassEvent(event);
      if (event.isLiveLaunchParty) {
        setLiveToast(true);
        setTimeout(() => setLiveToast(false), 2600);
      }
    } finally {
      setBusyEventId(null);
    }
  };

  const handleCancelRsvp = async (event: EsnEvent) => {
    setBusyEventId(event.id);
    try {
      await onToggleEventRsvp(event);
      setActivePassEvent(null);
    } finally {
      setBusyEventId(null);
    }
  };

  const getTicketCode = (event: EsnEvent) => {
    const clean = user.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || 'SDR';
    return `${event.ticketCodePrefix}-${clean}-27`;
  };

  return (
    <div className="px-4 py-4 pb-6 animate-pop-in">
      <SectionHeader
        eyebrow={strings.events.eyebrow}
        title={strings.events.title}
        subtitle={strings.events.subtitle}
      />

      {liveToast && (
        <div className="mb-3 rounded-xl bg-emerald-700 text-[#FDFBF7] px-3 py-2 font-editorial text-xs font-bold flex items-center gap-2 animate-pop-in">
          <Sparkles className="w-4 h-4 shrink-0" />
          {strings.events.liveSyncedToast}
        </div>
      )}

      <div className="space-y-4">
        {EVENTS.map((event) => {
          const isLaunch = Boolean(event.isLiveLaunchParty);
          const joined = isLaunch
            ? isUserInLaunchParty
            : joinedEventIds.includes(event.id);

          const totalGoing = isLaunch
            ? Math.max(launchAttendees.length, event.baseAttendees - 6 + launchAttendees.length)
            : event.baseAttendees + (joined ? 1 : 0);

          const spotsLeft = Math.max(2, event.spotsTotal - totalGoing);

          return (
            <article
              key={event.id}
              className={`rounded-2xl overflow-hidden transition-all ${
                isLaunch
                  ? 'border-[2px] border-[#002366] bg-[#FDFBF7] shadow-[4px_4px_0px_#0038A8]'
                  : 'editorial-card'
              }`}
            >
              {/* Event Top Ribbon */}
              <div
                className={`px-3.5 py-2 flex items-center justify-between gap-2 border-b ${
                  isLaunch
                    ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366]'
                    : 'bg-[#DCE8F6]/70 text-[#002366] border-[#0038A8]/25'
                }`}
              >
                <div className="flex items-center gap-1.5 font-editorial text-[10px] font-bold uppercase tracking-wider">
                  {isLaunch ? (
                    <>
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="live-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#FF5252]" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF5252]" />
                      </span>
                      <span>{strings.events.liveNow}</span>
                    </>
                  ) : (
                    <>
                      <ErasMateAsterisk className="w-3 h-3 text-[#0038A8]" />
                      <span>{event.category[lang]}</span>
                    </>
                  )}
                </div>

                <span
                  className={`font-editorial text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isLaunch
                      ? 'bg-[#FDFBF7] text-[#002366]'
                      : 'bg-[#FDFBF7] text-[#0038A8] border border-[#0038A8]/30'
                  }`}
                >
                  {event.price[lang]}
                </span>
              </div>

              {/* Event Body */}
              <div className="p-3.5">
                <h2 className="font-editorial font-bold text-[17px] leading-snug text-[#002366]">
                  {event.title[lang]}
                </h2>

                <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1 text-[11.5px] text-[#4A5B78]">
                  <span className="inline-flex items-center gap-1 font-editorial font-bold text-[#0038A8]">
                    <Calendar className="w-3.5 h-3.5" />
                    {event.dateLabel[lang]}
                  </span>
                  <span className="inline-flex items-center gap-1 font-editorial font-bold">
                    <Clock className="w-3.5 h-3.5 text-[#0038A8]" />
                    {event.time}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0038A8]" />
                    {event.location}
                  </span>
                </div>

                <p className="text-xs text-[#0A1F44] leading-relaxed mt-2">
                  {event.description[lang]}
                </p>

                {/* ESN Perk Strip */}
                <div className="mt-2.5 rounded-xl bg-[#FAF7F0] border border-dashed border-[#0038A8]/45 px-2.5 py-1.5 text-[11px] font-medium text-[#0038A8] flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 shrink-0 text-[#D32F2F]" />
                  <span>{event.esnCardPerk[lang]}</span>
                </div>

                {/* Live Realtime Names Stream for Launch Party */}
                {isLaunch && launchAttendees.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-[#0038A8]/15">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8]">
                        {strings.events.recentlyJoined}
                      </span>
                      <span className="font-editorial text-[10px] font-bold text-[#D32F2F]">
                        {totalGoing} LIVE
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {launchAttendees.slice(0, 12).map((att) => {
                        const isMe = att.clientId === currentClientId;
                        return (
                          <span
                            key={att.clientId}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-editorial text-[10px] font-bold border ${
                              isMe
                                ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366]'
                                : 'bg-[#DCE8F6]/75 text-[#002366] border-[#0038A8]/30'
                            }`}
                          >
                            <span>{att.name}</span>
                            <span className="opacity-70">· {att.university}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Counter & CTA */}
                <div className="mt-3 pt-2.5 ticket-divider flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 font-editorial text-xs font-bold text-[#002366]">
                      <Users className="w-3.5 h-3.5 text-[#0038A8]" />
                      {strings.events.attendingCount(totalGoing)}
                    </span>
                    <span className="font-editorial text-[10px] text-[#4A5B78]">
                      · {strings.events.spotsLeft(spotsLeft)}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={busyEventId === event.id}
                    onClick={() => void handleJoinClick(event)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-editorial text-xs font-bold cursor-pointer ${
                      joined ? 'editorial-btn-secondary' : 'editorial-btn-primary'
                    }`}
                  >
                    {joined ? (
                      <>
                        <QrCode className="w-3.5 h-3.5" />
                        {strings.events.joinedBtn}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {strings.events.joinBtn}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Digital Event QR Boarding Pass Modal (portaled to body for full-viewport overlay) */}
      {activePassEvent &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#002366]/65 backdrop-blur-[2px] p-4">
            <div className="w-full max-w-[360px] max-h-[92dvh] overflow-y-auto rounded-3xl bg-[#FAF7F0] border-[2px] border-[#0038A8] shadow-[6px_6px_0px_#002366] animate-pop-in">
              {/* Sky Blue Passport Header */}
              <div className="bg-[#93B7DF] border-b-[2px] border-[#0038A8] px-4 pt-3 pb-3 relative text-center">
                <button
                  type="button"
                  onClick={() => setActivePassEvent(null)}
                  className="absolute top-3 right-3 p-1 rounded-full bg-[#FDFBF7]/90 border border-[#0038A8] text-[#0038A8] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
                <ArchedLogo className="w-44 h-11 mx-auto -mb-1" />
                <div className="inline-flex items-center gap-1.5 mt-0.5">
                  <PassportStamp text={strings.events.passVerified} />
                </div>
              </div>

              {/* Ticket Details */}
              <div className="p-4">
                <div className="text-center mb-3">
                  <span className="font-editorial text-[10px] font-bold uppercase tracking-widest text-[#D32F2F]">
                    {strings.events.passTitle}
                  </span>
                  <h3 className="font-editorial font-bold text-base text-[#002366] mt-0.5">
                    {activePassEvent.title[lang]}
                  </h3>
                </div>

                {/* Scannable QR Code */}
                <div className="mx-auto w-fit p-3 rounded-2xl bg-[#FDFBF7] border-[1.5px] border-[#0038A8] shadow-[3px_3px_0px_rgba(0,56,168,0.18)]">
                  <QRCodeSVG
                    value={`ERASMATE|${activePassEvent.id}|${user.name}|${user.university}|${getTicketCode(activePassEvent)}`}
                    size={148}
                    bgColor="#FDFBF7"
                    fgColor="#002366"
                    level="M"
                  />
                </div>

                <p className="text-center text-[11px] text-[#4A5B78] mt-2">
                  {strings.events.passScanNote}
                </p>

                {/* Perforated Metadata Grid */}
                <div className="mt-3 pt-3 ticket-divider grid grid-cols-2 gap-2.5 text-left">
                  <div>
                    <span className="block font-editorial text-[9px] font-bold text-[#4A5B78]">
                      {strings.events.passHolder}
                    </span>
                    <span className="font-editorial text-xs font-bold text-[#002366]">
                      {user.name} ({user.university})
                    </span>
                  </div>
                  <div>
                    <span className="block font-editorial text-[9px] font-bold text-[#4A5B78]">
                      {strings.events.passCode}
                    </span>
                    <span className="font-editorial text-xs font-bold text-[#0038A8]">
                      {getTicketCode(activePassEvent)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-editorial text-[9px] font-bold text-[#4A5B78]">
                      {strings.events.passDate}
                    </span>
                    <span className="font-editorial text-[11px] font-bold text-[#002366]">
                      {activePassEvent.dateLabel[lang]} · {activePassEvent.time}
                    </span>
                  </div>
                  <div>
                    <span className="block font-editorial text-[9px] font-bold text-[#4A5B78]">
                      {strings.events.passVenue}
                    </span>
                    <span className="font-editorial text-[11px] font-bold text-[#002366] leading-tight block">
                      {activePassEvent.neighborhood}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCancelRsvp(activePassEvent)}
                    className="px-3 py-2 rounded-xl border border-[#D32F2F]/50 text-[#D32F2F] font-editorial text-[11px] font-bold hover:bg-[#D32F2F]/5 cursor-pointer"
                  >
                    {strings.events.leaveBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePassEvent(null)}
                    className="flex-1 editorial-btn-primary rounded-xl py-2 font-editorial text-xs font-bold cursor-pointer"
                  >
                    {strings.events.passClose}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
