import { useState } from 'react';
import { ArrowRight, BarChart3, ChevronLeft, Sparkles, UserPlus } from 'lucide-react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import type { InterestOption, Lang, RoleType, UniversityCode, UserProfile } from '../types';
import {
  ArchedLogo,
  ErasMateAsterisk,
  EuMiniFlag,
  LangToggle,
  StudentAvatar,
} from './BrandElements';

interface OnboardingScreenProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onSelectProfile: (profile: UserProfile) => void;
  onOpenResults: () => void;
}

const INTERESTS = mockData.interests as InterestOption[];
const ANNA = mockData.personas.anna as UserProfile;
const MARCO = mockData.personas.marco as UserProfile;

export function OnboardingScreen({
  lang,
  onChangeLang,
  onSelectProfile,
  onOpenResults,
}: OnboardingScreenProps) {
  const strings = t(lang);
  const [customMode, setCustomMode] = useState(false);
  const [name, setName] = useState('');
  const [university, setUniversity] = useState<UniversityCode>('UNEAT');
  const [role, setRole] = useState<RoleType>('erasmus');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    'surf',
    'nightlife',
    'language',
  ]);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || (lang === 'es' ? 'Estudiante' : 'Explorer');
    const customProfile: UserProfile = {
      id: `custom-${Date.now()}`,
      archetype: 'custom',
      name: cleanName,
      role,
      university,
      origin: role === 'local' ? 'Santander, ES' : 'International · SDR',
      flag: role === 'local' ? '🇪🇸' : '🇪🇺',
      accentColor: '#0038A8',
      interests: selectedInterests.length > 0 ? selectedInterests : ['surf', 'language', 'nightlife'],
      languages: role === 'local' ? ['ES Native', 'EN B2'] : ['EN C1', 'ES A2'],
    };
    onSelectProfile(customProfile);
  };

  return (
    <div className="min-h-dvh w-full flex items-center justify-center sm:p-4 bg-[#EDE7DA]">
      <div className="w-full max-w-[430px] min-h-dvh sm:min-h-[820px] sm:max-h-[92dvh] sm:rounded-[30px] sm:border-[2.5px] sm:border-[#002366] sm:shadow-[0_24px_60px_rgba(0,35,102,0.22)] paper-surface flex flex-col overflow-hidden relative">
        {/* Top Sky-Blue Editorial Hero inspired directly by ImagenGuia.png */}
        <div className="bg-[#93B7DF] border-b-[2px] border-[#0038A8] px-5 pt-4 pb-5 relative overflow-hidden">
          {/* Subtle decorative passport stamps in background */}
          <div className="absolute -right-5 -bottom-6 opacity-15 pointer-events-none">
            <ErasMateAsterisk className="w-28 h-28 text-[#0038A8]" spin />
          </div>

          <div className="flex items-center justify-between mb-1">
            <div className="inline-flex items-center gap-1.5 bg-[#FDFBF7]/90 border border-[#0038A8] rounded-full px-2.5 py-0.5">
              <EuMiniFlag className="w-5 h-3.5" />
              <span className="font-editorial text-[10px] font-bold tracking-wider text-[#002366]">
                {strings.pilotBadge}
              </span>
            </div>
            <LangToggle lang={lang} onToggle={onChangeLang} />
          </div>

          <div className="flex flex-col items-center text-center mt-1">
            <ArchedLogo className="w-64 h-16 -mb-1" />
            <p className="font-editorial text-[10px] font-bold tracking-[0.14em] text-[#002366] uppercase max-w-[300px]">
              {strings.appTagline}
            </p>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col">
          {!customMode ? (
            <div className="animate-pop-in flex-1 flex flex-col">
              <div className="mb-4">
                <span className="font-editorial text-[10px] font-bold uppercase tracking-[0.14em] text-[#0038A8] flex items-center gap-1.5">
                  <ErasMateAsterisk className="w-3 h-3" />
                  {strings.onboarding.eyebrow}
                </span>
                <h1 className="font-editorial text-2xl font-bold text-[#002366] mt-1 leading-tight">
                  {strings.onboarding.headline}
                </h1>
                <p className="text-xs text-[#4A5B78] mt-1 leading-relaxed">
                  {strings.onboarding.subhead}
                </p>
              </div>

              {/* Quick Persona Cards: Anna & Marco straight from slide 4 / ImagenGuia.png */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => onSelectProfile(ANNA)}
                  className="w-full text-left editorial-card rounded-2xl p-3.5 flex items-center gap-3.5 hover:bg-[#F5F9FF] transition-colors cursor-pointer group"
                >
                  <StudentAvatar
                    avatar={ANNA.avatar}
                    name={ANNA.name}
                    flag={ANNA.flag}
                    size="lg"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#DCE8F6] border border-[#0038A8]/40 font-editorial text-[10px] font-bold text-[#0038A8]">
                        {strings.onboarding.annaBadge}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0038A8] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="font-editorial font-bold text-base text-[#002366] mt-1">
                      {strings.onboarding.enterAsAnna}
                    </div>
                    <p className="text-[11.5px] text-[#4A5B78] leading-snug mt-0.5">
                      {strings.onboarding.annaDesc}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectProfile(MARCO)}
                  className="w-full text-left editorial-card rounded-2xl p-3.5 flex items-center gap-3.5 hover:bg-[#F5F9FF] transition-colors cursor-pointer group"
                >
                  <StudentAvatar
                    avatar={MARCO.avatar}
                    name={MARCO.name}
                    flag={MARCO.flag}
                    size="lg"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#002366] font-editorial text-[10px] font-bold text-[#FDFBF7]">
                        {strings.onboarding.marcoBadge}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0038A8] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <div className="font-editorial font-bold text-base text-[#002366] mt-1">
                      {strings.onboarding.enterAsMarco}
                    </div>
                    <p className="text-[11.5px] text-[#4A5B78] leading-snug mt-0.5">
                      {strings.onboarding.marcoDesc}
                    </p>
                  </div>
                </button>

                {/* Custom 5-second profile button */}
                <button
                  type="button"
                  onClick={() => setCustomMode(true)}
                  className="w-full text-left rounded-2xl p-3.5 border-[1.5px] border-dashed border-[#0038A8] bg-[#FDFBF7]/75 hover:bg-[#DCE8F6]/45 transition-colors flex items-center gap-3.5 cursor-pointer group"
                >
                  <div className="w-12 h-12 rounded-full bg-[#0038A8] text-[#FDFBF7] flex items-center justify-center shrink-0 border-2 border-[#002366]">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-editorial font-bold text-sm text-[#0038A8] flex items-center gap-1.5">
                        {strings.onboarding.customCta}
                        <Sparkles className="w-3.5 h-3.5 text-[#D32F2F]" />
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#0038A8] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <p className="text-[11.5px] text-[#4A5B78] leading-snug mt-0.5">
                      {strings.onboarding.customDesc}
                    </p>
                  </div>
                </button>
              </div>

              {/* Footer stamp & presenter shortcut */}
              <div className="mt-auto pt-5 flex items-center justify-between border-t border-[#0038A8]/20">
                <span className="font-editorial text-[10px] text-[#4A5B78]">
                  TEAM 1 · UNEAT & UC
                </span>
                <button
                  type="button"
                  onClick={onOpenResults}
                  className="inline-flex items-center gap-1.5 font-editorial text-[11px] font-bold text-[#0038A8] hover:underline cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  {strings.onboarding.presenterLink}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} className="animate-pop-in flex-1 flex flex-col">
              <button
                type="button"
                onClick={() => setCustomMode(false)}
                className="inline-flex items-center gap-1 font-editorial text-xs font-bold text-[#0038A8] mb-3 self-start cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                {strings.onboarding.backToPresets}
              </button>

              <h2 className="font-editorial text-xl font-bold text-[#002366] mb-3">
                {strings.onboarding.customTitle}
              </h2>

              <div className="space-y-3.5">
                {/* First Name */}
                <div>
                  <label className="block font-editorial text-[11px] font-bold tracking-wider text-[#0038A8] mb-1">
                    {strings.onboarding.nameLabel}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={strings.onboarding.namePlaceholder}
                    maxLength={24}
                    required
                    autoFocus
                    className="w-full rounded-xl border-[1.5px] border-[#0038A8] bg-[#FDFBF7] px-3.5 py-2.5 text-sm font-medium text-[#002366] placeholder:text-[#4A5B78]/60 focus:outline-none focus:ring-2 focus:ring-[#93B7DF]"
                  />
                </div>

                {/* Role */}
                <div>
                  <label className="block font-editorial text-[11px] font-bold tracking-wider text-[#0038A8] mb-1">
                    {strings.onboarding.roleLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['erasmus', 'local'] as RoleType[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`rounded-xl px-3 py-2 text-xs font-bold border-[1.5px] transition-all cursor-pointer ${
                          role === r
                            ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366] shadow-[2px_2px_0px_#002366]'
                            : 'bg-[#FDFBF7] text-[#0038A8] border-[#0038A8]/40 hover:border-[#0038A8]'
                        }`}
                      >
                        {r === 'erasmus'
                          ? strings.onboarding.roleErasmus
                          : strings.onboarding.roleLocal}
                      </button>
                    ))}
                  </div>
                </div>

                {/* University */}
                <div>
                  <label className="block font-editorial text-[11px] font-bold tracking-wider text-[#0038A8] mb-1">
                    {strings.onboarding.uniLabel}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['UNEAT', 'UC', 'EXPAT'] as UniversityCode[]).map((uni) => (
                      <button
                        key={uni}
                        type="button"
                        onClick={() => setUniversity(uni)}
                        className={`rounded-xl py-2 font-editorial text-xs font-bold border-[1.5px] transition-all cursor-pointer ${
                          university === uni
                            ? 'bg-[#002366] text-[#FDFBF7] border-[#002366]'
                            : 'bg-[#FDFBF7] text-[#0038A8] border-[#0038A8]/40 hover:border-[#0038A8]'
                        }`}
                      >
                        {uni}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interests */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="font-editorial text-[11px] font-bold tracking-wider text-[#0038A8]">
                      {strings.onboarding.interestsLabel}
                    </label>
                    <span className="font-editorial text-[10px] font-bold text-[#D32F2F]">
                      {strings.onboarding.interestsCount(selectedInterests.length)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {INTERESTS.map((item) => {
                      const active = selectedInterests.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleInterest(item.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium border-[1.5px] transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366]'
                              : 'bg-[#FDFBF7] text-[#0A1F44] border-[#0038A8]/30 hover:border-[#0038A8]'
                          }`}
                        >
                          <span>{item.emoji}</span>
                          <span>{item.label[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="mt-5 w-full editorial-btn-primary rounded-xl py-3 font-editorial font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
              >
                {strings.onboarding.startExploring}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
