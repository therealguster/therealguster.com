import { useEffect, useRef, useState } from "react";
import styled from "styled-components";

type YouTubeAppProps = {
  foreground: boolean;
  onClose: () => void;
};

type LegacyVideoElement = HTMLVideoElement & {
  webkitDisplayingFullscreen?: boolean;
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
};

const VIDEO_SOURCE = "/Users/Public/Desktop/scarbo-andrew%20gu.mp4";
const VIDEO_TITLE = "Scarbo — Andrew Gu";
const CHANNEL_URL = "https://www.youtube.com/@andrewg6031";
const SUBSCRIBE_URL = `${CHANNEL_URL}?sub_confirmation=1`;

const Screen = styled.section`
  background: #fff;
  color: #0f0f0f;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue",
    sans-serif;
  inset: 0;
  overflow-y: auto;
  padding: calc(max(44px, env(safe-area-inset-top)) + 3px) 0
    calc(32px + env(safe-area-inset-bottom));
  position: absolute;
  -webkit-font-smoothing: antialiased;
`;

const Navigation = styled.header`
  align-items: center;
  display: flex;
  height: 46px;
  justify-content: space-between;
  padding: 0 15px;

  button {
    align-items: center;
    background: transparent;
    color: #0f0f0f;
    display: inline-flex;
    font: inherit;
    font-size: 16px;
    min-height: 42px;
    padding: 0;
  }

  button > span {
    font-size: 30px;
    font-weight: 300;
    line-height: 0;
    margin-right: 2px;
  }
`;

const YouTubeBrand = styled.div`
  align-items: center;
  display: flex;
  font-size: 18px;
  font-weight: 700;
  gap: 6px;
  letter-spacing: -0.025em;

  img {
    border-radius: 7px;
    height: 27px;
    object-fit: cover;
    width: 27px;
  }
`;

const HeaderSpacer = styled.span`
  display: block;
  width: 50px;
`;

const Player = styled.div`
  aspect-ratio: 16 / 9;
  background: #000;
  color: #fff;
  overflow: hidden;
  position: relative;
  width: 100%;

  &:focus-visible {
    box-shadow: inset 0 0 0 3px #3ea6ff;
    outline: none;
  }

  > video {
    height: 100%;
    object-fit: contain;
    width: 100%;
  }

  &:fullscreen,
  &:-webkit-full-screen {
    aspect-ratio: auto;
    height: 100%;
  }
`;

const PlayerScrim = styled.div`
  background: linear-gradient(
    to bottom,
    rgb(0 0 0 / 18%),
    transparent 28%,
    transparent 53%,
    rgb(0 0 0 / 72%)
  );
  inset: 0;
  pointer-events: none;
  position: absolute;
`;

const CenterControls = styled.div`
  align-items: center;
  display: flex;
  gap: 22px;
  left: 50%;
  position: absolute;
  top: 48%;
  transform: translate(-50%, -50%);

  button {
    align-items: center;
    background: rgb(0 0 0 / 58%);
    border-radius: 50%;
    color: #fff;
    display: flex;
    height: 45px;
    justify-content: center;
    padding: 0;
    width: 45px;

    &:disabled {
      opacity: 42%;
    }

    &:active {
      background: rgb(0 0 0 / 78%);
      transform: scale(0.92);
    }

    &:nth-child(2) {
      height: 54px;
      width: 54px;
    }

    svg {
      fill: currentcolor;
      height: 25px;
      width: 25px;
    }

    small {
      font-size: 10px;
      font-weight: 750;
      position: absolute;
    }
  }
`;

const BottomControls = styled.div`
  bottom: 8px;
  left: 12px;
  position: absolute;
  right: 12px;

  input {
    accent-color: #f00;
    display: block;
    height: 20px;
    margin: 0;
    touch-action: manipulation;
    width: 100%;
  }
`;

const ControlRow = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
  height: 38px;

  button {
    align-items: center;
    background: transparent;
    color: #fff;
    display: flex;
    height: 44px;
    justify-content: center;
    padding: 0;
    width: 44px;

    svg {
      fill: currentcolor;
      height: 20px;
      width: 20px;
    }
  }

  time {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  button:last-child {
    margin-left: auto;
  }
`;

const LoadingState = styled.div`
  align-items: center;
  display: flex;
  inset: 0;
  justify-content: center;
  pointer-events: none;
  position: absolute;

  i {
    animation: player-spin 800ms linear infinite;
    border: 3px solid rgb(255 255 255 / 35%);
    border-radius: 50%;
    border-top-color: #fff;
    height: 31px;
    width: 31px;
  }

  @keyframes player-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    i {
      animation: none;
      border-top-color: rgb(255 255 255 / 35%);
    }
  }
`;

const ErrorState = styled.div`
  align-items: center;
  background: #101010;
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: center;
  padding: 28px;
  position: absolute;
  text-align: center;

  strong {
    font-size: 16px;
    margin-bottom: 6px;
  }

  p {
    color: #aaa;
    font-size: 12px;
    line-height: 1.4;
    margin: 0 0 13px;
  }

  button {
    background: #fff;
    border-radius: 999px;
    color: #0f0f0f;
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    padding: 8px 15px;
  }
`;

const Content = styled.div`
  padding: 15px 14px 0;
`;

const VideoHeading = styled.header`
  h1 {
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.25;
    margin: 0;
  }

  p {
    color: #606060;
    font-size: 12px;
    margin: 5px 0 0;
  }
`;

const ActionChips = styled.div`
  display: flex;
  gap: 8px;
  margin: 15px -14px 18px;
  overflow-x: auto;
  padding: 0 14px;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  button,
  a {
    align-items: center;
    background: #f2f2f2;
    border-radius: 999px;
    color: #0f0f0f;
    display: inline-flex;
    flex: 0 0 auto;
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    gap: 6px;
    min-height: 36px;
    padding: 0 15px;
    text-decoration: none;
  }

  button[aria-pressed="true"] {
    background: #0f0f0f;
    color: #fff;
  }
`;

const Channel = styled.section`
  align-items: center;
  border-bottom: 1px solid #e5e5e5;
  border-top: 1px solid #e5e5e5;
  display: grid;
  gap: 10px;
  grid-template-columns: 40px 1fr auto;
  padding: 14px 0;

  > span {
    align-items: center;
    background: linear-gradient(145deg, #244c7c, #42a4a5);
    border-radius: 50%;
    color: #fff;
    display: flex;
    font-size: 13px;
    font-weight: 750;
    height: 40px;
    justify-content: center;
    width: 40px;
  }

  div strong {
    display: block;
    font-size: 14px;
  }

  div small {
    color: #606060;
    display: block;
    font-size: 11px;
    margin-top: 2px;
  }

  a {
    background: #f00;
    border-radius: 999px;
    color: #fff;
    font-size: 12px;
    font-weight: 700;
    padding: 9px 13px;
    text-decoration: none;
  }
`;

const Recommendations = styled.section`
  padding: 20px 0 0;

  h2 {
    font-size: 17px;
    letter-spacing: -0.015em;
    margin: 0 0 12px;
  }
`;

const Recommendation = styled.a`
  align-items: center;
  color: #0f0f0f;
  display: grid;
  gap: 12px;
  grid-template-columns: 112px 1fr;
  text-decoration: none;

  > span {
    align-items: center;
    aspect-ratio: 16 / 9;
    background: #f2f2f2;
    border-radius: 9px;
    display: flex;
    justify-content: center;
    overflow: hidden;

    img {
      height: 42px;
      object-fit: contain;
      width: 42px;
    }
  }

  strong {
    display: block;
    font-size: 14px;
    line-height: 1.3;
  }

  small {
    color: #606060;
    display: block;
    font-size: 11px;
    line-height: 1.35;
    margin-top: 4px;
  }
`;

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;

  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
};

const YouTubeApp = ({
  foreground,
  onClose,
}: YouTubeAppProps): React.ReactElement => {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const foregroundRef = useRef(foreground);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | undefined>();
  const [fullscreen, setFullscreen] = useState(false);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [saved, setSaved] = useState(false);
  const [shareStatus, setShareStatus] = useState("Share");

  useEffect(() => {
    const video = videoRef.current as LegacyVideoElement | null;
    const updateFullscreen = (): void => {
      const fullscreenElement = document.fullscreenElement;
      const player = playerRef.current;

      setFullscreen(
        Boolean(
          fullscreenElement &&
            player &&
            (fullscreenElement === player || player.contains(fullscreenElement))
        )
      );
    };
    const enterNativeFullscreen = (): void => setFullscreen(true);
    const exitNativeFullscreen = (): void => setFullscreen(false);

    document.addEventListener("fullscreenchange", updateFullscreen);
    video?.addEventListener("webkitbeginfullscreen", enterNativeFullscreen);
    video?.addEventListener("webkitendfullscreen", exitNativeFullscreen);

    return () => {
      document.removeEventListener("fullscreenchange", updateFullscreen);
      video?.removeEventListener(
        "webkitbeginfullscreen",
        enterNativeFullscreen
      );
      video?.removeEventListener("webkitendfullscreen", exitNativeFullscreen);
      video?.pause();
      if (
        document.fullscreenElement &&
        playerRef.current?.contains(document.fullscreenElement)
      ) {
        void document.exitFullscreen().catch(() => undefined);
      }
      if (video?.webkitDisplayingFullscreen) video.webkitExitFullscreen?.();
    };
  }, []);

  useEffect(() => {
    foregroundRef.current = foreground;
    if (!foreground) videoRef.current?.pause();
  }, [foreground]);

  const togglePlayback = async (): Promise<void> => {
    const video = videoRef.current;
    if (!video || error || !foregroundRef.current) return;

    if (!video.paused) {
      video.pause();
      return;
    }

    if (video.ended) video.currentTime = 0;
    try {
      await video.play();
    } catch {
      if (foregroundRef.current) {
        setError("Playback could not start. Tap Retry and try again.");
      }
    }
  };

  const skipBy = (seconds: number): void => {
    const video = videoRef.current;
    if (!video) return;

    const maximum = Number.isFinite(video.duration) ? video.duration : duration;
    if (!Number.isFinite(maximum) || maximum <= 0) return;

    video.currentTime = Math.max(
      0,
      Math.min(maximum, video.currentTime + seconds)
    );
    setCurrentTime(video.currentTime);
  };

  const toggleMute = (): void => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const toggleFullscreen = async (): Promise<void> => {
    const player = playerRef.current;
    const video = videoRef.current as LegacyVideoElement | null;
    if (!player || !video) return;

    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }

    if (video.webkitDisplayingFullscreen) {
      video.webkitExitFullscreen?.();
      return;
    }

    try {
      if (player.requestFullscreen) {
        await player.requestFullscreen();
        return;
      }
    } catch {
      // Fall through to iPhone's native video fullscreen API.
    }

    try {
      if (video.requestFullscreen) {
        await video.requestFullscreen();
        return;
      }
    } catch {
      // Fall through to the legacy WebKit video API.
    }

    try {
      video.webkitEnterFullscreen?.();
    } catch {
      // Inline playback remains available when native fullscreen is blocked.
    }
  };

  const retryPlayback = (): void => {
    const video = videoRef.current;
    if (!video) return;

    setError(undefined);
    setLoading(true);
    video.load();
  };

  const shareVideo = async (): Promise<void> => {
    const shareData = { title: VIDEO_TITLE, url: window.location.href };

    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setShareStatus("Copied");
        window.setTimeout(() => setShareStatus("Share"), 1_800);
      }
    } catch {
      // Closing the system share sheet is not an app error.
    }
  };

  const handlePlayerKey = (
    event: React.KeyboardEvent<HTMLDivElement>
  ): void => {
    if (event.target !== event.currentTarget) return;

    const key = event.key.toLowerCase();

    if (key === " " || key === "k") {
      event.preventDefault();
      void togglePlayback();
    } else if (key === "arrowleft" || key === "j") {
      event.preventDefault();
      skipBy(-10);
    } else if (key === "arrowright" || key === "l") {
      event.preventDefault();
      skipBy(10);
    } else if (key === "m") {
      event.preventDefault();
      toggleMute();
    } else if (key === "f") {
      event.preventDefault();
      void toggleFullscreen();
    }
  };

  return (
    <Screen aria-label="YouTube app">
      <Navigation>
        <button
          aria-label="Return to Home Screen"
          onClick={onClose}
          type="button"
        >
          <span aria-hidden="true">‹</span>
          Home
        </button>
        <YouTubeBrand>
          <img alt="" aria-hidden="true" src="/System/Icons/youtube.png" />
          YouTube
        </YouTubeBrand>
        <HeaderSpacer aria-hidden="true" />
      </Navigation>

      <Player
        aria-label="Video player. Press Space or K to play and pause, J or L to skip ten seconds, M to mute, and F for fullscreen."
        onKeyDown={handlePlayerKey}
        ref={playerRef}
        role="region"
        tabIndex={0}
      >
        <video
          controls={false}
          onCanPlay={() => setLoading(false)}
          onDurationChange={(event) =>
            setDuration(
              Number.isFinite(event.currentTarget.duration)
                ? event.currentTarget.duration
                : 0
            )
          }
          onEnded={() => setPlaying(false)}
          onError={() => {
            setError("This video could not be loaded.");
            setLoading(false);
          }}
          onLoadedMetadata={(event) => {
            setDuration(event.currentTarget.duration);
            setLoading(false);
          }}
          onPause={() => {
            setLoading(false);
            setPlaying(false);
          }}
          onPlay={(event) => {
            if (!foregroundRef.current) {
              event.currentTarget.pause();
              return;
            }

            setPlaying(true);
          }}
          onPlaying={(event) => {
            if (!foregroundRef.current) {
              event.currentTarget.pause();
              return;
            }

            setLoading(false);
          }}
          onTimeUpdate={(event) =>
            setCurrentTime(event.currentTarget.currentTime)
          }
          onWaiting={(event) => {
            if (!event.currentTarget.paused) setLoading(true);
          }}
          playsInline
          poster="/System/Media/scarbo-poster.jpg"
          preload="metadata"
          ref={videoRef}
          src={VIDEO_SOURCE}
        />
        {!error && (
          <>
            <PlayerScrim />
            <CenterControls>
              <button
                aria-label="Replay 10 seconds"
                disabled={duration <= 0}
                onClick={() => skipBy(-10)}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 32 32">
                  <path d="M15.8 5.2a10.8 10.8 0 1 1-9.9 6.5l-2.6-1.5 6.4-4.3.4 7.7-2.5-1.5a8.8 8.8 0 1 0 8.2-4.9z" />
                </svg>
                <small>10</small>
              </button>
              <button
                aria-label={playing ? "Pause video" : "Play video"}
                onClick={() => void togglePlayback()}
                type="button"
              >
                {playing ? (
                  <svg aria-hidden="true" viewBox="0 0 32 32">
                    <path d="M8 6h6v20H8zm10 0h6v20h-6z" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 32 32">
                    <path d="m10 6 17 10-17 10z" />
                  </svg>
                )}
              </button>
              <button
                aria-label="Skip forward 10 seconds"
                disabled={duration <= 0}
                onClick={() => skipBy(10)}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 32 32">
                  <path d="M16.2 5.2a10.8 10.8 0 1 0 9.9 6.5l2.6-1.5-6.4-4.3-.4 7.7 2.5-1.5a8.8 8.8 0 1 1-8.2-4.9z" />
                </svg>
                <small>10</small>
              </button>
            </CenterControls>
            <BottomControls>
              <input
                aria-label="Video timeline"
                disabled={duration <= 0}
                max={Math.max(duration, 0.1)}
                min="0"
                onChange={(event) => {
                  const nextTime = Number(event.currentTarget.value);
                  if (videoRef.current) videoRef.current.currentTime = nextTime;
                  setCurrentTime(nextTime);
                }}
                step="0.1"
                type="range"
                value={Math.min(currentTime, Math.max(duration, 0.1))}
              />
              <ControlRow>
                <button
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  onClick={toggleMute}
                  type="button"
                >
                  {muted ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 4V5L7 9zm12.5.3-1.4 1.4 2.3 2.3-2.3 2.3 1.4 1.4 2.3-2.3 2.3 2.3 1.4-1.4-2.3-2.3 2.3-2.3-1.4-1.4-2.3 2.3z" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 4V5L7 9zm12.5-1.5-1.4 1.4a4.4 4.4 0 0 1 0 6.2l1.4 1.4a6.4 6.4 0 0 0 0-9zm2.8-2.8-1.4 1.4a8.4 8.4 0 0 1 0 11.8l1.4 1.4a10.4 10.4 0 0 0 0-14.6z" />
                    </svg>
                  )}
                </button>
                <time>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </time>
                <button
                  aria-label={
                    fullscreen ? "Exit fullscreen" : "Enter fullscreen"
                  }
                  onClick={() => void toggleFullscreen()}
                  type="button"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    {fullscreen ? (
                      <path d="M9 4v5H4V7h3V4zm6 0h2v3h3v2h-5zM4 15h5v5H7v-3H4zm11 0h5v2h-3v3h-2z" />
                    ) : (
                      <path d="M4 4h6v2H6v4H4zm10 0h6v6h-2V6h-4zM4 14h2v4h4v2H4zm14 0h2v6h-6v-2h4z" />
                    )}
                  </svg>
                </button>
              </ControlRow>
            </BottomControls>
            {loading && (
              <LoadingState aria-label="Loading video" role="status">
                <i />
              </LoadingState>
            )}
          </>
        )}
        {error && (
          <ErrorState role="alert">
            <strong>Video unavailable</strong>
            <p>{error}</p>
            <button onClick={retryPlayback} type="button">
              Retry
            </button>
          </ErrorState>
        )}
      </Player>

      <Content>
        <VideoHeading>
          <h1>{VIDEO_TITLE}</h1>
          <p>Andrew Gu</p>
        </VideoHeading>

        <ActionChips aria-label="Video actions">
          <button
            aria-pressed={liked}
            onClick={() => setLiked((value) => !value)}
            type="button"
          >
            {liked ? "Liked" : "Like"}
          </button>
          <button onClick={() => void shareVideo()} type="button">
            {shareStatus}
          </button>
          <button
            aria-pressed={saved}
            onClick={() => setSaved((value) => !value)}
            type="button"
          >
            {saved ? "Saved" : "Save"}
          </button>
          <a href={CHANNEL_URL} rel="noreferrer" target="_blank">
            Open channel
          </a>
        </ActionChips>

        <Channel>
          <span aria-hidden="true">AG</span>
          <div>
            <strong>Andrew Gu</strong>
            <small>Creator</small>
          </div>
          <a href={SUBSCRIBE_URL} rel="noreferrer" target="_blank">
            Subscribe
          </a>
        </Channel>

        <Recommendations>
          <h2>More from Andrew</h2>
          <Recommendation href={CHANNEL_URL} rel="noreferrer" target="_blank">
            <span>
              <img alt="" aria-hidden="true" src="/System/Icons/youtube.png" />
            </span>
            <div>
              <strong>Browse Andrew Gu’s YouTube channel</strong>
              <small>
                See available videos and channel updates on YouTube.
              </small>
            </div>
          </Recommendation>
        </Recommendations>
      </Content>
    </Screen>
  );
};

export default YouTubeApp;
