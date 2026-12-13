export type Lang = 'en' | 'es';

export type TabId = 'home' | 'match' | 'chat' | 'events' | 'explore';

export type RoleType = 'erasmus' | 'local';

export type UniversityCode = 'UNEAT' | 'UC' | 'EXPAT';

export interface BilingualText {
  en: string;
  es: string;
}

export interface InterestOption {
  id: string;
  emoji: string;
  label: BilingualText;
}

export interface UserProfile {
  id: string;
  archetype: 'anna' | 'marco' | 'custom';
  name: string;
  age?: number;
  role: RoleType;
  university: UniversityCode;
  origin: string;
  flag: string;
  avatar?: string;
  accentColor: string;
  interests: string[];
  languages: string[];
}

export interface StudentMatch {
  id: string;
  name: string;
  age: number;
  role: RoleType;
  university: UniversityCode;
  major: BilingualText;
  origin: string;
  flag: string;
  avatar?: string;
  initials: string;
  badgeColor: string;
  languages: string[];
  learning: string;
  interests: string[];
  bio: BilingualText;
  statusTag: BilingualText;
  firstReply: {
    original: string;
    langCode: string;
    en: string;
    es: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  timestamp: string;
  original: string;
  langCode: string;
  translations: {
    en: string;
    es: string;
  };
}

export interface ChatThread {
  id: string;
  studentId: string;
  name: string;
  flag: string;
  university: UniversityCode;
  role: RoleType;
  avatar?: string;
  initials: string;
  badgeColor: string;
  unread: number;
  messages: ChatMessage[];
}

export interface AdminPhrase {
  id: string;
  category: 'cityhall' | 'transport' | 'university' | 'daily';
  term: string;
  explanation: BilingualText;
  spanishPhrase: string;
  englishMeaning: string;
  tip: BilingualText;
}

export interface EsnEvent {
  id: string;
  isLiveLaunchParty?: boolean;
  title: BilingualText;
  category: BilingualText;
  dateLabel: BilingualText;
  time: string;
  location: string;
  neighborhood: string;
  price: BilingualText;
  spotsTotal: number;
  baseAttendees: number;
  description: BilingualText;
  esnCardPerk: BilingualText;
  ticketCodePrefix: string;
}

export type PlaceCategory = 'eat' | 'culture' | 'discounts' | 'transport';

export interface SantanderPlace {
  id: string;
  name: string;
  category: PlaceCategory;
  neighborhood: string;
  mapX: number; // 0..100 on SVG viewBox (400x260)
  mapY: number;
  shortTag: BilingualText;
  description: BilingualText;
  studentTip: BilingualText;
  discount?: {
    badge: BilingualText;
    code: string;
    detail: BilingualText;
  };
  transitLines?: string[];
}

export interface LaunchPartyAttendee {
  clientId: string;
  name: string;
  university: string;
  roleType: string;
  createdAt: string;
}

export interface BetaFeedbackEntry {
  clientId: string;
  userName: string;
  university: string;
  rating: number; // 1-5
  favoriteFeature: 'match' | 'translator' | 'events' | 'explore';
  comment?: string;
  createdAt: string;
}
