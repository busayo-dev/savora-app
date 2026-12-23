import type { Metadata } from 'next';
import '@fontsource/lilita-one/400.css';
import '@fontsource-variable/figtree';
import './globals.css';
import '@/styles/campaign.css';
import '@/styles/admin.css';
export const metadata: Metadata = { title: { default: 'Savora', template: '%s | Savora' }, description: 'Savora Tomato Mix competitions.' };
export const viewport = { themeColor: '#c9291a', viewportFit: 'cover' as const };
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
