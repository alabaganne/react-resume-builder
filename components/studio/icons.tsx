/* Minimal line icons — stroke-based, 24x24 viewBox. Ported from the design bundle. */
import React from 'react';

type IcProps = Omit<React.SVGProps<SVGSVGElement>, 'd'> & {
  d: string | string[];
  vb?: string;
  sw?: number;
  fill?: string;
};

const Ic = ({ d, fill, vb = '0 0 24 24', sw = 1.7, ...p }: IcProps) => (
  <svg
    viewBox={vb}
    fill={fill || 'none'}
    stroke={fill ? 'none' : 'currentColor'}
    strokeWidth={sw}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...p}
  >
    {Array.isArray(d) ? d.map((x, i) => <path key={i} d={x} />) : <path d={d} />}
  </svg>
);

type P = React.SVGProps<SVGSVGElement>;

export const Icons = {
  plus: (p: P) => <Ic d="M12 5v14M5 12h14" {...p} />,
  user: (p: P) => <Ic d={['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6']} {...p} />,
  text: (p: P) => <Ic d={['M4 6h16', 'M4 12h16', 'M4 18h10']} {...p} />,
  briefcase: (p: P) => <Ic d={['M3 8.5h18v11H3z', 'M8.5 8.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2.5', 'M3 13h18']} {...p} />,
  cap: (p: P) => <Ic d={['M2 9.5 12 5l10 4.5-10 4.5L2 9.5Z', 'M6 11.5v4.2c0 1.2 2.7 2.3 6 2.3s6-1.1 6-2.3v-4.2']} {...p} />,
  spark: (p: P) => <Ic d={['M12 3v4', 'M12 17v4', 'M3 12h4', 'M17 12h4', 'M6.3 6.3l2.6 2.6', 'M15.1 15.1l2.6 2.6', 'M17.7 6.3l-2.6 2.6', 'M8.9 15.1l-2.6 2.6']} {...p} />,
  folder: (p: P) => <Ic d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" {...p} />,
  layers: (p: P) => <Ic d={['M12 3 3 8l9 5 9-5-9-5Z', 'M3 13l9 5 9-5', 'M3 18l9 5 9-5']} vb="0 0 24 26" {...p} />,
  download: (p: P) => <Ic d={['M12 4v11', 'M7.5 10.5 12 15l4.5-4.5', 'M4 19h16']} {...p} />,
  doc: (p: P) => <Ic d={['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 13h6', 'M9 16.5h6']} {...p} />,
  check: (p: P) => <Ic d="M5 12.5 10 17.5 19 7" {...p} />,
  chevR: (p: P) => <Ic d="M9 6l6 6-6 6" {...p} />,
  chevL: (p: P) => <Ic d="M15 6l-6 6 6 6" {...p} />,
  chevD: (p: P) => <Ic d="M6 9l6 6 6-6" {...p} />,
  x: (p: P) => <Ic d="M6 6l12 12M18 6 6 18" {...p} />,
  trash: (p: P) => <Ic d={['M4 7h16', 'M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2', 'M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13']} {...p} />,
  grip: (p: P) => <Ic d={['M9 6h.01', 'M15 6h.01', 'M9 12h.01', 'M15 12h.01', 'M9 18h.01', 'M15 18h.01']} sw={2.4} {...p} />,
  eye: (p: P) => <Ic d={['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z', 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z']} {...p} />,
  eyeOff: (p: P) => <Ic d={['M3 3l18 18', 'M10.6 10.6a3 3 0 0 0 4.2 4.2', 'M9.4 5.2A9.6 9.6 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9', 'M6.1 6.1A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 3.4-.6']} {...p} />,
  search: (p: P) => <Ic d={['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'M16 16l5 5']} {...p} />,
  copy: (p: P) => <Ic d={['M9 9h10v10a1 1 0 0 1-1 1H9z', 'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1']} {...p} />,
  dots: (p: P) => <Ic d={['M12 6h.01', 'M12 12h.01', 'M12 18h.01']} sw={2.6} {...p} />,
  arrowL: (p: P) => <Ic d={['M19 12H5', 'M11 6l-6 6 6 6']} {...p} />,
  arrowUp: (p: P) => <Ic d={['M12 19V5', 'M6 11l6-6 6 6']} {...p} />,
  arrowR: (p: P) => <Ic d={['M5 12h14', 'M13 6l6 6-6 6']} {...p} />,
  link: (p: P) => <Ic d={['M10 13a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7L11 6', 'M14 11a4 4 0 0 0-5.7 0L5.7 13.6a4 4 0 1 0 5.7 5.7L13 18']} {...p} />,
  pin: (p: P) => <Ic d={['M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z', 'M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z']} {...p} />,
  mail: (p: P) => <Ic d={['M3 6h18v12H3z', 'M3.5 6.5 12 13l8.5-6.5']} {...p} />,
  phone: (p: P) => <Ic d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.5 6.2 2 2 0 0 1 6.5 4Z" {...p} />,
  globe: (p: P) => <Ic d={['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M3.5 9h17M3.5 15h17', 'M12 3c2.5 2.4 3.8 5.6 3.8 9S14.5 18.6 12 21c-2.5-2.4-3.8-5.6-3.8-9S9.5 5.4 12 3Z']} {...p} />,
  sliders: (p: P) => <Ic d={['M4 8h10', 'M18 8h2', 'M4 16h2', 'M10 16h10', 'M16 6v4', 'M8 14v4']} {...p} />,
  star: (p: P) => <Ic d="M12 4l2.3 5 5.4.5-4.1 3.6 1.2 5.3L12 16.8 7.2 18.4l1.2-5.3L4.3 9.5 9.7 9 12 4Z" {...p} />,
  clock: (p: P) => <Ic d={['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3.5 2']} {...p} />,
  sparkles: (p: P) => <Ic d={['M12 4l1.6 4.4L18 10l-4.4 1.6L12 16l-1.6-4.4L6 10l4.4-1.6L12 4Z', 'M18.5 14l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z']} {...p} />,
  logo: (p: P) => <Ic d={['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9.5 12.5h5', 'M9.5 16h3']} sw={1.6} {...p} />,
} as const;

export type IconName = keyof typeof Icons;
