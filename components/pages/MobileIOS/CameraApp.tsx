import styled from "styled-components";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type CapturedPhoto,
  type StoredPhoto,
} from "components/pages/MobileIOS/useCapturedPhotos";

type CameraAppProps = {
  addPhoto: (blob: Blob) => Promise<StoredPhoto>;
  capturedPhotos: CapturedPhoto[];
  isForeground: boolean;
  onClose: () => void;
  onOpenPhotos: () => void;
};

const Camera = styled.section`
  animation: camera-open 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  background: #000;
  color: #fff;
  display: flex;
  flex-direction: column;
  inset: 0;
  overflow: hidden;
  position: fixed;
  z-index: 30;

  @keyframes camera-open {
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

const Preview = styled.div<{ $frontFacing: boolean }>`
  background: #090909;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  position: relative;

  video {
    height: 100%;
    object-fit: cover;
    transform: ${({ $frontFacing }) => ($frontFacing ? "scaleX(-1)" : "none")};
    width: 100%;
  }
`;

const TopControls = styled.header`
  align-items: center;
  display: flex;
  justify-content: space-between;
  left: 0;
  padding: calc(max(44px, env(safe-area-inset-top)) + 8px) 18px 12px;
  position: absolute;
  right: 0;
  top: 0;
  z-index: 3;

  button,
  label {
    align-items: center;
    backdrop-filter: blur(12px);
    background: rgb(24 24 24 / 68%);
    border-radius: 50%;
    color: #fff;
    display: flex;
    font-size: 22px;
    height: 42px;
    justify-content: center;
    width: 42px;
  }

  label {
    cursor: pointer;
  }

  label input {
    display: none;
  }

  span {
    background: rgb(24 24 24 / 68%);
    border-radius: 999px;
    font-size: 12px;
    font-weight: 650;
    padding: 8px 13px;
  }
`;

const CameraError = styled.div`
  align-items: center;
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: center;
  padding: 35px;
  position: absolute;
  text-align: center;

  strong {
    font-size: 21px;
    margin-bottom: 10px;
  }

  p {
    color: #aaa;
    font-size: 14px;
    line-height: 1.4;
    margin-bottom: 22px;
  }

  button,
  label {
    background: #fff;
    border-radius: 999px;
    color: #000;
    font-size: 14px;
    font-weight: 650;
    margin: 5px;
    padding: 11px 18px;
  }

  input {
    display: none;
  }
`;

const BottomControls = styled.footer`
  align-items: center;
  background: #050505;
  display: grid;
  flex: 0 0 calc(188px + env(safe-area-inset-bottom));
  grid-template-columns: 1fr 1.3fr 1fr;
  padding: 18px 24px calc(34px + env(safe-area-inset-bottom));
  place-items: center;
  position: relative;

  &::before {
    color: #ffd60a;
    content: "PHOTO";
    font-size: 12px;
    left: 50%;
    letter-spacing: 0.05em;
    position: absolute;
    top: 17px;
    transform: translateX(-50%);
  }
`;

const Shutter = styled.button`
  background: #fff;
  border: 5px solid #050505;
  border-radius: 50%;
  box-shadow: 0 0 0 3px #fff;
  height: 70px;
  margin-top: 25px;
  width: 70px;

  &:active {
    transform: scale(0.9);
  }
`;

const SwitchCamera = styled.button`
  align-items: center;
  background: #262626;
  border-radius: 50%;
  color: #fff;
  display: flex;
  font-size: 25px;
  height: 46px;
  justify-content: center;
  margin-top: 25px;
  width: 46px;
`;

const Thumbnail = styled.button`
  background: #1d1d1d;
  border: 2px solid #333;
  border-radius: 7px;
  height: 48px;
  margin-top: 25px;
  overflow: hidden;
  width: 48px;

  img {
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
`;

const Flash = styled.div`
  animation: camera-flash 180ms ease-out forwards;
  background: #fff;
  inset: 0;
  pointer-events: none;
  position: absolute;
  z-index: 4;

  @keyframes camera-flash {
    from {
      opacity: 85%;
    }

    to {
      opacity: 0%;
    }
  }
`;

const getCameraErrorMessage = (error?: DOMException): string => {
  switch (error?.name) {
    case "NotAllowedError":
      return "Camera permission was denied. Allow camera access in Safari settings, then retry.";
    case "NotFoundError":
      return "No camera was found on this device.";
    case "NotReadableError":
      return "The camera is already in use by another app.";
    default:
      return "Live camera preview is unavailable in this browser. You can still use the iPhone system camera.";
  }
};

const CameraApp = ({
  addPhoto,
  capturedPhotos,
  isForeground,
  onClose,
  onOpenPhotos,
}: CameraAppProps): React.ReactElement => {
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  );
  const [cameraError, setCameraError] = useState<DOMException>();
  const [flash, setFlash] = useState(false);
  const [ready, setReady] = useState(false);
  const foregroundRef = useRef(isForeground);
  const requestGeneration = useRef(0);
  const streamRef = useRef<MediaStream>(undefined);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  foregroundRef.current = isForeground;
  const stopCamera = useCallback((): void => {
    requestGeneration.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = undefined;
    if (videoRef.current) videoRef.current.srcObject = null;
    setReady(false);
  }, []);
  const startCamera = useCallback(async (): Promise<void> => {
    stopCamera();
    const requestId = requestGeneration.current;
    setCameraError(undefined);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(new DOMException("Unsupported", "NotSupportedError"));
      return;
    }

    try {
      let stream: MediaStream;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            height: { ideal: 1920 },
            width: { ideal: 1080 },
          },
        });
      } catch (error) {
        if ((error as DOMException).name !== "OverconstrainedError")
          throw error;

        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode },
        });
      }

      if (requestId !== requestGeneration.current || !foregroundRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        if (requestId !== requestGeneration.current || !foregroundRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          if (videoRef.current?.srcObject === stream) {
            videoRef.current.srcObject = null;
          }
          return;
        }

        setReady(true);
      }
    } catch (error) {
      const currentRequest =
        requestId === requestGeneration.current && foregroundRef.current;

      if (currentRequest) {
        stopCamera();
        setCameraError(error as DOMException);
      }
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    if (isForeground) startCamera();
    else stopCamera();

    return stopCamera;
  }, [isForeground, startCamera, stopCamera]);

  useEffect(() => {
    const handleVisibility = (): void => {
      if (document.hidden || !isForeground) stopCamera();
      else startCamera();
    };

    document.addEventListener("visibilitychange", handleVisibility);

    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [isForeground, startCamera, stopCamera]);

  const capture = useCallback(async (): Promise<void> => {
    const video = videoRef.current;

    if (!video || !ready || video.videoWidth === 0) return;

    const canvas = document.createElement("canvas");

    canvas.height = video.videoHeight;
    canvas.width = video.videoWidth;

    const context = canvas.getContext("2d");

    if (!context) return;

    if (facingMode === "user") {
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );

    if (!blob) return;

    await addPhoto(blob);
    navigator.vibrate?.(10);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 200);
  }, [addPhoto, facingMode, ready]);

  const importSystemPhoto = useCallback(
    async ({ target }: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
      const [file] = [...(target.files || [])];

      if (file) await addPhoto(file);
      target.value = "";
    },
    [addPhoto]
  );

  return (
    <Camera aria-label="Camera">
      <Preview $frontFacing={facingMode === "user"}>
        <video ref={videoRef} autoPlay muted playsInline />
        <TopControls>
          <button aria-label="Close Camera" onClick={onClose} type="button">
            ×
          </button>
          <span>LIVE</span>
          <label aria-label="Upload a photo from your library">
            ＋
            <input
              accept="image/*"
              onChange={importSystemPhoto}
              type="file"
            />
          </label>
        </TopControls>
        {cameraError && (
          <CameraError>
            <strong>Camera Unavailable</strong>
            <p>{getCameraErrorMessage(cameraError)}</p>
            <button onClick={startCamera} type="button">
              Try Again
            </button>
            <label>
              Use System Camera
              <input
                accept="image/*"
                capture="environment"
                onChange={importSystemPhoto}
                type="file"
              />
            </label>
          </CameraError>
        )}
        {flash && <Flash />}
      </Preview>
      <BottomControls>
        <Thumbnail
          aria-label="Open Photos"
          onClick={onOpenPhotos}
          type="button"
        >
          {capturedPhotos[0] && (
            <img alt="Most recent capture" src={capturedPhotos[0].url} />
          )}
        </Thumbnail>
        <Shutter aria-label="Take Photo" onClick={capture} type="button" />
        <SwitchCamera
          aria-label="Switch Camera"
          onClick={() =>
            setFacingMode((current) =>
              current === "environment" ? "user" : "environment"
            )
          }
          type="button"
        >
          ↻
        </SwitchCamera>
      </BottomControls>
    </Camera>
  );
};

export default CameraApp;
