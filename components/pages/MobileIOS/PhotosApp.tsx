import styled from "styled-components";
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type SectionId } from "pages/photography";
import {
  getMobilePhotoSource,
  mobilePhotos as photos,
  mobilePhotoSections as sections,
} from "components/pages/MobileIOS/photoLibrary";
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

type ViewerSwipe = {
  pointerId?: number;
  startX: number;
  startY: number;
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
    align-items: center;
    background: transparent;
    color: #78787d;
    display: flex;
    flex: 1;
    flex-direction: column;
    font: inherit;
    font-size: 11px;
    min-height: 44px;
    min-width: 64px;

    &[aria-current="page"] {
      color: #007aff;
    }

    svg {
      display: block;
      height: 25px;
      margin-bottom: 2px;
      overflow: visible;
      width: 27px;
    }
  }
`;

const LibraryIcon = (): React.ReactElement => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 28 28">
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.85"
    >
      <rect height="15.5" rx="2.35" width="17.5" x="5.25" y="4.1" />
      <path d="M8.6 22.4h10.8c2.45 0 3.55-1.1 3.55-3.55V8.7" />
      <path d="m7.55 16.45 3.65-3.8 2.55 2.55 2.15-2.1 4.25 4.45" />
    </g>
    <circle cx="17.75" cy="8.9" fill="currentColor" r="1.45" />
  </svg>
);

const AlbumsIcon = (): React.ReactElement => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 28 28">
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.85"
    >
      <path d="M8.9 3.85h10.45c2.2 0 3.35 1.15 3.35 3.35v10.35" />
      <path d="M6.35 6.25H18.8c2.05 0 3.1 1.05 3.1 3.1V19" />
      <rect height="14.5" rx="2.4" width="17.5" x="3.8" y="8.45" />
    </g>
  </svg>
);

const CameraIcon = (): React.ReactElement => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 28 28">
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.85"
    >
      <path d="M4.1 9.05c0-1.55.9-2.45 2.45-2.45h2.2l1.25-2h8l1.25 2h2.2c1.55 0 2.45.9 2.45 2.45v10.3c0 1.55-.9 2.45-2.45 2.45H6.55c-1.55 0-2.45-.9-2.45-2.45z" />
      <circle cx="14" cy="14.15" r="4.25" />
    </g>
    <circle cx="20.65" cy="9.85" fill="currentColor" r="1.05" />
  </svg>
);

const Viewer = styled.div`
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  inset: 0;
  padding: calc(max(44px, env(safe-area-inset-top)) + 8px) 0
    calc(20px + env(safe-area-inset-bottom));
  position: fixed;
  touch-action: pan-y;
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

const ViewerImage = styled.img<{ $direction: -1 | 0 | 1 }>`
  animation: ${({ $direction }) =>
      $direction < 0
        ? "viewer-photo-from-left"
        : $direction > 0
          ? "viewer-photo-from-right"
          : "viewer-photo-open"}
    190ms cubic-bezier(0.22, 0.75, 0.24, 1);
  flex: 1;
  min-height: 0;
  object-fit: contain;
  user-select: none;
  width: 100%;
  -webkit-user-drag: none;

  @keyframes viewer-photo-from-left {
    from {
      opacity: 45%;
      transform: translateX(-14%);
    }
  }

  @keyframes viewer-photo-from-right {
    from {
      opacity: 45%;
      transform: translateX(14%);
    }
  }

  @keyframes viewer-photo-open {
    from {
      opacity: 65%;
      transform: scale(0.985);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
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
  const [swipeDirection, setSwipeDirection] = useState<-1 | 0 | 1>(0);
  const viewerSwipe = useRef<ViewerSwipe>({ startX: 0, startY: 0 });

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
        alt: `Guest flick ${index + 1}`,
        capturedPhoto: photo,
        id: photo.id,
        src: photo.url,
        title: "Guest Flick",
      })),
      ...photos.map((photo) => ({
        alt: photo.alt,
        camera: photo.camera,
        id: photo.filename,
        src: getMobilePhotoSource(photo),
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
  const selectedIndex = selected
    ? visibleItems.findIndex(({ id }) => id === selected.id)
    : -1;
  const selectAdjacentPhoto = (direction: -1 | 1): void => {
    if (selectedIndex < 0) return;

    const nextItem = visibleItems[selectedIndex + direction];

    if (!nextItem) return;
    setSwipeDirection(direction);
    setSelected(nextItem);
  };
  const beginViewerSwipe = (event: ReactPointerEvent<HTMLDivElement>): void => {
    if (!event.isPrimary || event.button !== 0) return;

    viewerSwipe.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const finishViewerSwipe = (
    event: ReactPointerEvent<HTMLDivElement>
  ): void => {
    if (viewerSwipe.current.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - viewerSwipe.current.startX;
    const deltaY = event.clientY - viewerSwipe.current.startY;

    viewerSwipe.current.pointerId = undefined;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.15) {
      return;
    }

    selectAdjacentPhoto(deltaX < 0 ? 1 : -1);
  };
  const cancelViewerSwipe = (): void => {
    viewerSwipe.current.pointerId = undefined;
  };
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
          Guest Flicks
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
              onClick={() => {
                setSwipeDirection(0);
                setSelected(item);
              }}
              type="button"
            >
              <img alt={item.alt} loading="lazy" src={item.src} />
              {item.capturedPhoto && <span>GUEST</span>}
            </button>
          ))}
        </PhotoGrid>
      ) : (
        <EmptyLibrary>
          <strong>No Guest Flicks Yet</strong>
          Photos taken or uploaded here will appear in Guest Flicks.
        </EmptyLibrary>
      )}
      <PhotosTabs>
        <button
          aria-current={filter === "all" ? "page" : undefined}
          onClick={() => setFilter("all")}
          type="button"
        >
          <LibraryIcon />
          Library
        </button>
        <button
          aria-current={filter === "captures" ? "page" : undefined}
          onClick={() => setFilter("captures")}
          type="button"
        >
          <AlbumsIcon />
          Albums
        </button>
        <button onClick={onOpenCamera} type="button">
          <CameraIcon />
          Camera
        </button>
      </PhotosTabs>
      {selected && (
        <Viewer
          aria-label={`${selected.title}, ${selectedIndex + 1} of ${visibleItems.length}`}
          onPointerCancel={cancelViewerSwipe}
          onPointerDown={beginViewerSwipe}
          onPointerUp={finishViewerSwipe}
          role="dialog"
        >
          <header>
            <button onClick={() => setSelected(undefined)} type="button">
              ‹ Photos
            </button>
            <button onClick={() => sharePhoto(selected)} type="button">
              Share
            </button>
          </header>
          <ViewerImage
            key={selected.id}
            $direction={swipeDirection}
            alt={selected.alt}
            src={selected.src}
          />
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
