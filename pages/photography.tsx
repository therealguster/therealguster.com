import Head from "next/head";
import Link from "next/link";
import { type ReactElement, useEffect, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";

type SectionId = "street" | "people" | "nature";

type Photo = {
  alt: string;
  camera: string;
  filename: string;
  height: number;
  section: SectionId;
  title: string;
  width: number;
};

type Section = {
  description: string;
  id: SectionId;
  title: string;
};

const cover = {
  alt: "Neon-lit Korean street corner at night",
  filename: "DSC02083.jpg",
  height: 1365,
  width: 2048,
};

const sections: Section[] = [
  {
    description:
      "Night corners, crossings, storefronts, and the frames where the city does most of the work.",
    id: "street",
    title: "Street",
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
];

const photos: Photo[] = [
  {
    alt: "People crossing a bright city street in daylight",
    camera: "Sony ILCE-7M5",
    filename: "DSC00060.jpg",
    height: 1365,
    section: "street",
    title: "DSC00060",
    width: 2048,
  },
  {
    alt: "Miniature street scene lit in warm yellow light",
    camera: "Sony ILCE-7M5",
    filename: "DSC00232.jpg",
    height: 1365,
    section: "nature",
    title: "DSC00232",
    width: 2048,
  },
  {
    alt: "Vertical night street with neon signs and cars",
    camera: "Sony ILCE-7M5",
    filename: "DSC00568.jpg",
    height: 2048,
    section: "street",
    title: "DSC00568",
    width: 1365,
  },
  {
    alt: "Dark neon street scene with people near parked scooters",
    camera: "Sony ILCE-7M5",
    filename: "DSC00611-2.jpg",
    height: 2048,
    section: "street",
    title: "DSC00611-2",
    width: 1365,
  },
  {
    alt: "Orange sunset over a quiet shoreline",
    camera: "Sony ILCE-7M5",
    filename: "DSC01059.jpg",
    height: 1365,
    section: "nature",
    title: "DSC01059",
    width: 2048,
  },
  {
    alt: "Traditional palace performer framed beside a colorful drum",
    camera: "Sony ILCE-7M5",
    filename: "DSC01337.jpg",
    height: 1365,
    section: "people",
    title: "DSC01337",
    width: 2048,
  },
  {
    alt: "Ceremonial guard standing in a palace courtyard",
    camera: "Sony ILCE-7M5",
    filename: "DSC01494.jpg",
    height: 2048,
    section: "people",
    title: "DSC01494",
    width: 1365,
  },
  {
    alt: "Two ceremonial guards carrying flags in a palace courtyard",
    camera: "Sony ILCE-7M5",
    filename: "DSC01502.jpg",
    height: 2048,
    section: "people",
    title: "DSC01502",
    width: 1365,
  },
  {
    alt: "Wide neon Korean restaurant corner at night",
    camera: "Sony ILCE-7M5",
    filename: "DSC02083-2.jpg",
    height: 1365,
    section: "street",
    title: "DSC02083-2",
    width: 2048,
  },
  {
    alt: "Pink tulips photographed from below in bright daylight",
    camera: "Sony ILCE-7M5",
    filename: "DSC02130.jpg",
    height: 1365,
    section: "nature",
    title: "DSC02130",
    width: 2048,
  },
  {
    alt: "Small garden bridge surrounded by green foliage",
    camera: "Camera",
    filename: "DSCF0995-2.jpg",
    height: 2048,
    section: "nature",
    title: "DSCF0995-2",
    width: 1365,
  },
  {
    alt: "Lion dance performer beside firecracker smoke",
    camera: "Camera",
    filename: "L1006725-2.jpg",
    height: 1360,
    section: "people",
    title: "L1006725-2",
    width: 2048,
  },
  {
    alt: "Hillside city view at golden hour",
    camera: "Camera",
    filename: "L1008345-2.jpg",
    height: 2048,
    section: "nature",
    title: "L1008345-2",
    width: 1365,
  },
  {
    alt: "Bird of paradise flower in warm backlight",
    camera: "Leica M10-P",
    filename: "L1009385.jpg",
    height: 1365,
    section: "nature",
    title: "L1009385",
    width: 2048,
  },
  {
    alt: "Blue neon city street with vertical signs",
    camera: "Sony ILCE-7M5",
    filename: "best photo.jpg",
    height: 2048,
    section: "street",
    title: "Best Photo",
    width: 1461,
  },
  {
    alt: "Soft close-up of pale pink sakura blossoms",
    camera: "Nikon D3200",
    filename: "sakura close up.jpg",
    height: 1362,
    section: "nature",
    title: "Sakura Close Up",
    width: 2048,
  },
];

const getPhotoSource = (filename: string): string =>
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
  padding: 0 32px 32px;
  text-align: center;
`;

const AvatarButton = styled.button`
  background: transparent;
  border: 0;
  font-size: 0;
  margin: -98px 0 20px;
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
  display: grid;
  gap: 8px;
  grid-auto-flow: dense;
  grid-template-columns: repeat(12, 1fr);
  margin: 0 auto 64px;
  max-width: 1160px;
  padding: 0 16px;
  position: relative;

  @media (width <= 800px) {
    grid-template-columns: repeat(6, 1fr);
  }

  @media (width <= 520px) {
    display: block;
  }
`;

const Figure = styled.figure<{ $portrait: boolean }>`
  grid-column: span ${({ $portrait }) => ($portrait ? 4 : 6)};
  grid-row: span ${({ $portrait }) => ($portrait ? 2 : 1)};
  margin: 0;

  @media (width <= 800px) {
    grid-column: span ${({ $portrait }) => ($portrait ? 3 : 6)};
  }

  @media (width <= 520px) {
    margin-bottom: 8px;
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

      <Header>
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
              title: "DSC02083",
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
        <ProfileName>therealguster</ProfileName>
        <ProfileBio>The minimalist publishing page for photographs</ProfileBio>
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
        </Social>
      </Profile>

      <ContentWrap>
        <h1>Night color, palace light, and quiet bloom</h1>
        <Tags>
          <Tag>Street</Tag>
          <Tag>People</Tag>
          <Tag>Nature</Tag>
        </Tags>
        <p>
          A selected collection sorted from the Downloads gallery into Moul-style
          sections. The cover uses the landscape frame from DSC02083.
        </p>
      </ContentWrap>

      {sections.map((section) => {
        const sectionPhotos = photos.filter((photo) => photo.section === section.id);

        return (
          <div key={section.id}>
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

      <Footer>
        <p>Copyright © therealguster. All Rights Reserved.</p>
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
