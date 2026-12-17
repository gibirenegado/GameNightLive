import React from 'react';

export function renderBrandEmblem(code: string): React.ReactNode | null {
  switch (code) {
    case 'brand_nike':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="bnk_bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
            <linearGradient id="bnk_sw" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#bnk_bg)" />
          <circle cx="150" cy="100" r="85" fill="#1e293b" opacity="0.35" />
          <path d="M84,66 C66,94 64,122 84,132 C106,142 150,120 242,74 C156,104 110,114 96,104 C86,96 86,82 84,66 Z" fill="url(#bnk_sw)" />
        </svg>
      );

    case 'brand_mcdonalds':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <radialGradient id="bmc_bg" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
            <linearGradient id="bmc_g" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#bmc_bg)" />
          <path d="M82,162 C82,78 106,40 124,40 C140,40 150,74 150,114 C150,74 160,40 176,40 C194,40 218,78 218,162" fill="none" stroke="url(#bmc_g)" strokeWidth="20" strokeLinecap="round" />
        </svg>
      );

    case 'brand_apple':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <radialGradient id="bap_bg" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#090d16" />
            </radialGradient>
            <linearGradient id="bap_al" x1="0" y1="0" x2="0.8" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="55%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#bap_bg)" />
          <path d="M152,58 C156,42 169,30 183,28 C184,42 172,56 152,58 Z" fill="url(#bap_al)" />
          <path d="M148,66 C133,66 122,58 110,58 C88,58 72,78 72,106 C72,138 96,172 115,172 C126,172 132,165 146,165 C160,165 166,172 177,172 C194,172 212,148 217,128 C196,120 192,90 212,78 C202,65 186,58 174,58 C163,58 156,66 148,66 Z" fill="url(#bap_al)" />
        </svg>
      );

    case 'brand_lego':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dc2626" />
          <rect x="65" y="64" width="170" height="92" rx="10" fill="#facc15" stroke="#991b1b" strokeWidth="5" />
          {[94, 150, 206].map((cx) => (
            <g key={cx}>
              <rect x={cx - 18} y="44" width="36" height="22" rx="4" fill="#fde047" stroke="#991b1b" strokeWidth="4" />
              <ellipse cx={cx} cy="45" rx="18" ry="5" fill="#fef08a" />
            </g>
          ))}
          <circle cx="110" cy="110" r="14" fill="#ef4444" />
          <circle cx="150" cy="110" r="14" fill="#2563eb" />
          <circle cx="190" cy="110" r="14" fill="#16a34a" />
        </svg>
      );

    case 'brand_target':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          <circle cx="150" cy="100" r="78" fill="#cc0000" />
          <circle cx="150" cy="100" r="52" fill="#ffffff" />
          <circle cx="150" cy="100" r="26" fill="#cc0000" />
        </svg>
      );

    case 'brand_starbucks':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <radialGradient id="bsb_g" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022c22" />
            </radialGradient>
          </defs>
          <rect width="300" height="200" fill="url(#bsb_g)" />
          <circle cx="150" cy="100" r="76" fill="#00704a" stroke="#ffffff" strokeWidth="4" />
          <circle cx="150" cy="100" r="62" fill="#00704a" stroke="#a7f3d0" strokeWidth="2" />
          <polygon points="150,42 155,56 170,56 158,64 162,78 150,70 138,78 142,64 130,56 145,56" fill="#ffffff" />
          <circle cx="150" cy="102" r="22" fill="#ffffff" />
          <path d="M120,145 Q150,115 180,145" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
          <path d="M106,122 Q124,102 128,136" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
          <path d="M194,122 Q176,102 172,136" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'brand_jollibee':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dc2626" />
          <circle cx="150" cy="106" r="64" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
          <path d="M110,68 C110,42 190,42 190,68 L182,80 L118,80 Z" fill="#ffffff" />
          <ellipse cx="150" cy="112" rx="42" ry="34" fill="#fde68a" />
          <circle cx="136" cy="104" r="6" fill="#111827" />
          <circle cx="164" cy="104" r="6" fill="#111827" />
          <path d="M132,124 Q150,138 168,124" stroke="#b91c1c" strokeWidth="5" fill="none" strokeLinecap="round" />
          <line x1="136" y1="62" x2="122" y2="38" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          <line x1="164" y1="62" x2="178" y2="38" stroke="#111827" strokeWidth="4" strokeLinecap="round" />
          <circle cx="120" cy="36" r="5" fill="#facc15" />
          <circle cx="180" cy="36" r="5" fill="#facc15" />
        </svg>
      );

    case 'brand_amazon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <rect x="75" y="42" width="150" height="116" rx="16" fill="#c28e5c" />
          <rect x="75" y="42" width="150" height="22" rx="8" fill="#d4a373" />
          <line x1="150" y1="42" x2="150" y2="80" stroke="#9a6b3e" strokeWidth="4" />
          <path d="M98,116 Q150,148 202,114" fill="none" stroke="#ff9900" strokeWidth="10" strokeLinecap="round" />
          <polygon points="208,108 192,107 202,126" fill="#ff9900" />
        </svg>
      );

    case 'brand_spotify':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <circle cx="150" cy="100" r="74" fill="#1ed760" />
          <path d="M104,80 Q152,66 196,86" fill="none" stroke="#090d16" strokeWidth="11" strokeLinecap="round" />
          <path d="M112,104 Q152,92 188,109" fill="none" stroke="#090d16" strokeWidth="9" strokeLinecap="round" />
          <path d="M120,126 Q152,116 180,130" fill="none" stroke="#090d16" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );

    case 'brand_youtube':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#111827" />
          <rect x="60" y="42" width="180" height="116" rx="28" fill="#ff0000" />
          <polygon points="130,72 130,128 184,100" fill="#ffffff" />
        </svg>
      );

    case 'brand_pepsi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="74" fill="#ffffff" />
          <clipPath id="bp_clip">
            <circle cx="150" cy="100" r="68" />
          </clipPath>
          <g clipPath="url(#bp_clip)">
            <path d="M70,30 H230 V106 Q165,78 70,124 Z" fill="#e32934" />
            <path d="M70,136 Q165,112 230,78 V180 H70 Z" fill="#004b93" />
          </g>
        </svg>
      );

    case 'brand_adidas':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <polygon points="80,155 110,155 96,112 68,125" fill="#ffffff" />
          <polygon points="122,155 152,155 130,82 102,95" fill="#ffffff" />
          <polygon points="164,155 194,155 164,50 136,64" fill="#ffffff" />
        </svg>
      );

    case 'brand_audi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {[82, 126, 170, 214].map((cx) => (
            <circle key={cx} cx={cx} cy="100" r="30" fill="none" stroke="#e2e8f0" strokeWidth="7" />
          ))}
        </svg>
      );

    case 'brand_mastercard':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="118" cy="100" r="56" fill="#eb001b" />
          <circle cx="182" cy="100" r="56" fill="#f79e1b" fillOpacity="0.88" />
        </svg>
      );

    case 'brand_mercedes':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <circle cx="150" cy="100" r="70" fill="none" stroke="#cbd5e1" strokeWidth="8" />
          <polygon points="150,32 158,96 150,104 142,96" fill="#e2e8f0" />
          <polygon points="209,134 148,104 150,96 160,94" fill="#94a3b8" />
          <polygon points="91,134 152,104 150,96 140,94" fill="#e2e8f0" />
        </svg>
      );

    case 'brand_bmw':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="74" fill="#111827" stroke="#e2e8f0" strokeWidth="6" />
          <circle cx="150" cy="100" r="46" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
          <path d="M150,54 A46,46 0 0,0 104,100 L150,100 Z" fill="#0066b1" />
          <path d="M150,146 A46,46 0 0,0 196,100 L150,100 Z" fill="#0066b1" />
        </svg>
      );

    case 'brand_ferrari':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#991b1b" />
          <path d="M98,40 H202 V120 Q202,162 150,178 Q98,162 98,120 Z" fill="#facc15" stroke="#111827" strokeWidth="4" />
          <rect x="98" y="30" width="35" height="12" fill="#16a34a" />
          <rect x="133" y="30" width="34" height="12" fill="#ffffff" />
          <rect x="167" y="30" width="35" height="12" fill="#dc2626" />
          {/* Prancing horse silhouette */}
          <path d="M138,154 L145,122 L126,112 L134,96 L154,90 L160,68 L174,64 L168,80 L176,94 L162,110 L174,140 L164,144 L154,122 L148,154 Z" fill="#111827" />
        </svg>
      );

    case 'brand_toyota':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#111827" />
          <ellipse cx="150" cy="100" rx="82" ry="56" fill="none" stroke="#e2e8f0" strokeWidth="9" />
          <ellipse cx="150" cy="76" rx="54" ry="20" fill="none" stroke="#e2e8f0" strokeWidth="8" />
          <ellipse cx="150" cy="100" rx="22" ry="52" fill="none" stroke="#e2e8f0" strokeWidth="8" />
        </svg>
      );

    case 'brand_mitsubishi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <polygon points="150,28 176,74 150,118 124,74" fill="#e60012" />
          <polygon points="150,118 98,118 72,162 124,162" fill="#e60012" />
          <polygon points="150,118 202,118 228,162 176,162" fill="#e60012" />
        </svg>
      );

    case 'brand_subaru':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <ellipse cx="150" cy="100" rx="92" ry="56" fill="#003399" stroke="#cbd5e1" strokeWidth="7" />
          {[
            [112, 96, 18],
            [156, 76, 9],
            [184, 84, 9],
            [168, 108, 9],
            [196, 108, 9],
            [152, 126, 9],
          ].map(([cx, cy, s], idx) => (
            <polygon
              key={idx}
              points={`${cx},${cy - s} ${cx + s * 0.25},${cy - s * 0.25} ${cx + s},${cy} ${cx + s * 0.25},${cy + s * 0.25} ${cx},${cy + s} ${cx - s * 0.25},${cy + s * 0.25} ${cx - s},${cy} ${cx - s * 0.25},${cy - s * 0.25}`}
              fill="#f8fafc"
            />
          ))}
        </svg>
      );

    case 'brand_shell':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <path d="M122,164 L178,164 L186,144 L214,126 L220,92 L198,52 L150,36 L102,52 L80,92 L86,126 L114,144 Z" fill="#facc15" stroke="#dc2626" strokeWidth="10" strokeLinejoin="round" />
          {[-45, -26, -8, 8, 26, 45].map((a) => (
            <line key={a} x1="150" y1="150" x2={150 + a * 1.1} y2="62" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" />
          ))}
        </svg>
      );

    case 'brand_olympics':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <circle cx="88" cy="84" r="28" fill="none" stroke="#0081c8" strokeWidth="7" />
          <circle cx="150" cy="84" r="28" fill="none" stroke="#000000" strokeWidth="7" />
          <circle cx="212" cy="84" r="28" fill="none" stroke="#ee334e" strokeWidth="7" />
          <circle cx="119" cy="112" r="28" fill="none" stroke="#fcb131" strokeWidth="7" />
          <circle cx="181" cy="112" r="28" fill="none" stroke="#00a651" strokeWidth="7" />
        </svg>
      );

    case 'brand_playstation':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <polygon points="72,118 96,74 120,118" fill="none" stroke="#2dd4bf" strokeWidth="9" strokeLinejoin="round" />
          <circle cx="150" cy="96" r="22" fill="none" stroke="#fb7185" strokeWidth="9" />
          <line x1="186" y1="76" x2="226" y2="116" stroke="#60a5fa" strokeWidth="9" strokeLinecap="round" />
          <line x1="226" y1="76" x2="186" y2="116" stroke="#60a5fa" strokeWidth="9" strokeLinecap="round" />
          <rect x="130" y="136" width="40" height="40" rx="4" fill="none" stroke="#f472b6" strokeWidth="8" />
        </svg>
      );

    case 'brand_xbox':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#052e16" />
          <circle cx="150" cy="100" r="70" fill="#107c10" />
          <path d="M106,56 Q150,94 194,148" fill="none" stroke="#ecfccb" strokeWidth="16" strokeLinecap="round" />
          <path d="M194,56 Q150,94 106,148" fill="none" stroke="#ecfccb" strokeWidth="16" strokeLinecap="round" />
        </svg>
      );

    case 'brand_nintendo':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e60012" />
          <path d="M98,42 H140 V158 H98 C82,158 72,146 72,130 V70 C72,54 82,42 98,42 Z" fill="none" stroke="#ffffff" strokeWidth="10" />
          <circle cx="106" cy="82" r="12" fill="#ffffff" />
          <path d="M162,42 H202 C218,42 228,54 228,70 V130 C228,146 218,158 202,158 H162 Z" fill="#ffffff" />
          <circle cx="195" cy="116" r="12" fill="#e60012" />
        </svg>
      );

    case 'brand_pokeball':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="70" fill="#ffffff" stroke="#111827" strokeWidth="8" />
          <path d="M80,100 A70,70 0 0,1 220,100 Z" fill="#ef4444" stroke="#111827" strokeWidth="8" />
          <rect x="80" y="93" width="140" height="14" fill="#111827" />
          <circle cx="150" cy="100" r="22" fill="#ffffff" stroke="#111827" strokeWidth="8" />
          <circle cx="150" cy="100" r="9" fill="#e2e8f0" />
        </svg>
      );

    case 'brand_batman':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <ellipse cx="150" cy="100" rx="108" ry="64" fill="#facc15" stroke="#111827" strokeWidth="6" />
          <path d="M56,98 C72,66 108,58 134,68 L138,52 L144,64 L156,64 L162,52 L166,68 C192,58 228,66 244,98 C222,94 210,108 204,126 C188,112 168,120 150,152 C132,120 112,112 96,126 C90,108 78,94 56,98 Z" fill="#111827" />
        </svg>
      );

    case 'brand_spiderman':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#b91c1c" />
          <circle cx="150" cy="100" r="76" fill="none" stroke="#111827" strokeWidth="3" />
          <ellipse cx="150" cy="112" rx="22" ry="30" fill="#111827" />
          <circle cx="150" cy="76" r="14" fill="#111827" />
          {[-1, 1].map((s) => (
            <g key={s} stroke="#111827" strokeWidth="6" fill="none" strokeLinecap="round">
              <path d={`M${150 + s * 16},84 L${150 + s * 56},44 L${150 + s * 68},24`} />
              <path d={`M${150 + s * 20},98 L${150 + s * 74},74`} />
              <path d={`M${150 + s * 20},114 L${150 + s * 74},136`} />
              <path d={`M${150 + s * 16},130 L${150 + s * 58},170`} />
            </g>
          ))}
        </svg>
      );

    case 'brand_instagram':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="big_g" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#facc15" />
              <stop offset="40%" stopColor="#ef4444" />
              <stop offset="75%" stopColor="#d946ef" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="#0f172a" />
          <rect x="82" y="32" width="136" height="136" rx="34" fill="url(#big_g)" />
          <rect x="98" y="48" width="104" height="104" rx="24" fill="none" stroke="#ffffff" strokeWidth="9" />
          <circle cx="150" cy="100" r="26" fill="none" stroke="#ffffff" strokeWidth="9" />
          <circle cx="184" cy="66" r="7" fill="#ffffff" />
        </svg>
      );

    case 'brand_tiktok':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#000000" />
          <g transform="translate(-5,-3)">
            <path d="M168,42 V128 A34,34 0 1,1 134,94 V112 A16,16 0 1,0 150,128 V42 H168 C172,62 188,74 208,76 V94 C188,92 174,84 168,74 Z" fill="#25f4ee" />
          </g>
          <g transform="translate(5,3)">
            <path d="M168,42 V128 A34,34 0 1,1 134,94 V112 A16,16 0 1,0 150,128 V42 H168 C172,62 188,74 208,76 V94 C188,92 174,84 168,74 Z" fill="#fe2c55" />
          </g>
          <path d="M168,42 V128 A34,34 0 1,1 134,94 V112 A16,16 0 1,0 150,128 V42 H168 C172,62 188,74 208,76 V94 C188,92 174,84 168,74 Z" fill="#ffffff" />
        </svg>
      );

    case 'brand_twitter':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1da1f2" />
          <path d="M224,62 C214,67 204,70 194,71 C204,65 212,55 216,42 C206,48 195,52 183,55 C173,44 159,38 144,38 C115,38 92,62 92,90 C92,94 92,98 93,102 C60,100 32,84 12,60 C7,68 4,78 4,88 C4,106 14,122 28,132 C20,132 12,129 5,126 C5,152 24,173 48,178 C40,180 32,181 24,179 C31,199 50,213 74,214 C56,228 32,236 8,236 C56,268 158,256 206,176 C214,158 219,138 219,118 C219,115 219,113 219,110 C229,103 238,93 244,82 Z" transform="translate(38,14) scale(0.7)" fill="#ffffff" />
        </svg>
      );

    case 'brand_snapchat':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fffc00" />
          <path d="M150,36 C126,36 112,54 112,78 C112,92 108,104 94,112 C86,116 90,124 100,126 C110,128 108,136 96,144 C112,150 124,158 150,158 C176,158 188,150 204,144 C192,136 190,128 200,126 C210,124 214,116 206,112 C192,104 188,92 188,78 C188,54 174,36 150,36 Z" fill="#ffffff" stroke="#111827" strokeWidth="6" strokeLinejoin="round" />
        </svg>
      );

    case 'brand_discord':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#5865f2" />
          <path d="M88,60 Q150,48 212,60 L226,126 Q190,154 166,146 L160,136 Q150,138 140,136 L134,146 Q110,154 74,126 Z" fill="#ffffff" />
          <circle cx="122" cy="102" r="14" fill="#5865f2" />
          <circle cx="178" cy="102" r="14" fill="#5865f2" />
        </svg>
      );

    case 'brand_reddit':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ff4500" />
          <circle cx="96" cy="96" r="16" fill="#ffffff" />
          <circle cx="204" cy="96" r="16" fill="#ffffff" />
          <ellipse cx="150" cy="112" rx="60" ry="44" fill="#ffffff" />
          <line x1="150" y1="68" x2="164" y2="38" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
          <line x1="164" y1="38" x2="192" y2="44" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
          <circle cx="196" cy="46" r="10" fill="#ffffff" />
          <circle cx="128" cy="104" r="9" fill="#ff4500" />
          <circle cx="172" cy="104" r="9" fill="#ff4500" />
          <path d="M126,130 Q150,146 174,130" fill="none" stroke="#111827" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'brand_whatsapp':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#064e3b" />
          <path d="M150,34 A66,66 0 1,1 96,138 L78,166 L108,150 A66,66 0 0,1 150,34 Z" fill="#25d366" stroke="#ffffff" strokeWidth="7" strokeLinejoin="round" />
          <path d="M124,72 C122,86 132,108 156,124 L172,112 L186,122 L174,136 C148,136 112,106 112,76 Z" fill="#ffffff" />
        </svg>
      );

    case 'brand_android':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <line x1="120" y1="74" x2="104" y2="46" stroke="#3ddc84" strokeWidth="7" strokeLinecap="round" />
          <line x1="180" y1="74" x2="196" y2="46" stroke="#3ddc84" strokeWidth="7" strokeLinecap="round" />
          <path d="M88,128 A62,62 0 0,1 212,128 Z" fill="#3ddc84" />
          <circle cx="126" cy="102" r="7" fill="#0f172a" />
          <circle cx="174" cy="102" r="7" fill="#0f172a" />
        </svg>
      );

    case 'brand_windows':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <rect x="86" y="36" width="60" height="60" fill="#f25022" />
          <rect x="154" y="36" width="60" height="60" fill="#7fba00" />
          <rect x="86" y="104" width="60" height="60" fill="#00a4ef" />
          <rect x="154" y="104" width="60" height="60" fill="#ffb900" />
        </svg>
      );

    case 'brand_chrome':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          <circle cx="150" cy="100" r="70" fill="#ea4335" />
          <path d="M150,100 L220,100 A70,70 0 0,1 115,161 Z" fill="#fbbc05" />
          <path d="M150,100 L115,161 A70,70 0 0,1 90,64 Z" fill="#34a853" />
          <circle cx="150" cy="100" r="32" fill="#ffffff" />
          <circle cx="150" cy="100" r="24" fill="#4285f4" />
        </svg>
      );

    case 'brand_firefox':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e1b4b" />
          <circle cx="150" cy="104" r="50" fill="#3b82f6" />
          <path d="M174,38 C216,58 228,126 184,158 C134,190 74,154 78,94 C80,68 96,48 112,38 C102,68 118,98 148,100 C134,82 146,56 174,38 Z" fill="#f97316" />
          <path d="M172,44 C198,64 202,110 172,134" fill="none" stroke="#facc15" strokeWidth="14" strokeLinecap="round" />
        </svg>
      );

    case 'brand_bluetooth':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <rect x="96" y="24" width="108" height="152" rx="54" fill="#0082fc" />
          <polyline points="126,74 176,122 150,148 150,52 176,78 126,126" fill="none" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'brand_wifi':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <path d="M74,88 Q150,24 226,88" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
          <path d="M98,112 Q150,66 202,112" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
          <path d="M122,136 Q150,108 178,136" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
          <circle cx="150" cy="158" r="12" fill="#38bdf8" />
        </svg>
      );

    case 'brand_airbnb':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ff5a5f" />
          <path d="M150,42 C132,76 92,130 106,150 C118,168 140,152 150,136 C160,152 182,168 194,150 C208,130 168,76 150,42 Z" fill="none" stroke="#ffffff" strokeWidth="11" strokeLinejoin="round" />
          <circle cx="150" cy="116" r="14" fill="none" stroke="#ffffff" strokeWidth="9" />
        </svg>
      );

    case 'brand_jordan':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dc2626" />
          <circle cx="110" cy="44" r="12" fill="#111827" />
          <path d="M114,56 L142,88 L178,76 L146,104 L164,158 L148,162 L134,116 L96,156 L84,148 L124,104 L110,74 Z" fill="#111827" />
          <circle cx="144" cy="70" r="10" fill="#111827" />
        </svg>
      );

    case 'brand_rolex':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#006039" />
          <polygon points="106,138 194,138 212,68 180,104 176,56 156,100 150,46 144,100 124,56 120,104 88,68" fill="#d4af37" />
          {[88, 124, 150, 176, 212].map((cx, i) => (
            <circle key={i} cx={cx} cy={[68, 54, 44, 54, 68][i]} r="8" fill="#facc15" />
          ))}
          <ellipse cx="150" cy="144" rx="44" ry="10" fill="#b45309" stroke="#facc15" strokeWidth="3" />
        </svg>
      );

    case 'brand_dominos':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <g transform="translate(150,100) rotate(45)">
            <rect x="-42" y="-76" width="84" height="72" rx="10" fill="#e31837" stroke="#ffffff" strokeWidth="5" />
            <rect x="-42" y="4" width="84" height="72" rx="10" fill="#006491" stroke="#ffffff" strokeWidth="5" />
            <circle cx="0" cy="-40" r="11" fill="#ffffff" />
            <circle cx="-18" cy="24" r="11" fill="#ffffff" />
            <circle cx="18" cy="56" r="11" fill="#ffffff" />
          </g>
        </svg>
      );

    case 'brand_puma':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <path d="M68,144 Q112,92 178,76 L216,44 L224,54 L196,86 L232,94 L228,106 L186,102 L152,126 L168,162 L152,164 L132,126 L98,136 L76,158 Z" fill="#f8fafc" />
        </svg>
      );

    case 'brand_lacoste':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ffffff" />
          <path d="M64,126 Q110,140 176,120 L236,92 L228,84 L190,94 L182,78 L142,84 L112,96 L64,114 Z" fill="#008248" stroke="#111827" strokeWidth="4" />
          <path d="M236,110 L196,108" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" />
          <circle cx="188" cy="84" r="4" fill="#ffffff" />
        </svg>
      );

    case 'brand_redbull':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="52" fill="#facc15" />
          <path d="M48,118 L112,86 L142,96 L124,118 L92,130 Z" fill="#dc2626" />
          <path d="M252,118 L188,86 L158,96 L176,118 L208,130 Z" fill="#dc2626" />
        </svg>
      );

    case 'brand_burgerking':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <path d="M84,78 C84,42 216,42 216,78 Z" fill="#f59e0b" />
          <rect x="78" y="88" width="144" height="18" rx="8" fill="#7c2d12" />
          <rect x="82" y="112" width="136" height="10" rx="4" fill="#22c55e" />
          <path d="M84,132 H216 C216,154 84,154 84,132 Z" fill="#f59e0b" />
        </svg>
      );

    case 'brand_atari':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#111827" />
          <rect x="140" y="38" width="20" height="124" fill="#ef4444" />
          <path d="M128,38 Q128,126 68,144 V162 Q132,148 134,38 Z" fill="#ef4444" />
          <path d="M172,38 Q172,126 232,144 V162 Q168,148 166,38 Z" fill="#ef4444" />
        </svg>
      );

    case 'brand_pringles':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#dc2626" />
          <ellipse cx="150" cy="96" rx="58" ry="62" fill="#ffffff" stroke="#111827" strokeWidth="6" />
          <path d="M110,48 Q150,24 190,48 Q150,62 110,48 Z" fill="#78350f" />
          <circle cx="130" cy="86" r="8" fill="#111827" />
          <circle cx="170" cy="86" r="8" fill="#111827" />
          <path d="M104,114 Q128,98 150,114 Q172,98 196,114 Q174,130 150,120 Q126,130 104,114 Z" fill="#78350f" />
          <polygon points="150,148 120,136 120,164" fill="#dc2626" />
          <polygon points="150,148 180,136 180,164" fill="#dc2626" />
        </svg>
      );

    case 'brand_autobots':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <polygon points="88,44 126,64 150,38 174,64 212,44 198,144 150,168 102,144" fill="#dc2626" />
          <polygon points="112,86 142,96 142,108 112,100" fill="#0f172a" />
          <polygon points="188,86 158,96 158,108 188,100" fill="#0f172a" />
          <polygon points="122,134 178,134 166,152 134,152" fill="#0f172a" />
        </svg>
      );

    default:
      return null;
  }
}
