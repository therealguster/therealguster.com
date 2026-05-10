import Head from "next/head";
import Link from "next/link";
import { type ReactElement, useEffect, useMemo, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";

type Filter = "all" | "streets" | "portraits" | "nature";

type Photo = {
  alt: string;
  camera: string;
  filename: string;
  height: number;
  location: string;
  mood: Filter;
  title: string;
  width: number;
};

const photos: Photo[] = [
  {
    alt: "Gallery photo DSC00060",
    camera: "Sony ILCE-7M5",
    filename: "DSC00060.jpg",
    height: 1365,
    location: "Gallery",
    mood: "streets",
    title: "DSC00060",
    width: 2048,
  },
  {
    alt: "Gallery photo DSC00232",
    camera: "Sony ILCE-7M5",
    filename: "DSC00232.jpg",
    height: 1365,
    location: "Gallery",
    mood: "nature",
    title: "DSC00232",
    width: 2048,
  },
  {
    alt: "Gallery photo DSC00568",
    camera: "Sony ILCE-7M5",
    filename: "DSC00568.jpg",
    height: 2048,
    location: "Gallery",
    mood: "streets",
    title: "DSC00568",
    width: 1365,
  },
  {
    alt: "Gallery photo DSC00611-2",
    camera: "Sony ILCE-7M5",
    filename: "DSC00611-2.jpg",
    height: 2048,
    location: "Gallery",
    mood: "streets",
    title: "DSC00611-2",
    width: 1365,
  },
  {
    alt: "Gallery photo DSC01059",
    camera: "Sony ILCE-7M5",
    filename: "DSC01059.jpg",
    height: 1365,
    location: "Gallery",
    mood: "nature",
    title: "DSC01059",
    width: 2048,
  },
  {
    alt: "Gallery photo DSC01337",
    camera: "Sony ILCE-7M5",
    filename: "DSC01337.jpg",
    height: 1365,
    location: "Gallery",
    mood: "portraits",
    title: "DSC01337",
    width: 2048,
  },
  {
    alt: "Gallery photo DSC01494",
    camera: "Sony ILCE-7M5",
    filename: "DSC01494.jpg",
    height: 2048,
    location: "Gallery",
    mood: "streets",
    title: "DSC01494",
    width: 1365,
  },
  {
    alt: "Gallery photo DSC01502",
    camera: "Sony ILCE-7M5",
    filename: "DSC01502.jpg",
    height: 2048,
    location: "Gallery",
    mood: "streets",
    title: "DSC01502",
    width: 1365,
  },
  {
    alt: "Gallery photo DSC02083-2",
    camera: "Sony ILCE-7M5",
    filename: "DSC02083-2.jpg",
    height: 1365,
    location: "Gallery",
    mood: "streets",
    title: "DSC02083-2",
    width: 2048,
  },
  {
    alt: "Gallery photo DSC02130",
    camera: "Sony ILCE-7M5",
    filename: "DSC02130.jpg",
    height: 1365,
    location: "Gallery",
    mood: "streets",
    title: "DSC02130",
    width: 2048,
  },
  {
    alt: "Gallery photo DSCF0995-2",
    camera: "Camera",
    filename: "DSCF0995-2.jpg",
    height: 2048,
    location: "Gallery",
    mood: "portraits",
    title: "DSCF0995-2",
    width: 1365,
  },
  {
    alt: "Gallery photo L1006725-2",
    camera: "Camera",
    filename: "L1006725-2.jpg",
    height: 1360,
    location: "Gallery",
    mood: "streets",
    title: "L1006725-2",
    width: 2048,
  },
  {
    alt: "Gallery photo L1008345-2",
    camera: "Camera",
    filename: "L1008345-2.jpg",
    height: 2048,
    location: "Gallery",
    mood: "portraits",
    title: "L1008345-2",
    width: 1365,
  },
  {
    alt: "Gallery photo L1009385",
    camera: "Leica M10-P",
    filename: "L1009385.jpg",
    height: 1365,
    location: "Gallery",
    mood: "nature",
    title: "L1009385",
    width: 2048,
  },
  {
    alt: "Gallery photo best photo",
    camera: "Sony ILCE-7M5",
    filename: "best photo.jpg",
    height: 2048,
    location: "Gallery",
    mood: "streets",
    title: "Best Photo",
    width: 1461,
  },
  {
    alt: "Gallery photo sakura close up",
    camera: "Nikon D3200",
    filename: "sakura close up.jpg",
    height: 1362,
    location: "Gallery",
    mood: "nature",
    title: "Sakura Close Up",
    width: 2048,
  },
];

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Streets", value: "streets" },
  { label: "Portraits", value: "portraits" },
  { label: "Nature", value: "nature" },
];

const getPhotoSource = (filename: string): string =>
  `/photography/gallery/${encodeURIComponent(filename)}`;

const PhotographyRouteReset = createGlobalStyle`
  html[data-photography='true'],
  body[data-photography='true'] {
    background: #f6f2ea;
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
  background: #f6f2ea;
  color: #181512;
  font-family: "Instrument Sans", Inter, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  min-height: 100vh;
`;

const Shell = styled.div`
  margin: 0 auto;
  padding: 28px 24px 64px;
  width: min(100%, 1440px);

  @media (width <= 760px) {
    padding: 18px 14px 44px;
  }
`;

const Nav = styled.nav`
  align-items: center;
  border-bottom: 1px solid rgb(24 21 18 / 14%);
  display: flex;
  gap: 18px;
  justify-content: space-between;
  padding-bottom: 18px;
`;

const Brand = styled(Link)`
  color: inherit;
  font-size: 18px;
  font-weight: 720;
  text-decoration: none;
`;

const NavLinks = styled.div`
  align-items: center;
  display: flex;
  font-size: 14px;
  gap: 14px;

  a {
    color: rgb(24 21 18 / 72%);
    text-decoration: none;
  }

  a:hover {
    color: #181512;
  }
`;

const Hero = styled.section`
  align-items: end;
  display: grid;
  gap: clamp(28px, 5vw, 72px);
  grid-template-columns: minmax(0, 1fr) minmax(280px, 1fr);
  padding: clamp(54px, 8vw, 110px) 0 clamp(34px, 5vw, 72px);

  @media (width <= 900px) {
    align-items: start;
    grid-template-columns: 1fr;
  }
`;

const Kicker = styled.p`
  color: rgb(24 21 18 / 58%);
  font-size: 13px;
  font-weight: 680;
  margin-bottom: 18px;
  text-transform: uppercase;
`;

const Title = styled.h1`
  font-family: "Instrument Serif", Georgia, serif;
  font-size: clamp(54px, 9vw, 118px);
  font-weight: 400;
  line-height: 0.92;
`;

const Intro = styled.div`
  max-width: 620px;

  p {
    color: rgb(24 21 18 / 76%);
    font-size: clamp(18px, 2.2vw, 28px);
    line-height: 1.2;
  }
`;

const MetaStrip = styled.div`
  background: rgb(24 21 18 / 13%);
  border: 1px solid rgb(24 21 18 / 13%);
  display: grid;
  gap: 1px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 34px;

  @media (width <= 760px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const MetaCell = styled.div`
  background: #f6f2ea;
  padding: 16px;

  span {
    color: rgb(24 21 18 / 52%);
    display: block;
    font-size: 12px;
    font-weight: 680;
    margin-bottom: 6px;
    text-transform: uppercase;
  }

  strong {
    font-size: 17px;
    font-weight: 620;
  }
`;

const Toolbar = styled.div`
  align-items: center;
  display: flex;
  gap: 18px;
  justify-content: space-between;
  margin: 0 0 22px;

  @media (width <= 760px) {
    align-items: stretch;
    flex-direction: column;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  background: ${({ $active }) => ($active ? "#181512" : "transparent")};
  border: 1px solid rgba(24, 21, 18, ${({ $active }) => ($active ? 1 : 0.18)});
  border-radius: 999px;
  color: ${({ $active }) => ($active ? "#f6f2ea" : "rgba(24, 21, 18, 0.72)")};
  font: inherit;
  font-size: 14px;
  min-height: 38px;
  padding: 0 14px;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease;

  &:hover {
    border-color: rgb(24 21 18 / 72%);
    color: ${({ $active }) => ($active ? "#f6f2ea" : "#181512")};
  }
`;

const SourceNote = styled.p`
  color: rgb(24 21 18 / 58%);
  font-size: 13px;
  line-height: 1.4;

  a {
    color: #181512;
  }
`;

const Gallery = styled.section`
  column-count: 3;
  column-gap: 18px;

  @media (width <= 1080px) {
    column-count: 2;
  }

  @media (width <= 680px) {
    column-count: 1;
  }
`;

const Figure = styled.figure`
  break-inside: avoid;
  margin: 0 0 18px;
`;

const PhotoButton = styled.button`
  background: #ede6dc;
  border: 1px solid rgb(24 21 18 / 11%);
  display: block;
  overflow: hidden;
  padding: 0;
  position: relative;
  width: 100%;

  img {
    display: block;
    height: auto;
    transition: filter 180ms ease, transform 180ms ease;
    width: 100%;
  }

  &:hover img {
    filter: saturate(1.08) contrast(1.02);
    transform: scale(1.015);
  }
`;

const Caption = styled.figcaption`
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 10px 1px 0;

  strong {
    font-size: 15px;
    font-weight: 650;
  }

  span {
    color: rgb(24 21 18 / 54%);
    font-size: 13px;
    text-align: right;
  }
`;

const Lightbox = styled.div`
  background: rgb(12 10 8 / 92%);
  color: #f6f2ea;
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
    max-height: min(78vh, 840px);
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
  color: #f6f2ea;
  font: inherit;
  min-height: 38px;
  padding: 0 14px;
`;

const Footer = styled.footer`
  border-top: 1px solid rgb(24 21 18 / 14%);
  color: rgb(24 21 18 / 58%);
  display: flex;
  flex-wrap: wrap;
  font-size: 13px;
  gap: 12px;
  justify-content: space-between;
  margin-top: 56px;
  padding-top: 18px;

  a {
    color: #181512;
  }
`;

const Photography = (): ReactElement => {
  const [filter, setFilter] = useState<Filter>("all");
  const [activePhoto, setActivePhoto] = useState<Photo>();

  const filteredPhotos = useMemo(
    () =>
      filter === "all"
        ? photos
        : photos.filter((photo) => photo.mood === filter),
    [filter]
  );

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
        <title>Photography - therealguster</title>
        <meta
          content="A minimalist photography portfolio built as a subpage inside therealguster.com."
          name="description"
        />
      </Head>

      <PhotographyRouteReset />

      <Shell>
        <Nav aria-label="Photography navigation">
          <Brand href="/photography">therealguster.photo</Brand>
          <NavLinks>
            <Link href="/">Desktop</Link>
            <a
              href="https://github.com/moul-co/moul"
              rel="noreferrer"
              target="_blank"
            >
              Moul
            </a>
          </NavLinks>
        </Nav>

        <Hero>
          <div>
            <Kicker>Photography collection</Kicker>
            <Title>Light, streets, memory.</Title>
          </div>
          <Intro>
            <p>
              A quiet sub-site for selected photos, shaped after Moul&apos;s simple
              photographer-first publishing style and hosted inside the main
              therealguster.com site.
            </p>
          </Intro>
        </Hero>

        <MetaStrip aria-label="Collection summary">
          <MetaCell>
            <span>Frames</span>
            <strong>{photos.length}</strong>
          </MetaCell>
          <MetaCell>
            <span>Route</span>
            <strong>/photography</strong>
          </MetaCell>
          <MetaCell>
            <span>Layout</span>
            <strong>Masonry</strong>
          </MetaCell>
          <MetaCell>
            <span>Source</span>
            <strong>Local photos</strong>
          </MetaCell>
        </MetaStrip>

        <Toolbar>
          <FilterGroup aria-label="Photo filters">
            {filters.map(({ label, value }) => (
              <FilterButton
                key={value}
                $active={filter === value}
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                type="button"
              >
                {label}
              </FilterButton>
            ))}
          </FilterGroup>
          <SourceNote>
            Inspired by{" "}
            <a
              href="https://github.com/moul-co/moul"
              rel="noreferrer"
              target="_blank"
            >
              moul-co/moul
            </a>
            .
          </SourceNote>
        </Toolbar>

        <Gallery aria-live="polite">
          {filteredPhotos.map((photo) => (
            <Figure key={photo.filename}>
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
              <Caption>
                <strong>{photo.title}</strong>
                <span>{photo.location}</span>
              </Caption>
            </Figure>
          ))}
        </Gallery>

        <Footer>
          <span>therealguster.com/photography</span>
          <Link href="/">Return to the desktop site</Link>
        </Footer>
      </Shell>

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
                <span>
                  {activePhoto.location} / {activePhoto.camera}
                </span>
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
