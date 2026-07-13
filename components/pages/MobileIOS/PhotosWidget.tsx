import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";

type WidgetPhoto = {
  alt: string;
  id: string;
  src: string;
};

type PhotosWidgetProps = {
  active: boolean;
  onOpen: () => void;
  photos: WidgetPhoto[];
};

const CAROUSEL_DELAY = 5_000;
const CROSSFADE_DURATION = 720;

const shufflePhotoIds = (
  photoIds: string[],
  avoidFirstId?: string
): string[] => {
  const shuffledIds = [...photoIds];

  for (let index = shuffledIds.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));

    [shuffledIds[index], shuffledIds[swapIndex]] = [
      shuffledIds[swapIndex],
      shuffledIds[index],
    ];
  }

  if (
    avoidFirstId &&
    shuffledIds.length > 1 &&
    shuffledIds[0] === avoidFirstId
  ) {
    const swapIndex = 1 + Math.floor(Math.random() * (shuffledIds.length - 1));

    [shuffledIds[0], shuffledIds[swapIndex]] = [
      shuffledIds[swapIndex],
      shuffledIds[0],
    ];
  }

  return shuffledIds;
};

const WidgetShell = styled.div`
  background: #1c1c1e;
  border-radius: 22px;
  box-shadow:
    inset 0 0 0 0.5px rgb(255 255 255 / 24%),
    0 8px 22px rgb(0 0 0 / 24%);
  color: #fff;
  display: block;
  height: clamp(126px, 36vw, 148px);
  overflow: hidden;
  position: relative;
  width: 100%;

  @media (max-height: 700px) {
    border-radius: 20px;
    height: 106px;
  }

  @media (max-height: 620px) {
    border-radius: 16px;
    height: 78px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    border-radius: 14px;
    height: 60px;
  }

  @media (orientation: landscape) and (max-height: 350px) {
    height: 50px;
  }
`;

const WidgetButton = styled.button`
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: inherit;
  color: inherit;
  height: 100%;
  inset: 0;
  overflow: hidden;
  padding: 0;
  position: absolute;
  text-align: left;
  touch-action: manipulation;
  width: 100%;

  &:active {
    transform: scale(0.985);
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 3px #fff;
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    &:active {
      transform: none;
    }
  }
`;

const PhotoLayer = styled.img<{ $current: boolean }>`
  animation: ${({ $current }) =>
    $current
      ? `photos-widget-fade-in ${CROSSFADE_DURATION}ms ease-in-out`
      : "none"};
  height: 100%;
  inset: 0;
  object-fit: cover;
  opacity: 1;
  position: absolute;
  width: 100%;
  z-index: ${({ $current }) => ($current ? 2 : 1)};

  @keyframes photos-widget-fade-in {
    from {
      opacity: 0;
    }

    to {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Scrim = styled.span`
  background: linear-gradient(
    to bottom,
    rgb(0 0 0 / 4%) 30%,
    rgb(0 0 0 / 14%) 62%,
    rgb(0 0 0 / 64%) 100%
  );
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 3;
`;

const Caption = styled.span`
  bottom: 13px;
  display: block;
  left: 15px;
  max-width: calc(100% - 30px);
  pointer-events: none;
  position: absolute;
  right: 15px;
  text-shadow: 0 1px 5px rgb(0 0 0 / 70%);
  z-index: 4;

  strong {
    display: block;
    font-size: 15px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-height: 700px) {
    bottom: 9px;

    strong {
      font-size: 13px;
    }
  }

  @media (orientation: landscape) and (max-height: 500px) {
    bottom: 5px;
    left: 10px;
    right: 10px;

    strong {
      font-size: 11px;
    }
  }
`;

const EmptyState = styled.span`
  align-items: center;
  background:
    radial-gradient(circle at 35% 34%, rgb(255 255 255 / 20%), transparent 28%),
    linear-gradient(145deg, #837adf, #3976c9 48%, #55b5c3);
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: center;
  position: absolute;

  i {
    background: rgb(255 255 255 / 22%);
    border: 2px solid rgb(255 255 255 / 88%);
    border-radius: 50%;
    height: 35px;
    margin-bottom: 9px;
    position: relative;
    width: 35px;

    &::before,
    &::after {
      background: rgb(255 255 255 / 88%);
      border-radius: 999px;
      content: "";
      left: 50%;
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
    }

    &::before {
      height: 5px;
      width: 22px;
    }

    &::after {
      height: 22px;
      width: 5px;
    }
  }

  strong {
    font-size: 15px;
    font-style: normal;
    font-weight: 600;
  }

  small {
    font-size: 11px;
    margin-top: 2px;
    opacity: 78%;
  }
`;

const useReducedMotion = (): boolean => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = (): void => setReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
};

const PhotosWidget = ({
  active,
  onOpen,
  photos,
}: PhotosWidgetProps): React.ReactElement => {
  const [photoOrder, setPhotoOrder] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousPhotoId, setPreviousPhotoId] = useState<string | undefined>();
  const [pageVisible, setPageVisible] = useState(true);
  const reducedMotion = useReducedMotion();
  const photoCount = photos.length;
  const photoIds = useMemo(() => photos.map(({ id }) => id), [photos]);
  const carouselPhotos = useMemo(() => {
    const orderedPhotos = photoOrder
      .map((photoId) => photos.find(({ id }) => id === photoId))
      .filter(Boolean) as WidgetPhoto[];

    return orderedPhotos.length === photoCount ? orderedPhotos : photos;
  }, [photoCount, photoOrder, photos]);
  const safeActiveIndex = photoCount === 0 ? 0 : activeIndex % photoCount;

  useEffect(() => {
    setPhotoOrder(shufflePhotoIds(photoIds));
    setActiveIndex(0);
    setPreviousPhotoId(undefined);
  }, [photoIds]);

  useEffect(() => {
    const updateVisibility = (): void =>
      setPageVisible(document.visibilityState === "visible");

    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);

    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    let timer: number | undefined;

    if (active && photoCount >= 2 && !reducedMotion && pageVisible) {
      timer = window.setTimeout(() => {
        const currentPhoto = carouselPhotos[safeActiveIndex];

        setPreviousPhotoId(currentPhoto.id);

        if (safeActiveIndex < photoCount - 1) {
          setActiveIndex(safeActiveIndex + 1);
          return;
        }

        setPhotoOrder(
          shufflePhotoIds(
            carouselPhotos.map(({ id }) => id),
            currentPhoto.id
          )
        );
        setActiveIndex(0);
      }, CAROUSEL_DELAY);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [
    active,
    carouselPhotos,
    pageVisible,
    photoCount,
    reducedMotion,
    safeActiveIndex,
  ]);

  useEffect(() => {
    let timer: number | undefined;

    if (previousPhotoId !== undefined) {
      timer = window.setTimeout(
        () => setPreviousPhotoId(undefined),
        CROSSFADE_DURATION + 80
      );
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [previousPhotoId]);

  useEffect(() => {
    if (!active || photoCount < 2) return;

    const nextPhoto = carouselPhotos[(safeActiveIndex + 1) % photoCount];
    const image = new window.Image();

    image.src = nextPhoto.src;
  }, [active, carouselPhotos, photoCount, safeActiveIndex]);

  const activePhoto = carouselPhotos[safeActiveIndex];
  const previousPhoto =
    previousPhotoId === undefined
      ? undefined
      : photos.find(({ id }) => id === previousPhotoId);

  return (
    <WidgetShell>
      <WidgetButton aria-label="Open Photos" onClick={onOpen} type="button">
        {activePhoto ? (
          <>
            {previousPhoto && (
              <PhotoLayer
                key={previousPhoto.id}
                $current={false}
                alt=""
                aria-hidden="true"
                decoding="async"
                src={previousPhoto.src}
              />
            )}
            <PhotoLayer
              key={activePhoto.id}
              alt=""
              aria-hidden="true"
              decoding="async"
              src={activePhoto.src}
              $current
            />
            <Scrim aria-hidden="true" />
            <Caption aria-hidden="true">
              <strong>{activePhoto.alt || "Featured photo"}</strong>
            </Caption>
          </>
        ) : (
          <EmptyState aria-hidden="true">
            <i />
            <strong>No photos yet</strong>
            <small>Open Photos</small>
          </EmptyState>
        )}
      </WidgetButton>
    </WidgetShell>
  );
};

export default PhotosWidget;
