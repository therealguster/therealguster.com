import styled, { css, keyframes } from "styled-components";
import dynamic from "next/dynamic";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import CalendarApp from "components/pages/MobileIOS/CalendarApp";
import CameraApp from "components/pages/MobileIOS/CameraApp";
import IOSStatusBar from "components/pages/MobileIOS/IOSStatusBar";
import PhotosApp from "components/pages/MobileIOS/PhotosApp";
import PhotosWidget from "components/pages/MobileIOS/PhotosWidget";
import RemindersApp from "components/pages/MobileIOS/RemindersApp";
import ReorderableAppGrid, {
  type ReorderableAppGridItem,
} from "components/pages/MobileIOS/ReorderableAppGrid";
import SafariApp from "components/pages/MobileIOS/SafariApp";
import SpotifyApp, {
  type SpotifyNowPlaying,
} from "components/pages/MobileIOS/SpotifyApp";
import useCapturedPhotos from "components/pages/MobileIOS/useCapturedPhotos";
import YouTubeApp from "components/pages/MobileIOS/YouTubeApp";
import {
  getMobilePhotoSource,
  mobilePhotos as photos,
} from "components/pages/MobileIOS/photoLibrary";

const NotesApp = dynamic(() => import("components/pages/MobileIOS/NotesApp"), {
  ssr: false,
});

type InternalApp =
  | "calendar"
  | "camera"
  | "home"
  | "notes"
  | "photos"
  | "reminders"
  | "safari"
  | "spotify"
  | "youtube";
type AppId = Exclude<InternalApp, "home">;
type HomeSwipeSource = "idle" | "pointer" | "touch";
type AppMotion =
  | "active"
  | "dragging"
  | "minimizing"
  | "restoring"
  | "switcher";
type HomePageIndex = 0 | 1;
type YoshiDrop = {
  bottom: number;
  drift: number;
  id: number;
  layer: number;
  left: number;
  restingRotation: number;
  size: number;
  spin: number;
};

const APP_NAMES: Record<AppId, string> = {
  calendar: "Calendar",
  camera: "Camera",
  notes: "Notes",
  photos: "Photos",
  reminders: "Reminders",
  safari: "Safari",
  spotify: "Spotify",
  youtube: "YouTube",
};

const INSTAGRAM_APP_URL = "instagram://user?username=klangersmedia";
const INSTAGRAM_WEB_URL = "https://www.instagram.com/klangersmedia/";
const SPOTIFY_SOURCE = "/System/Media/spotify/wink/05-crying.mp3";
const DEFAULT_SPOTIFY_NOW_PLAYING: SpotifyNowPlaying = {
  artist: "fakemink archive",
  artwork: "/System/Media/spotify/wink/05-crying.jpg",
  isPlaying: false,
  source: SPOTIFY_SOURCE,
  title: "Crying",
};
const HOME_PAGE_SWIPE_EVENT = "therealguster:home-page-swipe-start";
const HOME_SWIPE_AXIS_RATIO = 1.18;
const HOME_SWIPE_CLICK_BLOCK_MS = 650;
const HOME_SWIPE_FLICK_DISTANCE_PX = 18;
const HOME_SWIPE_FLICK_VELOCITY = 0.32;
const HOME_SWIPE_INTENT_PX = 10;
const HOME_SWIPE_VELOCITY_MAX_AGE_MS = 100;
const DYNAMIC_ISLAND_HOLD_MS = 550;
const MAX_YOSHI_DROPS = 24;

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
  background-color: #514e4d;
  display: flex;
  flex-direction: column;
  height: 100dvh;
  isolation: isolate;
  overflow: hidden;
  padding: calc(max(48px, env(safe-area-inset-top)) + 12px) 20px
    calc(12px + env(safe-area-inset-bottom));
  position: relative;

  &::before {
    background-image: url("/System/Wallpapers/ios-family.jpg");
    background-position: 47% center;
    background-repeat: no-repeat;
    background-size: cover;
    content: "";
    filter: blur(12px) saturate(82%) brightness(91%);
    inset: -22px;
    pointer-events: none;
    position: absolute;
    transform: scale(1.035);
    z-index: 0;
  }

  &::after {
    background: linear-gradient(
      to bottom,
      rgb(238 242 248 / 13%),
      rgb(222 229 238 / 8%) 34%,
      rgb(25 28 34 / 19%) 76%,
      rgb(8 10 14 / 31%)
    );
    content: "";
    inset: 0;
    pointer-events: none;
    position: absolute;
    z-index: 0;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    padding-top: 38px;
  }
`;

const islandWave = keyframes`
  0%, 100% { transform: scaleY(0.35); }
  50% { transform: scaleY(1); }
`;

const DynamicIsland = styled.button<{ $nowPlaying: boolean }>`
  align-items: center;
  appearance: none;
  background: #000;
  border: 0;
  border-radius: 999px;
  cursor: pointer;
  display: flex;
  height: 30px;
  justify-content: space-between;
  left: 50%;
  padding: ${({ $nowPlaying }) => ($nowPlaying ? "3px 8px 3px 4px" : "0")};
  position: fixed;
  top: max(8px, calc(env(safe-area-inset-top) - 50px));
  touch-action: none;
  transform: translateX(-50%);
  user-select: none;
  transition:
    padding 300ms cubic-bezier(0.22, 0.78, 0.12, 1),
    width 300ms cubic-bezier(0.22, 0.78, 0.12, 1);
  width: ${({ $nowPlaying }) => ($nowPlaying ? "154px" : "102px")};
  z-index: 101;
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;

  &:focus-visible {
    box-shadow: 0 0 0 2px #0a84ff;
    outline: none;
  }

  &::after {
    background: #17202e;
    border: 2px solid #07090d;
    border-radius: 50%;
    content: "";
    height: 8px;
    position: absolute;
    right: 10px;
    top: 9px;
    transition: opacity 160ms ease;
    width: 8px;
    opacity: ${({ $nowPlaying }) => ($nowPlaying ? 0 : 1)};
  }
`;

const IslandArtwork = styled.img`
  border-radius: 7px;
  display: block;
  height: 24px;
  object-fit: cover;
  width: 24px;
`;

const IslandActivity = styled.span<{ $playing: boolean }>`
  align-items: center;
  display: flex;
  gap: 2px;
  height: 18px;

  &::before {
    background: #1ed760;
    border-radius: 50%;
    content: "";
    height: 5px;
    margin-right: 4px;
    width: 5px;
  }

  i {
    animation: ${({ $playing }) =>
      $playing
        ? css`
            ${islandWave} 680ms ease-in-out infinite
          `
        : "none"};
    background: #f5f5f7;
    border-radius: 999px;
    display: block;
    height: 14px;
    opacity: ${({ $playing }) => ($playing ? 1 : 0.45)};
    transform: ${({ $playing }) => ($playing ? "none" : "scaleY(0.32)")};
    width: 2px;

    &:nth-child(2) {
      animation-delay: -510ms;
      height: 10px;
    }

    &:nth-child(3) {
      animation-delay: -340ms;
      height: 16px;
    }

    &:nth-child(4) {
      animation-delay: -170ms;
      height: 8px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    i {
      animation: none;
    }
  }
`;

const yoshiFall = keyframes`
  0% {
    opacity: 0;
    transform: translate3d(
      calc(-50% + var(--yoshi-drift)),
      calc(-100dvh - 150px),
      0
    ) rotate(var(--yoshi-spin));
  }

  12% {
    opacity: 1;
  }

  78% {
    transform: translate3d(-50%, -11px, 0) rotate(16deg);
  }

  90% {
    transform: translate3d(-50%, 4px, 0) rotate(-7deg);
  }

  100% {
    opacity: 1;
    transform: translate3d(-50%, 0, 0) rotate(var(--yoshi-rest));
  }
`;

const YoshiPile = styled.div`
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  position: fixed;
  z-index: 12;
`;

const FallingYoshi = styled.button<{
  $bottom: number;
  $layer: number;
  $left: number;
  $size: number;
}>`
  animation: ${yoshiFall} 1.08s cubic-bezier(0.18, 0.78, 0.2, 1) both;
  background: transparent;
  border: 0;
  bottom: ${({ $bottom }) =>
    `calc(${$bottom}px + env(safe-area-inset-bottom))`};
  filter: drop-shadow(0 8px 8px rgb(0 0 0 / 38%));
  left: ${({ $left }) => `${$left}%`};
  padding: 0;
  pointer-events: auto;
  position: absolute;
  transform-origin: 50% 58%;
  width: ${({ $size }) => `${$size}px`};
  z-index: ${({ $layer }) => $layer};

  img {
    display: block;
    height: auto;
    width: 100%;
  }

  &:focus-visible {
    filter: drop-shadow(0 0 0.35rem #0a84ff)
      drop-shadow(0 8px 8px rgb(0 0 0 / 38%));
    outline: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transform: translateX(-50%) rotate(var(--yoshi-rest));
  }
`;

const ControlCenterGestureZone = styled.button`
  appearance: none;
  background: rgb(0 0 0 / 0.001%);
  border: 0;
  height: max(88px, calc(env(safe-area-inset-top) + 44px));
  padding: 0;
  position: fixed;
  right: 0;
  top: 0;
  touch-action: none;
  width: 30%;
  z-index: 170;
`;

const ControlCenter = styled.section`
  backdrop-filter: blur(28px) saturate(135%);
  background: rgb(22 26 34 / 72%);
  color: #fff;
  inset: 0;
  padding: calc(max(62px, env(safe-area-inset-top)) + 34px) 18px
    calc(30px + env(safe-area-inset-bottom));
  position: fixed;
  touch-action: none;
  z-index: 220;

  @supports not (backdrop-filter: blur(1px)) {
    background: rgb(31 34 42 / 96%);
  }
`;

const ControlCenterDismiss = styled.button`
  background: transparent;
  inset: 0;
  position: absolute;
`;

const MiniPlayer = styled.article`
  background: rgb(20 20 22 / 78%);
  border: 0.5px solid rgb(255 255 255 / 18%);
  border-radius: 24px;
  box-shadow: 0 18px 45px rgb(0 0 0 / 32%);
  display: grid;
  gap: 14px;
  grid-template-columns: 64px minmax(0, 1fr) 52px;
  padding: 15px;
  position: relative;
  z-index: 1;

  > img {
    border-radius: 13px;
    height: 64px;
    object-fit: cover;
    width: 64px;
  }
`;

const MiniPlayerDetails = styled.div`
  align-self: center;
  min-width: 0;

  small {
    color: #1ed760;
    display: block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    margin-bottom: 5px;
    text-transform: uppercase;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 16px;
  }

  span {
    color: rgb(255 255 255 / 60%);
    font-size: 13px;
    margin-top: 3px;
  }
`;

const MiniPlayerToggle = styled.button`
  align-items: center;
  align-self: center;
  background: #fff;
  border-radius: 50%;
  color: #000;
  display: flex;
  height: 48px;
  justify-content: center;
  width: 48px;

  svg {
    height: 23px;
    width: 23px;
  }

  &:active {
    transform: scale(0.92);
  }
`;

const ControlCenterHint = styled.p`
  bottom: calc(18px + env(safe-area-inset-bottom));
  color: rgb(255 255 255 / 58%);
  font-size: 12px;
  left: 0;
  margin: 0;
  position: absolute;
  right: 0;
  text-align: center;
`;

const NotesWidget = styled.button`
  appearance: none;
  background: linear-gradient(180deg, #fffefb, #fff8df);
  border: 0.5px solid rgb(255 255 255 / 78%);
  border-radius: 24px;
  box-shadow: 0 14px 30px rgb(0 0 0 / 20%);
  color: #1c1c1e;
  display: flex;
  flex-direction: column;
  min-height: 126px;
  overflow: hidden;
  padding: 15px 17px 14px;
  position: relative;
  text-align: left;
  touch-action: manipulation;
  width: 100%;
  z-index: 1;

  &::before {
    background: #ffd60a;
    content: "";
    height: 5px;
    left: 0;
    position: absolute;
    right: 0;
    top: 0;
  }

  &:active {
    transform: scale(0.985);
  }

  &:focus-visible {
    outline: 3px solid #fff;
    outline-offset: 3px;
  }

  @media (prefers-reduced-motion: reduce) {
    &:active {
      transform: none;
    }
  }

  @media (max-height: 700px) {
    min-height: 112px;
    padding: 12px 15px 11px;
  }

  @media (max-height: 620px) {
    min-height: 86px;
    padding: 9px 14px 8px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    height: 44px;
    min-height: 44px;
    padding: 7px 13px;
  }

  @media (orientation: landscape) and (max-height: 350px) {
    display: none;
  }
`;

const NotesWidgetTitle = styled.span`
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.035em;
  line-height: 1.12;
  max-width: 310px;

  @media (max-height: 700px) {
    font-size: 18px;
  }

  @media (max-height: 620px) {
    font-size: 16px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    font-size: 14px;
    max-width: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const NotesWidgetHeader = styled.span`
  align-items: center;
  color: #7d7460;
  display: flex;
  font-size: 11px;
  font-weight: 700;
  gap: 7px;
  letter-spacing: 0.045em;
  margin-bottom: 9px;
  text-transform: uppercase;

  img {
    border-radius: 7px;
    height: 24px;
    width: 24px;
  }

  @media (max-height: 700px) {
    margin-bottom: 6px;

    img {
      height: 22px;
      width: 22px;
    }
  }

  @media (max-height: 620px) {
    margin-bottom: 4px;

    img {
      height: 18px;
      width: 18px;
    }
  }

  @media (orientation: landscape) and (max-height: 500px) {
    display: none;
  }
`;

const NotesWidgetFooter = styled.span`
  align-items: baseline;
  color: #8e8e93;
  display: flex;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 8px;
  width: 100%;

  strong {
    color: #57534b;
    font-size: 12px;
    font-weight: 600;
  }

  time {
    font-size: 10px;
  }

  @media (max-height: 700px) {
    padding-top: 5px;
  }

  @media (max-height: 620px) {
    padding-top: 3px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    display: none;
  }
`;

const PhotosWidgetSlot = styled.div`
  margin-top: 14px;
  position: relative;
  z-index: 1;

  @media (max-height: 700px) {
    margin-top: 10px;
  }

  @media (max-height: 620px) {
    margin-top: 6px;
  }

  @media (orientation: landscape) and (max-height: 350px) {
    margin-top: 3px;
  }
`;

const PhotosWidgetLabel = styled.span`
  color: #fff;
  display: block;
  font-size: 12px;
  margin-top: 6px;
  text-align: center;
  text-shadow: 0 1px 3px rgb(0 0 0 / 70%);

  @media (max-height: 620px) {
    font-size: 10px;
    margin-top: 3px;
  }

  @media (orientation: landscape) and (max-height: 350px) {
    font-size: 9px;
    margin-top: 1px;
  }
`;

const HomePages = styled.div`
  flex: 1;
  margin: 0 -20px;
  min-height: 0;
  overflow: hidden;
  position: relative;
  overscroll-behavior: contain;
  touch-action: none;
  user-select: none;
  z-index: 1;
  -webkit-touch-callout: none;
`;

const HomePageTrack = styled.div<{
  $dragging: boolean;
  $offset: number;
  $page: HomePageIndex;
}>`
  display: flex;
  height: 100%;
  transform: translate3d(
    calc(${({ $page }) => $page * -100}% + ${({ $offset }) => $offset}px),
    0,
    0
  );
  transition: ${({ $dragging }) =>
    $dragging ? "none" : "transform 360ms cubic-bezier(.22,.78,.12,1)"};
  backface-visibility: hidden;
  will-change: transform;

  @media (prefers-reduced-motion: reduce) {
    transition-duration: 1ms;
  }
`;

const HomePage = styled.section`
  flex: 0 0 100%;
  min-width: 0;
  padding: 0 20px;
`;

const SecondaryApps = styled(ReorderableAppGrid)`
  margin-top: 25px;
  position: relative;
  z-index: 1;

  @media (max-height: 700px) {
    margin-top: 18px;
  }

  @media (max-height: 620px) {
    margin-top: 10px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    grid-template-columns: repeat(6, 60px);
    margin-top: 6px;
    row-gap: 0;

    > [data-reorder-slot-id] {
      min-height: 60px;

      a > span:last-child,
      button > span:last-child {
        display: none;
      }
    }
  }

  @media (orientation: landscape) and (max-height: 350px) {
    margin-top: 0;
  }
`;

const Apps = styled(ReorderableAppGrid)`
  margin-top: 25px;
  position: relative;
  z-index: 1;

  @media (max-height: 700px) {
    margin-top: 18px;
  }

  @media (max-height: 620px) {
    margin-top: 10px;
  }

  @media (orientation: landscape) and (max-height: 500px) {
    grid-template-columns: repeat(6, 60px);
    margin-top: 6px;
    row-gap: 0;

    > [data-reorder-slot-id] {
      min-height: 60px;

      a > span:last-child,
      button > span:last-child {
        display: none;
      }
    }
  }

  @media (orientation: landscape) and (max-height: 350px) {
    margin-top: 0;
  }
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
  align-items: center;
  background: #fff;
  color: #111;
  display: flex;
  flex-direction: column;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue",
    sans-serif;
  height: 100%;
  padding-top: 4px;
  text-align: center;
  width: 100%;

  small {
    color: #ff3b30;
    display: block;
    font-size: 10px;
    font-weight: 650;
    letter-spacing: 0.02em;
    line-height: 1;
    text-transform: uppercase;
  }

  strong {
    display: block;
    font-size: 34px;
    font-variant-numeric: tabular-nums;
    font-weight: 300;
    letter-spacing: -0.045em;
    line-height: 1.08;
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

const PageDots = styled.nav`
  bottom: calc(116px + env(safe-area-inset-bottom));
  display: flex;
  gap: 6px;
  left: 50%;
  position: absolute;
  transform: translateX(-50%);
  z-index: 2;
`;

const PageDot = styled.button<{ $active: boolean }>`
  background: ${({ $active }) => ($active ? "#fff" : "rgb(255 255 255 / 48%)")};
  border: 0;
  border-radius: 50%;
  height: 6px;
  padding: 0;
  position: relative;
  transition: background 180ms ease;
  width: 6px;

  &::before {
    content: "";
    inset: -8px;
    position: absolute;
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
  const [homeDragOffset, setHomeDragOffset] = useState(0);
  const [homeDragging, setHomeDragging] = useState(false);
  const [homePage, setHomePage] = useState<HomePageIndex>(0);
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [spotifyHasStarted, setSpotifyHasStarted] = useState(false);
  const [spotifyNowPlaying, setSpotifyNowPlaying] = useState(
    DEFAULT_SPOTIFY_NOW_PLAYING
  );
  const [yoshiDrops, setYoshiDrops] = useState<YoshiDrop[]>([]);
  const [lastApp, setLastApp] = useState<AppId>();
  const [now, setNow] = useState(() => new Date());
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false);
  const animationTimer = useRef<number | undefined>(undefined);
  const dynamicIslandHoldTimer = useRef<number | undefined>(undefined);
  const holdTimer = useRef<number | undefined>(undefined);
  const instagramFallbackTimer = useRef<number | undefined>(undefined);
  const instagramVisibilityHandler = useRef<(() => void) | undefined>(
    undefined
  );
  const gesture = useRef({
    held: false,
    lastY: 0,
    pointerId: -1,
    startX: 0,
    startY: 0,
  });
  const homeSwipe = useRef({
    baseOffset: 0,
    horizontal: false,
    lastTime: 0,
    lastX: 0,
    longPressCancelled: false,
    pointerId: -1,
    source: "idle" as HomeSwipeSource,
    startTime: 0,
    startX: 0,
    startY: 0,
    velocityX: 0,
  });
  const activeHomeTouchId = useRef<number | undefined>(undefined);
  const blockHomeTouchClick = useRef(false);
  const homePages = useRef<HTMLDivElement | null>(null);
  const homeTrack = useRef<HTMLDivElement | null>(null);
  const ignoreTouchPointersUntil = useRef(0);
  const dynamicIslandHold = useRef({
    pointerId: -1,
    startX: 0,
    startY: 0,
  });
  const controlCenterSwipe = useRef({
    pointerId: -1,
    startX: 0,
    startY: 0,
  });
  const nextYoshiId = useRef(0);
  const spotifyAudio = useRef<HTMLAudioElement | undefined>(undefined);
  const suppressHomeClickUntil = useRef(0);
  const { addPhoto, capturedPhotos, deletePhoto } = useCapturedPhotos();
  const photoWidgetItems = useMemo(
    () => [
      ...capturedPhotos.map((photo, index) => ({
        alt: `Guest flick ${index + 1}`,
        id: `capture-${photo.id}`,
        src: photo.url,
      })),
      ...photos.map((photo) => ({
        alt: photo.title,
        id: `library-${photo.filename}`,
        src: getMobilePhotoSource(photo),
      })),
    ],
    [capturedPhotos]
  );
  const dropYoshi = (): void => {
    const id = nextYoshiId.current;

    nextYoshiId.current += 1;
    setYoshiDrops((currentDrops) => {
      const atCapacity = currentDrops.length >= MAX_YOSHI_DROPS;
      const retainedDrops = atCapacity ? currentDrops.slice(1) : currentDrops;
      const direction = Math.random() >= 0.5 ? 1 : -1;

      return [
        ...retainedDrops,
        {
          bottom: Math.round(
            18 + Math.random() * Math.min(window.innerHeight * 0.55, 440)
          ),
          drift: Math.round(Math.random() * 110 - 55),
          id,
          layer: Math.round(1 + Math.random() * 99),
          left: Math.round(12 + Math.random() * 76),
          restingRotation: Math.round(Math.random() * 18 - 9),
          size: Math.round(62 + Math.random() * 24),
          spin: direction * Math.round(720 + Math.random() * 540),
        },
      ];
    });
  };

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const audio = new Audio(SPOTIFY_SOURCE);
    const syncPlayback = (): void => {
      const isPlaying = !audio.paused && !audio.ended;

      setSpotifyNowPlaying((current) =>
        current.isPlaying === isPlaying ? current : { ...current, isPlaying }
      );
      if (isPlaying) setSpotifyHasStarted(true);
    };

    audio.preload = "metadata";
    spotifyAudio.current = audio;
    audio.addEventListener("ended", syncPlayback);
    audio.addEventListener("pause", syncPlayback);
    audio.addEventListener("play", syncPlayback);

    return () => {
      audio.removeEventListener("ended", syncPlayback);
      audio.removeEventListener("pause", syncPlayback);
      audio.removeEventListener("play", syncPlayback);
      audio.pause();
      spotifyAudio.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (
      !("mediaSession" in navigator) ||
      typeof MediaMetadata === "undefined" ||
      !spotifyHasStarted
    ) {
      return;
    }

    navigator.mediaSession.metadata = new MediaMetadata({
      album: ";)",
      artist: spotifyNowPlaying.artist,
      artwork: [
        {
          sizes: "512x512",
          src: spotifyNowPlaying.artwork,
          type: "image/jpeg",
        },
      ],
      title: spotifyNowPlaying.title,
    });
  }, [spotifyHasStarted, spotifyNowPlaying]);

  useEffect(() => {
    return () => {
      if (animationTimer.current) window.clearTimeout(animationTimer.current);
      if (dynamicIslandHoldTimer.current) {
        window.clearTimeout(dynamicIslandHoldTimer.current);
      }
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (instagramFallbackTimer.current) {
        window.clearTimeout(instagramFallbackTimer.current);
      }
      if (instagramVisibilityHandler.current) {
        document.removeEventListener(
          "visibilitychange",
          instagramVisibilityHandler.current
        );
      }
    };
  }, []);

  const time = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        hour12: true,
        minute: "2-digit",
      })
        .formatToParts(now)
        .filter(({ type }) => type !== "dayPeriod")
        .map(({ value }) => value)
        .join("")
        .trim(),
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
  const machineDate = useMemo(
    () =>
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(now.getDate()).padStart(2, "0")}`,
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
  const clearDynamicIslandHold = (): void => {
    if (dynamicIslandHoldTimer.current) {
      window.clearTimeout(dynamicIslandHoldTimer.current);
    }
    dynamicIslandHoldTimer.current = undefined;
  };
  const startDynamicIslandHold = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    if (!event.isPrimary) return;

    clearDynamicIslandHold();
    dynamicIslandHold.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Long-press still works when pointer capture is unavailable.
    }
    dynamicIslandHoldTimer.current = window.setTimeout(() => {
      dropYoshi();
      dynamicIslandHoldTimer.current = undefined;
    }, DYNAMIC_ISLAND_HOLD_MS);
  };
  const moveDynamicIslandHold = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    const hold = dynamicIslandHold.current;

    if (event.pointerId !== hold.pointerId) return;
    if (
      Math.hypot(event.clientX - hold.startX, event.clientY - hold.startY) > 10
    ) {
      clearDynamicIslandHold();
    }
  };
  const finishDynamicIslandHold = (
    event: React.PointerEvent<HTMLButtonElement>
  ): void => {
    if (event.pointerId !== dynamicIslandHold.current.pointerId) return;

    dynamicIslandHold.current.pointerId = -1;
    clearDynamicIslandHold();
  };
  const clearInstagramFallback = (): void => {
    if (instagramFallbackTimer.current) {
      window.clearTimeout(instagramFallbackTimer.current);
      instagramFallbackTimer.current = undefined;
    }
    if (instagramVisibilityHandler.current) {
      document.removeEventListener(
        "visibilitychange",
        instagramVisibilityHandler.current
      );
      instagramVisibilityHandler.current = undefined;
    }
  };
  const openInstagram = (event: React.MouseEvent<HTMLAnchorElement>): void => {
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    if (!isIOS) return;

    event.preventDefault();
    clearInstagramFallback();
    const handleVisibilityChange = (): void => {
      if (document.visibilityState === "hidden") clearInstagramFallback();
    };

    instagramVisibilityHandler.current = handleVisibilityChange;
    document.addEventListener("visibilitychange", handleVisibilityChange);
    instagramFallbackTimer.current = window.setTimeout(() => {
      clearInstagramFallback();
      window.location.assign(INSTAGRAM_WEB_URL);
    }, 1_100);
    window.location.assign(INSTAGRAM_APP_URL);
  };
  const cancelHomeSwipe = (source?: HomeSwipeSource): void => {
    const swipe = homeSwipe.current;

    if (source && swipe.source !== source) return;
    if (swipe.source === "idle") return;

    swipe.pointerId = -1;
    swipe.source = "idle";
    swipe.horizontal = false;
    swipe.baseOffset = 0;
    swipe.longPressCancelled = false;
    setHomeDragOffset(0);
    setHomeDragging(false);
  };
  const cancelPendingHomeLongPress = (): void => {
    const swipe = homeSwipe.current;

    if (swipe.longPressCancelled) return;

    swipe.longPressCancelled = true;
    window.dispatchEvent(new Event(HOME_PAGE_SWIPE_EVENT));
  };
  const beginHomeSwipe = (
    source: Exclude<HomeSwipeSource, "idle">,
    target: EventTarget | null,
    clientX: number,
    clientY: number,
    timeStamp: number,
    contactId: number
  ): boolean => {
    if (activeApp !== "home") return false;
    if (source === "pointer" && homeSwipe.current.source === "touch") {
      return false;
    }
    if (
      target instanceof Element &&
      target.closest('[data-reorder-grid][data-editing="true"]')
    ) {
      return false;
    }

    suppressHomeClickUntil.current = 0;
    homeSwipe.current = {
      baseOffset: 0,
      horizontal: false,
      lastTime: timeStamp,
      lastX: clientX,
      longPressCancelled: false,
      pointerId: contactId,
      source,
      startTime: timeStamp,
      startX: clientX,
      startY: clientY,
      velocityX: 0,
    };
    setHomeDragOffset(0);
    setHomeDragging(false);

    return true;
  };
  const updateHomeSwipe = (
    source: Exclude<HomeSwipeSource, "idle">,
    clientX: number,
    clientY: number,
    timeStamp: number,
    contactId: number,
    currentTarget: HTMLDivElement,
    capturePointer?: () => void
  ): boolean => {
    const swipe = homeSwipe.current;

    if (swipe.source !== source || contactId !== swipe.pointerId) return false;

    const horizontalDistance = clientX - swipe.startX;
    const verticalDistance = clientY - swipe.startY;
    const horizontalMagnitude = Math.abs(horizontalDistance);
    const verticalMagnitude = Math.abs(verticalDistance);

    if (!swipe.horizontal) {
      if (
        horizontalMagnitude < HOME_SWIPE_INTENT_PX &&
        verticalMagnitude < HOME_SWIPE_INTENT_PX
      ) {
        return false;
      }

      if (verticalMagnitude > horizontalMagnitude * HOME_SWIPE_AXIS_RATIO) {
        cancelHomeSwipe(source);
        return false;
      }

      if (horizontalMagnitude <= verticalMagnitude * HOME_SWIPE_AXIS_RATIO) {
        return false;
      }

      const trackWidth = Math.max(1, currentTarget.clientWidth);
      const trackTransform = homeTrack.current
        ? window.getComputedStyle(homeTrack.current).transform
        : "none";
      let renderedTrackX = homePage * -trackWidth;

      if (
        trackTransform !== "none" &&
        typeof DOMMatrixReadOnly !== "undefined"
      ) {
        try {
          renderedTrackX = new DOMMatrixReadOnly(trackTransform).m41;
        } catch {
          // Continue from the target page in older embedded WebViews.
        }
      }

      swipe.baseOffset = renderedTrackX - homePage * -trackWidth;
      swipe.horizontal = true;
      setHomeDragging(true);
      capturePointer?.();
      cancelPendingHomeLongPress();
    }

    const elapsed = Math.max(1, timeStamp - swipe.lastTime);

    swipe.velocityX = (clientX - swipe.lastX) / elapsed;
    swipe.lastTime = timeStamp;
    swipe.lastX = clientX;
    const atFirstPage = homePage === 0 && horizontalDistance > 0;
    const atLastPage = homePage === 1 && horizontalDistance < 0;
    const resistedDistance =
      atFirstPage || atLastPage
        ? horizontalDistance * 0.24
        : horizontalDistance;
    const pageWidth = Math.max(1, currentTarget.clientWidth);

    setHomeDragOffset(
      Math.max(
        -pageWidth,
        Math.min(pageWidth, swipe.baseOffset + resistedDistance)
      )
    );

    return true;
  };
  const completeHomeSwipe = (
    source: Exclude<HomeSwipeSource, "idle">,
    clientX: number,
    timeStamp: number,
    contactId: number,
    currentTarget: HTMLDivElement
  ): boolean => {
    const swipe = homeSwipe.current;

    if (swipe.source !== source || contactId !== swipe.pointerId) return false;

    const horizontalDistance = clientX - swipe.startX;
    const didSwipe = swipe.horizontal;
    const pageWidth = Math.max(1, currentTarget.clientWidth);
    const elapsed = Math.max(1, timeStamp - swipe.startTime);
    const averageVelocity = horizontalDistance / elapsed;
    const recentVelocity =
      timeStamp - swipe.lastTime <= HOME_SWIPE_VELOCITY_MAX_AGE_MS
        ? swipe.velocityX
        : 0;
    const releaseVelocity =
      Math.abs(recentVelocity) > Math.abs(averageVelocity)
        ? recentVelocity
        : averageVelocity;
    const velocityMatchesDirection =
      Math.sign(releaseVelocity) === Math.sign(horizontalDistance);
    const isFastFlick =
      Math.abs(horizontalDistance) >= HOME_SWIPE_FLICK_DISTANCE_PX &&
      Math.abs(releaseVelocity) >= HOME_SWIPE_FLICK_VELOCITY &&
      velocityMatchesDirection;
    const shouldChangePage =
      didSwipe &&
      (Math.abs(horizontalDistance) >= Math.min(56, pageWidth * 0.16) ||
        isFastFlick);
    const isNextPageSwipe = homePage === 0 && horizontalDistance < 0;
    const isPreviousPageSwipe = homePage === 1 && horizontalDistance > 0;
    const isPastLastPageSwipe = homePage === 1 && horizontalDistance < 0;

    swipe.pointerId = -1;
    swipe.source = "idle";
    swipe.horizontal = false;
    swipe.baseOffset = 0;
    swipe.longPressCancelled = false;
    setHomeDragOffset(0);
    setHomeDragging(false);

    if (didSwipe) {
      suppressHomeClickUntil.current =
        performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
    }

    if (shouldChangePage && (isNextPageSwipe || isPreviousPageSwipe)) {
      setHomePage(isNextPageSwipe ? 1 : 0);
    }
    if (shouldChangePage && isPastLastPageSwipe) dropYoshi();

    return didSwipe;
  };
  const startHomeSwipe = (event: React.PointerEvent<HTMLDivElement>): void => {
    if (!event.isPrimary) return;
    if (
      event.pointerType === "touch" &&
      performance.now() < ignoreTouchPointersUntil.current
    ) {
      return;
    }

    beginHomeSwipe(
      "pointer",
      event.target,
      event.clientX,
      event.clientY,
      event.timeStamp,
      event.pointerId
    );
  };
  const moveHomeSwipe = (event: React.PointerEvent<HTMLDivElement>): void => {
    const swipe = homeSwipe.current;

    if (swipe.source !== "pointer" || event.pointerId !== swipe.pointerId) {
      return;
    }

    const handled = updateHomeSwipe(
      "pointer",
      event.clientX,
      event.clientY,
      event.timeStamp,
      event.pointerId,
      event.currentTarget,
      () => {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // The Home Screen still receives bubbling moves when capture is absent.
        }
      }
    );

    if (handled) event.preventDefault();
  };
  const finishHomeSwipe = (event: React.PointerEvent<HTMLDivElement>): void => {
    completeHomeSwipe(
      "pointer",
      event.clientX,
      event.timeStamp,
      event.pointerId,
      event.currentTarget
    );
  };

  useEffect(() => {
    const node = homePages.current;

    if (!node) {
      return () => {
        activeHomeTouchId.current = undefined;
      };
    }

    const findTouch = (
      touches: TouchList,
      identifier: number
    ): Touch | undefined => {
      for (let index = 0; index < touches.length; index += 1) {
        const touch = touches.item(index);

        if (touch?.identifier === identifier) return touch;
      }

      return undefined;
    };
    const onTouchStart = (event: TouchEvent): void => {
      if (event.touches.length !== 1) {
        cancelPendingHomeLongPress();
        blockHomeTouchClick.current = true;
        suppressHomeClickUntil.current =
          performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
        activeHomeTouchId.current = undefined;
        ignoreTouchPointersUntil.current = performance.now() + 700;
        cancelHomeSwipe();
        return;
      }

      const touch = event.touches.item(0);

      if (!touch) return;
      if (
        beginHomeSwipe(
          "touch",
          event.target,
          touch.clientX,
          touch.clientY,
          event.timeStamp,
          touch.identifier
        )
      ) {
        activeHomeTouchId.current = touch.identifier;
        blockHomeTouchClick.current = false;
      }
    };
    const onTouchMove = (event: TouchEvent): void => {
      const touchId = activeHomeTouchId.current;
      const swipe = homeSwipe.current;

      if (touchId === undefined) return;
      if (swipe.source !== "touch") {
        if (blockHomeTouchClick.current && event.cancelable) {
          event.preventDefault();
        }
        return;
      }
      if (event.touches.length !== 1) {
        cancelPendingHomeLongPress();
        blockHomeTouchClick.current = true;
        suppressHomeClickUntil.current =
          performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
        activeHomeTouchId.current = undefined;
        ignoreTouchPointersUntil.current = performance.now() + 700;
        cancelHomeSwipe("touch");
        return;
      }
      if (
        event.target instanceof Element &&
        event.target.closest('[data-reorder-grid][data-editing="true"]')
      ) {
        activeHomeTouchId.current = undefined;
        cancelHomeSwipe("touch");
        return;
      }

      const touch = findTouch(event.touches, touchId);

      if (!touch) return;

      const movedDistance = Math.hypot(
        touch.clientX - swipe.startX,
        touch.clientY - swipe.startY
      );

      if (movedDistance >= 8) {
        blockHomeTouchClick.current = true;
        suppressHomeClickUntil.current =
          performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
        if (event.cancelable) event.preventDefault();
      }
      if (movedDistance >= HOME_SWIPE_INTENT_PX) {
        cancelPendingHomeLongPress();
      }

      updateHomeSwipe(
        "touch",
        touch.clientX,
        touch.clientY,
        event.timeStamp,
        touch.identifier,
        node
      );
    };
    const onTouchEnd = (event: TouchEvent): void => {
      const touchId = activeHomeTouchId.current;

      if (touchId === undefined) {
        if (event.touches.length === 0 && blockHomeTouchClick.current) {
          suppressHomeClickUntil.current =
            performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
          blockHomeTouchClick.current = false;
        }
        return;
      }

      const touch = findTouch(event.changedTouches, touchId);

      if (!touch) {
        activeHomeTouchId.current = undefined;
        ignoreTouchPointersUntil.current = performance.now() + 700;
        if (blockHomeTouchClick.current) {
          suppressHomeClickUntil.current =
            performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
          blockHomeTouchClick.current = false;
        }
        cancelHomeSwipe("touch");
        return;
      }

      completeHomeSwipe(
        "touch",
        touch.clientX,
        event.timeStamp,
        touch.identifier,
        node
      );
      activeHomeTouchId.current = undefined;
      ignoreTouchPointersUntil.current = performance.now() + 700;
      if (blockHomeTouchClick.current) {
        suppressHomeClickUntil.current =
          performance.now() + HOME_SWIPE_CLICK_BLOCK_MS;
        blockHomeTouchClick.current = false;
      }
    };
    const onTouchCancel = (): void => {
      blockHomeTouchClick.current = false;
      if (activeHomeTouchId.current === undefined) return;

      activeHomeTouchId.current = undefined;
      ignoreTouchPointersUntil.current = performance.now() + 700;
      cancelHomeSwipe("touch");
    };

    node.addEventListener("touchstart", onTouchStart, {
      capture: true,
      passive: true,
    });
    node.addEventListener("touchmove", onTouchMove, {
      capture: true,
      passive: false,
    });
    node.addEventListener("touchend", onTouchEnd, {
      capture: true,
      passive: true,
    });
    node.addEventListener("touchcancel", onTouchCancel, {
      capture: true,
      passive: true,
    });

    return () => {
      node.removeEventListener("touchstart", onTouchStart, true);
      node.removeEventListener("touchmove", onTouchMove, true);
      node.removeEventListener("touchend", onTouchEnd, true);
      node.removeEventListener("touchcancel", onTouchCancel, true);
    };
    // Rebind only when the state values captured by the swipe helpers change.
    // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks-addons/no-unused-deps
  }, [activeApp, homePage]);

  const openApp = (app: AppId): void => {
    clearAnimationTimer();
    clearHoldTimer();
    setActiveApp(app);
    if (app !== "photos") setPhotoViewerOpen(false);
    setLastApp(app);
    setAppMotion("active");
    setDragProgress(0);
  };
  const handleSpotifyNowPlayingChange = useCallback(
    (nextNowPlaying: SpotifyNowPlaying): void => {
      setSpotifyHasStarted(true);
      setSpotifyNowPlaying((current) =>
        current.artist === nextNowPlaying.artist &&
        current.artwork === nextNowPlaying.artwork &&
        current.isPlaying === nextNowPlaying.isPlaying &&
        current.source === nextNowPlaying.source &&
        current.title === nextNowPlaying.title
          ? current
          : nextNowPlaying
      );
    },
    []
  );
  const toggleSpotifyPlayback = useCallback((): void => {
    const audio = spotifyAudio.current;

    if (!audio) return;
    if (audio.paused || audio.ended) {
      if (audio.ended) audio.currentTime = 0;
      setSpotifyHasStarted(true);
      audio.play().catch(() => {
        setSpotifyNowPlaying((current) => ({
          ...current,
          isPlaying: false,
        }));
      });
      return;
    }

    audio.pause();
  }, []);
  useEffect(() => {
    let handlersRegistered = false;

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", toggleSpotifyPlayback);
        navigator.mediaSession.setActionHandler("pause", toggleSpotifyPlayback);
        handlersRegistered = true;
      } catch {
        // Some embedded Safari versions expose Media Session without handlers.
      }
    }

    return () => {
      if (!handlersRegistered) return;
      // Null is required by the Media Session API to unregister a handler.
      // eslint-disable-next-line unicorn/no-null
      navigator.mediaSession.setActionHandler("play", null);
      // eslint-disable-next-line unicorn/no-null
      navigator.mediaSession.setActionHandler("pause", null);
    };
  }, [toggleSpotifyPlayback]);
  const startControlCenterSwipe = (
    event: React.PointerEvent<HTMLElement>
  ): void => {
    if (!event.isPrimary) return;

    controlCenterSwipe.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The gesture still completes when capture is unavailable.
    }
  };
  const finishControlCenterSwipe = (
    event: React.PointerEvent<HTMLElement>
  ): void => {
    const swipe = controlCenterSwipe.current;

    if (event.pointerId !== swipe.pointerId) return;

    const deltaX = event.clientX - swipe.startX;
    const deltaY = event.clientY - swipe.startY;

    controlCenterSwipe.current.pointerId = -1;
    if (
      controlCenterOpen &&
      deltaY <= -48 &&
      Math.abs(deltaY) > Math.abs(deltaX) * 1.1
    ) {
      setControlCenterOpen(false);
      return;
    }
    if (deltaY >= 48 && deltaY > Math.abs(deltaX) * 1.1) {
      setControlCenterOpen(true);
    }
  };
  const moveControlCenterSwipe = (
    event: React.PointerEvent<HTMLElement>
  ): void => {
    const swipe = controlCenterSwipe.current;

    if (event.pointerId !== swipe.pointerId) return;

    const deltaX = event.clientX - swipe.startX;
    const deltaY = event.clientY - swipe.startY;

    if (
      controlCenterOpen &&
      deltaY <= -48 &&
      Math.abs(deltaY) > Math.abs(deltaX) * 1.1
    ) {
      controlCenterSwipe.current.pointerId = -1;
      setControlCenterOpen(false);
      return;
    }
    if (!controlCenterOpen && deltaY >= 48 && deltaY > Math.abs(deltaX) * 1.1) {
      controlCenterSwipe.current.pointerId = -1;
      setControlCenterOpen(true);
    }
  };
  const startControlCenterTouch = (
    event: React.TouchEvent<HTMLElement>
  ): void => {
    const touch = event.touches.item(0);

    if (!touch || event.touches.length !== 1) return;
    controlCenterSwipe.current = {
      pointerId: touch.identifier,
      startX: touch.clientX,
      startY: touch.clientY,
    };
  };
  const moveControlCenterTouch = (
    event: React.TouchEvent<HTMLElement>
  ): void => {
    const swipe = controlCenterSwipe.current;
    let touch: React.Touch | undefined;

    for (let index = 0; index < event.touches.length; index += 1) {
      const candidate = event.touches.item(index);

      if (candidate?.identifier === swipe.pointerId) {
        touch = candidate;
        break;
      }
    }
    if (!touch) return;

    const deltaX = touch.clientX - swipe.startX;
    const deltaY = touch.clientY - swipe.startY;

    if (event.cancelable) event.preventDefault();
    if (
      controlCenterOpen &&
      deltaY <= -48 &&
      Math.abs(deltaY) > Math.abs(deltaX) * 1.1
    ) {
      controlCenterSwipe.current.pointerId = -1;
      setControlCenterOpen(false);
      return;
    }
    if (!controlCenterOpen && deltaY >= 48 && deltaY > Math.abs(deltaX) * 1.1) {
      controlCenterSwipe.current.pointerId = -1;
      setControlCenterOpen(true);
    }
  };
  const cancelControlCenterSwipe = (): void => {
    controlCenterSwipe.current.pointerId = -1;
  };
  const openSpotify = (): void => {
    const audio = spotifyAudio.current || new Audio(SPOTIFY_SOURCE);

    audio.autoplay = true;
    audio.preload = "auto";
    spotifyAudio.current = audio;
    setSpotifyHasStarted(true);
    if (audio.ended) audio.currentTime = 0;
    audio.play().catch(() => audio.pause());
    openApp("spotify");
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
    ((activeApp === "photos" && !photoViewerOpen) ||
      activeApp === "calendar" ||
      activeApp === "reminders" ||
      activeApp === "youtube");
  const primaryAppItems: ReorderableAppGridItem[] = [
    {
      content: (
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
      ),
      id: "linkedin",
    },
    {
      content: (
        <App
          aria-label="Instagram, 5 notifications"
          href={INSTAGRAM_WEB_URL}
          onClick={openInstagram}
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
      ),
      id: "instagram",
    },
    {
      content: (
        <AppButton aria-label="YouTube" onClick={() => openApp("youtube")}>
          <BrandIconTile>
            <img alt="" src="/System/Icons/ios-youtube.png" />
          </BrandIconTile>
          <span>YouTube</span>
        </AppButton>
      ),
      id: "youtube",
    },
    {
      content: (
        <AppButton aria-label="Spotify" onClick={openSpotify}>
          <BrandIconTile>
            <img alt="" src="/System/Icons/ios-spotify.webp" />
          </BrandIconTile>
          <span>Spotify</span>
        </AppButton>
      ),
      id: "spotify",
    },
    {
      content: (
        <AppButton aria-label="Notes" onClick={() => openApp("notes")}>
          <BrandIconTile>
            <img alt="" src="/System/Icons/ios-notes.png" />
          </BrandIconTile>
          <span>Notes</span>
        </AppButton>
      ),
      id: "notes",
    },
    {
      content: (
        <AppButton aria-label="Calendar" onClick={() => openApp("calendar")}>
          <IconTile $background="#fff">
            <CalendarIcon aria-hidden="true">
              <small>{calendarWeekday}</small>
              <strong>{now.getDate()}</strong>
            </CalendarIcon>
          </IconTile>
          <span>Calendar</span>
        </AppButton>
      ),
      id: "calendar",
    },
    {
      content: (
        <AppButton aria-label="Reminders" onClick={() => openApp("reminders")}>
          <BrandIconTile>
            <img alt="" src="/System/Icons/ios-reminders.png" />
          </BrandIconTile>
          <span>Reminders</span>
        </AppButton>
      ),
      id: "reminders",
    },
  ];
  const secondaryAppItems: ReorderableAppGridItem[] = [
    {
      content: (
        <App href="https://competopia.ai" rel="noreferrer" target="_blank">
          <IconTile $background="#080808">
            <img alt="" src="/System/Icons/competopia-mobile.png" />
          </IconTile>
          <span>Competopia</span>
        </App>
      ),
      id: "competopia",
    },
    {
      content: (
        <App href="https://theklangers.com" rel="noreferrer" target="_blank">
          <IconTile $background="#050505">
            <img alt="" src="/System/Icons/theklangers.png" />
          </IconTile>
          <span>Klangers</span>
        </App>
      ),
      id: "klangers",
    },
    {
      content: (
        <App
          href="https://cad.onshape.com/documents/9f0e48caee2b21d8ca99a92a/w/d3ca10ac6dd35c80084751a5/e/6c60fe8b235f378768a128ac?renderMode=0&uiState=698309f7e5e25d2aa2423d55"
          rel="noreferrer"
          target="_blank"
        >
          <IconTile $background="#fff">
            <img alt="" src="/System/Icons/ios-sentinel.png" />
          </IconTile>
          <span>Sentinel</span>
        </App>
      ),
      id: "sentinel",
    },
    {
      content: (
        <App
          href="https://www.tiktok.com/@yovaai"
          rel="noreferrer"
          target="_blank"
        >
          <BrandIconTile>
            <img alt="" src="/System/Icons/ios-yova.png" />
          </BrandIconTile>
          <span>Yova</span>
        </App>
      ),
      id: "yova",
    },
    {
      content: (
        <App
          href="https://www.sfpianocompetition.org/"
          rel="noreferrer"
          target="_blank"
        >
          <IconTile $background="#0b0b0b">
            <img alt="" src="/System/Icons/ios-sfipc.png" />
          </IconTile>
          <span>SFIPC</span>
        </App>
      ),
      id: "sfipc",
    },
  ];

  return (
    <Shell aria-label="Andrew Gu iOS portfolio">
      <IOSStatusBar dark={darkStatusBar} time={time} />
      <DynamicIsland
        $nowPlaying={spotifyHasStarted}
        aria-label="Hold the Dynamic Island to drop Yoshi"
        onContextMenu={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            dropYoshi();
          }
        }}
        onLostPointerCapture={finishDynamicIslandHold}
        onPointerCancel={finishDynamicIslandHold}
        onPointerDown={startDynamicIslandHold}
        onPointerMove={moveDynamicIslandHold}
        onPointerUp={finishDynamicIslandHold}
        type="button"
      >
        {spotifyHasStarted && (
          <>
            <IslandArtwork alt="" src={spotifyNowPlaying.artwork} />
            <IslandActivity $playing={spotifyNowPlaying.isPlaying}>
              <i />
              <i />
              <i />
              <i />
            </IslandActivity>
          </>
        )}
      </DynamicIsland>
      {!controlCenterOpen && (
        <ControlCenterGestureZone
          aria-label="Open Control Center"
          data-testid="control-center-gesture"
          onClick={() => setControlCenterOpen(true)}
          onLostPointerCapture={cancelControlCenterSwipe}
          onPointerCancel={cancelControlCenterSwipe}
          onPointerDown={startControlCenterSwipe}
          onPointerMove={moveControlCenterSwipe}
          onPointerUp={finishControlCenterSwipe}
          onTouchMove={moveControlCenterTouch}
          onTouchStart={startControlCenterTouch}
          type="button"
        />
      )}

      <Wallpaper>
        <HomePages
          ref={homePages}
          aria-label={`Home screen page ${homePage + 1} of 2`}
          onClickCapture={(event) => {
            if (performance.now() >= suppressHomeClickUntil.current) return;
            event.preventDefault();
            event.stopPropagation();
          }}
          onDragStartCapture={(event) => event.preventDefault()}
          onLostPointerCapture={() => cancelHomeSwipe("pointer")}
          onPointerCancel={() => cancelHomeSwipe("pointer")}
          onPointerDown={startHomeSwipe}
          onPointerMove={moveHomeSwipe}
          onPointerUp={finishHomeSwipe}
        >
          <HomePageTrack
            ref={homeTrack}
            $dragging={homeDragging}
            $offset={homeDragOffset}
            $page={homePage}
          >
            <HomePage
              aria-hidden={homePage !== 0}
              aria-label="Main apps"
              inert={homePage !== 0 ? true : undefined}
            >
              <NotesWidget
                aria-label="Open Notes: hi, this is my personal website"
                onClick={() => openApp("notes")}
                type="button"
              >
                <NotesWidgetHeader>
                  <img alt="" src="/System/Icons/ios-notes.png" />
                  <span>Notes</span>
                </NotesWidgetHeader>
                <NotesWidgetTitle>
                  hi, this is my personal website :))
                </NotesWidgetTitle>
                <NotesWidgetFooter>
                  <strong>Andrew Gu</strong>
                  <time dateTime={machineDate}>{date}</time>
                </NotesWidgetFooter>
              </NotesWidget>
              <Apps
                ariaLabel="Apps"
                items={primaryAppItems}
                storageKey="therealguster-ios-home-primary-v1"
              />
              <PhotosWidgetSlot>
                <PhotosWidget
                  active={activeApp === "home" && homePage === 0}
                  onOpen={() => openApp("photos")}
                  photos={photoWidgetItems}
                />
                <PhotosWidgetLabel aria-hidden="true">Photos</PhotosWidgetLabel>
              </PhotosWidgetSlot>
            </HomePage>

            <HomePage
              aria-hidden={homePage !== 1}
              aria-label="More apps"
              inert={homePage !== 1 ? true : undefined}
            >
              <NotesWidget
                aria-label="Open Notes: these are the apps and projects I've created"
                onClick={() => openApp("notes")}
                type="button"
              >
                <NotesWidgetHeader>
                  <img alt="" src="/System/Icons/ios-notes.png" />
                  <span>Notes</span>
                </NotesWidgetHeader>
                <NotesWidgetTitle>
                  these are the apps/projects i&apos;ve created. check them out!
                </NotesWidgetTitle>
                <NotesWidgetFooter>
                  <strong>Andrew Gu</strong>
                  <time dateTime={machineDate}>{date}</time>
                </NotesWidgetFooter>
              </NotesWidget>
              <SecondaryApps
                ariaLabel="More apps"
                items={secondaryAppItems}
                storageKey="therealguster-ios-home-secondary-v1"
              />
            </HomePage>
          </HomePageTrack>
        </HomePages>

        <YoshiPile>
          {yoshiDrops.map((drop) => {
            const yoshiStyle = {
              "--yoshi-drift": `${drop.drift}px`,
              "--yoshi-rest": `${drop.restingRotation}deg`,
              "--yoshi-spin": `${drop.spin}deg`,
            } as CSSProperties;

            return (
              <FallingYoshi
                key={drop.id}
                $bottom={drop.bottom}
                $layer={drop.layer}
                $left={drop.left}
                $size={drop.size}
                aria-label="Remove Yoshi"
                onClick={() =>
                  setYoshiDrops((currentDrops) =>
                    currentDrops.filter(({ id }) => id !== drop.id)
                  )
                }
                style={yoshiStyle}
                type="button"
              >
                <img alt="" src="/System/Media/fat-yoshi.png" />
              </FallingYoshi>
            );
          })}
        </YoshiPile>

        <PageDots aria-label="Home screen pages">
          <PageDot
            $active={homePage === 0}
            aria-current={homePage === 0 ? "page" : undefined}
            aria-label="Show first home screen page"
            onClick={() => setHomePage(0)}
            type="button"
          />
          <PageDot
            $active={homePage === 1}
            aria-current={homePage === 1 ? "page" : undefined}
            aria-label="Show second home screen page"
            onClick={() => setHomePage(1)}
            type="button"
          />
        </PageDots>
        <Dock aria-label="Dock">
          <AppButton aria-label="Safari" onClick={() => openApp("safari")}>
            <IconTile $background="#fff">
              <img alt="" src="/System/Icons/ios-safari.png" />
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

      {controlCenterOpen && (
        <ControlCenter
          aria-label="Control Center"
          aria-modal="true"
          onLostPointerCapture={cancelControlCenterSwipe}
          onPointerCancel={cancelControlCenterSwipe}
          onPointerDown={startControlCenterSwipe}
          onPointerMove={moveControlCenterSwipe}
          onPointerUp={finishControlCenterSwipe}
          onTouchMove={moveControlCenterTouch}
          onTouchStart={startControlCenterTouch}
          role="dialog"
        >
          <ControlCenterDismiss
            aria-label="Close Control Center"
            onClick={() => setControlCenterOpen(false)}
            type="button"
          />
          <MiniPlayer aria-label="Spotify mini player">
            <img alt="" src={spotifyNowPlaying.artwork} />
            <MiniPlayerDetails>
              <small>Spotify</small>
              <strong>{spotifyNowPlaying.title}</strong>
              <span>{spotifyNowPlaying.artist}</span>
            </MiniPlayerDetails>
            <MiniPlayerToggle
              aria-label={
                spotifyNowPlaying.isPlaying ? "Pause Spotify" : "Play Spotify"
              }
              onClick={toggleSpotifyPlayback}
              type="button"
            >
              {spotifyNowPlaying.isPlaying ? (
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path
                    d="M6.5 4.5h4v15h-4zm7 0h4v15h-4z"
                    fill="currentColor"
                  />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m7.5 4.2 12 7.8-12 7.8z" fill="currentColor" />
                </svg>
              )}
            </MiniPlayerToggle>
          </MiniPlayer>
          <ControlCenterHint>
            Swipe up or tap outside to close
          </ControlCenterHint>
        </ControlCenter>
      )}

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
          {activeApp === "reminders" && (
            <RemindersApp onClose={minimizeActiveApp} />
          )}
          {activeApp === "safari" && <SafariApp onClose={minimizeActiveApp} />}
          {activeApp === "spotify" && spotifyAudio.current && (
            <SpotifyApp
              audio={spotifyAudio.current}
              onClose={minimizeActiveApp}
              onNowPlayingChange={handleSpotifyNowPlayingChange}
            />
          )}
          {activeApp === "youtube" && (
            <YouTubeApp
              foreground={
                appMotion !== "switcher" && appMotion !== "minimizing"
              }
              onClose={minimizeActiveApp}
            />
          )}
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
