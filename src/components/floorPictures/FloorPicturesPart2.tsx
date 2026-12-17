import React from 'react';

export function renderFloorPicturePart2(code: string): React.ReactNode | null {
  switch (code) {
    // ==================== MUSIC & INSTRUMENTS (14) ====================
    case 'music_piano':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="p2Stage" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#31102f" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#p2Stage)" />
          <polygon points="150,0 70,180 230,180" fill="#fef08a" opacity="0.14" />
          {/* Grand Piano body */}
          <path d="M55,112 C55,64 135,54 178,76 C210,92 246,96 248,118 L248,136 L55,136 Z" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
          {/* Open Lid */}
          <path d="M62,108 L154,32 C192,38 232,68 242,102 L160,108 Z" fill="#18181b" stroke="#52525b" strokeWidth="2" />
          <path d="M90,104 L158,46 C188,52 216,74 226,98 Z" fill="#ca8a04" opacity="0.85" />
          <line x1="205" y1="108" x2="218" y2="68" stroke="#facc15" strokeWidth="3" />
          {/* Legs */}
          <rect x="65" y="136" width="10" height="44" fill="#18181b" />
          <rect x="225" y="136" width="10" height="44" fill="#18181b" />
          <rect x="148" y="136" width="9" height="40" fill="#09090b" />
          {/* Keyboard */}
          <rect x="58" y="120" width="112" height="16" fill="#ffffff" rx="2" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <line key={i} x1={68 + i * 10} y1="120" x2={68 + i * 10} y2="136" stroke="#cbd5e1" strokeWidth="1" />
          ))}
          {[0, 1, 3, 4, 5, 7, 8].map((i) => (
            <rect key={i} x={65 + i * 10} y="120" width="6" height="10" fill="#09090b" />
          ))}
        </svg>
      );

    case 'music_violin':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#451a03" />
          <circle cx="150" cy="100" r="88" fill="#78350f" opacity="0.45" />
          <g transform="translate(150,104) rotate(32)">
            {/* Neck & Scroll */}
            <rect x="-5" y="-82" width="10" height="46" fill="#1c1917" />
            <circle cx="0" cy="-86" r="8" fill="#9a3412" />
            {/* Pegs */}
            <line x1="-11" y1="-78" x2="11" y2="-78" stroke="#1c1917" strokeWidth="2.5" />
            <line x1="-11" y1="-70" x2="11" y2="-70" stroke="#1c1917" strokeWidth="2.5" />
            {/* Body */}
            <path d="M0,-42 C-28,-42 -32,-16 -18,-6 C-12,-2 -12,8 -20,14 C-40,26 -38,68 0,68 C38,68 40,26 20,14 C12,8 12,-2 18,-6 C32,-16 28,-42 0,-42 Z" fill="#c2410c" stroke="#7c2d12" strokeWidth="3" />
            <path d="M0,-35 C-21,-35 -24,-14 -14,-6 C-9,-2 -9,7 -15,12 C-31,22 -29,58 0,58 C29,58 31,22 15,12 C9,7 9,-2 14,-6 C24,-14 21,-35 0,-35 Z" fill="#ea580c" opacity="0.65" />
            {/* F-holes */}
            <path d="M-16,4 Q-11,12 -16,22" stroke="#1c1917" strokeWidth="2.5" fill="none" />
            <path d="M16,4 Q11,12 16,22" stroke="#1c1917" strokeWidth="2.5" fill="none" />
            {/* Fingerboard, Bridge, Tailpiece, Chinrest */}
            <rect x="-4" y="-44" width="8" height="44" fill="#1c1917" />
            <rect x="-9" y="12" width="18" height="3" fill="#fde68a" />
            <polygon points="-4,26 4,26 7,58 -7,58" fill="#1c1917" />
            <ellipse cx="-16" cy="52" rx="12" ry="8" fill="#292524" />
            {/* Strings */}
            {[-2.4, -0.8, 0.8, 2.4].map((x, idx) => (
              <line key={idx} x1={x} y1="-78" x2={x} y2="54" stroke="#e5e7eb" strokeWidth="0.7" />
            ))}
          </g>
          {/* Bow */}
          <line x1="60" y1="168" x2="245" y2="42" stroke="#fef3c7" strokeWidth="2" />
          <line x1="56" y1="163" x2="241" y2="37" stroke="#7c2d12" strokeWidth="3.5" />
        </svg>
      );

    case 'music_guitar':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <rect y="145" width="300" height="55" fill="#d97706" opacity="0.2" />
          <g transform="translate(148,108) rotate(-42)">
            {/* Neck & Headstock */}
            <rect x="-6" y="-92" width="12" height="62" fill="#451a03" />
            <rect x="-9" y="-114" width="18" height="24" rx="3" fill="#78350f" />
            {[-108, -101, -94].map((y, i) => (
              <g key={i}>
                <circle cx="-12" cy={y} r="2.5" fill="#d4d4d8" />
                <circle cx="12" cy={y} r="2.5" fill="#d4d4d8" />
              </g>
            ))}
            {/* Acoustic Body */}
            <path d="M0,-32 C-28,-32 -32,-4 -18,6 C-12,10 -14,20 -26,28 C-46,42 -42,84 0,84 C42,84 46,42 26,28 C14,20 12,10 18,6 C32,-4 28,-32 0,-32 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="4" />
            {/* Soundhole & Pickguard */}
            <path d="M6,6 C22,6 26,22 18,32 L8,24 Z" fill="#7c2d12" />
            <circle cx="0" cy="8" r="14" fill="#1c1917" stroke="#fde68a" strokeWidth="3" />
            <rect x="-15" y="42" width="30" height="7" rx="2" fill="#451a03" />
            {/* Strings */}
            {[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x, i) => (
              <line key={i} x1={x} y1="-90" x2={x} y2="44" stroke="#f5f5f4" strokeWidth="0.7" />
            ))}
          </g>
        </svg>
      );

    case 'music_ukulele':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="135" fill="#38bdf8" />
          <rect y="135" width="300" height="65" fill="#fde68a" />
          <circle cx="245" cy="45" r="22" fill="#facc15" />
          {/* Hibiscus Accent */}
          <g transform="translate(65,148)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-12" rx="8" ry="12" fill="#fb7185" transform={`rotate(${a})`} />
            ))}
            <circle cx="0" cy="0" r="5" fill="#fde047" />
          </g>
          {/* Compact 4-string Ukulele */}
          <g transform="translate(155,105) rotate(25)">
            <rect x="-5" y="-66" width="10" height="42" fill="#78350f" />
            <rect x="-8" y="-82" width="16" height="18" rx="3" fill="#b45309" />
            <circle cx="-10" cy="-76" r="2.5" fill="#fff" />
            <circle cx="-10" cy="-69" r="2.5" fill="#fff" />
            <circle cx="10" cy="-76" r="2.5" fill="#fff" />
            <circle cx="10" cy="-69" r="2.5" fill="#fff" />
            <path d="M0,-26 C-22,-26 -24,-6 -14,2 C-10,6 -11,14 -20,20 C-36,30 -32,62 0,62 C32,62 36,30 20,20 C11,14 10,6 14,2 C24,-6 22,-26 0,-26 Z" fill="#d97706" stroke="#78350f" strokeWidth="3" />
            <circle cx="0" cy="4" r="10" fill="#1c1917" stroke="#fef08a" strokeWidth="2" />
            <rect x="-11" y="30" width="22" height="5" rx="1" fill="#451a03" />
            {[-2.4, -0.8, 0.8, 2.4].map((x, i) => (
              <line key={i} x1={x} y1="-64" x2={x} y2="32" stroke="#f8fafc" strokeWidth="0.7" />
            ))}
          </g>
        </svg>
      );

    case 'music_sax':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="p2Gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="100" r="82" fill="#312e81" opacity="0.55" />
          {/* Mouthpiece & Neck */}
          <path d="M88,36 L112,42 Q128,48 134,64" stroke="url(#p2Gold)" strokeWidth="8" fill="none" strokeLinecap="round" />
          <polygon points="72,30 92,33 90,41 74,38" fill="#18181b" />
          {/* Main Body & Bow & Flared Bell */}
          <path d="M134,62 L152,146 Q158,176 184,166 Q206,158 196,120 L186,92" stroke="url(#p2Gold)" strokeWidth="18" fill="none" strokeLinecap="round" />
          <path d="M174,94 L224,78 L212,116 L186,108 Z" fill="url(#p2Gold)" stroke="#854d0e" strokeWidth="2" />
          <ellipse cx="218" cy="97" rx="8" ry="20" transform="rotate(15 218 97)" fill="#713f12" stroke="#fde047" strokeWidth="2" />
          {/* Pearl Keys */}
          {[78, 92, 106, 120, 134].map((y, i) => (
            <circle key={i} cx={136 + i * 3.5} cy={y} r="4.5" fill="#f8fafc" stroke="#a16207" strokeWidth="1.5" />
          ))}
        </svg>
      );

    case 'music_drums':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          <rect y="156" width="300" height="44" fill="#0f172a" />
          {/* Cymbal Stands & Cymbals */}
          <line x1="64" y1="62" x2="64" y2="164" stroke="#94a3b8" strokeWidth="3.5" />
          <ellipse cx="64" cy="62" rx="34" ry="7" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
          <line x1="238" y1="54" x2="238" y2="164" stroke="#94a3b8" strokeWidth="3.5" />
          <ellipse cx="238" cy="54" rx="36" ry="8" transform="rotate(10 238 54)" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
          {/* Rack Toms */}
          <rect x="106" y="68" width="38" height="32" rx="4" fill="#dc2626" stroke="#e2e8f0" strokeWidth="2" />
          <rect x="156" y="68" width="38" height="32" rx="4" fill="#dc2626" stroke="#e2e8f0" strokeWidth="2" />
          {/* Snare & Floor Tom */}
          <rect x="74" y="106" width="44" height="22" rx="3" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
          <line x1="96" y1="128" x2="96" y2="164" stroke="#94a3b8" strokeWidth="3" />
          <rect x="192" y="108" width="46" height="48" rx="4" fill="#dc2626" stroke="#e2e8f0" strokeWidth="2" />
          {/* Bass Kick Drum */}
          <circle cx="150" cy="134" r="38" fill="#18181b" stroke="#dc2626" strokeWidth="7" />
          <circle cx="150" cy="134" r="31" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="150" cy="134" r="10" fill="#dc2626" />
        </svg>
      );

    case 'music_xylophone':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef9c3" />
          {/* Wooden frame */}
          <polygon points="44,126 258,144 258,154 44,136" fill="#78350f" />
          <polygon points="44,62 258,76 258,86 44,72" fill="#78350f" />
          {/* Rainbow Keys */}
          {[
            { x: 52, h: 112, c: '#ef4444' },
            { x: 78, h: 104, c: '#f97316' },
            { x: 104, h: 96, c: '#eab308' },
            { x: 130, h: 88, c: '#22c55e' },
            { x: 156, h: 80, c: '#06b6d4' },
            { x: 182, h: 72, c: '#3b82f6' },
            { x: 208, h: 64, c: '#8b5cf6' },
            { x: 234, h: 56, c: '#ec4899' },
          ].map((k, i) => (
            <g key={i}>
              <rect x={k.x} y={102 - k.h / 2} width="20" height={k.h} rx="4" fill={k.c} stroke="#ffffff" strokeWidth="1.5" />
              <circle cx={k.x + 10} cy={102 - k.h / 2 + 8} r="2.2" fill="#e2e8f0" />
              <circle cx={k.x + 10} cy={102 + k.h / 2 - 8} r="2.2" fill="#e2e8f0" />
            </g>
          ))}
          {/* Mallets */}
          <line x1="78" y1="186" x2="122" y2="120" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <circle cx="124" cy="118" r="8" fill="#1e293b" />
          <line x1="222" y1="186" x2="180" y2="116" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <circle cx="178" cy="114" r="8" fill="#1e293b" />
        </svg>
      );

    case 'music_trumpet':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#172554" />
          <g transform="translate(150,104) rotate(-14)">
            {/* Leadpipe & Mouthpiece */}
            <polygon points="-108,-14 -92,-10 -92,-2 -108,2" fill="#e2e8f0" />
            <rect x="-92" y="-9" width="142" height="7" fill="#facc15" />
            {/* Lower Loop */}
            <path d="M-36,-6 L-36,16 Q-36,24 -26,24 L38,24 Q48,24 48,14 L48,-6" fill="none" stroke="#eab308" strokeWidth="7" />
            {/* Valves */}
            {[-10, 4, 18].map((x, i) => (
              <g key={i}>
                <rect x={x} y="-22" width="8" height="44" rx="2" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
                <circle cx={x + 4} cy="-26" r="4" fill="#fef9c3" />
              </g>
            ))}
            {/* Bell */}
            <path d="M48,-9 C78,-9 96,-26 112,-34 L112,24 C96,16 78,-2 48,-2 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
            <ellipse cx="112" cy="-5" rx="6" ry="29" fill="#854d0e" stroke="#fef08a" strokeWidth="2" />
          </g>
        </svg>
      );

    case 'music_frenchhorn':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#2e1065" />
          {/* Coiled Brass Tubes */}
          <circle cx="145" cy="96" r="52" fill="none" stroke="#facc15" strokeWidth="10" />
          <circle cx="145" cy="96" r="38" fill="none" stroke="#eab308" strokeWidth="8" />
          <circle cx="145" cy="96" r="24" fill="none" stroke="#ca8a04" strokeWidth="6" />
          {/* Leadpipe to Mouthpiece */}
          <path d="M98,74 Q64,58 58,42" fill="none" stroke="#fde047" strokeWidth="6" strokeLinecap="round" />
          <polygon points="48,34 62,38 59,46 46,40" fill="#e2e8f0" />
          {/* Flared Wide Bell */}
          <path d="M180,132 C202,150 226,158 248,142 L222,102 C206,118 192,120 176,112 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <ellipse cx="235" cy="122" rx="14" ry="25" transform="rotate(-34 235 122)" fill="#713f12" stroke="#fef08a" strokeWidth="2.5" />
          {/* Rotor Keys */}
          {[132, 145, 158].map((x, i) => (
            <rect key={i} x={x - 3} y="88" width="6" height="16" rx="2" fill="#fef08a" stroke="#713f12" />
          ))}
        </svg>
      );

    case 'music_harp':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0c4a6e" />
          <circle cx="150" cy="100" r="84" fill="#0369a1" opacity="0.45" />
          {/* Pedestal */}
          <rect x="108" y="166" width="84" height="14" rx="4" fill="#ca8a04" />
          {/* Strings */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => {
            const x = 116 + i * 7.2;
            const topY = 38 + Math.sin(i * 0.45) * 14 + i * 2.5;
            const botY = 166 - i * 4;
            return <line key={i} x1={x} y1={topY} x2={x} y2={botY} stroke="#fef9c3" strokeWidth="1.2" />;
          })}
          {/* Pillar & Curved Neck & Soundboard */}
          <rect x="104" y="28" width="12" height="140" rx="4" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <circle cx="110" cy="24" r="10" fill="#fde047" />
          <path d="M110,32 C142,24 168,54 202,48 L202,60 C170,66 142,38 110,44 Z" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <polygon points="184,166 202,48 214,54 196,170" fill="#eab308" stroke="#854d0e" strokeWidth="2" />
        </svg>
      );

    case 'music_accordion':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f1f5f9" />
          {/* Pleated Bellows */}
          <rect x="102" y="42" width="96" height="116" fill="#1e293b" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <polygon
              key={i}
              points={`${104 + i * 12},42 ${110 + i * 12},42 ${110 + i * 12},158 ${104 + i * 12},158`}
              fill={i % 2 === 0 ? '#e2e8f0' : '#475569'}
            />
          ))}
          {/* Left Bass Box */}
          <rect x="52" y="34" width="52" height="132" rx="8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          {[56, 72, 88, 104, 120, 136].map((y, i) => (
            <g key={i}>
              <circle cx="72" cy={y} r="3.5" fill="#f8fafc" />
              <circle cx="84" cy={y} r="3.5" fill="#f8fafc" />
            </g>
          ))}
          {/* Right Treble Keyboard Box */}
          <rect x="196" y="34" width="54" height="132" rx="8" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          <rect x="228" y="42" width="18" height="116" fill="#ffffff" rx="2" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <line key={i} x1="228" y1={52 + i * 11} x2="246" y2={52 + i * 11} stroke="#94a3b8" strokeWidth="1" />
          ))}
          {[0, 1, 3, 4, 5, 7, 8].map((i) => (
            <rect key={i} x="228" y={49 + i * 11} width="11" height="6" fill="#09090b" />
          ))}
        </svg>
      );

    case 'music_microphone':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#09090b" />
          <circle cx="150" cy="82" r="72" fill="#4c1d95" opacity="0.55" />
          {/* Stand */}
          <rect x="145" y="138" width="10" height="46" fill="#94a3b8" />
          <ellipse cx="150" cy="186" rx="34" ry="8" fill="#475569" />
          {/* Swivel Mount */}
          <path d="M116,96 Q116,138 150,138 Q184,138 184,96" fill="none" stroke="#cbd5e1" strokeWidth="7" />
          {/* Retro Chrome Capsule */}
          <rect x="124" y="30" width="52" height="84" rx="26" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="2" />
          <rect x="128" y="34" width="44" height="76" rx="22" fill="#64748b" />
          {[46, 56, 66, 76, 86, 96].map((y) => (
            <line key={y} x1="130" y1={y} x2="170" y2={y} stroke="#e2e8f0" strokeWidth="3" />
          ))}
          <rect x="146" y="34" width="8" height="76" fill="#e2e8f0" opacity="0.65" />
        </svg>
      );

    case 'music_headphones':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e1b4b" />
          {/* Sound Wave Glow */}
          <circle cx="150" cy="106" r="76" fill="#06b6d4" opacity="0.12" />
          {/* Headband */}
          <path d="M84,112 C84,42 216,42 216,112" fill="none" stroke="#38bdf8" strokeWidth="14" strokeLinecap="round" />
          <path d="M98,84 C112,50 188,50 202,84" fill="none" stroke="#0f172a" strokeWidth="8" strokeLinecap="round" />
          {/* Left Ear Cup */}
          <rect x="66" y="96" width="28" height="58" rx="12" fill="#0284c7" stroke="#7dd3fc" strokeWidth="2.5" />
          <rect x="88" y="102" width="14" height="46" rx="6" fill="#0f172a" />
          {/* Right Ear Cup */}
          <rect x="206" y="96" width="28" height="58" rx="12" fill="#0284c7" stroke="#7dd3fc" strokeWidth="2.5" />
          <rect x="198" y="102" width="14" height="46" rx="6" fill="#0f172a" />
        </svg>
      );

    case 'music_turntable':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#334155" />
          {/* Deck */}
          <rect x="34" y="22" width="232" height="156" rx="12" fill="#1e293b" stroke="#64748b" strokeWidth="3" />
          {/* Vinyl Record */}
          <circle cx="128" cy="100" r="64" fill="#09090b" stroke="#475569" strokeWidth="2" />
          <circle cx="128" cy="100" r="52" fill="none" stroke="#27272a" strokeWidth="1.5" />
          <circle cx="128" cy="100" r="40" fill="none" stroke="#27272a" strokeWidth="1.5" />
          <circle cx="128" cy="100" r="22" fill="#ef4444" />
          <circle cx="128" cy="100" r="5" fill="#e2e8f0" />
          {/* Tonearm & Controls */}
          <circle cx="228" cy="54" r="14" fill="#94a3b8" />
          <line x1="228" y1="54" x2="184" y2="122" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
          <rect x="174" y="118" width="14" height="8" rx="2" transform="rotate(-34 181 122)" fill="#facc15" />
          <rect x="220" y="114" width="16" height="46" rx="3" fill="#0f172a" />
          <rect x="216" y="132" width="24" height="8" rx="2" fill="#38bdf8" />
        </svg>
      );

    // ==================== SCIENCE & SPACE (14) ====================
    case 'science_saturn':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#020617" />
          {[
            [35, 30], [72, 62], [250, 38], [268, 128], [48, 152], [218, 168], [130, 24],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 2 : 1.3} fill="#ffffff" opacity="0.85" />
          ))}
          {/* Back Rings */}
          <ellipse cx="150" cy="100" rx="112" ry="28" transform="rotate(-18 150 100)" fill="none" stroke="#fde68a" strokeWidth="16" opacity="0.7" />
          <ellipse cx="150" cy="100" rx="92" ry="22" transform="rotate(-18 150 100)" fill="none" stroke="#d97706" strokeWidth="6" opacity="0.8" />
          {/* Planet Body */}
          <circle cx="150" cy="100" r="46" fill="#eab308" />
          <path d="M107,86 Q150,76 193,86" stroke="#ca8a04" strokeWidth="7" fill="none" />
          <path d="M105,104 Q150,94 195,104" stroke="#fef08a" strokeWidth="6" fill="none" />
          <path d="M112,120 Q150,112 188,120" stroke="#a16207" strokeWidth="6" fill="none" />
          {/* Front Ring Arc */}
          <path d="M44,132 A112,28 -18 0,0 256,68" fill="none" stroke="#fef08a" strokeWidth="13" opacity="0.92" />
        </svg>
      );

    case 'science_microscope':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* Base */}
          <rect x="86" y="164" width="128" height="16" rx="5" fill="#e2e8f0" />
          {/* Curved C-Arm */}
          <path d="M174,164 C202,140 202,74 162,60" fill="none" stroke="#cbd5e1" strokeWidth="18" strokeLinecap="round" />
          {/* Stage */}
          <rect x="96" y="116" width="76" height="8" rx="2" fill="#334155" />
          <rect x="112" y="112" width="38" height="4" fill="#38bdf8" />
          {/* Mirror / Light */}
          <ellipse cx="134" cy="150" rx="14" ry="5" fill="#fde047" />
          {/* Body Tube & Eyepiece */}
          <g transform="translate(142,68) rotate(14)">
            <rect x="-10" y="-44" width="20" height="62" rx="3" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />
            <rect x="-8" y="-56" width="16" height="14" rx="2" fill="#1e293b" />
            <rect x="-6" y="18" width="12" height="16" fill="#475569" />
          </g>
          {/* Focus Knob */}
          <circle cx="182" cy="112" r="12" fill="#475569" stroke="#f8fafc" strokeWidth="2" />
        </svg>
      );

    case 'science_dna':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#042f2e" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
            const x = 45 + i * 23;
            const y1 = 100 + Math.sin(i * 0.7) * 44;
            const y2 = 100 - Math.sin(i * 0.7) * 44;
            return (
              <g key={i}>
                <line x1={x} y1={y1} x2={x} y2={y2} stroke={i % 2 === 0 ? '#facc15' : '#fb7185'} strokeWidth="5" strokeLinecap="round" />
                <circle cx={x} cy={y1} r="7" fill="#2dd4bf" />
                <circle cx={x} cy={y2} r="7" fill="#38bdf8" />
              </g>
            );
          })}
        </svg>
      );

    case 'science_atom':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          <ellipse cx="150" cy="100" rx="92" ry="30" fill="none" stroke="#38bdf8" strokeWidth="4" />
          <ellipse cx="150" cy="100" rx="92" ry="30" transform="rotate(60 150 100)" fill="none" stroke="#22d3ee" strokeWidth="4" />
          <ellipse cx="150" cy="100" rx="92" ry="30" transform="rotate(-60 150 100)" fill="none" stroke="#818cf8" strokeWidth="4" />
          {/* Nucleus */}
          <circle cx="144" cy="95" r="9" fill="#ef4444" />
          <circle cx="156" cy="95" r="9" fill="#3b82f6" />
          <circle cx="150" cy="106" r="9" fill="#ef4444" />
          <circle cx="150" cy="98" r="7" fill="#60a5fa" />
          {/* Electrons */}
          <circle cx="242" cy="100" r="6" fill="#fef08a" />
          <circle cx="104" cy="20" r="6" fill="#fef08a" />
          <circle cx="104" cy="180" r="6" fill="#fef08a" />
        </svg>
      );

    case 'science_telescope':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* Crescent Moon & Stars */}
          <circle cx="242" cy="44" r="22" fill="#fef08a" />
          <circle cx="250" cy="38" r="19" fill="#0f172a" />
          <circle cx="52" cy="36" r="2.5" fill="#fff" />
          <circle cx="94" cy="24" r="2" fill="#fff" />
          <circle cx="192" cy="26" r="2" fill="#fff" />
          {/* Tripod */}
          <line x1="146" y1="108" x2="100" y2="184" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <line x1="146" y1="108" x2="146" y2="186" stroke="#64748b" strokeWidth="6" strokeLinecap="round" />
          <line x1="146" y1="108" x2="192" y2="184" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          {/* Tube */}
          <g transform="translate(148,96) rotate(-28)">
            <rect x="-78" y="-12" width="144" height="24" rx="4" fill="#f8fafc" stroke="#38bdf8" strokeWidth="3" />
            <rect x="64" y="-15" width="18" height="30" rx="2" fill="#0284c7" />
            <rect x="-92" y="-6" width="18" height="12" fill="#1e293b" />
          </g>
        </svg>
      );

    case 'science_thermometer':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e0f2fe" />
          {/* Cold Blue / Warm Orange split ambiance */}
          <rect width="150" height="200" fill="#bae6fd" />
          <rect x="150" width="150" height="200" fill="#fed7aa" />
          {/* Glass Tube */}
          <rect x="134" y="20" width="32" height="128" rx="16" fill="#ffffff" stroke="#475569" strokeWidth="4" />
          <circle cx="150" cy="154" r="28" fill="#ffffff" stroke="#475569" strokeWidth="4" />
          {/* Red Mercury Column */}
          <rect x="143" y="48" width="14" height="96" rx="7" fill="#ef4444" />
          <circle cx="150" cy="154" r="20" fill="#ef4444" />
          <circle cx="143" cy="147" r="5" fill="#fca5a5" />
          {/* Tick Marks */}
          {[38, 54, 70, 86, 102, 118].map((y) => (
            <line key={y} x1="168" y1={y} x2="184" y2={y} stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          ))}
        </svg>
      );

    case 'science_magnet':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          {/* Magnetic Field Arcs */}
          <path d="M90,46 Q150,12 210,46" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 6" />
          <path d="M74,46 Q150,-4 226,46" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 6" />
          {/* Horseshoe Magnet */}
          <path d="M100,48 L100,118 A50,50 0 0,0 200,118 L200,48" fill="none" stroke="#dc2626" strokeWidth="32" strokeLinecap="butt" />
          {/* Silver Tips */}
          <rect x="84" y="44" width="32" height="24" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <rect x="184" y="44" width="32" height="24" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          {/* Sparks */}
          <polygon points="62,56 76,50 70,64" fill="#facc15" />
          <polygon points="238,56 224,50 230,64" fill="#facc15" />
        </svg>
      );

    case 'science_rocket':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#090d16" />
          {[[40, 42], [250, 56], [85, 145], [228, 134], [210, 30]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" fill="#ffffff" />
          ))}
          {/* Exhaust Plume */}
          <polygon points="132,148 150,192 168,148" fill="#f97316" />
          <polygon points="139,148 150,178 161,148" fill="#fef08a" />
          {/* Fins */}
          <polygon points="122,114 96,154 126,144" fill="#dc2626" />
          <polygon points="178,114 204,154 174,144" fill="#dc2626" />
          {/* Rocket Fuselage */}
          <path d="M150,18 C178,50 182,102 174,148 L126,148 C118,102 122,50 150,18 Z" fill="#f8fafc" />
          <path d="M150,18 C164,34 171,48 174,60 L126,60 C129,48 136,34 150,18 Z" fill="#dc2626" />
          {/* Porthole */}
          <circle cx="150" cy="88" r="16" fill="#0284c7" stroke="#94a3b8" strokeWidth="4" />
          <circle cx="145" cy="83" r="5" fill="#bae6fd" />
        </svg>
      );

    case 'science_volcano':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          {/* Smoke Plume */}
          <circle cx="150" cy="40" r="24" fill="#64748b" />
          <circle cx="128" cy="32" r="18" fill="#475569" />
          <circle cx="174" cy="30" r="20" fill="#64748b" />
          {/* Eruption */}
          <polygon points="150,36 126,82 174,82" fill="#f97316" />
          <circle cx="136" cy="54" r="5" fill="#fde047" />
          <circle cx="166" cy="50" r="4" fill="#fde047" />
          {/* Cone */}
          <polygon points="28,195 120,82 180,82 272,195" fill="#44403c" />
          {/* Flowing Lava */}
          <path d="M126,82 Q142,126 124,174 L144,180 Q158,130 152,82 Z" fill="#ef4444" />
          <path d="M158,82 Q166,118 186,158 L174,162 Q156,124 148,82 Z" fill="#f97316" />
        </svg>
      );

    case 'science_prism':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#09090b" />
          {/* Incoming White Light */}
          <line x1="16" y1="118" x2="114" y2="94" stroke="#ffffff" strokeWidth="7" />
          {/* Rainbow Spectrum */}
          {[
            { y2: 72, c: '#ef4444' },
            { y2: 84, c: '#f97316' },
            { y2: 96, c: '#eab308' },
            { y2: 108, c: '#22c55e' },
            { y2: 120, c: '#3b82f6' },
            { y2: 132, c: '#8b5cf6' },
          ].map((b, i) => (
            <line key={i} x1="176" y1={92 + i * 2} x2="290" y2={b.y2} stroke={b.c} strokeWidth="7" />
          ))}
          {/* Glass Triangle Prism */}
          <polygon points="150,36 92,158 208,158" fill="#bae6fd" fillOpacity="0.28" stroke="#e0f2fe" strokeWidth="4" />
        </svg>
      );

    case 'science_eclipse':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#020617" />
          <circle cx="150" cy="100" r="68" fill="#f97316" opacity="0.25" />
          <circle cx="150" cy="100" r="54" fill="#facc15" opacity="0.55" />
          <circle cx="150" cy="100" r="46" fill="#fef08a" />
          <circle cx="150" cy="100" r="42" fill="#020617" />
          <circle cx="192" cy="76" r="7" fill="#ffffff" opacity="0.9" />
          {[[45, 40], [250, 42], [258, 160], [42, 164]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#ffffff" />
          ))}
        </svg>
      );

    case 'science_flask':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* Bubbles Rising */}
          <circle cx="150" cy="40" r="5" fill="#4ade80" opacity="0.8" />
          <circle cx="162" cy="24" r="4" fill="#2dd4bf" opacity="0.8" />
          <circle cx="140" cy="26" r="3" fill="#a7f3d0" opacity="0.8" />
          {/* Erlenmeyer Flask */}
          <path d="M132,56 L132,90 L86,162 Q80,174 96,174 L204,174 Q220,174 214,162 L168,90 L168,56 Z" fill="#1e293b" stroke="#cbd5e1" strokeWidth="4" />
          {/* Glowing Green Liquid */}
          <path d="M112,126 L90,162 Q86,170 98,170 L202,170 Q214,170 210,162 L188,126 Z" fill="#10b981" />
          <circle cx="132" cy="152" r="5" fill="#a7f3d0" />
          <circle cx="164" cy="144" r="6" fill="#a7f3d0" />
          <rect x="126" y="48" width="48" height="10" rx="4" fill="#cbd5e1" />
        </svg>
      );

    case 'science_brain':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e1b4b" />
          {/* Brain Stem */}
          <rect x="138" y="138" width="22" height="36" rx="6" fill="#f9a8d4" stroke="#be185d" strokeWidth="2.5" />
          {/* Main Lobes */}
          <path d="M84,114 C68,114 64,84 82,74 C80,48 112,34 136,44 C156,30 198,34 210,58 C236,64 236,104 216,118 C218,140 190,148 164,140 C138,148 94,142 84,114 Z" fill="#f472b6" stroke="#9d174d" strokeWidth="3.5" />
          {/* Folds */}
          <path d="M102,76 Q126,64 138,84 M156,64 Q182,58 194,82 M104,110 Q132,100 144,120 M162,108 Q186,96 202,114" fill="none" stroke="#9d174d" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'science_satellite':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#020617" />
          {/* Earth horizon curve */}
          <path d="M0,180 Q150,145 300,180 L300,200 L0,200 Z" fill="#0284c7" />
          {/* Solar Wing Left */}
          <g transform="translate(150,96) rotate(-20)">
            <rect x="-112" y="-22" width="76" height="44" rx="3" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2.5" />
            <line x1="-112" y1="0" x2="-36" y2="0" stroke="#93c5fd" strokeWidth="1.5" />
            <line x1="-74" y1="-22" x2="-74" y2="22" stroke="#93c5fd" strokeWidth="1.5" />
            {/* Solar Wing Right */}
            <rect x="36" y="-22" width="76" height="44" rx="3" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2.5" />
            <line x1="36" y1="0" x2="112" y2="0" stroke="#93c5fd" strokeWidth="1.5" />
            <line x1="74" y1="-22" x2="74" y2="22" stroke="#93c5fd" strokeWidth="1.5" />
            {/* Gold Foil Body & Dish */}
            <rect x="-26" y="-26" width="52" height="52" rx="6" fill="#facc15" stroke="#a16207" strokeWidth="3" />
            <path d="M-18,26 Q0,50 18,26 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
            <line x1="0" y1="38" x2="0" y2="54" stroke="#e2e8f0" strokeWidth="3" />
          </g>
        </svg>
      );

    // ==================== GLOBAL SPORTS (14) ====================
    case 'sport_badminton':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#065f46" />
          {/* Court Net */}
          <line x1="0" y1="145" x2="300" y2="145" stroke="#ffffff" strokeWidth="4" />
          <rect y="145" width="300" height="55" fill="#047857" />
          {/* Racket */}
          <g transform="translate(115,105) rotate(-32)">
            <ellipse cx="0" cy="-38" rx="32" ry="44" fill="none" stroke="#38bdf8" strokeWidth="6" />
            {[-18, -9, 0, 9, 18].map((x) => (
              <line key={x} x1={x} y1="-78" x2={x} y2="2" stroke="#e2e8f0" strokeWidth="1" opacity="0.7" />
            ))}
            {[-64, -50, -36, -22].map((y) => (
              <line key={y} x1="-28" y1={y} x2="28" y2={y} stroke="#e2e8f0" strokeWidth="1" opacity="0.7" />
            ))}
            <rect x="-3" y="6" width="6" height="44" fill="#cbd5e1" />
            <rect x="-6" y="48" width="12" height="30" rx="3" fill="#0f172a" />
          </g>
          {/* Shuttlecock */}
          <g transform="translate(212,72) rotate(25)">
            <polygon points="-20,-26 20,-26 10,8 -10,8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="-10" y1="-26" x2="-5" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="0" y1="-26" x2="0" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="10" y1="-26" x2="5" y2="8" stroke="#94a3b8" strokeWidth="1.5" />
            <circle cx="0" cy="12" r="10" fill="#f8fafc" stroke="#ef4444" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'sport_bowling':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#1e293b" />
          <polygon points="40,145 260,145 300,200 0,200" fill="#d97706" />
          {/* Bowling Pins */}
          {[178, 206, 234].map((x, i) => (
            <g key={i} transform={`translate(${x},${i === 1 ? 82 : 76})`}>
              <path d="M-10,48 C-12,26 -6,12 -5,0 C-5,-12 5,-12 5,0 C6,12 12,26 10,48 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <rect x="-5.5" y="4" width="11" height="4" fill="#dc2626" />
            </g>
          ))}
          {/* Bowling Ball */}
          <circle cx="102" cy="124" r="44" fill="#2563eb" stroke="#1d4ed8" strokeWidth="3" />
          <circle cx="92" cy="108" r="5" fill="#0f172a" />
          <circle cx="110" cy="106" r="5" fill="#0f172a" />
          <circle cx="102" cy="120" r="5.5" fill="#0f172a" />
        </svg>
      );

    case 'sport_archery':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#15803d" />
          <circle cx="170" cy="100" r="76" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="170" cy="100" r="60" fill="#0f172a" />
          <circle cx="170" cy="100" r="44" fill="#0284c7" />
          <circle cx="170" cy="100" r="28" fill="#ef4444" />
          <circle cx="170" cy="100" r="14" fill="#facc15" />
          {/* Arrows hitting center */}
          <line x1="60" y1="62" x2="168" y2="100" stroke="#78350f" strokeWidth="4" />
          <polygon points="56,60 72,54 76,68" fill="#ef4444" />
          <line x1="88" y1="154" x2="172" y2="102" stroke="#78350f" strokeWidth="4" />
          <polygon points="84,156 96,164 102,150" fill="#22c55e" />
        </svg>
      );

    case 'sport_fencing':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* Crossed Foils */}
          <line x1="48" y1="158" x2="252" y2="38" stroke="#e2e8f0" strokeWidth="4" />
          <line x1="252" y1="158" x2="48" y2="38" stroke="#e2e8f0" strokeWidth="4" />
          <circle cx="80" cy="139" r="14" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <circle cx="220" cy="139" r="14" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          {/* Fencing Mask */}
          <path d="M114,72 C114,34 186,34 186,72 L182,126 Q150,152 118,126 Z" fill="#334155" stroke="#f8fafc" strokeWidth="4" />
          {[62, 76, 90, 104, 118].map((y) => (
            <line key={y} x1="120" y1={y} x2="180" y2={y} stroke="#94a3b8" strokeWidth="2" />
          ))}
        </svg>
      );

    case 'sport_basketball':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          {/* Backboard & Rim */}
          <rect x="172" y="24" width="96" height="66" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="200" y="46" width="40" height="28" fill="none" stroke="#ef4444" strokeWidth="4" />
          <rect x="192" y="74" width="56" height="6" rx="2" fill="#ea580c" />
          <polygon points="196,80 244,80 234,122 206,122" fill="none" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 4" />
          {/* Basketball */}
          <circle cx="112" cy="112" r="48" fill="#ea580c" stroke="#431407" strokeWidth="3" />
          <line x1="64" y1="112" x2="160" y2="112" stroke="#431407" strokeWidth="3" />
          <line x1="112" y1="64" x2="112" y2="160" stroke="#431407" strokeWidth="3" />
          <path d="M78,78 Q104,112 78,146" fill="none" stroke="#431407" strokeWidth="3" />
          <path d="M146,78 Q120,112 146,146" fill="none" stroke="#431407" strokeWidth="3" />
        </svg>
      );

    case 'sport_soccer':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="140" fill="#0284c7" />
          <rect y="140" width="300" height="60" fill="#16a34a" />
          {/* Classic Black & White Ball */}
          <circle cx="150" cy="104" r="56" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
          <polygon points="150,82 170,96 162,120 138,120 130,96" fill="#09090b" />
          <polygon points="150,48 164,60 148,66 136,60" fill="#09090b" />
          <polygon points="198,86 206,104 190,112 184,96" fill="#09090b" />
          <polygon points="102,86 116,96 110,112 94,104" fill="#09090b" />
          <polygon points="178,144 166,136 176,126 190,132" fill="#09090b" />
          <polygon points="122,144 110,132 124,126 134,136" fill="#09090b" />
        </svg>
      );

    case 'sport_tennis':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#c2410c" />
          {/* Tennis Racket */}
          <g transform="translate(132,102) rotate(-30)">
            <ellipse cx="0" cy="-32" rx="34" ry="44" fill="none" stroke="#facc15" strokeWidth="8" />
            {[-20, -10, 0, 10, 20].map((x) => (
              <line key={x} x1={x} y1="-72" x2={x} y2="8" stroke="#f8fafc" strokeWidth="1.2" />
            ))}
            {[-58, -44, -30, -16, -2].map((y) => (
              <line key={y} x1="-30" y1={y} x2="30" y2={y} stroke="#f8fafc" strokeWidth="1.2" />
            ))}
            <rect x="-5" y="12" width="10" height="58" fill="#1e293b" />
          </g>
          {/* Neon Tennis Ball */}
          <circle cx="206" cy="116" r="32" fill="#bef264" stroke="#4d7c0f" strokeWidth="2.5" />
          <path d="M186,92 Q206,116 186,140" fill="none" stroke="#ffffff" strokeWidth="4" />
          <path d="M226,92 Q206,116 226,140" fill="none" stroke="#ffffff" strokeWidth="4" />
        </svg>
      );

    case 'sport_baseball':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#15803d" />
          {/* Wooden Bat */}
          <g transform="translate(150,104) rotate(-35)">
            <path d="M-6,76 L6,76 L10,-62 Q10,-78 0,-78 Q-10,-78 -10,-62 Z" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          </g>
          {/* Stitched Baseball */}
          <circle cx="192" cy="118" r="34" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <path d="M170,96 Q192,118 170,140" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="4 4" />
          <path d="M214,96 Q192,118 214,140" fill="none" stroke="#dc2626" strokeWidth="3" strokeDasharray="4 4" />
        </svg>
      );

    case 'sport_boxing':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <line x1="0" y1="60" x2="300" y2="60" stroke="#ef4444" strokeWidth="5" />
          <line x1="0" y1="100" x2="300" y2="100" stroke="#ffffff" strokeWidth="5" />
          <line x1="0" y1="140" x2="300" y2="140" stroke="#2563eb" strokeWidth="5" />
          {/* Left Red Glove */}
          <rect x="66" y="132" width="46" height="24" rx="4" fill="#ffffff" stroke="#991b1b" strokeWidth="2" />
          <path d="M62,132 C56,96 70,68 96,68 C122,68 134,92 126,118 L116,132 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          <ellipse cx="122" cy="108" rx="10" ry="16" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
          {/* Right Red Glove */}
          <rect x="188" y="132" width="46" height="24" rx="4" fill="#ffffff" stroke="#991b1b" strokeWidth="2" />
          <path d="M238,132 C244,96 230,68 204,68 C178,68 166,92 174,118 L184,132 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          <ellipse cx="178" cy="108" rx="10" ry="16" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
        </svg>
      );

    case 'sport_golf':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="130" fill="#38bdf8" />
          <rect y="130" width="300" height="70" fill="#22c55e" />
          {/* Putting Hole & Flagstick */}
          <ellipse cx="222" cy="148" rx="16" ry="5" fill="#064e3b" />
          <line x1="222" y1="42" x2="222" y2="148" stroke="#f8fafc" strokeWidth="3" />
          <polygon points="222,42 264,56 222,70" fill="#ef4444" />
          {/* Tee & Golf Ball */}
          <polygon points="94,142 110,142 104,166 100,166" fill="#dc2626" />
          <circle cx="102" cy="126" r="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="96" cy="122" r="2" fill="#94a3b8" />
          <circle cx="106" cy="120" r="2" fill="#94a3b8" />
          <circle cx="102" cy="130" r="2" fill="#94a3b8" />
        </svg>
      );

    case 'sport_volleyball':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#0ea5e9" />
          <rect y="145" width="300" height="55" fill="#fde68a" />
          <line x1="0" y1="126" x2="300" y2="126" stroke="#ffffff" strokeWidth="5" />
          {/* Paneled Volleyball */}
          <circle cx="150" cy="86" r="48" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
          <path d="M108,64 Q150,86 138,132" fill="none" stroke="#2563eb" strokeWidth="14" />
          <path d="M192,64 Q150,86 162,132" fill="none" stroke="#facc15" strokeWidth="14" />
          <circle cx="150" cy="86" r="48" fill="none" stroke="#1e293b" strokeWidth="3" />
        </svg>
      );

    case 'sport_pingpong':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0369a1" />
          {/* Net */}
          <rect y="146" width="300" height="16" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
          {/* Red Paddle */}
          <g transform="translate(110,96) rotate(-28)">
            <ellipse cx="0" cy="-14" rx="34" ry="38" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
            <rect x="-7" y="22" width="14" height="36" rx="3" fill="#d97706" />
          </g>
          {/* Black Paddle */}
          <g transform="translate(190,96) rotate(28)">
            <ellipse cx="0" cy="-14" rx="34" ry="38" fill="#18181b" stroke="#475569" strokeWidth="3" />
            <rect x="-7" y="22" width="14" height="36" rx="3" fill="#d97706" />
          </g>
          {/* Orange Ping Pong Ball */}
          <circle cx="150" cy="60" r="14" fill="#fb923c" stroke="#ffffff" strokeWidth="2" />
        </svg>
      );

    case 'sport_hockey':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e0f2fe" />
          <line x1="0" y1="150" x2="300" y2="150" stroke="#ef4444" strokeWidth="6" />
          {/* Hockey Stick */}
          <path d="M98,28 L142,140 Q148,154 166,154 L208,154 L208,140 L156,140 L114,22 Z" fill="#92400e" stroke="#451a03" strokeWidth="2.5" />
          {/* Black Puck */}
          <ellipse cx="222" cy="146" rx="22" ry="9" fill="#09090b" stroke="#475569" strokeWidth="2" />
          <rect x="200" y="146" width="44" height="10" fill="#18181b" />
          <ellipse cx="222" cy="156" rx="22" ry="9" fill="#18181b" />
        </svg>
      );

    case 'sport_cycling':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#7dd3fc" />
          <polygon points="0,145 75,65 155,145" fill="#475569" />
          <polygon points="110,145 215,50 300,145" fill="#334155" />
          <rect y="145" width="300" height="55" fill="#334155" />
          {/* Racing Bike */}
          <circle cx="88" cy="134" r="32" fill="none" stroke="#09090b" strokeWidth="6" />
          <circle cx="212" cy="134" r="32" fill="none" stroke="#09090b" strokeWidth="6" />
          <polygon points="88,134 142,134 176,84 118,84" fill="none" stroke="#facc15" strokeWidth="6" strokeLinejoin="round" />
          <line x1="176" y1="74" x2="212" y2="134" stroke="#facc15" strokeWidth="6" />
          <rect x="106" y="72" width="24" height="7" rx="3" fill="#09090b" />
          <path d="M174,74 L198,74 Q210,74 202,90" fill="none" stroke="#09090b" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    // ==================== MOVIES & ANIMATION (14) ====================
    case 'movie_up':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#38bdf8" />
          <ellipse cx="52" cy="54" rx="34" ry="16" fill="#ffffff" opacity="0.85" />
          <ellipse cx="252" cy="64" rx="32" ry="14" fill="#ffffff" opacity="0.85" />
          {/* Strings */}
          {[112, 128, 142, 158, 174, 188].map((x, i) => (
            <line key={i} x1={x} y1={52 + (i % 2) * 14} x2="150" y2="122" stroke="#f8fafc" strokeWidth="1" />
          ))}
          {/* Balloon Cluster */}
          {[
            [150, 32, '#ef4444'],
            [128, 42, '#facc15'],
            [172, 42, '#22c55e'],
            [110, 58, '#ec4899'],
            [190, 58, '#8b5cf6'],
            [140, 58, '#f97316'],
            [162, 58, '#06b6d4'],
            [126, 76, '#ef4444'],
            [150, 74, '#facc15'],
            [174, 76, '#ec4899'],
          ].map(([cx, cy, c], idx) => (
            <circle key={idx} cx={cx as number} cy={cy as number} r="15" fill={c as string} />
          ))}
          {/* Tiny Floating House */}
          <rect x="128" y="132" width="44" height="36" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />
          <polygon points="122,132 150,108 178,132" fill="#dc2626" />
          <rect x="144" y="146" width="12" height="22" fill="#7c2d12" />
        </svg>
      );

    case 'movie_frozen':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="p2Ice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c4a6e" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#p2Ice)" />
          {/* Ice Palace Spires */}
          <polygon points="150,18 134,80 166,80" fill="#bae6fd" />
          <polygon points="118,52 104,132 132,132" fill="#7dd3fc" />
          <polygon points="182,52 168,132 196,132" fill="#7dd3fc" />
          <rect x="112" y="80" width="76" height="90" fill="#e0f2fe" opacity="0.85" />
          <path d="M136,170 L136,128 Q150,112 164,128 L164,170 Z" fill="#0284c7" />
          {/* Friendly Snowman Beside Castle */}
          <circle cx="72" cy="156" r="18" fill="#ffffff" />
          <circle cx="72" cy="130" r="14" fill="#ffffff" />
          <circle cx="72" cy="108" r="12" fill="#ffffff" />
          <polygon points="72,108 90,111 72,114" fill="#f97316" />
          <circle cx="68" cy="105" r="2" fill="#0f172a" />
          <circle cx="76" cy="105" r="2" fill="#0f172a" />
        </svg>
      );

    case 'movie_toystory':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          {/* Iconic Blue Sky & Clouds Wallpaper */}
          <rect width="300" height="200" fill="#0284c7" />
          {[[60, 48], [235, 52], [248, 152], [58, 158]].map(([x, y], i) => (
            <g key={i} fill="#ffffff" opacity="0.9">
              <circle cx={x} cy={y} r="14" />
              <circle cx={x - 14} cy={y + 4} r="10" />
              <circle cx={x + 14} cy={y + 4} r="10" />
            </g>
          ))}
          {/* Cowboy Hat + Sheriff Star Badge */}
          <ellipse cx="150" cy="104" rx="68" ry="18" fill="#92400e" stroke="#451a03" strokeWidth="3" />
          <path d="M114,98 C118,52 134,54 150,62 C166,54 182,52 186,98 Z" fill="#b45309" stroke="#451a03" strokeWidth="3" />
          <rect x="116" y="88" width="68" height="8" fill="#451a03" />
          <polygon points="150,126 156,142 174,142 160,152 165,168 150,158 135,168 140,152 126,142 144,142" fill="#facc15" stroke="#a16207" strokeWidth="2" />
        </svg>
      );

    case 'movie_starwars':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#020617" />
          {[[38, 32], [242, 42], [268, 134], [52, 162], [150, 26]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#ffffff" />
          ))}
          {/* Space Station Moon */}
          <circle cx="220" cy="64" r="32" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="208" cy="54" r="9" fill="#334155" />
          {/* Crossed Lightsabers */}
          <line x1="78" y1="158" x2="216" y2="42" stroke="#38bdf8" strokeWidth="12" strokeLinecap="round" opacity="0.4" />
          <line x1="78" y1="158" x2="216" y2="42" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <line x1="222" y1="158" x2="84" y2="42" stroke="#ef4444" strokeWidth="12" strokeLinecap="round" opacity="0.4" />
          <line x1="222" y1="158" x2="84" y2="42" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <rect x="64" y="152" width="26" height="10" rx="2" transform="rotate(-40 77 157)" fill="#94a3b8" />
          <rect x="210" y="152" width="26" height="10" rx="2" transform="rotate(40 223 157)" fill="#94a3b8" />
        </svg>
      );

    case 'movie_lionking':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="p2Sav" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="55%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
          </defs>
          <rect width="300" height="200" fill="url(#p2Sav)" />
          <circle cx="150" cy="112" r="56" fill="#fef08a" />
          {/* Pride Rock */}
          <polygon points="0,200 0,136 168,94 188,112 130,152 130,200" fill="#1c1917" />
          {/* Lion Cub Silhouette held aloft / standing at tip */}
          <circle cx="158" cy="86" r="8" fill="#1c1917" />
          <rect x="142" y="88" width="16" height="10" rx="4" fill="#1c1917" />
          <path d="M142,92 Q132,82 128,88" stroke="#1c1917" strokeWidth="3" fill="none" />
        </svg>
      );

    case 'movie_jurassic':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#09090b" />
          <circle cx="150" cy="100" r="76" fill="#dc2626" stroke="#facc15" strokeWidth="6" />
          <circle cx="150" cy="100" r="64" fill="#eab308" />
          {/* T-Rex Silhouette */}
          <path d="M110,138 L124,104 L118,86 Q116,56 156,56 Q178,56 178,72 L154,74 L172,82 L146,84 L144,108 L164,138 L150,138 L138,118 L126,138 Z" fill="#09090b" />
          <rect x="74" y="138" width="152" height="18" fill="#09090b" />
        </svg>
      );

    case 'movie_titanic':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#0f172a" />
          <circle cx="248" cy="40" r="18" fill="#fef9c3" />
          <rect y="145" width="300" height="55" fill="#0369a1" />
          {/* 4 Smokestacks */}
          {[96, 128, 160, 192].map((x, i) => (
            <g key={i}>
              <rect x={x} y="64" width="14" height="36" transform={`skewX(-8)`} fill="#d97706" />
              <rect x={x} y="64" width="14" height="9" transform={`skewX(-8)`} fill="#09090b" />
            </g>
          ))}
          {/* Superstructure & Hull */}
          <rect x="72" y="96" width="154" height="22" rx="3" fill="#ffffff" />
          <polygon points="40,118 262,118 244,154 58,154" fill="#09090b" />
          <rect x="48" y="144" width="204" height="10" fill="#dc2626" />
        </svg>
      );

    case 'movie_harrypotter':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#31102f" />
          {/* Lightning Scar */}
          <polygon points="154,18 138,44 152,44 140,68 164,38 150,38" fill="#facc15" />
          {/* Round Glasses */}
          <circle cx="112" cy="108" r="28" fill="#1e1b4b" fillOpacity="0.45" stroke="#cbd5e1" strokeWidth="5" />
          <circle cx="188" cy="108" r="28" fill="#1e1b4b" fillOpacity="0.45" stroke="#cbd5e1" strokeWidth="5" />
          <path d="M140,108 Q150,98 160,108" fill="none" stroke="#cbd5e1" strokeWidth="5" />
          {/* Wand & Golden Snitch */}
          <line x1="68" y1="176" x2="234" y2="152" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <circle cx="242" cy="150" r="6" fill="#fef08a" />
          <circle cx="238" cy="60" r="12" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <path d="M226,56 Q204,42 200,56 Q216,60 226,60" fill="#f8fafc" />
          <path d="M250,56 Q272,42 276,56 Q260,60 250,60" fill="#f8fafc" />
        </svg>
      );

    case 'movie_spiderman':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e3a8a" />
          {/* Web */}
          <g stroke="#93c5fd" strokeWidth="1.5" opacity="0.5">
            <line x1="0" y1="0" x2="300" y2="200" />
            <line x1="300" y1="0" x2="0" y2="200" />
            <line x1="150" y1="0" x2="150" y2="200" />
            <circle cx="150" cy="100" r="85" fill="none" />
          </g>
          {/* Red Mask */}
          <ellipse cx="150" cy="100" rx="52" ry="64" fill="#dc2626" stroke="#09090b" strokeWidth="4" />
          {/* Angular White Eyes */}
          <path d="M112,84 Q124,74 142,96 Q124,110 112,84 Z" fill="#ffffff" stroke="#09090b" strokeWidth="4" />
          <path d="M188,84 Q176,74 158,96 Q176,110 188,84 Z" fill="#ffffff" stroke="#09090b" strokeWidth="4" />
        </svg>
      );

    case 'movie_ironman':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#450a0a" />
          {/* Red Helmet */}
          <path d="M98,46 Q150,24 202,46 L210,124 Q188,168 150,174 Q112,168 90,124 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          {/* Gold Faceplate */}
          <path d="M114,54 Q150,42 186,54 L182,126 L166,154 L134,154 L118,126 Z" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
          {/* Glowing Cyan Eyes */}
          <polygon points="120,88 144,94 140,102 122,98" fill="#38bdf8" stroke="#09090b" strokeWidth="2" />
          <polygon points="180,88 156,94 160,102 178,98" fill="#38bdf8" stroke="#09090b" strokeWidth="2" />
          <rect x="134" y="138" width="32" height="6" rx="2" fill="#7f1d1d" />
        </svg>
      );

    case 'movie_nemo':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0284c7" />
          {/* Anemone Tentacles */}
          {[42, 62, 82, 224, 244, 264].map((x, i) => (
            <path key={i} d={`M${x},200 Q${x + (i % 2 === 0 ? 10 : -10)},160 ${x},140`} stroke="#fb7185" strokeWidth="14" strokeLinecap="round" fill="none" />
          ))}
          {/* Clownfish Body */}
          <polygon points="212,102 246,74 246,130" fill="#f97316" stroke="#09090b" strokeWidth="3" />
          <ellipse cx="148" cy="102" rx="66" ry="38" fill="#f97316" stroke="#09090b" strokeWidth="3" />
          {/* White Stripes */}
          <path d="M122,68 Q132,102 122,136" fill="none" stroke="#ffffff" strokeWidth="14" />
          <path d="M168,66 Q178,102 168,138" fill="none" stroke="#ffffff" strokeWidth="14" />
          {/* Eye */}
          <circle cx="102" cy="92" r="9" fill="#ffffff" />
          <circle cx="100" cy="92" r="5" fill="#09090b" />
        </svg>
      );

    case 'movie_shrek':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#365314" />
          {/* Trumpet Ogre Ears */}
          <path d="M98,86 L54,54 L68,42 L106,72 Z" fill="#84cc16" stroke="#3f6212" strokeWidth="3" />
          <circle cx="58" cy="46" r="8" fill="#65a30d" stroke="#3f6212" strokeWidth="2.5" />
          <path d="M202,86 L246,54 L232,42 L194,72 Z" fill="#84cc16" stroke="#3f6212" strokeWidth="3" />
          <circle cx="242" cy="46" r="8" fill="#65a30d" stroke="#3f6212" strokeWidth="2.5" />
          {/* Green Ogre Head */}
          <ellipse cx="150" cy="106" rx="58" ry="60" fill="#84cc16" stroke="#3f6212" strokeWidth="4" />
          <circle cx="128" cy="92" r="10" fill="#ffffff" />
          <circle cx="128" cy="92" r="5" fill="#78350f" />
          <circle cx="172" cy="92" r="10" fill="#ffffff" />
          <circle cx="172" cy="92" r="5" fill="#78350f" />
          <ellipse cx="150" cy="114" rx="14" ry="9" fill="#65a30d" />
          <path d="M124,138 Q150,154 176,138" fill="none" stroke="#3f6212" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'movie_kungfupanda':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#991b1b" />
          <circle cx="150" cy="100" r="78" fill="#facc15" />
          {/* Straw Hat */}
          <polygon points="74,64 150,24 226,64" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          {/* Panda Face */}
          <circle cx="150" cy="112" r="46" fill="#ffffff" stroke="#09090b" strokeWidth="3" />
          <ellipse cx="132" cy="104" rx="12" ry="15" transform="rotate(-18 132 104)" fill="#09090b" />
          <ellipse cx="168" cy="104" rx="12" ry="15" transform="rotate(18 168 104)" fill="#09090b" />
          <circle cx="132" cy="102" r="4" fill="#4ade80" />
          <circle cx="168" cy="102" r="4" fill="#4ade80" />
          <ellipse cx="150" cy="122" rx="9" ry="6" fill="#09090b" />
          <path d="M138,136 Q150,144 162,136" fill="none" stroke="#09090b" strokeWidth="3" />
        </svg>
      );

    case 'movie_spiritedaway':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#1e1b4b" />
          <rect y="145" width="300" height="55" fill="#0f172a" />
          {/* Glowing Red Bathhouse Bridge */}
          <path d="M16,145 Q150,104 284,145" fill="none" stroke="#dc2626" strokeWidth="14" />
          {/* No-Face Spirit Figure */}
          <path d="M120,175 L126,64 Q150,36 174,64 L180,175 Z" fill="#09090b" />
          {/* White Mask */}
          <ellipse cx="150" cy="78" rx="18" ry="24" fill="#f8fafc" />
          <ellipse cx="142" cy="74" rx="4" ry="2.5" fill="#09090b" />
          <ellipse cx="158" cy="74" rx="4" ry="2.5" fill="#09090b" />
          <polygon points="142,60 138,68 146,68" fill="#9333ea" />
          <polygon points="158,60 154,68 162,68" fill="#9333ea" />
          <path d="M142,90 Q150,96 158,90" fill="none" stroke="#09090b" strokeWidth="2.5" />
          {/* Glowing Gold Orb */}
          <circle cx="104" cy="112" r="10" fill="#fde047" />
        </svg>
      );

    default:
      return null;
  }
}
