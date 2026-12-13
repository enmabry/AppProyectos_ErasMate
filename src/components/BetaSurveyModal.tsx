import { useState } from 'react';
import { createPortal } from 'react-dom';
import { BarChart3, CheckCircle2, Sparkles, Star, X } from 'lucide-react';
import { t } from '../data/i18n';
import type { BetaFeedbackEntry, Lang, UserProfile } from '../types';
import { ErasMateAsterisk } from './BrandElements';

interface BetaSurveyModalProps {
  lang: Lang;
  user: UserProfile;
  onClose: () => void;
  onSubmit: (payload: {
    rating: number;
    favoriteFeature: BetaFeedbackEntry['favoriteFeature'];
    comment: string;
  }) => Promise<void>;
  onOpenResults: () => void;
}

export function BetaSurveyModal({
  lang,
  user,
  onClose,
  onSubmit,
  onOpenResults,
}: BetaSurveyModalProps) {
  const strings = t(lang);
  const [rating, setRating] = useState<number>(5);
  const [favoriteFeature, setFavoriteFeature] =
    useState<BetaFeedbackEntry['favoriteFeature']>('translator');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const features: Array<{
    id: BetaFeedbackEntry['favoriteFeature'];
    emoji: string;
    label: string;
  }> = [
    { id: 'match', emoji: '🤝', label: strings.survey.featMatch },
    { id: 'translator', emoji: '🌐', label: strings.survey.featTranslator },
    { id: 'events', emoji: '🎟️', label: strings.survey.featEvents },
    { id: 'explore', emoji: '🗺️', label: strings.survey.featExplore },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({ rating, favoriteFeature, comment });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#002366]/65 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-[410px] rounded-t-3xl sm:rounded-3xl bg-[#FAF7F0] border-t-[2px] sm:border-[2px] border-[#0038A8] shadow-[0_20px_50px_rgba(0,35,102,0.3)] overflow-hidden animate-pop-in">
        {/* Header */}
        <div className="bg-[#0038A8] text-[#FDFBF7] px-4 py-3.5 flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 font-editorial text-[10px] font-bold uppercase tracking-widest text-[#93B7DF]">
              <ErasMateAsterisk className="w-3 h-3 text-[#93B7DF]" />
              {strings.survey.eyebrow}
            </span>
            <h2 className="font-editorial font-bold text-lg leading-tight mt-0.5">
              {strings.survey.title}
            </h2>
            <p className="text-[11px] text-[#DCE8F6] mt-0.5">{strings.survey.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#002366]/70 hover:bg-[#002366] text-[#FDFBF7] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          {!submitted ? (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              {/* Q1: Star Rating */}
              <div>
                <label className="block font-editorial text-xs font-bold text-[#002366] mb-2">
                  {strings.survey.q1}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= rating;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setRating(value)}
                        className={`py-2.5 rounded-xl border-[1.5px] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366] shadow-[2px_2px_0px_#002366]'
                            : 'bg-[#FDFBF7] text-[#4A5B78] border-[#0038A8]/30 hover:border-[#0038A8]'
                        }`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            active ? 'fill-[#FFCC00] text-[#FFCC00]' : 'text-[#93B7DF]'
                          }`}
                        />
                        <span className="font-editorial text-[11px] font-bold">{value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q2: Top Feature */}
              <div>
                <label className="block font-editorial text-xs font-bold text-[#002366] mb-2">
                  {strings.survey.q2}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {features.map((feat) => {
                    const active = favoriteFeature === feat.id;
                    return (
                      <button
                        key={feat.id}
                        type="button"
                        onClick={() => setFavoriteFeature(feat.id)}
                        className={`text-left rounded-xl p-2.5 border-[1.5px] transition-all cursor-pointer ${
                          active
                            ? 'bg-[#DCE8F6] border-[#0038A8] text-[#002366] shadow-[2px_2px_0px_#0038A8]'
                            : 'bg-[#FDFBF7] border-[#0038A8]/25 text-[#4A5B78] hover:border-[#0038A8]'
                        }`}
                      >
                        <span className="text-base block leading-none mb-1">{feat.emoji}</span>
                        <span className="font-editorial text-[11px] font-bold leading-tight block">
                          {feat.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Q3: Optional comment */}
              <div>
                <label className="block font-editorial text-xs font-bold text-[#002366] mb-1.5">
                  {strings.survey.q3}
                </label>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={120}
                  placeholder={strings.survey.q3Placeholder}
                  className="w-full rounded-xl border-[1.5px] border-[#0038A8]/45 bg-[#FDFBF7] px-3 py-2 text-xs text-[#002366] placeholder:text-[#4A5B78]/65 focus:outline-none focus:border-[#0038A8]"
                />
              </div>

              <div className="flex items-center justify-between text-[10.5px] font-editorial text-[#4A5B78]">
                <span>
                  Tester: <strong className="text-[#002366]">{user.name}</strong> ({user.university})
                </span>
                <span>WP 4.2 · Beta</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full editorial-btn-primary rounded-xl py-3 font-editorial text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {strings.survey.submitBtn}
              </button>
            </form>
          ) : (
            <div className="text-center py-4 animate-pop-in">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 border-2 border-emerald-700 text-emerald-700 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-editorial font-bold text-xl text-[#002366]">
                {strings.survey.thankYouTitle}
              </h3>
              <p className="text-xs text-[#4A5B78] mt-1 max-w-[280px] mx-auto leading-relaxed">
                {strings.survey.thankYouDesc}
              </p>

              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenResults();
                  }}
                  className="w-full editorial-btn-primary rounded-xl py-2.5 font-editorial text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4" />
                  {strings.survey.viewLiveResults}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full editorial-btn-secondary rounded-xl py-2.5 font-editorial text-xs font-bold cursor-pointer"
                >
                  {strings.survey.close}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
