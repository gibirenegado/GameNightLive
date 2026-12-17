import React from 'react';

export function renderFloorPicturePart1(code: string): React.ReactNode | null {
  switch (code) {
    // ==================== FAMOUS LANDMARKS (14) ====================
    case 'landmark_eiffel':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="skyEf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e3a8a" />
              <stop offset="65%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#fde68a" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#skyEf)" />
          <circle cx="240" cy="48" r="20" fill="#fef08a" opacity="0.85" />
          <rect y="172" width="300" height="28" fill="#15803d" />
          <rect x="82" y="172" width="136" height="28" fill="#d6d3d1" opacity="0.5" />
          <path d="M146,16 L154,16 L158,70 L166,112 L182,144 L204,172 L174,172 Q150,146 126,172 L96,172 L118,144 L134,112 L142,70 Z" fill="#44403c" />
          <polygon points="148,18 152,18 156,110 144,110" fill="#78716c" opacity="0.35" />
          <rect x="132" y="108" width="36" height="7" rx="1" fill="#292524" />
          <rect x="120" y="140" width="60" height="8" rx="1" fill="#292524" />
          <line x1="150" y1="4" x2="150" y2="18" stroke="#292524" strokeWidth="3" />
          <ellipse cx="45" cy="170" rx="28" ry="16" fill="#166534" />
          <ellipse cx="255" cy="170" rx="28" ry="16" fill="#166534" />
        </svg>
      );

    case 'landmark_taj':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#bae6fd" />
          <rect y="155" width="300" height="45" fill="#e2e8f0" />
          <rect x="128" y="160" width="44" height="40" fill="#0284c7" opacity="0.55" />
          <rect x="46" y="74" width="10" height="81" fill="#f8fafc" stroke="#cbd5e1" />
          <polygon points="45,74 51,62 57,74" fill="#f8fafc" />
          <rect x="244" y="74" width="10" height="81" fill="#f8fafc" stroke="#cbd5e1" />
          <polygon points="243,74 249,62 255,74" fill="#f8fafc" />
          <rect x="78" y="92" width="8" height="63" fill="#f1f5f9" stroke="#cbd5e1" />
          <rect x="214" y="92" width="8" height="63" fill="#f1f5f9" stroke="#cbd5e1" />
          <rect x="92" y="95" width="116" height="60" fill="#ffffff" stroke="#cbd5e1" />
          <path d="M120,95 C115,62 140,48 150,36 C160,48 185,62 180,95 Z" fill="#ffffff" stroke="#cbd5e1" />
          <line x1="150" y1="22" x2="150" y2="36" stroke="#eab308" strokeWidth="3" />
          <path d="M100,95 C98,80 110,74 114,68 C118,74 130,80 128,95 Z" fill="#f8fafc" stroke="#cbd5e1" />
          <path d="M172,95 C170,80 182,74 186,68 C190,74 202,80 200,95 Z" fill="#f8fafc" stroke="#cbd5e1" />
          <path d="M135,155 L135,122 Q150,104 165,122 L165,155 Z" fill="#475569" />
          <path d="M104,155 L104,132 Q112,122 120,132 L120,155 Z" fill="#64748b" />
          <path d="M180,155 L180,132 Q188,122 196,132 L196,155 Z" fill="#64748b" />
        </svg>
      );

    case 'landmark_colosseum':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#7dd3fc" />
          <rect y="160" width="300" height="40" fill="#65a30d" />
          <path d="M40,162 L40,70 L180,60 L215,92 L260,96 L260,162 Z" fill="#d6b48c" stroke="#a17c52" strokeWidth="2" />
          <path d="M180,60 L215,92 L260,96 L260,162 L180,162 Z" fill="#c29c70" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i}>
              <path d={`M${52 + i * 28},162 L${52 + i * 28},142 Q${60 + i * 28},133 ${68 + i * 28},142 L${68 + i * 28},162 Z`} fill="#451a03" />
              <path d={`M${52 + i * 28},130 L${52 + i * 28},112 Q${60 + i * 28},103 ${68 + i * 28},112 L${68 + i * 28},130 Z`} fill="#451a03" />
              {i < 5 && (
                <path d={`M${52 + i * 28},100 L${52 + i * 28},82 Q${60 + i * 28},74 ${68 + i * 28},82 L${68 + i * 28},100 Z`} fill="#451a03" />
              )}
            </g>
          ))}
        </svg>
      );

    case 'landmark_liberty':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0ea5e9" />
          <rect y="165" width="300" height="35" fill="#0369a1" />
          <rect x="115" y="148" width="70" height="35" fill="#94a3b8" stroke="#64748b" />
          <path d="M132,148 L138,76 L162,76 L168,148 Z" fill="#34d399" stroke="#059669" strokeWidth="2" />
          <path d="M138,84 L108,36 L118,34 L142,74 Z" fill="#34d399" />
          <circle cx="110" cy="30" r="8" fill="#fbbf24" />
          <polygon points="105,26 110,10 115,26" fill="#f97316" />
          <circle cx="150" cy="62" r="12" fill="#34d399" />
          <g stroke="#6ee7b7" strokeWidth="2.5">
            <line x1="150" y1="48" x2="150" y2="34" />
            <line x1="140" y1="51" x2="130" y2="40" />
            <line x1="160" y1="51" x2="170" y2="40" />
            <line x1="136" y1="58" x2="124" y2="54" />
            <line x1="164" y1="58" x2="176" y2="54" />
          </g>
          <rect x="158" y="88" width="14" height="18" rx="2" fill="#6ee7b7" />
        </svg>
      );

    case 'landmark_sydney':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#38bdf8" />
          <rect y="148" width="300" height="52" fill="#0284c7" />
          <rect x="30" y="138" width="240" height="14" fill="#cbd5e1" />
          <path d="M52,138 Q65,68 122,42 Q125,95 106,138 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M98,138 Q112,56 172,30 Q176,92 154,138 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M150,138 Q166,76 218,54 Q220,102 200,138 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M202,138 Q216,92 252,78 Q250,114 238,138 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M122,42 Q112,92 106,138" stroke="#64748b" strokeWidth="3" fill="none" />
          <path d="M172,30 Q162,88 154,138" stroke="#64748b" strokeWidth="3" fill="none" />
        </svg>
      );

    case 'landmark_machupicchu':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#93c5fd" />
          <polygon points="175,22 250,145 105,145" fill="#166534" />
          <polygon points="175,22 210,80 155,80" fill="#15803d" />
          <polygon points="0,105 90,72 190,140 0,200" fill="#22c55e" />
          <polygon points="130,145 300,85 300,200 100,200" fill="#15803d" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={30 + i * 18} y={115 + i * 16} width={135 - i * 10} height="10" fill="#a8a29e" stroke="#57534e" />
          ))}
          <rect x="64" y="95" width="26" height="20" fill="#d6d3d1" />
          <polygon points="62,95 77,82 92,95" fill="#78716c" />
          <ellipse cx="62" cy="48" rx="34" ry="12" fill="#ffffff" opacity="0.8" />
          <ellipse cx="235" cy="52" rx="38" ry="11" fill="#ffffff" opacity="0.7" />
        </svg>
      );

    case 'landmark_sphinx':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fcd34d" />
          <rect y="142" width="300" height="58" fill="#d97706" />
          <polygon points="180,45 275,142 95,142" fill="#b45309" />
          <polygon points="180,45 275,142 180,142" fill="#92400e" />
          <rect x="52" y="114" width="128" height="44" rx="14" fill="#d6a360" stroke="#92400e" strokeWidth="2" />
          <rect x="26" y="142" width="54" height="16" rx="6" fill="#d6a360" stroke="#92400e" strokeWidth="2" />
          <path d="M46,66 L88,66 L98,118 L36,118 Z" fill="#b45309" />
          <circle cx="67" cy="90" r="18" fill="#e7bc7e" />
          <line x1="56" y1="68" x2="48" y2="114" stroke="#1d4ed8" strokeWidth="4" />
          <line x1="78" y1="68" x2="86" y2="114" stroke="#1d4ed8" strokeWidth="4" />
          <rect x="64" y="106" width="6" height="12" fill="#92400e" />
        </svg>
      );

    case 'landmark_bigben':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#64748b" />
          <rect y="164" width="300" height="36" fill="#0f172a" />
          <rect x="40" y="138" width="180" height="30" fill="#b48a5a" />
          <rect x="124" y="64" width="52" height="106" fill="#d4a973" stroke="#92400e" strokeWidth="2" />
          <polygon points="122,64 150,12 178,64" fill="#1e293b" />
          <line x1="150" y1="4" x2="150" y2="15" stroke="#eab308" strokeWidth="3" />
          <rect x="129" y="72" width="42" height="42" rx="4" fill="#92400e" />
          <circle cx="150" cy="93" r="16" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
          <line x1="150" y1="93" x2="150" y2="81" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="150" y1="93" x2="160" y2="93" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );

    case 'landmark_greatwall':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#7dd3fc" />
          <path d="M0,125 Q80,75 160,115 T300,90 L300,200 L0,200 Z" fill="#15803d" />
          <path d="M0,165 Q95,120 175,130 T300,108" stroke="#a8a29e" strokeWidth="22" fill="none" />
          <path d="M0,156 Q95,111 175,121 T300,99" stroke="#e7e5e4" strokeWidth="5" strokeDasharray="10 6" fill="none" />
          <rect x="64" y="102" width="28" height="32" fill="#78716c" stroke="#44403c" />
          <rect x="184" y="96" width="32" height="36" fill="#78716c" stroke="#44403c" />
          <rect x="182" y="90" width="36" height="8" fill="#57534e" />
        </svg>
      );

    case 'landmark_goldengate':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#38bdf8" />
          <rect y="148" width="300" height="52" fill="#0369a1" />
          <rect y="128" width="300" height="8" fill="#dc2626" />
          <rect x="74" y="42" width="14" height="120" fill="#b91c1c" />
          <rect x="212" y="42" width="14" height="120" fill="#b91c1c" />
          <rect x="72" y="68" width="18" height="8" fill="#991b1b" />
          <rect x="210" y="68" width="18" height="8" fill="#991b1b" />
          <path d="M0,128 Q45,105 81,44 Q150,122 219,44 Q258,105 300,128" stroke="#ef4444" strokeWidth="4" fill="none" />
          {[30, 50, 105, 130, 150, 170, 195, 250, 270].map((x) => (
            <line key={x} x1={x} y1="88" x2={x} y2="128" stroke="#fca5a5" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'landmark_parthenon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#38bdf8" />
          <polygon points="0,165 60,145 240,145 300,165 300,200 0,200" fill="#78716c" />
          <rect x="44" y="136" width="212" height="12" fill="#e7e5e4" />
          <polygon points="38,76 150,36 262,76" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="2" />
          <rect x="48" y="76" width="204" height="10" fill="#d6d3d1" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x={56 + i * 25} y="86" width="12" height="50" fill="#fafaf9" stroke="#a8a29e" />
          ))}
        </svg>
      );

    case 'landmark_christ':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0284c7" />
          <polygon points="80,200 150,115 220,200" fill="#15803d" />
          <rect x="134" y="102" width="32" height="22" fill="#cbd5e1" />
          <rect x="142" y="42" width="16" height="60" fill="#f8fafc" />
          <rect x="90" y="48" width="120" height="10" rx="4" fill="#f8fafc" />
          <circle cx="150" cy="34" r="9" fill="#f8fafc" />
          <ellipse cx="62" cy="48" rx="34" ry="12" fill="#ffffff" opacity="0.65" />
          <ellipse cx="238" cy="64" rx="30" ry="10" fill="#ffffff" opacity="0.65" />
        </svg>
      );

    case 'landmark_pisa':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#7dd3fc" />
          <rect y="164" width="300" height="36" fill="#22c55e" />
          <g transform="translate(150,168) rotate(8)">
            <rect x="-26" y="-138" width="52" height="138" fill="#f5f5f4" stroke="#a8a29e" strokeWidth="2" />
            <rect x="-20" y="-154" width="40" height="16" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="2" />
            {[-120, -96, -72, -48, -24].map((y) => (
              <g key={y}>
                <line x1="-26" y1={y} x2="26" y2={y} stroke="#78716c" strokeWidth="2" />
                {[-16, -6, 6, 16].map((x) => (
                  <rect key={x} x={x - 3} y={y + 4} width="6" height="14" rx="3" fill="#64748b" />
                ))}
              </g>
            ))}
          </g>
        </svg>
      );

    case 'landmark_stonehenge':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f97316" />
          <circle cx="150" cy="130" r="70" fill="#fde047" opacity="0.6" />
          <rect y="148" width="300" height="52" fill="#3f6212" />
          <rect x="64" y="88" width="22" height="68" rx="3" fill="#57534e" />
          <rect x="98" y="88" width="22" height="68" rx="3" fill="#57534e" />
          <rect x="58" y="74" width="68" height="16" rx="3" fill="#78716c" />
          <rect x="136" y="78" width="24" height="78" rx="3" fill="#44403c" />
          <rect x="174" y="78" width="24" height="78" rx="3" fill="#44403c" />
          <rect x="130" y="64" width="74" height="16" rx="3" fill="#57534e" />
          <rect x="216" y="96" width="20" height="60" rx="3" fill="#57534e" />
        </svg>
      );

    // ==================== FOOD & CUISINE (14) ====================
    case 'food_sushi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          <rect x="35" y="42" width="230" height="118" rx="12" fill="#0f172a" stroke="#475569" strokeWidth="3" />
          <circle cx="95" cy="98" r="34" fill="#18181b" />
          <circle cx="95" cy="98" r="26" fill="#ffffff" />
          <circle cx="95" cy="98" r="11" fill="#f97316" />
          <circle cx="104" cy="92" r="5" fill="#4ade80" />
          <rect x="148" y="72" width="90" height="32" rx="14" fill="#ffffff" />
          <path d="M144,82 Q193,56 242,82 L236,96 Q193,84 150,96 Z" fill="#fb7185" />
          <line x1="164" y1="73" x2="174" y2="90" stroke="#ffe4e6" strokeWidth="2.5" />
          <line x1="188" y1="69" x2="198" y2="88" stroke="#ffe4e6" strokeWidth="2.5" />
          <line x1="212" y1="73" x2="222" y2="90" stroke="#ffe4e6" strokeWidth="2.5" />
          <line x1="60" y1="140" x2="250" y2="128" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="150" x2="250" y2="142" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'food_croissant':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <circle cx="150" cy="105" r="78" fill="#ffffff" stroke="#e2e8f0" strokeWidth="4" />
          <path d="M62,126 C70,68 122,48 150,48 C178,48 230,68 238,126 C214,132 198,112 184,102 C164,90 136,90 116,102 C102,112 86,132 62,126 Z" fill="#d97706" stroke="#92400e" strokeWidth="3" />
          <path d="M122,52 Q115,88 122,102" stroke="#92400e" strokeWidth="3" fill="none" />
          <path d="M178,52 Q185,88 178,102" stroke="#92400e" strokeWidth="3" fill="none" />
          <path d="M92,72 Q96,98 104,112" stroke="#92400e" strokeWidth="3" fill="none" />
          <path d="M208,72 Q204,98 196,112" stroke="#92400e" strokeWidth="3" fill="none" />
          <ellipse cx="150" cy="70" rx="22" ry="12" fill="#f59e0b" />
        </svg>
      );

    case 'food_taco':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffedd5" />
          <path d="M54,138 A96,86 0 0,1 246,138 Z" fill="#22c55e" />
          <circle cx="96" cy="86" r="14" fill="#ef4444" />
          <circle cx="145" cy="74" r="14" fill="#ef4444" />
          <circle cx="195" cy="88" r="14" fill="#ef4444" />
          <path d="M80,96 Q150,62 220,96" stroke="#facc15" strokeWidth="8" strokeDasharray="12 6" fill="none" />
          <path d="M52,146 A98,74 0 0,1 248,146 L236,154 L64,154 Z" fill="#f59e0b" stroke="#b45309" strokeWidth="3" />
          <circle cx="105" cy="126" r="3" fill="#92400e" />
          <circle cx="142" cy="112" r="3" fill="#92400e" />
          <circle cx="185" cy="128" r="3" fill="#92400e" />
          <circle cx="160" cy="136" r="3" fill="#92400e" />
        </svg>
      );

    case 'food_lasagna':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef2f2" />
          <ellipse cx="150" cy="148" rx="108" ry="26" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="3" />
          <polygon points="75,78 225,78 225,146 75,146" fill="#dc2626" />
          <rect x="75" y="72" width="150" height="14" rx="5" fill="#fde047" />
          <rect x="75" y="96" width="150" height="8" fill="#fef08a" />
          <rect x="75" y="118" width="150" height="8" fill="#fef08a" />
          <ellipse cx="150" cy="68" rx="18" ry="8" fill="#16a34a" />
          <ellipse cx="165" cy="70" rx="14" ry="7" fill="#22c55e" />
        </svg>
      );

    case 'food_halohalo':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fae8ff" />
          <line x1="176" y1="16" x2="152" y2="120" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <path d="M108,58 L192,58 L178,162 L122,162 Z" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
          <rect x="132" y="162" width="36" height="10" fill="#bae6fd" />
          <ellipse cx="150" cy="176" rx="34" ry="8" fill="#0284c7" />
          <rect x="122" y="132" width="56" height="24" fill="#a855f7" opacity="0.65" />
          <circle cx="136" cy="126" r="7" fill="#ef4444" />
          <circle cx="155" cy="122" r="7" fill="#22c55e" />
          <circle cx="168" cy="130" r="6" fill="#eab308" />
          <path d="M106,62 Q150,24 194,62 Z" fill="#ffffff" />
          <circle cx="145" cy="44" r="18" fill="#9333ea" />
          <rect x="155" y="42" width="22" height="14" rx="4" fill="#f59e0b" />
        </svg>
      );

    case 'food_paella':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fff7ed" />
          <circle cx="52" cy="100" r="16" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle cx="248" cy="100" r="16" fill="none" stroke="#1e293b" strokeWidth="8" />
          <circle cx="150" cy="100" r="88" fill="#1e293b" />
          <circle cx="150" cy="100" r="78" fill="#facc15" />
          <path d="M110,72 Q132,58 140,84" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M175,68 Q198,84 180,104" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M112,126 Q135,142 154,122" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" fill="none" />
          <ellipse cx="156" cy="96" rx="16" ry="9" transform="rotate(-25 156 96)" fill="#0f172a" />
          <ellipse cx="110" cy="100" rx="14" ry="8" transform="rotate(20 110 100)" fill="#0f172a" />
          <circle cx="185" cy="128" r="14" fill="#fde047" stroke="#eab308" strokeWidth="2" />
          <circle cx="136" cy="98" r="4" fill="#16a34a" />
          <circle cx="164" cy="122" r="4" fill="#16a34a" />
          <circle cx="148" cy="70" r="4" fill="#16a34a" />
        </svg>
      );

    case 'food_pizza':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <circle cx="150" cy="100" r="80" fill="#d97706" />
          <circle cx="150" cy="100" r="68" fill="#fde047" />
          <circle cx="150" cy="100" r="62" fill="none" stroke="#dc2626" strokeWidth="4" opacity="0.6" />
          {[
            [122, 74], [174, 72], [116, 118], [154, 102], [184, 116], [148, 138],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="12" fill="#dc2626" />
          ))}
          <ellipse cx="144" cy="74" rx="8" ry="4" fill="#16a34a" />
          <ellipse cx="172" cy="96" rx="8" ry="4" fill="#16a34a" />
          <line x1="150" y1="20" x2="150" y2="180" stroke="#b45309" strokeWidth="2" />
          <line x1="70" y1="100" x2="230" y2="100" stroke="#b45309" strokeWidth="2" />
        </svg>
      );

    case 'food_pho':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ecfeff" />
          <path d="M74,88 C74,158 226,158 226,88 Z" fill="#0f172a" />
          <ellipse cx="150" cy="88" rx="76" ry="22" fill="#b45309" stroke="#334155" strokeWidth="4" />
          <path d="M100,90 Q125,74 150,90 T200,90" stroke="#fef9c3" strokeWidth="4" fill="none" />
          <path d="M110,98 Q140,84 185,96" stroke="#fef9c3" strokeWidth="4" fill="none" />
          <ellipse cx="132" cy="84" rx="18" ry="9" fill="#991b1b" />
          <ellipse cx="172" cy="86" rx="12" ry="7" fill="#22c55e" />
          <circle cx="154" cy="76" r="8" fill="#84cc16" />
          <line x1="190" y1="30" x2="136" y2="92" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
          <line x1="205" y1="36" x2="148" y2="94" stroke="#b45309" strokeWidth="5" strokeLinecap="round" />
          <path d="M126,56 Q120,42 128,28" stroke="#94a3b8" strokeWidth="3" fill="none" />
          <path d="M150,52 Q156,38 148,24" stroke="#94a3b8" strokeWidth="3" fill="none" />
        </svg>
      );

    case 'food_tiramisu':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f5f5f4" />
          <ellipse cx="150" cy="148" rx="102" ry="24" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="85" y="114" width="130" height="24" fill="#78350f" />
          <rect x="85" y="96" width="130" height="18" fill="#fef3c7" />
          <rect x="85" y="76" width="130" height="20" fill="#92400e" />
          <rect x="85" y="60" width="130" height="16" fill="#fef3c7" />
          <rect x="83" y="54" width="134" height="10" rx="4" fill="#451a03" />
          <ellipse cx="150" cy="48" rx="9" ry="6" fill="#292524" />
        </svg>
      );

    case 'food_hamburger':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef9c3" />
          <path d="M72,92 C72,38 228,38 228,92 Z" fill="#d97706" />
          {[115, 145, 175, 130, 162].map((x, i) => (
            <ellipse key={i} cx={x} cy={62 + (i % 2) * 10} rx="5" ry="2.5" fill="#fef3c7" />
          ))}
          <path d="M68,98 Q95,86 122,98 T176,98 T232,98" stroke="#22c55e" strokeWidth="10" fill="none" strokeLinecap="round" />
          <rect x="74" y="102" width="152" height="12" rx="4" fill="#ef4444" />
          <polygon points="82,114 218,114 195,128 150,118 105,128" fill="#facc15" />
          <rect x="72" y="118" width="156" height="22" rx="10" fill="#78350f" />
          <rect x="74" y="140" width="152" height="20" rx="8" fill="#d97706" />
        </svg>
      );

    case 'food_donut':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fce7f3" />
          <circle cx="150" cy="100" r="74" fill="#d97706" />
          <circle cx="150" cy="96" r="68" fill="#ec4899" />
          <circle cx="150" cy="100" r="24" fill="#fce7f3" stroke="#b45309" strokeWidth="4" />
          <line x1="112" y1="62" x2="124" y2="56" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
          <line x1="176" y1="54" x2="188" y2="62" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <line x1="196" y1="100" x2="192" y2="114" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <line x1="104" y1="112" x2="114" y2="122" stroke="#4ade80" strokeWidth="5" strokeLinecap="round" />
          <line x1="146" y1="146" x2="160" y2="144" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'food_padthai':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fffbeb" />
          <ellipse cx="150" cy="106" rx="105" ry="66" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
          <ellipse cx="145" cy="106" rx="74" ry="44" fill="#f59e0b" />
          <path d="M96,104 Q124,84 150,104 T200,98" stroke="#fef3c7" strokeWidth="4" fill="none" />
          <path d="M106,120 Q138,100 188,120" stroke="#fef3c7" strokeWidth="4" fill="none" />
          <circle cx="212" cy="108" r="14" fill="#84cc16" stroke="#3f6212" strokeWidth="2" />
          <path d="M116,88 Q138,72 148,94" stroke="#ef4444" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="176" cy="86" r="4" fill="#78350f" />
          <circle cx="164" cy="82" r="4" fill="#78350f" />
        </svg>
      );

    case 'food_bagel':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e0f2fe" />
          <ellipse cx="150" cy="112" rx="78" ry="58" fill="#b45309" />
          <ellipse cx="150" cy="100" rx="78" ry="56" fill="#d97706" />
          <ellipse cx="150" cy="100" rx="22" ry="16" fill="#e0f2fe" stroke="#92400e" strokeWidth="4" />
          {[
            [110, 74], [148, 56], [192, 74], [102, 114], [196, 118], [148, 140], [126, 62], [174, 134],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3.5" ry="2" fill="#fef3c7" />
          ))}
        </svg>
      );

    case 'food_guacamole':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fefce8" />
          <ellipse cx="78" cy="108" rx="34" ry="44" fill="#15803d" />
          <ellipse cx="78" cy="108" rx="26" ry="36" fill="#a3e635" />
          <circle cx="78" cy="116" r="13" fill="#78350f" />
          <path d="M126,104 C126,162 246,162 246,104 Z" fill="#292524" />
          <ellipse cx="186" cy="104" rx="60" ry="22" fill="#84cc16" stroke="#365314" strokeWidth="3" />
          <circle cx="172" cy="100" r="4" fill="#ef4444" />
          <circle cx="204" cy="106" r="4" fill="#ef4444" />
          <polygon points="158,98 182,58 198,96" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
          <polygon points="196,104 234,72 228,108" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
        </svg>
      );

    // ==================== WILD ANIMALS (14) ====================
    case 'animal_cheetah':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef08a" />
          <rect y="146" width="300" height="54" fill="#ca8a04" />
          <circle cx="150" cy="96" r="56" fill="#f59e0b" />
          <circle cx="106" cy="54" r="16" fill="#f59e0b" />
          <circle cx="194" cy="54" r="16" fill="#f59e0b" />
          <circle cx="106" cy="54" r="8" fill="#1c1917" />
          <circle cx="194" cy="54" r="8" fill="#1c1917" />
          <ellipse cx="150" cy="116" rx="28" ry="22" fill="#fef3c7" />
          <circle cx="130" cy="88" r="7" fill="#1c1917" />
          <circle cx="170" cy="88" r="7" fill="#1c1917" />
          <path d="M130,95 Q128,118 138,128" stroke="#1c1917" strokeWidth="4.5" fill="none" />
          <path d="M170,95 Q172,118 162,128" stroke="#1c1917" strokeWidth="4.5" fill="none" />
          <polygon points="142,108 158,108 150,118" fill="#1c1917" />
          {[[120, 68], [150, 62], [180, 68], [108, 92], [192, 92]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.5" fill="#1c1917" />
          ))}
        </svg>
      );

    case 'animal_penguin':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#bae6fd" />
          <rect y="152" width="300" height="48" fill="#ffffff" />
          <ellipse cx="150" cy="112" rx="42" ry="56" fill="#0f172a" />
          <ellipse cx="150" cy="120" rx="26" ry="42" fill="#ffffff" />
          <circle cx="150" cy="54" r="26" fill="#0f172a" />
          <ellipse cx="136" cy="58" rx="9" ry="7" fill="#f97316" />
          <ellipse cx="164" cy="58" rx="9" ry="7" fill="#f97316" />
          <circle cx="142" cy="48" r="3.5" fill="#ffffff" />
          <circle cx="158" cy="48" r="3.5" fill="#ffffff" />
          <polygon points="146,56 154,56 150,70" fill="#fb923c" />
          <ellipse cx="132" cy="168" rx="14" ry="5" fill="#f97316" />
          <ellipse cx="168" cy="168" rx="14" ry="5" fill="#f97316" />
        </svg>
      );

    case 'animal_octopus':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0369a1" />
          <path d="M150,104 C95,120 70,150 62,175" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M150,104 C115,130 98,162 104,182" stroke="#dc2626" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M150,104 C140,140 135,172 140,185" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M150,104 C170,140 180,172 178,184" stroke="#dc2626" strokeWidth="14" strokeLinecap="round" fill="none" />
          <path d="M150,104 C195,125 222,155 234,175" stroke="#ef4444" strokeWidth="14" strokeLinecap="round" fill="none" />
          <circle cx="150" cy="70" r="44" fill="#ef4444" />
          <circle cx="134" cy="76" r="8" fill="#ffffff" />
          <circle cx="166" cy="76" r="8" fill="#ffffff" />
          <circle cx="134" cy="76" r="4" fill="#0f172a" />
          <circle cx="166" cy="76" r="4" fill="#0f172a" />
          <circle cx="52" cy="48" r="6" fill="#7dd3fc" opacity="0.6" />
          <circle cx="242" cy="54" r="8" fill="#7dd3fc" opacity="0.6" />
        </svg>
      );

    case 'animal_koala':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dcfce7" />
          <line x1="20" y1="170" x2="280" y2="140" stroke="#78350f" strokeWidth="18" strokeLinecap="round" />
          <circle cx="96" cy="74" r="28" fill="#94a3b8" />
          <circle cx="204" cy="74" r="28" fill="#94a3b8" />
          <circle cx="96" cy="74" r="16" fill="#e2e8f0" />
          <circle cx="204" cy="74" r="16" fill="#e2e8f0" />
          <circle cx="150" cy="96" r="44" fill="#94a3b8" />
          <ellipse cx="150" cy="102" rx="12" ry="18" fill="#1e293b" />
          <circle cx="128" cy="88" r="5" fill="#0f172a" />
          <circle cx="172" cy="88" r="5" fill="#0f172a" />
        </svg>
      );

    case 'animal_giraffe':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <polygon points="124,200 134,70 166,70 176,200" fill="#fbbf24" />
          <circle cx="144" cy="130" r="10" fill="#92400e" />
          <circle cx="158" cy="162" r="11" fill="#92400e" />
          <circle cx="140" cy="176" r="8" fill="#92400e" />
          <circle cx="154" cy="102" r="8" fill="#92400e" />
          <line x1="138" y1="44" x2="134" y2="24" stroke="#92400e" strokeWidth="4" />
          <line x1="162" y1="44" x2="166" y2="24" stroke="#92400e" strokeWidth="4" />
          <circle cx="134" cy="22" r="5" fill="#78350f" />
          <circle cx="166" cy="22" r="5" fill="#78350f" />
          <ellipse cx="150" cy="64" rx="28" ry="22" fill="#fbbf24" />
          <ellipse cx="116" cy="54" rx="14" ry="6" fill="#f59e0b" />
          <ellipse cx="184" cy="54" rx="14" ry="6" fill="#f59e0b" />
          <circle cx="138" cy="58" r="4" fill="#0f172a" />
          <circle cx="162" cy="58" r="4" fill="#0f172a" />
          <ellipse cx="150" cy="78" rx="16" ry="10" fill="#fde68a" />
        </svg>
      );

    case 'animal_toucan':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#bbf7d0" />
          <ellipse cx="112" cy="118" rx="38" ry="52" fill="#0f172a" />
          <ellipse cx="120" cy="94" rx="20" ry="26" fill="#fde047" />
          <path d="M132,62 C182,56 232,76 236,104 L132,102 Z" fill="#f97316" />
          <path d="M204,76 C225,84 234,94 236,104 L208,103 Z" fill="#0f172a" />
          <circle cx="122" cy="76" r="5" fill="#38bdf8" />
          <circle cx="122" cy="76" r="2.5" fill="#0f172a" />
          <line x1="40" y1="168" x2="260" y2="168" stroke="#78350f" strokeWidth="10" />
        </svg>
      );

    case 'animal_narwhal':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0284c7" />
          <polygon points="184,96 286,74 184,104" fill="#fef3c7" stroke="#eab308" strokeWidth="1.5" />
          <ellipse cx="125" cy="108" rx="68" ry="34" fill="#64748b" />
          <polygon points="62,108 30,84 44,108 30,132" fill="#475569" />
          <circle cx="164" cy="102" r="4" fill="#0f172a" />
          <circle cx="120" cy="96" r="5" fill="#cbd5e1" />
          <circle cx="102" cy="110" r="6" fill="#cbd5e1" />
        </svg>
      );

    case 'animal_chameleon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ecfccb" />
          <line x1="24" y1="146" x2="276" y2="146" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <path d="M84,126 C84,78 166,74 188,108 L184,136 L104,136 Z" fill="#22c55e" />
          <path d="M88,126 C62,126 56,102 74,98 C86,96 90,112 78,114" stroke="#16a34a" strokeWidth="10" fill="none" strokeLinecap="round" />
          <polygon points="186,96 226,112 186,128" fill="#16a34a" />
          <circle cx="198" cy="108" r="8" fill="#fde047" />
          <circle cx="198" cy="108" r="3" fill="#0f172a" />
        </svg>
      );

    case 'animal_tarsier':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dcfce7" />
          <rect x="132" y="18" width="36" height="182" fill="#78350f" />
          <ellipse cx="150" cy="128" rx="34" ry="38" fill="#a16207" />
          <circle cx="150" cy="76" r="38" fill="#ca8a04" />
          <circle cx="132" cy="74" r="15" fill="#fef08a" stroke="#713f12" strokeWidth="2" />
          <circle cx="168" cy="74" r="15" fill="#fef08a" stroke="#713f12" strokeWidth="2" />
          <circle cx="132" cy="74" r="8" fill="#0f172a" />
          <circle cx="168" cy="74" r="8" fill="#0f172a" />
          <circle cx="130" cy="71" r="2.5" fill="#ffffff" />
          <circle cx="166" cy="71" r="2.5" fill="#ffffff" />
          <ellipse cx="106" cy="54" rx="14" ry="18" fill="#a16207" />
          <ellipse cx="194" cy="54" rx="14" ry="18" fill="#a16207" />
        </svg>
      );

    case 'animal_flamingo':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e0f2fe" />
          <rect y="156" width="300" height="44" fill="#38bdf8" />
          <line x1="150" y1="112" x2="150" y2="174" stroke="#fb7185" strokeWidth="5" />
          <path d="M150,118 L128,136 L146,144" stroke="#fb7185" strokeWidth="5" fill="none" />
          <ellipse cx="144" cy="100" rx="34" ry="22" fill="#f472b6" />
          <path d="M168,94 C188,68 158,42 174,28" stroke="#f472b6" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="178" cy="28" r="10" fill="#f472b6" />
          <path d="M186,28 L198,34 L188,42 Z" fill="#0f172a" />
        </svg>
      );

    case 'animal_rhino':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <rect y="156" width="300" height="44" fill="#84cc16" />
          <ellipse cx="134" cy="116" rx="68" ry="40" fill="#64748b" />
          <rect x="86" y="138" width="18" height="28" fill="#475569" />
          <rect x="164" y="138" width="18" height="28" fill="#475569" />
          <path d="M188,92 L242,108 L236,134 L184,128 Z" fill="#64748b" />
          <polygon points="236,108 256,74 222,102" fill="#f1f5f9" />
          <polygon points="214,98 222,80 204,96" fill="#e2e8f0" />
          <circle cx="206" cy="108" r="4" fill="#0f172a" />
        </svg>
      );

    case 'animal_sloth':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#d9f99d" />
          <line x1="20" y1="54" x2="280" y2="54" stroke="#78350f" strokeWidth="18" strokeLinecap="round" />
          <line x1="108" y1="56" x2="116" y2="98" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <line x1="186" y1="56" x2="178" y2="98" stroke="#78350f" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="148" cy="106" rx="44" ry="30" fill="#a16207" />
          <circle cx="192" cy="96" r="26" fill="#a16207" />
          <circle cx="194" cy="98" r="20" fill="#fef3c7" />
          <ellipse cx="185" cy="94" rx="7" ry="5" fill="#451a03" />
          <ellipse cx="205" cy="94" rx="7" ry="5" fill="#451a03" />
          <circle cx="195" cy="102" r="3.5" fill="#0f172a" />
        </svg>
      );

    case 'animal_hummingbird':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ecfeff" />
          <circle cx="228" cy="102" r="28" fill="#ef4444" />
          <circle cx="228" cy="102" r="10" fill="#fde047" />
          <line x1="146" y1="78" x2="216" y2="100" stroke="#0f172a" strokeWidth="4" />
          <ellipse cx="118" cy="96" rx="28" ry="16" transform="rotate(-24 118 96)" fill="#10b981" />
          <polygon points="94,106 60,136 86,122" fill="#047857" />
          <path d="M108,82 L72,30 L124,62 Z" fill="#34d399" opacity="0.85" />
          <circle cx="134" cy="76" r="14" fill="#059669" />
          <circle cx="138" cy="74" r="3" fill="#0f172a" />
        </svg>
      );

    case 'animal_whale':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0369a1" />
          <rect width="300" height="72" fill="#bae6fd" />
          <path d="M112,72 Q96,36 74,40" stroke="#ffffff" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M112,72 Q128,36 150,40" stroke="#ffffff" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M62,118 C62,74 166,72 222,108 L266,84 L250,114 L268,140 L220,124 C174,152 62,150 62,118 Z" fill="#1d4ed8" />
          <circle cx="88" cy="108" r="4" fill="#ffffff" />
        </svg>
      );

    // ==================== ICONIC BRANDS (14 — NO BRAND TEXT!) ====================
    case 'brand_nike':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#111827" />
          <path d="M68,94 C54,122 72,146 108,136 L246,72 L112,112 C90,118 76,112 86,88 Z" fill="#ffffff" />
        </svg>
      );

    case 'brand_mcdonalds':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#da291c" />
          <path d="M84,158 C84,56 124,42 150,118 C176,42 216,56 216,158" fill="none" stroke="#ffc72c" strokeWidth="18" strokeLinecap="round" />
        </svg>
      );

    case 'brand_apple':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          <path d="M152,58 C156,36 174,26 174,26 C174,46 158,58 152,58 Z" fill="#0f172a" />
          <path d="M150,68 C134,60 102,68 102,108 C102,144 126,168 142,168 C148,168 152,164 158,164 C164,164 168,168 176,168 C188,168 202,148 206,134 C180,124 182,88 204,80 C192,66 168,60 150,68 Z" fill="#0f172a" />
        </svg>
      );

    case 'brand_lego':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#eab308" />
          <rect x="66" y="76" width="168" height="80" rx="6" fill="#dc2626" stroke="#991b1b" strokeWidth="4" />
          {[94, 132, 170, 206].map((x) => (
            <rect key={x} x={x - 12} y="60" width="24" height="16" rx="3" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
          ))}
        </svg>
      );

    case 'brand_target':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <circle cx="150" cy="100" r="70" fill="#cc0000" />
          <circle cx="150" cy="100" r="46" fill="#ffffff" />
          <circle cx="150" cy="100" r="24" fill="#cc0000" />
        </svg>
      );

    case 'brand_starbucks':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="72" fill="#00704a" stroke="#ffffff" strokeWidth="5" />
          <circle cx="150" cy="102" r="22" fill="#ffffff" />
          <polygon points="130,78 140,60 150,74 160,60 170,78" fill="#ffffff" />
          <path d="M116,136 C116,110 128,108 134,124" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" fill="none" />
          <path d="M184,136 C184,110 172,108 166,124" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'brand_jollibee':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e11d48" />
          <path d="M108,68 C108,34 192,34 192,68 Z" fill="#ffffff" />
          <circle cx="150" cy="108" r="46" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
          <ellipse cx="150" cy="116" rx="34" ry="26" fill="#fde047" />
          <circle cx="136" cy="96" r="6" fill="#0f172a" />
          <circle cx="164" cy="96" r="6" fill="#0f172a" />
          <circle cx="122" cy="114" r="6" fill="#fb7185" />
          <circle cx="178" cy="114" r="6" fill="#fb7185" />
          <path d="M134,122 Q150,136 166,122" stroke="#0f172a" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'brand_amazon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#232f3e" />
          <rect x="64" y="42" width="172" height="116" rx="14" fill="#d97706" />
          <path d="M88,104 Q150,148 216,102" stroke="#111827" strokeWidth="10" fill="none" strokeLinecap="round" />
          <polygon points="204,92 224,96 218,116" fill="#111827" />
        </svg>
      );

    case 'brand_spotify':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <circle cx="150" cy="100" r="68" fill="#1db954" />
          <path d="M106,80 Q152,66 196,86" stroke="#090d16" strokeWidth="11" strokeLinecap="round" fill="none" />
          <path d="M114,102 Q152,90 188,108" stroke="#090d16" strokeWidth="9.5" strokeLinecap="round" fill="none" />
          <path d="M122,124 Q152,114 180,128" stroke="#090d16" strokeWidth="8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'brand_youtube':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          <rect x="58" y="46" width="184" height="108" rx="28" fill="#ff0000" />
          <polygon points="132,74 132,126 182,100" fill="#ffffff" />
        </svg>
      );

    case 'brand_pepsi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="68" fill="#ffffff" />
          <path d="M84,96 A66,66 0 0,1 214,82 Q152,112 84,96 Z" fill="#e11d48" />
          <path d="M86,114 Q152,134 216,102 A66,66 0 0,1 86,114 Z" fill="#1d4ed8" />
        </svg>
      );

    case 'brand_adidas':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <polygon points="74,148 96,120 120,148" fill="#0f172a" />
          <polygon points="116,148 152,92 178,148" fill="#0f172a" />
          <polygon points="164,148 212,62 242,148" fill="#0f172a" />
        </svg>
      );

    case 'brand_audi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {[90, 130, 170, 210].map((cx) => (
            <circle key={cx} cx={cx} cy="100" r="30" fill="none" stroke="#e2e8f0" strokeWidth="8" />
          ))}
        </svg>
      );

    case 'brand_mastercard':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="122" cy="100" r="52" fill="#eb001b" />
          <circle cx="178" cy="100" r="52" fill="#f79e1b" opacity="0.88" />
        </svg>
      );

    default:
      return null;
  }
}
