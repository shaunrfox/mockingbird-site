import { css, cx } from '@styled-system/css';
import { Grid } from '@styled-system/jsx';
import { link } from '@styled-system/recipes';
import type { ArtistWork } from '../../lib/sanity';
import { webUrl, platform } from '../../lib/workRules';

const card = css({
  color: 'text',
  textDecoration: 'none',
  minWidth: '0',
  _focusVisible: {
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'border.focused',
    outlineOffset: '4',
  },
  _hover: { '& small': { textDecorationThickness: '2px' } },
});
const music = css({
  display: 'flex',
  alignItems: 'center',
  gap: { base: '16', md: '20' },
  p: { base: '16', md: '20' },
  borderWidth: '1',
  borderStyle: 'solid',
  borderColor: 'border',
});
const title = css({ fontFamily: 'heading', fontSize: '20', fontWeight: 'bold', lineHeight: 'tight' });
const meta = css({ textStyle: 'sans.sm', color: 'text.subtlest', mt: '4' });

export function MediaWorks({ works }: { works: ArtistWork[] }) {
  if (!works.length) return null;
  return (
    <Grid
      width="full"
      gridTemplateColumns={{ base: '1fr', md: '[repeat(2,minmax(0,1fr))]' }}
      gap="40"
      alignItems="start"
    >
      {works.map((w) => {
        if (w.kind === 'writing')
          return (
            <article key={w._key} className={css({ gridColumn: '[1 / -1]', maxW: '[64ch]' })}>
              <h3 className={title}>{w.title}</h3>
              <p
                className={css({
                  whiteSpace: 'pre-wrap',
                  textStyle: 'body.lg',
                  my: '16',
                  color: 'text',
                })}
              >
                {w.excerpt}
              </p>
              {w.publication && <p className={meta}>Published in {w.publication}</p>}
              {w.url && webUrl(w.url) && (
                <a className={link()} href={w.url} target="_blank" rel="noopener noreferrer">
                  Read more ↗
                </a>
              )}
            </article>
          );
        const song = w.kind === 'music';
        const service = platform(w.kind!, w.url!);
        return (
          <a
            key={w._key}
            href={w.url}
            className={cx(card, song ? music : css({ display: 'block' }))}
            target="_blank"
            rel="noopener noreferrer"
          >
            {song ? (
              w.image?.url && (
                <img
                  src={`${w.image.url}?w=480&auto=format`}
                  loading="lazy"
                  alt=""
                  className={css({
                    width: '[min(35%,120px)]',
                    aspectRatio: '[1]',
                    objectFit: 'cover',
                    flexShrink: '0',
                  })}
                />
              )
            ) : (
              <div className={css({ position: 'relative', mb: '16' })}>
                <img
                  src={`${w.image!.url}?w=1200&auto=format`}
                  alt=""
                  loading="lazy"
                  className={css({
                    display: 'block',
                    width: 'full',
                    aspectRatio: '[16 / 9]',
                    objectFit: 'cover',
                  })}
                />
                <div
                  aria-hidden
                  className={css({
                    position: 'absolute',
                    inset: '0',
                    display: 'grid',
                    placeItems: 'center',
                  })}
                >
                  <svg width="56" height="56" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="28" fill="var(--oks-colors-brand-yellow)" />
                    <path d="M20 18v20l17-10z" fill="#222" />
                  </svg>
                </div>
              </div>
            )}
            <div>
              <h3 className={title}>{w.title}</h3>
              <p className={meta}>
                {[song ? 'Music' : w.role || 'Video', w.year].filter(Boolean).join(', ')}
              </p>
              <small
                className={css({
                  display: 'block',
                  mt: '12',
                  textStyle: 'sans.sm',
                  color: 'text',
                  textDecoration: 'underline',
                  textUnderlineOffset: '[4px]',
                })}
              >
                {song ? 'Listen' : 'Watch'} on {service} ↗
              </small>
            </div>
          </a>
        );
      })}
    </Grid>
  );
}
