import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";

type RemindersAppProps = {
  onClose: () => void;
};

type Reminder = {
  id: string;
  text: string;
};

const STORAGE_KEY = "therealguster-ios-reminders-bucket-list-v1";
const ACCENT_COLOR = "#ff9f0a";

const REMINDERS: Reminder[] = [
  { id: "moon", text: "go to the moon." },
  {
    id: "north-sentinel",
    text: "try to fly drones over north sentinel island.",
  },
  { id: "himalayas", text: "become a monk in the himalayas." },
  { id: "reindeer", text: "ride a reindeer." },
  { id: "ostrich-farm", text: "create an ostrich farm." },
  {
    id: "new-species",
    text: "discover a new species (or the presence of an extinct species).",
  },
  { id: "concerto", text: "compose a piano concerto." },
  { id: "a16z", text: "get incubator funding from a16z." },
  {
    id: "csi",
    text: "play an eyewitness on some kind of csi show.",
  },
];

const validReminderIds = new Set(REMINDERS.map(({ id }) => id));

const Screen = styled.section`
  animation: reminders-open 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  background: #f8f8fa;
  color: #1c1c1e;
  display: flex;
  flex-direction: column;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue",
    sans-serif;
  inset: 0;
  overflow-y: auto;
  padding: calc(max(44px, env(safe-area-inset-top)) + 4px) 0
    calc(40px + env(safe-area-inset-bottom));
  position: absolute;
  -webkit-font-smoothing: antialiased;

  @keyframes reminders-open {
    from {
      opacity: 0;
      transform: scale(0.9) translateY(18px);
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

const Navigation = styled.header`
  align-items: center;
  display: flex;
  min-height: 44px;
  padding: 0 17px;

  button {
    align-items: center;
    background: transparent;
    color: ${ACCENT_COLOR};
    display: inline-flex;
    font: inherit;
    font-size: 17px;
    min-height: 44px;
    padding: 0;
  }

  span {
    font-size: 31px;
    font-weight: 300;
    line-height: 0;
    margin-right: 3px;
    transform: translateY(-1px);
  }
`;

const Heading = styled.header`
  padding: 11px 21px 15px;

  h1 {
    color: ${ACCENT_COLOR};
    font-size: 36px;
    font-weight: 700;
    letter-spacing: -0.04em;
    line-height: 1.05;
    margin: 0;
  }

  p {
    color: #8e8e93;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
    margin: 6px 0 0;
  }
`;

const List = styled.ol`
  background: #fff;
  border-bottom: 0.5px solid #d1d1d6;
  border-top: 0.5px solid #d1d1d6;
  list-style: none;
  margin: 0;
  padding: 0 0 0 17px;
`;

const ReminderRow = styled.li<{ $completed: boolean }>`
  align-items: flex-start;
  display: flex;
  gap: 12px;
  min-height: 59px;
  padding: 14px 17px 13px 0;
  position: relative;

  &:not(:last-child)::after {
    background: #e5e5ea;
    bottom: 0;
    content: "";
    height: 0.5px;
    left: 38px;
    position: absolute;
    right: 0;
  }

  > p {
    color: ${({ $completed }) => ($completed ? "#8e8e93" : "#1c1c1e")};
    flex: 1;
    font-size: 16px;
    letter-spacing: -0.012em;
    line-height: 1.35;
    margin: 0;
    text-decoration: ${({ $completed }) =>
      $completed ? "line-through" : "none"};
    text-decoration-thickness: 1px;
  }
`;

const CompletionButton = styled.button<{ $completed: boolean }>`
  align-items: center;
  background: transparent;
  border: 0;
  color: #fff;
  display: inline-flex;
  flex: 0 0 auto;
  height: 44px;
  justify-content: center;
  margin: -11px -10px -9px;
  padding: 0;
  position: relative;
  width: 44px;

  &::before {
    background: ${({ $completed }) =>
      $completed ? ACCENT_COLOR : "transparent"};
    border: ${({ $completed }) =>
      $completed ? "2px solid transparent" : "2px solid #c7c7cc"};
    border-radius: 50%;
    content: "";
    height: 24px;
    position: absolute;
    transition:
      background 150ms ease,
      border-color 150ms ease,
      transform 120ms ease;
    width: 24px;
  }

  &:active::before {
    transform: scale(0.88);
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::before {
    box-shadow: 0 0 0 3px rgb(255 159 10 / 28%);
  }

  svg {
    display: ${({ $completed }) => ($completed ? "block" : "none")};
    height: 13px;
    stroke: currentcolor;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 2.2;
    width: 13px;
    z-index: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Footer = styled.footer`
  margin-top: auto;
  padding: 22px 17px 0;

  button {
    background: transparent;
    color: ${ACCENT_COLOR};
    font: inherit;
    font-size: 16px;
    min-height: 44px;
    padding: 0 4px;
  }

  button:disabled {
    color: #c7c7cc;
  }
`;

const readCompletedIds = (): Set<string> => {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);
    if (!storedValue) return new Set();

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return new Set();

    return new Set(
      parsedValue.filter(
        (value): value is string =>
          typeof value === "string" && validReminderIds.has(value)
      )
    );
  } catch {
    return new Set();
  }
};

const RemindersApp = ({ onClose }: RemindersAppProps): React.ReactElement => {
  const [completedIds, setCompletedIds] =
    useState<Set<string>>(readCompletedIds);
  const incompleteCount = useMemo(
    () => REMINDERS.length - completedIds.size,
    [completedIds]
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(completedIds))
      );
    } catch {
      // Completion state remains available for the current session.
    }
  }, [completedIds]);

  const toggleReminder = (id: string): void => {
    setCompletedIds((currentIds) => {
      const nextIds = new Set(currentIds);

      if (nextIds.has(id)) nextIds.delete(id);
      else nextIds.add(id);

      return nextIds;
    });
  };

  const resetCompleted = (): void => setCompletedIds(new Set());

  return (
    <Screen aria-label="Reminders app">
      <Navigation>
        <button
          aria-label="Return to Home Screen"
          onClick={onClose}
          type="button"
        >
          <span aria-hidden="true">‹</span>
          Home
        </button>
      </Navigation>

      <Heading>
        <h1>andrew&apos;s bucket list</h1>
        <p aria-live="polite">{incompleteCount} incomplete</p>
      </Heading>

      <List aria-label="andrew's bucket list reminders">
        {REMINDERS.map(({ id, text }) => {
          const completed = completedIds.has(id);

          return (
            <ReminderRow $completed={completed} key={id}>
              <CompletionButton
                $completed={completed}
                aria-label={`${completed ? "Mark incomplete" : "Mark complete"}: ${text}`}
                aria-pressed={completed}
                onClick={() => toggleReminder(id)}
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16">
                  <path d="m3.2 8.2 3.1 3.1 6.5-7" fill="none" />
                </svg>
              </CompletionButton>
              <p>{text}</p>
            </ReminderRow>
          );
        })}
      </List>

      <Footer>
        <button
          disabled={completedIds.size === 0}
          onClick={resetCompleted}
          type="button"
        >
          Reset Completed
        </button>
      </Footer>
    </Screen>
  );
};

export default RemindersApp;
