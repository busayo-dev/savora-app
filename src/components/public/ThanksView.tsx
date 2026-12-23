import type { Campaign } from '@/lib/campaign';
import { ui } from '@/data/ui';
import { ThanksActions } from './ThanksActions';

export function ThanksView({ c, code }: { c: Campaign; code?: string }) {
  const th = c.text.form.thanks, u = ui(c.locale);
  return (
    <main className="thanks">
      <div className="ticket">
        <div className="ticket__top">
          <span className="ticket__stamp" aria-hidden="true">{u.entryReceived}</span>
          <h1>{th.title}</h1>
          <p>{th.body}</p>
        </div>
        {code && (
          <div className="ticket__stub">
            <p><span>{th.refLabel}</span><b>{code}</b></p>
            <small>{u.yourDetails}</small>
          </div>
        )}
      </div>
      <ThanksActions code={code} slug={c.slug} t={u} back={th.back} />
    </main>
  );
}
