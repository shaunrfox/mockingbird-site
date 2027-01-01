import type { ReactNode } from 'react';
import Lightbox, { type Slide } from 'yet-another-react-lightbox';
import Counter from 'yet-another-react-lightbox/plugins/counter';
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails';
import 'yet-another-react-lightbox/styles.css';
import 'yet-another-react-lightbox/plugins/counter.css';
import 'yet-another-react-lightbox/plugins/thumbnails.css';
import './viewer.css';
import { css } from '@styled-system/css';
import type { ArtistWork } from '../../lib/sanity';
import { platform, webUrl } from '../../lib/workRules';
import { PlayIcon } from './WorkCard';

declare module 'yet-another-react-lightbox' {
  interface GenericSlide {
    artistWork?: ArtistWork;
  }
  interface SlideTypes {
    writing: { type: 'writing'; artistWork: ArtistWork };
  }
}

// Keep the library's responsive images for both artwork and video stills.
const widths = [800, 1200, 1600, 2400];
function makeSlide(work: ArtistWork, alt: string): Slide {
  if (work.kind === 'writing') return { type: 'writing', artistWork: work };
  const image = work.image!;
  const sizes = widths.filter((x) => x < image.width).concat(image.width);
  return {
    type: 'image',
    artistWork: work,
    alt,
    src: `${image.url}?w=${image.width}&auto=format`,
    width: image.width,
    height: image.height,
    srcSet: sizes.map((width) => ({
      src: `${image.url}?w=${width}&auto=format`,
      width,
      height: Math.round((image.height * width) / image.width),
    })),
  };
}

function Reading({ work }: { work: ArtistWork }) {
  return (
    <div
      role="region"
      aria-label={work.title}
      tabIndex={0}
      className={css({
        pointerEvents: 'auto',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        maxHeight: 'full',
        width: 'full',
        maxWidth: '[64ch]',
        mx: { base: '12', md: '0' },
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere',
        textStyle: 'body.lg',
        lineHeight: '[1.55]',
        bg: '[#faf2d9]',
        color: '[#242426]',
        userSelect: 'text',
        p: { base: '20', md: '48' },
        borderRadius: '8',
        _focusVisible: { outline: '[2px solid white]', outlineOffset: '4' },
      })}
    >
      {work.excerpt}
    </div>
  );
}

function Frame({ work, children }: { work: ArtistWork; children: ReactNode }) {
  const video = work.kind === 'video';
  const writing = work.kind === 'writing';
  const details = [
    !video && !writing && work.medium,
    video && work.role,
    !writing && work.year,
    !video && !writing && work.credit && `Photo by ${work.credit}`,
    writing && work.publication && `Published in ${work.publication}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const action = video
    ? `Watch on ${platform('video', work.url!)}`
    : writing && work.url && webUrl(work.url)
      ? 'Read more'
      : undefined;
  const media = (
    <div
      className={css({
        position: 'relative',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flex: '1',
        minHeight: '0',
        mx: { base: '0', md: '64' },
        '& img': { pointerEvents: 'auto' },
      })}
    >
      {children}
      {video && (
        <a
          href={work.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-label={`Play ${work.title} on ${platform('video', work.url!)}`}
          className={css({
            position: 'absolute',
            width: '40',
            height: '40',
            pointerEvents: 'auto',
            borderRadius: '[50%]',
          })}
        >
          <PlayIcon />
        </a>
      )}
    </div>
  );
  const caption = (work.title || details || action) && (
    <div
      className={css({
        pointerEvents: 'auto',
        color: '[white]',
        textAlign: 'left',
        overflowWrap: 'anywhere',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12',
        flexWrap: 'wrap',
        maxHeight: '[35%]',
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        px: { base: '20', md: '32' },
        py: '16',
        textStyle: 'sans.md',
      })}
    >
      <div>
        {work.title && (
          <h3 className={css({ color: '[white]', fontSize: '20', mb: '2' })}>{work.title}</h3>
        )}
        {details && <p className={css({ color: '[#d0d0d3]' })}>{details}</p>}
      </div>
      {action && (
        <a
          href={work.url}
          target="_blank"
          rel="noopener noreferrer"
          className={css({
            color: '[white]',
            textDecoration: 'underline',
            textUnderlineOffset: '[4px]',
          })}
        >
          {action} ↗
        </a>
      )}
    </div>
  );
  const frame = css({
    display: 'flex',
    flexDirection: 'column',
    width: 'full',
    height: 'full',
    pt: '64',
    pb: caption ? '0' : '16',
    pointerEvents: 'none',
    textDecoration: 'none',
  });
  return (
    <div className={frame}>
      {media}
      {caption}
    </div>
  );
}

type Props = {
  works: ArtistWork[];
  alt: (work: ArtistWork, index: number) => string;
  index: number;
  close: () => void;
  exited: () => void;
};

export function WorkViewer({ works, alt, index, close, exited }: Props) {
  return (
    <Lightbox
      className="artist-viewer"
      open={index >= 0}
      index={index}
      close={close}
      slides={works.map((work, i) => makeSlide(work, alt(work, i)))}
      plugins={[Counter, Thumbnails]}
      thumbnails={{ hidden: true, showToggle: true }}
      animation={{ fade: 500 }}
      carousel={{ finite: works.length <= 1, padding: 0 }}
      controller={{ closeOnBackdropClick: true, touchAction: 'pan-y' }}
      styles={{
        root: {
          '--yarl__color_backdrop': '#202123',
          '--yarl__navigation_button_padding': '18px 6px',
        },
      }}
      render={{
        slide: ({ slide }) =>
          slide.type === 'writing' ? <Reading work={slide.artistWork} /> : undefined,
        slideContainer: ({ slide, children }) =>
          slide.artistWork ? <Frame work={slide.artistWork}>{children}</Frame> : children,
        thumbnail: ({ slide }) =>
          slide.type === 'writing' ? (
            <span
              className={css({
                textStyle: 'sans.sm',
                color: '[white]',
                overflow: 'hidden',
                lineClamp: 2,
              })}
            >
              {slide.artistWork.title}
            </span>
          ) : undefined,
      }}
      on={{ exited }}
    />
  );
}
