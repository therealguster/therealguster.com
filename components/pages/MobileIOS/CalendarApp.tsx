import { useEffect, useMemo, useState } from "react";
import styled from "styled-components";

type CalendarAppProps = {
  onClose: () => void;
};

type CalendarDay = {
  date: Date;
  isCurrentMonth: boolean;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarScreen = styled.section`
  animation: calendar-open 240ms cubic-bezier(0.2, 0.75, 0.2, 1);
  background: #fff;
  color: #111;
  display: flex;
  flex-direction: column;
  font-family:
    -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue",
    sans-serif;
  inset: 0;
  overflow-y: auto;
  padding: calc(max(44px, env(safe-area-inset-top)) + 6px) 0
    calc(34px + env(safe-area-inset-bottom));
  position: fixed;
  z-index: 30;

  @keyframes calendar-open {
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
  justify-content: space-between;
  min-height: 42px;
  padding: 0 17px;

  button {
    align-items: center;
    background: transparent;
    color: #ff3b30;
    display: inline-flex;
    font: inherit;
    font-size: 17px;
    min-height: 42px;
    padding: 0;
  }

  strong {
    font-size: 17px;
    font-weight: 600;
  }

  .back-mark {
    font-size: 31px;
    font-weight: 300;
    line-height: 0;
    margin-right: 3px;
    transform: translateY(-1px);
  }
`;

const DateHeading = styled.div`
  border-bottom: 1px solid #e5e5ea;
  padding: 5px 17px 12px;

  span {
    color: #ff3b30;
    display: block;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.01em;
    text-transform: uppercase;
  }

  h1 {
    font-size: 32px;
    letter-spacing: -0.035em;
    line-height: 1.05;
    margin: 2px 0 0;
  }
`;

const MonthNavigation = styled.div`
  align-items: center;
  display: grid;
  grid-template-columns: 44px 1fr 44px;
  padding: 14px 12px 9px;

  button {
    align-items: center;
    background: transparent;
    color: #ff3b30;
    display: flex;
    font: inherit;
    font-size: 29px;
    height: 42px;
    justify-content: center;
  }

  h2 {
    font-size: 21px;
    letter-spacing: -0.02em;
    text-align: center;
  }
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  padding: 0 10px;
`;

const Weekday = styled.span`
  color: #8e8e93;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 0 9px;
  text-align: center;
  text-transform: uppercase;
`;

const DayButton = styled.button<{
  $currentMonth: boolean;
  $isSelected: boolean;
  $isToday: boolean;
}>`
  align-items: center;
  aspect-ratio: 1;
  background: transparent;
  color: ${({ $currentMonth, $isSelected, $isToday }) => {
    if ($isSelected || $isToday) return "#fff";
    if (!$currentMonth) return "#c7c7cc";

    return "#111";
  }};
  display: flex;
  font: inherit;
  font-size: 16px;
  justify-content: center;
  min-height: 42px;
  padding: 3px;
  position: relative;

  span {
    align-items: center;
    background: ${({ $isSelected, $isToday }) => {
      if ($isSelected) return "#ff3b30";
      if ($isToday) return "#ff3b30";

      return "transparent";
    }};
    border-radius: 50%;
    display: flex;
    height: 35px;
    justify-content: center;
    width: 35px;
  }

  &[aria-pressed="true"] span {
    box-shadow: 0 2px 8px rgb(255 59 48 / 28%);
  }
`;

const SelectedDate = styled.section`
  border-top: 1px solid #e5e5ea;
  margin-top: 12px;
  padding: 18px 17px;

  h3 {
    font-size: 20px;
    letter-spacing: -0.02em;
    margin: 0 0 15px;
  }

  div {
    border-left: 3px solid #ff3b30;
    color: #8e8e93;
    font-size: 14px;
    line-height: 1.35;
    padding: 7px 0 7px 12px;
  }
`;

const Footer = styled.footer`
  margin-top: auto;
  padding: 10px 17px 0;
  text-align: center;

  button {
    background: transparent;
    color: #ff3b30;
    font: inherit;
    font-size: 17px;
    min-height: 44px;
    padding: 0 14px;
  }
`;

const startOfMonth = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const isSameDay = (first: Date, second: Date): boolean =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

const buildCalendarDays = (month: Date): CalendarDay[] => {
  const firstDay = startOfMonth(month);
  const gridStart = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth(),
    1 - firstDay.getDay()
  );

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + index
    );

    return {
      date,
      isCurrentMonth:
        date.getFullYear() === month.getFullYear() &&
        date.getMonth() === month.getMonth(),
    };
  });
};

const CalendarApp = ({ onClose }: CalendarAppProps): React.ReactElement => {
  const [today, setToday] = useState(() => new Date());
  const [visibleMonth, setVisibleMonth] = useState(() =>
    startOfMonth(new Date())
  );
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const days = useMemo(() => buildCalendarDays(visibleMonth), [visibleMonth]);
  const dayFormatter = useMemo(
    () => new Intl.DateTimeFormat(undefined, { weekday: "long" }),
    []
  );
  const monthFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }),
    []
  );
  const selectedDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "long",
        weekday: "long",
        year: "numeric",
      }),
    []
  );

  useEffect(() => {
    const refreshToday = (): void => setToday(new Date());
    const timer = window.setInterval(refreshToday, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  const changeMonth = (offset: number): void => {
    setVisibleMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + offset, 1)
    );
  };

  const showToday = (): void => {
    const now = new Date();

    setToday(now);
    setSelectedDate(now);
    setVisibleMonth(startOfMonth(now));
  };

  return (
    <CalendarScreen aria-label="Calendar app">
      <Navigation>
        <button
          aria-label="Return to Home Screen"
          onClick={onClose}
          type="button"
        >
          <span aria-hidden="true" className="back-mark">
            ‹
          </span>
          Home
        </button>
        <strong>Calendar</strong>
        <button onClick={showToday} type="button">
          Today
        </button>
      </Navigation>

      <DateHeading>
        <span>{dayFormatter.format(today)}</span>
        <h1>
          {today.toLocaleDateString(undefined, {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </h1>
      </DateHeading>

      <MonthNavigation>
        <button
          aria-label="Previous month"
          onClick={() => changeMonth(-1)}
          type="button"
        >
          ‹
        </button>
        <h2 aria-live="polite">{monthFormatter.format(visibleMonth)}</h2>
        <button
          aria-label="Next month"
          onClick={() => changeMonth(1)}
          type="button"
        >
          ›
        </button>
      </MonthNavigation>

      <CalendarGrid aria-label={monthFormatter.format(visibleMonth)}>
        {WEEKDAYS.map((weekday) => (
          <Weekday aria-hidden="true" key={weekday}>
            {weekday}
          </Weekday>
        ))}
        {days.map(({ date, isCurrentMonth }) => {
          const selected = isSameDay(date, selectedDate);
          const current = isSameDay(date, today);
          const dateLabel = selectedDateFormatter.format(date);

          return (
            <DayButton
              $currentMonth={isCurrentMonth}
              $isSelected={selected}
              $isToday={current}
              aria-label={`${dateLabel}${current ? ", today" : ""}`}
              aria-pressed={selected}
              key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`}
              onClick={() => {
                setSelectedDate(date);
                if (!isCurrentMonth) setVisibleMonth(startOfMonth(date));
              }}
              type="button"
            >
              <span>{date.getDate()}</span>
            </DayButton>
          );
        })}
      </CalendarGrid>

      <SelectedDate aria-live="polite">
        <h3>{selectedDateFormatter.format(selectedDate)}</h3>
        <div>No events scheduled</div>
      </SelectedDate>

      <Footer>
        <button onClick={showToday} type="button">
          Today
        </button>
      </Footer>
    </CalendarScreen>
  );
};

export default CalendarApp;
