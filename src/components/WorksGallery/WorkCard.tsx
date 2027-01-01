import type { ReactNode } from 'react';
import { css } from '@styled-system/css';
import { link } from '@styled-system/recipes';
import type { ArtistWork } from '../../lib/sanity';
import { webUrl, platform } from '../../lib/workRules';

const mediaLink = css({
  display: 'block',
  color: 'text',
  textDecoration: 'none',
  borderRadius: '8',
  _focusVisible: {
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'border.focused',
    outlineOffset: '2',
  },
  '& svg': { transitionProperty: 'transform', transitionDuration: 'fast' },
  _hover: { '& svg': { transform: 'scale(1.1)' }, '& span': { textDecorationThickness: '2px' } },
});

function Preview({ work }: { work: ArtistWork }) {
  const image = work.image;
  return (
    <div
      className={css({
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        borderRadius: '8',
        overflow: 'hidden',
      })}
      aria-hidden
    >
      {image?.url ? (
        <img
          src={`${image.url}?w=1200&auto=format`}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
          className={css({ display: 'block', width: 'full', height: 'auto' })}
        />
      ) : (
        <div
          className={css({
            width: 'full',
            aspectRatio: '[2 / 1]',
            bg: 'bg.neutral',
            display: 'grid',
            placeItems: 'center',
          })}
        >
          <div
            className={css({
              width: '[42%]',
              aspectRatio: '[1]',
              borderRadius: '[50%]',
              background: '[repeating-radial-gradient(circle,#292931 0 3px,#393940 3px 4px)]',
            })}
          />
        </div>
      )}
      <svg
        className={css({ position: 'absolute', boxShadow: 'elevated', borderRadius: '[50%]' })}
        width="44"
        height="44"
        viewBox="0 0 56 56"
      >
        <circle cx="28" cy="28" r="28" fill="var(--oks-colors-brand-yellow)" />
        <path d="M21 17v22l18-11z" fill="#222" />
      </svg>
    </div>
  );
}

export function WorkCard({ work: w, children }: { work: ArtistWork; children?: ReactNode }) {
  const kind = w.kind ?? 'image';
  const writing = kind === 'writing';
  const playable = kind === 'music' || kind === 'video';
  const details = [
    kind === 'image' && w.medium,
    kind === 'video' && w.role,
    !writing && w.year,
    kind === 'image' && w.credit && `Photo by ${w.credit}`,
    writing && w.publication && `Published in ${w.publication}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const caption = (w.title || details) && (
    <div className={css({ mt: '8', pb: '4', textStyle: 'sans.sm', color: 'text.subtlest' })}>
      {w.title && <h3 className={css({ fontSize: '20', mb: '2' })}>{w.title}</h3>}
      {details}
      {playable && (
        <>
          {details && ' · '}
          <span
            className={css({
              color: 'text',
              textDecoration: 'underline',
              textUnderlineOffset: '[3px]',
            })}
          >
            {kind === 'music' ? 'Listen' : 'Watch'} on {platform(kind, w.url!)} ↗
          </span>
        </>
      )}
      {writing && w.url && webUrl(w.url) && (
        <>
          {details && ' · '}
          <a
            className={link()}
            href={w.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Read more of ${w.title}`}
          >
            Read more ↗
          </a>
        </>
      )}
    </div>
  );

  if (playable)
    return (
      <a className={mediaLink} href={w.url} target="_blank" rel="noopener noreferrer">
        <Preview work={w} />
        {caption}
      </a>
    );
  return (
    <>
      {writing ? (
        <p
          className={css({
            whiteSpace: 'pre-wrap',
            textStyle: 'body.lg',
            color: 'text',
            p: { base: '24', lg: '32' },
            borderRadius: '8',
            background:
              '[color-mix(in srgb,var(--oks-colors-brand-yellow) 13%,var(--oks-colors-surface))]',
          })}
        >
          {w.excerpt}
        </p>
      ) : (
        children
      )}
      {caption}
    </>
  );
}
