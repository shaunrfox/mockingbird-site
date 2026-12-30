import { css, cx } from '@styled-system/css';

// A 4:3 photo framed by CSS, never cropped at the source, with the "Yellow
// offset" shadow (yellow.60 at 20%, 12px down and right, no blur). The
// shadow hangs outside the box, so the parent leaves 12px of room for it.
const photo = css({
  display: 'block',
  width: 'full',
  height: 'auto',
  aspectRatio: '[4 / 3]',
  objectFit: 'cover',
  bg: 'bg.neutral',
  boxShadow: '[12px 12px 0 0 {colors.yellow.60/20}]',
});

export type OffsetPhotoProps = {
  src: string;
  /** What the photo shows, for someone who cannot see it. */
  alt: string;
  /** The file's own size, so the browser holds the space before it loads. */
  width?: number;
  height?: number;
  /** "lazy" for a photo below the fold. */
  loading?: 'eager' | 'lazy';
  className?: string;
};

export function OffsetPhoto({ src, alt, width, height, loading, className }: OffsetPhotoProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={cx(photo, className)}
    />
  );
}
