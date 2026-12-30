import { Link } from "react-router";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import {
  Box,
  Button,
  Text,
  Heading,
  Divider,
} from "@okshaun/components";
import { link } from "@styled-system/recipes";
import { Grid, Flex, VStack } from "@styled-system/jsx";
import { SiteWrapper } from "../components/SiteWrapper";
import { MaryOliver } from "../components/MaryOliver";
import { css, cx } from "@styled-system/css";
import type { BoardOffice, Person } from "../lib/sanity";

const imageWrapper = css({
  position: "relative",
  // Keeps the photo and its yellow overlay under the sticky header.
  isolation: "isolate",
  maxWidth: "xs",
  aspectRatio: "square",
  order: { base: "2", md: "unset" },
});

// The photo is resized, never cropped. CSS frames it in the square, centered
// on the focal point set in the studio.
const image = css({
  width: "full",
  height: "full",
  objectFit: "cover",
  filter: "[grayscale(100%)]",
  position: "relative",
  zIndex: "-1",
});

const imageOverlay = css({
  display: "block",
  position: "absolute",
  top: "16",
  left: "16",
  bg: { base: "yellow.60/20", _dark: "yellow.60/10" },
  width: "full",
  height: "full",
  zIndex: "10",
  mixBlendMode: { base: "multiply", _dark: "plus-lighter" },
});

const eyebrow = css({
  textStyle: "mono.md",
  textTransform: "uppercase",
  letterSpacing: "widest",
});

// Staff bios use the large body size, so they get their own block styles
// rather than the site-wide RichText.
const bioBlocks: PortableTextComponents = {
  block: {
    normal: ({ children }) => <Text textStyle="body.lg">{children}</Text>,
  },
};

const OFFICER_LABELS: Partial<Record<BoardOffice, string>> = {
  chair: "Board Chair",
  viceChair: "Vice Chair",
  secretary: "Secretary",
  treasurer: "Treasurer",
};
const OFFICER_ORDER: BoardOffice[] = ["chair", "viceChair", "secretary", "treasurer"];

function StaffMember({ person: p, imageFirst }: { person: Person; imageFirst: boolean }) {
  const text = (
    <Flex flexDir="column" gap="8">
      <Heading className={eyebrow}>{p.staffTitle}</Heading>
      <Text as="span" textStyle="heading.sm">
        {p.name}
      </Text>
      {p.bio ? <PortableText value={p.bio as never} components={bioBlocks} /> : null}
    </Flex>
  );
  const photo = p.photo ? (
    <Box className={imageWrapper}>
      <Box
        as="img"
        src={`${p.photo.url}?w=640&auto=format`}
        alt={`Headshot of ${p.name}`}
        className={image}
        style={
          p.photo.hotspot
            ? { objectPosition: `${p.photo.hotspot.x * 100}% ${p.photo.hotspot.y * 100}%` }
            : undefined
        }
      />
      <Box className={imageOverlay} />
    </Box>
  ) : null;

  return (
    <Grid
      gridTemplateColumns={{ base: "1fr", md: imageFirst ? "auto 1fr" : "1fr auto" }}
      gap="48"
      alignItems="center"
      justifyItems="center"
      mb="48"
    >
      {imageFirst ? (
        <>
          {photo}
          {text}
        </>
      ) : (
        <>
          {text}
          {photo}
        </>
      )}
    </Grid>
  );
}

const boardList = css({ listStyle: "none", m: "0", p: "0" });

const boardRow = css({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: "16",
  py: "12",
  borderWidth: "0",
  borderBottomWidth: "1",
  borderStyle: "solid",
  borderColor: "border",
});

const arrowLink = cx(link({ underline: false }), css({ color: "text" }));

// The small bold label over the vision and the mission.
const bandLabel = css({
  textStyle: "body.md",
  fontFamily: "sans",
  textTransform: "uppercase",
  fontWeight: "bold",
  color: "text.subtlest",
});

const visionText = css({
  fontFamily: "heading",
  fontWeight: "bold",
  color: "text",
  lineHeight: "[1.25]",
  fontSize: { base: "[28px]", md: "[36px]" },
});

const MISSION = [
  "To cultivate both the character and craft of the artists of Austin, so they may become who they were meant to be.",
  "To create opportunities for purposeful engagement with the arts in Austin, in order to deepen our experience of truth, goodness, and beauty.",
  "To contribute to the flourishing of our city and its culture, for the common good.",
];

const missionPoint = css({
  borderWidth: "0",
  borderTopWidth: "2",
  borderStyle: "solid",
  borderColor: { base: "yellow.60/30", _dark: "brand.yellow/30" },
  pt: "16",
});

// Every section of the page sits in one 896px column.
const column = { maxWidth: "4xl", width: "full", alignItems: "stretch" } as const;

/** A yellow rule between sections, full width, as on Home's band. */
function Rule() {
  return <Divider weight="thick" color="yellow.60" />;
}

/** A heading on the left and its text on the right, from md up. */
function StoryRow({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <Grid gridTemplateColumns={{ base: "1fr", md: "1fr 2fr" }} gap={{ base: "12", md: "32" }}>
      <Heading as="h3" level="h4">
        {heading}
      </Heading>
      <VStack alignItems="flex-start" gap="16">
        {children}
      </VStack>
    </Grid>
  );
}

function StoryText({ children }: { children: React.ReactNode }) {
  return (
    <Text as="p" textStyle="body.lg" color="text.subtlest">
      {children}
    </Text>
  );
}

function ApproachItem({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <VStack alignItems="flex-start" gap="8">
      <Heading as="h3" level="h4">
        {heading}
      </Heading>
      {children}
    </VStack>
  );
}

/**
 * The About page, top to bottom: vision and mission, our story, the team,
 * the board, and our approach. Staff and board come from person documents in
 * Sanity, in the studio's sort order. The rest is fixed copy.
 *
 * Katie and Shaun are directors as well as staff. The board section lists
 * only the board members who are not already shown above as staff, as the
 * page did before it moved to Sanity.
 */
export default function About({ people }: { people: Person[] }) {
  const staff = people.filter((p) => p.staffTitle);
  const officers = OFFICER_ORDER.flatMap((office) =>
    people.filter((p) => p.boardOffice === office),
  );
  const members = people.filter((p) => p.boardOffice === "director" && !p.staffTitle);
  const board = [...officers, ...members];

  return (
    <VStack gap="0" alignItems="stretch">
      <SiteWrapper py={{ base: "48", md: "64" }}>
        <VStack {...column} gap="12">
          <Heading as="h1">About Mockingbird Arts</Heading>
          <Text as="p" textStyle="body.lg" color="text.subtlest" maxWidth="2xl">
            We're a nonprofit serving artists and the people of Austin, through hospitality, artist
            formation, and cultural engagement for the common good.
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
          <VStack {...column} gap={{ base: "48", md: "64" }}>
            <VStack alignItems="flex-start" gap="16">
              <Heading as="h2" className={bandLabel}>
                Our vision
              </Heading>
              <Text as="p" className={visionText}>
                The vision of Mockingbird Arts is to guide artists into community, to engage the
                city, and enrich the culture.
              </Text>
            </VStack>
            <VStack alignItems="stretch" gap="16">
              <Heading as="h2" className={bandLabel}>
                Our mission
              </Heading>
              <Grid
                gridTemplateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }}
                gap="32"
              >
                {MISSION.map((point) => (
                  <Box key={point} className={missionPoint}>
                    <Text as="p" textStyle="body.lg" color="text">
                      {point}
                    </Text>
                  </Box>
                ))}
              </Grid>
            </VStack>
          </VStack>
        </SiteWrapper>
      </Box>

      <SiteWrapper py={{ base: "48", md: "80" }}>
        <VStack {...column} gap="48">
          <Heading as="h2" level="h3" id="our-story">
            Our story
          </Heading>

          <StoryRow heading="Where we come from">
            <StoryText>
              In 2014, Faith+Arts began as an arts ministry at Christ Church in Austin, led by
              Katie Fox. For more than a decade, artists gathered there to make work, share it,
              and encourage each other. Over the years it grew into critique groups, workshops,
              retreats, and shows.
            </StoryText>
            <StoryText>
              In 2026, we founded Mockingbird Arts as an independent nonprofit, so that artists
              across the whole city could be part of this work. We built it on what those years
              taught us.
            </StoryText>
          </StoryRow>

          <StoryRow heading="What we believe">
            <StoryText>
              Mockingbird Arts has Christian roots. Our work is shaped by a Christian
              understanding of human flourishing, and by the pursuit of truth, goodness, and
              beauty. It guides how we see art and how we treat each other. We believe good work,
              honest critique, and a real welcome belong together. You don&rsquo;t need to share
              our faith to belong here. Artists of every background have a seat at our table.
            </StoryText>
          </StoryRow>

          <StoryRow heading="What we do">
            <StoryText>
              We help artists grow in character and craft. We meet to make work side by side,
              share what&rsquo;s in progress, and give each other honest critique. We hold
              workshops, retreats, and shows in spaces all over Austin. We&rsquo;re artists in
              community, engaging the city, and enriching the culture.
            </StoryText>
            <Flex gap="12" flexWrap="wrap">
              <Button as={Link} to="/first-time" variant="primary" size="sm">
                First time here?
              </Button>
              <Button as={Link} to="/programs" variant="hollow" size="sm">
                See our programs
              </Button>
            </Flex>
          </StoryRow>

          <VStack alignItems="stretch" gap="32" py="32">
            <Text as="p" textStyle="body.lg" fontSize="24" color="text">
              A mockingbird learns by listening to the world around it. Then it practices each
              phrase and makes a song of its own. We took its name because that is what we hope
              for the artists of Austin. We want them to pay close attention, grow in their
              craft, and share their unique work with the world.
            </Text>
            <Grid gridTemplateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap={{ base: "16", md: "24" }}>
              {["Artists in community", "Engaging the city", "Enriching the culture"].map((t) => (
                <Box key={t} borderWidth="0" borderTopWidth="2" borderStyle="solid" borderColor="yellow.60" pt="8">
                  <Text textStyle="body.lg" fontFamily="sans" fontWeight="bold" color="text">
                    {t}
                  </Text>
                </Box>
              ))}
            </Grid>
          </VStack>
          <MaryOliver />
        </VStack>
      </SiteWrapper>

      <Rule />
      <SiteWrapper py={{ base: "48", md: "80" }}>
        <VStack {...column} gap="48">
          <Heading as="h2" level="h3">
            Our team
          </Heading>
          {staff.map((p, i) => (
            // Photos alternate sides: right, left, right.
            <StaffMember key={p._id} person={p} imageFirst={i % 2 === 1} />
          ))}
        </VStack>
      </SiteWrapper>

      <Rule />
      <SiteWrapper py={{ base: "48", md: "80" }}>
        <Grid
          maxWidth="4xl"
          width="full"
          gridTemplateColumns={{ base: "1fr", md: "1fr 2fr" }}
          gap={{ base: "16", md: "32" }}
        >
          <Heading as="h2" level="h3">
            Board of Directors
          </Heading>
          <Box as="ul" className={boardList}>
            {board.map((p) => (
              <Box as="li" key={p._id} className={boardRow}>
                <Text as="span" textStyle="heading.xs">
                  {p.name}
                </Text>
                <Text as="span" textStyle="mono.sm" color="text.subtlest" flexShrink="0">
                  {OFFICER_LABELS[p.boardOffice!] ?? "Member"}
                </Text>
              </Box>
            ))}
          </Box>
        </Grid>
      </SiteWrapper>

      <Rule />
      <SiteWrapper py={{ base: "48", md: "80" }}>
        <VStack {...column} gap="32">
          <Heading as="h2" level="h3">
            Our approach
          </Heading>
          <Grid gridTemplateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }} columnGap="64" rowGap="32">
            <VStack alignItems="stretch" gap="32">
              <ApproachItem heading="People">
                <StoryText>
                  Austin-area artists of all disciplines are welcome to be part of our community.
                  Our gatherings provide safe space for growth, collaboration, and respectful
                  cultural dialogue.
                </StoryText>
              </ApproachItem>
              <ApproachItem heading="Place">
                <StoryText>
                  We gather in homes, studios, and other spaces around the city. We&rsquo;re also working
                  toward a home of our own, where artists can meet and make work.
                </StoryText>
              </ApproachItem>
            </VStack>
            <VStack alignItems="stretch" gap="32">
              <ApproachItem heading="Partnerships">
                <StoryText>
                  We work with organizations, businesses, churches, and individuals to host events and
                  support the Mockingbird Arts community in Austin. Partners can host events with us, fund
                  our work, or lend us space.
                </StoryText>
                <VStack alignItems="flex-start" gap="4">
                  <Text as="p" textStyle="mono.md">
                    <Link to="/partner" className={arrowLink}>
                      Partner with us →
                    </Link>
                  </Text>
                  <Text as="p" textStyle="mono.md">
                    <Link to="/for-churches" className={arrowLink}>
                      For churches →
                    </Link>
                  </Text>
                </VStack>
              </ApproachItem>
              <ApproachItem heading="Funding">
                <StoryText>
                  Gifts from individuals and organizations pay for our work, and we&rsquo;re seeking grants
                  to help it grow. Mockingbird Arts is applying for 501(c)(3) status with the IRS.
                </StoryText>
              </ApproachItem>
            </VStack>
          </Grid>
        </VStack>
      </SiteWrapper>
    </VStack>
  );
}
