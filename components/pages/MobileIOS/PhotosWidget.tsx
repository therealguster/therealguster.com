import { useEffect, useState } from "react";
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

const PauseButton = styled.button`
  align-items: center;
  background: transparent;
  border: 0;
  color: #fff;
  display: flex;
  height: 44px;
  justify-content: center;
  padding: 0;
  position: absolute;
  right: 3px;
  top: 3px;
  width: 44px;
  z-index: 6;

  span {
    align-items: center;
    backdrop-filter: blur(12px);
    background: rgb(0 0 0 / 42%);
    border: 0.5px solid rgb(255 255 255 / 34%);
    border-radius: 50%;
    display: flex;
    font-size: 11px;
    font-weight: 800;
    height: 30px;
    justify-content: center;
    width: 30px;
  }

  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -5px;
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

  small {
    display: block;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.07em;
    margin-bottom: 2px;
    opacity: 86%;
    text-transform: uppercase;
  }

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [previousIndex, setPreviousIndex] = useState<number | undefined>();
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const reducedMotion = useReducedMotion();
  const photoCount = photos.length;
  const photoSignature = photos.map(({ id }) => id).join("|");
  const safeActiveIndex = photoCount === 0 ? 0 : activeIndex % photoCount;

  useEffect(() => {
    setActiveIndex((index) => (photoCount === 0 ? 0 : index % photoCount));
    setPreviousIndex(undefined);
  }, [photoCount, photoSignature]);

  useEffect(() => {
    const updateVisibility = (): void =>
      setPageVisible(document.visibilityState === "visible");

    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);

    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (
      !active ||
      photoCount < 2 ||
      manuallyPaused ||
      reducedMotion ||
      !pageVisible
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setPreviousIndex(safeActiveIndex);
      setActiveIndex((safeActiveIndex + 1) % photoCount);
    }, CAROUSEL_DELAY);

    return () => window.clearTimeout(timer);
  }, [
    active,
    manuallyPaused,
    pageVisible,
    photoCount,
    reducedMotion,
    safeActiveIndex,
  ]);

  useEffect(() => {
    if (previousIndex === undefined) return undefined;

    const timer = window.setTimeout(
      () => setPreviousIndex(undefined),
      CROSSFADE_DURATION + 80
    );

    return () => window.clearTimeout(timer);
  }, [previousIndex]);

  useEffect(() => {
    if (!active || photoCount < 2) return;

    const nextPhoto = photos[(safeActiveIndex + 1) % photoCount];
    const image = new window.Image();

    image.src = nextPhoto.src;
  }, [active, photoCount, photos, safeActiveIndex]);

  const activePhoto = photos[safeActiveIndex];
  const previousPhoto =
    previousIndex === undefined || previousIndex >= photoCount
      ? undefined
      : photos[previousIndex];

  return (
    <WidgetShell>
      <WidgetButton aria-label="Open Photos" onClick={onOpen} type="button">
        {activePhoto ? (
          <>
            {previousPhoto && (
              <PhotoLayer
                $current={false}
                alt=""
                aria-hidden="true"
                decoding="async"
                key={previousPhoto.id}
                src={previousPhoto.src}
              />
            )}
            <PhotoLayer
              $current
              alt=""
              aria-hidden="true"
              decoding="async"
              key={activePhoto.id}
              src={activePhoto.src}
            />
            <Scrim aria-hidden="true" />
            <Caption aria-hidden="true">
              <small>Photos</small>
              <strong>{activePhoto.alt || "Featured photo"}</strong>
            </Caption>
          </>
        ) : (
          <EmptyState aria-hidden="true">
            <i />
            <strong>Photos</strong>
            <small>No photos yet</small>
          </EmptyState>
        )}
      </WidgetButton>
      {photoCount > 1 && !reducedMotion && (
        <PauseButton
          aria-label={
            manuallyPaused ? "Resume photo carousel" : "Pause photo carousel"
          }
          aria-pressed={manuallyPaused}
          onClick={() => setManuallyPaused((paused) => !paused)}
          type="button"
        >
          <span aria-hidden="true">{manuallyPaused ? "▶" : "Ⅱ"}</span>
        </PauseButton>
      )}
    </WidgetShell>
  );
};

export default PhotosWidget;
