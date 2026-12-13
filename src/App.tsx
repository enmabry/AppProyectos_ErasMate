import { useEffect, useState } from 'react';
import mockData from './data/mockData.json';
import {
  fetchBetaFeedback,
  fetchLaunchPartyRsvps,
  getOrCreateClientId,
  isSupabaseConfigured,
  joinLaunchPartyLive,
  leaveLaunchPartyLive,
  submitBetaFeedback,
  subscribeToPilotRealtime,
} from './lib/realtime';
import type {
  BetaFeedbackEntry,
  ChatMessage,
  ChatThread,
  EsnEvent,
  Lang,
  LaunchPartyAttendee,
  StudentMatch,
  TabId,
  UserProfile,
} from './types';
import { OnboardingScreen } from './components/OnboardingScreen';
import { MobileShell } from './components/MobileShell';
import { HomeView } from './components/HomeView';
import { MatchView } from './components/MatchView';
import { ChatView } from './components/ChatView';
import { EventsView } from './components/EventsView';
import { ExploreView } from './components/ExploreView';
import { BetaSurveyModal } from './components/BetaSurveyModal';
import { LiveResultsDashboard } from './components/LiveResultsDashboard';

const PROFILE_STORAGE_KEY = 'erasmate_user_profile_v1';
const LANG_STORAGE_KEY = 'erasmate_lang_v1';
const EVENTS_STORAGE_KEY = 'erasmate_joined_events_v1';
const SURVEY_DONE_KEY = 'erasmate_survey_submitted_v1';

const STUDENTS = mockData.students as StudentMatch[];

function isResultsRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.startsWith('/results') ||
    window.location.hash === '#results'
  );
}

function loadSavedProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

function loadSavedLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'es') return saved;
  } catch {
    // ignore
  }
  return 'en'; // Default EN matching the presentation
}

function loadJoinedEvents(): string[] {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as string[];
  } catch {
    // ignore
  }
  return [];
}

function buildInitialChats(user: UserProfile | null): ChatThread[] {
  const base = (mockData.initialChats as ChatThread[]).map((c) => ({
    ...c,
    messages: [...c.messages],
  }));

  // If the user logs in as Marco, replace Marco's own thread with Anna's greeting so Marco never chats with himself!
  if (user?.archetype === 'marco') {
    const anna = STUDENTS.find((s) => s.id === 'anna');
    if (anna) {
      const annaThread: ChatThread = {
        id: 'chat-anna',
        studentId: anna.id,
        name: anna.name,
        flag: anna.flag,
        university: anna.university,
        role: anna.role,
        avatar: anna.avatar,
        initials: anna.initials,
        badgeColor: anna.badgeColor,
        unread: 1,
        messages: [
          {
            id: 'a1',
            sender: 'them',
            timestamp: '18:05',
            original:
              'Hallo Marco! Ich bin neu in Santander und möchte Leute kennenlernen. Gehen wir zum ESN Tandem in Cañadío?',
            langCode: 'DE',
            translations: {
              en: "Hi Marco! I'm new in Santander and want to meet people. Shall we go to the ESN Tandem in Cañadío?",
              es: '¡Hola Marco! Soy nueva en Santander y quiero conocer gente. ¿Vamos al ESN Tandem en Cañadío?',
            },
          },
        ],
      };
      return [annaThread, ...base.filter((c) => c.studentId !== 'marco')];
    }
  }

  return base;
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [showResults, setShowResults] = useState<boolean>(() => isResultsRoute());
  const [lang, setLang] = useState<Lang>(() => loadSavedLang());
  const [user, setUser] = useState<UserProfile | null>(() => loadSavedProfile());
  const [activeTab, setActiveTab] = useState<TabId>('home');

  const [threads, setThreads] = useState<ChatThread[]>(() => buildInitialChats(loadSavedProfile()));
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [joinedEventIds, setJoinedEventIds] = useState<string[]>(() => loadJoinedEvents());

  const [launchAttendees, setLaunchAttendees] = useState<LaunchPartyAttendee[]>(
    mockData.seedLaunchAttendees as LaunchPartyAttendee[],
  );
  const [betaFeedback, setBetaFeedback] = useState<BetaFeedbackEntry[]>(
    mockData.seedBetaFeedback as BetaFeedbackEntry[],
  );

  const [surveyOpen, setSurveyOpen] = useState(false);
  const [hasSubmittedSurvey, setHasSubmittedSurvey] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SURVEY_DONE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const clientId = getOrCreateClientId();
  const isUserInLaunchParty = launchAttendees.some((a) => a.clientId === clientId);

  // Route sync for /results
  useEffect(() => {
    const onPopState = () => setShowResults(isResultsRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Load & subscribe to hybrid realtime data (Supabase or Local BroadcastChannel)
  useEffect(() => {
    let active = true;
    void fetchLaunchPartyRsvps().then((list) => {
      if (active) setLaunchAttendees(list);
    });
    void fetchBetaFeedback().then((list) => {
      if (active) setBetaFeedback(list);
    });

    const unsubscribe = subscribeToPilotRealtime({
      onRsvpsUpdate: (list) => setLaunchAttendees(list),
      onFeedbackUpdate: (list) => setBetaFeedback(list),
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const navigateToResults = (open: boolean) => {
    setShowResults(open);
    try {
      window.history.pushState({}, '', open ? '/results' : '/');
    } catch {
      // ignore
    }
  };

  const handleChangeLang = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleSelectProfile = (profile: UserProfile) => {
    setUser(profile);
    setThreads(buildInitialChats(profile));
    setActiveThreadId(null);
    setActiveTab('home');
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  };

  const handleUpdateInterests = (nextInterests: string[]) => {
    if (!user) return;
    const updated = { ...user, interests: nextInterests };
    setUser(updated);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSwitchProfile = () => {
    setUser(null);
    try {
      localStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleSelectThread = (threadId: string | null) => {
    setActiveThreadId(threadId);
    if (threadId) {
      setThreads((prev) =>
        prev.map((th) => (th.id === threadId ? { ...th, unread: 0 } : th)),
      );
    }
  };

  const handleConnectStudent = (student: StudentMatch) => {
    const existing = threads.find((th) => th.studentId === student.id);
    if (existing) {
      handleSelectThread(existing.id);
      setActiveTab('chat');
      return;
    }

    const newThreadId = `chat-${student.id}`;
    const newThread: ChatThread = {
      id: newThreadId,
      studentId: student.id,
      name: student.name,
      flag: student.flag,
      university: student.university,
      role: student.role,
      avatar: student.avatar,
      initials: student.initials,
      badgeColor: student.badgeColor,
      unread: 0,
      messages: [
        {
          id: `welcome-${student.id}-${Date.now()}`,
          sender: 'them',
          timestamp: nowHHMM(),
          original: student.firstReply.original,
          langCode: student.firstReply.langCode,
          translations: {
            en: student.firstReply.en,
            es: student.firstReply.es,
          },
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThreadId);
    setActiveTab('chat');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const isLikelySpanish = /[¿¡áéíóúñ]|hola|gracias|vamos|quiero|puedo|buenos/i.test(text);
    const outgoing: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      timestamp: nowHHMM(),
      original: text,
      langCode: isLikelySpanish ? 'ES' : 'EN',
      translations: {
        en: isLikelySpanish ? `[EN] ${text}` : text,
        es: isLikelySpanish ? text : `[ES] ${text}`,
      },
    };

    const targetThread = threads.find((th) => th.id === threadId);
    const matchedStudent = STUDENTS.find((s) => s.id === targetThread?.studentId);

    setThreads((prev) =>
      prev.map((th) =>
        th.id === threadId ? { ...th, messages: [...th.messages, outgoing] } : th,
      ),
    );

    // Friendly instant multilingual auto-reply so testers experience live translation!
    if (matchedStudent) {
      window.setTimeout(() => {
        const reply: ChatMessage = {
          id: `reply-${Date.now()}`,
          sender: 'them',
          timestamp: nowHHMM(),
          original: matchedStudent.firstReply.original,
          langCode: matchedStudent.firstReply.langCode,
          translations: {
            en: matchedStudent.firstReply.en,
            es: matchedStudent.firstReply.es,
          },
        };
        setThreads((prev) =>
          prev.map((th) =>
            th.id === threadId ? { ...th, messages: [...th.messages, reply] } : th,
          ),
        );
      }, 700);
    }
  };

  const handleToggleEventRsvp = async (event: EsnEvent) => {
    if (!user) return;
    if (event.isLiveLaunchParty) {
      if (isUserInLaunchParty) {
        const next = await leaveLaunchPartyLive();
        setLaunchAttendees(next);
      } else {
        const next = await joinLaunchPartyLive({
          name: user.name,
          university: user.university,
          roleType: user.role,
        });
        setLaunchAttendees(next);
      }
      return;
    }

    setJoinedEventIds((prev) => {
      const next = prev.includes(event.id)
        ? prev.filter((id) => id !== event.id)
        : [...prev, event.id];
      try {
        localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSubmitSurvey = async (payload: {
    rating: number;
    favoriteFeature: BetaFeedbackEntry['favoriteFeature'];
    comment: string;
  }) => {
    const next = await submitBetaFeedback({
      userName: user?.name ?? 'Student',
      university: user?.university ?? 'UNEAT',
      ...payload,
    });
    setBetaFeedback(next);
    setHasSubmittedSurvey(true);
    try {
      localStorage.setItem(SURVEY_DONE_KEY, '1');
    } catch {
      // ignore
    }
  };

  // Presenter Live Results View (/results)
  if (showResults) {
    return (
      <LiveResultsDashboard
        lang={lang}
        onChangeLang={handleChangeLang}
        feedback={betaFeedback}
        launchAttendees={launchAttendees}
        isLiveSupabase={isSupabaseConfigured}
        onBackToApp={() => navigateToResults(false)}
      />
    );
  }

  // Zero-Friction 2-Tap Onboarding Screen
  if (!user) {
    return (
      <OnboardingScreen
        lang={lang}
        onChangeLang={handleChangeLang}
        onSelectProfile={handleSelectProfile}
        onOpenResults={() => navigateToResults(true)}
      />
    );
  }

  const unreadChats = threads.reduce((acc, th) => acc + th.unread, 0);
  const connectedStudentIds = threads.map((th) => th.studentId);
  const launchEventBase = (mockData.events as EsnEvent[])[0]?.baseAttendees ?? 24;
  const launchGoingCount = Math.max(
    launchAttendees.length,
    launchEventBase - 6 + launchAttendees.length,
  );

  return (
    <>
      <MobileShell
        lang={lang}
        onChangeLang={handleChangeLang}
        user={user}
        activeTab={activeTab}
        onChangeTab={(tab) => setActiveTab(tab)}
        unreadChats={unreadChats}
        hasSubmittedSurvey={hasSubmittedSurvey}
        onOpenSurvey={() => setSurveyOpen(true)}
        onSwitchProfile={handleSwitchProfile}
        isLiveSupabase={isSupabaseConfigured}
      >
        {activeTab === 'home' && (
          <HomeView
            lang={lang}
            user={user}
            unreadChats={unreadChats}
            launchGoingCount={launchGoingCount}
            hasSubmittedSurvey={hasSubmittedSurvey}
            isLiveSupabase={isSupabaseConfigured}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onConnectStudent={handleConnectStudent}
            onOpenSurvey={() => setSurveyOpen(true)}
          />
        )}

        {activeTab === 'match' && (
          <MatchView
            lang={lang}
            user={user}
            onUpdateInterests={handleUpdateInterests}
            connectedStudentIds={connectedStudentIds}
            onConnectStudent={handleConnectStudent}
          />
        )}

        {activeTab === 'chat' && (
          <ChatView
            lang={lang}
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={handleSelectThread}
            onSendMessage={handleSendMessage}
          />
        )}

        {activeTab === 'events' && (
          <EventsView
            lang={lang}
            user={user}
            joinedEventIds={joinedEventIds}
            launchAttendees={launchAttendees}
            isUserInLaunchParty={isUserInLaunchParty}
            onToggleEventRsvp={handleToggleEventRsvp}
          />
        )}

        {activeTab === 'explore' && <ExploreView lang={lang} />}
      </MobileShell>

      {surveyOpen && (
        <BetaSurveyModal
          lang={lang}
          user={user}
          onClose={() => setSurveyOpen(false)}
          onSubmit={handleSubmitSurvey}
          onOpenResults={() => navigateToResults(true)}
        />
      )}
    </>
  );
}
