'use client';
import { useEffect, useState } from 'react';
import type { Campaign } from '@/lib/campaign';
import type { Winner } from '@/lib/winners';
import { CampaignShell } from '@/components/CampaignShell';
import { CampaignHome } from '@/components/CampaignHome';
import { EnterView } from '@/components/public/EnterView';
import { ThanksView } from '@/components/public/ThanksView';
import { WinnersView } from '@/components/public/WinnersView';
import { TermsView } from '@/components/public/TermsView';

export type View = 'home' | 'enter' | 'thanks' | 'winners' | 'terms';
type Draft = { campaign: Campaign; view: View; winners: Winner[] };

// Renders the unsaved campaign with the very same components as the public site.
export function PreviewClient() {
  const [d, setD] = useState<Draft | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== window.parent) return;
      if (e.data?.type === 'savora:draft') setD(e.data.draft);
      if (e.data?.type === 'savora:scroll') {
        const el = e.data.id ? document.getElementById(e.data.id) : document.body;
        el?.scrollIntoView({ behavior: 'smooth' });
      }
    };
    addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'savora:ready' }, location.origin);
    return () => removeEventListener('message', onMessage);
  }, []);

  // Links switch the previewed page instead of leaving the preview.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a || !d) return;
      e.preventDefault();
      const [path, hash] = (a.getAttribute('href') ?? '').split('#');
      const view: View | null = path.endsWith('/enter') ? 'enter' : path.endsWith('/winners') ? 'winners' : path.endsWith('/terms') ? 'terms' : path === `/${d.campaign.slug}` || path === '' ? 'home' : null;
      if (view && view !== d.view) window.parent.postMessage({ type: 'savora:view', view }, location.origin);
      setTimeout(() => (hash ? document.getElementById(hash)?.scrollIntoView() : view && scrollTo(0, 0)), 60);
    };
    addEventListener('click', onClick, true);
    return () => removeEventListener('click', onClick, true);
  }, [d]);

  if (!d) return <p className="preview-wait">Loading preview</p>;
  const c = d.campaign;
  return (
    <CampaignShell c={c} preview key={d.view}>
      {d.view === 'home' && <CampaignHome c={c} />}
      {d.view === 'enter' && <EnterView c={c} open preview />}
      {d.view === 'thanks' && <ThanksView c={c} code="SV-1A2B3C4D" />}
      {d.view === 'winners' && <WinnersView c={c} winners={d.winners} />}
      {d.view === 'terms' && <TermsView c={c} />}
    </CampaignShell>
  );
}
