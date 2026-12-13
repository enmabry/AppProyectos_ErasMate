import React from 'react';

export function ErasMateAsterisk({
  className = 'w-6 h-6 text-[#0038A8]',
  spin = false,
}: {
  className?: string;
  spin?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`${className} ${spin ? 'animate-asterisk' : ''}`}
    >
      <g stroke="currentColor" strokeWidth="6.2" strokeLinecap="square">
        <line x1="32" y1="6" x2="32" y2="58" />
        <line x1="6" y1="32" x2="58" y2="32" />
        <line x1="13.6" y1="13.6" x2="50.4" y2="50.4" />
        <line x1="50.4" y1="13.6" x2="13.6" y2="50.4" />
      </g>
    </svg>
  );
}

export function ArchedLogo({ className = 'w-56 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 72" className={className} role="img" aria-label="ERASMATE">
      <defs>
        <path id="erasmate-arc" d="M 24 62 Q 140 12 256 62" fill="none" />
      </defs>
      <text
        fill="#0038A8"
        fontFamily='"Courier Prime", "Courier New", Courier, monospace'
        fontWeight="700"
        fontSize="33"
        letterSpacing="4"
      >
        <textPath href="#erasmate-arc" startOffset="50%" textAnchor="middle">
          ERASMATE
        </textPath>
      </text>
    </svg>
  );
}

export function EuMiniFlag({ className = 'w-8 h-5' }: { className?: string }) {
  const stars = Array.from({ length: 12 }, (_, idx) => {
    const angle = (idx * 30 - 90) * (Math.PI / 180);
    const cx = 24 + Math.cos(angle) * 10.5;
    const cy = 16 + Math.sin(angle) * 10.5;
    return { cx, cy };
  });

  return (
    <svg viewBox="0 0 48 32" className={className} aria-label="EU Flag">
      <rect width="48" height="32" rx="3" fill="#003399" />
      {stars.map((s, idx) => (
        <circle key={idx} cx={s.cx} cy={s.cy} r="1.45" fill="#FFCC00" />
      ))}
    </svg>
  );
}

export function StudentAvatar({
  avatar,
  name,
  initials,
  badgeColor = '#0038A8',
  flag,
  size = 'md',
}: {
  avatar?: string;
  name: string;
  initials?: string;
  badgeColor?: string;
  flag?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'xs'
      ? 'w-7 h-7 text-[11px]'
      : size === 'sm'
        ? 'w-10 h-10 text-xs'
        : size === 'lg'
          ? 'w-16 h-16 text-lg'
          : 'w-12 h-12 text-sm';

  const label =
    initials ||
    name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="relative inline-flex shrink-0">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeClass} rounded-full object-cover border-2 border-[#0038A8] bg-[#93B7DF]`}
        />
      ) : (
        <div
          style={{ backgroundColor: badgeColor }}
          className={`${sizeClass} rounded-full flex items-center justify-center font-editorial font-bold text-[#FDFBF7] border-2 border-[#002366] tracking-wider`}
        >
          {label}
        </div>
      )}
      {flag && (
        <span
          className="absolute -bottom-1 -right-1 flex items-center justify-center rounded-full bg-[#FDFBF7] border border-[#0038A8]/40 text-[11px] leading-none shadow-xs"
          style={{ width: size === 'lg' ? 22 : 18, height: size === 'lg' ? 22 : 18 }}
          aria-hidden="true"
        >
          {flag}
        </span>
      )}
    </div>
  );
}

export function LangToggle({
  lang,
  onToggle,
}: {
  lang: 'en' | 'es';
  onToggle: (next: 'en' | 'es') => void;
}) {
  return (
    <div
      className="inline-flex items-center rounded-full border border-[#0038A8] bg-[#FDFBF7] p-0.5 font-editorial text-[11px] font-bold"
      role="group"
      aria-label="Language switch"
    >
      <button
        type="button"
        onClick={() => onToggle('en')}
        className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
          lang === 'en' ? 'bg-[#0038A8] text-[#FDFBF7]' : 'text-[#0038A8] hover:bg-[#DCE8F6]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onToggle('es')}
        className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
          lang === 'es' ? 'bg-[#0038A8] text-[#FDFBF7]' : 'text-[#0038A8] hover:bg-[#DCE8F6]'
        }`}
      >
        ES
      </button>
    </div>
  );
}

export function PassportStamp({
  text,
  tone = 'cobalt',
}: {
  text: string;
  tone?: 'cobalt' | 'red';
}) {
  const colorClass =
    tone === 'red'
      ? 'border-[#D32F2F] text-[#D32F2F] bg-[#D32F2F]/5'
      : 'border-[#0038A8] text-[#0038A8] bg-[#0038A8]/5';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border border-dashed font-editorial text-[10px] font-bold uppercase tracking-wider ${colorClass}`}
    >
      {text}
    </span>
  );
}

export const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, rightSlot }) => (
  <div className="flex items-start justify-between gap-3 mb-3.5">
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 font-editorial text-[10px] font-bold uppercase tracking-[0.14em] text-[#0038A8]">
        <ErasMateAsterisk className="w-3 h-3 text-[#0038A8] shrink-0" />
        <span>{eyebrow}</span>
      </div>
      <h1 className="font-editorial text-[21px] leading-tight font-bold text-[#002366] mt-0.5">
        {title}
      </h1>
      {subtitle && <p className="text-xs text-[#4A5B78] mt-0.5 leading-snug">{subtitle}</p>}
    </div>
    {rightSlot && <div className="shrink-0">{rightSlot}</div>}
  </div>
);
