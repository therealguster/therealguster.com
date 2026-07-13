import { type FormEvent, useEffect, useRef, useState } from "react";
import styled from "styled-components";

type SafariAppProps = {
  onClose: () => void;
};

type Favorite = {
  background: string;
  icon: string;
  label: string;
  url: string;
};

type SafariPanel = "bookmarks" | "tabs" | null;

const favorites: Favorite[] = [
  {
    background: "#fff",
    icon: "/System/Icons/photosicon.png",
    label: "Photography",
    url: "https://therealguster.com/photography",
  },
  {
    background: "#fff",
    icon: "/System/Icons/linkedin.png",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/andrew-gu-b32348372/",
  },
  {
    background: "#fff",
    icon: "/System/Icons/instagram-mobile.png",
    label: "Instagram",
    url: "https://www.instagram.com/klangersmedia/",
  },
  {
    background: "#fff",
    icon: "/System/Icons/youtube.png",
    label: "YouTube",
    url: "https://www.youtube.com/@andrewg6031",
  },
  {
    background: "#080808",
    icon: "/System/Icons/competopia-mobile.png",
    label: "Competopia",
    url: "https://competopia.ai",
  },
  {
    background: "#050505",
    icon: "/System/Icons/theklangers.png",
    label: "Klangers",
    url: "https://theklangers.com",
  },
];

const Safari = styled.section`
  animation: safari-open 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  background: #000;
  color: #f5f5f7;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
  inset: 0;
  overflow: hidden;
  position: fixed;
  z-index: 20;

  @keyframes safari-open {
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

const ScrollArea = styled.div`
  height: 100%;
  overflow-y: auto;
  padding: calc(max(48px, env(safe-area-inset-top)) + 22px) 22px
    calc(154px + env(safe-area-inset-bottom));
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`;

const Heading = styled.header`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 27px;

  h1 {
    font-size: 32px;
    font-weight: 720;
    letter-spacing: -0.045em;
    line-height: 1;
    margin: 0;
  }

  span {
    color: #0a84ff;
    font-size: 15px;
    font-weight: 600;
  }
`;

const SectionTitle = styled.h2`
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.025em;
  margin: 0 0 16px;
`;

const Favorites = styled.div`
  display: grid;
  gap: 23px 13px;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 34px;
`;

const FavoriteButton = styled.button`
  align-items: center;
  background: transparent;
  color: #f5f5f7;
  display: flex;
  flex-direction: column;
  font: inherit;
  gap: 8px;
  min-width: 0;
  padding: 0;
  text-align: center;
  touch-action: manipulation;

  &:active {
    opacity: 65%;
    transform: scale(0.94);
  }

  > span:last-child {
    font-size: 11px;
    max-width: 76px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const FavoriteIcon = styled.span<{ $background: string }>`
  align-items: center;
  background: ${({ $background }) => $background};
  border-radius: 14px;
  box-shadow:
    inset 0 0 0 0.5px rgb(255 255 255 / 12%),
    0 2px 9px rgb(0 0 0 / 35%);
  display: flex;
  height: 58px;
  justify-content: center;
  overflow: hidden;
  width: 58px;

  img {
    height: 100%;
    object-fit: contain;
    width: 100%;
  }
`;

const PrivacyCard = styled.section`
  align-items: center;
  background: #1c1c1e;
  border-radius: 13px;
  display: grid;
  gap: 13px;
  grid-template-columns: 39px 1fr auto;
  padding: 14px 15px;

  h3 {
    font-size: 15px;
    font-weight: 650;
    margin: 0 0 3px;
  }

  p {
    color: #8e8e93;
    font-size: 12px;
    line-height: 1.35;
    margin: 0;
  }

  > span:last-child {
    color: #636366;
    font-size: 24px;
    font-weight: 300;
  }
`;

const Shield = styled.span`
  align-items: center;
  background: #0a84ff;
  border-radius: 50%;
  display: flex;
  height: 38px;
  justify-content: center;
  position: relative;
  width: 38px;

  &::before {
    border: 2px solid #fff;
    border-radius: 9px 9px 12px 12px;
    content: "";
    height: 19px;
    transform: scaleX(0.82);
    width: 16px;
  }
`;

const Chrome = styled.footer`
  backdrop-filter: blur(30px) saturate(160%);
  background: rgb(28 28 30 / 90%);
  border-top: 0.5px solid rgb(255 255 255 / 12%);
  bottom: 0;
  left: 0;
  padding: 8px 11px calc(34px + env(safe-area-inset-bottom));
  position: fixed;
  right: 0;
  z-index: 24;
`;

const AddressForm = styled.form`
  align-items: center;
  background: #343437;
  border-radius: 12px;
  display: grid;
  gap: 8px;
  grid-template-columns: 18px minmax(0, 1fr) 27px;
  height: 43px;
  margin: 0 auto 8px;
  max-width: 560px;
  padding: 0 8px 0 12px;

  &:focus-within {
    background: #444447;
    box-shadow: 0 0 0 2px rgb(10 132 255 / 40%);
  }

  input {
    appearance: none;
    background: transparent;
    border: 0;
    color: #fff;
    font: inherit;
    font-size: 15px;
    min-width: 0;
    outline: none;
    padding: 0;
    text-align: center;
    width: 100%;

    &::placeholder {
      color: #b0b0b5;
      opacity: 1;
    }

    &:focus {
      text-align: left;
    }
  }
`;

const Magnifier = styled.span`
  border: 1.8px solid #a6a6ab;
  border-radius: 50%;
  height: 12px;
  position: relative;
  width: 12px;

  &::after {
    background: #a6a6ab;
    border-radius: 2px;
    bottom: -4px;
    content: "";
    height: 5px;
    position: absolute;
    right: -3px;
    transform: rotate(-45deg);
    width: 2px;
  }
`;

const Reload = styled.button`
  align-items: center;
  background: transparent;
  border: 0;
  color: #a6a6ab;
  display: flex;
  font: inherit;
  font-size: 23px;
  height: 27px;
  justify-content: center;
  padding: 0;
  width: 27px;
`;

const Toolbar = styled.nav`
  align-items: center;
  display: flex;
  height: 38px;
  justify-content: space-around;
  margin: 0 auto;
  max-width: 560px;

  button {
    align-items: center;
    background: transparent;
    border: 0;
    color: #0a84ff;
    display: flex;
    font: inherit;
    height: 38px;
    justify-content: center;
    min-width: 44px;
    padding: 0;
    position: relative;

    &:disabled {
      color: #545458;
    }
  }
`;

const Arrow = styled.span<{ $forward?: boolean }>`
  border-bottom: 2px solid currentcolor;
  border-left: 2px solid currentcolor;
  height: 12px;
  transform: ${({ $forward }) =>
    $forward ? "rotate(225deg)" : "rotate(45deg)"};
  width: 12px;
`;

const ShareGlyph = styled.svg`
  display: block;
  height: 26px;
  overflow: visible;
  width: 24px;
`;

const BookGlyph = styled.span`
  border: 1.8px solid currentcolor;
  border-radius: 3px;
  height: 18px;
  position: relative;
  width: 23px;

  &::after {
    background: currentcolor;
    content: "";
    height: 18px;
    left: 10px;
    opacity: 55%;
    position: absolute;
    top: -2px;
    width: 1.5px;
  }
`;

const TabsGlyph = styled.span`
  border: 1.8px solid currentcolor;
  border-radius: 4px;
  height: 20px;
  position: relative;
  width: 20px;

  &::after {
    background: #1c1c1e;
    border: 1.5px solid currentcolor;
    border-radius: 3px;
    content: "";
    height: 16px;
    left: -5px;
    position: absolute;
    top: 3px;
    width: 16px;
    z-index: -1;
  }

  strong {
    align-items: center;
    display: flex;
    font-size: 10px;
    inset: 0;
    justify-content: center;
    line-height: 1;
    position: absolute;
  }
`;

const Toast = styled.div`
  background: rgb(55 55 58 / 96%);
  border-radius: 11px;
  bottom: calc(145px + env(safe-area-inset-bottom));
  box-shadow: 0 8px 25px rgb(0 0 0 / 35%);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  left: 50%;
  padding: 10px 14px;
  position: fixed;
  transform: translateX(-50%);
  white-space: nowrap;
  z-index: 25;
`;

const PanelBackdrop = styled.div`
  align-items: flex-end;
  animation: backdrop-in 180ms ease-out;
  background: rgb(0 0 0 / 52%);
  display: flex;
  inset: 0;
  position: fixed;
  z-index: 30;

  @keyframes backdrop-in {
    from {
      background: transparent;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Panel = styled.section`
  animation: panel-in 260ms cubic-bezier(0.22, 0.78, 0.2, 1);
  background: #1c1c1e;
  border-radius: 22px 22px 0 0;
  box-shadow: 0 -12px 40px rgb(0 0 0 / 45%);
  color: #f5f5f7;
  max-height: min(72dvh, 650px);
  min-height: min(58dvh, 520px);
  overflow-y: auto;
  padding: 10px 16px calc(34px + env(safe-area-inset-bottom));
  width: 100%;

  @keyframes panel-in {
    from {
      transform: translateY(100%);
    }

    to {
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const PanelHandle = styled.span`
  background: #66666b;
  border-radius: 999px;
  display: block;
  height: 5px;
  margin: 0 auto 13px;
  width: 36px;
`;

const PanelHeader = styled.header`
  align-items: center;
  display: grid;
  grid-template-columns: 64px 1fr 64px;
  margin-bottom: 17px;

  h2 {
    font-size: 17px;
    font-weight: 650;
    margin: 0;
    text-align: center;
  }

  button {
    background: transparent;
    border: 0;
    color: #0a84ff;
    font: inherit;
    font-size: 16px;
    justify-self: end;
    padding: 8px 0 8px 12px;
  }
`;

const PanelLabel = styled.h3`
  color: #8e8e93;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  margin: 0 0 7px 12px;
  text-transform: uppercase;
`;

const BookmarkList = styled.div`
  background: #2c2c2e;
  border-radius: 13px;
  overflow: hidden;
`;

const Bookmark = styled.button`
  align-items: center;
  background: transparent;
  border: 0;
  color: #f5f5f7;
  display: grid;
  font: inherit;
  gap: 12px;
  grid-template-columns: 36px minmax(0, 1fr) auto;
  min-height: 54px;
  padding: 8px 12px;
  text-align: left;
  width: 100%;

  & + & {
    border-top: 0.5px solid #48484a;
  }

  &:active {
    background: #3a3a3c;
  }

  > span:nth-child(2) {
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > span:last-child {
    color: #707075;
    font-size: 22px;
    font-weight: 300;
  }
`;

const BookmarkIcon = styled.span<{ $background: string }>`
  background: ${({ $background }) => $background};
  border-radius: 8px;
  display: block;
  height: 34px;
  overflow: hidden;
  width: 34px;

  img {
    height: 100%;
    object-fit: contain;
    width: 100%;
  }
`;

const TabsOverview = styled.div`
  padding: 3px 4px 0;
`;

const TabCard = styled.button`
  background: #f2f2f7;
  border: 0;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgb(0 0 0 / 28%);
  color: #161618;
  display: block;
  font: inherit;
  overflow: hidden;
  padding: 0;
  text-align: left;
  width: min(100%, 330px);

  &:active {
    opacity: 82%;
    transform: scale(0.98);
  }
`;

const TabCardHeader = styled.span`
  align-items: center;
  display: flex;
  font-size: 13px;
  font-weight: 600;
  justify-content: space-between;
  padding: 10px 12px;

  i {
    background: #c7c7cc;
    border-radius: 50%;
    color: #4b4b4d;
    font-size: 14px;
    font-style: normal;
    height: 20px;
    line-height: 19px;
    text-align: center;
    width: 20px;
  }
`;

const TabPreview = styled.span`
  background: #000;
  color: #f5f5f7;
  display: block;
  height: 235px;
  padding: 26px 16px;

  strong {
    display: block;
    font-size: 23px;
    margin-bottom: 20px;
  }

  i {
    background: #2c2c2e;
    border-radius: 10px;
    display: block;
    height: 58px;
    margin-bottom: 10px;
  }
`;

const TabsFooter = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-top: 18px;

  span {
    font-size: 15px;
    font-weight: 600;
  }

  button {
    align-items: center;
    background: #0a84ff;
    border: 0;
    border-radius: 50%;
    color: #fff;
    display: flex;
    font: inherit;
    font-size: 27px;
    font-weight: 300;
    height: 38px;
    justify-content: center;
    line-height: 1;
    padding: 0 0 3px;
    width: 38px;
  }
`;

const VisuallyHidden = styled.label`
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

const normalizeDestination = (rawValue: string): string | null => {
  const value = rawValue.trim();

  if (!value) return null;

  if (value.startsWith("/")) {
    return new URL(value, window.location.origin).toString();
  }

  if (/^[a-z][a-z\d+.-]*:\/\//i.test(value)) return value;

  const looksLikeDomain =
    !/\s/.test(value) &&
    (value.includes(".") ||
      value.startsWith("localhost") ||
      value.includes(":"));

  if (looksLikeDomain) return `https://${value}`;

  return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
};

const copyToClipboard = async (value: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    document.execCommand("copy");
  } finally {
    textarea.remove();
  }
};

const SafariApp = ({ onClose }: SafariAppProps): React.ReactElement => {
  const [address, setAddress] = useState("");
  const [activePanel, setActivePanel] = useState<SafariPanel>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const navigate = (value: string): void => {
    const destination = normalizeDestination(value);

    if (!destination) return;

    const link = document.createElement("a");

    link.href = destination;
    link.rel = "noopener noreferrer";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const submitAddress = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    navigate(address);
  };

  const togglePanel = (panel: Exclude<SafariPanel, null>): void => {
    setActivePanel((current) => (current === panel ? null : panel));
  };

  const showToast = (message: string): void => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);

    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 1800);
  };

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    },
    []
  );

  const share = async (): Promise<void> => {
    const shareData = {
      title: "Andrew Gu",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }

    try {
      await copyToClipboard(shareData.url);
      showToast("Link copied");
    } catch {
      showToast("Unable to copy link");
    }
  };

  return (
    <Safari
      aria-label="Safari"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;

        if (activePanel) setActivePanel(null);
        else onClose();
      }}
      tabIndex={-1}
    >
      <ScrollArea>
        <Heading>
          <h1>Start Page</h1>
          <span>Andrew Gu</span>
        </Heading>

        <SectionTitle>Favorites</SectionTitle>
        <Favorites aria-label="Favorites">
          {favorites.map((favorite) => (
            <FavoriteButton
              aria-label={`Open ${favorite.label}`}
              key={favorite.label}
              onClick={() => navigate(favorite.url)}
              type="button"
            >
              <FavoriteIcon $background={favorite.background}>
                <img alt="" src={favorite.icon} />
              </FavoriteIcon>
              <span>{favorite.label}</span>
            </FavoriteButton>
          ))}
        </Favorites>

        <SectionTitle>Privacy Report</SectionTitle>
        <PrivacyCard>
          <Shield aria-hidden="true" />
          <div>
            <h3>Privacy Report</h3>
            <p>
              Sites opened here use the privacy protections available in your
              browser.
            </p>
          </div>
          <span aria-hidden="true">›</span>
        </PrivacyCard>
      </ScrollArea>

      {toast && (
        <Toast aria-live="polite" role="status">
          {toast}
        </Toast>
      )}

      <Chrome>
        <AddressForm onSubmit={submitAddress} role="search">
          <Magnifier aria-hidden="true" />
          <VisuallyHidden htmlFor="safari-address">
            Search or enter website name
          </VisuallyHidden>
          <input
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            id="safari-address"
            inputMode="url"
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Search or enter website name"
            spellCheck={false}
            value={address}
          />
          <Reload
            aria-label="Refresh Start Page"
            onClick={() => showToast("Start Page refreshed")}
            type="button"
          >
            ↻
          </Reload>
        </AddressForm>

        <Toolbar aria-label="Safari toolbar">
          <button aria-label="Go back" disabled type="button">
            <Arrow aria-hidden="true" />
          </button>
          <button aria-label="Go forward" disabled type="button">
            <Arrow $forward aria-hidden="true" />
          </button>
          <button aria-label="Share" onClick={share} type="button">
            <ShareGlyph
              aria-hidden="true"
              fill="none"
              viewBox="0 0 24 26"
            >
              <path
                d="M8 8.5H5.75A2.75 2.75 0 0 0 3 11.25v11A2.75 2.75 0 0 0 5.75 25h12.5A2.75 2.75 0 0 0 21 22.25v-11a2.75 2.75 0 0 0-2.75-2.75H16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
              <path
                d="M12 17V1.5m0 0L7.5 6M12 1.5 16.5 6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </ShareGlyph>
          </button>
          <button
            aria-controls="safari-bookmarks-panel"
            aria-expanded={activePanel === "bookmarks"}
            aria-label="Bookmarks"
            onClick={() => togglePanel("bookmarks")}
            type="button"
          >
            <BookGlyph aria-hidden="true" />
          </button>
          <button
            aria-controls="safari-tabs-panel"
            aria-expanded={activePanel === "tabs"}
            aria-label="Show one open tab"
            onClick={() => togglePanel("tabs")}
            type="button"
          >
            <TabsGlyph aria-hidden="true">
              <strong>1</strong>
            </TabsGlyph>
          </button>
        </Toolbar>
      </Chrome>

      {activePanel && (
        <PanelBackdrop onClick={() => setActivePanel(null)} role="presentation">
          <Panel
            aria-labelledby={`${activePanel}-panel-title`}
            aria-modal="true"
            id={`safari-${activePanel}-panel`}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <PanelHandle aria-hidden="true" />
            <PanelHeader>
              <span />
              <h2 id={`${activePanel}-panel-title`}>
                {activePanel === "bookmarks" ? "Bookmarks" : "Tabs"}
              </h2>
              <button onClick={() => setActivePanel(null)} type="button">
                Done
              </button>
            </PanelHeader>

            {activePanel === "bookmarks" ? (
              <>
                <PanelLabel>Favorites</PanelLabel>
                <BookmarkList>
                  {favorites.map((favorite) => (
                    <Bookmark
                      key={favorite.label}
                      onClick={() => navigate(favorite.url)}
                      type="button"
                    >
                      <BookmarkIcon $background={favorite.background}>
                        <img alt="" src={favorite.icon} />
                      </BookmarkIcon>
                      <span>{favorite.label}</span>
                      <span aria-hidden="true">›</span>
                    </Bookmark>
                  ))}
                </BookmarkList>
              </>
            ) : (
              <TabsOverview>
                <TabCard
                  aria-label="Open Start Page tab"
                  onClick={() => setActivePanel(null)}
                  type="button"
                >
                  <TabCardHeader>
                    <span>Start Page</span>
                    <i aria-hidden="true">×</i>
                  </TabCardHeader>
                  <TabPreview>
                    <strong>Start Page</strong>
                    <i />
                    <i />
                  </TabPreview>
                </TabCard>
                <TabsFooter>
                  <span>1 Tab</span>
                  <button
                    aria-label="Open a new start page"
                    onClick={() => {
                      setAddress("");
                      setActivePanel(null);
                      showToast("New Start Page");
                    }}
                    type="button"
                  >
                    +
                  </button>
                </TabsFooter>
              </TabsOverview>
            )}
          </Panel>
        </PanelBackdrop>
      )}
    </Safari>
  );
};

export default SafariApp;
