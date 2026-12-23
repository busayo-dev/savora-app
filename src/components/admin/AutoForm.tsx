'use client';
// A GET filter form that applies as soon as a choice changes. The button remains for no-script use.
export function AutoForm({ children }: { children: React.ReactNode }) {
  return <form className="afilter" method="get" onChange={(e) => e.currentTarget.requestSubmit()}>{children}<noscript><button className="btn btn--small">Apply</button></noscript></form>;
}
