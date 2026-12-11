import React, { useState } from 'react';
import {
  Award,
  Compass,
  Film,
  FlaskConical,
  Flag,
  Globe,
  HelpCircle,
  Landmark,
  Music,
  Package,
  PawPrint,
  Sparkles,
  Tag,
  Trophy,
  Utensils,
} from 'lucide-react';
import type { FloorCategoryType, FloorPromptType } from '../types';

interface FloorVisualPromptProps {
  categoryType: FloorCategoryType;
  promptType: FloorPromptType;
  visualCode?: string;
  imageUrl?: string;
  prompt: string;
  hint?: string;
  compact?: boolean;
}

function FlagGraphic({ code }: { code?: string }) {
  const iso = (code || '').trim().toUpperCase();

  switch (iso) {
    case 'JP':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <circle cx="150" cy="100" r="56" fill="#bc002d" />
        </svg>
      );
    case 'PH':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#0038a8" />
          <rect y="100" width="300" height="100" fill="#ce1126" />
          <polygon points="0,0 140,100 0,200" fill="#ffffff" />
          <circle cx="48" cy="100" r="20" fill="#fcd116" />
          <g fill="#fcd116">
            <polygon points="48,66 52,82 44,82" />
            <polygon points="48,134 52,118 44,118" />
            <polygon points="14,100 30,96 30,104" />
            <polygon points="82,100 66,96 66,104" />
            <circle cx="16" cy="24" r="6" />
            <circle cx="16" cy="176" r="6" />
            <circle cx="114" cy="100" r="6" />
          </g>
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#009c3b" />
          <polygon points="150,22 275,100 150,178 25,100" fill="#ffdf00" />
          <circle cx="150" cy="100" r="46" fill="#002776" />
          <path d="M106,94 Q150,76 194,108" stroke="#ffffff" strokeWidth="8" fill="none" />
        </svg>
      );
    case 'CA':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="75" height="200" fill="#d80621" />
          <rect x="75" width="150" height="200" fill="#ffffff" />
          <rect x="225" width="75" height="200" fill="#d80621" />
          <path
            d="M150,42 L162,74 L190,68 L176,94 L198,104 L172,118 L178,138 L155,134 L155,162 L145,162 L145,134 L122,138 L128,118 L102,104 L124,94 L110,68 L138,74 Z"
            fill="#d80621"
          />
        </svg>
      );
    case 'KR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <g transform="translate(150,100)">
            <path d="M-44,0 A44,44 0 0,1 44,0 A22,22 0 0,1 0,0 A22,22 0 0,0 -44,0 Z" fill="#cd2e3a" />
            <path d="M44,0 A44,44 0 0,1 -44,0 A22,22 0 0,0 0,0 A22,22 0 0,1 44,0 Z" fill="#0047a0" />
          </g>
          <g stroke="#000000" strokeWidth="6" strokeLinecap="butt">
            <line x1="48" y1="54" x2="78" y2="34" />
            <line x1="56" y1="66" x2="86" y2="46" />
            <line x1="64" y1="78" x2="94" y2="58" />
            <line x1="222" y1="34" x2="252" y2="54" />
            <line x1="214" y1="46" x2="244" y2="66" />
            <line x1="206" y1="58" x2="236" y2="78" />
            <line x1="48" y1="146" x2="78" y2="166" />
            <line x1="56" y1="134" x2="86" y2="154" />
            <line x1="64" y1="122" x2="94" y2="142" />
            <line x1="222" y1="166" x2="252" y2="146" />
            <line x1="214" y1="154" x2="244" y2="134" />
            <line x1="206" y1="142" x2="236" y2="122" />
          </g>
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#009246" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#ce2b37" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#0055a4" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#ef4135" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#000000" />
          <rect y="67" width="300" height="66" fill="#dd0000" />
          <rect y="133" width="300" height="67" fill="#ffce00" />
        </svg>
      );
    case 'GB':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#012169" />
          <line x1="0" y1="0" x2="300" y2="200" stroke="#ffffff" strokeWidth="36" />
          <line x1="300" y1="0" x2="0" y2="200" stroke="#ffffff" strokeWidth="36" />
          <line x1="0" y1="0" x2="300" y2="200" stroke="#c8102e" strokeWidth="18" />
          <line x1="300" y1="0" x2="0" y2="200" stroke="#c8102e" strokeWidth="18" />
          <rect x="122" width="56" height="200" fill="#ffffff" />
          <rect y="72" width="300" height="56" fill="#ffffff" />
          <rect x="133" width="34" height="200" fill="#c8102e" />
          <rect y="83" width="300" height="34" fill="#c8102e" />
        </svg>
      );
    case 'CH':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#da291c" />
          <rect x="130" y="40" width="40" height="120" fill="#ffffff" />
          <rect x="90" y="80" width="120" height="40" fill="#ffffff" />
        </svg>
      );
    case 'GR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          {[0, 2, 4, 6, 8].map((i) => (
            <rect key={i} y={i * 22.2} width="300" height="22.3" fill="#0d5eaf" />
          ))}
          <rect width="112" height="111" fill="#0d5eaf" />
          <rect x="44" width="24" height="111" fill="#ffffff" />
          <rect y="44" width="112" height="24" fill="#ffffff" />
        </svg>
      );
    case 'SE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#006aa7" />
          <rect x="85" width="34" height="200" fill="#fecc00" />
          <rect y="83" width="300" height="34" fill="#fecc00" />
        </svg>
      );
    case 'IN':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#ff9933" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#138808" />
          <circle cx="150" cy="100" r="24" fill="none" stroke="#000080" strokeWidth="4" />
          <circle cx="150" cy="100" r="5" fill="#000080" />
        </svg>
      );
    case 'AR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#74acdf" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#74acdf" />
          <circle cx="150" cy="100" r="22" fill="#f6b40e" />
        </svg>
      );
    case 'MX':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#006847" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#ce1126" />
          <circle cx="150" cy="100" r="24" fill="#7c5329" />
          <circle cx="150" cy="96" r="14" fill="#006847" />
        </svg>
      );
    case 'TH':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="33" fill="#a51931" />
          <rect y="33" width="300" height="33" fill="#f4f5f8" />
          <rect y="66" width="300" height="68" fill="#2d2a4a" />
          <rect y="134" width="300" height="33" fill="#f4f5f8" />
          <rect y="167" width="300" height="33" fill="#a51931" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={i * 15.4} width="300" height="15.4" fill="#b22234" />
          ))}
          <rect width="126" height="108" fill="#3c3b6e" />
          {[22, 44, 66, 88].map((y) =>
            [20, 46, 72, 98].map((x) => <circle key={`${x}_${y}`} cx={x} cy={y} r="3.5" fill="#ffffff" />)
          )}
        </svg>
      );
    case 'UA':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#0057b7" />
          <rect y="100" width="300" height="100" fill="#ffd700" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="50" fill="#aa151b" />
          <rect y="50" width="300" height="100" fill="#f1bf00" />
          <rect y="150" width="300" height="50" fill="#aa151b" />
          <rect x="75" y="75" width="32" height="46" rx="6" fill="#aa151b" />
        </svg>
      );
    case 'ID':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#ce1126" />
          <rect y="100" width="300" height="100" fill="#ffffff" />
        </svg>
      );
    case 'SG':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#ef3340" />
          <rect y="100" width="300" height="100" fill="#ffffff" />
          <circle cx="62" cy="50" r="28" fill="#ffffff" />
          <circle cx="74" cy="50" r="24" fill="#ef3340" />
        </svg>
      );
    default:
      return (
        <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center text-amber-400 gap-2">
          <Flag className="w-14 h-14" />
          {iso && <span className="font-mono font-bold text-lg tracking-widest">{iso}</span>}
        </div>
      );
  }
}

function getCategoryVisualStyle(categoryType: FloorCategoryType) {
  switch (categoryType) {
    case 'flags':
      return { gradient: 'from-sky-900/70 via-slate-900 to-indigo-950', Icon: Globe, accent: 'text-sky-400' };
    case 'landmarks':
      return { gradient: 'from-amber-900/60 via-slate-900 to-stone-950', Icon: Landmark, accent: 'text-amber-400' };
    case 'food':
      return { gradient: 'from-orange-900/60 via-slate-900 to-red-950', Icon: Utensils, accent: 'text-orange-400' };
    case 'animals':
      return { gradient: 'from-emerald-900/60 via-slate-900 to-teal-950', Icon: PawPrint, accent: 'text-emerald-400' };
    case 'brands':
      return { gradient: 'from-violet-900/60 via-slate-900 to-fuchsia-950', Icon: Tag, accent: 'text-violet-400' };
    case 'music':
      return { gradient: 'from-pink-900/60 via-slate-900 to-rose-950', Icon: Music, accent: 'text-pink-400' };
    case 'science':
      return { gradient: 'from-cyan-900/60 via-slate-900 to-blue-950', Icon: FlaskConical, accent: 'text-cyan-400' };
    case 'sports':
      return { gradient: 'from-lime-900/50 via-slate-900 to-emerald-950', Icon: Trophy, accent: 'text-lime-400' };
    case 'movies':
      return { gradient: 'from-purple-900/60 via-slate-900 to-indigo-950', Icon: Film, accent: 'text-purple-400' };
    case 'philippines':
      return { gradient: 'from-blue-900/60 via-slate-900 to-red-950', Icon: Compass, accent: 'text-amber-400' };
    case 'objects':
      return { gradient: 'from-slate-800/80 via-slate-900 to-zinc-950', Icon: Package, accent: 'text-slate-300' };
    case 'mythology':
      return { gradient: 'from-yellow-900/60 via-slate-900 to-amber-950', Icon: Award, accent: 'text-yellow-400' };
    default:
      return { gradient: 'from-indigo-900/60 via-slate-900 to-slate-950', Icon: Sparkles, accent: 'text-indigo-300' };
  }
}

export const FloorVisualPrompt: React.FC<FloorVisualPromptProps> = ({
  categoryType,
  promptType,
  visualCode,
  imageUrl,
  prompt,
  hint,
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const { gradient, Icon, accent } = getCategoryVisualStyle(categoryType);

  if (promptType === 'flag') {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-4">
        <div
          className={`relative rounded-2xl overflow-hidden border-2 border-slate-700/90 shadow-2xl bg-slate-900 ${
            compact ? 'w-48 h-32' : 'w-72 sm:w-96 aspect-[3/2]'
          }`}
        >
          <FlagGraphic code={visualCode} />
        </div>
        <div className="text-center space-y-1.5">
          {hint && (
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-sky-300 bg-sky-500/15 border border-sky-400/30 rounded-md px-2.5 py-0.5">
              {hint}
            </span>
          )}
          <p className={`font-display font-bold text-white ${compact ? 'text-base' : 'text-xl sm:text-2xl'}`}>
            {prompt}
          </p>
        </div>
      </div>
    );
  }

  if (promptType === 'image' && imageUrl && !imgFailed) {
    return (
      <div className="w-full flex flex-col items-center justify-center gap-4">
        <div
          className={`relative rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-slate-950 ${
            compact ? 'w-56 h-36' : 'w-full max-w-md aspect-[16/10]'
          }`}
        >
          <img
            src={imageUrl}
            alt="Visual prompt"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="text-center space-y-1">
          {hint && (
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-amber-300 bg-amber-500/15 border border-amber-400/30 rounded-md px-2.5 py-0.5">
              {hint}
            </span>
          )}
          <p className={`font-display font-bold text-white ${compact ? 'text-base' : 'text-xl sm:text-2xl'}`}>
            {prompt}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-2xl border border-slate-700/80 bg-gradient-to-br ${gradient} p-6 sm:p-8 flex flex-col items-center justify-center text-center shadow-2xl ${
        compact ? 'min-h-[160px]' : 'min-h-[250px] sm:min-h-[290px]'
      }`}
    >
      <div
        className={`rounded-2xl bg-slate-950/60 border border-slate-700/70 flex items-center justify-center mb-4 ${
          compact ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'
        }`}
      >
        {promptType === 'clue' ? (
          <HelpCircle className={`${compact ? 'w-6 h-6' : 'w-9 h-9'} ${accent}`} />
        ) : (
          <Icon className={`${compact ? 'w-6 h-6' : 'w-9 h-9'} ${accent}`} />
        )}
      </div>

      {hint && (
        <div className="mb-2.5">
          <span className="text-xs font-bold uppercase tracking-widest text-slate-200 bg-slate-950/70 border border-slate-600/70 rounded-md px-3 py-1">
            {hint}
          </span>
        </div>
      )}

      <p
        className={`font-display font-bold text-white leading-snug max-w-2xl ${
          compact ? 'text-lg' : 'text-2xl sm:text-3xl md:text-4xl'
        }`}
      >
        {prompt}
      </p>
    </div>
  );
};
