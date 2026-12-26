import React, { useEffect, useState } from 'react';
import {
  Apple,
  Award,
  Bone,
  Car,
  Compass,
  Film,
  Fish,
  FlaskConical,
  Flag,
  Flower2,
  Gamepad2,
  Globe,
  Image as ImageIcon,
  Landmark,
  Mic2,
  Music,
  Package,
  PawPrint,
  Plane,
  Scale,
  Shirt,
  Sparkles,
  Sprout,
  Star,
  Tag,
  Trophy,
  Tv,
  Utensils,
} from 'lucide-react';
import type { FloorCategoryType, FloorPromptType } from '../types';
import { resolveAssetOrApiUrl } from '../utils/api';
import { renderFloorPicture } from './floorPictures';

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
    case 'AU':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#012169" />
          <line x1="0" y1="0" x2="140" y2="95" stroke="#ffffff" strokeWidth="18" />
          <line x1="140" y1="0" x2="0" y2="95" stroke="#ffffff" strokeWidth="18" />
          <line x1="0" y1="0" x2="140" y2="95" stroke="#c8102e" strokeWidth="9" />
          <line x1="140" y1="0" x2="0" y2="95" stroke="#c8102e" strokeWidth="9" />
          <rect x="57" width="26" height="95" fill="#ffffff" />
          <rect y="36" width="140" height="24" fill="#ffffff" />
          <rect x="62" width="16" height="95" fill="#c8102e" />
          <rect y="41" width="140" height="14" fill="#c8102e" />
          <circle cx="70" cy="146" r="14" fill="#ffffff" />
          {[
            [225, 42, 7],
            [196, 86, 7],
            [252, 82, 7],
            [225, 148, 8],
            [244, 112, 4.5],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#ffffff" />
          ))}
        </svg>
      );
    case 'NZ':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#012169" />
          <line x1="0" y1="0" x2="140" y2="95" stroke="#ffffff" strokeWidth="18" />
          <line x1="140" y1="0" x2="0" y2="95" stroke="#ffffff" strokeWidth="18" />
          <line x1="0" y1="0" x2="140" y2="95" stroke="#c8102e" strokeWidth="9" />
          <line x1="140" y1="0" x2="0" y2="95" stroke="#c8102e" strokeWidth="9" />
          <rect x="57" width="26" height="95" fill="#ffffff" />
          <rect y="36" width="140" height="24" fill="#ffffff" />
          <rect x="62" width="16" height="95" fill="#c8102e" />
          <rect y="41" width="140" height="14" fill="#c8102e" />
          {[
            [220, 44],
            [192, 84],
            [248, 80],
            [220, 152],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="9" fill="#cc142b" stroke="#ffffff" strokeWidth="3" />
          ))}
        </svg>
      );
    case 'NO':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ba0c2f" />
          <rect x="76" width="48" height="200" fill="#ffffff" />
          <rect y="76" width="300" height="48" fill="#ffffff" />
          <rect x="88" width="24" height="200" fill="#00205b" />
          <rect y="88" width="300" height="24" fill="#00205b" />
        </svg>
      );
    case 'FI':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <rect x="82" width="44" height="200" fill="#002f6c" />
          <rect y="78" width="300" height="44" fill="#002f6c" />
        </svg>
      );
    case 'DK':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#c8102e" />
          <rect x="82" width="32" height="200" fill="#ffffff" />
          <rect y="84" width="300" height="32" fill="#ffffff" />
        </svg>
      );
    case 'NL':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#ae1c28" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#21468b" />
        </svg>
      );
    case 'BE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#000000" />
          <rect x="100" width="100" height="200" fill="#fae042" />
          <rect x="200" width="100" height="200" fill="#ed2939" />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="120" height="200" fill="#006600" />
          <rect x="120" width="180" height="200" fill="#ff0000" />
          <circle cx="120" cy="100" r="38" fill="#ffff00" stroke="#b45309" strokeWidth="3" />
          <rect x="106" y="84" width="28" height="32" rx="6" fill="#ffffff" stroke="#ff0000" strokeWidth="4" />
        </svg>
      );
    case 'IE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#169b62" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#ff883e" />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#ffffff" />
          <rect y="100" width="300" height="100" fill="#dc143c" />
        </svg>
      );
    case 'AT':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#ed2939" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#ed2939" />
        </svg>
      );
    case 'TR':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e30a17" />
          <circle cx="115" cy="100" r="48" fill="#ffffff" />
          <circle cx="128" cy="100" r="38" fill="#e30a17" />
          <polygon points="168,100 184,106 178,90 192,82 174,82 168,66 162,82 146,82 158,92 154,108" fill="#ffffff" />
        </svg>
      );
    case 'EG':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#ce1126" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#000000" />
          <polygon points="150,76 162,96 156,122 144,122 138,96" fill="#c09300" />
        </svg>
      );
    case 'ZA':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#e03c31" />
          <rect y="100" width="300" height="100" fill="#001489" />
          <polygon points="0,0 135,84 300,84 300,116 135,116 0,200" fill="#ffffff" />
          <polygon points="0,12 128,88 300,88 300,112 128,112 0,188" fill="#007749" />
          <polygon points="0,28 88,100 0,172" fill="#ffb81c" />
          <polygon points="0,42 70,100 0,158" fill="#000000" />
        </svg>
      );
    case 'KE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="60" fill="#000000" />
          <rect y="60" width="300" height="10" fill="#ffffff" />
          <rect y="70" width="300" height="60" fill="#bb0000" />
          <rect y="130" width="300" height="10" fill="#ffffff" />
          <rect y="140" width="300" height="60" fill="#006600" />
          <ellipse cx="150" cy="100" rx="22" ry="44" fill="#bb0000" stroke="#ffffff" strokeWidth="4" />
          <ellipse cx="150" cy="100" rx="8" ry="30" fill="#000000" />
        </svg>
      );
    case 'MA':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#c1272d" />
          <polygon points="150,54 164,96 206,96 172,120 184,160 150,136 116,160 128,120 94,96 136,96" fill="none" stroke="#006233" strokeWidth="8" strokeLinejoin="round" />
        </svg>
      );
    case 'NG':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#008751" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#008751" />
        </svg>
      );
    case 'CN':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ee1c25" />
          <polygon points="56,30 62,48 80,48 66,58 72,76 56,64 40,76 46,58 32,48 50,48" fill="#ffff00" />
          {[
            [98, 28],
            [114, 44],
            [114, 68],
            [98, 84],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="6.5" fill="#ffff00" />
          ))}
        </svg>
      );
    case 'VN':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#da251d" />
          <polygon points="150,44 164,86 208,86 172,112 186,154 150,128 114,154 128,112 92,86 136,86" fill="#ffff00" />
        </svg>
      );
    case 'MY':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={i * 14.3} width="300" height="14.3" fill="#cc0001" />
          ))}
          <rect width="144" height="106" fill="#010066" />
          <circle cx="60" cy="53" r="30" fill="#ffcc00" />
          <circle cx="70" cy="53" r="24" fill="#010066" />
          <circle cx="96" cy="53" r="14" fill="#ffcc00" />
        </svg>
      );
    case 'NP':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <polygon points="75,18 220,95 128,95 225,182 75,182" fill="#dc143c" stroke="#003893" strokeWidth="10" strokeLinejoin="round" />
          <circle cx="118" cy="70" r="14" fill="#ffffff" />
          <circle cx="118" cy="138" r="16" fill="#ffffff" />
        </svg>
      );
    case 'PK':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="75" height="200" fill="#ffffff" />
          <rect x="75" width="225" height="200" fill="#01411c" />
          <circle cx="188" cy="100" r="48" fill="#ffffff" />
          <circle cx="200" cy="90" r="40" fill="#01411c" />
          <polygon points="212,68 216,80 228,80 218,86 222,98 212,90 202,98 206,86 196,80 208,80" fill="#ffffff" />
        </svg>
      );
    case 'SA':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#006c35" />
          <path d="M68,140 H232" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
          <polygon points="232,140 218,132 218,148" fill="#ffffff" />
          <path d="M84,78 Q120,60 154,78 Q186,94 216,74 M90,98 Q150,90 210,98" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
        </svg>
      );
    case 'AE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect x="75" width="225" height="67" fill="#00732f" />
          <rect x="75" y="67" width="225" height="66" fill="#ffffff" />
          <rect x="75" y="133" width="225" height="67" fill="#000000" />
          <rect width="75" height="200" fill="#ff0000" />
        </svg>
      );
    case 'IL':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <rect y="20" width="300" height="26" fill="#0038b8" />
          <rect y="154" width="300" height="26" fill="#0038b8" />
          <polygon points="150,62 184,120 116,120" fill="none" stroke="#0038b8" strokeWidth="6" />
          <polygon points="150,138 184,80 116,80" fill="none" stroke="#0038b8" strokeWidth="6" />
        </svg>
      );
    case 'PE':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#d91023" />
          <rect x="100" width="100" height="200" fill="#ffffff" />
          <rect x="200" width="100" height="200" fill="#d91023" />
        </svg>
      );
    case 'CL':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#ffffff" />
          <rect y="100" width="300" height="100" fill="#d52b1e" />
          <rect width="100" height="100" fill="#0039a6" />
          <polygon points="50,24 57,44 78,44 61,56 67,76 50,64 33,76 39,56 22,44 43,44" fill="#ffffff" />
        </svg>
      );
    case 'CO':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#fcd116" />
          <rect y="100" width="300" height="50" fill="#003893" />
          <rect y="150" width="300" height="50" fill="#ce1126" />
        </svg>
      );
    case 'CU':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#002a8f" />
          <rect y="40" width="300" height="40" fill="#ffffff" />
          <rect y="120" width="300" height="40" fill="#ffffff" />
          <polygon points="0,0 130,100 0,200" fill="#cf142b" />
          <polygon points="48,74 55,94 74,94 59,104 65,124 48,112 31,124 37,104 22,94 41,94" fill="#ffffff" />
        </svg>
      );
    case 'JM':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#009b3a" />
          <polygon points="0,24 120,100 0,176" fill="#000000" />
          <polygon points="300,24 180,100 300,176" fill="#000000" />
          <line x1="0" y1="0" x2="300" y2="200" stroke="#fed100" strokeWidth="26" />
          <line x1="300" y1="0" x2="0" y2="200" stroke="#fed100" strokeWidth="26" />
        </svg>
      );
    case 'IS':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#02529c" />
          <rect x="76" width="44" height="200" fill="#ffffff" />
          <rect y="78" width="300" height="44" fill="#ffffff" />
          <rect x="86" width="24" height="200" fill="#dc1e35" />
          <rect y="88" width="300" height="24" fill="#dc1e35" />
        </svg>
      );
    case 'CZ':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="100" fill="#ffffff" />
          <rect y="100" width="300" height="100" fill="#d7141a" />
          <polygon points="0,0 140,100 0,200" fill="#11457e" />
        </svg>
      );
    case 'HU':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="67" fill="#cd2a3e" />
          <rect y="67" width="300" height="66" fill="#ffffff" />
          <rect y="133" width="300" height="67" fill="#436f4d" />
        </svg>
      );
    case 'RO':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="100" height="200" fill="#002b7f" />
          <rect x="100" width="100" height="200" fill="#fcd116" />
          <rect x="200" width="100" height="200" fill="#ce1126" />
        </svg>
      );
    case 'TW':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fe0000" />
          <rect width="140" height="100" fill="#000095" />
          <circle cx="70" cy="50" r="26" fill="#ffffff" />
          <circle cx="70" cy="50" r="18" fill="#000095" />
          <circle cx="70" cy="50" r="14" fill="#ffffff" />
        </svg>
      );
    default:
      return (
        <div className="w-full h-full bg-slate-800 flex flex-col items-center justify-center text-amber-400 gap-2">
          <Flag className="w-14 h-14" />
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
    case 'fruits_veggies':
      return { gradient: 'from-lime-900/60 via-slate-900 to-emerald-950', Icon: Apple, accent: 'text-lime-400' };
    case 'animals':
      return { gradient: 'from-emerald-900/60 via-slate-900 to-teal-950', Icon: PawPrint, accent: 'text-emerald-400' };
    case 'sea_creatures':
      return { gradient: 'from-cyan-900/60 via-slate-900 to-blue-950', Icon: Fish, accent: 'text-cyan-400' };
    case 'brands':
      return { gradient: 'from-violet-900/60 via-slate-900 to-fuchsia-950', Icon: Tag, accent: 'text-violet-400' };
    case 'music':
      return { gradient: 'from-pink-900/60 via-slate-900 to-rose-950', Icon: Music, accent: 'text-pink-400' };
    case 'science':
      return { gradient: 'from-cyan-900/60 via-slate-900 to-blue-950', Icon: FlaskConical, accent: 'text-cyan-400' };
    case 'sports':
      return { gradient: 'from-lime-900/50 via-slate-900 to-emerald-950', Icon: Trophy, accent: 'text-lime-400' };
    case 'vehicles':
      return { gradient: 'from-blue-900/60 via-slate-900 to-slate-950', Icon: Car, accent: 'text-sky-400' };
    case 'movies':
      return { gradient: 'from-purple-900/60 via-slate-900 to-indigo-950', Icon: Film, accent: 'text-purple-400' };
    case 'philippines':
      return { gradient: 'from-blue-900/60 via-slate-900 to-red-950', Icon: Compass, accent: 'text-amber-400' };
    case 'objects':
      return { gradient: 'from-slate-800/80 via-slate-900 to-zinc-950', Icon: Package, accent: 'text-slate-300' };
    case 'mythology':
      return { gradient: 'from-yellow-900/60 via-slate-900 to-amber-950', Icon: Award, accent: 'text-yellow-400' };
    case 'nature':
      return { gradient: 'from-green-900/60 via-slate-900 to-teal-950', Icon: Flower2, accent: 'text-emerald-300' };
    case 'clothing':
      return { gradient: 'from-rose-900/60 via-slate-900 to-purple-950', Icon: Shirt, accent: 'text-rose-300' };
    case 'dinosaurs':
      return { gradient: 'from-amber-950/70 via-slate-900 to-stone-950', Icon: Bone, accent: 'text-amber-300' };
    case 'ph_politics':
      return { gradient: 'from-blue-950/80 via-slate-900 to-red-950', Icon: Scale, accent: 'text-amber-300' };
    case 'opm':
      return { gradient: 'from-fuchsia-950/80 via-slate-900 to-indigo-950', Icon: Mic2, accent: 'text-fuchsia-300' };
    case 'celebrities':
      return { gradient: 'from-amber-900/70 via-slate-900 to-rose-950', Icon: Star, accent: 'text-amber-300' };
    case 'travel':
      return { gradient: 'from-sky-950/80 via-slate-900 to-teal-950', Icon: Plane, accent: 'text-sky-300' };
    case 'anime':
      return { gradient: 'from-violet-950/80 via-slate-900 to-pink-950', Icon: Sparkles, accent: 'text-pink-300' };
    case 'kpop_kdrama':
      return { gradient: 'from-pink-950/80 via-slate-900 to-purple-950', Icon: Tv, accent: 'text-pink-300' };
    case 'gaming':
      return { gradient: 'from-emerald-950/80 via-slate-900 to-cyan-950', Icon: Gamepad2, accent: 'text-emerald-300' };
    case 'ph_agriculture':
      return { gradient: 'from-green-950/80 via-slate-900 to-lime-950', Icon: Sprout, accent: 'text-lime-300' };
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
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  useEffect(() => {
    setImgFailed(false);
    setImgLoaded(false);
  }, [imageUrl, visualCode, promptType]);

  const frameSize = compact
    ? 'w-full max-w-[260px] aspect-[3/2]'
    : 'w-full max-w-xl aspect-[3/2]';

  // 1. Flag picture card (no readable text)
  if (promptType === 'flag') {
    return (
      <div className="w-full flex items-center justify-center">
        <div
          className={`relative rounded-2xl overflow-hidden border-2 border-slate-600/80 shadow-2xl bg-slate-900 ${frameSize}`}
        >
          <FlagGraphic code={visualCode} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/25" />
        </div>
      </div>
    );
  }

  const resolvedImageUrl = resolveAssetOrApiUrl(imageUrl);

  // 2. Real photograph, Wikimedia proxy, uploaded photo, or SVG data URL (no readable text)
  if (resolvedImageUrl && !imgFailed) {
    return (
      <div className="w-full flex items-center justify-center">
        <div
          className={`relative rounded-2xl overflow-hidden border-2 border-cyan-500/35 shadow-2xl bg-slate-950 ${frameSize}`}
        >
          {/* Ambient blurred backdrop prevents harsh letterbox bars */}
          <img
            src={resolvedImageUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 transition-opacity duration-200 ${
              imgLoaded ? 'opacity-45' : 'opacity-0'
            }`}
          />
          {!imgLoaded && (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800/80 to-slate-950 animate-pulse flex items-center justify-center">
              <ImageIcon className="w-10 h-10 text-slate-600" />
            </div>
          )}
          <img
            src={resolvedImageUrl}
            alt={prompt || 'Picture prompt'}
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`relative z-10 w-full h-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)] transition-opacity duration-200 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div className="pointer-events-none absolute inset-0 z-20 ring-1 ring-inset ring-white/10 rounded-2xl" />
        </div>
      </div>
    );
  }

  // 3. Built-in studio vector picture card / brand emblem (no readable text)
  const pictureGraphic = renderFloorPicture(visualCode);
  if (pictureGraphic) {
    return (
      <div className="w-full flex items-center justify-center">
        <div
          className={`relative rounded-2xl overflow-hidden border-2 border-slate-600/80 shadow-2xl bg-slate-950 ${frameSize}`}
        >
          {pictureGraphic}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/10" />
        </div>
      </div>
    );
  }

  // 4. Clean visual fallback if an older custom item has no picture/flag assigned yet
  const { gradient, Icon, accent } = getCategoryVisualStyle(categoryType);
  return (
    <div
      className={`w-full rounded-2xl border border-slate-700/80 bg-gradient-to-br ${gradient} p-6 flex flex-col items-center justify-center text-center shadow-2xl ${
        compact ? 'min-h-[160px]' : 'min-h-[250px] sm:min-h-[290px]'
      }`}
    >
      <div
        className={`rounded-2xl bg-slate-950/60 border border-slate-700/70 flex items-center justify-center mb-3 ${
          compact ? 'w-12 h-12' : 'w-16 h-16 sm:w-20 sm:h-20'
        }`}
      >
        {imageUrl && imgFailed ? (
          <ImageIcon className={`${compact ? 'w-6 h-6' : 'w-9 h-9'} text-rose-400`} />
        ) : (
          <Icon className={`${compact ? 'w-6 h-6' : 'w-9 h-9'} ${accent}`} />
        )}
      </div>
      {prompt && (
        <p
          className={`font-display font-bold text-white leading-snug max-w-xl ${
            compact ? 'text-base' : 'text-xl sm:text-2xl'
          }`}
        >
          {prompt}
        </p>
      )}
    </div>
  );
};
