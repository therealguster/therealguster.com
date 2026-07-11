import styled from "styled-components";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  generatePrivateKey,
  getEventHash,
  getPublicKey,
  getSignature,
  type Event as NostrEvent,
} from "nostr-tools";
import { BASE_RW_RELAYS } from "components/apps/Messenger/constants";
import {
  NostrProvider,
  useNostr,
} from "components/apps/Messenger/NostrContext";
import { useNostrEvents } from "components/apps/Messenger/hooks";
import {
  getPhotoSource,
  photos,
  sections,
  type SectionId,
} from "pages/photography";

const NOTE_LIFETIME_SECONDS = 24 * 60 * 60;
const NOTE_TAG = "therealguster-live-note";
const NOTE_KIND = 1;
const PRIVATE_KEY_STORAGE = "therealguster_note_key";

const folders = [
  {
    description:
      "I share my photography, visual experiments, and moments from the projects and places I am exploring.",
    href: "https://www.instagram.com/klangersmedia/",
    label: "andrew's instagram",
    linkLabel: "Open @klangersmedia on Instagram",
    service: "Instagram",
  },
  {
    description:
      "I publish videos about projects I am building, creative work, and ideas I want to document in more depth.",
    href: "https://www.youtube.com/@andrewg6031",
    label: "andrew's youtube",
    linkLabel: "Watch my YouTube channel",
    service: "YouTube",
  },
  {
    description:
      "I keep my professional experience, education, current work, and career updates together on LinkedIn.",
    href: "https://www.linkedin.com/in/andrew-gu-b32348372/",
    label: "andrew's linkedin",
    linkLabel: "View my LinkedIn profile",
    service: "LinkedIn",
  },
  {
    description:
      "I work on Competopia, a platform centered on competitive gaming, community, and better ways to connect players.",
    href: "https://competopia.ai",
    label: "competopia",
    linkLabel: "Visit Competopia",
    service: undefined,
  },
  {
    description:
      "Klangers is where I collect creative projects, experiments, and work developed with the Klangers team.",
    href: "https://theklangers.com",
    label: "klangers",
    linkLabel: "Visit Klangers",
    service: undefined,
  },
  {
    description:
      "For collaborations, questions, photography inquiries, or anything else, email is the best way to reach me.",
    href: "mailto:klangersmedia@gmail.com",
    label: "email",
    linkLabel: "Email klangersmedia@gmail.com",
    service: undefined,
  },
];

type SharedNote = {
  body: string;
  createdAt: number;
  id: string;
  title: string;
};

const parseNote = (event: NostrEvent): SharedNote | undefined => {
  try {
    const { body, title } = JSON.parse(event.content) as {
      body?: unknown;
      title?: unknown;
    };

    if (typeof title !== "string" || typeof body !== "string") return;

    return {
      body: body.slice(0, 500),
      createdAt: event.created_at,
      id: event.id,
      title: title.slice(0, 60),
    };
  } catch {
    return undefined;
  }
};

const MobilePage = styled.main`
  background: #000;
  color: #f5f5f7;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI",
    sans-serif;
  inset: 0;
  min-height: 100dvh;
  overflow-y: auto;
  padding: max(12px, env(safe-area-inset-top)) 16px
    calc(78px + env(safe-area-inset-bottom));
  position: fixed;
`;

const Header = styled.header`
  margin: 0 auto 18px;
  max-width: 620px;

  nav {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
    margin-bottom: 20px;
  }

  button {
    align-items: center;
    background: #1c1c1e;
    border-radius: 999px;
    color: #f5f5f7;
    display: flex;
    font: inherit;
    height: 40px;
    justify-content: center;
    padding: 0 16px;
  }

  button:first-child {
    font-size: 21px;
    padding: 0;
    width: 40px;
  }

  h1 {
    font-size: 34px;
    letter-spacing: -0.035em;
    line-height: 1;
  }

  p {
    color: #f5f5f7;
    font-size: 21px;
    font-weight: 700;
    letter-spacing: -0.01em;
    margin-right: auto;
  }
`;

const Content = styled.div`
  margin: 0 auto;
  max-width: 620px;
`;

const Section = styled.section`
  margin-bottom: 25px;

  h2 {
    font-size: 21px;
    letter-spacing: -0.02em;
    margin: 0 0 10px;
  }
`;

const Group = styled.div`
  background: #1c1c1e;
  border-radius: 17px;
  overflow: hidden;
  padding: 0 14px;
`;

const Row = styled.button`
  align-items: center;
  background: transparent;
  color: #f5f5f7;
  display: flex;
  font: inherit;
  gap: 12px;
  min-height: 55px;
  position: relative;
  text-align: left;
  text-decoration: none;
  touch-action: manipulation;
  width: 100%;

  &:not(:last-child)::after {
    background: #38383a;
    bottom: 0;
    content: "";
    height: 1px;
    left: 42px;
    position: absolute;
    right: 0;
  }

  &:active {
    opacity: 60%;
  }

  strong {
    flex: 1;
    font-size: 15px;
    font-weight: 450;
  }

  small {
    color: #8e8e93;
    font-size: 15px;
  }

  > span:last-child {
    color: #636366;
    font-size: 25px;
    font-weight: 300;
    line-height: 1;
  }
`;

const StaticRow = styled(Row)``;

const FolderIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 3px;
  height: 16px;
  position: relative;
  width: 25px;

  &::before {
    border: 2px solid #e0aa00;
    border-bottom: 0;
    border-radius: 3px 3px 0 0;
    content: "";
    height: 4px;
    left: 1px;
    position: absolute;
    top: -6px;
    width: 10px;
  }
`;

const ServiceIcon = styled.span<{ $service: string }>`
  border: 2px solid #e0aa00;
  color: #e0aa00;
  flex: 0 0 25px;
  height: 24px;
  position: relative;
  width: 25px;

  ${({ $service }) =>
    $service === "Instagram"
      ? `
        border-radius: 7px;

        &::before {
          border: 2px solid #e0aa00;
          border-radius: 50%;
          content: "";
          height: 8px;
          left: 50%;
          position: absolute;
          top: 50%;
          transform: translate(-50%, -50%);
          width: 8px;
        }

        &::after {
          background: #e0aa00;
          border-radius: 50%;
          content: "";
          height: 3px;
          position: absolute;
          right: 4px;
          top: 4px;
          width: 3px;
        }
      `
      : ""}

  ${({ $service }) =>
    $service === "YouTube"
      ? `
        border-radius: 6px;

        &::after {
          border-bottom: 5px solid transparent;
          border-left: 8px solid #e0aa00;
          border-top: 5px solid transparent;
          content: "";
          left: 50%;
          position: absolute;
          top: 50%;
          transform: translate(-35%, -50%);
        }
      `
      : ""}

  ${({ $service }) =>
    $service === "LinkedIn"
      ? `
        border: 0;
        font-size: 18px;
        font-weight: 800;
        line-height: 24px;

        &::after {
          content: "in";
        }
      `
      : ""}
`;

const PhotoIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 3px;
  flex: 0 0 25px;
  height: 21px;
  position: relative;
  width: 27px;

  &::before {
    border: 2px solid #e0aa00;
    border-radius: 50%;
    content: "";
    height: 7px;
    left: 4px;
    position: absolute;
    top: 4px;
    width: 7px;
  }

  &::after {
    border-bottom: 7px solid #e0aa00;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    bottom: 2px;
    content: "";
    position: absolute;
    right: 2px;
  }
`;

const QuickIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 4px;
  color: #e0aa00;
  height: 24px;
  padding: 3px;
  width: 26px;

  svg {
    display: block;
    height: 100%;
    overflow: visible;
    width: 100%;
  }
`;

const SharedIcon = styled.span`
  border: 2px solid #e0aa00;
  border-radius: 50%;
  height: 24px;
  overflow: hidden;
  position: relative;
  width: 24px;

  &::before {
    background: #e0aa00;
    border-radius: 50%;
    content: "";
    height: 7px;
    left: 50%;
    position: absolute;
    top: 4px;
    transform: translateX(-50%);
    width: 7px;
  }

  &::after {
    background: #e0aa00;
    border-radius: 12px 12px 0 0;
    bottom: -1px;
    content: "";
    height: 9px;
    left: 50%;
    position: absolute;
    transform: translateX(-50%);
    width: 20px;
  }
`;

const LiveNotes = styled(Group)`
  article {
    padding: 12px 0;
    position: relative;

    &:not(:last-child)::after {
      background: #38383a;
      bottom: 0;
      content: "";
      height: 1px;
      left: 0;
      position: absolute;
      right: 0;
    }

    strong {
      display: block;
      font-size: 15px;
      margin-bottom: 3px;
    }

    p {
      color: #c7c7cc;
      font-size: 13px;
      line-height: 1.35;
      overflow-wrap: anywhere;
      user-select: text;
    }

    time {
      color: #8e8e93;
      display: block;
      font-size: 11px;
      margin-top: 6px;
    }
  }
`;

const EmptyNotes = styled.p`
  color: #8e8e93;
  font-size: 13px;
  padding: 18px 0;
  text-align: center;
`;

const Toolbar = styled.footer`
  align-items: center;
  bottom: calc(9px + env(safe-area-inset-bottom));
  display: flex;
  gap: 10px;
  left: 16px;
  position: fixed;
  right: 16px;

  div {
    align-items: center;
    background: #1c1c1e;
    border: 1px solid #2c2c2e;
    border-radius: 999px;
    color: #8e8e93;
    display: flex;
    flex: 1;
    font-size: 15px;
    gap: 8px;
    height: 46px;
    padding: 0 16px;
  }

  div::before {
    content: "⌕";
    font-size: 24px;
    transform: rotate(-20deg);
  }

  button {
    align-items: center;
    background: #1c1c1e;
    border: 1px solid #2c2c2e;
    border-radius: 50%;
    color: #e0aa00;
    display: flex;
    height: 46px;
    justify-content: center;
    width: 46px;
  }
`;

const ComposeGlyph = styled.span`
  border: 2px solid #ffd43b;
  border-radius: 3px;
  display: block;
  height: 21px;
  position: relative;
  width: 22px;

  &::before {
    background: #ffd43b;
    border: 2px solid #1c1c1e;
    border-radius: 2px;
    content: "";
    height: 5px;
    position: absolute;
    right: -5px;
    top: -4px;
    transform: rotate(-45deg);
    width: 18px;
  }
`;

const NoteView = styled.section`
  background: #000;
  color: #f5f5f7;
  display: flex;
  flex-direction: column;
  inset: 0;
  overflow-y: auto;
  padding: max(14px, env(safe-area-inset-top)) 18px
    max(28px, env(safe-area-inset-bottom));
  position: fixed;
  z-index: 8;

  header {
    align-items: center;
    display: flex;
    justify-content: space-between;
    margin: 0 auto 28px;
    max-width: 620px;
    width: 100%;

    button {
      background: transparent;
      color: #e0aa00;
      font: inherit;
      font-size: 16px;

      &::before {
        content: "‹";
        font-size: 32px;
        line-height: 0;
        margin-right: 4px;
        position: relative;
        top: 2px;
      }
    }

    span {
      color: #8e8e93;
      font-size: 12px;
    }
  }

  article {
    margin: 0 auto;
    max-width: 620px;
    width: 100%;

    h2 {
      font-size: 28px;
      letter-spacing: -0.025em;
      margin-bottom: 18px;
    }

    p {
      color: #e5e5ea;
      font-size: 16px;
      line-height: 1.55;
      margin-bottom: 26px;
      user-select: text;
    }

    a {
      border-bottom: 1px solid #8a6900;
      color: #e0aa00;
      display: inline-block;
      font-size: 16px;
      padding-bottom: 3px;
      text-decoration: none;
    }
  }
`;

const PhotographyFolders = styled(NoteView)`
  z-index: 8;

  h1 {
    font-size: 21px;
    letter-spacing: -0.02em;
    margin: 0 auto 20px;
    max-width: 620px;
    text-align: left;
    width: 100%;
  }

  ${Row} {
    justify-content: flex-start;
    text-align: left;
  }
`;

const GalleryView = styled(NoteView)`
  z-index: 9;

  article {
    > a {
      margin-bottom: 24px;
    }
  }
`;

const PhotoGrid = styled.div`
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  justify-items: start;
  padding-bottom: 30px;
  text-align: left;

  figure {
    min-width: 0;
    width: 100%;

    img {
      background: #1c1c1e;
      border-radius: 8px;
      display: block;
      height: 150px;
      object-fit: cover;
      width: 100%;
    }

    figcaption {
      color: #c7c7cc;
      font-size: 12px;
      line-height: 1.25;
      margin-top: 6px;
    }
  }
`;

const Composer = styled.div`
  background: #1c1c1e;
  inset: 0;
  padding: max(14px, env(safe-area-inset-top)) 14px
    max(20px, env(safe-area-inset-bottom));
  position: fixed;
  z-index: 10;

  form {
    display: flex;
    flex-direction: column;
    height: 100%;
    margin: 0 auto;
    max-width: 720px;
    width: 100%;
  }

  header {
    align-items: center;
    display: flex;
    gap: 10px;
    justify-content: space-between;
    margin-bottom: 26px;

    button,
    div {
      align-items: center;
      background: #252527;
      border: 1px solid #3a3a3c;
      border-radius: 999px;
      color: #e5e5ea;
      display: flex;
      height: 42px;
      justify-content: center;
    }

    button {
      flex: 0 0 42px;

      &:disabled {
        opacity: 45%;
      }
    }

    div {
      font-size: 18px;
      gap: 18px;
      padding: 0 16px;

      &:nth-of-type(2) {
        gap: 14px;
      }
    }

    .format-tools {
      flex: 1;
      max-width: 230px;
    }

    .action-tools {
      flex: 0 1 auto;

      button {
        background: transparent;
        border: 0;
        flex-basis: auto;
        font-size: 18px;
        height: auto;
        min-width: 28px;
      }
    }
  }

  time {
    color: #8e8e93;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 16px;
    text-align: center;
  }

  input,
  textarea {
    background: transparent;
    caret-color: #ffd43b;
    color: #fff;
    display: block;
    font: inherit;
    padding: 0 22px;
    width: 100%;

    &::placeholder {
      color: #636366;
    }
  }

  input {
    font-size: 23px;
    font-weight: 650;
    margin-bottom: 10px;
  }

  textarea {
    flex: 1;
    font-size: 17px;
    line-height: 1.5;
    resize: none;
  }
`;

const getSigningKey = (): string => {
  const existingKey = window.localStorage.getItem(PRIVATE_KEY_STORAGE);

  if (existingKey) return existingKey;

  const newKey = generatePrivateKey();

  window.localStorage.setItem(PRIVATE_KEY_STORAGE, newKey);

  return newKey;
};

const NotesFolders = (): React.ReactElement => {
  const { connectedRelays, publish } = useNostr();
  const [composerOpen, setComposerOpen] = useState(false);
  const [photographyOpen, setPhotographyOpen] = useState(false);
  const [selectedPhotoSection, setSelectedPhotoSection] = useState<
    SectionId | undefined
  >();
  const [selectedFolder, setSelectedFolder] = useState<
    (typeof folders)[number] | undefined
  >();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const sharedNotesRef = useRef<HTMLElement | null>(null);
  const filter = useMemo(
    () => [
      {
        "#t": [NOTE_TAG],
        kinds: [NOTE_KIND],
        since: now - NOTE_LIFETIME_SECONDS,
      },
    ],
    [now]
  );
  const events = useNostrEvents({ filter });
  const notes = useMemo(
    () =>
      events
        .filter(
          ({ created_at: createdAt }) =>
            createdAt >= now - NOTE_LIFETIME_SECONDS
        )
        .map(parseNote)
        .filter((note): note is SharedNote => Boolean(note))
        .sort((a, b) => b.createdAt - a.createdAt),
    [events, now]
  );
  const activePhotoSection = useMemo(
    () => sections.find(({ id }) => id === selectedPhotoSection),
    [selectedPhotoSection]
  );
  const activePhotos = useMemo(
    () => photos.filter(({ section }) => section === selectedPhotoSection),
    [selectedPhotoSection]
  );
  const showSharedNotes = (): void =>
    sharedNotesRef.current?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    const interval = window.setInterval(
      () => setNow(Math.floor(Date.now() / 1000)),
      60_000
    );

    return () => window.clearInterval(interval);
  }, []);

  const submitNote = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const cleanTitle = title.trim();
    const cleanBody = body.trim();

    if (!cleanTitle && !cleanBody) {
      setComposerOpen(false);

      return;
    }

    if (!cleanTitle || !cleanBody || connectedRelays.length === 0) return;

    const createdAt = Math.floor(Date.now() / 1000);
    const privateKey = getSigningKey();
    const noteEvent: NostrEvent = {
      content: JSON.stringify({ body: cleanBody, title: cleanTitle }),
      created_at: createdAt,
      id: "",
      kind: NOTE_KIND,
      pubkey: getPublicKey(privateKey),
      sig: "",
      tags: [
        ["t", NOTE_TAG],
        ["expiration", String(createdAt + NOTE_LIFETIME_SECONDS)],
      ],
    };

    noteEvent.id = getEventHash(noteEvent);
    noteEvent.sig = getSignature(noteEvent, privateKey);
    publish(noteEvent);
    setTitle("");
    setBody("");
    setComposerOpen(false);
  };

  return (
    <MobilePage aria-label="Andrew Gu mobile portfolio">
      <Header>
        <nav aria-label="Folder actions">
          <p>Andrew Gu</p>
          <button
            aria-label="Create shared note"
            onClick={() => setComposerOpen(true)}
            type="button"
          >
            <ComposeGlyph />
          </button>
          <button type="button">Edit</button>
        </nav>
        <h1>Folders</h1>
      </Header>

      <Content>
        <Section aria-label="Pinned folders">
          <Group>
            <StaticRow onClick={showSharedNotes} type="button">
              <QuickIcon aria-hidden="true">
                <svg viewBox="0 0 20 16">
                  <path
                    d="M1 13 4 3 5 13 9 7 9 13 13 8 13 13 18 9"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.2"
                  />
                </svg>
              </QuickIcon>
              <strong>Quick Notes</strong>
              <small>{notes.length}</small>
              <span>›</span>
            </StaticRow>
            <StaticRow onClick={showSharedNotes} type="button">
              <SharedIcon />
              <strong>Shared</strong>
              <small>{notes.length}</small>
              <span>›</span>
            </StaticRow>
          </Group>
        </Section>

        <Section>
          <h2>iCloud</h2>
          <Group>
            {folders.map((folder) => (
              <Row
                key={folder.label}
                onClick={() => setSelectedFolder(folder)}
                type="button"
              >
                {folder.service ? (
                  <ServiceIcon $service={folder.service} />
                ) : (
                  <FolderIcon />
                )}
                <strong>{folder.label}</strong>
                <small>1</small>
                <span>›</span>
              </Row>
            ))}
          </Group>
        </Section>

        <Section>
          <h2>andrew&apos;s photography</h2>
          <Group>
            <Row onClick={() => setPhotographyOpen(true)} type="button">
              <PhotoIcon />
              <strong>therealguster.com/photography</strong>
              <small>{photos.length}</small>
              <span>›</span>
            </Row>
          </Group>
        </Section>

        <Section ref={sharedNotesRef}>
          <h2>add your own note</h2>
          <LiveNotes>
            {notes.length === 0 ? (
              <EmptyNotes>
                {connectedRelays.length === 0
                  ? "Connecting to live notes…"
                  : "No shared notes yet."}
              </EmptyNotes>
            ) : (
              notes.map(({ body: noteBody, createdAt, id, title: noteTitle }) => (
                <article key={id}>
                  <strong>{noteTitle}</strong>
                  <p>{noteBody}</p>
                  <time dateTime={new Date(createdAt * 1000).toISOString()}>
                    {new Intl.DateTimeFormat(undefined, {
                      hour: "numeric",
                      minute: "2-digit",
                    }).format(new Date(createdAt * 1000))}
                  </time>
                </article>
              ))
            )}
          </LiveNotes>
        </Section>
      </Content>

      <Toolbar>
        <div>Search</div>
        <button
          aria-label="New shared note"
          onClick={() => setComposerOpen(true)}
          type="button"
        >
          <ComposeGlyph />
        </button>
      </Toolbar>

      {photographyOpen && (
        <PhotographyFolders aria-label="Photography folders">
          <header>
            <button onClick={() => setPhotographyOpen(false)} type="button">
              Folders
            </button>
            <span>{photos.length} Photos</span>
          </header>
          <h1>andrew&apos;s photography</h1>
          <Content>
            <Group>
              {sections.map(({ id, title: sectionTitle }) => (
                <Row
                  key={id}
                  onClick={() => setSelectedPhotoSection(id)}
                  type="button"
                >
                  <FolderIcon />
                  <strong>{sectionTitle}</strong>
                  <small>
                    {photos.filter(({ section }) => section === id).length}
                  </small>
                  <span>›</span>
                </Row>
              ))}
            </Group>
          </Content>
        </PhotographyFolders>
      )}

      {activePhotoSection && (
        <GalleryView aria-label={`${activePhotoSection.title} photo note`}>
          <header>
            <button
              onClick={() => setSelectedPhotoSection(undefined)}
              type="button"
            >
              Photography
            </button>
            <span>{activePhotos.length} Photos</span>
          </header>
          <article>
            <h2>{activePhotoSection.title}</h2>
            <p>{activePhotoSection.description}</p>
            <a
              href={`https://therealguster.com/photography#${activePhotoSection.id}`}
              rel="noreferrer"
              target="_blank"
            >
              Open on the photography website
            </a>
            <PhotoGrid>
              {activePhotos.map(
                ({ filename, height, title: photoTitle, width }) => (
                  <figure key={filename}>
                    <Image
                      alt={photoTitle}
                      height={height}
                      sizes="50vw"
                      src={getPhotoSource(filename)}
                      width={width}
                    />
                    <figcaption>{photoTitle}</figcaption>
                  </figure>
                )
              )}
            </PhotoGrid>
          </article>
        </GalleryView>
      )}

      {selectedFolder && (
        <NoteView aria-label={`${selectedFolder.label} note`}>
          <header>
            <button onClick={() => setSelectedFolder(undefined)} type="button">
              Folders
            </button>
            <span>Just now</span>
          </header>
          <article>
            <h2>{selectedFolder.label}</h2>
            <p>{selectedFolder.description}</p>
            <a
              href={selectedFolder.href}
              rel={
                selectedFolder.href.startsWith("mailto:")
                  ? undefined
                  : "noreferrer"
              }
              target={
                selectedFolder.href.startsWith("mailto:")
                  ? undefined
                  : "_blank"
              }
            >
              {selectedFolder.linkLabel}
            </a>
          </article>
        </NoteView>
      )}

      {composerOpen && (
        <Composer role="dialog" aria-label="Create a shared note" aria-modal>
          <form onSubmit={submitNote}>
            <header>
              <button
                aria-label="Save shared note"
                disabled={connectedRelays.length === 0}
                type="submit"
              >
                <ComposeGlyph />
              </button>
              <div className="format-tools" aria-label="Formatting tools">
                <span>Aa</span>
                <span>☷</span>
                <span>▦</span>
                <span>⌕</span>
              </div>
              <div className="action-tools">
                <span aria-label="Share">⇧</span>
                <button
                  aria-label="Close note editor"
                  onClick={() => setComposerOpen(false)}
                  type="button"
                >
                  •••
                </button>
              </div>
            </header>
            <time dateTime={new Date(now * 1000).toISOString()}>
              {new Intl.DateTimeFormat(undefined, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(now * 1000))}
            </time>
            <input
              autoFocus
              maxLength={60}
              onChange={({ target }) => setTitle(target.value)}
              placeholder="Title"
              value={title}
            />
            <textarea
              maxLength={500}
              onChange={({ target }) => setBody(target.value)}
              placeholder="Write a note…"
              value={body}
            />
          </form>
        </Composer>
      )}
    </MobilePage>
  );
};

const MobilePortfolio = (): React.ReactElement | null => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 760px)");
    const updateMobile = (): void => setIsMobile(mediaQuery.matches);

    updateMobile();
    mediaQuery.addEventListener("change", updateMobile);

    return () => mediaQuery.removeEventListener("change", updateMobile);
  }, []);

  return isMobile ? (
    <NostrProvider relayUrls={BASE_RW_RELAYS}>
      <NotesFolders />
    </NostrProvider>
  ) : null;
};

export default MobilePortfolio;
