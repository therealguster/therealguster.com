import styled from "styled-components";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import CalendarApp from "components/pages/MobileIOS/CalendarApp";
import CameraApp from "components/pages/MobileIOS/CameraApp";
import IOSStatusBar from "components/pages/MobileIOS/IOSStatusBar";
import PhotosApp from "components/pages/MobileIOS/PhotosApp";
import SafariApp from "components/pages/MobileIOS/SafariApp";
import useCapturedPhotos from "components/pages/MobileIOS/useCapturedPhotos";

const NotesApp = dynamic(() => import("components/pages/MobileIOS/NotesApp"), {
  ssr: false,
});

type InternalApp =
  | "calendar"
  | "camera"
  | "home"
  | "notes"
  | "photos"
  | "safari";
type AppId = Exclude<InternalApp, "home">;
type AppMotion =
  | "active"
  | "dragging"
  | "minimizing"
  | "restoring"
  | "switcher";

const APP_NAMES: Record<AppId, string> = {
  calendar: "Calendar",
  camera: "Camera",
  notes: "Notes",
  photos: "Photos",
  safari: "Safari",
};

const Shell = styled.main`
  background: #081024;
  color: #fff;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue",
    sans-serif;
  font-synthesis: none;
  inset: 0;
  overflow: hidden;
  position: fixed;
  -webkit-font-smoothing: antialiased;
`;

const Wallpaper = styled.section`
  background-color: #1a1717;
  background-image: url("/System/Wallpapers/ios-family.jpg");
  background-position: 47% center;
  background-repeat: no-repeat;
  background-size: cover;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  padding: calc(max(48px, env(safe-area-inset-top)) + 12px) 20px
    calc(12px + env(safe-area-inset-bottom));
  position: relative;

  &::before {
    background: linear-gradient(
      to bottom,
      rgb(0 0 0 / 19%),
      rgb(0 0 0 / 7%) 34%,
      rgb(0 0 0 / 22%) 76%,
      rgb(0 0 0 / 32%)
    );
    content: "";
    inset: 0;
    pointer-events: none;
    position: absolute;
  }
`;

const DynamicIsland = styled.div`
  background: #000;
  border-radius: 999px;
  height: 30px;
  left: 50%;
  position: fixed;
  top: max(8px, calc(env(safe-area-inset-top) - 50px));
  transform: translateX(-50%);
  width: 102px;
  z-index: 101;

  &::after {
    background: #17202e;
    border: 2px solid #07090d;
    border-radius: 50%;
    content: "";
    height: 8px;
    position: absolute;
    right: 10px;
    top: 9px;
    width: 8px;
  }
`;

const Widget = styled.section`
  backdrop-filter: blur(24px);
  background: linear-gradient(145deg, rgb(18 18 20 / 76%), rgb(35 35 38 / 58%));
  border: 0.5px solid rgb(255 255 255 / 25%);
  border-radius: 24px;
  box-shadow: 0 14px 30px rgb(0 0 0 / 16%);
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 126px;
  padding: 18px;
  position: relative;
  z-index: 1;

  h2 {
    font-size: 23px;
    font-weight: 700;
    letter-spacing: -0.035em;
    line-height: 1.08;
    margin: 0;
    max-width: 285px;
  }

  strong {
    display: block;
    font-size: 14px;
    font-weight: 600;
    margin-top: 13px;
  }

  span {
    color: rgb(255 255 255 / 72%);
    display: block;
    font-size: 12px;
    margin-top: 2px;
  }
`;

const Apps = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 60px);
  justify-content: space-between;
  margin-top: 25px;
  position: relative;
  row-gap: 22px;
  z-index: 1;
`;

const App = styled.a`
  align-items: center;
  color: #fff;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 6px;
  min-width: 0;
  text-align: center;
  text-decoration: none;
  text-shadow: 0 1px 3px rgb(0 0 0 / 70%);
  touch-action: manipulation;

  &:active {
    opacity: 65%;
    transform: scale(0.94);
  }

  > span:last-child {
    max-width: 76px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const AppButton = styled(App).attrs({ as: "button", type: "button" })`
  background: transparent;
  font-family: inherit;
`;

const IconTile = styled.span<{ $background?: string }>`
  align-items: center;
  background: ${({ $background }) => $background || "#fff"};
  border-radius: 22%;
  box-shadow:
    inset 0 0 0 0.5px rgb(0 0 0 / 12%),
    0 2px 8px rgb(0 0 0 / 18%);
  display: flex;
  height: 60px;
  justify-content: center;
  overflow: hidden;
  position: relative;
  width: 60px;

  img {
    display: block;
    height: 100%;
    object-fit: contain;
    width: 100%;
  }
`;

const BrandIconTile = styled(IconTile)`
  background: transparent;
  box-shadow: 0 2px 8px rgb(0 0 0 / 22%);

  img {
    border-radius: inherit;
    object-fit: cover;
    transform: scale(1.025);
  }
`;

const AppIconFrame = styled.span`
  display: block;
  height: 60px;
  position: relative;
  width: 60px;
`;

const NotificationBadge = styled.span`
  align-items: center;
  background: #ff3b30;
  border-radius: 999px;
  box-shadow: 0 1px 4px rgb(0 0 0 / 38%);
  color: #fff;
  display: flex;
  font-size: 12px;
  font-weight: 700;
  height: 21px;
  justify-content: center;
  line-height: 1;
  min-width: 21px;
  padding: 0 5px;
  position: absolute;
  right: -7px;
  text-shadow: none;
  top: -7px;
  z-index: 4;
`;

const PhotosAsset = styled.img`
  height: 52px !important;
  object-fit: contain !important;
  width: 52px !important;
`;

const CalendarIcon = styled.span`
  background: #fff;
  color: #111;
  height: 100%;
  padding-top: 5px;
  text-align: center;
  width: 100%;

  small {
    color: #ff3b30;
    display: block;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.035em;
    line-height: 1;
    text-transform: uppercase;
  }

  strong {
    display: block;
    font-size: 35px;
    font-weight: 350;
    letter-spacing: -0.06em;
    line-height: 1.05;
  }
`;

const SafariGlyph = styled.span`
  background:
    radial-gradient(circle, #fff 0 4%, transparent 5%),
    radial-gradient(circle, #5ac8fa 0 60%, #f8fcff 61% 67%, #168cff 68%);
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 86 184 / 28%);
  height: 54px;
  position: relative;
  width: 54px;

  &::after {
    background: linear-gradient(to bottom, #f43f5e 0 48%, #fff 49% 100%);
    clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
    content: "";
    height: 42px;
    left: 50%;
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%) rotate(45deg);
    width: 11px;
  }
`;

const Dock = styled.nav`
  backdrop-filter: blur(28px) saturate(140%);
  background: rgb(255 255 255 / 22%);
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 30px;
  bottom: calc(23px + env(safe-area-inset-bottom));
  box-shadow: 0 12px 35px rgb(0 0 0 / 18%);
  display: flex;
  justify-content: space-between;
  left: 18px;
  padding: 11px 18px;
  position: absolute;
  right: 18px;
  z-index: 2;

  ${App} {
    gap: 0;

    > span:last-child {
      display: none;
    }
  }
`;

const PageDots = styled.div`
  bottom: calc(116px + env(safe-area-inset-bottom));
  display: flex;
  gap: 6px;
  left: 50%;
  position: absolute;
  transform: translateX(-50%);
  z-index: 2;

  span {
    background: rgb(255 255 255 / 48%);
    border-radius: 50%;
    height: 6px;
    width: 6px;

    &:first-child {
      background: #fff;
    }
  }
`;

const AppStage = styled.div<{
  $motion: AppMotion;
  $progress: number;
}>`
  background: #000;
  border-radius: ${({ $motion, $progress }) => {
    if ($motion === "switcher" || $motion === "minimizing") return "42px";
    if ($motion === "dragging") return `${Math.round($progress * 42)}px`;

    return "0";
  }};
  box-shadow: ${({ $motion }) =>
    $motion === "switcher" ? "0 24px 70px rgb(0 0 0 / 52%)" : "none"};
  inset: 0;
  opacity: ${({ $motion }) => ($motion === "minimizing" ? 0 : 1)};
  overflow: hidden;
  pointer-events: ${({ $motion }) =>
    $motion === "switcher" || $motion === "minimizing" ? "none" : "auto"};
  position: fixed;
  transform: ${({ $motion, $progress }) => {
    if ($motion === "minimizing") {
      return "translate3d(0, 42vh, 0) scale(0.12)";
    }

    if ($motion === "switcher") {
      return "translate3d(0, -2vh, 0) scale(0.82)";
    }

    if ($motion === "dragging") {
      return `translate3d(0, ${Math.round(
        $progress * -18
      )}px, 0) scale(${1 - $progress * 0.14})`;
    }

    return "translate3d(0, 0, 0) scale(1)";
  }};
  transform-origin: 50% 92%;
  transition: ${({ $motion }) =>
    $motion === "dragging"
      ? "none"
      : "border-radius 380ms cubic-bezier(.22,.78,.12,1), box-shadow 380ms ease, opacity 330ms ease, transform 380ms cubic-bezier(.22,.78,.12,1)"};
  will-change: border-radius, opacity, transform;
  z-index: 30;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const SwitcherBackdrop = styled.button`
  backdrop-filter: blur(14px) saturate(115%);
  background: rgb(0 0 0 / 30%);
  inset: 0;
  position: fixed;
  z-index: 24;
`;

const SwitcherCardButton = styled.button`
  background: transparent;
  border-radius: 42px;
  bottom: 3%;
  left: 8%;
  position: fixed;
  right: 8%;
  top: 14%;
  z-index: 32;

  &:focus-visible {
    box-shadow: 0 0 0 3px #0a84ff;
  }
`;

const SwitcherHint = styled.div`
  bottom: calc(54px + env(safe-area-inset-bottom));
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  left: 50%;
  pointer-events: none;
  position: fixed;
  text-shadow: 0 1px 4px #000;
  transform: translateX(-50%);
  white-space: nowrap;
  z-index: 34;
`;

const HomeGesture = styled.button<{ $dark: boolean; $progress: number }>`
  background: transparent;
  bottom: 0;
  height: calc(31px + env(safe-area-inset-bottom));
  left: 0;
  position: fixed;
  right: 0;
  touch-action: none;
  z-index: 180;

  &::after {
    background: ${({ $dark }) =>
      $dark ? "rgb(0 0 0 / 88%)" : "rgb(255 255 255 / 92%)"};
    border-radius: 999px;
    bottom: calc(6px + env(safe-area-inset-bottom));
    content: "";
    height: 5px;
    left: 50%;
    position: absolute;
    transform: translateX(-50%)
      translateY(${({ $progress }) => `${Math.round($progress * -5)}px`});
    transition:
      transform 120ms ease,
      width 120ms ease;
    width: ${({ $progress }) => `${132 + Math.round($progress * 12)}px`};
  }
`;

const MobileIOS = (): React.ReactElement => {
  const [activeApp, setActiveApp] = useState<InternalApp>("home");
  const [appMotion, setAppMotion] = useState<AppMotion>("active");
  const [dragProgress, setDragProgress] = useState(0);
  const [lastApp, setLastApp] = useState<AppId>();
  const [now, setNow] = useState(() => new Date());
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  const animationTimer = useRef<number | undefined>(undefined);
  const holdTimer = useRef<number | undefined>(undefined);
  const gesture = useRef({
    held: false,
    lastY: 0,
    pointerId: -1,
    startX: 0,
    startY: 0,
  });
  const { addPhoto, capturedPhotos, deletePhoto } = useCapturedPhotos();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (animationTimer.current) window.clearTimeout(animationTimer.current);
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
    };
  }, []);

  const time = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit",
      }).format(now),
    [now]
  );
  const date = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "long",
        weekday: "long",
      }).format(now),
    [now]
  );
  const calendarWeekday = useMemo(
    () => new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(now),
    [now]
  );
  const clearHoldTimer = (): void => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = undefined;
  };
  const clearAnimationTimer = (): void => {
    if (animationTimer.current) window.clearTimeout(animationTimer.current);
    animationTimer.current = undefined;
  };
  const openApp = (app: AppId): void => {
    clearAnimationTimer();
    clearHoldTimer();
    setActiveApp(app);
    if (app !== "photos") setPhotoViewerOpen(false);
    setLastApp(app);
    setAppMotion("active");
    setDragProgress(0);
  };
  const minimizeActiveApp = (): void => {
    if (activeApp === "home") return;

    clearAnimationTimer();
    clearHoldTimer();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setLastApp(activeApp);
    setDragProgress(1);
    setAppMotion("minimizing");
    animationTimer.current = window.setTimeout(() => {
      setActiveApp("home");
      setAppMotion("active");
      setDragProgress(0);
    }, 380);
  };
  const showAppSwitcher = (): void => {
    if (activeApp === "home") return;

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    gesture.current.held = true;
    setLastApp(activeApp);
    setDragProgress(0);
    setAppMotion("switcher");
  };
  const restoreSwitcherApp = (): void => {
    clearAnimationTimer();
    setAppMotion("restoring");
    animationTimer.current = window.setTimeout(
      () => setAppMotion("active"),
      380
    );
  };
  const startHomeGesture = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    if (
      !event.isPrimary ||
      activeApp === "home" ||
      appMotion === "switcher" ||
      appMotion === "minimizing"
    ) {
      return;
    }

    clearAnimationTimer();
    clearHoldTimer();
    gesture.current = {
      held: false,
      lastY: event.clientY,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragProgress(0);
    setAppMotion("dragging");
  };
  const moveHomeGesture = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    if (
      event.pointerId !== gesture.current.pointerId ||
      activeApp === "home" ||
      gesture.current.held
    ) {
      return;
    }

    const horizontalDistance = Math.abs(event.clientX - gesture.current.startX);
    const upwardDistance = Math.max(0, gesture.current.startY - event.clientY);

    if (horizontalDistance > upwardDistance * 1.2) {
      clearHoldTimer();
      return;
    }

    setDragProgress(Math.min(1, upwardDistance / 190));
    if (upwardDistance < 48) {
      clearHoldTimer();
      gesture.current.lastY = event.clientY;
      return;
    }

    if (Math.abs(gesture.current.lastY - event.clientY) > 4) {
      clearHoldTimer();
      gesture.current.lastY = event.clientY;
      holdTimer.current = window.setTimeout(showAppSwitcher, 240);
    }
  };
  const finishHomeGesture = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    if (event.pointerId !== gesture.current.pointerId) return;

    const upwardDistance = gesture.current.startY - event.clientY;
    const held = gesture.current.held;

    gesture.current.pointerId = -1;
    clearHoldTimer();
    if (held) return;

    if (upwardDistance >= 58) {
      minimizeActiveApp();
      return;
    }

    setDragProgress(0);
    setAppMotion("restoring");
    clearAnimationTimer();
    animationTimer.current = window.setTimeout(
      () => setAppMotion("active"),
      380
    );
  };
  const cancelHomeGesture = (): void => {
    if (gesture.current.pointerId === -1) return;

    clearHoldTimer();
    gesture.current.pointerId = -1;
    if (gesture.current.held) return;

    setDragProgress(0);
    setAppMotion("restoring");
    clearAnimationTimer();
    animationTimer.current = window.setTimeout(
      () => setAppMotion("active"),
      380
    );
  };
  const darkStatusBar =
    activeApp !== "home" &&
    appMotion !== "switcher" &&
    appMotion !== "minimizing" &&
    ((activeApp === "photos" && !photoViewerOpen) || activeApp === "calendar");

  return (
    <Shell aria-label="Andrew Gu iOS portfolio">
      <IOSStatusBar dark={darkStatusBar} time={time} />
      <DynamicIsland aria-hidden="true" />

      <Wallpaper>
        <Widget>
          <h2>Hi, this is my personal website :))</h2>
          <strong>Andrew Gu</strong>
          <span>{date}</span>
        </Widget>
        <Apps aria-label="Apps">
          <App
            aria-label="LinkedIn, 2 notifications"
            href="https://www.linkedin.com/in/andrew-gu-b32348372/"
            rel="noreferrer"
            target="_blank"
          >
            <AppIconFrame>
              <BrandIconTile>
                <img alt="" src="/System/Icons/linkedin.png" />
              </BrandIconTile>
              <NotificationBadge aria-hidden="true">2</NotificationBadge>
            </AppIconFrame>
            <span>LinkedIn</span>
          </App>
          <App
            aria-label="Instagram, 5 notifications"
            href="https://www.instagram.com/klangersmedia/"
            rel="noreferrer"
            target="_blank"
          >
            <AppIconFrame>
              <BrandIconTile>
                <img alt="" src="/System/Icons/instagram-mobile.png" />
              </BrandIconTile>
              <NotificationBadge aria-hidden="true">5</NotificationBadge>
            </AppIconFrame>
            <span>Instagram</span>
          </App>
          <App
            href="https://www.youtube.com/@andrewg6031"
            rel="noreferrer"
            target="_blank"
          >
            <BrandIconTile>
              <img alt="" src="/System/Icons/ios-youtube.png" />
            </BrandIconTile>
            <span>YouTube</span>
          </App>
          <AppButton aria-label="Notes" onClick={() => openApp("notes")}>
            <BrandIconTile>
              <img alt="" src="/System/Icons/ios-notes.png" />
            </BrandIconTile>
            <span>Notes</span>
          </AppButton>
          <AppButton aria-label="Calendar" onClick={() => openApp("calendar")}>
            <IconTile $background="#fff">
              <CalendarIcon aria-hidden="true">
                <small>{calendarWeekday}</small>
                <strong>{now.getDate()}</strong>
              </CalendarIcon>
            </IconTile>
            <span>Calendar</span>
          </AppButton>
          <App href="https://competopia.ai" rel="noreferrer" target="_blank">
            <IconTile $background="#080808">
              <img alt="" src="/System/Icons/competopia-mobile.png" />
            </IconTile>
            <span>Competopia</span>
          </App>
          <App href="https://theklangers.com" rel="noreferrer" target="_blank">
            <IconTile $background="#050505">
              <img alt="" src="/System/Icons/theklangers.png" />
            </IconTile>
            <span>Klangers</span>
          </App>
        </Apps>

        <PageDots aria-hidden="true">
          <span />
          <span />
        </PageDots>
        <Dock aria-label="Dock">
          <AppButton aria-label="Safari" onClick={() => openApp("safari")}>
            <IconTile $background="#fff">
              <SafariGlyph aria-hidden="true" />
            </IconTile>
            <span>Safari</span>
          </AppButton>
          <App aria-label="Mail" href="mailto:klangersmedia@gmail.com">
            <BrandIconTile>
              <img alt="" src="/System/Icons/ios-mail.svg" />
            </BrandIconTile>
            <span>Mail</span>
          </App>
          <AppButton aria-label="Photos" onClick={() => openApp("photos")}>
            <IconTile $background="#fff">
              <PhotosAsset alt="" src="/System/Icons/ios-photos.png" />
            </IconTile>
            <span>Photos</span>
          </AppButton>
          <AppButton aria-label="Camera" onClick={() => openApp("camera")}>
            <BrandIconTile>
              <img alt="" src="/System/Icons/ios-camera.png" />
            </BrandIconTile>
            <span>Camera</span>
          </AppButton>
        </Dock>
      </Wallpaper>

      {appMotion === "switcher" && (
        <SwitcherBackdrop
          aria-label="Close app switcher"
          onClick={minimizeActiveApp}
          type="button"
        />
      )}
      {activeApp !== "home" && (
        <AppStage $motion={appMotion} $progress={dragProgress}>
          {activeApp === "calendar" && (
            <CalendarApp onClose={minimizeActiveApp} />
          )}
          {activeApp === "photos" && (
            <PhotosApp
              capturedPhotos={capturedPhotos}
              deletePhoto={deletePhoto}
              onClose={minimizeActiveApp}
              onOpenCamera={() => openApp("camera")}
              onViewerChange={setPhotoViewerOpen}
            />
          )}
          {activeApp === "camera" && (
            <CameraApp
              addPhoto={addPhoto}
              capturedPhotos={capturedPhotos}
              isForeground={
                appMotion !== "switcher" && appMotion !== "minimizing"
              }
              onClose={minimizeActiveApp}
              onOpenPhotos={() => openApp("photos")}
            />
          )}
          {activeApp === "notes" && <NotesApp />}
          {activeApp === "safari" && <SafariApp onClose={minimizeActiveApp} />}
        </AppStage>
      )}
      {appMotion === "switcher" && activeApp !== "home" && (
        <>
          <SwitcherCardButton
            aria-label={`Return to ${APP_NAMES[activeApp]}`}
            onClick={restoreSwitcherApp}
            type="button"
          />
          <SwitcherHint>
            Tap to return to {lastApp ? APP_NAMES[lastApp] : "the app"}
          </SwitcherHint>
        </>
      )}
      {activeApp !== "home" && (
        <HomeGesture
          $dark={darkStatusBar}
          $progress={dragProgress}
          aria-label="Return Home"
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              if (event.shiftKey) showAppSwitcher();
              else minimizeActiveApp();
            }
          }}
          onLostPointerCapture={cancelHomeGesture}
          onPointerCancel={cancelHomeGesture}
          onPointerDown={startHomeGesture}
          onPointerMove={moveHomeGesture}
          onPointerUp={finishHomeGesture}
          type="button"
        />
      )}
    </Shell>
  );
};

export default MobileIOS;
