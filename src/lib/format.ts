export const fmt = (d: string) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }).format(new Date(d));
export const maskEmail = (e: string) => e.replace(/^(.).*(@.*)$/, '$1***$2');
export const maskTail = (s: string | null) => (s ? s.replace(/.(?=.{3})/g, '*') : '');
export const maskName = (n: string) => { const [first, ...rest] = n.trim().split(/\s+/); return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first; };
