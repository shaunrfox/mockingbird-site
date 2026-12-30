import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button, Heading, IconButton, Text } from '@okshaun/components';
import { css, cx } from '@styled-system/css';
import { Flex, VStack } from '@styled-system/jsx';
import type { HomeProgram } from '../lib/sanity';

// The arrows sit in the page margins, level with the middle of the programs.
// A phone has no margin to hold them, so there they go under the program, at
// the left and right edges.
const frame = css({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gridTemplateAreas: '"track track" "previous next"',
  rowGap: '24',
  sm: { display: 'block' },
});
const arrow = css({
  sm: { position: 'absolute', top: '[50%]', transform: '[translateY(-50%)]' },
});
const previous = css({ gridArea: 'previous', left: { sm: '-40', xl: '-64' } });
const next = css({ gridArea: 'next', justifySelf: 'end', right: { sm: '-40', xl: '-64' } });

// A row that scrolls sideways and snaps to a card. It is a plain scroller, so
// touch, a trackpad, and the keyboard all move it without the arrows.
const track = css({
  gridArea: 'track',
  display: 'flex',
  gap: '64',
  overflowX: 'auto',
  scrollSnapType: 'x',
  scrollSnapStrictness: 'mandatory',
  scrollbarWidth: '[none]',
  listStyle: 'none',
  // Room for the buttons' focus rings, which the scroller would cut off.
  p: '4',
  m: '-4',
  scrollPaddingInline: '4',
  '&::-webkit-scrollbar': { display: 'none' },
});

// Two programs at a time, and one on a phone.
const item = css({
  flexShrink: '0',
  width: { base: 'full', md: '[calc((100% - 64px) / 2)]' },
  scrollSnapAlign: 'start',
});

// 616 x 470 in Figma, at most 384 wide, with the "Yellow offset" shadow.
const photo = css({
  display: 'block',
  width: 'full',
  maxWidth: '[384px]',
  aspectRatio: '[616 / 470]',
  objectFit: 'cover',
  boxShadow: '[12px 12px 0 0 {colors.yellow.60/20}]',
});

/** Every program, in one row with arrows. A program with no photo shows its text alone. */
export function ProgramGallery({ programs }: { programs: HomeProgram[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  // Featured programs come first, then those that meet through the year.
  const rank = (p: HomeProgram) => (p.featureOnHome ? 0 : 2) + (p.kind === 'ongoing' ? 0 : 1);
  const sorted = [...programs].sort((a, b) => rank(a) - rank(b));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({
        start: el.scrollLeft <= 1,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
      });
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, []);

  /** Moves by the cards in full view, and at least one. */
  const move = (direction: 1 | -1) => {
    const el = ref.current;
    const first = el?.firstElementChild;
    if (!el || !first) return;
    const gap = parseFloat(getComputedStyle(el).columnGap);
    const step = first.getBoundingClientRect().width + gap;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * step * Math.max(1, Math.floor((el.clientWidth + gap) / step)),
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  return (
    <VStack as="section" aria-labelledby="our-programs" alignItems="stretch" gap="40" maxWidth="[960px]" width="full">
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ base: 'flex-start', sm: 'flex-end' }}
        gap="24"
      >
        <VStack alignItems="flex-start" gap="8" maxWidth="2xl">
          <Heading as="h2" id="our-programs">
            Our programs
          </Heading>
          <Text as="p" textStyle="body.lg" color="text.subtlest">
            Ways for artists to meet, make work, and grow together. Some meet through the year.
            Others happen once a year, or by cohort.
          </Text>
        </VStack>
        <Button as={Link} to="/programs" variant="primary" flexShrink="0">
          View all programs
        </Button>
      </Flex>

      <div className={frame}>
        <div className={cx(arrow, previous)}>
          <IconButton
            iconName="arrow-left"
            altText="Previous programs"
            variant="hollow"
            disabled={edge.start}
            onClick={() => move(-1)}
          />
        </div>
        <ul ref={ref} className={track} aria-label="Programs">
          {sorted.map((p) => (
            <li key={p._id} className={item}>
              <VStack alignItems="flex-start" gap="32" height="full">
                {p.heroImage ? (
                  <img
                    src={`${p.heroImage.url}?w=800&auto=format`}
                    alt=""
                    loading="lazy"
                    className={photo}
                    style={
                      p.heroImage.hotspot
                        ? { objectPosition: `${p.heroImage.hotspot.x * 100}% ${p.heroImage.hotspot.y * 100}%` }
                        : undefined
                    }
                  />
                ) : null}
                <VStack alignItems="flex-start" gap="16" maxWidth="[448px]" flex="1" borderTop="default" pt="12">
                  {/* The name and who leads it read as one unit, so they sit closer than the rest. */}
                  <VStack alignItems="flex-start" gap="4">
                    <Heading as="h3" level="h4">
                      {p.name}
                    </Heading>
                    {p.ledBy ? (
                      <Text textStyle="body.md" color="text.subtle">
                        with {p.ledBy}
                      </Text>
                    ) : null}
                  </VStack>
                  <Text as="p" textStyle="body.lg" color="text.subtlest">
                    {p.shortDescription}
                  </Text>
                  <Button
                    as={Link}
                    to={`/programs/${p.slug}`}
                    variant="hollow"
                    iconAfter="arrow-right"
                  >
                    {`Explore ${p.name}`}
                  </Button>
                </VStack>
              </VStack>
            </li>
          ))}
        </ul>
        <div className={cx(arrow, next)}>
          <IconButton
            iconName="arrow-right"
            altText="More programs"
            variant="hollow"
            disabled={edge.end}
            onClick={() => move(1)}
          />
        </div>
      </div>
    </VStack>
  );
}
