import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bus,
  Check,
  Compass,
  Copy,
  MapPin,
  Percent,
  Sparkles,
  Tag,
  Timer,
} from 'lucide-react';
import mockData from '../data/mockData.json';
import { t } from '../data/i18n';
import type { Lang, PlaceCategory, SantanderPlace } from '../types';
import { PassportStamp, SectionHeader } from './BrandElements';

interface ExploreViewProps {
  lang: Lang;
}

const PLACES = mockData.places as SantanderPlace[];

function formatCountdown(secondsLeft: number) {
  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ExploreView({ lang }: ExploreViewProps) {
  const strings = t(lang);
  const [filter, setFilter] = useState<'all' | PlaceCategory>('all');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('centro-botin');
  const [redeemedExpiresAt, setRedeemedExpiresAt] = useState<Record<string, number>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  // Live 1-second timer tick whenever at least one discount is active
  const hasActiveDiscount = Object.keys(redeemedExpiresAt).length > 0;
  useEffect(() => {
    if (!hasActiveDiscount) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasActiveDiscount]);

  const filteredPlaces = useMemo(() => {
    if (filter === 'all') return PLACES;
    if (filter === 'discounts') {
      return PLACES.filter((p) => Boolean(p.discount) || p.category === 'discounts');
    }
    return PLACES.filter((p) => p.category === filter);
  }, [filter]);

  const selectedPlace =
    filteredPlaces.find((p) => p.id === selectedPlaceId) ?? filteredPlaces[0] ?? null;

  const handleSelectPin = (placeId: string) => {
    setSelectedPlaceId(placeId);
    const el = cardRefs.current[placeId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleRedeem = (placeId: string) => {
    setRedeemedExpiresAt((prev) => ({
      ...prev,
      [placeId]: Date.now() + 15 * 60 * 1000, // 15-minute student voucher timer
    }));
    setNowMs(Date.now());
  };

  const handleCopyCode = (placeId: string, code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopiedId(placeId);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const pinColor = (place: SantanderPlace, isSelected: boolean) => {
    if (isSelected) return '#D32F2F';
    if (place.discount) return '#0038A8';
    if (place.category === 'transport') return '#002366';
    return '#1656D6';
  };

  return (
    <div className="px-4 py-4 pb-6 animate-pop-in">
      <SectionHeader
        eyebrow={strings.explore.eyebrow}
        title={strings.explore.title}
        subtitle={strings.explore.subtitle}
      />

      {/* Filter Pills */}
      <div className="flex items-center gap-1.5 mb-3 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            { id: 'all', label: strings.explore.filterAll },
            { id: 'eat', label: strings.explore.filterEat },
            { id: 'culture', label: strings.explore.filterCulture },
            { id: 'discounts', label: strings.explore.filterDiscounts },
            { id: 'transport', label: strings.explore.filterTransport },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`shrink-0 px-3 py-1.5 rounded-full font-editorial text-[11px] font-bold border-[1.5px] transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-[#0038A8] text-[#FDFBF7] border-[#002366] shadow-[1.5px_1.5px_0px_#002366]'
                : 'bg-[#FDFBF7] text-[#0038A8] border-[#0038A8]/35 hover:border-[#0038A8]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Illustrated Editorial SVG Map of Santander Bay (100% Offline-Proof) */}
      <div className="editorial-card rounded-2xl overflow-hidden mb-4">
        <div className="bg-[#0038A8] text-[#FDFBF7] px-3 py-1.5 flex items-center justify-between gap-2">
          <span className="font-editorial text-[10px] font-bold uppercase tracking-[0.1em] flex items-center gap-1.5 whitespace-nowrap">
            <Compass className="w-3.5 h-3.5 text-[#93B7DF] shrink-0" />
            SANTANDER BAY
          </span>
          <span className="font-editorial text-[9.5px] text-[#DCE8F6] truncate">
            {strings.explore.mapHint}
          </span>
        </div>

        <div className="relative bg-[#CFE2F5]">
          <svg
            viewBox="0 0 400 250"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Illustrated map of Santander Bay with clickable student pins"
          >
            {/* Sea / Cantabrian Ocean background */}
            <rect width="400" height="250" fill="#BFD8F2" />

            {/* Stylized ocean wave strokes (editorial poster look from slide 1) */}
            <g stroke="#0038A8" strokeOpacity="0.18" strokeWidth="1.2" fill="none" strokeLinecap="round">
              <path d="M 270 28 q 8 -4 16 0 t 16 0 t 16 0" />
              <path d="M 332 45 q 7 -3 14 0 t 14 0" />
              <path d="M 218 202 q 8 -4 16 0 t 16 0 t 16 0" />
              <path d="M 275 178 q 7 -3 14 0 t 14 0" />
              <path d="M 180 228 q 8 -4 16 0 t 16 0" />
              <path d="M 330 218 q 8 -3 16 0 t 16 0" />
            </g>

            {/* Santander Peninsula Landmass (warm paper cream with cobalt ink outline) */}
            <path
              d="M 0 0 L 296 0 C 316 14 334 38 330 62 C 327 78 345 92 365 104 C 378 112 375 130 356 135 C 334 140 310 132 292 142 C 268 156 238 158 205 166 C 176 173 158 190 120 198 C 82 206 42 214 0 220 Z"
              fill="#FAF7F0"
              stroke="#0038A8"
              strokeWidth="2"
            />

            {/* Somo / Pedreña Sand Spit across the bay (bottom right) */}
            <path
              d="M 304 250 C 318 228 348 214 378 204 L 400 198 L 400 250 Z"
              fill="#F3EBD8"
              stroke="#0038A8"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />

            {/* Main City Avenues (subtle editorial dashed paths) */}
            <g stroke="#93B7DF" strokeWidth="1.6" fill="none" strokeDasharray="3 3">
              {/* Av. de los Castros (UC -> Sardinero) */}
              <path d="M 55 110 Q 155 72 308 60" />
              {/* Paseo Pereda -> Puertochico -> Reina Victoria -> Magdalena */}
              <path d="M 118 182 Q 195 164 268 142 T 350 122" />
              {/* Connector PCTCAN (UNEAT) -> Estaciones */}
              <path d="M 56 112 Q 82 152 120 180" />
            </g>

            {/* Ferry Route dotted line to Somo */}
            <path
              d="M 184 170 Q 252 192 332 224"
              stroke="#0038A8"
              strokeWidth="1.2"
              strokeDasharray="2 4"
              fill="none"
              opacity="0.55"
            />

            {/* Mini Sailboat illustration in Santander Bay */}
            <g transform="translate(262, 184)" fill="#FDFBF7" stroke="#0038A8" strokeWidth="1.2">
              <polygon points="0,0 0,-12 9,-2" />
              <path d="M -3,2 L 11,2 L 8,6 L 0,6 Z" fill="#0038A8" />
            </g>

            {/* Geographic Labels in Editorial Monospace */}
            <text
              x="295"
              y="22"
              fill="#0038A8"
              fontFamily='"Courier Prime", monospace'
              fontSize="8.5"
              fontWeight="700"
              opacity="0.7"
            >
              MAR CANTÁBRICO
            </text>
            <text
              x="225"
              y="214"
              fill="#002366"
              fontFamily='"Courier Prime", monospace'
              fontSize="8.5"
              fontWeight="700"
              opacity="0.7"
            >
              BAHÍA DE SANTANDER
            </text>
            <text
              x="342"
              y="238"
              fill="#0038A8"
              fontFamily='"Courier Prime", monospace'
              fontSize="8"
              fontWeight="700"
              opacity="0.65"
            >
              SOMO ⛵
            </text>

            {/* Compass Rose top-left */}
            <g transform="translate(26, 26)" stroke="#0038A8" strokeWidth="1.2">
              <circle cx="0" cy="0" r="12" fill="#FDFBF7" fillOpacity="0.85" />
              <line x1="0" y1="-8" x2="0" y2="8" />
              <line x1="-8" y1="0" x2="8" y2="0" />
              <polygon points="0,-9 -2.5,-2 2.5,-2" fill="#D32F2F" stroke="none" />
              <text
                x="0"
                y="-14"
                textAnchor="middle"
                fill="#0038A8"
                fontFamily='"Courier Prime", monospace'
                fontSize="7"
                fontWeight="700"
                stroke="none"
              >
                N
              </text>
            </g>

            {/* Interactive Pins */}
            {filteredPlaces.map((place) => {
              const cx = (place.mapX / 100) * 400;
              const cy = (place.mapY / 100) * 250;
              const isSelected = selectedPlace?.id === place.id;
              const fill = pinColor(place, isSelected);
              const shortLabel =
                place.id === 'uneat'
                  ? 'UNEAT'
                  : place.id === 'uc'
                    ? 'UC'
                    : place.id === 'centro-botin'
                      ? 'Botín'
                      : place.id === 'sardinero'
                        ? 'Sardinero'
                        : place.id === 'magdalena'
                          ? 'Magdalena'
                          : place.id === 'canadio'
                            ? 'Cañadío'
                            : place.id === 'puertochico'
                              ? 'Puertochico'
                              : 'TUS/FEVE';

              return (
                <g
                  key={place.id}
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => handleSelectPin(place.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={place.name}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectPin(place.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      r="16"
                      fill="#D32F2F"
                      fillOpacity="0.22"
                      stroke="#D32F2F"
                      strokeWidth="1.2"
                    />
                  )}
                  {/* Pin drop shadow & dot */}
                  <circle
                    r={isSelected ? 9 : 7.5}
                    fill={fill}
                    stroke="#FDFBF7"
                    strokeWidth="2"
                  />
                  <circle r="2.5" fill="#FDFBF7" />

                  {/* Crisp editorial pin label pill */}
                  <g transform={`translate(0, ${isSelected ? -17 : -14})`}>
                    <rect
                      x={-(shortLabel.length * 3.1 + 6)}
                      y="-8"
                      width={shortLabel.length * 6.2 + 12}
                      height="14"
                      rx="4"
                      fill={isSelected ? '#002366' : '#FDFBF7'}
                      stroke={isSelected ? '#002366' : '#0038A8'}
                      strokeWidth="1"
                    />
                    <text
                      textAnchor="middle"
                      y="2"
                      fill={isSelected ? '#FDFBF7' : '#002366'}
                      fontFamily='"Courier Prime", monospace'
                      fontSize="8.5"
                      fontWeight="700"
                    >
                      {shortLabel}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>

          {/* Active Selected Pin Preview Strip */}
          {selectedPlace && (
            <div className="bg-[#FDFBF7] border-t-[1.5px] border-[#0038A8] px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-editorial text-[9.5px] font-bold uppercase text-[#D32F2F] block">
                  {strings.explore.selectedPin} · {selectedPlace.neighborhood}
                </span>
                <span className="font-editorial font-bold text-xs text-[#002366] truncate block">
                  {selectedPlace.name}
                </span>
              </div>
              <PassportStamp
                text={selectedPlace.shortTag[lang]}
                tone={selectedPlace.discount ? 'red' : 'cobalt'}
              />
            </div>
          )}
        </div>
      </div>

      {/* Curated Place Cards */}
      <div className="space-y-3">
        {filteredPlaces.map((place) => {
          const isSelected = selectedPlace?.id === place.id;
          const expiresAt = redeemedExpiresAt[place.id];
          const secondsLeft = expiresAt ? Math.max(0, Math.floor((expiresAt - nowMs) / 1000)) : 0;
          const isVoucherActive = Boolean(expiresAt && secondsLeft > 0);

          return (
            <article
              key={place.id}
              ref={(node) => {
                cardRefs.current[place.id] = node;
              }}
              onClick={() => setSelectedPlaceId(place.id)}
              className={`rounded-2xl p-3.5 transition-all cursor-pointer ${
                isSelected
                  ? 'border-[2px] border-[#0038A8] bg-[#FDFBF7] shadow-[4px_4px_0px_#D32F2F]'
                  : 'editorial-card-soft hover:border-[#0038A8]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-[#D32F2F]' : 'text-[#0038A8]'
                      }`}
                    />
                    <span className="font-editorial text-[10px] font-bold uppercase tracking-wider text-[#4A5B78] truncate">
                      {place.neighborhood}
                    </span>
                  </div>
                  <h3 className="font-editorial font-bold text-[15.5px] text-[#002366] mt-0.5 leading-snug">
                    {place.name}
                  </h3>
                </div>

                <span
                  className={`shrink-0 px-2 py-0.5 rounded-full font-editorial text-[9.5px] font-bold border ${
                    place.discount
                      ? 'bg-[#D32F2F]/10 text-[#D32F2F] border-[#D32F2F]/40'
                      : 'bg-[#DCE8F6] text-[#0038A8] border-[#0038A8]/35'
                  }`}
                >
                  {place.shortTag[lang]}
                </span>
              </div>

              <p className="text-xs text-[#0A1F44] leading-relaxed mt-2">
                {place.description[lang]}
              </p>

              {/* Local Tip */}
              <div className="mt-2.5 rounded-xl bg-[#FAF7F0] border border-[#0038A8]/20 px-2.5 py-2 text-[11px] text-[#002366] leading-snug">
                <span className="font-editorial font-bold text-[#0038A8] mr-1">
                  {strings.explore.studentTip}:
                </span>
                {place.studentTip[lang]}
              </div>

              {/* Transit Lines (TUS / FEVE / RENFE) */}
              {place.transitLines && place.transitLines.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 font-editorial text-[10px] font-bold text-[#4A5B78] uppercase">
                    <Bus className="w-3 h-3 text-[#0038A8]" />
                    {strings.explore.transitTitle}:
                  </span>
                  {place.transitLines.map((line) => (
                    <span
                      key={line}
                      className="px-2 py-0.5 rounded bg-[#002366] text-[#FDFBF7] font-editorial text-[10px] font-bold"
                    >
                      {line}
                    </span>
                  ))}
                </div>
              )}

              {/* Partner Discount Interactive Redemption */}
              {place.discount && (
                <div
                  className="mt-3 pt-2.5 ticket-divider"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!isVoucherActive ? (
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1 font-editorial text-[10.5px] font-bold text-[#D32F2F]">
                          <Percent className="w-3 h-3" />
                          {place.discount.badge[lang]}
                        </span>
                        <p className="text-[11px] text-[#4A5B78] leading-snug">
                          {place.discount.detail[lang]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRedeem(place.id)}
                        className="shrink-0 editorial-btn-primary rounded-xl px-3 py-2 font-editorial text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        {strings.explore.redeemBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-[#002366] text-[#FDFBF7] p-3 animate-pop-in">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1 font-editorial text-[10px] font-bold text-[#93B7DF] uppercase tracking-wider">
                          <Sparkles className="w-3 h-3 text-[#FFCC00]" />
                          {strings.explore.codeActive}
                        </span>
                        <span className="inline-flex items-center gap-1 font-editorial text-[11px] font-bold text-[#FFCC00]">
                          <Timer className="w-3 h-3" />
                          {strings.explore.expiresIn} {formatCountdown(secondsLeft)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-[#FDFBF7] text-[#002366] rounded-lg px-3 py-2 border border-dashed border-[#93B7DF]">
                        <span className="font-editorial font-bold text-base tracking-[0.14em]">
                          {place.discount.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCode(place.id, place.discount!.code)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#0038A8] text-[#FDFBF7] font-editorial text-[10px] font-bold cursor-pointer hover:bg-[#002366]"
                        >
                          {copiedId === place.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              {strings.explore.copied}
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              {strings.explore.copyCode}
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
