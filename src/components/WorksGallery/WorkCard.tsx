import type { ReactNode } from 'react';
import { css } from '@styled-system/css';
import { link } from '@styled-system/recipes';
import type { ArtistWork } from '../../lib/sanity';
import { webUrl, platform } from '../../lib/workRules';

const card = css({
  color: 'text',
  borderRadius: '12',
  minWidth: '0',
  borderWidth: '1',
  borderStyle: 'solid',
  borderColor: 'border',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  _focusWithin: {
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'border.focused',
    outlineOffset: '4',
  },
});

const stage = css({
  display: 'grid',
  position: 'relative',
  placeItems: 'center',
  width: 'full',
  aspectRatio: '[3 / 2]',
  bg: 'bg.neutral',
  overflow: 'hidden',
});
const mediaLink = css({
  display: 'flex',
  flexDirection: 'column',
  color: 'text',
  textDecoration: 'none',
  flex: '1',
  '& svg': { transitionProperty: 'transform', transitionDuration: 'fast' },
  _hover: { '& svg': { transform: 'scale(1.1)' }, '& small': { textDecorationThickness: '2px' } },
});
const title = css({ fontSize: '24', lineHeight: 'tight' });
const action = css({
  textStyle: 'sans.sm',
  color: 'text',
  textUnderlineOffset: '[4px]',
  textDecoration: 'underline',
});

function Preview({ work: w }: { work: ArtistWork }) {
  return (
    <div className={stage} aria-hidden>
      {w.image?.url ? (
        <img
          src={`${w.image.url}?w=1200&auto=format`}
          alt=""
          loading="lazy"
          className={css({
            position: 'absolute',
            inset: '0',
            width: 'full',
            height: 'full',
            objectFit: 'cover',
          })}
        />
      ) : (
        <div
          className={css({
            position: 'absolute',
            width: '[54%]',
            aspectRatio: '[1]',
            borderRadius: '[50%]',
            background: '[repeating-radial-gradient(circle,#292931 0 3px,#393940 3px 4px)]',
          })}
        />
      )}
      <svg
        className={css({ position: 'relative', boxShadow: 'elevated', borderRadius: '[50%]' })}
        width="56"
        height="56"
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
  const long = writing && (w.excerpt!.length > 220 || w.excerpt!.split('\n').length > 7);
  const type = { image: 'Image', music: 'Music', video: 'Video', writing: 'Writing' }[kind];
  const details = [
    type,
    kind === 'image' && w.medium,
    kind === 'video' && w.role,
    !writing && w.year,
    kind === 'image' && w.credit && `Photo by ${w.credit}`,
    writing && w.publication && `Published in ${w.publication}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const caption = (
    <div
      className={css({
        display: 'flex',
        flexDirection: { base: 'column', lg: 'row' },
        alignItems: { base: 'flex-start', lg: 'center' },
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        p: '20',
        gap: '12',
      })}
    >
      <div>
        <p className={css({ textStyle: 'sans.sm', color: 'text.subtlest', mb: '4' })}>{details}</p>
        {w.title && <h3 className={title}>{w.title}</h3>}
      </div>
      {playable && (
        <small className={action}>
          {kind === 'music' ? 'Listen' : 'Watch'} on {platform(kind, w.url!)} ↗
        </small>
      )}
      {writing && w.url && webUrl(w.url) && (
        <a
          className={link()}
          href={w.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read more of ${w.title}`}
        >
          Read more ↗
        </a>
      )}
    </div>
  );
  return (
    <li className={card} style={long ? { gridColumn: '1 / -1' } : undefined}>
      {playable ? (
        <a className={mediaLink} href={w.url} target="_blank" rel="noopener noreferrer">
          <Preview work={w} />
          {caption}
        </a>
      ) : (
        <>
          {writing ? (
            <div
              className={css({
                display: 'grid',
                placeItems: 'center',
                flexGrow: '1',
                width: 'full',
                p: { base: '24', md: '32' },
                background:
                  '[color-mix(in srgb,var(--oks-colors-brand-yellow) 13%,var(--oks-colors-surface))]',
              })}
              style={long ? undefined : { aspectRatio: '3 / 2' }}
            >
              <p
                className={css({
                  whiteSpace: 'pre-wrap',
                  textStyle: 'body.lg',
                  maxWidth: '[60ch]',
                  color: 'text',
                })}
              >
                {w.excerpt}
              </p>
            </div>
          ) : (
            children
          )}
          {caption}
        </>
      )}
    </li>
  );
}
