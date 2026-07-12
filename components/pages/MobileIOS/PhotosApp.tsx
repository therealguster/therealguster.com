import styled from "styled-components";
import { useEffect, useMemo, useState } from "react";
import {
  getPhotoSource,
  photos,
  sections,
  type SectionId,
} from "pages/photography";
import { type CapturedPhoto } from "components/pages/MobileIOS/useCapturedPhotos";

type PhotosAppProps = {
  capturedPhotos: CapturedPhoto[];
  deletePhoto: (id: string) => Promise<void>;
  onClose: () => void;
  onOpenCamera: () => void;
  onViewerChange: (open: boolean) => void;
};

type GalleryItem = {
  alt: string;
  camera?: string;
  capturedPhoto?: CapturedPhoto;
  id: string;
  src: string;
  title: string;
};

const Photos = styled.section`
  animation: photos-open 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  background: #fff;
  color: #111;
  inset: 0;
  overflow-y: auto;
  padding: calc(max(44px, env(safe-area-inset-top)) + 12px) 14px
    calc(78px + env(safe-area-inset-bottom));
  position: fixed;
  z-index: 20;

  @keyframes photos-open {
    from {
      opacity: 0;
      transform: scale(0.88) translateY(18px);
    }

    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const PhotosHeader = styled.header`
  margin-bottom: 15px;

  nav {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin-bottom: 17px;

    button {
      background: transparent;
      color: #087cff;
      font: inherit;
      font-size: 16px;
    }
  }

  h1 {
    font-size: 32px;
    letter-spacing: -0.035em;
  }
`;

const Filters = styled.nav`
  display: flex;
  gap: 8px;
  margin: 0 -14px 14px;
  overflow-x: auto;
  padding: 0 14px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  button {
    background: #eeeef0;
    border-radius: 999px;
    color: #222;
    flex: 0 0 auto;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    padding: 8px 13px;

    &[aria-pressed="true"] {
      background: #1c1c1e;
      color: #fff;
    }
  }
`;

const PhotoGrid = styled.div`
  display: grid;
  gap: 2px;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  button {
    aspect-ratio: 1;
    background: #e9e9eb;
    overflow: hidden;
    position: relative;

    img {
      height: 100%;
      object-fit: cover;
      width: 100%;
    }

    span {
      background: rgb(0 0 0 / 62%);
      border-radius: 999px;
      bottom: 5px;
      color: #fff;
      font-size: 9px;
      left: 5px;
      padding: 3px 6px;
      position: absolute;
    }
  }
`;

const EmptyLibrary = styled.div`
  color: #777;
  padding: 70px 25px;
  text-align: center;

  strong {
    color: #222;
    display: block;
    font-size: 21px;
    margin-bottom: 8px;
  }
`;

const PhotosTabs = styled.footer`
  align-items: center;
  backdrop-filter: blur(20px);
  background: rgb(250 250 252 / 88%);
  border-top: 1px solid rgb(0 0 0 / 8%);
  bottom: 0;
  display: flex;
  height: calc(78px + env(safe-area-inset-bottom));
  justify-content: space-around;
  left: 0;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));
  position: fixed;
  right: 0;
  z-index: 22;

  button {
    background: transparent;
    color: #78787d;
    font: inherit;
    font-size: 11px;

    &:first-child {
      color: #087cff;
    }

    span {
      display: block;
      font-size: 21px;
      margin-bottom: 2px;
    }
  }
`;

const Viewer = styled.div`
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  inset: 0;
  padding: calc(max(44px, env(safe-area-inset-top)) + 8px) 0
    calc(20px + env(safe-area-inset-bottom));
  position: fixed;
  z-index: 26;

  header {
    align-items: center;
    display: flex;
    justify-content: space-between;
    padding: 0 15px 12px;

    button {
      background: transparent;
      color: #fff;
      font: inherit;
      font-size: 16px;
      min-width: 44px;
    }
  }

  > img {
    flex: 1;
    min-height: 0;
    object-fit: contain;
    width: 100%;
  }

  footer {
    align-items: center;
    display: flex;
    justify-content: space-between;
    padding: 14px 18px 0;

    div {
      min-width: 0;

      strong,
      span {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      span {
        color: #aaa;
        font-size: 12px;
        margin-top: 3px;
      }
    }

    button {
      background: #262628;
      border-radius: 50%;
      color: #fff;
      flex: 0 0 42px;
      font-size: 19px;
      height: 42px;
      margin-left: 12px;
    }
  }
`;

const PhotosApp = ({
  capturedPhotos,
  deletePhoto,
  onClose,
  onOpenCamera,
  onViewerChange,
}: PhotosAppProps): React.ReactElement => {
  const [filter, setFilter] = useState<"all" | "captures" | SectionId>("all");
  const [selected, setSelected] = useState<GalleryItem>();

  useEffect(() => {
    onViewerChange(Boolean(selected));
  }, [onViewerChange, selected]);

  useEffect(
    () => () => {
      onViewerChange(false);
    },
    [onViewerChange]
  );
  const galleryItems = useMemo<GalleryItem[]>(
    () => [
      ...capturedPhotos.map((photo, index) => ({
        alt: `Camera capture ${index + 1}`,
        capturedPhoto: photo,
        id: photo.id,
        src: photo.url,
        title: "Camera Photo",
      })),
      ...photos.map((photo) => ({
        alt: photo.alt,
        camera: photo.camera,
        id: photo.filename,
        src: getPhotoSource(photo.filename),
        title: photo.title,
      })),
    ],
    [capturedPhotos]
  );
  const visibleItems = useMemo(() => {
    if (filter === "all") return galleryItems;
    if (filter === "captures") {
      return galleryItems.filter(({ capturedPhoto }) => capturedPhoto);
    }

    const sectionFiles = new Set(
      photos
        .filter(({ section }) => section === filter)
        .map(({ filename }) => filename)
    );

    return galleryItems.filter(({ id }) => sectionFiles.has(id));
  }, [filter, galleryItems]);
  const sharePhoto = async (item: GalleryItem): Promise<void> => {
    try {
      if (item.capturedPhoto && navigator.share) {
        const file = new File(
          [item.capturedPhoto.blob],
          `IMG_${item.capturedPhoto.createdAt}.jpg`,
          { type: item.capturedPhoto.blob.type || "image/jpeg" }
        );

        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: item.title });
          return;
        }
      }

      await navigator.share?.({ title: item.title, url: item.src });
    } catch {
      // Ignore a cancelled or unsupported share action.
    }
  };

  return (
    <Photos aria-label="Photos">
      <PhotosHeader>
        <nav>
          <button onClick={onClose} type="button">
            ‹ Home
          </button>
          <button type="button">Select</button>
        </nav>
        <h1>Photos</h1>
      </PhotosHeader>
      <Filters aria-label="Photo albums">
        <button
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
          type="button"
        >
          All Photos
        </button>
        <button
          aria-pressed={filter === "captures"}
          onClick={() => setFilter("captures")}
          type="button"
        >
          Camera
        </button>
        {sections.map(({ id, title }) => (
          <button
            key={id}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            type="button"
          >
            {title}
          </button>
        ))}
      </Filters>
      {visibleItems.length > 0 ? (
        <PhotoGrid>
          {visibleItems.map((item) => (
            <button
              key={item.id}
              aria-label={`Open ${item.title}`}
              onClick={() => setSelected(item)}
              type="button"
            >
              <img alt={item.alt} loading="lazy" src={item.src} />
              {item.capturedPhoto && <span>CAMERA</span>}
            </button>
          ))}
        </PhotoGrid>
      ) : (
        <EmptyLibrary>
          <strong>No Camera Photos</strong>
          Photos taken with the Camera app will appear here.
        </EmptyLibrary>
      )}
      <PhotosTabs>
        <button onClick={() => setFilter("all")} type="button">
          <span>▦</span>Library
        </button>
        <button onClick={() => setFilter("captures")} type="button">
          <span>□</span>Albums
        </button>
        <button onClick={onOpenCamera} type="button">
          <span>⌕</span>Camera
        </button>
      </PhotosTabs>
      {selected && (
        <Viewer aria-label={selected.title} role="dialog">
          <header>
            <button onClick={() => setSelected(undefined)} type="button">
              ‹ Photos
            </button>
            <button onClick={() => sharePhoto(selected)} type="button">
              Share
            </button>
          </header>
          <img alt={selected.alt} src={selected.src} />
          <footer>
            <div>
              <strong>{selected.title}</strong>
              <span>
                {selected.capturedPhoto
                  ? new Date(selected.capturedPhoto.createdAt).toLocaleString()
                  : selected.camera}
              </span>
            </div>
            {selected.capturedPhoto && (
              <button
                aria-label="Delete Photo"
                onClick={async () => {
                  await deletePhoto(selected.capturedPhoto?.id || "");
                  setSelected(undefined);
                }}
                type="button"
              >
                ⌫
              </button>
            )}
          </footer>
        </Viewer>
      )}
    </Photos>
  );
};

export default PhotosApp;
