import Image, { getImageProps } from 'next/image';
import { Countdown } from './Countdown';
import { Gallery } from './public/Gallery';
import { Rail } from './public/Rail';
import type { Campaign } from '@/lib/campaign';
import { ui } from '@/data/ui';
import { I } from '@/lib/images';

export function CampaignHome({ c }: { c: Campaign }) {
  const t = c.text, u = ui(c.locale), enter = `/${c.slug}/enter`;
  const endsAt = c.status === 'closed' ? new Date(0).toISOString() : c.endsAt;
  const base = { alt: t.hero.alt, priority: true, sizes: '(min-width: 900px) 46vw, 100vw' };
  const d = getImageProps({ ...base, ...t.hero.desktop });
  const m = getImageProps({ ...base, ...t.hero.mobile });
  const clock = <Countdown endsAt={endsAt} labels={t.units} closed={t.closed} />;
  return (
    <main>
      <section className="hero">
        <div className="hero__rays" aria-hidden="true" />
        <div className="hero__art">
          <div className="arch">
            <picture>
              <source media="(min-width: 900px)" srcSet={d.props.srcSet} />
              <source media="(max-width: 899px)" srcSet={m.props.srcSet} />
              <img src={m.props.src} alt={t.hero.alt} sizes={base.sizes} fetchPriority="high" />
            </picture>
          </div>
          <span className="ribbon">{t.ribbon}</span>
        </div>
        <div className="hero__copy">
          <h1>{t.title}</h1>
          <p className="hero__lede">{t.lede}</p>
          <div className="hero__actions" data-hide-dock><a className="btn btn--big" href={enter}>{t.enter}</a><a className="textlink" href="#how">{t.learn}</a></div>
          <div className="hero__closes"><p>{t.closesIn}</p>{clock}</div>
        </div>
      </section>

      <section className="how" id="how">
        <h2>{t.howTitle}</h2>
        <ol className="route">
          {t.steps.map((s, k) => (
            <li className="step" key={k}>
              <div className="step__art">
                <div className="arch"><Image src={s.img.src} width={s.img.width} height={s.img.height} alt={s.alt} sizes="(min-width: 800px) 30vw, 30vw" /></div>
                <span className="step__n" aria-hidden="true">{k + 1}</span>
              </div>
              <div className="step__text"><h3>{s.title}</h3><p>{s.body}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="prizes" id="prizes">
        <h2>{t.prizesTitle}</h2>
        <Rail className="prizecards" label={u.prizesLabel} t={u}>
          {t.prizes.map((p, k) => (
            <article className={k === t.prizes.length - 1 ? 'prize prize--grand' : 'prize'} key={k}>
              <div className="prize__art"><Image src={p.img.src} width={p.img.width} height={p.img.height} alt={p.alt} sizes="(min-width: 900px) 40vw, 76vw" /></div>
              <div className="prize__text"><h3>{p.name}</h3><p>{p.body}</p></div>
            </article>
          ))}
        </Rail>
      </section>

      {t.fresh.length > 0 && (
        <section className="fresh" id="gallery">
          <h2>{t.freshTitle}</h2>
          <Gallery items={t.fresh} t={u} />
        </section>
      )}

      <section className="last" data-hide-dock>
        <div className="last__strip"><Image src={I.strip.src} fill alt="" sizes="100vw" /></div>
        <div className="last__body">
          <h2>{t.lastTitle}</h2>
          <div className="hero__closes"><p>{t.closesIn}</p>{clock}</div>
          <a className="btn btn--big" href={enter}>{t.enter}</a>
        </div>
      </section>
    </main>
  );
}
