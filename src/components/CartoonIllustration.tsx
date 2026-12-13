import React from 'react';

interface CartoonIllustrationProps {
  wordId: string;
  className?: string;
  tintColor?: string;
}

const STROKE = '#1E3A5F';

export const CartoonIllustration: React.FC<CartoonIllustrationProps> = ({
  wordId,
  className = 'w-32 h-32',
  tintColor,
}) => {
  const renderArt = () => {
    switch (wordId) {
      // === ANIMALS ===
      case 'cat':
        return (
          <g>
            {/* Ears */}
            <path d="M52 72 L40 28 L82 52 Z" fill={tintColor || '#FB923C'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M148 72 L160 28 L118 52 Z" fill={tintColor || '#FB923C'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M54 62 L48 38 L74 52 Z" fill="#FDBA74" />
            <path d="M146 62 L152 38 L126 52 Z" fill="#FDBA74" />
            {/* Face */}
            <ellipse cx="100" cy="110" rx="60" ry="52" fill={tintColor || '#FB923C'} stroke={STROKE} strokeWidth="6" />
            <ellipse cx="100" cy="126" rx="34" ry="24" fill="#FFEDD5" />
            {/* Stripes */}
            <path d="M92 60 L92 74 M100 58 L100 76 M108 60 L108 74" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
            {/* Eyes */}
            <circle cx="76" cy="100" r="9" fill={STROKE} />
            <circle cx="73" cy="97" r="3" fill="#FFF" />
            <circle cx="124" cy="100" r="9" fill={STROKE} />
            <circle cx="121" cy="97" r="3" fill="#FFF" />
            {/* Cheeks */}
            <ellipse cx="58" cy="116" rx="9" ry="5" fill="#FB7185" opacity="0.6" />
            <ellipse cx="142" cy="116" rx="9" ry="5" fill="#FB7185" opacity="0.6" />
            {/* Nose & Mouth */}
            <polygon points="94,114 106,114 100,122" fill="#F43F5E" />
            <path d="M100 122 Q92 132 86 126 M100 122 Q108 132 114 126" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
            {/* Whiskers */}
            <path d="M30 108 L54 112 M28 122 L54 120 M170 108 L146 112 M172 122 L146 120" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'dog':
        return (
          <g>
            {/* Floppy Ears */}
            <ellipse cx="44" cy="104" rx="20" ry="38" transform="rotate(14 44 104)" fill="#78350F" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="156" cy="104" rx="20" ry="38" transform="rotate(-14 156 104)" fill="#78350F" stroke={STROKE} strokeWidth="6" />
            {/* Head */}
            <ellipse cx="100" cy="106" rx="56" ry="52" fill={tintColor || '#D97706'} stroke={STROKE} strokeWidth="6" />
            {/* Spot & Snout */}
            <circle cx="76" cy="94" r="18" fill="#92400E" opacity="0.45" />
            <ellipse cx="100" cy="124" rx="32" ry="24" fill="#FEF3C7" />
            {/* Eyes */}
            <circle cx="76" cy="94" r="9" fill={STROKE} />
            <circle cx="73" cy="91" r="3" fill="#FFF" />
            <circle cx="124" cy="94" r="9" fill={STROKE} />
            <circle cx="121" cy="91" r="3" fill="#FFF" />
            {/* Nose & Tongue */}
            <ellipse cx="100" cy="114" rx="11" ry="8" fill={STROKE} />
            <path d="M93 132 Q100 148 107 132" fill="#FB7185" stroke={STROKE} strokeWidth="4" />
            <path d="M84 126 Q100 138 116 126" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'cow':
        return (
          <g>
            {/* Horns */}
            <path d="M62 56 Q52 34 68 38 Q74 44 74 56" fill="#FDE047" stroke={STROKE} strokeWidth="5" />
            <path d="M138 56 Q148 34 132 38 Q126 44 126 56" fill="#FDE047" stroke={STROKE} strokeWidth="5" />
            {/* Ears */}
            <ellipse cx="42" cy="76" rx="18" ry="10" transform="rotate(-20 42 76)" fill="#FFF" stroke={STROKE} strokeWidth="5" />
            <ellipse cx="158" cy="76" rx="18" ry="10" transform="rotate(20 158 76)" fill="#FFF" stroke={STROKE} strokeWidth="5" />
            {/* Head */}
            <ellipse cx="100" cy="100" rx="54" ry="50" fill={tintColor || '#FFFFFF'} stroke={STROKE} strokeWidth="6" />
            <path d="M60 66 Q82 70 76 92 Q56 96 50 80 Z" fill="#334155" />
            <circle cx="134" cy="82" r="14" fill="#334155" />
            {/* Eyes */}
            <circle cx="76" cy="92" r="8" fill={STROKE} />
            <circle cx="74" cy="89" r="3" fill="#FFF" />
            <circle cx="124" cy="92" r="8" fill={STROKE} />
            <circle cx="122" cy="89" r="3" fill="#FFF" />
            {/* Pink Muzzle */}
            <ellipse cx="100" cy="128" rx="44" ry="26" fill="#FBCFE8" stroke={STROKE} strokeWidth="6" />
            <circle cx="84" cy="124" r="5" fill={STROKE} />
            <circle cx="116" cy="124" r="5" fill={STROKE} />
            <path d="M86 138 Q100 148 114 138" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'sheep':
        return (
          <g>
            {/* Fluffy Wool */}
            <circle cx="100" cy="64" r="34" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="64" cy="82" r="28" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="136" cy="82" r="28" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="60" cy="122" r="28" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="140" cy="122" r="28" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="100" cy="140" r="32" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="100" cy="102" r="46" fill="#FFFFFF" />
            {/* Ears */}
            <ellipse cx="44" cy="96" rx="16" ry="9" transform="rotate(-20 44 96)" fill="#FDE68A" stroke={STROKE} strokeWidth="5" />
            <ellipse cx="156" cy="96" rx="16" ry="9" transform="rotate(20 156 96)" fill="#FDE68A" stroke={STROKE} strokeWidth="5" />
            {/* Face */}
            <ellipse cx="100" cy="112" rx="38" ry="34" fill="#FEF3C7" stroke={STROKE} strokeWidth="6" />
            {/* Top fluff */}
            <circle cx="84" cy="78" r="14" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
            <circle cx="102" cy="74" r="15" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
            <circle cx="118" cy="78" r="14" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
            {/* Eyes */}
            <circle cx="84" cy="108" r="7" fill={STROKE} />
            <circle cx="116" cy="108" r="7" fill={STROKE} />
            <path d="M90 126 Q100 135 110 126" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'lion':
        return (
          <g>
            {/* Mane */}
            <circle cx="100" cy="102" r="68" fill="#D97706" stroke={STROKE} strokeWidth="6" strokeDasharray="24 10" />
            <circle cx="100" cy="102" r="62" fill="#B45309" stroke={STROKE} strokeWidth="5" />
            {/* Ears */}
            <circle cx="58" cy="60" r="15" fill="#FBBF24" stroke={STROKE} strokeWidth="5" />
            <circle cx="142" cy="60" r="15" fill="#FBBF24" stroke={STROKE} strokeWidth="5" />
            {/* Face */}
            <circle cx="100" cy="104" r="46" fill="#FBBF24" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="100" cy="120" rx="24" ry="18" fill="#FEF3C7" />
            <circle cx="80" cy="96" r="8" fill={STROKE} />
            <circle cx="78" cy="93" r="3" fill="#FFF" />
            <circle cx="120" cy="96" r="8" fill={STROKE} />
            <circle cx="118" cy="93" r="3" fill="#FFF" />
            <polygon points="92,110 108,110 100,120" fill="#78350F" />
            <path d="M100 120 Q90 130 84 124 M100 120 Q110 130 116 124" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'elephant':
        return (
          <g>
            {/* Big Ears */}
            <ellipse cx="44" cy="96" rx="30" ry="42" fill="#94A3B8" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="46" cy="98" rx="18" ry="26" fill="#FBCFE8" />
            <ellipse cx="156" cy="96" rx="30" ry="42" fill="#94A3B8" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="154" cy="98" rx="18" ry="26" fill="#FBCFE8" />
            {/* Head */}
            <circle cx="100" cy="96" r="46" fill="#CBD5E1" stroke={STROKE} strokeWidth="6" />
            {/* Eyes */}
            <circle cx="80" cy="88" r="8" fill={STROKE} />
            <circle cx="78" cy="85" r="3" fill="#FFF" />
            <circle cx="120" cy="88" r="8" fill={STROKE} />
            <circle cx="118" cy="85" r="3" fill="#FFF" />
            {/* Trunk */}
            <path d="M88 106 Q86 156 114 158 Q128 158 126 144 Q114 144 112 106 Z" fill="#CBD5E1" stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            {/* Cheeks */}
            <ellipse cx="68" cy="108" rx="8" ry="5" fill="#FB7185" opacity="0.6" />
            <ellipse cx="132" cy="108" rx="8" ry="5" fill="#FB7185" opacity="0.6" />
          </g>
        );

      case 'bird':
        return (
          <g>
            {/* Tail & Wing */}
            <path d="M36 110 L62 96 L62 126 Z" fill="#0284C7" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            <ellipse cx="102" cy="112" rx="48" ry="42" fill="#38BDF8" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="96" cy="116" rx="28" ry="20" fill="#BAE6FD" stroke={STROKE} strokeWidth="5" />
            {/* Crest */}
            <path d="M96 70 Q94 46 108 56 Q116 44 118 70" fill="#38BDF8" stroke={STROKE} strokeWidth="5" strokeLinecap="round" />
            {/* Eye & Beak */}
            <circle cx="124" cy="96" r="8" fill={STROKE} />
            <circle cx="122" cy="93" r="3" fill="#FFF" />
            <polygon points="144,96 172,106 144,116" fill="#F59E0B" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            {/* Legs */}
            <path d="M90 154 L90 172 M112 154 L112 172" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          </g>
        );

      case 'fish':
        return (
          <g>
            {/* Tail */}
            <path d="M140 100 L176 66 L170 100 L176 134 Z" fill="#F97316" stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            {/* Top Fin */}
            <path d="M84 56 Q100 28 124 58" fill="#FB923C" stroke={STROKE} strokeWidth="6" />
            {/* Body */}
            <ellipse cx="94" cy="100" rx="56" ry="40" fill={tintColor || '#FB923C'} stroke={STROKE} strokeWidth="6" />
            {/* Stripes */}
            <path d="M92 62 Q102 100 92 138 M116 64 Q124 100 116 136" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
            {/* Eye & Smile */}
            <circle cx="66" cy="92" r="9" fill="#FFF" stroke={STROKE} strokeWidth="4" />
            <circle cx="64" cy="92" r="5" fill={STROKE} />
            <path d="M46 108 Q58 118 70 110" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
            {/* Bubbles */}
            <circle cx="28" cy="76" r="7" fill="#BAE6FD" stroke={STROKE} strokeWidth="3" />
            <circle cx="20" cy="54" r="5" fill="#BAE6FD" stroke={STROKE} strokeWidth="3" />
          </g>
        );

      case 'rabbit':
        return (
          <g>
            {/* Long Ears */}
            <ellipse cx="76" cy="52" rx="14" ry="38" transform="rotate(-10 76 52)" fill="#F8FAFC" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="76" cy="54" rx="7" ry="24" transform="rotate(-10 76 54)" fill="#FBCFE8" />
            <ellipse cx="124" cy="52" rx="14" ry="38" transform="rotate(10 124 52)" fill="#F8FAFC" stroke={STROKE} strokeWidth="6" />
            <ellipse cx="124" cy="54" rx="7" ry="24" transform="rotate(10 124 54)" fill="#FBCFE8" />
            {/* Head */}
            <ellipse cx="100" cy="122" rx="48" ry="42" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            {/* Eyes */}
            <circle cx="80" cy="114" r="8" fill={STROKE} />
            <circle cx="78" cy="111" r="3" fill="#FFF" />
            <circle cx="120" cy="114" r="8" fill={STROKE} />
            <circle cx="118" cy="111" r="3" fill="#FFF" />
            {/* Cheeks & Nose */}
            <ellipse cx="64" cy="128" rx="8" ry="5" fill="#FBCFE8" />
            <ellipse cx="136" cy="128" rx="8" ry="5" fill="#FBCFE8" />
            <ellipse cx="100" cy="126" rx="7" ry="5" fill="#F43F5E" />
            <path d="M100 131 Q92 140 86 135 M100 131 Q108 140 114 135" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'horse':
        return (
          <g>
            {/* Mane */}
            <path d="M88 38 Q62 56 64 112 L96 106 Z" fill="#451A03" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            {/* Ears */}
            <polygon points="78,56 70,26 94,48" fill="#B45309" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            <polygon points="122,56 130,26 106,48" fill="#B45309" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            {/* Head */}
            <path d="M68 62 Q100 44 132 62 L140 132 Q140 162 100 162 Q60 162 60 132 Z" fill="#B45309" stroke={STROKE} strokeWidth="6" />
            {/* Blaze */}
            <path d="M96 58 L104 58 L108 118 L92 118 Z" fill="#FEF3C7" />
            {/* Muzzle */}
            <ellipse cx="100" cy="140" rx="34" ry="22" fill="#FDE68A" stroke={STROKE} strokeWidth="5" />
            {/* Eyes */}
            <circle cx="78" cy="92" r="7" fill={STROKE} />
            <circle cx="122" cy="92" r="7" fill={STROKE} />
            {/* Nostrils & Smile */}
            <circle cx="88" cy="136" r="4" fill={STROKE} />
            <circle cx="112" cy="136" r="4" fill={STROKE} />
            <path d="M90 148 Q100 156 110 148" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      // === FRUITS ===
      case 'apple':
        return (
          <g>
            <path d="M100 54 Q100 28 114 26" fill="none" stroke="#78350F" strokeWidth="8" strokeLinecap="round" />
            <path d="M104 42 Q132 22 142 42 Q126 56 104 42 Z" fill="#22C55E" stroke={STROKE} strokeWidth="5" />
            <path d="M100 62 C64 46 38 78 44 118 C50 156 80 172 100 162 C120 172 150 156 156 118 C162 78 136 46 100 62 Z" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" />
            <ellipse cx="68" cy="90" rx="8" ry="16" transform="rotate(-24 68 90)" fill="#FCA5A5" opacity="0.6" />
            <circle cx="82" cy="112" r="6" fill={STROKE} />
            <circle cx="118" cy="112" r="6" fill={STROKE} />
            <path d="M90 128 Q100 138 110 128" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'banana':
        return (
          <g>
            <path d="M48 134 C72 162 142 152 162 64 C166 48 156 36 146 40 C134 94 86 122 44 114 C34 112 36 124 48 134 Z" fill={tintColor || '#FACC15'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M148 38 L156 30" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <circle cx="114" cy="108" r="5" fill={STROKE} />
            <circle cx="132" cy="96" r="5" fill={STROKE} />
            <path d="M122 114 Q130 120 136 110" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'orange':
        return (
          <g>
            <path d="M100 44 Q126 22 140 42 Q122 56 100 44 Z" fill="#22C55E" stroke={STROKE} strokeWidth="5" />
            <circle cx="100" cy="108" r="56" fill={tintColor || '#F97316'} stroke={STROKE} strokeWidth="6" />
            <circle cx="72" cy="84" r="10" fill="#FDBA74" opacity="0.6" />
            <circle cx="82" cy="106" r="6" fill={STROKE} />
            <circle cx="118" cy="106" r="6" fill={STROKE} />
            <path d="M88 122 Q100 134 112 122" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'strawberry':
        return (
          <g>
            <path d="M62 66 C56 96 76 164 100 166 C124 164 144 96 138 66 C132 52 68 52 62 66 Z" fill={tintColor || '#F43F5E'} stroke={STROKE} strokeWidth="6" />
            <path d="M64 62 Q82 40 100 54 Q118 40 136 62 Q118 72 100 62 Q82 72 64 62 Z" fill="#22C55E" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            <circle cx="78" cy="88" r="3" fill="#FDE047" />
            <circle cx="122" cy="88" r="3" fill="#FDE047" />
            <circle cx="86" cy="134" r="3" fill="#FDE047" />
            <circle cx="114" cy="134" r="3" fill="#FDE047" />
            <circle cx="100" cy="148" r="3" fill="#FDE047" />
            <circle cx="84" cy="106" r="6" fill={STROKE} />
            <circle cx="116" cy="106" r="6" fill={STROKE} />
            <path d="M92 118 Q100 126 108 118" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'watermelon':
        return (
          <g>
            <path d="M32 90 A68 68 0 0 0 168 90 Z" fill="#16A34A" stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M44 90 A56 56 0 0 0 156 90 Z" fill="#DCFCE7" />
            <path d="M52 90 A48 48 0 0 0 148 90 Z" fill="#EF4444" stroke={STROKE} strokeWidth="4" />
            <circle cx="76" cy="108" r="4" fill={STROKE} />
            <circle cx="100" cy="122" r="4" fill={STROKE} />
            <circle cx="124" cy="108" r="4" fill={STROKE} />
            <circle cx="88" cy="102" r="5" fill={STROKE} />
            <circle cx="112" cy="102" r="5" fill={STROKE} />
          </g>
        );

      case 'grapes':
        return (
          <g>
            <path d="M100 32 L100 54" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <path d="M102 42 Q128 28 136 46 Q116 58 102 42 Z" fill="#22C55E" stroke={STROKE} strokeWidth="4" />
            {[
              [76, 74], [100, 74], [124, 74],
              [86, 100], [114, 100],
              [76, 124], [100, 124], [124, 124],
              [100, 148],
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="20" fill="#9333EA" stroke={STROKE} strokeWidth="5" />
            ))}
            <circle cx="94" cy="118" r="4" fill="#FFF" opacity="0.6" />
          </g>
        );

      // === COLORS (Playful friendly paint blobs) ===
      case 'red':
      case 'blue':
      case 'green':
      case 'yellow':
      case 'black':
      case 'white': {
        const map: Record<string, string> = {
          red: '#EF4444',
          blue: '#3B82F6',
          green: '#22C55E',
          yellow: '#FACC15',
          black: '#1E293B',
          white: '#FFFFFF',
        };
        const fill = tintColor || map[wordId] || '#EF4444';
        const isDark = wordId === 'black';
        const faceColor = isDark ? '#FFFFFF' : STROKE;
        return (
          <g>
            <path
              d="M100 34 C134 34 156 58 162 88 C168 122 148 160 104 164 C60 168 34 140 38 102 C42 64 66 34 100 34 Z"
              fill={fill}
              stroke={STROKE}
              strokeWidth="6"
            />
            <ellipse cx="70" cy="64" rx="14" ry="7" transform="rotate(-28 70 64)" fill="#FFF" opacity={isDark ? 0.25 : 0.45} />
            <circle cx="82" cy="100" r="7" fill={faceColor} />
            <circle cx="118" cy="100" r="7" fill={faceColor} />
            <path d="M86 118 Q100 132 114 118" fill="none" stroke={faceColor} strokeWidth="5" strokeLinecap="round" />
          </g>
        );
      }

      // === VEHICLES ===
      case 'car':
        return (
          <g>
            <path d="M54 92 L74 58 L130 58 L148 92 Z" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M78 66 L124 66 L136 92 L66 92 Z" fill="#BAE6FD" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
            <rect x="28" y="92" width="144" height="44" rx="18" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" />
            <circle cx="64" cy="138" r="18" fill="#334155" stroke={STROKE} strokeWidth="5" />
            <circle cx="64" cy="138" r="7" fill="#E2E8F0" />
            <circle cx="136" cy="138" r="18" fill="#334155" stroke={STROKE} strokeWidth="5" />
            <circle cx="136" cy="138" r="7" fill="#E2E8F0" />
            <circle cx="160" cy="108" r="7" fill="#FDE047" />
          </g>
        );

      case 'bus':
        return (
          <g>
            <rect x="26" y="54" width="148" height="84" rx="18" fill={tintColor || '#FACC15'} stroke={STROKE} strokeWidth="6" />
            <rect x="38" y="68" width="32" height="30" rx="6" fill="#BAE6FD" stroke={STROKE} strokeWidth="4" />
            <rect x="78" y="68" width="32" height="30" rx="6" fill="#BAE6FD" stroke={STROKE} strokeWidth="4" />
            <rect x="118" y="68" width="44" height="30" rx="6" fill="#BAE6FD" stroke={STROKE} strokeWidth="4" />
            <rect x="26" y="110" width="148" height="10" fill="#EA580C" />
            <circle cx="62" cy="140" r="17" fill="#334155" stroke={STROKE} strokeWidth="5" />
            <circle cx="62" cy="140" r="7" fill="#E2E8F0" />
            <circle cx="138" cy="140" r="17" fill="#334155" stroke={STROKE} strokeWidth="5" />
            <circle cx="138" cy="140" r="7" fill="#E2E8F0" />
          </g>
        );

      case 'bicycle':
        return (
          <g>
            <circle cx="54" cy="130" r="28" fill="none" stroke={STROKE} strokeWidth="7" />
            <circle cx="54" cy="130" r="6" fill="#3B82F6" />
            <circle cx="146" cy="130" r="28" fill="none" stroke={STROKE} strokeWidth="7" />
            <circle cx="146" cy="130" r="6" fill="#3B82F6" />
            <path d="M54 130 L92 130 L122 86 L74 86 Z" fill="none" stroke="#3B82F6" strokeWidth="7" strokeLinejoin="round" />
            <path d="M146 130 L118 68 L136 64" fill="none" stroke={STROKE} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M64 82 L84 82" stroke={STROKE} strokeWidth="8" strokeLinecap="round" />
          </g>
        );

      case 'airplane':
        return (
          <g>
            <path d="M36 106 L18 76 L38 76 L64 96 L136 86 C160 84 176 96 176 108 C176 120 156 126 130 124 L52 120 Z" fill={tintColor || '#38BDF8'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M90 92 L72 52 L98 52 L118 90 Z" fill="#FACC15" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            <path d="M84 122 L72 152 L98 152 L110 122 Z" fill="#FACC15" stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
            <circle cx="134" cy="102" r="8" fill="#FFF" stroke={STROKE} strokeWidth="3" />
            <circle cx="110" cy="104" r="7" fill="#FFF" stroke={STROKE} strokeWidth="3" />
          </g>
        );

      case 'train':
        return (
          <g>
            <rect x="44" y="48" width="44" height="86" rx="10" fill="#3B82F6" stroke={STROKE} strokeWidth="6" />
            <rect x="88" y="80" width="70" height="54" rx="10" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" />
            <rect x="128" y="48" width="20" height="32" rx="4" fill="#334155" stroke={STROKE} strokeWidth="5" />
            <circle cx="138" cy="34" r="10" fill="#E2E8F0" />
            <circle cx="156" cy="24" r="12" fill="#E2E8F0" />
            <rect x="54" y="60" width="24" height="24" rx="4" fill="#BAE6FD" stroke={STROKE} strokeWidth="4" />
            <circle cx="64" cy="144" r="15" fill="#FACC15" stroke={STROKE} strokeWidth="5" />
            <circle cx="104" cy="144" r="15" fill="#FACC15" stroke={STROKE} strokeWidth="5" />
            <circle cx="140" cy="144" r="15" fill="#FACC15" stroke={STROKE} strokeWidth="5" />
          </g>
        );

      // === MY BODY ===
      case 'head':
        return (
          <g>
            <circle cx="42" cy="108" r="14" fill="#FDBA74" stroke={STROKE} strokeWidth="5" />
            <circle cx="158" cy="108" r="14" fill="#FDBA74" stroke={STROKE} strokeWidth="5" />
            <circle cx="100" cy="108" r="56" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <path d="M46 92 C48 48 152 48 154 92 C140 66 60 66 46 92 Z" fill="#451A03" stroke={STROKE} strokeWidth="5" />
            <circle cx="80" cy="104" r="7" fill={STROKE} />
            <circle cx="120" cy="104" r="7" fill={STROKE} />
            <path d="M84 128 Q100 142 116 128" fill="none" stroke={STROKE} strokeWidth="5" strokeLinecap="round" />
          </g>
        );

      case 'eyes':
        return (
          <g>
            <ellipse cx="66" cy="100" rx="28" ry="34" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="68" cy="102" r="15" fill="#3B82F6" />
            <circle cx="68" cy="102" r="8" fill={STROKE} />
            <circle cx="62" cy="95" r="4" fill="#FFF" />
            <ellipse cx="134" cy="100" rx="28" ry="34" fill="#FFFFFF" stroke={STROKE} strokeWidth="6" />
            <circle cx="132" cy="102" r="15" fill="#3B82F6" />
            <circle cx="132" cy="102" r="8" fill={STROKE} />
            <circle cx="126" cy="95" r="4" fill="#FFF" />
          </g>
        );

      case 'nose':
        return (
          <g>
            <circle cx="100" cy="100" r="64" fill="#FFEDD5" stroke={STROKE} strokeWidth="5" />
            <path d="M100 62 L100 108 C100 124 124 124 118 106" fill="#FDBA74" stroke={STROKE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="90" cy="116" r="4" fill={STROKE} />
            <circle cx="110" cy="116" r="4" fill={STROKE} />
          </g>
        );

      case 'mouth':
        return (
          <g>
            <path d="M40 94 Q100 66 160 94 Q146 146 100 146 Q54 146 40 94 Z" fill="#F43F5E" stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <path d="M56 96 Q100 112 144 96 Q132 134 100 134 Q68 134 56 96 Z" fill="#881337" />
            <path d="M62 96 Q100 106 138 96 L132 108 L68 108 Z" fill="#FFFFFF" />
            <ellipse cx="100" cy="128" rx="22" ry="10" fill="#FB7185" />
          </g>
        );

      case 'hand':
        return (
          <g>
            <path
              d="M66 156 L58 112 C56 98 72 96 74 108 L76 62 C76 48 90 48 92 62 L94 50 C94 36 110 36 110 50 L112 58 C114 44 128 46 128 60 L128 78 C132 68 144 72 142 86 L134 136 C130 156 114 166 96 166 C78 166 68 162 66 156 Z"
              fill="#FED7AA"
              stroke={STROKE}
              strokeWidth="6"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'foot':
        return (
          <g>
            <path
              d="M72 44 L108 44 L112 106 C132 114 156 120 156 140 C156 156 132 160 96 160 C68 160 62 146 66 122 Z"
              fill="#FED7AA"
              stroke={STROKE}
              strokeWidth="6"
              strokeLinejoin="round"
            />
            <circle cx="148" cy="134" r="6" fill="#FDBA74" stroke={STROKE} strokeWidth="4" />
            <circle cx="136" cy="144" r="5" fill="#FDBA74" stroke={STROKE} strokeWidth="4" />
          </g>
        );

      // === FAMILY ===
      case 'mother':
        return (
          <g>
            <path d="M52 106 C52 44 148 44 148 106 L154 146 L46 146 Z" fill="#EC4899" stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <circle cx="100" cy="96" r="38" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <circle cx="86" cy="92" r="6" fill={STROKE} />
            <circle cx="114" cy="92" r="6" fill={STROKE} />
            <path d="M88 110 Q100 120 112 110" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M54 170 Q100 138 146 170 Z" fill="#F472B6" stroke={STROKE} strokeWidth="6" />
          </g>
        );

      case 'father':
        return (
          <g>
            <path d="M54 170 Q100 132 146 170 Z" fill="#3B82F6" stroke={STROKE} strokeWidth="6" />
            <circle cx="100" cy="92" r="42" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <path d="M58 84 C60 44 140 44 142 84 C124 62 76 62 58 84 Z" fill="#1E293B" stroke={STROKE} strokeWidth="5" />
            <path d="M64 106 Q100 144 136 106 Q128 134 100 134 Q72 134 64 106 Z" fill="#334155" />
            <circle cx="84" cy="90" r="6" fill={STROKE} />
            <circle cx="116" cy="90" r="6" fill={STROKE} />
            <path d="M88 108 Q100 118 112 108" fill="none" stroke="#FFF" strokeWidth="4" strokeLinecap="round" />
          </g>
        );

      case 'baby':
        return (
          <g>
            <circle cx="100" cy="96" r="44" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <path d="M94 52 Q100 32 110 48" fill="none" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <circle cx="84" cy="92" r="6" fill={STROKE} />
            <circle cx="116" cy="92" r="6" fill={STROKE} />
            <circle cx="100" cy="112" r="12" fill="#38BDF8" stroke={STROKE} strokeWidth="4" />
            <circle cx="100" cy="112" r="5" fill="#BAE6FD" />
            <path d="M62 170 Q100 136 138 170 Z" fill="#FDE047" stroke={STROKE} strokeWidth="6" />
          </g>
        );

      case 'brother':
        return (
          <g>
            <path d="M56 170 Q100 136 144 170 Z" fill="#22C55E" stroke={STROKE} strokeWidth="6" />
            <circle cx="100" cy="96" r="42" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <path d="M62 84 C66 50 134 50 138 84 Z" fill="#F59E0B" stroke={STROKE} strokeWidth="5" />
            <path d="M126 76 L158 76" stroke="#D97706" strokeWidth="7" strokeLinecap="round" />
            <circle cx="84" cy="96" r="6" fill={STROKE} />
            <circle cx="116" cy="96" r="6" fill={STROKE} />
            <path d="M88 114 Q100 124 112 114" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'sister':
        return (
          <g>
            <circle cx="52" cy="86" r="18" fill="#78350F" stroke={STROKE} strokeWidth="5" />
            <circle cx="148" cy="86" r="18" fill="#78350F" stroke={STROKE} strokeWidth="5" />
            <path d="M56 170 Q100 136 144 170 Z" fill="#A855F7" stroke={STROKE} strokeWidth="6" />
            <circle cx="100" cy="96" r="40" fill="#FED7AA" stroke={STROKE} strokeWidth="6" />
            <path d="M60 88 C62 46 138 46 140 88 C122 66 78 66 60 88 Z" fill="#78350F" stroke={STROKE} strokeWidth="5" />
            <circle cx="84" cy="96" r="6" fill={STROKE} />
            <circle cx="116" cy="96" r="6" fill={STROKE} />
            <path d="M88 114 Q100 124 112 114" fill="none" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      // === EVERYDAY OBJECTS ===
      case 'ball':
        return (
          <g>
            <circle cx="100" cy="100" r="60" fill={tintColor || '#FFFFFF'} stroke={STROKE} strokeWidth="6" />
            <path d="M54 62 Q100 100 54 138" fill="none" stroke="#EF4444" strokeWidth="14" />
            <path d="M146 62 Q100 100 146 138" fill="none" stroke="#3B82F6" strokeWidth="14" />
            <circle cx="100" cy="100" r="18" fill="#FACC15" stroke={STROKE} strokeWidth="5" />
            <circle cx="100" cy="100" r="60" fill="none" stroke={STROKE} strokeWidth="6" />
          </g>
        );

      case 'chair':
        return (
          <g>
            <rect x="64" y="42" width="72" height="58" rx="12" fill={tintColor || '#D97706'} stroke={STROKE} strokeWidth="6" />
            <rect x="52" y="100" width="96" height="18" rx="8" fill="#F59E0B" stroke={STROKE} strokeWidth="6" />
            <path d="M66 118 L60 164 M134 118 L140 164 M84 118 L84 156 M116 118 L116 156" stroke={STROKE} strokeWidth="9" strokeLinecap="round" />
          </g>
        );

      case 'bed':
        return (
          <g>
            <path d="M32 68 L32 152 M168 92 L168 152" stroke={STROKE} strokeWidth="10" strokeLinecap="round" />
            <rect x="34" y="114" width="132" height="24" rx="6" fill="#FDE68A" stroke={STROKE} strokeWidth="5" />
            <rect x="38" y="88" width="44" height="26" rx="10" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
            <path d="M74 98 L164 98 C166 118 164 126 164 126 L74 126 Z" fill={tintColor || '#38BDF8'} stroke={STROKE} strokeWidth="5" strokeLinejoin="round" />
          </g>
        );

      case 'book':
        return (
          <g>
            <rect x="46" y="38" width="108" height="126" rx="12" fill={tintColor || '#3B82F6'} stroke={STROKE} strokeWidth="6" />
            <rect x="46" y="38" width="22" height="126" rx="6" fill="#1D4ED8" stroke={STROKE} strokeWidth="6" />
            <rect x="80" y="60" width="56" height="36" rx="6" fill="#FEF3C7" stroke={STROKE} strokeWidth="4" />
            <polygon points="108,66 112,74 121,75 114,81 116,90 108,85 100,90 102,81 95,75 104,74" fill="#FACC15" />
          </g>
        );

      case 'cup':
        return (
          <g>
            <path d="M138 78 C164 78 164 126 134 126" fill="none" stroke={STROKE} strokeWidth="10" strokeLinecap="round" />
            <path d="M56 64 L140 64 L130 148 C128 158 68 158 66 148 Z" fill={tintColor || '#14B8A6'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <ellipse cx="98" cy="64" rx="42" ry="10" fill="#99F6E4" stroke={STROKE} strokeWidth="5" />
            <circle cx="84" cy="102" r="6" fill="#FFF" />
            <circle cx="112" cy="102" r="6" fill="#FFF" />
            <path d="M88 118 Q98 128 108 118" fill="none" stroke="#FFF" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        );

      case 'shoes':
        return (
          <g>
            <path d="M32 132 L32 82 L68 82 L82 106 L112 110 C128 112 136 126 132 140 L32 140 Z" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <rect x="30" y="136" width="106" height="14" rx="7" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
            <path d="M74 96 L90 92 M80 104 L96 100" stroke="#FFF" strokeWidth="5" strokeLinecap="round" />
            <path d="M72 138 L72 94 L104 94 L118 114 L146 118 C162 120 170 134 166 146 L72 146 Z" fill={tintColor || '#EF4444'} stroke={STROKE} strokeWidth="6" strokeLinejoin="round" />
            <rect x="70" y="144" width="100" height="14" rx="7" fill="#FFFFFF" stroke={STROKE} strokeWidth="5" />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="100" cy="100" r="56" fill={tintColor || '#FBBF24'} stroke={STROKE} strokeWidth="6" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label={wordId}
    >
      {renderArt()}
    </svg>
  );
};
