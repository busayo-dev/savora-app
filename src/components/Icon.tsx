// A small hand-kept icon set, so no icon library is shipped.
const P = {
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', menu: 'M4 7h16M4 12h16M4 17h10', close: 'M6 6l12 12M18 6L6 18',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7z', check: 'M5 13l4 4L19 7', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  share: 'M12 15V4m0 0L8 8m4-4l4 4M5 12v8h14v-8',
  chart: 'M4 20V10m6 10V4m6 16v-7m4 7H2', inbox: 'M4 13l3-8h10l3 8v6H4zm0 0h5l1 2h4l1-2h5', flag: 'M6 21V4m0 1h11l-2 4 2 4H6',
  ticket: 'M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v10', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  plus: 'M12 5v14M5 12h14', out: 'M14 4h6v6m0-6l-9 9M18 14v6H4V6h6', phone: 'M8 3h8v18H8zM11 18h2', tablet: 'M5 3h14v18H5zM11 18h2', desktop: 'M3 5h18v11H3zM9 20h6m-3-4v4', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10 3a3 3 0 100-6 3 3 0 000 6z', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
};
export type IconName = keyof typeof P;
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={P[name]} /></svg>
);
