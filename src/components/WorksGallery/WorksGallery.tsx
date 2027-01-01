import { useRef, useState } from 'react';
import { AudioCard, WorkPreview } from './WorkCard';
import { WorkViewer } from './WorkViewer';
import { css, cx } from '@styled-system/css';
import type { ArtistWork } from '../../lib/sanity';

// A masonry grid: each image keeps its own shape, so nothing is cropped.
// CSS columns fill top to bottom, then left to right.
const grid = css({
  columnGap: '16',
  listStyle: 'none',
  p: '0',
  m: '0',
  width: 'full',
});

const item = css({
  breakInside: 'avoid',
  mb: '16',
});

const button = css({
  position: 'relative',
  '& img': { transition: 'transform', transitionDuration: 'normal' },
  _hover: { '& img': { transform: 'scale(1.02)' } },
  display: 'block',
  width: 'full',
  p: '0',
  border: 'none',
  bg: 'transparent',
  cursor: 'zoom-in',
  borderRadius: '8',
  overflow: 'hidden',
  _focusVisible: {
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'border.focused',
    outlineOffset: '2',
  },
});

type Props = {
  works: ArtistWork[];
  /** Names the images for screen readers when a work has no title. */
  artistName: string;
};

// Leave room to read excerpts and use the playback links on narrow screens.
const imageColumns = css({ columnCount: { base: 2, md: 3 } });
const mediaColumns = css({ columnCount: { base: 1, sm: 2, lg: 3 } });
const few = css({ columnCount: 2 });
const fewWithMedia = css({ columnCount: { base: 1, sm: 2 } });
const single = css({ columnCount: 1, maxWidth: '[640px]' });

function columnsFor(count: number, mixed: boolean) {
  if (count === 1) return single;
  if (count === 2) return mixed ? fewWithMedia : few;
  return mixed ? mediaColumns : imageColumns;
}

export function WorksGallery({ works, artistName }: Props) {
  const [index, setIndex] = useState(-1);
  const opener = useRef<HTMLButtonElement | null>(null);
  const shown = works.filter((w) => w.kind !== 'music');
  const columns = columnsFor(
    works.length,
    works.some((w) => w.kind && w.kind !== 'image')
  );

  const alt = (w: ArtistWork, i: number) =>
    w.title ? `${w.title}, by ${artistName}` : `Work ${i + 1} by ${artistName}`;

  return (
    <>
      <ul className={cx(grid, columns)} aria-label="Work">
        {works.map((w) => {
          const i = shown.indexOf(w);
          return (
            <li key={w._key} className={item}>
              {w.kind === 'music' ? (
                <AudioCard work={w} />
              ) : (
                <button
                  type="button"
                  className={button}
                  aria-haspopup="dialog"
                  aria-label={
                    w.kind === 'writing' || w.kind === 'video'
                      ? `Open ${w.kind}: ${w.title}`
                      : undefined
                  }
                  onClick={(e) => {
                    opener.current = e.currentTarget;
                    setIndex(i);
                  }}
                >
                  <WorkPreview work={w} alt={alt(w, i)} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {shown.length > 0 && (
        <WorkViewer
          works={shown}
          alt={alt}
          index={index}
          close={() => setIndex(-1)}
          exited={() => opener.current?.focus()}
        />
      )}
    </>
  );
}
