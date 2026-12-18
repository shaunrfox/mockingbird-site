import { Link } from "react-router";
import { Box, Button, Divider, Heading, Text } from "@okshaun/components";
import { link } from "@styled-system/recipes";
import { css, cx } from "@styled-system/css";
import { Flex, Grid, VStack } from "@styled-system/jsx";
import { SiteWrapper } from "../components/SiteWrapper";
import { Event } from "../components/Event/Event";
import { DateBadge } from "../components/Event/DateBadge";
import { YellowCard } from "../components/YellowCard";
import { MaryOliver } from "../components/MaryOliver";
import { eventHref, type FeaturedEvent, type HomeProgram, type ListEvent } from "../lib/sanity";
import { shortDate, timeRange } from "../lib/event-format";

type HomeProps = {
  featuredEvent?: FeaturedEvent | null;
  upcoming?: ListEvent[];
  programs?: HomeProgram[];
};

const arrowLink = cx(link({ underline: false }), css({ color: "text" }));
const nameLink = cx(link({ underline: false, bold: true }), css({ color: "text" }));

// Photos are framed by CSS, never cropped at the source, with the "Yellow
// offset" shadow (yellow.60 at 20%, 12px down and right, no blur).
const offsetShadow = "[12px 12px 0 0 {colors.yellow.60/20}]";

const heroPhoto = css({
  display: "block",
  width: "full",
  aspectRatio: "[4 / 3]",
  objectFit: "cover",
  bg: "bg.neutral",
  boxShadow: offsetShadow,
});

// 616 × 470 in Figma, at most 384 wide.
const programPhoto = css({
  display: "block",
  width: "full",
  maxWidth: "[384px]",
  aspectRatio: "[616 / 470]",
  objectFit: "cover",
  boxShadow: offsetShadow,
});

const featuredCard = css({
  width: "full",
  bg: "surface",
  borderWidth: "1",
  borderStyle: "solid",
  borderColor: "border",
  boxShadow: offsetShadow,
});

const featuredPhoto = css({
  display: "block",
  width: "full",
  aspectRatio: "[16 / 9]",
  objectFit: "cover",
});

const eyebrow = css({
  textStyle: "body.md",
  fontFamily: "sans",
  textTransform: "uppercase",
  fontWeight: "bold",
  color: "text.subtlest",
});

// Six dates at md and up, four on a phone. The phone list ends sooner and
// points to the calendar instead.
const PHONE_DATES = 4;

function focalPoint(img?: { hotspot?: { x: number; y: number } }) {
  return img?.hotspot
    ? { objectPosition: `${img.hotspot.x * 100}% ${img.hotspot.y * 100}%` }
    : undefined;
}

/** The hero's right side when an event is featured: its image, then the date. */
function FeaturedEventCard({ event: e }: { event: FeaturedEvent }) {
  const time = timeRange(e.startTime, e.endTime);
  return (
    <Box className={featuredCard}>
      {e.image ? (
        <img
          src={`${e.image.url}?w=1200&auto=format`}
          alt=""
          className={featuredPhoto}
          style={focalPoint(e.image)}
        />
      ) : null}
      <Flex gap="16" alignItems="flex-start" p={{ base: "16", md: "24" }}>
        <DateBadge date={e.date} />
        <VStack alignItems="flex-start" gap="8" minWidth="0">
          <Heading as="h2" level="h4">
            {e.title}
          </Heading>
          <Text textStyle="mono.sm" color="text" lineHeight="tight">
            {time ? `${shortDate(e.date)} · ${time}` : shortDate(e.date)}
          </Text>
          {e.description ? (
            <Text as="p" textStyle="body.sm" color="text.subtlest">
              {e.description}
            </Text>
          ) : null}
          <Text as="p" textStyle="mono.sm">
            <Link to={eventHref(e)} className={arrowLink} aria-label={`View event details: ${e.title}`}>
              View event details →
            </Link>
          </Text>
        </VStack>
      </Flex>
    </Box>
  );
}

/**
 * A featured program: photo on one side, text on the other, alternating. On a
 * phone the photo sits above the text. A program without a photo shows its
 * text alone rather than an empty frame.
 */
function ProgramRow({ program: p, photoFirst }: { program: HomeProgram; photoFirst: boolean }) {
  return (
    <Flex
      direction={{ base: "column", md: photoFirst ? "row" : "row-reverse" }}
      gap={{ base: "32", md: "64" }}
      alignItems={{ base: "flex-start", md: "center" }}
      width="full"
    >
      {p.heroImage ? (
        <Flex flex="1" width="full" justifyContent={{ base: "flex-start", md: photoFirst ? "flex-start" : "flex-end" }}>
          <img
            src={`${p.heroImage.url}?w=800&auto=format`}
            alt=""
            loading="lazy"
            className={programPhoto}
            style={focalPoint(p.heroImage)}
          />
        </Flex>
      ) : null}
      <VStack flex="1" alignItems="flex-start" gap="16" maxWidth="[448px]">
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
        <Button as={Link} to={`/programs/${p.slug}`} variant="primary" size="sm" iconAfter="arrow-right">
          {`Explore ${p.name}`}
        </Button>
      </VStack>
    </Flex>
  );
}

export default function Home({ featuredEvent = null, upcoming = [], programs = [] }: HomeProps) {
  // The first two programs marked "Feature on the home page" get photo rows.
  // Everything else is listed below them: weekly and monthly programs first,
  // then the yearly and cohort ones, as on /programs.
  const rows = programs.filter((p) => p.featureOnHome).slice(0, 2);
  const rest = programs
    .filter((p) => !rows.includes(p))
    .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "ongoing" ? -1 : 1));

  return (
    <>
      <SiteWrapper py={{ base: "48", lg: "64" }}>
        <Flex
          direction={{ base: "column", lg: "row" }}
          gap={{ base: "40", lg: "64" }}
          alignItems={{ base: "stretch", lg: "center" }}
          width="full"
        >
          <VStack flex="1" alignItems="flex-start" gap="24" minWidth="0">
            <VStack alignItems="flex-start" gap="16">
              <Heading as="h1">
                Mockingbird Arts is a community in Austin for artists who want to grow.
              </Heading>
              <Text as="p" textStyle="body.lg" color="text.subtlest">
                We offer artists&rsquo; gatherings, discipline-specific groups (guilds),
                facilitated critique, and other growth opportunities.
              </Text>
            </VStack>
            <Flex gap="12" flexWrap="wrap">
              <Button as={Link} to="/events" variant="primary">
                Find a gathering
              </Button>
              <Button as={Link} to="/donate" variant="hollow">
                Give
              </Button>
            </Flex>
            <Text as="p" textStyle="mono.md">
              <Link to="/first-time" className={arrowLink}>
                First time here? →
              </Link>
            </Text>
          </VStack>
          {/* The 12px shadow hangs outside the box, so the column leaves room for it. */}
          <Box flex="[1.15]" minWidth="0" pe="12" pb="12">
            {featuredEvent ? (
              <FeaturedEventCard event={featuredEvent} />
            ) : (
              <img
                src="/assets/programs-together.jpg"
                alt="Artists working together around a long table covered in paint and paper."
                className={heroPhoto}
              />
            )}
          </Box>
        </Flex>
      </SiteWrapper>

      <SiteWrapper pb={{ base: "48", lg: "64" }} alignItems="stretch">
        <VStack alignItems="flex-start" gap="24" width="full">
          <Heading as="h2" textStyle="mono.lg" textTransform="uppercase" color="text.subtle">
            Coming up
          </Heading>
          {upcoming.length > 0 ? (
            <Grid
              gridTemplateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }}
              columnGap="32"
              rowGap="24"
              width="full"
            >
              {upcoming.map((e, i) => (
                <Box key={e._id} display={i < PHONE_DATES ? "block" : { base: "none", md: "block" }}>
                  <Event event={e} layout="mini" />
                </Box>
              ))}
            </Grid>
          ) : (
            <Text as="p" textStyle="body.lg" color="text.subtlest">
              No dates on the calendar right now.
            </Text>
          )}
          <Text as="p" textStyle="mono.md">
            <Link to="/events" className={arrowLink}>
              The whole calendar →
            </Link>
          </Text>
        </VStack>
      </SiteWrapper>

      <Box
        bg="surface.sunken"
        borderInlineWidth="0"
        borderBlockWidth="4"
        borderStyle="solid"
        borderColor="yellow.60"
      >
        <SiteWrapper py={{ base: "48", md: "80" }}>
          <VStack maxWidth="lg" alignItems="flex-start" gap="16">
            <Heading as="h2" className={eyebrow}>
              Why a mockingbird?
            </Heading>
            <Text as="p" textStyle="heading.sm">
              A mockingbird learns by listening to the world around it. Then it practices each
              phrase and makes a song of its own. That&rsquo;s what we help artists do.
            </Text>
            <Text as="p" textStyle="mono.md">
              <Link to="/about#our-story" className={arrowLink}>
                Read our story →
              </Link>
            </Text>
            <Text as="p" textStyle="mono.md" textTransform="uppercase" color="text.subtlest" pt="16">
              <Box as="span" whiteSpace="nowrap">
                Artists in community
              </Box>{" "}
              •{" "}
              <Box as="span" whiteSpace="nowrap">
                Engaging the city
              </Box>{" "}
              •{" "}
              <Box as="span" whiteSpace="nowrap">
                Enriching the culture
              </Box>
            </Text>
          </VStack>
        </SiteWrapper>
      </Box>

      {programs.length > 0 && (
        <SiteWrapper py={{ base: "48", md: "80" }} gap={{ base: "56", md: "80" }}>
          {rows.length > 0 && rows.some((p) => p.heroImage) && (
            <VStack maxWidth="4xl" width="full" alignItems="stretch" gap={{ base: "56", md: "64" }}>
              {rows.map((p, i) => (
                <ProgramRow key={p._id} program={p} photoFirst={i % 2 === 0} />
              ))}
            </VStack>
          )}
          {/* With no photos, alternating sides would leave half of each row
              empty. The two programs sit side by side instead. */}
          {rows.length > 0 && !rows.some((p) => p.heroImage) && (
            <Grid
              maxWidth="[960px]"
              width="full"
              gridTemplateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }}
              columnGap="64"
              rowGap="56"
            >
              {rows.map((p) => (
                <ProgramRow key={p._id} program={p} photoFirst />
              ))}
            </Grid>
          )}
          {rest.length > 0 && (
            <VStack maxWidth="[960px]" width="full" alignItems="stretch" gap="24">
              <Heading as="h2" textStyle="mono.lg" textTransform="uppercase" color="text.subtle">
                {rows.length > 0 ? "More programs" : "Programs"}
              </Heading>
              <Grid
                gridTemplateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }}
                columnGap="64"
                rowGap={{ base: "24", md: "32" }}
              >
                {rest.map((p) => (
                  <VStack key={p._id} alignItems="flex-start" gap="4">
                    <Heading as="h3" level="h4">
                      <Link to={`/programs/${p.slug}`} className={nameLink}>
                        {p.name}
                      </Link>
                    </Heading>
                    <Text as="p" textStyle="body.lg" color="text.subtlest">
                      {p.shortDescription}
                    </Text>
                  </VStack>
                ))}
              </Grid>
              <Divider direction="horizontal" />
              <Text as="p" textStyle="mono.md">
                <Link to="/programs" className={arrowLink}>
                  Everything we run →
                </Link>
              </Text>
            </VStack>
          )}
        </SiteWrapper>
      )}

      <SiteWrapper pb="64">
        <MaryOliver />
      </SiteWrapper>

      <SiteWrapper pb={{ base: "64", md: "96" }}>
        <YellowCard
          heading="Help us make room for artists"
          body="Every gift helps keep our programs free and open to all."
          action={{ label: "Give", to: "/donate" }}
        />
      </SiteWrapper>
    </>
  );
}
