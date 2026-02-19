import { SVGProps } from 'react';

interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

const defaultProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Dnes – minimal calendar with circle "today" dot */
export function IconDnes({ size = 24, ...props }: IconProps) {
  return (
    <svg {...defaultProps} width={size} height={size} viewBox="0 0 24 24" {...props}>
      {/* Calendar body */}
      <rect x="3" y="5" width="18" height="16" rx="2" />
      {/* Top pegs */}
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
      {/* Divider */}
      <line x1="3" y1="10" x2="21" y2="10" />
      {/* Today circle – ensō motif */}
      <circle cx="12" cy="15.5" r="2.5" strokeWidth={1.5} />
    </svg>
  );
}

/** Týden – calendar range with continuity arc */
export function IconTyden({ size = 24, ...props }: IconProps) {
  return (
    <svg {...defaultProps} width={size} height={size} viewBox="0 0 24 24" {...props}>
      {/* Calendar body */}
      <rect x="3" y="5" width="18" height="16" rx="2" />
      {/* Top pegs */}
      <line x1="8" y1="3" x2="8" y2="7" />
      <line x1="16" y1="3" x2="16" y2="7" />
      {/* Divider */}
      <line x1="3" y1="10" x2="21" y2="10" />
      {/* Week range dots */}
      <circle cx="8" cy="15" r="1" strokeWidth={0} fill="currentColor" />
      <circle cx="16" cy="15" r="1" strokeWidth={0} fill="currentColor" />
      {/* Continuity arc – ensō motif connecting the range */}
      <path d="M8.5 15.5 C10 18, 14 18, 15.5 15.5" strokeWidth={1.5} />
    </svg>
  );
}

/** STOA – open book with arc spine */
export function IconStoa({ size = 24, ...props }: IconProps) {
  return (
    <svg {...defaultProps} width={size} height={size} viewBox="0 0 24 24" {...props}>
      {/* Left page */}
      <path d="M12 6C10 4.5 7 4 3 4v14c4 0 7 0.5 9 2" />
      {/* Right page */}
      <path d="M12 6c2-1.5 5-2 9-2v14c-4 0-7 0.5-9 2" />
      {/* Spine arc – ensō motif */}
      <path d="M12 6v14" strokeWidth={1.5} />
      <path d="M10 3.5 C11 2.5, 13 2.5, 14 3.5" strokeWidth={1.5} />
    </svg>
  );
}

/** Tělo – standing figure with circle head and base arc */
export function IconTelo({ size = 24, ...props }: IconProps) {
  return (
    <svg {...defaultProps} width={size} height={size} viewBox="0 0 24 24" {...props}>
      {/* Head – circle ensō motif */}
      <circle cx="12" cy="5" r="2.5" strokeWidth={1.8} />
      {/* Body */}
      <line x1="12" y1="7.5" x2="12" y2="15" />
      {/* Arms */}
      <line x1="8" y1="10" x2="16" y2="10" />
      {/* Left leg */}
      <line x1="12" y1="15" x2="9" y2="20" />
      {/* Right leg */}
      <line x1="12" y1="15" x2="15" y2="20" />
      {/* Base arc – ensō ground motif */}
      <path d="M7.5 21 C9 19.5, 15 19.5, 16.5 21" strokeWidth={1.5} />
    </svg>
  );
}

/** Předplatné – card/badge with circular seal */
export function IconPredplatne({ size = 24, ...props }: IconProps) {
  return (
    <svg {...defaultProps} width={size} height={size} viewBox="0 0 24 24" {...props}>
      {/* Card body */}
      <rect x="2" y="5" width="20" height="14" rx="2" />
      {/* Top stripe */}
      <line x1="2" y1="10" x2="22" y2="10" />
      {/* Bottom detail lines */}
      <line x1="6" y1="14" x2="12" y2="14" strokeWidth={1.5} />
      <line x1="6" y1="16.5" x2="10" y2="16.5" strokeWidth={1.5} />
      {/* Circular seal – ensō motif */}
      <circle cx="18" cy="15" r="2" strokeWidth={1.5} />
    </svg>
  );
}
