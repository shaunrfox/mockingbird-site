import { css } from '@styled-system/css';
import type { ArtistWork } from '../../lib/sanity';
import { platform } from '../../lib/workRules';

export function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      className={css({
        position: 'absolute',
        left: '[50%]',
        top: '[50%]',
        transform: 'translate(-50%, -50%)',
        borderRadius: '[50%]',
        boxShadow: 'elevated',
      })}
      width="40"
      height="40"
      viewBox="0 0 56 56"
    >
      <circle cx="28" cy="28" r="28" fill="var(--oks-colors-brand-yellow)" />
      <path d="M21 17v22l18-11z" fill="#222" />
    </svg>
  );
}

export function AudioCard({ work }: { work: ArtistWork }) {
  const image = work.image;
  return (
    <a
      href={work.url}
      target="_blank"
      rel="noopener noreferrer"
      className={css({
        display: 'block',
        bg: 'bg.neutral',
        borderRadius: '8',
        overflow: 'hidden',
        color: 'text',
        textDecoration: 'none',
        _hover: { '& small': { textDecorationThickness: '2px' } },
        _focusVisible: {
          outlineWidth: '2',
          outlineStyle: 'solid',
          outlineColor: 'border.focused',
          outlineOffset: '2',
        },
      })}
    >
      <div className={css({ display: 'flex', alignItems: 'center', gap: '16', p: '16' })}>
        <div
          className={css({
            position: 'relative',
            width: '[26%]',
            maxWidth: '[96px]',
            minWidth: '64',
            flexShrink: '0',
          })}
        >
          {image?.url ? (
            <img
              src={`${image.url}?w=320&auto=format`}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              className={css({
                display: 'block',
                width: 'full',
                height: 'auto',
                borderRadius: '4',
              })}
            />
          ) : (
            <div
              className={css({
                width: 'full',
                aspectRatio: '[1]',
                borderRadius: '[50%]',
                background: '[repeating-radial-gradient(circle,#292931 0 3px,#393940 3px 4px)]',
              })}
            />
          )}
          <PlayIcon />
        </div>
        <div className={css({ minWidth: '0' })}>
          <h3 className={css({ fontSize: '20' })}>{work.title}</h3>
          <p className={css({ textStyle: 'sans.sm', color: 'text.subtlest' })}>
            {['Audio', work.year].filter(Boolean).join(' · ')}
          </p>
          <small
            className={css({
              display: 'block',
              mt: '6',
              textStyle: 'sans.sm',
              textDecoration: 'underline',
              textUnderlineOffset: '[3px]',
            })}
          >
            Listen on {platform('music', work.url!)} ↗
          </small>
        </div>
      </div>
    </a>
  );
}

export function WorkPreview({ work, alt }: { work: ArtistWork; alt: string }) {
  if (work.kind === 'writing') {
    const text = work.excerpt!.trim();
    const preview = Array.from(text.split('\n').slice(0, 4).join('\n'))
      .slice(0, 140)
      .join('')
      .trimEnd();
    return (
      <span
        className={css({
          display: 'block',
          textAlign: 'left',
          whiteSpace: 'pre-wrap',
          textStyle: 'body.lg',
          overflowWrap: 'anywhere',
          color: 'text',
          p: { base: '24', lg: '32' },
          background:
            '[color-mix(in srgb,var(--oks-colors-brand-yellow) 13%,var(--oks-colors-surface))]',
        })}
      >
        {preview}
        {preview.length < text.length ? '…' : ''}
      </span>
    );
  }
  const image = work.image!;
  return (
    <>
      <img
        src={`${image.url}?w=1200&auto=format`}
        width={image.width}
        height={image.height}
        alt={alt}
        loading="lazy"
        className={css({ display: 'block', width: 'full', height: 'auto' })}
      />
      {work.kind === 'video' && <PlayIcon />}
    </>
  );
}
