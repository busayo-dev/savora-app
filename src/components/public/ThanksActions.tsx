'use client';
import { useEffect, useState } from 'react';
import type { UI } from '@/data/ui';
import { Icon } from '../Icon';

export function ThanksActions({ code, slug, t, back }: { code?: string; slug: string; t: UI; back: string }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => setCanShare('share' in navigator), []);
  return (
    <div className="thanks__actions">
      {code && <button type="button" className="btn" onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}><Icon name={copied ? 'check' : 'copy'} />{copied ? t.copied : t.copy}</button>}
      {/* Shares the public competition page only, never the person's reference. */}
      {canShare && <button type="button" className="btn btn--ghost" onClick={() => navigator.share({ text: t.shareText, url: `${location.origin}/${slug}` }).catch(() => {})}><Icon name="share" />{t.share}</button>}
      <a className="textlink" href={`/${slug}`}>{back}</a>
    </div>
  );
}
