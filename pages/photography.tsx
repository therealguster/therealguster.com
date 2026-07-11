import Head from "next/head";
import Link from "next/link";
import { type ReactElement, useEffect, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";

export type SectionId =
  | "ai"
  | "cars"
  | "macro"
  | "street"
  | "people"
  | "nature"
  | "product";

export type Photo = {
  alt: string;
  camera: string;
  filename: string;
  height: number;
  section: SectionId;
  title: string;
  width: number;
};

export type Section = {
  description: string;
  id: SectionId;
  title: string;
};

const cover = {
  alt: "Neon-lit Korean street corner at night",
  filename: "neon-cover.jpg",
  height: 1365,
  width: 2048,
};

export const sections: Section[] = [
  {
    description:
      "Night corners, crossings, storefronts, and the frames where the city does most of the work.",
    id: "street",
    title: "Street",
  },
  {
    description:
      "Vehicles, reflections, motion, and transport framed against Tokyo streets.",
    id: "cars",
    title: "Cars",
  },
  {
    description:
      "Performances and passing figures, sorted away from the city studies so the human moments hold together.",
    id: "people",
    title: "People",
  },
  {
    description:
      "Flowers, gardens, coast light, and slower scenes with softer edges.",
    id: "nature",
    title: "Nature",
  },
  {
    description:
      "Close studies of petals, reflections, textures, and details held in a narrow frame.",
    id: "macro",
    title: "Macro Photography",
  },
  {
    description:
      "Generated and AI-assisted scenes exploring cinematic scale and imagined places.",
    id: "ai",
    title: "AI",
  },
  {
    description:
      "Still life and commercial studies focused on color, texture, and presentation.",
    id: "product",
    title: "Product Shots",
  },
];

export const photos: Photo[] = [
  {
    alt: "People crossing a bright city street in daylight",
    camera: "Sony ILCE-7M5",
    filename: "city-crossing.jpg",
    height: 1365,
    section: "street",
    title: "City Crossing",
    width: 2048,
  },
  {
    alt: "Miniature street scene lit in warm yellow light",
    camera: "Sony ILCE-7M5",
    filename: "miniature-town.jpg",
    height: 1365,
    section: "nature",
    title: "Miniature Town",
    width: 2048,
  },
  {
    alt: "Vertical night street with neon signs and cars",
    camera: "Sony ILCE-7M5",
    filename: "neon-boulevard.jpg",
    height: 2048,
    section: "street",
    title: "Neon Boulevard",
    width: 1365,
  },
  {
    alt: "Dark neon street scene with people near parked scooters",
    camera: "Sony ILCE-7M5",
    filename: "neon-car-meet.jpg",
    height: 2048,
    section: "street",
    title: "Neon Car Meet",
    width: 1365,
  },
  {
    alt: "Orange sunset over a quiet shoreline",
    camera: "Sony ILCE-7M5",
    filename: "seaside-sunset.jpg",
    height: 1365,
    section: "nature",
    title: "Seaside Sunset",
    width: 2048,
  },
  {
    alt: "Traditional palace performer framed beside a colorful drum",
    camera: "Sony ILCE-7M5",
    filename: "drum-performance.jpg",
    height: 1365,
    section: "people",
    title: "Drum Performance",
    width: 2048,
  },
  {
    alt: "Ceremonial guard standing in a palace courtyard",
    camera: "Sony ILCE-7M5",
    filename: "palace-guard.jpg",
    height: 2048,
    section: "people",
    title: "Palace Guard",
    width: 1365,
  },
  {
    alt: "Two ceremonial guards carrying flags in a palace courtyard",
    camera: "Sony ILCE-7M5",
    filename: "flag-ceremony.jpg",
    height: 2048,
    section: "people",
    title: "Flag Ceremony",
    width: 1365,
  },
  {
    alt: "Wide neon Korean restaurant corner at night",
    camera: "Sony ILCE-7M5",
    filename: "neon-restaurant.jpg",
    height: 1365,
    section: "street",
    title: "Neon Restaurant",
    width: 2048,
  },
  {
    alt: "Pink tulips photographed from below in bright daylight",
    camera: "Sony ILCE-7M5",
    filename: "pink-tulips.jpg",
    height: 1365,
    section: "nature",
    title: "Pink Tulips",
    width: 2048,
  },
  {
    alt: "Small garden bridge surrounded by green foliage",
    camera: "Leica M11-P",
    filename: "garden-bridge.jpg",
    height: 2048,
    section: "nature",
    title: "Garden Bridge",
    width: 1365,
  },
  {
    alt: "Lion dance performer beside firecracker smoke",
    camera: "Leica M11-P",
    filename: "lion-dance.jpg",
    height: 1360,
    section: "people",
    title: "Lion Dance",
    width: 2048,
  },
  {
    alt: "Portrait of Preston Repulles standing outdoors in warm light",
    camera: "Leica M Typ 240",
    filename: "preston-repulles.jpg",
    height: 1368,
    section: "people",
    title: "Preston Repulles",
    width: 2048,
  },
  {
    alt: "Portrait of Danny Carvalho smiling outdoors in an orange sweater",
    camera: "Leica M Typ 240",
    filename: "danny-carvalho.jpg",
    height: 1368,
    section: "people",
    title: "Danny Carvalho",
    width: 2048,
  },
  {
    alt: "Hillside city view at golden hour",
    camera: "Leica M11-P",
    filename: "hillside-sunset.jpg",
    height: 2048,
    section: "nature",
    title: "Hillside Sunset",
    width: 1365,
  },
  {
    alt: "Bird of paradise flower in warm backlight",
    camera: "Leica M10-P",
    filename: "bird-of-paradise.jpg",
    height: 1365,
    section: "nature",
    title: "Bird of Paradise",
    width: 2048,
  },
  {
    alt: "Blue neon city street with vertical signs",
    camera: "Sony ILCE-7M5",
    filename: "neon-alley.jpg",
    height: 2048,
    section: "street",
    title: "Neon Alley",
    width: 1461,
  },
  {
    alt: "Soft close-up of pale pink sakura blossoms",
    camera: "Nikon D3200",
    filename: "cherry-blossoms.jpg",
    height: 1362,
    section: "nature",
    title: "Cherry Blossoms",
    width: 2048,
  },
  {
    alt: "A giant illuminated monster rising over a nighttime city skyline",
    camera: "AI Generated",
    filename: "godzilla-city.png",
    height: 842,
    section: "ai",
    title: "Godzilla City",
    width: 1264,
  },
  {
    alt: "A giant monster rising behind the Golden Gate Bridge at night",
    camera: "AI Generated",
    filename: "godzilla-2.png",
    height: 842,
    section: "ai",
    title: "Godzilla 2",
    width: 1264,
  },
  {
    alt: "A giant monster standing in the bay beside the Golden Gate Bridge",
    camera: "AI Generated",
    filename: "godzilla-3.png",
    height: 842,
    section: "ai",
    title: "Godzilla 3",
    width: 1264,
  },
  {
    alt: "A blue dragon facing an illuminated palace at night",
    camera: "AI Generated",
    filename: "dragon.png",
    height: 1112,
    section: "ai",
    title: "Dragon",
    width: 1672,
  },
  {
    alt: "Seltzer water can arranged with citrus slices and ice",
    camera: "Canon EOS 5D Mark IV",
    filename: "sparkling-water.jpg",
    height: 1365,
    section: "product",
    title: "Sparkling Water",
    width: 2048,
  },
  {
    alt: "Antique globe displayed on a classroom table",
    camera: "Leica M10-P",
    filename: "classroom-globe.jpg",
    height: 1365,
    section: "product",
    title: "Classroom Globe",
    width: 2048,
  },
  {
    alt: "Canon camera and lens photographed against a dark surface",
    camera: "Leica M10-P",
    filename: "canon-camera.jpg",
    height: 1263,
    section: "product",
    title: "Canon Camera",
    width: 2048,
  },
  {
    alt: "White van parked outside Akihabara Radio Kaikan",
    camera: "Sony ILCE-7M5",
    filename: "radio-van.jpg",
    height: 1365,
    section: "cars",
    title: "Radio Van",
    width: 2048,
  },
  {
    alt: "Two black taxis passing beneath neon signs at night",
    camera: "Sony ILCE-7M5",
    filename: "night-taxi.jpg",
    height: 2048,
    section: "cars",
    title: "Night Taxi",
    width: 1365,
  },
  {
    alt: "Dark van beside a convenience store with Tokyo Tower in the distance",
    camera: "Sony ILCE-7M5",
    filename: "tokyo-tower-drive.jpg",
    height: 1365,
    section: "cars",
    title: "Tokyo Tower Drive",
    width: 2048,
  },
  {
    alt: "Red Nissan Formula E race car on display",
    camera: "Sony ILCE-7M5",
    filename: "nissan-formula-e.jpg",
    height: 1365,
    section: "cars",
    title: "Nissan Formula E",
    width: 2048,
  },
  {
    alt: "Street grill vendor preparing food inside a compact mobile stall",
    camera: "Sony ILCE-7M5",
    filename: "street-grill.jpg",
    height: 1365,
    section: "cars",
    title: "Street Grill",
    width: 2048,
  },
  {
    alt: "Chrome Formula One race car displayed beside a giant sneaker installation",
    camera: "Leica M10-P",
    filename: "f1-gentle-monster.jpg",
    height: 1288,
    section: "cars",
    title: "F1 Gentle Monster",
    width: 2048,
  },
  {
    alt: "Tempura udon set served on a tray",
    camera: "Sony ILCE-7M5",
    filename: "tempura-udon.jpg",
    height: 1365,
    section: "product",
    title: "Tempura Udon",
    width: 2048,
  },
  {
    alt: "Self-portrait of a photographer wearing a racing helmet with round ears",
    camera: "Leica M10-P",
    filename: "helmet-selfie.jpg",
    height: 2048,
    section: "people",
    title: "Helmet Selfie",
    width: 1365,
  },
  {
    alt: "Bright pink rose photographed at close range",
    camera: "Sony ILCE-7M5",
    filename: "pink-rose.jpg",
    height: 1365,
    section: "macro",
    title: "Pink Rose",
    width: 2048,
  },
  {
    alt: "Black-and-white close-up of an eye",
    camera: "Nikon D3200",
    filename: "eye-study.jpg",
    height: 2048,
    section: "macro",
    title: "Eye Study",
    width: 1885,
  },
  {
    alt: "Colorful Korean love locks photographed at close range",
    camera: "Sony ILCE-7M5",
    filename: "korean-love-locks.jpg",
    height: 1365,
    section: "macro",
    title: "Korean Love Locks",
    width: 2048,
  },
  {
    alt: "Rain-covered red berries among glossy leaves",
    camera: "Nikon D3200",
    filename: "rain-kissed-berries.jpg",
    height: 1362,
    section: "macro",
    title: "Rain-Kissed Berries",
    width: 2048,
  },
  {
    alt: "Meta Quest headset presented on a retail display",
    camera: "Leica M10-P",
    filename: "meta-quest.jpg",
    height: 1429,
    section: "product",
    title: "Meta Quest",
    width: 2048,
  },
  {
    alt: "Two people greeting each other during a San Francisco Chinatown celebration",
    camera: "Leica M11-P",
    filename: "chinatown-greeting.jpg",
    height: 1360,
    section: "street",
    title: "Chinatown Greeting",
    width: 2048,
  },
  {
    alt: "Two lion dance costumes meeting above firecrackers in San Francisco Chinatown",
    camera: "Leica M11-P",
    filename: "chinatown-lion-dance.jpg",
    height: 1360,
    section: "street",
    title: "Chinatown Lion Dance",
    width: 2048,
  },
  {
    alt: "Illuminated traditional gate framed by city lights at night",
    camera: "Leica M10-P",
    filename: "illuminated-gate.jpg",
    height: 1365,
    section: "street",
    title: "Illuminated Gate",
    width: 2048,
  },
  {
    alt: "Graffiti sticker fixed to a copper-colored post",
    camera: "Sony ILCE-7M5",
    filename: "sticker-study.jpg",
    height: 2048,
    section: "macro",
    title: "Sticker Study",
    width: 1365,
  },
  {
    alt: "Single padlock attached to a chain-link fence",
    camera: "Sony ILCE-7M5",
    filename: "fence-lock.jpg",
    height: 1533,
    section: "macro",
    title: "Fence Lock",
    width: 2048,
  },
  {
    alt: "Gold-trimmed wooden shrine fence detail in daylight",
    camera: "Sony ILCE-7M5",
    filename: "shrine-detail.jpg",
    height: 2048,
    section: "street",
    title: "Shrine Detail",
    width: 1412,
  },
  {
    alt: "Street fashion group gathered on a city sidewalk at night",
    camera: "Sony ILCE-7M5",
    filename: "after-midnight.jpg",
    height: 1365,
    section: "street",
    title: "After Midnight",
    width: 2048,
  },
  {
    alt: "Pure Life water bottle photographed on a white backdrop",
    camera: "Nikon D3200",
    filename: "pure-life-water.jpg",
    height: 1362,
    section: "product",
    title: "Pure Life Water",
    width: 2048,
  },
  {
    alt: "Pink blossoms glowing in soft backlight",
    camera: "Nikon D3200",
    filename: "sunlit-blossoms.jpg",
    height: 1362,
    section: "macro",
    title: "Sunlit Blossoms",
    width: 2048,
  },
];

export const getPhotoSource = (filename: string): string =>
  `/photography/gallery/${encodeURIComponent(filename)}`;

const PhotographyRouteReset = createGlobalStyle`
  html[data-photography='true'],
  body[data-photography='true'] {
    background: #121313;
    height: auto;
    min-height: 100%;
    overflow: hidden auto;
    position: static;
  }

  body[data-photography='true'],
  body[data-photography='true'] * {
    cursor: auto;
    user-select: text;
  }

  body[data-photography='true'] button,
  body[data-photography='true'] a,
  body[data-photography='true'] [role='button'] {
    cursor: pointer;
  }
`;

const Page = styled.main`
  --background: #121313;
  --disabled: rgb(192 192 192 / 20%);
  --foreground: #f2f3f5;
  --regular-text: rgb(242 243 245 / 60%);
  --tag-color: #888;
  --transition: 150ms cubic-bezier(0.4, 0, 0.2, 1) 0s;

  background: var(--background);
  color: var(--foreground);
  font-family: -apple-system, BlinkMacSystemFont, "San Francisco", Ubuntu,
    "Google Sans", Roboto, Noto, "Segoe UI", Arial, sans-serif;
  font-size: 16px;
  line-height: 1.3;
  min-height: 100vh;
`;

const SideTabs = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 8px;
  left: 18px;
  position: fixed;
  top: 50%;
  transform: translateY(-50%);
  z-index: 20;

  a,
  summary {
    backdrop-filter: blur(12px);
    background: rgb(18 19 19 / 72%);
    border: 1px solid rgb(255 255 255 / 10%);
    border-radius: 999px;
    color: var(--foreground);
    display: block;
    font-size: 13px;
    font-weight: 700;
    min-width: 86px;
    padding: 10px 14px;
    text-align: center;
    text-decoration: none;
    transition: background var(--transition), color var(--transition);
  }

  details {
    position: relative;
  }

  summary {
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  a:hover,
  summary:hover,
  details[open] summary {
    background: var(--foreground);
    color: var(--background);
  }

  @media (width <= 760px) {
    background: rgb(18 19 19 / 82%);
    border-top: 1px solid rgb(255 255 255 / 10%);
    flex-direction: row;
    inset: auto 0 0;
    justify-content: center;
    padding: 8px;
    transform: none;

    a,
    summary {
      min-width: 0;
      padding: 9px 10px;
    }
  }
`;

const GalleryMenu = styled.div`
  display: grid;
  gap: 5px;
  left: calc(100% + 8px);
  min-width: 164px;
  position: absolute;
  top: 0;

  a {
    border-radius: 6px;
    font-weight: 500;
    min-width: 0;
    padding: 8px 12px;
    text-align: left;
  }

  @media (width <= 760px) {
    background: var(--background);
    bottom: calc(100% + 9px);
    left: 50%;
    padding: 8px;
    top: auto;
    transform: translateX(-50%);
  }
`;

const Header = styled.header`
  height: 85vh;
  margin-bottom: 32px;
  position: relative;
  width: 100%;
`;

const Cover = styled.div`
  height: 100%;
  inset: 0;
  position: absolute;
  width: 100%;

  picture {
    display: block;
    height: 85vh;
    margin: 0 auto;
    width: 100%;
  }

  img {
    display: block;
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
`;

const Profile = styled.section`
  align-items: center;
  display: flex;
  flex-flow: column;
  padding: 0 32px 44px;
  text-align: center;
`;

const AvatarButton = styled.button`
  background: transparent;
  border: 0;
  font-size: 0;
  margin: 0 0 20px;
  padding: 0;

  img {
    border: 2px solid transparent;
    border-radius: 999px;
    height: 150px;
    object-fit: cover;
    transition: all var(--transition);
    width: 150px;
  }

  &:hover img {
    box-shadow: 0 1px 2px 0 rgb(0 0 0 / 20%),
      0 2px 6px 2px rgb(0 0 0 / 10%);
  }
`;

const ProfileName = styled.h2`
  color: var(--foreground);
  font-size: 23px;
  font-weight: 800;
  line-height: 1;
  margin: 4px 0 8px;
`;

const ProfileBio = styled.p`
  color: var(--regular-text);
  font-size: 16px;
  font-weight: 400;
  margin: 0 0 20px;
`;

const Social = styled.div`
  align-items: center;
  display: flex;
  justify-content: center;

  a {
    color: #555;
    line-height: 0;
    margin: 0 8px;
    transition: color var(--transition);
  }

  a:hover {
    color: var(--foreground);
  }

  svg {
    fill: none;
    stroke: currentcolor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.5;
  }
`;

const ContentWrap = styled.section`
  margin: 0 auto 64px;
  max-width: 800px;
  padding: 0 32px;
  text-align: left;
  width: 100%;

  h1,
  h2 {
    color: var(--foreground);
    font-size: 30px;
    font-weight: 400;
    line-height: 1.25;
    margin: 0 0 16px;
  }

  p {
    color: var(--regular-text);
    font-size: 18px;
    line-height: 1.5;
    margin: 0 0 20px;
  }
`;

const Tags = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
`;

const Tag = styled.span`
  background: rgb(255 255 255 / 6%);
  border-radius: 5px;
  box-shadow: 0 1px 2px 0 rgb(0 0 0 / 4%),
    0 2px 6px 2px rgb(0 0 0 / 8%);
  color: var(--tag-color);
  padding: 6px 12px;
`;

const Collection = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 auto 64px;
  position: relative;
  width: 100%;
`;

const Figure = styled.figure<{ $portrait: boolean }>`
  flex: ${({ $portrait }) => ($portrait ? "1 1 24%" : "1 1 38%")};
  margin: 0;
  min-width: ${({ $portrait }) => ($portrait ? "260px" : "380px")};

  @media (width <= 800px) {
    flex-basis: ${({ $portrait }) => ($portrait ? "38%" : "100%")};
    min-width: 240px;
  }

  @media (width <= 520px) {
    flex-basis: 100%;
    margin-bottom: 8px;
    min-width: 100%;
  }
`;

const PhotoButton = styled.button`
  aspect-ratio: 4 / 3;
  background: var(--disabled);
  border: 0;
  display: block;
  font-size: 0;
  height: 100%;
  overflow: hidden;
  padding: 0;
  width: 100%;

  img {
    display: block;
    height: 100%;
    object-fit: cover;
    transition: opacity var(--transition), transform var(--transition);
    width: 100%;
  }

  &:hover img {
    opacity: 88%;
    transform: scale(1.015);
  }
`;

const Lightbox = styled.div`
  background: rgb(9 10 11 / 94%);
  color: var(--foreground);
  display: grid;
  inset: 0;
  place-items: center;
  position: fixed;
  z-index: 9999;
`;

const LightboxInner = styled.div`
  display: grid;
  gap: 18px;
  max-height: 100vh;
  padding: 22px;
  width: min(100%, 1180px);

  img {
    justify-self: center;
    max-height: min(82vh, 860px);
    max-width: 100%;
    object-fit: contain;
  }
`;

const LightboxTop = styled.div`
  display: flex;
  gap: 18px;
  justify-content: space-between;
`;

const LightboxTitle = styled.div`
  strong {
    display: block;
    font-size: 17px;
    font-weight: 680;
  }

  span {
    color: rgb(246 242 234 / 66%);
    display: block;
    font-size: 13px;
    margin-top: 4px;
  }
`;

const CloseButton = styled.button`
  align-self: start;
  background: rgb(246 242 234 / 10%);
  border: 1px solid rgb(246 242 234 / 22%);
  border-radius: 999px;
  color: var(--foreground);
  font: inherit;
  min-height: 38px;
  padding: 0 14px;
`;

const AboutPanel = styled(ContentWrap)`
  align-items: center;
  display: grid;
  gap: 28px;
  grid-template-columns: 220px minmax(0, 1fr);

  img {
    aspect-ratio: 1 / 1;
    border-radius: 999px;
    display: block;
    height: auto;
    object-fit: cover;
    width: 220px;
  }

  @media (width <= 700px) {
    grid-template-columns: 1fr;
    text-align: center;

    img {
      justify-self: center;
    }
  }
`;

const ContactLink = styled.a`
  color: var(--foreground);
  font-size: 24px;
  font-weight: 800;
  overflow-wrap: anywhere;
  text-decoration-color: rgb(242 243 245 / 36%);
`;

const Footer = styled.footer`
  p {
    color: var(--regular-text);
    margin: 0;
    padding: 0 16px 64px;
    text-align: center;
  }
`;

const Photography = (): ReactElement => {
  const [activePhoto, setActivePhoto] = useState<Photo>();

  useEffect(() => {
    document.documentElement.dataset.photography = "true";
    document.body.dataset.photography = "true";

    return () => {
      delete document.documentElement.dataset.photography;
      delete document.body.dataset.photography;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setActivePhoto(undefined);
    };

    if (activePhoto) document.addEventListener("keydown", handleKeyDown);

    return () => {
      if (activePhoto) document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePhoto]);

  return (
    <Page>
      <Head>
        <title>Photography by therealguster</title>
        <meta
          content="A Moul-inspired photography collection by therealguster."
          name="description"
        />
        <meta content="Moul-inspired photography collection" name="generator" />
        <meta content={getPhotoSource(cover.filename)} property="og:image" />
      </Head>

      <PhotographyRouteReset />

      <SideTabs aria-label="Photography page sections">
        <a href="#home">Home</a>
        <details>
          <summary>Gallery</summary>
          <GalleryMenu>
            {sections.map((section) => (
              <a key={section.id} href={`#gallery-${section.id}`}>
                {section.title}
              </a>
            ))}
          </GalleryMenu>
        </details>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </SideTabs>

      <Header id="home">
        <Cover>
          <picture>
            <img
              alt={cover.alt}
              height={cover.height}
              src={getPhotoSource(cover.filename)}
              width={cover.width}
            />
          </picture>
        </Cover>
      </Header>

      <Profile>
        <AvatarButton
          aria-label="Open cover photo"
          onClick={() =>
            setActivePhoto({
              alt: cover.alt,
              camera: "Sony ILCE-7M5",
              filename: cover.filename,
              height: cover.height,
              section: "street",
              title: "Neon Cover",
              width: cover.width,
            })
          }
          type="button"
        >
          <img
            alt="therealguster avatar"
            height={cover.height}
            src={getPhotoSource(cover.filename)}
            width={cover.width}
          />
        </AvatarButton>
        <ProfileName>Andrew Gu</ProfileName>
        <ProfileBio>@klangersmedia</ProfileBio>
        <Social aria-label="Photography links">
          <Link href="/" title="Desktop">
            <svg height="24" viewBox="0 0 24 24" width="24">
              <path d="M3 4h18v12H3z" />
              <path d="M8 20h8" />
              <path d="M12 16v4" />
            </svg>
          </Link>
          <a
            href="https://github.com/moul-co/moul"
            rel="noreferrer"
            target="_blank"
            title="Moul"
          >
            <svg height="24" viewBox="0 0 24 24" width="24">
              <path d="M9 19c-5 1.5-5-2.5-7-3" />
              <path d="M14 22v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 18 4.77 5.07 5.07 0 0 0 17.91 1S16.73.65 14 2.48a13.38 13.38 0 0 0-7 0C4.27.65 3.09 1 3.09 1A5.07 5.07 0 0 0 3 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 7 18.13V22" />
            </svg>
          </a>
          <a
            href="https://www.instagram.com/klangersmedia/"
            rel="noreferrer"
            target="_blank"
            title="Instagram @klangersmedia"
          >
            <svg height="24" viewBox="0 0 24 24" width="24">
              <rect height="20" rx="5" width="20" x="2" y="2" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <path d="M17.5 6.5h.01" />
            </svg>
          </a>
        </Social>
      </Profile>

      <ContentWrap id="gallery">
        <h1>Night color, palace light, and quiet bloom</h1>
        <Tags>
          <Tag>Scenics</Tag>
          <Tag>Portraits</Tag>
          <Tag>Macro</Tag>
          <Tag>AI</Tag>
          <Tag>Product Shots</Tag>
          <Tag>Cars</Tag>
        </Tags>
      </ContentWrap>

      {sections.map((section) => {
        const sectionPhotos = photos.filter((photo) => photo.section === section.id);

        return (
          <div key={section.id} id={`gallery-${section.id}`}>
            <ContentWrap>
              <h2>{section.title}</h2>
              <p>{section.description}</p>
            </ContentWrap>
            <Collection>
              {sectionPhotos.map((photo) => {
                const portrait = photo.height > photo.width;

                return (
                  <Figure key={photo.filename} $portrait={portrait}>
                    <PhotoButton
                      aria-label={`Open ${photo.title}`}
                      onClick={() => setActivePhoto(photo)}
                      type="button"
                    >
                      <img
                        alt={photo.alt}
                        height={photo.height}
                        loading="lazy"
                        src={getPhotoSource(photo.filename)}
                        width={photo.width}
                      />
                    </PhotoButton>
                  </Figure>
                );
              })}
            </Collection>
          </div>
        );
      })}

      <AboutPanel id="about">
        <img
          alt="Portrait of Andrew Gu"
          height={2048}
          loading="lazy"
          src={getPhotoSource("andrew-portrait.jpg")}
          width={1365}
        />
        <div>
          <h2>About Me</h2>
          <p>
            My name is Andrew Gu. I&apos;m a pianist, photographer, and startup
            enthusiast from Orinda, California.
          </p>
          <p>
            My photography follows light, timing, and mood: neon streets,
            performances, quiet landscapes, and small details that feel musical
            in the moment.
          </p>
        </div>
      </AboutPanel>

      <ContentWrap id="contact">
        <h2>Contact Me</h2>
        <p>For photography, collaboration, or project inquiries:</p>
        <ContactLink href="mailto:bosendorferkid@gmail.com">
          bosendorferkid@gmail.com
        </ContactLink>
      </ContentWrap>

      <Footer>
        <p>Copyright © Andrew Gu. All Rights Reserved.</p>
      </Footer>

      {activePhoto && (
        <Lightbox
          aria-modal="true"
          onClick={() => setActivePhoto(undefined)}
          role="dialog"
        >
          <LightboxInner onClick={(event) => event.stopPropagation()}>
            <LightboxTop>
              <LightboxTitle>
                <strong>{activePhoto.title}</strong>
                <span>{activePhoto.camera}</span>
              </LightboxTitle>
              <CloseButton
                onClick={() => setActivePhoto(undefined)}
                type="button"
              >
                Close
              </CloseButton>
            </LightboxTop>
            <img
              alt={activePhoto.alt}
              height={activePhoto.height}
              src={getPhotoSource(activePhoto.filename)}
              width={activePhoto.width}
            />
          </LightboxInner>
        </Lightbox>
      )}
    </Page>
  );
};

export default Photography;
