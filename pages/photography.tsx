import Head from "next/head";
import Link from "next/link";
import { type ReactElement, useEffect, useMemo } from "react";
import styled, { createGlobalStyle, keyframes } from "styled-components";

type CategoryId =
  | "ai"
  | "macro"
  | "portraits"
  | "product"
  | "scenics"
  | "sports";

type Photo = {
  alt: string;
  category: CategoryId;
  filename: string;
  height: number;
  title: string;
  width: number;
};

type Category = {
  description: string;
  id: CategoryId;
  label: string;
};

const categories: Category[] = [
  {
    description: "Landscapes, city views, gardens, and wider environmental frames.",
    id: "scenics",
    label: "Scenics",
  },
  {
    description: "People, performance, expression, and human-centered frames.",
    id: "portraits",
    label: "Portraits",
  },
  {
    description: "Photos I took and then enhanced with AI-assisted editing.",
    id: "ai",
    label: "AI Shots",
  },
  {
    description: "Motion, vehicles, street machines, and action-adjacent subjects.",
    id: "sports",
    label: "Sports/Cars",
  },
  {
    description: "Close-up color, flowers, texture, and small subjects.",
    id: "macro",
    label: "Macro Shots",
  },
  {
    description: "Commercial-looking signage, storefronts, objects, and display work.",
    id: "product",
    label: "Product Shots",
  },
];

const photos: Photo[] = [
  {
    alt: "Orange sunset over a quiet shoreline",
    category: "scenics",
    filename: "DSC01059.jpg",
    height: 1365,
    title: "Bay Sunset",
    width: 2048,
  },
  {
    alt: "Hillside city view at golden hour",
    category: "scenics",
    filename: "L1008345-2.jpg",
    height: 2048,
    title: "Hillside Light",
    width: 1365,
  },
  {
    alt: "People crossing a bright city street in daylight",
    category: "scenics",
    filename: "DSC00060.jpg",
    height: 1365,
    title: "City Crossing",
    width: 2048,
  },
  {
    alt: "Small garden bridge surrounded by green foliage",
    category: "scenics",
    filename: "DSCF0995-2.jpg",
    height: 2048,
    title: "Garden Bridge",
    width: 1365,
  },
  {
    alt: "Traditional palace performer framed beside a colorful drum",
    category: "portraits",
    filename: "DSC01337.jpg",
    height: 1365,
    title: "Palace Drum",
    width: 2048,
  },
  {
    alt: "Ceremonial guard standing in a palace courtyard",
    category: "portraits",
    filename: "DSC01494.jpg",
    height: 2048,
    title: "Ceremonial Guard",
    width: 1365,
  },
  {
    alt: "Two ceremonial guards carrying flags in a palace courtyard",
    category: "portraits",
    filename: "DSC01502.jpg",
    height: 2048,
    title: "Flags",
    width: 1365,
  },
  {
    alt: "Lion dance performer beside firecracker smoke",
    category: "portraits",
    filename: "L1006725-2.jpg",
    height: 1360,
    title: "Lion Dance",
    width: 2048,
  },
  {
    alt: "Miniature street scene lit in warm yellow light",
    category: "ai",
    filename: "DSC00232.jpg",
    height: 1365,
    title: "Miniature Memory",
    width: 2048,
  },
  {
    alt: "Neon-lit Korean street corner at night",
    category: "ai",
    filename: "DSC02083.jpg",
    height: 1365,
    title: "Neon Corner",
    width: 2048,
  },
  {
    alt: "Wide neon Korean restaurant corner at night",
    category: "product",
    filename: "DSC02083-2.jpg",
    height: 1365,
    title: "Restaurant Front",
    width: 2048,
  },
  {
    alt: "Blue neon city street with vertical signs",
    category: "product",
    filename: "best photo.jpg",
    height: 2048,
    title: "Night Signage",
    width: 1461,
  },
  {
    alt: "Vertical night street with neon signs and cars",
    category: "sports",
    filename: "DSC00568.jpg",
    height: 2048,
    title: "Night Drive",
    width: 1365,
  },
  {
    alt: "Dark neon street scene with people near parked scooters",
    category: "sports",
    filename: "DSC00611-2.jpg",
    height: 2048,
    title: "Street Machine",
    width: 1365,
  },
  {
    alt: "Pink tulips photographed from below in bright daylight",
    category: "macro",
    filename: "DSC02130.jpg",
    height: 1365,
    title: "Tulips",
    width: 2048,
  },
  {
    alt: "Bird of paradise flower in warm backlight",
    category: "macro",
    filename: "L1009385.jpg",
    height: 1365,
    title: "Bird of Paradise",
    width: 2048,
  },
  {
    alt: "Soft close-up of pale pink sakura blossoms",
    category: "macro",
    filename: "sakura close up.jpg",
    height: 1362,
    title: "Sakura Close Up",
    width: 2048,
  },
];

const featuredPhotos = [
  "DSC01059.jpg",
  "DSC01337.jpg",
  "DSC02083.jpg",
  "DSC00611-2.jpg",
  "sakura close up.jpg",
];

const getPhotoSource = (filename: string): string =>
  `/photography/gallery/${encodeURIComponent(filename)}`;

const PhotographyRouteReset = createGlobalStyle`
  html[data-photography='true'],
  body[data-photography='true'] {
    background: #0f1114;
    height: auto;
    min-height: 100%;
    overflow: hidden auto;
    position: static;
    scroll-behavior: smooth;
  }

  body[data-photography='true'],
  body[data-photography='true'] * {
    cursor: auto;
    user-select: text;
  }

  body[data-photography='true'] button,
  body[data-photography='true'] a,
  body[data-photography='true'] summary,
  body[data-photography='true'] [role='button'] {
    cursor: pointer;
  }
`;

const fade = keyframes`
  0% {
    opacity: 0;
  }

  8% {
    opacity: 1;
  }

  20% {
    opacity: 1;
  }

  28% {
    opacity: 0;
  }

  100% {
    opacity: 0;
  }
`;

const Page = styled.main`
  --background: #0f1114;
  --border: rgb(255 255 255 / 12%);
  --foreground: #f5f5f2;
  --muted: rgb(245 245 242 / 68%);
  --panel: #171a1f;

  background: var(--background);
  color: var(--foreground);
  font-family: -apple-system, BlinkMacSystemFont, "San Francisco", Ubuntu,
    "Google Sans", Roboto, Noto, "Segoe UI", Arial, sans-serif;
  min-height: 100vh;
`;

const Nav = styled.nav`
  align-items: center;
  backdrop-filter: blur(16px);
  background: rgb(15 17 20 / 82%);
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 20px;
  justify-content: space-between;
  left: 0;
  padding: 16px 24px;
  position: sticky;
  right: 0;
  top: 0;
  z-index: 20;

  a {
    color: var(--foreground);
    text-decoration: none;
  }
`;

const Brand = styled.a`
  font-size: 18px;
  font-weight: 760;
`;

const NavLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  justify-content: flex-end;

  a {
    color: var(--muted);
    font-size: 14px;
  }

  a:hover {
    color: var(--foreground);
  }
`;

const Section = styled.section`
  padding: 86px 24px;

  @media (width <= 760px) {
    padding: 64px 16px;
  }
`;

const HomeSection = styled(Section)`
  display: grid;
  gap: 32px;
  grid-template-columns: minmax(280px, 0.7fr) minmax(0, 1.3fr);
  min-height: calc(100vh - 62px);
  padding-top: 54px;

  @media (width <= 920px) {
    grid-template-columns: 1fr;
  }
`;

const Intro = styled.div`
  align-self: center;
  max-width: 620px;

  span {
    color: var(--muted);
    display: block;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 16px;
    text-transform: uppercase;
  }

  h1 {
    font-size: clamp(48px, 8vw, 104px);
    font-weight: 760;
    line-height: 0.9;
    margin: 0 0 22px;
  }

  p {
    color: var(--muted);
    font-size: clamp(18px, 2vw, 24px);
    line-height: 1.35;
    margin: 0 0 28px;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const ButtonLink = styled.a`
  align-items: center;
  background: var(--foreground);
  border-radius: 999px;
  color: var(--background);
  display: inline-flex;
  font-weight: 720;
  min-height: 44px;
  padding: 0 18px;
  text-decoration: none;
`;

const GhostLink = styled.a`
  align-items: center;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: var(--foreground);
  display: inline-flex;
  min-height: 44px;
  padding: 0 18px;
  text-decoration: none;
`;

const Slideshow = styled.div`
  align-self: center;
  aspect-ratio: 16 / 10;
  background: var(--panel);
  border: 1px solid var(--border);
  min-height: 420px;
  overflow: hidden;
  position: relative;

  @media (width <= 760px) {
    min-height: 300px;
  }
`;

const Slide = styled.figure<{ $index: number }>`
  animation: ${fade} 25s infinite;
  animation-delay: ${({ $index }) => `${$index * 5}s`};
  inset: 0;
  margin: 0;
  opacity: 0%;
  position: absolute;

  img {
    display: block;
    height: 100%;
    object-fit: cover;
    width: 100%;
  }

  figcaption {
    background: linear-gradient(transparent, rgb(0 0 0 / 72%));
    bottom: 0;
    color: var(--foreground);
    font-size: 14px;
    font-weight: 700;
    left: 0;
    padding: 72px 18px 18px;
    position: absolute;
    right: 0;
  }
`;

const SectionHeader = styled.div`
  margin: 0 auto 34px;
  max-width: 900px;
  text-align: center;

  h2 {
    font-size: clamp(34px, 5vw, 56px);
    line-height: 1;
    margin: 0 0 14px;
  }

  p {
    color: var(--muted);
    font-size: 18px;
    line-height: 1.5;
    margin: 0;
  }
`;

const GalleryList = styled.div`
  display: grid;
  gap: 16px;
  margin: 0 auto;
  max-width: 1320px;
`;

const CategoryPanel = styled.details`
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden;

  summary {
    align-items: center;
    display: flex;
    gap: 16px;
    justify-content: space-between;
    list-style: none;
    padding: 18px 20px;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary::after {
    color: var(--muted);
    content: "+";
    font-size: 26px;
    line-height: 1;
  }

  &[open] summary::after {
    content: "-";
  }
`;

const CategoryTitle = styled.div`
  strong {
    display: block;
    font-size: 22px;
  }

  span {
    color: var(--muted);
    display: block;
    font-size: 14px;
    margin-top: 5px;
  }
`;

const PhotoGrid = styled.div`
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  padding: 0 8px 8px;
`;

const PhotoCard = styled.figure`
  aspect-ratio: 4 / 3;
  background: #050607;
  margin: 0;
  overflow: hidden;
  position: relative;

  img {
    display: block;
    height: 100%;
    object-fit: cover;
    transition: opacity 150ms ease, transform 150ms ease;
    width: 100%;
  }

  figcaption {
    background: linear-gradient(transparent, rgb(0 0 0 / 74%));
    bottom: 0;
    font-size: 13px;
    font-weight: 700;
    left: 0;
    padding: 52px 12px 12px;
    position: absolute;
    right: 0;
  }

  &:hover img {
    opacity: 88%;
    transform: scale(1.015);
  }
`;

const AboutGrid = styled.div`
  align-items: center;
  display: grid;
  gap: 34px;
  grid-template-columns: minmax(260px, 0.8fr) minmax(0, 1.2fr);
  margin: 0 auto;
  max-width: 1080px;

  @media (width <= 860px) {
    grid-template-columns: 1fr;
  }
`;

const Portrait = styled.img`
  aspect-ratio: 4 / 5;
  display: block;
  height: auto;
  object-fit: cover;
  width: 100%;
`;

const Statement = styled.div`
  h2 {
    font-size: clamp(34px, 5vw, 56px);
    line-height: 1;
    margin: 0 0 18px;
  }

  p {
    color: var(--muted);
    font-size: 19px;
    line-height: 1.55;
    margin: 0 0 16px;
  }
`;

const ContactPanel = styled.div`
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
  margin: 0 auto;
  max-width: 760px;
  padding: 34px;
  text-align: center;

  h2 {
    font-size: clamp(34px, 5vw, 56px);
    line-height: 1;
    margin: 0 0 14px;
  }

  p {
    color: var(--muted);
    font-size: 18px;
    line-height: 1.5;
    margin: 0 0 24px;
  }
`;

const EmailLink = styled.a`
  color: var(--foreground);
  font-size: clamp(20px, 4vw, 32px);
  font-weight: 760;
  overflow-wrap: anywhere;
`;

const Footer = styled.footer`
  border-top: 1px solid var(--border);
  color: var(--muted);
  padding: 24px;
  text-align: center;
`;

const Photography = (): ReactElement => {
  const featured = useMemo(
    () =>
      featuredPhotos.flatMap((filename) => {
        const photo = photos.find((entry) => entry.filename === filename);

        return photo ? [photo] : [];
      }),
    []
  );

  useEffect(() => {
    document.documentElement.dataset.photography = "true";
    document.body.dataset.photography = "true";

    return () => {
      delete document.documentElement.dataset.photography;
      delete document.body.dataset.photography;
    };
  }, []);

  return (
    <Page>
      <Head>
        <title>Andrew Gu Photography</title>
        <meta
          content="Photography portfolio by Andrew Gu, featuring scenics, portraits, AI-enhanced photos, sports and cars, macro shots, and product shots."
          name="description"
        />
      </Head>

      <PhotographyRouteReset />

      <Nav aria-label="Photography site navigation">
        <Brand href="#home">Andrew Gu</Brand>
        <NavLinks>
          <a href="#home">Home</a>
          <a href="#gallery">Gallery</a>
          <a href="#about">About Me</a>
          <a href="#contact">Contact</a>
          <Link href="/">Main Site</Link>
        </NavLinks>
      </Nav>

      <HomeSection id="home">
        <Intro>
          <span>Photography portfolio</span>
          <h1>Andrew Gu</h1>
          <p>
            A portfolio of scenic work, portraits, AI-enhanced edits, motion,
            macro detail, and product-style frames.
          </p>
          <ButtonRow>
            <ButtonLink href="#gallery">View Gallery</ButtonLink>
            <GhostLink href="#contact">Contact Me</GhostLink>
          </ButtonRow>
        </Intro>
        <Slideshow aria-label="Best five image slideshow">
          {featured.map((photo, index) => (
            <Slide key={photo.filename} $index={index}>
              <img
                alt={photo.alt}
                height={photo.height}
                src={getPhotoSource(photo.filename)}
                width={photo.width}
              />
              <figcaption>{photo.title}</figcaption>
            </Slide>
          ))}
        </Slideshow>
      </HomeSection>

      <Section id="gallery">
        <SectionHeader>
          <h2>Gallery</h2>
          <p>
            Open each dropdown to view that section of the portfolio. The work
            is sorted into the required categories.
          </p>
        </SectionHeader>
        <GalleryList>
          {categories.map((category, index) => {
            const categoryPhotos = photos.filter(
              (photo) => photo.category === category.id
            );

            return (
              <CategoryPanel key={category.id} open={index === 0}>
                <summary>
                  <CategoryTitle>
                    <strong>{category.label}</strong>
                    <span>{category.description}</span>
                  </CategoryTitle>
                </summary>
                <PhotoGrid>
                  {categoryPhotos.map((photo) => (
                    <PhotoCard key={photo.filename}>
                      <img
                        alt={photo.alt}
                        height={photo.height}
                        loading="lazy"
                        src={getPhotoSource(photo.filename)}
                        width={photo.width}
                      />
                      <figcaption>{photo.title}</figcaption>
                    </PhotoCard>
                  ))}
                </PhotoGrid>
              </CategoryPanel>
            );
          })}
        </GalleryList>
      </Section>

      <Section id="about">
        <AboutGrid>
          <Portrait
            alt="Portrait of Andrew Gu"
            height={2048}
            src={getPhotoSource("portrait.JPG")}
            width={1365}
          />
          <Statement>
            <h2>About Me</h2>
            <p>
              My name is Andrew Gu. I&apos;m a pianist, photographer, and startup
              enthusiast from Orinda, California.
            </p>
            <p>
              My photography is about noticing the energy of a place before it
              disappears: neon streets, quiet landscapes, performance, small
              details, and the visual rhythm between people and their
              surroundings. I approach images the same way I approach music and
              startups: with attention to timing, composition, emotion, and the
              small choices that make an idea feel alive.
            </p>
          </Statement>
        </AboutGrid>
      </Section>

      <Section id="contact">
        <ContactPanel>
          <h2>Contact Me</h2>
          <p>
            For photography, collaboration, or project inquiries, reach me by
            email.
          </p>
          <EmailLink href="mailto:bosendorferkid@gmail.com">
            bosendorferkid@gmail.com
          </EmailLink>
        </ContactPanel>
      </Section>

      <Footer>Copyright © Andrew Gu. All Rights Reserved.</Footer>
    </Page>
  );
};

export default Photography;
