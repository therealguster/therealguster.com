import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";

type SpotifyAppProps = {
  audio: HTMLAudioElement;
  onClose: () => void;
};

type TabId = "home" | "search" | "library";

type Track = {
  album: string;
  artist: string;
  artwork: string;
  color: string;
  id: string;
  source: string;
  title: string;
};

const PLAYLIST_NAME = ";)";
const SPOTIFY_MEDIA_ROOT = "/System/Media/spotify/wink";
const PLAYLIST_ARTWORK = `${SPOTIFY_MEDIA_ROOT}/05-crying.jpg`;

const TRACKS: Track[] = [
  {
    album: "Crying",
    artist: "fakemink archive",
    artwork: `${SPOTIFY_MEDIA_ROOT}/05-crying.jpg`,
    color: "#56505b",
    id: "crying",
    source: `${SPOTIFY_MEDIA_ROOT}/05-crying.mp3`,
    title: "Crying",
  },
  {
    album: "ksuuvi buckets",
    artist: "ksuuvi",
    artwork: `${SPOTIFY_MEDIA_ROOT}/01-trance.jpg`,
    color: "#1a6f96",
    id: "trance",
    source: `${SPOTIFY_MEDIA_ROOT}/01-trance.mp3`,
    title: "trance",
  },
  {
    album: "foreign",
    artist: "lungskull",
    artwork: `${SPOTIFY_MEDIA_ROOT}/02-foreign.jpg`,
    color: "#4d3b28",
    id: "foreign",
    source: `${SPOTIFY_MEDIA_ROOT}/02-foreign.mp3`,
    title: "foreign",
  },
  {
    album: "Xavier",
    artist: "xaviersobased",
    artwork: `${SPOTIFY_MEDIA_ROOT}/03-party-at-my-place.jpg`,
    color: "#673a78",
    id: "party-at-my-place",
    source: `${SPOTIFY_MEDIA_ROOT}/03-party-at-my-place.mp3`,
    title: "Party At My Place",
  },
  {
    album: "Terrified .",
    artist: "fakemink",
    artwork: `${SPOTIFY_MEDIA_ROOT}/04-night-blooming-jasmine.jpg`,
    color: "#504441",
    id: "night-blooming-jasmine",
    source: `${SPOTIFY_MEDIA_ROOT}/04-night-blooming-jasmine.mp3`,
    title: "Night , Blooming Jasmine .",
  },
  {
    album: "Bin Reaper",
    artist: "BabyTron",
    artwork: `${SPOTIFY_MEDIA_ROOT}/06-jesus-shuttlesworth.jpg`,
    color: "#713d24",
    id: "jesus-shuttlesworth",
    source: `${SPOTIFY_MEDIA_ROOT}/06-jesus-shuttlesworth.mp3`,
    title: "Jesus Shuttlesworth",
  },
  {
    album: "paris apartment freestyle",
    artist: "akselbolt",
    artwork: `${SPOTIFY_MEDIA_ROOT}/07-paris-apartment-freestyle.jpg`,
    color: "#665a73",
    id: "paris-apartment-freestyle",
    source: `${SPOTIFY_MEDIA_ROOT}/07-paris-apartment-freestyle.mp3`,
    title: "paris apartment freestyle",
  },
  {
    album: "wish me away",
    artist: "*67",
    artwork: `${SPOTIFY_MEDIA_ROOT}/08-wish-me-away.jpg`,
    color: "#4c455d",
    id: "wish-me-away",
    source: `${SPOTIFY_MEDIA_ROOT}/08-wish-me-away.mp3`,
    title: "wish me away",
  },
  {
    album: "hi wassup",
    artist: "akoge",
    artwork: `${SPOTIFY_MEDIA_ROOT}/09-hi-wassup.jpg`,
    color: "#5a3d44",
    id: "hi-wassup",
    source: `${SPOTIFY_MEDIA_ROOT}/09-hi-wassup.mp3`,
    title: "hi wassup",
  },
  {
    album: "jiggy",
    artist: "ksuuvi",
    artwork: `${SPOTIFY_MEDIA_ROOT}/10-jiggy.jpg`,
    color: "#6e3450",
    id: "jiggy",
    source: `${SPOTIFY_MEDIA_ROOT}/10-jiggy.mp3`,
    title: "jiggy",
  },
  {
    album: "benzos n da c",
    artist: "tears",
    artwork: `${SPOTIFY_MEDIA_ROOT}/11-benzos-n-da-c.jpg`,
    color: "#3b485b",
    id: "benzos-n-da-c",
    source: `${SPOTIFY_MEDIA_ROOT}/11-benzos-n-da-c.mp3`,
    title: "benzos n da c",
  },
  {
    album: "Keep it goin xav",
    artist: "xaviersobased",
    artwork: `${SPOTIFY_MEDIA_ROOT}/12-special.jpg`,
    color: "#5e2445",
    id: "special",
    source: `${SPOTIFY_MEDIA_ROOT}/12-special.mp3`,
    title: "Special",
  },
  {
    album: "Stash Muzik",
    artist: "Darkky Cave",
    artwork: `${SPOTIFY_MEDIA_ROOT}/13-steep-one.jpg`,
    color: "#3a4e60",
    id: "steep-one",
    source: `${SPOTIFY_MEDIA_ROOT}/13-steep-one.mp3`,
    title: "Steep One",
  },
  {
    album: "malware exe",
    artist: "yuke",
    artwork: `${SPOTIFY_MEDIA_ROOT}/14-malware-exe.jpg`,
    color: "#4c2f6b",
    id: "malware-exe",
    source: `${SPOTIFY_MEDIA_ROOT}/14-malware-exe.mp3`,
    title: "malware exe",
  },
  {
    album: "uptownmademe",
    artist: "ksuuvi",
    artwork: `${SPOTIFY_MEDIA_ROOT}/15-i-feel-like.jpg`,
    color: "#3d5641",
    id: "i-feel-like",
    source: `${SPOTIFY_MEDIA_ROOT}/15-i-feel-like.mp3`,
    title: "i feel like",
  },
  {
    album: "Say10",
    artist: "twentythree",
    artwork: `${SPOTIFY_MEDIA_ROOT}/16-say10.jpg`,
    color: "#2f3548",
    id: "say10",
    source: `${SPOTIFY_MEDIA_ROOT}/16-say10.mp3`,
    title: "Say10",
  },
];

const getLoadedTrackIndex = (audio: HTMLAudioElement): number => {
  const loadedSource = audio.currentSrc || audio.src;
  const loadedIndex = TRACKS.findIndex(({ source }) =>
    loadedSource.endsWith(source)
  );

  return Math.max(loadedIndex, 0);
};

const Screen = styled.section`
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue",
    sans-serif;
  inset: 0;
  overflow: hidden;
  padding-top: max(44px, env(safe-area-inset-top));
  position: absolute;
  -webkit-font-smoothing: antialiased;

  button,
  input {
    font: inherit;
  }

  button {
    border: 0;
  }
`;

const TopBar = styled.header`
  align-items: center;
  display: flex;
  flex: 0 0 45px;
  gap: 12px;
  min-height: 45px;
  justify-content: space-between;
  padding: 0 17px;

  > button {
    align-items: center;
    background: rgb(255 255 255 / 10%);
    border-radius: 50%;
    color: #fff;
    display: flex;
    height: 38px;
    justify-content: center;
    width: 38px;

    &:active {
      transform: scale(0.92);
    }
  }

  h1 {
    flex: 1;
    font-size: 20px;
    letter-spacing: -0.035em;
    margin: 0;
  }
`;

const Avatar = styled.div`
  align-items: center;
  background: #1ed760;
  border-radius: 50%;
  color: #07140b;
  display: flex;
  font-size: 14px;
  font-weight: 800;
  height: 30px;
  justify-content: center;
  width: 30px;
`;

const ScrollArea = styled.main`
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: 147px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const HomeBackdrop = styled.div<{ $artwork: string }>`
  background:
    linear-gradient(180deg, rgb(0 0 0 / 7%) 0, #000 365px),
    linear-gradient(135deg, rgb(27 155 78 / 54%), rgb(36 36 36 / 55) 47%, #000),
    url("${({ $artwork }) => $artwork}") center 28% / cover;
  min-height: 100%;
  padding: 10px 17px 30px;
`;

const FilterChips = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 17px;

  button {
    background: #2a2a2a;
    border-radius: 999px;
    color: #fff;
    font-size: 13px;
    font-weight: 650;
    min-height: 34px;
    padding: 0 15px;

    &[aria-pressed="true"] {
      background: #1ed760;
      color: #07140b;
    }
  }
`;

const QuickGrid = styled.div`
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  button {
    align-items: center;
    background: rgb(51 51 51 / 86%);
    border-radius: 5px;
    color: #fff;
    display: flex;
    font-size: 12px;
    font-weight: 700;
    min-width: 0;
    overflow: hidden;
    padding: 0 8px 0 0;
    text-align: left;

    &:active {
      background: #535353;
    }

    img {
      flex: 0 0 48px;
      height: 48px;
      margin-right: 9px;
      object-fit: cover;
      width: 48px;
    }

    span {
      display: -webkit-box;
      line-height: 1.15;
      overflow: hidden;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
  }
`;

const Section = styled.section`
  margin-top: 25px;

  > header {
    align-items: baseline;
    display: flex;
    justify-content: space-between;
    margin-bottom: 13px;

    h2 {
      font-size: 22px;
      letter-spacing: -0.045em;
      margin: 0;
    }

    button {
      background: transparent;
      color: #b3b3b3;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      padding: 8px 0;
      text-transform: uppercase;
    }
  }
`;

const Hero = styled.article`
  background: linear-gradient(135deg, #60388e, #162a72 55%, #111);
  border-radius: 10px;
  box-shadow: 0 12px 30px rgb(0 0 0 / 30%);
  display: grid;
  gap: 14px;
  grid-template-columns: 106px minmax(0, 1fr);
  overflow: hidden;
  padding: 13px;
  touch-action: manipulation;

  &:active {
    filter: brightness(0.9);
    transform: scale(0.99);
  }

  &:focus-visible {
    outline: 3px solid #1ed760;
    outline-offset: 3px;
  }

  img {
    aspect-ratio: 1;
    border-radius: 5px;
    height: 100%;
    max-height: 120px;
    object-fit: cover;
    width: 100%;
  }

  > div {
    align-self: center;
    min-width: 0;
  }

  small {
    color: #d8d4e5;
    display: block;
    font-size: 10px;
    font-weight: 750;
    letter-spacing: 0.1em;
    margin-bottom: 6px;
    text-transform: uppercase;
  }

  h3 {
    font-size: 18px;
    letter-spacing: -0.035em;
    line-height: 1.05;
    margin: 0 0 6px;
  }

  p {
    color: #d4d4d4;
    font-size: 11px;
    line-height: 1.3;
    margin: 0;
  }
`;

const HeroActions = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 10px;

  button {
    align-items: center;
    background: #1ed760;
    border-radius: 50%;
    color: #000;
    display: flex;
    height: 37px;
    justify-content: center;
    padding-left: 4px;
    width: 37px;
  }
`;

const CardScroller = styled.div`
  display: grid;
  gap: 14px;
  grid-auto-columns: minmax(125px, 38%);
  grid-auto-flow: column;
  margin: 0 -17px;
  overflow-x: auto;
  padding: 0 17px 4px;
  scroll-snap-type: x proximity;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const AlbumCard = styled.button`
  background: transparent;
  color: #fff;
  min-width: 0;
  padding: 0;
  scroll-snap-align: start;
  text-align: left;

  img {
    aspect-ratio: 1;
    border-radius: 7px;
    box-shadow: 0 8px 19px rgb(0 0 0 / 35%);
    display: block;
    object-fit: cover;
    width: 100%;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 13px;
    margin-top: 9px;
  }

  span {
    color: #a7a7a7;
    font-size: 11px;
    margin-top: 4px;
  }

  &:active img {
    filter: brightness(0.72);
    transform: scale(0.98);
  }
`;

const Page = styled.div`
  min-height: 100%;
  padding: 10px 17px 30px;

  > h2 {
    font-size: 25px;
    letter-spacing: -0.045em;
    margin: 7px 0 16px;
  }
`;

const SearchBox = styled.label`
  align-items: center;
  background: #fff;
  border-radius: 8px;
  color: #202020;
  display: flex;
  gap: 9px;
  min-height: 43px;
  padding: 0 12px;

  svg {
    flex: 0 0 20px;
  }

  input {
    background: transparent;
    border: 0;
    color: #111;
    font-size: 15px;
    font-weight: 600;
    min-width: 0;
    outline: 0;
    width: 100%;

    &::placeholder {
      color: #5f5f5f;
      opacity: 1;
    }
  }
`;

const BrowseGrid = styled.div`
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(2, minmax(0, 1fr));

  button {
    aspect-ratio: 1.55;
    background: ${({ color }: { color?: string }) => color || "#333"};
    border-radius: 8px;
    color: #fff;
    font-size: 15px;
    font-weight: 800;
    overflow: hidden;
    padding: 13px;
    position: relative;
    text-align: left;

    img {
      border-radius: 4px;
      bottom: -10px;
      box-shadow: 0 4px 12px rgb(0 0 0 / 40%);
      height: 64px;
      object-fit: cover;
      position: absolute;
      right: -9px;
      transform: rotate(23deg);
      width: 64px;
    }
  }
`;

const TrackList = styled.ul`
  list-style: none;
  margin: 17px 0 0;
  padding: 0;
`;

const TrackRow = styled.li<{ $active: boolean }>`
  align-items: center;
  display: grid;
  gap: 11px;
  grid-template-columns: minmax(0, 1fr) 38px;
  min-height: 61px;

  > button:first-child {
    align-items: center;
    background: transparent;
    color: #fff;
    display: grid;
    gap: 11px;
    grid-template-columns: 48px minmax(0, 1fr);
    min-width: 0;
    padding: 0;
    text-align: left;
    width: 100%;
  }

  img {
    border-radius: 4px;
    height: 48px;
    object-fit: cover;
    width: 48px;
  }

  div {
    min-width: 0;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: ${({ $active }) => ($active ? "#1ed760" : "#fff")};
    font-size: 14px;
  }

  span {
    color: #a7a7a7;
    font-size: 11px;
    margin-top: 4px;
  }

  > button:last-child {
    background: transparent;
    color: #b3b3b3;
    font-size: 20px;
    height: 44px;
    letter-spacing: 2px;
    padding: 0;
  }
`;

const LibraryFilters = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 13px;
  overflow-x: auto;

  button {
    background: #2a2a2a;
    border-radius: 999px;
    color: #fff;
    font-size: 12px;
    min-height: 33px;
    padding: 0 14px;
    white-space: nowrap;
  }
`;

const PlaylistCover = styled.div`
  align-items: center;
  background: linear-gradient(135deg, #5038a0, #b5f6dd);
  border-radius: 4px;
  display: flex;
  font-size: 25px;
  height: 48px;
  justify-content: center;
  overflow: hidden;
  width: 48px;

  img {
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
`;

const PlayerDock = styled.div`
  bottom: calc(64px + env(safe-area-inset-bottom));
  left: 7px;
  position: absolute;
  right: 7px;
  z-index: 7;
`;

const MiniPlayer = styled.div<{ $color: string }>`
  align-items: center;
  background: linear-gradient(100deg, ${({ $color }) => $color}, #242424 85%);
  border-radius: 7px;
  box-shadow: 0 4px 18px rgb(0 0 0 / 34%);
  display: grid;
  gap: 2px;
  grid-template-columns: minmax(0, 1fr) 42px 42px;
  height: 57px;
  overflow: hidden;
  padding-right: 2px;
  position: relative;

  > button:first-of-type {
    align-items: center;
    background: transparent;
    color: #fff;
    display: grid;
    gap: 9px;
    grid-template-columns: 49px minmax(0, 1fr);
    height: 57px;
    min-width: 0;
    padding: 0;
    text-align: left;
    width: 100%;
  }

  img {
    height: 43px;
    margin-left: 6px;
    object-fit: cover;
    width: 43px;
  }

  div {
    min-width: 0;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 12px;
  }

  span {
    color: #ddd;
    font-size: 10px;
    margin-top: 2px;
  }

  > button:not(:first-of-type) {
    align-items: center;
    background: transparent;
    color: #fff;
    display: flex;
    height: 44px;
    justify-content: center;
    padding: 0;
  }
`;

const MiniProgress = styled.div<{ $progress: number }>`
  background: linear-gradient(
    to right,
    #fff ${({ $progress }) => $progress}%,
    rgb(255 255 255 / 28%) ${({ $progress }) => $progress}%
  );
  bottom: 0;
  height: 2px;
  left: 4px;
  position: absolute;
  right: 4px;
`;

const TabBar = styled.nav`
  align-items: flex-start;
  background: linear-gradient(to top, #000 70%, rgb(0 0 0 / 92%));
  bottom: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  height: calc(69px + env(safe-area-inset-bottom));
  left: 0;
  padding: 6px 9px env(safe-area-inset-bottom);
  position: absolute;
  right: 0;
  z-index: 6;

  button {
    align-items: center;
    background: transparent;
    color: #a7a7a7;
    display: flex;
    flex-direction: column;
    font-size: 9px;
    gap: 3px;
    min-height: 48px;
    padding: 2px 0 0;

    &[aria-current="page"] {
      color: #fff;
    }

    svg {
      height: 24px;
      width: 24px;
    }
  }
`;

const NowPlaying = styled.section<{ $color: string; $visible: boolean }>`
  background:
    linear-gradient(180deg, ${({ $color }) => $color}, #151515 67%, #090909),
    #151515;
  display: flex;
  flex-direction: column;
  inset: 0;
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: calc(max(44px, env(safe-area-inset-top)) + 4px) 23px
    calc(25px + env(safe-area-inset-bottom));
  pointer-events: ${({ $visible }) => ($visible ? "auto" : "none")};
  position: absolute;
  transform: translateY(${({ $visible }) => ($visible ? "0" : "101%")});
  transition: transform 390ms cubic-bezier(0.2, 0.8, 0.2, 1);
  z-index: 12;

  @media (prefers-reduced-motion: reduce) {
    transition-duration: 1ms;
  }
`;

const NowHeader = styled.header`
  align-items: center;
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 44px;
  text-align: center;

  button {
    align-items: center;
    background: transparent;
    color: #fff;
    display: flex;
    height: 44px;
    justify-content: center;
    padding: 0;
  }

  div {
    min-width: 0;
  }

  small,
  strong {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  small {
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.12em;
  }

  strong {
    font-size: 11px;
    margin-top: 3px;
  }
`;

const NowArtwork = styled.img`
  aspect-ratio: 1;
  border-radius: 9px;
  box-shadow: 0 18px 45px rgb(0 0 0 / 42%);
  margin: clamp(18px, 5vh, 42px) auto clamp(21px, 5vh, 44px);
  max-height: min(43vh, 355px);
  object-fit: cover;
  width: min(100%, 355px);

  @media (max-height: 680px) {
    max-height: 39vh;
  }
`;

const TrackMeta = styled.div`
  align-items: center;
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0, 1fr) 42px;

  div {
    min-width: 0;
  }

  strong,
  span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    font-size: 20px;
    letter-spacing: -0.03em;
  }

  span {
    color: rgb(255 255 255 / 66%);
    font-size: 14px;
    margin-top: 4px;
  }

  button {
    background: transparent;
    color: #1ed760;
    font-size: 27px;
    height: 44px;
    padding: 0;
  }
`;

const Timeline = styled.div<{ $progress: number }>`
  margin-top: 17px;

  input {
    appearance: none;
    background: linear-gradient(
      to right,
      #fff ${({ $progress }) => $progress}%,
      rgb(255 255 255 / 30%) ${({ $progress }) => $progress}%
    );
    border-radius: 999px;
    display: block;
    height: 4px;
    margin: 0;
    touch-action: manipulation;
    width: 100%;

    &::-webkit-slider-thumb {
      appearance: none;
      background: #fff;
      border-radius: 50%;
      height: 12px;
      width: 12px;
    }

    &::-moz-range-thumb {
      background: #fff;
      border: 0;
      border-radius: 50%;
      height: 12px;
      width: 12px;
    }
  }

  div {
    color: rgb(255 255 255 / 62%);
    display: flex;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    justify-content: space-between;
    margin-top: 7px;
  }
`;

const MainControls = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-around;
  margin-top: 8px;

  button {
    align-items: center;
    background: transparent;
    color: #fff;
    display: flex;
    height: 54px;
    justify-content: center;
    padding: 0;
    width: 54px;

    &:active {
      transform: scale(0.92);
    }

    &:nth-child(3) {
      background: #fff;
      border-radius: 50%;
      color: #000;
      height: 60px;
      width: 60px;
    }
  }
`;

const UtilityControls = styled.div`
  align-items: center;
  color: rgb(255 255 255 / 70%);
  display: flex;
  justify-content: space-between;
  margin-top: 11px;

  button {
    background: transparent;
    color: inherit;
    height: 44px;
    padding: 0 7px;
  }
`;

const PlayIcon = ({
  pause = false,
}: {
  pause?: boolean;
}): React.ReactElement =>
  pause ? (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M6.5 4.5h4v15h-4zm7 0h4v15h-4z" fill="currentColor" />
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m7.5 4.2 12 7.8-12 7.8z" fill="currentColor" />
    </svg>
  );

const PreviousIcon = (): React.ReactElement => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M6 5h2v14H6zm3.5 7L19 5.5v13z" fill="currentColor" />
  </svg>
);

const NextIcon = (): React.ReactElement => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M16 5h2v14h-2zm-1.5 7L5 5.5v13z" fill="currentColor" />
  </svg>
);

const ChevronIcon = (): React.ReactElement => (
  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
    <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const DotsIcon = (): React.ReactElement => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="5" cy="12" fill="currentColor" r="1.6" />
    <circle cx="12" cy="12" fill="currentColor" r="1.6" />
    <circle cx="19" cy="12" fill="currentColor" r="1.6" />
  </svg>
);

const SearchIcon = (): React.ReactElement => (
  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
    <circle cx="10.5" cy="10.5" r="6.8" stroke="currentColor" strokeWidth="2" />
    <path d="m15.6 15.6 4.5 4.5" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const HomeIcon = (): React.ReactElement => (
  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
    <path
      d="M3.5 10.2 12 3l8.5 7.2V21h-6v-6H9.5v6h-6z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.9"
    />
  </svg>
);

const LibraryIcon = (): React.ReactElement => (
  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
    <path
      d="M5 3.5V21M10 3.5V21m3-16.8 5.8-1.3L22 18.4l-5.8 1.3z"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.8"
    />
  </svg>
);

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${minutes}:${remainder}`;
};

const SpotifyApp = ({
  audio: audioElement,
  onClose,
}: SpotifyAppProps): React.ReactElement => {
  const audio = audioElement;
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [currentIndex, setCurrentIndex] = useState(() =>
    getLoadedTrackIndex(audioElement)
  );
  const [duration, setDuration] = useState(0);
  const [filter, setFilter] = useState("All");
  const [isPlaying, setIsPlaying] = useState(false);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const [position, setPosition] = useState(0);
  const [query, setQuery] = useState("");
  const currentTrack = TRACKS[currentIndex];
  const progress =
    duration > 0 ? Math.min(100, (position / duration) * 100) : 0;
  const filteredTracks = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return TRACKS;

    return TRACKS.filter(({ album, artist, title }) =>
      `${title} ${album} ${artist}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  useEffect(() => {
    const syncDuration = (): void =>
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const syncPosition = (): void => setPosition(audio.currentTime);
    const handleEnded = (): void => setIsPlaying(false);
    const handlePause = (): void => setIsPlaying(false);
    const handlePlay = (): void => setIsPlaying(true);

    audio.addEventListener("durationchange", syncDuration);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", syncDuration);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("timeupdate", syncPosition);
    syncDuration();
    syncPosition();
    setIsPlaying(!audio.paused);

    return () => {
      audio.removeEventListener("durationchange", syncDuration);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", syncDuration);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("timeupdate", syncPosition);
    };
  }, [audio]);

  const startTrack = (index: number): void => {
    setCurrentIndex(index);
    setDuration(0);
    setPosition(0);

    if (index === currentIndex) {
      audio.currentTime = 0;
    } else {
      audio.src = TRACKS[index].source;
      audio.load();
    }

    audio.play().catch(() => setIsPlaying(false));
  };
  const openPlaylist = (): void => {
    setActiveTab("library");
  };

  const togglePlayback = (): void => {
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  };

  const changeTrack = (direction: -1 | 1): void => {
    const nextIndex =
      (currentIndex + direction + TRACKS.length) % TRACKS.length;
    startTrack(nextIndex);
  };

  const seek = (nextPosition: number): void => {
    audio.currentTime = nextPosition;
    setPosition(nextPosition);
  };

  const renderTrackRows = (tracks: Track[]): React.ReactElement => (
    <TrackList aria-label="Tracks">
      {tracks.map((track) => {
        const index = TRACKS.findIndex(({ id }) => id === track.id);
        const active = index === currentIndex;

        return (
          <TrackRow key={track.id} $active={active}>
            <button
              aria-label={`Play ${track.title}`}
              onClick={() => startTrack(index)}
              type="button"
            >
              <img alt="" src={track.artwork} />
              <div>
                <strong>{track.title}</strong>
                <span>{track.artist}</span>
              </div>
            </button>
            <button
              aria-label={`More options for ${track.title}`}
              type="button"
            >
              ···
            </button>
          </TrackRow>
        );
      })}
    </TrackList>
  );

  return (
    <Screen aria-label="Spotify app">
      <ScrollArea
        aria-hidden={nowPlayingOpen}
        inert={nowPlayingOpen ? true : undefined}
      >
        <TopBar>
          <button
            aria-label="Return to Home Screen"
            onClick={onClose}
            type="button"
          >
            <ChevronIcon />
          </button>
          <h1>
            {activeTab === "home"
              ? "Good afternoon"
              : activeTab === "search"
                ? "Search"
                : "Your Library"}
          </h1>
          <Avatar aria-label="Andrew's profile">A</Avatar>
        </TopBar>
        {activeTab === "home" && (
          <HomeBackdrop $artwork={currentTrack.artwork}>
            <FilterChips aria-label="Content filters">
              {["All", "Music", "Podcasts"].map((label) => (
                <button
                  key={label}
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </FilterChips>
            <QuickGrid>
              <button onClick={openPlaylist} type="button">
                <img alt="" src={PLAYLIST_ARTWORK} />
                <span>{PLAYLIST_NAME}</span>
              </button>
            </QuickGrid>
            <Section>
              <header>
                <h2>{PLAYLIST_NAME}</h2>
              </header>
              <Hero
                aria-label={`Open ${PLAYLIST_NAME} track list`}
                onClick={openPlaylist}
                onKeyDown={(event) => {
                  if (event.currentTarget !== event.target) return;
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  openPlaylist();
                }}
                role="button"
                tabIndex={0}
              >
                <img alt={`${PLAYLIST_NAME} cover`} src={PLAYLIST_ARTWORK} />
                <div>
                  <small>Personal playlist</small>
                  <h3>{PLAYLIST_NAME}</h3>
                  <p>{TRACKS.length} songs selected by Andrew.</p>
                  <HeroActions>
                    <button
                      aria-label={`Play ${PLAYLIST_NAME}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        startTrack(0);
                      }}
                      type="button"
                    >
                      <PlayIcon />
                    </button>
                  </HeroActions>
                </div>
              </Hero>
            </Section>
            <Section>
              <header>
                <h2>Recently played</h2>
                <button onClick={() => startTrack(0)} type="button">
                  Play
                </button>
              </header>
              <CardScroller>
                <AlbumCard onClick={openPlaylist} type="button">
                  <img alt="" src={PLAYLIST_ARTWORK} />
                  <strong>{PLAYLIST_NAME}</strong>
                  <span>{TRACKS.length} songs</span>
                </AlbumCard>
              </CardScroller>
            </Section>
          </HomeBackdrop>
        )}

        {activeTab === "search" && (
          <Page>
            <SearchBox>
              <SearchIcon />
              <input
                aria-label="Search local music"
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="What do you want to play?"
                type="search"
                value={query}
              />
            </SearchBox>
            {query ? (
              renderTrackRows(filteredTracks)
            ) : (
              <Section>
                <header>
                  <h2>Browse all</h2>
                </header>
                <BrowseGrid>
                  {TRACKS.map((track, index) => (
                    <button
                      key={track.id}
                      aria-label={`Play ${track.album}`}
                      color={track.color}
                      onClick={() => startTrack(index)}
                      type="button"
                    >
                      {track.album}
                      <img alt="" src={track.artwork} />
                    </button>
                  ))}
                </BrowseGrid>
              </Section>
            )}
          </Page>
        )}

        {activeTab === "library" && (
          <Page>
            <LibraryFilters aria-label="Library filters">
              <button type="button">Playlists</button>
              <button type="button">Albums</button>
              <button type="button">Downloaded</button>
            </LibraryFilters>
            <TrackList>
              <TrackRow $active={false}>
                <button onClick={() => startTrack(0)} type="button">
                  <PlaylistCover aria-hidden="true">
                    <img alt="" src={PLAYLIST_ARTWORK} />
                  </PlaylistCover>
                  <div>
                    <strong>{PLAYLIST_NAME}</strong>
                    <span>
                      Playlist · {TRACKS.length}{" "}
                      {TRACKS.length === 1 ? "song" : "songs"}
                    </span>
                  </div>
                </button>
                <button
                  aria-label={`More options for ${PLAYLIST_NAME}`}
                  type="button"
                >
                  ···
                </button>
              </TrackRow>
            </TrackList>
            {renderTrackRows(TRACKS)}
          </Page>
        )}
      </ScrollArea>

      <PlayerDock
        aria-hidden={nowPlayingOpen}
        inert={nowPlayingOpen ? true : undefined}
      >
        <MiniPlayer $color={currentTrack.color}>
          <button
            aria-label={`Open player for ${currentTrack.title}`}
            onClick={() => setNowPlayingOpen(true)}
            type="button"
          >
            <img alt="" src={currentTrack.artwork} />
            <div>
              <strong>{currentTrack.title}</strong>
              <span>{currentTrack.artist}</span>
            </div>
          </button>
          <button
            aria-label={isPlaying ? "Pause" : "Play"}
            onClick={togglePlayback}
            type="button"
          >
            <PlayIcon pause={isPlaying} />
          </button>
          <button
            aria-label="Next track"
            onClick={() => changeTrack(1)}
            type="button"
          >
            <NextIcon />
          </button>
          <MiniProgress $progress={progress} />
        </MiniPlayer>
      </PlayerDock>

      <TabBar
        aria-hidden={nowPlayingOpen}
        aria-label="Main navigation"
        inert={nowPlayingOpen ? true : undefined}
      >
        <button
          aria-current={activeTab === "home" ? "page" : undefined}
          onClick={() => setActiveTab("home")}
          type="button"
        >
          <HomeIcon />
          Home
        </button>
        <button
          aria-current={activeTab === "search" ? "page" : undefined}
          onClick={() => setActiveTab("search")}
          type="button"
        >
          <SearchIcon />
          Search
        </button>
        <button
          aria-current={activeTab === "library" ? "page" : undefined}
          onClick={() => setActiveTab("library")}
          type="button"
        >
          <LibraryIcon />
          Your Library
        </button>
      </TabBar>

      <NowPlaying
        $color={currentTrack.color}
        $visible={nowPlayingOpen}
        aria-hidden={!nowPlayingOpen}
        inert={nowPlayingOpen ? undefined : true}
      >
        <NowHeader>
          <button
            aria-label="Close now playing"
            onClick={() => setNowPlayingOpen(false)}
            type="button"
          >
            <ChevronIcon />
          </button>
          <div>
            <small>PLAYING FROM PLAYLIST</small>
            <strong>{PLAYLIST_NAME}</strong>
          </div>
          <button aria-label="More track options" type="button">
            <DotsIcon />
          </button>
        </NowHeader>
        <NowArtwork
          alt={`${currentTrack.album} cover`}
          src={currentTrack.artwork}
        />
        <TrackMeta>
          <div>
            <strong>{currentTrack.title}</strong>
            <span>{currentTrack.artist}</span>
          </div>
          <button aria-label="Save to Liked Songs" type="button">
            ⊕
          </button>
        </TrackMeta>
        <Timeline $progress={progress}>
          <input
            aria-label="Track position"
            max={duration || 0}
            min="0"
            onChange={(event) => seek(Number(event.currentTarget.value))}
            step="0.1"
            type="range"
            value={Math.min(position, duration || 0)}
          />
          <div>
            <time>{formatTime(position)}</time>
            <time>-{formatTime(Math.max(0, duration - position))}</time>
          </div>
        </Timeline>
        <MainControls>
          <button aria-label="Shuffle queue" type="button">
            ⌘
          </button>
          <button
            aria-label="Previous track"
            onClick={() => changeTrack(-1)}
            type="button"
          >
            <PreviousIcon />
          </button>
          <button
            aria-label={isPlaying ? "Pause" : "Play"}
            onClick={togglePlayback}
            type="button"
          >
            <PlayIcon pause={isPlaying} />
          </button>
          <button
            aria-label="Next track"
            onClick={() => changeTrack(1)}
            type="button"
          >
            <NextIcon />
          </button>
          <button aria-label="Repeat queue" type="button">
            ↻
          </button>
        </MainControls>
        <UtilityControls>
          <button aria-label="Select playback device" type="button">
            ▱
          </button>
          <button aria-label="Share track" type="button">
            ⌃
          </button>
          <button aria-label="Open queue" type="button">
            ☷
          </button>
        </UtilityControls>
      </NowPlaying>
    </Screen>
  );
};

export default SpotifyApp;
