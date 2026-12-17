import React from 'react';

export function renderFloorPicturePart3(code: string): React.ReactNode | null {
  switch (code) {
    // ==================== PHILIPPINE HERITAGE (14) ====================
    case 'ph_mayon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <defs>
            <linearGradient id="p3MayonSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="300" height="160" fill="url(#p3MayonSky)" />
          <rect y="160" width="300" height="40" fill="#15803d" />
          {/* Wispy cloud ring near symmetrical cone */}
          <ellipse cx="150" cy="76" rx="46" ry="8" fill="#ffffff" opacity="0.85" />
          {/* Symmetrical Perfect Cone Volcano */}
          <path d="M18,165 C84,142 124,84 140,34 L160,34 C176,84 216,142 282,165 Z" fill="#166534" />
          <path d="M140,34 L160,34 L172,72 Q150,82 128,72 Z" fill="#57534e" />
          <circle cx="150" cy="24" r="10" fill="#e2e8f0" opacity="0.9" />
          <circle cx="160" cy="18" r="8" fill="#cbd5e1" opacity="0.8" />
          {/* Cagsawa bell tower foreground clue */}
          <rect x="48" y="132" width="18" height="34" fill="#a8a29e" stroke="#57534e" strokeWidth="2" />
          <polygon points="45,132 57,118 69,132" fill="#78716c" />
        </svg>
      );

    case 'ph_jeepney':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="154" fill="#38bdf8" />
          <rect y="154" width="300" height="46" fill="#334155" />
          {/* Colorful Jeepney Side + Front Perspective */}
          <rect x="44" y="64" width="206" height="72" rx="10" fill="#dc2626" stroke="#facc15" strokeWidth="3" />
          {/* Chrome Hood */}
          <path d="M26,96 L64,96 L64,136 L26,136 Q18,136 18,122 L18,108 Q18,96 26,96 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.5" />
          <circle cx="24" cy="116" r="6" fill="#fef08a" />
          {/* Roof & Rainbow Stripes */}
          <rect x="42" y="56" width="212" height="12" rx="5" fill="#facc15" />
          <rect x="64" y="106" width="184" height="8" fill="#facc15" />
          <rect x="64" y="114" width="184" height="8" fill="#2563eb" />
          <rect x="64" y="122" width="184" height="8" fill="#22c55e" />
          {/* Open Passenger Windows */}
          {[88, 128, 168, 208].map((x) => (
            <rect key={x} x={x} y="74" width="32" height="24" rx="4" fill="#bae6fd" stroke="#1e293b" strokeWidth="2" />
          ))}
          {/* Windshield */}
          <rect x="52" y="72" width="26" height="24" rx="3" fill="#e0f2fe" />
          {/* Wheels */}
          <circle cx="72" cy="144" r="19" fill="#09090b" stroke="#cbd5e1" strokeWidth="4" />
          <circle cx="212" cy="144" r="19" fill="#09090b" stroke="#cbd5e1" strokeWidth="4" />
        </svg>
      );

    case 'ph_chocolatehills':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#7dd3fc" />
          {/* Distant Blue-Green Mounds */}
          <path d="M-10,135 Q45,56 100,135 Z" fill="#a16207" opacity="0.65" />
          <path d="M68,135 Q128,48 188,135 Z" fill="#92400e" opacity="0.7" />
          <path d="M162,135 Q225,52 290,135 Z" fill="#a16207" opacity="0.65" />
          {/* Mid Brown Mounds */}
          <path d="M12,165 Q70,74 130,165 Z" fill="#78350f" />
          <path d="M104,165 Q165,78 228,165 Z" fill="#854d0e" />
          <path d="M192,165 Q250,82 310,165 Z" fill="#78350f" />
          {/* Foreground Hills */}
          <rect y="162" width="300" height="38" fill="#15803d" />
          <path d="M-20,190 Q52,102 126,190 Z" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          <path d="M88,192 Q154,104 220,192 Z" fill="#7c2d12" stroke="#451a03" strokeWidth="2" />
          <path d="M180,192 Q248,108 316,192 Z" fill="#92400e" stroke="#451a03" strokeWidth="2" />
        </svg>
      );

    case 'ph_barong':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          {/* Sheer Cream Piña Shirt */}
          <path d="M110,30 L78,48 L50,122 L76,132 L92,84 L92,174 L208,174 L208,84 L224,132 L250,122 L222,48 L190,30 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2.5" />
          {/* Mandarin/Pointed Collar */}
          <polygon points="116,28 150,48 184,28 172,22 150,36 128,22" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          {/* U-Shaped Embroidered Pechera Front */}
          <path d="M122,42 L122,120 Q150,136 178,120 L178,42 Z" fill="#fde68a" stroke="#d97706" strokeWidth="2" />
          <line x1="150" y1="44" x2="150" y2="128" stroke="#b45309" strokeWidth="2" />
          {[56, 72, 88, 104].map((y) => (
            <g key={y}>
              <circle cx="136" cy={y} r="4" fill="#d97706" opacity="0.6" />
              <circle cx="164" cy={y} r="4" fill="#d97706" opacity="0.6" />
              <circle cx="150" cy={y} r="2.2" fill="#92400e" />
            </g>
          ))}
        </svg>
      );

    case 'ph_eagle':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#064e3b" />
          <circle cx="150" cy="100" r="82" fill="#047857" opacity="0.45" />
          {/* Shaggy Crown Crest Feathers */}
          <polygon points="104,64 134,34 144,54" fill="#78350f" />
          <polygon points="122,52 156,22 158,50" fill="#92400e" />
          <polygon points="146,50 184,26 172,56" fill="#78350f" />
          <polygon points="168,58 202,44 182,70" fill="#92400e" />
          {/* Eagle Head & Neck */}
          <path d="M104,174 L112,72 C118,46 178,46 184,78 L194,174 Z" fill="#f5f5f4" />
          <path d="M114,70 Q150,48 184,74 L172,96 Q150,82 124,94 Z" fill="#78350f" />
          {/* Massive Blue-Grey Hooked Beak */}
          <path d="M168,78 L224,84 Q228,108 208,118 L206,102 L166,102 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          {/* Piercing Blue-Grey Eye */}
          <circle cx="154" cy="78" r="7" fill="#38bdf8" />
          <circle cx="155" cy="78" r="3.5" fill="#09090b" />
        </svg>
      );

    case 'ph_sampaguita':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#065f46" />
          {/* Garland Ribbon & Leaves */}
          <path d="M40,40 Q150,185 260,40" fill="none" stroke="#16a34a" strokeWidth="10" />
          {/* White Star-Shaped Jasmine Flowers */}
          {[
            [86, 86, 0.8],
            [150, 114, 1.15],
            [214, 86, 0.8],
          ].map(([cx, cy, s], idx) => (
            <g key={idx} transform={`translate(${cx},${cy}) scale(${s})`}>
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <ellipse key={a} cx="0" cy="-22" rx="9" ry="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" transform={`rotate(${a})`} />
              ))}
              <circle cx="0" cy="0" r="8" fill="#fde047" />
            </g>
          ))}
        </svg>
      );

    case 'ph_tumbangpreso':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#7dd3fc" />
          <rect y="145" width="300" height="55" fill="#d6d3d1" />
          {/* Chalk Circle on Street */}
          <ellipse cx="195" cy="166" rx="44" ry="12" fill="none" stroke="#ffffff" strokeWidth="4" />
          {/* Tin Can */}
          <rect x="178" y="106" width="34" height="56" rx="3" fill="#94a3b8" stroke="#475569" strokeWidth="2.5" />
          <rect x="178" y="122" width="34" height="24" fill="#dc2626" />
          {/* Flying Rubber Flip-Flop Slipper */}
          <g transform="translate(88,100) rotate(-22)">
            <ellipse cx="0" cy="0" rx="34" ry="14" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2.5" />
            <path d="M-12,-8 L12,0 L-12,8" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
          </g>
          <path d="M40,122 Q68,108 80,104" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 5" fill="none" />
        </svg>
      );

    case 'ph_taal':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="108" fill="#38bdf8" />
          {/* Outer Lake */}
          <rect y="108" width="300" height="92" fill="#0284c7" />
          {/* Volcano Island */}
          <path d="M46,154 L106,82 L130,90 L170,90 L194,82 L254,154 Z" fill="#15803d" />
          {/* Inner Crater Lake */}
          <ellipse cx="150" cy="112" rx="36" ry="14" fill="#0ea5e9" stroke="#78350f" strokeWidth="3" />
          {/* Tiny Inner Vulcan Point Cones */}
          <polygon points="134,116 146,96 158,116" fill="#65a30d" />
        </svg>
      );

    case 'ph_bahaykubo':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="150" fill="#bae6fd" />
          <rect y="150" width="300" height="50" fill="#16a34a" />
          {/* Bamboo Stilts */}
          <rect x="86" y="132" width="10" height="44" fill="#a16207" />
          <rect x="204" y="132" width="10" height="44" fill="#a16207" />
          <rect x="145" y="132" width="10" height="44" fill="#854d0e" />
          {/* Woven Sawali Hut Body */}
          <rect x="78" y="88" width="144" height="52" fill="#d97706" stroke="#78350f" strokeWidth="3" />
          {/* Capiz Window & Awning */}
          <rect x="102" y="102" width="38" height="24" fill="#fef9c3" stroke="#78350f" strokeWidth="2.5" />
          <line x1="121" y1="102" x2="121" y2="126" stroke="#78350f" strokeWidth="1.5" />
          <line x1="102" y1="114" x2="140" y2="114" stroke="#78350f" strokeWidth="1.5" />
          {/* Bamboo Ladder */}
          <line x1="168" y1="138" x2="184" y2="178" stroke="#78350f" strokeWidth="4" />
          <line x1="186" y1="138" x2="202" y2="178" stroke="#78350f" strokeWidth="4" />
          <line x1="173" y1="152" x2="191" y2="152" stroke="#78350f" strokeWidth="3" />
          <line x1="178" y1="166" x2="196" y2="166" stroke="#78350f" strokeWidth="3" />
          {/* Steep Nipa Roof */}
          <polygon points="56,94 150,24 244,94" fill="#92400e" stroke="#451a03" strokeWidth="3" />
        </svg>
      );

    case 'ph_parol':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="90" r="76" fill="#facc15" opacity="0.16" />
          {/* Outer Bamboo Ring */}
          <circle cx="150" cy="90" r="64" fill="none" stroke="#facc15" strokeWidth="5" />
          {/* Two Tails */}
          <polygon points="122,146 104,190 120,180 132,192 134,148" fill="#ef4444" />
          <polygon points="178,146 196,190 180,180 168,192 166,148" fill="#22c55e" />
          {/* 5-Pointed Star Lantern */}
          <polygon
            points="150,26 166,70 212,70 175,98 189,142 150,115 111,142 125,98 88,70 134,70"
            fill="#ef4444"
            stroke="#fef08a"
            strokeWidth="3"
          />
          <polygon
            points="150,52 159,78 186,78 164,94 172,120 150,104 128,120 136,94 114,78 141,78"
            fill="#facc15"
          />
          <circle cx="150" cy="90" r="12" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
        </svg>
      );

    case 'ph_carabao':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="135" fill="#7dd3fc" />
          <rect y="135" width="300" height="65" fill="#15803d" />
          {/* Carabao Body */}
          <rect x="86" y="88" width="118" height="60" rx="22" fill="#334155" />
          <rect x="96" y="134" width="14" height="36" rx="4" fill="#1e293b" />
          <rect x="178" y="134" width="14" height="36" rx="4" fill="#1e293b" />
          {/* Head & Wide Sweeping Crescent Horns */}
          <path d="M180,76 C140,36 226,24 260,54" fill="none" stroke="#09090b" strokeWidth="14" strokeLinecap="round" />
          <path d="M196,76 C178,42 222,30 248,50" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="212" cy="100" rx="26" ry="20" fill="#1e293b" />
          <circle cx="204" cy="94" r="3" fill="#ffffff" />
          <circle cx="226" cy="108" r="6" fill="#09090b" />
        </svg>
      );

    case 'ph_vinta':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#38bdf8" />
          <rect y="145" width="300" height="55" fill="#0284c7" />
          {/* Colorful Striped Rectangular Sail */}
          <polygon points="104,36 218,36 206,126 116,126" fill="#ef4444" />
          <rect x="116" y="54" width="96" height="16" fill="#facc15" />
          <rect x="116" y="70" width="94" height="16" fill="#22c55e" />
          <rect x="116" y="86" width="92" height="16" fill="#2563eb" />
          <rect x="116" y="102" width="90" height="16" fill="#ec4899" />
          {/* Mast & Outrigger Boat */}
          <line x1="158" y1="24" x2="158" y2="146" stroke="#78350f" strokeWidth="5" />
          <path d="M58,142 L242,142 L218,162 L82,162 Z" fill="#92400e" />
          <line x1="42" y1="168" x2="258" y2="168" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );

    case 'ph_terraces':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0284c7" />
          {/* Mountain Mist */}
          <ellipse cx="150" cy="40" rx="140" ry="22" fill="#e0f2fe" opacity="0.65" />
          {/* Green Carved Rice Steps */}
          <path d="M0,74 Q150,56 300,74 L300,200 L0,200 Z" fill="#15803d" />
          <path d="M0,96 Q150,74 300,96 L300,114 Q150,92 0,114 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <path d="M0,122 Q150,98 300,122 L300,140 Q150,116 0,140 Z" fill="#4ade80" stroke="#14532d" strokeWidth="2" />
          <path d="M0,148 Q150,124 300,148 L300,168 Q150,144 0,168 Z" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <path d="M0,174 Q150,152 300,174 L300,200 L0,200 Z" fill="#166534" stroke="#14532d" strokeWidth="2" />
        </svg>
      );

    case 'ph_lechon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#451a03" />
          {/* Banana Leaf Platter */}
          <ellipse cx="150" cy="148" rx="116" ry="24" fill="#16a34a" stroke="#14532d" strokeWidth="3" />
          {/* Bamboo Roasting Spit */}
          <line x1="22" y1="114" x2="278" y2="114" stroke="#fde68a" strokeWidth="8" strokeLinecap="round" />
          {/* Crispy Golden-Brown Roasted Pig */}
          <ellipse cx="152" cy="112" rx="72" ry="38" fill="#b45309" stroke="#78350f" strokeWidth="3" />
          <ellipse cx="152" cy="100" rx="54" ry="20" fill="#d97706" opacity="0.6" />
          {/* Head & Ears & Apple */}
          <circle cx="84" cy="106" r="24" fill="#b45309" stroke="#78350f" strokeWidth="3" />
          <polygon points="74,84 86,66 96,84" fill="#92400e" />
          <circle cx="62" cy="114" r="9" fill="#ef4444" />
        </svg>
      );

    // ==================== EVERYDAY OBJECTS (14) ====================
    case 'obj_compass':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          <circle cx="150" cy="30" r="10" fill="none" stroke="#facc15" strokeWidth="5" />
          <circle cx="150" cy="108" r="68" fill="#eab308" stroke="#a16207" strokeWidth="4" />
          <circle cx="150" cy="108" r="56" fill="#fefce8" />
          {/* Compass Rose Ticks */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line key={a} x1="150" y1="54" x2="150" y2="64" stroke="#475569" strokeWidth="3" transform={`rotate(${a} 150 108)`} />
          ))}
          {/* Red North / Silver South Needle */}
          <g transform="rotate(32 150 108)">
            <polygon points="150,62 162,108 138,108" fill="#dc2626" />
            <polygon points="150,154 162,108 138,108" fill="#94a3b8" />
            <circle cx="150" cy="108" r="6" fill="#1e293b" />
          </g>
        </svg>
      );

    case 'obj_umbrella':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e0f2fe" />
          {/* Raindrops */}
          {[[48, 42], [78, 72], [238, 46], [262, 86], [56, 134]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3" ry="7" fill="#0284c7" opacity="0.6" />
          ))}
          {/* Handle */}
          <line x1="150" y1="26" x2="150" y2="160" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
          <path d="M150,158 C150,180 124,180 124,162" fill="none" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          {/* Scalloped Canopy */}
          <path d="M52,108 C52,48 248,48 248,108 Q224,96 200,108 Q175,96 150,108 Q125,96 100,108 Q76,96 52,108 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="3" />
          <path d="M100,108 C108,60 132,46 150,42 C168,46 192,60 200,108 Q175,96 150,108 Q125,96 100,108 Z" fill="#facc15" />
        </svg>
      );

    case 'obj_hourglass':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e1b4b" />
          {/* Wood Caps & Pillars */}
          <rect x="92" y="24" width="116" height="12" rx="4" fill="#b45309" />
          <rect x="92" y="164" width="116" height="12" rx="4" fill="#b45309" />
          <rect x="102" y="36" width="6" height="128" fill="#d97706" />
          <rect x="192" y="36" width="6" height="128" fill="#d97706" />
          {/* Glass Bulbs */}
          <path d="M112,36 L188,36 C188,76 156,94 156,100 C156,106 188,124 188,164 L112,164 C112,124 144,106 144,100 C144,94 112,76 112,36 Z" fill="#bae6fd" fillOpacity="0.35" stroke="#e0f2fe" strokeWidth="3" />
          {/* Golden Sand */}
          <polygon points="122,68 178,68 150,96" fill="#facc15" />
          <line x1="150" y1="98" x2="150" y2="150" stroke="#facc15" strokeWidth="3" />
          <path d="M116,162 Q150,126 184,162 Z" fill="#facc15" />
        </svg>
      );

    case 'obj_corkscrew':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f1f5f9" />
          {/* T-Handle */}
          <rect x="94" y="28" width="112" height="20" rx="10" fill="#78350f" />
          {/* Metal Shaft */}
          <rect x="144" y="48" width="12" height="34" fill="#64748b" />
          {/* Cork */}
          <rect x="132" y="138" width="36" height="38" rx="4" fill="#d97706" stroke="#92400e" strokeWidth="2" />
          {/* Spiral Auger Screw */}
          <path d="M150,82 C168,88 168,98 150,104 C132,110 132,120 150,126 C168,132 168,140 150,148" fill="none" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'obj_stapler':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#e2e8f0" />
          {/* Base */}
          <rect x="52" y="136" width="196" height="18" rx="6" fill="#0f172a" />
          <rect x="66" y="128" width="28" height="8" rx="2" fill="#94a3b8" />
          {/* Spring Hinge & Upper Red Arm */}
          <path d="M56,120 L236,68 C248,65 254,84 242,92 L62,134 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
          <rect x="74" y="116" width="136" height="12" fill="#cbd5e1" transform="rotate(-14 142 122)" />
        </svg>
      );

    case 'obj_magnifier':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          <g transform="translate(136,88) rotate(-42)">
            {/* Handle */}
            <rect x="-10" y="54" width="20" height="72" rx="8" fill="#1e293b" />
            <rect x="-6" y="42" width="12" height="16" fill="#94a3b8" />
            {/* Glass & Metallic Rim */}
            <circle cx="0" cy="0" r="48" fill="#bae6fd" fillOpacity="0.6" stroke="#475569" strokeWidth="10" />
            <path d="M-24,-22 A32,32 0 0,1 18,-26" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'obj_wrench':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          <g transform="translate(150,100) rotate(-38)">
            {/* Steel Handle */}
            <rect x="-86" y="-12" width="166" height="24" rx="10" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
            {/* Left Open-End Jaw */}
            <path d="M-86,-26 C-118,-26 -124,26 -86,26 L-70,12 L-96,12 L-96,-12 L-70,-12 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
            {/* Right Crescent / Box Jaw */}
            <path d="M80,-28 C114,-28 122,28 80,28 L66,12 L94,12 L94,-12 L66,-12 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'obj_stethoscope':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#ecfeff" />
          {/* Earpieces & Binaurals */}
          <path d="M98,32 C84,78 96,104 128,108 C160,104 172,78 158,32" fill="none" stroke="#475569" strokeWidth="8" strokeLinecap="round" />
          <circle cx="98" cy="28" r="6" fill="#0f172a" />
          <circle cx="158" cy="28" r="6" fill="#0f172a" />
          {/* Flexible Rubber Tubing */}
          <path d="M128,108 C128,162 214,174 214,116" fill="none" stroke="#0284c7" strokeWidth="10" strokeLinecap="round" />
          {/* Silver Chest Piece */}
          <circle cx="214" cy="108" r="22" fill="#cbd5e1" stroke="#475569" strokeWidth="4" />
          <circle cx="214" cy="108" r="12" fill="#e2e8f0" />
        </svg>
      );

    case 'obj_clothespin':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#bae6fd" />
          <g transform="translate(150,102) rotate(-32)">
            {/* Two Wooden Prongs */}
            <polygon points="-92,-16 86,-8 86,-2 -92,-2" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <polygon points="-92,16 86,8 86,2 -92,2" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
            {/* Metal Coil Spring */}
            <circle cx="14" cy="0" r="11" fill="none" stroke="#cbd5e1" strokeWidth="5" />
          </g>
        </svg>
      );

    case 'obj_whisk':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef9c3" />
          <g transform="translate(150,102) rotate(36)">
            {/* Handle */}
            <rect x="-8" y="34" width="16" height="62" rx="8" fill="#ef4444" stroke="#991b1b" strokeWidth="2.5" />
            <rect x="-9" y="24" width="18" height="14" rx="2" fill="#94a3b8" />
            {/* Balloon Wire Loops */}
            <ellipse cx="0" cy="-28" rx="34" ry="54" fill="none" stroke="#475569" strokeWidth="3.5" />
            <ellipse cx="0" cy="-28" rx="22" ry="54" fill="none" stroke="#64748b" strokeWidth="3.5" />
            <ellipse cx="0" cy="-28" rx="10" ry="54" fill="none" stroke="#94a3b8" strokeWidth="3.5" />
            <line x1="0" y1="24" x2="0" y2="-82" stroke="#475569" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'obj_drawingcompass':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#f8fafc" />
          {/* Dotted Circle Drawn on Paper */}
          <circle cx="132" cy="144" r="46" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
          {/* Top Knob & Hinge */}
          <rect x="144" y="18" width="12" height="24" rx="4" fill="#1e293b" />
          <circle cx="150" cy="48" r="12" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          {/* Left Needle Leg */}
          <polygon points="142,56 122,146 130,148 150,58" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <line x1="125" y1="146" x2="120" y2="162" stroke="#0f172a" strokeWidth="3" />
          {/* Right Pencil Leg */}
          <polygon points="158,56 178,144 170,146 150,58" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <rect x="171" y="122" width="10" height="34" rx="2" transform="rotate(-14 176 138)" fill="#facc15" stroke="#a16207" strokeWidth="2" />
        </svg>
      );

    case 'obj_tapemeasure':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          {/* Extended Yellow Ribbon */}
          <rect x="140" y="124" width="124" height="22" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
          {[156, 170, 184, 198, 212, 226, 240, 254].map((x, i) => (
            <line key={x} x1={x} y1="124" x2={x} y2={i % 2 === 0 ? 136 : 132} stroke="#09090b" strokeWidth="2" />
          ))}
          <rect x="260" y="120" width="8" height="30" rx="2" fill="#94a3b8" />
          {/* Tape Case */}
          <path d="M52,146 L52,96 C52,52 146,52 146,96 L146,146 Z" fill="#f97316" stroke="#09090b" strokeWidth="4" />
          <circle cx="99" cy="100" r="24" fill="#0f172a" />
        </svg>
      );

    case 'obj_colander':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#fef3c7" />
          {/* Side Handles */}
          <path d="M58,82 C36,82 36,104 62,104" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" />
          <path d="M242,82 C264,82 264,104 238,104" fill="none" stroke="#64748b" strokeWidth="8" strokeLinecap="round" />
          {/* Pedestal Base */}
          <polygon points="116,154 184,154 192,168 108,168" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          {/* Perforated Bowl */}
          <path d="M62,76 L238,76 C234,132 198,156 150,156 C102,156 66,132 62,76 Z" fill="#cbd5e1" stroke="#475569" strokeWidth="3" />
          <ellipse cx="150" cy="76" rx="88" ry="16" fill="#e2e8f0" stroke="#475569" strokeWidth="3" />
          {/* Drain Holes */}
          {[100, 125, 150, 175, 200].map((x) => (
            <g key={x}>
              <circle cx={x} cy="112" r="4" fill="#334155" />
              <circle cx={x} cy="132" r="4" fill="#334155" />
            </g>
          ))}
        </svg>
      );

    case 'obj_padlock':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* U-Shackle */}
          <path d="M110,90 L110,56 A40,40 0 0,1 190,56 L190,90" fill="none" stroke="#cbd5e1" strokeWidth="18" strokeLinecap="round" />
          {/* Brass Lock Body */}
          <rect x="88" y="84" width="124" height="90" rx="14" fill="#eab308" stroke="#a16207" strokeWidth="4" />
          {/* Keyhole */}
          <circle cx="150" cy="120" r="11" fill="#1e293b" />
          <polygon points="145,124 155,124 158,148 142,148" fill="#1e293b" />
        </svg>
      );

    // ==================== MYTHOLOGY & LEGENDS (14) ====================
    case 'myth_zeus':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e3a8a" />
          {/* Olympus Storm Clouds */}
          <ellipse cx="70" cy="166" rx="76" ry="30" fill="#f8fafc" opacity="0.85" />
          <ellipse cx="230" cy="166" rx="76" ry="30" fill="#f8fafc" opacity="0.85" />
          {/* Bearded Sky King & Gold Crown Wreath */}
          <circle cx="116" cy="86" r="30" fill="#fed7aa" />
          <path d="M88,82 C88,46 144,46 144,82 Z" fill="#f8fafc" />
          <path d="M86,96 Q116,144 146,96 Z" fill="#ffffff" />
          <circle cx="106" cy="82" r="3" fill="#0f172a" />
          <circle cx="126" cy="82" r="3" fill="#0f172a" />
          {/* Giant Blazing Lightning Bolt */}
          <polygon points="214,22 170,92 198,92 168,166 238,78 206,78" fill="#facc15" stroke="#fef9c3" strokeWidth="3" />
        </svg>
      );

    case 'myth_thor':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0f172a" />
          {/* Blue Lightning Sparks */}
          <polygon points="48,32 76,68 62,68 88,108" fill="none" stroke="#38bdf8" strokeWidth="4" />
          <polygon points="252,32 224,68 238,68 212,108" fill="none" stroke="#38bdf8" strokeWidth="4" />
          {/* Mjölnir Hammer */}
          <g transform="translate(150,98) rotate(-24)">
            <rect x="-10" y="24" width="20" height="68" rx="4" fill="#78350f" stroke="#451a03" strokeWidth="2.5" />
            <rect x="-56" y="-34" width="112" height="62" rx="8" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="3" />
            <line x1="-38" y1="-34" x2="-38" y2="28" stroke="#475569" strokeWidth="3" />
            <line x1="38" y1="-34" x2="38" y2="28" stroke="#475569" strokeWidth="3" />
          </g>
        </svg>
      );

    case 'myth_medusa':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#14532d" />
          {/* Coiling Living Snakes Hair */}
          {[
            'M118,54 Q84,22 64,46',
            'M138,44 Q122,12 106,30',
            'M162,44 Q178,12 194,30',
            'M182,54 Q216,22 236,46',
            'M108,84 Q66,76 58,104',
            'M192,84 Q234,76 242,104',
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#22c55e" strokeWidth="10" strokeLinecap="round" />
          ))}
          {/* Gorgon Face */}
          <ellipse cx="150" cy="108" rx="44" ry="52" fill="#86efac" stroke="#166534" strokeWidth="3" />
          <ellipse cx="134" cy="96" rx="8" ry="5" fill="#facc15" />
          <ellipse cx="166" cy="96" rx="8" ry="5" fill="#facc15" />
          <line x1="134" y1="92" x2="134" y2="100" stroke="#09090b" strokeWidth="2.5" />
          <line x1="166" y1="92" x2="166" y2="100" stroke="#09090b" strokeWidth="2.5" />
          <path d="M134,132 Q150,126 166,132" fill="none" stroke="#166534" strokeWidth="3" />
        </svg>
      );

    case 'myth_phoenix':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#450a0a" />
          {/* Flames Rising from Ashes */}
          <ellipse cx="150" cy="178" rx="70" ry="12" fill="#57534e" />
          {/* Outstretched Fire Wings */}
          <path d="M150,110 C112,56 44,32 34,80 C56,88 76,108 112,124 Z" fill="#f97316" stroke="#facc15" strokeWidth="2" />
          <path d="M150,110 C188,56 256,32 266,80 C244,88 224,108 188,124 Z" fill="#f97316" stroke="#facc15" strokeWidth="2" />
          {/* Tail Plumes */}
          <path d="M142,126 Q128,162 114,174" stroke="#facc15" strokeWidth="8" strokeLinecap="round" fill="none" />
          <path d="M150,126 L150,178" stroke="#ef4444" strokeWidth="10" strokeLinecap="round" />
          <path d="M158,126 Q172,162 186,174" stroke="#facc15" strokeWidth="8" strokeLinecap="round" fill="none" />
          {/* Bird Body & Crest */}
          <ellipse cx="150" cy="102" rx="18" ry="30" fill="#dc2626" />
          <circle cx="150" cy="64" r="14" fill="#facc15" />
          <polygon points="158,60 176,66 158,72" fill="#fb923c" />
          <polygon points="140,52 132,32 148,46 158,28 158,52" fill="#fde047" />
        </svg>
      );

    case 'myth_anubis':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#78350f" />
          {/* Tall Pointed Jackal Ears */}
          <polygon points="116,74 104,18 136,58" fill="#09090b" stroke="#facc15" strokeWidth="2" />
          <polygon points="156,74 148,18 176,58" fill="#09090b" stroke="#facc15" strokeWidth="2" />
          {/* Jackal Head & Long Snout */}
          <path d="M108,80 C108,54 166,54 176,82 L214,98 L210,114 L164,114 L166,160 L106,160 Z" fill="#09090b" />
          {/* Gold Egyptian Collar & Eye */}
          <path d="M102,158 Q136,184 170,158 L178,184 L94,184 Z" fill="#facc15" />
          <ellipse cx="152" cy="84" rx="8" ry="4" fill="#fde047" />
          {/* Golden Ankh Symbol */}
          <circle cx="242" cy="88" r="12" fill="none" stroke="#facc15" strokeWidth="6" />
          <line x1="242" y1="100" x2="242" y2="146" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
          <line x1="224" y1="114" x2="260" y2="114" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'myth_minotaur':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#292524" />
          {/* Stone Maze Lines */}
          <rect x="20" y="20" width="260" height="160" fill="none" stroke="#57534e" strokeWidth="6" />
          <line x1="20" y1="70" x2="80" y2="70" stroke="#57534e" strokeWidth="6" />
          <line x1="220" y1="130" x2="280" y2="130" stroke="#57534e" strokeWidth="6" />
          {/* Giant Curved Bull Horns */}
          <path d="M114,68 C74,56 76,22 98,18 C92,36 96,48 122,56 Z" fill="#fef3c7" stroke="#a16207" strokeWidth="2" />
          <path d="M186,68 C226,56 224,22 202,18 C208,36 204,48 178,56 Z" fill="#fef3c7" stroke="#a16207" strokeWidth="2" />
          {/* Bull Head & Broad Shoulders */}
          <path d="M90,176 L108,126 L192,126 L210,176 Z" fill="#7c2d12" />
          <path d="M112,56 L188,56 L176,124 Q150,144 124,124 Z" fill="#9a3412" stroke="#431407" strokeWidth="3" />
          <circle cx="132" cy="84" r="5" fill="#ef4444" />
          <circle cx="168" cy="84" r="5" fill="#ef4444" />
          {/* Gold Nose Ring */}
          <circle cx="150" cy="128" r="12" fill="none" stroke="#facc15" strokeWidth="5" />
        </svg>
      );

    case 'myth_excalibur':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#1e293b" />
          <circle cx="150" cy="84" r="64" fill="#38bdf8" opacity="0.2" />
          {/* Glowing Steel Sword */}
          <rect x="145" y="18" width="10" height="26" rx="2" fill="#78350f" />
          <circle cx="150" cy="16" r="7" fill="#facc15" />
          <rect x="122" y="42" width="56" height="9" rx="3" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <polygon points="141,51 159,51 157,134 143,134" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="2" />
          <line x1="150" y1="52" x2="150" y2="128" stroke="#ffffff" strokeWidth="2" />
          {/* Massive Stone Boulder */}
          <polygon points="74,182 96,126 140,114 204,126 226,182" fill="#64748b" stroke="#334155" strokeWidth="3" />
        </svg>
      );

    case 'myth_poseidon':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#0369a1" />
          {/* Ocean Waves */}
          <path d="M0,145 Q40,120 80,145 T160,145 T240,145 T300,145 L300,200 L0,200 Z" fill="#0284c7" />
          {/* Golden Three-Pronged Trident */}
          <rect x="145" y="76" width="10" height="106" fill="#facc15" stroke="#a16207" strokeWidth="2" />
          <path d="M104,34 L104,76 Q104,96 150,96 Q196,96 196,76 L196,34" fill="none" stroke="#facc15" strokeWidth="10" strokeLinecap="round" />
          <polygon points="104,18 96,38 112,38" fill="#fde047" />
          <polygon points="150,12 141,36 159,36" fill="#fde047" />
          <rect x="145" y="34" width="10" height="58" fill="#facc15" />
          <polygon points="196,18 188,38 204,38" fill="#fde047" />
        </svg>
      );

    case 'myth_pegasus':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#0284c7" />
          {/* Clouds */}
          <ellipse cx="64" cy="160" rx="54" ry="18" fill="#ffffff" opacity="0.6" />
          <ellipse cx="238" cy="156" rx="54" ry="18" fill="#ffffff" opacity="0.6" />
          {/* White Stallion Silhouette & Great Feathered Wings */}
          <path d="M126,98 C86,36 44,24 46,64 C68,74 88,92 122,114 Z" fill="#ffffff" stroke="#bae6fd" strokeWidth="2" />
          <path d="M150,96 C120,38 82,18 76,56 C96,68 114,88 140,110 Z" fill="#f8fafc" stroke="#bae6fd" strokeWidth="2" />
          {/* Horse Body & Head */}
          <ellipse cx="152" cy="126" rx="44" ry="22" fill="#ffffff" />
          <path d="M174,116 L196,72 L222,84 L216,96 L194,94 L188,128 Z" fill="#ffffff" />
          <path d="M110,122 L84,136" stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          <line x1="124" y1="142" x2="112" y2="174" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
          <line x1="176" y1="142" x2="194" y2="170" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'myth_cerberus':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#450a0a" />
          {/* Underworld Flames */}
          <polygon points="0,200 32,144 64,178 104,134 150,180 198,136 244,176 276,142 300,200" fill="#ea580c" opacity="0.55" />
          {/* Three Hound Heads */}
          {[
            { cx: 82, cy: 96, r: -14 },
            { cx: 150, cy: 76, r: 0 },
            { cx: 218, cy: 96, r: 14 },
          ].map((h, i) => (
            <g key={i} transform={`translate(${h.cx},${h.cy}) rotate(${h.r})`}>
              <polygon points="-24,-12 -28,-40 -6,-20" fill="#09090b" />
              <polygon points="24,-12 28,-40 6,-20" fill="#09090b" />
              <circle cx="0" cy="0" r="28" fill="#18181b" stroke="#52525b" strokeWidth="2" />
              <circle cx="-10" cy="-4" r="4" fill="#ef4444" />
              <circle cx="10" cy="-4" r="4" fill="#ef4444" />
              <path d="M-12,14 L12,14" stroke="#f8fafc" strokeWidth="3" strokeDasharray="4 4" />
            </g>
          ))}
          <path d="M84,180 L96,118 L204,118 L216,180 Z" fill="#09090b" />
        </svg>
      );

    case 'myth_trojanhorse':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="154" fill="#7dd3fc" />
          <rect y="154" width="300" height="46" fill="#ca8a04" />
          {/* Wheeled Wooden Platform */}
          <rect x="66" y="148" width="168" height="14" fill="#78350f" />
          <circle cx="90" cy="166" r="14" fill="#451a03" stroke="#d97706" strokeWidth="3" />
          <circle cx="210" cy="166" r="14" fill="#451a03" stroke="#d97706" strokeWidth="3" />
          {/* Giant Planked Wooden Horse */}
          <rect x="96" y="72" width="108" height="46" rx="6" fill="#b45309" stroke="#451a03" strokeWidth="3" />
          <rect x="106" y="118" width="16" height="32" fill="#92400e" />
          <rect x="178" y="118" width="16" height="32" fill="#92400e" />
          <polygon points="178,76 208,24 242,44 234,60 208,52 198,84" fill="#b45309" stroke="#451a03" strokeWidth="3" />
          <rect x="128" y="84" width="44" height="22" fill="#78350f" stroke="#451a03" strokeWidth="2" />
        </svg>
      );

    case 'myth_cyclops':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="200" fill="#3f6212" />
          {/* Giant Head */}
          <path d="M96,174 L96,86 C96,36 204,36 204,86 L204,174 Z" fill="#a16207" stroke="#451a03" strokeWidth="3" />
          {/* Thick Unibrow */}
          <path d="M110,68 Q150,52 190,68" fill="none" stroke="#1c1917" strokeWidth="10" strokeLinecap="round" />
          {/* Single Giant Eye */}
          <circle cx="150" cy="92" r="28" fill="#ffffff" stroke="#451a03" strokeWidth="4" />
          <circle cx="150" cy="92" r="13" fill="#dc2626" />
          <circle cx="150" cy="92" r="6" fill="#09090b" />
          {/* Grinning Fangs */}
          <rect x="118" y="136" width="64" height="16" rx="6" fill="#451a03" />
          <polygon points="124,152 130,136 136,152" fill="#ffffff" />
          <polygon points="164,152 170,136 176,152" fill="#ffffff" />
        </svg>
      );

    case 'myth_mermaid':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="145" fill="#0284c7" />
          <circle cx="236" cy="48" r="24" fill="#fef08a" />
          <rect y="145" width="300" height="55" fill="#0369a1" />
          {/* Rock */}
          <polygon points="48,180 86,120 176,124 202,180" fill="#475569" />
          {/* Flowing Hair, Torso & Shimmering Fish Tail */}
          <path d="M114,48 C100,68 96,94 114,108 L138,104 L140,48 Z" fill="#dc2626" />
          <circle cx="132" cy="54" r="14" fill="#fed7aa" />
          <rect x="122" y="68" width="20" height="34" rx="8" fill="#fed7aa" />
          <path d="M122,102 C122,140 162,154 206,144 L206,128 C176,136 144,126 142,102 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.5" />
          <polygon points="204,136 244,114 232,136 244,158" fill="#2dd4bf" stroke="#0f766e" strokeWidth="2" />
        </svg>
      );

    case 'myth_kraken':
      return (
        <svg viewBox="0 0 300 200" className="w-full h-full">
          <rect width="300" height="140" fill="#0f172a" />
          <rect y="140" width="300" height="60" fill="#0284c7" />
          {/* Tiny Ship Being Wrapped */}
          <polygon points="104,136 196,136 184,156 116,156" fill="#78350f" />
          <line x1="150" y1="68" x2="150" y2="136" stroke="#78350f" strokeWidth="5" />
          <polygon points="150,74 186,102 150,116" fill="#f8fafc" />
          {/* Colossal Monster Tentacles */}
          {[
            'M60,185 Q42,84 86,58',
            'M96,185 Q82,110 124,96',
            'M240,185 Q258,84 214,58',
            'M204,185 Q218,110 176,96',
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#be123c" strokeWidth="14" strokeLinecap="round" />
          ))}
        </svg>
      );

    default:
      return null;
  }
}
