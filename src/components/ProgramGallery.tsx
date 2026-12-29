import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Box, Button, Heading, IconButton, Text } from '@okshaun/components';
import { css } from '@styled-system/css';
import { Flex, VStack } from '@styled-system/jsx';
import type { HomeProgram } from '../lib/sanity';

// A row that scrolls sideways and snaps to a card. It is a plain scroller, so
// touch, a trackpad, and the keyboard all move it without the arrows.
const track = css({
  display: 'flex',
  gap: '24',
  width: 'full',
  overflowX: 'auto',
  scrollSnapType: 'x',
  scrollSnapStrictness: 'mandatory',
  scrollbarWidth: '[none]',
  listStyle: 'none',
  p: '0',
  m: '0',
  '&::-webkit-scrollbar': { display: 'none' },
});

// The widths leave part of the next card in view, which says there is more.
const item = css({
  flexShrink: '0',
  width: { base: '[82%]', sm: '[46%]', lg: '[30%]' },
  scrollSnapAlign: 'start',
});

const card = css({
  display: 'flex',
  flexDirection: 'column',
  height: 'full',
  bg: 'surface',
  borderWidth: '1',
  borderStyle: 'solid',
  borderColor: 'border',
});

const photo = css({
  display: 'block',
  width: 'full',
  aspectRatio: '[616 / 470]',
  objectFit: 'cover',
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
    const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap);
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * step * Math.max(1, Math.floor(el.clientWidth / step)),
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  return (
    <VStack as="section" aria-labelledby="our-programs" alignItems="stretch" gap="32" width="full">
      <Flex justifyContent="space-between" alignItems="flex-end" gap="24">
        <VStack alignItems="flex-start" gap="8" maxWidth="2xl">
          <Heading as="h2" id="our-programs">
            Our programs
          </Heading>
          <Text as="p" textStyle="body.lg" color="text.subtlest">
            Ways for artists to meet, make work, and grow together. Some meet through the year.
            Others happen once a year, or by cohort.
          </Text>
        </VStack>
        <Flex gap="8" flexShrink="0" display={{ base: 'none', sm: 'flex' }}>
          <IconButton
            iconName="arrow-left"
            altText="Previous programs"
            variant="hollow"
            disabled={edge.start}
            onClick={() => move(-1)}
          />
          <IconButton
            iconName="arrow-right"
            altText="More programs"
            variant="hollow"
            disabled={edge.end}
            onClick={() => move(1)}
          />
        </Flex>
      </Flex>

      <ul ref={ref} className={track} aria-label="Programs">
        {sorted.map((p) => (
          <li key={p._id} className={item}>
            <Box className={card}>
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
              <VStack alignItems="flex-start" gap="16" p="24" flex="1">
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
                <Text as="p" textStyle="body.md" color="text.subtlest" flex="1">
                  {p.shortDescription}
                </Text>
                <Button
                  as={Link}
                  to={`/programs/${p.slug}`}
                  variant="hollow"
                  size="sm"
                  iconAfter="arrow-right"
                  aria-label={`Explore ${p.name}`}
                >
                  Explore
                </Button>
              </VStack>
            </Box>
          </li>
        ))}
      </ul>

      <Flex>
        <Button as={Link} to="/programs" variant="primary">
          View all programs
        </Button>
      </Flex>
    </VStack>
  );
}
