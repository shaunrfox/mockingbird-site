import { Link } from "react-router";
import { Box, Button, Heading, Text } from "@okshaun/components";
import { link } from "@styled-system/recipes";
import { css, cx } from "@styled-system/css";
import { Flex, Grid, VStack } from "@styled-system/jsx";
import { SiteWrapper } from "../components/SiteWrapper";
import { Event } from "../components/Event/Event";
import { DateBadge } from "../components/Event/DateBadge";
import { YellowCard } from "../components/YellowCard";
import { MaryOliver } from "../components/MaryOliver";
import { OffsetPhoto } from "../components/OffsetPhoto";
import { ProgramGallery } from "../components/ProgramGallery";
import { TexasBird } from "../components/TexasBird";
import { eventHref, type FeaturedEvent, type HomeProgram, type ListEvent } from "../lib/sanity";
import { eventWhen } from "../lib/event-format";

type HomeProps = {
  featuredEvent?: FeaturedEvent | null;
  upcoming?: ListEvent[];
  programs?: HomeProgram[];
};

const arrowLink = cx(link({ underline: false }), css({ color: "text" }));

// Photos are framed by CSS, never cropped at the source, with the "Yellow
// offset" shadow (yellow.60 at 20%, 12px down and right, no blur).
const offsetShadow = "[12px 12px 0 0 {colors.yellow.60/20}]";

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

const TAGLINE = ["Artists in community", "Engaging the city", "Enriching the culture"];

// One centered line from lg up, sized to fill the page width. Below that, one phrase
// per line and no dots.
const tagline = css({
  width: "full",
  textAlign: { lg: "center" },
  fontFamily: "heading",
  fontWeight: "bold",
  color: "text",
  lineHeight: "[1.2]",
  fontSize: { base: "[clamp(28px, 7.5vw, 44px)]", lg: "[min(3.4vw, 44px)]" },
});
const taglinePhrase = css({ display: { base: "block", lg: "inline" }, whiteSpace: "nowrap" });
const taglineDot = css({ display: { base: "none", lg: "inline" }, color: { base: "yellow.60", _dark: "brand.yellow" }, mx: "[0.25em]" });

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
            {eventWhen(e)}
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

export default function Home({ featuredEvent = null, upcoming = [], programs = [] }: HomeProps) {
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
                Mockingbird Arts is a nonprofit serving artists and the people of Austin
              </Heading>
              <Text as="p" textStyle="body.lg" color="text.subtlest">
                We do this through hospitality, artist formation, and cultural engagement for the common good.
              </Text>
            </VStack>
            <Flex gap="12" flexWrap="wrap">
              <Button as={Link} to="/events" variant="primary" size="xl">
                Find a gathering
              </Button>
              <Button as={Link} to="/donate" variant="hollow" size="xl">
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
              <OffsetPhoto
                src="/assets/programs-together.jpg"
                alt="Artists working together around a long table covered in paint and paper."
                width={1800}
                height={1350}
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
          <VStack alignItems="flex-start" gap={{ base: "48", lg: "64" }} width="full">
            <Text as="p" className={tagline}>
              {TAGLINE.map((phrase, i) => (
                <Box as="span" key={phrase} className={taglinePhrase}>
                  {i > 0 ? (
                    <Box as="span" className={taglineDot} aria-hidden="true">
                      •
                    </Box>
                  ) : null}
                  {phrase}
                </Box>
              ))}
            </Text>
            <Grid
              gridTemplateColumns={{ base: "1fr", md: "minmax(0, 1fr) auto" }}
              columnGap="64"
              rowGap="48"
              alignItems="center"
              width="full"
            >
              <VStack maxWidth="[560px]" alignItems="flex-start" gap="16">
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
              </VStack>
              <VStack alignItems={{ base: "flex-start", md: "center" }} gap="16">
                <TexasBird />
                <Text as="p" textStyle="body.md" fontStyle="italic" color="text.subtlest">
                  Plus, it&rsquo;s the state bird of Texas, y&rsquo;all.
                </Text>
              </VStack>
            </Grid>
          </VStack>
        </SiteWrapper>
      </Box>

      {programs.length > 0 && (
        <SiteWrapper py={{ base: "48", md: "80" }} alignItems="stretch">
          <ProgramGallery programs={programs} />
        </SiteWrapper>
      )}

      <SiteWrapper pb="64">
        <MaryOliver />
      </SiteWrapper>

      <SiteWrapper pb={{ base: "64", md: "96" }}>
        <YellowCard
          heading="Help us make room for artists"
          body="Every gift helps keep our programs affordable and open to all."
          action={{ label: "Give", to: "/donate" }}
        />
      </SiteWrapper>
    </>
  );
}
