import { useId } from 'react';
import type { CaseStudy } from '../data/cases';

interface CaseArtworkProps {
  caseItem: CaseStudy;
  mode: 'final' | 'wireframe';
  fit?: 'cover' | 'contain';
  className?: string;
}

function VulkanArtwork({
  accent,
  wire,
  uid,
  preserveAspectRatio,
}: {
  accent: string;
  wire: boolean;
  uid: string;
  preserveAspectRatio: string;
}) {
  const glowId = `${uid}-vk-glow`;
  const bgId = `${uid}-vk-bg`;
  const metalId = `${uid}-vk-metal`;
  const strokeMain = wire ? accent : '#F2F1EC';
  const strokeDim = wire ? 'rgba(255, 59, 31, 0.42)' : 'rgba(242, 241, 236, 0.24)';
  return (
    <svg
      viewBox="0 0 800 560"
      className="h-full w-full"
      aria-hidden="true"
      preserveAspectRatio={preserveAspectRatio}
    >
      <defs>
        <radialGradient id={glowId} cx="56%" cy="54%" r="52%">
          <stop offset="0%" stopColor={accent} stopOpacity={wire ? '0.12' : '0.44'} />
          <stop offset="52%" stopColor={accent} stopOpacity={wire ? '0.04' : '0.12'} />
          <stop offset="100%" stopColor="#070709" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={wire ? '#070709' : '#180B09'} />
          <stop offset="58%" stopColor="#090709" />
          <stop offset="100%" stopColor={wire ? '#070709' : '#240C08'} />
        </linearGradient>
        <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2F1EC" />
          <stop offset="45%" stopColor="#9A9892" />
          <stop offset="100%" stopColor={accent} />
        </linearGradient>
      </defs>

      <rect width="800" height="560" fill={`url(#${bgId})`} />
      <rect width="800" height="560" fill={`url(#${glowId})`} />

      {/* Optical radial brake-rotor arcs */}
      <g fill="none" stroke={strokeDim} strokeWidth={wire ? 1 : 1.2}>
        <circle cx="430" cy="296" r="248" strokeDasharray={wire ? '6 8' : '2 10'} />
        <circle cx="430" cy="296" r="196" opacity="0.65" />
        <circle cx="430" cy="296" r="144" strokeDasharray="36 18" />
      </g>

      {/* Speed diagonal vectors */}
      <g stroke={accent} strokeOpacity={wire ? 0.35 : 0.45} strokeWidth="1.2">
        <line x1="0" y1="430" x2="310" y2="120" />
        <line x1="70" y1="470" x2="395" y2="145" strokeOpacity="0.25" />
        <line x1="480" y1="468" x2="780" y2="168" strokeOpacity="0.32" />
        <line x1="550" y1="490" x2="800" y2="240" strokeOpacity="0.18" />
      </g>

      {/* Parametric e-bike geometry */}
      <g transform="translate(116 26) scale(0.9)">
        {/* Rear wheel */}
        <circle
          cx="148"
          cy="288"
          r="102"
          fill={wire ? 'none' : 'rgba(12, 10, 11, 0.72)'}
          stroke={wire ? accent : '#F2F1EC'}
          strokeWidth={wire ? 1.5 : 8}
          strokeDasharray={wire ? '8 6' : undefined}
        />
        <circle cx="148" cy="288" r="76" fill="none" stroke={accent} strokeWidth={wire ? 1 : 2} strokeOpacity="0.7" />
        <circle cx="148" cy="288" r="22" fill={wire ? 'none' : '#121216'} stroke={strokeMain} strokeWidth="2" />

        {/* Front wheel */}
        <circle
          cx="496"
          cy="288"
          r="102"
          fill={wire ? 'none' : 'rgba(12, 10, 11, 0.72)'}
          stroke={wire ? accent : '#F2F1EC'}
          strokeWidth={wire ? 1.5 : 8}
          strokeDasharray={wire ? '8 6' : undefined}
        />
        <circle cx="496" cy="288" r="76" fill="none" stroke={accent} strokeWidth={wire ? 1 : 2} strokeOpacity="0.7" />
        <circle cx="496" cy="288" r="22" fill={wire ? 'none' : '#121216'} stroke={strokeMain} strokeWidth="2" />

        {/* Radial spokes */}
        <g stroke={strokeDim} strokeWidth="1">
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <g key={deg}>
              <line
                x1="148"
                y1="288"
                x2={148 + Math.cos((deg * Math.PI) / 180) * 96}
                y2={288 + Math.sin((deg * Math.PI) / 180) * 96}
              />
              <line
                x1="148"
                y1="288"
                x2={148 - Math.cos((deg * Math.PI) / 180) * 96}
                y2={288 - Math.sin((deg * Math.PI) / 180) * 96}
              />
              <line
                x1="496"
                y1="288"
                x2={496 + Math.cos((deg * Math.PI) / 180) * 96}
                y2={288 + Math.sin((deg * Math.PI) / 180) * 96}
              />
              <line
                x1="496"
                y1="288"
                x2={496 - Math.cos((deg * Math.PI) / 180) * 96}
                y2={288 - Math.sin((deg * Math.PI) / 180) * 96}
              />
            </g>
          ))}
        </g>

        {/* Monocoque sculpted frame */}
        <path
          d="M 148 288 L 284 268 L 418 144 L 330 128 L 210 176 Z"
          fill={wire ? 'none' : `url(#${metalId})`}
          fillOpacity={wire ? 0 : 0.92}
          stroke={wire ? accent : '#070709'}
          strokeWidth={wire ? 1.8 : 2}
        />
        {/* Accent battery core */}
        <path
          d="M 278 258 L 392 152 L 424 166 L 314 276 Z"
          fill={wire ? 'none' : accent}
          stroke={accent}
          strokeWidth="1.5"
        />
        {/* Fork & cockpit */}
        <line x1="418" y1="144" x2="496" y2="288" stroke={strokeMain} strokeWidth={wire ? 2 : 10} strokeLinecap="round" />
        <line x1="418" y1="144" x2="394" y2="96" stroke={strokeMain} strokeWidth={wire ? 2 : 7} strokeLinecap="round" />
        <line x1="364" y1="96" x2="432" y2="96" stroke={accent} strokeWidth={wire ? 2 : 6} strokeLinecap="round" />
        {/* Seat */}
        <line x1="210" y1="176" x2="188" y2="128" stroke={strokeMain} strokeWidth={wire ? 1.8 : 6} strokeLinecap="round" />
        <path d="M 156 124 L 228 124" stroke={strokeMain} strokeWidth={wire ? 2 : 9} strokeLinecap="round" />

        {/* Rear swingarm highlight */}
        <line x1="148" y1="288" x2="294" y2="294" stroke={accent} strokeWidth={wire ? 1.5 : 4} strokeLinecap="round" />

        {/* Blueprint dimension callouts */}
        <g stroke={accent} strokeWidth="1" strokeDasharray="4 4" opacity={wire ? 0.85 : 0.45}>
          <line x1="148" y1="414" x2="496" y2="414" />
          <line x1="148" y1="398" x2="148" y2="424" />
          <line x1="496" y1="398" x2="496" y2="424" />
        </g>
        <text
          x="322"
          y="436"
          textAnchor="middle"
          fill={wire ? accent : 'rgba(242,241,236,0.58)'}
          fontFamily="JetBrains Mono, monospace"
          fontSize="13"
          letterSpacing="2"
        >
          БАЗА 1 240 ММ · 8 КВТ
        </text>
      </g>

      {/* Top right optical prism */}
      <g transform="translate(650 56)">
        <polygon
          points="0,0 92,0 64,92 -28,92"
          fill={wire ? 'none' : accent}
          fillOpacity={wire ? 0 : 0.16}
          stroke={accent}
          strokeWidth="1.2"
        />
        <text
          x="32"
          y="52"
          textAnchor="middle"
          fill={wire ? accent : '#F2F1EC'}
          fontFamily="Unbounded, sans-serif"
          fontWeight="900"
          fontSize="24"
        >
          V8
        </text>
      </g>

      {wire && (
        <g stroke="rgba(255,59,31,0.55)" strokeWidth="1" strokeDasharray="5 5" fill="none">
          <rect x="44" y="42" width="712" height="476" />
          <line x1="44" y1="280" x2="756" y2="280" opacity="0.4" />
          <line x1="400" y1="42" x2="400" y2="518" opacity="0.4" />
        </g>
      )}
    </svg>
  );
}

function SevernyArtwork({
  accent,
  wire,
  uid,
  preserveAspectRatio,
}: {
  accent: string;
  wire: boolean;
  uid: string;
  preserveAspectRatio: string;
}) {
  const glowId = `${uid}-sk-glow`;
  const bgId = `${uid}-sk-bg`;
  const halls = [
    { x: 200, y: 170, r: 96, label: 'ЗАЛ А' },
    { x: 430, y: 240, r: 132, label: 'ЗАЛ Б' },
    { x: 610, y: 165, r: 84, label: 'ЗАЛ В' },
    { x: 300, y: 318, r: 78, label: 'ЗАЛ Г' },
    { x: 580, y: 375, r: 102, label: 'ЗАЛ Д' },
  ];

  return (
    <svg
      viewBox="0 0 800 560"
      className="h-full w-full"
      aria-hidden="true"
      preserveAspectRatio={preserveAspectRatio}
    >
      <defs>
        <radialGradient id={glowId} cx="54%" cy="42%" r="55%">
          <stop offset="0%" stopColor={accent} stopOpacity={wire ? '0.1' : '0.32'} />
          <stop offset="48%" stopColor={accent} stopOpacity="0.08" />
          <stop offset="100%" stopColor="#070709" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={wire ? '#070709' : '#0E1207'} />
          <stop offset="100%" stopColor="#070709" />
        </linearGradient>
      </defs>

      <rect width="800" height="560" fill={`url(#${bgId})`} />
      <rect width="800" height="560" fill={`url(#${glowId})`} />

      {/* Optical perspective grid planes */}
      <g stroke={wire ? accent : 'rgba(212, 255, 0, 0.2)'} strokeWidth="1" fill="none">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={`wave-${i}`}
            d={`M -20 ${90 + i * 62} Q 220 ${40 + i * 54 + (i % 2 ? 44 : -26)}, 410 ${105 + i * 58} T 820 ${80 + i * 60}`}
            opacity={wire ? 0.38 : 0.45 - i * 0.04}
          />
        ))}
      </g>

      {/* Stacked isometric gallery slabs */}
      <g transform="translate(400 268)">
        {[140, 82, 24, -34].map((offset, idx) => (
          <polygon
            key={offset}
            points={`0,${offset - 120} 230,${offset - 42} 0,${offset + 36} -230,${offset - 42}`}
            fill={wire ? 'none' : idx === 2 ? accent : 'rgba(242,241,236,0.035)'}
            fillOpacity={wire ? 0 : idx === 2 ? 0.14 : 1}
            stroke={idx === 2 ? accent : 'rgba(212,255,0,0.28)'}
            strokeWidth={idx === 2 ? 1.8 : 1}
            strokeDasharray={wire && idx !== 2 ? '6 5' : undefined}
          />
        ))}
      </g>

      {/* Acoustic attenuation links between halls */}
      <g stroke={accent} strokeOpacity={wire ? 0.72 : 0.45} strokeWidth="1.2" strokeDasharray="4 6">
        <line x1="200" y1="170" x2="430" y2="240" />
        <line x1="430" y1="240" x2="610" y2="165" />
        <line x1="200" y1="170" x2="300" y2="318" />
        <line x1="430" y1="240" x2="300" y2="318" />
        <line x1="430" y1="240" x2="580" y2="375" />
        <line x1="610" y1="165" x2="580" y2="375" />
      </g>

      {/* Exhibition nodes with radial soundfields */}
      {halls.map((h, i) => (
        <g key={h.label}>
          <circle
            cx={h.x}
            cy={h.y}
            r={h.r}
            fill="none"
            stroke={accent}
            strokeWidth="1"
            strokeOpacity={wire ? 0.55 : i === 1 ? 0.5 : 0.22}
            strokeDasharray={wire ? '4 6' : i % 2 === 0 ? '2 6' : undefined}
          />
          <circle
            cx={h.x}
            cy={h.y}
            r={h.r * 0.52}
            fill={wire ? 'none' : accent}
            fillOpacity={wire ? 0 : i === 1 ? 0.16 : 0.06}
            stroke={accent}
            strokeWidth="1"
            strokeOpacity="0.6"
          />
          <circle cx={h.x} cy={h.y} r={i === 1 ? 9 : 6} fill={accent} />
          <text
            x={h.x}
            y={h.y + 26}
            textAnchor="middle"
            fill={wire ? accent : '#F2F1EC'}
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
            letterSpacing="2"
          >
            {h.label}
          </text>
        </g>
      ))}

      {/* Vertical light bars symbolizing northern aurora */}
      {!wire && (
        <g opacity="0.22">
          {[110, 260, 480, 675].map((lx, idx) => (
            <rect
              key={lx}
              x={lx}
              y={0}
              width={idx === 2 ? 32 : 14}
              height={560}
              fill={accent}
              opacity={0.14 + idx * 0.08}
            />
          ))}
        </g>
      )}

      {/* Corner coordinates — positioned in clear center band below card metadata */}
      <text
        x="400"
        y="96"
        textAnchor="middle"
        fill={wire ? accent : 'rgba(242,241,236,0.52)'}
        fontFamily="JetBrains Mono, monospace"
        fontSize="12"
        letterSpacing="2"
      >
        59.9343° N · 30.3351° E
      </text>
    </svg>
  );
}

function MarshrutArtwork({
  accent,
  wire,
  uid,
  preserveAspectRatio,
}: {
  accent: string;
  wire: boolean;
  uid: string;
  preserveAspectRatio: string;
}) {
  const glowId = `${uid}-mr-glow`;
  const bgId = `${uid}-mr-bg`;
  const barHeights = [28, 56, 88, 128, 96, 154, 186, 134, 168, 112, 144, 92, 64, 110, 48, 32];
  return (
    <svg
      viewBox="0 0 800 560"
      className="h-full w-full"
      aria-hidden="true"
      preserveAspectRatio={preserveAspectRatio}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="48%" r="48%">
          <stop offset="0%" stopColor={accent} stopOpacity={wire ? '0.12' : '0.42'} />
          <stop offset="52%" stopColor={accent} stopOpacity={wire ? '0.03' : '0.11'} />
          <stop offset="100%" stopColor="#070709" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={wire ? '#070709' : '#041216'} />
          <stop offset="55%" stopColor="#07080B" />
          <stop offset="100%" stopColor={wire ? '#070709' : '#051A20'} />
        </linearGradient>
      </defs>

      <rect width="800" height="560" fill={`url(#${bgId})`} />
      <rect width="800" height="560" fill={`url(#${glowId})`} />

      {/* Converging laser beams from top truss */}
      <g stroke={accent} strokeLinecap="round" fill="none">
        {[60, 180, 300, 400, 500, 620, 740].map((tx, idx) => (
          <g key={tx}>
            <line
              x1={tx}
              y1="0"
              x2="400"
              y2="300"
              strokeWidth={wire ? 1 : idx === 3 ? 2.4 : 1.2}
              strokeOpacity={wire ? 0.55 : idx % 2 === 0 ? 0.25 : 0.6}
              strokeDasharray={wire ? '6 6' : undefined}
            />
            {!wire && (
              <polygon
                points={`${tx - 16},0 ${tx + 16},0 400,300`}
                fill={accent}
                opacity={idx === 3 ? 0.14 : 0.05}
              />
            )}
          </g>
        ))}
      </g>

      {/* Vinyl groove disc horizon */}
      <g transform="translate(400 284)">
        {[220, 190, 162, 134, 108, 82].map((r, idx) => (
          <circle
            key={r}
            cx="0"
            cy="0"
            r={r}
            fill="none"
            stroke={idx === 1 || idx === 4 ? accent : 'rgba(242,241,236,0.22)'}
            strokeWidth={idx === 1 ? 2 : 1}
            strokeDasharray={wire ? '10 6' : idx % 2 ? '84 22' : undefined}
            opacity={wire ? 0.68 : 0.85}
          />
        ))}
        <circle
          cx="0"
          cy="0"
          r="58"
          fill={wire ? 'none' : accent}
          stroke={accent}
          strokeWidth="2"
        />
        <text
          x="0"
          y="9"
          textAnchor="middle"
          fill={wire ? accent : '#070709'}
          fontFamily="Unbounded, sans-serif"
          fontWeight="900"
          fontSize="30"
          letterSpacing="-1"
        >
          108
        </text>
      </g>

      {/* Symmetric spectrum equalizer bars */}
      <g transform="translate(116 446)">
        {barHeights.map((h, i) => (
          <rect
            key={`bar-${i}`}
            x={i * 36}
            y={-h * 0.45}
            width="16"
            height={h * 0.9}
            fill={wire ? 'none' : i % 3 === 0 ? accent : '#F2F1EC'}
            fillOpacity={wire ? 0 : 0.85}
            stroke={accent}
            strokeWidth={wire ? 1.2 : 0}
          />
        ))}
      </g>

      {/* Truss rig bar — shifted clear of card header row */}
      <g stroke={wire ? accent : 'rgba(242,241,236,0.42)'} strokeWidth="1.2">
        <line x1="40" y1="88" x2="760" y2="88" />
        <line x1="40" y1="104" x2="760" y2="104" />
        {[80, 160, 240, 320, 400, 480, 560, 640, 720].map((rx) => (
          <line key={rx} x1={rx} y1="88" x2={rx - 28} y2="104" />
        ))}
      </g>

      <text
        x="400"
        y="130"
        textAnchor="middle"
        fill={wire ? accent : 'rgba(242,241,236,0.58)'}
        fontFamily="JetBrains Mono, monospace"
        fontSize="12"
        letterSpacing="2"
      >
        128 BPM · СИНХРО-СЦЕНА
      </text>
    </svg>
  );
}

function KronosArtwork({
  accent,
  wire,
  uid,
  preserveAspectRatio,
}: {
  accent: string;
  wire: boolean;
  uid: string;
  preserveAspectRatio: string;
}) {
  const glowId = `${uid}-kr-glow`;
  const bgId = `${uid}-kr-bg`;
  const scanId = `${uid}-kr-scan`;
  const layers = [148, 224, 300, 376];
  return (
    <svg
      viewBox="0 0 800 560"
      className="h-full w-full"
      aria-hidden="true"
      preserveAspectRatio={preserveAspectRatio}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity={wire ? '0.12' : '0.38'} />
          <stop offset="56%" stopColor={accent} stopOpacity="0.08" />
          <stop offset="100%" stopColor="#070709" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={wire ? '#070709' : '#100C1C'} />
          <stop offset="100%" stopColor="#070709" />
        </linearGradient>
        <linearGradient id={scanId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} stopOpacity="0.95" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="800" height="560" fill={`url(#${bgId})`} />
      <rect width="800" height="560" fill={`url(#${glowId})`} />

      {/* Precision vertical spine & orbital ellipses */}
      <g fill="none" stroke={wire ? accent : 'rgba(200,182,255,0.28)'} strokeWidth="1">
        <line x1="400" y1="36" x2="400" y2="524" strokeDasharray="4 6" />
        <ellipse cx="400" cy="272" rx="280" ry="120" transform="rotate(-18 400 272)" />
        <ellipse cx="400" cy="272" rx="280" ry="120" transform="rotate(18 400 272)" opacity="0.65" />
      </g>

      {/* Stacked hexagonal molecular plates */}
      {layers.map((ly, idx) => {
        const active = idx === 1;
        return (
          <g key={ly} transform={`translate(400 ${ly})`}>
            <polygon
              points="0,-54 196,-14 148,46 0,68 -148,46 -196,-14"
              fill={wire ? 'none' : active ? accent : 'rgba(242,241,236,0.04)'}
              fillOpacity={wire ? 0 : active ? 0.2 : 1}
              stroke={active ? accent : 'rgba(200,182,255,0.42)'}
              strokeWidth={active ? 2 : 1}
              strokeDasharray={wire && !active ? '6 5' : undefined}
            />
            {/* Inner hex lattice nodes */}
            <polygon
              points="0,-28 92,-6 66,24 0,34 -66,24 -92,-6"
              fill="none"
              stroke={active ? '#F2F1EC' : accent}
              strokeOpacity={wire ? 0.72 : 0.4}
              strokeWidth="1"
            />
            <circle cx="-196" cy="-14" r={active ? 5 : 3.5} fill={accent} />
            <circle cx="196" cy="-14" r={active ? 5 : 3.5} fill={accent} />
            <circle cx="0" cy="0" r={active ? 7 : 4} fill={wire ? 'none' : '#F2F1EC'} stroke={accent} strokeWidth="2" />

            {/* Layer callout bracket */}
            <line x1="208" y1="-10" x2="262" y2="-10" stroke={accent} strokeOpacity="0.65" strokeWidth="1" />
            <text
              x="270"
              y="-6"
              fill={wire ? accent : 'rgba(242,241,236,0.65)'}
              fontFamily="JetBrains Mono, monospace"
              fontSize="11"
              letterSpacing="1.6"
            >
              L0{idx + 1}
            </text>
          </g>
        );
      })}

      {/* Active laser scan plane across L02 */}
      <rect x="86" y="218" width="628" height="3" fill={`url(#${scanId})`} />

      {/* Outer protocol caption placed clear of card top-left header */}
      <text
        x="400"
        y="48"
        textAnchor="middle"
        fill={wire ? accent : 'rgba(242,241,236,0.54)'}
        fontFamily="JetBrains Mono, monospace"
        fontSize="12"
        letterSpacing="2"
      >
        СКОЛКОВО · ПРОТОКОЛ КР-04
      </text>
    </svg>
  );
}

export function CaseArtwork({
  caseItem,
  mode,
  fit = 'cover',
  className = '',
}: CaseArtworkProps) {
  const wire = mode === 'wireframe';
  const uid = useId().replace(/:/g, '');
  const preserveAspectRatio = fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';

  return (
    <div
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      style={{ backgroundColor: wire ? '#070709' : caseItem.surfaceTint }}
    >
      {caseItem.id === 'vulkan-8' && (
        <VulkanArtwork
          accent={caseItem.accent}
          wire={wire}
          uid={uid}
          preserveAspectRatio={preserveAspectRatio}
        />
      )}
      {caseItem.id === 'severny-kod' && (
        <SevernyArtwork
          accent={caseItem.accent}
          wire={wire}
          uid={uid}
          preserveAspectRatio={preserveAspectRatio}
        />
      )}
      {caseItem.id === 'marshrut-108' && (
        <MarshrutArtwork
          accent={caseItem.accent}
          wire={wire}
          uid={uid}
          preserveAspectRatio={preserveAspectRatio}
        />
      )}
      {caseItem.id === 'kronos-lab' && (
        <KronosArtwork
          accent={caseItem.accent}
          wire={wire}
          uid={uid}
          preserveAspectRatio={preserveAspectRatio}
        />
      )}

      {/* Subtle architectural blueprint overlay grid in wireframe mode */}
      {wire && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, ${caseItem.accent}22 1px, transparent 1px), linear-gradient(to bottom, ${caseItem.accent}22 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      )}
    </div>
  );
}
