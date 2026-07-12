import styled from "styled-components";
import { useEffect, useMemo, useState } from "react";
import CameraApp from "components/pages/MobileIOS/CameraApp";
import PhotosApp from "components/pages/MobileIOS/PhotosApp";
import useCapturedPhotos from "components/pages/MobileIOS/useCapturedPhotos";

type InternalApp = "camera" | "home" | "photos";

const Shell = styled.main`
  background: #081024;
  color: #fff;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI",
    sans-serif;
  inset: 0;
  overflow: hidden;
  position: fixed;
`;

const Wallpaper = styled.section`
  background-color: #1e285e;
  background-image: radial-gradient(
      circle at 8% 3%,
      #ff9e6c 0,
      #ec6fa7 19%,
      transparent 42%
    ),
    radial-gradient(circle at 90% 28%, #705bff 0, #3a48c7 27%, transparent 54%),
    radial-gradient(circle at 36% 94%, #25bed5 0, #1760b4 28%, transparent 57%),
    linear-gradient(155deg, #321553, #101a50 55%, #082a4a);
  display: flex;
  flex-direction: column;
  height: 100dvh;
  padding: calc(max(48px, env(safe-area-inset-top)) + 12px) 20px
    calc(12px + env(safe-area-inset-bottom));
  position: relative;

  &::before {
    backdrop-filter: blur(40px);
    background: rgb(255 255 255 / 3%);
    content: "";
    inset: 0;
    pointer-events: none;
    position: absolute;
  }
`;

const StatusBar = styled.header<{ $dark: boolean }>`
  align-items: center;
  color: ${({ $dark }) => ($dark ? "#000" : "#fff")};
  display: flex;
  font-size: 14px;
  font-weight: 700;
  height: max(44px, env(safe-area-inset-top));
  justify-content: space-between;
  left: 0;
  padding: env(safe-area-inset-top) 22px 0;
  pointer-events: none;
  position: fixed;
  right: 0;
  text-shadow: 0 1px 3px rgb(0 0 0 / 35%);
  top: 0;
  z-index: 100;

  > span:first-child {
    min-width: 56px;
  }

  > span:last-child {
    align-items: center;
    display: flex;
    gap: 7px;
  }
`;

const DynamicIsland = styled.div`
  background: #000;
  border-radius: 999px;
  height: 30px;
  left: 50%;
  position: fixed;
  top: calc(max(9px, env(safe-area-inset-top)) - 2px);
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

const Signal = styled.span`
  align-items: flex-end;
  display: flex;
  gap: 2px;
  height: 13px;

  i {
    background: currentcolor;
    border-radius: 1px;
    display: block;
    width: 3px;

    &:nth-child(1) {
      height: 4px;
    }

    &:nth-child(2) {
      height: 7px;
    }

    &:nth-child(3) {
      height: 10px;
    }

    &:nth-child(4) {
      height: 13px;
    }
  }
`;

const Wifi = styled.span`
  border: 3px solid currentcolor;
  border-bottom-color: transparent;
  border-left-color: transparent;
  border-radius: 50%;
  height: 13px;
  transform: rotate(-45deg);
  width: 13px;
`;

const Battery = styled.span`
  border: 1.5px solid currentcolor;
  border-radius: 4px;
  height: 12px;
  padding: 2px;
  position: relative;
  width: 23px;

  &::before {
    background: currentcolor;
    border-radius: 1px;
    content: "";
    display: block;
    height: 100%;
    width: 72%;
  }

  &::after {
    background: currentcolor;
    border-radius: 0 2px 2px 0;
    content: "";
    height: 5px;
    position: absolute;
    right: -4px;
    top: 2px;
    width: 2px;
  }
`;

const Widget = styled.section`
  backdrop-filter: blur(24px);
  background: linear-gradient(145deg, rgb(12 19 42 / 72%), rgb(23 44 83 / 55%));
  border: 1px solid rgb(255 255 255 / 18%);
  border-radius: 24px;
  box-shadow: 0 14px 30px rgb(0 0 0 / 16%);
  min-height: 126px;
  padding: 18px;
  position: relative;
  z-index: 1;

  time {
    display: block;
    font-size: 36px;
    font-weight: 250;
    letter-spacing: -0.04em;
    line-height: 1;
  }

  strong {
    display: block;
    font-size: 17px;
    margin-top: 15px;
  }

  span {
    color: rgb(255 255 255 / 72%);
    display: block;
    font-size: 12px;
    margin-top: 3px;
  }
`;

const Apps = styled.div`
  display: grid;
  gap: 18px 15px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 25px;
  position: relative;
  z-index: 1;
`;

const App = styled.a`
  align-items: center;
  color: #fff;
  display: flex;
  flex-direction: column;
  font-size: 11px;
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
  box-shadow: inset 0 0 0 0.5px rgb(0 0 0 / 12%),
    0 2px 8px rgb(0 0 0 / 18%);
  display: flex;
  height: clamp(56px, 15vw, 66px);
  justify-content: center;
  overflow: hidden;
  width: clamp(56px, 15vw, 66px);

  img {
    height: 100%;
    object-fit: contain;
    width: 100%;
  }
`;

const PhotosGlyph = styled.span`
  height: 50px;
  position: relative;
  width: 50px;

  i {
    background: hsl(var(--petal-hue) 82% 58%);
    border-radius: 50% 50% 45% 55%;
    height: 21px;
    left: 17px;
    opacity: 90%;
    position: absolute;
    top: 4px;
    transform: rotate(var(--petal-angle));
    transform-origin: 8px 21px;
    width: 16px;
  }
`;

const CameraGlyph = styled.span`
  background: radial-gradient(circle, #18212c 0 19%, #3d4b59 20% 31%, #111 32% 43%, transparent 44%),
    linear-gradient(#d9dde1, #aeb5bd);
  border-radius: 11px;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 22%);
  height: 48px;
  position: relative;
  width: 54px;

  &::after {
    background: #596069;
    border-radius: 50%;
    content: "";
    height: 5px;
    position: absolute;
    right: 7px;
    top: 7px;
    width: 5px;
  }
`;

const YouTubeIcon = styled.span`
  background: #f00;
  border-radius: 14px;
  height: 100%;
  position: relative;
  width: 100%;

  &::after {
    border-bottom: 10px solid transparent;
    border-left: 17px solid #fff;
    border-top: 10px solid transparent;
    content: "";
    left: 52%;
    position: absolute;
    top: 50%;
    transform: translate(-45%, -50%);
  }
`;

const SafariGlyph = styled.span`
  background: radial-gradient(circle, #fff 0 46%, #39a9ff 47% 62%, #fff 63% 67%, #1685db 68%);
  border-radius: 50%;
  height: 54px;
  position: relative;
  width: 54px;

  &::after {
    border-bottom: 7px solid transparent;
    border-left: 29px solid #ec3d5c;
    border-top: 7px solid transparent;
    content: "";
    left: 12px;
    position: absolute;
    top: 20px;
    transform: rotate(-48deg);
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
  gap: 18px;
  justify-content: center;
  left: 18px;
  padding: 11px 20px;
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

const HomeIndicator = styled.button<{ $dark: boolean }>`
  background: ${({ $dark }) => ($dark ? "rgb(0 0 0 / 88%)" : "rgb(255 255 255 / 92%)")};
  border-radius: 999px;
  bottom: calc(6px + env(safe-area-inset-bottom));
  height: 5px;
  left: 50%;
  position: fixed;
  transform: translateX(-50%);
  width: 132px;
  z-index: 120;
`;

const IOSAppIcon = ({ children }: { children: React.ReactNode }): React.ReactElement => (
  <IconTile>{children}</IconTile>
);

const MobileIOS = (): React.ReactElement => {
  const [activeApp, setActiveApp] = useState<InternalApp>("home");
  const [now, setNow] = useState(() => new Date());
  const { addPhoto, capturedPhotos, deletePhoto } = useCapturedPhotos();

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);

    return () => window.clearInterval(timer);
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
        month: "long",
        weekday: "long",
      }).format(now),
    [now]
  );

  return (
    <Shell aria-label="Andrew Gu iOS portfolio">
      <StatusBar $dark={activeApp === "photos"}>
        <span>{time}</span>
        <span>
          <Signal aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </Signal>
          <Wifi aria-hidden="true" />
          <Battery aria-hidden="true" />
        </span>
      </StatusBar>
      <DynamicIsland aria-hidden="true" />

      <Wallpaper>
        <Widget>
          <time>{time}</time>
          <strong>Andrew Gu</strong>
          <span>{date} · Portfolio</span>
        </Widget>
        <Apps aria-label="Apps">
          <App
            href="https://www.linkedin.com/in/andrew-gu-b32348372/"
            rel="noreferrer"
            target="_blank"
          >
            <IconTile>
              <img alt="" src="/System/Icons/linkedin.png" />
            </IconTile>
            <span>LinkedIn</span>
          </App>
          <App
            href="https://www.instagram.com/klangersmedia/"
            rel="noreferrer"
            target="_blank"
          >
            <IconTile>
              <img alt="" src="/System/Icons/instagram-mobile.png" />
            </IconTile>
            <span>Instagram</span>
          </App>
          <AppButton onClick={() => setActiveApp("photos")}>
            <IOSAppIcon>
              <PhotosGlyph aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => (
                  <i
                    key={index}
                    style={
                      {
                        "--petal-angle": `${index * 45}deg`,
                        "--petal-hue": index * 45,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </PhotosGlyph>
            </IOSAppIcon>
            <span>Photos</span>
          </AppButton>
          <AppButton onClick={() => setActiveApp("camera")}>
            <IconTile $background="linear-gradient(#eef1f4, #aeb5bd)">
              <CameraGlyph aria-hidden="true" />
            </IconTile>
            <span>Camera</span>
          </AppButton>
          <App
            href="https://www.youtube.com/@andrewg6031"
            rel="noreferrer"
            target="_blank"
          >
            <IconTile $background="#fff">
              <YouTubeIcon aria-hidden="true" />
            </IconTile>
            <span>YouTube</span>
          </App>
          <App
            href="https://competopia.ai"
            rel="noreferrer"
            target="_blank"
          >
            <IconTile $background="#080808">
              <img alt="" src="/System/Icons/competopia-mobile.png" />
            </IconTile>
            <span>Competopia</span>
          </App>
          <App
            href="https://theklangers.com"
            rel="noreferrer"
            target="_blank"
          >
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
          <App href="/photography">
            <IconTile $background="#fff">
              <SafariGlyph aria-hidden="true" />
            </IconTile>
            <span>Safari</span>
          </App>
          <App href="mailto:klangersmedia@gmail.com">
            <IconTile $background="linear-gradient(#55b8ff, #087cff)">
              <img alt="" src="/System/Icons/email-mobile.png" />
            </IconTile>
            <span>Mail</span>
          </App>
        </Dock>
      </Wallpaper>

      {activeApp === "photos" && (
        <PhotosApp
          capturedPhotos={capturedPhotos}
          deletePhoto={deletePhoto}
          onClose={() => setActiveApp("home")}
          onOpenCamera={() => setActiveApp("camera")}
        />
      )}
      {activeApp === "camera" && (
        <CameraApp
          addPhoto={addPhoto}
          capturedPhotos={capturedPhotos}
          onClose={() => setActiveApp("home")}
          onOpenPhotos={() => setActiveApp("photos")}
        />
      )}
      {activeApp !== "home" && (
        <HomeIndicator
          $dark={activeApp === "photos"}
          aria-label="Return Home"
          onClick={() => setActiveApp("home")}
          type="button"
        />
      )}
    </Shell>
  );
};

export default MobileIOS;
