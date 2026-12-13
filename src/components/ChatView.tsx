import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Languages,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import type { AdminPhrase, ChatThread, Lang } from '../types';
import { PassportStamp, SectionHeader, StudentAvatar } from './BrandElements';

interface ChatViewProps {
  lang: Lang;
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
}

const ADMIN_PHRASES = mockData.adminPhrases as AdminPhrase[];

export function ChatView({
  lang,
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
}: ChatViewProps) {
  const strings = t(lang);
  const [translatedIds, setTranslatedIds] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState('');
  const [tramitesOpen, setTramitesOpen] = useState(false);
  const [tramitesCat, setTramitesCat] = useState<
    'all' | AdminPhrase['category']
  >('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread = threads.find((th) => th.id === activeThreadId) ?? null;

  useEffect(() => {
    if (activeThread) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.messages.length, activeThreadId]);

  const toggleTranslate = (msgId: string) => {
    setTranslatedIds((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    onSendMessage(activeThread.id, draft.trim());
    setDraft('');
  };

  const handleUsePhrase = (phrase: AdminPhrase) => {
    if (activeThread) {
      setDraft(phrase.spanishPhrase);
      setTramitesOpen(false);
    } else {
      void navigator.clipboard?.writeText(phrase.spanishPhrase);
      setCopiedId(phrase.id);
      setTimeout(() => setCopiedId(null), 1500);
    }
  };

  const filteredPhrases =
    tramitesCat === 'all'
      ? ADMIN_PHRASES
      : ADMIN_PHRASES.filter((p) => p.category === tramitesCat);

  const renderTramitesDrawer = () =>
    createPortal(
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#002366]/55 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-[430px] max-h-[84dvh] bg-[#FAF7F0] rounded-t-3xl sm:rounded-3xl border-t-[2px] sm:border-[2px] border-[#0038A8] flex flex-col overflow-hidden animate-pop-in shadow-2xl">
        {/* Drawer Header */}
        <div className="bg-[#0038A8] text-[#FDFBF7] px-4 py-3.5 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 font-editorial text-[10px] font-bold uppercase tracking-widest text-[#93B7DF]">
              <BookOpenCheck className="w-3.5 h-3.5" />
              SANTANDER CONTEXTUAL AI
            </div>
            <h3 className="font-editorial font-bold text-base leading-tight mt-0.5">
              {strings.chat.tramitesTitle}
            </h3>
            <p className="text-[11px] text-[#DCE8F6] mt-0.5">{strings.chat.tramitesSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setTramitesOpen(false)}
            className="p-1.5 rounded-full bg-[#002366]/60 hover:bg-[#002366] text-[#FDFBF7] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="shrink-0 px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#0038A8]/15">
          {(
            [
              { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
              { id: 'cityhall', label: strings.chat.catCityhall },
              { id: 'transport', label: strings.chat.catTransport },
              { id: 'university', label: strings.chat.catUniversity },
              { id: 'daily', label: strings.chat.catDaily },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setTramitesCat(cat.id)}
              className={`shrink-0 px-2.5 py-1 rounded-full font-editorial text-[10.5px] font-bold border cursor-pointer ${
                tramitesCat === cat.id
                  ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366]'
                  : 'bg-[#FDFBF7] text-[#0038A8] border-[#0038A8]/35'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Phrase Cards */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredPhrases.map((item) => (
            <div key={item.id} className="editorial-card-soft rounded-2xl p-3 bg-[#FDFBF7]">
              <div className="flex items-start justify-between gap-2">
                <span className="font-editorial font-bold text-sm text-[#002366]">
                  {item.term}
                </span>
                <PassportStamp text="ES ⇄ EN" />
              </div>
              <p className="text-[11.5px] text-[#4A5B78] mt-1 leading-snug">
                {item.explanation[lang]}
              </p>

              {/* Ready-to-say box */}
              <div className="mt-2.5 rounded-xl bg-[#DCE8F6]/55 border border-[#0038A8]/30 p-2.5">
                <p className="text-xs font-semibold text-[#002366] leading-snug">
                  “{item.spanishPhrase}”
                </p>
                <p className="text-[11px] text-[#4A5B78] italic mt-1 leading-snug">
                  → {item.englishMeaning}
                </p>
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2">
                <span className="text-[10.5px] text-[#0038A8] font-medium leading-tight">
                  💡 {item.tip[lang]}
                </span>
                <button
                  type="button"
                  onClick={() => handleUsePhrase(item)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0038A8] text-[#FDFBF7] font-editorial text-[10px] font-bold cursor-pointer hover:bg-[#002366]"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="w-3 h-3" />
                      {strings.chat.copiedToast}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      {activeThread ? strings.chat.insertPhrase : 'Copy ES'}
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>,
      document.body,
    );

  // Thread List View
  if (!activeThread) {
    return (
      <div className="px-4 py-4 pb-6 animate-pop-in">
        <SectionHeader
          eyebrow={strings.chat.eyebrow}
          title={strings.chat.title}
          subtitle={strings.chat.subtitle}
          rightSlot={
            <button
              type="button"
              onClick={() => setTramitesOpen(true)}
              className="editorial-btn-secondary rounded-xl px-2.5 py-1.5 font-editorial text-[10.5px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <BookOpenCheck className="w-3.5 h-3.5" />
              {strings.chat.tramitesBtn}
            </button>
          }
        />

        {/* Quick Callout Banner for Modo Trámites */}
        <button
          type="button"
          onClick={() => setTramitesOpen(true)}
          className="w-full text-left mb-3.5 rounded-2xl bg-[#93B7DF]/45 border-[1.5px] border-[#0038A8] p-3 flex items-center justify-between gap-3 hover:bg-[#93B7DF]/65 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 font-editorial text-[10px] font-bold text-[#0038A8] uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#D32F2F]" />
              {strings.chat.tramitesBtn}
            </div>
            <p className="text-xs font-semibold text-[#002366] mt-0.5 leading-snug">
              Empadronamiento · Tarjeta TUS · Secretaría UNEAT/UC
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[#0038A8] shrink-0" />
        </button>

        {/* Thread Cards */}
        <div className="space-y-2.5">
          {threads.map((thread) => {
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className="w-full text-left editorial-card rounded-2xl p-3 flex items-center gap-3 hover:bg-[#F5F9FF] transition-colors cursor-pointer"
              >
                <StudentAvatar
                  avatar={thread.avatar}
                  name={thread.name}
                  initials={thread.initials}
                  badgeColor={thread.badgeColor}
                  flag={thread.flag}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-editorial font-bold text-sm text-[#002366] truncate">
                        {thread.name}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-[#DCE8F6] font-editorial text-[9px] font-bold text-[#0038A8]">
                        {thread.university}
                      </span>
                    </div>
                    <span className="font-editorial text-[10px] text-[#4A5B78] shrink-0">
                      {lastMsg?.timestamp ?? ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-[#4A5B78] truncate">
                      {lastMsg ? lastMsg.original : ''}
                    </p>
                    {thread.unread > 0 ? (
                      <span className="shrink-0 w-5 h-5 rounded-full bg-[#D32F2F] text-[#FDFBF7] font-editorial text-[10px] font-bold flex items-center justify-center">
                        {thread.unread}
                      </span>
                    ) : (
                      <span className="shrink-0 font-editorial text-[9.5px] font-bold text-[#0038A8] px-1.5 py-0.5 rounded bg-[#FAF7F0] border border-[#0038A8]/25">
                        {lastMsg?.langCode ?? 'EN'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {tramitesOpen && renderTramitesDrawer()}
      </div>
    );
  }

  // Active Conversation View
  return (
    <div className="h-full flex flex-col animate-pop-in">
      {/* Sticky Conversation Sub-header */}
      <div className="shrink-0 bg-[#FDFBF7] border-b border-[#0038A8]/25 px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onSelectThread(null)}
            className="p-1.5 rounded-xl border border-[#0038A8]/30 text-[#0038A8] hover:bg-[#DCE8F6] cursor-pointer"
            aria-label={strings.chat.backToList}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <StudentAvatar
            avatar={activeThread.avatar}
            name={activeThread.name}
            initials={activeThread.initials}
            badgeColor={activeThread.badgeColor}
            flag={activeThread.flag}
            size="sm"
          />
          <div className="min-w-0">
            <h2 className="font-editorial font-bold text-sm text-[#002366] leading-tight truncate">
              {activeThread.name}
            </h2>
            <p className="font-editorial text-[10px] text-[#4A5B78]">
              {activeThread.university} · {activeThread.role === 'local' ? 'Local Buddy' : 'Erasmus'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTramitesOpen(true)}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#DCE8F6] border border-[#0038A8] font-editorial text-[10px] font-bold text-[#0038A8] hover:bg-[#93B7DF]/60 cursor-pointer"
        >
          <BookOpenCheck className="w-3.5 h-3.5" />
          {strings.chat.tramitesBtn}
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
        <div className="text-center">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FDFBF7] border border-[#0038A8]/25 font-editorial text-[10px] text-[#4A5B78]">
            <Languages className="w-3 h-3 text-[#0038A8]" />
            {strings.chat.autoReplyHint}
          </span>
        </div>

        {activeThread.messages.map((msg) => {
          const isMe = msg.sender === 'me';
          const isTranslated = Boolean(translatedIds[msg.id]);

          // Choose target translation: UI language, or if original already matches UI language, flip to the other language!
          const origLower = msg.langCode.toLowerCase();
          const targetLang: Lang =
            origLower === lang ? (lang === 'en' ? 'es' : 'en') : lang;
          const displayText = isTranslated ? msg.translations[targetLang] : msg.original;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed border-[1.5px] ${
                  isMe
                    ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366] rounded-br-sm'
                    : 'bg-[#FDFBF7] text-[#0A1F44] border-[#0038A8] rounded-bl-sm shadow-[2px_2px_0px_rgba(0,56,168,0.18)]'
                }`}
              >
                {isTranslated && (
                  <div
                    className={`inline-flex items-center gap-1 mb-1 font-editorial text-[9.5px] font-bold uppercase tracking-wider ${
                      isMe ? 'text-[#93B7DF]' : 'text-[#0038A8]'
                    }`}
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    {strings.chat.translatedBadge} ({msg.langCode} → {targetLang.toUpperCase()})
                  </div>
                )}

                <p>{displayText}</p>

                {/* Bottom metadata + 1-tap Translate toggle */}
                <div
                  className={`mt-2 pt-1.5 border-t flex items-center justify-between gap-3 ${
                    isMe ? 'border-[#FDFBF7]/20' : 'border-[#0038A8]/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTranslate(msg.id)}
                    className={`inline-flex items-center gap-1 font-editorial text-[10.5px] font-bold rounded-md px-1.5 py-0.5 transition-colors cursor-pointer ${
                      isMe
                        ? 'bg-[#002366]/60 text-[#DCE8F6] hover:bg-[#002366]'
                        : isTranslated
                          ? 'bg-[#0038A8] text-[#FDFBF7]'
                          : 'bg-[#DCE8F6] text-[#0038A8] hover:bg-[#93B7DF]/70'
                    }`}
                  >
                    <Languages className="w-3 h-3" />
                    {isTranslated ? strings.chat.showOriginalBtn : strings.chat.translateBtn}
                  </button>

                  <span
                    className={`font-editorial text-[9.5px] ${
                      isMe ? 'text-[#DCE8F6]/80' : 'text-[#4A5B78]'
                    }`}
                  >
                    {msg.langCode} · {msg.timestamp}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={scrollEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 bg-[#FDFBF7] border-t border-[#0038A8]/25 p-2.5 flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={strings.chat.inputPlaceholder}
          className="flex-1 rounded-xl border-[1.5px] border-[#0038A8]/45 bg-[#FAF7F0] px-3 py-2 text-xs text-[#002366] placeholder:text-[#4A5B78]/70 focus:outline-none focus:border-[#0038A8]"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="editorial-btn-primary rounded-xl px-3.5 py-2 font-editorial text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">{strings.chat.send}</span>
        </button>
      </form>

      {tramitesOpen && renderTramitesDrawer()}
    </div>
  );
}
