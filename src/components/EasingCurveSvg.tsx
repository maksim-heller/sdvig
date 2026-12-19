import { buildEasingSvgPath, parseCubicBezier } from '../lib/archiveMath';

interface EasingCurveSvgProps {
  curve: string;
  accent: string;
  width?: number;
  height?: number;
  className?: string;
}

export function EasingCurveSvg({
  curve,
  accent,
  width = 132,
  height = 58,
  className = '',
}: EasingCurveSvgProps) {
  const padding = 8;
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const sx = padding;
  const sy = padding + innerH;
  const ex = padding + innerW;
  const ey = padding;

  const { p1x, p1y, p2x, p2y } = parseCubicBezier(curve);
  const c1x = sx + p1x * innerW;
  const c1y = sy - p1y * innerH;
  const c2x = sx + p2x * innerW;
  const c2y = sy - p2y * innerH;
  const d = buildEasingSvgPath(curve, width, height, padding);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      aria-hidden="true"
    >
      {/* Bounding frame */}
      <rect
        x={sx}
        y={ey}
        width={innerW}
        height={innerH}
        fill="none"
        stroke="rgba(242, 241, 236, 0.16)"
        strokeDasharray="3 3"
      />
      {/* Linear reference diagonal */}
      <line
        x1={sx}
        y1={sy}
        x2={ex}
        y2={ey}
        stroke="rgba(242, 241, 236, 0.18)"
        strokeWidth="1"
      />
      {/* Bezier handle tangents */}
      <line x1={sx} y1={sy} x2={c1x} y2={c1y} stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
      <line x1={ex} y1={ey} x2={c2x} y2={c2y} stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
      {/* Easing curve */}
      <path d={d} fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
      {/* Endpoints and handles */}
      <circle cx={sx} cy={sy} r="2.5" fill="#F2F1EC" />
      <circle cx={ex} cy={ey} r="2.5" fill="#F2F1EC" />
      <circle cx={c1x} cy={c1y} r="2.5" fill={accent} />
      <circle cx={c2x} cy={c2y} r="2.5" fill={accent} />
    </svg>
  );
}
