import { useMemo, useState } from 'react';
import { MessageSquarePlus, SlidersHorizontal, Sparkles } from 'lucide-react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import type { InterestOption, Lang, StudentMatch, UserProfile } from '../types';
import { SectionHeader, StudentAvatar } from './BrandElements';

interface MatchViewProps {
  lang: Lang;
  user: UserProfile;
  onUpdateInterests: (nextInterests: string[]) => void;
  connectedStudentIds: string[];
  onConnectStudent: (student: StudentMatch) => void;
}

const INTERESTS = mockData.interests as InterestOption[];
const STUDENTS = mockData.students as StudentMatch[];

function computeAffinity(user: UserProfile, student: StudentMatch) {
  const shared = student.interests.filter((id) => user.interests.includes(id));
  const crossCulturalBonus = user.role !== student.role ? 8 : 2;
  const sameUniBonus = user.university === student.university ? 4 : 2;
  const rawScore = 62 + shared.length * 11 + crossCulturalBonus + sameUniBonus;
  const score = Math.min(99, Math.max(66, rawScore));
  return { score, shared };
}

export function MatchView({
  lang,
  user,
  onUpdateInterests,
  connectedStudentIds,
  onConnectStudent,
}: MatchViewProps) {
  const strings = t(lang);
  const [roleFilter, setRoleFilter] = useState<'all' | 'erasmus' | 'local'>('all');
  const [editingInterests, setEditingInterests] = useState(false);

  const interestMap = useMemo(
    () => new Map(INTERESTS.map((item) => [item.id, item])),
    [],
  );

  const rankedStudents = useMemo(() => {
    return STUDENTS.filter((s) => {
      if (user.archetype === 'anna' && s.id === 'anna') return false;
      if (user.archetype === 'marco' && s.id === 'marco') return false;
      if (roleFilter !== 'all' && s.role !== roleFilter) return false;
      return true;
    })
      .map((student) => {
        const { score, shared } = computeAffinity(user, student);
        return { student, score, shared };
      })
      .sort((a, b) => b.score - a.score);
  }, [user, roleFilter]);

  const toggleUserInterest = (id: string) => {
    const exists = user.interests.includes(id);
    if (exists && user.interests.length <= 1) return;
    const next = exists
      ? user.interests.filter((item) => item !== id)
      : [...user.interests.slice(-3), id];
    onUpdateInterests(next);
  };

  return (
    <div className="px-4 py-4 pb-6 animate-pop-in">
      <SectionHeader
        eyebrow={strings.match.eyebrow}
        title={strings.match.title}
        subtitle={strings.match.subtitle(user.name)}
      />

      {/* User active interests pill bar — editable live to see match % recalculate */}
      <div className="editorial-card-soft rounded-2xl p-3 mb-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#0038A8] flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#D32F2F]" />
            {strings.match.yourInterests}
          </span>
          <button
            type="button"
            onClick={() => setEditingInterests((prev) => !prev)}
            className="shrink-0 inline-flex items-center gap-1 font-editorial text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCE8F6] text-[#0038A8] hover:bg-[#93B7DF]/60 cursor-pointer"
          >
            <SlidersHorizontal className="w-3 h-3" />
            {editingInterests ? strings.match.doneEditing : strings.match.editInterests}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(editingInterests ? INTERESTS : INTERESTS.filter((i) => user.interests.includes(i.id))).map(
            (item) => {
              const active = user.interests.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => editingInterests && toggleUserInterest(item.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border transition-all ${
                    editingInterests ? 'cursor-pointer' : 'cursor-default'
                  } ${
                    active
                      ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366]'
                      : 'bg-[#FAF7F0] text-[#4A5B78] border-[#0038A8]/25 hover:border-[#0038A8]'
                  }`}
                >
                  <span>{item.emoji}</span>
                  <span>{item.label[lang]}</span>
                </button>
              );
            },
          )}
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 mb-3.5 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: strings.match.filterAll },
            { id: 'erasmus', label: strings.match.filterErasmus },
            { id: 'local', label: strings.match.filterLocal },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setRoleFilter(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full font-editorial text-[11px] font-bold border-[1.5px] transition-all cursor-pointer ${
              roleFilter === tab.id
                ? 'bg-[#002366] text-[#FDFBF7] border-[#002366]'
                : 'bg-[#FDFBF7] text-[#0038A8] border-[#0038A8]/35 hover:border-[#0038A8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Match Cards */}
      <div className="space-y-3.5">
        {rankedStudents.map(({ student, score, shared }) => {
          const isConnected = connectedStudentIds.includes(student.id);
          return (
            <article key={student.id} className="editorial-card rounded-2xl p-3.5 relative">
              {/* Top row: avatar + identity + match % stamp */}
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <StudentAvatar
                    avatar={student.avatar}
                    name={student.name}
                    initials={student.initials}
                    badgeColor={student.badgeColor}
                    flag={student.flag}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="font-editorial font-bold text-base text-[#002366] leading-tight">
                        {student.name}, {student.age}
                      </h2>
                      <span
                        className={`px-1.5 py-0.5 rounded font-editorial text-[9px] font-bold uppercase ${
                          student.role === 'local'
                            ? 'bg-[#002366] text-[#FDFBF7]'
                            : 'bg-[#93B7DF]/60 text-[#002366]'
                        }`}
                      >
                        {student.university}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#4A5B78] truncate">
                      {student.major[lang]} · {student.origin}
                    </p>
                  </div>
                </div>

                {/* Live Recalculated Match % Stamp */}
                <div className="shrink-0 flex flex-col items-end">
                  <div className="px-2 py-1 rounded-lg bg-[#DCE8F6] border border-[#0038A8] text-center leading-none">
                    <span className="font-editorial text-[14px] font-bold text-[#0038A8] block">
                      {score}%
                    </span>
                    <span className="font-editorial text-[8px] font-bold tracking-widest text-[#002366]">
                      {strings.match.matchSuffix}
                    </span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-[#0A1F44] leading-relaxed mt-2.5">
                {student.bio[lang]}
              </p>

              {/* Languages Strip */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="font-editorial font-bold text-[#4A5B78] uppercase">
                  {strings.match.speaks}:
                </span>
                {student.languages.map((lng) => (
                  <span
                    key={lng}
                    className="px-1.5 py-0.5 rounded bg-[#FAF7F0] border border-[#0038A8]/25 font-editorial font-bold text-[#002366]"
                  >
                    {lng}
                  </span>
                ))}
              </div>

              {/* Interest Chips (highlighting shared interests) */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {student.interests.map((id) => {
                  const opt = interestMap.get(id);
                  if (!opt) return null;
                  const isShared = shared.includes(id);
                  return (
                    <span
                      key={id}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] border ${
                        isShared
                          ? 'bg-[#0038A8]/10 border-[#0038A8] text-[#002366] font-semibold'
                          : 'bg-[#FAF7F0] border-[#0038A8]/20 text-[#4A5B78]'
                      }`}
                    >
                      <span>{opt.emoji}</span>
                      <span>{opt.label[lang]}</span>
                      {isShared && (
                        <span className="font-editorial text-[8.5px] font-bold text-[#D32F2F] uppercase">
                          ★
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>

              {/* Action Row */}
              <div className="mt-3 pt-2.5 border-t border-dashed border-[#0038A8]/25 flex items-center justify-between gap-2">
                <span className="font-editorial text-[10px] font-bold text-[#0038A8] uppercase tracking-wider">
                  {shared.length > 0
                    ? `${shared.length} ${strings.match.sharedLabel}`
                    : student.statusTag[lang]}
                </span>
                <button
                  type="button"
                  onClick={() => onConnectStudent(student)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-editorial text-xs font-bold cursor-pointer ${
                    isConnected ? 'editorial-btn-secondary' : 'editorial-btn-primary'
                  }`}
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  {isConnected ? strings.match.connectedBtn : strings.match.connectBtn}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
